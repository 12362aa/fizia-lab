import {straightWireField,ohmmeterReading,OHMMETER} from './chapter2.js';
const finite=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v))throw new TypeError(name+' must be finite');return v;};
const positive=(v,name)=>{finite(v,name);if(v<=0)throw new RangeError(name+' must be positive');return v;};

/** Wire contribution only. No terrestrial field magnitude or quantitative needle angle. */
export function oerstedWireState({currentA=5,distanceM=.04,closed=true,above=true}={}){
 finite(currentA,'currentA');positive(distanceM,'distanceM');
 const actual=closed?currentA:0,fieldEastT=straightWireField(actual,distanceM)*(above?1:-1);
 return {currentA:actual,fieldT:Math.abs(fieldEastT),fieldEastT,needleSense:Math.sign(fieldEastT),wireSense:Math.sign(actual)};
}
/** Ideal comparison instrument; its ranges are teaching choices, not hardware specs. */
export function meterComparisonState({mode='voltage',sourceV=6,loadOhm=12,unknownOhm=3750,closed=true,contact=true,polarity=1,range=15}={}){
 if(!['voltage','current','resistance'].includes(mode))throw new RangeError('unknown meter function');
 finite(sourceV,'sourceV');if(sourceV<0)throw new RangeError('sourceV must not be negative');
 positive(loadOhm,'loadOhm');finite(unknownOhm,'unknownOhm');if(unknownOhm<0)throw new RangeError('unknownOhm must not be negative');
 if(polarity!==1&&polarity!==-1)throw new RangeError('polarity must be1or-1');positive(range,'range');
 const unit=mode==='voltage'?'V':mode==='current'?'A':'Ω';
 if(mode==='resistance'){
  if(!contact)return {value:null,unit,open:true,overrange:false,reverse:false,needleFraction:0,externalSource:false};
  const analog=ohmmeterReading(OHMMETER.batteryV,500,unknownOhm);
  return {value:unknownOhm,unit,open:false,overrange:unknownOhm>range,reverse:false,needleFraction:analog.currentA/OHMMETER.fullScaleA,externalSource:false};
 }
 if(!contact)return {value:null,unit,open:false,disconnected:true,overrange:false,reverse:false,needleFraction:0,externalSource:true};
 const magnitude=closed?(mode==='voltage'?sourceV:sourceV/loadOhm):0;
 const value=magnitude*polarity;
 return {value,unit,open:false,overrange:Math.abs(value)>range,reverse:value<0,needleFraction:Math.max(0,Math.min(1,value/range)),externalSource:true};
}
