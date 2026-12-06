/** Pure chapter-three calculations. Inputs and outputs use SI units. */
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
function angle(value) { return finite(value, 'angleDeg') * Math.PI / 180; }
function cleanZero(value) { return value === 0 ? 0 : value; }
function trigZero(value) { return Math.abs(value) < 1e-14 ? 0 : value; }

/** Flux of one turn; angle is between B and the normal to the plane. Wb. */
export function magneticFlux(fieldT, areaM2, normalAngleDeg) {
  nonNegative(fieldT, 'fieldT'); nonNegative(areaM2, 'areaM2');
  return cleanZero(fieldT * areaM2 * trigZero(Math.cos(angle(normalAngleDeg))));
}

/** Signed mean induced emf, V. ΔΦ is flux change in ONE turn. */
export function faradayEmf(turns, deltaFluxWb, deltaTimeS) {
  positive(turns, 'turns'); finite(deltaFluxWb, 'deltaFluxWb'); positive(deltaTimeS, 'deltaTimeS');
  return cleanZero(-turns * deltaFluxWb / deltaTimeS);
}

/** Resistive closed secondary only; self-inductance and transient dynamics omitted. A. */
export function inducedCurrent(emfV, resistanceOhm) {
  finite(emfV, 'emfV'); positive(resistanceOhm, 'resistanceOhm');
  return cleanZero(emfV / resistanceOhm);
}

/** Signed mean self-induced emf, V; L is a nonnegative magnitude in H. */
export function selfInducedEmf(inductanceH, deltaCurrentA, deltaTimeS) {
  nonNegative(inductanceH, 'inductanceH'); finite(deltaCurrentA, 'deltaCurrentA'); positive(deltaTimeS, 'deltaTimeS');
  return cleanZero(-inductanceH * deltaCurrentA / deltaTimeS);
}

/** Signed mean secondary emf, V; positive coupling reference is declared in the drawing. */
export function mutualInducedEmf(mutualH, deltaPrimaryCurrentA, deltaTimeS) {
  nonNegative(mutualH, 'mutualH'); finite(deltaPrimaryCurrentA, 'deltaPrimaryCurrentA'); positive(deltaTimeS, 'deltaTimeS');
  return cleanZero(-mutualH * deltaPrimaryCurrentA / deltaTimeS);
}

/** Magnitude Bℓv sinθ; θ is between velocity and B and must lie in [0,180]. V. */
export function motionalEmf(fieldT, lengthM, speedMps, velocityFieldAngleDeg = 90) {
  nonNegative(fieldT, 'fieldT'); nonNegative(lengthM, 'lengthM'); nonNegative(speedMps, 'speedMps');
  finite(velocityFieldAngleDeg, 'velocityFieldAngleDeg');
  if (velocityFieldAngleDeg < 0 || velocityFieldAngleDeg > 180) throw new RangeError('velocityFieldAngleDeg must lie in [0,180]');
  return cleanZero(fieldT * lengthM * speedMps * trigZero(Math.sin(angle(velocityFieldAngleDeg))));
}

/** For the perpendicular rod diagram: x right, y up, B into screen is +1. */
export function rodCurrentDirection(velocityDirection, fieldIntoScreen) {
  if (![-1, 0, 1].includes(velocityDirection) || ![-1, 0, 1].includes(fieldIntoScreen)) throw new RangeError('directions must be -1, 0 or 1');
  return velocityDirection * fieldIntoScreen;
}

/** Peak emf of a uniformly rotating ideal generator, V. f may be zero (stationary). */
export function generatorPeakEmf(turns, fieldT, areaM2, frequencyHz) {
  positive(turns, 'turns'); nonNegative(fieldT, 'fieldT'); nonNegative(areaM2, 'areaM2'); nonNegative(frequencyHz, 'frequencyHz');
  return turns * fieldT * areaM2 * 2 * Math.PI * frequencyHz;
}

/** θ=0: coil plane perpendicular to B, emf zero; positive rotation reference. V. */
export function generatorEmf(peakEmfV, rotationAngleDeg, rectified = false) {
  nonNegative(peakEmfV, 'peakEmfV');
  if (typeof rectified !== 'boolean') throw new TypeError('rectified must be boolean');
  const emf = cleanZero(peakEmfV * trigZero(Math.sin(angle(rotationAngleDeg))));
  return rectified ? Math.abs(emf) : emf;
}

/** RMS for a sine wave only; it is not the arithmetic average. */
export function sineEffectiveValue(peakValue) { return nonNegative(peakValue, 'peakValue') / Math.SQRT2; }

/** Ideal transformer with perfect coupling and no power loss. Effective V and A. */
export function idealTransformer(primaryVoltageV, primaryCurrentA, primaryTurns, secondaryTurns) {
  nonNegative(primaryVoltageV, 'primaryVoltageV'); nonNegative(primaryCurrentA, 'primaryCurrentA');
  positive(primaryTurns, 'primaryTurns'); positive(secondaryTurns, 'secondaryTurns');
  const ratio = secondaryTurns / primaryTurns;
  const secondaryVoltageV = primaryVoltageV * ratio;
  const secondaryCurrentA = primaryCurrentA / ratio;
  return { ratio, secondaryVoltageV, secondaryCurrentA, primaryPowerW: primaryVoltageV * primaryCurrentA, secondaryPowerW: secondaryVoltageV * secondaryCurrentA };
}

/** Efficiency definition in percent. No model of transformer losses is implied. */
export function efficiencyPercent(inputPowerW, outputPowerW) {
  positive(inputPowerW, 'inputPowerW'); nonNegative(outputPowerW, 'outputPowerW');
  if (outputPowerW > inputPowerW) throw new RangeError('outputPowerW must not exceed inputPowerW');
  return 100 * outputPowerW / inputPowerW;
}

/** Lenz direction viewed from magnet toward near coil face. motion: +1 approach, -1 retreat. */
export function lenzFace(pole, motion) {
  if (!['N', 'S'].includes(pole)) throw new TypeError('pole must be N or S');
  if (![-1, 0, 1].includes(motion)) throw new RangeError('motion must be -1, 0 or 1');
  if (motion === 0) return { pole: null, clockwise: null, interaction: 'none' };
  const nearPole = motion === 1 ? pole : (pole === 'N' ? 'S' : 'N');
  return { pole: nearPole, clockwise: nearPole === 'S', interaction: motion === 1 ? 'repulsion' : 'attraction' };
}

/** Signed flux change per turn; positive flux is toward the viewer on the magnet side. motion: +1 approaches, -1 retreats. Wb. */
export function magnetFluxChange(pole, motion, magnitudeWb) {
  if (!['N', 'S'].includes(pole)) throw new TypeError('pole must be N or S');
  if (![-1, 0, 1].includes(motion)) throw new RangeError('motion must be -1, 0 or 1');
  nonNegative(magnitudeWb, 'magnitudeWb');
  if (motion === 0) return 0;
  return cleanZero((pole === 'N' ? -1 : 1) * motion * magnitudeWb);
}

/** Linear galvanometer scale; fullScaleCurrentA maps to maxAngleDeg. Angle is a display-model value. */
export function galvanometerDeflection(currentA, fullScaleCurrentA, maxAngleDeg = 60) {
  finite(currentA, 'currentA'); positive(fullScaleCurrentA, 'fullScaleCurrentA'); positive(maxAngleDeg, 'maxAngleDeg');
  if (maxAngleDeg >= 90) throw new RangeError('maxAngleDeg must be less than 90');
  const fraction = Math.max(-1, Math.min(1, currentA / fullScaleCurrentA));
  return { angleDeg: cleanZero(fraction * maxAngleDeg), overRange: Math.abs(currentA) > fullScaleCurrentA };
}

/** Conceptual commutated motor phases. θ=0: plane parallel to B, maximum torque. */
export function motorPhase(rotationAngleDeg) {
  finite(rotationAngleDeg, 'rotationAngleDeg');
  const normalized = ((rotationAngleDeg % 360) + 360) % 360;
  const cosine = trigZero(Math.cos(angle(normalized)));
  return { angleDeg: normalized, relativeTorque: Math.abs(cosine), currentSign: cosine === 0 ? 0 : Math.sign(cosine), atCommutation: cosine === 0 };
}
