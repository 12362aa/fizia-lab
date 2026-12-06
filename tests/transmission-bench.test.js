import test from 'node:test';
import assert from 'node:assert/strict';
import { transmissionReading, compareTransmission } from '../src/physics/transmission-bench.js';

const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-9, `${a} != ${b}`);
const settings = { sendingPowerW: 10000, generatorVoltageV: 220, stepUpRatio: 10, lineResistanceOhm: 1 };
test('derived example from p74–75 ratios and I²R preserves the sending and receiving power budgets separately', () => {
  const r=transmissionReading(settings);
  close(r.sendingVoltageV,2200);close(r.lineCurrentA,10000/2200);
  close(r.lineLossW,(10000/2200)**2);close(r.receivingVoltageV,2200-10000/2200);
  close(r.deliveredPowerW+r.lineLossW,10000);
  close(r.receivingVoltageV*r.lineCurrentA,r.deliveredPowerW);
  close(r.loadVoltageV*r.loadCurrentA,r.deliveredPowerW);
  assert.ok(r.loadVoltageV<220);
});
test('the p75 hundredfold current reduction gives a ten-thousandfold reduction in line loss at fixed sending power', () => {
  const {direct,raised:high,currentReduction,lossReduction}=compareTransmission({...settings,stepUpRatio:100});
  close(direct.lineCurrentA/high.lineCurrentA,100);
  close(direct.lineLossW/high.lineLossW,10000);
  close(currentReduction,100);close(lossReduction,10000);
  close(high.sendingPowerW,direct.sendingPowerW);
  assert.ok(high.deliveredPowerW>direct.deliveredPowerW);
});
test('zero resistance removes the voltage drop and preserves the generator voltage after matching step-down', () => {
  const r=transmissionReading({...settings,lineResistanceOhm:0});
  close(r.lineLossW,0);close(r.loadVoltageV,220);close(r.efficiencyPercent,100);
});
test('zero transmitted power has zero current/loss and no invented efficiency or load resistance', () => {
  const r=transmissionReading({...settings,sendingPowerW:0});
  close(r.lineCurrentA,0);close(r.lineLossW,0);close(r.deliveredPowerW,0);
  assert.equal(r.efficiencyPercent,null);assert.equal(r.loadResistanceOhm,null);
  const comparison=compareTransmission({...settings,sendingPowerW:0});
  assert.equal(comparison.currentReduction,null);assert.equal(comparison.lossReduction,null);
});
test('invalid inputs and impossible passive-load budgets cannot produce negative delivered power', () => {
  assert.throws(()=>transmissionReading({...settings,lineResistanceOhm:-1}),RangeError);
  assert.throws(()=>transmissionReading({...settings,generatorVoltageV:0}),RangeError);
  assert.throws(()=>transmissionReading({...settings,stepUpRatio:0}),RangeError);
  assert.throws(()=>transmissionReading({...settings,sendingPowerW:NaN}),TypeError);
  assert.throws(()=>transmissionReading({...settings,stepUpRatio:1,lineResistanceOhm:5}),RangeError);
  const short=transmissionReading({sendingPowerW:100,generatorVoltageV:10,stepUpRatio:1,lineResistanceOhm:1});
  close(short.deliveredPowerW,0);close(short.receivingVoltageV,0);
  assert.ok(transmissionReading({...settings,sendingPowerW:20000,lineResistanceOhm:2,stepUpRatio:1}).deliveredPowerW>0);
});
