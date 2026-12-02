/**
 * The route map on the class board: land and seas (coastlines.json, tools/caravan/make-coastlines.mjs),
 * the road coloured by the land it crosses (the same colours as the devices, shared/format.js), a
 * round icon per stop, the city names, and every team as a round flag token on its stop. Teams
 * sharing a stop fan out around it; a token that moves glides to its new stop.
 *
 * The map is drawn in pixels for the panel it fills and redrawn when the panel changes size, so
 * icons, tokens and names keep one size whatever the screen. Tokens are HTML over the SVG.
 */
import COAST from './coastlines.json'
import { boundsOf, makeProjection, spread, fanOut, ringPath } from './geo.js'
import { stopGlyph } from './icons.js'
import { flagToken } from './flags.js'
import { LAND_COLOURS, teamsByStop } from '../shared/format.js'
import { el } from '../../scene/dom.js'

/** The map on paper: content colours, not interface chrome. */
const PAPER = { sea: '#a9c3d3', land: '#efe6d2', coast: '#b9ab8b', ink: '#1f2937', city: '#0f172a', castle: '#fbbf24' }
const NS = 'http://www.w3.org/2000/svg'
const GLIDE = 'transform 900ms cubic-bezier(0.22, 0.8, 0.24, 1)'
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const landColour = (land) => LAND_COLOURS[land] ?? LAND_COLOURS.steppe

function svgEl (tag, attrs = {}) {
  const node = document.createElementNS(NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  return node
}

const isCity = (stop) => stop?.kind === 'city'

export class BoardMap {
  /** @param {HTMLElement} host  @param {Array<{lng:number,lat:number,land:string,kind:string,name?:string,shelter?:boolean}>} stops */
  constructor (host, stops) {
    this.stops = stops
    this.root = el('div', 'relative h-full w-full overflow-hidden')
    this.root.style.background = PAPER.sea
    this.svg = svgEl('svg', { class: 'absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.layer = el('div', 'pointer-events-none absolute inset-0')
    // City names above the tokens: fifteen teams in Tana covered the word Tana (test run 12-02).
    this.labels = svgEl('svg', { class: 'pointer-events-none absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.root.append(this.svg, this.layer, this.labels)
    host.appendChild(this.root)
    this._teams = []
    this._tokens = new Map()
    this._still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this._observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this._layout()) : null
    this._observer?.observe(this.root)
    this._layout()
  }

  /** The teams from a fresh state: tokens move to their stops. */
  update (teams = []) {
    this._teams = teams
    this._place(false)
  }

  destroy () {
    this._observer?.disconnect()
    this.root.remove()
  }

  _layout () {
    const { width, height } = this.root.getBoundingClientRect()
    if (!width || !height || !this.stops.length) return
    const unit = Math.min(width / 1.5, height) / 20
    this._size = { icon: clamp(unit * 1.1, 22, 48), token: clamp(unit * 1.5, 30, 60), font: Math.max(14, unit * 0.6) }
    const project = makeProjection(boundsOf(this.stops), width, height, this._size.token * 1.8)
    const raw = this.stops.map((s) => { const [x, y] = project(s.lng, s.lat); return { x, y } })
    this._points = spread(raw, this._size.icon * 1.3 + 4)
    this._draw(width, height, project)
    this._place(true)
  }

  _draw (width, height, project) {
    const { icon, font } = this._size
    const line = Math.max(4, icon * 0.22)
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    const land = svgEl('path', { d: COAST.land.map(r => ringPath(r, project)).join(''), fill: PAPER.land, 'fill-rule': 'evenodd', stroke: PAPER.coast, 'stroke-width': 1 })
    const lakes = svgEl('path', { d: COAST.lakes.map(r => ringPath(r, project)).join(''), fill: PAPER.sea, stroke: PAPER.coast, 'stroke-width': 1 })
    // The road: an ink casing under the land colours, so the pale ones (desert) read on paper.
    const casing = svgEl('g', { stroke: PAPER.ink, 'stroke-width': line + 3, 'stroke-linecap': 'round' })
    const road = svgEl('g', { 'stroke-width': line, 'stroke-linecap': 'round' })
    this._points.forEach((p, i) => {
      if (!i) return
      const a = this._points[i - 1]
      const seg = { x1: a.x, y1: a.y, x2: p.x, y2: p.y }
      casing.appendChild(svgEl('line', seg))
      road.appendChild(svgEl('line', { ...seg, stroke: landColour(this.stops[i].land) }))
    })
    const stops = svgEl('g')
    const names = svgEl('g', { 'font-size': font, 'font-weight': 600, 'text-anchor': 'middle', fill: PAPER.ink, stroke: PAPER.land, 'stroke-width': 6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' })
    this.stops.forEach((stop, i) => {
      const { x, y } = this._points[i]
      const r = this._radius(stop)
      const city = isCity(stop)
      stops.appendChild(svgEl('circle', { cx: x, cy: y, r, fill: city ? PAPER.city : landColour(stop.land), stroke: city ? landColour(stop.land) : PAPER.ink, 'stroke-width': city ? 3 : 2 }))
      const g = r * 1.2
      stops.appendChild(stopGlyph(stop.kind, x - g / 2, y - g / 2, g, city ? PAPER.castle : PAPER.ink))
      if (stop.shelter && stop.kind !== 'shelter') {
        const b = r * 0.5
        const bx = x + r * 0.78
        const by = y + r * 0.78
        stops.appendChild(svgEl('circle', { cx: bx, cy: by, r: b, fill: landColour(stop.land), stroke: PAPER.ink, 'stroke-width': 1.5 }))
        stops.appendChild(stopGlyph('shelter', bx - b * 0.65, by - b * 0.65, b * 1.3, PAPER.ink))
      }
      if (city && stop.name) {
        // Under the icon, or beside it when the nearest stop is under it (Saray sits above
        // Astrakhan); the tokens fan out above.
        const label = this._cityBelow(i)
          ? svgEl('text', { x: x - r - font * 0.4, y: y + font * 0.35, 'text-anchor': 'end' })
          : svgEl('text', { x, y: y + r + font * 1.05 })
        label.textContent = stop.name
        names.appendChild(label)
      }
    })
    this.svg.replaceChildren(land, lakes, casing, road, stops)
    this.labels.setAttribute('viewBox', `0 0 ${width} ${height}`)
    this.labels.replaceChildren(names)
  }

  _radius (stop) { return this._size.icon * (isCity(stop) ? 0.65 : 0.5) }

  /** Whether another city sits just under stop i (Saray over Astrakhan): its name goes beside it. */
  _cityBelow (i) {
    const p = this._points[i]
    const reach = this._size.icon * 2.5
    return this._points.some((q, j) => j !== i && isCity(this.stops[j]) && q.y > p.y
      && Math.hypot(q.x - p.x, q.y - p.y) < reach && q.y - p.y > Math.abs(q.x - p.x))
  }

  /**
   * Every team's token on its stop, fanned out around stops they share; then all tokens are parted
   * once more as one crowd, so fans of neighbouring stops (the Volga delta) and fans at the map's
   * edge (all fifteen in Tana at the start) never cover each other or leave the panel.
   */
  _place (still) {
    if (!this._points) return
    const size = this._size.token
    const placed = []
    teamsByStop(this._teams, this.stops.length).forEach((flags, stop) => {
      if (!flags.length) return
      const centre = this._points[stop]
      const offsets = fanOut(flags.length, size, this._radius(this.stops[stop]) + size / 2 + 3)
      flags.forEach((flag, k) => placed.push({ flag, stop, x: centre.x + offsets[k].x, y: centre.y + offsets[k].y }))
    })
    const { width, height } = this.root.getBoundingClientRect()
    const half = size / 2 + 2
    const spots = spread(placed, size + 2, 60, { x0: half, y0: half, x1: width - half, y1: height - half })
    const present = new Set()
    placed.forEach(({ flag, stop }, i) => {
      present.add(flag)
      let node = this._tokens.get(flag)
      const fresh = !node
      if (fresh) {
        node = flagToken(flag, 'border-base-100')
        node.style.position = 'absolute'   // over the picture's own `relative`
        node.classList.add('left-0', 'top-0')
        node.dataset.token = flag
        this._tokens.set(flag, node)
        this.layer.appendChild(node)
      }
      node.style.width = node.style.height = `${size}px`
      node.dataset.stop = String(stop)
      node.style.transition = still || fresh || this._still ? 'none' : GLIDE
      node.style.transform = `translate(${spots[i].x - size / 2}px, ${spots[i].y - size / 2}px)`
    })
    for (const [flag, node] of this._tokens) {
      if (!present.has(flag)) { node.remove(); this._tokens.delete(flag) }
    }
  }
}
