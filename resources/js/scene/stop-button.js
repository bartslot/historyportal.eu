// Whether a voyage stop shows the button the class can open (the "Hormuz ▸" pill on the map).
//
// Bart, 2026-11-23: "I have nothing in the stop sometimes, but it keeps showing the button where the
// children can click on. I want this behind a switch." The switch is config.gallery.button. Left unset
// it follows the stop: on once the stop has a story or a picture, off while it has neither, so an empty
// stop never offers the class an empty modal. A title alone is not content: it is only the button's
// label. Mirrored in PHP by App\Support\VoyageStopButton, which sets the editor's switch.

import { CYCLE_MS } from '../gallery-scene.js'

const filled = (s) => typeof s === 'string' && s.trim() !== ''
const hasImage = (list) => Array.isArray(list) && list.some((im) => filled(typeof im === 'string' ? im : im && im.url))

/** The stop has something to open: a story, or a gallery or stop picture. */
export function stopHasContent(gallery, stopImages = []) {
  const g = gallery && typeof gallery === 'object' ? gallery : {}
  return filled(g.story) || hasImage(g.images) || hasImage(stopImages)
}

/** The teacher's switch when set, otherwise whether the stop has content. */
export function stopButtonOn(gallery, stopImages = []) {
  if (gallery && typeof gallery === 'object' && typeof gallery.button === 'boolean') return gallery.button
  return stopHasContent(gallery, stopImages)
}

// How long a stop's panel stays up when it opened by itself (Bart 2026-11-30: "the panels [should] close and auto
// continue after x seconds, then it should just continue and not wait another time"). Long enough to see every
// picture once at the gallery's own pace and to read the story at a calm 200 words a minute; never under 10 s.
export const STOP_PANEL_MIN_MS = 10000
const READ_MS_PER_WORD = 300

/** ms the stop's panel stays open by itself before the lesson moves on. */
export function stopPanelMs(gallery) {
  const g = gallery && typeof gallery === 'object' ? gallery : {}
  const images = Array.isArray(g.images) ? g.images.filter((im) => filled(typeof im === 'string' ? im : im && im.url)).length : 0
  const words = filled(g.story) ? g.story.trim().split(/\s+/).length : 0
  return Math.max(STOP_PANEL_MIN_MS, images * CYCLE_MS + 1000, words * READ_MS_PER_WORD + 2000)
}
