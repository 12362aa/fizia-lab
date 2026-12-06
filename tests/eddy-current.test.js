import test from 'node:test';
import assert from 'node:assert/strict';
import {eddyCurrentDirection} from '../src/physics/eddy-current.js';

test('Lenz: increasing inward flux produces an opposing outward field',()=>{
  assert.deepEqual(eddyCurrentDirection(true,'increase'),{sign:-1,rotation:'counterclockwise',inducedField:'out'});
});
test('Lenz: decreasing inward flux produces a supporting inward field',()=>{
  assert.deepEqual(eddyCurrentDirection(true,'decrease'),{sign:1,rotation:'clockwise',inducedField:'in'});
});
test('constant flux produces no eddy current in a stationary sample',()=>{
  for(const trend of ['increase','decrease'])assert.deepEqual(eddyCurrentDirection(false,trend),{sign:0,rotation:'none',inducedField:'none'});
});
test('invalid qualitative states are rejected',()=>{
  assert.throws(()=>eddyCurrentDirection('yes','increase'),TypeError);
  assert.throws(()=>eddyCurrentDirection(true,'unknown'),RangeError);
});
