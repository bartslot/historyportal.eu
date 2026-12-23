import * as THREE from 'three';
import { createWashMaterial, createCityUniforms, MAT, RUV_Q } from './wash-material.js';
import { createInkMesh } from './ink-lines.js';
import { STONE, PLASTER, BRICK, ROOF, OPENING_DEEP, INK_WEIGHTS } from './palette.js';
import { buildHouse, seeded, SKIRT } from './house-kit.js';
import { tombFootprint, mapLocal } from './no-overlap.js';

// The monuments of the Via Appia (plan.json `tombs`, scripts/city/appia.py; Bart 12-22: "via appia"): the named tombs at
// their places and the generic ones that line the road, built by code in the houses' wash and pen. Forms: tower (a
// shaft on a plinth under a cornice, flat or pyramid topped), aedicula (a small temple on a podium, tiled gable roof),
// altar (a block under a cornice), drum (a round drum, on a square base or not, under a frieze, with an earth cone or a
// low cap), tumulus (an earth mound on a stone ring), pyramid, facade (the Scipios' columned front on its podium), villa
// (house-kit's hall), site (the Baths of Caracalla being built: brick-faced walls standing half high, no vaults or roofs).
// They stand in chunks of CHUNK_M, each one mesh and one ink: a chunk is drawn only while the eye is within TOMB_SHOW_M of one
// of its tombs, so the town's views (the hero) draw none of them.

/** A chunk of tombs is drawn while the eye is within this many metres of one of its tombs (the haze has them by then). */
export const TOMB_SHOW_M = 750;
/** ...and built (its mesh and ink) once the eye is within this much more of one of them. */
export const BUILD_AHEAD_M = 450;
const CHUNK_M = 400;
const EARTH = '#cfc79a', EARTH_SHADE = '#b7b07f';
const TUFA = '#e3d3b2', PEPERINO = '#d8d2c4';   // the grey-brown volcanic stones of the Campagna, under the wash
const MARBLE = '#fbf6ec';                        // Luna and Pentelic marble, a shade whiter than the travertine (STONE)
/** A named tomb's facing (plan.json `face`, `frieze`, from scripts/city/rome_lanciani_trace.py): what it was faced in by AD 210.
 *  The generic tombs (and a named one whose facing is lost with it) draw theirs from their own random stream. */
const FACES = { travertine: STONE, marble: MARBLE, brick: BRICK, peperino: PEPERINO, tufa: TUFA, plaster: PLASTER[0] };

function builder() {
  const pos = [], nor = [], col = [], hgt = [], mat = [], ruv = [], ink = [];
  let tris = 0, g0 = 0;
  const C = (hex) => new THREE.Color(hex);
  const tri = (a, b, c, hint, colour, m = MAT.stone, uv = null) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0) { [b, c] = [c, b]; n = n.map((x) => -x); if (uv) uv = [uv[0], uv[2], uv[1]]; }
    const l = Math.hypot(...n);
    if (l < 1e-9) return;
    [a, b, c].forEach((p, k) => {
      pos.push(...p); nor.push(n[0] / l, n[1] / l, n[2] / l); col.push(colour.r, colour.g, colour.b);
      hgt.push(Math.max(0, p[1] - g0)); mat.push(m); ruv.push(uv ? uv[k][0] : 0, uv ? uv[k][1] : 0);
    });
    tris++;
  };
  const line = (a, b, w) => ink.push([a[0], a[1], a[2], b[0], b[1], b[2], w]);
  const mid = (ring) => ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]);
  /** A prism on a ring [x, z] from y0 to y1: walls and its top; pen on its top edges and (few corners) its corners. */
  const prism = (ring, y0, y1, colour, o = {}) => {
    const [mx, mz] = mid(ring), n = ring.length, m = o.mat ?? MAT.stone;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], out = [(a[0] + b[0]) / 2 - mx, 0, (a[1] + b[1]) / 2 - mz];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), s = colour;
      tri([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], out, s, m, [[0, 0], [len, 0], [len, y1 - y0]]);
      tri([a[0], y0, a[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], out, s, m, [[0, 0], [len, y1 - y0], [0, y1 - y0]]);
      if (o.ink !== false) {
        line([a[0], y1, a[1]], [b[0], y1, b[1]], o.top ?? INK_WEIGHTS.side);
        if (n <= 8 && o.corners !== false) line([a[0], Math.max(y0, o.ground ?? y0), a[1]], [a[0], y1, a[1]], INK_WEIGHTS.corner);
        if (o.ground !== undefined && o.ground > y0) line([a[0], o.ground, a[1]], [b[0], o.ground, b[1]], INK_WEIGHTS.corner);   // its foot on the ground
      }
    }
    if (o.cap !== false) for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      tri([mx, y1, mz], [a[0], y1, a[1]], [b[0], y1, b[1]], [0, 1, 0], o.capColour ?? colour, m);
    }
  };
  /** A pyramid (or a cone) over a ring from y0 to the apex at y1. */
  const spire = (ring, y0, y1, colour, o = {}) => {
    const [mx, mz] = mid(ring), n = ring.length, apex = [mx, y1, mz];
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      tri([a[0], y0, a[1]], [b[0], y0, b[1]], apex, [(a[0] + b[0]) / 2 - mx, 0.3, (a[1] + b[1]) / 2 - mz], colour, o.mat ?? MAT.stone);
      if (n <= 8 && o.ink !== false) line([a[0], y0, a[1]], apex, INK_WEIGHTS.ridge);
    }
  };
  const circle = (cx, cz, r, n = 20) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cz + r * Math.sin((i / n) * 2 * Math.PI)]);
  /** A ring grown out (or in) by d metres about its middle, for a cornice or a plinth. */
  const grow = (ring, d) => {
    const [mx, mz] = mid(ring);
    return ring.map(([x, z]) => { const l = Math.hypot(x - mx, z - mz) || 1; return [x + ((x - mx) / l) * d * 1.414, z + ((z - mz) / l) * d * 1.414]; });
  };
  const setGround = (y) => { g0 = y; };
  const house = (h) => {
    for (let i = 0; i < h.triangles * 3; i++) {
      pos.push(h.positions[i * 3], h.positions[i * 3 + 1], h.positions[i * 3 + 2]);
      nor.push(h.normals[i * 3], h.normals[i * 3 + 1], h.normals[i * 3 + 2]);
      col.push(h.colors[i * 3], h.colors[i * 3 + 1], h.colors[i * 3 + 2]);
      hgt.push(h.heights[i]); mat.push(h.mats[i]); ruv.push(h.ruvs[i * 2], h.ruvs[i * 2 + 1]);
    }
    tris += h.triangles;
    for (const e of h.edges) line(e.slice(0, 3), e.slice(3, 6), INK_WEIGHTS[e[6]] ?? INK_WEIGHTS.side);
  };
  const finish = () => {
    const g = new THREE.BufferGeometry();
    const n = tris * 3, shade = new Float32Array(n), r = new Int16Array(n * 2);
    for (let i = 0; i < n * 2; i++) r[i] = Math.max(-32767, Math.min(32767, Math.round(ruv[i] * RUV_Q)));
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('height', new THREE.BufferAttribute(new Float32Array(hgt), 1));
    g.setAttribute('shade', new THREE.BufferAttribute(shade, 1));
    g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(mat), 1));
    g.setAttribute('ruv', new THREE.BufferAttribute(r, 2));
    g.computeBoundingSphere();
    g.userData.triangles = tris;
    return { geometry: g, ink, triangles: tris };
  };
  return { tri, line, prism, spire, circle, grow, setGround, house, finish, C, count: () => tris };
}

/**
 * Add one tomb to a builder. ring: its footprint (tombFootprint), y: its ground (the lowest along its outline).
 * @param {ReturnType<typeof builder>} B
 */
function addTomb(B, t, ring, y, rand) {
  const H = t.height_m ?? 6, C = B.C, foot = y - SKIRT;
  B.setGround(y);
  const stone = C(STONE).multiplyScalar(0.95 + 0.06 * rand()), plaster = C(PLASTER[Math.floor(rand() * PLASTER.length)]);
  const brick = C(BRICK).multiplyScalar(0.94 + 0.08 * rand()), roof = C(ROOF[Math.floor(rand() * ROOF.length)]);
  const r0 = rand();
  const drawn = t.form === 'site' ? brick : r0 < 0.35 ? brick : r0 < 0.6 ? C(TUFA).multiplyScalar(0.96 + 0.06 * rand()) : r0 < 0.8 ? stone : r0 < 0.9 ? C(PEPERINO) : plaster;
  const face = FACES[t.face] ? (t.face === 'brick' ? brick : C(FACES[t.face])) : drawn;
  const frieze = FACES[t.frieze] ? C(FACES[t.frieze]) : stone;
  const [cx, cz] = ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]);
  const b = ((t.rot ?? 0) * Math.PI) / 180, ux = Math.sin(b), uz = -Math.cos(b), vx = -uz, vz = ux;
  const rect = (w, d, ox = 0, oz = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [cx + ux * (ox + (w * a) / 2) + vx * (oz + (d * c) / 2), cz + uz * (ox + (w * a) / 2) + vz * (oz + (d * c) / 2)]);
  const w = t.size?.[0] ?? 5, d = t.size?.[1] ?? w;
  switch (t.form) {
    case 'tower': {
      const plinth = Math.min(1.2, H * 0.12), corn = 0.45;
      B.prism(B.grow(ring, 0.25), foot, y + plinth, stone, { ground: y });
      B.prism(ring, y + plinth, y + H - corn, face, { ground: y + plinth });
      B.prism(B.grow(ring, 0.3), y + H - corn, y + H, stone, { corners: false });
      if (t.top === 'pyramid') B.spire(B.grow(ring, 0.1), y + H, y + H + w * 0.7, stone);
      break;
    }
    case 'pyramid': {
      B.prism(B.grow(ring, 0.2), foot, y + 1.0, stone, { ground: y });
      B.spire(ring, y + 1.0, y + H, rand() < 0.5 ? C(PEPERINO) : stone);
      break;
    }
    case 'altar': {
      B.prism(B.grow(ring, 0.2), foot, y + 0.5, stone, { ground: y });
      B.prism(ring, y + 0.5, y + H - 0.35, face, { ground: y + 0.5 });
      B.prism(B.grow(ring, 0.22), y + H - 0.35, y + H, stone, { corners: false });
      // the bolsters at its ends
      for (const s of [-1, 1]) {
        const p = [cx + (ux * s * (w / 2 - 0.3)), cz + (uz * s * (w / 2 - 0.3))];
        B.prism(B.circle(p[0], p[1], 0.28, 8), y + H, y + H + 0.32, stone, { ink: false });
      }
      break;
    }
    case 'aedicula': {
      const pod = Math.min(1.6, H * 0.25), eave = y + H * 0.72;
      B.prism(B.grow(ring, 0.15), foot, y + pod, stone, { ground: y });
      B.prism(ring, y + pod, eave, face, { ground: y + pod });
      // a tiled gable roof, its ridge along the depth (the front faces the road)
      const r = B.grow(ring, 0.25), ridgeY = eave + Math.min(w, d) * 0.28;
      const m0 = [(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2], m1 = [(r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2];
      const R0 = [m0[0], ridgeY, m0[1]], R1 = [m1[0], ridgeY, m1[1]];
      const P = r.map(([x, z]) => [x, eave, z]);
      const slope = Math.hypot(w / 2, ridgeY - eave);
      B.tri(P[0], P[3], R1, [cx - m0[0] + (P[0][0] - m0[0]), 1, 0], roof, MAT.roof, [[0, 0], [d, 0], [d, slope]]);
      B.tri(P[0], R1, R0, [P[0][0] - m0[0], 1, P[0][2] - m0[1]], roof, MAT.roof, [[0, 0], [d, slope], [0, slope]]);
      B.tri(P[1], P[2], R1, [P[1][0] - m0[0], 1, P[1][2] - m0[1]], roof, MAT.roof, [[0, 0], [d, 0], [d, slope]]);
      B.tri(P[1], R1, R0, [P[1][0] - m0[0], 1, P[1][2] - m0[1]], roof, MAT.roof, [[0, 0], [d, slope], [0, slope]]);
      // the pediments
      B.tri(P[0], P[1], R0, [m0[0] - m1[0], 0, m0[1] - m1[1]], stone);
      B.tri(P[3], P[2], R1, [m1[0] - m0[0], 0, m1[1] - m0[1]], stone);
      for (const [a, c] of [[P[0], R0], [R0, P[1]], [P[3], R1], [R1, P[2]], [R0, R1], [P[0], P[3]], [P[1], P[2]]]) B.line(a, c, INK_WEIGHTS.eave * 0.8);
      break;
    }
    case 'drum':
    case 'tumulus': {
      const R = (t.size?.[0] ?? 10) / 2;
      let y1 = y;
      if (t.base) {
        y1 = y + (t.base_h ?? 2);
        B.prism(ring, foot, y1, FACES[t.face] && t.face !== 'brick' ? face : stone, { ground: y });
      }
      const n = R > 8 ? 28 : 18;
      if (t.form === 'tumulus') {
        B.prism(B.circle(cx, cz, R, n), t.base ? y1 : foot, y1 + 1.4, FACES[t.face] ? face : stone, { corners: false, cap: false, ground: y });
        B.spire(B.circle(cx, cz, R * 0.97, n), y1 + 1.4, y + H, C(EARTH), { ink: false, mat: MAT.plaster });
        break;
      }
      const top = y1 + (H - (t.cone ? 0 : 0.6)) * (t.base ? 0.85 : 1);
      B.prism(B.circle(cx, cz, R, n), t.base ? y1 : foot, top - 1.2, face, { corners: false, ground: y });
      B.prism(B.circle(cx, cz, R * 1.025, n), top - 1.2, top, frieze, { corners: false });     // the frieze
      if (t.cone) B.spire(B.circle(cx, cz, R * 0.95, n), top, top + t.cone, C(EARTH_SHADE), { ink: false, mat: MAT.plaster });
      else B.spire(B.circle(cx, cz, R, n), top, top + R * 0.25, stone, { ink: false });
      break;
    }
    case 'facade': {
      // the hill the tomb is cut into, and its columned front on a podium towards the road
      B.prism(ring, foot, y + H * 0.55, C(EARTH), { ink: false, mat: MAT.plaster, ground: y });
      const front = rect(w * 0.8, 1.4, 0, -d / 2 + 0.7);
      B.prism(front, foot, y + 2.2, stone, { ground: y });
      B.prism(B.grow(front, -0.05), y + 2.2, y + H, plaster, { ground: y + 2.2 });
      for (let k = -2; k <= 2; k++) {
        const p = [cx + ux * k * w * 0.16 + vx * (-d / 2 - 0.05), cz + uz * k * w * 0.16 + vz * (-d / 2 - 0.05)];
        B.line([p[0], y + 2.2, p[1]], [p[0], y + H - 0.4, p[1]], INK_WEIGHTS.corner);     // the half columns
      }
      break;
    }
    case 'villa': {
      const lot = { id: t.id, polygon: ring, floors: Math.max(1, Math.round(H / 4.5)), roof: 'hip', type: 'warehouse', monument: true, shops: false, seed: 4099 + (t.id?.length ?? 0) * 31 };
      B.house(buildHouse(lot, y, null, seeded(lot.seed), { detail: 0 }));
      break;
    }
    case 'site': {
      // the walls of the main block, brick-faced concrete, standing to a ragged half height; cross walls of its halls
      const seg = (a, c, h0, h1, thick) => {
        const L = Math.hypot(c[0] - a[0], c[1] - a[1]), k = Math.max(1, Math.round(L / 14));
        for (let i = 0; i < k; i++) {
          const p = [a[0] + ((c[0] - a[0]) * i) / k, a[1] + ((c[1] - a[1]) * i) / k], q = [a[0] + ((c[0] - a[0]) * (i + 1)) / k, a[1] + ((c[1] - a[1]) * (i + 1)) / k];
          const dx = (q[0] - p[0]) / (L / k), dz = (q[1] - p[1]) / (L / k), nx = -dz * thick / 2, nz = dx * thick / 2;
          const h = h0 + (h1 - h0) * rand();
          B.prism([[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]], foot, y + h, brick, { ground: y, corners: rand() < 0.5 });
        }
      };
      const at = (a, c) => [cx + ux * a + vx * c, cz + uz * a + vz * c];
      const W = w / 2, D = d / 2;
      seg(at(-W, -D), at(W, -D), H * 0.5, H, 3.0);
      seg(at(W, -D), at(W, D), H * 0.5, H, 3.0);
      seg(at(W, D), at(-W, D), H * 0.5, H, 3.0);
      seg(at(-W, D), at(-W, -D), H * 0.5, H, 3.0);
      for (const a of [-0.62, -0.3, 0, 0.3, 0.62]) seg(at(a * W, -D + 2), at(a * W, D - 2), H * 0.25, H * 0.8, 2.2);
      seg(at(-W + 2, -0.2 * D), at(W - 2, -0.2 * D), H * 0.2, H * 0.6, 2.2);
      // a timber crane over it
      const c0 = at(0.15 * W, 0.1 * D);
      B.prism(B.circle(c0[0], c0[1], 0.35, 4), foot, y + H * 1.7, C('#8a6a4a'), { ink: false });
      B.line([c0[0], y + H * 1.7, c0[1]], [c0[0] + ux * 12, y + H * 1.25, c0[1] + uz * 12], INK_WEIGHTS.side);
      B.line([c0[0], y, c0[1]], [c0[0], y + H * 1.7, c0[1]], INK_WEIGHTS.corner);
      break;
    }
    default:
      B.prism(ring, foot, y + H, face, { ground: y });
  }
  // a dark slot on the road side of a tower or an altar: the inscription's panel
  if ((t.form === 'tower' || t.form === 'altar') && w > 3) {
    const o = -d / 2 - 0.04, pw = Math.min(w * 0.45, 2.2), ph = Math.min(1.1, H * 0.18), py = y + H * 0.55;
    const p = (a, yy) => [cx + ux * a + vx * o, yy, cz + uz * a + vz * o];
    B.tri(p(-pw / 2, py), p(pw / 2, py), p(pw / 2, py + ph), [vx * -1, 0, vz * -1], C(OPENING_DEEP).lerp(C(STONE), 0.55));
    B.tri(p(-pw / 2, py), p(pw / 2, py + ph), p(-pw / 2, py + ph), [vx * -1, 0, vz * -1], C(OPENING_DEEP).lerp(C(STONE), 0.55));
  }
}

/**
 * The tombs of the road, in chunks, as a group for the street scene.
 * Drawn where the map's ground has them (no-overlap.js mapLocal), not by the plan's flat metres, which put the third mile
 * 22 m off its ground.
 * @param {Array<object>} tombs plan.json `tombs`
 * @param {number[]} origin plan.json origin [lng, lat]
 * @param {(lng:number, lat:number) => number} groundAt metres
 * @param {number} base the scene's base height (its y 0)
 * @param {ReturnType<typeof createCityUniforms>} [uniforms]
 * @returns {THREE.Group} userData: {count, triangles(): the triangles of the chunks that show, footprints}
 */
export function buildTombs(tombs, origin, groundAt, base, uniforms = createCityUniforms()) {
  const steps = buildTombsSteps(tombs, origin, groundAt, base, uniforms);
  let r;
  do r = steps.next(); while (!r.done);
  return r.value;
}

/** buildTombs in steps (a yield every few dozen tombs), for the street scene built between the frames. */
export function* buildTombsSteps(tombs, origin, groundAt, base, uniforms = createCityUniforms()) {
  const { to: local, from: toLngLat } = mapLocal(origin);
  const group = new THREE.Group();
  group.name = 'tombs';
  const chunks = new Map(), footprints = [];
  for (const t of tombs ?? []) {
    const ring = tombFootprint(t, local);
    const y = Math.min(...ring.map((p) => groundAt(...toLngLat(p)))) - base;
    const [x, z] = local(t.center);
    const key = `${Math.floor(x / CHUNK_M)},${Math.floor(z / CHUNK_M)}`;
    if (!chunks.has(key)) chunks.set(key, []);
    chunks.get(key).push([t, ring, y]);
    footprints.push({ id: t.id, footprint: ring, y });
    if (footprints.length % 48 === 0) yield;
  }
  const material = createWashMaterial(uniforms);
  const parts = [];
  // A chunk's mesh and ink are built only once the eye comes within BUILD_AHEAD_M of it, one chunk per frame at most
  // (Bart 12-23, zooming in 13 % slower with the road: its 681 tombs were built in one step of 100-250 ms on the way in,
  // though the town's views draw none of them)
  const build = (part) => {
    const B = builder();
    for (const [t, ring, y] of part.userData.list) addTomb(B, t, ring, y, seeded(7717 + Number(String(t.id).replace(/\D/g, '') || 1) * 13));
    const { geometry, ink, triangles } = B.finish();
    const key = part.userData.key;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `tombs-wash-${key}`;
    part.add(mesh);
    if (ink.length) { const lines = createInkMesh(ink, uniforms); lines.name = `tombs-ink-${key}`; part.add(lines); }
    Object.assign(part.userData, { built: true, triangles, edges: ink.length });
  };
  for (const [key, list] of chunks) {
    const part = new THREE.Group();
    part.name = `tombs-${key}`;
    part.visible = false;
    part.userData = { key, list, spots: list.map(([t]) => local(t.center)), built: false, triangles: 0, edges: 0 };
    parts.push(part);
    group.add(part);
  }
  const within = (p, e, r) => p.userData.spots.some(([x, z]) => Math.hypot(x - e.x, z - e.z) < r);
  // shown by the eye's distance (the Baths of Caracalla, 200 m across, count from their middle: 1.1 km from the hero's eye) (uniforms.uEye, the group's metres), when the scene's matrices are brought up to date for a frame
  const show = () => {
    const e = uniforms.uEye.value;
    let next = null, nextShown = false;
    for (const p of parts) {
      const near = within(p, e, TOMB_SHOW_M);
      if (!p.userData.built && (near || within(p, e, TOMB_SHOW_M + BUILD_AHEAD_M)) && (!next || (near && !nextShown))) { next = p; nextShown = near; }
      p.visible = near && p.userData.built;
    }
    if (next) { build(next); next.visible = nextShown; }
  };
  const update = group.updateMatrixWorld.bind(group);
  group.updateMatrixWorld = (force) => { show(); update(force); };
  yield;
  show();
  group.userData = {
    count: (tombs ?? []).length,
    footprints,
    /** For checks: each tomb's outline on the map [lng, lat], its ground (y, the scene's metres) and its wall foot. */
    grounds: () => footprints.map((f) => ({ id: f.id, ground: f.footprint.map((q) => toLngLat(q)), y: f.y, foot: f.y - SKIRT })),
    show,
    /** Every chunk built now (checks, tests); the map builds them as the eye comes near. */
    buildAll: () => { for (const p of parts) if (!p.userData.built) build(p); },
    built: () => parts.filter((p) => p.userData.built).length,
    triangles: () => parts.reduce((s, p) => s + (p.visible ? p.userData.triangles : 0), 0),
  };
  return group;
}
