import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/physics/chapter3.js';

const near = (actual, expected, tolerance = 1e-10) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected}`);

test('flux uses the normal angle and changes sign after half a rotation', () => {
  near(p.magneticFlux(0.2, 0.05, 0), 0.01);
  assert.equal(p.magneticFlux(0.2, 0.05, 90), 0);
  near(p.magneticFlux(0.2, 0.05, 180), -0.01);
  assert.throws(() => p.magneticFlux(-1,1,0), RangeError);
});
test('Faraday emf is proportional to turns and flux change, reverses and vanishes when flux stays fixed', () => {
  near(p.faradayEmf(100,0.002,0.2), -1);
  near(p.faradayEmf(200,0.002,0.2), -2);
  near(p.faradayEmf(100,-0.002,0.2), 1);
  assert.equal(p.faradayEmf(100,0,0.2), 0);
  assert.equal(p.faradayEmf(1,1e-15,1),-1e-15);
  assert.throws(() => p.faradayEmf(1,1,0), RangeError);
  assert.throws(() => p.faradayEmf(0,1,1), RangeError);
});
test('induced current has emf sign in a declared resistive loop', () => {
  near(p.inducedCurrent(-2,4),-0.5);
  assert.equal(p.inducedCurrent(0,4),0);
  assert.throws(() => p.inducedCurrent(1,0),RangeError);
});
test('self induction opposes change and scales with its rate; H = V s/A', () => {
  // Ministry PDF95 / printed p89 exercise 6: 10 V for rate 40 A/s gives L = 0.25 H.
  near(p.selfInducedEmf(0.25,40,1),-10);
  near(p.selfInducedEmf(0.5,2,0.5),-2);
  near(p.selfInducedEmf(0.5,-2,0.5),2);
  assert.equal(p.selfInducedEmf(1,0,1),0);
  assert.equal(p.selfInducedEmf(0,2,1),0);
  assert.throws(() => p.selfInducedEmf(-1,1,1),RangeError);
  assert.throws(() => p.selfInducedEmf(1,1,0),RangeError);
});
test('mutual induction reverses on breaking the primary current and vanishes at steady current', () => {
  // Ministry PDF95 / printed p89, exercise 7; visually confirmed.
  near(p.mutualInducedEmf(0.1,-4,0.01),40);
  near(p.mutualInducedEmf(0.1,4,0.01),-40);
  assert.equal(p.mutualInducedEmf(0.1,0,0.01),0);
  assert.equal(p.mutualInducedEmf(0,4,0.01),0);
  assert.throws(() => p.mutualInducedEmf(1,1,0),RangeError);
});
test('motional emf is maximum perpendicular and zero for parallel velocity and field', () => {
  near(p.motionalEmf(0.2,0.1,7,90),0.14);
  assert.equal(p.motionalEmf(0.2,0.1,7,0),0);
  assert.equal(p.motionalEmf(0.2,0.1,7,180),0);
  assert.equal(p.motionalEmf(0.2,0.1,0,90),0);
  assert.throws(() => p.motionalEmf(1,1,-1),RangeError);
  assert.throws(() => p.motionalEmf(1,1,1,181),RangeError);
});
test('rod current follows v cross B: moving right with B into page sends positive charges up', () => {
  assert.equal(p.rodCurrentDirection(1,1),1);
  assert.equal(p.rodCurrentDirection(-1,1),-1);
  assert.equal(p.rodCurrentDirection(1,-1),-1);
  assert.equal(p.rodCurrentDirection(-1,-1),1);
  assert.equal(p.rodCurrentDirection(0,1),0);
  assert.throws(() => p.rodCurrentDirection(2,1),RangeError);
});
test('generator peak scales with N B A f and stationary generator has no emf', () => {
  near(p.generatorPeakEmf(100,0.2,0.01,50),20*Math.PI);
  near(p.generatorPeakEmf(200,0.2,0.01,50),40*Math.PI);
  assert.equal(p.generatorPeakEmf(100,0.2,0.01,0),0);
  // Ministry PDF95 / printed p89 exercise 8: 0.4 m × 0.2 m, 500 rpm.
  near(p.generatorPeakEmf(100,0.1,0.4*0.2,500/60),41.89,0.01);
  assert.throws(() => p.generatorPeakEmf(1,1,1,-1),RangeError);
});
test('AC generator quarter-cycle signs and split-ring rectification agree with ministry graph', () => {
  assert.equal(p.generatorEmf(10,0),0);
  near(p.generatorEmf(10,90),10); assert.equal(p.generatorEmf(10,180),0);
  near(p.generatorEmf(10,270),-10); assert.equal(p.generatorEmf(10,360),0);
  near(p.generatorEmf(10,270,true),10);
  near(p.generatorEmf(10,30),5);
  assert.throws(() => p.generatorEmf(-1,30),RangeError);
});
test('effective sine value preserves equal heating rather than arithmetic average', () => {
  near(p.sineEffectiveValue(10),Math.sqrt(50));
  near(p.sineEffectiveValue(10)**2 * 4,(10**2 / 2)*4);
  assert.equal(p.sineEffectiveValue(0),0);
  assert.throws(() => p.sineEffectiveValue(-1),RangeError);
});
test('ideal transformer changes voltage and current inversely and conserves power', () => {
  const t=p.idealTransformer(240,15,80,300);
  near(t.secondaryVoltageV,900); near(t.secondaryCurrentA,4);
  near(t.primaryPowerW,t.secondaryPowerW); near(t.ratio,3.75);
  const down=p.idealTransformer(220,0.5,1000,100);
  near(down.secondaryVoltageV,22); near(down.secondaryCurrentA,5);
  assert.equal(p.idealTransformer(0,0,1,2).secondaryPowerW,0);
  assert.throws(() => p.idealTransformer(1,1,0,1),RangeError);
});
test('efficiency definition keeps output and loss consistent without assuming a turns-ratio loss model', () => {
  near(p.efficiencyPercent(100,80),80);
  assert.equal(p.efficiencyPercent(100,100),100);
  assert.equal(p.efficiencyPercent(100,0),0);
  assert.throws(() => p.efficiencyPercent(0,0),RangeError);
  assert.throws(() => p.efficiencyPercent(100,101),RangeError);
});
test('Lenz near-face poles oppose approach and support retreat, including reversed magnet', () => {
  assert.deepEqual(p.lenzFace('N',1),{pole:'N',clockwise:false,interaction:'repulsion'});
  assert.deepEqual(p.lenzFace('N',-1),{pole:'S',clockwise:true,interaction:'attraction'});
  assert.deepEqual(p.lenzFace('S',1),{pole:'S',clockwise:true,interaction:'repulsion'});
  assert.deepEqual(p.lenzFace('S',-1),{pole:'N',clockwise:false,interaction:'attraction'});
  assert.deepEqual(p.lenzFace('N',0),{pole:null,clockwise:null,interaction:'none'});
  assert.throws(() => p.lenzFace('X',1),TypeError);
});
test('a moving N/S pole changes signed flux so Faraday current matches the Lenz face', () => {
  for (const pole of ['N','S']) for (const motion of [-1,1]) {
    const deltaFlux=p.magnetFluxChange(pole,motion,0.002);
    const emf=p.faradayEmf(100,deltaFlux,0.2);
    const face=p.lenzFace(pole,motion);
    assert.equal(Math.sign(emf),face.clockwise?-1:1);
  }
  assert.equal(p.magnetFluxChange('N',0,0.002),0);
  assert.throws(() => p.magnetFluxChange('X',1,1),TypeError);
  assert.throws(() => p.magnetFluxChange('N',2,1),RangeError);
});
test('galvanometer deflection is proportional, zero-centred and clipped to its range', () => {
  assert.deepEqual(p.galvanometerDeflection(0,0.02),{angleDeg:0,overRange:false});
  assert.deepEqual(p.galvanometerDeflection(0.01,0.02),{angleDeg:30,overRange:false});
  assert.deepEqual(p.galvanometerDeflection(-0.04,0.02),{angleDeg:-60,overRange:true});
  assert.throws(() => p.galvanometerDeflection(1,0),RangeError);
  assert.throws(() => p.galvanometerDeflection(1,1,90),RangeError);
});
test('motor commutator reverses coil current each half-cycle while torque retains the same rotation sense', () => {
  assert.equal(p.motorPhase(0).relativeTorque,1);
  assert.equal(p.motorPhase(90).relativeTorque,0);
  assert.equal(p.motorPhase(90).atCommutation,true);
  assert.equal(p.motorPhase(180).currentSign,-1);
  assert.equal(p.motorPhase(270).atCommutation,true);
  assert.equal(p.motorPhase(360).currentSign,1);
  near(p.motorPhase(45).relativeTorque,p.motorPhase(225).relativeTorque);
  assert.equal(p.motorPhase(-180).angleDeg,180);
  assert.throws(() => p.motorPhase(NaN),TypeError);
});
