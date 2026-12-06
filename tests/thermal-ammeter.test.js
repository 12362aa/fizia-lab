import test from 'node:test';
import assert from 'node:assert/strict';
import { thermalMeterReading as read } from '../src/physics/thermal-ammeter.js';
const near = (a, b) => assert.ok(Math.abs(a-b) < 1e-10, `${a} != ${b}`);
test('thermal ammeter matches AC/DC heating equivalence and reverses current without changing reading', () => {
  const ac = read({ magnitudeA: 10*Math.SQRT2, phaseDegrees: 270 });
  near(ac.effectiveA, 10); near(ac.instantaneousA, -10*Math.SQRT2); near(ac.relativeHeating, 1);
  for (const polarity of [1,-1]) {
    const dc = read({ source:'dc', magnitudeA:10, polarity });
    near(dc.effectiveA, ac.effectiveA); near(dc.relativeHeating, ac.relativeHeating); near(dc.instantaneousA, polarity*10);
  }
});
test('nonuniform heat scale widens quadratically while disconnected and zero inputs produce no generated heat', () => {
  const a=read({source:'dc',magnitudeA:2}),b=read({source:'dc',magnitudeA:4});
  near(b.relativeHeating,4*a.relativeHeating); near(b.meanSquareA2,16);
  for (const params of [{magnitudeA:0},{magnitudeA:10,connected:false}]) {
    const result=read(params); for(const value of Object.values(result)) near(value,0);
  }
});
test('thermal readings are independent of AC phase and reject invalid domains or overrange', () => {
  for(const phaseDegrees of [0,90,180,270,360]) near(read({magnitudeA:10,phaseDegrees}).effectiveA,10/Math.SQRT2);
  for(const params of [{magnitudeA:-1},{magnitudeA:11,source:'dc'},{magnitudeA:1,fullScaleA:0},{magnitudeA:1,polarity:0}]) assert.throws(()=>read(params),RangeError);
  for(const params of [{magnitudeA:NaN},{magnitudeA:1,phaseDegrees:Infinity},{magnitudeA:1,source:'other'},{magnitudeA:1,connected:1}]) assert.throws(()=>read(params),TypeError);
});
