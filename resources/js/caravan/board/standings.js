/**
 * Who is ahead: the class board's reading of the server's state, on top of the shared helpers
 * (shared/format.js). Pure; vitest: __tests__/standings.test.js.
 */
import { compareTeams, places } from '../shared/format.js'

/** The podium's places: most seals first, then who reached them first (S8, F5). */
export const ranked = (teams = []) => places(teams)

/** The live cards in the ranking's order; equal teams keep the order they joined in, so cards do not shuffle for nothing. */
export function liveOrder (teams = []) {
  return teams
    .map((team, i) => ({ team, i }))
    .sort((a, b) => compareTeams(a.team, b.team) || a.i - b.i)
    .map(({ team }) => team)
}
