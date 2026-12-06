import { acNetworkReading } from './ac-networks.js';

const zero = v => Math.abs(v) < 1e-12 ? 0 : v;
const ratio = (value, maximum) => maximum === 0 ? 0 : value / maximum;
const unsignedZero = value => value === 0 ? 0 : value;

/** Steady-state instantaneous values, with SOURCE VOLTAGE as the sine reference.
 * All capacitors/uncoupled ideal coils in one group have the same voltage phase.
 * Charge/current fractions share one group scale, preserving comparisons between
 * elements. DC is the already charged state; no charging transient is inferred.
 */
export function acNetworkInstantaneous(config, reading, phaseDegrees = 0) {
  if (!Number.isFinite(phaseDegrees)) throw new TypeError('phaseDegrees must be finite');
  const r = reading || acNetworkReading(config);
  const cap = config.kind === 'capacitors', dc = config.source === 'dc';
  if (!['capacitors','coils'].includes(config.kind) || !['ac','dc'].includes(config.source) || dc&&!cap) throw new TypeError('unsupported network');
  const angle = phaseDegrees === 360 ? 360 : ((phaseDegrees % 360) + 360) % 360;
  const sine = zero(Math.sin(angle * Math.PI / 180)), cosine = zero(Math.cos(angle * Math.PI / 180));
  const root2 = dc ? 1 : Math.SQRT2;
  const voltagePhase = dc ? 1 : sine, currentPhase = dc || cosine === 0 ? 0 : cap ? cosine : -cosine;
  const maxVoltage = Math.max(...r.branches.map(b=>b.voltageV*root2));
  const maxCurrent = Math.max(...r.branches.map(b=>b.currentRmsA*Math.SQRT2));
  const maxCharge = cap ? Math.max(...r.branches.map(b=>b.chargeC)) : 0;
  return {
    angle, dc, voltagePhase:config.voltageV===0?0:voltagePhase,
    currentPhase:r.currentRmsA===0?0:currentPhase,
    sourceVoltageV:unsignedZero(config.voltageV*root2*voltagePhase),
    totalCurrentA:unsignedZero(r.currentRmsA*Math.SQRT2*currentPhase),
    branches:r.branches.map(b=>{
      const voltageV=unsignedZero(b.voltageV*root2*voltagePhase);
      const currentA=unsignedZero(b.currentRmsA*Math.SQRT2*currentPhase);
      const chargeC=cap?b.value*voltageV:null;
      return {voltageV,currentA,chargeC,
        voltageFraction:ratio(voltageV,maxVoltage),
        currentFraction:ratio(currentA,maxCurrent),
        chargeFraction:cap?ratio(chargeC,maxCharge):null};
    }),
  };
}
