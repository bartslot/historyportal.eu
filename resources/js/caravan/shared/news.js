/**
 * City news, in plain English (shown through t() with :item and :city). A team draws one in every city it
 * reaches except Almaliq; the effects live on the server (round 3 spec, section 3), these lines only say
 * them, simply enough for a 12-year-old (fix round 4, D44). Ids per the spec; `draft` like the deck itself.
 */
import { t } from '../../i18n.js'
import { ITEM_LABELS, ITEM_WORDS, nextCity, stopAt } from './format.js'

export const NEWS = {
  drought: { title: 'Dry wells on the road ahead.', effect: 'Each stop to the next city costs 1 more provision.' },
  green_grass: { title: 'Good grass on the road ahead.', effect: 'Each stop to the next city costs 1 less provision.' },
  horse_fair: { title: 'A horse fair in town.', effect: 'Animals cost half here (rounded up).' },
  glut: { title: 'Too much :item in town.', effect: ':item costs 2 less here.' },
  demand: { title: 'Merchants in :city want :item.', effect: ':item sells for 3 more in the next city (:city).' },
  tax: { title: 'The khan\'s tax collectors are at the gate.', effect: 'Leaving costs 1 silver for every good you carry.' },
  camel_sickness: { title: 'Sickness among the camels.', effect: 'No camels for sale here.' },
}

/**
 * A team's news in the class's language: {title, effect}, or null for no news or an id this file does not
 * know. `:city` is the next city (where a `demand` pays); `:item` opening a line takes its label ("Linen
 * costs..."), inside one the word ("Too much linen").
 */
export function newsText (news, board) {
  const words = NEWS[news?.id]
  if (!words) return null
  const city = stopAt(board, nextCity(board, Number(news.city)))?.name ?? ''
  const fill = (line) => t(line, { city, item: t((line.startsWith(':item') ? ITEM_LABELS : ITEM_WORDS)[news.item] ?? '') })
  return { title: fill(words.title), effect: fill(words.effect) }
}
