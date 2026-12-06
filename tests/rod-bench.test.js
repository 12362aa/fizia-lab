import test from 'node:test';
import assert from 'node:assert/strict';
import { rodCircuitReading, rodEmf, rodInducedCurrentDirection, rodSweepReading } from '../src/physics/rod-bench.js';

const near = (actual, expected, tolerance = 1e-10) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);

test('display example derived from the book relation gives 0.14 V', () => {
  // Ministry textbook, printed p65 / PDF71: ε = Bℓv, θ is between v and B.
  near(rodEmf(0.2, 0.1, 7, 90), 0.14);
});

test('emf follows Bℓv sinθ and reaches zero at parallel motion', () => {
  near(rodEmf(0.7, 0.3, 4, 30), 0.42);
  near(rodEmf(0.7, 0.3, 4, 150), 0.42);
  assert.equal(rodEmf(0.7, 0.3, 4, 0), 0);
  assert.equal(rodEmf(0.7, 0.3, 4, 180), 0);
  assert.equal(rodEmf(0, 0.3, 4, 90), 0);
  assert.equal(rodEmf(0.7, 0.3, 0, 90), 0);
  assert.throws(() => rodEmf(-0.1, 0.3, 4, 90), RangeError);
  assert.throws(() => rodEmf(0.1, 0.3, -4, 90), RangeError);
  assert.throws(() => rodEmf(0.1, 0.3, 4, 181), RangeError);
  assert.throws(() => rodEmf(0.1, 0.3, 4, NaN), TypeError);
});

test('the Fleming right-hand reference reverses with either motion or field', () => {
  assert.equal(rodInducedCurrentDirection(1, 1, 0.14), 1); // up
  assert.equal(rodInducedCurrentDirection(-1, 1, 0.14), -1); // down
  assert.equal(rodInducedCurrentDirection(1, -1, 0.14), -1);
  assert.equal(rodInducedCurrentDirection(-1, -1, 0.14), 1);
  assert.equal(rodInducedCurrentDirection(1, 1, 0), 0);
  assert.throws(() => rodInducedCurrentDirection(2, 1, 1), RangeError);
});

test('open circuit retains induced emf but removes loop current; closed load uses its resistance', () => {
  const setup = { fieldT: 0.2, lengthM: 0.1, speedMps: 7, angleDeg: 90, resistanceOhm: 10 };
  const closed = rodCircuitReading({ ...setup, closed: true });
  near(closed.emfV, 0.14);
  near(closed.currentA, 0.014);
  assert.equal(closed.direction, 1);
  const open = rodCircuitReading({ ...setup, closed: false });
  near(open.emfV, 0.14);
  assert.equal(open.currentA, 0);
  assert.equal(open.direction, 0);
  assert.equal(open.emfDirection, 1);
  assert.throws(() => rodCircuitReading({ ...setup, resistanceOhm: 0 }), RangeError);
  assert.throws(() => rodCircuitReading({ ...setup, closed: 'yes' }), TypeError);
});

test('swept area and flux recover Bℓv from the printed p65 derivation', () => {
  const setup = { fieldT: 0.2, lengthM: 0.1, speedMps: 7, angleDeg: 90 };
  const result = rodSweepReading({ ...setup, displacementM: 0.14 });
  near(result.areaChangeM2, 0.014);
  near(result.fluxChangeWb, 0.0028);
  near(result.elapsedS, 0.02);
  near(result.meanEmfV, 0.14);
  for (const displacementM of [-0.28, -0.07, 0.07, 0.28]) {
    const sweep = rodSweepReading({ ...setup, displacementM });
    near(sweep.meanEmfV, result.emfV);
    assert.equal(Math.sign(sweep.fluxChangeWb), Math.sign(displacementM));
  }
  const reversed = rodSweepReading({ ...setup, displacementM: 0.14, fieldIntoPageSign: -1 });
  near(reversed.fluxChangeWb, -result.fluxChangeWb);
  near(reversed.meanEmfV, result.meanEmfV);
});

test('swept-flux model handles oblique fields, zeros and an undefined zero-time quotient', () => {
  const setup = { fieldT: 0.2, lengthM: 0.1, speedMps: 7, angleDeg: 30, displacementM: 0.14 };
  near(rodSweepReading(setup).meanEmfV, 0.07);
  assert.equal(rodSweepReading({ ...setup, angleDeg: 0 }).meanEmfV, 0);
  assert.equal(rodSweepReading({ ...setup, fieldT: 0 }).meanEmfV, 0);
  assert.equal(rodSweepReading({ ...setup, displacementM: 0 }).meanEmfV, null);
  assert.equal(rodSweepReading({ ...setup, speedMps: 0 }).elapsedS, null);
  assert.throws(() => rodSweepReading({ ...setup, displacementM: NaN }), TypeError);
});
