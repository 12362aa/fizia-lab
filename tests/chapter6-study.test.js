import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import * as p from '../src/physics/chapter6.js';
import {CHAPTER6} from '../src/data/chapter6.js';
import {CHAPTER6_REVISION} from '../src/data/chapter6-revision.js';
import {CHAPTER6_EXAM_PAPER} from '../src/data/chapter6-exam-paper.js';
const near=(a,b,t)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('chapter6 completes the six source modes, paired practice, detailed revision and original independent paper',()=>{
 assert.deepEqual(CHAPTER6.lessons.map(l=>l.simulation.mode),['bohr','transition','series','spectrometer','xray','applications']);
 for(const l of CHAPTER6.lessons){assert.ok((typeof l.explanation==='string'?l.explanation:l.explanation.text).length>350);assert.equal(l.quiz.length,6);assert.equal(l.quiz.filter(q=>q.type==='mcq').length,3);assert.equal(l.quiz.filter(q=>q.type==='written').length,3);for(const q of l.quiz){if(q.type==='mcq')assert.ok(q.options[q.answerIndex]&&q.explanation);else assert.ok(q.modelAnswer);}}
 assert.equal(CHAPTER6_REVISION.length,9);assert.deepEqual([...new Set(CHAPTER6_REVISION.map(t=>t.lesson))],[1,2,3,4,5,6]);
 for(const topic of CHAPTER6_REVISION){assert.ok(topic.relationships.length>=3&&topic.steps.length>=3&&topic.check&&topic.answer&&topic.pages);katex.renderToString(topic.formula,{throwOnError:true});}
 const paper=CHAPTER6_EXAM_PAPER;assert.equal(paper.choices.length,10);assert.equal(paper.problems.length,6);assert.equal(paper.problems.flatMap(q=>q.parts).flatMap(q=>q.criteria).length,36);assert.ok(paper.scope.includes('ليست مواصفة رسمية'));
 for(const q of paper.choices)assert.ok(q.options[q.answer]&&q.solution);
});
test('new chapter6 worked numerical examples and paper answers agree with ministry constants',()=>{
 near(p.standingWaveRadius(.8e-9,3)*1e9,.381972,1e-6);
 near(p.standingWaveRadius(.6e-9,4)*1e9,.381972,1e-6);
 const t32=p.hydrogenTransition(3,2),t42=p.hydrogenTransition(4,2),t52=p.hydrogenTransition(5,2);
 near(t32.wavelengthM*1e9,657.63,.01);near(t32.frequencyHz/1e14,4.5618,.0001);
 near(t42.wavelengthM*1e9,487.13,.01);near(t42.frequencyHz/1e14,6.1585,.0001);
 near(t52.wavelengthM*1e9,434.94,.01);near(t52.frequencyHz/t32.frequencyHz,1.512,.0001);
 near(p.hydrogenTransition(2,1).wavelengthM*1e9,121.78,.01);
 near(p.hydrogenTransition(6,5).energyEv,.1662222,1e-6);
 near(p.characteristicPhoton(-2000,-10000).wavelengthM*1e9,.15527,.00001);
 const x=p.characteristicPhoton(-3000,-15000);near(x.energyJ,1.92e-15,1e-27);near(x.wavelengthM*1e9,.103516,.000001);near(x.frequencyHz/1e18,2.89811,.00001);
});
