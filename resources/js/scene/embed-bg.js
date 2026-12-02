/**
 * embed-bg.js — a Sketchfab 3D model or a video (YouTube / Vimeo / pasted iframe) as the
 * full-bleed background of a scene.
 *
 * Shared by the student player (#background-layer) and the wizard canvas, so a video
 * background frames identically in both — what the teacher sets up is what the class sees.
 */

import { isYouTubeSrc, lessonYouTubeSrc, controlYouTube, showsYouTubeChrome, youTubeStill } from './youtube-control.js'

const VIDEO_ASPECT = 16 / 9

/**
 * Mount an embed background inside `host` (which must be a positioned box).
 *
 * @param {HTMLElement} host
 * @param {{src: string, kind?: string, fit?: string}} embed
 * @param {{zIndex?: number, lessonControl?: {onReady?: Function, onState?: Function}}} [opts]
 *   lessonControl: the student player drives a YouTube video with its own transport. YouTube's bar
 *   goes, the iframe stops taking clicks, and the result carries the controller as `video`.
 * @returns {{el: HTMLElement, video: object|null, destroy: () => void} | null}
 */
export function mountEmbedBg(host, embed, opts = {}) {
    if (!host || !embed || !embed.src) return null

    const wrap = document.createElement('div')
    wrap.className = 'lesson-embed-bg'
    wrap.style.cssText = `position:absolute;inset:0;overflow:hidden;background:#000;z-index:${opts.zIndex ?? 1};`

    const driven = !!opts.lessonControl && embed.kind === 'video' && isYouTubeSrc(embed.src)
    const iframe = document.createElement('iframe')
    iframe.src = driven ? lessonYouTubeSrc(embed.src) : embed.src
    // A driven video is a picture to the class: taps go to whatever sits over it, never to YouTube.
    if (driven) { iframe.style.pointerEvents = 'none'; wrap.style.pointerEvents = 'none' }
    iframe.title = embed.kind === 'sketchfab' ? '3D background' : 'Video background'
    iframe.setAttribute('allow', 'autoplay; fullscreen; xr-spatial-tracking; encrypted-media; picture-in-picture')
    iframe.setAttribute('allowfullscreen', 'true')
    iframe.style.border = '0'
    iframe.style.position = 'absolute'

    let ro = null
    const coverVideo = embed.kind === 'video' && (embed.fit || 'cover') === 'cover'
    if (!coverVideo) {
        // Sketchfab fills; a 'fit' video letterboxes inside a full-bleed iframe.
        iframe.style.inset = '0'; iframe.style.width = '100%'; iframe.style.height = '100%'
    } else {
        // Cover a 16:9 video: overflow the shorter axis + centre; keep sized on resize.
        iframe.style.left = '50%'; iframe.style.top = '50%'; iframe.style.transform = 'translate(-50%,-50%)'
        const fit = () => {
            const cw = wrap.clientWidth || 1, ch = wrap.clientHeight || 1
            if (cw / ch > VIDEO_ASPECT) { iframe.style.width = cw + 'px'; iframe.style.height = (cw / VIDEO_ASPECT) + 'px' }
            else { iframe.style.height = ch + 'px'; iframe.style.width = (ch * VIDEO_ASPECT) + 'px' }
        }
        fit()
        try { ro = new ResizeObserver(fit); ro.observe(wrap) } catch (_) { /* no RO */ }
    }

    wrap.appendChild(iframe)
    // A driven film: its still covers YouTube's own play button (before the first play) and its
    // end screen. Gone while the film plays or is paused on a frame.
    const cover = driven ? filmCover(embed.src) : null
    if (cover) wrap.appendChild(cover)
    host.appendChild(wrap)

    const control = opts.lessonControl || {}
    const video = driven
        ? controlYouTube(iframe, {
            start: embed.start, end: embed.end, ...control,
            onState: (state, h) => {
                cover.style.opacity = showsYouTubeChrome(state) ? '1' : '0'
                control.onState?.(state, h)
            },
        })
        : null

    return {
        el: wrap,
        video,
        destroy() {
            video?.destroy()
            if (ro) { try { ro.disconnect() } catch (_) { /* gone */ } ro = null }
            wrap.remove()
        },
    }
}

function filmCover(src) {
    const el = document.createElement('div')
    el.dataset.filmCover = ''
    const still = youTubeStill(src)
    el.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:#000 center/cover no-repeat;opacity:1;transition:opacity 200ms;'
    if (!still) return el
    el.style.backgroundImage = `url("${still}")`
    // The 480 px still is soft on a full stage: swap in the 1280 px one where the video has it
    // (a missing one answers with a 120 px grey placeholder).
    const sharp = new Image()
    sharp.onload = () => { if (sharp.naturalWidth > 120) el.style.backgroundImage = `url("${sharp.src}")` }
    sharp.src = youTubeStill(src, 'maxresdefault')
    return el
}

/**
 * Identity of what is on stage. The wizard's 3s status poll re-fires scene:load unchanged, and
 * rebuilding the iframe on each of those restarts the video every three seconds — so the caller
 * compares this and only remounts on a real change.
 *
 * @param {{src?: string, kind?: string, fit?: string}} embed
 * @returns {string}
 */
export function embedBgSignature(embed) {
    return JSON.stringify([embed?.src ?? null, embed?.kind ?? null, embed?.fit ?? null])
}
