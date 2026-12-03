/**
 * Who is ahead, and what just happened: the class board's reading of the server's state, on top of the
 * shared helpers (shared/format.js). Pure; vitest: __tests__/standings.test.js.
 */
import { t } from '../../i18n.js'
import { compareTeams, places } from '../shared/format.js'

/** The podium's places: most seals first, equal seals share one (S8). */
export const ranked = (teams = []) => places(teams)

/** The live cards in the ranking's order; equal teams keep the order they joined in, so cards do not shuffle for nothing. */
export function liveOrder (teams = []) {
  return teams
    .map((team, i) => ({ team, i }))
    .sort((a, b) => compareTeams(a.team, b.team) || a.i - b.i)
    .map(({ team }) => team)
}

/**
 * The toast's lines for a batch of events: a team that took a city's seal. `name(flag)` names a team (its
 * typed name, else its family), `place(cityId)` a city. No line twice.
 */
export function toastLines (events = [], name = (f) => f, place = (c) => c) {
  const lines = events
    .filter(e => e?.type === 'seal')
    .map(e => t(':team reached :city.', { team: name(e.flag), city: place(e.city) }))
  return [...new Set(lines)]
}
