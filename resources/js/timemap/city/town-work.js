// What a town asks of a worker (town-worker.js), as plain functions, so that the tests and a page without workers can run them:
// the parts of its build that are only sums. None of it touches the map or the page.
//
// Bart, 2026-12: "please make it smooth when zooming in". All this was done in slices between the frames of the flight: about a
// second of the seven on a fast Mac, and four on a school laptop, where the town was not even up on landing.
import * as THREE from 'three';
import { buildStreetSceneSteps } from './street-scene.js';
import { joinShares } from './town-data.js';
import { heightSampler, townHeights } from './dem-heights.js';
import { planField, fieldData } from './plan-field.js';
import { waterShadeSteps } from './water-shade.js';
import { fieldsSteps } from './country.js';
import { patchesSteps } from './yard-marks.js';
import { appiaShadows } from './appia-ground.js';
import { drain, PICTURES, townWashPixelsSteps } from './ground-style.js';

/** The plants are grown by a worker of their own (plants.js): a scene that is built for its arrays has room for any. */
const NO_PLANTS = { has: () => true, get: () => new THREE.BufferGeometry() };

/**
 * A town's scene worked out: what buildStreetSceneSteps takes as opts.made, near(i, eaves) for its houses close by, and great(k) for its
 * Circus and palaces (circus.js make); level(lng, lat): the height there.
 * @param {object} data plan.json
 * @param {{parts: Array, bbox?: number[]|null, water?: object|null, ships?: Array, monuments?: Array, share?: [number, number]|'ground'|'rest'|'stand'}} given parts:
 *   the heights' tiles (dem-heights.js); share: several work on one town (crew.js askShares): [k, n] the k-th of n heaps of its houses,
 *   'ground' its streets and banks, 'rest' all but its houses, 'stand' all but both. joinShares makes one town of them, the very same as without
 */
export function townWork(data, { parts, bbox = null, water = null, ships = [], monuments = [], share = null }) {
  const level = heightSampler(parts), { groundAt, groundFar, lowAt } = townHeights(data, level, bbox), keep = {};
  const steps = buildStreetSceneSteps(data, groundAt, { groundFar, lowAt, water, ships, monuments, keep, share, plants: NO_PLANTS });
  let r;
  do r = steps.next(); while (!r.done);
  if (share === 'ground') return { made: keep, level };
  if (Array.isArray(share)) return { made: { tiles: keep.tiles, inked: keep.inked, shrubs: keep.shrubs }, level };
  const { makeNear, great } = r.value.userData;
  return { level, made: share ? keep : joinShares(keep, []), near: makeNear, great: (k) => great.userData.make(k) };
}

/** The sums of a town's ground (ground-style.js), by name. each: (data, args, water) => a value that can be posted. */
export const GROUND_WORK = {
  picture: (_, { name, args }) => drain(PICTURES[name](...args)),
  washes: (data, { roof }) => drain(townWashPixelsSteps(data, roof)),
  fields: (data, look) => drain(fieldsSteps(data, look)),
  patches: (data, o) => drain(patchesSteps(data, o)),
  field: (data) => fieldData(planField(data)),
  shadows: (data) => appiaShadows(data),
  wet: (data, { bearing }, water) => (water ? drain(waterShadeSteps(data, water, bearing)) : null),
};
