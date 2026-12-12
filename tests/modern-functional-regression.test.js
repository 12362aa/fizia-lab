import test from 'node:test';
import assert from 'node:assert/strict';
import { comptonPlaybackState } from '../src/physics/compton-bench.js';
import { electronicsReading } from '../src/physics/electronics-bench.js';
import { electronicsGraph } from '../src/simulations/electronics-apparatus.js';
import { renderLaserApparatus } from '../src/simulations/chapter7-apparatus.js';

const settings={on:true,peak:5,phase:.25,voltage:5,beta:99,base:100,type:'npn'};
const outputPath=svg=>svg.match(/<path d="([^"]+)" class="eb-output"/)[1];

test('junction analysis gives its actual forward and reverse operating points instead of another device',()=>{
  for(const [voltage,cx,cy] of [[-5,65,235],[0,310,235],[5,555,60]]){
    const s={...settings,voltage},r=electronicsReading('junction',s);
    const svg=electronicsGraph('junction',s,r);
    assert.match(svg,new RegExp(`data-eb-junction-operating-point cx="${cx}" cy="${cy}"`));
    assert.match(svg,/100 Ω/);
    assert.doesNotMatch(svg,/رمز الترانزستور/);
  }
});

test('rectifier source off or zero peak removes both plotted voltages as well as the meter values',()=>{
  for(const s of [{...settings,on:false},{...settings,peak:0}]){
    const r=electronicsReading('rectifier',s),svg=electronicsGraph('rectifier',s,r);
    assert.equal(r.voltage,0);assert.equal(r.current,0);assert.equal(r.output,0);
    for(const cls of ['eb-input','eb-output']){
      const d=svg.match(new RegExp(`<path d="([^"]+)" class="${cls}"`))[1];
      const coordinates=[...d.matchAll(/[ML]([\d.]+) ([\d.]+)/g)];
      assert.equal(coordinates.length,361);
      assert.ok(coordinates.every(([,x,y])=>Number(y)===135));
    }
  }
  const svg=electronicsGraph('rectifier',settings,electronicsReading('rectifier',settings));
  assert.match(outputPath(svg),/L186\.5 50/);
  assert.match(outputPath(svg),/L429\.5 135/);
});

test('one Compton playback boundary keeps the electron stationary until the displayed collision completes',()=>{
  for(const progress of [0,42,43,45,49,49.999]){
    const state=comptonPlaybackState(progress);
    assert.equal(state.after,false);assert.equal(state.outgoingFraction,0);
    assert.equal(state.phase,progress<43?'before':'collision');
  }
  assert.deepEqual(comptonPlaybackState(50),{phase:'after',after:true,incomingFraction:1,outgoingFraction:0});
  assert.equal(comptonPlaybackState(75).outgoingFraction,.5);
  assert.equal(comptonPlaybackState(100).outgoingFraction,1);
  for(const progress of [-1,101,NaN,Infinity])assert.throws(()=>comptonPlaybackState(progress));
});

test('output mirror drawing agrees with complete reflection, complete transmission and partial feedback',()=>{
  const s={mode:'cavity',label:'مرآة الخرج',state:{lower:20,upper:0,photons:0},beam:100,mirror:true,reflectivity:1,power:true,compact:false};
  const reflected=renderLaserApparatus(s);
  assert.match(reflected,/data-c7-packet="return"/);
  assert.doesNotMatch(reflected,/data-c7-cavity-output/);
  assert.doesNotMatch(reflected,/data-c7-packet="output"/);
  for(const transmitted of [{...s,reflectivity:0},{...s,mirror:false}]){
    const svg=renderLaserApparatus(transmitted);
    assert.doesNotMatch(svg,/data-c7-packet="return"/);
    assert.match(svg,/data-c7-cavity-output/);
  }
  const partial=renderLaserApparatus({...s,reflectivity:.98});
  assert.match(partial,/data-c7-packet="return"/);assert.match(partial,/data-c7-cavity-output/);
  const empty=renderLaserApparatus({...s,beam:0});
  assert.doesNotMatch(empty,/data-c7-packet="return"|data-c7-cavity-output/);
});

test('an unmatched incoming photon stays visible when no atomic event occurs',()=>{
  const s={mode:'interactions',label:'التفاعل الذري',state:{lower:1,upper:0,photons:1},event:'absorption',occurred:false,attempted:true,power:true,compact:false};
  const noEvent=renderLaserApparatus(s);
  assert.match(noEvent,/data-c7-packet="incident"/);
  const absorbed=renderLaserApparatus({...s,state:{lower:0,upper:1,photons:0},occurred:true});
  assert.doesNotMatch(absorbed,/data-c7-packet="incident"/);
  const stimulated=renderLaserApparatus({...s,event:'stimulated',state:{lower:1,upper:0,photons:2},occurred:true});
  assert.match(stimulated,/data-c7-packet="out1"/);assert.match(stimulated,/data-c7-packet="out2"/);
});
