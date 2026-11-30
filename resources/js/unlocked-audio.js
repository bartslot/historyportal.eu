/**
 * unlocked-audio.js: narration elements that Safari lets play without a fresh click.
 *
 * Chrome and Firefox remember that the class pressed Start: from then on any <audio> on the page may
 * play with sound. Safari (macOS and iOS) does not. It unlocks one ELEMENT at a time, and only when
 * play() is called inside a click. The player made a new Audio for every scene, a few seconds after
 * the click (after the assets, the lead-in), so in Safari the narration never started, the scene
 * never ended and the subtitles, which follow the narration's clock, stood still with it.
 *
 * So the Start click unlocks a small pool of elements (unlockAudio) and the player borrows one per
 * track (leaseAudio) and gives it back when the track is done (releaseAudio). An element keeps its
 * unlock across new sources. Each lease hands out an element whose addEventListener is tied to that
 * lease, so the listeners one scene attached never fire for the next scene's track.
 *
 * With no unlocked element left, leaseAudio makes a plain new Audio, exactly what the player did before.
 */
import { silentWav } from './silent-audio.js'

const POOL_SIZE = 6
const pool = []            // unlocked elements waiting for a track
const owned = new WeakSet() // elements that belong to the pool (released ones go back to it)
let silence = null

const nativeAdd = (typeof HTMLMediaElement !== 'undefined') ? HTMLMediaElement.prototype.addEventListener : null

/**
 * Call synchronously inside the class's click (no await before it). Tops the pool up to POOL_SIZE
 * and calls play() on each element while the gesture is live, which is what Safari unlocks.
 */
export function unlockAudio () {
  if (typeof Audio === 'undefined') return
  silence ??= URL.createObjectURL(new Blob([silentWav(0.1)], { type: 'audio/wav' }))
  while (pool.length < POOL_SIZE) {
    const el = new Audio()
    owned.add(el)
    pool.push(el)
  }
  // Every pooled element, also those unlocked before: a second click (Tap for sound) refreshes them all.
  for (const el of pool) {
    el.src = silence
    const p = el.play()
    p?.then?.(() => { if (el.src === silence) el.pause() }, () => {})
  }
}

/** A track's element: an unlocked one from the pool when there is one, else a plain new Audio. */
export function leaseAudio (url) {
  const el = pool.pop()
  if (!el) return url ? new Audio(url) : new Audio()
  const lease = new AbortController()
  el._lease = lease
  // Listeners added during this lease die with it (releaseAudio aborts the signal).
  el.addEventListener = (type, fn, opts) => {
    const o = typeof opts === 'object' && opts !== null ? opts : { capture: !!opts }
    nativeAdd.call(el, type, fn, { ...o, signal: lease.signal })
  }
  el.pause()
  el.volume = 1
  el.muted = false
  el.playbackRate = 1
  el.preload = 'auto'
  if (url) el.src = url
  else el.removeAttribute('src')
  return el
}

/**
 * Stop a track and give its element back. A plain (non-pool) element is just stopped, which is what
 * the player always did. Safe with null or twice in a row; only the holder calls it, and it drops its
 * reference first (the element may be lent out again right after).
 */
export function releaseAudio (el) {
  if (!el) return
  if (owned.has(el) && !el._lease) return   // already back in the pool (a second release), maybe lent out again
  const pooled = owned.has(el)
  if (pooled) el._lease.abort()   // first, so this lease's listeners never see the emptied track
  try {
    el.pause()
    el.removeAttribute('src')
    el.load()          // aborts any in-flight download
  } catch (_) { /* element already torn down */ }
  if (!pooled) return
  el._lease = null
  delete el.addEventListener   // back to the prototype's own
  pool.push(el)
}

/** Whether a play() rejection is the browser's autoplay policy (as opposed to a missing file). */
export const isAutoplayBlock = (err) => err?.name === 'NotAllowedError'

/** For tests. */
export const _poolSize = () => pool.length
