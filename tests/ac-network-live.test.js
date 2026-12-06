import test from 'node:test';
import assert from 'node:assert/strict';
import { acNetworkReading } from '../src/physics/ac-networks.js';
import { acNetworkInstantaneous } from '../src/physics/ac-network-live.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(Math.abs(b)*1e-11,1e-12),`${a} != ${b}`);
const fixture=(kind='capacitors',connection='series',source='ac')=>({kind,connection,source,values:kind==='capacitors'?[20e-6,80e-6,40e-6]:[.1,.2,.3],voltageV:100,frequencyHz:50});
const read=(config,angle)=>acNetworkInstantaneous(config,acNetworkReading(config),angle);

test('constructed capacitor series comparison preserves instantaneous charge and KVL throughout a cycle',()=>{
 const config=fixture();
 for(const angle of [0,30,90,120,180,225,270,360]){
  const r=read(config,angle);
  near(r.branches.reduce((s,b)=>s+b.voltageV,0),r.sourceVoltageV);
  for(const b of r.branches){near(b.chargeC,r.branches[0].chargeC);near(b.currentA,r.totalCurrentA);near(b.chargeFraction,r.branches[0].chargeFraction);}
 }
 const r=read(config,90);near(r.branches[0].voltageV,4*r.branches[1].voltageV);near(r.branches[0].currentA,0);
});
test('capacitor parallel comparison keeps all voltages equal and adds charge/current',()=>{
 const config=fixture('capacitors','parallel');
 for(const angle of [0,45,90,180,270]){
  const r=read(config,angle);for(const b of r.branches){near(b.voltageV,r.sourceVoltageV);near(b.voltageFraction,r.branches[0].voltageFraction);}
  near(r.branches.reduce((s,b)=>s+b.currentA,0),r.totalCurrentA);
  near(r.branches[1].chargeC,4*r.branches[0].chargeC);
 }
});
test('capacitor current is dq/dt and leads the sine voltage by a quarter cycle',()=>{
 const config=fixture(),angle=34,dt=1e-7,delta=360*config.frequencyHz*dt;
 const before=read(config,angle-delta),after=read(config,angle+delta),r=read(config,angle);
 for(let i=0;i<r.branches.length;i++){
  const derivative=(after.branches[i].chargeC-before.branches[i].chargeC)/(2*dt);
  assert.ok(Math.abs(derivative-r.branches[i].currentA)<1e-8);
 }
 assert.ok(read(config,0).totalCurrentA>0);assert.equal(read(config,90).totalCurrentA,0);assert.ok(read(config,180).totalCurrentA<0);
});
test('uncoupled coil current lags voltage; the same-current/voltage comparison holds for both connections',()=>{
 for(const connection of ['series','parallel']){
  const config=fixture('coils',connection);
  for(const angle of [0,35,90,180,270]){
   const r=read(config,angle);
   if(connection==='series'){near(r.branches.reduce((s,b)=>s+b.voltageV,0),r.sourceVoltageV);for(const b of r.branches)near(b.currentA,r.totalCurrentA);}
   else{near(r.branches.reduce((s,b)=>s+b.currentA,0),r.totalCurrentA);for(const b of r.branches)near(b.voltageV,r.sourceVoltageV);}
  }
  assert.ok(read(config,0).totalCurrentA<0);assert.equal(read(config,90).totalCurrentA,0);assert.ok(read(config,180).totalCurrentA>0);
 }
});
test('DC is completed charging at Q=CV with zero current for every angle; zero voltage gives no field or charge',()=>{
 const config=fixture('capacitors','parallel','dc');
 for(const angle of [0,90,180]){const r=read(config,angle);assert.equal(r.totalCurrentA,0);r.branches.forEach((b,i)=>{near(b.chargeC,config.values[i]*100);assert.equal(b.currentA,0);assert.equal(b.voltageV,100);});}
 for(const kind of ['capacitors','coils'])for(const source of kind==='capacitors'?['ac','dc']:['ac']){
  const r=read({...fixture(kind,'series',source),voltageV:0},60);
  assert.equal(r.totalCurrentA,0);assert.equal(r.sourceVoltageV,0);for(const b of r.branches){assert.equal(b.currentA,0);assert.equal(b.voltageFraction,0);assert.equal(b.currentFraction,0);if(kind==='capacitors'){assert.equal(b.chargeC,0);assert.equal(b.chargeFraction,0);}}
 }
 assert.throws(()=>read(config,NaN),TypeError);
});
