/**
 * The board's glyphs. The map stops are round icons: the caravan line art where it exists
 * (resources/icons/line-art/Silk Road/Caravan: castle = city, bridge), simple shapes for the
 * rest, all in a 100 x 100 box. The scoreboard's columns use Heroicons outline (24, stroke 1.5),
 * provisions the devices' own sack.
 */
import castleSvg from '../../../icons/line-art/Silk Road/Caravan/np_castle_55045_000000.svg?raw'
import bridgeSvg from '../../../icons/line-art/Silk Road/Caravan/np_highway-bridge_6909503_000000.svg?raw'
import { ICONS } from '../shared/icons.js'

const SVG = 'http://www.w3.org/2000/svg'
const pathsOf = (svg) => [...svg.matchAll(/\sd="([^"]+)"/g)].map(m => m[1])

/** kind -> { fill: [d], stroke: [d], text } inside 0 0 100 100. */
const GLYPHS = {
  city: { fill: pathsOf(castleSvg) },
  bridge: { fill: pathsOf(bridgeSvg) },
  event: { text: '?' },
  village: { fill: ['M24 78V47L50 25l26 22v31H59V60H41v18Z'] },
  shelter: { fill: ['M50 20 86 80H62L50 58 38 80H14Z'] },
  river: { stroke: ['M14 40q9-10 18 0t18 0 18 0 18 0', 'M14 62q9-10 18 0t18 0 18 0 18 0'] },
  stop: { fill: ['M50 34a16 16 0 1 0 0.01 0Z'] },
}

export const glyphKind = (kind) => (GLYPHS[kind] ? kind : 'stop')

/** The glyph of a stop kind as an <svg> of `size` px at (x, y) (its top left), coloured `color`. */
export function stopGlyph (kind, x, y, size, color) {
  const g = GLYPHS[glyphKind(kind)]
  const svg = document.createElementNS(SVG, 'svg')
  for (const [k, v] of Object.entries({ x, y, width: size, height: size, viewBox: '0 0 100 100' })) svg.setAttribute(k, String(v))
  for (const d of g.fill || []) {
    const p = document.createElementNS(SVG, 'path')
    p.setAttribute('d', d)
    p.setAttribute('fill', color)
    svg.appendChild(p)
  }
  for (const d of g.stroke || []) {
    const p = document.createElementNS(SVG, 'path')
    p.setAttribute('d', d)
    p.setAttribute('fill', 'none')
    p.setAttribute('stroke', color)
    p.setAttribute('stroke-width', '9')
    p.setAttribute('stroke-linecap', 'round')
    svg.appendChild(p)
  }
  if (g.text) {
    const tx = document.createElementNS(SVG, 'text')
    for (const [k, v] of Object.entries({ x: 50, y: 52, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 72, 'font-weight': 700, fill: color })) tx.setAttribute(k, String(v))
    tx.textContent = g.text
    svg.appendChild(tx)
  }
  return svg
}

const HERO = {
  silver: 'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125',
  health: 'M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z',
  // The devices' sack (shared/icons.js), so provisions read the same on the board and the tablets.
  provisions: ICONS.provisions,
  qr: 'M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5ZM6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5h.75v.75h-.75v-.75ZM13.5 19.5h.75v.75h-.75v-.75ZM19.5 13.5h.75v.75h-.75v-.75ZM19.5 19.5h.75v.75h-.75v-.75ZM16.5 16.5h.75v.75h-.75v-.75Z',
  key: 'M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z',
}

/** A Heroicons outline glyph for a scoreboard column (silver, health, provisions). */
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
