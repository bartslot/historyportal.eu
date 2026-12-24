// What of a far house the eye can see (look army round 6: Paris drew 1.335 million triangles, the most of all towns). Each house's
// triangles are laid in groups by the way they face, so that street-scene.js houseCull leaves out, house by house and without
// looking at a triangle, the walls whose backs are turned to the eye (the house itself hides them), and beyond FINE_M the timbers,
// which are less than a pixel wide there. The picture stays the same.
import { MAT } from './wash-material.js';

/** The compass is cut into this many; then what lies or slants upwards, and what looks down. */
const WAYS = 16, UP = WAYS, DOWN = WAYS + 1;
/** Groups a house: every way it faces, plain first, then its timbers. */
export const GROUPS = (WAYS + 2) * 2;
/** Beyond this many metres a timber (0.17 m) is under half a pixel. */
export const FINE_M = 330;
/** A face that leans back further than this looks up: roofs show from every side when the eye is high. */
const LEAN = 0.35;

const wayOf = (x, y, z) => (y < -0.5 ? DOWN : y > LEAN || Math.hypot(x, z) < 0.2 ? UP : ((Math.round((Math.atan2(z, x) / (2 * Math.PI)) * WAYS) % WAYS) + WAYS) % WAYS);

/**
 * A built house (buildVernacular, buildHouse) with its triangles in groups, and where each group ends (in triangles).
 * @param {object} h  @param {boolean} whole a monument: open forms (a bridge, an arcade) show their insides, all in one group
 * @returns {{house: object, ends: number[]}}
 */
export function sortSides(h, whole = false) {
  const n = h.triangles, key = new Uint8Array(n), count = new Uint32Array(GROUPS);
  for (let i = 0; i < n; i++) count[key[i] = whole ? UP : wayOf(h.normals[i * 9], h.normals[i * 9 + 1], h.normals[i * 9 + 2]) + (h.mats[i * 3] === MAT.timber ? WAYS + 2 : 0)]++;
  const ends = [], at = [];
  let s = 0;
  for (let g = 0; g < GROUPS; g++) { at.push(s); s += count[g]; ends.push(s); }
  if (whole) return { house: h, ends };
  const to = new Uint32Array(n);
  for (let i = 0; i < n; i++) to[i] = at[key[i]]++;
  const out = { ...h };
  for (const [name, size] of [['positions', 9], ['normals', 9], ['colors', 9], ['heights', 3], ['shades', 3], ['mats', 3], ['ruvs', 6]]) {
    const src = h[name], dst = new src.constructor(src.length);
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) dst[to[i] * size + k] = src[i * size + k];
    out[name] = dst;
  }
  return { house: out, ends };
}

/**
 * Which groups show from an eye at (dx, dz) from the house's middle: a bit each (two numbers, 18 bits a half).
 * @param {number} r metres from the middle to its furthest corner, and the walking the eye does before it is asked again
 */
export function seenSides(dx, dz, r) {
  const D = Math.hypot(dx, dz), half = Math.PI / WAYS, at = Math.atan2(dz, dx);
  let bits = 1 << UP;
  if (D < 60) bits |= 1 << DOWN;
  for (let k = 0; k < WAYS; k++) {
    let off = Math.abs(at - (k * 2 * Math.PI) / WAYS) % (2 * Math.PI);
    if (off > Math.PI) off = 2 * Math.PI - off;
    if (D * Math.cos(Math.max(0, off - half)) >= -r) bits |= 1 << k;
  }
  return bits;
}
/** Is group g among them (its timbers only within FINE_M)? */
export const groupSeen = (bits, g, near) => (g < WAYS + 2 ? bits >> g & 1 : near && bits >> (g - WAYS - 2) & 1);
