/**
 * The HUD bar over every in-game screen: the team's flag token and name, then silver, hearts, provisions, the bag
 * (load of capacity), each a round 44 px badge with its number; no turn, every team goes at its own pace.
 * `[data-hud=key]` holds only the number (Playwright reads it). A number that changed pulses once. On a
 * phone (390 px) the badges are 32 px and the gaps tighter, so the bar stays one row (fix round 4, D43).
 */
import { t } from '../../i18n.js'
import { flagInfo, hudValues, changedKeys, MAX_HEALTH } from '../shared/format.js'
import { flagToken, icon, imgIcon, roundIcon, HUD_IMAGES } from '../shared/icons.js'
import { el, pulse } from './ui.js'

function stat (key, badge, value, label, suffix = '') {
  const item = el('div', 'flex shrink-0 items-center gap-1.5 md:gap-2')
  item.title = label
  const num = el('span', 'text-lg font-semibold tabular-nums md:text-xl', value)
  num.dataset.hud = key
  item.append(badge, el('span', 'sr-only', label), num)
  if (suffix) item.appendChild(el('span', 'text-sm text-base-content/70 tabular-nums', suffix))
  return item
}

/** A HUD badge: 32 px on a phone, 44 from md up, sized by classes (the glyph inside too). */
const badge = (glyph) => {
  glyph.classList.add('size-[18px]', 'md:size-[22px]')
  return roundIcon(glyph, { size: null, cls: 'size-8 bg-neutral text-neutral-content md:size-11' })
}

/** Build the bar for `team`; `prev` (the last values shown) decides what pulses. Returns { node, values }. */
export function hud (ctx, team, prev) {
  const v = hudValues(team)
  const info = flagInfo(ctx.flags, team.flag)
  const bar = el('header', 'sticky top-0 z-10 flex flex-nowrap items-center gap-x-3 border-b border-base-300 bg-base-200 px-3 py-2 md:gap-x-5 md:px-4')
  const who = el('div', 'mr-auto flex min-w-0 items-center gap-3')
  // The team's name, the family under it in small (D61); the family alone without a name.
  const label = el('div', 'hidden min-w-0 flex-col leading-tight md:flex')
  label.append(...[el('span', 'truncate font-history text-xl font-semibold', team.name || info.family), team.name && el('span', 'truncate text-xs text-base-content/70', info.family)].filter(Boolean))
  who.append(flagToken(ctx.cfg.flag_url, ctx.flags, team.flag, { size: null, cls: 'size-8 md:size-11' }), label)
  bar.append(
    who,
    stat('silver', badge(imgIcon(HUD_IMAGES.silver, 22)), v.silver, t('Silver')),
    stat('health', badge(imgIcon(v.health > 0 ? HUD_IMAGES.health : HUD_IMAGES.empty, 22)), v.health, t('Hearts'), `/${ctx.board?.max_health ?? MAX_HEALTH}`),
    stat('provisions', badge(icon('provisions', 22)), v.provisions, t('Provisions')),
    stat('load', badge(icon('load', 22)), v.load, t('Bag'), `/${v.capacity}`),
  )
  const keys = new Set(changedKeys(prev, v).map(k => (k === 'capacity' ? 'load' : k)))
  // After the bar is in the page: an animation on a detached node never plays.
  for (const key of keys) setTimeout(() => pulse(bar.querySelector(`[data-hud="${key}"]`)?.parentElement), 0)
  return { node: bar, values: v }
}
