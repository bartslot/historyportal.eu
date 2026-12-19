/**
 * people-by-year.js — the order of a territory card's People tab.
 *
 * The card used to list a polity's people by fame alone, so the Netherlands at 1813 opened on
 * whoever leads it today: the explorer's year had no say. bart (Dec 19): the ruler of the year the
 * timeline stands on goes on top, then whoever led closest to that year, and the list follows the
 * timeline as it moves. The same goes for the other notable people.
 *
 * Distance is years between the timeline and a person's span: 0 inside it, otherwise to the nearer
 * end. A span with one end unknown counts as that one year; a person with no dates at all sinks to
 * the bottom. At equal distance a ruler comes before anyone else, then the more famous (the server
 * sends them in that order, and the sort is stable).
 */

/** How many people the card shows. The server sends every ruler, so this cut happens after the sort. */
export const PEOPLE_SHOWN = 12

const year = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v))

/** Years between `at` and a person's span; Infinity when the person carries no dates. */
export const yearsFrom = (person, at) => {
  let from = year(person.from)
  let to = year(person.to)
  // A card cached before the endpoint sent from/to still has the printed era ('1840–1849', '2026').
  if (person.from === undefined && person.to === undefined && typeof person.era === 'string') {
    const m = person.era.match(/^(-?\d+|\?)(?:–(-?\d+|\?))?$/)
    if (m) { from = year(m[1] === '?' ? null : m[1]); to = year(m[2] === undefined || m[2] === '?' ? null : m[2]) }
  }
  if (from === null && to === null) return Infinity
  if (from === null) from = to
  if (to === null) to = from
  if (from > to) [from, to] = [to, from]
  if (at < from) return from - at
  if (at > to) return at - to
  return 0
}

/**
 * The people in the order the card shows them at year `at`, cut to `limit`.
 * A voyage's people are a crew in story order (captain first), so they are left as they are.
 */
export const peopleByYear = (people, at, { voyage = false, limit = PEOPLE_SHOWN } = {}) => {
  const list = Array.isArray(people) ? people : []
  if (voyage || !Number.isFinite(Number(at))) return list.slice(0, limit)
  return list
    .map((person, index) => ({ person, index, d: yearsFrom(person, Number(at)), ruler: person.kind === 'ruler' ? 0 : 1 }))
    .sort((a, b) => a.d - b.d || a.ruler - b.ruler || a.index - b.index)
    .slice(0, limit)
    .map((row) => row.person)
}
