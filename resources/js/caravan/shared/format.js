/**
 * Pure helpers for the caravan game's front-ends (team device and class board), v2
 * (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md). No DOM, no fetch: everything here
 * reads the server's state and board config ({cities, roads, animals, rounds}) and returns plain values,
 * so vitest covers it. The server is the only judge: what is worked out here is what a screen SHOWS
 * before a tap (why a button is greyed); the tap itself is checked by the server.
 */

export const ANIMALS = ['camels', 'horses', 'donkeys']

/** English, passed through t() where they are shown. */
export const ANIMAL_LABELS = { camels: 'Camels', horses: 'Horses', donkeys: 'Donkeys' }
/** The animals inside a sentence ("Your horses are on Tana – Saray."). */
export const ANIMAL_WORDS = { camels: 'camels', horses: 'horses', donkeys: 'donkeys' }
export const ANIMAL_IMAGES = { camels: 'camel.webp', horses: 'horse.webp', donkeys: 'donkey.webp' }
export const PHASE_LABELS = { lay: 'Lay your animals', travel: 'Travel' }
/** F9: the whole game in three lines, on the tablet's and the board's lobby. */
export const RULES = [
  'Lay an animal on any road. Roads from your city help you most.',
  'In Travel, go along a road with an animal: pay 1 card of that animal.',
  'Every new city gives a seal.',
]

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

/** A city of the board config by id, or null. */
export function cityOf (board, id) {
  return (board?.cities ?? []).find(c => c?.id === id) ?? null
}

/** "Tana – Saray": a road by its two cities, each named by `name(cityId)` (the caller translates). */
export function roadLabel (road, name = (id) => id) {
  return `${name(road?.a)} – ${name(road?.b)}`
}

/** The roads that leave a city: [{road, to}], in the board's order. */
export function roadsFrom (board, city) {
  return (board?.roads ?? [])
    .filter(r => r.a === city || r.b === city)
    .map(road => ({ road, to: road.a === city ? road.b : road.a }))
}

/**
 * What a travel row shows for each road from the team's city (D2): the animal on it (null: none) and
 * whether the team may go; `why` says why not: 'no_animal' or 'no_card'.
 * @returns {{road: object, to: string, animal: ?string, ok: boolean, why: ?string}[]}
 */
export function travelOptions (board, state, team) {
  return roadsFrom(board, team?.city).map(({ road, to }) => {
    const animal = state?.roads?.[road.id]?.animal ?? null
    const why = !animal ? 'no_animal' : (Number(team?.hand?.[animal]) || 0) < 1 ? 'no_card' : null
    return { road, to, animal, ok: !why, why }
  })
}

/** The road this team laid its animal on this round: {road: id, animal}, or null. */
export function laidBy (state, flag) {
  const hit = Object.entries(state?.roads ?? {}).find(([, r]) => r?.flag === flag)
  return hit ? { road: hit[0], animal: hit[1].animal } : null
}

/** Seconds between the server's clock and this screen's (state.now is the server's unix time). */
export function clockOffset (state, nowMs = Date.now()) {
  return Number.isFinite(state?.now) ? state.now - nowMs / 1000 : 0
}

/** Whole seconds left until `endsAt` (unix s) on the server's clock; null without one. */
export function secondsLeft (endsAt, offset = 0, nowMs = Date.now()) {
  if (!Number.isFinite(endsAt)) return null
  return Math.max(0, Math.ceil(endsAt - (nowMs / 1000 + offset)))
}

export const sealCount = (team) => (Array.isArray(team?.seals) ? team.seals.length : 0)

const sealedAt = (team) => (Number.isFinite(team?.sealed_at) ? team.sealed_at : Infinity)

/**
 * The ranking (S8, F5): most seals first; on equal seals, the team that reached them first (its
 * `sealed_at`, the server's event order). 0 only for teams that never got a seal: they share a place.
 */
export function compareTeams (a, b) {
  const bySeals = sealCount(b) - sealCount(a)
  if (bySeals) return bySeals
  const x = sealedAt(a)
  const y = sealedAt(b)
  return x === y ? 0 : x < y ? -1 : 1
}

/**
 * Places by seals, then who reached them first; teams with no seal share one (1, 2, 3, 3), so the board
 * and every device name the same place as the server. @returns {{team: object, place: number}[]}
 */
export function places (teams) {
  const sorted = [...(teams ?? [])].sort(compareTeams)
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

/** Flags another tablet may not pick: flags_taken (a released flag is not in it), else the teams not released. */
export function takenFlags (state) {
  return new Set(state?.flags_taken ?? (state?.teams ?? []).filter(tm => !tm.released).map(tm => tm.flag))
}
