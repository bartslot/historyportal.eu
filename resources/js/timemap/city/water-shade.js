// Shadows on water, as a brush lays them (look army round 2). The plan's shadows (plan.json shadows) are cut for the ground:
// over a river or a canal the house fronts gave them a hard stair of straight edges. Here every point of theirs that lies on
// the water is carried a little off its place by one smooth field, so their edges wobble as a wet wash's do and the squares
// they are cut in still meet; and along those edges lie short level strokes, some of the shadow's colour out on the light
// water, some of the water's colour in the shadow, as moving water breaks a shade up.

const CELL = 2;          // metres to a cell of the water's mask
const SPLIT = 1;         // an edge on the water is cut at every so many metres (at the same places for both its sides)

const hash = (x, y, k) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x, y, k) => {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, k), b = hash(ix + 1, iy, k), c = hash(ix, iy + 1, k), d = hash(ix + 1, iy + 1, k);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};

/** The water of a town as a grid over a box (metres, x east, y north): 1 on it. */
function* maskSteps(polygons, box) {
  const [x0, y0, x1, y1] = box, w = Math.ceil((x1 - x0) / CELL) + 1, h = Math.ceil((y1 - y0) / CELL) + 1;
  const occ = new Uint8Array(w * h), bank = new Map();   // bank: the shore's own segments, by the cell they run through
  for (const rings of polygons) {
    const rows = Array.from({ length: h }, () => null);
    let n = 0;
    for (const r of rings) for (let i = 0; i < r.length; i++) {
      if (++n % 400 === 0) yield;
      const a = r[i], b = r[(i + 1) % r.length], lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let last = -1;
      for (let d = 0; d <= len + CELL / 4; d += CELL / 4) {
        const t = len ? Math.min(1, d / len) : 0, ci = Math.floor((a[0] + (b[0] - a[0]) * t - x0) / CELL), cj = Math.floor((a[1] + (b[1] - a[1]) * t - y0) / CELL), c = cj * w + ci;
        if (c === last || ci < 0 || cj < 0 || ci >= w || cj >= h) continue;
        last = c;
        const was = bank.get(c), long = Math.min(len, 2 * CELL);
        if (!was || was[2] < long) bank.set(c, [a, b, long]);
      }
      if (lo === hi) continue;
      for (let j = Math.max(0, Math.ceil((lo - y0) / CELL - 0.5)); j < h && y0 + (j + 0.5) * CELL < hi; j++) {
        const y = y0 + (j + 0.5) * CELL;
        (rows[j] ??= []).push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    yield;
    for (let j = 0; j < h; j++) {
      const xs = rows[j];
      if (j % 200 === 199) yield;
      if (!xs) continue;
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.round((xs[k] - x0) / CELL)), e = Math.min(w - 1, Math.round((xs[k + 1] - x0) / CELL) - 1); i <= e; i++) occ[j * w + i] = 1;
    }
    yield;
  }
  const at = (x, y) => { const i = Math.floor((x - x0) / CELL), j = Math.floor((y - y0) / CELL); return i >= 0 && j >= 0 && i < w && j < h ? occ[j * w + i] : 0; };
  const shore = (x, y) => bank.get(Math.floor((y - y0) / CELL) * w + Math.floor((x - x0) / CELL));
  /** 0 on land and at the bank, 1 from some 4 m out */
  const deep = (x, y) => { if (!at(x, y) || shore(x, y)) return 0; let n = 0; for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; n += at(x + 3.5 * Math.cos(a), y + 3.5 * Math.sin(a)); } return Math.max(0, (n - 3) / 5); };
  return { at, deep, shore, origin: [x0, y0] };
}

/** the part of a ring on one side of a line: side(p) >= 0 */
const half = (ring, side) => {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], p = side(a), q = side(b);
    if (p >= 0) out.push(a);
    if ((p > 0 && q < 0) || (p < 0 && q > 0)) { const t = p / (p - q); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
};
const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };

/** A shadow that lies over the shore, parted along it: halved and halved again on the mask's cells till a piece is all on
 *  land or all on the water, and in a cell the shore runs through along the shore itself. put(rings, wet) takes the pieces. */
function part(rings, { at, shore, origin }, put) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of rings[0]) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const i0 = Math.floor((x0 - origin[0]) / CELL + 1e-6), i1 = Math.max(i0, Math.ceil((x1 - origin[0]) / CELL - 1e-6) - 1);
  const j0 = Math.floor((y0 - origin[1]) / CELL + 1e-6), j1 = Math.max(j0, Math.ceil((y1 - origin[1]) / CELL - 1e-6) - 1);
  const mid = (i, k) => origin[k] + (i + 0.5) * CELL;
  let crossed = false, wet = 0, all = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { all++; wet += at(mid(i, 0), mid(j, 1)); crossed ||= !!shore(mid(i, 0), mid(j, 1)); }
  if (!crossed && (!wet || wet === all)) { put(rings, !!wet); return; }
  const by = (side) => { const r = rings.map((q) => half(q, side)).filter((q) => q.length > 2 && area(q) > 0.01); return r.length && r[0].length ? r : null; };
  if (i0 === i1 && j0 === j1) {
    const s = shore(mid(i0, 0), mid(j0, 1));
    if (!s) { put(rings, !!wet); return; }
    const [a, b] = s, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    const side = (p) => (p[0] - a[0]) * nx + (p[1] - a[1]) * ny;
    // which side of the shore is the water: asked a little way off it, both ways
    const mx = Math.min(Math.max((mid(i0, 0) - a[0]) * ny - (mid(j0, 1) - a[1]) * nx, 0), L), cx = a[0] + ((b[0] - a[0]) / L) * mx, cy = a[1] + ((b[1] - a[1]) / L) * mx;
    let v = 0;
    for (const o of [1.6, 2.6]) v += at(cx + nx * o, cy + ny * o) - at(cx - nx * o, cy - ny * o);
    if (!v) { put(rings, !!wet); return; }
    const up = by(side), down = by((p) => -side(p));
    if (up) put(up, v > 0);
    if (down) put(down, v < 0);
    return;
  }
  const k = i1 - i0 >= j1 - j0 ? 0 : 1, c = origin[k] + CELL * (k ? (j0 + j1 + 1) >> 1 : (i0 + i1 + 1) >> 1);
  for (const side of [(p) => p[k] - c, (p) => c - p[k]]) { const r = by(side); if (r) part(r, { at, shore, origin }, put); }
}

/**
 * @param {object} data plan.json (origin, shadows, shadow_edge)
 * @param {object} water water.geojson: its polygons of kind 'area' are the water
 * @param {number} bearing the town's first view, degrees: the strokes lie level in it
 * @returns {Generator<void, {shadows: object, edge: object, strokes: object}|null>} feature collections: shadows (wet: 1 on the
 *   water), edge (wet), strokes (dark: 1 the shadow's colour, 0 the water's); null where no shadow falls on the water
 */
export function* waterShadeSteps(data, water, bearing = 0) {
  if (!data?.shadows?.coordinates?.length || !data.origin) return null;
  const [ox, oy] = data.origin, kx = 111320 * Math.cos((oy * Math.PI) / 180), ky = 110574;
  const loc = (p) => [(p[0] - ox) * kx, (p[1] - oy) * ky], cm = (v) => Math.round(v * 1e7) / 1e7, geo = (p) => [cm(ox + p[0] / kx), cm(oy + p[1] / ky)];
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of data.shadows.coordinates) for (const p of poly[0]) { const [x, y] = loc(p); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
  const areas = [];
  for (const f of water?.features ?? []) {
    if (f.properties?.kind !== 'area') continue;
    const g = f.geometry;
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []) areas.push(poly.map((r) => r.map(loc)));
  }
  if (!areas.length) return null;
  box[0] = Math.floor(box[0] / CELL) * CELL; box[1] = Math.floor(box[1] / CELL) * CELL;
  const mask = yield* maskSteps(areas, box), { at, deep, shore } = mask;
  const warp = ([x, y]) => {
    const k = deep(x, y);
    if (!k) return [x, y];
    return [x + k * (5.0 * (noise(x / 6.5, y / 6.5, 1) - 0.5) + 3.2 * (noise(x / 2.6, y / 2.6, 2) - 0.5)),
      y + k * (5.0 * (noise(x / 6.5, y / 6.5, 3) - 0.5) + 3.2 * (noise(x / 2.6, y / 2.6, 4) - 0.5))];
  };
  /** a line cut at the multiples of SPLIT along its longer side, wherever it is near the water */
  const cut = (line, all = 0) => {   // all: everywhere, at so many metres
    const step = all || SPLIT;
    const out = [];
    for (let i = 0; i < line.length; i++) {
      const a = line[i], b = line[i + 1];
      out.push(a);
      if (!b) break;
      const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.abs(dx) > Math.abs(dy) ? 0 : 1, d = b[m] - a[m];
      if (Math.abs(d) < step) continue;
      const wet = all || at(a[0], a[1]) || at(b[0], b[1]) || at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      if (!wet) continue;
      const lo = Math.min(a[m], b[m]), hi = Math.max(a[m], b[m]), ts = [];
      for (let c = (Math.floor(lo / step) + 1) * step; c < hi - 1e-6; c += step) ts.push((c - a[m]) / d);
      if (d < 0) ts.reverse();
      for (const t of ts) out.push([a[0] + dx * t, a[1] + dy * t]);
    }
    return out;
  };
  const dry = [], wet = [];
  let n = 0, moved = 0;
  for (const poly of data.shadows.coordinates) {
    if (++n % 60 === 0) yield;
    const rings = poly.map((r) => r.map(loc)), pts = rings[0], on = pts.filter((p) => at(p[0], p[1])).length;
    const near = on || pts.some((p) => shore(p[0], p[1]));
    if (!near) { dry.push(poly); continue; }
    if (on) moved++;
    const put = (rs, w) => { (w ? wet : dry).push(rs.map((r) => cut([...r, r[0]], w ? SPLIT : CELL).map((p) => geo(warp(p))))); };
    part(rings.map((r) => r.slice(0, -1)), mask, put);
  }
  if (!moved) return null;
  const lines = { wet: [], dry: [] }, strokes = [[], []];
  const b = (bearing * Math.PI) / 180, across = [Math.cos(b), -Math.sin(b)], ahead = [Math.sin(b), Math.cos(b)];
  const lens = (c, L, W, dark) => {
    const e = [[c[0] - across[0] * L / 2, c[1] - across[1] * L / 2], [c[0] + across[0] * L / 2, c[1] + across[1] * L / 2]];
    if (!at(...e[0]) || !at(...e[1]) || !at(...c)) return;
    const up = [], low = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6 - 0.5, s = Math.sin(Math.PI * (i / 6)), sway = 0.25 * W * Math.sin(t * 7 + L * 9);
      const x = c[0] + across[0] * L * t + ahead[0] * sway, y = c[1] + across[1] * L * t + ahead[1] * sway;
      up.push([x + ahead[0] * W * s / 2, y + ahead[1] * W * s / 2]); if (i && i < 6) low.unshift([x - ahead[0] * W * s / 2, y - ahead[1] * W * s / 2]);
    }
    strokes[dark].push([[...up, ...low, up[0]].map(geo)]);
  };
  const edges = data.shadow_edge?.coordinates ?? [];
  let k = 0;
  for (const line of edges) {
    if (++n % 60 === 0) yield;
    const m = line.map(loc);
    if (!m.some((p) => at(p[0], p[1]))) { lines.dry.push(line); continue; }
    let run = [], was = null;
    const close = () => { if (run.length > 1) lines[was ? 'wet' : 'dry'].push(run.map(geo)); };
    const pts = cut(m);
    for (const p of pts) {
      const on = at(p[0], p[1]), q = warp(p);
      if (was !== null && on !== was) { run.push(q); close(); run = []; }
      run.push(q); was = on;
      if (!on || deep(p[0], p[1]) < 0.4) continue;
      k++;
      const r = (j) => hash(k, 7 + j, 5);
      if (r(0) < 0.3) {   // round 5: fewer and longer (many short ones read as grey specks)
        const dark = r(1) < 0.55 ? 1 : 0, o = (r(2) - 0.5) * 5, u = (r(3) - 0.5) * 7;
        lens([q[0] + across[0] * o + ahead[0] * u, q[1] + across[1] * o + ahead[1] * u], 4.5 + 8 * r(4) * r(4) + 2 * r(5), 0.45 + 0.55 * r(6), dark);
      }
    }
    close();
  }
  const fc = (features) => ({ type: 'FeatureCollection', features: features.filter((f) => f.geometry.coordinates.length) });
  const feat = (type, coordinates, properties) => ({ type: 'Feature', properties, geometry: { type, coordinates } });
  return {
    shadows: fc([feat('MultiPolygon', dry, { wet: 0 }), feat('MultiPolygon', wet, { wet: 1 })]),
    edge: fc([feat('MultiLineString', lines.dry, { wet: 0 }), feat('MultiLineString', lines.wet, { wet: 1 })]),
    strokes: fc([feat('MultiPolygon', strokes[0], { dark: 0 }), feat('MultiPolygon', strokes[1], { dark: 1 })]),
  };
}
