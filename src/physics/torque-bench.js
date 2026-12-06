import { coilTorqueZ, magneticDirectionAngle, magneticMoment } from './chapter2.js';

/** A square coil, pivoted about the midpoints of opposite sides. SI units. */
export function torqueBenchReading({ fieldT, currentA, areaM2, turns, angleDeg, connected = true }) {
  const current = connected ? currentA : 0;
  // Existing chapter functions validate the input and preserve the book's direction convention.
  const moment = magneticMoment(current, areaM2, turns);
  const signedTorque = coilTorqueZ(fieldT, current, areaM2, turns, angleDeg);
  const thetaDeg = magneticDirectionAngle(angleDeg, current, fieldT);
  const sideM = Math.sqrt(areaM2);
  const forceN = Math.abs(fieldT * current * turns * sideM);
  const leverM = sideM * Math.abs(Math.sin(angleDeg * Math.PI / 180));
  return {
    currentA: current, momentAm2: Math.abs(moment), signedTorqueNm: signedTorque,
    torqueNm: Math.abs(signedTorque), maximumTorqueNm: Math.abs(fieldT * moment),
    sideM, forceN, leverM: Math.abs(leverM) < 1e-12 ? 0 : leverM,
    thetaDeg, planeAngleDeg: thetaDeg === null ? null : Math.abs(90 - thetaDeg),
  };
}
