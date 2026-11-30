/**
 * sail-clip.js — a voyage leg's crossing as a clip on the scene's timeline.
 *
 * Bart 2026-11-21: "the hormuz voyage leg is too long, I want it to control the time, but it's not added to the
 * timeline." So the crossing is a bar like a balloon's: where it starts is when the ship sets sail, its length is how
 * long the crossing takes. Stored as `timeline.sail = { start, end }` in seconds. A leg nobody has touched has no
 * `sail`, and plays as it always did: it sets off when the camera's keys are done, and takes as long as the leg's dates
 * say (two seconds a month, between 6 and 26).
 */

import { cameraEnd } from './scene-animation.js'

export const SEC_PER_MONTH = 2
export const MIN_SAIL_S = 6
export const MAX_SAIL_S = 26
/** The shortest crossing a teacher can drag the bar down to. */
export const MIN_CLIP_S = 0.5
const MONTH_MS = 30.44 * 24 * 3600 * 1000

/** How long a leg sails when nobody has set it: two seconds per month between its dates, clamped. */
export const defaultSailSeconds = (depart, arrive) => {
  const span = Date.parse(arrive) - Date.parse(depart)
  if (!Number.isFinite(span)) return MIN_SAIL_S
  return Math.min(MAX_SAIL_S, Math.max(MIN_SAIL_S, (span / MONTH_MS) * SEC_PER_MONTH))
}

const round = (s) => Math.round(s * 100) / 100

/** The stored clip, when it is a usable one. */
export const storedSail = (timeline) => {
  const s = timeline?.sail
  const start = Number(s?.start)
  const end = Number(s?.end)
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end - start < MIN_CLIP_S - 1e-6) return null
  return { start: round(start), end: round(end) }
}

/**
 * The crossing on this scene's clock, { start, end } in seconds: the teacher's clip, or the default — setting off
 * once the camera's keys are done, for as long as the dates say.
 * @param {object|null} timeline the scene's config.timeline
 * @param {{ depart?: string, arrive?: string, journey?: boolean, seconds?: number }|null} leg the leg's dates, or the
 *   itinerary's journey (journeyLeg)
 */
export const sailClip = (timeline, leg = null) => {
  const stored = storedSail(timeline)
  if (stored) return stored
  // The journey sets off at once: the itinerary's camera keys are a slow drift over the whole trip, not a fly-in to wait for.
  if (leg?.journey) return { start: 0, end: round(Number(leg.seconds) || JOURNEY_MIN_S) }
  const start = round(cameraEnd(timeline))
  return { start, end: round(start + defaultSailSeconds(leg?.depart, leg?.arrive)) }
}

/** How far through the crossing the ship is at scene time `t`, 0..1. */
export const sailProgressAt = (clip, t) => {
  if (!clip || !(clip.end > clip.start)) return t >= (clip?.start ?? 0) ? 1 : 0
  return Math.min(1, Math.max(0, (t - clip.start) / (clip.end - clip.start)))
}

/**
 * The itinerary's journey as a clip on its timeline (Bart 2026-11-30: "can we have the 'play the journey' in the timeline?
 * as a video clip - changing the size of it would make it more fast or slower"). The same `timeline.sail` a leg's crossing
 * uses: where it starts is when the traveller sets off from home, its length is how long the whole voyage takes.
 *
 * The itinerary sails by default. Only a teacher who picked "Draw the route" or "Show it all at once" in its Animate tab
 * gets no journey (null). Untouched, it sets off at once and takes the preset's time: what the Animate tab says, else two
 * seconds a leg, between 10 and 90 (Step3SceneConfigurator::setOverviewAnim, sailLeg).
 */
export const JOURNEY_MIN_S = 10
export const JOURNEY_MAX_S = 90
export const journeySeconds = (anim, legCount) => {
  const set = Number(anim?.duration)
  if (anim?.route === 'sail' && set > 0) return set
  return Math.min(JOURNEY_MAX_S, Math.max(JOURNEY_MIN_S, 2 * Math.max(1, Number(legCount) || 0)))
}
/** The journey leg-shape the timeline and sailClip take, or null when the itinerary does not sail. */
export const journeyLeg = (cfg, legCount) => {
  const route = cfg?.overview_anim?.route ?? 'sail'
  if (!cfg?.overview || route !== 'sail') return null
  return { journey: true, seconds: journeySeconds(cfg.overview_anim, legCount) }
}
