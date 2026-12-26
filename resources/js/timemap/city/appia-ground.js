// The Via Appia on the ground (plan.json `appia`, scripts/city/appia.py; Bart 12-22: "via appia"): its carriageway of big
// polygonal basalt blocks (basoli) between kerbs, a footway each side, and the shadows of its tombs and trees (worked out
// here from plan.json `tombs` and the trees from appia.trees_from on; stored as polygons they were 200 KB). The town's
// streets are drawn by ground-style.js, which calls this.
import { tombFootprint } from './no-overlap.js';
import { planField } from './plan-field.js';
import { SHADOW_TINT, INK } from './palette.js';

/** The basalt of the road: a cool grey under the wash. */
export const BASALT = '#b5b2a8';
/** Its footways (crepidines): beaten earth and worn stone, warmer than the town's pale footways. */
export const FOOTWAY = '#efe3c8';
const SHADOW_K = 0.84, SUN = [Math.SQRT1_2, -Math.SQRT1_2];   // as scripts/city/citygen.py: the sun at 50 degrees from the north-west

const hex = (c) => (typeof c === 'string' ? c : `#${c.toString(16).padStart(6, '0')}`);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(hex(h).slice(i, i + 2), 16));

/** Big polygonal blocks fitted close, a fine dark joint between them: a tile of `size` px with `cells` blocks a side. */
export function basoliPattern(size = 256, cells = 7) {
  let r; const steps = basoliPatternSteps(size, cells);
  do r = steps.next(); while (!r.done);
  return r.value;
}
/** basoliPattern in steps (a yield every 32 rows), for ground-style.js's tasks between the frames. */
export function* basoliPatternSteps(size = 256, cells = 7) {
  let s = 20261222;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const step = size / cells, n = cells * cells;
  const px = new Float32Array(n), py = new Float32Array(n), tone = new Float32Array(n);
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const k = j * cells + i;
    px[k] = (i + 0.5 + (rand() - 0.5) * 0.85) * step;
    py[k] = (j + 0.5 + (rand() - 0.5) * 0.85) * step;
    tone[k] = 0.9 + rand() * 0.12;
  }
  const stone = rgb(BASALT), ink = rgb(INK);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) { if (y % 32 === 31) yield; for (let x = 0; x < size; x++) {
    const ci = Math.floor(x / step), cj = Math.floor(y / step);
    let d1 = 1e9, d2 = 1e9, best = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = (ci + di + cells) % cells, j = (cj + dj + cells) % cells, k = j * cells + i;
      const ex = x + 0.5 - (px[k] + (ci + di - i) * step), ey = y + 0.5 - (py[k] + (cj + dj - j) * step);
      const d = Math.sqrt(ex * ex + ey * ey);   // not Math.hypot: three times slower here, the same bytes
      if (d < d1) { d2 = d1; d1 = d; best = k; } else if (d < d2) d2 = d;
    }
    const edge = (d2 - d1) * 0.5;
    const joint = Math.max(0, 1 - edge / 1.1) * 0.55;          // the joints: the pen, a little heavier than the town's paving
    const worn = Math.max(0, 1 - edge / 6) * 0.04;              // the blocks' edges worn round
    const t = tone[best] * (1 + worn);
    const o = (y * size + x) * 4;
    for (let c = 0; c < 3; c++) data[o + c] = Math.max(0, Math.min(255, Math.round(stone[c] * t * (1 - joint) + ink[c] * joint)));
    data[o + 3] = 255;
  } }
  return { width: size, height: size, data };
}

/**
 * 12-23 (Astra, the Via Appia 6.5: "the soil and the road look like flat fills"): an uneven wash as one repeating tile on
 * transparency, laid over the road and the fields along it. Pigment pooled in patches, darker where a patch dried at its
 * rim, the paper showing through between, and a fine grain of settled pigment; periodic noise, so the tile has no seam.
 * @param {number} [size] pixels each way @param {{seed?: number, patches?: number, grain?: number, strength?: number,
 *   pigment?: string}} [o] patches: noise cells a tile; grain: grain cells a tile
 */
export function washPattern(size = 512, o = {}) {
  let r; const steps = washPatternSteps(size, o);
  do r = steps.next(); while (!r.done);
  return r.value;
}
/** washPattern in steps (a yield every 32 rows). */
export function* washPatternSteps(size = 512, o = {}) {
  let s = o.seed ?? 20261223;
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const lattice = (P) => { const v = new Float32Array(P * P); for (let i = 0; i < v.length; i++) v[i] = rand(); return v; };
  const noise = (v, P, x, y) => {   // periodic value noise, x and y in cells
    const ix = Math.floor(x), iy = Math.floor(y);
    let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const i0 = ((ix % P) + P) % P, j0 = ((iy % P) + P) % P, i1 = (i0 + 1) % P, j1 = (j0 + 1) % P;
    const a = v[j0 * P + i0], b = v[j0 * P + i1], c = v[j1 * P + i0], d = v[j1 * P + i1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const P1 = o.patches ?? 5, PG = o.grain ?? 128;
  const oct = [1, 2, 4, 8].map((m) => [P1 * m, lattice(P1 * m)]), warp = [lattice(P1 * 2), lattice(P1 * 2)];
  const vg = lattice(PG), vh = lattice(PG * 2);
  const fbm = (u, w) => { let n = 0, a = 0.5, t = 0; for (const [P, v] of oct) { n += a * noise(v, P, u * P, w * P); t += a; a *= 0.5; } return n / t; };
  const dark = rgb(o.pigment ?? '#7d6444'), k = o.strength ?? 1;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) { if (y % 32 === 31) yield; for (let x = 0; x < size; x++) {
    let u = x / size, w = y / size;
    // a slow warp, so the patches have no grid in them
    const wu = noise(warp[0], P1 * 2, u * P1 * 2, w * P1 * 2) - 0.5, ww = noise(warp[1], P1 * 2, u * P1 * 2, w * P1 * 2) - 0.5;
    u += wu * 0.12; w += ww * 0.12;
    const n = fbm(u, w);
    const pooled = Math.max(0, Math.min(1, (n - 0.5) / 0.16));             // where the wash went on thicker
    const rim = Math.max(0, 1 - Math.abs(n - 0.58) / 0.03) * 0.35;         // its edge, where the pigment pooled as it dried
    const paper = Math.max(0, Math.min(1, (0.44 - n) / 0.12));             // where it ran thin and the paper shows
    const g = noise(vg, PG, u * PG, w * PG), h = noise(vh, PG * 2, u * PG * 2, w * PG * 2);
    const grain = Math.max(0, (0.6 * g + 0.4 * h - 0.62) / 0.22);           // granulation: pigment settled in the paper's pits
    const a = k * (0.13 * pooled + 0.1 * rim + 0.12 * grain * (0.5 + pooled)), lift = k * 0.16 * paper * (1 - grain);
    const oo = (y * size + x) * 4;
    if (a >= lift) { data[oo] = dark[0]; data[oo + 1] = dark[1]; data[oo + 2] = dark[2]; data[oo + 3] = Math.round(255 * Math.min(1, a)); }
    else { data[oo] = 255; data[oo + 1] = 251; data[oo + 2] = 240; data[oo + 3] = Math.round(255 * Math.min(1, lift)); }
  } }
  return { width: size, height: size, data };
}

/** The road's line from where it leaves the town (the plan's own ground, plan-field.js) by more than `clear` metres. */
export function appiaOutOfTown(data, clear = 300) {
  const line = data.appia?.line ?? [];
  if (!data.origin || !data.lots?.length) return line;
  const f = planField(data), [lng0, lat0] = data.origin;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  const i = line.findIndex(([lng, lat]) => f.at((lng - lng0) * kx, -(lat - lat0) * ky) > clear);
  return i < 0 ? [] : line.slice(i);
}

/** Douglas-Peucker over points [x, y], tolerance in their units. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [i, j] = st.pop(), [ax, ay] = pts[i], [bx, by] = pts[j], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
    let best = -1, k = -1;
    for (let m = i + 1; m < j; m++) { const d = Math.abs((pts[m][0] - ax) * dy - (pts[m][1] - ay) * dx) / l; if (d > best) { best = d; k = m; } }
    if (best > tol) { keep[k] = 1; st.push([i, k], [k, j]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/**
 * The fields along the road (out of town), as bands laid one in another about its line, `widths` metres to each side:
 * their washes add up, so the wash is fullest along the road and runs out to the sides. Each a simple polygon round the
 * line, its corners mitred (the road bends gently out here). Made once a plan.
 * @param {object} data plan.json @returns {object} GeoJSON FeatureCollection
 */
const bandsOf = new WeakMap();
export function appiaBands(data) {
  if (!bandsOf.has(data)) bandsOf.set(data, bands(data, [90, 160, 240]));
  return bandsOf.get(data);
}
function bands(data, widths) {
  const out = appiaOutOfTown(data);
  if (out.length < 2) return { type: 'FeatureCollection', features: [] };
  const [lng0, lat0] = out[0];
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  const pts = simplify(out.map(([lng, lat]) => [(lng - lng0) * kx, (lat - lat0) * ky]), 25);
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const side = (r) => pts.map((p, i) => {
    const n0 = nrm(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), n1 = nrm(pts[Math.min(pts.length - 2, i)], pts[Math.min(pts.length - 1, i + 1)]);
    const mx = n0[0] + n1[0], my = n0[1] + n1[1], ml = Math.hypot(mx, my) || 1, cos = Math.max(0.5, (mx * n0[0] + my * n0[1]) / ml);
    return [p[0] + (mx / ml) * (r / cos), p[1] + (my / ml) * (r / cos)];
  });
  const ll = ([x, y]) => [lng0 + x / kx, lat0 + y / ky];
  return { type: 'FeatureCollection', features: widths.map((r) => {
    const ring = [...side(r), ...side(-r).reverse()].map(ll);
    return { type: 'Feature', properties: { r }, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } };
  }) };
}

/** Convex hull of points [x, y] (monotone chain). */
function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

const shadowsOf = new WeakMap();
/**
 * The ground shadows of the road's tombs and trees, as GeoJSON polygons (lng/lat), each the outline swept to the south-east
 * by its height as the plan's own shadows are (citygen.py sweep). Made once a plan.
 * @param {object} data plan.json
 */
export function appiaShadows(data) {
  if (shadowsOf.has(data)) return shadowsOf.get(data);
  let r; const steps = appiaShadowsSteps(data);
  do r = steps.next(); while (!r.done);
  return r.value;
}
/** The shadows as another made them (town-worker.js), kept as if made here. */
export function keepAppiaShadows(data, fc) { if (!shadowsOf.has(data)) shadowsOf.set(data, fc); }
/** appiaShadows in steps (a yield every 120 tombs or trees). */
export function* appiaShadowsSteps(data) {
  if (shadowsOf.has(data)) return shadowsOf.get(data);
  const [lng0, lat0] = data.origin;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  const local = ([lng, lat]) => [(lng - lng0) * kx, -(lat - lat0) * ky];
  const ll = ([x, z]) => [lng0 + x / kx, lat0 - z / ky];
  const out = [];
  const sweep = (ring, h) => {
    const dx = SUN[0] * h * SHADOW_K, dz = -SUN[1] * h * SHADOW_K;           // local z runs south
    const hl = hull([...ring, ...ring.map(([x, z]) => [x + dx, z + dz])]);
    out.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...hl, hl[0]].map(ll)] } });
  };
  const circle = (x, z, r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), z + r * Math.sin((i / n) * 2 * Math.PI)]);
  let k = 0;
  for (const t of data.tombs ?? []) {
    if (++k % 120 === 0) yield;
    if (t.form === 'site') continue;
    const top = t.form === 'tower' && t.top === 'pyramid' ? t.size[0] * 0.5 : t.cone ?? 0;
    sweep(tombFootprint(t, local), (t.height_m ?? 6) + top);
  }
  for (const t of (data.trees ?? []).slice(data.appia?.trees_from ?? Infinity, data.appia?.trees_to)) {
    if (++k % 120 === 0) yield;
    const [x, z] = local([t.lng, t.lat]), h = t.height_m ?? 12, o = h * SHADOW_K;
    if (t.species === 'cypress') sweep(circle(x, z, 1.4, 8), h * 0.95);
    else {
      const cx = x + SUN[0] * o * 0.9, cz = z - SUN[1] * o * 0.9;
      out.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...circle(cx, cz, h * 0.32), circle(cx, cz, h * 0.32)[0]].map(ll)] } });
    }
  }
  const fc = { type: 'FeatureCollection', features: out };
  if (!shadowsOf.has(data)) shadowsOf.set(data, fc);
  return shadowsOf.get(data);
}

/**
 * Lay the Via Appia on the map, under `before`. Returns its layer ids and source ids, for the caller to take away.
 * @param {import('maplibre-gl').Map} map
 * @param {object} data plan.json with `appia`
 * @param {string} [before]
 * @param {(id: string, name: 'wash'|'basoli', args: Array, opts: object) => void} [image] adds a pattern image by its name
 *   (ground-style.js PICTURES: later, or in a worker); without it the image is made and added now
 */
export function addAppiaGround(map, data, before, image) {
  const ids = [], sources = [];
  const ap = data.appia;
  if (!ap) return { ids, sources };
  const src = (key, geojson) => {
    const id = `m0-appia-${key}`;
    if (!map.getSource(id)) map.addSource(id, { type: 'geojson', data: geojson.type === 'FeatureCollection' ? geojson : { type: 'Feature', properties: {}, geometry: geojson } });
    sources.push(id);
    return id;
  };
  const layer = (l) => { map.addLayer(l, before); ids.push(l.id); };
  const fadeIn = (o) => ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, o];
  const addImage = image ?? ((id, name, args, o) => map.addImage(id, (name === 'wash' ? washPattern : basoliPattern)(...args), o));
  // the fields along the road washed unevenly (washPattern): three bands laid one in another along its line (appiaBands),
  // so the wash runs out to the sides, under everything of the road
  const out = appiaOutOfTown(data);
  try {
    if (out.length > 1) {
      if (!map.hasImage('m0-appia-fieldwash')) addImage('m0-appia-fieldwash', 'wash', [512, { seed: 7211, patches: 3, grain: 160, strength: 0.9 }], { pixelRatio: 2 });
      const band = src('bands', appiaBands(data));
      layer({ id: 'm0-appia-fields-wash', source: band, type: 'fill', minzoom: 13.5, paint: { 'fill-pattern': 'm0-appia-fieldwash', 'fill-antialias': false,
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13.5, 0, 15, 0.45] } });
    }
  } catch (_) { /* no pattern: the plain fields stay */ }
  const shadows = src('shadows', appiaShadows(data));
  layer({ id: 'm0-appia-shadows-fill', source: shadows, type: 'fill', minzoom: 12.8, paint: { 'fill-color': hex(SHADOW_TINT), 'fill-antialias': false,
    'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.38, 16, 0.38, 17, 0.28] } });
  const street = src('street', ap.street), side = src('sidewalk', ap.sidewalk), carriage = src('carriageway', ap.carriageway);
  // from high up one pale line of road; close in the footways and the dark basalt between its kerbs
  layer({ id: 'm0-appia-street-fill', source: street, type: 'fill', minzoom: 12.8, paint: { 'fill-color': FOOTWAY, 'fill-opacity': fadeIn(0.95) } });
  layer({ id: 'm0-appia-carriageway-fill', source: carriage, type: 'fill', minzoom: 12.8, paint: { 'fill-color': BASALT, 'fill-opacity': fadeIn(0.95) } });
  try {
    if (!map.hasImage('m0-basoli')) addImage('m0-basoli', 'basoli', [], { pixelRatio: 2 });
    layer({ id: 'm0-appia-basoli', source: carriage, type: 'fill', minzoom: 16.2, paint: { 'fill-pattern': 'm0-basoli', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 16.2, 0, 17.2, 1] } });
  } catch (_) { /* no pattern: the plain basalt stays */ }
  layer({ id: 'm0-appia-sidewalk-fill', source: side, type: 'fill', minzoom: 15, paint: { 'fill-color': FOOTWAY, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 16.5, 1] } });
  // the road's own wash, uneven over the stones and the footways alike (washPattern), finer than the fields'
  try {
    if (!map.hasImage('m0-appia-roadwash')) addImage('m0-appia-roadwash', 'wash', [512, { seed: 9044, patches: 4, grain: 128, strength: 1.1 }], { pixelRatio: 2 });
    layer({ id: 'm0-appia-road-wash', source: street, type: 'fill', minzoom: 15, paint: { 'fill-pattern': 'm0-appia-roadwash', 'fill-antialias': false,
      'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 16.5, 0.9] } });
  } catch (_) { /* no pattern: the plain road stays */ }
  // 12-23 (Astra: "stronger ink on the road"): the kerbs in a looser, firmer pen. A line of long strokes with short breaks
  // between them, each stroke its own length, and over it a second, wider and lighter one in another rhythm, so the line
  // swells and thins along the road as a hand's does
  layer({ id: 'm0-appia-kerb-ink', source: carriage, type: 'line', minzoom: 15, layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 17, 0.62, 19, 0.78],
      'line-width': ['interpolate', ['linear'], ['zoom'], 16, 0.6, 19, 1.5, 20.5, 2.0], 'line-dasharray': [22, 2.2, 13, 1.6, 31, 2.8, 9, 1.4] } });
  layer({ id: 'm0-appia-kerb-press', source: carriage, type: 'line', minzoom: 16, layout: { 'line-cap': 'round' },
    paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 17.5, 0.28], 'line-blur': 0.6,
      'line-width': ['interpolate', ['linear'], ['zoom'], 16, 1.2, 19, 2.8, 20.5, 3.6], 'line-dasharray': [4, 7, 9, 5, 3, 11, 6, 6] } });
  layer({ id: 'm0-appia-street-ink', source: street, type: 'line', minzoom: 12.8, layout: { 'line-cap': 'round' },
    paint: { 'line-color': INK, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 12.8, 0, 13.6, 0.5, 16, 0.42],
      'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.5, 17, 1.1, 19, 1.4], 'line-dasharray': [26, 1.8, 15, 2.4, 34, 1.5] } });
  return { ids, sources };
}

// 12-23 (Bart, zooming into Rome 8-12 % slower than at 1eba9ab6): the road's ground is on the map only while the view is
// near it. Its four sources and seven layers went up with the town's ground at zoom 10, as the plan came in, and its
// shadows (1041 polygons, 520 KB to the worker) and basalt pattern were made in that same task, some 60-85 ms of it on the
// headless profile; on the way into the town they are never drawn.
/** On from this zoom (its layers show from 12.8), off again under APPIA_OFF_ZOOM. */
export const APPIA_ON_ZOOM = 12.3, APPIA_OFF_ZOOM = 11.9;
/** On while the road is within this many metres of the view's middle, or within the ground the view shows round it. */
export const APPIA_NEAR_M = 400;
/** Off once it is this much further than where it came on (as a share, and in metres). */
export const APPIA_LEAVE = 1.25, APPIA_LEAVE_M = 100;

/**
 * How near the view must come to the road for its ground to be on: APPIA_NEAR_M, or more where the view shows more ground
 * round its middle (its half diagonal in metres on the ground, more the more it is tilted, at most six times).
 * @param {number} zoom @param {number} lat @param {number} pitch degrees @param {number} halfDiagPx CSS pixels
 */
export function appiaReach(zoom, lat, pitch, halfDiagPx) {
  const mpp = (40075016.7 * Math.cos((lat * Math.PI) / 180)) / (512 * 2 ** zoom);
  return Math.max(APPIA_NEAR_M, mpp * halfDiagPx * Math.min(6, 1 / Math.max(1e-3, Math.cos((pitch * Math.PI) / 180))));
}

/** Metres from [lng, lat] to the nearest point of the road's line (plan.json appia.line). */
export function appiaDistance(line, [lng, lat]) {
  const kx = 111320 * Math.cos((lat * Math.PI) / 180), ky = 110574;
  let best = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const ax = (line[i][0] - lng) * kx, ay = (line[i][1] - lat) * ky, bx = (line[i + 1][0] - lng) * kx, by = (line[i + 1][1] - lat) * ky;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
    const x = ax + dx * t, y = ay + dy * t;
    best = Math.min(best, Math.sqrt(x * x + y * y));
  }
  return best;
}

/**
 * Whether the road's ground should be on, given whether it is now (hysteresis: on near the road from APPIA_ON_ZOOM, off
 * again only under APPIA_OFF_ZOOM or a good way further off).
 * @param {boolean} on @param {{zoom:number, center:number[], pitch:number, halfDiagPx:number}} view @param {number[][]} line
 */
export function appiaWanted(on, view, line) {
  if (!line?.length || view.zoom < (on ? APPIA_OFF_ZOOM : APPIA_ON_ZOOM)) return false;
  const reach = appiaReach(view.zoom, view.center[1], view.pitch, view.halfDiagPx);
  return appiaDistance(line, view.center) <= (on ? reach * APPIA_LEAVE + APPIA_LEAVE_M : reach);
}

/**
 * The Via Appia's ground, put on the map while the view is near the road (appiaWanted) and taken off when it leaves.
 * @param {object} map the map, or ground-style.js's renamed view of it, for the layers
 * @param {import('maplibre-gl').Map} events the map itself, for its move events and canvas
 * @param {object} data plan.json with `appia`
 * @param {() => string|undefined} before the layer to lay it under, asked each time it goes on
 * @param {(id: string, name: string, args: Array, opts: object) => void} [image] see addAppiaGround
 * @param {() => boolean} [ready] whether what it is cut from is in; until then it stays off (update() once it is)
 * @returns {{on: () => boolean, update: () => void, remove: () => void}}
 */
export function addAppiaGroundNear(map, events, data, before, image, ready = () => true) {
  const line = data.appia?.line;
  let got = null, gone = false, last = 0;
  const take = () => {
    if (!got) return;
    for (const id of got.ids) if (map.getLayer(id)) map.removeLayer(id);
    for (const id of got.sources) if (map.getSource(id)) map.removeSource(id);
    got = null;
  };
  const update = () => {
    if (gone || !line?.length) return;
    const c = events.getCanvas?.(), { lng, lat } = events.getCenter();
    const halfDiagPx = c ? Math.hypot(c.clientWidth, c.clientHeight) / 2 : 960;
    const want = appiaWanted(!!got, { zoom: events.getZoom(), center: [lng, lat], pitch: events.getPitch(), halfDiagPx }, line);
    if (want && !got && ready()) got = addAppiaGround(map, data, before(), image);
    else if (!want && got) take();
  };
  // a look a few times a second while the map moves (a cheap sum over the road's 64 points), and once it stops
  const onMove = () => { const t = performance.now(); if (t - last > 120) { last = t; update(); } };
  events.on('move', onMove);
  events.on('moveend', update);
  update();
  return {
    on: () => !!got,
    update,
    remove: () => { gone = true; events.off('move', onMove); events.off('moveend', update); take(); },
  };
}
