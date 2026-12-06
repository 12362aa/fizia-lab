import test from 'node:test';
import assert from 'node:assert/strict';
import {AC_COMPONENTS,acBenchReading} from '../src/physics/ac-bench.js';
import {acLiveMarkup,acLiveExplanation} from '../src/simulations/ac-live-apparatus.js';
const initial={voltageRmsV:50,frequencyHz:50,resistanceOhm:20,inductanceH:.2,capacitanceF:100e-6};
const markup=(state,selected='r',closed=true)=>acLiveMarkup(state,acBenchReading(state),closed,AC_COMPONENTS[state.mode],selected,false,String);
const displacement=html=>Number(html.match(/data-displacement="([^"]+)"/)[1]);

test('qualitative carrier motion reverses with the calculated current in all eight shared AC modes',()=>{
 for(const mode of Object.keys(AC_COMPONENTS))for(const phaseDegrees of [0,35,80,135,185,230,280,335]){
  const state={...initial,mode,phaseDegrees},r=acBenchReading(state),h=.001;
  if(Math.abs(r.currentA)<1e-10)continue;
  const velocity=displacement(markup({...state,phaseDegrees:phaseDegrees+h}))-displacement(markup({...state,phaseDegrees:phaseDegrees-h}));
  assert.equal(Math.sign(velocity),Math.sign(r.currentA),`${mode} ${phaseDegrees}°`);
 }
});
test('source polarity and open-state placeholders remain independent of the chosen cutaway',()=>{
 for(const mode of Object.keys(AC_COMPONENTS))for(const phaseDegrees of [0,90,180,270]){
  const state={...initial,mode,phaseDegrees},r=acBenchReading(state);
  for(const selected of AC_COMPONENTS[mode]){
   const html=markup(state,selected);
   assert.ok(html.includes(`data-alc-source-polarity data-sign="${Math.sign(r.sourceV)}"`));
   const open=markup(state,selected,false);
   assert.ok(open.includes('data-alc-current=""'));assert.ok(open.includes('data-alc-charge=""'));
   assert.match(acLiveExplanation(state,r,false,selected),/لا يعني.*لحظيًا/);
  }
 }
});
test('zero source and bypassed cutaways hide their live current and stored fields',()=>{
 for(const selected of ['l','c']){
  const state={...initial,mode:'rlc',phaseDegrees:45,[selected==='l'?'bypassInductor':'bypassCapacitor']:true};
  const html=markup(state,selected);
  assert.match(html,/data-alc-wire-current="-1"[^>]*opacity="0"/);
  assert.match(acLiveExplanation(state,acBenchReading(state),true,selected),/متجاوز/);
 }
 const state={...initial,mode:'capacitor',phaseDegrees:45,voltageRmsV:0};
 assert.match(markup(state,'c'),/data-alc-electric-field data-sign="0" opacity="0"/);
});
