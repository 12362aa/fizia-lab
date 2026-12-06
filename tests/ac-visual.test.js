import test from 'node:test';
import assert from 'node:assert/strict';
import {acBenchReading} from '../src/physics/ac-bench.js';
import {acVisualState} from '../src/physics/ac-visual.js';
const base={mode:'capacitor',voltageRmsV:50,frequencyHz:50,resistanceOhm:20,inductanceH:.2,capacitanceF:100e-6};
const at=(phase,extra={})=>{const s={...base,phaseDegrees:phase,...extra};return acVisualState(s,acBenchReading(s));};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} vs ${b}`);
test('live capacitor plates and current follow the four documented quarters',()=>{
 const a=at(0),b=at(90),c=at(180),d=at(270);
 near(a.chargeFraction,0);near(a.currentFraction,1);assert.equal(a.capacitorStage,'uncharged');
 near(b.chargeFraction,1);near(b.currentFraction,0);assert.equal(b.capacitorStage,'peak');
 near(c.chargeFraction,0);near(c.currentFraction,-1);
 near(d.chargeFraction,-1);near(d.currentFraction,0);
 assert.equal(at(45).capacitorStage,'charging');assert.equal(at(135).capacitorStage,'discharging');
});
test('visual fractions retain real small signals and vanish only for zero, open or bypassed quantities',()=>{
 for(const voltageRmsV of [50,1e-6,1e-15]){near(at(45,{voltageRmsV}).chargeFraction,Math.SQRT1_2);near(at(45,{voltageRmsV}).currentFraction,Math.SQRT1_2);}
 const s={...base,mode:'rlc',phaseDegrees:45};
 for(const [change,closed]of [[{voltageRmsV:0},true],[{},false]]){const state={...s,...change},v=acVisualState(state,acBenchReading(state),closed);near(v.currentFraction,0);near(v.chargeFraction,0);near(v.coilFieldFraction,0);}
 const state={...s,bypassCapacitor:true,bypassInductor:true},v=acVisualState(state,acBenchReading(state));near(v.chargeFraction,0);near(v.coilFieldFraction,0);
});
test('live coil and resistor effects follow signed current and i² over a whole cycle',()=>{
 for(let phaseDegrees=0;phaseDegrees<=360;phaseDegrees+=3){const state={...base,mode:'rlc',phaseDegrees},r=acBenchReading(state),v=acVisualState(state,r);assert.ok(Math.abs(v.currentFraction)<=1+1e-12);assert.ok(Math.abs(v.chargeFraction)<=1+1e-12);near(v.coilFieldFraction,Math.abs(v.currentFraction));near(v.resistorPowerFraction,v.currentFraction**2);near(v.chargeFraction, r.capacitorChargeC/(state.capacitanceF*Math.SQRT2*r.capacitorVoltageRmsV));}
});
