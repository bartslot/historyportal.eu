/**
 * Which screen the team device shows, from the server state and the little the device keeps itself (the
 * name step after Ready, a game gone). One screen per phase (v2, D1-D3): no map, the class screen has it. Pure.
 */

/** This tablet's team; a team the teacher released for another tablet is no longer this one's. */
export function myTeam (state, me) {
  return (me && state?.teams?.find(tm => tm.flag === me.flag && !tm.released)) || null
}

export function screenFor ({ state, me, gone = false, naming = false }) {
  if (gone) return 'gone'
  if (!state) return 'loading'
  // After Ready, before the team exists: the players type their team's name (D61).
  if (!myTeam(state, me)) return naming ? 'name' : 'select'
  if (state.phase === 'lay' || state.phase === 'travel') return state.phase
  return state.phase === 'finished' ? 'finished' : 'lobby'
}
