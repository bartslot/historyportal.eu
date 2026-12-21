// Plan section 9, headless: seed 210, each next command triggered from observed state.
import { describe, it, expect } from 'vitest';
import layout from '../../market-layout.json';
import { CLOCK, AMBIENT_CAP } from '../../contracts.js';
import { createWorld, replay } from '../world.js';

const DT = CLOCK.physicsDt;
let n = 0;
const env = (command, scene = 0) => ({ id: `c${++n}`, scene, tick: 0, command });
const hero = (s) => s.actors.find((a) => a.id === 'arissa');
const fruit = (s) => s.stalls.find((x) => x.id === 'fruit');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function harness(opts = {}) {
  const w = createWorld(layout, { seed: 210, ...opts });
  const receipts = [], events = [];
  w.subscribe((r) => receipts.push(r));
  const send = (command) => { const e = env(command); w.enqueue(e); return e.id; };
  const final = (id) => receipts.filter((r) => r.id === id && ['completed', 'failed', 'cancelled'].includes(r.state)).at(-1);
  /** steps until pred(snapshot) holds; fails the test after maxS simulated seconds */
  const until = (pred, maxS = 120, each) => {
    for (let i = 0; i < maxS / DT; i++) {
      w.step(DT);
      const s = w.snapshot();
      events.push(...s.events);
      each?.(s);
      if (pred(s)) return s;
    }
    throw new Error(`condition not met in ${maxS} s`);
  };
  const run = (seconds, each) => { let s; for (let i = 0; i < seconds / DT; i++) { w.step(DT); s = w.snapshot(); events.push(...s.events); each?.(s); } return s; };
  return { w, receipts, events, send, final, until, run };
}

describe('market population, seed 210', () => {
  it('starts with Arissa and 18 ambient people in the planned roles', () => {
    const s = createWorld(layout, { seed: 210 }).snapshot();
    const count = (role) => s.actors.filter((a) => a.role === role).length;
    expect(s.ambient).toBe(18);
    expect([count('hero'), count('seller'), count('porter'), count('shopper'), count('passer'), count('neighbour')]).toEqual([1, 3, 2, 8, 3, 2]);
    for (const a of s.actors) for (const k of ['id', 'role', 'pos', 'vel', 'facing', 'goal', 'target', 'progress', 'reservation', 'nextDecision', 'lastFailure', 'carrying']) expect(a).toHaveProperty(k);
  });

  for (const [label, d] of [['right, camera east', [0, 3]], ['camera turned 90 degrees', [3, 0]]]) {
    it(`walks +3 m then -3 m and returns within 0.2 m (${label})`, () => {
      const h = harness();
      const start = hero(h.w.snapshot()).pos;
      const a = h.send({ kind: 'walk', actor: 'arissa', delta: d });
      let s = h.until(() => h.final(a));
      expect(h.final(a).state).toBe('completed');
      expect(dist(hero(s).pos, [start[0] + d[0], start[1] + d[1]])).toBeLessThan(0.2);
      const b = h.send({ kind: 'walk', actor: 'arissa', delta: [-d[0], -d[1]] });
      s = h.until(() => h.final(b));
      expect(h.final(b).state).toBe('completed');
      expect(dist(hero(s).pos, start)).toBeLessThan(0.2);
    });
  }

  it('buys groceries: one bundle leaves the fruit stall, Arissa carries exactly one, no success while waiting', () => {
    const h = harness();
    const id = h.send({ kind: 'buy', actor: 'arissa', item: 'groceries' });
    let before = null;
    const s = h.until((s) => {
      const me = hero(s);
      if (!me.carrying) {
        expect(h.receipts.some((r) => r.id === id && r.state === 'completed')).toBe(false);
        before = fruit(s).stock.groceries;
      }
      return h.final(id);
    });
    expect(h.final(id).state).toBe('completed');
    const transfer = h.events.find((e) => e.type === 'transfer' && e.actor === 'arissa');
    expect(transfer).toMatchObject({ stall: 'fruit', item: 'groceries' });
    expect(transfer.stock).toBe(before - 1);
    expect(h.events.filter((e) => e.type === 'transfer' && e.actor === 'arissa')).toHaveLength(1);
    expect(hero(s).carrying).toMatchObject({ item: 'groceries', count: 1, from: 'fruit' });
    // the completed receipt came after the transfer, not before
    expect(h.final(id).tick).toBeGreaterThanOrEqual(transfer.tick);
    // conservation: start stock + restocks - transfers = stock now
    const restocked = h.events.filter((e) => e.type === 'restock' && e.item === 'groceries' && e.stall === 'fruit').reduce((n, e) => n + e.count, 0);
    const sold = h.events.filter((e) => e.type === 'transfer' && e.item === 'groceries').length;
    expect(fruit(s).stock.groceries).toBe(6 + restocked - sold);
    // a second purchase is refused rather than giving her two baskets
    const again = h.send({ kind: 'buy', actor: 'arissa', item: 'bread' });
    h.run(0.1);
    expect(h.final(again)).toMatchObject({ state: 'failed', reason: expect.stringMatching(/hands full/) });
  });

  it('spawns 5 in an isolated fixture: 18 -> 23 ambient, five new people with feasible goals', () => {
    const h = harness({ holdExits: true });
    const before = new Set(h.w.snapshot().actors.map((a) => a.id));
    const id = h.send({ kind: 'spawn', count: 5 });
    h.run(DT);
    expect(h.final(id)).toMatchObject({ state: 'completed', reason: 'spawned 5' });
    let s = h.w.snapshot();
    expect(s.ambient).toBe(23);
    const fresh = s.actors.filter((a) => !before.has(a.id));
    expect(fresh).toHaveLength(5);
    for (const a of fresh) {
      expect(a.goal).not.toBe('idle');
      expect(a.target).not.toBeNull();
      expect(h.w.reachable(a.pos, a.target)).toBe(true);
    }
    s = h.run(20);
    expect(s.ambient).toBe(23); // exits held: nobody leaves
    // the cap: 23 + 12 + 12 stops at 40, and the receipt says exactly how many came
    const a = h.send({ kind: 'spawn', count: 12 });
    const b = h.send({ kind: 'spawn', count: 12 });
    h.run(DT);
    expect(h.final(a).reason).toBe('spawned 12');
    expect(h.final(b).reason).toBe(`spawned 5 of 12 (ambient cap ${AMBIENT_CAP})`);
    expect(h.w.snapshot().ambient).toBe(AMBIENT_CAP);
    const c = h.send({ kind: 'spawn', count: 1 });
    h.run(DT);
    expect(h.final(c).state).toBe('failed');
  });

  it('normal mode reports departures of spawned visitors', () => {
    const h = harness();
    h.send({ kind: 'spawn', count: 6 });
    h.until(() => h.events.some((e) => e.type === 'departure'), 240);
    expect(h.events.find((e) => e.type === 'departure').actor).toMatch(/^visitor-/);
  });

  it('stop during a purchase releases every claim; stop after the transfer keeps the goods', () => {
    const h = harness();
    const id = h.send({ kind: 'buy', actor: 'arissa', item: 'groceries' });
    let s = h.until((s) => hero(s).reservation && dist(hero(s).pos, layout.hero.start) > 2);
    const stock = fruit(s).stock.groceries, reserved = fruit(s).reserved.groceries;
    h.send({ kind: 'stop', actor: 'arissa' });
    s = h.run(DT);
    expect(h.final(id)).toMatchObject({ state: 'cancelled', reason: 'stopped' });
    expect(hero(s).reservation).toBeNull();
    expect(hero(s).carrying).toBeNull();
    expect(fruit(s).queue).not.toContain('arissa');
    expect(fruit(s).reserved.groceries).toBe(reserved - 1);
    expect(fruit(s).stock.groceries).toBe(stock);
    s = h.run(1);
    expect(Math.hypot(...hero(s).vel)).toBeLessThan(0.01);

    const again = h.send({ kind: 'buy', actor: 'arissa', item: 'groceries' });
    s = h.until((s) => hero(s).carrying);
    const after = fruit(s).stock.groceries;
    h.send({ kind: 'stop', actor: 'arissa' });
    s = h.run(DT);
    expect(h.final(again).state).toBe('cancelled');
    expect(hero(s).carrying).toMatchObject({ item: 'groceries', count: 1 });
    expect(fruit(s).stock.groceries).toBe(after);
    expect(h.events.filter((e) => e.type === 'transfer' && e.actor === 'arissa')).toHaveLength(1);
    // the seller is free again and the next buyer can be served
    expect(fruit(s).service?.buyer ?? null).not.toBe('arissa');
    const seller = s.actors.find((a) => a.id === 'seller-fruit');
    expect(dist(seller.pos, layout.stalls[0].seller)).toBeLessThan(0.3);
  });

  it('refuses negative, huge, unknown, stale and duplicate commands without changing anything', () => {
    const a = harness(), b = harness();
    const walk = { kind: 'walk', actor: 'arissa', delta: [0, 2] };
    const first = { id: 'same', scene: 0, tick: 0, command: walk };
    a.w.enqueue(first); b.w.enqueue(first);
    a.run(0.5); b.run(0.5);
    const bad = [
      { id: 'neg', scene: 0, tick: 0, command: { kind: 'spawn', count: -3 } },
      { id: 'huge', scene: 0, tick: 0, command: { kind: 'spawn', count: 1e9 } },
      { id: 'far', scene: 0, tick: 0, command: { kind: 'walk', actor: 'arissa', delta: [1e6, 0] } },
      { id: 'nan', scene: 0, tick: 0, command: { kind: 'walk', actor: 'arissa', delta: [NaN, 0] } },
      { id: 'eval', scene: 0, tick: 0, command: { kind: 'eval', code: 'alert(1)' } },
      { id: 'wine', scene: 0, tick: 0, command: { kind: 'buy', actor: 'arissa', item: 'wine' } },
      { id: 'next', scene: 7, tick: 0, command: walk },
      { id: 'same', scene: 0, tick: 0, command: { kind: 'walk', actor: 'arissa', delta: [0, -2] } }, // repeated Enter
      null, 'walk right',
    ];
    const pre = a.w.snapshot();
    for (const e of bad) expect(a.w.enqueue(e).state).toBe('failed');
    expect(a.receipts.filter((r) => r.state === 'failed')).toHaveLength(bad.length);
    expect(a.receipts.find((r) => r.id === 'same' && r.state === 'failed').reason).toMatch(/duplicate/);
    expect(a.receipts.find((r) => r.id === 'next' && r.state === 'failed').reason).toMatch(/unknown scene/);
    const later = createWorld(layout, { seed: 210, scene: 3 });
    expect(later.enqueue({ id: 'old', scene: 2, tick: 0, command: walk })).toMatchObject({ state: 'failed', reason: 'stale scene 2' });
    const strip = (s) => JSON.stringify({ ...s, events: [] });
    expect(strip(a.w.snapshot())).toBe(strip(pre));
    // and the world carries on exactly as one that never saw them
    const sa = a.run(10), sb = b.run(10);
    expect(strip(sa)).toBe(strip(sb));
    // an unknown actor is refused when the command runs
    const ghost = a.send({ kind: 'stop', actor: 'nobody' });
    a.run(DT);
    expect(a.final(ghost)).toMatchObject({ state: 'failed', reason: 'no actor nobody' });
  });

  it('a new movement order cancels the running one; wind and reset are recorded', () => {
    const h = harness();
    const walk = h.send({ kind: 'walk', actor: 'arissa', delta: [0, 3] });
    h.until((s) => Math.hypot(...hero(s).vel) > 0.5);
    const buy = h.send({ kind: 'buy', actor: 'arissa', item: 'figs' });
    h.run(DT);
    expect(h.final(walk)).toMatchObject({ state: 'cancelled', reason: `replaced by ${buy}` });
    h.send({ kind: 'wind', strength: 'gust' });
    let s = h.run(DT);
    expect(s.wind.strength).toBe('gust');
    h.until((s) => hero(s).carrying, 120);
    h.send({ kind: 'reset', seed: 210 });
    s = h.run(DT);
    const fresh = createWorld(layout, { seed: 210 }).snapshot();
    expect(hero(s).carrying).toBeNull();
    expect(s.stalls.map((x) => x.stock)).toEqual(fresh.stalls.map((x) => x.stock));
    expect(s.wind.strength).toBe('calm');
  });

  it('recovers from a blocked queue: claims are released with a failure, nobody stays stuck', () => {
    const h = harness();
    // Arissa walks onto the fruit pickup socket and stands there
    const start = layout.hero.start, pickup = layout.stalls[0].pickup;
    const w1 = h.send({ kind: 'walk', actor: 'arissa', delta: [pickup[0] - start[0], pickup[1] - start[1]] });
    h.until(() => h.final(w1));
    // an ambient shopper is sent to buy figs there
    const buyer = h.w.snapshot().actors.find((a) => a.role === 'shopper' && !a.carrying && !a.reservation).id;
    const order = h.send({ kind: 'buy', actor: buyer, item: 'figs' });
    const lastMove = new Map();
    const s = h.run(40, (s) => {
      for (const a of s.actors) {
        const prev = lastMove.get(a.id);
        if (!prev || dist(prev.pos, a.pos) > 0.1 || !a.target || dist(a.pos, a.target) < 0.3) lastMove.set(a.id, { pos: a.pos, tick: s.tick });
      }
    });
    expect(h.final(order)).toMatchObject({ state: 'failed', reason: 'blocked at fruit' });
    expect(fruit(s).queue).not.toContain(buyer);
    // no actor has wanted to move (target more than 0.3 m away) and not moved for more than 8 s
    for (const [id, m] of lastMove) expect(s.tick - m.tick, id).toBeLessThan(8 / DT);
    // Arissa steps away and the stall serves again
    const transfersBefore = h.events.filter((e) => e.type === 'transfer' && e.stall === 'fruit').length;
    h.send({ kind: 'walk', actor: 'arissa', delta: [-2, 2] });
    const order2 = h.send({ kind: 'buy', actor: buyer, item: 'figs' });
    h.until(() => h.final(order2), 120);
    expect(h.final(order2).state).toBe('completed');
    expect(h.events.filter((e) => e.type === 'transfer' && e.stall === 'fruit').length).toBeGreaterThan(transfersBefore);
  });

  it('replays the same seed and envelopes to the same task outcomes', () => {
    const h = harness();
    const a = h.send({ kind: 'walk', actor: 'arissa', delta: [0, 3] });
    h.until(() => h.final(a));
    h.send({ kind: 'spawn', count: 4 });
    const b = h.send({ kind: 'buy', actor: 'arissa', item: 'groceries' });
    h.until(() => h.final(b));
    h.send({ kind: 'wind', strength: 'breeze' });
    h.run(5);
    const log = h.w.replayLog();
    expect(log.seed).toBe(210);
    expect(log.envelopes.map((e) => e.envelope.command.kind)).toEqual(['walk', 'spawn', 'buy', 'wind']);
    const r = replay(layout, log, { ticks: h.w.tick });
    const outcomes = (rs) => rs.filter((x) => x.state !== 'accepted').map((x) => `${x.id}:${x.state}:${x.tick}:${x.reason ?? ''}`);
    expect(outcomes(r.replayLog().receipts)).toEqual(outcomes(log.receipts));
    const sig = (es) => es.filter((e) => ['transfer', 'claim', 'spawn', 'restock', 'failure', 'departure'].includes(e.type)).map((e) => `${e.tick}:${e.type}:${e.actor}`);
    expect(sig(r.replayLog().events)).toEqual(sig(log.events));
    const ha = hero(h.w.snapshot()), hb = hero(r.snapshot());
    expect(dist(ha.pos, hb.pos)).toBeLessThan(0.01);
  });

  it('runs 60 simulated seconds with 40 ambient people well under real time', () => {
    const h = harness({ holdExits: true });
    h.send({ kind: 'spawn', count: 12 });
    h.send({ kind: 'spawn', count: 10 });
    h.run(DT);
    expect(h.w.snapshot().ambient).toBe(40);
    h.send({ kind: 'buy', actor: 'arissa', item: 'groceries' });
    const t0 = performance.now();
    let bad = 0;
    for (let i = 0; i < 60 / DT; i++) {
      h.w.step(DT);
      if (i % 30 === 0) for (const a of h.w.snapshot().actors) if (!Number.isFinite(a.pos[0]) || !h.w.nav.isFree(a.pos)) bad++;
    }
    const ms = performance.now() - t0;
    console.log(`[market perf] 60 s simulated, 41 actors, ${3600} steps: ${ms.toFixed(0)} ms (${(ms / 3600).toFixed(3)} ms/step)`);
    expect(bad).toBe(0);
    expect(ms).toBeLessThan(15000);
    // stock never goes negative and reservations never exceed stock
    for (const st of h.w.snapshot().stalls) for (const [k, v] of Object.entries(st.stock)) { expect(v).toBeGreaterThanOrEqual(0); expect(st.reserved[k] ?? 0).toBeLessThanOrEqual(v); }
  });
});
