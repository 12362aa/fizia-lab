import test from 'node:test';import assert from 'node:assert/strict';import * as p from '../src/physics/chapter8.js';
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
test('equilibrium preserves mass action and charge neutrality in both types and compensation',()=>{
 for(const [nd,na] of [[0,0],[1e12,0],[0,1e12],[1e12,1e12],[1e18,0],[0,1e18]]){
 const r=p.equilibriumCarriers(1e10,nd,na);near(r.electrons*r.holes/1e20,1,1e-12);near((r.electrons-r.holes-(nd-na))/Math.max(1,nd,na),0,1e-12);
 }
 const r=p.equilibriumCarriers(1e10,1e12);near(r.electrons/1e12,1,1.1e-4);near(r.holes/1e8,1,1.1e-4);assert.equal(r.type,'n');
 assert.equal(p.equilibriumCarriers(1e10,1e12,1e12).type,'intrinsic');assert.throws(()=>p.equilibriumCarriers(0,1),RangeError);assert.throws(()=>p.equilibriumCarriers(1,-1),RangeError);
});
test('alpha and beta transform consistently including alpha .99 and beta 50',()=>{near(p.betaFromAlpha(.99),99,1e-10);near(p.alphaFromBeta(99),.99);near(p.alphaFromBeta(50),50/51);assert.throws(()=>p.betaFromAlpha(1),RangeError);assert.throws(()=>p.alphaFromBeta(-1),RangeError);});
test('transistor currents preserve IE=IC+IB with book example',()=>{const r=p.transistorCurrents(200e-6,50);near(r.collectorA,.01);near(r.emitterA,.0102);near(p.transistorCurrents(100e-6,99).emitterA,.01);assert.throws(()=>p.transistorCurrents(-1,50),RangeError);});
test('common emitter obeys the collector loop in cutoff, active and saturation',()=>{for(const ib of [0,10e-6,1e-3]){const r=p.commonEmitter(ib,100,6,1000);near(r.collectorVoltageV+1000*r.collectorA,6);near(r.emitterA-r.collectorA,ib);}assert.equal(p.commonEmitter(0,100,6,1000).state,'cutoff');const sat=p.commonEmitter(.001,100,6,1000);assert.equal(sat.state,'saturated');near(sat.collectorVoltageV,.2);near(sat.collectorA,.0058);assert.throws(()=>p.commonEmitter(0,100,6,0),RangeError);});
test('finite forward resistance and ideal reverse block use the stated diode model',()=>{near(p.diodeCurrent(5,100),.05);assert.equal(p.diodeCurrent(-5,100),0);assert.equal(p.diodeCurrent(0,100),0);assert.throws(()=>p.diodeCurrent(1,0),RangeError);});
test('ideal half-wave retains the positive half and removes the negative half',()=>{near(p.halfWave(5,Math.PI/2),5);near(p.halfWave(5,3*Math.PI/2),0);near(p.halfWave(5,0),0);assert.throws(()=>p.halfWave(-1,0),RangeError);});
test('every row of each book gate and the two compound arrangements is correct',()=>{const and=[0,0,0,1],or=[0,1,1,1];for(let a=0;a<2;a++)for(let b=0;b<2;b++){const k=a*2+b;assert.equal(p.logicOutput('AND',a,b),and[k]);assert.equal(p.logicOutput('OR',a,b),or[k]);assert.equal(p.logicOutput('AND-NOT',a,b),1-and[k]);assert.equal(p.logicOutput('OR-NOT',a,b),1-or[k]);assert.equal(p.logicOutput('NOT',a,b),1-a);}assert.throws(()=>p.logicOutput('AND',2,0),RangeError);assert.throws(()=>p.logicOutput('XOR',0,1),RangeError);});
test('binary conversion includes book value 3 and all 4-bit values',()=>{assert.equal(p.toBinary(3),'11');assert.equal(p.fromBinary('11'),3);for(let n=0;n<16;n++)assert.equal(p.fromBinary(p.toBinary(n)),n);assert.throws(()=>p.toBinary(1.2),RangeError);assert.throws(()=>p.fromBinary('102'),RangeError);});
