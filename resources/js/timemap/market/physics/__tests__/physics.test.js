import { describe, it, expect } from 'vitest';
import layout from '../../market-layout.json';
import { CLOCK, inside } from '../../contracts.js';
import { createWind } from '../wind.js';
import { createCloth } from '../xpbd.js';
import { createSolver } from '../solver.js';
import { createAwning } from '../awning.js';
import { createDust } from '../dust.js';
import { deepestPenetration } from '../geometry.js';

const dt = CLOCK.physicsDt;
const ground = { type: 'plane', normal: [0, 1, 0], point: [0, 0, 0] };

/** awning script: calm, gust at 2 s, calm at 10 s; returns what the acceptance step needs */
function gustThenCalm({ seed = 210, until = 25, onStep } = {}) {
  const wind = createWind({ seed });
  const aw = createAwning({ layout, gpu: null });
  const start = Float64Array.from(aw.cloth.state.x);
  let t = 0;
  for (let s = 0; t < until; s++, t = s * dt) {
    if (s === 120) wind.setStrength('gust', t);
    if (s === 600) wind.setStrength('calm', t);
    aw.step(dt, wind, t, [ground]);
    onStep?.(aw, t, start);
  }
  return { aw, wind, start };
}

const cloak = () => createCloth({ width: 0.9, height: 1.1, nx: 20, ny: 30, origin: [-0.45, 1.5, 0], frame: { u: [1, 0, 0], v: [0, -1, 0] }, pins: (i, j) => j === 0, areaDensity: 0.25 });

describe('wind', () => {
  it('is calm by default, deterministic for a seed, and the gust front travels east', () => {
    const a = createWind({ seed: 210 }), b = createWind({ seed: 210 }), c = createWind({ seed: 7 });
    expect(a.sample(0, 1, 0, 3)).toEqual([0, 0, 0]);
    for (const w of [a, b, c]) w.setStrength('gust', 1);
    expect(a.sample(5, 1.5, -2, 9.3)).toEqual(b.sample(5, 1.5, -2, 9.3));
    expect(a.sample(5, 1.5, -2, 9.3)).not.toEqual(c.sample(5, 1.5, -2, 9.3));
    // first time the mean level passes 1 m/s at the awning's loose edge, a cloak 4 m on, leaves 8 m on
    const firstOver = (x) => { for (let t = 1; t < 20; t += 0.01) if (a.level(x, -4, t) > 1) return t; return Infinity; };
    const awning = firstOver(2.2), cloakAt = firstOver(6.2), leaves = firstOver(10.2);
    expect(awning).toBeLessThan(cloakAt);
    expect(cloakAt).toBeLessThan(leaves);
    expect(cloakAt - awning).toBeCloseTo(4 / a.frontSpeed, 1);
    expect(() => a.setStrength('storm')).toThrow(/calm, breeze, gust/);
  });
});

describe('awning: wind gust, then wind calm (plan 9)', () => {
  it('sits over the fruit stall, deforms in the gust, keeps its pins, settles after calm', () => {
    let maxDisp = 0, maxPinErr = 0, maxStretch = 0, frontLiftAt = null;
    const loose = (aw) => aw.cloth.index(6, 8); // middle of the loose front edge
    const { aw } = gustThenCalm({
      onStep(aw, t, s0) {
        const x = aw.cloth.state.x;
        for (const p of aw.cloth.state.pinned) {
          const k = 3 * p;
          maxPinErr = Math.max(maxPinErr, Math.hypot(x[k] - s0[k], x[k + 1] - s0[k + 1], x[k + 2] - s0[k + 2]));
        }
        if (t > 2 && t < 18) for (let i = 0; i < x.length; i += 3) maxDisp = Math.max(maxDisp, Math.hypot(x[i] - s0[i], x[i + 1] - s0[i + 1], x[i + 2] - s0[i + 2]));
        const k = 3 * loose(aw);
        if (frontLiftAt === null && t > 2 && x[k + 1] > s0[k + 1] + 0.02) frontLiftAt = t;
        maxStretch = Math.max(maxStretch, aw.cloth.telemetry.maxStretch);
      },
    });
    // placed over the footprint
    const x = aw.cloth.state.x;
    let cx = 0, cz = 0;
    for (let i = 0; i < x.length; i += 3) { cx += x[i]; cz += x[i + 2]; }
    cx /= aw.cloth.n; cz /= aw.cloth.n;
    expect(inside([cx, cz], layout.stalls[0].footprint)).toBe(true);

    const tel = aw.telemetry();
    console.log(`awning: max displacement ${(maxDisp * 100).toFixed(1)} cm, front edge lifts at ${frontLiftAt?.toFixed(2)} s, max stretch ${(maxStretch * 100).toFixed(2)} %, settle energy ${tel.settleEnergy.toExponential(2)} J, ${tel.label}`);
    expect(maxDisp).toBeGreaterThan(0.05);
    expect(frontLiftAt).not.toBeNull();
    expect(maxPinErr).toBeLessThan(0.001);
    expect(maxStretch).toBeLessThan(0.1);
    expect(tel.settleEnergy).toBeLessThan(1e-3);
    expect(tel.steps).toBe(1500);
    expect(tel.mode).toBe('xpbd');
  });

  it('drives a THREE mesh from the cloth positions', () => {
    const aw = createAwning({ layout, gpu: null });
    const pos = aw.mesh.geometry.getAttribute('position');
    expect(pos.array).toBe(aw.cloth.positions);
    const n0 = Float32Array.from(aw.mesh.geometry.getAttribute('normal').array);
    const wind = createWind({ strength: 'gust', startX: -100 });
    for (let s = 0; s < 60; s++) aw.step(dt, wind, s * dt);
    expect(pos.version).toBeGreaterThan(0);
    expect(aw.mesh.geometry.getAttribute('normal').array).not.toEqual(n0);
  });

  it('is deterministic for a seed', () => {
    const a = gustThenCalm({ seed: 210, until: 10 }).aw.cloth.positions;
    const b = gustThenCalm({ seed: 210, until: 10 }).aw.cloth.positions;
    const c = gustThenCalm({ seed: 99, until: 10 }).aw.cloth.positions;
    expect(Array.from(a)).toEqual(Array.from(b));
    expect(Array.from(a)).not.toEqual(Array.from(c));
  });
});

describe('contact (plan 9 physical acceptance)', () => {
  it('no vertex deeper than 1 cm inside a moving capsule for more than 100 ms', () => {
    const cl = cloak();
    const wind = createWind({ seed: 210, startX: -5 });
    wind.setStrength('gust', 0);
    const leg = { type: 'capsule', a: [0, 0.4, 0.1], b: [0, 1.3, 0.1], r: 0.15 };
    const cols = [ground, leg];
    let worstAfterCommit = 0;
    for (let s = 0; s < 600; s++) {
      const t = s * dt;
      const z = 0.1 - 0.12 * Math.sin(2 * Math.PI * t); // the leg swings forward through the cloak and back
      leg.a[2] = z; leg.b[2] = z;
      cl.step(dt, wind, t, cols);
      worstAfterCommit = Math.max(worstAfterCommit, deepestPenetration(cl.state.x, cl.n, cols));
    }
    console.log(`cloak contact: longest visible >1 cm ${cl.telemetry.longestDeepMs.toFixed(0)} ms, deepest after commit ${(worstAfterCommit * 100).toFixed(3)} cm`);
    expect(cl.telemetry.longestDeepMs).toBeLessThanOrEqual(100);
    expect(worstAfterCommit).toBeLessThan(1e-6);
  });
});

describe('solver interface', () => {
  it('neural without WebGPU or a model reports Physics · XPBD and why, and the cloth stays live', () => {
    const cl = cloak();
    const sv = createSolver({ mode: 'neural', cloth: cl, gpu: null });
    expect(sv.telemetry).toMatchObject({ requested: 'neural', mode: 'xpbd', label: 'Physics · XPBD', inferenceCount: 0, lastFallbackReason: 'no WebGPU / no model' });
    expect(sv.describe()).toBe('Physics · XPBD (no WebGPU / no model)');
    const y0 = cl.positions[3 * cl.index(10, 29) + 1];
    const wind = createWind({ strength: 'gust', startX: -100 });
    for (let s = 0; s < 30; s++) sv.step(dt, wind, s * dt, [ground]);
    expect(cl.positions[3 * cl.index(10, 29) + 1]).not.toBe(y0);
    expect(createSolver({ mode: 'neural', cloth: cl, gpu: {} }).telemetry.lastFallbackReason).toBe('no model');
  });

  it('a model proposes, the shared pass still applies pins and collisions; misses fall back with a reason', () => {
    const cl = cloak();
    const wall = { type: 'plane', normal: [0, 0, -1], point: [0, 0, 0.05] }; // nothing may pass z > 0.05
    let calls = 0;
    const backend = {
      modelId: 'test-shove',
      propose(state) { // shoves everything 20 cm through the wall, and misses every third step
        if (++calls % 3 === 0) return null;
        const dx = new Float64Array(state.x.length);
        for (let i = 2; i < dx.length; i += 3) dx[i] = 0.2;
        return { dx };
      },
    };
    let clock = 0;
    const sv = createSolver({ mode: 'neural', cloth: cl, gpu: {}, backend, now: () => clock });
    const pin0 = Float64Array.from(cl.state.x.subarray(0, 60));
    for (let s = 0; s < 9; s++) { clock += 16; sv.step(dt, null, s * dt, [wall]); }
    expect(sv.telemetry.inferenceCount).toBe(6);
    expect(sv.telemetry.misses).toBe(3);
    expect(sv.telemetry.lastFallbackReason).toBe('readback miss');
    expect(sv.telemetry.model).toBe('test-shove');
    expect(deepestPenetration(cl.state.x, cl.n, [wall])).toBeLessThan(1e-9);
    expect(Array.from(cl.state.x.subarray(0, 60))).toEqual(Array.from(pin0)); // pinned top row untouched
  });
});

describe('dust', () => {
  it('puffs on heel strikes, drifts with the wind, recycles a fixed pool', () => {
    const d = createDust({ capacity: 32 });
    const wind = createWind({ strength: 'breeze', startX: -100 });
    const buf = d.positions;
    d.heelStrike(0, 0, 1, 10);
    expect(d.count).toBe(10);
    let meanX = 0;
    for (let s = 0; s < 30; s++) d.step(dt, wind, s * dt);
    for (let i = 0; i < d.count; i++) meanX += buf[3 * i] / d.count;
    expect(meanX).toBeGreaterThan(0.1); // carried east
    for (let i = 0; i < d.count; i++) expect(buf[3 * i + 1]).toBeGreaterThanOrEqual(0);
    for (let q = 0; q < 10; q++) d.heelStrike(1, 1, 1, 5);
    expect(d.count).toBe(32);
    expect(d.dropped).toBeGreaterThan(0);
    for (let s = 0; s < 200; s++) d.step(dt, wind, 1 + s * dt);
    expect(d.count).toBe(0);
    expect(d.positions).toBe(buf);
    expect(d.points.geometry.drawRange.count).toBe(0);
  });
});

describe('cost', () => {
  it('awning + a 20 x 30 cloak for 60 simulated seconds', () => {
    const wind = createWind({ seed: 210 });
    const aw = createAwning({ layout, gpu: null });
    const cl = cloak();
    const leg = { type: 'capsule', a: [0, 0.4, 0.12], b: [0, 1.3, 0.12], r: 0.12 };
    const steps = 60 / dt;
    const t0 = performance.now();
    for (let s = 0; s < steps; s++) {
      const t = s * dt;
      if (s % 900 === 120) wind.setStrength('gust', t);
      if (s % 900 === 600) wind.setStrength('calm', t);
      aw.step(dt, wind, t, [ground]);
      cl.step(dt, wind, t, [ground, leg]);
    }
    const ms = (performance.now() - t0) / steps;
    console.log(`cost: ${ms.toFixed(3)} ms per 1/60 s step (awning ${aw.cloth.n} + cloak ${cl.n} vertices, 10 substeps, ${steps} steps)`);
    expect(cl.telemetry.steps).toBe(steps);
    expect(ms).toBeLessThan(16.7);
  }, 30000);   // a cost measurement: the container's CPU is shared, the 16.7 ms per-step check is what counts
});
