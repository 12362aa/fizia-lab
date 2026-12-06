import { rmsFromPeak, sinusoid, resistorHeating } from './chapter4.js';

/** Fixed current division: mean wire heating is proportional to whole-meter I_rms².
 * Ratios cancel the unspecified shunt/wire constants; no temperature is inferred.
 */
export function thermalMeterReading({ source = 'ac', magnitudeA, polarity = 1, phaseDegrees = 0, fullScaleA = 10, connected = true }) {
  if (!['ac', 'dc'].includes(source)) throw new TypeError('unknown source');
  if (typeof magnitudeA !== 'number' || !Number.isFinite(magnitudeA)) throw new TypeError('magnitudeA must be finite');
  if (magnitudeA < 0) throw new RangeError('magnitudeA must be nonnegative');
  if (polarity !== 1 && polarity !== -1) throw new RangeError('polarity must be +1 or -1');
  if (typeof phaseDegrees !== 'number' || !Number.isFinite(phaseDegrees)) throw new TypeError('phaseDegrees must be finite');
  if (typeof fullScaleA !== 'number' || !Number.isFinite(fullScaleA)) throw new TypeError('fullScaleA must be finite');
  if (fullScaleA <= 0) throw new RangeError('fullScaleA must be positive');
  if (typeof connected !== 'boolean') throw new TypeError('connected must be boolean');
  const effectiveA = connected ? (source === 'ac' ? rmsFromPeak(magnitudeA) : magnitudeA) : 0;
  if (effectiveA > fullScaleA * (1 + 1e-12)) throw new RangeError('reading exceeds full scale');
  const instantaneousA = connected ? (source === 'ac' ? sinusoid(magnitudeA, phaseDegrees) : polarity * magnitudeA) : 0;
  return {
    effectiveA, instantaneousA,
    meanSquareA2: resistorHeating(effectiveA, 1),
    relativeHeating: resistorHeating(effectiveA, 1) / resistorHeating(fullScaleA, 1),
  };
}
