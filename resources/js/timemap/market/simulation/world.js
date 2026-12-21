// The market population (plan 3 and 5): one seeded, headless world of capsule actors with
// goals, queues, stock and receipts. No rendering; the renderer reads snapshot().
import { envelopeError, receipt, rng, CLOCK, AMBIENT_CAP, validateLayout } from '../contracts.js';
import { createNav, routeLength } from './nav.js';
import { createHash, steer, separate } from './crowd.js';

export const SIM = Object.freeze({
  radius: 0.28, walk: 1.3, loaded: 0.85, accel: 2.0, brake: 4.0, turn: 5.0,
  arrive: 0.06, socketTol: 0.25, handoffReach: 2.6, serveS: 1.0, facingDot: 0.9,
  stuckS: 2, stuckTries: 3, routeBudget: 8, restockAt: 2, porterLoad: 4,
  queueWaitS: 45, heroQueueWaitS: 120,
});

const DT = CLOCK.physicsDt;
const PLAN_EVERY = Math.round(CLOCK.planDt / DT);
const DECIDE_EVERY = Math.round(CLOCK.decideDt / DT);
const sec = (s) => Math.round(s / DT);

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const norm = (v) => { const l = Math.hypot(v[0], v[1]); return l > 1e-9 ? [v[0] / l, v[1] / l] : [1, 0]; };
const copy = (v) => (v ? [v[0], v[1]] : null);
const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

const ROLE_PRIORITY = { hero: 1.5, seller: 2, porter: 1.2, shopper: 1, passer: 1, neighbour: 1 };

export function createWorld(layout, { seed = layout.seed ?? 210, scene = 0, holdExits = false } = {}) {
  validateLayout(layout);
  const nav = createNav(layout, { radius: SIM.radius });
  const hash = createHash(1);
  const spots = precomputeSpots(layout, nav);
  const listeners = new Set();
  const seen = new Set();
  const inbox = [];
  const log = { seed, scene, holdExits, envelopes: [], events: [], receipts: [] };
  let pending = [];
  let tick = 0, acc = 0, disposed = false;
  let S = null; // the restorable part of the world

  const emit = (r) => { log.receipts.push(r); for (const l of listeners) l(r); };
  const event = (type, data) => { const e = { tick, type, ...data }; pending.push(e); log.events.push(e); return e; };

  // ---------- state -------------------------------------------------------------------------

  function build(s) {
    const r = rng(s);
    const stalls = layout.stalls.map((d) => {
      const c = centroid(d.footprint);
      const out = norm([d.seller[0] - c[0], d.seller[1] - c[1]]);
      const f = face({ def: d });
      return {
        id: d.id, def: d, stock: { ...d.stock }, reserved: {}, incoming: {}, queue: [], service: null,
        seller: `seller-${d.id}`,
        delivery: nav.nearestFree([d.seller[0] + out[0] * 0.7, d.seller[1] + out[1] * 0.7]),
        leave: nav.nearestFree([d.pickup[0] + f[0] * 1.4, d.pickup[1] + f[1] * 1.4]),
      };
    });
    S = {
      seed: s, r, stalls, stallById: new Map(stalls.map((x) => [x.id, x])),
      reserve: { ...(layout.porterReserve?.stock ?? {}) },
      wind: { strength: 'calm', since: tick },
      actors: [], byId: new Map(), txn: 0, serial: 0, spawnTurn: 0,
    };
    const hero = layout.hero;
    addActor(makeActor(hero.id ?? 'arissa', 'hero', hero.start, hero.facing ?? [1, 0]));
    for (const st of stalls) {
      addActor(makeActor(st.seller, 'seller', st.def.seller, face(st), { stall: st.id }));
    }
    spots.porterIdle.slice(0, 2).forEach((p, i) => addActor(makeActor(`porter-${i + 1}`, 'porter', p, [-1, 0])));
    const taken = [];
    const pickSpot = (list) => {
      for (let tries = 0; tries < 40; tries++) {
        const p = list[Math.floor(r() * list.length)];
        if (clearOf(p, 0.8)) { taken.push(p); return p; }
      }
      return list.find((p) => clearOf(p, 0.8)) ?? list[0];
    };
    for (let i = 1; i <= 8; i++) {
      const arriving = i > 5; // staggered arrivals
      const p = arriving ? entrySpot(i % 2) ?? pickSpot(spots.allBrowse) : pickSpot(spots.allBrowse);
      const a = addActor(makeActor(`shopper-${i}`, 'shopper', p, [1, 0]));
      a.nextDecision = tick + (arriving ? sec(2 + 4 * i * r()) : Math.floor(r() * DECIDE_EVERY * 4));
    }
    for (let i = 1; i <= 3; i++) {
      const a = addActor(makeActor(`passer-${i}`, 'passer', entrySpot(i % 2) ?? pickSpot(spots.allBrowse), [1, 0]));
      a.nextDecision = tick + sec(1 + 3 * i * r());
    }
    for (let i = 1; i <= 2; i++) addActor(makeActor(`neighbour-${i}`, 'neighbour', pickSpot(spots.allBrowse), [1, 0]));
    S.serial = S.actors.length - 1;
  }

  function makeActor(id, role, pos, facing, extra = {}) {
    return {
      id, role, pos: copy(pos), prev: copy(pos), vel: [0, 0], facing: norm(facing),
      goal: 'idle', target: null, progress: 0, reservation: null, nextDecision: tick, lastFailure: null, carrying: null,
      radius: SIM.radius, priority: ROLE_PRIORITY[role] ?? 1, vmax: SIM.walk,
      task: null, route: null, routeStart: null, arrived: true, moveFailed: null, des: [0, 0], look: null,
      stuck: null, avoid: null, yieldUntil: 0, spawned: false, startDist: 0, ...extra,
    };
  }
  function addActor(a) { S.actors.push(a); S.byId.set(a.id, a); return a; }
  function removeActor(a) {
    S.actors.splice(S.actors.indexOf(a), 1);
    S.byId.delete(a.id);
  }
  function clearOf(p, r, except) {
    return nav.isFree(p) && S.actors.every((a) => a === except || dist(a.pos, p) >= r);
  }
  // a clear place at an entry: for arrivals, and as the end of a walk out (so a crowd at the gate spreads)
  function entrySpot(k, except) {
    const e = layout.entries[k % layout.entries.length];
    for (const rr of [0, 0.8, 1.6, 2.4, 3.2]) {
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const p = [e[0] + Math.cos(ang) * rr, e[1] + Math.sin(ang) * rr];
        if (clearOf(p, 0.75, except) && S.actors.every((b) => b === except || !b.target || dist(b.target, p) >= 0.75)) return p;
        if (!rr) break;
      }
    }
    return null;
  }
  const ambientCount = () => S.actors.length - 1;

  // ---------- movement ----------------------------------------------------------------------

  function goTo(a, p, tol = SIM.arrive) {
    a.target = copy(p); a.tol = tol; a.route = null; a.arrived = false; a.moveFailed = null;
    a.stuck = { best: Infinity, since: tick, tries: 0 }; a.avoid = null; a.startDist = dist(a.pos, p);
  }
  function halt(a) { a.target = null; a.route = null; a.arrived = true; a.moveFailed = null; a.des = [0, 0]; a.avoid = null; }

  // ---------- receipts and task bookkeeping -------------------------------------------------

  function fail(a, reason) {
    a.lastFailure = { tick, goal: a.goal, reason };
    event('failure', { actor: a.id, goal: a.goal, reason });
  }

  /** Ends the current task. Pre-commit claims are released; goods already handed over stay. */
  function endTask(a, state, reason) {
    const t = a.task;
    if (!t) return;
    release(a);
    if (t.kind === 'restock' && t.stall) delete S.stallById.get(t.stall).incoming[t.item];
    if (t.kind === 'converse') {
      const b = S.byId.get(t.partner);
      if (b?.task?.kind === 'converse' && b.task.partner === a.id) { b.task = null; halt(b); b.nextDecision = tick + sec(1); }
    }
    a.task = null;
    if (state === 'failed') fail(a, reason);
    if (t.cmd) emit(receipt(t.cmd, tick, state, reason));
    if (state !== 'completed') halt(a);
    a.goal = 'idle';
    a.vmax = a.carrying && a.role === 'porter' ? SIM.loaded : SIM.walk;
    a.nextDecision = tick + (state === 'failed' ? sec(4) : state === 'cancelled' ? sec(3) : DECIDE_EVERY);
  }

  function release(a) {
    const res = a.reservation;
    if (!res) return;
    const st = S.stallById.get(res.stall);
    st.reserved[res.item] = Math.max(0, (st.reserved[res.item] ?? 0) - 1);
    const i = st.queue.indexOf(a.id);
    if (i >= 0) st.queue.splice(i, 1);
    if (st.service?.buyer === a.id) st.service = null;
    event('release', { actor: a.id, stall: st.id, item: res.item, txn: res.txn });
    a.reservation = null;
  }

  // ---------- commands ----------------------------------------------------------------------

  function enqueue(env) {
    if (disposed) return null;
    const id = typeof env?.id === 'string' ? env.id : '?';
    const err = envelopeError(env);
    let reason = err;
    if (!reason && env.scene < S.scene) reason = `stale scene ${env.scene}`;
    else if (!reason && env.scene !== S.scene) reason = `unknown scene ${env.scene}`;
    else if (!reason && seen.has(env.id)) reason = `duplicate id ${env.id}`;
    if (reason) {
      const r = receipt(id, tick, 'failed', reason);
      event('rejected', { id, reason });
      emit(r);
      return r;
    }
    seen.add(env.id);
    inbox.push(clone(env));
    const r = receipt(env.id, tick, 'accepted');
    emit(r);
    return r;
  }

  function consume() {
    const batch = inbox.splice(0);
    for (const env of batch) {
      log.envelopes.push({ tick, envelope: env });
      apply(env);
    }
  }

  function apply(env) {
    const c = env.command;
    const done = (state, reason) => emit(receipt(env.id, tick, state, reason));
    switch (c.kind) {
      case 'walk': case 'buy': case 'stop': {
        const a = S.byId.get(c.actor);
        if (!a) return done('failed', `no actor ${c.actor}`);
        if (c.kind === 'stop') {
          if (a.task) endTask(a, 'cancelled', 'stopped');
          halt(a);
          a.nextDecision = tick + sec(3);
          event('stop', { actor: a.id });
          return done('completed', 'stopped');
        }
        if (c.kind === 'buy' && a.carrying) return done('failed', `hands full: carrying ${a.carrying.item}`);
        if (a.task) endTask(a, 'cancelled', `replaced by ${env.id}`);
        return c.kind === 'walk' ? startWalk(a, c.delta, env.id) : startBuy(a, c.item, env.id);
      }
      case 'spawn': return spawn(c.count, done);
      case 'wind':
        S.wind = { strength: c.strength, since: tick };
        event('wind', { strength: c.strength });
        return done('completed', `wind ${c.strength}`);
      case 'reset': {
        for (const a of S.actors) if (a.task?.cmd) emit(receipt(a.task.cmd, tick, 'cancelled', 'reset'));
        const scene = S.scene;
        build(c.seed);
        S.scene = scene;
        event('reset', { seed: c.seed });
        return done('completed', `reset to seed ${c.seed}`);
      }
    }
  }

  function startWalk(a, delta, cmd) {
    const to = [a.pos[0] + delta[0], a.pos[1] + delta[1]];
    const straight = Math.hypot(delta[0], delta[1]);
    let target = null, note = '';
    const route = nav.isFree(to) ? nav.findPath(a.pos, to) : null;
    if (route && routeLength(a.pos, route) <= straight * 1.6 + 1) target = to;
    else {
      // walk as far along the line as is free, and stop there
      const steps = Math.ceil(straight / 0.05);
      let last = null;
      for (let i = 1; i <= steps; i++) {
        const p = [a.pos[0] + (delta[0] * i) / steps, a.pos[1] + (delta[1] * i) / steps];
        if (!nav.isFree(p)) break;
        last = p;
      }
      if (!last || dist(last, a.pos) < 0.25) {
        fail(a, 'blocked');
        return emit(receipt(cmd, tick, 'failed', 'blocked'));
      }
      target = last;
      note = `stopped short after ${dist(last, a.pos).toFixed(2)} m`;
    }
    a.task = { kind: 'walk', cmd, note, from: copy(a.pos) };
    a.goal = 'walk';
    goTo(a, target);
    event('walk', { actor: a.id, from: copy(a.pos), to: copy(target), cmd });
    emit(receipt(cmd, tick, 'running'));
  }

  function stallFor(item) {
    const options = S.stalls.filter((st) => item in st.stock);
    if (!options.length) return { err: `no stall sells ${item}` };
    const open = options.filter((st) => st.stock[item] - (st.reserved[item] ?? 0) >= 1);
    if (!open.length) return { err: `${item} out of stock` };
    open.sort((x, y) => x.queue.length - y.queue.length);
    return { st: open[0] };
  }

  /** Claims one bundle and a queue place; physical stock is untouched until the transfer. */
  function claim(a, st, item) {
    st.reserved[item] = (st.reserved[item] ?? 0) + 1;
    st.queue.push(a.id);
    a.reservation = { txn: `t${++S.txn}`, stall: st.id, item, since: tick };
    event('claim', { actor: a.id, stall: st.id, item, txn: a.reservation.txn });
  }

  function startBuy(a, item, cmd) {
    const { st, err } = stallFor(item);
    if (err) { fail(a, err); return emit(receipt(cmd, tick, 'failed', err)); }
    a.task = { kind: 'buy', cmd, stage: 'queue', item, stall: st.id, slot: -1 };
    a.goal = `buy ${item}`;
    claim(a, st, item);
    emit(receipt(cmd, tick, 'running'));
  }

  function spawn(count, done) {
    const room = Math.max(0, AMBIENT_CAP - ambientCount());
    let made = 0;
    for (let i = 0; i < Math.min(count, room); i++) {
      const p = entrySpot(S.spawnTurn) ?? entrySpot(S.spawnTurn + 1);
      if (!p) break;
      const entry = S.spawnTurn % layout.entries.length;
      S.spawnTurn++;
      const role = S.r() < 0.6 ? 'shopper' : 'passer';
      const a = addActor(makeActor(`visitor-${++S.serial}`, role, p, [1, 0], { spawned: true, entry }));
      a.nextDecision = tick;
      decide(a); // a goal from the first tick
      made++;
      event('spawn', { actor: a.id, role, at: copy(p), goal: a.goal });
    }
    if (!made) return done('failed', room ? 'no clear entry' : `ambient cap ${AMBIENT_CAP} reached`);
    const why = made < count ? ` of ${count} (${made === room ? `ambient cap ${AMBIENT_CAP}` : 'entries crowded'})` : '';
    done('completed', `spawned ${made}${why}`);
  }

  // ---------- decisions (2 Hz) and task stages ----------------------------------------------

  function decide(a) {
    const r = S.r;
    switch (a.role) {
      case 'seller': a.task = { kind: 'tend' }; goTo(a, S.stallById.get(a.stall).def.seller); return;
      case 'porter': return decidePorter(a);
      case 'neighbour': return decideNeighbour(a);
      case 'passer': {
        const exit = farEntry(a);
        if (r() < 0.3) { const s = spots.allBrowse[Math.floor(r() * spots.allBrowse.length)]; setTask(a, { kind: 'cross', stage: 'inspect', exit, linger: sec(1.5 + 2 * r()) }, 'inspect', s); }
        else setTask(a, { kind: 'cross', stage: 'exit', exit }, 'cross', entrySpot(exit, a) ?? layout.entries[exit]);
        return;
      }
      case 'shopper': {
        if (a.carrying || (a.spawned && (a.visits ?? 0) >= 2)) {
          const exit = nearEntry(a);
          setTask(a, { kind: 'leave', exit }, 'leave', entrySpot(exit, a) ?? layout.entries[exit]);
          return;
        }
        // score stalls by walking cost, queue length and recent repetition
        const options = [];
        for (const st of S.stalls) {
          const items = Object.keys(st.stock).filter((k) => st.stock[k] - (st.reserved[k] ?? 0) >= 1);
          const cost = dist(a.pos, st.def.pickup) * 0.3 + st.queue.length * 1.5 + (a.lastStall === st.id ? 2 : 0)
            + (a.lastFailure?.stall === st.id && tick - a.lastFailure.tick < sec(30) ? 6 : 0);
          options.push({ st, items, cost });
        }
        options.sort((x, y) => x.cost - y.cost || (x.st.id < y.st.id ? -1 : 1));
        const best = options[Math.floor(r() * Math.min(2, options.length))];
        a.lastStall = best.st.id;
        a.visits = (a.visits ?? 0) + 1;
        if (best.items.length && best.st.queue.length < best.st.def.queue.length + 2 && r() < 0.35) {
          const item = best.items[Math.floor(r() * best.items.length)];
          a.task = { kind: 'buy', stage: 'queue', item, stall: best.st.id, slot: -1 };
          a.goal = `buy ${item}`;
          claim(a, best.st, item);
          return;
        }
        const list = spots.browse[best.st.id];
        const s = list[Math.floor(r() * list.length)];
        setTask(a, { kind: 'browse', linger: sec(2 + 4 * r()) }, `browse ${best.st.id}`, s);
        return;
      }
      default: a.nextDecision = tick + DECIDE_EVERY; // the hero waits for the director
    }
  }

  function setTask(a, task, goal, to) {
    a.task = task; a.goal = goal;
    const p = nav.isFree(to) ? to : nav.nearestFree(to);
    goTo(a, p, task.kind === 'leave' || task.kind === 'cross' ? 0.4 : SIM.arrive);
  }
  const farEntry = (a) => {
    let best = 0, bd = -1;
    layout.entries.forEach((e, i) => { const d = dist(a.pos, e); if (d > bd) { bd = d; best = i; } });
    return best;
  };
  const nearEntry = (a) => {
    let best = 0, bd = Infinity;
    layout.entries.forEach((e, i) => { const d = dist(a.pos, e); if (d < bd) { bd = d; best = i; } });
    return best;
  };

  function decidePorter(a) {
    if (a.carrying) {
      const st = S.stalls.find((x) => a.carrying.item in x.stock);
      if (st) { setTask(a, { kind: 'restock', stage: 'deliver', stall: st.id, item: a.carrying.item }, `deliver ${a.carrying.item}`, st.delivery); st.incoming[a.carrying.item] = a.id; return; }
    }
    for (const st of S.stalls) {
      for (const item of Object.keys(st.stock)) {
        if (st.stock[item] <= SIM.restockAt && !st.incoming[item] && (S.reserve[item] ?? 0) > 0) {
          st.incoming[item] = a.id;
          setTask(a, { kind: 'restock', stage: 'collect', stall: st.id, item }, `collect ${item}`, spots.reservePickup);
          event('stock-request', { stall: st.id, item, porter: a.id });
          return;
        }
      }
    }
    const home = spots.porterIdle[a.id === 'porter-1' ? 0 : 1] ?? spots.porterIdle[0];
    if (dist(a.pos, home) > 0.3) setTask(a, { kind: 'wait', until: tick + sec(2) }, 'return', home);
    else a.goal = 'rest';
  }

  function decideNeighbour(a) {
    const b = S.actors.find((x) => x.role === 'neighbour' && x !== a);
    if (!b || b.task || a.id > b.id) {
      if (!b || (b.task && b.task.kind !== 'converse')) setTask(a, { kind: 'browse', linger: sec(3) }, 'stroll', spots.allBrowse[Math.floor(S.r() * spots.allBrowse.length)]);
      return;
    }
    const pair = spots.meet[Math.floor(S.r() * spots.meet.length)];
    const talk = sec(6 + 4 * S.r());
    setTask(a, { kind: 'converse', stage: 'meet', partner: b.id, talk, spot: pair[0] }, 'meet', pair[0]);
    setTask(b, { kind: 'converse', stage: 'meet', partner: a.id, talk, spot: pair[1] }, 'meet', pair[1]);
  }

  function queueSlot(st, i) {
    const q = st.def.queue;
    if (i < q.length) return q[i];
    const a = q[q.length - 1], b = q[q.length - 2] ?? st.def.pickup;
    const k = i - q.length + 1;
    return nav.nearestFree([a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k]);
  }

  function updateTask(a) {
    const t = a.task;
    if (!t) return;
    switch (t.kind) {
      case 'walk':
        if (a.moveFailed) return endTask(a, 'failed', 'blocked');
        a.progress = a.startDist ? Math.min(1, 1 - dist(a.pos, a.target) / a.startDist) : 1;
        if (a.arrived) endTask(a, 'completed', t.note || `walked ${dist(a.pos, t.from).toFixed(2)} m`);
        return;
      case 'buy': return updateBuy(a, t);
      case 'browse':
        if (a.moveFailed) return endTask(a, 'failed', 'blocked');
        if (a.arrived) { if (t.until == null) t.until = tick + t.linger; if (tick >= t.until) endTask(a, 'completed'); }
        return;
      case 'cross':
        if (a.moveFailed) return endTask(a, 'failed', 'blocked');
        if (!a.arrived) return;
        if (t.stage === 'inspect') {
          if (t.until == null) t.until = tick + t.linger;
          if (tick >= t.until) { t.stage = 'exit'; a.goal = 'cross'; goTo(a, entrySpot(t.exit, a) ?? layout.entries[t.exit], 0.4); }
          return;
        }
        return arriveAtExit(a, t);
      case 'leave':
        if (a.moveFailed) return endTask(a, 'failed', 'blocked');
        if (a.arrived) arriveAtExit(a, t);
        return;
      case 'away':
        if (tick >= t.until) { a.carrying = null; endTask(a, 'completed'); }
        return;
      case 'wait':
        if (a.moveFailed || (a.arrived && tick >= t.until)) endTask(a, 'completed');
        return;
      case 'tend': {
        const st = S.stallById.get(a.stall);
        if (a.arrived && dist(a.pos, st.def.seller) > 0.3) goTo(a, st.def.seller);
        if (a.moveFailed) goTo(a, st.def.seller);
        const lowItem = Object.keys(st.stock).find((k) => st.stock[k] <= SIM.restockAt);
        a.goal = st.service ? 'serve' : lowItem ? 'request stock' : Object.keys(st.stock).length ? 'offer' : 'arrange';
        a.look = st.service ? S.byId.get(st.service.buyer)?.pos ?? st.def.pickup : st.def.pickup;
        return;
      }
      case 'restock': return updateRestock(a, t);
      case 'converse': {
        if (a.moveFailed) return endTask(a, 'failed', 'blocked');
        const b = S.byId.get(t.partner);
        if (!b || b.task?.kind !== 'converse') return endTask(a, 'completed');
        if (t.stage === 'meet' && a.arrived && b.arrived && b.task.stage !== 'aside') {
          t.stage = 'talk'; t.until = tick + t.talk; a.goal = 'converse';
          if (b.task.stage === 'meet') { b.task.stage = 'talk'; b.task.until = t.until; b.goal = 'converse'; }
        }
        if (t.stage === 'talk') {
          a.look = copy(b.pos);
          if (tick >= t.until) {
            t.stage = 'aside'; a.goal = 'step aside'; a.look = null;
            const side = norm([-(b.pos[1] - a.pos[1]), b.pos[0] - a.pos[0]]);
            const to = [a.pos[0] + side[0] * 1.2, a.pos[1] + side[1] * 1.2];
            goTo(a, nav.isFree(to) ? to : a.pos);
          }
        } else if (t.stage === 'aside' && a.arrived) {
          a.task = null; a.goal = 'resume'; a.nextDecision = tick + sec(2);
        }
        return;
      }
    }
  }

  function arriveAtExit(a, t) {
    if (a.spawned && !holdExits) {
      event('departure', { actor: a.id, carrying: a.carrying?.item ?? null });
      if (t.cmd) emit(receipt(t.cmd, tick, 'completed'));
      removeActor(a);
      return;
    }
    a.task = { kind: 'away', until: tick + sec(4 + 6 * S.r()) };
    a.goal = 'away';
  }

  function updateBuy(a, t) {
    const st = S.stallById.get(t.stall);
    if (t.stage === 'queue' || t.stage === 'service') {
      if (a.moveFailed) { endTask(a, 'failed', `blocked at ${st.id}`); a.lastFailure.stall = st.id; return; }
      const limit = sec(t.cmd ? SIM.heroQueueWaitS : SIM.queueWaitS);
      if (tick - a.reservation.since > limit) return endTask(a, 'failed', `not served at ${st.id}`);
      const i = st.queue.indexOf(a.id);
      if (i !== t.slot) { t.slot = i; goTo(a, queueSlot(st, i)); }
      else if (a.arrived && dist(a.pos, a.target) > 0.3) goTo(a, a.target); // pushed off the slot
      a.look = i === 0 ? st.def.seller : st.def.pickup;
      t.stage = st.service?.buyer === a.id ? 'service' : 'queue';
      a.progress = t.stage === 'service' ? 0.6 + 0.3 * Math.min(1, st.service.t / SIM.serveS) : 0.2 + 0.2 / (1 + i);
      a.goal = t.stage === 'service' ? `pay for ${t.item}` : `queue for ${t.item}`;
    } else if (t.stage === 'leave') {
      a.progress = 0.95;
      if (a.arrived || a.moveFailed) endTask(a, 'completed', `bought ${t.item} at ${st.id} (${t.txn})`);
    }
  }

  function updateRestock(a, t) {
    const st = S.stallById.get(t.stall);
    if (a.moveFailed) return endTask(a, 'failed', 'blocked');
    if (!a.arrived) return;
    if (t.stage === 'collect') {
      const n = Math.min(SIM.porterLoad, S.reserve[t.item] ?? 0);
      if (!n) { a.lastFailure = { tick, reason: 'reserve empty' }; return endTask(a, 'failed', 'reserve empty'); }
      S.reserve[t.item] -= n;
      a.carrying = { item: t.item, count: n };
      a.vmax = SIM.loaded; a.priority = ROLE_PRIORITY.porter + 2;
      event('collect', { actor: a.id, item: t.item, count: n, reserveLeft: S.reserve[t.item] });
      t.stage = 'deliver'; a.goal = `deliver ${t.item}`;
      goTo(a, st.delivery);
    } else if (t.stage === 'deliver') {
      st.stock[t.item] += a.carrying.count;
      event('restock', { actor: a.id, stall: st.id, item: t.item, count: a.carrying.count, stock: st.stock[t.item] });
      a.carrying = null; a.vmax = SIM.walk; a.priority = ROLE_PRIORITY.porter;
      endTask(a, 'completed');
    }
  }

  // ---------- services: queues and the hand-over ---------------------------------------------

  function reserveServices() {
    for (const st of S.stalls) {
      const seller = S.byId.get(st.seller);
      const ready = (b) => b && seller && !seller.task?.cmd && dist(b.pos, st.def.pickup) <= SIM.socketTol
        && dist(seller.pos, st.def.seller) <= SIM.socketTol && b.reservation?.stall === st.id;
      if (st.service) {
        const b = S.byId.get(st.service.buyer);
        if (!ready(b)) { st.service = null; continue; }
        if (facingEachOther(b, seller)) st.service.t += DT;
      } else if (st.queue.length) {
        const b = S.byId.get(st.queue[0]);
        if (ready(b) && Math.hypot(b.vel[0], b.vel[1]) < 0.2) st.service = { buyer: b.id, txn: b.reservation.txn, t: 0 };
      }
    }
  }

  function facingEachOther(b, s) {
    const d = norm([s.pos[0] - b.pos[0], s.pos[1] - b.pos[1]]);
    return b.facing[0] * d[0] + b.facing[1] * d[1] >= SIM.facingDot && -(s.facing[0] * d[0] + s.facing[1] * d[1]) >= SIM.facingDot;
  }

  /** The single commit: stock -1 and basket ownership change in the same transaction. */
  function commitTransfers() {
    for (const st of S.stalls) {
      const sv = st.service;
      if (!sv || sv.t < SIM.serveS) continue;
      const b = S.byId.get(sv.buyer), seller = S.byId.get(st.seller);
      const res = b?.reservation;
      const ok = res && res.txn === sv.txn && !b.carrying && st.stock[res.item] >= 1
        && facingEachOther(b, seller) && dist(b.pos, seller.pos) <= SIM.handoffReach;
      if (!ok) { st.service = null; continue; }
      st.stock[res.item] -= 1;
      st.reserved[res.item] -= 1;
      b.carrying = { item: res.item, count: 1, from: st.id, txn: res.txn };
      b.reservation = null;
      st.queue.shift();
      st.service = null;
      event('transfer', { actor: b.id, seller: seller.id, stall: st.id, item: res.item, txn: res.txn, stock: st.stock[res.item] });
      const t = b.task;
      t.stage = 'leave'; t.txn = res.txn; b.goal = `leave with ${res.item}`; b.look = null;
      goTo(b, st.leave, 0.15);
    }
  }

  // ---------- routes, velocity, integration --------------------------------------------------

  function findRoutes() {
    let budget = SIM.routeBudget;
    for (const a of S.actors) {
      if (!a.target || a.arrived || a.route || a.moveFailed || budget <= 0) continue;
      budget--;
      let route = nav.findPath(a.pos, a.target, a.avoid);
      if (!route && a.avoid) route = nav.findPath(a.pos, a.target);
      if (!route) {
        const alt = nav.nearestFree(a.target);
        route = alt && dist(alt, a.target) < 1 ? nav.findPath(a.pos, alt) : null;
        if (route) a.target = alt;
      }
      if (!route) { a.moveFailed = 'unreachable'; continue; }
      a.route = route; a.wp = 0;
    }
  }

  const near = [];
  function adjustVelocity() {
    for (const a of S.actors) {
      if (!a.target || a.arrived || !a.route || tick < a.yieldUntil) { a.des = [0, 0]; continue; }
      while (a.wp < a.route.length - 1 && dist(a.pos, a.route[a.wp]) < 0.35) a.wp++;
      const next = a.route[a.wp];
      const left = dist(a.pos, next) + routeLength(next, a.route.slice(a.wp + 1));
      const sp = Math.min(a.vmax, Math.sqrt(2 * SIM.accel * left) * 0.95);
      const dir = norm([next[0] - a.pos[0], next[1] - a.pos[1]]);
      hash.near(a.pos, 3, near);
      a.des = steer(a, [dir[0] * sp, dir[1] * sp], near);
    }
  }

  function integrate() {
    for (const a of S.actors) {
      a.prev = copy(a.pos);
      const dvx = a.des[0] - a.vel[0], dvz = a.des[1] - a.vel[1], dv = Math.hypot(dvx, dvz);
      const slowing = Math.hypot(a.des[0], a.des[1]) < Math.hypot(a.vel[0], a.vel[1]);
      const lim = (slowing ? SIM.brake : SIM.accel) * DT;
      if (dv > lim) { a.vel[0] += (dvx / dv) * lim; a.vel[1] += (dvz / dv) * lim; } else a.vel = [a.des[0], a.des[1]];
      const p = [a.pos[0] + a.vel[0] * DT, a.pos[1] + a.vel[1] * DT];
      // swept against the grown obstacles: slide along an axis, or stop
      if (nav.lineFree(a.pos, p)) a.pos = p;
      else if (nav.isFree([p[0], a.pos[1]])) { a.pos = [p[0], a.pos[1]]; a.vel[1] = 0; }
      else if (nav.isFree([a.pos[0], p[1]])) { a.pos = [a.pos[0], p[1]]; a.vel[0] = 0; }
      else a.vel = [0, 0];
    }
    hash.clear();
    for (const a of S.actors) hash.insert(a);
    separate(S.actors, hash, (p) => nav.isFree(p));
    for (const a of S.actors) turn(a);
  }

  function turn(a) {
    const sp = Math.hypot(a.vel[0], a.vel[1]);
    let want = null;
    if (sp > 0.2) want = [a.vel[0] / sp, a.vel[1] / sp];
    else if (a.look) want = norm([a.look[0] - a.pos[0], a.look[1] - a.pos[1]]);
    if (!want) return;
    const cur = Math.atan2(a.facing[1], a.facing[0]);
    let d = Math.atan2(want[1], want[0]) - cur;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const lim = SIM.turn * DT;
    const ang = cur + Math.max(-lim, Math.min(lim, d));
    a.facing = [Math.cos(ang), Math.sin(ang)];
  }

  // ---------- arrivals and stuck recovery ---------------------------------------------------

  function checkProgress() {
    for (const a of S.actors) {
      if (!a.target || a.arrived || a.moveFailed) continue;
      const d = dist(a.pos, a.target);
      if (d <= (a.tol ?? SIM.arrive) && Math.hypot(a.vel[0], a.vel[1]) < 0.25) { a.arrived = true; a.route = null; a.des = [0, 0]; continue; }
      if (d < a.stuck.best - 0.1) { a.stuck.best = d; a.stuck.since = tick; continue; }
      if (tick - a.stuck.since < sec(SIM.stuckS)) continue;
      // two seconds without progress: replan around standing people and give way, then give up
      a.stuck.tries++; a.stuck.since = tick; a.stuck.best = d;
      event('stuck', { actor: a.id, tries: a.stuck.tries });
      if (a.stuck.tries >= SIM.stuckTries) { a.moveFailed = 'blocked'; a.des = [0, 0]; continue; }
      a.avoid = standingCells(a);
      a.route = null;
      a.yieldUntil = tick + sec(0.3 + 0.5 * S.r());
    }
  }

  function standingCells(a) {
    const cells = new Set();
    for (const b of hash.near(a.pos, 4, [])) {
      if (b === a || Math.hypot(b.vel[0], b.vel[1]) > 0.2 || dist(b.pos, a.target) < 0.6) continue;
      for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
        const c = nav.cellOf(b.pos[0] + dx * nav.cell, b.pos[1] + dz * nav.cell);
        if (c >= 0 && dist(nav.centre(c), b.pos) < b.radius + a.radius) cells.add(c);
      }
    }
    // never wall the actor in where it stands
    const own = nav.cellOf(a.pos[0], a.pos[1]);
    cells.delete(own);
    return cells;
  }

  // ---------- the step ----------------------------------------------------------------------

  function tickOnce() {
    consume();                                    // 1 validated commands
    for (const a of [...S.actors]) {              // 2 tasks: stage changes every tick, decisions at 2 Hz
      if (!S.byId.has(a.id)) continue;
      if (!a.task && a.role !== 'hero' && tick >= a.nextDecision) { a.nextDecision = tick + DECIDE_EVERY; decide(a); }
      updateTask(a);
    }
    reserveServices();                            // 3 queues and service
    findRoutes();                                 // 4 routes
    if (tick % PLAN_EVERY === 0) adjustVelocity(); // 5 velocity at 30 Hz
    integrate();                                  // 6 bodies
    checkProgress();                              // 7 interaction events
    commitTransfers();
    tick++;
  }

  build(seed);
  S.scene = scene;

  return {
    enqueue,
    step(dt = DT) {
      if (disposed) return 0;
      acc += dt;
      let n = 0;
      while (acc >= DT - 1e-9) { tickOnce(); acc -= DT; n++; }
      return n;
    },
    snapshot() {
      const out = {
        tick, time: tick * DT, seed: S.seed, scene: S.scene, wind: { ...S.wind },
        ambient: ambientCount(),
        actors: S.actors.map((a) => ({
          id: a.id, role: a.role, pos: copy(a.pos), prev: copy(a.prev), vel: copy(a.vel), facing: copy(a.facing),
          goal: a.goal, stage: a.task?.stage ?? a.task?.kind ?? null, target: copy(a.target), progress: a.progress,
          reservation: clone(a.reservation), nextDecision: a.nextDecision, lastFailure: clone(a.lastFailure),
          carrying: clone(a.carrying), look: copy(a.look), task: a.task?.cmd ?? null, spawned: a.spawned,
        })),
        stalls: S.stalls.map((st) => ({ id: st.id, stock: { ...st.stock }, reserved: { ...st.reserved }, queue: [...st.queue], service: clone(st.service) })),
        porterReserve: { ...S.reserve },
        events: pending,
      };
      pending = [];
      return out;
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    dispose() { disposed = true; listeners.clear(); inbox.length = 0; S.actors.length = 0; },
    /** the replay record: seed, ordered envelopes with the tick they ran on, significant events, receipts */
    replayLog() { return clone(log); },
    /** can a capsule walk from a to b on the static grid? */
    reachable(a, b) { return !!(nav.isFree(b) && nav.findPath(a, b)); },
    get tick() { return tick; },
    nav,
  };
}

/** Rebuilds a world from a replay log, feeding each envelope on the tick it originally ran. */
export function replay(layout, log, { ticks } = {}) {
  const w = createWorld(layout, { seed: log.seed, scene: log.scene, holdExits: log.holdExits });
  const end = ticks ?? Math.max(0, ...log.envelopes.map((e) => e.tick + 1), ...log.receipts.map((r) => r.tick + 1));
  let i = 0;
  while (w.tick < end) {
    while (i < log.envelopes.length && log.envelopes[i].tick === w.tick) w.enqueue(log.envelopes[i++].envelope);
    w.step(DT);
  }
  return w;
}

// the way the counter faces: from the seller towards the buyer
function face(st) { return st.def.counterFacing ?? norm([st.def.pickup[0] - st.def.seller[0], st.def.pickup[1] - st.def.seller[1]]); }

function centroid(poly) {
  let x = 0, z = 0;
  for (const p of poly) { x += p[0]; z += p[1]; }
  return [x / poly.length, z / poly.length];
}

// Places people go that keep queues, sockets, the through route and the hero's test lane clear.
function precomputeSpots(layout, nav) {
  const sockets = layout.stalls.flatMap((s) => [s.pickup, s.seller, ...s.queue]);
  const tr = layout.throughRoute ?? { z: 0, halfWidth: 1.6 };
  const hero = layout.hero.start;
  const [sx, sz] = layout.size;
  const open = (p, clear) => nav.isFree(p)
    && Math.abs(p[0]) < sx / 2 - 1 && Math.abs(p[1]) < sz / 2 - 1
    && sockets.every((q) => dist(p, q) >= clear)
    && Math.abs(p[1] - tr.z) > tr.halfWidth + 0.3
    && Math.abs(p[0] - hero[0]) > 1.2
    && layout.entries.every((e) => dist(p, e) > 1.5);
  const browse = {};
  for (const s of layout.stalls) {
    const c = centroid(s.footprint);
    browse[s.id] = [];
    for (const r of [1.8, 2.4]) for (let i = 0; i < 16; i++) {
      const p = [c[0] + Math.cos((i * Math.PI) / 8) * r, c[1] + Math.sin((i * Math.PI) / 8) * r];
      if (open(p, 1.0)) browse[s.id].push(p);
    }
  }
  const allBrowse = Object.values(browse).flat();
  const meet = [];
  for (let x = -sx / 2 + 2; x <= sx / 2 - 2; x += 1) for (let z = -sz / 2 + 2; z <= sz / 2 - 2; z += 1) {
    const a = [x, z], b = [x + 1.1, z];
    const far = layout.stalls.every((s) => dist(a, centroid(s.footprint)) > 2.8 && dist(b, centroid(s.footprint)) > 2.8);
    if (far && open(a, 1.5) && open(b, 1.5)) meet.push([a, b]);
  }
  const res = layout.porterReserve?.at ?? layout.entries[0];
  const reservePickup = nav.nearestFree(res);
  const porterIdle = [[res[0] - 1, res[1] + 0.6], [res[0] - 1, res[1] + 1.4]].map((p) => nav.nearestFree(p));
  return { browse, allBrowse, meet, reservePickup, porterIdle };
}
