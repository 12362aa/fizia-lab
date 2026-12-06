import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/physics/induction.js';

const near = (actual, expected, tolerance = 1e-10) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);

test('series source current follows the ideal Ohm-law circuit used by the bench', () => {
  near(p.sourceCurrent(12, 3), 4);
  assert.equal(p.sourceCurrent(0, 3), 0);
  assert.throws(() => p.sourceCurrent(-1, 3), RangeError);
  assert.throws(() => p.sourceCurrent(12, 0), RangeError);
  assert.throws(() => p.sourceCurrent(Infinity, 3), TypeError);
});

test('mean current rate keeps direction and the selected interval explicit', () => {
  near(p.meanCurrentRate(0, 4, 0.05), 80);
  near(p.meanCurrentRate(4, 0, 0.05), -80);
  assert.equal(p.meanCurrentRate(2, 2, 0.5), 0);
  assert.throws(() => p.meanCurrentRate(0, 1, 0), RangeError);
  assert.throws(() => p.meanCurrentRate(NaN, 1, 1), TypeError);
});

test('mutual induction uses the signed Faraday reference and steady current gives no emf', () => {
  near(p.mutualInducedEmf(0.1, 4, 0.05), -8);
  near(p.mutualInducedEmf(0.1, -4, 0.05), 8);
  assert.equal(p.mutualInducedEmf(0.1, 0, 0.05), 0);
  assert.equal(p.mutualInducedEmf(0, 4, 0.05), 0);
  assert.throws(() => p.mutualInducedEmf(-0.1, 1, 1), RangeError);
  assert.throws(() => p.mutualInducedEmf(0.1, 1, 0), RangeError);
});

test('self induction opposes a rise or fall and reproduces the book neon example threshold', () => {
  near(p.selfInducedEmf(2.25, 4, 0.05), -180);
  near(p.selfInducedEmf(2.25, -4, 0.05), 180);
  assert.equal(p.selfInducedEmf(1, 0, 1), 0);
  assert.equal(p.neonThresholdReached(p.selfInducedEmf(2.25, -4, 0.05)), true);
  assert.equal(p.neonThresholdReached(179.99), false);
  assert.equal(p.neonThresholdReached(-180), true);
  assert.throws(() => p.selfInducedEmf(-1, 1, 1), RangeError);
  assert.throws(() => p.neonThresholdReached(10, 0), RangeError);
});

test('secondary open circuit retains emf but has zero current; closed circuit follows Ohm law', () => {
  assert.equal(p.secondaryCurrent(-0.2, 1000, false), 0);
  near(p.secondaryCurrent(-0.2, 1000, true), -0.0002);
  assert.throws(() => p.secondaryCurrent(1, 0), RangeError);
  assert.throws(() => p.secondaryCurrent(1, 1, 'closed'), TypeError);
});

test('galvanometer display deflection is signed, linear in range and visually clamped', () => {
  near(p.galvanometerDeflection(0.002, 0.005).angleDeg, 24);
  near(p.galvanometerDeflection(-0.005, 0.005).angleDeg, -60);
  assert.equal(p.galvanometerDeflection(0.01, 0.005).overRange, true);
  assert.equal(p.galvanometerDeflection(0, 0.005).angleDeg, 0);
  assert.throws(() => p.galvanometerDeflection(1, 0), RangeError);
  assert.throws(() => p.galvanometerDeflection(1, 1, 90), RangeError);
});
