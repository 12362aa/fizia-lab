import { sineEffectiveValue } from './chapter3.js';

/** Whole-cycle heat comparison for the same purely resistive load. SI units. */
export function sineHeatingComparison(peakA, dcA, resistanceOhm, cycles, frequencyHz = 50) {
  for (const [value, name] of [[peakA, 'peakA'], [dcA, 'dcA'], [resistanceOhm, 'resistanceOhm'], [cycles, 'cycles'], [frequencyHz, 'frequencyHz']]) {
    if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  }
  if (peakA < 0 || dcA < 0) throw new RangeError('current magnitudes must be nonnegative');
  if (resistanceOhm <= 0 || frequencyHz <= 0 || !Number.isInteger(cycles) || cycles < 1) {
    throw new RangeError('positive resistance/frequency and a positive whole number of cycles are required');
  }
  const effectiveA = sineEffectiveValue(peakA);
  const durationS = cycles / frequencyHz;
  const acAveragePowerW = effectiveA ** 2 * resistanceOhm;
  const dcPowerW = dcA ** 2 * resistanceOhm;
  return { effectiveA, durationS, acAveragePowerW, dcPowerW, acHeatJ: acAveragePowerW * durationS, dcHeatJ: dcPowerW * durationS };
}
