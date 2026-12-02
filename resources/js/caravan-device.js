/**
 * A team's tablet in the caravan game (/caravan/{code}, opened from the class screen's QR). Tana to
 * Almaliq, 1341: pick a merchant family's flag (fixed once ready), shop in the town square, travel the
 * road one stop a turn, answer the event cards. Contract: docs/superpowers/specs/2026-12-02-caravan-api-contract.md.
 *
 * The server is the only judge: this page renders the state it gets and sends taps. A screen is rebuilt
 * only when what it shows changed (route.js baseKey), so another team's move never swallows a tap here.
 * Every string goes through t() and textContent.
 */
import { t } from './i18n.js'
import { safeStorage } from './scene/progress-store.js'
import { CaravanClient, CaravanError, isNewer } from './caravan/shared/api.js'
import { LAND_LABELS, flagInfo, freshEvents, stopAt } from './caravan/shared/format.js'
import { myTeam, screenFor } from './caravan/device/route.js'
import { createToast, el, shake } from './caravan/device/ui.js'
import { hud } from './caravan/device/hud.js'
import { lobby, select } from './caravan/device/join.js'
import { gate, inn, square } from './caravan/device/town.js'
import { market } from './caravan/device/market.js'
import { stable } from './caravan/device/stable.js'
import { road } from './caravan/device/road.js'
import { card } from './caravan/device/card.js'
import { caught, finished, gone, loading } from './caravan/device/end.js'

const SCREENS = { select, lobby, square, market, stable, inn, gate, road, card, caught, finished, gone, loading }
const NO_HUD = ['select', 'lobby', 'loading', 'gone']

const cfg = window.CARAVAN_DEVICE
const root = document.querySelector('[data-caravan-device]')
const store = safeStorage('localStorage')
const saveKey = `caravan:${cfg.code}`

const hudHost = el('div', '')
const screenHost = el('div', 'flex flex-1 flex-col')
root.replaceChildren(hudHost, screenHost)
const toast = createToast(document.body)

const ctx = {
  cfg,
  board: cfg.board,
  flags: cfg.flags ?? [],
  state: null,
  team: null,
  me: null,
  view: 'square',
  selected: null,
  result: null,
  caught: false,
  gone: false,
  visited: new Set(),
}
let seen = null
let shown = { hud: '', hudValues: null, screen: '', live: '' }
let queue = Promise.resolve()

const stopName = (index) => stopAt(cfg.board, index)?.name ?? ''

function remember (me) {
  ctx.me = me
  try {
    if (me) store?.setItem(saveKey, JSON.stringify(me))
    else store?.removeItem(saveKey)
  } catch (_) { /* private mode: the device asks for its flag again after a reload */ }
}

function render () {
  ctx.team = myTeam(ctx.state, ctx.me)
  const name = screenFor(ctx)
  const s = SCREENS[name]

  if (ctx.team && !NO_HUD.includes(name)) {
    const { node, values } = hud(ctx, ctx.team, shown.hudValues)
    const key = JSON.stringify(values)
    if (key !== shown.hud) {
      hudHost.replaceChildren(node)
      shown = { ...shown, hud: key, hudValues: values }
    }
  } else if (shown.hud) {
    hudHost.replaceChildren()
    shown = { ...shown, hud: '', hudValues: null }
  }

  const key = `${name}|${s.key(ctx)}`
  if (key !== shown.screen) {
    screenHost.replaceChildren(s.render(ctx))
    shown = { ...shown, screen: key, live: '' }
  }
  if (s.live) {
    const live = s.liveKey(ctx)
    if (live !== shown.live) {
      s.live(ctx, screenHost)
      shown = { ...shown, live }
    }
  }
}

/** What the class needs to hear about: a new turn, a raid (and what it did to us), a catch, a rival home. */
function announce (e) {
  const mine = ctx.me?.flag
  // A finished game shows the result; the last turn's news would only cover it.
  if (ctx.state?.phase === 'finished' || myTeam(ctx.state, ctx.me)?.status === 'finished') return
  if (e.type === 'turn') return toast(t('Turn :turn. Caravans on the road may move on.', { turn: e.turn }))
  if (e.type === 'caught' && e.flag === mine) { ctx.caught = true; return }
  if (e.type === 'finished' && e.flag && e.flag !== mine) return toast(t('The :family family reached Almaliq.', { family: flagInfo(ctx.flags, e.flag).family }))
  if (e.type !== 'raid') return
  const land = t(LAND_LABELS[e.land] ?? e.land ?? '')
  const hit = (e.results ?? []).find(r => r.flag === mine)
  if (!hit) return toast(t('Raiders in the :land!', { land }))
  if (hit.outcome === 'caught') { ctx.caught = true; return }
  if (hit.outcome === 'shelter') return toast(t('Raiders! Your caravan ran for shelter at :stop.', { stop: stopName(hit.to_stop) }))
  if (hit.outcome === 'robbed') return toast(t('Raiders took half your silver and half your goods.'))
  toast(t('Raiders in the :land, but your caravan got away safely.', { land }))
}

function apply (state) {
  if (!isNewer(state, ctx.state)) return
  ctx.state = state
  const { fresh, seen: next } = freshEvents(state.events, seen ?? new Set())
  if (seen) fresh.forEach(announce)
  seen = next
  // The teacher reset the game: this device's team is gone, so it picks a flag again.
  if (ctx.me && !myTeam(state, ctx.me)) remember(null)
  render()
}

const client = new CaravanClient({
  urls: cfg.urls,
  pollMs: cfg.poll_ms ?? 1500,
  onState: apply,
  onGone: () => { ctx.gone = true; render() },
})

function refused (err, node) {
  shake(node)
  if (err instanceof CaravanError && err.status === 403) {
    remember(null)
    client.setTeam(null, null)
    render()
    return toast(t('This tablet left the game. Choose your flag again.'))
  }
  toast(err instanceof CaravanError && err.message && err.status === 422 ? t(err.message) : t('That did not work. Try again.'))
}

/** One action at a time, in tap order: three taps on plus buy three, one after the other. */
ctx.act = (action, payload, node) => {
  queue = queue.then(async () => {
    const before = ctx.team?.card
    // A second tap on a card already answered: the first answer stands, and its result stays on screen.
    if (action === 'choose' && !before) return
    try {
      const { result } = await client.act(action, payload)
      if (action === 'choose') ctx.result = { id: before.id, land: before.land, option: payload.option, ...(result ?? {}) }
      else if (result?.caught) ctx.caught = true
      if (action === 'leave') ctx.view = 'square'
      if (action === 'travel' && !result?.caught && result?.arrived) toast(t('You reached :city.', { city: stopName(result.moved_to ?? ctx.team?.stop) }))
      render()
    } catch (err) {
      refused(err, node)
    }
  })
  return queue
}

ctx.choose = (option, node) => ctx.act('choose', { option }, node)
ctx.go = (view) => { ctx.view = view; render() }
ctx.pick = (flag) => { ctx.selected = flag; render() }
ctx.closeResult = () => { ctx.caught = ctx.caught || !!ctx.result?.caught; ctx.result = null; render() }
ctx.closeCaught = () => { ctx.caught = false; ctx.view = 'square'; render() }

ctx.ready = async (node) => {
  if (!ctx.selected) return
  node.disabled = true
  try {
    const body = await client.join(ctx.selected)
    remember({ flag: body.flag, token: body.token })
    render()
  } catch (err) {
    node.disabled = false
    shake(node)
    if (err instanceof CaravanError && err.status === 409) {
      ctx.selected = null
      toast(t('Another team took this flag.'))
      client.refresh()
      render()
    } else if (!(err instanceof CaravanError && err.status === 410)) {
      toast(err instanceof CaravanError && err.message && err.status === 422 ? t(err.message) : t('That did not work. Try again.'))
    }
  }
}

// A device that joined before goes straight back in with the token it kept.
const saved = (() => { try { return JSON.parse(store?.getItem(saveKey) || 'null') } catch (_) { return null } })()
if (saved?.flag && saved?.token) {
  remember(saved)
  client.setTeam(saved.flag, saved.token)
  client.join(saved.flag, saved.token).catch((err) => {
    // Refused (a reset game, a stale token): pick again. A network hiccup keeps the saved team.
    if (err instanceof CaravanError && err.status >= 400 && err.status < 500 && err.status !== 429) {
      remember(null)
      client.setTeam(null, null)
      render()
    }
  })
}
client.start()
render()
