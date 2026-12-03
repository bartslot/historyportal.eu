/**
 * The map on the class board (B2): land and seas (coastlines.json, tools/caravan/make-coastlines.mjs),
 * the ten cities as round castle icons with their names, the twelve roads as straight lines, and every
 * team as a round flag token by its city. A road with an animal on it is drawn in ink with the animal's
 * round picture at its middle; where roads crowd, the road's `badge` offset (in badge sizes) moves the
 * picture and a thin tie joins it to its road. An empty road is thin and grey. Each city's name sits on the side its `label` says (CaravanBoard), at 24 px or more (F3). Teams sharing a city fan out around it,
 * clear of every icon and name, and a thin leader line ties each token to its city. A token that moves
 * glides to its new city.
 *
 * Drawn in pixels for the panel it fills and redrawn when the panel changes size, so icons, tokens and
 * names keep one size whatever the screen. Tokens and animal pictures are HTML over the SVG. Tokens keep
 * off the road lines too (G1): dots along every road are obstacles, like the animal spots.
 */
import COAST from './coastlines.json'
import { t } from '../../i18n.js'
import { boundsOf, makeProjection, spread, placeTokens, ringPath, roomiest } from './geo.js'
import { cityGlyph } from './icons.js'
import { flagToken } from './flags.js'
import { teamName } from './activity.js'
import { ANIMAL_LABELS } from '../shared/format.js'
import { animalBadge } from '../shared/icons.js'
import { el } from '../../scene/dom.js'

/** The map on paper: content colours, not interface chrome. */
const PAPER = { sea: '#a9c3d3', land: '#efe6d2', coast: '#b9ab8b', ink: '#1f2937', city: '#0f172a', castle: '#f59e0b', empty: '#9aa3ad' }
const NS = 'http://www.w3.org/2000/svg'
export const IMAGE_URL = '/images/caravan'
const GLIDE_MS = 900
const GLIDE = `transform ${GLIDE_MS}ms cubic-bezier(0.22, 0.8, 0.24, 1)`
/** Px between a token and the panel's edge. */
const EDGE = 6
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
/** F3: a city name reads from the back of the class. */
const MIN_LABEL_PX = 24

function svgEl (tag, attrs = {}) {
  const node = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  return node
}

export class BoardMap {
  /** @param {HTMLElement} host  @param {{cities: {id, name, lng, lat}[], roads: {id, a, b}[]}} board */
  constructor (host, { cities, roads }) {
    this.cities = cities
    this.roads = roads
    this._index = new Map(cities.map((c, i) => [c.id, i]))
    // clip, not hidden: nothing may scroll the map, not even a focus or a token gliding past the edge.
    this.root = el('div', 'relative h-full w-full overflow-clip')
    this.root.style.background = PAPER.sea
    this.svg = svgEl('svg', { class: 'absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.leaders = svgEl('svg', { class: 'pointer-events-none absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.animals = el('div', 'pointer-events-none absolute inset-0')
    this.layer = el('div', 'pointer-events-none absolute inset-0')
    // City names above the tokens: fifteen teams in Tana must not cover the word Tana.
    this.labels = svgEl('svg', { class: 'pointer-events-none absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.root.append(this.svg, this.leaders, this.animals, this.layer, this.labels)
    host.appendChild(this.root)
    this._teams = []
    this._laid = {}
    this._tokens = new Map()
    this._lines = new Map()
    this._spots = new Map()
    this._still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this._observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this._layout()) : null
    this._observer?.observe(this.root)
    this._layout()
  }

  /** A fresh state: the animals on the roads, the tokens to their cities. */
  update ({ teams = [], roads = {} } = {}) {
    this._teams = teams
    this._laid = roads ?? {}
    this._paintRoads()
    this._place(false)
  }

  destroy () {
    this._observer?.disconnect()
    this.root.remove()
  }

  _layout () {
    const { width, height } = this.root.getBoundingClientRect()
    if (!width || !height || !this.cities.length) return
    const unit = Math.min(width / 1.5, height) / 20
    this._size = { icon: clamp(unit * 1.2, 24, 52), token: clamp(unit * 1.5, 34, 60), animal: clamp(unit * 1.4, 30, 56), font: Math.max(MIN_LABEL_PX, unit * 0.8) }
    const project = makeProjection(boundsOf(this.cities), width, height, this._size.token * 2.2)
    const raw = this.cities.map((c) => { const [x, y] = project(c.lng, c.lat); return { x, y } })
    this._points = spread(raw, this._size.icon * 1.3 + 8)
    // Each road's animal at its middle, moved by the road's own offset where roads crowd (F3).
    this._badges = this.roads.map(r => {
      const a = this._points[this._index.get(r.a)]
      const b = this._points[this._index.get(r.b)]
      const [dx, dy] = r.badge ?? [0, 0]
      return { x: (a.x + b.x) / 2 + dx * this._size.animal, y: (a.y + b.y) / 2 + dy * this._size.animal }
    })
    this._draw(width, height, project)
    this._paintRoads()
    this._place(true)
  }

  _draw (width, height, project) {
    const { icon, font, animal } = this._size
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    const land = svgEl('path', { d: COAST.land.map(r => ringPath(r, project)).join(''), fill: PAPER.land, 'fill-rule': 'evenodd', stroke: PAPER.coast, 'stroke-width': 1 })
    const lakes = svgEl('path', { d: COAST.lakes.map(r => ringPath(r, project)).join(''), fill: PAPER.sea, stroke: PAPER.coast, 'stroke-width': 1 })
    const roads = svgEl('g', { 'stroke-linecap': 'round' })
    this._roadLines = new Map()
    this.roads.forEach((r) => {
      const a = this._points[this._index.get(r.a)]
      const b = this._points[this._index.get(r.b)]
      const line = svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y })
      line.dataset.road = r.id
      this._roadLines.set(r.id, line)
      roads.appendChild(line)
    })
    // The tie from a moved animal to its road's middle, shown while the road has an animal.
    this._ties = new Map()
    this.roads.forEach((r, k) => {
      if (!r.badge) return
      const a = this._points[this._index.get(r.a)]
      const b = this._points[this._index.get(r.b)]
      const tie = svgEl('line', { x1: (a.x + b.x) / 2, y1: (a.y + b.y) / 2, x2: this._badges[k].x, y2: this._badges[k].y, stroke: PAPER.ink, 'stroke-width': 2, 'stroke-linecap': 'round' })
      this._ties.set(r.id, tie)
      roads.appendChild(tie)
    })
    const cities = svgEl('g')
    const names = svgEl('g', { 'font-size': font, 'font-weight': 600, 'text-anchor': 'middle', fill: PAPER.ink, stroke: PAPER.land, 'stroke-width': 6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' })
    const r = this._radius()
    this.cities.forEach((city, i) => {
      const { x, y } = this._points[i]
      cities.appendChild(svgEl('circle', { cx: x, cy: y, r, fill: PAPER.city, stroke: PAPER.castle, 'stroke-width': 3, 'data-city-icon': city.id }))
      const g = r * 1.2
      cities.appendChild(cityGlyph(x - g / 2, y - g / 2, g, PAPER.castle))
      const label = svgEl('text', labelSpot(city.label, x, y, r, font))
      label.textContent = t(city.name)
      label.dataset.city = city.id
      names.appendChild(label)
    })
    this.svg.replaceChildren(land, lakes, roads, cities)
    this.labels.setAttribute('viewBox', `0 0 ${width} ${height}`)
    this.labels.replaceChildren(names)
    this.leaders.setAttribute('viewBox', `0 0 ${width} ${height}`)
    this._obstacles = [
      ...this._points.map(p => ({ ...p, r: r + 3 })),
      // Every road's animal spot, laid or not, so a token never jumps when an animal arrives under it.
      ...this._badges.map(p => ({ ...p, r: animal / 2 + 2 })),
      ...[...names.children].flatMap(boxCircles),
    ]
    // Every road's line, laid or not, so a token never sits on a road (G1); on a full map the first to
    // give way, before a name, an animal or an icon (H1).
    this._roadDots = this.roads.flatMap(rd => roadDots(this._points[this._index.get(rd.a)], this._points[this._index.get(rd.b)], r, this._size.token / 4, this._lineWidth() / 2 + 1))
  }

  _radius () { return this._size.icon * 0.65 }

  _lineWidth () { return Math.max(4, this._size.icon * 0.2) }

  /** A laid road: ink, with its animal's picture at its middle. An empty one: thin and grey. */
  _paintRoads () {
    if (!this._roadLines) return
    const line = this._lineWidth()
    const keep = new Set()
    this.roads.forEach((r, k) => {
      const laid = this._laid[r.id]
      const node = this._roadLines.get(r.id)
      node.setAttribute('stroke', laid ? PAPER.ink : PAPER.empty)
      node.setAttribute('stroke-width', laid ? line : 2)
      node.toggleAttribute('data-laid', !!laid)
      this._ties.get(r.id)?.style.setProperty('display', laid ? '' : 'none')
      if (!laid) return
      keep.add(r.id)
      const size = this._size.animal
      let badge = this.animals.querySelector(`[data-road-animal="${r.id}"]`)
      if (badge?.dataset.animal !== laid.animal) {
        badge?.remove()
        badge = animalBadge(IMAGE_URL, laid.animal, { size: null, cls: 'absolute left-0 top-0 border-2 bg-base-100', label: t(ANIMAL_LABELS[laid.animal] ?? '') })
        badge.style.borderColor = PAPER.ink
        badge.dataset.roadAnimal = r.id
        this.animals.appendChild(badge)
      }
      const { x, y } = this._badges[k]
      Object.assign(badge.style, { width: `${size}px`, height: `${size}px`, transform: `translate(${x - size / 2}px, ${y - size / 2}px)` })
    })
    for (const badge of [...this.animals.children]) if (!keep.has(badge.dataset.roadAnimal)) badge.remove()
  }

  /**
   * Every team's token around its city, on the city's emptiest side, each on the nearest spot inside the
   * panel, off every icon, name, road middle and other token, and nearer its own city than any other
   * (geo.placeTokens).
   */
  _place (still) {
    if (!this._points) return
    const size = this._size.token
    const { width, height } = this.root.getBoundingClientRect()
    const half = size / 2 + EDGE
    const byCity = this.cities.map(() => [])
    for (const team of this._teams) {
      const i = this._index.get(team.city)
      if (i !== undefined) byCity[i].push(team.flag)
    }
    const groups = byCity.map((flags, city) => ({ flags, city })).filter(g => g.flags.length)
    const spots = placeTokens(groups.map(({ flags, city }) => ({
      ...this._points[city],
      count: flags.length,
      r0: this._radius() + 3 + size * 0.5 + 2,
      angle: roomiest(this._points[city], [...this._obstacles, ...this._roadDots], this._size.icon * 4),
    })), size, { box: { x0: half, y0: half, x1: width - half, y1: height - half }, fixed: this._obstacles, soft: this._roadDots, homes: this._points })
    const present = new Set()
    const byFlag = new Map(this._teams.map(team => [team.flag, team]))
    groups.forEach(({ flags, city }, g) => flags.forEach((flag, k) => {
      const spot = spots[g][k]
      present.add(flag)
      const fresh = !this._tokens.has(flag)
      const node = this._tokens.get(flag) ?? this._token(flag)
      const glide = !(still || fresh || this._still)
      node.style.width = node.style.height = `${size}px`
      node.dataset.city = this.cities[city].id
      // The team's typed name on its token: a tooltip and what a screen reader says.
      node.title = teamName(byFlag.get(flag) ?? { flag })
      node.firstChild?.setAttribute('aria-label', node.title)
      node.style.transition = glide ? GLIDE : 'none'
      node.style.transform = `translate(${spot.x - size / 2}px, ${spot.y - size / 2}px)`
      this._leader(flag, this._points[city], this._radius(), spot, size / 2, glide)
    }))
    for (const [flag, node] of this._tokens) {
      if (present.has(flag)) continue
      node.remove()
      this._lines.get(flag)?.remove()
      this._tokens.delete(flag)
      this._lines.delete(flag)
      this._spots.delete(flag)
    }
  }

  /** A team's token: its flag in a circle. */
  _token (flag) {
    const node = el('span', 'absolute left-0 top-0 block')
    node.dataset.token = flag
    node.appendChild(flagToken(flag, 'h-full w-full border-base-100'))
    this._tokens.set(flag, node)
    this.layer.appendChild(node)
    return node
  }

  /**
   * The thin line from a city's rim to its token's rim. While a token glides the line would point at
   * where it is going, so it fades out and back in once the token has arrived.
   */
  _leader (flag, city, cityR, spot, tokenR, glide) {
    let line = this._lines.get(flag)
    if (!line) {
      line = svgEl('line', { stroke: PAPER.ink, 'stroke-width': 2, 'stroke-linecap': 'round' })
      this._lines.set(flag, line)
      this.leaders.appendChild(line)
    }
    const was = this._spots.get(flag)
    this._spots.set(flag, spot)
    const dx = spot.x - city.x
    const dy = spot.y - city.y
    const d = Math.hypot(dx, dy) || 1
    const ux = dx / d
    const uy = dy / d
    line.setAttribute('x1', city.x + ux * cityR)
    line.setAttribute('y1', city.y + uy * cityR)
    line.setAttribute('x2', spot.x - ux * tokenR)
    line.setAttribute('y2', spot.y - uy * tokenR)
    line.style.display = d - cityR - tokenR > 3 ? '' : 'none'
    const shifted = was && Math.hypot(was.x - spot.x, was.y - spot.y) > 0.5
    if (!glide || !shifted) { line.style.transition = 'none'; line.style.opacity = '1'; return }
    line.style.transition = 'none'
    line.style.opacity = '0'
    line.getBoundingClientRect()   // commit the 0 before the fade-in starts
    line.style.transition = `opacity 250ms ease ${GLIDE_MS}ms`
    line.style.opacity = '1'
  }
}

/** Where a city's name goes: under its icon (the default), above, left or right of it. */
function labelSpot (side, x, y, r, font) {
  if (side === 'above') return { x, y: y - r - font * 0.35 }
  if (side === 'left') return { x: x - r - font * 0.3, y: y + font * 0.35, 'text-anchor': 'end' }
  if (side === 'right') return { x: x + r + font * 0.3, y: y + font * 0.35, 'text-anchor': 'start' }
  return { x, y: y + r + font * 1.05 }
}

/**
 * A road as a row of dots of radius `r`, `step` apart, from rim to rim of its two city icons (radius
 * `skip`), for placeTokens()' soft obstacles. With a step of a quarter token a token can graze the line by
 * well under a pixel between two dots.
 */
function roadDots (a, b, skip, step, r) {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const n = Math.max(0, Math.floor((len - 2 * skip) / step))
  return Array.from({ length: n + 1 }, (_, k) => {
    const d = skip + (n ? k * (len - 2 * skip) / n : (len - 2 * skip) / 2)
    return { x: a.x + (b.x - a.x) * d / len, y: a.y + (b.y - a.y) * d / len, r }
  })
}

/** A city name's box as a row of circles, for placeTokens()' fixed obstacles. */
function boxCircles (text) {
  let b = null
  try { b = text.getBBox() } catch (_) { b = null }
  if (!b?.width) return []
  const r = b.height / 2 + 2
  const n = Math.max(1, Math.ceil(b.width / r))
  const step = n > 1 ? (b.width - r) / (n - 1) : 0
  return Array.from({ length: n }, (_, k) => ({ x: b.x + (n > 1 ? r / 2 + k * step : b.width / 2), y: b.y + b.height / 2, r }))
}
