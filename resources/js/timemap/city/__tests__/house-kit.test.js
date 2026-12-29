import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { buildHouse, seeded, inferType, lotMetrics, TYPES, RECESS, OVERHANG, PITCH_MIN, PITCH_MAX, COURT_AREA } from '../house-kit.js';
import { buildStreetScene, VERTEX_BYTES, NEAR_STEP, NEAR_RADIUS, facingParts } from '../street-scene.js';
import { sunDir, SUN, INK_WEIGHTS } from '../palette.js';
import { buildTreeGeometry } from '../trees.js';
import { MAT } from '../wash-material.js';

const lot = (over = {}) => ({
  id: 'a', polygon: [[0, 0], [8, 0], [8, 16], [0, 16], [0, 0]], floors: 3, roof: 'gable', shops: true,
  seed: 42, front: [4, 0], shared: [1, 3], ...over,
});

describe('house kit', () => {
  it('is deterministic for a seed', () => {
    for (const type of TYPES) {
      const a = buildHouse(lot({ type }), 10, [0.2, 0, 0.5, 0]);
      const b = buildHouse(lot({ type }), 10, [0.2, 0, 0.5, 0]);
      expect(Array.from(a.positions)).toEqual(Array.from(b.positions));
      expect(Array.from(a.colors)).toEqual(Array.from(b.colors));
      expect(a.edges).toEqual(b.edges);
    }
    const a = buildHouse(lot(), 10, []);
    const c = buildHouse(lot({ seed: 43 }), 10, []);
    expect(Array.from(c.colors)).not.toEqual(Array.from(a.colors));
  });

  // Triangle caps per type, over many seeds, lot sizes, roofs and party-wall layouts.
  const CAPS = { insula: 340, shop: 190, domus: 290, warehouse: 110 };   // far houses, windows painted on every exposed wall
  const sizes = [[6, 9], [8, 16], [10, 12], [14, 22], [12, 30], [20, 22]];
  it.each(TYPES)('%s stays under its triangle cap and keeps its arrays in step', (type) => {
    let max = 0;
    for (let seed = 1; seed <= 40; seed++) {
      for (const [w, d] of sizes) {
        for (const roof of ['gable', 'hip', 'lean']) {
          for (const shared of [[], [1, 3], [1, 2, 3]]) {
            const floors = type === 'insula' ? 3 + (seed % 3) : 1 + (seed % 2);
            const h = buildHouse(lot({ type, roof, floors, shared, seed, shops: seed % 2 === 0, polygon: [[0, 0], [w, 0], [w, d], [0, d]], front: [w / 2, 0] }), 0, []);
            expect(h.type).toBe(type);
            expect(h.triangles).toBeGreaterThan(8);
            max = Math.max(max, h.triangles);
            expect(h.positions.length).toBe(h.triangles * 9);
            expect(h.normals.length).toBe(h.positions.length);
            expect(h.colors.length).toBe(h.positions.length);
            expect(h.heights.length).toBe(h.triangles * 3);
            expect(h.shades.length).toBe(h.triangles * 3);
            for (let i = 0; i < h.positions.length; i++) if (!Number.isFinite(h.positions[i])) throw new Error('not finite');
          }
        }
      }
    }
    expect(max).toBeLessThan(CAPS[type]);
  });

  it('infers a type when the lot carries none, and takes the one it is given', () => {
    const m = (w, d) => ({ area: w * d, width: w, depth: d });
    expect(inferType({ floors: 4 }, m(8, 16))).toBe('insula');
    expect(inferType({ floors: 2, shops: true }, m(8, 16))).toBe('shop');
    expect(inferType({ floors: 2, seed: 7 << 3 }, m(10, 16))).toBe('domus');
    expect(inferType({ floors: 2, seed: 1 << 3 }, m(10, 16))).toBe('warehouse');
    expect(inferType({ floors: 2, seed: 7 << 3 }, m(6, 8))).toBe('shop');
    expect(buildHouse(lot({ floors: 4 }), 0, []).type).toBe('insula');
    expect(buildHouse(lot({ floors: 4, type: 'domus' }), 0, []).type).toBe('domus');
    expect(buildHouse(lot({ type: 'castle' }), 0, []).type).toBe('insula');
    const lm = lotMetrics(lot());
    expect(lm.area).toBeCloseTo(128, 5);
    expect(lm.width).toBeCloseTo(8, 5);
    expect(lm.depth).toBeCloseTo(16, 5);
    expect(lm.street).toBe(0);
  });

  it('opens every taberna and door onto the street, as a real recess', () => {
    // a lot turned 30 degrees, street edge first, so nothing depends on the axes
    const c = Math.cos(0.52), s = Math.sin(0.52);
    const turn = ([x, z]) => [x * c - z * s + 40, x * s + z * c - 7];
    for (const type of TYPES) {
      for (let seed = 1; seed <= 12; seed++) {
        const l = lot({ type, seed, floors: type === 'insula' ? 4 : 2, polygon: [[0, 0], [12, 0], [12, 18], [0, 18]].map(turn), front: turn([6, -0.5]), shared: [1, 3] });
        const h = buildHouse(l, 5, []);
        expect(h.openings.length).toBeGreaterThan(0);
        const centre = turn([6, 9]), door = turn([6, 0]);
        for (const o of h.openings) {
          // outward: away from the lot's centre, along the street edge's normal
          const out = [door[0] - centre[0], door[1] - centre[1]];
          const len = Math.hypot(...out);
          expect((o.normal[0] * out[0] + o.normal[2] * out[1]) / len).toBeCloseTo(1, 5);
          // on the street edge: no distance along the normal from the door point
          expect(Math.abs((o.center[0] - door[0]) * o.normal[0] + (o.center[2] - door[1]) * o.normal[2])).toBeLessThan(1e-6);
          expect(o.width).toBeGreaterThan(0.8);
          expect(o.width).toBeLessThanOrEqual(3.0001);
          if (o.kind === 'taberna' && type === 'insula') expect(o.width).toBeGreaterThanOrEqual(2.4);
        }
        // the recess: vertices half a metre behind the street wall, inside the lot
        let deep = 0;
        const nrm = h.openings[0].normal;
        for (let i = 0; i < h.positions.length; i += 3) {
          const d = (h.positions[i] - door[0]) * nrm[0] + (h.positions[i + 2] - door[1]) * nrm[2];
          if (Math.abs(d + RECESS) < 1e-4 && h.positions[i + 1] <= 5 + 3.01) deep++;
        }
        expect(deep).toBeGreaterThanOrEqual(6);
        // a lintel line for each opening
        const lintels = h.edges.filter((e) => e[6] === 'corner' && Math.abs(e[1] - e[4]) < 1e-9);
        expect(lintels.length).toBeGreaterThanOrEqual(h.openings.length);
      }
    }
  });

  it('keeps roofs low: 15 to 22 degrees, never steeper', () => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const roof of ['gable', 'hip', 'lean']) {
        const h = buildHouse(lot({ seed, roof, shared: [] }), 0, []);
        for (let i = 0; i < h.normals.length; i += 9) {
          const ny = h.normals[i + 1];
          const roofY = Math.min(h.positions[i + 1], h.positions[i + 4], h.positions[i + 7]) > 3 * 3.2 - 0.3;   // not an awning
          if (roofY && ny > 0.3 && ny < 0.999) expect(ny).toBeGreaterThan(Math.cos((22.01 * Math.PI) / 180));
        }
      }
    }
    expect(Math.atan(PITCH_MIN) * 180 / Math.PI).toBeCloseTo(15, 5);
    expect(Math.atan(PITCH_MAX) * 180 / Math.PI).toBeCloseTo(22, 5);
    expect(OVERHANG).toBeGreaterThanOrEqual(0.4);
    expect(OVERHANG).toBeLessThanOrEqual(0.5);
  });

  it('puts no ink on shared edges', () => {
    for (const type of TYPES) {
      for (let seed = 1; seed <= 20; seed++) {
        const h = buildHouse(lot({ type, seed }), 0, []);
        for (const e of h.edges) {
          const onParty = (Math.abs(e[0]) < 1e-6 && Math.abs(e[3]) < 1e-6) || (Math.abs(e[0] - 8) < 1e-6 && Math.abs(e[3] - 8) < 1e-6);
          expect(onParty).toBe(false);
        }
      }
    }
  });

  it('classes the edges: an eave over the street, a ridge, lintels, and nothing unknown', () => {
    const h = buildHouse(lot(), 0, [0, 0, 0, 0]);
    const classes = new Set(h.edges.map((e) => e[6]));
    expect(classes.has('eave')).toBe(true);
    expect(classes.has('ridge')).toBe(true);
    expect(classes.has('corner')).toBe(true);
    for (const type of TYPES) for (const e of buildHouse(lot({ type, polygon: [[0, 0], [14, 0], [14, 26], [0, 26]], front: [7, 0], shared: [] }), 0, []).edges) expect(INK_WEIGHTS[e[6]]).toBeGreaterThan(0);
    // the street eave hangs over the street (z < 0), within the overhang (hand.js overK varies it a little, house by house)
    const eave = h.edges.find((e) => e[6] === 'eave');
    expect(-eave[2]).toBeGreaterThan(OVERHANG * 0.6);
    expect(-eave[2]).toBeLessThanOrEqual(OVERHANG * 1.12 + 1e-6);
  });

  it('reaches 1.5 m below the ground and the eave sits floors x 3.2 above it, up to a metre more', () => {
    const h = buildHouse(lot({ floors: 4 }), 20, []);
    let min = Infinity;
    for (let i = 1; i < h.positions.length; i += 3) min = Math.min(min, h.positions[i]);
    expect(min).toBeCloseTo(18.5, 3);
    const eave = h.edges.find((e) => e[6] === 'eave');
    expect(eave[1]).toBeLessThanOrEqual(20 + 4 * 3.2 + 0.95);     // round 4: each house stands a little taller than its floors; the overhang dips a little below the wall top
    expect(eave[1]).toBeGreaterThan(20 + 4 * 3.2 - 0.25);
  });

  it('gives a deep domus an atrium and a peristyle, a big insula a court, some insulae a balcony', () => {
    const big = { polygon: [[0, 0], [12, 0], [12, 24], [0, 24]], front: [6, 0], shared: [] };
    const d = buildHouse(lot({ type: 'domus', floors: 2, ...big }), 0, []);
    expect(d.features).toContain('atrium');
    expect(d.features).toContain('peristyle');
    expect(buildHouse(lot({ type: 'domus', floors: 2, polygon: [[0, 0], [9, 0], [9, 10], [0, 10]], front: [4.5, 0], shops: false }), 0, []).features).toEqual(['atrium']);
    expect(buildHouse(lot({ type: 'domus', floors: 2, polygon: [[0, 0], [10, 0], [10, 14], [0, 14]], front: [5, 0], shops: false }), 0, []).features).toEqual(['peristyle']);
    // the opening is real: no roof triangle covers the middle of the garden
    const covers = (h, x, z) => {
      for (let i = 0; i < h.positions.length; i += 9) {
        if (h.normals[i + 1] < 0.3 || h.positions[i + 1] < 3 || h.mats[i / 3] === MAT.foliage) continue;   // a tree in the garden is not a roof
        const [ax, az, bx, bz, cx, cz] = [h.positions[i], h.positions[i + 2], h.positions[i + 3], h.positions[i + 5], h.positions[i + 6], h.positions[i + 8]];
        const s1 = (bx - ax) * (z - az) - (bz - az) * (x - ax), s2 = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), s3 = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
        if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) return true;
      }
      return false;
    };
    expect(covers(d, 6, 17)).toBe(false);     // peristyle garden
    expect(covers(d, 6, 5.25)).toBe(false);   // atrium opening
    expect(covers(d, 2, 5)).toBe(true);
    const court = buildHouse(lot({ type: 'insula', floors: 4, polygon: [[0, 0], [20, 0], [20, 22], [0, 22]], front: [10, 0], shared: [] }), 0, []);
    expect(20 * 22).toBeGreaterThan(COURT_AREA);
    expect(court.features).toContain('court');
    expect(covers(court, 10, 11)).toBe(false);
    let balconies = 0, terraces = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const f = buildHouse(lot({ seed, floors: 4, polygon: [[0, 0], [11, 0], [11, 14], [0, 14]], front: [5.5, 0] }), 0, []).features;
      balconies += f.includes('balcony'); terraces += f.includes('terrace');
    }
    expect(balconies).toBeGreaterThan(100); expect(balconies).toBeLessThan(190);   // step 8: most shop-street insulae carry one
    expect(terraces).toBeGreaterThan(8); expect(terraces).toBeLessThan(60);
  });

  it('step 13: hands the ring only the fittings, eave units and ink that face the eye', () => {
    const h = buildHouse(lot({ type: 'insula', floors: 4, shared: [] }), 0, [], seeded(7), { detail: 1, eaves: true });
    expect(h.sides.length % 9).toBe(0);
    // from high over the street (in front of the street wall, z < 0) nearly all is kept; from far behind the back wall the
    // street wall's shutters, sills and ink go, and the eave units of the slope over the street
    const front = facingParts(h, [4, 60, -40]), back = facingParts(h, [4, 8, 200]);
    expect(front.pieces.box.length).toBeGreaterThan(back.pieces.box.length);
    expect(front.edges.length).toBeLessThan(h.edges.length);
    expect(back.edges.length).toBeLessThan(h.edges.length);   // (which of the two keeps more depends on the seed: the back's windows are dressed too)
    expect(back.pieces.eave.length).toBeLessThan(h.pieces.eave.length);
    expect(front.pieces.box.length % 19).toBe(0);
    expect(back.pieces.eave.length % 19).toBe(0);
  });

  it('step 13: a marked house carries its big balcony on the wall the plan names as well', () => {
    const base = lot({ type: 'insula', floors: 4, shared: [], balcony: 'big' });
    const one = buildHouse(base, 0, [], seeded(3), { detail: 1, eaves: true });
    const two = buildHouse({ ...base, balcony_at: [8.5, 8] }, 0, [], seeded(3), { detail: 1, eaves: true });
    expect(two.pieces.box.length).toBeGreaterThan(one.pieces.box.length);
  });

  it('survives a skewed open ring', () => {
    for (const type of [undefined, ...TYPES]) {
      const h = buildHouse({ polygon: [[0, 0], [7, 1], [6, 15], [-1, 14]], floors: 2, roof: 'hip', seed: 1, front: [3, 0.5], type }, 0, undefined);
      expect(h.triangles).toBeLessThan(260);
      expect(Number.isFinite(h.positions[0])).toBe(true);
    }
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
  it('builds one far house mesh, its ink, the piece pools and a tree mesh per crown', () => {
    const g = buildStreetScene(data, (lng, lat) => 30 + (lat - 41.8857) * 1000);
    expect(g).toBeInstanceOf(THREE.Group);
    const st = g.userData.stats();
    expect(st.drawCalls).toBe(2 + 3);                       // houses, ink, pine 1, cypress 0 and 2; empty pools draw nothing
    expect(st.triangles).toBeGreaterThan(30);
    expect(st.nearHouses).toBe(0);
    for (const k of ['uCenterW', 'uMPerW', 'uHaze', 'uInkFade', 'uPx', 'uResolution', 'uFade', 'uNearFlags']) expect(g.userData.uniforms[k]).toBeDefined();
    const ink = g.getObjectByName('ink');
    expect(ink.geometry.instanceCount).toBeGreaterThan(5);
    // every child shares the same uniform objects
    expect(ink.material.uniforms.uPx).toBe(g.userData.uniforms.uPx);
    expect(g.getObjectByName('houses').material.uniforms.uFade).toBe(g.userData.uniforms.uFade);
    expect(g.userData.baseElevation).toBe(30);
    // packed: 30 bytes a vertex, house index on every vertex and every edge
    const geo = g.getObjectByName('houses').geometry;
    expect(VERTEX_BYTES).toBe(32);
    expect(geo.attributes.hid.count).toBe(geo.attributes.position.count);
    expect(ink.geometry.attributes.aHid.count).toBe(ink.geometry.instanceCount);
    g.userData.dispose();
  });
  it('works the ring out again where the view comes to rest, however it flew in', () => {
    let ms = performance.now();
    const time = vi.spyOn(performance, 'now').mockImplementation(() => ms), g = buildStreetScene(data, () => 0);
    const at = (x) => g.userData.updateNear({ eye: [x, 0], forward: [0, -1], ahead: 5 });
    try {
      expect(at(10)).toBe(true);
      ms += 100; expect(at(25)).toBe(false);            // on its way
      expect(g.userData.nearPending).toBe(true);
      ms += 500; expect(at(25)).toBe(false);
      ms += 200; expect(at(25)).toBe(true);             // at rest
      ms += 900; expect(at(25)).toBe(false);            // and once is enough
      expect(g.userData.nearPending).toBe(false);
      ms += 900; expect(at(26)).toBe(false); ms += 900; expect(at(26)).toBe(false);   // a step aside is none
    } finally { time.mockRestore(); g.userData.dispose(); }
  });
  it('lets the pen lines of a house that gains its eave tiles come, and those it loses go; and its ridge tiles stay', () => {
    let ms = performance.now();
    const time = vi.spyOn(performance, 'now').mockImplementation(() => ms), g = buildStreetScene(data, () => 0), now = g.userData.uniforms.uNow;
    const at = (z) => g.userData.updateNear({ eye: [10, z], forward: [0, -1], ahead: 5, fade: 0.8 }), ink = () => g.getObjectByName('ink-near').geometry;
    const line = (geo, e) => [0, 1, 2].flatMap((k) => [geo.attributes.aStart.getComponent(e, k), geo.attributes.aEnd.getComponent(e, k)]).join();
    try {
      expect(at(85)).toBe(true);
      expect(g.userData.stats().pieces.eave).toBe(0);
      expect(ink().attributes.aSince).toBeUndefined();
      ms += 2000; at(85);
      const old = ink(), had = new Set(Array.from({ length: old.instanceCount }, (_, e) => line(old, e))), step = Math.ceil((85 - 25) / 15);
      for (let k = 1; k <= step; k++) { ms += 900; at(85 - (60 * k) / step); if (g.userData.stats().pieces.eave) break; }
      expect(g.userData.stats().pieces.eave).toBeGreaterThan(0);
      const geo = ink(), since = geo.attributes.aSince;
      let come = 0, go = 0;
      for (let e = 0; e < geo.instanceCount; e++) {
        const t = since.getX(e), was = had.has(line(geo, e));
        if (t > 0) { come++; expect(was).toBe(false); }
        if (t < 0) go++;
        if (t) expect(Math.abs(t)).toBeCloseTo(now.value, 1);
      }
      expect(come).toBeGreaterThan(5);
      expect(go).toBeGreaterThan(0);
      expect(geo.attributes.aHid.count).toBe(geo.instanceCount);
      const codes = (name) => { const p = g.getObjectByName(name), M = new THREE.Matrix4(), out = []; for (let q = 0; q < p.count; q++) { p.getMatrixAt(q, M); out.push(M.elements[15]); } return out; };
      expect(Math.max(...codes('roof.eave.unit')) - 2).toBeCloseTo(now.value, 1);      // the eave tiles come now
      for (const c of codes('roof.imbrex')) expect(c - 2).toBeLessThan(now.value - 0.8);   // the ridge has long been there
    } finally { time.mockRestore(); g.userData.dispose(); }
  });
  it('rebuilds the houses round the eye in detail and hides them in the far mesh', () => {
    const g = buildStreetScene(data, () => 0);
    const far = g.userData.stats();
    const flags = g.userData.uniforms.uNearFlags.value.image.data;
    expect(Array.from(flags)).toEqual([0, 0, 0]);
    expect(g.userData.updateNear({ eye: [10, 0], forward: [0, -1], ahead: 5 })).toBe(true);
    const near = g.userData.stats();
    expect(near.nearHouses).toBe(3);
    expect(Array.from(flags)).toEqual([255, 255, 255]);
    expect(near.pieces.eave).toBeGreaterThan(20);
    expect(near.pieces.imbrex).toBeGreaterThan(3);
    expect(near.pieces.box).toBeGreaterThan(0);
    expect(near.triangles).toBeGreaterThan(far.triangles);
    expect(g.getObjectByName('houses-near')).toBeTruthy();
    expect(g.getObjectByName('roof.eave.unit').count).toBe(near.pieces.eave);
    // a small move keeps the ring; a long one refills it; leaving switches it off
    expect(g.userData.updateNear({ eye: [10 + NEAR_STEP / 2, 0], forward: [0, -1], ahead: 5 })).toBe(false);
    expect(g.userData.updateNear({ eye: [10 + NEAR_RADIUS + 200, 0], forward: [0, -1], ahead: 5 })).toBe(true);
    expect(g.userData.stats().nearHouses).toBe(0);
    expect(Array.from(flags)).toEqual([0, 0, 0]);
    // far tiles outside the view are not submitted: a camera looking straight down at the houses sees them, one far off does not
    const look = (x, z) => new THREE.Matrix4().makePerspective(-1, 1, 1, -1, 1, 5000)
      .multiply(new THREE.Matrix4().lookAt(new THREE.Vector3(x, 200, z), new THREE.Vector3(x, 0, z), new THREE.Vector3(0, 0, -1)).setPosition(x, 200, z).invert());
    // step 13: with the eye 300 m off to the side along the ground, the houses are not submitted at all (houseCull)
    expect(g.userData.stats().farShown).toBe(0);
    g.userData.updateNear({ eye: [10, 0], forward: [0, -1], enabled: false });
    expect(g.userData.stats().farShown).toBe(far.farShown);
    g.userData.cull(look(12, -10));
    expect(g.userData.stats().tilesShown).toBe(g.userData.stats().tiles);
    g.userData.cull(look(5000, 5000));
    expect(g.userData.stats().tilesShown).toBe(0);
    expect(g.userData.stats().farShown).toBe(0);
    g.userData.cull(look(12, -10));
    g.userData.updateNear({ eye: [10, 0], forward: [0, -1], ahead: 5 });
    g.userData.updateNear({ eye: [10, 0], forward: [0, -1], enabled: false });
    expect(g.userData.stats().nearHouses).toBe(0);
    expect(g.getObjectByName('houses-near')).toBeUndefined();
    g.userData.dispose();
  });
  it('is empty-safe', () => {
    const g = buildStreetScene({ origin: [0, 0], lots: [] });
    expect(g.userData.stats().drawCalls).toBe(0);
    expect(g.userData.updateNear({ eye: [0, 0], forward: [0, -1] })).toBe(false);
  });
});
