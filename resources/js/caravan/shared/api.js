/**
 * The caravan game over HTTP (no websockets: SiteGround shared hosting). One module for every call the
 * front-ends make, per the contract in docs/superpowers/specs/2026-12-02-caravan-api-contract.md.
 *
 *   poll     GET state?since=version on its own clock; `{unchanged: true}` costs nothing. Backs off on
 *            errors, pauses while the tab is hidden, stops for good on 404/410 (onGone).
 *   join     POST join {flag}, {flag, name} or {flag, token} (rejoin) -> {flag, token, state}
 *   act      POST act {flag, action, ...payload} with the team token -> {state, result}
 *
 * A refused call throws a CaravanError carrying the HTTP status, the server's `error` code and its
 * plain-English `message` (the caller shows t(message)). Shared by the team device and the class board:
 * keep it free of device-only code.
 */
import { nextDelay } from '../../scene/race-sync.js'

export class CaravanError extends Error {
  constructor (status, code = '', message = '') {
    super(message || `HTTP ${status}`)
    this.status = status
    this.code = code
  }
}

/**
 * What to tell the team when a call fails (English, for t()): the server's own words for a refusal,
 * a plain line for too many taps, no connection, or anything else.
 */
export function refusalText (err) {
  if (!(err instanceof CaravanError)) return 'No connection. Try again.'
  if (err.status === 429) return 'Too many taps at once. Wait a moment.'
  if (err.code && err.message && [403, 409, 410, 422].includes(err.status)) return err.message
  return 'That did not work. Try again.'
}

/** The poll URL: the version this client has, and the team's flag when it has one (marks the team seen). */
export function stateUrl (base, since, flag) {
  const q = new URLSearchParams()
  if (Number.isInteger(since)) q.set('since', String(since))
  if (flag) q.set('flag', flag)
  const s = q.toString()
  return s ? `${base}${base.includes('?') ? '&' : '?'}${s}` : base
}

/** Whether a state should replace the one held: newer only (an act's answer may overtake a poll). */
export function isNewer (next, current) {
  if (!next || typeof next !== 'object') return false
  return !current || Number(next.version) > Number(current.version)
}

export class CaravanClient {
  constructor ({ urls, pollMs = 1500, fetchFn = globalThis.fetch?.bind(globalThis), doc = globalThis.document, onState = () => {}, onGone = () => {}, onHealth = () => {} }) {
    Object.assign(this, { urls, pollMs, fetchFn, doc, onState, onGone, onHealth })
    this.version = null
    this.failures = 0
    this.flag = null
    this.token = null
    this._delay = pollMs
    this._timer = null
    this._busy = false
    this._stopped = true
    this._onVisible = () => (this._hidden() ? clearTimeout(this._timer) : this._schedule(0))
  }

  setTeam (flag, token) {
    this.flag = flag || null
    this.token = token || null
  }

  start () {
    this._stopped = false
    this.doc?.addEventListener?.('visibilitychange', this._onVisible)
    this._schedule(0)
  }

  stop () {
    this._stopped = true
    clearTimeout(this._timer)
    this.doc?.removeEventListener?.('visibilitychange', this._onVisible)
  }

  /** Ask now instead of waiting for the clock (after a 409, say). */
  refresh () { this._schedule(0) }

  async join (flag, token = null, name = null) {
    const body = await this._send(this.urls.join, token ? { flag, token } : name ? { flag, name } : { flag })
    this.setTeam(body.flag, body.token)
    this._take(body.state)
    return body
  }

  async act (action, payload = {}) {
    const body = await this._send(this.urls.act, { flag: this.flag, action, ...payload })
    this._take(body.state)
    return body
  }

  _take (state) {
    if (!state || typeof state !== 'object') return
    if (Number.isInteger(state.version) && (this.version === null || state.version >= this.version)) this.version = state.version
    this.onState(state)
  }

  _hidden () { return this.doc?.visibilityState === 'hidden' }

  async _tick () {
    if (this._stopped || this._busy || this._hidden()) return
    this._busy = true
    let ok = false
    try {
      const res = await this._request(stateUrl(this.urls.state, this.version, this.flag))
      if (res.status === 404 || res.status === 410) { this.stop(); this.onGone(res.status); return }
      ok = res.ok
      if (ok) {
        const body = await res.json()
        if (!body?.unchanged) this._take(body?.state ?? body)
      }
    } catch (_) {
      ok = false
    } finally {
      this._busy = false
    }
    // Consecutive failed polls, for a "reconnecting" sign; 0 again after the first good one.
    this.failures = ok ? 0 : this.failures + 1
    this.onHealth(this.failures)
    this._delay = nextDelay(this._delay, ok, this.pollMs)
    this._schedule(this._delay)
  }

  _schedule (ms) {
    clearTimeout(this._timer)
    if (!this._stopped && !this._hidden()) this._timer = setTimeout(() => this._tick(), ms)
  }

  async _send (url, payload) {
    const res = await this._request(url, { method: 'POST', body: JSON.stringify(payload) })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      // An act after the teacher's End is a 410 `finished`: the game is still there to show, not gone.
      if ((res.status === 404 || res.status === 410) && body?.error !== 'finished') { this.stop(); this.onGone(res.status) }
      throw new CaravanError(res.status, body?.error ?? '', body?.message ?? '')
    }
    return body
  }

  _request (url, init = {}) {
    const csrf = this.doc?.querySelector?.('meta[name="csrf-token"]')?.content
    return this.fetchFn(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(this.token ? { 'X-Caravan-Token': this.token } : {}),
        ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
      },
      credentials: 'same-origin',
    })
  }
}
