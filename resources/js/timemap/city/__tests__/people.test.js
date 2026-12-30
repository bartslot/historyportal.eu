import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import catalogue from '../../landmarks.json';
import { DRESS, PATTERNS, beastLooks, looksOf } from '../dress.js';
import { FADE_S, FAR_M, KINDS, MOST, bodyNormals, goOver, inView, peopleOf, placesOf, shareAt, whereIs } from '../people.js';

const root = resolve(import.meta.dirname, '../../../../../public/map-cities');
const index = JSON.parse(readFileSync(resolve(root, 'people/people.json'), 'utf8'));
const raw = gunzipSync(readFileSync(resolve(root, 'people/people.bin')));
const bin = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
const cities = catalogue.cities.filter((c) => c.id !== 'rome' && c.plan);
const clipsOf = (k) => (k.beast ? 2 : index.clips);
// how much of their height is left: the sixth way to stand stoops, the eleventh and twelfth sit, the last leans on both hands
const tall = (f) => ({ 5: 0.6, 10: 0.68, 11: 0.68, 12: 0.8 }[Math.floor(f / index.frames) - index.walks] ?? 0.9), sits = (f) => tall(f) === 0.68;
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

describe('the bodies', () => {
  it('have their joints saved for every frame, inside the body they belong to: the flat figures are drawn by them', () => {
    const many = index.joints.length, frames = index.frames * index.clips;
    for (const k of Object.values(index.kinds).filter((b) => !b.beast)) {
      const at = new Int16Array(raw.buffer.slice(raw.byteOffset + k.joints, raw.byteOffset + k.joints + many * frames * 6));
      for (let f = 0; f < frames; f++) {
        const y = (n) => at[(f * many + index.joints.indexOf(n)) * 3 + 1] * index.unit_m;
        expect(y('Head')).toBeLessThan(k.height_m);
        expect(y('Hips')).toBeGreaterThan((sits(f) ? 0.27 : 0.4) * k.height_m);
        if (sits(f)) expect(y('Hips')).toBeLessThan(0.4 * k.height_m);
        expect(Math.min(y('LeftFoot'), y('RightFoot'))).toBeLessThan(0.2);
      }
    }
  });
  it.each(Object.entries(index.kinds))('%s stands on the ground at its own height in every frame', (_, k) => {
    const frames = index.frames * clipsOf(k), pos = placesOf(bin, k, frames), slot = new Uint8Array(bin, k.slot, k.verts);
    for (let f = 0; f < frames; f++) {
      let low = 9, high = -9;
      for (let v = 0; v < k.verts; v++) if (slot[v] === 0) { const y = pos[(f * k.verts + v) * 3 + 1] * index.unit_m; low = Math.min(low, y); high = Math.max(high, y); }
      expect(Math.abs(low)).toBeLessThan(0.03);
      expect(high).toBeGreaterThan(k.height_m * (k.beast ? 0.9 : tall(f)));
      expect(high).toBeLessThan(k.height_m * (k.beast ? 1.12 : 1.06));
    }
    for (const [at, n] of [[k.tri, k.near], [k.far_tri, k.far]]) expect(Math.max(...new Uint16Array(bin, at, n * 3))).toBeLessThan(k.verts);
  });
  it('close their round: the last frame leads into the first', () => {
    for (const k of Object.values(index.kinds)) {
      const n = k.verts * 3, pos = placesOf(bin, k, index.frames * clipsOf(k));
      const gap = (a, b) => { let m = 0; for (let i = 0; i < n; i++) m += Math.abs(pos[a * n + i] - pos[b * n + i]); return m / n; };
      for (let c = 0; c < index.frames * clipsOf(k); c += index.frames) {
        const steps = Array.from({ length: index.frames - 1 }, (_, i) => gap(c + i, c + i + 1));
        expect(gap(c + index.frames - 1, c)).toBeLessThan(Math.max(...steps) * 1.6 + 4);   // 2 mm: a horse that hardly stirs
      }
    }
  });
  it('have outward normals', () => {
    const k = index.kinds.short, pos = placesOf(bin, k, index.frames * index.clips), n = bodyNormals(pos, new Uint16Array(bin, k.tri, k.near * 3), k.verts, 1);
    let out = 0, all = 0;
    for (let v = 0; v < k.verts; v++) { const x = pos[v * 3], z = pos[v * 3 + 2]; if (Math.hypot(x, z) < 300) continue; all++; if (x * (n[v * 4] - 127.5) + z * (n[v * 4 + 2] - 127.5) > 0) out++; }
    expect(out / all).toBeGreaterThan(0.75);
  });
});

describe.each(cities.map((c) => [c.id]))('%s', (id) => {
  const walks = JSON.parse(readFileSync(resolve(root, id, 'walks.json'), 'utf8'));
  it('has its own dress, for bodies and things that are there', () => {
    expect(DRESS[id].people.reduce((s, p) => s + p.share, 0)).toBe(100);
    for (const p of DRESS[id].people) { expect(index.kinds[p.body]).toBeTruthy(); for (const w of Object.keys(p.wear ?? {})) expect(index.slots).toContain(w); }
    const looks = looksOf(id, seeded(7), 96, index.parts, index.slots);
    expect(looks).toHaveLength(96);
    for (const l of looks) { expect(l.colours.every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true); expect(l.worn & 1).toBe(1); expect(l.pattern).toBeLessThan(PATTERNS.length); expect(l.trim).toMatch(/^#[0-9a-f]{6}$/); }
    for (const p of DRESS[id].people) for (const k of Object.keys(p.pattern ?? {})) expect(PATTERNS).toContain(k);
  });
  it('has its market, each thing with a look of its own, and nobody inside it', () => {
    const looks = [...looksOf(id, seeded(7), 96, index.parts, index.slots), ...beastLooks(id, seeded(5), index.parts, index.slots)];
    for (const l of looks) expect(index.kinds[l.body]).toBeTruthy();
    const people = peopleOf(walks, looks, seeded(3), undefined, undefined, index.walks, index.clips), things = people.filter((p) => p.beast);
    expect(things).toHaveLength(walks.things.length / 4 + walks.walks.reduce((n, w) => n + (w.b?.length ?? 0) / 2, 0));
    for (const p of things) { expect(looks[p.look].kind).toBe(p.beast); expect(KINDS).toContain(p.beast); }
    for (const p of people) if (!p.beast) expect(looks[p.look].kind).toBeUndefined();
    const stalls = things.filter((p) => p.beast === 'stall');
    expect(stalls.length).toBeGreaterThan(25);
    // one is not the next: how its cloth hangs, how wide it is and how it leans (BOOTH)
    for (const s of stalls) expect(s.turn >= 0 && s.turn < 16).toBe(true);
    expect(new Set(stalls.map((s) => s.turn * 2 + s.mirror)).size).toBeGreaterThan(9);
    for (const p of things) if (p.beast !== 'stall') expect(p.turn).toBeUndefined();
    for (const s of stalls) for (const o of stalls) if (o !== s && Math.hypot(o.x - s.x, o.z - s.z) < 5) expect(o.look).not.toBe(s.look);
    for (const s of stalls) for (const p of people) {
      if (p.round || p.beast) continue;
      const x = p.x - s.x, z = p.z - s.z, side = x * Math.cos(s.way) - z * Math.sin(s.way), ahead = x * Math.sin(s.way) + z * Math.cos(s.way);
      expect(Math.abs(side) < 0.95 && ahead > -0.5 && ahead < 0.7).toBe(false);
    }
  });
  it('has knots of people that do different things, and walkers who go together', () => {
    expect(walks.acts).toHaveLength(walks.stands.length / 3);
    // stooping came last: a town whose walks were made before it has the five others
    expect(new Set(walks.acts).size).toBeGreaterThanOrEqual(5);
    expect(Math.max(...walks.acts)).toBeLessThan(index.clips - index.walks);
    let together = 0, all = 0;       // somebody else within two steps, beside them or, in a narrow lane, behind
    for (const { n, f } of [...walks.walks, ...walks.decks]) {
      expect(f).toHaveLength(n * 2);
      for (let a = 0; a < n; a++) { all++; if (Array.from({ length: n }, (_, b) => b).some((b) => b !== a && Math.hypot(f[a * 2] - f[b * 2], f[a * 2 + 1] - f[b * 2 + 1]) < 17)) together++; }
    }
    expect(together / all).toBeGreaterThan(0.4);
    expect(together / all).toBeLessThan(0.9);
    const people = peopleOf(walks, looksOf(id, seeded(7), 96, index.parts, index.slots), seeded(3), undefined, undefined, index.walks, index.clips);
    people.forEach((p, i) => { if (i) expect(p.look).not.toBe(people[i - 1].look); expect(p.clip).toBeLessThan(index.clips); });
    expect(new Set(people.filter((p) => !p.round).map((p) => p.clip)).size).toBeGreaterThanOrEqual(8);      // and four more that people.js puts among them
  });
  it('has nobody with an arm up before a hood or a veil', () => {
    const looks = looksOf(id, seeded(7), 96, index.parts, index.slots), people = peopleOf(walks, looks, seeded(3), undefined, undefined, index.walks, index.clips);
    expect(people.filter((p) => looks[p.look].covered && [3, 6].includes(p.clip - index.walks))).toEqual([]);
  });
  it('has hardly anybody who looks like the one beside them', () => {
    const looks = looksOf(id, seeded(7), 96, index.parts, index.slots), people = peopleOf(walks, looks, seeded(3), undefined, undefined, index.walks, index.clips).filter((p) => !p.round);
    let twins = 0, pairs = 0;
    people.forEach((p, i) => { for (const o of people.slice(0, i)) if (Math.hypot(p.x - o.x, p.z - o.z) < 8) { pairs++; if (p.look === o.look) twins++; } });
    expect(twins / Math.max(1, pairs)).toBeLessThan(0.005);
  });
  it('has people who go round their walks without a jump', () => {
    const looks = looksOf(id, seeded(7), 96, index.parts, index.slots), people = peopleOf(walks, looks, seeded(3), undefined, undefined, index.walks, index.clips);
    expect(people.length).toBeGreaterThan(300);
    const a = [0, 0, 0, 0], b = [0, 0, 0, 0];
    for (const p of people.filter((_, i) => i % 9 === 0)) for (const t of [0, 33.3, 171]) {
      whereIs(p, t, a); whereIs(p, t + 0.1, b);
      expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeLessThan(0.2);   // the one on the outside of a pair steps out in a turn
      expect(a.every(Number.isFinite)).toBe(true);
    }
  });
});

it('ships on the water have a crew, on their decks', () => {
  const cities = JSON.parse(readFileSync(resolve(root, '../../resources/js/timemap/landmarks.json'), 'utf8')).cities;
  for (const { id, ships = [] } of cities) {
    const { aboard = [], ...walks } = JSON.parse(readFileSync(resolve(root, id, 'walks.json'), 'utf8'));
    const afloat = ships.filter((s) => !s.dry).length;
    expect(aboard.length, id).toBeGreaterThanOrEqual(Math.floor(afloat * 0.4));
    expect(aboard.length, id).toBeLessThanOrEqual(afloat);
    if (!aboard.length) continue;
    const looks = looksOf(id, seeded(7), 96, index.parts, index.slots);
    const men = peopleOf({ walks: [], stands: [], aboard }, looks, seeded(3), () => 2, undefined, index.walks, index.clips);
    expect(men).toHaveLength(aboard.reduce((n, o) => n + o.m.length / 5, 0));
    for (const p of men) { expect(p.y).toBeGreaterThan(2); expect(p.y).toBeLessThan(6.2); }
    expect(walks.stands.length).toBeGreaterThan(0);
  }
});

it('those on a bridge walk on its deck', () => {
  let seen = 0;
  for (const id of Object.keys(DRESS)) {
    const [plan, walks] = ['plan', 'walks'].map((n) => JSON.parse(readFileSync(resolve(root, id, `${n}.json`), 'utf8')));
    const monuments = plan.landmarks.filter((l) => l.parts?.length && l.polygon?.length >= 3);   // the P1, P2 .. of street-scene.js
    for (const d of walks.decks) {
      const o = monuments[d.on].parts.find((q) => q.t === 'bridge');
      expect(o, `${id} ${monuments[d.on].name}`).toBeTruthy();
      expect(d.h).toHaveLength(d.p.length / 2);
      expect(Math.max(...d.h) / 100).toBeLessThanOrEqual(o.y + 0.01);
      seen++;
    }
  }
  expect(seen).toBeGreaterThan(20);
});

it('every town with people has a file to go by', () => {
  for (const id of Object.keys(DRESS)) expect(existsSync(resolve(root, id, 'walks.json')), id).toBe(true);
});

describe('the crowd in view', () => {
  const walks = JSON.parse(readFileSync(resolve(root, 'rome', 'walks.json'), 'utf8'));
  const looks = looksOf('rome', seeded(7), 96, index.parts, index.slots), people = peopleOf(walks, looks, seeded(3), undefined, undefined, index.walks, index.clips);
  it('comes nearest first and thins out down the street', () => {
    const seen = inView(people, [0, 0], 14, [-1, 0], 40);
    expect(seen.length).toBeGreaterThan(30);
    seen.forEach((o, i) => { if (i) expect(o.d).toBeGreaterThanOrEqual(seen[i - 1].d); expect(o.d).toBeLessThanOrEqual(FAR_M); expect(o.gone).toBe(false); });
    expect(shareAt(20)).toBe(1);
    expect(shareAt(300)).toBeLessThan(0.2);
  });
  it('leaves out who stands outside the picture', () => {
    // a picture that looks straight down on 40 by 40 metres round the origin
    const m = [1 / 20, 0, 0, 0, 0, 0, 0, 0, 0, 1 / 20, 0, 0, 0, 0, 0, 1], at = [0, 0, 0, 0];
    const all = inView(people, [-100, 0], 60, [1, 0], 40), seen = inView(people, [-100, 0], 60, [1, 0], 40, m);
    expect(seen.length).toBeLessThan(all.length);
    for (const { p } of seen) { whereIs(p, 40, at); expect(Math.max(Math.abs(at[0]), Math.abs(at[2]))).toBeLessThanOrEqual(23); }
    for (const { p } of all) { whereIs(p, 40, at); if (Math.max(Math.abs(at[0]), Math.abs(at[2])) < 20) expect(seen.some((o) => o.p === p)).toBe(true); }
  });
  it('nobody pops up or away: they go over in FADE_S, once begun to its end, and are kept a little past where they came in', () => {
    const p = {};
    expect(goOver(p, 1, 10)).toBe(0);
    expect(goOver(p, 1, 10 + FADE_S / 2)).toBeCloseTo(0.5);
    expect(goOver(p, 2, 10 + FADE_S * 0.75)).toBeCloseTo(0.75);      // a body now: first the one, then the other
    expect([p.was, p.lod]).toEqual([0, 1]);
    expect(goOver(p, 2, 10 + FADE_S * 1.01)).toBe(0);
    expect([p.was, p.lod]).toEqual([1, 2]);
    expect(goOver(p, 0, 20)).toBe(0);
    expect(goOver(p, 0, 20 + FADE_S * 1.01)).toBe(1);
    expect([p.was, p.lod]).toEqual([0, 0]);
    expect(goOver(p, 3, 30, true)).toBe(1);
    // one who stands: drawn at 100 m, still there a little further, then `gone` for as long as it has something of them to fade
    const one = { x: 0, y: 0, z: 0, way: 0, rare: 0.5 }, from = (d) => inView([one], [d, 0], 0, [-1, 0], 0);
    expect(from(109)).toHaveLength(1); expect(from(112)).toHaveLength(0);
    one.lod = 1;
    expect(from(112)[0].gone).toBe(false); expect(from(125)[0].gone).toBe(true);
    one.lod = 0; expect(from(125)).toHaveLength(0);
    // in the picture but too far: from there on they blend in like everybody, also who had been outside it
    one.away = true; from(125); expect(one.away).toBe(false);
  });
  it('stays under 150,000 triangles, line and shadow included', () => {
    const [near, light] = ['near', 'far'].map((k) => Math.max(...Object.values(index.kinds).map((b) => b[k])));
    expect(MOST.beasts).toBeLessThan(MOST.light);
    expect(MOST.near * (near * 2 + 2) + MOST.light * (light * 2 + 2) + MOST.flat * 4).toBeLessThan(150000);
  });
});

it('gives who carries a basket and who is a child, where walks.py says so', () => {
  const looks = looksOf('alexandria', seeded(7), 96, index.parts, index.slots);
  const walks = { walks: [{ n: 2, carry: 1, v: 1, f: [0, 0, 50, 0], p: [0, 0, 100, 0, 100, 100] }], stands: [0, 0, 0, 20, 0, 0, 40, 0, 0], acts: [4, 0, 4], who: [1, 1, 2, 2], things: [] };
  const people = peopleOf(walks, looks, seeded(3), undefined, undefined, index.walks, index.clips);
  expect(people.slice(0, 2).every((p) => looks[p.look].basket)).toBe(true);
  expect(people[3].size).toBeLessThan(0.85);
  expect(looks[people[4].look].basket).toBe(true);
});
