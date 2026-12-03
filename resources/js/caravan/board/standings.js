/**
 * Who is ahead, and what just happened: the class board's reading of the server's state, on top
 * of the shared helpers (shared/format.js). Pure; vitest: __tests__/standings.test.js.
 */
import { t } from '../../i18n.js'
import { ITEM_LABELS, LAND_LABELS, places, compareTeams, eventKey } from '../shared/format.js'

export const landName = (land) => (LAND_LABELS[land] ? t(LAND_LABELS[land]) : String(land ?? ''))
const itemName = (item) => (ITEM_LABELS[item] ? t(ITEM_LABELS[item]) : String(item ?? ''))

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

/** An event's key: its `id` (round 3), or the old key when a server sends none. */
export const eventId = (e) => (e?.id != null ? `id:${e.id}` : eventKey(e))

/** The events not seen before, and the updated seen set (a new Set; the old one is left alone). */
export function freshEvents (events, seen) {
  const list = Array.isArray(events) ? events : []
  const fresh = list.filter(e => !seen.has(eventId(e)))
  return { fresh, seen: new Set([...seen, ...list.map(eventId)]) }
}

/**
 * One line of the toast for an event, or null for those the board does not announce.
 * `name(flag)` names a team (its typed name, else its family), `place(stopIndex)` a stop; `orders` is the board config's list of offers.
 */
export function eventLine (event, name = (f) => f, place = (s) => String(s), orders = []) {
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
    case 'caught': return t(':team was caught.', { team: name(event.flag) })
    case 'arrived': return t(':team reached :city.', { team: name(event.flag), city: place(event.stop) })
    case 'finished': return event.flag ? t(':team finished.', { team: name(event.flag) }) : null
    case 'delivered': {
      const order = orders.find(o => o?.id === event.order)
      if (!order) return null
      return t('The :team team delivered :count :item to :city.', {
        team: name(event.flag), count: num(order.qty), item: itemName(order.item), city: place(event.stop),
      })
    }
    default: return null
  }
}

/**
 * The toast's lines for a batch of events: no line twice, and no "reached Almaliq" when the same
 * team's "finished" is in the batch (tester 12-02 saw both).
 */
export function toastLines (events = [], name, place, orders = []) {
  const finished = new Set(events.filter(e => e?.type === 'finished' && e.flag).map(e => e.flag))
  const lines = events
    .filter(e => !(e?.type === 'arrived' && finished.has(e.flag)))
    .map(e => eventLine(e, name, place, orders))
    .filter(Boolean)
  return [...new Set(lines)]
}
