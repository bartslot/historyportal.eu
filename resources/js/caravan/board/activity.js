/**
 * What a team card on the class board says (B3): the team's name and where it is. Pure: reads a team from
 * the server's state (`name` may be missing in a game started before names) and the board config's cities.
 * vitest: __tests__/activity.test.js.
 */
import { t } from '../../i18n.js'
import { cityOf } from '../shared/format.js'
import { familyOf } from './flags.js'

/** A team as the class sees it: the name its players typed, else its family. */
export const teamName = (team) => team?.name || familyOf(team?.flag)

/** The city a team stands in, by its translated name. */
export const cityName = (cities, id) => t(cityOf({ cities }, id)?.name ?? id ?? '')

/** The status line: {kind, text}. `kind` (waiting, city) picks the icon. */
export function statusLine (team, cities = []) {
  if (team?.released) return { kind: 'waiting', text: t('Waiting for a tablet') }
  return { kind: 'city', text: t('In :city', { city: cityName(cities, team?.city) }) }
}
