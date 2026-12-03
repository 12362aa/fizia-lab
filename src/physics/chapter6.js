import { PLANCK, LIGHT_SPEED, ELEMENTARY_CHARGE } from './chapter5.js';

function finite(value,name) {
  if(typeof value!=='number'||!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
}
function positive(value,name) {
  finite(value,name);if(value<=0)throw new RangeError(`${name} must be positive`);return value;
}
function level(value,name='n') {
  if(!Number.isSafeInteger(value)||value<1)throw new RangeError(`${name} must be a positive integer`);
  return value;
}
/** Bound hydrogen level, eV, from the ministry model. */
export function hydrogenEnergyEv(n) { return -13.6/level(n)**2; }
/** Signed energy conversion; binding energies may be negative. */
export function evToJoule(energyEv) { return finite(energyEv,'energyEv')*ELEMENTARY_CHARGE; }
export function jouleToEv(energyJ) { return finite(energyJ,'energyJ')/ELEMENTARY_CHARGE; }
/** Photon energy is strictly positive; frequency Hz, wavelength m. */
export function photonFromEnergyEv(energyEv) {
  positive(energyEv,'energyEv');const energyJ=evToJoule(energyEv);
  const frequencyHz=energyJ/PLANCK;
  return {energyEv,energyJ,frequencyHz,wavelengthM:LIGHT_SPEED/frequencyHz};
}
/** A level change fixes one photon energy; no photon is produced in an unchanged level. */
export function hydrogenTransition(initialN,finalN) {
  level(initialN,'initialN');level(finalN,'finalN');
  const initialEnergyEv=hydrogenEnergyEv(initialN),finalEnergyEv=hydrogenEnergyEv(finalN);
  if(initialN===finalN)return {initialN,finalN,initialEnergyEv,finalEnergyEv,kind:'none',energyEv:0,energyJ:0,frequencyHz:null,wavelengthM:null};
  const kind=initialEnergyEv>finalEnergyEv?'emission':'absorption';
  return {initialN,finalN,initialEnergyEv,finalEnergyEv,kind,...photonFromEnergyEv(Math.abs(initialEnergyEv-finalEnergyEv))};
}
/** Allowed circular standing wave in the historical model, radius m. */
export function standingWaveRadius(wavelengthM,n) { return positive(wavelengthM,'wavelengthM')*level(n)/(2*Math.PI); }
const SERIES=[null,'ليمان','بالمر','باشن','براكت','فوند'];
export function seriesName(finalN) {
  level(finalN,'finalN');if(finalN>5)throw new RangeError('Only the five textbook series are included');
  return SERIES[finalN];
}
/** Finite displayed subset; the atom is not limited to maxInitialN. */
export function hydrogenSeries(finalN,maxInitialN=8) {
  seriesName(finalN);level(maxInitialN,'maxInitialN');
  if(maxInitialN<=finalN||maxInitialN>100)throw new RangeError('maxInitialN must exceed finalN and be at most 100 for display');
  return Array.from({length:maxInitialN-finalN},(_,i)=>hydrogenTransition(finalN+i+1,finalN));
}
/** Characteristic photon from a specified atomic upper/lower energy, not a target model. */
export function characteristicPhoton(upperEnergyEv,lowerEnergyEv) {
  finite(upperEnergyEv,'upperEnergyEv');finite(lowerEnergyEv,'lowerEnergyEv');
  if(upperEnergyEv<=lowerEnergyEv)throw new RangeError('upper level must have greater energy than lower level');
  return photonFromEnergyEv(upperEnergyEv-lowerEnergyEv);
}
