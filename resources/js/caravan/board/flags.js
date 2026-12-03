/**
 * The 15 merchant families (resources/icons/flags/flags.json) and their flag on the board. The
 * banner image is served from /images/caravan/flags/{id}.svg; until it loads, or when it is
 * missing, the family's colours show (shared swatchBackground), so a team is never a blank circle.
 */
import FLAGS from '../../../icons/flags/flags.json'
import { el } from '../../scene/dom.js'
import { flagInfo, swatchBackground } from '../shared/format.js'

export const FLAG_URL = '/images/caravan/flags'
export const FLAG_LIST = Array.isArray(FLAGS) ? FLAGS : []

/** A family by flag id ({id, family, city, colours}); an unknown id still gets a name. */
export const flagOf = (id) => flagInfo(FLAG_LIST, id)

export const familyOf = (id) => flagOf(id).family

/** The banner as an <img> over its colours. `cls` sizes and shapes the frame. */
export function flagPicture (id, cls) {
  const frame = el('span', `relative block shrink-0 overflow-hidden ${cls}`)
  frame.style.background = swatchBackground(flagOf(id).colours)
  const img = el('img', 'absolute inset-0 h-full w-full object-cover')
  img.alt = ''
  img.draggable = false
  img.addEventListener('error', () => img.remove(), { once: true })
  img.src = `${FLAG_URL}/${encodeURIComponent(id)}.svg`
  frame.appendChild(img)
  return frame
}

/** The round token: the banner in a circle with a rim (`cls` gives its size and rim colour). */
export function flagToken (id, cls = 'h-8 w-8 border-base-content') {
  const token = flagPicture(id, `rounded-full border-2 ${cls}`)
  token.setAttribute('aria-label', familyOf(id))
  token.setAttribute('role', 'img')
  return token
}
