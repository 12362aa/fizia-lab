import {
  closedCircuitCurrent, currentFromOhms, solveLinearSystem, terminalVoltage, voltageFromOhms,
} from './chapter1.js';

export const resistorTopologies = {
  series: [
    ['input', 'first'], ['first', 'second'], ['second', 'return'],
  ],
  parallel: [
    ['input', 'return'], ['input', 'return'], ['input', 'return'],
  ],
  mixed: [
    ['input', 'join'], ['input', 'join'], ['join', 'return'],
  ],
  bridge: [
    ['input', 'upper'], ['upper', 'return'], ['input', 'lower'], ['lower', 'return'], ['upper', 'lower'],
  ],
};

/**
 * Solve the network for a 1 V difference, then scale by the actual voltage after
 * the external rheostat. Every branch current is signed from its first node.
 */
export function analyzeResistorCircuit({
  topology, resistances, sourceVoltageV, rheostatOhm = 0, closed = true, bridgeClosed = true,
}) {
  const edges = resistorTopologies[topology];
  if (!Array.isArray(edges) || !Array.isArray(resistances) || resistances.length !== edges.length) {
    throw new RangeError('Circuit topology and resistances must agree');
  }

  const branches = edges.map(([from, to], index) => {
    const connected = topology !== 'bridge' || index !== 4 || bridgeClosed;
    const conductance = currentFromOhms(1, resistances[index]);
    return { from, to, conductance: connected ? conductance : 0, connected };
  });
  const interior = [...new Set(edges.flat())].filter(node => node !== 'input' && node !== 'return');
  const fixed = { input: 1, return: 0 };
  const matrix = interior.map(() => interior.map(() => 0));
  const rhs = interior.map(() => 0);
  for (const [index, node] of interior.entries()) {
    for (const { from, to, conductance } of branches) {
      const neighbour = from === node ? to : to === node ? from : null;
      if (!neighbour) continue;
      matrix[index][index] += conductance;
      const column = interior.indexOf(neighbour);
      if (column === -1) rhs[index] += conductance * fixed[neighbour];
      else matrix[index][column] -= conductance;
    }
  }
  const normalized = { ...fixed };
  if (interior.length) {
    solveLinearSystem(matrix, rhs).forEach((value, index) => { normalized[interior[index]] = value; });
  }
  const inputConductance = branches
    .filter(branch => branch.from === 'input')
    .reduce((sum, { to, conductance }) => sum + (1 - normalized[to]) * conductance, 0);
  const resistanceOhm = 1 / inputConductance;
  const totalA = closedCircuitCurrent(closed ? sourceVoltageV : 0, resistanceOhm, rheostatOhm);
  const networkVoltageV = voltageFromOhms(totalA, resistanceOhm);
  const rheostatVoltageV = totalA * rheostatOhm;
  const voltages = Object.fromEntries(Object.entries(normalized).map(([node, value]) => [node, value * networkVoltageV]));
  const readings = branches.map(({ from, to, conductance, connected }) => {
    const voltageV = voltages[from] - voltages[to];
    return { voltageV, currentA: voltageV * conductance, connected };
  });
  return { resistanceOhm, totalA, networkVoltageV, rheostatVoltageV, voltages, readings };
}

export function measureLoadedCell({ emfV, loadOhm, internalOhm, closed = true }) {
  const currentA = closedCircuitCurrent(closed ? emfV : 0, loadOhm, internalOhm);
  const terminalV = terminalVoltage(emfV, currentA, internalOhm);
  const internalV = currentA * internalOhm;
  return {
    currentA, terminalV, internalV,
    loadV: voltageFromOhms(currentA, loadOhm),
    switchV: closed ? 0 : terminalV,
  };
}
