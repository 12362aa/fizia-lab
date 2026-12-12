import test from 'node:test';
import assert from 'node:assert/strict';
import { acBenchReading, acFrequencyScan } from '../src/physics/ac-bench.js';
import { resonantFrequency } from '../src/physics/chapter4.js';
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} ≠ ${b}`);
const base={mode:'rlc',voltageRmsV:50,frequencyHz:50,resistanceOhm:20,inductanceH:40/(100*Math.PI),capacitanceF:1/(2500*Math.PI)};

test('p99/PDF105 example is reconstructed from physical L,C and f',()=>{
 const a=acBenchReading(base);near(a.inductiveOhm,40);near(a.capacitiveOhm,25);near(a.currentRmsA,2);near(a.impedanceOhm,25);near(a.resistorVoltageRmsV,40);near(a.inductorVoltageRmsV,80);near(a.capacitorVoltageRmsV,50);near(a.averagePowerW,80);
});
test('instantaneous KVL and power budget hold over an entire inductive and capacitive cycle',()=>{
 for(const capacitanceF of [base.capacitanceF,base.capacitanceF/4])for(let phaseDegrees=0;phaseDegrees<360;phaseDegrees+=7){const a=acBenchReading({...base,capacitanceF,phaseDegrees});near(a.resistorV+a.inductorV+a.capacitorV,a.sourceV);near(a.resistorPowerW+a.inductorPowerW+a.capacitorPowerW,a.sourcePowerW);near(a.inductorV,base.inductanceH*a.currentRateAperS);near(a.capacitorChargeC,capacitanceF*a.capacitorV);assert.ok(a.resistorPowerW>=0);}
});
test('pure capacitor quadrants show charge, discharge, reversed polarity, and signed wire current',()=>{
 const a={...base,mode:'capacitor'};const q=d=>acBenchReading({...a,phaseDegrees:d});near(q(0).capacitorV,0);assert.ok(q(0).currentA>0);assert.equal(q(45).capacitorAction,'charging');assert.equal(q(90).capacitorAction,'peak');near(q(90).currentA,0);assert.equal(q(135).capacitorAction,'discharging');assert.ok(q(225).capacitorChargeC<0);assert.equal(q(225).capacitorAction,'charging');assert.equal(q(315).capacitorAction,'discharging');
});

test('capacitor charge stages and wire current persist at small source amplitudes',()=>{
 for(const voltageRmsV of [1,1e-6,1e-15]){
  const reading=phaseDegrees=>acBenchReading({...base,mode:'capacitor',voltageRmsV,phaseDegrees});
  for(const [phase,action] of [[0,'uncharged'],[45,'charging'],[90,'peak'],[135,'discharging'],[180,'uncharged'],[225,'charging'],[270,'peak'],[315,'discharging']])assert.equal(reading(phase).capacitorAction,action,`${voltageRmsV}V at ${phase}°`);
  assert.ok(reading(45).currentA>0);assert.ok(reading(225).currentA<0);
 }
});
test('ideal coil stores and returns power while resistance dissipates throughout both half cycles',()=>{
 const l=d=>acBenchReading({...base,mode:'inductor',phaseDegrees:d});assert.ok(l(45).sourcePowerW<0);assert.ok(l(135).sourcePowerW>0);near(l(0).averagePowerW,0);let mean=0;for(let d=0;d<360;d++)mean+=l(d).sourcePowerW/360;near(mean,0);const r=acBenchReading({...base,mode:'resistor',phaseDegrees:270});assert.ok(r.sourcePowerW>0);near(r.sourcePowerW,r.resistorPowerW);near(r.phaseDegrees,0);
});
test('frequency scan changes reactances together, finds resonance and holds physical elements fixed',()=>{
 const f0=resonantFrequency(base.inductanceH,base.capacitanceF);const rows=acFrequencyScan(base,.5*f0,1.5*f0,20);const at=rows.find(r=>Math.abs(r.frequencyHz-f0)<1e-9);near(at.phaseDegrees,0);near(at.impedanceOhm,20);near(at.currentRmsA,2.5);assert.ok(rows[0].phaseDegrees<0&&rows.at(-1).phaseDegrees>0);near(rows.at(-1).inductiveOhm,3*rows[0].inductiveOhm);near(rows.at(-1).capacitiveOhm,rows[0].capacitiveOhm/3);assert.ok(rows.every(x=>x.currentRmsA<=at.currentRmsA+1e-9));
});
test('a sharp resonance at low R is resolved even between coarse uniform frequency samples',()=>{const s={...base,resistanceOhm:1,inductanceH:1,capacitanceF:1e-6,voltageRmsV:200},f0=resonantFrequency(s.inductanceH,s.capacitanceF),rows=acFrequencyScan(s,.2*f0,2*f0,80),peak=rows.reduce((a,b)=>a.currentRmsA>b.currentRmsA?a:b);near(peak.frequencyHz,f0);near(peak.currentRmsA,200);assert.ok(rows.some(r=>r.frequencyHz<f0&&r.currentRmsA>190)&&rows.some(r=>r.frequencyHz>f0&&r.currentRmsA>190));});

test('frequency scan resolves narrow resonance when inductance uses the reading model default',()=>{
 const s={mode:'rlc',voltageRmsV:20,resistanceOhm:1,capacitanceF:1e-6};
 const f0=resonantFrequency(.2,s.capacitanceF),rows=acFrequencyScan(s,.31*f0,1.79*f0,7);
 const peak=rows.reduce((a,b)=>a.currentRmsA>b.currentRmsA?a:b);
 near(peak.frequencyHz,f0);near(peak.currentRmsA,20);
 assert.ok(rows.some(r=>r.frequencyHz<f0&&r.currentRmsA>19));
 assert.ok(rows.some(r=>r.frequencyHz>f0&&r.currentRmsA>19));
});
test('zero source has no charge, current, instantaneous power or artificial normalized signal',()=>{
 for(const mode of ['resistor','inductor','capacitor','rl','rc','rlc','power','resonance']){const a=acBenchReading({...base,mode,voltageRmsV:0,phaseDegrees:130});for(const key of ['sourceV','currentA','capacitorChargeC','sourcePowerW','averagePowerW'])near(a[key],0);}
});
test('p105 bypass switches remove the relevant reactance and preserve finite lamp power',()=>{
 const s={mode:'rlc',voltageRmsV:220,frequencyHz:50,resistanceOhm:800,inductanceH:2.53,capacitanceF:4e-6};
 const all=acBenchReading(s),noL=acBenchReading({...s,bypassInductor:true}),noC=acBenchReading({...s,bypassCapacitor:true}),both=acBenchReading({...s,bypassInductor:true,bypassCapacitor:true});
 near(noL.inductiveOhm,0);near(noL.inductorVoltageRmsV,0);near(noC.capacitiveOhm,0);near(noC.capacitorChargeC,0);near(both.impedanceOhm,800);near(both.currentRmsA,.275);near(both.averagePowerW,60.5);assert.ok(noL.averagePowerW<all.averagePowerW&&noC.averagePowerW<all.averagePowerW);assert.ok(Math.abs(all.averagePowerW-both.averagePowerW)<.001);assert.throws(()=>acBenchReading({...s,bypassInductor:1}),TypeError);
});
test('p104 RL comparison gives1A on DC and about0.6A on50Hz AC for the same voltage',()=>{const a=acBenchReading({mode:'rl',voltageRmsV:6,frequencyHz:50,resistanceOhm:6,inductanceH:7/275});near(a.steadyDcCurrentA,1);assert.ok(Math.abs(a.currentRmsA-.6)<.001);});
test('new AC models reject singular, nonfinite and unsupported inputs',()=>{
 for(const override of [{mode:'other'},{frequencyHz:0},{phaseDegrees:NaN},{resistanceOhm:0},{inductanceH:0},{capacitanceF:0},{voltageRmsV:Infinity}])assert.throws(()=>acBenchReading({...base,...override}));for(const args of [[0,10,5],[10,5,5],[1,10,1],[1,10,501]])assert.throws(()=>acFrequencyScan(base,...args));
});


test('p104 radio tuning preserves microampere readings and small instantaneous powers',()=>{
 const frequencyHz=980000,inductanceH=.01,capacitanceF=1/((2*Math.PI*frequencyHz)**2*inductanceH);
 for(const voltageRmsV of [1e-4,1e-6])for(let phaseDegrees=0;phaseDegrees<=360;phaseDegrees+=15){
  const a=acBenchReading({mode:'resonance',voltageRmsV,frequencyHz,resistanceOhm:50,inductanceH,capacitanceF,phaseDegrees});
  const current=voltageRmsV/50,power=current**2*50,sine=Math.sin(phaseDegrees*Math.PI/180);
  near(a.currentRmsA,current,current*1e-12);assert.equal(a.phaseDegrees,0);
  near(a.averagePowerW,power,power*1e-12);
  near(a.resistorPowerW,2*power*sine**2,power*1e-9);
  near(a.resistorV+a.inductorV+a.capacitorV,a.sourceV,voltageRmsV*1e-9);
  near(a.resistorPowerW+a.inductorPowerW+a.capacitorPowerW,a.sourcePowerW,power*1e-8);
  if(phaseDegrees%180===0){assert.equal(a.currentA,0);assert.equal(a.resistorPowerW,0);}
 }
});
