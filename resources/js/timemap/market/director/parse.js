// The director's typed orders (plan section 4): a small, case-insensitive grammar, never eval.
// parseDirection(text, { actor, cameraRight }) -> { ok:true, commands, labels } | { ok:false, reason, suggestions }.
// The whole sequence is checked before any command is returned: all or nothing.

import { commandError, MAX_SPAWN_PER_REQUEST } from '../contracts.js';

export const MAX_TEXT = 200;
export const MAX_STEPS = 8;
export const MAX_WALK_M = 50;
export const DEFAULT_WALK_M = 3;
export const DEFAULT_SPAWN = 3;
export const RESET_SEED = 210;

export const SUGGEST = Object.freeze({
  any: ['Walk to the right', 'Buy groceries', 'Add 5 people', 'Wind gust', 'Stop'],
  walk: ['Walk to the right', 'Walk to the left', 'Walk 5 metres right'],
  buy: ['Buy groceries', 'Buy bread', 'Buy figs'],
  spawn: ['Add people', 'Add 5 people'],
  wind: ['Wind gust', 'Breeze', 'Calm'],
});

const WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const NUM = `(?:[+-]?\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?|${Object.keys(WORDS).join('|')})`;
const METRE = '(?:m|metres?|meters?)';

const fail = (reason, kind = 'any') => ({ ok: false, reason, kind });
const done = (command, label) => ({ ok: true, items: [{ command, label }] });

/** a number token -> { value } or { error } */
function num(tok, what) {
  if (tok in WORDS) return { value: WORDS[tok] };
  const v = Number(tok);
  if (!Number.isFinite(v)) return { error: `That ${what} is too large.` };
  if (v < 0) return { error: `A ${what} cannot be negative.` };
  if (v === 0) return { error: `A ${what} of zero does nothing.` };
  return { value: v };
}

/** cameraRight [x, z] (or [x, y, z]) projected on the ground and normalised; null when it has no ground length */
export function groundRight(v) {
  if (!Array.isArray(v) || (v.length !== 2 && v.length !== 3)) return null;
  const x = Number(v[0]), z = Number(v[v.length - 1]);
  const len = Math.hypot(x, z);
  if (!Number.isFinite(len) || len < 1e-6) return null;
  return [x / len, z / len];
}

// ---- single orders ---------------------------------------------------------------------------

const STOP_RE = /^(?:stop|halt|freeze|cancel|stand still|stay still|stay there|wait)(?: (?:now|there|here|walking|moving|shopping|it|that))?$/;
const RESET_RE = /^(?:reset|restart|start over|start again)(?: (?:the )?(?:market|scene|everything|all|world))?$/;

const WIND_VOCAB = new Set(['a', 'an', 'the', 'of', 'some', 'wind', 'gust', 'gusts', 'gusty', 'windy', 'breeze', 'breezy', 'light',
  'gentle', 'soft', 'strong', 'calm', 'no', 'still', 'off', 'stop', 'make', 'it', 'let', 'blow', 'trigger', 'send', 'now', 'air']);
function parseWind(c) {
  const toks = c.split(' ');
  if (!toks.some((t) => /^(?:wind|gusts?|gusty|windy|breezy?|breeze|calm)$/.test(t))) return null;
  if (!toks.every((t) => WIND_VOCAB.has(t))) return null;
  const has = (...w) => w.some((x) => toks.includes(x));
  const found = new Set();
  if (has('gust', 'gusts', 'gusty', 'windy')) found.add('gust');
  if (has('breeze', 'breezy')) found.add('breeze');
  if (has('calm', 'still', 'no', 'off', 'stop')) found.add('calm');
  if (!found.size && has('strong')) found.add('gust');
  if (!found.size && has('light', 'gentle', 'soft')) found.add('breeze');
  if (found.size > 1) return fail('That asks for two kinds of wind at once. Pick one.', 'wind');
  if (!found.size) return fail('Which wind? A gust, a breeze or calm.', 'wind');
  const strength = [...found][0];
  return done({ kind: 'wind', strength }, strength === 'gust' ? 'Wind gust' : strength === 'breeze' ? 'Breeze' : 'Calm');
}

const SPAWN_RE = new RegExp(`^(?:add|spawn|bring(?: in)?|more)(?: (.+?))? (?:people|persons|person|shoppers?|romans?|villagers?|citizens?)(?: in)?$`);
function parseSpawn(c) {
  if (c === 'more people' || c === 'more') return c === 'more' ? null : done({ kind: 'spawn', count: DEFAULT_SPAWN }, `Add ${DEFAULT_SPAWN} people`);
  const m = SPAWN_RE.exec(c);
  if (!m) return /^(?:add|spawn)\b/.test(c) ? fail('Add how many people? For example: Add 5 people.', 'spawn') : null;
  let q = (m[1] ?? '').replace(/^(?:another|more|new)$/, '').replace(/ (?:more|new|extra)$/, '').trim();
  let count;
  if (!q || q === 'some' || q === 'a few' || q === 'few' || q === 'more' || q === 'extra') count = DEFAULT_SPAWN;
  else if (q === 'a couple of' || q === 'a couple' || q === 'couple of') count = 2;
  else if (new RegExp(`^${NUM}$`).test(q)) {
    const n = num(q, 'number of people');
    if (n.error) return fail(n.error, 'spawn');
    if (!Number.isInteger(n.value)) return fail('People come in whole numbers.', 'spawn');
    count = n.value;
  } else return fail('Add how many people? Use a number from 1 to 12.', 'spawn');
  if (count > MAX_SPAWN_PER_REQUEST) return fail(`Up to ${MAX_SPAWN_PER_REQUEST} people per order.`, 'spawn');
  return done({ kind: 'spawn', count }, `Add ${count} ${count === 1 ? 'person' : 'people'}`);
}

const ITEM = { groceries: 'groceries', grocery: 'groceries', food: 'groceries', vegetables: 'groceries', veg: 'groceries', produce: 'groceries',
  fruit: 'groceries', shopping: 'groceries', bread: 'bread', loaf: 'bread', loaves: 'bread', figs: 'figs', fig: 'figs' };
const BUY_VERB = /^(?:buy|purchase|shop for|go shopping for|do the shopping for|get|fetch|grab|pick up)(?: (.*))?$/;
function parseBuy(c, actor) {
  if (/^(?:go shopping|do the shopping|shop|go to the market)$/.test(c)) return done({ kind: 'buy', actor, item: 'groceries' }, 'Buy groceries');
  const m = BUY_VERB.exec(c);
  if (!m) return null;
  const strict = /^(?:buy|purchase|shop|go shopping|do the shopping)/.test(c);
  let rest = (m[1] ?? '').trim();
  for (;;) {
    const r = rest.replace(/^(?:some|a|an|the|one|fresh|a loaf of|a basket of|a bag of|a bundle of|loaf of|basket of|bag of|bundle of|of|me|us|her)\b ?/, '');
    if (r === rest) break;
    rest = r;
  }
  if (!rest) return strict ? fail('Buy what? Groceries, bread or figs.', 'buy') : null;
  if (new RegExp(`^${NUM} `).test(rest)) return fail('Buy takes one bundle at a time. Try: Buy figs.', 'buy');
  const item = ITEM[rest];
  if (item) return done({ kind: 'buy', actor, item }, `Buy ${item}`);
  if (!strict) return null;
  return fail(`Nobody here sells ${rest.slice(0, 30)}. Try groceries, bread or figs.`, 'buy');
}

const WALK_VERB = '(?:walk|go|move|step|head|stroll)';
const DIST = `(?:(${NUM}) ?(${METRE}|[a-z]+)?)`;
const WALK_RE = new RegExp(`^${WALK_VERB}(?: (?:over|along|on))?(?: ${DIST})?(?: (?:to|towards|toward|over to|on)(?: the| her| your)?)? (left|right)(?: ${DIST})?$`);
function parseWalk(c, actor, right) {
  if (!new RegExp(`^${WALK_VERB}\\b`).test(c)) return null;
  if (/\bleft\b/.test(c) && /\bright\b/.test(c)) return fail('Left and right at once. Pick one way.', 'walk');
  const m = WALK_RE.exec(c);
  if (!m) {
    if (!/\b(?:left|right)\b/.test(c)) return fail('Walk which way? Left or right.', 'walk');
    return fail('Say it as: Walk 5 metres right.', 'walk');
  }
  const [, n1, u1, dir, n2, u2] = m;
  if (n1 && n2) return fail('Give one distance.', 'walk');
  const tok = n1 ?? n2, unit = u1 ?? u2;
  let dist = DEFAULT_WALK_M;
  if (tok) {
    if (unit && !new RegExp(`^${METRE}$`).test(unit)) return fail('Distances are in metres. Try: Walk 5 metres right.', 'walk');
    const n = num(tok, 'distance');
    if (n.error) return fail(n.error, 'walk');
    if (n.value > MAX_WALK_M) return fail(`That is further than ${MAX_WALK_M} m. Try a shorter walk.`, 'walk');
    dist = n.value;
  } else if (unit) return fail('Say it as: Walk 5 metres right.', 'walk');
  if (!right) return fail('The camera direction is not known yet. Try again in a moment.', 'walk');
  const s = dir === 'right' ? dist : -dist;
  return { ok: true, sign: Math.sign(s), items: [{ command: { kind: 'walk', actor, delta: [right[0] * s, right[1] * s] }, label: `Walk ${dist} m ${dir}` }] };
}

function parseSingle(c, actor, right) {
  if (!c) return fail('Empty order.');
  if (STOP_RE.test(c)) return done({ kind: 'stop', actor }, 'Stop');
  if (RESET_RE.test(c)) return done({ kind: 'reset', seed: RESET_SEED }, 'Reset market');
  return parseWind(c) ?? parseSpawn(c) ?? parseBuy(c, actor) ?? parseWalk(c, actor, right)
    ?? (/^(?:left|right)$/.test(c) ? fail(`Did you mean: Walk to the ${c}?`, 'walk') : fail(`Not an order I know: "${c.slice(0, 40)}".`));
}

/** one clause, with "and" joining orders ("buy bread and figs", "walk left and right") */
function parseClause(c, actor, right) {
  const whole = parseSingle(c, actor, right);
  if (whole.ok || !/ and /.test(c)) return whole;
  const parts = c.split(/ and /).map((p) => p.trim());
  const items = [];
  let prevKind = null, walkSign = 0;
  for (const p of parts) {
    let r = parseSingle(p, actor, right);
    if (!r.ok && prevKind === 'walk') { const e = parseSingle(`walk ${p}`, actor, right); if (e.ok) r = e; }
    if (!r.ok && prevKind === 'buy') { const e = parseSingle(`buy ${p}`, actor, right); if (e.ok) r = e; }
    if (!r.ok) return r;
    if (r.sign) {
      if (walkSign && r.sign !== walkSign) return fail('Left and right at once. Pick one way, or say: Walk right, then walk left.', 'walk');
      walkSign = r.sign;
    }
    prevKind = r.items[0].command.kind;
    items.push(...r.items);
  }
  const winds = new Set(items.filter((i) => i.command.kind === 'wind').map((i) => i.command.strength));
  if (winds.size > 1) return fail('That asks for two kinds of wind at once. Pick one.', 'wind');
  return { ok: true, items };
}

function normalise(text, actor) {
  let t = String(text).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim();
  t = t.replace(/[.!?]+$/, '').replace(/\bplease\b/g, '').replace(/\s+/g, ' ').trim();
  const name = String(actor).toLowerCase();
  if (t.startsWith(`${name},`) || t.startsWith(`${name}:`)) t = t.slice(name.length + 1).trim();
  else if (t.startsWith(`${name} `)) t = t.slice(name.length + 1).trim();
  return t;
}

/**
 * @param {string} text what the teacher typed
 * @param {{actor?:string, cameraRight?:number[]}} opts cameraRight is read at submission, so a turned camera turns the walk
 */
export function parseDirection(text, { actor = 'arissa', cameraRight = [1, 0] } = {}) {
  const no = (reason, kind = 'any') => ({ ok: false, reason, suggestions: [...(SUGGEST[kind] ?? SUGGEST.any)] });
  if (typeof text !== 'string') return no('Type an order.');
  if (text.length > MAX_TEXT) return no(`That is too long. Keep an order under ${MAX_TEXT} characters.`);
  const t = normalise(text, actor);
  if (!t) return no('Type an order.');
  if (/\b(?:don't|dont|do not|never|not)\b/.test(t)) return no('Say what to do, not what to avoid.');

  const clauses = t.split(/\s*(?:[,;]|\band then\b|\bthen\b|\bafter that\b)\s*/).map((c) => c.replace(/^and /, '').trim()).filter(Boolean);
  if (!clauses.length) return no('Type an order.');
  if (clauses.length > MAX_STEPS) return no(`Up to ${MAX_STEPS} orders at once.`);

  const right = groundRight(cameraRight);
  const parsed = clauses.map((c) => parseClause(c, actor, right));
  const items = parsed.filter((p) => p.ok).flatMap((p) => p.items);

  // Stop anywhere wins: it is the safe order, and it runs at once on its own.
  const stop = items.find((i) => i.command.kind === 'stop');
  if (stop) {
    const dropped = clauses.length > 1 || items.length > 1;
    return { ok: true, commands: [stop.command], labels: ['Stop'], ...(dropped ? { note: 'Stop runs on its own. The rest was not sent.' } : {}) };
  }

  const bad = parsed.find((p) => !p.ok);
  if (bad) return no(bad.reason, bad.kind);
  if (items.length > MAX_STEPS) return no(`Up to ${MAX_STEPS} orders at once.`);
  const people = items.reduce((n, i) => n + (i.command.kind === 'spawn' ? i.command.count : 0), 0);
  if (people > MAX_SPAWN_PER_REQUEST) return no(`Up to ${MAX_SPAWN_PER_REQUEST} people per order.`, 'spawn');
  for (const i of items) {
    const e = commandError(i.command);
    if (e) return no(`Cannot send that: ${e}.`);
  }
  return { ok: true, commands: items.map((i) => i.command), labels: items.map((i) => i.label) };
}
