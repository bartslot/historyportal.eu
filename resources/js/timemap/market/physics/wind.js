// One shared travelling wind field for the market (plan 6, 9: "Wind gust, then wind calm").
// Every cloth, the dust and the leaves sample the same field, so a gust reaches things in order of
// distance along its travel direction: a front moving east at a few m/s.
// Metres, seconds, +X east, +Y up, +Z south (contracts.js).

import { WIND, rng } from '../contracts.js';

/** mean wind speed per strength, m/s */
export const WIND_LEVELS = Object.freeze({ calm: 0, breeze: 1.8, gust: 5.5 });
/** how long the change takes once the front reaches a point, s (calm dies down slower than a gust comes in) */
const RAMP = Object.freeze({ calm: 2.5, breeze: 1.5, gust: 0.6 });

const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/**
 * @param {object} o
 * @param {number} [o.seed=210]
 * @param {[number,number]} [o.dir=[1,0]] travel direction [x, z], also the direction the air blows
 * @param {number} [o.frontSpeed=4] m/s the front moves
 * @param {number} [o.startX=-17] where a front starts, measured along dir (west edge of the market)
 * @param {string} [o.strength='calm'] initial strength
 */
export function createWind({ seed = 210, dir = [1, 0], frontSpeed = 4, startX = -17, strength = 'calm' } = {}) {
  if (!WIND.includes(strength)) throw new Error(`wind is ${WIND.join(', ')}`);
  const dl = Math.hypot(dir[0], dir[1]) || 1;
  const dx = dir[0] / dl, dz = dir[1] / dl;
  // seeded turbulence: a few travelling modes, phases and wave numbers from the seed
  const r = rng(seed);
  const modes = [];
  for (let k = 0; k < 3; k++) {
    modes.push({ kx: 0.4 + r() * 0.9, kz: (r() - 0.5) * 1.2, w: 1.1 + r() * 2.2, ph: r() * Math.PI * 2, a: 0.22 / (k + 1) });
  }
  const phY = r() * Math.PI * 2, phZ = r() * Math.PI * 2;

  // strength changes: {t, from, to, name}; level at a point is read at retarded time
  const events = [{ t: -Infinity, from: WIND_LEVELS[strength], to: WIND_LEVELS[strength], name: strength }];
  let lastT = 0, current = strength;

  // updraft at a gust front, as a fraction of the level; set by levelAt for the sample that called it
  let kick = 0;
  function levelAt(tau) {
    kick = 0;
    let e = events[0];
    for (let i = events.length - 1; i >= 0; i--) if (events[i].t <= tau) { e = events[i]; break; }
    if (e.t === -Infinity) return e.to;
    const age = tau - e.t;
    let v = e.from + (e.to - e.from) * smooth(age / RAMP[e.name]);
    // a gust overshoots at its front, then eases to its sustained level
    // a gust overshoots at its front and lifts the air there (that is what raises a loose edge first),
    // then eases to its sustained level
    if (e.name === 'gust') { v *= 1 + 0.45 * Math.exp(-((age - 0.9) ** 2) / 0.6); kick = 0.55 * Math.exp(-((age - 0.7) ** 2) / 0.35); }
    return v;
  }

  /** seconds from now until the latest front reaches (x, z); 0 if it already passed */
  function arrival(x, z, t = lastT) {
    const e = events[events.length - 1];
    if (e.t === -Infinity) return 0;
    return Math.max(0, e.t + (x * dx + z * dz - startX) / frontSpeed - t);
  }

  return {
    get strength() { return current; },
    get dir() { return [dx, dz]; },
    frontSpeed,
    /** change strength; the change starts at startX at time t and travels along dir */
    setStrength(name, t = lastT) {
      if (!WIND.includes(name)) throw new Error(`wind is ${WIND.join(', ')}`);
      // continuous: the new ramp starts from whatever the level is at the start line now
      events.push({ t, from: levelAt(t), to: WIND_LEVELS[name], name });
      current = name;
    },
    arrival,
    /** mean level (m/s) at a point, without turbulence */
    level(x, z, t) { return levelAt(t - (x * dx + z * dz - startX) / frontSpeed); },
    /**
     * Wind velocity at a point, m/s. Deterministic for a seed. Pass `out` to avoid allocating.
     * @returns {number[]} [vx, vy, vz]
     */
    sample(x, y, z, t, out = [0, 0, 0]) {
      if (t > lastT) lastT = t;
      const L = levelAt(t - (x * dx + z * dz - startX) / frontSpeed);
      if (L === 0) { out[0] = 0; out[1] = 0; out[2] = 0; return out; }
      // turbulence advected with the mean flow
      const s = x - dx * L * t, q = z - dz * L * t;
      let f = 1;
      for (let k = 0; k < 3; k++) { const m = modes[k]; f += m.a * Math.sin(m.kx * s + m.kz * q - m.w * t + m.ph); }
      const side = 0.15 * Math.sin(0.7 * s + 1.3 * t + phZ);
      const up = kick + 0.08 + 0.2 * Math.sin(0.9 * q + 1.7 * t + phY) * Math.min(1, y / 1.5 + 0.3);
      const u = L * f;
      out[0] = u * dx - L * side * dz;
      out[1] = L * up;
      out[2] = u * dz + L * side * dx;
      return out;
    },
  };
}
