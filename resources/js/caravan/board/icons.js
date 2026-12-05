/**
 * The board's glyphs. A city on the map is a round icon with the caravan line art's castle
 * (resources/icons/line-art/Silk Road/Caravan) in a 100 x 100 box; the bar and the team cards use
 * Heroicons outline (24, stroke 1.5).
 */
import castleSvg from '../../../icons/line-art/Silk Road/Caravan/np_castle_55045_000000.svg?raw'
import { ICONS } from '../shared/icons.js'

const SVG = 'http://www.w3.org/2000/svg'
const CASTLE = [...castleSvg.matchAll(/\sd="([^"]+)"/g)].map(m => m[1])

/** The city glyph as an <svg> of `size` px at (x, y) (its top left), coloured `color`. */
export function cityGlyph (x, y, size, color) {
  const svg = document.createElementNS(SVG, 'svg')
  for (const [k, v] of Object.entries({ x, y, width: size, height: size, viewBox: '0 0 100 100' })) svg.setAttribute(k, String(v))
  for (const d of CASTLE) {
    const p = document.createElementNS(SVG, 'path')
    p.setAttribute('d', d)
    p.setAttribute('fill', color)
    svg.appendChild(p)
  }
  return svg
}

const HERO = {
  check: ICONS.check,
  seal: ICONS.seal,
  qr: 'M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5ZM6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5h.75v.75h-.75v-.75ZM13.5 19.5h.75v.75h-.75v-.75ZM19.5 13.5h.75v.75h-.75v-.75ZM19.5 19.5h.75v.75h-.75v-.75ZM16.5 16.5h.75v.75h-.75v-.75Z',
  key: 'M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z',
}

/** A Heroicons outline glyph (qr, key, check, seal). */
export function heroIcon (name, cls = 'h-5 w-5') {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.5')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', `shrink-0 ${cls}`)
  const p = document.createElementNS(SVG, 'path')
  p.setAttribute('d', HERO[name])
  p.setAttribute('stroke-linecap', 'round')
  p.setAttribute('stroke-linejoin', 'round')
  svg.appendChild(p)
  return svg
}
