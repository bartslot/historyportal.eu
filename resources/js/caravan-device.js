/**
 * A team's tablet in the caravan game (/caravan/{code}, opened from the class screen's QR), v2
 * (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md): pick a merchant family's flag
 * (fixed once ready) and name the team, then one screen per phase: lay one animal on a road, travel on
 * the roads' animals with matching cards, and the place by seals at the end. No map: the class screen
 * has it.
 *
 * The server is the only judge: this page renders the state it gets and sends taps. A screen is rebuilt
 * only when what it shows changed (each screen's key), so another team's move never swallows a tap here.
 * Every string goes through t() and textContent.
 */
import { t } from './i18n.js'
import { safeStorage } from './scene/progress-store.js'
import { CaravanClient, CaravanError, isNewer, refusalText } from './caravan/shared/api.js'
import { clockOffset, secondsLeft } from './caravan/shared/format.js'
import { myTeam, screenFor } from './caravan/device/route.js'
import { createReconnecting, createToast, el, shake } from './caravan/device/ui.js'
import { hud, hudKey } from './caravan/device/hud.js'
import { lobby, name as nameScreen, select } from './caravan/device/join.js'
import { lay } from './caravan/device/lay.js'
import { travel } from './caravan/device/travel.js'
import { finished, gone, loading } from './caravan/device/end.js'

const SCREENS = { select, name: nameScreen, lobby, lay, travel, finished, gone, loading }
const WITH_HUD = ['lay', 'travel']
const CLOCK_MS = 500

const cfg = window.CARAVAN_DEVICE
const root = document.querySelector('[data-caravan-device]')
const store = safeStorage('localStorage')
const saveKey = `caravan:${cfg.code}`
// The flag this tablet played until the teacher moved the team to another tablet: it stays locked here.
const movedKey = `caravan:${cfg.code}:moved`
const readStore = (key) => { try { return store?.getItem(key) ?? null } catch (_) { return null } }

const hudHost = el('div', 'sticky top-0 z-20')
const screenHost = el('div', 'flex flex-1 flex-col')
root.replaceChildren(hudHost, screenHost)
const toast = createToast(document.body)
const reconnecting = createReconnecting(document.body, () => hudHost.offsetHeight)

const ctx = {
  cfg,
  board: cfg.board,
  flags: cfg.flags ?? [],
  state: null,
  team: null,
  me: null,
  selected: null,
  // Ready was tapped: the name step shows until the join answers (D61).
  naming: false,
  gone: false,
  lost: readStore(movedKey),
  // Seconds between the server's clock and this tablet's.
  offset: 0,
}
let shown = { hud: '', screen: '', name: '' }
let queue = Promise.resolve()

const epochOf = (state, flag) => Number(state?.teams?.find(tm => tm.flag === flag)?.epoch ?? 0)
const say = (text) => toast.show(text)
const sayError = (text) => toast.show(text, { error: true })

function remember (me) {
  ctx.me = me
  try {
    if (me) store?.setItem(saveKey, JSON.stringify(me))
    else store?.removeItem(saveKey)
  } catch (_) { /* private mode: the device asks for its flag again after a reload */ }
}

/** The seconds in the top bar, every CLOCK_MS from the server's ends_at. */
function tickClock () {
  const node = hudHost.querySelector('[data-seconds]')
  const left = secondsLeft(ctx.state?.ends_at, ctx.offset)
  if (node && left !== null && node.textContent !== String(left)) node.textContent = String(left)
}

function render () {
  ctx.team = myTeam(ctx.state, ctx.me)
  const name = screenFor(ctx)
  const s = SCREENS[name]

  if (ctx.team && WITH_HUD.includes(name)) {
    const key = hudKey(ctx, ctx.team)
    if (key !== shown.hud) {
      hudHost.replaceChildren(hud(ctx, ctx.team))
      shown = { ...shown, hud: key }
    }
  } else if (shown.hud) {
    hudHost.replaceChildren()
    shown = { ...shown, hud: '' }
  }
  tickClock()

  const key = `${name}|${s.key(ctx)}`
  if (key === shown.screen) return
  // A focused field removed with its screen can leave iPhone Safari's keyboard space and bar mid-page (Bart, 2026-12-03).
  if (screenHost.contains(document.activeElement)) document.activeElement.blur()
  screenHost.replaceChildren(s.render(ctx))
  // Another screen starts at its top; the same screen rebuilt keeps its place.
  const page = document.scrollingElement
  if (name !== shown.name && page?.scrollTop > 0) page.scrollTop = 0
  shown = { ...shown, screen: key, name }
}

function apply (state) {
  if (!isNewer(state, ctx.state)) return
  ctx.state = state
  ctx.offset = clockOffset(state)
  if (state.phase === 'finished') toast.hide()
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
  // The phase or the game moved on under this tap: ask now rather than at the next poll.
  client.refresh()
}

/**
 * One action at a time, in tap order. The tapped button stays disabled until the answer, so a double tap
 * is one move (a second `move` from the new city would be refused); the new state rebuilds the screen.
 */
ctx.act = (action, payload, node) => {
  if (node) node.disabled = true
  queue = queue.then(async () => {
    try {
      await client.act(action, payload)
      toast.clearError()
      render()
    } catch (err) {
      if (node) node.disabled = false
      refused(err, node)
    }
  })
  return queue
}

ctx.pick = (flag) => {
  ctx.selected = flag
  render()
  // On a phone the preview (the banner and Ready) sits under the flag grid: bring it up whole.
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  screenHost.querySelector('[data-action="ready"]')?.parentElement?.scrollIntoView?.({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
}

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
setInterval(tickClock, CLOCK_MS)
client.start()
render()
