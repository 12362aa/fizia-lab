import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../src/physics/chapter6.js';
import {PLANCK,LIGHT_SPEED} from '../src/physics/chapter5.js';
const near=(actual,expected,tolerance=1e-10)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} ≠ ${expected}`);

test('hydrogen levels are negative, approach zero and have progressively smaller gaps',()=>{
  assert.equal(p.hydrogenEnergyEv(1),-13.6);assert.equal(p.hydrogenEnergyEv(2),-3.4);assert.equal(p.hydrogenEnergyEv(4),-0.85);
  assert.ok(p.hydrogenEnergyEv(6)<0);assert.ok(p.hydrogenEnergyEv(6)>p.hydrogenEnergyEv(5));
  assert.ok(p.hydrogenEnergyEv(6)-p.hydrogenEnergyEv(5)<p.hydrogenEnergyEv(2)-p.hydrogenEnergyEv(1));
  for(const n of [0,-1,1.5,NaN,Infinity])assert.throws(()=>p.hydrogenEnergyEv(n),RangeError);
});
test('signed eV and joule conversions round-trip the bound-level energies',()=>{
  near(p.evToJoule(1),1.6e-19,1e-32);near(p.jouleToEv(1.6e-19),1);
  near(p.jouleToEv(p.evToJoule(-13.6)),-13.6);
  assert.equal(p.evToJoule(0),0);assert.equal(p.jouleToEv(0),0);
  assert.throws(()=>p.evToJoule(Infinity),TypeError);assert.throws(()=>p.jouleToEv(NaN),TypeError);
});
test('photon energy frequency and wavelength obey the textbook h and c',()=>{
  const photon=p.photonFromEnergyEv(10.2);
  near(photon.energyEv,10.2);near(photon.energyJ,10.2*1.6e-19,1e-31);
  near(photon.frequencyHz*photon.wavelengthM,LIGHT_SPEED,1e-7);
  near(PLANCK*photon.frequencyHz,photon.energyJ,1e-31);
  assert.ok(photon.wavelengthM<400e-9);
  assert.throws(()=>p.photonFromEnergyEv(0),RangeError);
});
test('emission and absorption between the same pair conserve energy and use identical photons',()=>{
  const emission=p.hydrogenTransition(2,1),absorption=p.hydrogenTransition(1,2);
  assert.equal(emission.kind,'emission');assert.equal(absorption.kind,'absorption');
  near(emission.energyEv,10.2);near(emission.energyEv,emission.initialEnergyEv-emission.finalEnergyEv);
  near(absorption.energyEv,absorption.finalEnergyEv-absorption.initialEnergyEv);
  near(emission.wavelengthM,absorption.wavelengthM,1e-20);
  const balmer=p.hydrogenTransition(3,2);near(balmer.energyEv,13.6*(1/4-1/9));
  // Source graph is 656.3 nm; roundoff from ministry constants/energy formula permits 2 nm.
  near(balmer.wavelengthM*1e9,656.3,2);
  const fixed=p.hydrogenTransition(3,3);assert.equal(fixed.kind,'none');assert.equal(fixed.energyEv,0);assert.equal(fixed.wavelengthM,null);
  assert.throws(()=>p.hydrogenTransition(0,1),RangeError);
});
test('standing wave radius gives exactly an integer number of wavelengths around the circumference',()=>{
  const r=p.standingWaveRadius(1e-9,4);near(2*Math.PI*r,4e-9,1e-23);
  near(p.standingWaveRadius(2e-9,4),2*r,1e-23);
  assert.throws(()=>p.standingWaveRadius(0,1),RangeError);assert.throws(()=>p.standingWaveRadius(1,1.5),RangeError);
});
test('five series use the final level and successive lines shorten wavelength',()=>{
  assert.deepEqual([1,2,3,4,5].map(p.seriesName),['ليمان','بالمر','باشن','براكت','فوند']);
  const balmer=p.hydrogenSeries(2,8);assert.equal(balmer.length,6);
  assert.ok(balmer.every(x=>x.finalN===2&&x.kind==='emission'));
  assert.ok(balmer[1].wavelengthM<balmer[0].wavelengthM);
  assert.ok(balmer.at(-1).wavelengthM<400e-9); // prevents labeling every Balmer line visible
  assert.throws(()=>p.seriesName(6),RangeError);assert.throws(()=>p.hydrogenSeries(2,2),RangeError);
  assert.throws(()=>p.hydrogenSeries(1,101),RangeError);
});
test('characteristic photon depends on the atomic level difference and obeys hc/lambda=deltaE',()=>{
  const photon=p.characteristicPhoton(-1000,-10000);
  near(photon.energyEv,9000);near(PLANCK*LIGHT_SPEED/photon.wavelengthM,photon.energyJ,1e-28);
  const sameDifference=p.characteristicPhoton(-2000,-11000);near(sameDifference.wavelengthM,photon.wavelengthM,1e-25);
  assert.throws(()=>p.characteristicPhoton(-10000,-1000),RangeError);assert.throws(()=>p.characteristicPhoton(1,1),RangeError);
});
