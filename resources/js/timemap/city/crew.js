/**
 * The page's side of town-worker.js: ask it something, get a promise. When there is no worker, or it fails or stays away too long,
 * the promise is refused and the one who asked does the work here, in slices between the frames, as it was before.
 */

/** Longer than this for one answer and the worker is given up (a school laptop takes some five seconds for a whole town). */
export const PATIENCE_MS = 30000;

const start = () => new Worker(new URL('./town-worker.js', import.meta.url), { type: 'module' });

/**
 * @param {{make?: () => Worker, patience?: number}} [opts] make: another worker (tests)
 * @returns {{ask: (op: string, given?: object) => Promise<any>, works: () => boolean, stop: () => void}}
 */
export function crew({ make = start, patience = PATIENCE_MS } = {}) {
  const waiting = new Map();
  let worker = null, given_up = false, next = 1;
  const giveUp = (why) => {
    given_up = true;
    worker?.terminate();
    worker = null;
    for (const w of waiting.values()) { clearTimeout(w.timer); w.reject(why); }
    waiting.clear();
  };
  const begin = () => {
    if (worker || given_up) return;
    try {
      worker = make();
      worker.onmessage = ({ data }) => {
        const w = waiting.get(data.id);
        if (!w) return;
        waiting.delete(data.id);
        clearTimeout(w.timer);
        if (data.error) w.reject(new Error(data.error)); else w.resolve(data.result);
      };
      worker.onerror = (e) => giveUp(new Error(e?.message || 'the worker would not start'));
      worker.onmessageerror = () => giveUp(new Error('an answer of the worker could not be read'));
    } catch (e) { giveUp(e); }
  };
  return {
    ask(op, given = {}) {
      begin();
      if (!worker) return Promise.reject(new Error('no worker'));
      const id = next++;
      return new Promise((resolve, reject) => {
        waiting.set(id, { resolve, reject, timer: setTimeout(() => giveUp(new Error(`the worker took over ${patience} ms for ${op}`)), patience) });
        try { worker.postMessage({ id, op, ...given }); } catch (e) { clearTimeout(waiting.get(id).timer); waiting.delete(id); reject(e); }
      });
    },
    works: () => !given_up,
    stop: () => giveUp(new Error('stopped')),
  };
}

/** Height tiles sent at once: a message copies them, 256 KB each. */
const TILES_AT_ONCE = 6;
/**
 * A town asked of a crew (town-worker.js town), its heights sent ahead a few tiles at a time: a town's 80 tiles in one
 * message were 20 MB copied in the middle of the flight.
 * @param {ReturnType<typeof crew>} hands @param {object} given {plan, water, bbox, ships, monuments}
 * @param {Array<{zoom: number, tiles: Map}>} parts dem-sampler.js sample.parts
 * @param {(f: () => void) => void} [next] when the next few go
 */
export async function askTown(hands, given, parts, next = (f) => setTimeout(f, 0)) {
  for (const { zoom, tiles } of parts) {
    const all = [...tiles];
    for (let i = 0; i < all.length || i === 0; i += TILES_AT_ONCE) {
      const sent = hands.ask('heights', { plan: given.plan, zoom, tiles: all.slice(i, i + TILES_AT_ONCE) });
      sent.catch(() => {});   // the town's own refusal tells it
      await new Promise(next);
    }
  }
  return hands.ask('town', given);
}

/**
 * Houses close by, built by a crew that has worked out their town: buildStreetScene's opts.near.
 * @param {ReturnType<typeof crew>} hands @param {string} plan the town's plan.json, as the worker knows it
 * @param {() => void} arrived called as each comes in (another frame is wanted)
 */
export const nearFrom = (hands, plan, arrived) => {
  let well = true;
  return (list, done) => {
    if (!well || !hands.works()) return false;
    for (const [i, eaves] of list) {
      hands.ask('near', { plan, i, eaves }).then((h) => { done(i, eaves, h); arrived(); }, () => { well = false; done(i, eaves, null); arrived(); });
    }
    return true;
  };
};
