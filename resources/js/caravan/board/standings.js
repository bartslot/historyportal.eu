/**
 * Who is ahead, and what just happened: the class board's reading of the server's state, on top
 * of the shared helpers (shared/format.js). Pure; vitest: __tests__/standings.test.js.
 */
import { t } from '../../i18n.js'
import { LAND_LABELS, places, compareTeams } from '../shared/format.js'

export const landName = (land) => (LAND_LABELS[land] ? t(LAND_LABELS[land]) : String(land ?? ''))

const num = (v) => Number(v) || 0

/** The podium's places: shared/format.js places() (score, then health; equal on both share one). */
export const ranked = (teams = []) => places(teams)

/**
 * The live list in the ranking's order (shared compareTeams, the server's S4: finished teams by
 * score, then the furthest along, silver, health); equal teams keep the order they joined in, so
 * rows do not shuffle for nothing.
 */
export function liveOrder (teams = []) {
  return teams
    .map((team, i) => ({ team, i }))
    .sort((a, b) => compareTeams(a.team, b.team) || num(a.team.joined_at) - num(b.team.joined_at) || a.i - b.i)
    .map(({ team }) => team)
}

/**
 * Unfinished teams, on the road or in a city, that have not moved this turn: who the class waits
 * for. The server's own rule for starting the next turn (fix round 2, S12).
 */
export const waitingFor = (teams = [], turn = 0) =>
  teams.filter(team => team.status !== 'finished' && num(team.moved_turn) < num(turn)).length

/**
 * One line of the toast for an event, or null for those the board shows otherwise (a new turn
 * is the turn counter). `family(flag)` and `place(stopIndex)` name things.
 */
export function eventLine (event, family = (f) => f, place = (s) => String(s)) {
  switch (event?.type) {
    case 'raid': {
      const results = event.results || []
      const count = (outcome) => results.filter(r => r.outcome === outcome).length
      if (!results.length) return t('Raid: :land. Nobody was on that road.', { land: landName(event.land) })
      return t('Raid: :land. :safe safe, :robbed robbed, :caught caught.', {
        land: landName(event.land),
        safe: count('shelter') + count('safe'),
        robbed: count('robbed'),
        caught: count('caught'),
      })
    }
    case 'caught': return t(':family was caught.', { family: family(event.flag) })
    case 'arrived': return t(':family reached :city.', { family: family(event.flag), city: place(event.stop) })
    case 'finished': return event.flag ? t(':family finished.', { family: family(event.flag) }) : null
    default: return null
  }
}

/**
 * The toast's lines for a batch of events: no line twice, and no "reached Almaliq" when the same
 * team's "finished" is in the batch (tester 12-02 saw both).
 */
export function toastLines (events = [], family, place) {
  const finished = new Set(events.filter(e => e?.type === 'finished' && e.flag).map(e => e.flag))
  const lines = events
    .filter(e => !(e?.type === 'arrived' && finished.has(e.flag)))
    .map(e => eventLine(e, family, place))
    .filter(Boolean)
  return [...new Set(lines)]
}
