import * as p from './chapter8.js';

/** Book models only. Phase is a fraction of a slowed illustrative cycle. */
export function electronicsReading(mode,s){
 if(mode==='intrinsic'||mode==='doping'){
  const d=mode==='doping'?10**s.exponent:0;
  return p.equilibriumCarriers(1e10,s.type==='n'?d:0,s.type==='p'?d:0);
 }
 if(mode==='junction'||mode==='rectifier'){
  const voltage=s.on?(mode==='junction'?s.voltage:s.peak*Math.sin(2*Math.PI*s.phase)):0;
  const output=mode==='rectifier'?p.halfWave(s.on?s.peak:0,2*Math.PI*s.phase):voltage;
  return{voltage,output,current:p.diodeCurrent(voltage,100),bias:Math.abs(voltage)<1e-10?'equilibrium':voltage>0?'forward':'reverse'};
 }
 if(mode==='transistor'||mode==='switch'){
  const baseA=s.on?s.base*1e-6:0;
  const values=mode==='switch'?p.commonEmitter(baseA,s.beta,6,1000):p.transistorCurrents(baseA,s.beta);
  return{...values,baseA,alpha:p.alphaFromBeta(s.beta)};
 }
 if(mode==='digital')return{bits:p.toBinary(s.decimal).padStart(4,'0'),decimal:s.decimal};
 if(mode==='logic')return{output:p.logicOutput(s.gate,s.a,s.b)};
 throw new RangeError('Unknown electronics experiment');
}
