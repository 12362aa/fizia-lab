import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTER5} from '../src/data/chapter5.js';
import {CHAPTER5_REVISION} from '../src/data/chapter5-revision.js';
import {CHAPTER5_EXAM_PAPER} from '../src/data/chapter5-exam-paper.js';
import * as p from '../src/physics/chapter5.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1e-42,Math.abs(b)*1e-5),`${a} != ${b}`);
test('chapter5 study covers six documented lessons with balanced expanded original training',()=>{
 assert.equal(CHAPTER5.lessons.length,6);
 for(const l of CHAPTER5.lessons){assert.equal(l.quiz.filter(q=>q.type==='mcq').length,3);assert.equal(l.quiz.filter(q=>q.type==='written').length,3);for(const q of l.quiz){if(q.type==='mcq')assert.ok(Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.options.length);else assert.ok(q.modelAnswer.length>30);}}
 assert.equal(CHAPTER5_REVISION.length,10);assert.deepEqual([...new Set(CHAPTER5_REVISION.map(t=>t.lesson))],[1,2,3,4,5,6]);
 for(const t of CHAPTER5_REVISION){assert.ok(t.pages&&t.formula&&t.example&&t.check&&t.answer);assert.ok(t.relationships.length>=4);assert.ok(t.steps.length>=3);}
});
test('chapter5 authored paper has10choices and7multistep problems with42explicit criteria',()=>{
 const paper=CHAPTER5_EXAM_PAPER;assert.equal(paper.choices.length,10);assert.equal(paper.problems.length,7);assert.equal(paper.problems.flatMap(p=>p.parts).flatMap(p=>p.criteria).length,42);
 assert.match(paper.scope,/ليست مواصفة رسمية/);
 for(const q of paper.choices){assert.equal(q.options.length,4);assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.solution);}
 for(const q of paper.problems){assert.equal(q.parts.length,2);for(const part of q.parts)assert.equal(part.criteria.length,3);}
 assert.ok(!JSON.stringify(paper).includes('جهد الإيقاف'));
});
test('chapter5 paper and added exercises have independently cross-checked numeric solutions',()=>{
 near(p.thermalPeakRatio(6000,4000)*900,600);
 near(p.quantizedEnergy(5e14,3),9.9375e-19);near(p.quantizedEnergy(5e14,3)-p.quantizedEnergy(5e14,1),6.625e-19);
 near(p.acceleratedElectron(100).speedMps,5929994.53328881);near(p.acceleratedElectron(100).momentumKgMps,5.396295025292818e-24);
 near(p.photonEnergy(5e14),3.3125e-19);near(p.photoelectricEffect(8e14,p.photonEnergy(5e14)).kineticEnergyJ,1.9875e-19);
 near(p.photonEnergy(1e19)-p.photonEnergy(9.5e18),3.3125e-16);near(p.frequencyFromWavelength(500e-9),6e14);
 near(p.photonFlux(2,6e14),5.031446540880503e18);near(p.reflectedBeamForce(2),1.3333333333333334e-8);
 near(p.acceleratedElectron(100).wavelengthM,1.227693265697892e-10);near(p.acceleratedElectron(400).wavelengthM,6.13846632848946e-11);
 const momentum=p.PLANCK/2e-9,speed=momentum/p.ELECTRON_MASS,V=p.ELECTRON_MASS*speed**2/(2*p.ELEMENTARY_CHARGE);
 near(momentum,3.3125e-25);near(speed,364010.989010989);near(V,.3768076923076923);
 near(p.photonFlux(40000,1e8),6.037735849056604e29);near(p.deBroglieWavelength(.2*30),1.1041666666666667e-34);
 near(p.deBroglieWavelength(p.ELECTRON_MASS*30),2.426739926739927e-5);
});
