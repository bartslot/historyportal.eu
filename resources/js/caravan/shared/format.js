/**
 * Pure helpers for the caravan game's front-ends (team device and class board). No DOM, no fetch:
 * everything here reads the server's state and board config (docs/superpowers/specs/2026-12-02-caravan-*.md)
 * and returns plain values, so vitest covers it.
 *
 * The server is the only judge of the rules. What is computed here is what a screen SHOWS before a tap
 * (a price, a cost, why a button is greyed); the tap itself is always checked by the server.
 */

export const LANDS = ['steppe', 'river', 'desert', 'road', 'mountains']
export const GOODS = ['linen', 'cloth', 'furs']
export const KINDS = ['oxcart', 'horses', 'camels', 'donkeys']
export const MAX_HEALTH = 5

/** Land colours (content, not chrome): the route, the event cards, the stop chips. Dark text reads on all five. */
export const LAND_COLOURS = {
  steppe: '#8f9d52',
  river: '#5b93b8',
  desert: '#cfa865',
  road: '#a8876a',
  mountains: '#8e98a8',
}

/** English labels, passed through t() where they are shown. */
export const LAND_LABELS = { steppe: 'Steppe', river: 'River', desert: 'Desert', road: 'Road', mountains: 'Mountains' }
export const ITEM_LABELS = { linen: 'Linen', cloth: 'Cloth', furs: 'Furs', provisions: 'Provisions' }
/** The same goods inside a sentence ("3 linen to Urgench"), passed through t() too. */
export const ITEM_WORDS = { linen: 'linen', cloth: 'cloth', furs: 'furs' }
export const KIND_LABELS = { none: 'No animals', oxcart: 'Ox-cart', horses: 'Horses', camels: 'Camels', donkeys: 'Donkeys' }
export const KIND_IMAGES = { oxcart: 'ox-wagon.webp', horses: 'horse.webp', camels: 'camel.webp', donkeys: 'donkey.webp' }

/** "+3", "-2", "0". */
export function signed (n) {
  const v = Math.round(Number(n) || 0)
  return v > 0 ? `+${v}` : String(v)
}

/** One merchant family from flags.json, with safe fallbacks for a missing or partial entry. */
export function flagInfo (flags, id) {
  const f = (Array.isArray(flags) ? flags : []).find(x => x?.id === id) ?? {}
  const colours = [f.colours, f.colors].find(Array.isArray) ?? []
  return {
    id,
    family: typeof f.family === 'string' && f.family ? f.family : String(id ?? ''),
    city: typeof f.city === 'string' ? f.city : '',
    colours: colours.filter(c => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c)),
  }
}

/** A round swatch's background from a family's colours: equal stripes, or a neutral grey. */
export function swatchBackground (colours) {
  const list = (colours ?? []).slice(0, 4)
  if (!list.length) return '#64748b'
  if (list.length === 1) return list[0]
  const step = 100 / list.length
  return `linear-gradient(180deg, ${list.map((c, i) => `${c} ${Math.round(i * step)}% ${Math.round((i + 1) * step)}%`).join(', ')})`
}

export function stopAt (board, index) {
  return board?.stops?.[index] ?? null
}

/** A team's price for one item where it stands (`prices.here`, the server's): {buy, sell}, null where not traded. */
export function priceHere (team, item) {
  const p = team?.prices?.here?.[item]
  const fin = (v) => (Number.isFinite(v) ? v : null)
  return { buy: fin(p?.buy), sell: fin(p?.sell) }
}

/**
 * Which prices moved between two `prices.here` snapshots of the same place: {item: {buy?: 'up'|'down',
 * sell?: 'up'|'down'}}, only the ones that changed. A price that appears or goes away is not a move.
 */
export function priceMoves (prev, next) {
  const out = {}
  for (const [item, p] of Object.entries(next ?? {})) {
    for (const side of ['buy', 'sell']) {
      const a = prev?.[item]?.[side]
      const b = p?.[side]
      if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) continue
      out[item] = { ...out[item], [side]: b > a ? 'up' : 'down' }
    }
  }
  return out
}

/**
 * The trade a market row shows for a good (fix round 4, D41): the best price it fetches in any city ahead
 * (`prices.best`, the server's) and the gain per unit against buying it here, only when there is one.
 * {city: stopIndex, price, gain: n|null}, or null when no city ahead buys it.
 */
export function bestAhead (team, item) {
  const best = team?.prices?.best?.[item]
  if (!best || !Number.isFinite(best.sell)) return null
  const buy = priceHere(team, item).buy
  const gain = buy === null ? null : best.sell - buy
  return { city: best.city, price: best.sell, gain: gain > 0 ? gain : null }
}

/**
 * The leg ahead against what the team carries: {kind, have, need, short}. `need` null: its animals
 * cannot go (an ox-cart into the mountains), which counts as short. null without animals or a leg.
 */
export function legNeed (team) {
  const kind = team?.transport
  if (!team?.leg || !kind || kind === 'none') return null
  const need = team.leg.need?.[kind]
  const have = Number(team.provisions) || 0
  return Number.isFinite(need) ? { kind, have, need, short: have < need } : { kind, have, need: null, short: true }
}

/** The first city after stop `index` (where a news's "next city" is). */
export function nextCity (board, index) {
  return (board?.stops ?? []).findIndex((s, i) => i > index && s.kind === 'city')
}

/** A city given as a stop index or a stop id ("urgench"), as its index; -1 when unknown. */
export function cityIndex (board, ref) {
  if (Number.isInteger(ref)) return ref
  return (board?.stops ?? []).findIndex(s => s.id === ref)
}

/** The deposit an order costs when the board config does not say, and how many a team holds (round 3, draft; the server's rules). */
export const ORDER_DEPOSIT = 5
export const MAX_ORDERS = 2

/** An order from the board config's `orders` by id; an order object is returned as it is. */
export function orderById (board, ref) {
  if (ref && typeof ref === 'object') return ref
  return (board?.orders ?? []).find(o => o?.id === ref) ?? null
}

/** The orders a city offers (board config `orders` whose `from` is that stop). */
export function cityOffers (board, index) {
  return (board?.orders ?? []).filter(o => cityIndex(board, o?.from) === index)
}

/**
 * A team's held orders as chips and rows: {id, item, qty, reward, deposit, to: stopIndex, have, here},
 * `here` true in the order's destination city (deliver there, or lose it on leaving).
 */
export function heldOrders (team, board) {
  return (team?.orders ?? []).map(o => {
    const to = cityIndex(board, o.to)
    return {
      id: o.id,
      item: o.item,
      qty: Number(o.qty) || 0,
      reward: Number(o.reward) || 0,
      deposit: Number(o.deposit ?? ORDER_DEPOSIT) || 0,
      to,
      have: Number(team.goods?.[o.item]) || 0,
      here: team.status === 'city' && to === team.stop,
    }
  })
}

/** Hearts lost when leaving a city with these dials. */
export function leaveHealthCost ({ pace, rations } = {}) {
  return (pace === 'fast' ? 1 : 0) + (rations === 'half' ? 1 : 0)
}

/** Why the Leave button is greyed (the server's own wording), or null. */
export function leaveBlocker (team, phase) {
  if (phase !== 'playing') return 'The game has not started yet.'
  if (!team?.transport || team.transport === 'none') return 'Buy animals at the stable first.'
  if (Number(team.load) > Number(team.capacity)) return 'Your animals cannot carry more.'
  if (leaveHealthCost(team) > 0 && leaveHealthCost(team) >= Number(team.health)) return 'Your caravan is too tired for that. Choose a normal pace and full rations.'
  return null
}

/** Why the Travel on button is greyed, or null. */
export function travelBlocker (team, state) {
  if (state?.phase !== 'playing') return 'The game has not started yet.'
  if (team?.card) return 'Choose what to do first.'
  return null
}

/** The numbers the HUD shows. */
export function hudValues (team) {
  return {
    silver: Number(team?.silver) || 0,
    health: Number(team?.health) || 0,
    provisions: Number(team?.provisions) || 0,
    load: Number(team?.load) || 0,
    capacity: Number(team?.capacity) || 0,
  }
}

/** The keys whose value differs between two HUD snapshots (none on the first one). */
export function changedKeys (prev, next) {
  if (!prev) return []
  return Object.keys(next).filter(k => prev[k] !== next[k])
}

/** A card result's changes as a flat list for chips: [{key: 'silver'|'health'|'provisions'|good, amount}]. */
export function changeList (changes) {
  if (!changes || typeof changes !== 'object') return []
  const out = ['silver', 'health', 'provisions']
    .filter(k => Number(changes[k]))
    .map(k => ({ key: k, amount: Number(changes[k]) }))
  for (const [item, n] of Object.entries(changes.goods ?? {})) {
    if (Number(n)) out.push({ key: item, amount: Number(n) })
  }
  return out
}

const num = (v) => Number(v) || 0
const worth = (tm) => (Number.isFinite(tm?.score) ? tm.score : num(tm?.silver))

/**
 * The ranking (fix round 1, S4, the server's order): teams that reached Almaliq first, by score then
 * health; then the others by how far they got (stop), then silver (their score once the game is over),
 * then health. 0 = equal on the whole key, so the two share a place.
 */
export function compareTeams (a, b) {
  const done = (tm) => (tm?.status === 'finished' ? 1 : 0)
  if (done(a) !== done(b)) return done(b) - done(a)
  if (done(a)) return worth(b) - worth(a) || num(b.health) - num(a.health)
  return num(b.stop) - num(a.stop) || worth(b) - worth(a) || num(b.health) - num(a.health)
}

/** Teams in finishing order (compareTeams). */
export function rankTeams (teams) {
  return [...(teams ?? [])].sort(compareTeams)
}

/**
 * Places in rankTeams' order; teams equal on the whole key share one (1, 1, 3), so the board and every
 * device name the same place. @returns {{team: object, place: number}[]}
 */
export function places (teams) {
  const sorted = rankTeams(teams)
  let place = 0
  return sorted.map((team, i) => {
    if (i === 0 || compareTeams(sorted[i - 1], team) !== 0) place = i + 1
    return { team, place }
  })
}

/** 1-based place of a flag (shared on a tie), or null. */
export function rankOf (teams, flag) {
  return places(teams).find(p => p.team.flag === flag)?.place ?? null
}

/** Flags per stop index, in the server's team order: [[flag, ...], ...] with one entry per stop. */
export function teamsByStop (teams, stopCount) {
  const out = Array.from({ length: Math.max(0, stopCount) }, () => [])
  for (const tm of teams ?? []) {
    if (Number.isInteger(tm?.stop) && out[tm.stop]) out[tm.stop].push(tm.flag)
  }
  return out
}

/**
 * A stable key for one event (the server keeps the last 20, so an index is not stable): its `id` (round 3,
 * the game's event_seq), or for a state from before ids its turn, type, land, flag and stop.
 */
export function eventKey (e) {
  if (e?.id !== undefined && e?.id !== null) return `id:${e.id}`
  return [e?.turn, e?.type, e?.land ?? '', e?.flag ?? '', e?.stop ?? ''].join('|')
}

/** The events not seen before, and the updated seen set (a new Set; the old one is left alone). */
export function freshEvents (events, seen) {
  const list = Array.isArray(events) ? events : []
  const fresh = list.filter(e => !seen.has(eventKey(e)))
  return { fresh, seen: new Set([...seen, ...list.map(eventKey)]) }
}

/** Flags another tablet may not pick: flags_taken (a released flag is not in it), else the teams not released. */
export function takenFlags (state) {
  return new Set(state?.flags_taken ?? (state?.teams ?? []).filter(tm => !tm.released).map(tm => tm.flag))
}

/** What raiders took from a robbed team, {silver, goods} with goods counted over every kind; null when the server did not say. */
export function raidLoss (lost) {
  if (!lost || typeof lost !== 'object') return null
  return { silver: num(lost.silver), goods: Object.values(lost.goods ?? {}).reduce((sum, n) => sum + num(n), 0) }
}

/** A stop whose name is just its land's name ("Steppe" in the steppe): its land chip would only repeat it. */
export function namedAfterLand (stop, ...labels) {
  const name = String(stop?.name ?? '').trim().toLowerCase()
  return !!name && [LAND_LABELS[stop?.land], ...labels].some(l => typeof l === 'string' && l.trim().toLowerCase() === name)
}
