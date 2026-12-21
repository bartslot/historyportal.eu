// The drawn plants of the street scene (foliage.js) made ahead, off the main thread where it can (step 15, Bart 12-21:
// "theres a big lag when zooming in"). Each is pure data from a seed, and a pine of the near level takes some 50 ms to
// grow: the first refill of the town grew ten of them in one frame as the houses rose. A worker (plant-worker.js) grows
// them while the class is still flying in, and the scene gets the very same geometries.
import * as THREE from 'three';
import { pineGeometry, cypressGeometry, bushGeometry } from './foliage.js';

/** How many different plants of a species stand in a town at each level, so no two neighbours are alike (each is a draw call). */
export const PLANT_SEEDS = { pine: [3, 3, 1], cypress: [1, 1, 1] };

const MAKERS = { pine: pineGeometry, cypress: cypressGeometry, bush: bushGeometry };

/** Every plant the street scene draws: [key, maker, args]. */
export function plantList() {
  const out = [
    ['bush-0', 'bush', [0]], ['bush-1', 'bush', [1]], ['small-tree', 'bush', [2, true]],
    ['bush-far', 'bush', [0, false, true]], ['small-tree-far', 'bush', [2, true, true]],
  ];
  for (const sp of ['pine', 'cypress']) for (const [level, seeds] of PLANT_SEEDS[sp].entries()) {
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
