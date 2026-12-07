/**
 * youtube-control.js — a YouTube video on the lesson stage, driven by the lesson's own transport.
 *
 * The class never touches the video itself: YouTube's control bar is off (controls=0), its keyboard
 * is off, and the iframe takes no pointer events, so a click lands on whatever the lesson puts over
 * it (choice buttons, the stage) instead of pausing the film (Bart, 2026-12-02). Play, pause, seek,
 * mute and volume all come from the player through the official IFrame Player API:
 * https://developers.google.com/youtube/iframe_api_reference
 *
 * Same shape as picture-loop.js: every video this page made is in one set, so the lesson's pause
 * holds all of them with one call, including ones mounted while it is held.
 */

import { clamp } from '../anim/keyframes.js'

const API_SRC = 'https://www.youtube.com/iframe_api'

/** The YT.PlayerState values the lesson reads (the API's own numbers). */
export const YT_STATE = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 }

/**
 * States in which YouTube draws over its own picture even with controls=0: the big play button
 * before the first play, the suggestions at the end. The lesson covers those (embed-bg.js), so the
 * only play button on the stage is the lesson's (Bart, 2026-12-02).
 */
export const showsYouTubeChrome = (state) =>
  state === YT_STATE.UNSTARTED || state === YT_STATE.CUED || state === YT_STATE.ENDED

/** The video's own still, for the cover: hqdefault (480 px) always exists, maxresdefault (1280 px) on most HD videos. */
export function youTubeStill (src, size = 'hqdefault') {
  const id = /\/embed\/([\w-]{6,})/.exec(String(src || ''))?.[1]
  return id ? `https://i.ytimg.com/vi/${id}/${size}.jpg` : null
}

const YOUTUBE_EMBED = /^https?:\/\/(?:www\.)?(?:youtube\.com|youtube-nocookie\.com)\/embed\//i

/** Is this iframe src a YouTube embed? */
export function isYouTubeSrc (src) {
  return typeof src === 'string' && YOUTUBE_EMBED.test(src)
}

/**
 * The embed URL with YouTube's own chrome stripped and the API switched on. Whatever the teacher
 * set (autoplay, mute, start, end, loop) is kept; an older lesson saved with controls=1 loses it.
 */
export function lessonYouTubeSrc (src, origin = (typeof location !== 'undefined' ? location.origin : '')) {
  if (!isYouTubeSrc(src)) return src
  let url
  try { url = new URL(src) } catch (_) { return src }
  const p = url.searchParams
  p.set('enablejsapi', '1')
  p.set('controls', '0')        // no play/pause bar
  p.set('disablekb', '1')       // no YouTube keys: Space and K belong to the lesson
  p.set('fs', '0')
  p.set('iv_load_policy', '3')  // no annotations
  p.set('rel', '0')
  p.set('playsinline', '1')
  if (origin) p.set('origin', origin)
  return url.toString()
}

let apiPromise = null

/** Load the IFrame Player API once per page. */
function loadYouTubeApi () {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'))
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve, reject) => {
    const before = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      try { before?.() } catch (_) { /* someone else's hook */ }
      resolve(window.YT)
    }
    const s = document.createElement('script')
    s.src = API_SRC
    s.async = true
    s.onerror = () => { apiPromise = null; reject(new Error('YouTube API failed to load')) }
    document.head.appendChild(s)
  })
  return apiPromise
}

const LIVE = new Set()
let held = false

const live = () => {
  for (const h of LIVE) if (!h.iframe.isConnected) { LIVE.delete(h); h.destroy() }
  return [...LIVE]
}

/** Hold (pause) or release every lesson-driven YouTube video on the page. */
export function setYouTubePaused (pause) {
  held = !!pause
  for (const h of live()) held ? h.pause() : h.play()
}

/**
 * Take over a YouTube iframe that is already in the page (its src from lessonYouTubeSrc).
 *
 * @param {HTMLIFrameElement} iframe
 * @param {{onReady?: (h) => void, onState?: (state:number, h) => void, start?: number, end?: number}} [opts]
 */
export function controlYouTube (iframe, opts = {}) {
  let player = null
  let gone = false
  let wantPlaying = null   // a play/pause asked for before the player was ready
  let captions = null      // the lesson's subtitles choice: {on, lang}, null = YouTube decides

  const q = (() => { try { return new URL(iframe.src).searchParams } catch (_) { return new URLSearchParams() } })()
  const start = Number(opts.start ?? q.get('start')) || 0
  const end = Number(opts.end ?? q.get('end')) || 0

  const call = (fn, ...args) => { try { return player?.[fn]?.(...args) } catch (_) { return undefined } }
  // YouTube's own captions sit where the lesson's controls are, so they follow the lesson's CC
  // button instead of the viewer's YouTube setting (Bart, 2026-12-02). Not in the documented API,
  // but the long-standing way: the captions module.
  const applyCaptions = () => {
    if (!player || !captions) return
    if (!captions.on) { call('unloadModule', 'captions'); return }
    call('loadModule', 'captions')
    if (captions.lang) call('setOption', 'captions', 'track', { languageCode: captions.lang })
  }
  // Where the clip stops (the teacher's end, else the video's length), or 0 before it is known.
  const span = () => {
    const stop = end > start ? end : Number(call('getDuration')) || 0
    return player && stop > start ? stop : 0
  }

  const h = {
    iframe,
    get ready () { return !!player },
    play () { if (player) call('playVideo'); else wantPlaying = true },
    pause () { if (player) call('pauseVideo'); else wantPlaying = false },
    /** 0-1 through the clip (between the teacher's start and end, when set). */
    progress () {
      const stop = span()
      return stop ? clamp(((Number(call('getCurrentTime')) || 0) - start) / (stop - start), 0, 1) : 0
    },
    /** Jump to a point 0-1 through the clip. */
    seek (fraction) {
      const stop = span()
      if (stop) call('seekTo', start + clamp(Number(fraction) || 0, 0, 1) * (stop - start), true)
    },
    /** The lesson's subtitles: YouTube's captions on (in `lang` when the video has it) or off. */
    setCaptions (on, lang = null) {
      captions = { on: !!on, lang }
      applyCaptions()
    },
    /** The lesson's volume: 0-1, and muted wins. */
    setSound ({ level = 1, muted = false } = {}) {
      if (!player) return
      call('setVolume', Math.round(clamp(level, 0, 1) * 100))
      muted || level === 0 ? call('mute') : call('unMute')
    },
    destroy () {
      if (gone) return
      gone = true
      LIVE.delete(h)
      // YT.Player#destroy replaces the iframe it was built on; ours is removed by its owner anyway.
      player = null
    },
  }
  LIVE.add(h)

  loadYouTubeApi().then((YT) => {
    if (gone || !iframe.isConnected) return
    // eslint-disable-next-line no-new
    new YT.Player(iframe, {
      events: {
        onReady: (e) => {
          if (gone) return
          player = e.target
          if (held || wantPlaying === false) call('pauseVideo')
          else if (wantPlaying === true) call('playVideo')
          applyCaptions()
          opts.onReady?.(h)
        },
        onStateChange: (e) => {
          if (gone) return
          // YouTube loads its captions again when playback starts.
          if (e.data === YT_STATE.PLAYING) applyCaptions()
          opts.onState?.(e.data, h)
        },
      },
    })
  }).catch((e) => console.warn('youtube-control:', e.message))

  return h
}
