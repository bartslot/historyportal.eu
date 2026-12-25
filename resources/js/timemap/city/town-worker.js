// Works out a town off the main thread (town-work.js): {id, op, ...} in, {id, result} or {id, error} out, arrays handed over
// without a copy. It fetches the plan and the water itself, so the page does not have to copy them.
//   load   {plan, water}: fetch them ahead            ground {plan, water, what, args}: GROUND_WORK[what]
//   heights {plan, zoom, tiles}: some of the ground's height tiles, kept for:
//   town   {plan, water, bbox, ships, monuments, share}: the scene's arrays, or a share of them            near {plan, i, eaves}: a house of that town
//   great  {plan, k}: a chunk of its Circus and palaces
import { townWork, GROUND_WORK } from './town-work.js';
import { buffersIn } from './town-data.js';

const files = new Map(), towns = new Map(), heights = new Map();
const json = (url) => {
  if (!url) return Promise.resolve(null);
  if (!files.has(url)) {
    const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });
    files.set(url, p);
    p.catch(() => files.delete(url));
  }
  return files.get(url);
};
const OPS = {
  load: async ({ plan, water }) => { await Promise.all([json(plan), json(water).catch(() => null)]); return true; },
  ground: async ({ plan, water, what, args }) => GROUND_WORK[what](what === 'picture' ? null : await json(plan), args, water ? await json(water).catch(() => null) : null),
  heights: ({ plan, zoom, tiles }) => {
    if (!heights.has(plan)) heights.set(plan, new Map());
    const zooms = heights.get(plan);
    if (!zooms.has(zoom)) zooms.set(zoom, new Map());
    for (const [at, t] of tiles) zooms.get(zoom).set(at, t);
    return true;
  },
  town: async ({ plan, water, ...given }) => {
    const parts = [...heights.get(plan)].map(([zoom, tiles]) => ({ zoom, tiles }));   // finest first, as they were sent
    heights.delete(plan);
    const data = await json(plan), t = townWork(data, { ...given, parts, water: water ? await json(water).catch(() => null) : null });
    if (t.near) towns.set(plan, t); else files.delete(plan);   // one that built a share of the houses is not asked about this town again
    return t.made;
  },
  near: async ({ plan, i, eaves }) => towns.get(plan).near(i, eaves),
  great: async ({ plan, k }) => towns.get(plan).great(k),
};

self.onmessage = async ({ data: { id, op, ...given } }) => {
  try {
    const result = await OPS[op](given);
    self.postMessage({ id, result }, [...buffersIn(result)]);
  } catch (e) {
    self.postMessage({ id, error: String(e?.stack || e) });
  }
};
