/**
 * What a team card on the class board says (docs/superpowers/specs/2026-12-03-caravan-class-screen-and-team-names.md,
 * B62): the team's name and where it is. Pure: reads a team from the server's state (`name` may be missing in a
 * game started before names) and the board config's stops. vitest: __tests__/activity.test.js.
 */
import { t } from '../../i18n.js'
import { cardText } from '../shared/cards.js'
import { nextCity } from '../shared/format.js'
import { familyOf } from './flags.js'

/** A team as the class sees it: the name its players typed, else its family. */
export const teamName = (team) => team?.name || familyOf(team?.flag)

const stopName = (stops, i) => stops?.[i]?.name ?? ''

/** The status line: {kind, text}. `kind` (waiting, finished, card, road, city) picks the icon. */
export function statusLine (team, stops = []) {
  const city = stopName(stops, team?.stop)
  if (team?.released) return { kind: 'waiting', text: t('Waiting for a tablet') }
  if (team?.status === 'finished') return { kind: 'finished', text: t('Home in :city', { city }) }
  if (team?.card) return { kind: 'card', text: t(':card: choosing', { card: t(cardText(team.card.id).title) }) }
  if (team?.status === 'road') {
    const from = Number(team.last_city) || 0
    const to = Number.isInteger(team.leg?.to) ? team.leg.to : nextCity({ stops }, team.stop)
    return { kind: 'road', text: t('Road to :city, :n of :m', { city: stopName(stops, to), n: Math.max(0, team.stop - from), m: Math.max(1, to - from) }) }
  }
  return { kind: 'city', text: t('In :city', { city }) }
}
