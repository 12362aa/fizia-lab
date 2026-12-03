import {PLANCK,LIGHT_SPEED} from './chapter5.js';
function finite(x,name){if(typeof x!=='number'||!Number.isFinite(x))throw new TypeError(`${name} must be finite`);return x;}
function nonnegative(x,name){finite(x,name);if(x<0)throw new RangeError(`${name} must be nonnegative`);return x;}
function integer(x,name){nonnegative(x,name);if(!Number.isSafeInteger(x))throw new RangeError(`${name} must be a safe integer`);return x;}
export function photonFromGap(lowerJ,upperJ){finite(lowerJ,'lowerJ');finite(upperJ,'upperJ');const energyJ=upperJ-lowerJ;if(energyJ<=0)throw new RangeError('upper level must exceed lower level');return {energyJ,frequencyHz:energyJ/PLANCK,wavelengthM:PLANCK*LIGHT_SPEED/energyJ};}
export function laserPhoton(wavelengthM){finite(wavelengthM,'wavelengthM');if(wavelengthM<=0)throw new RangeError('wavelength must be positive');return {energyJ:PLANCK*LIGHT_SPEED/wavelengthM,frequencyHz:LIGHT_SPEED/wavelengthM};}
export function isPopulationInverted(upper,lower){integer(upper,'upper');integer(lower,'lower');return upper>lower;}
/** Discrete conceptual two-level events. Every emitted photon has the transition energy. */
export function atomicEvent(state,kind,matched=true){
 const lower=integer(state.lower,'lower'),upper=integer(state.upper,'upper'),photons=integer(state.photons,'photons');
 if(!['absorption','spontaneous','stimulated','pump'].includes(kind))throw new TypeError('unknown atomic event');
 if(typeof matched!=='boolean')throw new TypeError('matched must be boolean');
 let dl=0,du=0,dp=0;
 if(kind==='pump'&&lower>0){dl=-1;du=1;}
 if(kind==='absorption'&&matched&&lower>0&&photons>0){dl=-1;du=1;dp=-1;}
 if(kind==='spontaneous'&&upper>0){dl=1;du=-1;dp=1;}
 if(kind==='stimulated'&&matched&&upper>0&&photons>0){dl=1;du=-1;dp=1;}
 const next={lower:lower+dl,upper:upper+du,photons:photons+dp,occurred:du!==0};
 integer(next.lower,'next.lower');integer(next.upper,'next.upper');integer(next.photons,'next.photons');return next;
}
/** A beam quantity (energy or normalized amount), not a deterministic count of individual photons. */
export function splitAtMirror(incident,reflectivity){nonnegative(incident,'incident');finite(reflectivity,'reflectivity');if(reflectivity<0||reflectivity>1)throw new RangeError('reflectivity must be a fraction in [0,1]');return {reflected:incident*reflectivity,transmitted:incident*(1-reflectivity)};}
export function opticalPhaseDifference(pathDifferenceM,wavelengthM){finite(pathDifferenceM,'pathDifferenceM');finite(wavelengthM,'wavelengthM');if(wavelengthM<=0)throw new RangeError('wavelength must be positive');return 2*Math.PI*pathDifferenceM/wavelengthM;}
/** Dimensionless field trace used to compare phase; no intensity or power model. */
export function phaseTrace(positionCycles,phaseRadians=0){finite(positionCycles,'positionCycles');finite(phaseRadians,'phaseRadians');const result=Math.sin(2*Math.PI*positionCycles+phaseRadians);return Math.abs(result)<1e-14?0:result;}
