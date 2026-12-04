'use strict';

import test from 'node:test';
import assert from 'node:assert/strict';
import * as physics from '../src/physics/chapter1.js';

const near = (actual, expected, tolerance = 1e-9) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);
};

test('current from charge and time follows I = Q/t', () => {
  assert.equal(physics.currentFromCharge(12, 3), 4);
  assert.equal(physics.currentFromCharge(0, 2), 0);
  assert.throws(() => physics.currentFromCharge(1, 0), RangeError);
});

test('a steady charge measurement advances to the book reading at the interval endpoint', () => {
  const cycle = { chargeC: 180, durationS: 60, workJ: 360 };
  assert.deepEqual(physics.measureChargeInterval({ ...cycle, elapsedS: 30 }), {
    currentA: 3, voltageV: 2, crossedChargeC: 90,
  });
  assert.equal(physics.measureChargeInterval({ ...cycle, elapsedS: 70 }).crossedChargeC, 180);
  assert.deepEqual(physics.measureChargeInterval({ ...cycle, chargeC: 0, elapsedS: 25 }), {
    currentA: 0, voltageV: null, crossedChargeC: 0,
  });
  assert.throws(() => physics.measureChargeInterval({ ...cycle, elapsedS: -1 }), RangeError);
});

test('the round-wire comparison respects square units, copper, and the diameter-squared law', () => {
  const wire = { resistivityOhmM: 1.79e-8, lengthM: 30, areaMm2: 2, voltageV: 3 };
  const original = physics.measureRoundWire(wire);
  near(original.areaM2, 2e-6);
  near(original.resistanceOhm, 0.2685);
  near(original.currentA, 11.1731843575419);
  const changed = physics.measureRoundWire({ ...wire, lengthM: 60, areaMm2: 0.5, voltageV: 0 });
  near(changed.resistanceOhm / original.resistanceOhm, 8);
  near(changed.diameterMm / original.diameterMm, 0.5);
  assert.equal(changed.currentA, 0);
  assert.throws(() => physics.measureRoundWire({ ...wire, areaMm2: 0 }), RangeError);
});

test('signed shared-node solutions reproduce the three-source book examples and conserve current', () => {
  const solve = rows => physics.solveSharedNodeCircuit(rows.map(([sourceEmfV, externalOhm, internalOhm]) =>
    ({ sourceEmfV, externalOhm, internalOhm })));
  const dual = solve([[6, 2, 0], [2, 3, 0], [0, 5, 0]]);
  near(dual.junctionV, 110 / 31);
  near(dual.branches[1].currentUpA, -16 / 31);
  const three = solve([[15, 9.5, 1], [-10, 0, 0.5], [3, 1.4, 0.1]]);
  near(three.junctionV, -6);
  three.branches.forEach((branch, index) => near(branch.currentUpA, [2, -8, 6][index]));
  const opposing = solve([[20, 0, 1], [30, 0, 2], [15, 5, 0]]);
  near(opposing.junctionV, 380 / 17);
  near(opposing.branches[0].currentUpA, -40 / 17);
  near(opposing.branches[2].currentUpA, -25 / 17);
  near(opposing.branches[2].externalDropUpV, -125 / 17);
  near(opposing.branches.reduce((sum, branch) => sum + branch.currentUpA, 0), 0);
  const internal = solve([[15, 4, 1], [5, 4, 1], [0, 10, 0]]);
  near(internal.junctionV, 8);
  near(internal.branches[0].sourceTerminalUpV, 13.6);
  const equal = solve([[4, 0, 1], [4, 7, 0], [4, 1, 1]]);
  assert.ok(equal.branches.every(branch => Math.abs(branch.currentUpA) < 1e-9));
  assert.throws(() => solve([[3, 0, 0], [4, 7, 0]]), RangeError);
});

test('voltage from work and charge follows V = W/Q', () => {
  assert.equal(physics.voltageFromWork(18, 3), 6);
  assert.throws(() => physics.voltageFromWork(1, 0), RangeError);
});

test('Ohm calculations use signed V and I and positive resistance', () => {
  assert.equal(physics.voltageFromOhms(2, 4), 8);
  assert.equal(physics.currentFromOhms(8, 4), 2);
  assert.equal(physics.resistanceFromOhms(8, 2), 4);
  assert.equal(physics.voltageFromOhms(-2, 4), -8);
  assert.throws(() => physics.currentFromOhms(1, 0), RangeError);
  assert.throws(() => physics.resistanceFromOhms(1, 0), RangeError);
  assert.throws(() => physics.resistanceFromOhms(-1, 1), RangeError);
});

test('the Ohm bench meters read the book operating point and both switch states', () => {
  const circuit = { sourceVoltageV: 6.25, resistanceOhm: 25, closed: true };
  assert.deepEqual(physics.measureOhmCircuit({ ...circuit, probe: 'load' }), {
    currentA: 0.25, loadVoltageV: 6.25, meterVoltageV: 6.25,
  });
  for (const [probe, expected] of Object.entries({ load: 0, source: 6.25, switch: 6.25, disconnected: null })) {
    assert.deepEqual(physics.measureOhmCircuit({ ...circuit, closed: false, probe }), {
      currentA: 0, loadVoltageV: 0, meterVoltageV: expected,
    });
  }
  assert.equal(physics.measureOhmCircuit({ ...circuit, probe: 'switch' }).meterVoltageV, 0);
  assert.equal(physics.measureOhmCircuit({ ...circuit, sourceVoltageV: 0, probe: 'load' }).currentA, 0);
  assert.equal(physics.measureOhmCircuit({ ...circuit, sourceVoltageV: 12, resistanceOhm: 4, probe: 'load' }).currentA, 3);
  assert.throws(() => physics.measureOhmCircuit({ ...circuit, resistanceOhm: 0, probe: 'load' }), RangeError);
});

test('series resistance and drops match the ministry-book example', () => {
  const resistances = [25, 70, 85];
  const equivalent = physics.seriesResistance(resistances);
  assert.equal(equivalent, 180);
  const current = physics.currentFromOhms(45, equivalent);
  assert.equal(current, 0.25);
  const drops = physics.seriesVoltageDrops(current, resistances);
  assert.deepEqual(drops, [6.25, 17.5, 21.25]);
  near(drops.reduce((sum, voltage) => sum + voltage, 0), 45);
  assert.equal(physics.seriesResistance([12, 12, 12]), 36);
  assert.throws(() => physics.seriesResistance([]), TypeError);
  assert.throws(() => physics.seriesResistance([2, 0]), RangeError);
});

test('parallel resistance and branch currents match the book example', () => {
  const resistances = [25, 70, 85];
  const equivalent = physics.parallelResistance(resistances);
  near(equivalent, 15.1395, 1e-3);
  assert.ok(equivalent < Math.min(...resistances));

  const branchCurrents = resistances.map((resistance) => physics.currentFromOhms(45, resistance));
  near(branchCurrents[0], 1.8);
  near(branchCurrents[1], 0.642857142857, 1e-9);
  near(branchCurrents[2], 0.529411764706, 1e-9);
  near(branchCurrents.reduce((sum, current) => sum + current, 0), 2.972268907563, 1e-9);
  assert.equal(physics.parallelResistance([12, 12, 12]), 4);
  assert.throws(() => physics.parallelResistance([]), TypeError);
  assert.throws(() => physics.parallelResistance([5, 0]), RangeError);
});

test('resistivity and conductivity are reciprocal material properties', () => {
  const rho = physics.resistivity(8, 2, 4);
  assert.equal(rho, 4);
  assert.equal(physics.conductivity(rho), 0.25);
  assert.throws(() => physics.resistivity(1, 1, 0), RangeError);
  assert.throws(() => physics.conductivity(0), RangeError);
});

test('closed-circuit current and terminal voltage include internal resistance', () => {
  const current = physics.closedCircuitCurrent(2, 3.9, 0.1);
  assert.equal(current, 0.5);
  assert.equal(physics.terminalVoltage(2, current, 0.1), 1.95);
  assert.equal(physics.terminalVoltage(2, 0, 0.1), 2);
  assert.equal(physics.closedCircuitCurrent(18, 9, 0), 2);
  assert.throws(() => physics.closedCircuitCurrent(2, 3, -0.1), RangeError);
});

test('Kirchhoff node balance returns signed residuals and unknown current', () => {
  assert.equal(physics.nodeCurrentResidual([2, 4, 5], [8, 3]), 0);
  assert.equal(physics.solveNodeCurrent({
    incomingA: [2, 4, 5],
    outgoingA: [8],
    unknownDirection: 'outgoing',
  }), 3);
  assert.equal(physics.solveNodeCurrent({
    incomingA: [1],
    outgoingA: [3],
    unknownDirection: 'outgoing',
  }), -2);
  assert.throws(() => physics.solveNodeCurrent({ incomingA: [], outgoingA: [], unknownDirection: 'sideways' }), TypeError);
});

test('Kirchhoff loop residual follows the emf and drop sums', () => {
  assert.equal(physics.loopVoltageResidual([6], [2 * 1.2258064516129032, 5 * 0.7096774193548387]), 0);
  assert.equal(physics.loopVoltageResidual([6, -2], [4]), 0);
});

test('two-loop book equations preserve the negative branch-current direction', () => {
  // 6 = 7 I1 + 5 I2; 2 = 5 I1 + 8 I2, as in the textbook example.
  const [i1, i2] = physics.solveLinearSystem([[7, 5], [5, 8]], [6, 2]);
  near(i1, 1.2258064516129032);
  near(i2, -0.5161290322580645);
  const i3 = i1 + i2;
  near(i3, 0.7096774193548387);
  near(physics.nodeCurrentResidual([i1, i2], [i3]), 0);
  near(physics.loopVoltageResidual([6], [2 * i1, 5 * i3]), 0);
  near(physics.loopVoltageResidual([2], [3 * i2, 5 * i3]), 0);
});

test('linear system solver rejects malformed and singular systems', () => {
  assert.deepEqual(physics.solveLinearSystem([[2, 1], [1, -1]], [5, 1]), [2, 1]);
  assert.throws(() => physics.solveLinearSystem([[1, 2]], [3]), TypeError);
  assert.throws(() => physics.solveLinearSystem([[1, 2], [2, 4]], [3, 6]), RangeError);
  assert.throws(() => physics.solveLinearSystem([[Infinity]], [1]), TypeError);
});

test('wire resistance doubles with length and halves with area at constant temperature', () => {
  near(physics.wireResistance(2e-8, 5, 1e-6), 0.1);
  near(physics.wireResistance(2e-8, 10, 1e-6), 0.2);
  near(physics.wireResistance(2e-8, 5, 2e-6), 0.05);
  near(physics.resistivity(physics.wireResistance(2e-8, 5, 1e-6), 1e-6, 5), 2e-8);
  assert.throws(() => physics.wireResistance(1, 1, 0), RangeError);
});

test('two-source circuit matches book values, reverses a branch, and conserves voltage and current', () => {
  const {i1,i2,i3,voltageV} = physics.twoSourceCircuit(6,2,2,3,5);
  near(i1,38/31); near(i2,-16/31); near(i3,22/31);
  near(i1+i2,i3); near(6-2*i1,voltageV); near(2-3*i2,voltageV);
  const zero = physics.twoSourceCircuit(0,0,2,3,5);
  near(zero.i1,0); near(zero.i2,0); near(zero.i3,0);
  const equal = physics.twoSourceCircuit(6,6,2,2,5);
  near(equal.i1,equal.i2);
  assert.throws(() => physics.twoSourceCircuit(6,2,0,3,5), RangeError);
});
