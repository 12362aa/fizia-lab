import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_PAPERS } from '../src/data/exam-papers.js';
import { gradePaper, paperMarks, paperTimeLeft } from '../src/exam-papers.js';
import { escapePhysicsText } from '../src/physics-text.js';
import * as chapter1 from '../src/physics/chapter1.js';
import * as chapter2 from '../src/physics/chapter2.js';
import { CHAPTER3_EXAM_PAPER } from '../src/data/chapter3-exam-paper.js';
import { CHAPTER4_EXAM_PAPER } from '../src/data/chapter4-exam-paper.js';
import { CHAPTER4_REVISION } from '../src/data/chapter4-revision.js';
import * as chapter4 from '../src/physics/chapter4.js';
import { acBenchReading } from '../src/physics/ac-bench.js';

test('authored papers cover both formats and award one mark per written criterion', () => {
  assert.deepEqual(EXAM_PAPERS.map(paperMarks), [
    { choices: 6, written: 24, total: 30 },
    { choices: 6, written: 24, total: 30 },
    { choices: 8, written: 32, total: 40 },
    { choices: 10, written: 42, total: 52 },
    { choices: 10, written: 42, total: 52 },
    { choices: 10, written: 42, total: 52 },
    { choices: 10, written: 36, total: 46 },
    { choices: 10, written: 36, total: 46 },
    { choices: 8, written: 32, total: 40 },
  ]);
  assert.deepEqual(EXAM_PAPERS.map(paper => paper.problems.length), [6, 6, 8, 7, 7, 7, 6, 6, 8]);
  assert.match(CHAPTER3_EXAM_PAPER.scope, /من إعداد الموقع/);
  assert.match(CHAPTER3_EXAM_PAPER.scope, /ليست مواصفة رسمية/);
  assert.match(CHAPTER4_EXAM_PAPER.scope, /من إعداد الموقع/);
  assert.match(CHAPTER4_EXAM_PAPER.scope, /ليست مواصفة رسمية/);
});

test('paper grading only counts selected correct choices and valid self-marked criteria', () => {
  const paper = EXAM_PAPERS[0];
  const attempt = {
    answers: { 'choice-0': 2, 'choice-1': 0, 'written-0-0': 'I = 4 A' },
    reviewed: { 'written-0-0-0': true, 'written-0-0-1': false, 'written-4-4-4': true },
  };
  assert.deepEqual(gradePaper(paper, attempt), { correct: 1, written: 1, total: 2 });
});

test('paper timing uses the saved deadline and never returns negative time', () => {
  assert.equal(paperTimeLeft({ deadline: null }, 1_000), null);
  assert.equal(paperTimeLeft({ deadline: 5_000 }, 1_000), 4_000);
  assert.equal(paperTimeLeft({ deadline: 5_000 }, 5_000), 0);
  assert.equal(paperTimeLeft({ deadline: 5_000 }, 99_000), 0);
});

test('inline physics keeps subscripts and units in reading order and escapes markup', () => {
  assert.equal(escapePhysicsText('جهد [[V_B = 12 V]] <x>'),
    'جهد <bdi class="inline-physics" dir="ltr">V<sub>B</sub> = 12 V</bdi> &lt;x&gt;');
});

test('the chapter paper mixed circuit, battery readings and signed network agree with the physics', () => {
  const parallel = chapter1.parallelResistance([6, 12]);
  const current = chapter1.currentFromOhms(18, chapter1.seriesResistance([3, parallel]));
  assert.equal(current, 18 / 7);
  assert.ok(Math.abs(chapter1.currentFromOhms(current * parallel, 6) - 12 / 7) < 1e-12);
  assert.equal(chapter1.terminalVoltage(6, 0.6, 2), 4.8);
  const { i1, i2, i3 } = chapter1.twoSourceCircuit(8, 2, 2, 2, 4);
  assert.ok(Math.abs(i1 - 2) < 1e-12);
  assert.ok(Math.abs(i2 + 1) < 1e-12);
  assert.ok(Math.abs(i3 - 1) < 1e-12);
});

test('magnetism paper answers match the simulation models at the stated settings', () => {
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} ≠ ${expected}`);
  close(chapter2.parallelWiresForce(8, -6, 0.5, 0.04), -1.2e-4);
  close(Math.abs(chapter2.straightWireField(-6, 0.04)), 3e-5);
  const circular = chapter2.coilFieldReading({ type: 'circular', currentA: 0.5, numberOfTurns: 25, dimensionM: 0.05 });
  const solenoid = chapter2.coilFieldReading({ type: 'solenoid', currentA: 0.25, numberOfTurns: 100, dimensionM: 0.2 });
  close(circular.fieldT, solenoid.fieldT);
  close(chapter2.wireForceZ(0.6, 4, 0.3, 90), -0.72);
  close(chapter2.wireForceZ(0.6, 4, 0.3, 30), -0.36);
  close(chapter2.magneticMoment(2, 0.008, 75), 1.2);
  close(chapter2.coilTorqueZ(0.5, 2, 0.008, 75, 60), -0.3 * Math.sqrt(3));
  const shunt = chapter2.ammeterShunt(10, 0.002, 1);
  close(chapter2.ammeterCurrents(1, 10, shunt).galvanometerA, 0.002);
  close(chapter2.voltmeterMultiplier(10, 0.002, 5), 2490);
  close(chapter2.ohmmeterCurrent(1.5, 3750, 11250), 100e-6);
  close(chapter2.ohmmeterCurrent(1.5, 3750, 1250), 300e-6);
});

test('AC paper and revision keep all thirteen lesson links and the textbook power scope', () => {
  assert.deepEqual(CHAPTER4_REVISION.map(topic => topic.lesson), Array.from({length:13},(_,i)=>i+1));
  assert.ok(CHAPTER4_REVISION.every(topic=>topic.pages.startsWith('ص ')&&topic.steps.length>=3&&topic.check&&topic.answer));
  const authored=JSON.stringify([CHAPTER4_REVISION,CHAPTER4_EXAM_PAPER]);
  assert.doesNotMatch(authored,/معامل القدرة|\bVA\b/);
  assert.equal(CHAPTER4_EXAM_PAPER.problems.at(-1).figure,'acResonanceData');
});

test('AC study wave and thermal solutions agree with an independent complete-cycle heating mean', () => {
  const close=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t,`${a} ≠ ${b}`);
  close(chapter4.periodSeconds(50),.02);
  close(chapter4.sinusoid(6*Math.SQRT2,90),6*Math.SQRT2);
  close(chapter4.rmsFromPeak(6*Math.SQRT2),6);
  const resistance=7,steps=1440;
  let sum=0,mean=0;
  for(let i=0;i<steps;i++){const current=chapter4.sinusoid(6*Math.SQRT2,360*i/steps);sum+=current;mean+=current**2*resistance/steps;}
  close(sum/steps,0);close(mean,36*resistance);
  close(mean/chapter4.resistorHeating(3,resistance),4);
  close(chapter4.sinusoid(12,270),-12);
  close(chapter4.resistorHeating(chapter4.rmsFromPeak(10),4),200);
});

test('AC study network solutions conserve equal series charge and parallel source current', () => {
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} ≠ ${b}`);
  close(chapter4.equivalentInductiveReactance([30,60],'series'),90);
  close(chapter4.equivalentInductiveReactance([30,60],'parallel'),20);
  close(90/30+90/60,90/20);
  const series=chapter4.equivalentCapacitance([10e-6,20e-6],'series'),charge=chapter4.capacitorCharge(series,12);
  close(series,20e-6/3);close(charge,80e-6);close(charge/10e-6,8);close(charge/20e-6,4);
  const revisionSeries=chapter4.equivalentCapacitance([24e-6,48e-6],'series');
  close(revisionSeries,16e-6);close(chapter4.capacitorCharge(revisionSeries,12),192e-6);
  close(chapter4.equivalentCapacitance([24e-6,48e-6],'parallel'),72e-6);
  close(chapter4.capacitiveReactance(50,42e-6),75.78806813899778);
});

test('AC study real coil separates the DC stable state from the 50 Hz RL state', () => {
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} ≠ ${b}`);
  const xl=chapter4.inductiveReactance(50,8/(100*Math.PI)),rl=chapter4.acSeries({voltageRmsV:6,resistanceOhm:6,inductiveOhm:xl});
  close(xl,8);close(rl.impedanceOhm,10);close(rl.currentRmsA,.6);close(6/6,1);
  close(rl.resistorVoltageRmsV,3.6);close(rl.inductorVoltageRmsV,4.8);close(rl.phaseDegrees,53.13010235415598);
  close(Math.hypot(rl.resistorVoltageRmsV,rl.inductorVoltageRmsV),6);
});

test('AC study capacitor quadrants and RC phase keep signed charge and passive voltage references', () => {
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} ≠ ${b}`);
  const state={mode:'capacitor',voltageRmsV:100/Math.SQRT2,frequencyHz:50,capacitanceF:100e-6};
  const positive=acBenchReading({...state,phaseDegrees:90}),negative=acBenchReading({...state,phaseDegrees:270});
  close(positive.capacitorChargeC,.01);close(negative.capacitorChargeC,-.01);close(positive.currentA,0);close(negative.currentA,0);
  const rc=chapter4.acSeries({voltageRmsV:100,resistanceOhm:30,capacitiveOhm:40});
  close(rc.impedanceOhm,50);close(rc.currentRmsA,2);close(rc.resistorVoltageRmsV,60);close(rc.capacitorVoltageRmsV,80);close(rc.phaseDegrees,-53.13010235415598);
});

test('AC study RLC solutions reconstruct source voltage and reverse phase when frequency doubles', () => {
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
  const state={mode:'rlc',voltageRmsV:100,frequencyHz:50,resistanceOhm:30,inductanceH:20/(100*Math.PI),capacitanceF:1/(6000*Math.PI)};
  const a=acBenchReading(state),b=acBenchReading({...state,frequencyHz:100});
  close(a.inductiveOhm,20);close(a.capacitiveOhm,60);close(a.impedanceOhm,50);close(a.currentRmsA,2);
  close(a.resistorVoltageRmsV,60);close(a.inductorVoltageRmsV,40);close(a.capacitorVoltageRmsV,120);close(a.averagePowerW,120);
  close(Math.hypot(a.resistorVoltageRmsV,a.inductorVoltageRmsV-a.capacitorVoltageRmsV),100);
  close(b.inductiveOhm,40);close(b.capacitiveOhm,30);close(b.impedanceOhm,Math.sqrt(1000));close(b.currentRmsA,Math.sqrt(10));assert.ok(a.phaseDegrees<0&&b.phaseDegrees>0);
});

test('AC study LC, resonance data, tuning geometry and bypass powers agree quantitatively', () => {
  const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} ≠ ${b}`);
  const l=.1,c=100e-6,f0=chapter4.resonantFrequency(l,c),state={mode:'rlc',voltageRmsV:20,frequencyHz:f0,resistanceOhm:10,inductanceH:l,capacitanceF:c};
  close(f0,50.32921210448704);close(chapter4.periodSeconds(f0)/4,.004967294132898051);
  const at=acBenchReading(state),below=acBenchReading({...state,frequencyHz:f0/2}),above=acBenchReading({...state,frequencyHz:f0*2});
  close(at.inductiveOhm,Math.sqrt(1000));close(at.capacitiveOhm,at.inductiveOhm);close(at.currentRmsA,2);close(at.averagePowerW,40);close(at.inductorVoltageRmsV,Math.sqrt(4000));
  close(below.currentRmsA,above.currentRmsA);assert.ok(below.currentRmsA<at.currentRmsA&&below.phaseDegrees<0&&above.phaseDegrees>0);
  const bypassL=acBenchReading({...state,mode:'rc'}),bypassBoth=acBenchReading({...state,mode:'resistor'});
  close(bypassL.impedanceOhm,Math.sqrt(1100));close(bypassL.currentRmsA,20/Math.sqrt(1100));close(bypassL.averagePowerW,40/11);close(bypassBoth.currentRmsA,2);close(bypassBoth.averagePowerW,40);
  close(chapter4.lcCycle(90).chargeFraction,0);close(chapter4.lcCycle(90).magneticEnergyFraction,1);close(chapter4.lcCycle(180).chargeFraction,-1);close(chapter4.lcCycle(180).electricEnergyFraction,1);
  const geometry=chapter4.solenoidInductance(4*Math.PI*1e-7,.001,1000,.5),doubleN=chapter4.solenoidInductance(4*Math.PI*1e-7,.001,2000,.5);
  close(doubleN,4*geometry);close(chapter4.resonantFrequency(doubleN,c),chapter4.resonantFrequency(geometry,c)/2);close(chapter4.resonantFrequency(doubleN,c/4),chapter4.resonantFrequency(geometry,c));
});
