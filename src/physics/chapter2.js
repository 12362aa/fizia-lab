/** SI calculation model. Positive signed fields follow the stated diagram reference. */
export const MU_AIR = 4 * Math.PI * 1e-7;
export const MU_IRON_EXAMPLE = 1.63e-2;
function finite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
}
function positive(value, name) {
  finite(value, name); if (value <= 0) throw new RangeError(`${name} must be positive`); return value;
}
function nonnegative(value, name) {
  finite(value, name); if (value < 0) throw new RangeError(`${name} must be nonnegative`); return value;
}
function turns(value) {
  positive(value, 'turns'); if (!Number.isInteger(value)) throw new RangeError('turns must be an integer'); return value;
}
function sinDegrees(angle) {
  finite(angle, 'angle');
  const remainder = ((angle % 360) + 360) % 360;
  if (remainder === 0 || remainder === 180) return 0;
  return Math.sin(angle * Math.PI / 180);
}

/** Uniform flux normal to the area: B = Φm/A. */
export function fieldFromFlux(fluxWb, areaM2) {
  return finite(fluxWb, 'fluxWb') / positive(areaM2, 'areaM2');
}
/** Sign is relative to current out of the page (positive). */
export function straightWireField(currentA, distanceM, permeability = MU_AIR) {
  return positive(permeability, 'permeability') * finite(currentA, 'currentA') / (2 * Math.PI * positive(distanceM, 'distanceM'));
}
/** Angles are measured anticlockwise from the right of the wire. */
export function straightWireProbe(currentA, distanceM, azimuthDegrees) {
  finite(azimuthDegrees, 'azimuthDegrees');
  const signed = straightWireField(currentA, distanceM);
  const azimuth = azimuthDegrees + (signed > 0 ? 90 : -90);
  return {
    fieldT: Math.abs(signed),
    tangentDegrees: signed === 0 ? null : ((azimuth % 360) + 360) % 360,
    direction: Math.sign(signed),
  };
}
/** At the centre; positive current is anticlockwise as viewed from the chosen face. */
export function circularCoilField(currentA, numberOfTurns, radiusM, permeability = MU_AIR) {
  return positive(permeability, 'permeability') * turns(numberOfTurns) * finite(currentA, 'currentA') / (2 * positive(radiusM, 'radiusM'));
}
/** Long-solenoid approximation, on its axis well inside. */
export function solenoidField(currentA, numberOfTurns, lengthM, permeability = MU_AIR) {
  return positive(permeability, 'permeability') * turns(numberOfTurns) * finite(currentA, 'currentA') / positive(lengthM, 'lengthM');
}
/** The positive axis points toward the coil face on the right of the bench. */
export function coilFieldReading({ type, currentA, numberOfTurns, dimensionM, permeability = MU_AIR }) {
  const calculate = type === 'circular' ? circularCoilField : type === 'solenoid' ? solenoidField : null;
  if (!calculate) throw new RangeError('Unknown coil type');
  const signedFieldT = calculate(currentA, numberOfTurns, dimensionM, permeability);
  const direction = Math.sign(signedFieldT);
  return {
    fieldT: Math.abs(signedFieldT), direction,
    rightPole: direction === 0 ? null : direction > 0 ? 'N' : 'S',
    leftPole: direction === 0 ? null : direction > 0 ? 'S' : 'N',
    densityPerM: type === 'solenoid' ? numberOfTurns / dimensionM : null,
  };
}
/** True angle between two vectors that can each reverse along their reference direction. */
export function magneticDirectionAngle(referenceDegrees, first, second) {
  finite(referenceDegrees, 'referenceDegrees');
  finite(first, 'first direction');
  finite(second, 'second direction');
  if (referenceDegrees < 0 || referenceDegrees > 180) throw new RangeError('reference angle must be in [0, 180]');
  if (first === 0 || second === 0) return null;
  return Math.sign(first) === Math.sign(second) ? referenceDegrees : 180 - referenceDegrees;
}

/** z points towards viewer; B is along signed x, positive wire direction makes α above +x. */
export function wireForceZ(fieldT, signedCurrentA, lengthM, alphaDegrees) {
  finite(fieldT, 'fieldT'); finite(signedCurrentA, 'signedCurrentA'); nonnegative(lengthM, 'lengthM');
  const result = -fieldT * signedCurrentA * lengthM * sinDegrees(alphaDegrees);
  return result === 0 ? 0 : result;
}
/** Positive signed result denotes attraction; magnitude is force on either equal length. */
export function parallelWiresForce(current1A, current2A, lengthM, separationM, permeability = MU_AIR) {
  return positive(permeability, 'permeability') * finite(current1A, 'current1A') * finite(current2A, 'current2A')
    * nonnegative(lengthM, 'lengthM') / (2 * Math.PI * positive(separationM, 'separationM'));
}
/** Signed magnetic moment along chosen coil normal, in A.m². */
export function magneticMoment(currentA, areaM2, numberOfTurns) {
  return finite(currentA, 'currentA') * nonnegative(areaM2, 'areaM2') * turns(numberOfTurns);
}
/** Signed z torque: moment normal lies α above +x, field is signed x. */
export function coilTorqueZ(fieldT, currentA, areaM2, numberOfTurns, alphaDegrees) {
  const result = -finite(fieldT, 'fieldT') * magneticMoment(currentA, areaM2, numberOfTurns) * sinDegrees(alphaDegrees);
  return result === 0 ? 0 : result;
}
/** Calibrated moving-coil meter; sensitivity in degrees per ampere. */
export function galvanometerDeflection(currentA, sensitivityDegPerA) {
  return finite(currentA, 'currentA') * positive(sensitivityDegPerA, 'sensitivityDegPerA');
}
export function ammeterShunt(galvanometerOhm, fullScaleGalvanometerA, desiredRangeA) {
  positive(galvanometerOhm, 'galvanometerOhm'); positive(fullScaleGalvanometerA, 'fullScaleGalvanometerA'); positive(desiredRangeA, 'desiredRangeA');
  if (desiredRangeA <= fullScaleGalvanometerA) throw new RangeError('desired range must exceed the original range');
  return fullScaleGalvanometerA * galvanometerOhm / (desiredRangeA - fullScaleGalvanometerA);
}
export function ammeterCurrents(totalCurrentA, galvanometerOhm, shuntOhm) {
  finite(totalCurrentA, 'totalCurrentA'); positive(galvanometerOhm, 'galvanometerOhm'); positive(shuntOhm, 'shuntOhm');
  const galvanometerA = totalCurrentA * shuntOhm / (galvanometerOhm + shuntOhm);
  return { galvanometerA, shuntA: totalCurrentA - galvanometerA, equivalentOhm: galvanometerOhm * shuntOhm / (galvanometerOhm + shuntOhm) };
}
export function voltmeterMultiplier(galvanometerOhm, fullScaleGalvanometerA, desiredRangeV) {
  positive(galvanometerOhm, 'galvanometerOhm'); positive(fullScaleGalvanometerA, 'fullScaleGalvanometerA'); positive(desiredRangeV, 'desiredRangeV');
  if (desiredRangeV < fullScaleGalvanometerA * galvanometerOhm) throw new RangeError('range is below the original galvanometer voltage');
  return desiredRangeV / fullScaleGalvanometerA - galvanometerOhm;
}
export function voltmeterCurrent(voltageV, galvanometerOhm, multiplierOhm) {
  finite(voltageV, 'voltageV'); positive(galvanometerOhm, 'galvanometerOhm'); nonnegative(multiplierOhm, 'multiplierOhm');
  return voltageV / (galvanometerOhm + multiplierOhm);
}
/** Reference current is the current through the same load before the meter is inserted. */
export function ammeterLoading(referenceA, loadOhm, meterOhm) {
  const supplyV = nonnegative(referenceA, 'referenceA') * positive(loadOhm, 'loadOhm');
  const currentA = supplyV / (loadOhm + nonnegative(meterOhm, 'meterOhm'));
  return { supplyV, currentA, loadV: currentA * loadOhm };
}

/** A divider of two equal resistances, with the meter connected across the second. */
export function voltmeterLoading(referenceV, loadOhm, meterOhm) {
  const supplyV = 2 * nonnegative(referenceV, 'referenceV');
  positive(loadOhm, 'loadOhm');
  positive(meterOhm, 'meterOhm');
  const parallelOhm = loadOhm * meterOhm / (loadOhm + meterOhm);
  const totalA = supplyV / (loadOhm + parallelOhm);
  const voltageV = totalA * parallelOhm;
  return { supplyV, voltageV, totalA, loadA: voltageV / loadOhm };
}

/** A series ohmmeter; Infinity explicitly denotes open probes. */
export function ohmmeterCurrent(emfV, internalTotalOhm, unknownOhm) {
  positive(emfV, 'emfV'); positive(internalTotalOhm, 'internalTotalOhm');
  if (unknownOhm === Infinity) return 0;
  return emfV / (internalTotalOhm + nonnegative(unknownOhm, 'unknownOhm'));
}

export const OHMMETER = Object.freeze({ batteryV: 1.5, coilOhm: 250, fixedOhm: 3000, fullScaleA: 400e-6, maxAdjustOhm: 6565 });

/** Indicated resistance uses the printed scale, calibrated for the original battery. */
export function ohmmeterReading(emfV, adjustOhm, unknownOhm) {
  const { batteryV, coilOhm, fixedOhm, fullScaleA, maxAdjustOhm } = OHMMETER;
  nonnegative(adjustOhm, 'adjustOhm');
  if (adjustOhm > maxAdjustOhm) throw new RangeError('adjustOhm exceeds the rheostat range');
  const internalOhm = coilOhm + fixedOhm + adjustOhm;
  const currentA = ohmmeterCurrent(emfV, internalOhm, unknownOhm);
  const fraction = currentA / fullScaleA;
  const zeroAdjustOhm = emfV / fullScaleA - coilOhm - fixedOhm;
  const scaleOhm = batteryV / fullScaleA;
  const zeroCorrect = Math.abs(adjustOhm - zeroAdjustOhm) < 1e-8;
  const zeroReachable = zeroAdjustOhm >= -1e-8 && zeroAdjustOhm <= maxAdjustOhm + 1e-8;
  const overload = fraction > 1 + 1e-12;
  const indicatedOhm = currentA === 0 ? Infinity : overload ? null : scaleOhm * Math.max(0, 1 / fraction - 1);
  return { currentA, fraction, internalOhm, indicatedOhm, zeroCorrect, zeroReachable, overload };
}
