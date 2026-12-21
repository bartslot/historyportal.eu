// Rome market, AD 210: the shared contract every part of the market reads (plan section 3).
// Metres, +X east, +Y up, +Z south; the origin is the market centre (market-layout.json).
// Owned by the lead: the simulation, the director, the actors and the physics only import from here.

export const ITEMS = Object.freeze(['groceries', 'bread', 'figs']);
export const WIND = Object.freeze(['calm', 'breeze', 'gust']);
export const RECEIPT_STATES = Object.freeze(['accepted', 'running', 'completed', 'cancelled', 'failed']);
export const MAX_SPAWN_PER_REQUEST = 12;
export const AMBIENT_CAP = 40;

/** Fixed steps (plan 3): physics 60 Hz, movement planning 30 Hz, goal decisions 2 Hz, catch-up capped at four steps. */
export const CLOCK = Object.freeze({ physicsDt: 1 / 60, planDt: 1 / 30, decideDt: 1 / 2, maxCatchUp: 4 });

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isXZ = (v) => Array.isArray(v) && v.length === 2 && isNum(v[0]) && isNum(v[1]);
const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;

/**
 * Checks a command from outside (the director, a replay file) at runtime.
 * @returns {string|null} why it is refused, or null when it is a valid command
 */
export function commandError(c) {
  if (!c || typeof c !== 'object') return 'not a command';
  switch (c.kind) {
    case 'walk': return !isId(c.actor) ? 'walk needs an actor' : !isXZ(c.delta) ? 'walk needs a delta [x, z] in metres' : Math.hypot(...c.delta) > 50 ? 'walk is longer than 50 m' : null;
    case 'buy': return !isId(c.actor) ? 'buy needs an actor' : !ITEMS.includes(c.item) ? `cannot buy "${c.item}"` : null;
    case 'spawn': return !Number.isInteger(c.count) || c.count < 1 || c.count > MAX_SPAWN_PER_REQUEST ? `spawn takes 1 to ${MAX_SPAWN_PER_REQUEST} people` : null;
    case 'stop': return !isId(c.actor) ? 'stop needs an actor' : null;
    case 'wind': return !WIND.includes(c.strength) ? `wind is ${WIND.join(', ')}` : null;
    case 'reset': return !Number.isInteger(c.seed) ? 'reset needs an integer seed' : null;
    default: return `unknown command "${c?.kind}"`;
  }
}

/** @returns {string|null} why an envelope is refused, or null */
export function envelopeError(e) {
  if (!e || typeof e !== 'object') return 'not an envelope';
  if (!isId(e.id)) return 'envelope needs an id';
  if (!Number.isInteger(e.scene) || e.scene < 0) return 'envelope needs a scene generation';
  if (!Number.isInteger(e.tick) || e.tick < 0) return 'envelope needs a tick';
  return commandError(e.command);
}

/** @returns {{id:string,tick:number,state:string,reason?:string}} */
export function receipt(id, tick, state, reason) {
  if (!RECEIPT_STATES.includes(state)) throw new Error(`bad receipt state ${state}`);
  return reason ? { id, tick, state, reason } : { id, tick, state };
}

/** @returns {string|null} why a stall record is refused, or null */
export function stallError(s) {
  if (!s || !isId(s.id)) return 'stall needs an id';
  if (!Array.isArray(s.footprint) || s.footprint.length < 3 || !s.footprint.every(isXZ)) return `${s.id}: footprint needs three or more [x, z]`;
  if (!Array.isArray(s.queue) || !s.queue.length || !s.queue.every(isXZ)) return `${s.id}: queue needs slots`;
  if (!isXZ(s.pickup) || !isXZ(s.seller)) return `${s.id}: pickup and seller are [x, z]`;
  if (!s.stock || typeof s.stock !== 'object' || !Object.entries(s.stock).every(([k, n]) => ITEMS.includes(k) && Number.isInteger(n) && n >= 0)) return `${s.id}: stock is item -> whole count`;
  if (!isNum(s.handoffHeightM) || s.handoffHeightM < 0.5 || s.handoffHeightM > 1.6) return `${s.id}: handoff height 0.5 to 1.6 m`;
  return null;
}

/** Checks the whole layout file; throws with every problem at once. */
export function validateLayout(layout) {
  const errs = [];
  if (!isXZ(layout?.origin)) errs.push('origin is [lng, lat]');
  if (!isXZ(layout?.size)) errs.push('size is [x, z] metres');
  for (const s of layout?.stalls ?? []) { const e = stallError(s); if (e) errs.push(e); }
  if (!layout?.stalls?.length) errs.push('no stalls');
  if (!isXZ(layout?.hero?.start)) errs.push('hero.start is [x, z]');
  if (!(layout?.entries?.length >= 2) || !layout.entries.every(isXZ)) errs.push('two or more entries');
  if (errs.length) throw new Error(`market layout: ${errs.join('; ')}`);
  return layout;
}

/** Point in polygon (even-odd), for footprints in [x, z]. */
export function inside([x, z], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

/**
 * One monotonic clock for the whole market (plan 3): fixed physics steps, catch-up capped, dropped time
 * recorded, the accumulator reset after a hidden tab. Call advance(nowSeconds) once per presented map frame.
 */
export function createClock({ dt = CLOCK.physicsDt, maxCatchUp = CLOCK.maxCatchUp } = {}) {
  let last = null, acc = 0, tick = 0, dropped = 0;
  return {
    get tick() { return tick; },
    get dropped() { return dropped; },
    /** @returns {{steps:number, alpha:number}} how many fixed steps to run now, and how far into the next one to draw */
    advance(now) {
      if (last === null) { last = now; return { steps: 0, alpha: 0 }; }
      acc += Math.max(0, now - last);
      last = now;
      let steps = Math.floor(acc / dt);
      if (steps > maxCatchUp) { dropped += (steps - maxCatchUp) * dt; acc -= (steps - maxCatchUp) * dt; steps = maxCatchUp; }
      acc -= steps * dt;
      tick += steps;
      return { steps, alpha: acc / dt };
    },
    /** after a hidden tab or a pause: carry on from now without a jump */
    resume(now) { last = now; acc = 0; },
  };
}

/** Seeded random (mulberry32): the same seed gives the same market. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
