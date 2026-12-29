// The drawn plants of the street scene (foliage.js) made ahead, off the main thread where it can (step 15, Bart 12-21:
// "theres a big lag when zooming in"). Each is pure data from a seed, and a pine of the near level takes some 50 ms to
// grow: the first refill of the town grew ten of them in one frame as the houses rose. A worker (plant-worker.js) grows
// them while the class is still flying in, and the scene gets the very same geometries.
import * as THREE from 'three';
import { pineGeometry, cypressGeometry, bushGeometry, roundTreeGeometry, poplarGeometry, tamariskGeometry, palmGeometry } from './foliage.js';

/**
 * How many different plants of a species stand in a town at each level (near, mid, far, a speck), so no two neighbours are alike
 * (each that shows is a draw call). Rome has pines and cypresses; the other species join a town only when its plan names them.
 */
export const PLANT_SEEDS = {
  pine: [3, 3, 1, 1], cypress: [1, 1, 1, 1],
  palm: [2, 2, 1, 1], plane: [3, 2, 1, 1], lime: [2, 1, 1, 1], oak: [2, 1, 1, 1], poplar: [2, 1, 1, 1], olive: [2, 1, 1, 1], orange: [1, 1, 1, 1], fig: [2, 1, 1, 1], tamarisk: [1, 1, 1, 1],
};
/** The trees a plan may name (plan.trees[].species), in the order their pools join a scene. */
export const TREE_SPECIES = Object.keys(PLANT_SEEDS);
/** What a name no tree has here becomes: the broadleaf of the classical town, the plane. */
export const BROADLEAF = 'plane';
const ALIAS = {
  'date palm': 'palm', date_palm: 'palm', datepalm: 'palm', phoenix: 'palm',
  broadleaf: BROADLEAF, platanus: 'plane', plane_tree: 'plane', linden: 'lime', tilia: 'lime', quercus: 'oak',
  populus: 'poplar', 'olive tree': 'olive', olea: 'olive', citrus: 'orange', orange_tree: 'orange',
  sycamore: 'fig', 'sycamore fig': 'fig', sycamore_fig: 'fig', sycomore: 'fig', ficus: 'fig', tamarix: 'tamarisk',
  umbrella_pine: 'pine', stone_pine: 'pine', 'umbrella pine': 'pine', 'stone pine': 'pine',
};
/**
 * The species a plan's tree is drawn as. None given: a pine (what every tree without one has always been, so Rome draws as
 * before); a name we have, or one of its other names; any other name: the broadleaf.
 */
export function treeSpecies(name) {
  if (name == null || name === '') return 'pine';
  const n = String(name).trim().toLowerCase();
  if (PLANT_SEEDS[n]) return n;
  return ALIAS[n] ?? ALIAS[n.replace(/[\s-]+/g, '_')] ?? BROADLEAF;
}
/** The species beyond pine and cypress that the trees of a plan name, in TREE_SPECIES order. */
export function extraSpecies(trees = []) {
  const named = new Set(trees.map((t) => treeSpecies(t.species)));
  return TREE_SPECIES.filter((sp) => sp !== 'pine' && sp !== 'cypress' && named.has(sp));
}
/** How far a tree's crown reaches out, as a share of its height (none of it may stand under a roof). */
export const CROWN_REACH = { pine: 0.2, cypress: 0.08, palm: 0.2, plane: 0.2, lime: 0.16, oak: 0.22, poplar: 0.06, olive: 0.2, orange: 0.18, fig: 0.26, tamarisk: 0.18 };

/**
 * How far the drawn crown really reaches (foliage.js, its 95th percentile): about twice CROWN_REACH, so palms and figs grew through
 * the roofs beside them. Pines and cypresses are left out: a pine's crown stands over the roofs, a cypress is slim.
 */
export const DRAWN_REACH = { palm: 0.36, plane: 0.44, lime: 0.31, oak: 0.55, poplar: 0.13, olive: 0.53, orange: 0.48, fig: 0.7, tamarisk: 0.48 };
/** How wide a tree may grow (1: in full) with so much room to the nearest building; never under 0.45, a thread of a tree. */
export const slimFor = (species, height, room) => Math.max(0.45, Math.min(1, (room - 0.2) / (height * (DRAWN_REACH[species] ?? 0) || 1)));

const round = (kind) => (seed, level) => roundTreeGeometry(kind, seed, level);
const MAKERS = {
  pine: pineGeometry, cypress: cypressGeometry, bush: bushGeometry, palm: palmGeometry, poplar: poplarGeometry, tamarisk: tamariskGeometry,
  plane: round('plane'), lime: round('lime'), oak: round('oak'), olive: round('olive'), orange: round('orange'), fig: round('fig'),
};

/** Every plant the street scene draws: [key, maker, args]; extra: the species beyond pine and cypress (extraSpecies). */
export function plantList(extra = []) {
  const out = [
    ['bush-0', 'bush', [0]], ['bush-1', 'bush', [1]], ['small-tree', 'bush', [2, true]],
    ['bush-far', 'bush', [0, false, true]], ['small-tree-far', 'bush', [2, true, true]],
  ];
  for (const sp of ['pine', 'cypress', ...extra.filter((x) => x !== 'pine' && x !== 'cypress')]) for (const [level, seeds] of PLANT_SEEDS[sp].entries()) {
    for (let seed = 0; seed < seeds; seed++) out.push([`${sp}-${seed}-${level}`, sp, [seed, level]]);
  }
  return out;
}

/** Grow one plant here. */
export const makePlant = (maker, args) => MAKERS[maker](...args);

/** A geometry as plain arrays (for the worker's answer), and back. */
export function plantData(g) {
  const a = (n) => g.getAttribute(n).array;
  return { position: a('position'), normal: a('normal'), aCard: a('aCard'), aTone: a('aTone'), index: g.index.array, userData: { ...g.userData } };
}
export function plantGeometry(d) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(d.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(d.normal, 3));
  g.setAttribute('aCard', new THREE.BufferAttribute(d.aCard, 4));
  g.setAttribute('aTone', new THREE.BufferAttribute(d.aTone, 3));
  g.setIndex(new THREE.BufferAttribute(d.index, 1));
  Object.assign(g.userData, d.userData);
  return g;
}

let made = null;
const out = new Map();
/** The plants grown so far (loadPlants), key -> BufferGeometry: filled as they come in. */
export const plantsGrown = () => out;
/**
 * All the plants, grown once per page: in a worker where there is one, else here, one per task so no frame waits on more
 * than one. Resolves to a Map key -> BufferGeometry for buildStreetScene's opts.plants (plantsGrown, complete).
 * @returns {Promise<Map<string, THREE.BufferGeometry>>}
 */
export function loadPlants() {
  if (made) return made;
  const list = plantList();
  made = new Promise((resolve) => {
    const here = (from) => {
      // one plant per task, between the frames
      let i = from;
      const step = () => {
        while (i < list.length && out.has(list[i][0])) i++;
        if (i >= list.length) { resolve(out); return; }
        const [key, maker, args] = list[i++];
        out.set(key, makePlant(maker, args));
        setTimeout(step, 0);
      };
      step();
    };
    let worker = null;
    try {
      worker = typeof Worker !== 'undefined' ? new Worker(new URL('./plant-worker.js', import.meta.url), { type: 'module' }) : null;
    } catch (_) { worker = null; }
    if (!worker) { here(0); return; }
    let left = list.length;
    worker.onmessage = ({ data }) => {
      if (out.has(data.key)) return;
      const at = list.find((l) => l[0] === data.key);
      // a plant the worker could not grow is grown here
      out.set(data.key, data.error ? makePlant(at[1], at[2]) : plantGeometry(data.plant));
      if (--left === 0) { worker.terminate(); resolve(out); }
    };
    worker.onerror = () => { worker.terminate(); here(0); };
    worker.postMessage({ list });
  });
  return made;
}

const growing = new Set();
/** True while the worker of growPlants is still growing this plant. */
export const plantPending = (key) => growing.has(key);
/**
 * Grow more plants in a worker, into `into` (a scene's opts.plants): the species of a town that loadPlants did not grow
 * (it grows Rome's). Where there is no worker nothing is pending, and the scene grows them itself, one per step.
 * @param {Array<[string, string, Array]>} list as plantList's
 * @param {Map<string, THREE.BufferGeometry>} into
 */
export function growPlants(list, into = out) {
  const todo = list.filter(([key]) => !into.has(key) && !growing.has(key));
  if (!todo.length || typeof Worker === 'undefined') return;
  let worker;
  try { worker = new Worker(new URL('./plant-worker.js', import.meta.url), { type: 'module' }); } catch (_) { return; }
  for (const [key] of todo) growing.add(key);
  let left = todo.length;
  const done = (key, g) => { if (g && !into.has(key)) into.set(key, g); growing.delete(key); if (--left === 0) worker.terminate(); };
  worker.onmessage = ({ data }) => done(data.key, data.error ? null : plantGeometry(data.plant));
  worker.onerror = () => { worker.terminate(); for (const [key] of todo) growing.delete(key); };
  worker.postMessage({ list: todo });
}
