/**
 * The route map on the class board: land and seas (coastlines.json, tools/caravan/make-coastlines.mjs),
 * the road coloured by the land it crosses (the same colours as the devices, shared/format.js), a
 * round icon per stop, the city names, and every team as a round flag token on its stop. Teams
 * sharing a stop fan out around it, clear of every stop icon and city name, and a thin leader line
 * ties each token to its stop (a token the crowd pushed aside still points home). A token that
 * moves glides to its new stop; a team that has moved this turn wears a check.
 *
 * The map is drawn in pixels for the panel it fills and redrawn when the panel changes size, so
 * icons, tokens and names keep one size whatever the screen. Tokens are HTML over the SVG.
 */
import COAST from './coastlines.json'
import { boundsOf, makeProjection, spread, placeTokens, ringPath, roomiest } from './geo.js'
import { stopGlyph } from './icons.js'
import { flagToken } from './flags.js'
import { LAND_COLOURS, teamsByStop } from '../shared/format.js'
import { icon } from '../shared/icons.js'
import { el } from '../../scene/dom.js'

/** The map on paper: content colours, not interface chrome. */
const PAPER = { sea: '#a9c3d3', land: '#efe6d2', coast: '#b9ab8b', ink: '#1f2937', city: '#0f172a', castle: '#fbbf24' }
const NS = 'http://www.w3.org/2000/svg'
const GLIDE_MS = 900
const GLIDE = `transform ${GLIDE_MS}ms cubic-bezier(0.22, 0.8, 0.24, 1)`
/** Px between a token and the panel's edge. */
const EDGE = 6
/** How far past a token's rim its check reaches, as a share of its size. */
const HALO = 0.2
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
    // clip, not hidden: nothing may scroll the map, not even a focus or a token gliding past the edge.
    this.root = el('div', 'relative h-full w-full overflow-clip')
    this.root.style.background = PAPER.sea
    this.svg = svgEl('svg', { class: 'absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.leaders = svgEl('svg', { class: 'pointer-events-none absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.layer = el('div', 'pointer-events-none absolute inset-0')
    // City names above the tokens: fifteen teams in Tana covered the word Tana (test run 12-02).
    this.labels = svgEl('svg', { class: 'pointer-events-none absolute inset-0 h-full w-full', 'aria-hidden': 'true' })
    this.root.append(this.svg, this.leaders, this.layer, this.labels)
    host.appendChild(this.root)
    this._teams = []
    this._turn = 0
    this._tokens = new Map()
    this._lines = new Map()
    this._spots = new Map()
    this._still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    this._observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this._layout()) : null
    this._observer?.observe(this.root)
    this._layout()
  }

  /** The teams from a fresh state: tokens move to their stops, movers of `turn` get their check. */
  update (teams = [], turn = 0) {
    this._teams = teams
    this._turn = Number(turn) || 0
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
    // A token at least 34 px at 1280x720 (fix round 1); the margin leaves room for a fan at Tana.
    this._size = { icon: clamp(unit * 1.1, 22, 48), token: clamp(unit * 1.5, 34, 60), font: Math.max(14, unit * 0.6) }
    const project = makeProjection(boundsOf(this.stops), width, height, this._size.token * 2.2)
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
    this.leaders.setAttribute('viewBox', `0 0 ${width} ${height}`)
    // A token's check sticks out past its rim, so everything keeps a halo more than the token.
    const halo = this._size.token * HALO
    this._obstacles = [
      ...this.stops.map((stop, i) => ({ ...this._points[i], r: this._clear(stop) + halo })),
      ...[...names.children].flatMap(boxCircles).map(c => ({ ...c, r: c.r + halo })),
    ]
  }

  _radius (stop) { return this._size.icon * (isCity(stop) ? 0.65 : 0.5) }

  /** How far a token keeps from a stop's centre: its icon, and the shelter badge on its rim. */
  _clear (stop) { return this._radius(stop) * (stop.shelter && stop.kind !== 'shelter' ? 1.4 : 1) + 3 }

  /** Whether another city sits just under stop i (Saray over Astrakhan): its name goes beside it. */
  _cityBelow (i) {
    const p = this._points[i]
    const reach = this._size.icon * 2.5
    return this._points.some((q, j) => j !== i && isCity(this.stops[j]) && q.y > p.y
      && Math.hypot(q.x - p.x, q.y - p.y) < reach && q.y - p.y > Math.abs(q.x - p.x))
  }

  /**
   * Every team's token around its stop, on the stop's emptiest side, each on the nearest spot that
   * is inside the panel, off every stop icon, city name and other token, and nearer its own stop
   * than any other (geo.placeTokens), so Volga's teams never sit by Saray and fifteen in Tana never
   * leave the map.
   */
  _place (still) {
    if (!this._points) return
    const size = this._size.token
    const { width, height } = this.root.getBoundingClientRect()
    const half = size / 2 + EDGE
    const groups = teamsByStop(this._teams, this.stops.length)
      .map((flags, stop) => ({ flags, stop }))
      .filter(g => g.flags.length)
    const spots = placeTokens(groups.map(({ flags, stop }) => ({
      ...this._points[stop],
      count: flags.length,
      r0: this._clear(this.stops[stop]) + size * (0.5 + HALO) + 2,
      angle: roomiest(this._points[stop], this._obstacles, this._size.icon * 4),
    })), size, { box: { x0: half, y0: half, x1: width - half, y1: height - half }, fixed: this._obstacles, homes: this._points })
    const moved = new Set(this._teams.filter(t => this._turn > 0 && Number(t.moved_turn) >= this._turn).map(t => t.flag))
    const present = new Set()
    groups.forEach(({ flags, stop }, g) => flags.forEach((flag, k) => {
      const spot = spots[g][k]
      present.add(flag)
      const fresh = !this._tokens.has(flag)
      const node = this._tokens.get(flag) ?? this._token(flag)
      const glide = !(still || fresh || this._still)
      node.style.width = node.style.height = `${size}px`
      node.dataset.stop = String(stop)
      node.style.transition = glide ? GLIDE : 'none'
      node.style.transform = `translate(${spot.x - size / 2}px, ${spot.y - size / 2}px)`
      node.lastChild.hidden = !moved.has(flag)
      this._leader(flag, this._points[stop], this._radius(this.stops[stop]), spot, size / 2, glide)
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

  /** A team's token: the flag, and the check it wears once it has moved this turn. */
  _token (flag) {
    const node = el('span', 'absolute left-0 top-0 block')
    node.dataset.token = flag
    const check = el('span', 'absolute -bottom-[6%] -right-[6%] flex h-[50%] w-[50%] items-center justify-center rounded-full border-2 border-base-100 bg-success text-success-content')
    const tick = icon('check')
    tick.setAttribute('class', 'h-[72%] w-[72%]')
    tick.setAttribute('stroke-width', '3')
    check.appendChild(tick)
    check.hidden = true
    node.append(flagToken(flag, 'h-full w-full border-base-100'), check)
    this._tokens.set(flag, node)
    this.layer.appendChild(node)
    return node
  }

  /**
   * The thin line from a stop's rim to its token's rim. While a token glides the line would point
   * at where it is going, so it fades out and back in once the token has arrived.
   */
  _leader (flag, stop, stopR, spot, tokenR, glide) {
    let line = this._lines.get(flag)
    if (!line) {
      line = svgEl('line', { stroke: PAPER.ink, 'stroke-width': 2, 'stroke-linecap': 'round' })
      this._lines.set(flag, line)
      this.leaders.appendChild(line)
    }
    const was = this._spots.get(flag)
    this._spots.set(flag, spot)
    const dx = spot.x - stop.x
    const dy = spot.y - stop.y
    const d = Math.hypot(dx, dy) || 1
    const ux = dx / d
    const uy = dy / d
    line.setAttribute('x1', stop.x + ux * stopR)
    line.setAttribute('y1', stop.y + uy * stopR)
    line.setAttribute('x2', spot.x - ux * tokenR)
    line.setAttribute('y2', spot.y - uy * tokenR)
    line.style.display = d - stopR - tokenR > 3 ? '' : 'none'
    const shifted = was && Math.hypot(was.x - spot.x, was.y - spot.y) > 0.5
    if (!glide || !shifted) { line.style.transition = 'none'; line.style.opacity = '1'; return }
    line.style.transition = 'none'
    line.style.opacity = '0'
    line.getBoundingClientRect()   // commit the 0 before the fade-in starts
    line.style.transition = `opacity 250ms ease ${GLIDE_MS}ms`
    line.style.opacity = '1'
  }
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
