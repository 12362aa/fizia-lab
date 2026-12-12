import { acSeries, inductiveReactance, capacitiveReactance, peakFromRms, sinusoid, resonantFrequency } from './chapter4.js';

export const AC_COMPONENTS = Object.freeze({
  resistor: ['r'], inductor: ['l'], capacitor: ['c'], rl: ['r','l'], rc: ['r','c'],
  rlc: ['r','l','c'], power: ['r','l','c'], resonance: ['r','l','c'],
});
// Preserve small SI readings (for example the p104 radio-tuning exercise).
// Remove floating-point zero only in the dimensionless trigonometric factor.
const clean = n => n === 0 ? 0 : n;

/** Driven sinusoidal steady state. θ is source voltage phase, in degrees.
 * All element voltages use passive signs along positive clockwise current.
 * The reference capacitor plate is the left plate in the circuit drawing.
 */
export function acBenchReading({ mode='rlc', voltageRmsV, frequencyHz, resistanceOhm=20, inductanceH=.2, capacitanceF=100e-6, phaseDegrees=0, bypassInductor=false, bypassCapacitor=false }) {
  if (!Object.hasOwn(AC_COMPONENTS,mode)) throw new TypeError('unknown AC circuit mode');
  if (!Number.isFinite(phaseDegrees)) throw new TypeError('phase must be finite');
  if (!(Number.isFinite(frequencyHz) && frequencyHz>0)) throw new RangeError('positive finite frequency required');
  if(typeof bypassInductor!=='boolean'||typeof bypassCapacitor!=='boolean')throw new TypeError('bypass states must be boolean');
  const parts=AC_COMPONENTS[mode].filter(k=>!(k==='l'&&bypassInductor)&&!(k==='c'&&bypassCapacitor));
  const r=parts.includes('r')?resistanceOhm:0;
  if (parts.includes('r') && !(Number.isFinite(r) && r>0)) throw new RangeError('positive circuit resistance required');
  if (parts.includes('l') && !(Number.isFinite(inductanceH) && inductanceH>0)) throw new RangeError('positive inductance required');
  const xl=parts.includes('l')?inductiveReactance(frequencyHz,inductanceH):0;
  const xc=parts.includes('c')?capacitiveReactance(frequencyHz,capacitanceF):0;
  const result=acSeries({voltageRmsV,resistanceOhm:r,inductiveOhm:xl,capacitiveOhm:xc});
  const currentPhaseDegrees=phaseDegrees-result.phaseDegrees;
  const peak=peakFromRms(result.currentRmsA);
  const currentA=sinusoid(peak,currentPhaseDegrees);
  const sourceV=sinusoid(peakFromRms(voltageRmsV),phaseDegrees);
  const resistorV=currentA*r;
  const inductorV=sinusoid(peakFromRms(result.inductorVoltageRmsV),currentPhaseDegrees+90);
  const capacitorV=sinusoid(peakFromRms(result.capacitorVoltageRmsV),currentPhaseDegrees-90);
  const cosine=Math.cos(currentPhaseDegrees*Math.PI/180);
  const currentRateAperS=Math.abs(cosine)<1e-14?0:2*Math.PI*frequencyHz*peak*cosine;
  const capacitorChargeC=parts.includes('c')?capacitanceF*capacitorV:0;
  return {...result,sourceVoltageRmsV:voltageRmsV,resistanceOhm:r,inductiveOhm:xl,capacitiveOhm:xc,frequencyHz,
    currentPhaseDegrees,currentA,sourceV,resistorV:clean(resistorV),inductorV,capacitorV,
    currentRateAperS,capacitorChargeC,
    steadyDcCurrentA:mode==='rl'?voltageRmsV/r:null,
    sourcePowerW:clean(sourceV*currentA),resistorPowerW:clean(currentA**2*r),
    inductorPowerW:clean(inductorV*currentA),capacitorPowerW:clean(capacitorV*currentA),
    resonantHz:parts.includes('l')&&parts.includes('c')?resonantFrequency(inductanceH,capacitanceF):null,
    capacitorAction:!parts.includes('c')?'absent':voltageRmsV===0?'zero':capacitorV===0?'uncharged':currentA===0?'peak':capacitorV*currentA>0?'charging':'discharging',
  };
}

/** Frequency scan at fixed source RMS voltage and unchanged physical elements. */
export function acFrequencyScan(state, lowHz, highHz, intervals=80) {
  if (!(Number.isFinite(lowHz)&&Number.isFinite(highHz)&&lowHz>0&&highHz>lowHz)) throw new RangeError('increasing positive frequency bounds required');
  if (!Number.isInteger(intervals)||intervals<2||intervals>500) throw new RangeError('scan intervals must be 2..500');
  const frequencies=Array.from({length:intervals+1},(_,index)=>lowHz+(highHz-lowHz)*index/intervals);
  const first=acBenchReading({...state,frequencyHz:lowHz});
  // Include the exact resonance and nearby points so a narrow peak is not lost
  // between uniform samples. The extra sampling does not alter the circuit.
  if(first.resonantHz&&first.resonantHz>=lowHz&&first.resonantHz<=highHz){
    // Use the inductance actually resolved by acBenchReading. Callers may
    // legitimately omit it and rely on that function's 0.2 H default.
    const resolvedInductanceH=first.inductiveOhm/(2*Math.PI*lowHz);
    const span=first.resistanceOhm/(2*Math.PI*resolvedInductanceH);
    for(const offset of [-2,-1,-.5,-.1,0,.1,.5,1,2]){
      const f=first.resonantHz+offset*span;
      if(f>=lowHz&&f<=highHz&&!frequencies.some(n=>Math.abs(n-f)<1e-10*Math.max(1,f)))frequencies.push(f);
    }
  }
  return frequencies.sort((a,b)=>a-b).map(frequencyHz=>acBenchReading({...state,frequencyHz}));
}
