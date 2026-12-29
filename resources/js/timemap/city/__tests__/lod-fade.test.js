import { describe, it, expect } from 'vitest';
import { FADE_S, Switch, nowUniform } from '../lod-fade.js';
import { buildStreetScene } from '../street-scene.js';

/** What the shader makes of an instance's code (lod-fade.js shareOf). */
const shareOf = (code, now) => { const k = Math.max(0, Math.min(1, (now + 2 - Math.abs(code)) / FADE_S)); return code === 1 ? 1 : code > 0 ? k : k - 1; };
const time = (value) => ({ ...nowUniform(), value, fade: FADE_S });

describe('what switches between far and near', () => {
  it('lets the new come as the old goes: together always one whole', () => {
    const t = time(20), a = new Switch(true), b = new Switch(false);
    a.turn(false, t); b.turn(true, t);
    for (const s of [0, 0.1, 0.4, 0.79, 2]) {
      expect(a.at(20 + s) + b.at(20 + s)).toBeCloseTo(1, 6);
      expect(shareOf(b.code, 20 + s)).toBeCloseTo(b.at(20 + s), 5);
      expect(Math.abs(shareOf(a.code, 20 + s))).toBeCloseTo(a.at(20 + s), 5);
    }
    expect(t.until).toBeCloseTo(20 + FADE_S, 6);
  });

  it('turns round half way without a jump', () => {
    const t = time(20), s = new Switch(false);
    s.turn(true, t);
    t.value = 20 + FADE_S * 0.3;
    const at = s.at(t.value);
    s.turn(false, t);
    expect(s.at(t.value)).toBeCloseTo(at, 6);
    expect(s.at(t.value + FADE_S)).toBe(0);
  });

  it('switches at once where nobody asks for a fade', () => {
    const t = { ...time(20), fade: 0 }, s = new Switch(false);
    s.turn(true, t);
    expect([s.at(20), s.code]).toEqual([1, 1]);
  });

  // a walk, and a quick flight: a tree is due for its next drawing before the last one is whole
  it.each([1.5, 4])('never drops a tree from one frame to the next, nor thins it on the way, at %s m a frame', (pace) => {
    const LAT0 = 30, LNG0 = 31, k = 1 / 111000, trees = [];
    for (let i = 0; i < 200; i++) trees.push({ lng: LNG0 + (30 + i * 4) * k, lat: LAT0 + ((i % 7) - 3) * 9 * k, species: 'cypress', height_m: 12 });
    const ground = () => 10, lot = { id: 'l0', floors: 2, roof: 'flat', seed: 1, polygon: [[0, 40], [10, 40], [10, 50], [0, 50]].map(([x, z]) => [LNG0 + x * k, LAT0 + z * k]), front: [LNG0 + 5 * k, LAT0 + 40 * k] };
    const g = buildStreetScene({ origin: [LNG0, LAT0], lots: [lot], trees }, ground, { kit: { ready: true, get: () => null } }), { uniforms, updateNear } = g.userData;
    const real = performance.now;
    let ms = real.call(performance);
    performance.now = () => ms;
    try {
      /** place -> how much of it is drawn, all its drawings together */
      const drawn = () => { const out = new Map(); g.traverse((o) => { if (!o.isInstancedMesh || !/^cypress-/.test(o.name)) return; for (let i = 0; i < o.count; i++) { const m = o.instanceMatrix.array.subarray(i * 16, i * 16 + 16), key = `${m[12].toFixed(1)},${m[14].toFixed(1)}`; out.set(key, (out.get(key) ?? 0) + Math.abs(shareOf(m[15], uniforms.uNow.value))); } }); return out; };
      let last = null, worst = 0, thinnest = 1;
      for (let f = 0; f < 300 / pace; f++) {
        ms += 50;
        const x = f * pace;
        uniforms.uEye.value.set(x, 20, 0);
        updateNear({ eye: [x, 0], forward: [1, 0], ahead: 40, fade: FADE_S });
        const now = drawn();
        if (last && f > 26) for (const [p, s] of now) if (Number(p.split(',')[0]) > x + 5) { worst = Math.max(worst, Math.abs(s - (last.get(p) ?? 0))); if (Number(p.split(',')[0]) < x + 200) thinnest = Math.min(thinnest, s); }
        for (const s of now.values()) expect(s).toBeLessThan(1.001);
        last = now;
      }
      expect(worst).toBeGreaterThan(0);
      expect(thinnest).toBeGreaterThan(0.99);
      expect(worst).toBeLessThan(0.1);      // a sixteenth of the way in a frame of 50 ms
    } finally { performance.now = real; }
  });
});
