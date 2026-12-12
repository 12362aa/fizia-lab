import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import katex from 'katex';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { LAB_AUDIO_RECORDINGS } from '../src/lab-audio.js';
import { CURRICULUM } from '../src/data/curriculum.js';
import { EXAM_PAPERS } from '../src/data/exam-papers.js';
import { detailedRevision } from '../src/chapter-revision.js';
import { examFigures } from '../src/exam-figures.js';

let lessons=0, questions=0, formulas=0, paperQuestions=0;
const errors=[];
const localAssets=new Set();
function checkContent(content,label){
  for(const field of ['title','hook','application']) assert.ok(content[field],`${label}: ${field}`);
  assert.ok(content.simulation?.mode,`${label}: simulation mode`);
  assert.ok(typeof content.explanation==='string'?content.explanation:content.explanation?.text,`${label}: explanation`);
  assert.ok(content.commonMistakes?.length,`${label}: common mistakes`);
  assert.ok(content.summary?.length,`${label}: summary`);
  const quiz=content.quiz||[];
  assert.ok(quiz.length>=2,`${label}: questions`);
  assert.equal(quiz.filter(q=>q.type==='mcq').length,quiz.filter(q=>q.type==='written').length,`${label}: balanced quiz`);
  for(const q of quiz){
    assert.ok(q.prompt,`${label}: prompt`);
    if(q.type==='mcq'){
      assert.ok(q.options?.length>=2,`${label}: options`);
      assert.ok(Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.options.length,`${label}: answer index`);
      assert.ok(q.explanation,`${label}: explanation for answer`);
    }else assert.ok(q.modelAnswer,`${label}: model answer`);
    questions++;
  }
  const f=content.explanation?.formula||content.formula;
  if(f){katex.renderToString(f,{throwOnError:true,strict:'error'});formulas++;}
}
for(let i=0;i<CURRICULUM.length;i++){
  const ch=CURRICULUM[i];
  try{
    assert.equal(ch.number,i+1,`chapter ${i+1}: number`);
    assert.ok(ch.lessons?.length,`chapter ${i+1}: lessons missing`);
    checkContent(ch,`chapter ${i+1}`);
    for(const [n,l] of ch.lessons.entries()){checkContent(l,`chapter ${i+1}, lesson ${n+1}`);lessons++;}
    for(const topic of detailedRevision(ch.id)){
      assert.ok(ch.lessons[topic.lesson-1],`Revision points to a missing lesson in ${ch.id}`);
      katex.renderToString(topic.formula,{throwOnError:true,strict:'error'});formulas++;
    }
    const simulation=await import(`../src/simulations/chapter${ch.number}.js`);
    assert.equal(typeof simulation[`mountChapter${ch.number}Simulation`],'function');
  }catch(e){errors.push(e.message);}
}
for(const paper of EXAM_PAPERS){
  try{
    assert.ok(paper.choices.length>0&&paper.problems.length>0,`${paper.id}: include both choice and written questions`);
    for(const question of paper.choices){
      assert.ok(question.prompt&&question.solution&&question.options.length===4,`${paper.id}: choice content`);
      assert.ok(Number.isInteger(question.answer)&&question.options[question.answer],`${paper.id}: answer key`);
      paperQuestions++;
    }
    for(const problem of paper.problems){
      assert.ok(problem.prompt&&problem.parts.length>=2,`${paper.id}: multipart question`);
      assert.ok(problem.parts.every(part=>part.prompt&&part.criteria.length>0),`${paper.id}: marking criteria`);
      if(problem.figure)assert.ok(examFigures[problem.figure],`${paper.id}: missing figure`);
      paperQuestions++;
    }
  }catch(error){errors.push(error.message);}
}
for(const dir of ['src','src/data','src/physics','src/simulations','scripts']){
  for(const file of await readdir(new URL(`../${dir}/`,import.meta.url))){
    if(!/\.(js|mjs)$/.test(file))continue;
    const path=new URL(`../${dir}/${file}`,import.meta.url);
    const syntax=spawnSync(process.execPath,['--check',fileURLToPath(path)],{encoding:'utf8'});
    if(syntax.status!==0)errors.push(syntax.stderr);
  }
}
for(const file of ['index.html','styles.css',...((await readdir(new URL('../src/',import.meta.url))).filter(x=>x.endsWith('.js')).map(x=>'src/'+x))]){
  const text=await readFile(new URL('../'+file,import.meta.url),'utf8');
  if(/(?:src|href)=["']https?:\/\//.test(text))errors.push(`External asset in ${file}`);
}
for(const file of ['index.html','styles.css','src/review.css','src/study.css','src/simulations/ohm-bench.css','src/simulations/circuit-board.css','vendor/katex/katex.min.css']){
  const url=new URL('../'+file,import.meta.url);
  const source=await readFile(url,'utf8');
  const pattern=file.endsWith('.html')?/(?:src|href)=["']([^"']+)["']/g:/url\(\s*["']?([^\s"')]+)["']?\s*\)/g;
  for(const match of source.matchAll(pattern)){
    const relative=match[1];
    if(relative.startsWith('#')||relative.startsWith('data:'))continue;
    if(/^(?:[a-z]+:|\/)/i.test(relative)){
      errors.push(`Asset must use a relative local path in ${file}: ${relative}`);
      continue;
    }
    const asset=new URL(relative,url);
    asset.search='';asset.hash='';
    try{await access(asset);localAssets.add(asset.href);}catch{errors.push(`Missing asset in ${file}: ${relative}`);}
  }
}
let audioAssets=0;
try{
  const manifest=JSON.parse(await readFile(new URL('../src/audio/manifest.json',import.meta.url),'utf8'));
  for(const item of manifest.assets){
    assert.ok(/^[a-z0-9-]+\.(mp3|wav)$/.test(item.file),'Invalid audio asset name');
    const bytes=await readFile(new URL(`../src/audio/${item.file}`,import.meta.url));
    assert.equal(bytes.length,item.bytes,`${item.file}: audio size`);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256,`${item.file}: audio fingerprint`);
    audioAssets++;
  }
  for(const [id,url] of Object.entries(LAB_AUDIO_RECORDINGS)){
    assert.ok(manifest.assets.some(item=>item.id===id&&url.endsWith(`/audio/${item.file}`)),`${id}: missing audio provenance`);
  }
}catch(error){errors.push(error.message);}
console.log(JSON.stringify({chapters:CURRICULUM.length,lessons,questions,paperQuestions,formulas,localAssets:localAssets.size,audioAssets,errors},null,2));
if(errors.length)process.exitCode=1;
