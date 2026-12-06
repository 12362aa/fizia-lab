import { idealTransformer, efficiencyPercent } from './chapter3.js';

/** Effective readings of the ideal AC apparatus; DC steady current is deliberately unmodelled. */
export function transformerBenchReading({ primaryVoltageV, primaryCurrentA, primaryTurns, secondaryTurns, source = 'ac', loadClosed = true, phaseDeg = 0 }) {
  if (!['ac', 'dc'].includes(source)) throw new TypeError('source must be ac or dc');
  if (typeof loadClosed !== 'boolean') throw new TypeError('loadClosed must be boolean');
  if (!Number.isFinite(phaseDeg)) throw new TypeError('phaseDeg must be finite');
  // Validates the four physical inputs in either source mode.
  const ideal = idealTransformer(primaryVoltageV, primaryCurrentA, primaryTurns, secondaryTurns);
  if (source === 'dc') return { ratio: ideal.ratio, secondaryVoltageV: 0, secondaryCurrentA: 0, primaryCurrentA: null, primaryPowerW: null, secondaryPowerW: 0, normalizedFlux: null, secondaryInstantV: 0, loadResistanceOhm: null };
  const current = loadClosed && primaryVoltageV > 0 ? primaryCurrentA : 0;
  const ac = idealTransformer(primaryVoltageV, current, primaryTurns, secondaryTurns);
  const radians = phaseDeg * Math.PI / 180;
  const clean = value => Math.abs(value) < 1e-12 ? 0 : value;
  return { ...ac, primaryCurrentA: current, normalizedFlux: primaryVoltageV === 0 ? 0 : clean(Math.cos(radians)), secondaryInstantV: clean(Math.SQRT2 * ac.secondaryVoltageV * Math.sin(radians)), loadResistanceOhm: ac.secondaryCurrentA > 0 ? ac.secondaryVoltageV / ac.secondaryCurrentA : null };
}

/** An independent measured input/output example; no allocation of loss mechanisms is inferred. */
export function transformerEfficiencyExample(inputPowerW, outputPercent) {
  if (!Number.isFinite(outputPercent) || outputPercent < 0 || outputPercent > 100) throw new RangeError('outputPercent must be in [0,100]');
  const outputPowerW = inputPowerW * outputPercent / 100;
  return { outputPowerW, lossPowerW: inputPowerW - outputPowerW, efficiency: efficiencyPercent(inputPowerW, outputPowerW) };
}
