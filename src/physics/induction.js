/** Pure calculations for the mutual/self-induction laboratory. SI units throughout. */
function finite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
}

function positive(value, name) {
  finite(value, name);
  if (value <= 0) throw new RangeError(`${name} must be positive`);
  return value;
}

function nonNegative(value, name) {
  finite(value, name);
  if (value < 0) throw new RangeError(`${name} must not be negative`);
  return value;
}

/** Ideal-source steady current in the series circuit shown on the bench, A. */
export function sourceCurrent(voltageV, totalResistanceOhm) {
  nonNegative(voltageV, 'voltageV');
  positive(totalResistanceOhm, 'totalResistanceOhm');
  return voltageV / totalResistanceOhm;
}

/** Mean signed current-change rate over a user-selected interval, A/s. */
export function meanCurrentRate(initialCurrentA, finalCurrentA, intervalS) {
  finite(initialCurrentA, 'initialCurrentA');
  finite(finalCurrentA, 'finalCurrentA');
  positive(intervalS, 'intervalS');
  return (finalCurrentA - initialCurrentA) / intervalS;
}

/** Signed mean secondary emf for the positive references drawn by the bench, V. */
export function mutualInducedEmf(mutualInductanceH, deltaPrimaryCurrentA, intervalS) {
  nonNegative(mutualInductanceH, 'mutualInductanceH');
  finite(deltaPrimaryCurrentA, 'deltaPrimaryCurrentA');
  positive(intervalS, 'intervalS');
  const emf = -mutualInductanceH * deltaPrimaryCurrentA / intervalS;
  return emf === 0 ? 0 : emf;
}

/** Signed mean self-induced emf; its reference opposes the change in coil current, V. */
export function selfInducedEmf(inductanceH, deltaCurrentA, intervalS) {
  nonNegative(inductanceH, 'inductanceH');
  finite(deltaCurrentA, 'deltaCurrentA');
  positive(intervalS, 'intervalS');
  const emf = -inductanceH * deltaCurrentA / intervalS;
  return emf === 0 ? 0 : emf;
}

/** Secondary-loop current, A. An open loop has emf but carries no current. */
export function secondaryCurrent(emfV, resistanceOhm, closed = true) {
  finite(emfV, 'emfV');
  positive(resistanceOhm, 'resistanceOhm');
  if (typeof closed !== 'boolean') throw new TypeError('closed must be boolean');
  return closed ? emfV / resistanceOhm : 0;
}

/** The book cites about 180 V for the neon-lamp demonstration; this is a threshold display, not a lamp model. */
export function neonThresholdReached(emfV, thresholdV = 180) {
  finite(emfV, 'emfV');
  positive(thresholdV, 'thresholdV');
  return Math.abs(emfV) >= thresholdV;
}

/** Linear display scale for the galvanometer; this is a chosen interface calibration, not a book constant. */
export function galvanometerDeflection(currentA, fullScaleCurrentA, maxAngleDeg = 60) {
  finite(currentA, 'currentA');
  positive(fullScaleCurrentA, 'fullScaleCurrentA');
  positive(maxAngleDeg, 'maxAngleDeg');
  if (maxAngleDeg >= 90) throw new RangeError('maxAngleDeg must be less than 90');
  const fraction = Math.max(-1, Math.min(1, currentA / fullScaleCurrentA));
  return { angleDeg: fraction * maxAngleDeg, overRange: Math.abs(currentA) > fullScaleCurrentA };
}
