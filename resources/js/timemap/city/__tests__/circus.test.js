// The Circus Maximus and the palaces of the Palatine (circus.js): their size, their ground, that nothing invented stands on them,
// and that the town's own views pay nothing for them.
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import fs from 'node:fs';
import { buildGreat, circusFrame, arenaPlane, arenaHalf, circusSteps } from '../circus.js';
import { buildStreetScene, packHouses, seenBehind } from '../street-scene.js';
import { createCityUniforms } from '../wash-material.js';
import { buildFarRoofs } from '../far-roofs.js';
import { mapLocal, planLocal } from '../no-overlap.js';

const plan = JSON.parse(fs.readFileSync('public/map-cities/rome/plan.json', 'utf8'));
// the valley of the Circus: falling to the south-east, the hill rising from its north-east side
const frame = circusFrame(plan.circus, plan.origin);
const th = (plan.circus.bearing * Math.PI) / 180;
const ab = (x, z) => { const dx = x - frame.o[0], dz = z - frame.o[1]; return [Math.sin(th) * dx - Math.cos(th) * dz, Math.cos(th) * dx + Math.sin(th) * dz]; };
const ground = (x, z) => { const [a, b] = ab(x, z); return -10 - a * 0.005 + Math.min(24, Math.max(0, (-b - 84) * 0.22)) + Math.sin(a / 40) * 0.6; };
const inkOf = (list) => { const n = list.reduce((s, h) => s + h.edges.length, 0); return new Float32Array(n * 7); };
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const make = (g = ground) => { const u = createCityUniforms(); return [buildGreat(plan, g, u, { pack: packHouses, inkOf }), u]; };

describe('the Circus Maximus', () => {
  const run = (detail) => [...circusSteps(plan.circus, frame, ground, { detail })];
  it('is 600 m long and 152 m wide, 28 m of seats high', () => {
    for (const detail of [0, 1]) {
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, top = -Infinity, bad = 0;
      const plane = arenaPlane(plan.circus, frame, ground);
      for (const r of run(detail)) for (let i = 0; i < r.positions.length; i += 3) {
        const [a, b] = ab(r.positions[i], r.positions[i + 2]);
        if (!Number.isFinite(r.positions[i] + r.positions[i + 1])) bad++;
        a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b);
        if (Math.abs(b) > 70) top = Math.max(top, r.positions[i + 1] - plane(a));
      }
      expect(bad).toBe(0);
      expect(a1 - a0).toBeGreaterThan(598); expect(a1 - a0).toBeLessThan(606);
      expect(b1 - b0).toBeGreaterThan(151); expect(b1 - b0).toBeLessThan(155);
      expect(top).toBeGreaterThan(28); expect(top).toBeLessThan(30);
    }
  });
  it('lays its arena clear of the ground, and stands on it all round', () => {
    const plane = arenaPlane(plan.circus, frame, ground);
    for (let a = -505; a < 40; a += 5) for (const f of [-0.95, -0.5, 0, 0.5, 0.95]) {
      const over = plane(a) - ground(...frame.at(a, f * arenaHalf(plan.circus, a)));
      expect(over).toBeGreaterThan(0); expect(over).toBeLessThan(3);
    }
    // the foot of the outer wall, every few metres: under the ground
    const feet = new Map();
    for (const r of run(1)) for (let i = 0; i < r.positions.length; i += 3) {
      const [a, b] = ab(r.positions[i], r.positions[i + 2]);
      if (a < 0 && a > -520 && Math.abs(Math.abs(b) - 76) < 0.05) { const k = `${Math.sign(b)},${Math.round(a / 15)}`; feet.set(k, Math.min(feet.get(k) ?? Infinity, r.positions[i + 1] - ground(r.positions[i], r.positions[i + 2]))); }
    }
    expect(feet.size).toBeGreaterThan(60);
    for (const y of feet.values()) expect(y).toBeLessThan(0);
  });
  it('has the one obelisk of 210, on the barrier', () => {
    expect(plan.circus.obelisk.a).toBeGreaterThan(plan.circus.spina.a0);
    expect(plan.circus.obelisk.a).toBeLessThan(plan.circus.spina.a1);
    expect(plan.circus.obelisk.height).toBeCloseTo(23.7, 1);
  });
});

describe('the palaces', () => {
  it('stand on their ground, their walls down to its lowest', () => {
    const [g] = make();
    const list = g.userData.grounds();
    expect(list.length).toBe(plan.palaces.length);
    for (const p of list) expect(p.foot, p.name).toBeLessThan(Math.min(...p.ground) - 1);
  });
});

describe('what the town pays', () => {
  it('one plain mesh on the skyline in the hero and the start view, two calls a chunk near them, sliced', () => {
    const [g, u] = make(), to = planLocal(plan.origin);
    for (const v of ['hero', 'start']) {
      const [x, z] = to(plan.views[v].center);
      // the eye stands about 20 m up and up to 60 m behind the centre
      for (const d of [0, 60]) { u.uEye.value.set(x + d, 20, z + d); g.userData.show(1e4); g.userData.show(1e4); expect(g.userData.calls()).toBe(1); expect(g.userData.triangles()).toBeLessThan(3000); expect(g.userData.triangles()).toBeGreaterThan(1000); expect(g.userData.built()).toBe(0); }
    }
    const at = frame.at(-260, 500);
    u.uEye.value.set(at[0], 270, at[1]);
    let n = 0;
    do { g.userData.show(0); n++; } while (g.userData.pending() && n < 500);
    expect(n).toBeGreaterThan(30);
    // the Circus, the palaces and the fora, each its wash and its pen; `views.circus` as a whole keeps to 600,000
    expect(g.userData.calls()).toBe(6);
    expect(g.userData.triangles()).toBeLessThan(97000);   // (92,000 until look6: the bronzes and the teams from real models cost 8,000 more, taken off the houses round it)
    const mid = frame.at(-420, -14);
    u.uEye.value.set(mid[0], 0, mid[1]);
    g.userData.show(1e5); g.userData.show(1e5); g.userData.show(1e5);
    expect(g.userData.chunks().filter((c) => c.shown).map((c) => c.name)).toContain('circus-near');
    g.traverse((o) => { if (o.isMesh && o.name.endsWith('-wash')) { const p = o.geometry.getAttribute('position').array; for (let i = 0; i < p.length; i += 97) expect(Number.isFinite(p[i])).toBe(true); } });
    expect(new THREE.Box3().setFromObject(g).isEmpty()).toBe(false);
  });
});

describe('the fora', () => {
  const fora = plan.palaces.filter((p) => p.part === 'fora');
  it('are chunks of their own: standing in the Forum builds them near, and leaves the Circus alone', () => {
    const [g, u] = make(), [x, z] = planLocal(plan.origin)(fora.find((p) => p.name === 'Curia').center);
    expect(fora.length).toBe(35);
    u.uEye.value.set(x, 20, z);
    for (let i = 0; i < 6; i++) g.userData.show(1e5);
    const shown = g.userData.chunks().filter((c) => c.shown).map((c) => c.name);
    expect(shown).toContain('fora-near');
    expect(shown).not.toContain('fora-far');
    expect(shown.some((n) => n.startsWith('circus'))).toBe(false);
  });
  it('keep a plain shape on the skyline where only the palaces are shown, and the other way round', () => {
    const [g, u] = make(), [x, z] = planLocal(plan.origin)(plan.palaces.find((p) => p.name === 'Septizodium').center);
    u.uEye.value.set(x, 5, z + 200);
    for (let i = 0; i < 8; i++) g.userData.show(1e5);
    const shown = g.userData.chunks().filter((c) => c.shown).map((c) => c.name);
    expect(shown.some((n) => n.startsWith('palaces'))).toBe(true);
    expect(shown.some((n) => n.startsWith('fora'))).toBe(false);
    const sky = g.getObjectByName('palaces-skyline-wash');
    expect(sky.parent.visible).toBe(true);
    expect(sky.geometry.drawRange.start).toBeGreaterThan(0);
    expect(sky.geometry.drawRange.start + sky.geometry.drawRange.count).toBe(sky.geometry.index?.count ?? sky.geometry.getAttribute('position').count);
  });
});

describe('the ground kept open', () => {
  it('no block of the town round the plan on the Circus, the Palatine, the fora or the Capitoline', { timeout: 120000 }, () => {
    const s = buildStreetScene({ ...plan, trees: [], tombs: null }, () => 30, { groundFar: () => 30 });
    const far = s.userData.grounds().far, to = mapLocal(plan.origin).to;
    expect(far.length).toBeGreaterThan(3000);
    const rings = [plan.circus.outline.map(to), ...plan.palaces.map((p) => p.polygon.map(to))];
    // (the houses along the Clivus Argentarius stand on the edge of its paving: rome_circus.py)
    for (const o of plan.open_ground.filter((q) => q.name !== 'Clivus Argentarius')) for (const p of o.geometry.type === 'MultiPolygon' ? o.geometry.coordinates : [o.geometry.coordinates]) rings.push(p[0].map(to));
    const hit = far.filter((b) => rings.some((r) => inside(r, b.cx, b.cz)));
    expect(hit.length).toBe(0);
    // and the crowded side by the Tiber is a town: a good part of it is under roofs
    const d = (plan.dense.type === 'MultiPolygon' ? plan.dense.coordinates[0] : plan.dense.coordinates)[0].map(to);
    expect(far.filter((b) => inside(d, b.cx, b.cz)).length).toBeGreaterThan(1500);
    s.userData.dispose();
  });
  it('sows whole rows where the town stood close', () => {
    const c = [[0, 0], [100, 0], [100, 100], [0, 100]];
    expect(buildFarRoofs(c, () => 0, { reach: 500, dense: () => true }).length).toBeGreaterThan(buildFarRoofs(c, () => 0, { reach: 500 }).length * 1.3);
  });
});

describe('the streets round the Circus (plan.json quarter)', () => {
  it('are lined with insulae turned with their lanes, and none stands in a lane', { timeout: 120000 }, () => {
    const to = planLocal(plan.origin), lanes = plan.quarter.lanes.coordinates.map((l) => l.map(to)), widths = plan.quarter.widths;
    const rings = plan.quarter.area.coordinates.map((p) => (Array.isArray(p[0][0]) ? p[0] : p).map(to));
    const within = (x, z) => rings.some((r) => inside(r, x, z));
    expect(widths.length).toBe(lanes.length);
    const blocks = buildFarRoofs([[0, 0], [40, 0], [0, 40]], () => 0, { quarter: { lanes, widths, inside: within } }).filter((b) => b.quarter);
    expect(blocks.length).toBeGreaterThan(700);
    let on = 0;
    for (const b of blocks) {
      expect(b.positions.every(Number.isFinite)).toBe(true);
      lanes.forEach((l, k) => { for (let i = 1; i < l.length; i++) {
        const [px, pz] = l[i - 1], dx = l[i][0] - px, dz = l[i][1] - pz, t = Math.max(0, Math.min(1, ((b.cx - px) * dx + (b.cz - pz) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(b.cx - px - t * dx, b.cz - pz - t * dz) < widths[k] / 2) { on++; return; }
      } });
    }
    expect(on).toBe(0);
  });
});

describe('the great buildings worked out elsewhere', () => {
  it('are the very same ones, and are built here when the worker is gone', async () => {
    const at = (u) => u.uEye.value.set(...(([x, z]) => [x, 60, z])(frame.at(-200, 0)));
    const drawn = (g) => { const out = []; g.traverse((o) => { if (o.geometry?.attributes.position?.count > 4) out.push(`${o.name} ${o.geometry.attributes.position.count} ${o.geometry.boundingSphere.radius.toFixed(3)}`); }); return out; };
    const run = async (ask) => {
      const u = createCityUniforms(), g = buildGreat(plan, ground, u, { pack: packHouses, inkOf, ask });
      at(u);
      for (let i = 0; i < 4000; i++) { g.userData.show(1e6); if (!g.userData.pending()) break; await null; }
      expect(g.userData.pending()).toBe(false);
      return g;
    };
    const [other] = make(), asked = [], here = await run(null);
    const there = await run(async (k) => { asked.push(k); return other.userData.make(k); });
    const alone = await run(async () => { throw new Error('gone'); });
    expect(asked.length).toBeGreaterThan(1);
    expect(drawn(here).length).toBeGreaterThan(1);
    expect(drawn(there)).toEqual(drawn(here));
    expect(drawn(alone)).toEqual(drawn(here));
  }, 60000);
});

describe('a view that looks down', () => {
  it('draws the houses at its lower edge too: they lie under and behind the eye', () => {
    const t = Math.tan((18 * Math.PI) / 180);
    expect(seenBehind(40, (70 * Math.PI) / 180, t, 1.78)).toBe(0);      // along the street: as before
    const steep = seenBehind(200, (20 * Math.PI) / 180, t, 1.78), down = seenBehind(200, 0, t, 1.78);
    expect(steep).toBeGreaterThan(50); expect(down).toBeGreaterThan(steep);
    expect(down).toBeGreaterThan(200 * t);                              // straight down the picture reaches so far behind the eye
  });
});
