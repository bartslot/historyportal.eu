/**
 * CaravanBoard: the teacher's big screen for the caravan game (scene kind=game, game_type=caravan),
 * mounted into the player's #lesson-game-overlay. Contract: docs/superpowers/specs/2026-12-02-caravan-api-contract.md.
 *
 *   lobby     QR + code, the fifteen flags lighting up as teams pick them, Start
 *   playing   top bar (turn, End, Raid, Next turn), the route map with every team's token, the standings
 *   finished  the podium, Continue the lesson
 *
 * Opening POSTs a run for the scene (the server deletes the scene's old one); the shared client then
 * polls `{state_url}/{code}/state?since=version`, pausing while the tab is hidden; closing stops it.
 * A run closed before the end is DELETEd, so the devices learn the game is over; a finished one is
 * left for the devices' last screen (the server prunes it). Every string goes through textContent.
 */
import { t } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { CaravanClient, isNewer } from '../shared/api.js'
import { LANDS, LAND_COLOURS, freshEvents } from '../shared/format.js'
import { BoardMap } from './map.js'
import { Scoreboard } from './scoreboard.js'
import { Lobby, button } from './lobby.js'
import { renderPodium } from './podium.js'
import { familyOf } from './flags.js'
import { landName, eventLine } from './standings.js'

const TOAST_MS = 6000
const TOAST_LINES = 3
const DEFAULT_POLL_MS = 1500

export class CaravanBoard {
  /**
   * @param {HTMLElement} host  the player's #lesson-game-overlay
   * @param {{store_url: string, run_url: string, device_url: string, state_url: string, poll_ms?: number,
   *          sceneId: number|string, title?: string}} cfg  lesson.caravan plus the scene
   */
  constructor (host, cfg) {
    this.host = host
    this.cfg = cfg
    this._onOutside = (e) => { if (this._raidMenu && !e.target.closest?.('[data-raid-wrap]')) this._showRaid(false) }
    this._onKey = (e) => { if (e.key === 'Escape') this._showRaid(false) }
  }

  /** Open a run for the scene and show its lobby. `onComplete` continues the lesson. */
  async open ({ onComplete }) {
    this._onComplete = onComplete
    this._closed = false
    this._mount()
    this._message(t('Opening the game'))
    let body = null
    try {
      const res = await this._send(this.cfg.store_url, 'POST', { scene_id: this.cfg.sceneId })
      if (res.ok) body = await res.json()
    } catch (_) { body = null }
    if (this._closed) { if (body?.state?.code) this._delete(body.state.code); return }
    if (!body?.state?.code) {
      this._message(t('The game could not be opened.'), [
        button(t('Continue the lesson'), 'btn-ghost', 'continue', () => this._finish()),
        button(t('Try again'), 'btn-primary', 'retry', () => this.open({ onComplete })),
      ])
      return
    }
    this._code = body.state.code
    this._stops = body.board?.stops ?? []
    this._joinUrl = body.device_url || `${this.cfg.device_url}/${this._code}`
    this._apply(body.state)
    this._client = new CaravanClient({
      urls: { state: `${this.cfg.state_url}/${this._code}/state` },
      pollMs: Number(this.cfg.poll_ms) > 0 ? Number(this.cfg.poll_ms) : DEFAULT_POLL_MS,
      onState: (state) => this._apply(state),
      onGone: () => this._closedElsewhere(),
    })
    this._client.version = Number(body.state.version) || 0
    this._client.start()
  }

  close () {
    if (this._closed) return
    this._closed = true
    this._client?.stop()
    clearTimeout(this._toastTimer)
    this._showRaid(false)
    this._map?.destroy()
    this._map = null
    if (this._code && !this._gone && this._state?.phase !== 'finished') this._delete(this._code)
    this.host.replaceChildren()
    this.host.style.pointerEvents = 'none'
  }

  _finish () {
    const done = this._onComplete
    this.close()
    done?.()
  }

  _mount () {
    this.root = el('section', 'absolute inset-0 flex flex-col overflow-hidden bg-base-100 text-base-content')
    this.root.style.containerType = 'size'
    this.root.dataset.caravanBoard = ''
    this.root.setAttribute('aria-label', t('Caravan game'))
    this._content = el('div', 'flex min-h-0 flex-1 flex-col')
    // Top centre, under the bar: the empty steppe north of the route, clear of the standings.
    this._toastEl = el('div', 'pointer-events-none absolute left-1/2 top-[calc(3.5rem+2cqh)] z-20 hidden max-w-[60cqw] -translate-x-1/2 rounded-box border border-panel-hairline bg-base-200 px-5 py-3 text-center text-xl leading-snug')
    this._toastEl.setAttribute('role', 'status')
    this._toastEl.setAttribute('aria-live', 'polite')
    this._toastEl.dataset.toast = ''
    this.root.append(this._content, this._toastEl)
    this.host.replaceChildren(this.root)
    this.host.style.pointerEvents = 'auto'
    this._phase = null
    this._state = null
  }

  /** A line and its buttons, centred: opening, a failure, a run closed elsewhere. */
  _message (text, buttons = []) {
    this._phase = null
    this._map?.destroy()
    this._map = null
    const box = el('div', 'flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center')
    const row = el('div', 'flex gap-3')
    row.append(...buttons)
    box.append(el('p', 'text-2xl font-semibold', text), row)
    this._content.replaceChildren(box)
  }

  // ── State ────────────────────────────────────────────────────────────────────────────────

  _apply (state) {
    if (this._closed || this._gone || !isNewer(state, this._state)) return
    // The first state is history: the board announces only what happens while it is open.
    const { fresh, seen } = freshEvents(state.events, this._seen ?? new Set())
    const firstState = !this._state
    this._seen = seen
    this._state = state
    // An answer to the teacher's own tap is the newest state too: the next poll asks from there.
    if (this._client) this._client.version = Number(state.version) || this._client.version
    // The podium is final: nothing left to poll for.
    if (state.phase === 'finished') this._client?.stop()
    this.root.dataset.phase = state.phase
    if (state.phase !== this._phase || state.phase === 'finished') this._render()
    else this._refresh()
    // The podium speaks for itself: a raid toast from the last turn must not sit over it (tester 12-02).
    if (state.phase === 'finished') { clearTimeout(this._toastTimer); this._toastEl.classList.add('hidden') }
    else if (!firstState) this._announce(fresh)
  }

  _render () {
    const { phase } = this._state
    this._phase = phase
    this._showRaid(false)
    this._map?.destroy()
    this._map = this._scores = this._lobby = this._turn = this._raidButton = null
    if (phase === 'lobby') {
      this._lobby = new Lobby(this._content, {
        code: this._code,
        joinUrl: this._joinUrl,
        onStart: () => this._act({ action: 'start' }),
        onSkip: () => this._finish(),
      })
      this._content.replaceChildren(this._lobby.root)
    } else if (phase === 'finished') {
      this._content.replaceChildren(renderPodium(this._state, { onContinue: () => this._finish() }))
    } else {
      // The route is six times wider than tall: the map takes the full width, the standings the band below.
      const mapHost = el('div', 'relative min-h-0 flex-1')
      this._content.replaceChildren(this._bar(), mapHost)
      this._map = new BoardMap(mapHost, this._stops)
      this._scores = new Scoreboard(this._content, this._stops)
    }
    this._refresh()
  }

  _refresh () {
    const s = this._state
    this._lobby?.update(s)
    if (this._turn) {
      const turn = String(Number(s.turn) || 0)
      this._turn.dataset.turn = turn
      this._turn.lastChild.textContent = turn
    }
    this._map?.update(s.teams || [])
    this._scores?.update(s)
  }

  _announce (events) {
    const stops = this._stops || []
    const lines = events.map(e => eventLine(e, familyOf, (i) => stops[i]?.name ?? '')).filter(Boolean)
    if (lines.length) this._toast(lines)
  }

  /** The one toast: the newest lines, the rest counted. */
  _toast (lines) {
    const shown = lines.slice(-TOAST_LINES)
    const more = lines.length - shown.length
    this._toastEl.replaceChildren(...shown.map(line => el('p', '', line)))
    if (more > 0) this._toastEl.appendChild(el('p', 'text-panel-hint', t('and :count more', { count: more })))
    this._toastEl.classList.remove('hidden')
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => this._toastEl.classList.add('hidden'), TOAST_MS)
  }

  // ── Top bar ──────────────────────────────────────────────────────────────────────────────

  _bar () {
    const bar = el('header', 'flex h-14 shrink-0 items-center gap-3 border-b border-panel-hairline px-4')
    if (this.cfg.title) bar.appendChild(el('p', 'min-w-0 truncate text-lg font-semibold', this.cfg.title))
    this._turn = el('p', 'flex shrink-0 items-baseline gap-2')
    this._turn.append(el('span', 'text-lg text-panel-label', t('Turn')), el('span', 'text-3xl font-bold tabular-nums', ''))
    bar.append(this._turn, el('span', 'flex-1'))

    const wrap = el('div', 'relative')
    wrap.dataset.raidWrap = ''
    this._raidButton = button(t('Raid'), 'btn-outline', 'raid', () => this._showRaid(!this._raidMenu))
    this._raidButton.setAttribute('aria-haspopup', 'menu')
    this._raidButton.setAttribute('aria-expanded', 'false')
    wrap.appendChild(this._raidButton)

    bar.append(
      button(t('End'), 'btn-ghost', 'end', () => this._act({ action: 'end' })),
      wrap,
      button(t('Next turn'), 'btn-primary', 'next-turn', () => this._act({ action: 'next_turn' })),
    )
    return bar
  }

  /** The land picker under Raid: the five lands, each with its colour on the map. */
  _showRaid (open) {
    this._raidMenu?.remove()
    this._raidMenu = null
    this._raidButton?.setAttribute('aria-expanded', String(Boolean(open)))
    document.removeEventListener('pointerdown', this._onOutside)
    document.removeEventListener('keydown', this._onKey)
    if (!open || !this._raidButton) return
    const menu = el('div', 'absolute right-0 top-full z-30 mt-2 flex w-56 flex-col gap-1 rounded-box border border-panel-hairline bg-base-200 p-2')
    menu.setAttribute('role', 'menu')
    menu.setAttribute('aria-label', t('Raid which land?'))
    for (const land of LANDS) {
      const item = button('', 'btn-ghost w-full justify-start gap-3', null, () => {
        this._showRaid(false)
        this._act({ action: 'raid', land })
      })
      item.dataset.raidLand = land
      item.setAttribute('role', 'menuitem')
      const swatch = el('span', 'h-4 w-4 shrink-0 rounded-full border border-base-content')
      swatch.style.background = LAND_COLOURS[land]
      item.append(swatch, el('span', '', landName(land)))
      menu.appendChild(item)
    }
    this._raidButton.parentElement.appendChild(menu)
    this._raidMenu = menu
    document.addEventListener('pointerdown', this._onOutside)
    document.addEventListener('keydown', this._onKey)
  }

  // ── Server ───────────────────────────────────────────────────────────────────────────────

  async _act (body) {
    if (this._busy || !this._code) return
    this._busy = true
    this.root.setAttribute('aria-busy', 'true')
    try {
      const res = await this._send(`${this.cfg.run_url}/${this._code}`, 'PATCH', body)
      const answer = await res.json().catch(() => ({}))
      if (res.status === 404) this._closedElsewhere()
      else if (res.ok && answer?.state) this._apply(answer.state)
      else this._toast([answer?.message ? t(answer.message) : t('That did not work. Try again.')])
    } catch (_) {
      this._toast([t('No connection. Try again.')])
    } finally {
      this._busy = false
      this.root.removeAttribute('aria-busy')
    }
  }

  /** The run is gone (another screen opened this scene's game, or it expired). */
  _closedElsewhere () {
    if (this._gone || this._closed) return
    this._gone = true
    this._client?.stop()
    this._message(t('This game has been closed.'), [button(t('Continue the lesson'), 'btn-primary', 'continue', () => this._finish())])
  }

  _send (url, method, body) {
    return fetch(url, {
      method,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  _delete (code) {
    this._send(`${this.cfg.run_url}/${code}`, 'DELETE').catch(() => {})
  }
}
