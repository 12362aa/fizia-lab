import test from 'node:test';import assert from 'node:assert/strict';
import { acNetworkReading } from '../src/physics/ac-networks.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('p104 capacitor pair gives16 and72μF and conserves series charge and voltage',()=>{const s={kind:'capacitors',values:[24e-6,48e-6],voltageV:12,source:'dc'};const a=acNetworkReading(s);near(a.equivalent,16e-6);near(a.branches[0].voltageV,8);near(a.branches[1].voltageV,4);near(a.branches[0].chargeC,a.branches[1].chargeC);near(a.currentRmsA,0);const b=acNetworkReading({...s,connection:'parallel'});near(b.equivalent,72e-6);near(b.branches[0].chargeC+b.branches[1].chargeC,b.groupChargeC);});
test('p96 three capacitor parallel example gives140μF and consistent branch currents',()=>{const a=acNetworkReading({kind:'capacitors',values:[20e-6,80e-6,40e-6],connection:'parallel',voltageV:100,frequencyHz:50});near(a.equivalent,140e-6);near(a.reactanceOhm,1/(2*Math.PI*50*140e-6));near(a.currentRmsA,a.branches.reduce((s,b)=>s+b.currentRmsA,0));near(a.groupChargeC,a.branches.reduce((s,b)=>s+b.chargeC,0));});
test('uncoupled coil networks conserve shared current or voltage and use the same frequency',()=>{for(const connection of ['series','parallel']){const a=acNetworkReading({kind:'coils',values:[.1,.2,.3],connection,voltageV:30,frequencyHz:50});if(connection==='series'){near(a.equivalent,.6);near(a.branches.reduce((s,b)=>s+b.voltageV,0),30);assert.ok(a.branches.every(b=>b.currentRmsA===a.currentRmsA));}else{near(a.equivalent,1/(10+5+1/.3));near(a.branches.reduce((s,b)=>s+b.currentRmsA,0),a.currentRmsA);assert.ok(a.branches.every(b=>b.voltageV===30));}}});
test('zero source produces no current or charge; unsupported domains are rejected',()=>{const s={kind:'capacitors',values:[1e-6,2e-6],voltageV:0};const a=acNetworkReading(s);assert.equal(a.currentRmsA,0);assert.equal(a.groupChargeC,0);for(const bad of [{kind:'x'},{values:[0,1]},{values:[1]},{voltageV:Infinity},{frequencyHz:0},{connection:'x'},{source:'x'},{kind:'coils',source:'dc'}])assert.throws(()=>acNetworkReading({...s,...bad}));});
test('doubling frequency changes capacitor and coil current in opposite directions without changing voltage division',()=>{
 for(const kind of ['capacitors','coils'])for(const connection of ['series','parallel']){
  const state={kind,connection,values:kind==='capacitors'?[20e-6,80e-6,40e-6]:[.1,.2,.3],voltageV:100,frequencyHz:50};
  const low=acNetworkReading(state),high=acNetworkReading({...state,frequencyHz:100}),factor=kind==='capacitors'?2:.5;
  near(high.equivalent,low.equivalent);near(high.currentRmsA,low.currentRmsA*factor);
  for(let i=0;i<3;i++){near(high.branches[i].voltageV,low.branches[i].voltageV);near(high.branches[i].currentRmsA,low.branches[i].currentRmsA*factor);}
 }
});
test('AC maximum charge is sqrt2 times the fully charged DC value at the same declared voltage',()=>{
 for(const connection of ['series','parallel']){
  const state={kind:'capacitors',connection,values:[24e-6,48e-6],voltageV:12};
  const ac=acNetworkReading(state),dc=acNetworkReading({...state,source:'dc'});
  near(ac.groupChargeC,Math.SQRT2*dc.groupChargeC);
  for(let i=0;i<2;i++){near(ac.branches[i].chargeC,Math.SQRT2*dc.branches[i].chargeC);near(dc.branches[i].currentRmsA,0);}
 }
});
