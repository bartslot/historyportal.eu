/**
 * CaravanBoard: the teacher's big screen for the caravan game (scene kind=game, game_type=caravan),
 * mounted into the player's #lesson-game-overlay. Contract: docs/superpowers/specs/2026-12-02-caravan-api-contract.md.
 *
 *   lobby     QR + code, the fifteen flags lighting up as teams pick them, Start, Skip the game
 *   playing   top bar (turn, who the class waits for, the code to join late, Continue the lesson,
 *             End with a confirm, Raid, Next turn), the route map with every team's token, the
 *             standings (each with a key to let a team in again)
 *   finished  the podium, Continue the lesson
 *
 * Opening POSTs for the scene's run: the server hands back the live one when there is one (a reload
 * or a chapter jump resumes the game where it was) and starts a new one only after a finished or
 * expired run. The shared client then polls `{state_url}/{code}/state?since=version`, pausing while
 * the tab is hidden; closing stops it and never DELETEs (no lost games, fix round 1): only "Skip the
 * game" in the lobby closes the run for good. Every string goes through textContent.
 */
import { t, tn } from '../../i18n.js'
import { el } from '../../scene/dom.js'
import { CaravanClient, isNewer } from '../shared/api.js'
import { LANDS, LAND_COLOURS, freshEvents } from '../shared/format.js'
import { BoardMap } from './map.js'
import { Scoreboard } from './scoreboard.js'
import { Lobby, button, joinPanel } from './lobby.js'
import { renderPodium } from './podium.js'
import { familyOf } from './flags.js'
import { heroIcon } from './icons.js'
import { landName, toastLines, waitingFor } from './standings.js'

const TOAST_MS = 6000
const TOAST_LINES = 3
const DEFAULT_POLL_MS = 1500
/** Next turn wakes this long after its answer: a double tap lands after a quick answer (tester 12-02). */
const DOUBLE_TAP_MS = 800

export class CaravanBoard {
  /**
   * @param {HTMLElement} host  the player's #lesson-game-overlay
   * @param {{store_url: string, run_url: string, device_url: string, state_url: string, poll_ms?: number,
   *          sceneId: number|string, title?: string}} cfg  lesson.caravan plus the scene
   */
  constructor (host, cfg) {
    this.host = host
    this.cfg = cfg
    this._onOutside = (e) => { if (this._menu && !e.target.closest?.('[data-menu-wrap]')) this._showMenu(null) }
    this._onKey = (e) => { if (e.key === 'Escape') this._showMenu(null) }
  }

  /** Open (or resume) the scene's run and show its phase. `onComplete` continues the lesson. */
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
    if (this._closed) return   // left while opening: the run waits on the server for the next visit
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
    this._showMenu(null)
    this._map?.destroy()
    this._map = null
    this.host.replaceChildren()
    this.host.style.pointerEvents = 'none'
  }

  _finish () {
    const done = this._onComplete
    this.close()
    done?.()
  }

  _mount () {
    // clip, not hidden: a clipped box cannot be scrolled by a focus or an overflowing slide, which
    // once pushed the top bar half out of view (tester 12-02).
    this.root = el('section', 'absolute inset-0 flex flex-col overflow-clip bg-base-100 text-base-content')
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
    this._showMenu(null)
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
    this._showMenu(null)
    this._map?.destroy()
    this._map = this._scores = this._lobby = this._turn = this._waiting = this._next = null
    this._menuButtons = {}
    if (phase === 'lobby') {
      this._lobby = new Lobby(this._content, {
        code: this._code,
        joinUrl: this._joinUrl,
        enterUrl: this.cfg.device_url,
        onStart: () => this._act({ action: 'start' }),
        // The one way a run is closed for good: the devices learn the game is over.
        onSkip: () => { this._delete(this._code); this._finish() },
      })
      this._content.replaceChildren(this._lobby.root)
    } else if (phase === 'finished') {
      this._content.replaceChildren(renderPodium(this._state, { onContinue: () => this._finish(), stops: this._stops }))
    } else {
      // The route is six times wider than tall: the map takes the full width, the standings the band below.
      const mapHost = el('div', 'relative min-h-0 flex-1')
      this._content.replaceChildren(this._bar(), mapHost)
      this._map = new BoardMap(mapHost, this._stops)
      this._scores = new Scoreboard(this._content, this._stops, { onRelease: (flag) => this._release(flag) })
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
    if (this._waiting) {
      const n = waitingFor(s.teams || [], s.turn)
      this._waiting.textContent = tn('Waiting for :count team|Waiting for :count teams', n)
      this._waiting.hidden = !n
    }
    this._map?.update(s.teams || [], s.turn)
    this._scores?.update(s)
  }

  _announce (events) {
    const stops = this._stops || []
    const lines = toastLines(events, familyOf, (i) => stops[i]?.name ?? '')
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
    this._waiting = el('p', 'min-w-0 truncate text-lg text-panel-label')
    this._waiting.hidden = true
    // The code stays at hand during play: a late group, or a released team's new tablet, joins without an end.
    const code = button('', 'btn-outline gap-2 font-mono text-lg tracking-widest', 'show-code', () => this._showCode())
    code.setAttribute('aria-label', t('QR code to join the game'))
    code.append(heroIcon('qr', 'h-5 w-5'), document.createTextNode(this._code))
    this._next = button(t('Next turn'), 'btn-primary', 'next-turn', () => this._nextTurn())
    bar.append(this._turn, this._waiting, el('span', 'flex-1'), code,
      // The player's own controls sit under the board: this is the way back to the lesson that leaves
      // the game running; coming back to the scene picks it up again (fix round 2, B15).
      button(t('Continue the lesson'), 'btn-ghost', 'leave', () => this._finish()),
      this._menuWrap('end', button(t('End'), 'btn-ghost', 'end', () => this._toggleMenu('end')), 'dialog'),
      this._menuWrap('raid', button(t('Raid'), 'btn-outline', 'raid', () => this._toggleMenu('raid')), 'menu'),
      this._next,
    )
    return bar
  }

  /** The join panel (QR, code, address) in a modal; Escape or Close shuts it. */
  _showCode () {
    const dialog = el('dialog', 'modal')
    dialog.setAttribute('aria-label', t('QR code to join the game'))
    const box = el('div', 'modal-box flex max-w-none flex-col items-center gap-[3cqh] border border-panel-hairline bg-base-200 shadow-none')
    box.style.width = 'min(92cqw, 760px)'
    box.append(
      joinPanel({ code: this._code, joinUrl: this._joinUrl, enterUrl: this.cfg.device_url, qrSize: 'min(46cqh, 60cqw)' }),
      button(t('Close'), 'btn-primary min-w-32', 'close-code', () => dialog.close()),
    )
    dialog.append(box)
    dialog.addEventListener('close', () => dialog.remove())
    this.root.appendChild(dialog)
    dialog.showModal()
  }

  /** Next turn names the turn it ends, so a second tap cannot end the next one too (stale_turn). */
  async _nextTurn () {
    const next = this._next
    next.disabled = true
    await this._act({ action: 'next_turn', turn: Number(this._state?.turn) || 0 })
    setTimeout(() => { next.disabled = false }, DOUBLE_TAP_MS)
  }

  /** A top-bar button that opens a panel under it (End's confirm, Raid's land picker). */
  _menuWrap (name, opener, popup) {
    const wrap = el('div', 'relative')
    wrap.dataset.menuWrap = name
    opener.setAttribute('aria-haspopup', popup)
    opener.setAttribute('aria-expanded', 'false')
    wrap.appendChild(opener)
    this._menuButtons[name] = opener
    return wrap
  }

  _toggleMenu (name) { this._showMenu(this._menuName === name ? null : name) }

  /** Open one panel under its button (null closes it); Escape or a tap elsewhere closes it too. */
  _showMenu (name) {
    this._menu?.remove()
    this._menu = this._menuName = null
    for (const [key, opener] of Object.entries(this._menuButtons ?? {})) opener.setAttribute('aria-expanded', String(key === name))
    document.removeEventListener('pointerdown', this._onOutside)
    document.removeEventListener('keydown', this._onKey)
    const opener = name && this._menuButtons?.[name]
    if (!opener) return
    this._menu = name === 'end' ? this._endConfirm() : this._raidMenu()
    this._menuName = name
    opener.parentElement.appendChild(this._menu)
    document.addEventListener('pointerdown', this._onOutside)
    document.addEventListener('keydown', this._onKey)
    this._menu.querySelector('button')?.focus({ preventScroll: true })
  }

  /** End asks first: it ends the game on every tablet at once (fix round 1). */
  _endConfirm () {
    const question = t('End the game for every team?')
    const box = el('div', 'absolute right-0 top-full z-30 mt-2 flex w-80 flex-col gap-4 rounded-box border border-panel-hairline bg-base-200 p-4')
    box.setAttribute('role', 'alertdialog')
    box.setAttribute('aria-label', question)
    const row = el('div', 'flex justify-end gap-2')
    row.append(
      button(t('Cancel'), 'btn-ghost', 'end-cancel', () => this._showMenu(null)),
      button(t('End the game'), 'btn-primary', 'end-confirm', () => { this._showMenu(null); this._act({ action: 'end' }) }),
    )
    box.append(el('p', 'text-lg font-semibold', question), row)
    return box
  }

  /** The land picker under Raid: the five lands, each with its colour on the map. */
  _raidMenu () {
    const menu = el('div', 'absolute right-0 top-full z-30 mt-2 flex w-56 flex-col gap-1 rounded-box border border-panel-hairline bg-base-200 p-2')
    menu.setAttribute('role', 'menu')
    menu.setAttribute('aria-label', t('Raid which land?'))
    for (const land of LANDS) {
      const item = button('', 'btn-ghost w-full justify-start gap-3', null, () => {
        this._showMenu(null)
        this._act({ action: 'raid', land })
      })
      item.dataset.raidLand = land
      item.setAttribute('role', 'menuitem')
      const swatch = el('span', 'h-4 w-4 shrink-0 rounded-full border border-base-content')
      swatch.style.background = LAND_COLOURS[land]
      item.append(swatch, el('span', '', landName(land)))
      menu.appendChild(item)
    }
    return menu
  }

  /** A team's tablet broke or got lost: the key lets the same team (same state) in on another one. */
  _release (flag) {
    this._act({ action: 'release', flag }, () => this._toast([t(':family can join again on a new tablet.', { family: familyOf(flag) })]))
  }

  // ── Server ───────────────────────────────────────────────────────────────────────────────

  /** PATCH the run; `onDone` runs after the server said yes and its state is shown. */
  async _act (body, onDone) {
    if (this._busy || !this._code) return
    this._busy = true
    this.root.setAttribute('aria-busy', 'true')
    try {
      const res = await this._send(`${this.cfg.run_url}/${this._code}`, 'PATCH', body)
      const answer = await res.json().catch(() => ({}))
      if (res.status === 404) this._closedElsewhere()
      else if (res.ok && answer?.state) { this._apply(answer.state); onDone?.() }
      else if (answer?.error === 'stale_turn') { /* a double tap: the turn already moved on, the poll shows it */ }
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
