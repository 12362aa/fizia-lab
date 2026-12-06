/** Fractions for an AC cutaway. They describe the existing steady state,
 * not charge-carrier speeds, field units or thermal response times. */
export function acVisualState(state,reading,closed=true){
 const active=closed&&state.voltageRmsV>0,peakI=Math.SQRT2*reading.currentRmsA;
 const current=active&&peakI>0?reading.currentA/peakI:0;
 const peakVC=Math.SQRT2*reading.capacitorVoltageRmsV;
 const charge=active&&!state.bypassCapacitor&&peakVC>0?reading.capacitorV/peakVC:0;
 return {currentFraction:current,chargeFraction:charge,
  resistorPowerFraction:current*current,
  coilFieldFraction:state.bypassInductor?0:Math.abs(current),
  capacitorFieldFraction:Math.abs(charge),
  currentSign:Math.sign(current),chargeSign:Math.sign(charge),
  chargeChanging:active&&!state.bypassCapacitor&&reading.currentA!==0,
  capacitorStage:closed?reading.capacitorAction:'unavailable'};
}
