/** Chapter 5 calculations. Constants follow the ministry book, rather than newer rounded tables. */
export const PLANCK = 6.625e-34; // J.s
export const LIGHT_SPEED = 3e8; // m/s
export const ELEMENTARY_CHARGE = 1.6e-19; // C, magnitude
export const ELECTRON_MASS = 9.1e-31; // kg

const finite = (value, name) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
};
const positive = (value, name) => {
  finite(value, name);
  if (value <= 0) throw new RangeError(`${name} must be positive`);
  return value;
};
const nonNegative = (value, name) => {
  finite(value, name);
  if (value < 0) throw new RangeError(`${name} must not be negative`);
  return value;
};

export function frequencyFromWavelength(wavelengthM) {
  return LIGHT_SPEED / positive(wavelengthM, 'wavelengthM');
}
export function photonEnergy(frequencyHz) {
  return PLANCK * positive(frequencyHz, 'frequencyHz');
}
export function quantizedEnergy(frequencyHz, quantumNumber) {
  positive(frequencyHz, 'frequencyHz');
  if (!Number.isInteger(quantumNumber) || quantumNumber < 0) throw new RangeError('quantumNumber must be a non-negative integer');
  return quantumNumber * PLANCK * frequencyHz;
}
export function photonMomentum(wavelengthM) {
  return PLANCK / positive(wavelengthM, 'wavelengthM');
}
/** Equivalent mass E/c² in the textbook's terminology. This is not photon rest mass. */
export function photonEquivalentMass(frequencyHz) {
  return photonEnergy(frequencyHz) / LIGHT_SPEED ** 2;
}
export function photonFlux(powerW, frequencyHz) {
  return nonNegative(powerW, 'powerW') / photonEnergy(frequencyHz);
}
/** Complete reflection back along the incident direction, with normal incidence. */
export function reflectedBeamForce(powerW) {
  return 2 * nonNegative(powerW, 'powerW') / LIGHT_SPEED;
}
/** Relative Wien shift; no numerical Wien constant is added to the curriculum. */
export function thermalPeakRatio(temperatureK, referenceTemperatureK) {
  return positive(referenceTemperatureK, 'referenceTemperatureK') / positive(temperatureK, 'temperatureK');
}
export function thresholdFrequency(workFunctionJ) {
  return positive(workFunctionJ, 'workFunctionJ') / PLANCK;
}
export function photoelectricEffect(frequencyHz, workFunctionJ) {
  const energyJ = photonEnergy(frequencyHz);
  positive(workFunctionJ, 'workFunctionJ');
  const excess = energyJ - workFunctionJ;
  // Protect an exactly represented threshold against subtraction roundoff only.
  const tolerance = Number.EPSILON * Math.max(energyJ, workFunctionJ) * 4;
  const released = excess >= -tolerance;
  const kineticEnergyJ = released ? Math.max(0, excess) : 0;
  return { released, photonEnergyJ: energyJ, kineticEnergyJ, speedMps: Math.sqrt(2 * kineticEnergyJ / ELECTRON_MASS) };
}
export function deBroglieWavelength(momentumKgMps) {
  return PLANCK / positive(momentumKgMps, 'momentumKgMps');
}
/** Classical acceleration from rest used by the book. UI is limited to low voltages. */
export function acceleratedElectron(voltageV) {
  nonNegative(voltageV, 'voltageV');
  const kineticEnergyJ = ELEMENTARY_CHARGE * voltageV;
  const speedMps = Math.sqrt(2 * kineticEnergyJ / ELECTRON_MASS);
  return {
    kineticEnergyJ,
    speedMps,
    momentumKgMps: ELECTRON_MASS * speedMps,
    wavelengthM: voltageV === 0 ? null : deBroglieWavelength(ELECTRON_MASS * speedMps),
  };
}
