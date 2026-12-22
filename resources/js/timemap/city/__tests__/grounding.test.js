// Step 14 (Bart 12-21: "the map needs work. there are some houses in mid air"): every wall reaches the ground round
// its house, on a slope and where the map drapes coarser (lower) ground than the heights the houses were set on.
import { describe, it, expect } from 'vitest';
import { buildStreetScene, outlinePoints } from '../street-scene.js';
import { buildFarRoofs } from '../far-roofs.js';
import { SKIRT, PODIUM_MAX, DEEP_MAX, clampFeet } from '../house-kit.js';

const LAT0 = 41.8857, LNG0 = 12.4935;
const KX = 111320 * Math.cos((LAT0 * Math.PI) / 180), KY = 110574;
// a hill falling 1 m in 5 to the north, and across, so no house stands level
const ground = (lng, lat) => 40 - (lat - LAT0) * KY * 0.2 + (lng - LNG0) * KX * 0.08;

const data = {
  origin: [LNG0, LAT0],
  lots: [0, 1, 2, 3].map((i) => {
    const lng = LNG0 + i * 0.00012;
    return {
      id: `l${i}`, floors: 2 + (i % 3), roof: ['gable', 'hip', 'lean', 'gable'][i], shops: i === 0, seed: 100 + i,
      polygon: [[lng, LAT0], [lng + 0.00012, LAT0], [lng + 0.00012, LAT0 + 0.0002], [lng, LAT0 + 0.0002]],
      // the door on the high side, as on the hills by the Colosseum (the lot runs 22 m down the slope behind it)
      front: [lng + 0.00006, LAT0],
      ...(i === 3 ? { court: 'peristyle', type: 'domus' } : {}),
    };
  }),
};

/** The lowest the ground gets along a lot's outline, in the scene's metres. */
const lowestAround = (lot, base, at = ground) => Math.min(...outlinePoints(lot.polygon, KX, KY, 1).map((p) => at(...p))) - base;

describe('houses stand on the ground round them (step 14)', () => {
  it('walls reach the lowest ground along the outline, not 1.5 m under the door', () => {
    const g = buildStreetScene(data, ground);
    const base = g.userData.baseElevation;
    const { lots } = g.userData.grounds();
    for (const l of lots) {
      const src = data.lots.find((d) => d.id === l.id);
      const lo = lowestAround(src, base);
      // the door is 4 m and more over the back of the lot: a 1.5 m skirt left the back walls in the air
      expect(l.y - lo).toBeGreaterThan(SKIRT + 1);
      expect(l.foot).toBeLessThanOrEqual(lo + 1e-6);
    }
    // and the drawn walls go that far down
    const pos = g.getObjectByName('houses').geometry.getAttribute('position');
    let minY = Infinity;
    for (let i = 0; i < pos.count; i++) minY = Math.min(minY, pos.getY(i));
    expect(minY).toBeLessThanOrEqual(Math.min(...data.lots.map((d) => lowestAround(d, base))) + 1e-6);
  });

  it('with lowAt, the walls reach on down to the coarser ground, as a deep foot the wash can lift back', () => {
    const coarse = (lng, lat) => ground(lng, lat) - 6;   // the map drapes the hill 6 m lower here from a coarser tile
    const g = buildStreetScene(data, ground, { lowAt: coarse });
    const base = g.userData.baseElevation;
    const { lots } = g.userData.grounds();
    for (const l of lots) {
      const src = data.lots.find((d) => d.id === l.id);
      expect(l.deep).toBeGreaterThan(5.9);
      expect(l.foot - l.deep).toBeLessThanOrEqual(lowestAround(src, base, coarse) + 1e-6);
    }
    // the deep part of a wall carries a negative height: lifted by it (uDeep 0) it is back at the plain foot
    const geo = g.getObjectByName('houses').geometry;
    const pos = geo.getAttribute('position'), hgt = geo.getAttribute('height');
    const plainFeet = new Set(lots.map((l) => l.foot.toFixed(3)));
    let deepVerts = 0;
    for (let i = 0; i < pos.count; i++) {
      if (hgt.getX(i) >= 0) continue;
      deepVerts++;
      expect(plainFeet.has((pos.getY(i) - hgt.getX(i)).toFixed(3))).toBe(true);
    }
    expect(deepVerts).toBeGreaterThan(0);
    // without lowAt nothing is deep
    const flat = buildStreetScene(data, ground).getObjectByName('houses').geometry.getAttribute('height');
    for (let i = 0; i < flat.count; i++) expect(flat.getX(i)).toBeGreaterThanOrEqual(0);
  });

  it('the roofs beyond the plan reach the lowest ground round each block, and the coarser ground below it', () => {
    const centres = [];
    for (let x = 0; x <= 400; x += 40) for (let z = 0; z <= 300; z += 40) centres.push([x, z]);
    const slope = (x, z) => 0.2 * z - 0.1 * x;           // relative to the scene's base, as street-scene.js passes it
    const lowY = (x, z) => slope(x, z) - 4 - 3 * Math.sin(x / 40);
    const blocks = buildFarRoofs(centres, slope, { lowY });
    expect(blocks.length).toBeGreaterThan(500);
    for (const b of blocks) {
      const ys = [], xs = [], zs = [];
      for (let i = 0; i < b.positions.length; i += 3) { xs.push(b.positions[i]); ys.push(b.positions[i + 1]); zs.push(b.positions[i + 2]); }
      const minY = Math.min(...ys);
      const corners = b.corners;
      const lo = Math.min(...corners.map(([x, z]) => slope(x, z)));
      expect(b.foot).toBeLessThanOrEqual(lo + 1e-6);
      expect(minY).toBeLessThanOrEqual(Math.min(...corners.map(([x, z]) => lowY(x, z)), lowY(b.cx, b.cz)) + 1e-6);
    }
  });

  // step 15 (Bart 12-21, "we still have the tower houses"): one misread pixel put a spot of ground 256 m low, and the walls
  // reaching the lowest ground round a house ran 226 m down from its door
  it('a ground height 256 m off never makes a tower: podium and deep feet are cut to PODIUM_MAX and DEEP_MAX', () => {
    expect(clampFeet(4, 30)).toEqual({ podium: 4, deep: 30 });
    expect(clampFeet(226, 300)).toEqual({ podium: PODIUM_MAX, deep: DEEP_MAX });
    expect(clampFeet(NaN, -3)).toEqual({ podium: 0, deep: 0 });
    // a hole of 256 m at one corner of lot l1, in the fine heights and in the coarse ones
    const hole = (at) => (lng, lat) => (Math.abs(lng - (LNG0 + 0.00024)) < 1e-6 && Math.abs(lat - LAT0) < 1e-6 ? at(lng, lat) - 256 : at(lng, lat));
    const g = buildStreetScene(data, hole(ground), { lowAt: hole((lng, lat) => ground(lng, lat) - 6) });
    for (const l of g.userData.grounds().lots) {
      expect(l.y - l.foot).toBeLessThanOrEqual(SKIRT + PODIUM_MAX + 1e-6);
      expect(l.deep).toBeLessThanOrEqual(DEEP_MAX);
    }
    const pos = g.getObjectByName('houses').geometry.getAttribute('position');
    let minY = Infinity;
    for (let i = 0; i < pos.count; i++) minY = Math.min(minY, pos.getY(i));
    expect(minY).toBeGreaterThan(-(SKIRT + PODIUM_MAX + DEEP_MAX) - 30);
    // the roofs beyond the plan the same
    const centres = [];
    for (let x = 0; x <= 400; x += 40) for (let z = 0; z <= 300; z += 40) centres.push([x, z]);
    const blocks = buildFarRoofs(centres, (x, z) => (Math.abs(x - 500) < 40 ? -256 : 0), { lowY: () => -400 });
    expect(blocks.length).toBeGreaterThan(100);
    for (const b of blocks) {
      expect(b.g - b.foot).toBeLessThanOrEqual(SKIRT + PODIUM_MAX + 1e-6);
      expect(b.deep).toBeLessThanOrEqual(DEEP_MAX);
    }
  });
});
