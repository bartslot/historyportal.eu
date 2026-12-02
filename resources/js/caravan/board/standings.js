/**
 * Who is ahead, and what just happened: the class board's reading of the server's state, on top
 * of the shared helpers (shared/format.js). Pure; vitest: __tests__/standings.test.js.
 */
import { t } from '../../i18n.js'
import { LAND_LABELS, rankTeams } from '../shared/format.js'

export const landName = (land) => (LAND_LABELS[land] ? t(LAND_LABELS[land]) : String(land ?? ''))

const num = (v) => Number(v) || 0
const worth = (team) => (Number.isFinite(team?.score) ? team.score : num(team?.silver))

/**
 * The podium's places: rankTeams' order (score, then health), and teams equal on both share one.
 * @returns {{team: object, place: number}[]}
 */
export function ranked (teams = []) {
  const sorted = rankTeams(teams)
  let place = 0
  return sorted.map((team, i) => {
    const prev = sorted[i - 1]
    if (!prev || worth(prev) !== worth(team) || num(prev.health) !== num(team.health)) place = i + 1
    return { team, place }
  })
}

/**
 * The live list: finished teams on top by score, then whoever is furthest down the road, then
 * silver; equal teams keep the order they joined in, so rows do not shuffle for nothing.
 */
export function liveOrder (teams = []) {
  const done = (team) => (team.status === 'finished' ? 1 : 0)
  return teams
    .map((team, i) => ({ team, i }))
    .sort((a, b) => done(b.team) - done(a.team)
      || (done(a.team) ? worth(b.team) - worth(a.team) : 0)
      || num(b.team.stop) - num(a.team.stop)
      || num(b.team.silver) - num(a.team.silver)
      || num(a.team.joined_at) - num(b.team.joined_at)
      || a.i - b.i)
    .map(({ team }) => team)
}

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
