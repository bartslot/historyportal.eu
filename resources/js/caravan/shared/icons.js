/**
 * Round icons for the caravan game (Bart: "make sure we use rounded icons"). Line icons are Heroicons
 * outline (24 px grid, 1.5 stroke) where one fits, simple line drawings on the same grid where none does
 * (a horseshoe, a gate, a sack, goods). Every icon sits in a round badge; the HUD's coins and hearts are
 * the drawn /images/hud/ files. Flags: the family's SVG banner, or a round swatch of its colours when the
 * file is missing. Built with createElementNS and textContent: nothing here parses markup.
 */
import { flagInfo, swatchBackground } from './format.js'

const SVG = 'http://www.w3.org/2000/svg'
export const HUD_IMAGES = { silver: '/images/hud/coins.svg', health: '/images/hud/heart-full.svg', empty: '/images/hud/heart-empty.svg' }

/** Path data on a 24 x 24 grid. */
export const ICONS = {
  back: 'M15.75 19.5 8.25 12l7.5-7.5',
  check: 'm4.5 12.75 6 6 9-13.5',
  plus: 'M12 4.5v15m7.5-7.5h-15',
  minus: 'M19.5 12h-15',
  lock: 'M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z',
  market: 'M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z',
  stable: 'M6.5 4v7.5a5.5 5.5 0 0 0 11 0V4M4.5 4h4M15.5 4h4M9 7.5h.01M15 7.5h.01M9.5 12.5h.01M14.5 12.5h.01',
  inn: 'm2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  gate: 'M3.75 21V10.5a8.25 8.25 0 0 1 16.5 0V21M2.25 21h19.5M9 21v-6.75a3 3 0 0 1 6 0V21M3.75 10.5h16.5',
  // Heroicons megaphone: city news.
  news: 'M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 1 1 0-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 0 1-1.44-4.282m3.102.069a18.03 18.03 0 0 1-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 0 1 8.835 2.535M10.34 6.66a23.847 23.847 0 0 0 8.835-2.535m0 0A23.74 23.74 0 0 0 18.795 3m.38 1.125a23.91 23.91 0 0 1 1.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 0 0 1.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 0 1 0 3.46',
  // Heroicons clipboard-document-list: orders to deliver.
  orders: 'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z',
  // Heroicons shield-check: a shelter from raiders on the leg ahead.
  shelter: 'M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z',
  up: 'M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18',
  down: 'M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3',
  // An open grain sack, wide with a rolled rim and grain heaped in it: food, never a money bag (silver is the coins).
  provisions: 'M8.25 6.4c.8-1.35 2.2-2.15 3.75-2.15s2.95.8 3.75 2.15M5.25 8.25c0-1.243 3.022-2.25 6.75-2.25s6.75 1.007 6.75 2.25-3.022 2.25-6.75 2.25-6.75-1.007-6.75-2.25ZM5.25 8.25 4.5 18.75c0 1.243 3.358 2.25 7.5 2.25s7.5-1.007 7.5-2.25l-.75-10.5M9 14.25l1.5 1.5M13.5 13.5l1.5 1.5',
  load: 'm21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9',
  travel: 'M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3',
  pin: 'M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z',
  trophy: 'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.228a25.772 25.772 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0',
  interpreter: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
  spare_axle: 'M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z',
  caught: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
  linen: 'M4.5 6.75h15v10.5h-15zM4.5 10.25h15M4.5 13.75h15M7.5 6.75v10.5',
  cloth: 'M6 4.5h9a3 3 0 0 1 3 3v12H9a3 3 0 0 1-3-3v-12ZM6 16.5a3 3 0 0 1 3-3h9M10.5 8.25h4.5',
  furs: 'M8.25 3c-.75 1.5-2.25 2.25-3.75 2.25 0 3 1.5 4.5 1.5 7.5S4.5 16.5 4.5 18c1.5 0 3 .75 3.75 2.25h7.5C16.5 18.75 18 18 19.5 18c0-1.5-1.5-2.25-1.5-5.25s1.5-4.5 1.5-7.5c-1.5 0-3-.75-3.75-2.25h-7.5Z',
}

/** A line icon as an <svg>, stroked in currentColor. */
export function icon (name, size = 24) {
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.5')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(SVG, 'path')
  path.setAttribute('d', ICONS[name] ?? ICONS.pin)
  svg.appendChild(path)
  return svg
}

/** The provisions icon (the open grain sack), for the HUD, the market and the class board alike. */
export function provisionsIcon (size = 24) {
  return icon('provisions', size)
}

/** A decorative <img> (alt ''), e.g. the HUD's coins and hearts. */
export function imgIcon (src, size = 24) {
  const img = document.createElement('img')
  img.src = src
  img.alt = ''
  img.width = size
  img.height = size
  img.draggable = false
  img.className = 'select-none object-contain'
  return img
}

/** A round badge (default 44 px; `size: null` leaves the size to `cls`) holding a line icon name, or any node. */
export function roundIcon (content, { size = 44, cls = 'bg-base-300 text-base-content' } = {}) {
  const badge = document.createElement('span')
  badge.className = `inline-flex shrink-0 items-center justify-center rounded-full ${cls}`
  if (size) {
    badge.style.width = `${size}px`
    badge.style.height = `${size}px`
  }
  badge.appendChild(typeof content === 'string' ? icon(content, Math.round((size || 44) * 0.55)) : content)
  return badge
}

function swatch (info, cls) {
  const s = document.createElement('span')
  s.className = `block rounded-full ${cls}`
  s.style.background = swatchBackground(info.colours)
  s.setAttribute('role', 'img')
  s.setAttribute('aria-label', info.family)
  return s
}

/**
 * A family's banner (`{flagUrl}/{id}.svg`), contained in its box; a round swatch of its colours when the
 * file fails to load. `cls` sizes it.
 */
export function flagBanner (flagUrl, flags, id, cls = 'h-20 w-28') {
  const info = flagInfo(flags, id)
  const img = document.createElement('img')
  img.src = `${flagUrl}/${encodeURIComponent(id)}.svg`
  img.alt = info.family
  img.draggable = false
  img.className = `select-none object-contain ${cls}`
  img.addEventListener('error', () => {
    const box = document.createElement('span')
    box.className = `flex items-center justify-center ${cls}`
    box.appendChild(swatch(info, 'aspect-square h-full'))
    img.replaceWith(box)
  }, { once: true })
  return img
}

/** A family as a round token (default 44 px; `size: null` leaves the size to `cls`): the banner cropped into a circle, or its swatch. */
export function flagToken (flagUrl, flags, id, { size = 44, cls = '' } = {}) {
  const info = flagInfo(flags, id)
  const token = document.createElement('span')
  token.className = `inline-block shrink-0 overflow-hidden rounded-full bg-base-300 ${cls}`
  if (size) {
    token.style.width = `${size}px`
    token.style.height = `${size}px`
  }
  token.dataset.flagToken = id
  const img = document.createElement('img')
  img.src = `${flagUrl}/${encodeURIComponent(id)}.svg`
  img.alt = info.family
  img.draggable = false
  img.className = 'h-full w-full select-none object-cover'
  img.addEventListener('error', () => img.replaceWith(swatch(info, 'h-full w-full')), { once: true })
  token.appendChild(img)
  return token
}
