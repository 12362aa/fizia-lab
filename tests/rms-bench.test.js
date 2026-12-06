import test from 'node:test';
import assert from 'node:assert/strict';
import { sineHeatingComparison } from '../src/physics/rms-bench.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('ministry p70 effective 10 A gives the same heat as 10 A DC in the same resistance', () => {
  const r = sineHeatingComparison(10 * Math.sqrt(2), 10, 4, 10);
  near(r.effectiveA, 10);
  near(r.durationS, 0.2);
  near(r.acAveragePowerW, 400);
  near(r.dcPowerW, 400);
  near(r.acHeatJ, 80);
  near(r.dcHeatJ, 80);
});

test('zero AC has no heating and an equal peak DC heats twice as much over full cycles', () => {
  const zero = sineHeatingComparison(0, 0, 4, 1);
  assert.equal(zero.acHeatJ, 0);
  assert.equal(zero.dcHeatJ, 0);
  const r = sineHeatingComparison(10, 10, 4, 5);
  near(r.dcHeatJ, 2 * r.acHeatJ);
  near(sineHeatingComparison(10, 10, 8, 10).acHeatJ, 4 * r.acHeatJ);
  assert.throws(() => sineHeatingComparison(1, 1, 0, 1), RangeError);
  assert.throws(() => sineHeatingComparison(1, 1, 1, 1.5), RangeError);
  assert.throws(() => sineHeatingComparison(1, 1, 1, 1, 0), RangeError);
  assert.throws(() => sineHeatingComparison(-1, 1, 1, 1), RangeError);
  assert.throws(() => sineHeatingComparison(NaN, 1, 1, 1), TypeError);
});
