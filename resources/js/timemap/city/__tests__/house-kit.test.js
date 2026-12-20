import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { buildHouse, seeded } from '../house-kit.js';
import { buildStreetScene } from '../street-scene.js';
import { sunDir, SUN } from '../palette.js';
import { buildTreeGeometry } from '../trees.js';

const lot = (over = {}) => ({
  id: 'a', polygon: [[0, 0], [8, 0], [8, 16], [0, 16], [0, 0]], floors: 3, roof: 'gable', shops: true,
  seed: 42, front: [4, 0], shared: [1, 3], ...over,
});

describe('house kit', () => {
  it('is deterministic for a seed', () => {
    const a = buildHouse(lot(), 10, [0.2, 0, 0.5, 0]);
    const b = buildHouse(lot(), 10, [0.2, 0, 0.5, 0]);
    expect(Array.from(a.positions)).toEqual(Array.from(b.positions));
    expect(Array.from(a.colors)).toEqual(Array.from(b.colors));
    const c = buildHouse(lot({ seed: 43 }), 10, []);
    expect(Array.from(c.colors)).not.toEqual(Array.from(a.colors));
  });

  it('stays under 120 triangles for every roof type and 5 floors', () => {
    for (const roof of ['gable', 'hip', 'lean']) {
      for (const floors of [2, 5]) {
        for (const shared of [[], [1, 3]]) {
          const h = buildHouse(lot({ roof, floors, shared }), 0, []);
          expect(h.triangles).toBeGreaterThan(0);
          expect(h.triangles).toBeLessThan(120);
          expect(h.positions.length).toBe(h.triangles * 9);
          expect(h.normals.length).toBe(h.positions.length);
          expect(h.heights.length).toBe(h.triangles * 3);
        }
      }
    }
  });

  it('puts no ink on shared edges', () => {
    // and no ink on them
    const h = buildHouse(lot(), 0, []);
    for (const e of h.edges) {
      const onParty = (e[0] === 0 && e[3] === 0) || (e[0] === 8 && e[3] === 8);
      if (e[6] === 'eave' || e[6] === 'side') expect(onParty).toBe(false);
    }
  });

  it('paints the street wall in front of the wall and classes the edges', () => {
    const h = buildHouse(lot(), 0, [0, 0, 0, 0]);
    const classes = new Set(h.edges.map((e) => e[6]));
    expect(classes.has('eave')).toBe(true);
    expect(classes.has('ridge')).toBe(true);
    // painted quads have z slightly < 0 (street at z = 0, outward is -z)
    let painted = 0;
    for (let i = 0; i < h.positions.length; i += 3) if (h.positions[i + 2] < -0.01 && h.positions[i + 2] > -0.1) painted++;
    expect(painted).toBeGreaterThan(0);
  });

  it('reaches 1.5 m below the ground and the eave sits floors x 3.2 above it', () => {
    const h = buildHouse(lot({ floors: 4 }), 20, []);
    let min = Infinity;
    for (let i = 1; i < h.positions.length; i += 3) min = Math.min(min, h.positions[i]);
    expect(min).toBeCloseTo(18.5, 3);
    const eave = h.edges.find((e) => e[6] === 'eave');
    expect(eave[1]).toBeCloseTo(20 + 4 * 3.2, 5);
  });

  it('survives a skewed open ring', () => {
    const h = buildHouse({ polygon: [[0, 0], [7, 1], [6, 15], [-1, 14]], floors: 2, roof: 'hip', seed: 1, front: [3, 0.5] }, 0, undefined);
    expect(h.triangles).toBeLessThan(120);
    expect(Number.isFinite(h.positions[0])).toBe(true);
  });
});

describe('palette and trees', () => {
  it('puts the sun north-west', () => {
    const d = sunDir(SUN);
    expect(d.x).toBeLessThan(0);
    expect(d.z).toBeLessThan(0);
    expect(d.y).toBeCloseTo(Math.sin((50 * Math.PI) / 180), 5);
    expect(d.length()).toBeCloseTo(1, 5);
  });
  it('trees stay between 30 and 80 triangles a variant', () => {
    for (const s of ['pine', 'cypress']) {
      const { triangles } = buildTreeGeometry(s);
      expect(triangles).toBeGreaterThanOrEqual(30);
      expect(triangles).toBeLessThanOrEqual(80);
    }
  });
});

describe('street scene', () => {
  const data = {
    origin: [12.4935, 41.8857],
    lots: [0, 1, 2].map((i) => {
      const lng = 12.4935 + i * 0.0001;
      return {
        id: `l${i}`, floors: 2 + i, roof: ['gable', 'hip', 'lean'][i], shops: i === 0, seed: 100 + i,
        polygon: [[lng, 41.8857], [lng + 0.0001, 41.8857], [lng + 0.0001, 41.8859], [lng, 41.8859]],
        front: [lng + 0.00005, 41.8857], shared: i === 0 ? [1] : [1, 3],
      };
    }),
    wall_shade: { l0: [0.5, 0, 0, 0] },
    trees: [
      { lng: 12.4937, lat: 41.8855, species: 'pine', height_m: 14, variant: 1 },
      { lng: 12.4938, lat: 41.8855, species: 'cypress', height_m: 12, variant: 2 },
      { lng: 12.4939, lat: 41.8855, species: 'cypress', height_m: 9, variant: 0 },
    ],
  };
  it('builds one house mesh, one ink mesh and two tree meshes', () => {
    const g = buildStreetScene(data, (lng, lat) => 30 + (lat - 41.8857) * 1000);
    expect(g).toBeInstanceOf(THREE.Group);
    expect(g.children.length).toBe(4);
    expect(g.userData.stats.drawCalls).toBe(4);
    expect(g.userData.stats.triangles).toBeGreaterThan(30);
    for (const k of ['uCenterW', 'uPx', 'uResolution', 'uFade']) expect(g.userData.uniforms[k]).toBeDefined();
    const ink = g.getObjectByName('ink');
    expect(ink.geometry.instanceCount).toBeGreaterThan(5);
    // every child shares the same uniform objects
    expect(ink.material.uniforms.uPx).toBe(g.userData.uniforms.uPx);
    expect(g.getObjectByName('houses').material.uniforms.uFade).toBe(g.userData.uniforms.uFade);
    expect(g.userData.baseElevation).toBe(30);
    g.userData.dispose();
  });
  it('is empty-safe', () => {
    const g = buildStreetScene({ origin: [0, 0], lots: [] });
    expect(g.children.length).toBe(0);
  });
});
