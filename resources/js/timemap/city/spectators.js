import * as THREE from 'three';
import { DRESS } from './dress.js';
import { INK } from './palette.js';
import { DEPTH, TIERS, arenaPlane, circusFrame, stations } from './circus.js';

// The people on the seats of the Circus Maximus, a day of races about to begin. They sit where circus.js laid the rows, in
// knots with free places between, the first rows in white (the senators had them), a few on their feet with an arm up. Each is
// one small drawn figure facing the class, as the far figures of people.js, and all of them are one draw call.

/** So many at the most, and the share of them drawn at `d` metres from the middle of the Circus: far off fewer do. */
export const MOST = 22000;
export const shareAt = (d) => Math.min(1, 380 / Math.max(d, 1));
const PLACE_M = 0.62;            // a seat's width
const TOGA = ['#fbf6ea', '#f6eedc', '#fdfaf2'];

const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/**
 * Where they sit, in the scene's metres, in no order (so the first so many are a thinner crowd over the whole of it).
 * @returns {Array<{at: number[], front: boolean}>} front: on the senators' rows
 */
export function seatsOf(circus, origin, groundAt, rnd = seeded(210)) {
  const frame = circusFrame(circus, origin), plane = arenaPlane(circus, frame, groundAt), out = [];
  // the imperial box on the Palatine's side and the temple of the Sun across from it stand in the rows
  const kept = (a, side) => { const o = side < 0 ? circus.pulvinar : circus.sol; return o && Math.abs(a - o.a) < o.width / 2 + 1.2; };
  for (const { side, run } of stations(circus, 14.85)) for (let i = 1; i < run.length; i++) {
    const A = run[i - 1], B = run[i];
    for (const [k, T] of TIERS.entries()) {
      const dd = (T.d1 - T.d0) / T.rows, dy = (T.y1 - T.y0) / T.rows;
      // each wedge is fuller or emptier, the best places (low, and by the finish) fullest
      const full = Math.min(0.92, (0.25 + 0.6 * rnd()) * (1.15 - 0.2 * k) * (A.a < circus.spina.a0 - 60 ? 0.6 : 1));
      for (let r = 0; r < T.rows; r++) {
        const f = (T.d0 + dd * (r + 0.5)) / DEPTH, p = A.at(f), q = B.at(f), long = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const stair = 1.7 / long, n = Math.floor((long * (1 - stair)) / PLACE_M);
        let on = rnd() < full;
        for (let j = 0; j < n; j++) {
          if (rnd() < 0.3) on = rnd() < full;          // who comes together sits together
          if (!on) continue;
          const t = stair + ((j + 0.5 + 0.3 * (rnd() - 0.5)) * PLACE_M) / long, a = p[0] + (q[0] - p[0]) * t, b = p[1] + (q[1] - p[1]) * t;
          if (kept(a, side)) continue;
          const [x, z] = frame.at(a, b);
          out.push({ at: [x, plane(A.a + (B.a - A.a) * t) + T.y0 + dy * (r + 1), z], front: k === 0 && r < 3 });
        }
      }
    }
  }
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.slice(0, MOST);
}

const VERT = /* glsl */`
attribute vec3 iAt;
attribute vec4 iCloth;     // the garment, and what each does when (0..1)
attribute vec4 iTop;       // hair or veil, and how tall
uniform vec3 uEye;
uniform vec2 uResolution;
uniform float uNow;
varying vec2 vQ;
varying vec3 vCloth;
varying vec3 vTop;
varying float vUp;
varying float vPx;
varying float vW;
void main() {
  vec3 to = uEye - iAt; float far = length(to);
  vec2 side = normalize(vec2(to.z, -to.x) + vec2(1e-5));
  // now and then one is on their feet, an arm up; not all of them ever are
  vUp = smoothstep(0.90, 0.95, sin(uNow * (0.25 + 0.3 * fract(iCloth.a * 7.0)) + iCloth.a * 40.0) * 0.5 + 0.5) * step(0.45, fract(iCloth.a * 13.0));
  float tall = 0.88 + 0.24 * iTop.a;
  vQ = vec2(position.x * 0.4, position.y * 1.75 - 0.35);
  vec3 p = iAt + vec3(side.x * vQ.x, vQ.y, side.y * vQ.x) * tall + to / far * 0.45;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vW = gl_Position.w;
  vPx = projectionMatrix[1][1] * uResolution.y * 0.5 / max(vW, 0.1);   // pixels a metre
  vCloth = iCloth.rgb * iCloth.rgb; vTop = iTop.rgb * iTop.rgb;
}`;
const FRAG = /* glsl */`
precision highp float;
uniform vec3 uHazeCol;
uniform vec2 uHaze;
uniform vec2 uFlat;
uniform float uMPerW;
uniform vec3 uPen;
varying vec2 vQ;
varying vec3 vCloth;
varying vec3 vTop;
varying float vUp;
varying float vPx;
varying float vW;
float limb(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / dot(l, l), 0.0, 1.0)) - r; }
void main() {
  vec2 q = vQ - vec2(0.0, 0.32 * vUp);
  float head = length((q - vec2(0.0, 0.74)) * vec2(1.1, 1.0)) - 0.125;
  float body = limb(q, vec2(0.0, 0.42), vec2(0.0, 0.1 - 0.4 * vUp), 0.19);
  float lap = limb(q, vec2(-0.09, -0.16), vec2(0.09, -0.16), 0.13);
  float arm = vUp > 0.5 ? limb(q, vec2(0.15, 0.5), vec2(0.29, 0.92), 0.05) : 1.0;
  float d = min(min(head, body), min(lap, arm));
  if (d > 0.0) discard;
  vec3 skin = vec3(0.68, 0.40, 0.26);
  vec3 col = min(body, lap) <= 0.0 && head > 0.0 ? vCloth : head <= 0.0 && q.y > 0.73 ? vTop : skin;
  col *= q.x > 0.07 ? vec3(0.72, 0.67, 0.68) : vec3(1.0);
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, uFlat.y);
  float px = 1.0 / vPx;
  col = mix(col, uPen, smoothstep(-1.1 * px, -0.4 * px, d) * mix(0.12, 0.9, smoothstep(6.0, 22.0, vPx)));
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  gl_FragColor = vec4(mix(col, uHazeCol, haze * 0.85), 1.0);
  #include <colorspace_fragment>
}`;

/**
 * Fill the seats of a town's circus (plan.json circus).  Built in the first free moment after the town (ready).
 * @param {THREE.Group} group the town (buildStreetScene)
 * @param {{circus?: object, origin: number[]}} data plan.json
 * @param {(x: number, z: number) => number} groundAt height at a point of the scene's metres, over its base, as circus.js is given it
 * @returns {{holder: THREE.Group, update(o: {now: number, show: boolean}): number}|null}
 */
export function addSpectators(group, data, groundAt) {
  if (!data.circus) return null;
  const { uniforms, great } = group.userData, now = { value: 0 }, holder = new THREE.Group();
  holder.name = 'spectators';
  group.add(holder);
  let mesh = null, seats = 0, middle = null;
  const build = () => {
    const rnd = seeded(97), list = seatsOf(data.circus, data.origin, groundAt), all = DRESS.rome.people, pick = (l) => l[Math.floor(rnd() * l.length)];
    const at = new Float32Array(list.length * 3), cloth = new Uint8Array(list.length * 4), top = new Uint8Array(list.length * 4), c = new THREE.Color();
    const dye = (to, o, hex, a) => { c.set(hex); to.set([Math.sqrt(c.r) * 255, Math.sqrt(c.g) * 255, Math.sqrt(c.b) * 255, a * 255], o); };   // the square root, for the darks
    list.forEach(({ at: p, front }, i) => {
      let share = rnd() * 100, who = all[0];
      for (who of all) { if (share < who.share) break; share -= who.share; }
      at.set(p, i * 3);
      dye(cloth, i * 4, front ? pick(TOGA) : pick(who.tunic), rnd());
      dye(top, i * 4, !front && who.body === 'gown' && rnd() < 0.5 ? pick(who.head) : pick(['#33261f', '#46342a', '#5a4334', '#8d8680']), rnd());
    });
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('iAt', new THREE.InstancedBufferAttribute(at, 3));
    g.setAttribute('iCloth', new THREE.InstancedBufferAttribute(cloth, 4, true));
    g.setAttribute('iTop', new THREE.InstancedBufferAttribute(top, 4, true));
    mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...uniforms, uNow: now, uPen: { value: new THREE.Color(INK) } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }));
    mesh.frustumCulled = false; mesh.renderOrder = 1;
    holder.add(mesh);
    seats = list.length;
    middle = circusFrame(data.circus, data.origin).at((data.circus.spina.a0 + data.circus.spina.a1) / 2, 0);
  };
  // made in a task of its own while the class is still on its way: in the frame the Circus first showed it took 20 ms, and its
  // shader was linked in that frame too
  const ready = new Promise((r) => { setTimeout(() => { if (!mesh) build(); r(holder); }, 0); });
  const update = ({ now: t, show = true }) => {
    const on = show && great.userData.chunks().some((c) => c.shown && c.name.startsWith('circus'));
    holder.visible = on && holder.userData.linked !== false;   // (false: its shader is still being linked, map-landmarks.js joins)
    if (!holder.visible) return 0;
    if (!mesh) build();
    const e = uniforms.uEye.value;
    now.value = t;
    mesh.geometry.instanceCount = Math.round(seats * shareAt(Math.hypot(e.x - middle[0], e.y, e.z - middle[1]) - 180));
    return mesh.geometry.instanceCount;
  };
  return { holder, update, ready };
}
