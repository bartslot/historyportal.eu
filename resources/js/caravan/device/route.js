/**
 * Which screen the team device shows, from the server state and the little the device keeps itself
 * (the town view it walked to, a card result not yet closed, a catch not yet seen). Pure.
 */
export const TOWN_VIEWS = ['square', 'market', 'stable', 'inn', 'gate']

export function myTeam (state, me) {
  return (me && state?.teams?.find(tm => tm.flag === me.flag)) || null
}

export function screenFor ({ state, board, me, view = 'square', result = null, caught = false, gone = false }) {
  if (gone) return 'gone'
  if (!state) return 'loading'
  const team = myTeam(state, me)
  if (!team) return 'select'
  if (state.phase === 'lobby') return 'lobby'
  if (result || team.card) return 'card'
  if (caught || team.status === 'caught') return 'caught'
  if (team.status === 'finished' || state.phase === 'finished') return 'finished'
  if (team.status === 'road') return 'road'
  const stopId = board?.stops?.[team.stop]?.id
  if (view === 'inn' && stopId && stopId !== 'tana') return 'square'
  return TOWN_VIEWS.includes(view) ? view : 'square'
}

/** What a screen depends on: it is rebuilt only when this changes (other teams' moves do not rebuild your market). */
export function baseKey (ctx) {
  const { seen_at: _seen, ...team } = ctx.team ?? {}
  return JSON.stringify([team, ctx.state?.phase, ctx.state?.turn, ctx.view])
}
