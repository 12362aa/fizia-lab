import test from 'node:test';
import assert from 'node:assert/strict';
import { signalPath } from '../src/home-experience.js';
const points=(a,t)=>[...signalPath(a,t).matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(m=>[Number(m[1]),Number(m[2])]);
test('Opening voltage model has calibrated time, zero crossings and peak amplitude',()=>{
  const p=points(4,4);
  assert.deepEqual(p[0],[40,110]);
  assert.deepEqual(p[25],[90,42]); // t=1 s: +4 V, scale17 px/V.
  assert.deepEqual(p[50],[140,110]); // t=2 s.
  assert.deepEqual(p[75],[190,178]); // t=3 s: -4 V.
  assert.deepEqual(p[100],[240,110]); // t=4 s: a full period.
  assert.deepEqual(p.at(-1),[440,110]); // t=8 s.
});
test('Amplitude zero stays on the axis and changing period changes cycles without clipping',()=>{
  assert.ok(points(0,2).every(([,y])=>y===110));
  const p=points(5,8);assert.ok(p.every(([x,y])=>x>=40&&x<=440&&y>=25&&y<=195));
  assert.deepEqual(p[50],[140,25]);assert.deepEqual(p[150],[340,195]);
});
test('Invalid signal values are rejected',()=>{
  for(const [a,t] of [[NaN,4],[3,0],[3,-1],[6,4],[-1,4],[3,Infinity]])assert.throws(()=>signalPath(a,t),RangeError);
});
