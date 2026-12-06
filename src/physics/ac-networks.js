import { equivalentCapacitance, equivalentInductiveReactance, inductiveReactance, capacitiveReactance, peakFromRms } from './chapter4.js';

/** Two/three independent capacitors or uncoupled ideal coils; all values in SI. */
export function acNetworkReading({kind,values,connection='series',source='ac',voltageV,frequencyHz=50}){
 if(!['capacitors','coils'].includes(kind))throw new TypeError('unknown network');
 if(!['ac','dc'].includes(source)||(kind==='coils'&&source==='dc'))throw new TypeError('unsupported source');
 if(!(Number.isFinite(voltageV)&&voltageV>=0))throw new RangeError('nonnegative finite voltage required');
 if(!(Number.isFinite(frequencyHz)&&frequencyHz>0))throw new RangeError('positive frequency required');
 if(!Array.isArray(values)||values.length<2||values.length>3||values.some(v=>!(Number.isFinite(v)&&v>0)))throw new RangeError('two or three positive elements required');
 const capacitors=kind==='capacitors',series=connection==='series';
 const xs=values.map(n=>capacitors?capacitiveReactance(frequencyHz,n):inductiveReactance(frequencyHz,n));
 const equivalent=capacitors?equivalentCapacitance(values,connection):equivalentInductiveReactance(xs,connection)/(2*Math.PI*frequencyHz);
 const reactanceOhm=capacitors?capacitiveReactance(frequencyHz,equivalent):inductiveReactance(frequencyHz,equivalent);
 const currentRmsA=source==='ac'?voltageV/reactanceOhm:0;
 const commonCharge=capacitors?equivalent*voltageV:0;
 const branches=values.map((n,i)=>{
  const voltage=series?(capacitors?commonCharge/n:currentRmsA*xs[i]):voltageV;
  const current=source==='dc'?0:series?currentRmsA:voltage/xs[i];
  return {value:n,reactanceOhm:xs[i],voltageV:voltage,currentRmsA:current,
   chargeC:capacitors?(source==='dc'?n*voltage:n*peakFromRms(voltage)):null};
 });
 return {equivalent,reactanceOhm,currentRmsA,branches,groupChargeC:capacitors?(source==='dc'?commonCharge:peakFromRms(commonCharge)):null};
}
