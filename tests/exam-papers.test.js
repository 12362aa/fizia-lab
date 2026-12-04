import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_PAPERS } from '../src/data/exam-papers.js';
import { gradePaper, paperMarks, paperTimeLeft } from '../src/exam-papers.js';
import { escapePhysicsText } from '../src/physics-text.js';
import * as chapter1 from '../src/physics/chapter1.js';
import * as chapter2 from '../src/physics/chapter2.js';

test('authored papers cover both formats and award one mark per written criterion', () => {
  assert.deepEqual(EXAM_PAPERS.map(paperMarks), [
    { choices: 6, written: 24, total: 30 },
    { choices: 6, written: 24, total: 30 },
    { choices: 8, written: 32, total: 40 },
  ]);
  assert.deepEqual(EXAM_PAPERS.map(paper => paper.problems.length), [6, 6, 8]);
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
