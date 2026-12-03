/**
 * The HUD bar over every in-game screen: the team's flag token, then silver, hearts, provisions, the bag
 * (load of capacity) and the turn, each a round 44 px badge with its number. `[data-hud=key]` holds only
 * the number (Playwright reads it). A number that changed pulses once.
 */
import { t } from '../../i18n.js'
import { flagInfo, hudValues, changedKeys, MAX_HEALTH } from '../shared/format.js'
import { flagToken, imgIcon, roundIcon, HUD_IMAGES } from '../shared/icons.js'
import { el, pulse } from './ui.js'

function stat (key, badge, value, label, suffix = '') {
  const item = el('div', 'flex items-center gap-2')
  item.title = label
  const num = el('span', 'text-xl font-semibold tabular-nums', value)
  num.dataset.hud = key
  item.append(badge, el('span', 'sr-only', label), num)
  if (suffix) item.appendChild(el('span', 'text-sm text-base-content/70 tabular-nums', suffix))
  return item
}

const dark = { cls: 'bg-neutral text-neutral-content' }

/** Build the bar for `team`; `prev` (the last values shown) decides what pulses. Returns { node, values }. */
export function hud (ctx, team, prev) {
  const v = hudValues(team, ctx.state)
  const info = flagInfo(ctx.flags, team.flag)
  const bar = el('header', 'sticky top-0 z-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-base-300 bg-base-200 px-4 py-2')
  const who = el('div', 'mr-auto flex min-w-0 items-center gap-3')
  who.append(flagToken(ctx.cfg.flag_url, ctx.flags, team.flag), el('span', 'hidden truncate font-history text-xl font-semibold md:inline', info.family))
  bar.append(
    who,
    stat('silver', roundIcon(imgIcon(HUD_IMAGES.silver, 22), dark), v.silver, t('Silver')),
    stat('health', roundIcon(imgIcon(v.health > 0 ? HUD_IMAGES.health : HUD_IMAGES.empty, 22), dark), v.health, t('Hearts'), `/${ctx.board?.max_health ?? MAX_HEALTH}`),
    stat('provisions', roundIcon('provisions', dark), v.provisions, t('Provisions')),
    stat('load', roundIcon('load', dark), v.load, t('Bag'), `/${v.capacity}`),
    stat('turn', roundIcon('turn', dark), v.turn, t('Turn')),
  )
  const keys = new Set(changedKeys(prev, v).map(k => (k === 'capacity' ? 'load' : k)))
  // After the bar is in the page: an animation on a detached node never plays.
  for (const key of keys) setTimeout(() => pulse(bar.querySelector(`[data-hud="${key}"]`)?.parentElement), 0)
  return { node: bar, values: v }
}
