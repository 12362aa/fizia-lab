/**
 * Resistive AC transmission with ideal transformers and unity power factor.
 * Effective values. The receiving load is adjusted to keep sending power fixed.
 * Book p74–75: ideal power/turns ratios; line heating P_loss = I²R.
 */
export function transmissionReading({ sendingPowerW, generatorVoltageV = 220, stepUpRatio, lineResistanceOhm, stepDownRatio = stepUpRatio }) {
  for (const [name, value] of Object.entries({ sendingPowerW, generatorVoltageV, stepUpRatio, lineResistanceOhm, stepDownRatio })) {
    if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  }
  if (sendingPowerW < 0 || lineResistanceOhm < 0) throw new RangeError('power and resistance must be nonnegative');
  if (generatorVoltageV <= 0 || stepUpRatio < 1 || stepDownRatio <= 0) throw new RangeError('positive voltage/down ratio and step-up ratio >= 1 required');
  const sendingVoltageV = generatorVoltageV * stepUpRatio;
  const lineCurrentA = sendingPowerW / sendingVoltageV;
  const lineLossW = lineCurrentA ** 2 * lineResistanceOhm;
  const voltageDropV = lineCurrentA * lineResistanceOhm;
  if (voltageDropV > sendingVoltageV) throw new RangeError('selected sending power cannot reach a passive load through this line');
  const receivingVoltageV = sendingVoltageV - voltageDropV;
  const deliveredPowerW = sendingPowerW - lineLossW;
  const loadVoltageV = receivingVoltageV / stepDownRatio;
  const loadCurrentA = lineCurrentA * stepDownRatio;
  return {
    sendingPowerW, generatorVoltageV, generatorCurrentA: sendingPowerW / generatorVoltageV,
    stepUpRatio, stepDownRatio, sendingVoltageV, lineCurrentA, lineResistanceOhm,
    voltageDropV, lineLossW, receivingVoltageV, deliveredPowerW, loadVoltageV, loadCurrentA,
    loadResistanceOhm: loadCurrentA === 0 ? null : loadVoltageV / loadCurrentA,
    efficiencyPercent: sendingPowerW === 0 ? null : deliveredPowerW / sendingPowerW * 100,
  };
}

export function compareTransmission(settings) {
  const raised = transmissionReading(settings);
  const direct = transmissionReading({ ...settings, stepUpRatio: 1, stepDownRatio: 1 });
  return { direct, raised,
    currentReduction: raised.lineCurrentA === 0 ? null : direct.lineCurrentA / raised.lineCurrentA,
    lossReduction: raised.lineLossW === 0 ? null : direct.lineLossW / raised.lineLossW };
}
