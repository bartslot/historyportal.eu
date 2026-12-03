/**
 * Which screen the team device shows, from the server state and the little the device keeps itself
 * (the town view it walked to, a card result not yet closed, a catch not yet seen). Pure.
 */
export const TOWN_VIEWS = ['square', 'market', 'stable', 'inn', 'orders', 'gate']

/** This tablet's team; a team the teacher released for another tablet is no longer this one's. */
export function myTeam (state, me) {
  return (me && state?.teams?.find(tm => tm.flag === me.flag && !tm.released)) || null
}

export function screenFor ({ state, board, me, view = 'square', result = null, caught = false, gone = false, naming = false }) {
  if (gone) return 'gone'
  if (!state) return 'loading'
  const team = myTeam(state, me)
  // After Ready, before the team exists: the players type their team's name (D61).
  if (!team) return naming ? 'name' : 'select'
  if (state.phase === 'lobby') return 'lobby'
  // The end wins over everything still open: a card, a catch.
  if (team.status === 'finished' || state.phase === 'finished') return 'finished'
  if (result || team.card) return 'card'
  if (caught || team.status === 'caught') return 'caught'
  if (team.status === 'road') return 'road'
  const stopId = board?.stops?.[team.stop]?.id
  if (view === 'inn' && stopId && stopId !== 'tana') return 'square'
  return TOWN_VIEWS.includes(view) ? view : 'square'
}

/**
 * What a screen depends on: it is rebuilt only when this changes, so other teams' moves do not rebuild your
 * screen under a tap. Prices are left out: they move with the whole class's trading (round 3).
 */
export function baseKey (ctx) {
  const { seen_at: _seen, prices: _prices, ...team } = ctx.team ?? {}
  return JSON.stringify([team, ctx.state?.phase, ctx.view])
}

/**
 * The market's and the stable's key: baseKey plus the prices they show and the arrows of prices that just
 * moved. ponytail: a price another team moved rebuilds the rows, which could swallow a tap landing in that
 * instant; update the price tags in place (a screen `live`) if teams report lost taps.
 */
export function priceKey (ctx) {
  return JSON.stringify([baseKey(ctx), ctx.team?.prices ?? null, ctx.moves ?? null])
}
