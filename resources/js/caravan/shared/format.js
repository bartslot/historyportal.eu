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

/** The ranking (S8): most seals first; 0 = equal seals, so the two share a place. */
export function compareTeams (a, b) {
  return sealCount(b) - sealCount(a)
}

/**
 * Places by seals, in the given order for equal seals; equal seals share one (1, 1, 3), so the board and
 * every device name the same place. @returns {{team: object, place: number}[]}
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

/** A stable key for one event: its `id` (the game's event_seq). */
export const eventKey = (e) => `id:${e?.id}`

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
