'use strict';

/**
 * Pure calculation helpers for chapter 1. SI values are used throughout:
 * C, s, A, J, V, ohm, m, m^2, and ohm.m.
 * This module intentionally contains no drawing or browser code.
 */

function finiteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
  return value;
}

function positive(value, name) {
  finiteNumber(value, name);
  if (value <= 0) throw new RangeError(`${name} must be greater than zero`);
  return value;
}

function nonNegative(value, name) {
  finiteNumber(value, name);
  if (value < 0) throw new RangeError(`${name} must not be negative`);
  return value;
}

function positiveResistances(values, name = 'resistances') {
  if (!Array.isArray(values) || values.length === 0) {
    throw new TypeError(`${name} must be a non-empty array`);
  }
  values.forEach((value, index) => positive(value, `${name}[${index}]`));
  return values;
}

/** I = Q/t */
function currentFromCharge(chargeC, timeS) {
  finiteNumber(chargeC, 'chargeC');
  positive(timeS, 'timeS');
  return chargeC / timeS;
}

/** V = W/Q */
function voltageFromWork(workJ, chargeC) {
  finiteNumber(workJ, 'workJ');
  positive(chargeC, 'chargeC');
  return workJ / chargeC;
}

function measureChargeInterval({ chargeC, durationS, workJ, elapsedS }) {
  nonNegative(chargeC, 'chargeC');
  nonNegative(workJ, 'workJ');
  nonNegative(elapsedS, 'elapsedS');
  const currentA = currentFromCharge(chargeC, durationS);
  const voltageV = chargeC === 0 ? null : voltageFromWork(workJ, chargeC);
  return {
    currentA, voltageV,
    crossedChargeC: elapsedS >= durationS ? chargeC : currentA * elapsedS,
  };
}

/** V = I R */
function voltageFromOhms(currentA, resistanceOhm) {
  finiteNumber(currentA, 'currentA');
  positive(resistanceOhm, 'resistanceOhm');
  return currentA * resistanceOhm;
}

/** I = V/R */
function currentFromOhms(voltageV, resistanceOhm) {
  finiteNumber(voltageV, 'voltageV');
  positive(resistanceOhm, 'resistanceOhm');
  return voltageV / resistanceOhm;
}

/** Ideal source, ammeter and voltmeter with one ohmic load and a switch. */
function measureOhmCircuit({ sourceVoltageV, resistanceOhm, closed, probe }) {
  nonNegative(sourceVoltageV, 'sourceVoltageV');
  const currentA = currentFromOhms(closed ? sourceVoltageV : 0, resistanceOhm);
  const loadVoltageV = closed ? sourceVoltageV : 0;
  const probeVoltages = new Map([
    ['load', loadVoltageV], ['source', sourceVoltageV],
    ['switch', closed ? 0 : sourceVoltageV], ['disconnected', null],
  ]);
  if (!probeVoltages.has(probe)) throw new RangeError('Unknown voltmeter connection');
  return { currentA, loadVoltageV, meterVoltageV: probeVoltages.get(probe) };
}

/** R = V/I for a passive resistor with a non-zero, like-signed V and I. */
function resistanceFromOhms(voltageV, currentA) {
  finiteNumber(voltageV, 'voltageV');
  finiteNumber(currentA, 'currentA');
  if (currentA === 0) throw new RangeError('currentA must not be zero');
  const resistance = voltageV / currentA;
  if (resistance <= 0) {
    throw new RangeError('voltageV/currentA must describe a positive resistance');
  }
  return resistance;
}

/** R′ = R1 + R2 + ... */
function seriesResistance(resistancesOhm) {
  positiveResistances(resistancesOhm);
  return resistancesOhm.reduce((sum, resistance) => sum + resistance, 0);
}

/** 1/R′ = sum(1/Ri) */
function parallelResistance(resistancesOhm) {
  positiveResistances(resistancesOhm);
  const conductance = resistancesOhm.reduce((sum, resistance) => sum + 1 / resistance, 0);
  return 1 / conductance;
}

/** ρₑ = R A / ℓ */
function resistivity(resistanceOhm, areaM2, lengthM) {
  positive(resistanceOhm, 'resistanceOhm');
  positive(areaM2, 'areaM2');
  positive(lengthM, 'lengthM');
  return (resistanceOhm * areaM2) / lengthM;
}

/** σ = 1/ρₑ */
function conductivity(resistivityOhmM) {
  positive(resistivityOhmM, 'resistivityOhmM');
  return 1 / resistivityOhmM;
}

/** R = ρₑ ℓ/A, at constant temperature. */
function wireResistance(resistivityOhmM, lengthM, areaM2) {
  positive(resistivityOhmM, 'resistivityOhmM');
  positive(lengthM, 'lengthM');
  positive(areaM2, 'areaM2');
  return resistivityOhmM * lengthM / areaM2;
}

/** A circular cross-section, with input area in square millimetres. */
function measureRoundWire({ resistivityOhmM, lengthM, areaMm2, voltageV }) {
  const areaM2 = areaMm2 * 1e-6;
  const resistanceOhm = wireResistance(resistivityOhmM, lengthM, areaM2);
  return {
    areaM2, resistanceOhm, diameterMm: Math.sqrt(4 * areaMm2 / Math.PI),
    conductivity: conductivity(resistivityOhmM),
    currentA: currentFromOhms(voltageV, resistanceOhm),
  };
}

/** Two source branches feeding a common resistance; signs follow the assumed arrows. */
function twoSourceCircuit(emf1V, emf2V, resistance1Ohm, resistance2Ohm, commonResistanceOhm) {
  finiteNumber(emf1V, 'emf1V');
  finiteNumber(emf2V, 'emf2V');
  positiveResistances([resistance1Ohm, resistance2Ohm, commonResistanceOhm]);
  const [i1, i2] = solveLinearSystem([
    [resistance1Ohm + commonResistanceOhm, commonResistanceOhm],
    [commonResistanceOhm, resistance2Ohm + commonResistanceOhm],
  ], [emf1V, emf2V]);
  return { i1, i2, i3: i1 + i2, voltageV: (i1 + i2) * commonResistanceOhm };
}

/** Branches share two nodes. Geometrically upward current and EMF are signed. */
function solveSharedNodeCircuit(branches) {
  if (!Array.isArray(branches) || branches.length < 2) throw new RangeError('At least two branches are required');
  const circuit = branches.map(({ sourceEmfV, externalOhm, internalOhm }) => {
    finiteNumber(sourceEmfV, 'sourceEmfV');
    nonNegative(externalOhm, 'externalOhm');
    nonNegative(internalOhm, 'internalOhm');
    const totalOhm = externalOhm + internalOhm;
    positive(totalOhm, 'totalOhm');
    return { sourceEmfV, externalOhm, internalOhm, totalOhm };
  });
  const junctionV = circuit.reduce((sum, branch) => sum + branch.sourceEmfV / branch.totalOhm, 0)
    / circuit.reduce((sum, branch) => sum + 1 / branch.totalOhm, 0);
  return {
    junctionV,
    branches: circuit.map(branch => {
      const currentUpA = currentFromOhms(branch.sourceEmfV - junctionV, branch.totalOhm);
      return {
        ...branch, currentUpA,
        sourceTerminalUpV: terminalVoltage(branch.sourceEmfV, currentUpA, branch.internalOhm),
        externalDropUpV: currentUpA * branch.externalOhm,
      };
    }),
  };
}

/** I = V_B/(R′ + r), for a closed circuit. */
function closedCircuitCurrent(emfV, externalResistanceOhm, internalResistanceOhm = 0) {
  finiteNumber(emfV, 'emfV');
  positive(externalResistanceOhm, 'externalResistanceOhm');
  nonNegative(internalResistanceOhm, 'internalResistanceOhm');
  return emfV / (externalResistanceOhm + internalResistanceOhm);
}

/** V = V_B - I r */
function terminalVoltage(emfV, currentA, internalResistanceOhm) {
  finiteNumber(emfV, 'emfV');
  finiteNumber(currentA, 'currentA');
  nonNegative(internalResistanceOhm, 'internalResistanceOhm');
  return emfV - currentA * internalResistanceOhm;
}

/** Sum of voltage drops across series components (Kirchhoff loop check). */
function seriesVoltageDrops(currentA, resistancesOhm) {
  finiteNumber(currentA, 'currentA');
  positiveResistances(resistancesOhm);
  return resistancesOhm.map((resistance) => voltageFromOhms(currentA, resistance));
}

/** Signed node residual ΣI_in - ΣI_out; a balanced node has residual zero. */
function nodeCurrentResidual(incomingA, outgoingA) {
  if (!Array.isArray(incomingA) || !Array.isArray(outgoingA)) {
    throw new TypeError('incomingA and outgoingA must be arrays');
  }
  incomingA.forEach((current, index) => finiteNumber(current, `incomingA[${index}]`));
  outgoingA.forEach((current, index) => finiteNumber(current, `outgoingA[${index}]`));
  return incomingA.reduce((sum, current) => sum + current, 0)
    - outgoingA.reduce((sum, current) => sum + current, 0);
}

/**
 * Find one unknown branch current at a node. The returned value is signed
 * relative to unknownDirection, so a negative result means the real current
 * runs opposite to the assumed direction.
 */
function solveNodeCurrent({ incomingA, outgoingA, unknownDirection }) {
  if (!Array.isArray(incomingA) || !Array.isArray(outgoingA)) {
    throw new TypeError('incomingA and outgoingA must be arrays');
  }
  if (unknownDirection !== 'incoming' && unknownDirection !== 'outgoing') {
    throw new TypeError("unknownDirection must be 'incoming' or 'outgoing'");
  }
  const residual = nodeCurrentResidual(incomingA, outgoingA);
  return unknownDirection === 'incoming' ? -residual : residual;
}

/**
 * Signed Kirchhoff loop residual: sum(emfs) - sum(voltage drops).
 * A satisfied closed-loop equation has residual zero.
 */
function loopVoltageResidual(emfsV, voltageDropsV) {
  if (!Array.isArray(emfsV) || !Array.isArray(voltageDropsV)) {
    throw new TypeError('emfsV and voltageDropsV must be arrays');
  }
  emfsV.forEach((voltage, index) => finiteNumber(voltage, `emfsV[${index}]`));
  voltageDropsV.forEach((voltage, index) => finiteNumber(voltage, `voltageDropsV[${index}]`));
  return emfsV.reduce((sum, voltage) => sum + voltage, 0)
    - voltageDropsV.reduce((sum, voltage) => sum + voltage, 0);
}

/**
 * Solve a small square system of linear circuit equations using Gaussian
 * elimination with partial pivoting. Coefficients and constants are signed;
 * singular or malformed systems are rejected instead of returning NaN.
 */
function solveLinearSystem(coefficients, constants) {
  if (!Array.isArray(coefficients) || !Array.isArray(constants)
    || coefficients.length === 0 || coefficients.length !== constants.length) {
    throw new TypeError('coefficients and constants must form a non-empty square system');
  }
  const size = coefficients.length;
  const matrix = coefficients.map((row, rowIndex) => {
    if (!Array.isArray(row) || row.length !== size) {
      throw new TypeError(`coefficients[${rowIndex}] must contain ${size} values`);
    }
    row.forEach((value, columnIndex) => finiteNumber(value, `coefficients[${rowIndex}][${columnIndex}]`));
    return [...row, finiteNumber(constants[rowIndex], `constants[${rowIndex}]`)];
  });

  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row;
    }
    if (matrix[pivot][column] === 0) throw new RangeError('circuit equations are singular');
    [matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]];

    const pivotValue = matrix[column][column];
    for (let entry = column; entry <= size; entry += 1) {
      matrix[column][entry] /= pivotValue;
    }

    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = matrix[row][column];
      for (let entry = column; entry <= size; entry += 1) {
        matrix[row][entry] -= factor * matrix[column][entry];
      }
    }
  }

  return matrix.map((row) => row[size]);
}

export {
  conductivity,
  closedCircuitCurrent,
  currentFromCharge,
  currentFromOhms,
  loopVoltageResidual,
  measureChargeInterval,
  measureOhmCircuit,
  measureRoundWire,
  nodeCurrentResidual,
  parallelResistance,
  resistivity,
  resistanceFromOhms,
  seriesResistance,
  seriesVoltageDrops,
  solveLinearSystem,
  solveNodeCurrent,
  solveSharedNodeCircuit,
  terminalVoltage,
  voltageFromOhms,
  voltageFromWork,
  wireResistance,
  twoSourceCircuit,
};
