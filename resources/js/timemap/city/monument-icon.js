import * as THREE from 'three';
import { buildMonument } from './monuments.js';
import { createWashMaterial } from './wash-material.js';
import { farOutlineMaterial, farInk, invertFade } from './amphitheatre.js';

// A city's sign on the map: its main monument, from the same list of parts it is built of in the town (monuments.js),
// drawn small and tall with a bold outline, as the Colosseum's far icon is (amphitheatre.js buildAmphitheatreFar).
// landmarks.json: city_look: {parts: [...], c, heightScale}. The parts of an icon are few: what makes it known at 40 px.

const WEIGHT = { corner: 0.75, side: 0.9, eave: 1, ridge: 0.7, frame: 0.6, landmark: 1.2 };

export function buildPartsFar(lm, uniforms) {
  const look = lm.city_look, ys = look.heightScale ?? 1.25;
  const h = buildMonument({ name: lm.name, parts: look.parts, c: look.c, bearing: 0, skirt: 0 }, 0, { detail: 0 });
  const n = h.triangles * 3, p = h.positions;
  const y0 = 0;
  for (let i = 0; i < n; i++) p[i * 3 + 1] = Math.max(y0, p[i * 3 + 1]) * ys;
  const g = new THREE.BufferGeometry();
  for (const [name, a, k] of [['position', p, 3], ['normal', h.normals, 3], ['color', h.colors, 3], ['height', h.heights, 1], ['mat', h.mats, 1], ['ruv', h.ruvs, 2]]) g.setAttribute(name, new THREE.BufferAttribute(a, k));
  const wash = new THREE.Mesh(g, invertFade(createWashMaterial(uniforms)));
  wash.name = 'amphitheatre-far-wash';

  // the outline: the same faces, each corner pushed out along the mean of the faces that meet there
  const mean = new Map(), key = (i) => `${Math.round(p[i] * 20)},${Math.round(p[i + 1] * 20)},${Math.round(p[i + 2] * 20)}`;
  for (let i = 0; i < n * 3; i += 3) { const k = key(i), m = mean.get(k) ?? [0, 0, 0]; for (let j = 0; j < 3; j++) m[j] += h.normals[i + j]; mean.set(k, m); }
  const on = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i += 3) { const m = mean.get(key(i)), l = Math.hypot(...m) || 1; for (let j = 0; j < 3; j++) on[i + j] = m[j] / l; }
  const og = new THREE.BufferGeometry();
  og.setAttribute('position', g.getAttribute('position'));
  og.setAttribute('normal', new THREE.BufferAttribute(on, 3));
  const outline = new THREE.Mesh(og, farOutlineMaterial(uniforms));
  outline.name = 'amphitheatre-far-outline';

  // how much room the sign takes: its height or its width, whichever is more, so a tower and a long hall read as big
  let wide = 0, high = 0;
  for (let i = 0; i < n * 3; i += 3) { wide = Math.max(wide, Math.hypot(p[i], p[i + 2])); high = Math.max(high, p[i + 1]); }
  const size = Math.max(wide * 1.7, high);
  // at 40 px only the big lines read: a window or a tile row is a blot
  const least = size * 0.07;
  const segs = [];
  for (const e of h.edges) { const w = WEIGHT[e[6]]; if (w && Math.hypot(e[0] - e[3], e[1] - e[4], e[2] - e[5]) >= least) segs.push(e[0], Math.max(0, e[1]) * ys, e[2], e[3], Math.max(0, e[4]) * ys, e[5], w); }
  const ink = farInk(segs, uniforms);
  ink.name = 'amphitheatre-far-ink';

  const group = new THREE.Group();
  outline.renderOrder = -1;
  group.add(outline, wash, ink);
  for (const m of group.children) m.frustumCulled = false;
  group.userData.heightScale = ys;
  group.userData.size = size;
  group.name = `sign-${lm.id}`;
  return group;
}
