/** Calculations for a straight conductor moving on rails in the ministry-book setup. */
function finite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
}

function nonNegative(value, name) {
  finite(value, name);
  if (value < 0) throw new RangeError(`${name} must not be negative`);
  return value;
}

function positive(value, name) {
  finite(value, name);
  if (value <= 0) throw new RangeError(`${name} must be positive`);
  return value;
}

function angleRadians(angleDeg) {
  finite(angleDeg, 'angleDeg');
  if (angleDeg < 0 || angleDeg > 180) throw new RangeError('angleDeg must lie in [0,180]');
  return angleDeg * Math.PI / 180;
}

/** Magnitude of induced emf, Bℓv sinθ; θ is the angle between v and B. */
export function rodEmf(fieldT, lengthM, speedMps, angleDeg) {
  nonNegative(fieldT, 'fieldT');
  nonNegative(lengthM, 'lengthM');
  nonNegative(speedMps, 'speedMps');
  const radians = angleRadians(angleDeg);
  const sine = Math.sin(radians);
  return Math.abs(sine) < 1e-14 ? 0 : fieldT * lengthM * speedMps * sine;
}

/** Direction in the rod for the declared axes: v right and field into the page => current up. */
export function rodInducedCurrentDirection(velocitySign, fieldIntoPageSign, emfV) {
  if (![-1, 0, 1].includes(velocitySign)) throw new RangeError('velocitySign must be -1, 0 or 1');
  if (![-1, 0, 1].includes(fieldIntoPageSign)) throw new RangeError('fieldIntoPageSign must be -1, 0 or 1');
  nonNegative(emfV, 'emfV');
  if (emfV === 0 || velocitySign === 0 || fieldIntoPageSign === 0) return 0;
  return velocitySign * fieldIntoPageSign;
}

/** Quasi-static resistive-loop model; an open circuit has emf but no current. */
export function rodCircuitReading({ fieldT, lengthM, speedMps, angleDeg, velocitySign = 1, fieldIntoPageSign = 1, resistanceOhm, closed = true }) {
  const emfV = rodEmf(fieldT, lengthM, speedMps, angleDeg);
  positive(resistanceOhm, 'resistanceOhm');
  if (typeof closed !== 'boolean') throw new TypeError('closed must be boolean');
  const currentA = closed ? emfV / resistanceOhm : 0;
  return {
    emfV,
    currentA,
    direction: closed ? rodInducedCurrentDirection(velocitySign, fieldIntoPageSign, emfV) : 0,
    emfDirection: rodInducedCurrentDirection(velocitySign, fieldIntoPageSign, emfV),
  };
}

/** Printed p65: ΔA=ℓΔx, ΔΦ=B⊥ΔA; the positive surface normal points into the page.
 * The elapsed time is inferred from constant selected speed, not animation wall time.
 */
export function rodSweepReading({ fieldT, lengthM, speedMps, angleDeg, displacementM, fieldIntoPageSign = 1 }) {
  const emfV = rodEmf(fieldT, lengthM, speedMps, angleDeg);
  finite(displacementM, 'displacementM');
  if (![-1, 1].includes(fieldIntoPageSign)) throw new RangeError('fieldIntoPageSign must be -1 or 1');
  const sine = Math.sin(angleRadians(angleDeg));
  const perpendicularFieldT = Math.abs(sine) < 1e-14 ? 0 : fieldT * sine;
  const areaChangeM2 = lengthM * displacementM;
  const fluxChangeWb = perpendicularFieldT * areaChangeM2 * fieldIntoPageSign;
  const elapsedS = speedMps > 0 ? Math.abs(displacementM) / speedMps : null;
  return { areaChangeM2, fluxChangeWb: fluxChangeWb === 0 ? 0 : fluxChangeWb,
    elapsedS, meanEmfV: elapsedS > 0 ? Math.abs(fluxChangeWb) / elapsedS : null, emfV };
}
