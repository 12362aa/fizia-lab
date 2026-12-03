/** Chapter 8 calculation models. Concentrations use the same unit throughout (cm^-3 in the UI). */
const finite=(v,n)=>{if(typeof v!=='number'||!Number.isFinite(v))throw new TypeError(`${n} must be finite`);return v;};
const positive=(v,n)=>{finite(v,n);if(v<=0)throw new RangeError(`${n} must be positive`);return v;};
const nonnegative=(v,n)=>{finite(v,n);if(v<0)throw new RangeError(`${n} must not be negative`);return v;};
export function equilibriumCarriers(intrinsic,donors=0,acceptors=0){
 positive(intrinsic,'intrinsic');nonnegative(donors,'donors');nonnegative(acceptors,'acceptors');
 const net=donors-acceptors,major=(Math.hypot(net,2*intrinsic)+Math.abs(net))/2,minor=intrinsic*(intrinsic/major);
 return net>=0?{electrons:major,holes:minor,type:net===0?'intrinsic':'n'}:{electrons:minor,holes:major,type:'p'};
}
export function betaFromAlpha(alpha){nonnegative(alpha,'alpha');if(alpha>=1)throw new RangeError('alpha must be less than one');return alpha/(1-alpha);}
export function alphaFromBeta(beta){nonnegative(beta,'beta');return beta/(1+beta);}
export function transistorCurrents(baseA,beta){nonnegative(baseA,'baseA');nonnegative(beta,'beta');const collectorA=beta*baseA;return{baseA,collectorA,emitterA:baseA+collectorA};}
export function commonEmitter(baseA,beta,supplyV,loadOhm,saturationV=.2){
 nonnegative(baseA,'baseA');nonnegative(beta,'beta');positive(supplyV,'supplyV');positive(loadOhm,'loadOhm');nonnegative(saturationV,'saturationV');
 if(saturationV>=supplyV)throw new RangeError('saturation voltage must be below supply');
 const limitA=(supplyV-saturationV)/loadOhm,desiredA=baseA*beta,collectorA=Math.min(limitA,desiredA);
 return{collectorA,emitterA:collectorA+baseA,collectorVoltageV:supplyV-collectorA*loadOhm,state:baseA===0||beta===0?'cutoff':desiredA>=limitA?'saturated':'active'};
}
export function diodeCurrent(voltageV,forwardResistanceOhm){finite(voltageV,'voltageV');positive(forwardResistanceOhm,'forwardResistanceOhm');return voltageV>0?voltageV/forwardResistanceOhm:0;}
export function halfWave(peakV,phaseRadians){nonnegative(peakV,'peakV');finite(phaseRadians,'phaseRadians');return Math.max(0,peakV*Math.sin(phaseRadians));}
const bit=v=>{if(v!==0&&v!==1)throw new RangeError('logic input must be 0 or 1');return v;};
export function logicOutput(gate,a,b=0){bit(a);bit(b);if(gate==='NOT')return 1-a;if(gate==='AND')return a*b;if(gate==='OR')return Math.max(a,b);if(gate==='AND-NOT')return 1-a*b;if(gate==='OR-NOT')return 1-Math.max(a,b);throw new RangeError('unsupported gate');}
export function toBinary(value){if(!Number.isSafeInteger(value)||value<0)throw new RangeError('value must be a nonnegative safe integer');return value.toString(2);}
export function fromBinary(value){if(typeof value!=='string'||!/^[01]{1,32}$/.test(value))throw new RangeError('binary text must contain 1-32 bits');return Number.parseInt(value,2);}
