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
import { CaravanClient, CaravanError, isNewer, refusalText } from './caravan/shared/api.js'
import { LAND_LABELS, flagInfo, freshEvents, raidLoss, stopAt } from './caravan/shared/format.js'
import { myTeam, screenFor } from './caravan/device/route.js'
import { createReconnecting, createToast, el, shake } from './caravan/device/ui.js'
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

// The wrapper is what sticks: the HUD's own `sticky` only works inside a parent taller than itself.
const hudHost = el('div', 'sticky top-0 z-20')
const screenHost = el('div', 'flex flex-1 flex-col')
root.replaceChildren(hudHost, screenHost)
// Both sit just under the sticky HUD, so they never cover the numbers they talk about.
const belowHud = () => hudHost.offsetHeight
const toast = createToast(document.body, belowHud)
const reconnecting = createReconnecting(document.body, belowHud)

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
const say = (text) => toast.show(text)
const sayError = (text) => toast.show(text, { error: true })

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
  // A new turn only matters to a caravan on the road: one in a city is shopping and may leave any time.
  if (e.type === 'turn') return myTeam(ctx.state, ctx.me)?.status === 'road' ? say(t('Turn :turn. Caravans on the road may move on.', { turn: e.turn })) : undefined
  if (e.type === 'caught' && e.flag === mine) { ctx.caught = true; return }
  if (e.type === 'finished' && e.flag && e.flag !== mine) return say(t('The :family family reached Almaliq.', { family: flagInfo(ctx.flags, e.flag).family }))
  if (e.type !== 'raid') return
  const land = t(LAND_LABELS[e.land] ?? e.land ?? '')
  const hit = (e.results ?? []).find(r => r.flag === mine)
  if (!hit) return say(t('Raiders in the :land!', { land }))
  if (hit.outcome === 'caught') { ctx.caught = true; return }
  if (hit.outcome === 'shelter') return say(t('Raiders! Your caravan ran for shelter at :stop.', { stop: stopName(hit.to_stop) }))
  if (hit.outcome === 'robbed') return say(robbedText(raidLoss(hit.lost)))
  say(t('Raiders in the :land, but your caravan got away safely.', { land }))
}

function robbedText (loss) {
  if (!loss) return t('Raiders took half your silver and half your goods.')
  if (!loss.silver && !loss.goods) return t('Raiders found nothing to take.')
  return t('Raiders took :silver silver and :goods goods.', loss)
}

/** What a travel tap did besides moving: a toll, a city reached, a cart left behind; a cancelled card opens its result. */
function travelNews (result) {
  if (!result || result.caught || result.finished) return
  if (result.card_result?.cancelled_by) ctx.result = { ...result.card_result, land: stopAt(cfg.board, result.moved_to)?.land }
  const lines = [
    result.toll > 0 && t('You paid :count silver at the bridge.', { count: result.toll }),
    result.arrived && t('You reached :city.', { city: stopName(result.moved_to ?? ctx.team?.stop) }),
    result.cart_left && t('Your ox-cart stays behind in Otrar. You need new animals for the mountains.'),
  ].filter(Boolean)
  if (lines.length) say(lines.join(' '))
}

function apply (state) {
  if (!isNewer(state, ctx.state)) return
  ctx.state = state
  const { fresh, seen: next } = freshEvents(state.events, seen ?? new Set())
  if (seen) fresh.forEach(announce)
  seen = next
  // The result screen wins: last turn's news (a raid toast still up) would cover it.
  if (state.phase === 'finished' || myTeam(state, ctx.me)?.status === 'finished') toast.hide()
  // The teacher reset the game: this device's team is gone, so it picks a flag again.
  if (ctx.me && !myTeam(state, ctx.me)) remember(null)
  render()
}

const client = new CaravanClient({
  urls: cfg.urls,
  pollMs: cfg.poll_ms ?? 1500,
  onState: apply,
  onGone: () => { ctx.gone = true; reconnecting(false); render() },
  // One missed poll is a blip; two in a row is worth telling the class (and it clears on the next good one).
  onHealth: (failures) => reconnecting(failures >= 2),
})

function refused (err, node) {
  shake(node)
  if (err instanceof CaravanError && err.status === 403) {
    remember(null)
    client.setTeam(null, null)
    render()
    return say(t('This tablet left the game. Choose your flag again.'))
  }
  sayError(t(refusalText(err)))
  // The game ended under this tap: the next poll brings the podium.
  if (err instanceof CaravanError && err.code === 'finished') client.refresh()
}

/** One action at a time, in tap order: three taps on plus buy three, one after the other. */
ctx.act = (action, payload, node) => {
  queue = queue.then(async () => {
    const before = ctx.team?.card
    // A second tap on a card already answered: the first answer stands, and its result stays on screen.
    if (action === 'choose' && !before) return
    try {
      const { result } = await client.act(action, payload)
      toast.clearError()
      if (action === 'choose') ctx.result = { id: before.id, land: before.land, option: payload.option, ...(result ?? {}) }
      else if (result?.caught) ctx.caught = true
      if (action === 'leave') ctx.view = 'square'
      if (action === 'travel') travelNews(result)
      render()
    } catch (err) {
      refused(err, node)
    }
  })
  return queue
}

ctx.choose = (option, node) => ctx.act('choose', { option }, node)
ctx.go = (view) => { ctx.view = view; render() }
ctx.pick = (flag) => {
  ctx.selected = flag
  render()
  // On a phone the preview (the banner and Ready) sits under the flag grid: bring it up whole.
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  screenHost.querySelector('[data-action="ready"]')?.parentElement?.scrollIntoView?.({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
}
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
      sayError(err.code === 'game_full' ? t(err.message) : t('Another team took this flag.'))
      client.refresh()
      render()
    } else if (!(err instanceof CaravanError && err.status === 410 && err.code !== 'finished')) {
      // A 410 without `finished` is a reset game: the client already shows the gone screen.
      sayError(t(refusalText(err)))
    }
  }
}

// A device that joined before goes straight back in with the token it kept.
const saved = (() => { try { return JSON.parse(store?.getItem(saveKey) || 'null') } catch (_) { return null } })()
if (saved?.flag && saved?.token) {
  remember(saved)
  client.setTeam(saved.flag, saved.token)
  client.join(saved.flag, saved.token).catch((err) => {
    // Refused (a reset game, a stale token): pick again. A network hiccup keeps the saved team, and so
    // does a game that ended (the podium still shows this team's place).
    if (err instanceof CaravanError && err.status >= 400 && err.status < 500 && err.status !== 429 && err.code !== 'finished') {
      remember(null)
      client.setTeam(null, null)
      render()
    }
  })
}
client.start()
render()
