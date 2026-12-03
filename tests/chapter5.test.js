import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/physics/chapter5.js';

const relative = (actual, expected, tolerance = 1e-11) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(Math.abs(expected), Number.MIN_VALUE), `${actual} ≠ ${expected}`);

test('ministry constants are explicit, including h = 6.625e-34', () => {
  assert.equal(p.PLANCK, 6.625e-34);
  assert.equal(p.LIGHT_SPEED, 3e8);
  assert.equal(p.ELEMENTARY_CHARGE, 1.6e-19);
  assert.equal(p.ELECTRON_MASS, 9.1e-31);
});
test('wavelength, energy, momentum and equivalent mass obey the same photon identities', () => {
  const wavelength = 500e-9;
  const frequency = p.frequencyFromWavelength(wavelength);
  relative(frequency, 6e14);
  relative(p.photonEnergy(frequency), 3.975e-19);
  relative(p.photonMomentum(wavelength), 1.325e-27);
  relative(p.photonEquivalentMass(frequency), 4.416666666666667e-36);
  relative(p.photonMomentum(wavelength) * p.LIGHT_SPEED, p.photonEnergy(frequency));
  relative(p.photonEquivalentMass(frequency) * p.LIGHT_SPEED, p.photonMomentum(wavelength));
  assert.throws(() => p.frequencyFromWavelength(0), RangeError);
  assert.throws(() => p.photonEnergy(-1), RangeError);
  assert.throws(() => p.photonMomentum(NaN), TypeError);
  assert.throws(() => p.photonEquivalentMass(Infinity), TypeError);
});
test('Planck energy levels require integer quantum numbers and equal energy steps', () => {
  assert.equal(p.quantizedEnergy(6e14, 0), 0);
  relative(p.quantizedEnergy(6e14, 3), 1.1925e-18);
  relative(p.quantizedEnergy(6e14, 3) - p.quantizedEnergy(6e14, 2), p.photonEnergy(6e14));
  assert.throws(() => p.quantizedEnergy(1e14, 1.5), RangeError);
  assert.throws(() => p.quantizedEnergy(1e14, -1), RangeError);
});
test('complete reflection matches the non-conflicting 1 W textbook example', () => {
  relative(p.reflectedBeamForce(1), 6.666666666666667e-9);
  assert.equal(p.reflectedBeamForce(0), 0);
  relative(p.reflectedBeamForce(10), 10 * p.reflectedBeamForce(1));
  assert.throws(() => p.reflectedBeamForce(-1), RangeError);
});
test('photon flux times photon energy recovers input power', () => {
  relative(p.photonFlux(2, 6e14), 5.031446540880503e18);
  relative(p.photonFlux(2, 6e14) * p.photonEnergy(6e14), 2);
  assert.equal(p.photonFlux(0, 6e14), 0);
  assert.throws(() => p.photonFlux(1, 0), RangeError);
  assert.throws(() => p.photonFlux(-1, 6e14), RangeError);
});
test('Wien comparison uses temperature ratios rather than an unstated constant', () => {
  assert.equal(p.thermalPeakRatio(3000, 6000), 2);
  assert.equal(p.thermalPeakRatio(6000, 6000), 1);
  assert.equal(p.thermalPeakRatio(6000, 3000), 0.5);
  assert.throws(() => p.thermalPeakRatio(0, 6000), RangeError);
});
test('photoelectric threshold, lack of emission below it and energy conservation are explicit', () => {
  const work = 3.3125e-19; // constructed fixture: h × 5e14, not a material claim
  relative(p.thresholdFrequency(work), 5e14);
  assert.equal(p.photoelectricEffect(4e14, work).released, false);
  assert.equal(p.photoelectricEffect(4e14, work).kineticEnergyJ, 0);
  const atThreshold = p.photoelectricEffect(5e14, work);
  assert.equal(atThreshold.released, true);
  assert.equal(atThreshold.kineticEnergyJ, 0);
  assert.equal(atThreshold.speedMps, 0);
  const above = p.photoelectricEffect(6e14, work);
  relative(above.kineticEnergyJ, 6.625e-20);
  relative(above.kineticEnergyJ + work, above.photonEnergyJ);
  relative(0.5 * p.ELECTRON_MASS * above.speedMps ** 2, above.kineticEnergyJ);
  assert.throws(() => p.photoelectricEffect(5e14, 0), RangeError);
});
test('de Broglie wavelength decreases with momentum, with valid positive-domain guards', () => {
  relative(p.deBroglieWavelength(6.625e-25), 1e-9);
  relative(p.deBroglieWavelength(1.325e-24), 0.5e-9);
  assert.throws(() => p.deBroglieWavelength(0), RangeError);
  assert.throws(() => p.deBroglieWavelength(-1), RangeError);
});
test('accelerated electron independently conserves eV = KE and momentum = mv', () => {
  const result = p.acceleratedElectron(100);
  relative(result.kineticEnergyJ, 1.6e-17);
  // Expected values independently calculated with Python Decimal (40-digit precision).
  relative(result.speedMps, 5929994.533288809);
  relative(result.momentumKgMps, 5.396295025292817e-24);
  relative(result.wavelengthM, 1.227694180719949e-10);
  relative(0.5 * p.ELECTRON_MASS * result.speedMps ** 2, p.ELEMENTARY_CHARGE * 100);
  relative(p.acceleratedElectron(400).wavelengthM, result.wavelengthM / 2);
  assert.deepEqual(p.acceleratedElectron(0), {kineticEnergyJ:0,speedMps:0,momentumKgMps:0,wavelengthM:null});
  assert.throws(() => p.acceleratedElectron(-1), RangeError);
});
