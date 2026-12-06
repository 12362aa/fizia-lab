import { photonEnergy, photoelectricEffect } from './chapter5.js';

/** An educational collector with fixed collection conditions, not an absolute-current model.
 * At the exact threshold the electron has zero launch speed. The book provides no
 * collection characteristic there, so the relative meter deliberately has no number.
 */
export function photoelectricBenchState({ frequencyHz, thresholdHz, intensity, lightOn = true, circuitClosed = true }) {
  if (typeof intensity !== 'number' || !Number.isFinite(intensity)) throw new TypeError('intensity must be finite');
  if (intensity < 0 || intensity > 10) throw new RangeError('intensity must be between 0 and 10');
  if (typeof lightOn !== 'boolean' || typeof circuitClosed !== 'boolean') throw new TypeError('switches must be boolean');
  const workFunctionJ = photonEnergy(thresholdHz);
  const effect = photoelectricEffect(frequencyHz, workFunctionJ);
  const illuminated = lightOn && intensity > 0;
  const atThreshold = effect.released && effect.kineticEnergyJ === 0;
  const emission = illuminated && effect.released;
  const moving = emission && !atThreshold;
  const relativeCurrent = !illuminated || !effect.released || !circuitClosed ? 0 : atThreshold ? null : intensity;
  const status = !lightOn ? 'off' : !intensity ? 'dark' : !effect.released ? 'below' : atThreshold ? 'threshold' : !circuitClosed ? 'open' : 'collect';
  return { ...effect, workFunctionJ, illuminated, atThreshold, emission, moving, relativeCurrent, status };
}
