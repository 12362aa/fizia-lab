import test from 'node:test';
import assert from 'node:assert/strict';
import { photoelectricBenchState } from '../src/physics/photoelectric-bench.js';

const read = (overrides={}) => photoelectricBenchState({frequencyHz:6e14,thresholdHz:5e14,intensity:5,...overrides});
const relative = (a,b) => assert.ok(Math.abs(a-b) <= Math.abs(b)*1e-12, `${a} != ${b}`);

test('constructed surface uses textbook h and conserves photon energy above threshold',()=>{
  const r=read();
  relative(r.photonEnergyJ,3.975e-19);
  relative(r.workFunctionJ,3.3125e-19);
  relative(r.kineticEnergyJ,6.625e-20);
  relative(r.workFunctionJ+r.kineticEnergyJ,r.photonEnergyJ);
  assert.equal(r.relativeCurrent,5);
  assert.equal(r.status,'collect');
});
test('under threshold no intensity releases electrons; threshold has zero launch speed',()=>{
  for(const intensity of [0,1,5,10]){
    const r=read({frequencyHz:4.75e14,intensity});
    assert.equal(r.released,false);assert.equal(r.emission,false);assert.equal(r.moving,false);assert.equal(r.relativeCurrent,0);
  }
  const r=read({frequencyHz:5e14});
  assert.equal(r.released,true);assert.equal(r.emission,true);assert.equal(r.moving,false);
  assert.equal(r.kineticEnergyJ,0);assert.equal(r.speedMps,0);
  assert.equal(r.relativeCurrent,null); // no unstated threshold collection characteristic
});
test('intensity changes relative collection while frequency alone changes maximum launch energy',()=>{
  const a=read({intensity:2}),b=read({intensity:8}),c=read({frequencyHz:7e14,intensity:2});
  assert.equal(b.relativeCurrent,4*a.relativeCurrent);
  assert.equal(a.kineticEnergyJ,b.kineticEnergyJ);assert.equal(a.speedMps,b.speedMps);
  relative(c.kineticEnergyJ,2*a.kineticEnergyJ);relative(c.speedMps,Math.sqrt(2)*a.speedMps);
});
test('darkness removes all activity and an open collecting circuit removes current without changing launch energy',()=>{
  for(const overrides of [{lightOn:false},{intensity:0}]){
    const r=read(overrides);assert.equal(r.illuminated,false);assert.equal(r.emission,false);assert.equal(r.moving,false);assert.equal(r.relativeCurrent,0);
  }
  const r=read({circuitClosed:false});assert.equal(r.relativeCurrent,0);assert.equal(r.moving,true);assert.equal(r.status,'open');
  assert.equal(r.kineticEnergyJ,read().kineticEnergyJ);
});
test('invalid domains cannot produce a visible state',()=>{
  assert.throws(()=>read({thresholdHz:0}),RangeError);
  assert.throws(()=>read({frequencyHz:-1}),RangeError);
  assert.throws(()=>read({intensity:-1}),RangeError);
  assert.throws(()=>read({intensity:11}),RangeError);
  assert.throws(()=>read({intensity:NaN}),TypeError);
  assert.throws(()=>read({lightOn:'on'}),TypeError);
});
