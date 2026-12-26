import { describe, it, expect } from 'vitest';
import { buildHouse, WINDOW_RECESS, SHUTTER_SHARE } from '../house-kit.js';
import { eaveUnitGeometry, imbrexGeometry, antefixGeometry, eaveUnitCount, slopeFrame, placeEaveUnits, placeImbrexRun } from '../pieces/roofs.js';
import { boxGeometry, placeShutter, placeBalcony, SHUTTER } from '../pieces/facades.js';
import { RECORD, createPiecePool } from '../pieces/geometry.js';
import { MAT, TILE_W, fadeRanges, HAZE_M, INK_FADE_M, createWashMaterial, createCityUniforms } from '../wash-material.js';
import { buildTreeGeometry, createTreeMeshes } from '../trees.js';
import { createHorizonHills } from '../horizon.js';

const lot = (over = {}) => ({
  id: 'a', polygon: [[0, 0], [11, 0], [11, 14], [0, 14]], floors: 4, roof: 'gable', shops: true,
  seed: 42, front: [5.5, 0], shared: [1, 3], type: 'insula', ...over,
});
const wall = { len: 10, dir: [1, 0, 0], out: [0, 0, -1], at: (s, y, o = 0) => [s, y, -o] };
const colour = { r: 1, g: 0.5, b: 0.25 };

describe('kit pieces', () => {
  it('stay inside their triangle budgets and carry the wash attributes', () => {
    const budget = [[eaveUnitGeometry(), 24], [imbrexGeometry(), 16], [antefixGeometry(), 40], [boxGeometry(), 12]];
    for (const [g, max] of budget) {
      expect(g.userData.triangles).toBeGreaterThan(5);
      expect(g.userData.triangles).toBeLessThanOrEqual(max);
      for (const a of ['position', 'normal', 'color', 'height', 'mat', 'ruv']) expect(g.attributes[a].count).toBe(g.userData.triangles * 3);
    }
    expect(imbrexGeometry().attributes.mat.array[0]).toBe(MAT.cover);
    expect(boxGeometry().attributes.mat.array[0]).toBe(MAT.timber);
  });

  it('centres eave units on the eave, one tile apart, under the roof field', () => {
    expect(eaveUnitCount(0.3)).toBe(0);
    const N = 2 * Math.floor((3 - 0.16) / TILE_W) + 1;            // a 6 m eave: odd, centred, ends clear of the corners
    expect(eaveUnitCount(6)).toBe(N);
    expect(N * TILE_W).toBeLessThan(6);
    const out = [], ante = [];
    const a = [0, 10, 0], b = [6, 10, 0], ridge = [3, 11, 3];
    expect(placeEaveUnits(out, a, b, ridge, colour, ante)).toBe(N);
    expect(out.length).toBe(N * RECORD);
    expect(ante.length).toBe(N * RECORD);
    const xs = Array.from({ length: N }, (_, i) => out[i * RECORD + 12]);
    expect(xs[(N - 1) / 2]).toBeCloseTo(3, 6);                     // the middle unit on the middle of the eave
    expect(xs[1] - xs[0]).toBeCloseTo(TILE_W, 6);
    // the field's tile crowns (uv.x a whole number of tiles) lie under the units
    const fr = slopeFrame(a, b, ridge);
    for (const x of xs) { const k = fr.uv([x, 10, 0])[0] / TILE_W; expect(Math.abs(k - Math.round(k))).toBeLessThan(1e-6); }
    // the unit points down the slope and out: its z axis leaves the roof on the eave side
    expect(out[10]).toBeLessThan(0);
    expect(out[9]).toBeLessThan(0);
    expect(fr.uv(ridge)[1]).toBeCloseTo(Math.hypot(1, 3), 6);      // metres up the slope
  });

  it('stretches one run of cover tiles along a ridge', () => {
    const out = [];
    placeImbrexRun(out, [0, 5, 0], [8, 5, 0], colour, 0.13);
    expect(out.length).toBe(RECORD);
    expect(Math.hypot(out[8], out[9], out[10])).toBeCloseTo(8 + 1.6 * 0.13, 6);   // z axis: the run, past both ends by 0.8 r (step 10: closed junctions)
    expect(Math.hypot(out[0], out[1], out[2])).toBeCloseTo(0.13, 6); // radius
    expect(out[5]).toBeGreaterThan(0);                               // round side up
    placeImbrexRun(out, [0, 5, 0], [0.1, 5, 0], colour);
    expect(out.length).toBe(RECORD);                                 // too short: none
  });

  it('hangs a shutter leaf on the jamb at its hinge angle', () => {
    for (const [angle, outwards] of [[0, 0], [90, SHUTTER.w / 2], [165, SHUTTER.w / 2 * Math.sin((165 * Math.PI) / 180)]]) {
      const out = [];
      const lines = placeShutter(out, wall, 5, 3, 0.36, 1, angle, colour);
      expect(out.length).toBe(RECORD);
      expect(lines.length).toBe(5);                                  // two battens and three board joints
      expect(-out[14]).toBeCloseTo(0.03 + outwards, 5);              // centre: metres out of the wall
      expect(Math.hypot(out[4], out[5], out[6])).toBeCloseTo(SHUTTER.h, 6);
    }
    const shut = [], open = [];
    placeShutter(shut, wall, 5, 3, 0.36, 1, 0, colour);
    placeShutter(open, wall, 5, 3, 0.36, 1, 165, colour);
    expect(shut[12]).toBeLessThan(5.36);                             // shut: over the window
    expect(open[12]).toBeGreaterThan(5.36);                          // open: on the wall beside it
  });

  it('builds a balcony of about twenty boxes with an X brace per panel', () => {
    const out = [];
    const lines = placeBalcony(out, wall, 3, 6, 4, 0.95, 0.95, colour, colour);
    const n = out.length / RECORD;
    expect(n).toBeGreaterThanOrEqual(18);
    expect(n).toBeLessThanOrEqual(30);
    expect(lines.length).toBe(4);                                    // two panels, two diagonals each
    for (let i = 0; i < n; i++) {
      expect(out[i * RECORD + 12]).toBeGreaterThan(2.7);
      expect(out[i * RECORD + 12]).toBeLessThan(6.3);
      expect(-out[i * RECORD + 14]).toBeLessThan(1.1);
    }
  });

  it('fills a pool and grows it', () => {
    const pool = createPiecePool(boxGeometry(), createWashMaterial(), 'box', 2);
    const recs = [];
    for (let i = 0; i < 5; i++) recs.push(...Array.from({ length: 16 }, (_, k) => (k % 5 === 0 ? 1 : 0)), 1, 0.5, 0.25);
    pool.fill([recs.slice(0, RECORD * 2), recs.slice(RECORD * 2)]);
    expect(pool.count).toBe(5);
    expect(pool.triangles()).toBe(60);
    expect(pool.mesh.instanceColor.array[1]).toBeCloseTo(0.5, 6);
    pool.fill([]);
    expect(pool.count).toBe(0);
    expect(pool.mesh.visible).toBe(false);
  });
});

describe('house detail levels', () => {
  it('builds the same house far and near: same roof, same choices, more wall', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const far = buildHouse(lot({ seed }), 0, []);
      const near = buildHouse(lot({ seed }), 0, [], undefined, { detail: 1 });
      expect(near.features).toEqual(far.features);
      expect(near.windows).toBe(far.windows);
      expect(near.shutters).toBe(far.shutters);
      expect(near.triangles).toBeGreaterThanOrEqual(far.triangles);
      // the roof is the same surface in both (round 4: near, its long edges are split so they can sag)
      const roof = (h) => {
        let area = 0;
        for (let v = 0; v < h.mats.length; v += 3) {
          if (h.mats[v] !== MAT.roof) continue;
          const [ax, , az, bx, , bz, cx, , cz] = h.positions.slice(v * 3, v * 3 + 9);
          area += Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2;
        }
        return area;
      };
      expect(Math.abs(roof(near) / roof(far) - 1)).toBeLessThan(0.01);
      expect(Object.values(far.pieces).every((p) => p.length === 0)).toBe(true);
      expect(near.pieces.eave.length).toBeGreaterThan(0);
      expect(near.pieces.imbrex.length).toBeGreaterThan(0);
      expect(buildHouse(lot({ seed }), 0, [], undefined, { detail: 1, eaves: false }).pieces.eave.length).toBe(0);
    }
  });

  it('marks roofs for the tile field, in metres from the eave, and painted windows 0..1, nothing else', () => {
    const h = buildHouse(lot({ shared: [] }), 0, []);
    let roofs = 0;
    for (let i = 0; i < h.mats.length; i++) {
      const [u, v] = [h.ruvs[i * 2], h.ruvs[i * 2 + 1]];
      if (h.mats[i] === MAT.roof) {
        roofs++;
        expect(v).toBeGreaterThanOrEqual(-1e-4);
        expect(v).toBeLessThan(12);
        expect(Math.abs(u)).toBeLessThan(12);
        expect(h.normals[i * 3 + 1]).toBeGreaterThan(0.9);       // a roof slope
      } else if (h.mats[i] === MAT.window) {
        // step 7: a painted window carries 0..1 across and up it (the wash paints its frame from that)
        expect(u >= 0 && u <= 1 && v >= 0 && v <= 1).toBe(true);
      } else if ((h.mats[i] === MAT.plaster || h.mats[i] === MAT.stone) && Math.abs(h.normals[i * 3 + 1]) < 0.3) {
        // look/wash: an upright wall carries metres from its face's left end and to its right end (wash-look.js wallRuv)
        expect((u === 0 && v === 0) || (u >= -1e-6 && v >= -1e-6 && u + v > 0.04)).toBe(true);
      } else if (h.mats[i] === MAT.band) {
        // look army 2: the wall under an eave: metres along it, and metres under the eave (the wash hatches the shadow by that)
        expect(u >= 0 && v >= 0 && v < 1.01).toBe(true);
      } else if (h.mats[i] === MAT.timber || h.mats[i] === MAT.cloth) {
        // look army 3: boards and cloth: metres along the grain and across it, or down the cloth (piece-look.js)
        expect(u >= 0 && v >= 0 && u < 500 && v < 500).toBe(true);
      } else expect(u === 0 && v === 0).toBe(true);
    }
    expect(roofs).toBeGreaterThanOrEqual(12);
    // awnings are not roof: no stripes on them
    for (let seed = 1; seed < 60; seed++) {
      const a = buildHouse(lot({ seed }), 0, []);
      if (!a.features.includes('awning')) continue;
      for (let i = 0; i < a.mats.length; i++) if (a.mats[i] === MAT.roof) expect(a.positions[i * 3 + 1]).toBeGreaterThan(4 * 3.2 - 0.3);
    }
  });

  it('cuts near windows into the wall as recesses and gives them sills and shutters', () => {
    let windows = 0, shutters = 0, balconies = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const h = buildHouse(lot({ seed, shared: [] }), 0, [], undefined, { detail: 1 });
      windows += h.windows; shutters += h.shutters;
      // vertices on the street wall's recess plane (z = +WINDOW_RECESS inside the lot, the street wall is z = 0)
      let deep = 0;
      for (let i = 0; i < h.positions.length; i += 3) if (Math.abs(h.positions[i + 2] - WINDOW_RECESS) < 1e-5 && h.positions[i + 1] > 4) deep++;
      const onStreet = h.edges.filter((e) => e[6] === 'fine' && Math.abs(e[2] + 0.02) < 1e-6 && Math.abs(e[5] + 0.02) < 1e-6).length / 4;
      expect(deep).toBeGreaterThanOrEqual(onStreet * 6);
      const boxes = h.pieces.box.length / RECORD - h.fittings;   // shop frames and counters are counted apart
      const balcony = h.features.includes('balcony');
      balconies += balcony ? 1 : 0;
      // a sill under every street window, a box per shutter leaf that is hung (side walls beyond the eave ring stay bare)
      expect(h.sills).toBeGreaterThan(0);
      expect(h.leaves).toBeLessThanOrEqual(h.shutters);
      expect(boxes).toBeGreaterThanOrEqual(h.sills + h.leaves + (balcony ? 18 : 0));
      expect(boxes).toBeLessThanOrEqual(h.sills + h.leaves + (balcony ? 60 : 0));   // step 8: a long shop front may carry two
      for (const v of h.positions) if (!Number.isFinite(v)) throw new Error('not finite');
      for (const v of h.pieces.box) if (!Number.isFinite(v)) throw new Error('not finite');
    }
    expect(windows).toBeGreaterThan(300);
    // each shuttered window has one or two leaves: 45% of windows, 1.6 leaves on average
    expect(shutters / windows).toBeGreaterThan(SHUTTER_SHARE * 1.6 * 0.75);
    expect(shutters / windows).toBeLessThan(SHUTTER_SHARE * 1.6 * 1.25);
    expect(balconies).toBeGreaterThan(8);
  });

  it('gives a domus antefixes over the street and no other type', () => {
    const d = buildHouse(lot({ type: 'domus', floors: 2, polygon: [[0, 0], [12, 0], [12, 24], [0, 24]], front: [6, 0], shared: [] }), 0, [], undefined, { detail: 1 });
    expect(d.pieces.antefix.length / RECORD).toBeGreaterThan(8);
    expect(buildHouse(lot({ shared: [] }), 0, [], undefined, { detail: 1 }).pieces.antefix.length).toBe(0);
  });
});

describe('haze, trees, horizon', () => {
  it('fades in metres close in and with the camera far out', () => {
    const hero = fadeRanges(119);
    expect(hero.haze).toEqual(HAZE_M);
    expect(hero.ink).toEqual(INK_FADE_M);
    expect(hero.ink[1]).toBeGreaterThan(535);        // ink still there at the Colosseum, 535 m from the hero eye
    expect(hero.haze[0]).toBeGreaterThanOrEqual(400);
    const map = fadeRanges(3500);
    expect(map.haze[0]).toBeGreaterThan(3500);       // a far map view: the town is never inside the haze
    expect(map.ink[0]).toBeGreaterThan(3500);
  });
  it('hides near houses only in the far material', () => {
    const u = createCityUniforms();
    expect(createWashMaterial(u, { hideNear: true }).defines.HIDE_NEAR).toBeDefined();
    expect(createWashMaterial(u).defines.HIDE_NEAR).toBeUndefined();
  });
  it('submits one crown per tree', () => {
    const one = buildTreeGeometry('pine', 1), all = buildTreeGeometry('pine');
    expect(one.geometry.attributes.position.count).toBe(all.geometry.attributes.position.count / 3);
    expect(one.geometry.attributes.vid).toBeUndefined();
    const { meshes, triangles } = createTreeMeshes([
      { x: 0, y: 0, z: 0, species: 'pine', height_m: 12, variant: 0 }, { x: 5, y: 0, z: 0, species: 'pine', height_m: 12, variant: 0 },
      { x: 9, y: 0, z: 0, species: 'cypress', height_m: 10, variant: 2 },
    ]);
    expect(meshes.length).toBe(2);
    expect(meshes[0].count).toBe(2);
    expect(triangles).toBe(2 * buildTreeGeometry('pine', 0).triangles + buildTreeGeometry('cypress', 2).triangles);
  });
  it('draws the hills as one strip', () => {
    const h = createHorizonHills();
    expect(h.geometry.index.count).toBe(6);
    expect(h.material.depthWrite).toBe(false);
    expect(h.renderOrder).toBeLessThan(0);
  });
});
