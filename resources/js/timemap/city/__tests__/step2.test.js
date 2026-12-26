import * as THREE from 'three';
import { describe, it, expect } from 'vitest';
import { ellipsePoints, bayGeometry, buildAmphitheatre, buildAmphitheatreFar, STOREYS } from '../amphitheatre.js';
import { buildFarRoofs, convexHull, hullDistance, FAR_REACH } from '../far-roofs.js';
import { pavingPattern } from '../ground-style.js';
import { creditLine } from '../kit.js';
import { buildHouse } from '../house-kit.js';

describe('amphitheatre', () => {
  it('steps round the oval in equal bays', () => {
    const pts = ellipsePoints(94, 78, 80);
    const d = pts.map((p, i) => Math.hypot(pts[(i + 1) % 80][0] - p[0], pts[(i + 1) % 80][1] - p[1]));
    expect(Math.max(...d) / Math.min(...d)).toBeLessThan(1.01);
    expect(Math.max(...pts.map((p) => p[1]))).toBeCloseTo(94, 3);
    expect(Math.max(...pts.map((p) => p[0]))).toBeCloseTo(78, 1);
  });
  it('builds one bay with three arches and an attic, and places it 80 times in three draw calls', () => {
    const { geometry, edges } = bayGeometry(6.7);
    expect(geometry.userData.triangles).toBeGreaterThan(120);
    expect(geometry.userData.triangles).toBeLessThan(260);
    expect(edges.filter((e) => e[2] === 'arch').length).toBeGreaterThanOrEqual(3 * 6);
    geometry.computeBoundingBox();
    expect(geometry.boundingBox.max.y).toBeCloseTo(STOREYS[4], 5);
    const g = buildAmphitheatre({ length_m: 188, width_m: 156, height_m: 48, bays: 80 });
    const meshes = [];
    g.traverse((o) => { if (o.isMesh) meshes.push(o); });
    expect(meshes.length).toBe(3);
    expect(meshes.find((m) => m.name === 'arcade.bay').count).toBe(80);
    expect(g.userData.triangles).toBeLessThan(32000);
  });
  it('the far icon: few arches a tier, a hull for the outline, its own ink, three draw calls and little geometry', () => {
    const g = buildAmphitheatreFar({ length_m: 188, width_m: 156, height_m: 48, bays: 16 });
    const names = [];
    g.traverse((o) => { if (o.isMesh) names.push(o.name); });
    expect(names.sort()).toEqual(['amphitheatre-far-ink', 'amphitheatre-far-outline', 'amphitheatre-far-wash']);
    // per bay: 3 arch outlines of 7 strokes, 2 sills, 3 courses, the rim and the foot
    expect(g.userData.edges).toBe(16 * (3 * 7 + 2 + 3 + 2) + 3 * 32);
    expect(g.userData.triangles).toBeLessThan(3000);
    // drawn taller than life, and 188 m long
    const box = new THREE.Box3().setFromObject(g.getObjectByName('amphitheatre-far-wash'));
    expect(box.max.y).toBeCloseTo(48 * g.userData.heightScale, 3);
    expect(box.max.z - box.min.z).toBeCloseTo(188, 0);
  });
});

describe('roofs beyond the plan', () => {
  const centres = [];
  for (let x = 0; x <= 400; x += 40) for (let z = 0; z <= 300; z += 40) centres.push([x, z]);
  it('sows blocks outside the district only, on known ground, the same every time', () => {
    const a = buildFarRoofs(centres, () => 3);
    const b = buildFarRoofs(centres, () => 3);
    expect(a.length).toBeGreaterThan(500);
    expect(a.length).toBe(b.length);
    const hull = convexHull(centres);
    for (const h of a) {
      const d = hullDistance(hull, h.cx, h.cz);
      expect(d).toBeGreaterThanOrEqual(14);
      expect(d).toBeLessThanOrEqual(FAR_REACH);
      expect(h.triangles).toBeGreaterThanOrEqual(13);   // look5: a hip, a gable, a lean-to, a court or two parts
      expect(h.triangles).toBeLessThanOrEqual(26);
      expect(h.positions.length).toBe(h.triangles * 9);
    }
    expect(buildFarRoofs(centres, () => null).length).toBe(0);
    expect(hullDistance(hull, 200, 150)).toBeLessThan(0);
  });
});

describe('street and shops', () => {
  it('paints a paving tile that repeats without a seam', () => {
    const p = pavingPattern(128, 8);
    expect(p.data.length).toBe(128 * 128 * 4);
    let dark = 0;
    for (let i = 0; i < p.data.length; i += 4) { expect(p.data[i + 3]).toBe(255); if (p.data[i] < 200) dark++; }
    expect(dark / (128 * 128)).toBeGreaterThan(0.03);     // joints
    expect(dark / (128 * 128)).toBeLessThan(0.3);
    // across the tile's edge the picture carries on as it does anywhere inside: no more steps than between two inner columns
    const steps = (xa, xb) => { let n = 0; for (let y = 0; y < 128; y++) if (Math.abs(p.data[(y * 128 + xa) * 4] - p.data[(y * 128 + xb) * 4]) >= 24) n++; return n; };
    const inner = Math.max(steps(31, 32), steps(63, 64), steps(95, 96));
    expect(steps(127, 0)).toBeLessThanOrEqual(inner + 12);
  });
  it('names the makers of the kit pieces in use', () => {
    const line = creditLine({ 'kit.glb': { amphora: { author: 'A', license: 'CC-BY-4.0' }, pine: { author: 'B', license: 'CC0-1.0' }, bowl: { author: 'C', license: 'CC-BY-4.0' } } }, ['amphora', 'pine']);
    expect(line).toContain('amphora: A (CC BY 4.0)');
    expect(line).toContain('pine: B (CC0 1.0)');
    expect(line).not.toContain('bowl');
  });
  it('opens near shops deep, with a frame, a counter and wares from the kit', () => {
    let counters = 0, pots = 0, shops = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const h = buildHouse({ polygon: [[0, 0], [12, 0], [12, 14], [0, 14]], front: [6, 0], floors: 4, roof: 'gable', type: 'insula', shops: true, seed, shared: [] }, 0, [], undefined, { detail: 1 });
      shops += h.openings.filter((o) => o.kind === 'taberna').length;
      counters += h.fittings;
      pots += (h.pieces.amphora.length + h.pieces.dolium.length + h.pieces.bowl.length) / 19;
      const far = buildHouse({ polygon: [[0, 0], [12, 0], [12, 14], [0, 14]], front: [6, 0], floors: 4, roof: 'gable', type: 'insula', shops: true, seed, shared: [] }, 0, []);
      expect(far.pieces.amphora.length).toBe(0);
      expect(far.windows).toBe(h.windows);
    }
    expect(shops).toBeGreaterThan(80);
    expect(counters).toBeGreaterThan(shops);      // frames and counters
    expect(pots).toBeGreaterThan(shops * 0.8);
  });
  it('builds the garden court the plan asks for, with columns', () => {
    const lot = { polygon: [[0, 0], [14, 0], [14, 12], [0, 12]], front: [7, 0], floors: 2, roof: 'hip', type: 'domus', seed: 5, shared: [], court: 'peristyle' };
    expect(buildHouse(lot, 0, []).features).toContain('peristyle');
    // a lot that does not fill its rectangle gets a plain roof, whatever was asked
    const skew = { ...lot, polygon: [[0, 0], [14, 0], [14, 12], [7, 12], [0, 4]] };
    expect(buildHouse(skew, 0, []).features).not.toContain('peristyle');
  });
});
