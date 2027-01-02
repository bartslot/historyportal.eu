import * as THREE from 'three';
import { buildStreetSceneSteps } from './street-scene.js';
import { styleOf } from './styles.js';
import { pavingOf, streetMeshSteps } from './street-mesh.js';
import { shoreDataSteps, shoreMesh } from './shore-mesh.js';
import { addPeople } from './people.js';

// A Mac makes a shader ready only when something is first drawn with it (rehearse.js): for a whole town some 600 ms, and where the
// town came in late all of it in one stop just before the landing (measured 2026-12-25). Nearly all of it is shared between the towns. So
// a hamlet that stands nowhere, with one of everything (houses, a bank, a street of every paving, trees, people), is drawn into one
// pixel after the page has come to rest, a thing at a time; its materials are kept, so the towns find their shaders ready.

const KX = 111320, KY = 110574;
const at = ([x, z]) => [x / KX, -z / KY];
const ring = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]].map(at);
const area = (...rings) => ({ type: 'MultiPolygon', coordinates: rings.map((r) => [r]) });

/** The hamlet's plan and its water. @param {string} style whose ground it stands on (styles.js) @param {string[]} species its trees */
export function primerPlan(style, species = []) {
  const lots = [0, 1, 2, 3].map((k) => ({ id: `P${k}`, floors: 1 + (k % 2), roof: k % 2 ? 'flat' : 'hip', seed: 3 + k, polygon: ring(6 + k * 14, -20, 18 + k * 14, -6).slice(0, 4), front: at([12 + k * 14, -6]) }));
  const street = ring(-10, -5, 70, 5), line = { type: 'MultiLineString', coordinates: [[at([-10, 0]), at([70, 0])]] };
  return {
    plan: { city: style, style, origin: [0, 0], street: area(street), street_ink: line, worn: area(), sidewalk: area(ring(-10, -5, 70, -3)), carriageway: area(ring(-10, -3, 70, 5)), kerb: line, squares: area(ring(60, -5, 80, 15)), roads: line,
      gardens: area(), yards: area(), lots, trees: ['pine', 'cypress', ...species].map((s, k) => ({ lng: at([-20 - k * 14, 14])[0], lat: at([0, 14])[1], species: s, height_m: 9, variant: k % 3 })),
      landmarks: [], view: { center: at([30, 0]), zoom: 18, pitch: 60, bearing: 0 }, views: {} },
    water: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { kind: 'area' }, geometry: { type: 'Polygon', coordinates: [ring(-60, 30, 120, 90)] } }] },
  };
}

const once = (list, key) => [...new Map(list.map((s) => [key(s), s])).values()];

/**
 * The hamlet as a scene group, in steps (buildStreetSceneSteps': 'wait' while the plants are on their way). Never dispose of it: with
 * its materials the shaders would go.
 * @param {string[]} towns the towns that stand on this map: their streets, and a few of their banks, differ by a define, a shader each
 * @param {object} opts buildStreetScene's (uniforms, kit, plants, plantsPending)
 */
export function* primerSteps(towns, opts = {}) {
  const banked = towns.find((t) => styleOf(t)) ?? 'venice', { plan, water } = primerPlan(banked), flat = () => 2;
  const group = yield* buildStreetSceneSteps(plan, flat, { ...opts, water, groundFar: flat, lowAt: flat });
  group.name = 'primer';
  group.visible = false;
  const local = ([lng, lat]) => [lng * KX, -lat * KY], { uniforms } = group.userData, level = () => 0;
  const setts = JSON.stringify(pavingOf({ kind: 'setts' }));   // Paris alone, and a gutter runs down its streets
  const street = (t) => JSON.stringify(pavingOf(styleOf(t)?.ground)), shore = (t) => styleOf(t)?.banks?.deck ?? 0;
  for (const t of once(towns, street)) if (street(t) !== street(banked)) {
    const m = yield* streetMeshSteps(street(t) === setts ? { ...plan, gutter: plan.roads } : plan, local, level, uniforms, styleOf(t)?.ground ?? null, water);
    if (m) group.add(m);
    yield;
  }
  for (const t of once(towns.filter((t) => styleOf(t)), shore)) {
    const walled = { ...styleOf(t), banks: { ...styleOf(t).banks, kind: 'quay' } };     // a quay wall is a shader of its own
    const d = yield* shoreDataSteps(plan, water, local, level, walled);
    if (d) group.add(shoreMesh(d, plan, uniforms, walled));
    yield;
  }
  return group;
}

/** The hamlet's people: nobody yet, their shaders alone (rehearse.js draws one). */
export const primerPeople = (group, town) => addPeople(group, town, () => 0, { walks: [], stands: [] });
