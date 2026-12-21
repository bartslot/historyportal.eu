import { describe, it, expect } from 'vitest';
import { parseDirection, groundRight } from '../parse.js';
import { commandError } from '../../contracts.js';

const P = (t, o) => parseDirection(t, { actor: 'arissa', cameraRight: [1, 0], ...o });
const near = (a, b) => { expect(a[0]).toBeCloseTo(b[0], 6); expect(a[1]).toBeCloseTo(b[1], 6); };
const refused = (r) => { expect(r.ok).toBe(false); expect(r.commands).toBeUndefined(); expect(r.reason).toBeTruthy(); expect(r.suggestions.length).toBeGreaterThan(0); };

describe('parseDirection: plan section 4 table', () => {
  it('walk to the right: Arissa, +3 m along camera right', () => {
    const r = P('Walk to the right');
    expect(r.ok).toBe(true);
    expect(r.commands).toHaveLength(1);
    expect(r.commands[0]).toMatchObject({ kind: 'walk', actor: 'arissa' });
    near(r.commands[0].delta, [3, 0]);
  });
  it('walk to the left: the opposite vector', () => {
    near(P('walk to the left').commands[0].delta, [-3, 0]);
    near(P('WALK LEFT').commands[0].delta, [-3, 0]);
    near(P('go right').commands[0].delta, [3, 0]);
  });
  it('a distance in metres, digits or words, capped at 50 m', () => {
    near(P('walk 5 metres left').commands[0].delta, [-5, 0]);
    near(P('walk right 2.5 m').commands[0].delta, [2.5, 0]);
    near(P('walk five meters to the right').commands[0].delta, [5, 0]);
    near(P('walk 50m right').commands[0].delta, [50, 0]);
    refused(P('walk 51 metres right'));
    refused(P('walk 5 steps right'));
  });
  it('buy groceries, bread or figs, with synonyms', () => {
    expect(P('Buy groceries').commands).toEqual([{ kind: 'buy', actor: 'arissa', item: 'groceries' }]);
    expect(P('shop for groceries').commands[0].item).toBe('groceries');
    expect(P('go shopping').commands[0].item).toBe('groceries');
    expect(P('get some bread').commands[0].item).toBe('bread');
    expect(P('buy a loaf of bread').commands[0].item).toBe('bread');
    expect(P('purchase figs').commands[0].item).toBe('figs');
    expect(P('buy bread and figs').commands.map((c) => c.item)).toEqual(['bread', 'figs']);
  });
  it('add people defaults to three; add N people takes 1 to 12, digits or words', () => {
    expect(P('Add people').commands).toEqual([{ kind: 'spawn', count: 3 }]);
    expect(P('add 5 people').commands).toEqual([{ kind: 'spawn', count: 5 }]);
    expect(P('add twelve people').commands[0].count).toBe(12);
    expect(P('add one person').commands[0].count).toBe(1);
    expect(P('add a few people').commands[0].count).toBe(3);
  });
  it('stop, wind and reset', () => {
    expect(P('Stop').commands).toEqual([{ kind: 'stop', actor: 'arissa' }]);
    expect(P('wind gust').commands).toEqual([{ kind: 'wind', strength: 'gust' }]);
    expect(P('a gentle breeze').commands).toEqual([{ kind: 'wind', strength: 'breeze' }]);
    expect(P('calm').commands).toEqual([{ kind: 'wind', strength: 'calm' }]);
    expect(P('wind calm').commands).toEqual([{ kind: 'wind', strength: 'calm' }]);
    expect(P('reset market').commands).toEqual([{ kind: 'reset', seed: 210 }]);
  });
  it('uses the actor it is given, and drops a leading actor name', () => {
    expect(parseDirection('stop', { actor: 'porter-1', cameraRight: [1, 0] }).commands[0].actor).toBe('porter-1');
    expect(P('Arissa, walk right').commands[0].kind).toBe('walk');
  });
});

describe('parseDirection: refusals (plan section 9: unknown order, negative count, huge count)', () => {
  it.each([
    ['fly to the moon'],
    ['buy wine'],
    ['buy'],
    ['walk'],
    ['walk forward'],
    ['add -2 people'],
    ['add 0 people'],
    ['add 13 people'],
    ['add 1000000 people'],
    ['add 1e400 people'],
    ['add 2.5 people'],
    ['add many people'],
    ['walk -3 metres right'],
    ['walk 0 metres right'],
    ['walk 99999 metres left'],
    ['walk left and right'],
    ['walk left right'],
    ['wind gust and calm'],
    ['wind'],
    ['right'],
    ["don't walk right"],
    ['buy 3 figs'],
    [''],
    ['   '],
    ['x'.repeat(201)],
    ['alert(1)'],
    ['<img src=x onerror=alert(1)>'],
    ['constructor'],
    ['__proto__'],
  ])('refuses %j with a reason and suggestions', (t) => refused(P(t)));

  it('says why', () => {
    expect(P('add -2 people').reason).toMatch(/negative/);
    expect(P('add 13 people').reason).toMatch(/12/);
    expect(P('walk left and right').reason).toMatch(/Left and right/);
    expect(P('buy wine').reason).toMatch(/wine/);
    expect(P('buy wine').suggestions).toContain('Buy groceries');
  });
  it('does not take a non-string', () => {
    refused(parseDirection(undefined));
    refused(parseDirection({ toString: () => 'stop' }));
  });
});

describe('parseDirection: sequences', () => {
  it('splits on commas and "then", in order', () => {
    const r = P('Walk to the right, then walk to the left');
    expect(r.commands.map((c) => c.kind)).toEqual(['walk', 'walk']);
    near(r.commands[0].delta, [3, 0]);
    near(r.commands[1].delta, [-3, 0]);
    expect(P('buy groceries, add 5 people then wind gust').commands.map((c) => c.kind)).toEqual(['buy', 'spawn', 'wind']);
    expect(P('wind gust, then wind calm').commands.map((c) => c.strength)).toEqual(['gust', 'calm']);
  });
  it('is all or nothing: one bad step refuses the whole sequence', () => {
    refused(P('walk right, buy wine'));
    refused(P('buy groceries, add 40 people'));
    refused(P('add 8 people, add 8 people'));
    refused(P('walk right, then fly, then walk left'));
  });
  it('stop anywhere is an immediate stop on its own', () => {
    for (const t of ['walk right, stop', 'stop then buy groceries', 'walk right and stop', 'buy bread, stop, nonsense']) {
      const r = P(t);
      expect(r.ok).toBe(true);
      expect(r.commands).toEqual([{ kind: 'stop', actor: 'arissa' }]);
      expect(r.note).toBeTruthy();
    }
    expect(P('stop the wind').commands).toEqual([{ kind: 'wind', strength: 'calm' }]);
  });
  it('caps the number of steps', () => refused(P(Array(9).fill('wind gust').join(', '))));
});

describe('parseDirection: camera right, resolved at submission', () => {
  it('projects and normalises on the ground', () => {
    near(groundRight([2, 0]), [1, 0]);
    near(groundRight([0.6, 5, 0.8]), [0.6, 0.8]);
    expect(groundRight([0, 1, 0])).toBeNull();
    expect(groundRight('east')).toBeNull();
  });
  it('a camera turned 90 degrees turns the walk', () => {
    const east = P('walk right', { cameraRight: [1, 0] }).commands[0].delta;
    const south = P('walk right', { cameraRight: [0, 1] }).commands[0].delta;
    near(east, [3, 0]);
    near(south, [0, 3]);
    near(P('walk left', { cameraRight: [0, 1] }).commands[0].delta, [0, -3]);
    // a tilted camera: only its ground direction counts, and the length is still 3 m
    const d = P('walk right', { cameraRight: [3, 2, 4] }).commands[0].delta;
    near(d, [1.8, 2.4]);
    expect(Math.hypot(...d)).toBeCloseTo(3, 6);
  });
  it('refuses a walk when the camera has no ground direction', () => refused(P('walk right', { cameraRight: [0, 1, 0] })));
});

describe('every command passes the contract', () => {
  it.each(['walk right', 'walk 50 m left', 'buy figs', 'add 12 people', 'stop', 'breeze', 'reset market', 'buy bread and figs, then add people'])('%s', (t) => {
    const r = P(t);
    expect(r.ok).toBe(true);
    for (const c of r.commands) expect(commandError(c)).toBeNull();
  });
});
