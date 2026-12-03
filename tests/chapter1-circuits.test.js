import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeResistorCircuit, measureLoadedCell } from '../src/physics/chapter1-circuits.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`);

test('series measurements and parallel currents reproduce the ministry book examples', () => {
  const values = { resistances: [25, 70, 85], sourceVoltageV: 45 };
  const series = analyzeResistorCircuit({ ...values, topology: 'series' });
  near(series.resistanceOhm, 180);
  near(series.totalA, 0.25);
  near(series.readings[0].voltageV, 6.25);
  near(series.readings[1].voltageV, 17.5);
  near(series.readings[2].voltageV, 21.25);
  series.readings.forEach(branch => near(branch.currentA, 0.25));

  const parallel = analyzeResistorCircuit({ ...values, topology: 'parallel' });
  near(parallel.resistanceOhm, 1 / (1 / 25 + 1 / 70 + 1 / 85));
  near(parallel.totalA, 2.972268907563);
  parallel.readings.forEach(branch => near(branch.voltageV, 45));
  near(parallel.readings.reduce((sum, branch) => sum + branch.currentA, 0), parallel.totalA);
});

test('mixed circuit reproduces the worked example and the book meter exercise', () => {
  const example = analyzeResistorCircuit({ topology: 'mixed', resistances: [3, 6, 7], sourceVoltageV: 18 });
  near(example.resistanceOhm, 9);
  near(example.totalA, 2);
  near(example.readings[0].voltageV, 4);
  near(example.readings[0].currentA, 4 / 3);
  near(example.readings[1].currentA, 2 / 3);
  near(example.readings[2].voltageV, 14);
  const exercise = analyzeResistorCircuit({ topology: 'mixed', resistances: [5, 10, 8], sourceVoltageV: 102 });
  near(exercise.readings[0].currentA, 6);
  near(exercise.readings[1].currentA, 3);
  near(exercise.readings[2].voltageV, 72);
});

test('rheostat changes total current and load voltage while preserving equivalent resistance', () => {
  const base = { topology: 'parallel', resistances: [12, 12, 12], sourceVoltageV: 12 };
  const added = analyzeResistorCircuit({ ...base, rheostatOhm: 2 });
  near(added.resistanceOhm, 4);
  near(added.totalA, 2);
  near(added.networkVoltageV, 8);
  near(added.rheostatVoltageV, 4);
  for (const off of [{ closed: false }, { sourceVoltageV: 0 }]) {
    const result = analyzeResistorCircuit({ ...base, rheostatOhm: 30, ...off });
    near(result.resistanceOhm, 4);
    assert.equal(result.totalA, 0);
    result.readings.forEach(branch => near(branch.voltageV, 0));
  }
  assert.throws(() => analyzeResistorCircuit({ ...base, resistances: [12] }), RangeError);
});

test('bridge conserves both junction currents and agrees with the book equivalent resistance', () => {
  const base = { topology: 'bridge', resistances: [1, 1, 1, 2, 1], sourceVoltageV: 13 };
  const bridge = analyzeResistorCircuit(base);
  near(bridge.resistanceOhm, 13 / 11);
  near(bridge.totalA, 11);
  near(bridge.voltages.upper, 7);
  near(bridge.voltages.lower, 8);
  near(bridge.readings[4].currentA, -1);
  const [a, b, c, d, center] = bridge.readings.map(branch => branch.currentA);
  near(a - b - center, 0);
  near(c + center - d, 0);
  const opened = analyzeResistorCircuit({ ...base, bridgeClosed: false });
  near(opened.resistanceOhm, 1.2);
  near(opened.readings[4].currentA, 0);
  near(opened.readings[4].voltageV, -13 / 6);
  const balanced = analyzeResistorCircuit({ ...base, resistances: [1, 1, 1, 1, 10] });
  near(balanced.readings[4].currentA, 0);
  near(balanced.readings[4].voltageV, 0);
});

test('cell probes distinguish the terminals, load and switch in both book cases', () => {
  const example = { emfV: 2, loadOhm: 3.9, internalOhm: 0.1 };
  const reading = measureLoadedCell(example);
  near(reading.currentA, 0.5);
  near(reading.terminalV, 1.95);
  near(reading.loadV, 1.95);
  near(reading.internalV, 0.05);
  assert.equal(reading.switchV, 0);
  const exercise = { emfV: 15, loadOhm: 2.7, internalOhm: 0.3 };
  near(measureLoadedCell(exercise).terminalV, 13.5);
  assert.deepEqual(measureLoadedCell({ ...exercise, closed: false }), {
    currentA: 0, terminalV: 15, internalV: 0, loadV: 0, switchV: 15,
  });
  const ideal = measureLoadedCell({ ...exercise, internalOhm: 0 });
  near(ideal.terminalV, 15);
  assert.equal(ideal.internalV, 0);
});
