/**
 * The page's side of town-worker.js: ask it something, get a promise. When there is no worker, or it fails or stays away too long,
 * the promise is refused and the one who asked does the work here, in slices between the frames, as it was before.
 */

import { fromPieces, joinShares } from './town-data.js';

/** Longer than this for one answer and the worker is given up (a school laptop takes some five seconds for a whole town). */
export const PATIENCE_MS = 30000;

const start = () => new Worker(new URL('./town-worker.js', import.meta.url), { type: 'module' });

/**
 * @param {{make?: () => Worker, patience?: number}} [opts] make: another worker (tests)
 * @returns {{ask: (op: string, given?: object, moved?: Transferable[]) => Promise<any>, works: () => boolean, rest: () => boolean, stop: () => void}}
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
        if (data.piece) { w.pieces.push(data.piece); return; }
        waiting.delete(data.id);
        clearTimeout(w.timer);
        if (data.error) w.reject(new Error(data.error)); else w.resolve(w.pieces.length ? fromPieces(data.result, w.pieces) : data.result);
      };
      worker.onerror = (e) => giveUp(new Error(e?.message || 'the worker would not start'));
      worker.onmessageerror = () => giveUp(new Error('an answer of the worker could not be read'));
    } catch (e) { giveUp(e); }
  };
  return {
    ask(op, given = {}, moved = []) {
      begin();
      if (!worker) return Promise.reject(new Error('no worker'));
      const id = next++;
      return new Promise((resolve, reject) => {
        waiting.set(id, { resolve, reject, pieces: [], timer: setTimeout(() => giveUp(new Error(`the worker took over ${patience} ms for ${op}`)), patience) });
        try { worker.postMessage({ id, op, ...given }, moved); } catch (e) { clearTimeout(waiting.get(id).timer); waiting.delete(id); reject(e); }
      });
    },
    works: () => !given_up,
    /** Nothing more to do for now: the worker goes, and what it held with it; the next thing asked starts another. */
    rest: () => { if (waiting.size || !worker) return false; worker.terminate(); worker = null; return true; },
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

/** How many help the one that works a town out: a school laptop has four cores, and the map wants its own. */
export const masonsFor = (cores = globalThis.navigator?.hardwareConcurrency ?? 4) => (cores >= 10 ? 4 : Math.max(0, Math.min(3, Math.floor(cores / 2) - 1)));

/** Who does what (town-work.js share), the first for the one that is asked for the houses close by later. In Paris a third of the houses
 *  takes as long as the ground, and as long as all the rest. */
export const sharesFor = (masons) => (masons < 4 ? ['rest', ...Array.from({ length: masons }, (_, k) => [k, masons])] : ['stand', 'ground', ...Array.from({ length: masons - 1 }, (_, k) => [k, masons - 1])]);

/** Who works out the ships (town-worker.js ships): one that has nothing to do once the town stands. */
export const fleetHand = (hands, masons) => (masons.length && masons.every((m) => m.works()) ? masons[0] : hands);

/**
 * A town asked of several crews at once: Paris's houses took one worker three to five seconds, and the town stood there only when the
 * flight had landed (Mac, check 32).
 * The heights go to the first alone, who hands them on: five times 20 MB copied by the page itself showed in the flight (check 33).
 * @param {ReturnType<typeof crew>} hands is asked for the houses close by later
 * @param {Array<ReturnType<typeof crew>>} masons do a share each; none: hands does it all
 */
export async function askShares(hands, masons, given, parts, next) {
  if (fleetHand(hands, masons) === hands) return askTown(hands, { ...given, fleet: true }, parts, next);
  const { plan } = given, [first, ...others] = sharesFor(masons.length), count = parts.reduce((n, p) => n + p.tiles.size, 0);
  const lines = masons.map(() => new MessageChannel());
  const told = [hands.ask('mates', { plan, ports: lines.map((l) => l.port1) }, lines.map((l) => l.port1)), ...masons.map((m, k) => m.ask('listen', { plan, port: lines[k].port2 }, [lines[k].port2]))];
  for (const t of told) t.catch(() => {});   // the town's own refusal tells it
  const made = await Promise.all([askTown(hands, { ...given, share: first }, parts, next), ...masons.map(async (m, k) => {
    const share = await m.ask('town', { ...given, share: others[k], count, fleet: k === 0 });
    if (k) m.rest();   // at the peak four of them held 0.8 GB for nothing (Mac, check 48); the first still works out the ships
    return share;
  })]);
  return joinShares(made[0], made.slice(1));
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
