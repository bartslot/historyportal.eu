// Works out a town off the main thread (town-work.js): {id, op, ...} in, {id, result} or {id, error} out, arrays handed over
// without a copy. It fetches the plan and the water itself, so the page does not have to copy them.
//   load   {plan, water}: fetch them ahead            ground {plan, water, what, args}: GROUND_WORK[what]
//   mates  {plan, ports}: hand this town's heights on to other workers        listen {plan, port}: heights come from there
//   heights {plan, zoom, tiles}: some of the ground's height tiles, kept for:
//   town   {plan, water, bbox, ships, monuments, share, count}: the scene's arrays, or a share of them, once count tiles are in; long lists go
//          ahead as {id, piece} (town-data.js inPieces)            near {plan, i, eaves}: a house of that town
//   forget {plan}: that town is no longer on the map
//   ships  {plan, ships, origin, base}: ships.js shipsWork, of a town asked for with `fleet`
//   great  {plan, k}: a chunk of its Circus and palaces
import { townWork, GROUND_WORK } from './town-work.js';
import { buffersIn, inPieces } from './town-data.js';
import { shipsWork } from './ships.js';
import { planLocal } from './street-scene.js';

const files = new Map(), towns = new Map(), heights = new Map(), mates = new Map(), levels = new Map();
let waiting = [];   // towns whose heights are still on their way
const tilesOf = (plan) => [...(heights.get(plan)?.values() ?? [])].reduce((n, tiles) => n + tiles.size, 0);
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
  mates: ({ plan, ports }) => { mates.set(plan, ports); return true; },
  listen: ({ plan, port }) => { port.onmessage = ({ data }) => OPS.heights({ plan, ...data }); return true; },
  heights: ({ plan, zoom, tiles }) => {
    for (const port of mates.get(plan) ?? []) port.postMessage({ zoom, tiles });
    if (!heights.has(plan)) heights.set(plan, new Map());
    const zooms = heights.get(plan);
    if (!zooms.has(zoom)) zooms.set(zoom, new Map());
    for (const [at, t] of tiles) zooms.get(zoom).set(at, t);
    waiting = waiting.filter((w) => w.plan !== plan || tilesOf(plan) < w.count || w.go());
    return true;
  },
  town: async ({ plan, water, count = 0, fleet = false, ...given }) => {
    if (tilesOf(plan) < count) await new Promise((go) => { waiting.push({ plan, count, go }); });
    mates.delete(plan);
    const parts = [...heights.get(plan)].map(([zoom, tiles]) => ({ zoom, tiles }));   // finest first, as they were sent
    heights.delete(plan);
    const data = await json(plan), t = townWork(data, { ...given, parts, water: water ? await json(water).catch(() => null) : null });
    if (t.near) towns.set(plan, t); else files.delete(plan);   // one that built a share of the houses is not asked about this town again
    if (fleet && given.ships?.length) levels.set(plan, t.level);   // the ships are asked for once the town stands
    return t.made;
  },
  ships: async ({ plan, ships, origin, base }) => {
    const levelAt = levels.get(plan);
    levels.delete(plan);
    if (!levelAt) throw new Error('no heights for the ships');
    return shipsWork(ships, { local: planLocal(origin).local, base, levelAt });
  },
  forget: ({ plan }) => { towns.delete(plan); files.delete(plan); return true; },
  near: async ({ plan, i, eaves }) => towns.get(plan).near(i, eaves),
  great: async ({ plan, k }) => towns.get(plan).great(k),
};

self.onmessage = async ({ data: { id, op, ...given } }) => {
  try {
    const { rest: result, pieces } = op === 'town' ? inPieces(await OPS[op](given)) : { rest: await OPS[op](given), pieces: [] };
    for (const piece of pieces) self.postMessage({ id, piece });
    self.postMessage({ id, result }, [...buffersIn(result)]);
  } catch (e) {
    self.postMessage({ id, error: String(e?.stack || e) });
  }
};
