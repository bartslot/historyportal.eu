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

/** The prices of the city a team stands in ({item: n|null}), or {} on the road. */
export function pricesAt (board, index) {
  const stop = stopAt(board, index)
  return (stop && board?.prices?.[stop.id]) || {}
}

/** What a city pays for one good: price - 1 (never under 1), Urgench +1 (goods sell readily there). */
export function sellPrice (price, cityId) {
  if (!Number.isFinite(price)) return null
  return Math.max(1, price - 1) + (cityId === 'urgench' ? 1 : 0)
}

/** Animals sell for half the city's price, rounded down. */
export function animalSellPrice (price) {
  return Number.isFinite(price) ? Math.floor(price / 2) : null
}

/**
 * Provisions the team's animals eat entering stop `index`, with the gate dials applied the server's way
 * (CaravanTeam: fast pace one less, never under 0, then half rations half of that, rounded up).
 * null: the animals cannot go there.
 */
export function stopCost (board, team, index) {
  const stop = stopAt(board, index)
  const kind = team?.transport
  if (!stop || !kind || kind === 'none') return null
  const base = board?.eats?.[stop.land]?.[kind]
  if (!Number.isFinite(base)) return null
  const paced = team.pace === 'fast' ? Math.max(0, base - 1) : base
  return team.rations === 'half' ? Math.ceil(paced / 2) : paced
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
  return null
}

/** Why the Travel on button is greyed, or null. */
export function travelBlocker (team, state) {
  if (state?.phase !== 'playing') return 'The game has not started yet.'
  if (team?.card) return 'Choose what to do first.'
  if (Number(team?.moved_turn) >= Number(state?.turn)) return 'Wait for the next turn.'
  return null
}

/** The numbers the HUD shows. */
export function hudValues (team, state) {
  return {
    silver: Number(team?.silver) || 0,
    health: Number(team?.health) || 0,
    provisions: Number(team?.provisions) || 0,
    load: Number(team?.load) || 0,
    capacity: Number(team?.capacity) || 0,
    turn: Number(state?.turn) || 0,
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

/** Teams in finishing order: score (silver when no score yet) high to low, ties by health. */
export function rankTeams (teams) {
  const worth = (tm) => (Number.isFinite(tm?.score) ? tm.score : Number(tm?.silver) || 0)
  return [...(teams ?? [])].sort((a, b) => worth(b) - worth(a) || (Number(b.health) || 0) - (Number(a.health) || 0))
}

/**
 * Places in rankTeams' order; teams equal on both score and health share one (1, 1, 3), so the
 * board and every device name the same place. @returns {{team: object, place: number}[]}
 */
export function places (teams) {
  const worth = (tm) => (Number.isFinite(tm?.score) ? tm.score : Number(tm?.silver) || 0)
  const sorted = rankTeams(teams)
  let place = 0
  return sorted.map((team, i) => {
    const prev = sorted[i - 1]
    if (!prev || worth(prev) !== worth(team) || (Number(prev.health) || 0) !== (Number(team.health) || 0)) place = i + 1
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

/** A stable key for one event (the server keeps the last 20, so an index is not stable). */
export function eventKey (e) {
  return [e?.turn, e?.type, e?.land ?? '', e?.flag ?? '', e?.stop ?? ''].join('|')
}

/** The events not seen before, and the updated seen set (a new Set; the old one is left alone). */
export function freshEvents (events, seen) {
  const list = Array.isArray(events) ? events : []
  const fresh = list.filter(e => !seen.has(eventKey(e)))
  return { fresh, seen: new Set([...seen, ...list.map(eventKey)]) }
}
