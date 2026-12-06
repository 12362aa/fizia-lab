import assert from 'node:assert/strict';
import test from 'node:test';
import { torqueBenchReading } from '../src/physics/torque-bench.js';

const setup = { fieldT: .25, currentA: 10, areaM2: .2, turns: 500, angleDeg: 30 };
const close = (a, b) => assert.ok(Math.abs(a-b) < 1e-8, `${a} ≠ ${b}`);

const cases = [
  ['square-coil bench reproduces the book example and the force × lever derivation', () => {
    const r = torqueBenchReading(setup);
    close(r.torqueNm, 125); close(r.momentAm2, 1000);
    close(r.forceN * r.leverM, r.torqueNm);
    close(r.thetaDeg, 30); close(r.planeAngleDeg, 60);
  }],
  ['coil forces persist at aligned normals although the lever and torque vanish', () => {
    for (const angleDeg of [0, 180]) {
      const r = torqueBenchReading({ ...setup, angleDeg });
      assert.ok(r.forceN > 0); close(r.leverM, 0); close(r.torqueNm, 0);
    }
    const r = torqueBenchReading({ ...setup, angleDeg: 90 });
    close(r.leverM, r.sideM); close(r.torqueNm, 250);
  }],
  ['reversing either vector reverses torque and changes theta; reversing both restores it', () => {
    const a = torqueBenchReading(setup);
    for (const change of [{ currentA: -10 }, { fieldT: -.25 }]) {
      const b = torqueBenchReading({ ...setup, ...change });
      close(b.signedTorqueNm, -a.signedTorqueNm); close(b.thetaDeg, 150);
      close(b.forceN * b.leverM, b.torqueNm);
    }
    const b = torqueBenchReading({ ...setup, currentA: -10, fieldT: -.25 });
    close(b.signedTorqueNm, a.signedTorqueNm); close(b.thetaDeg, a.thetaDeg);
  }],
  ['disconnected supply and zero field suppress their effects and leave no defined vector angle', () => {
    for (const change of [{ connected: false }, { fieldT: 0 }, { currentA: 0 }]) {
      const r = torqueBenchReading({ ...setup, ...change });
      close(r.forceN, 0); close(r.torqueNm, 0); assert.equal(r.thetaDeg, null);
    }
  }],
];
for (const [name, run] of cases) test(name, run);
