import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/physics/chapter2.js';

test('magnetic angle describes the actual vectors, after reversals or loss of a direction', () => {
  assert.equal(p.magneticDirectionAngle(30, 5, 4), 30);
  assert.equal(p.magneticDirectionAngle(30, -5, 4), 150);
  assert.equal(p.magneticDirectionAngle(30, -5, -4), 30);
  assert.equal(p.magneticDirectionAngle(0, 5, -4), 180);
  assert.equal(p.magneticDirectionAngle(180, 5, -4), 0);
  assert.equal(p.magneticDirectionAngle(30, 0, 4), null);
  assert.throws(() => p.magneticDirectionAngle(181, 5, 4), RangeError);
});
const near = (actual, expected, tolerance=1e-12) => assert.ok(Math.abs(actual-expected)<=tolerance, `${actual} != ${expected}`);

test('flux density: SI flux per normal area, zero flux and invalid area',()=>{
  near(p.fieldFromFlux(.06,.2),.3); assert.equal(p.fieldFromFlux(0,1),0); assert.throws(()=>p.fieldFromFlux(1,0),RangeError);
});
test('straight wire matches book 10 A at 10 cm and inverse-distance law',()=>{
  near(p.straightWireField(10,.1),2e-5); near(p.straightWireField(10,.2),1e-5);
  near(p.straightWireField(-10,.1),-2e-5); assert.equal(p.straightWireField(0,.1),0);
  assert.throws(()=>p.straightWireField(1,0),RangeError);
});
test('a movable straight-wire probe reads the tangent and reverses without changing magnitude', () => {
  const right = p.straightWireProbe(10, .1, 0);
  near(right.fieldT, 2e-5);
  assert.equal(right.tangentDegrees, 90);
  const above = p.straightWireProbe(10, .1, 90);
  assert.equal(above.tangentDegrees, 180);
  near(above.fieldT, right.fieldT);
  const reversed = p.straightWireProbe(-10, .2, 90);
  assert.equal(reversed.tangentDegrees, 0);
  assert.equal(reversed.direction, -1);
  near(reversed.fieldT, right.fieldT / 2);
  assert.equal(p.straightWireProbe(0, .5, 360).tangentDegrees, null);
  assert.throws(() => p.straightWireProbe(10, 0, 90), RangeError);
});
test('circular coil uses the book radius 11 cm, not a diameter',()=>{
  near(p.circularCoilField(1.4,20,.11),1.5993562600093494e-4);
  near(p.circularCoilField(-1.4,20,.11),-p.circularCoilField(1.4,20,.11));
  near(p.circularCoilField(1.4,40,.11),2*p.circularCoilField(1.4,20,.11));
  assert.throws(()=>p.circularCoilField(1,1,0),RangeError); assert.throws(()=>p.circularCoilField(1,1.5,.1),RangeError);
});
test('solenoid matches both air and iron-core book examples',()=>{
  near(p.solenoidField(.7,800,.2),3.518583772020568e-3);
  near(p.solenoidField(.0125,800,.2,1.63e-2),.815);
  near(p.solenoidField(-.7,800,.2),-p.solenoidField(.7,800,.2));
  assert.throws(()=>p.solenoidField(1,10,0),RangeError);
});
test('circular coil readings keep the field magnitude when reversing the poles', () => {
  const parameters = { type: 'circular', currentA: 1.4, numberOfTurns: 20, dimensionM: .11 };
  const forward = p.coilFieldReading(parameters);
  near(forward.fieldT, 1.5993562600093494e-4);
  assert.equal(forward.rightPole, 'N');
  assert.equal(forward.leftPole, 'S');
  const backward = p.coilFieldReading({ ...parameters, currentA: -1.4 });
  assert.equal(backward.direction, -1);
  assert.equal(backward.rightPole, forward.leftPole);
  assert.equal(backward.leftPole, forward.rightPole);
  near(backward.fieldT, forward.fieldT);
  near(p.coilFieldReading({ ...parameters, dimensionM: .22 }).fieldT, forward.fieldT / 2);
  assert.equal(p.coilFieldReading({ ...parameters, currentA: 0 }).rightPole, null);
});
test('solenoid readings report the winding density and both benchmark fields', () => {
  const parameters = { type: 'solenoid', currentA: .7, numberOfTurns: 800, dimensionM: .2 };
  const air = p.coilFieldReading(parameters);
  assert.equal(air.densityPerM, 4000);
  near(air.fieldT, 3.518583772020568e-3);
  const stretched = p.coilFieldReading({ ...parameters, dimensionM: .4 });
  assert.equal(stretched.densityPerM, 2000);
  near(stretched.fieldT, air.fieldT / 2);
  const iron = p.coilFieldReading({ ...parameters, currentA: .0125, permeability: p.MU_IRON_EXAMPLE });
  near(iron.fieldT, .815);
  assert.throws(() => p.coilFieldReading({ ...parameters, type: 'unknown' }), RangeError);
});
test('wire force matches book 6 N at 90° and 3 N at 30°, changes direction independently',()=>{
  near(p.wireForceZ(5,4,.3,90),-6); near(p.wireForceZ(5,4,.3,30),-3);
  assert.equal(p.wireForceZ(5,4,.3,0),0); assert.equal(p.wireForceZ(5,4,.3,180),0);
  near(p.wireForceZ(-5,4,.3,90),6); near(p.wireForceZ(5,-4,.3,90),6); near(p.wireForceZ(-5,-4,.3,90),-6);
  assert.throws(()=>p.wireForceZ(1,1,-1,0),RangeError);
});
test('parallel-wire force is equal and mutual, with attraction/repulsion sign',()=>{
  near(p.parallelWiresForce(10,20,2,.1),8e-4);
  near(p.parallelWiresForce(20,10,2,.1),8e-4); near(p.parallelWiresForce(10,-20,2,.1),-8e-4);
  assert.equal(p.parallelWiresForce(0,20,2,.1),0); assert.throws(()=>p.parallelWiresForce(1,1,1,0),RangeError);
});
test('magnetic moment and torque use the actual 0.2 m² book area',()=>{
  near(p.magneticMoment(10,.2,500),1000); near(p.coilTorqueZ(.25,10,.2,500,30),-125,1e-10);
  near(p.coilTorqueZ(.25,10,.2,500,90),-250); assert.equal(p.coilTorqueZ(.25,10,.2,500,0),0);
  near(p.coilTorqueZ(.25,-10,.2,500,30),125,1e-10); near(p.coilTorqueZ(-.25,10,.2,500,30),125,1e-10);
  assert.throws(()=>p.magneticMoment(1,-1,10),RangeError);
});
test('galvanometer is proportional, signed and zero-centred',()=>{
  near(p.galvanometerDeflection(200e-6,150000),30); near(p.galvanometerDeflection(-200e-6,150000),-30);
  assert.equal(p.galvanometerDeflection(0,150000),0); assert.throws(()=>p.galvanometerDeflection(1,0),RangeError);
});
test('ammeter book example preserves branch voltage and current with a small equivalent resistance',()=>{
  const rs=p.ammeterShunt(2,.005,10); near(rs,.01/9.995);
  const r=p.ammeterCurrents(10,2,rs); near(r.galvanometerA,.005); near(r.shuntA,9.995);
  near(r.galvanometerA*2,r.shuntA*rs); near(r.galvanometerA+r.shuntA,10); assert.ok(r.equivalentOhm<rs);
  const half=p.ammeterCurrents(5,2,rs); near(half.galvanometerA,.0025);
  assert.throws(()=>p.ammeterShunt(2,.005,.005),RangeError); assert.throws(()=>p.ammeterCurrents(1,2,0),RangeError);
});
test('voltmeter book example is 49999.9 ohms and uses a series current',()=>{
  const rm=p.voltmeterMultiplier(.1,.001,50); near(rm,49999.9,1e-8);
  const i=p.voltmeterCurrent(50,.1,rm); near(i,.001); near(i*.1+i*rm,50);
  near(p.voltmeterCurrent(25,.1,rm),.0005); near(p.voltmeterMultiplier(.1,.001,.0001),0);
  assert.throws(()=>p.voltmeterMultiplier(100,.001,.01),RangeError);
});
test('ohmmeter reproduces all calibration table points, including open probes',()=>{
  near(p.ohmmeterCurrent(1.5,3750,0),400e-6); near(p.ohmmeterCurrent(1.5,3750,3750),200e-6);
  near(p.ohmmeterCurrent(1.5,3750,11250),100e-6); assert.equal(p.ohmmeterCurrent(1.5,3750,Infinity),0);
  assert.throws(()=>p.ohmmeterCurrent(1.5,3750,-1),RangeError); assert.throws(()=>p.ohmmeterCurrent(1.5,0,1),RangeError);
});

test('the series ammeter reduces the reference current and an ideal meter leaves it unchanged', () => {
  assert.deepEqual(p.ammeterLoading(2, 3, 0), { supplyV: 6, currentA: 2, loadV: 6 });
  const r = p.ammeterLoading(2, 3, 1);
  near(r.currentA, 1.5);
  near(r.loadV + r.currentA * 1, r.supplyV);
  assert.equal(p.ammeterLoading(0, 0.1, 2).currentA, 0);
  assert.throws(() => p.ammeterLoading(1, 0, 2), RangeError);
});

test('the voltmeter loads the divider in parallel and preserves current and voltage sums', () => {
  const r = p.voltmeterLoading(6, 100, 100);
  near(r.voltageV, 4);
  near(r.loadA, .04);
  near(r.loadA + r.voltageV / 100, r.totalA);
  near(r.totalA * 100 + r.voltageV, 12);
  near(p.voltmeterLoading(6, 100, 1e12).voltageV, 6, 1e-8);
  assert.equal(p.voltmeterLoading(0, 100, 100).voltageV, 0);
  assert.throws(() => p.voltmeterLoading(6, 100, 0), RangeError);
});

test('the ohmmeter has a stable printed scale through calibration, ageing and overload', () => {
  const shorted = p.ohmmeterReading(1.5, 500, 0);
  near(shorted.currentA * 1e6, 400, 1e-8);
  assert.ok(shorted.zeroCorrect);
  near(shorted.indicatedOhm, 0);
  for (const [resistance, current] of [[1250, 300], [3750, 200], [11250, 100]]) {
    const r = p.ohmmeterReading(1.5, 500, resistance);
    near(r.currentA * 1e6, current, 1e-8);
    near(r.indicatedOhm, resistance, 1e-8);
  }
  assert.equal(p.ohmmeterReading(1.5, 500, Infinity).indicatedOhm, Infinity);
  const weak = p.ohmmeterReading(1.4, 250, 3750);
  assert.ok(weak.zeroCorrect);
  near(weak.indicatedOhm, 3750 * (7250 / 3500 - 1), 1e-8);
  assert.equal(p.ohmmeterReading(1.2, 0, 0).zeroReachable, false);
  assert.equal(p.ohmmeterReading(1.3, 0, 0).zeroCorrect, true);
  assert.equal(p.ohmmeterReading(1.5, 0, 0).indicatedOhm, null);
  assert.throws(() => p.ohmmeterReading(1.5, 6570, 0), RangeError);
});
test('all numeric models reject nonfinite inputs instead of displaying NaN',()=>{
  for(const run of [()=>p.straightWireField(NaN,.1),()=>p.circularCoilField(1,Infinity,.1),()=>p.solenoidField(1,2,Infinity),()=>p.wireForceZ(1,1,1,NaN),()=>p.coilTorqueZ(1,1,1,1,Infinity),()=>p.voltmeterCurrent(Infinity,1,1)]) assert.throws(run,TypeError);
});
