import test from'node:test';import assert from'node:assert/strict';
import {oerstedWireState,meterComparisonState}from'../src/physics/chapter2-supplements.js';
import{fieldFromFlux}from'../src/physics/chapter2.js';
import{CHAPTER1_REVISION}from'../src/data/chapter1-revision.js';
import{CHAPTER2_REVISION}from'../src/data/chapter2-revision.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<Math.max(1e-20,Math.abs(b)*1e-10),`${a} != ${b}`);
test('Oersted supplement computes wire field and reverses with current or side; no Earth calibration',()=>{
 const a=oerstedWireState({currentA:5,distanceM:.04});near(a.fieldT,25e-6);assert.equal(a.needleSense,1);
 assert.equal(oerstedWireState({currentA:-5}).needleSense,-1);assert.equal(oerstedWireState({currentA:5,above:false}).needleSense,-1);
 assert.equal(oerstedWireState({currentA:-5,above:false}).needleSense,1);assert.equal(oerstedWireState({closed:false}).fieldT,0);assert.equal(oerstedWireState({currentA:0}).needleSense,0);
 assert.equal('earthFieldT'in a,false);assert.equal('needleAngle'in a,false);assert.throws(()=>oerstedWireState({distanceM:0}),RangeError);
});
test('multifunction comparison keeps V parallel, I series and powered resistance test separate',()=>{
 const v=meterComparisonState({mode:'voltage',sourceV:6,range:15});assert.equal(v.value,6);assert.equal(v.unit,'V');near(v.needleFraction,.4);
 const i=meterComparisonState({mode:'current',sourceV:6,loadOhm:12,range:1});assert.equal(i.value,.5);assert.equal(i.unit,'A');
 assert.equal(meterComparisonState({mode:'current',closed:false}).value,0);assert.equal(meterComparisonState({mode:'voltage',contact:false}).value,null);
 const reverse=meterComparisonState({polarity:-1});assert.equal(reverse.value,-6);assert.equal(reverse.reverse,true);assert.equal(reverse.needleFraction,0);
 const ohm=meterComparisonState({mode:'resistance',sourceV:12,unknownOhm:3750,range:20000});assert.equal(ohm.value,3750);assert.equal(ohm.externalSource,false);near(ohm.needleFraction,.5);
 assert.equal(meterComparisonState({mode:'resistance',unknownOhm:0}).needleFraction,1);assert.equal(meterComparisonState({mode:'resistance',contact:false}).value,null);
 assert.equal(meterComparisonState({mode:'voltage',sourceV:12,range:5}).overrange,true);assert.equal(meterComparisonState({mode:'resistance',unknownOhm:11250,range:1000}).overrange,true);
 assert.throws(()=>meterComparisonState({loadOhm:0}),RangeError);assert.throws(()=>meterComparisonState({mode:'bogus'}),RangeError);
});
test('new early-chapter training has independent source-aligned numerical checks',()=>{
 near(fieldFromFlux(1e-3,25e-4),.4);near(fieldFromFlux(6e-4,12e-4),.5);
 const rpar=1/(1/6+1/12),totalI=12/4;near(rpar,4);near(totalI,3);near(totalI*rpar/6,2);
 near((10+6)/(4+1/(1/6+1/3)+1+1),2);near((10-6)/(4+1/(1/6+1/3)+1+1),.5);
 const i1=1.5,i3=1,i2=i3-i1,V=8*i3;near(V+4*i1,14);near(V+5*i2,5.5);
 assert.ok(CHAPTER1_REVISION[3].relationships.some(t=>t.includes('تدريب قراءة عدّادين')));
 assert.ok(CHAPTER2_REVISION[0].relationships.some(t=>t.includes('تدريب الفيض والمساحة')));
});

test('wire supplement boundaries preserve inverse distance, zero and valid finite inputs',()=>{
 const a=oerstedWireState({currentA:10,distanceM:.01}),b=oerstedWireState({currentA:10,distanceM:.10});near(a.fieldT,200e-6);near(b.fieldT,20e-6);near(a.fieldT/b.fieldT,10);
 assert.equal(oerstedWireState({currentA:-10,closed:false,above:false}).currentA,0);
 for(const opts of [{currentA:NaN},{currentA:Infinity},{distanceM:-1},{distanceM:Infinity}])assert.throws(()=>oerstedWireState(opts));
});
test('ideal comparison detects boundaries without inventing display accuracy or an ohm angle law',()=>{
 assert.equal(meterComparisonState({sourceV:0}).value,0);
 assert.equal(meterComparisonState({mode:'current',sourceV:12,loadOhm:6,range:2}).needleFraction,1);
 assert.equal(meterComparisonState({mode:'current',sourceV:12,loadOhm:6,range:.25}).overrange,true);
 for(const [ohm,fraction] of [[0,1],[1250,.75],[3750,.5],[11250,.25]])near(meterComparisonState({mode:'resistance',unknownOhm:ohm,range:20000}).needleFraction,fraction);
 const disconnected=meterComparisonState({mode:'resistance',contact:false});assert.equal(disconnected.open,true);assert.equal(disconnected.needleFraction,0);assert.equal(disconnected.externalSource,false);
 for(const opts of [{sourceV:-1},{sourceV:Infinity},{unknownOhm:-1},{range:0},{polarity:0}])assert.throws(()=>meterComparisonState(opts));
});
test('new chapter1 training conserves each branch, charge and both opposed-source loop voltages',()=>{
 const R=8,N=4,V=16,t=15;near(R/N,2);near(V/(R/N),8);near(V/(R/N)*t,120);near(V/(N*R),.5);near(V/N,4);
 const parallel=1/(1/6+1/12),I=12/4,Vparallel=I*parallel;near(Vparallel/6+Vparallel/12,I);near(12+Vparallel,24);
 const external=4+1/(1/6+1/3);for(const [emf,Iload,Vload]of [[16,2,12],[4,.5,3]]){near(emf/(external+2),Iload);near(Iload*external,Vload);near(Vload+Iload*2,emf);}
 assert.ok(CHAPTER1_REVISION[3].relationships.some(t=>t.includes('120 C')));
 assert.ok(CHAPTER1_REVISION[5].relationships.some(t=>t.includes('5.5 V')));
 assert.ok(CHAPTER2_REVISION[9].relationships.some(t=>t.includes('لا تعني شاشة')));
});
