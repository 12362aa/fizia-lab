import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import katex from 'katex';
import { CURRICULUM } from '../src/data/curriculum.js';
import { detailedRevision } from '../src/chapter-revision.js';
import { films, caption, takes } from '../src/cinema/films.js';
import { laws } from '../src/cinema/frame.js';
import { cues } from '../src/cinema/cues.js';

const base = new URL('../src/cinema/', import.meta.url);
const bytes = file => readFileSync(new URL(file, base));
const text = file => bytes(file).toString('utf8');
const list = dir => readdirSync(new URL(dir, base)).sort();
const digest = data => createHash('sha256').update(data).digest('hex');
const scenes = films.flatMap(f => f.scenes);
const manifest = JSON.parse(text('sfx/manifest.json'));

test('The eight films follow every lesson, with contiguous scenes, captions and reversible links', () => {
  assert.equal(films.length, 8);
  assert.equal(CURRICULUM.length, films.length);
  assert.deepEqual(films.map(f => f.scenes.length), [124, 244, 362, 275, 211, 171, 166, 167]);
  assert.equal(new Set(films.map(f => f.accent)).size, 8);
  const keys = [];
  for (const [i, film] of films.entries()) {
    const chapter = CURRICULUM[i];
    assert.equal(film.number, i + 1);
    assert.equal(film.title, chapter.title);
    assert.equal(film.description, chapter.intro);
    let time = 0, lesson = 0;
    for (const [id, s] of film.scenes.entries()) {
      if (s.intro) lesson++;
      const label = film.number + '/' + id;
      assert.equal(s.id, id, label);
      assert.equal(s.lesson, lesson, label);
      assert.equal(s.start, time, label);
      assert.ok(Number.isInteger(s.d) && s.d >= 8, label);
      time += s.d;
      assert.ok([0, 1, 2].includes(s.shot), label);
      assert.match(s.pages, /^ص.*[٠-٩0-9]/u, label);
      for (const part of [s.text, s.heading, s.tag, s.topic, s.answer ?? '-', s.context ?? '-', ...s.prior ?? []]) {
        assert.ok(part.trim(), label);
        assert.doesNotMatch(part, /�|undefined|NaN|Infinity|العلاقةللمجال|حولسلك|فيأي|غيرمنتظمة/u, label);
        assert.doesNotMatch(part.replace(/\[\[[^[\]]+\]\]/g, ''), /\[\[|\]\]/, label + ' unpaired formula delimiters');
      }
    }
    assert.equal(time, film.duration);
    assert.equal(lesson, chapter.lessons.length);
    for (const [j, l] of chapter.lessons.entries()) {
      const key = film.number + '-' + l.simulation.mode;
      keys.push(key);
      const shots = film.scenes.filter(s => s.lesson === j + 1);
      assert.ok(shots.every(s => s.key === key && s.heading === l.title), key);
      assert.equal(film.link(j + 1), './index.html#lesson-' + chapter.id + '-' + (j + 1));
      assert.equal(shots[0].text, caption(l.hook));
      assert.deepEqual(shots.filter(s => s.live).map(s => s.step), [0, 1, 2]);
      for (const [k, step] of takes[key].steps.entries()) {
        assert.deepEqual(Object.keys(step), ['say'], key + ' contains lab controls');
        const shot = shots[k + 1];
        assert.ok(shot.live && shot.step === k && shot.shot === k);
        assert.equal(shot.text, caption(step.say));
      }
      for (const tag of ['تفسير التجربة', 'اقرأ العلاقة', 'تطبيق', 'انتبه']) {
        assert.ok(shots.some(s => s.tag === tag), key + ' / ' + tag);
      }
    }
  }
  assert.equal(keys.length, 67);
  assert.deepEqual(Object.keys(takes).sort(), keys.sort());
});

test('All 74 worked examples and 141 pauses retain the source questions, steps and answers', () => {
  assert.equal(scenes.filter(s => s.example).length, 74);
  assert.equal(scenes.filter(s => s.quiz).length, 141);
  for (const f of films) {
    const chapter = CURRICULUM[f.number - 1];
    const topics = detailedRevision(chapter.id);
    const examples = f.scenes.filter(s => s.example);
    assert.equal(examples.length, topics.length);
    for (const [i, topic] of topics.entries()) {
      const ex = examples[i];
      assert.equal(ex.text, caption(topic.example));
      assert.equal(ex.topic, topic.title);
      assert.equal(ex.lesson, topic.lesson);
      assert.equal(ex.pages, topic.pages);
      for (const [j, step] of topic.steps.entries()) {
        const shot = f.scenes[ex.id + 1 + j];
        assert.equal(shot.context, ex.text);
        assert.equal(shot.text, caption(step));
        assert.deepEqual(shot.prior, topic.steps.slice(0, j).map(caption));
      }
      const pause = f.scenes[ex.id + topic.steps.length + 1];
      assert.ok(pause.quiz);
      assert.equal(pause.reference, ex.text);
      assert.equal(pause.text, caption(topic.check));
      assert.equal(pause.answer, caption(topic.answer));
    }
    for (const [j, lesson] of chapter.lessons.entries()) {
      const question = lesson.quiz.find(q => q.type === 'written');
      const pause = f.scenes.findLast(s => s.lesson === j + 1);
      assert.ok(pause.quiz);
      assert.equal(pause.text, caption(question.prompt));
      assert.equal(pause.answer, caption(question.modelAnswer));
    }
    for (const s of f.scenes) {
      assert.equal(Boolean(s.answer), Boolean(s.quiz));
      if (s.quiz) assert.ok(s.text !== s.answer && !s.live && s.d % 2 === 0);
    }
  }
});

test('Film artwork, browser modules and assets stay local and independent of lab renderers', async () => {
  const html = text('../../index.html'), app = text('../app.js');
  assert.match(html, /id="film-view"/);
  assert.match(html, /href="#films"/);
  assert.match(html, /href="\.\/src\/cinema\/screen\.css"/);
  assert.match(app, /import\(['"]\.\/cinema\/player\.js['"]\)/);
  assert.match(app, /href="#film-/);
  const route = /hash\.match\(\/(\^film.+?)\/\)/.exec(app);
  assert.ok(route);
  const matches = new RegExp(route[1]);
  assert.ok(matches.test('films'));
  for (const f of films) {
    const link = 'film-' + f.number;
    assert.ok(matches.test(link));
    for (const s of f.scenes.filter(s => s.intro)) {
      assert.deepEqual(matches.exec(link + '-' + s.lesson).slice(1), [String(f.number), String(s.lesson)]);
    }
  }
  const covers = new Set();
  for (const f of films) {
    const image = bytes('covers/' + f.number + '.webp');
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.equal(image.readUInt32LE(4) + 8, image.length);
    covers.add(digest(image));
  }
  assert.equal(covers.size, 8);
  for (const file of list('./').filter(file => /\.(js|css)$/.test(file))) {
    const body = text(file);
    assert.doesNotMatch(body, /https?:\/\/|\/simulations\/|\/audio\/|lab-audio|sim-mount|\.dispatchEvent\(/, file);
    for (const [, path] of body.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)) {
      const content = file === 'films.js' && ['../data/curriculum.js', '../chapter-revision.js'].includes(path);
      assert.ok(content || /^\.\/[\w-]+\.js$/.test(path), file + ' imports ' + path);
    }
    if (file.endsWith('.js')) await import(new URL(file, base));
  }
  assert.match(text('player.js'), /new URL\(['"]\.\/covers\//);
  assert.match(text('sound.js'), /new URL\(['"]\.\/sfx\//);
  assert.match(text('frame.js'), /new URL\(['"]\.\/laws\//);
});

test('All rendered equations have valid KaTeX and distinct local PNGs, including the OR truth table', () => {
  const equations = new Map();
  for (const s of scenes) {
    const codes = laws(s);
    const parts = s.formula.split(/\\qq?uad/).map(x => x.trim()).filter(x => x && x !== ';');
    assert.ok(codes.length && codes.length === parts.length);
    if (s.key === '8-logic') {
      const formula = s.formula.replace(/\s/g, '');
      assert.ok(formula.includes('Y_{AND}=A\\cdotB'));
      assert.ok(formula.includes('AB&00&01&10&11\\\\Y_{OR}&0&1&1&1'));
      assert.ok(formula.includes('Y_{NOT}=\\overline{A}'));
    }
    for (const [idx, code] of codes.entries()) {
      if (equations.has(code)) assert.equal(equations.get(code), parts[idx], 'collision ' + code);
      equations.set(code, parts[idx]);
    }
  }
  assert.equal(equations.size, 163);
  assert.deepEqual(list('laws/'), [...equations.keys()].map(id => id + '.png').sort());
  const hash = createHash('sha256');
  for (const file of list('laws/')) {
    katex.renderToString(equations.get(file.slice(0, -4)), { throwOnError: true, strict: 'ignore' });
    const png = bytes('laws/' + file);
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.ok(png.readUInt32BE(16) && png.readUInt32BE(20), file);
    hash.update(file).update(png);
  }
  // Recheck artwork before accepting a new export of the equation atlas.
  assert.equal(hash.digest('hex'), '04ceba9f8525d1b9f47ad459b806d554c91f9ca5c31efb89c34899a68cd50aab');
});

test('Audio starts and ends inside the intended scene and follows its action without quiz sounds', () => {
  assert.equal(cues.length, 963);
  assert.equal(manifest.events.length, cues.length);
  assert.equal(cues.filter(c => c.real).length, 247);
  const lessons = new Set();
  for (const [i, cue] of cues.entries()) {
    const { film, scene, start, end, real, file, label } = cue;
    const event = manifest.events[i], shot = films[film - 1].scenes[scene];
    for (const key of Object.keys(cue)) assert.equal(cue[key], event[key], file + ' ' + key);
    assert.equal(event.lesson, shot.key, file);
    lessons.add(shot.key);
    assert.equal(typeof real, 'boolean');
    assert.match(label, /\p{Script=Arabic}/u);
    assert.ok(!shot.quiz && !shot.example && !shot.prior, file);
    assert.ok(shot.start <= start && start < end && end <= shot.start + shot.d, file);
    const previous = cues[i - 1];
    if (previous) assert.ok(film > previous.film || (film === previous.film && start >= previous.end), file);
    assert.ok(event.action >= start && event.action <= end, file);
    const sustained = /-(rotor|transform|motor|disc|printer)-/.test(file);
    const mark = sustained ? start + .021 : event.max15ms;
    assert.ok(Math.abs(mark - event.action) <= .001, file);
    assert.ok(Math.abs(end - start - event.duration) < .000002, file);
    assert.ok(event.peakDb <= -10 && event.activeDb > -40 && event.edgeDb < -65, file);
    if (film === 6) assert.equal(real, false);
  }
  assert.equal(lessons.size, 67);
  assert.deepEqual(films.map(f=>cues.filter(c=>c.film===f.number).length),[58,125,239,158,94,74,103,112]);
  for(const [i,c] of cues.entries()){
    const previous=cues[i-1];
    if(previous?.film===c.film)assert.ok(c.start-previous.end>=.2,c.file+' insufficient quiet gap');
  }
  const pumping = scenes.filter(s => s.key === '7-inversion' && s.live);
  assert.deepEqual(pumping.map(s => cues.filter(c => c.film === 7 && c.scene === s.id).length), [5, 7, 1]);
});

// The film files use MPEG-1 Layer III at 32 kHz, mono, CBR 96 kbit/s.
// Read the gapless delay and padding to compare the actual sample count
// to the track manifest. This check does not need a decoder or the network.
function seconds(buffer, file) {
  const info = buffer.indexOf('Info');
  assert.ok(info > 21, file);
  const header = info - 21; // 4-byte MPEG header + 17-byte mono side information
  assert.equal(buffer.toString('hex', header, header + 4), 'fffb78c0', file);
  assert.equal(buffer.readUInt32BE(info + 4), 15, file);
  assert.equal(buffer.readUInt32BE(info + 12), buffer.length - header, file);
  const frames = buffer.readUInt32BE(info + 8);
  assert.equal((frames + 1) * 432, buffer.length - header, file);
  const gapless = buffer.readUIntBE(info + 141, 3);
  return (frames * 1152 - (gapless >> 12) - (gapless & 4095)) / 32000;
}

test('Every MP3 has its own fingerprint, a traceable source and a sample-accurate duration', () => {
  const docs = text('sfx/CREDITS.md');
  const audio = list('sfx/').filter(f => f.endsWith('.mp3'));
  assert.deepEqual(audio, cues.map(c => c.file).sort());
  const fingerprints = new Set(), raw = Object.keys(manifest.rawSHA256).sort(), used = new Set();
  assert.equal(raw.length, 62);
  assert.equal(digest(JSON.stringify(manifest.rawSHA256)), 'fa654ff65e55287d507f87a824afe45d97a0f942e43d9bb8eebac8431bc46522');
  for (const key of raw) {
    assert.match(manifest.rawSHA256[key], /^[a-f0-9]{64}$/);
    const row = docs.split('\n').find(line => line.startsWith('| `' + key + '` |'));
    assert.match(row, /https:\/\/(?:commons\.wikimedia\.org|freesound\.org)\//);
  }
  assert.match(docs, /CC0/);
  assert.match(docs, /PD-pdsounds/);
  for (const event of manifest.events) {
    const {file, film, scene, parts, real} = event;
    assert.match(file, /^[a-z0-9-]+\.mp3$/);
    assert.ok(file.startsWith(film + '-' + String(scene).padStart(3, '0') + '-'), file);
    const buffer = bytes('sfx/' + file);
    const hash = digest(buffer);
    assert.equal(hash, event.sha256, file);
    assert.ok(!fingerprints.has(hash), file);
    fingerprints.add(hash);
    assert.ok(Math.abs(seconds(buffer, file) - event.duration) <= 1 / 32000, file);
    assert.ok(parts.length, file);
    for (const part of parts) {
      assert.equal(part.length, manifest.parts.length);
      assert.ok(raw.includes(part[0]) && part.slice(1).every(Number.isFinite), file);
      used.add(part[0]);
      assert.ok(part[1] >= 0 && part[2] > 0 && part[5] > 0, file);
      if (real) assert.ok(!part[8] && !part[9], file + ' reversed or transposed');
    }
  }
  assert.deepEqual([...used].sort(), raw);
});

test('Induction and AC cutaways keep the scheduled apparatus, cues and solutions intact',async()=>{
  const {showDetail}=await import('../src/cinema/induction.js');
  const brush=new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'
    ?()=>({addColorStop(){}}):(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),k)}});
  for(const [number,expected] of [[3,200],[4,85]]){
    const film=films[number-1];
    const cutaways=film.scenes.filter(s=>showDetail(brush,s,.45));
    assert.equal(cutaways.length,expected);
    const sounds=cues.filter(c=>c.film===number&&cutaways.some(s=>s.id===c.scene));
    assert.deepEqual([sounds.length,new Set(sounds.map(c=>c.scene)).size,sounds.filter(c=>c.real).length],
      number===3?[154,128,76]:[62,51,0]);
    for(const s of cutaways){
      assert.ok(!s.intro&&!s.quiz&&!s.example&&!s.live&&!s.prior);
      for(const c of sounds.filter(c=>c.scene===s.id)){
        assert.ok(c.start>=s.start&&c.end<=s.start+s.d,c.label);
        assert.ok(showDetail(brush,s,(c.start-s.start)/s.d),c.label);
      }
      for(const t of [0,.5,1])assert.ok(showDetail(brush,s,t));
    }
  }
});
