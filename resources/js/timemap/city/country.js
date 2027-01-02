// The country round a town, drawn as fields (look army round 3): between the last roofs and the hills the map's own land lay as
// one pale strip. Not a plan and not history: plots by a hash, in blocks that lie the way the ground's own noise turns them,
// each a flat wash of green, stubble or turned earth with a dried rim along two sides, a few furrows in some. They grow with
// the distance, as the eye needs them to. The map drapes them, under everything of the town and under its water.
import { planFieldSteps } from './plan-field.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
const hash = (x, y, k) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Inside a (multi)polygon of lng, lat, its holes left out. */
const within = (g, lng, lat) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).some((rings) => {
  let odd = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > lat) !== (r[j][1] > lat) && lng < ((r[j][0] - r[i][0]) * (lat - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd;
  return odd;
});

/**
 * @param {object} data plan.json @param {{garden: string, dirt: string, yard: string, green?: number}} look green: the share of green plots
 * @returns {Generator<void, object>} a feature collection: polygons with their colour (c), lines (k: 'rim' | 'furrow')
 */
export function* fieldsSteps(data, { garden, dirt, yard, green = 0.55 } = {}) {
  const field = yield* planFieldSteps(data), [ox, oy] = data.origin, kx = 111320 * Math.cos((oy * Math.PI) / 180), ky = 110574;
  const greens = [mix(garden, '#a9b970', 0.45), mix(garden, '#8fa765', 0.4), mix(garden, '#c9cf8c', 0.6)], earths = [mix(dirt, '#d9b67c', 0.45), mix(yard, '#fff6df', 0.5), mix(dirt, '#c79a68', 0.4), mix(yard, '#d8c383', 0.5)];
  const town = [data.clear, data.dense, data.quarter?.area, data.seaward].filter(Boolean);   // ground inside the town: open, or built over (there were fields within Baghdad's round wall)
  const features = [], cm = (v) => Math.round(v * 1e6) / 1e6;
  const cx = field.x0 + (field.w * field.cell) / 2, cz = field.z0 + (field.h * field.cell) / 2, half = (Math.max(field.w, field.h) * field.cell) / 2;
  let n = 0;
  // near the town blocks of 150 m, further out of 300
  for (const [B, from, to] of [[150, 0, half * 0.62], [300, half * 0.62, half * 1.7]]) {
    const N = Math.ceil(to / B);
    for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
      if (++n % 40 === 0) yield;
      const mx = (i + 0.5) * B, mz = (j + 0.5) * B, far = Math.max(Math.abs(mx), Math.abs(mz));
      if (far < from || far >= to + B / 2 || hash(i, j, B) < 0.12) continue;
      const d = field.at(cx + mx, cz + mz);
      if (d < 20) continue;
      const a = (hash(Math.floor(i / 2), Math.floor(j / 2), B + 1) - 0.5) * 0.9, c = Math.cos(a), s = Math.sin(a), many = 2 + Math.floor(3.4 * hash(i, j, B + 2));
      const warp = (u, v) => {   // corners moved by one field, so plots still meet, and no edge runs straight across the page
        const x = mx + (c * u - s * v) * B * 0.94, z = mz + (s * u + c * v) * B * 0.94, w = B * 0.05;
        return [cx + x + w * Math.sin(z / 61 + x / 97), cz + z + w * Math.sin(x / 53 + 2)];
      };
      const geo = (u, v) => { const [x, z] = warp(u, v); return [cm(ox + x / kx), cm(oy - z / ky)]; };
      let v0 = -0.5;
      for (let k = 0; k < many; k++) {
        const v1 = k === many - 1 ? 0.5 : -0.5 + (k + 1 + 0.5 * (hash(i * 7 + k, j, B + 3) - 0.5)) / many, r = hash(i * 7 + k, j, B + 4), g = 0.012 + 0.012 * r;
        const lush = hash(i * 7 + k, j, B + 5) < green, tones = lush ? greens : earths;
        const ring = [];
        for (let t = 0; t <= 4; t++) ring.push(geo(-0.49 + (0.98 * t) / 4, v0 + g));
        for (let t = 4; t >= 0; t--) ring.push(geo(-0.49 + (0.98 * t) / 4, v1 - g));
        // a plot that would run in among the houses of the town's edge is left out
        if (ring.some(([lng, lat]) => field.at((lng - ox) * kx, -(lat - oy) * ky) < 6 || town.some((g) => within(g, lng, lat)))) { v0 = v1; continue; }
        const line = (pts, kind) => features.push({ type: 'Feature', properties: { k: kind }, geometry: { type: 'LineString', coordinates: pts } });
        features.push({ type: 'Feature', properties: { c: tones[Math.floor(r * tones.length)] }, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } });
        if (r > 0.25) line(ring.slice(5), 'rim');
        if (B < 200 && hash(i * 7 + k, j, B + 6) < 0.45) {
          const rows = 3 + Math.floor(3 * r);
          for (let q = 1; q < rows; q++) { const v = v0 + ((v1 - v0) * q) / rows, u0 = -0.45 + 0.2 * hash(q, i + k, j), u1 = 0.45 - 0.3 * hash(q, j, i + k); line([geo(u0, v), geo((u0 + u1) / 2, v), geo(u1, v)], 'furrow'); }
        }
        v0 = v1;
      }
    }
  }
  return { type: 'FeatureCollection', features };
}
