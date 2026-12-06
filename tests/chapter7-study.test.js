import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {CHAPTER7_REVISION} from '../src/data/chapter7-revision.js';
import {CHAPTER7_EXAM_PAPER} from '../src/data/chapter7-exam-paper.js';
import {CHAPTER7_EXAM_FIGURES} from '../src/data/chapter7-exam-figures.js';
import {CHAPTER7} from '../src/data/chapter7.js';
import * as p from '../src/physics/chapter7.js';
import {renderLaserApparatus} from '../src/simulations/chapter7-apparatus.js';
const near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
test('laser revision covers all eight lessons and each independent paper part has marking criteria',()=>{
 assert.deepEqual(CHAPTER7_REVISION.map(t=>t.lesson),[1,2,3,4,5,6,7,8]);for(const l of CHAPTER7.lessons){assert.ok(l.quiz.filter(q=>q.type==='mcq').length>=3);assert.ok(l.quiz.filter(q=>q.type==='written').length>=3);}
 for(const t of CHAPTER7_REVISION){assert.ok(t.pages.startsWith('ص'));assert.ok(t.relationships.length>=3&&t.steps.length>=3&&t.check&&t.answer);katex.renderToString(t.formula,{throwOnError:true});}
 assert.equal(CHAPTER7_EXAM_PAPER.choices.length,10);assert.equal(CHAPTER7_EXAM_PAPER.problems.length,6);
 assert.equal(CHAPTER7_EXAM_PAPER.problems.flatMap(x=>x.parts).reduce((a,b)=>a+b.criteria.length,0),36);
 for(const c of CHAPTER7_EXAM_PAPER.choices){assert.equal(c.options.length,4);assert.ok(c.answer>=0&&c.answer<4&&c.solution);}
 assert.match(CHAPTER7_EXAM_PAPER.scope,/ليست مواصفة رسمية/);
 assert.ok(CHAPTER7_EXAM_PAPER.problems.filter(x=>x.figure).every(x=>Object.hasOwn(CHAPTER7_EXAM_FIGURES,x.figure)));
});
test('authored photon, phase, mirror and finite event examples match book-constant physics',()=>{
 const ph=p.photonFromGap(0,3.3125e-19);near(ph.frequencyHz,5e14,1);near(ph.wavelengthM,600e-9,1e-18);
 let s={lower:20,upper:0,photons:0};for(let i=0;i<12;i++)s=p.atomicEvent(s,'pump');assert.deepEqual([s.lower,s.upper],[8,12]);
 s.photons=1;for(let i=0;i<3;i++)s=p.atomicEvent(s,'stimulated');assert.deepEqual([s.lower,s.upper,s.photons],[11,9,4]);
 for(let i=0;i<100;i++)s=p.atomicEvent(s,'stimulated');assert.deepEqual([s.lower,s.upper,s.photons],[20,0,13]);
 const a=p.splitAtMirror(100,.9),b=p.splitAtMirror(a.reflected,.9);near(a.transmitted+b.transmitted,19);near(b.reflected,81);
 for(const [x,n]of[[0,0],[300,1],[600,2],[900,3]])near(p.opticalPhaseDifference(x*1e-9,600e-9),n*Math.PI);
 near(p.laserPhoton(632.8e-9).energyJ,3.140802781289507e-19,1e-31);
});
test('all current laser modes render finite apparatus and preserve the distinct stimulated photon pair',()=>{
 for(const mode of CHAPTER7.lessons.map(x=>x.simulation.mode))for(const compact of[true,false]){
  const svg=renderLaserApparatus({mode,label:'اختبار',state:{lower:8,upper:12,photons:2},event:'stimulated',occurred:true,attempted:true,property:'phase',element:'medium',mirror:true,reflectivity:.98,beam:100,step:6,lambda:632.8,path:0,reconstruction:false,app:'communications',appLabel:'الاتصالات',appProperty:'تركيز الحزمة',power:true,compact});
  assert.doesNotMatch(svg,/NaN|undefined|Infinity/);assert.match(svg,/<svg/);assert.match(svg,/c7-panel/);
  if(mode==='interactions'){assert.match(svg,/data-c7-packet="out1"/);assert.match(svg,/data-c7-packet="out2"/);}
 }
});
