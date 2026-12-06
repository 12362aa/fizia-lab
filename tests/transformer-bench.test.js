import test from 'node:test';
import assert from 'node:assert/strict';
import { transformerBenchReading as reading, transformerEfficiencyExample } from '../src/physics/transformer-bench.js';

const base = { primaryVoltageV: 240, primaryCurrentA: 15, primaryTurns: 80, secondaryTurns: 300 };
test('transformer bench reproduces the printed p77 ideal example and keeps power equal', () => {
  const value = reading(base);
  assert.equal(value.secondaryVoltageV, 900);
  assert.equal(value.secondaryCurrentA, 4);
  assert.equal(value.primaryPowerW, 3600);
  assert.equal(value.secondaryPowerW, 3600);
  assert.equal(value.loadResistanceOhm, 225);
});
test('opening the ideal load keeps secondary voltage but removes load current and transferred power', () => {
  const value = reading({ ...base, loadClosed: false });
  assert.equal(value.secondaryVoltageV, 900);
  assert.equal(value.secondaryCurrentA, 0);
  assert.equal(value.primaryCurrentA, 0);
  assert.equal(value.primaryPowerW, 0);
  assert.equal(value.loadResistanceOhm, null);
  assert.equal(reading({ ...base, primaryVoltageV: 0 }).secondaryCurrentA, 0);
});
test('the AC flux illustration and secondary voltage have the stated quarter-cycle phase', () => {
  assert.equal(reading({ ...base, phaseDeg: 0 }).normalizedFlux, 1);
  assert.equal(reading({ ...base, phaseDeg: 0 }).secondaryInstantV, 0);
  assert.equal(reading({ ...base, phaseDeg: 90 }).normalizedFlux, 0);
  assert.ok(Math.abs(reading({ ...base, phaseDeg: 90 }).secondaryInstantV - Math.SQRT2 * 900) < 1e-9);
  assert.equal(reading({ ...base, phaseDeg: 180 }).normalizedFlux, -1);
  assert.equal(reading({ ...base, phaseDeg: 270 }).secondaryInstantV, -Math.SQRT2 * 900);
});
test('steady DC has zero secondary induction and never invents a primary current or input power', () => {
  const value = reading({ ...base, source: 'dc' });
  assert.equal(value.secondaryVoltageV, 0);
  assert.equal(value.secondaryCurrentA, 0);
  assert.equal(value.primaryCurrentA, null);
  assert.equal(value.primaryPowerW, null);
  assert.equal(value.normalizedFlux, null);
  assert.throws(() => reading({ ...base, primaryTurns: 0 }), RangeError);
});
test('independent measured efficiency example reports total loss without applying it to the turns ratio', () => {
  assert.deepEqual(transformerEfficiencyExample(250, 80), { outputPowerW: 200, lossPowerW: 50, efficiency: 80 });
  assert.deepEqual(transformerEfficiencyExample(250, 100), { outputPowerW: 250, lossPowerW: 0, efficiency: 100 });
  assert.throws(() => transformerEfficiencyExample(250, 101), RangeError);
});
