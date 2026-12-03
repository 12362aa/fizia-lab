/** Alternating-current calculations in SI. θ is source voltage phase minus current phase. */
function finite(x,name){if(typeof x!=='number'||!Number.isFinite(x))throw new TypeError(`${name} must be finite`);return x;}
function positive(x,name){finite(x,name);if(x<=0)throw new RangeError(`${name} must be positive`);return x;}
function nonnegative(x,name){finite(x,name);if(x<0)throw new RangeError(`${name} must be nonnegative`);return x;}
function positiveList(values){if(!Array.isArray(values)||!values.length)throw new TypeError('nonempty array required');values.forEach(x=>positive(x,'element'));return values;}
const clean=x=>Math.abs(x)<1e-14?0:x;
export function sinusoid(peak,phaseDegrees){nonnegative(peak,'peak');finite(phaseDegrees,'phaseDegrees');return clean(peak*Math.sin(phaseDegrees*Math.PI/180));}
export function rmsFromPeak(peak){return nonnegative(peak,'peak')/Math.SQRT2;}
export function peakFromRms(rms){return nonnegative(rms,'rms')*Math.SQRT2;}
export function periodSeconds(frequencyHz){return 1/positive(frequencyHz,'frequencyHz');}
export function inductiveReactance(frequencyHz,inductanceH){return 2*Math.PI*positive(frequencyHz,'frequencyHz')*nonnegative(inductanceH,'inductanceH');}
export function capacitiveReactance(frequencyHz,capacitanceF){return 1/(2*Math.PI*positive(frequencyHz,'frequencyHz')*positive(capacitanceF,'capacitanceF'));}
export function equivalentCapacitance(values,connection){positiveList(values);if(connection==='parallel')return values.reduce((a,b)=>a+b,0);if(connection==='series')return 1/values.reduce((a,b)=>a+1/b,0);throw new TypeError('unknown connection');}
/** Uncoupled inductive reactances at one shared frequency, as in the textbook diagram. */
export function equivalentInductiveReactance(values,connection){positiveList(values);if(connection==='series')return values.reduce((a,b)=>a+b,0);if(connection==='parallel')return 1/values.reduce((a,b)=>a+1/b,0);throw new TypeError('unknown connection');}
export function capacitorCharge(capacitanceF,voltageV){return positive(capacitanceF,'capacitanceF')*finite(voltageV,'voltageV');}
export function acSeries({voltageRmsV,resistanceOhm=0,inductiveOhm=0,capacitiveOhm=0}){
  nonnegative(voltageRmsV,'voltageRmsV');nonnegative(resistanceOhm,'resistanceOhm');nonnegative(inductiveOhm,'inductiveOhm');nonnegative(capacitiveOhm,'capacitiveOhm');
  let reactanceOhm=inductiveOhm-capacitiveOhm;
  if(Math.abs(reactanceOhm)<1e-12*Math.max(1,inductiveOhm,capacitiveOhm))reactanceOhm=0;
  const impedanceOhm=Math.hypot(resistanceOhm,reactanceOhm);
  if(impedanceOhm===0)throw new RangeError('zero impedance has no finite driven steady-state solution');
  const phaseDegrees=Math.atan2(reactanceOhm,resistanceOhm)*180/Math.PI;
  const currentRmsA=voltageRmsV/impedanceOhm;
  const powerFactor=resistanceOhm/impedanceOhm;
  return {reactanceOhm,impedanceOhm,phaseDegrees,currentRmsA,powerFactor,
    resistorVoltageRmsV:currentRmsA*resistanceOhm,inductorVoltageRmsV:currentRmsA*inductiveOhm,capacitorVoltageRmsV:currentRmsA*capacitiveOhm,
    averagePowerW:currentRmsA**2*resistanceOhm};
}
export function resistorHeating(currentRmsA,resistanceOhm){return nonnegative(currentRmsA,'currentRmsA')**2*positive(resistanceOhm,'resistanceOhm');}
export function averageAcPower(voltageRmsV,currentRmsA,powerFactor){nonnegative(voltageRmsV,'voltageRmsV');nonnegative(currentRmsA,'currentRmsA');finite(powerFactor,'powerFactor');if(powerFactor<0||powerFactor>1)throw new RangeError('passive load power factor must be within [0,1]');return voltageRmsV*currentRmsA*powerFactor;}
export function resonantFrequency(inductanceH,capacitanceF){return 1/(2*Math.PI*Math.sqrt(positive(inductanceH,'inductanceH')*positive(capacitanceF,'capacitanceF')));}
export function resonanceCapacitance(frequencyHz,inductanceH){return 1/((2*Math.PI*positive(frequencyHz,'frequencyHz'))**2*positive(inductanceH,'inductanceH'));}
/** Long solenoid: μ is absolute permeability in H/m, A in m², ℓ in m. Textbook p.101. */
export function solenoidInductance(permeabilityHPerM,areaM2,turns,lengthM){return positive(permeabilityHPerM,'permeabilityHPerM')*positive(areaM2,'areaM2')*positive(turns,'turns')**2/positive(lengthM,'lengthM');}
/** Normalized ideal LC cycle: positive discharge current leaves the initially positive plate. */
export function lcCycle(phaseDegrees){finite(phaseDegrees,'phaseDegrees');const chargeFraction=clean(Math.cos(phaseDegrees*Math.PI/180)),dischargeCurrentFraction=sinusoid(1,phaseDegrees);return {chargeFraction,dischargeCurrentFraction,electricEnergyFraction:chargeFraction**2,magneticEnergyFraction:dischargeCurrentFraction**2};}
