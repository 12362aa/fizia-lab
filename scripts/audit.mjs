import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import katex from 'katex';
import { fileURLToPath } from 'node:url';
import { CURRICULUM } from '../src/data/curriculum.js';

let lessons=0, questions=0, formulas=0;
const errors=[];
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
    const simulation=await import(`../src/simulations/chapter${ch.number}.js`);
    assert.equal(typeof simulation[`mountChapter${ch.number}Simulation`],'function');
  }catch(e){errors.push(e.message);}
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
console.log(JSON.stringify({chapters:CURRICULUM.length,lessons,questions,formulas,errors},null,2));
if(errors.length)process.exitCode=1;
