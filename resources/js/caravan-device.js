/**
 * A team's tablet in the caravan game (/caravan/{code}, opened from the class screen's QR). Tana to
 * Almaliq, 1341: pick a merchant family's flag (fixed once ready) and name the team, shop in the town square,
 * read the city's news, take orders, travel the road one stop a tap at the team's own pace, answer the event
 * cards.
 * Contract: docs/superpowers/specs/2026-12-02-caravan-api-contract.md and the round 3 spec
 * (2026-12-02-caravan-own-pace-and-city-plans.md).
 *
 * The server is the only judge: this page renders the state it gets and sends taps. A screen is rebuilt
 * only when what it shows changed (route.js baseKey), so another team's move never swallows a tap here.
 * Every string goes through t() and textContent.
 */
import { t, tn } from './i18n.js'
import { safeStorage } from './scene/progress-store.js'
import { CaravanClient, CaravanError, isNewer, refusalText } from './caravan/shared/api.js'
import { LAND_LABELS, flagInfo, freshEvents, priceMoves, raidLoss, stopAt } from './caravan/shared/format.js'
import { newsText } from './caravan/shared/news.js'
import { myTeam, screenFor } from './caravan/device/route.js'
import { createReconnecting, createToast, el, shake } from './caravan/device/ui.js'
import { hud } from './caravan/device/hud.js'
import { lobby, name as nameScreen, select } from './caravan/device/join.js'
import { gate, inn, square } from './caravan/device/town.js'
import { market } from './caravan/device/market.js'
import { stable } from './caravan/device/stable.js'
import { road } from './caravan/device/road.js'
import { card } from './caravan/device/card.js'
import { lostText, orders } from './caravan/device/orders.js'
import { caught, finished, gone, loading } from './caravan/device/end.js'

const SCREENS = { select, name: nameScreen, lobby, square, market, stable, inn, orders, gate, road, card, caught, finished, gone, loading }
// How long a moved price keeps its arrow in the market.
const ARROW_MS = 4000
const NO_HUD = ['select', 'name', 'lobby', 'loading', 'gone']

const cfg = window.CARAVAN_DEVICE
const root = document.querySelector('[data-caravan-device]')
const store = safeStorage('localStorage')
const saveKey = `caravan:${cfg.code}`
// The flag this tablet played until the teacher moved the team to another tablet: it stays locked here.
const movedKey = `caravan:${cfg.code}:moved`
const readStore = (key) => { try { return store?.getItem(key) ?? null } catch (_) { return null } }

// The wrapper is what sticks: the HUD's own `sticky` only works inside a parent taller than itself.
const hudHost = el('div', 'sticky top-0 z-20')
const screenHost = el('div', 'flex flex-1 flex-col')
root.replaceChildren(hudHost, screenHost)
// The reconnecting pill sits just under the sticky HUD; the toast at the bottom of the screen.
const belowHud = () => hudHost.offsetHeight
const toast = createToast(document.body)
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
  // Ready was tapped: the name step shows until the join answers (D61).
  naming: false,
  result: null,
  caught: false,
  gone: false,
  lost: readStore(movedKey),
  visited: new Set(),
  // Prices that moved since the last state, {item: {buy?, sell?: 'up'|'down'}}, for ARROW_MS.
  moves: null,
}
let seen = null
let shown = { hud: '', hudValues: null, screen: '', name: '', live: '' }
let queue = Promise.resolve()

const stopName = (index) => stopAt(cfg.board, index)?.name ?? ''
const epochOf = (state, flag) => Number(state?.teams?.find(tm => tm.flag === flag)?.epoch ?? 0)
const sayError = (text) => toast.show(text, { error: true })

// News that arrives together shows together: an act's state (its events) and the act's own result land a
// few microtasks apart, and one toast would otherwise replace the other ("You reached Otrar" and "Your
// family sent 3 silver"). `first` puts the tap's own news before the events.
let news = []
function say (text, { first = false } = {}) {
  if (!news.length) setTimeout(sayNow, 0)
  news = first ? [text, ...news] : [...news, text]
}
function sayNow () {
  const text = news.join(' ')
  news = []
  if (ctx.state?.phase === 'finished' || myTeam(ctx.state, ctx.me)?.status === 'finished') return
  toast.show(text)
}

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
    const key = JSON.stringify([values, ctx.team.name ?? null])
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
    // Another screen starts at its top, so its title is never under the sticky HUD (fix round 4, D43). The
    // same screen rebuilt (a buy in the market) keeps its place.
    const page = document.scrollingElement
    if (name !== shown.name && page?.scrollTop > 0) page.scrollTop = 0
    shown = { ...shown, screen: key, name, live: '' }
  }
  if (s.live) {
    const live = s.liveKey(ctx)
    if (live !== shown.live) {
      s.live(ctx, screenHost)
      shown = { ...shown, live }
    }
  }
}

/** What the class needs to hear about: a raid (and what it did to us), a catch, a rival home. */
function announce (e) {
  const mine = ctx.me?.flag
  // A finished game shows the result; older news would only cover it.
  if (ctx.state?.phase === 'finished' || myTeam(ctx.state, ctx.me)?.status === 'finished') return
  if (e.type === 'caught' && e.flag === mine) { ctx.caught = true; return }
  if (e.type === 'family_money') return e.flag === mine ? say(familyText(e)) : undefined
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

/** The family's silver, and what it is for (`for`: 'provisions' or 'animals', fix round 5 D52). */
function familyText (e) {
  return e.for === 'provisions'
    ? t('Your family sent :count silver. Buy provisions for the road.', { count: e.amount })
    : t('Your family sent :count silver. Buy animals at the stable.', { count: e.amount })
}

function robbedText (loss) {
  if (!loss) return t('Raiders took half your silver and half your goods.')
  if (!loss.silver && !loss.goods) return t('Raiders found nothing to take.')
  return tn('Raiders took :silver silver and :count good.|Raiders took :silver silver and :count goods.', loss.goods, { silver: loss.silver })
}

/**
 * What a tap did besides its plain effect: a toll, a city reached, a cart left behind, orders delivered or
 * lost, the khan's tax; a cancelled card opens its result.
 */
function actNews (result) {
  if (!result || result.caught || result.finished) return
  if (result.card_result?.cancelled_by) ctx.result = { ...result.card_result, land: stopAt(cfg.board, result.moved_to)?.land }
  const list = (v) => (Array.isArray(v) ? v : [])
  const lines = [
    result.toll > 0 && t('You paid :count silver at the bridge.', { count: result.toll }),
    result.arrived && t('You reached :city.', { city: stopName(result.moved_to ?? ctx.team?.stop) }),
    result.cart_left && t('Your ox-cart stays behind in Otrar. You need new animals for the mountains.'),
    ...list(result.delivered).map(d => t('Order delivered: :count silver.', { count: d?.reward ?? 0 })),
    ...list(result.orders_lost).map(o => lostText(cfg.board, o)),
    Number(result.tax) > 0 && t('The khan\'s tax collectors took :count silver.', { count: Number(result.tax) }),
  ].filter(Boolean)
  if (lines.length) say(lines.join(' '), { first: true })
}

/** A city's news, once, as the toast when it arrives (a new city, or Tana's when the game starts). */
const newsKey = (team) => (team?.news ? `${team.news.id}|${team.news.city}` : '')
function announceNews (before, after) {
  if (!after?.news || newsKey(after) === newsKey(before)) return
  const words = newsText(after.news, cfg.board)
  if (words) say(`${words.title} ${words.effect}`)
}

/** Prices that moved at the same place since the last state show an arrow for a while (market rows). */
let movesTimer = null
function markMoves (before, after) {
  const same = before && after && before.stop === after.stop && before.status === after.status
  const moves = same ? priceMoves(before.prices?.here, after.prices?.here) : {}
  if (!Object.keys(moves).length) return
  ctx.moves = moves
  clearTimeout(movesTimer)
  movesTimer = setTimeout(() => { ctx.moves = null; render() }, ARROW_MS)
}

function apply (state) {
  if (!isNewer(state, ctx.state)) return
  const hadState = !!ctx.state
  const before = myTeam(ctx.state, ctx.me)
  ctx.state = state
  const { fresh, seen: next } = freshEvents(state.events, seen ?? new Set())
  if (seen) fresh.forEach(announce)
  seen = next
  const after = myTeam(state, ctx.me)
  // Not on the first state after a reload: the square's card shows the news already.
  if (hadState) announceNews(before, after)
  markMoves(before, after)
  // The result screen wins: older news (a raid toast still up) would cover it.
  if (state.phase === 'finished' || myTeam(state, ctx.me)?.status === 'finished') toast.hide()
  const kept = ctx.me && state.teams?.find(tm => tm.flag === ctx.me.flag)
  // The teacher moved this team to another tablet (released it, or another tablet already took it over:
  // a newer epoch). Final for this tablet.
  if (kept && (kept.released || Number(kept.epoch ?? 0) > (ctx.me.epoch ?? Infinity))) moved()
  // The teacher reset the game: this device's team is gone, so it picks a flag again.
  else if (ctx.me && !kept) remember(null)
  else if (rejoin) rejoinSaved()
  render()
}

/** This tablet's team plays on another tablet now: forget it, and keep its flag locked on this tablet. */
function moved () {
  ctx.lost = ctx.me.flag
  try { store?.setItem(movedKey, ctx.lost) } catch (_) { /* private mode: the lock lasts until a reload */ }
  remember(null)
  client.setTeam(null, null)
  say(t('Your teacher moved your team to another tablet.'))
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
    // Refused token, team still there: another tablet has it now. Team gone: the game was reset.
    if (ctx.state?.teams?.some(tm => tm.flag === ctx.me?.flag)) moved()
    else {
      remember(null)
      client.setTeam(null, null)
      say(t('This tablet left the game. Choose your flag again.'))
    }
    return render()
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
      actNews(result)
      render()
    } catch (err) {
      // A double tap: that move already happened. Silent; the next state shows it and brings Travel on back.
      if (err instanceof CaravanError && err.code === 'stale_move') return client.refresh()
      if (action === 'travel' && node) node.disabled = false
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

/** Ready on the flag select: a new team names itself first (D61); a team the teacher let in again keeps its name. */
ctx.ready = (node) => {
  if (!ctx.selected) return
  if (ctx.state?.teams?.some(tm => tm.flag === ctx.selected && tm.released)) return joinTeam(node, null)
  ctx.naming = true
  render()
}
ctx.nameGo = (node, typed) => joinTeam(node, String(typed ?? '').trim() || null)

async function joinTeam (node, teamName) {
  node.disabled = true
  try {
    const body = await client.join(ctx.selected, null, teamName)
    ctx.naming = false
    remember({ flag: body.flag, token: body.token, epoch: epochOf(body.state, body.flag) })
    render()
  } catch (err) {
    node.disabled = false
    shake(node)
    // Another team has that name: say so under the field and keep the flag.
    if (err instanceof CaravanError && err.code === 'name_taken') {
      const line = screenHost.querySelector('[data-name-error]')
      if (line) line.textContent = t(err.message)
      return
    }
    if (err instanceof CaravanError && err.status === 409) {
      ctx.naming = false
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

// A device that joined before goes straight back in with the token it kept, once the first state shows its
// team is still its own (a released team is not taken back by the old tablet).
const saved = (() => { try { return JSON.parse(readStore(saveKey) || 'null') } catch (_) { return null } })()
let rejoin = saved?.flag && saved?.token ? saved : null
if (rejoin) {
  remember(saved)
  client.setTeam(saved.flag, saved.token)
}

function rejoinSaved () {
  const { flag, token } = rejoin
  rejoin = null
  client.join(flag, token)
    .then((body) => { if (ctx.me?.flag === flag) remember({ flag, token: body.token, epoch: epochOf(body.state, flag) }) })
    .catch((err) => {
      if (!(err instanceof CaravanError)) return   // a network hiccup keeps the saved team
      // The flag is someone else's now: another tablet took the team over.
      if (err.code === 'flag_taken' && ctx.me?.flag === flag) { moved(); return render() }
      // Refused (a reset game, a stale token): pick again. A game that ended keeps its team (the podium
      // still shows this team's place).
      if (err.status >= 400 && err.status < 500 && err.status !== 429 && err.code !== 'finished') {
        remember(null)
        client.setTeam(null, null)
        render()
      }
    })
}
client.start()
render()
