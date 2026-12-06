import { describe, it, expect, afterEach, vi } from 'vitest'
import { isYouTubeSrc, lessonYouTubeSrc, controlYouTube, setYouTubePaused } from '../youtube-control.js'
import { mountEmbedBg } from '../embed-bg.js'

afterEach(() => { document.body.innerHTML = ''; delete window.YT; setYouTubePaused(false) })

// A stand-in for the IFrame Player API: records the calls the lesson makes.
function fakeYT () {
  const players = []
  window.YT = {
    Player: class {
      constructor (el, { events }) {
        this.el = el; this.calls = []; this.events = events; players.push(this)
        for (const fn of ['playVideo', 'pauseVideo', 'seekTo', 'setVolume', 'mute', 'unMute', 'loadModule', 'unloadModule', 'setOption']) this[fn] = (...a) => this.calls.push([fn, ...a])
        this.getDuration = () => 100
        this.getCurrentTime = () => 25
        this.getPlayerState = () => 1
        queueMicrotask(() => events.onReady({ target: this }))
      }
    },
  }
  return players
}
const flush = () => new Promise(r => setTimeout(r, 0))

describe('lessonYouTubeSrc', () => {
  it('hides YouTube\'s bar and switches the API on, keeping the teacher\'s settings', () => {
    const src = lessonYouTubeSrc('https://www.youtube.com/embed/abcdefghijk?autoplay=1&mute=1&controls=1&start=30', 'https://historyportal.eu')
    const p = new URL(src).searchParams
    expect(p.get('controls')).toBe('0')
    expect(p.get('enablejsapi')).toBe('1')
    expect(p.get('disablekb')).toBe('1')
    expect(p.get('origin')).toBe('https://historyportal.eu')
    expect(p.get('autoplay')).toBe('1')
    expect(p.get('start')).toBe('30')
  })

  it('leaves Vimeo and other players alone', () => {
    const v = 'https://player.vimeo.com/video/1?controls=1'
    expect(isYouTubeSrc(v)).toBe(false)
    expect(lessonYouTubeSrc(v)).toBe(v)
    expect(isYouTubeSrc('https://www.youtube-nocookie.com/embed/abcdefghijk')).toBe(true)
  })
})

describe('controlYouTube', () => {
  it('follows the lesson\'s pause, scrubs within start/end and takes the lesson\'s volume', async () => {
    const players = fakeYT()
    const f = document.createElement('iframe')
    f.src = 'https://www.youtube.com/embed/abcdefghijk?start=20&end=60&enablejsapi=1'
    document.body.appendChild(f)
    const onReady = vi.fn()
    const h = controlYouTube(f, { onReady })
    await flush()
    expect(onReady).toHaveBeenCalled()
    const yt = players[0]

    setYouTubePaused(true)
    setYouTubePaused(false)
    expect(yt.calls.map(c => c[0])).toEqual(['pauseVideo', 'playVideo'])

    expect(h.progress()).toBeCloseTo(5 / 40)   // 25 s into a 20-60 clip
    h.seek(0.5)
    expect(yt.calls.at(-1)).toEqual(['seekTo', 40, true])

    h.setSound({ level: 0.5, muted: false })
    expect(yt.calls.slice(-2)).toEqual([['setVolume', 50], ['unMute']])
    h.setSound({ level: 0.5, muted: true })
    expect(yt.calls.at(-1)).toEqual(['mute'])
  })

  it("YouTube's captions follow the lesson's subtitles, and stay that way when the film starts", async () => {
    const players = fakeYT()
    const f = document.createElement('iframe')
    f.src = 'https://www.youtube.com/embed/abcdefghijk?enablejsapi=1'
    document.body.appendChild(f)
    const h = controlYouTube(f)
    h.setCaptions(false)   // asked before the player is ready
    await flush()
    const yt = players[0]
    const captionCalls = () => yt.calls.filter(c => /Module|setOption/.test(c[0]))

    expect(captionCalls()).toEqual([['unloadModule', 'captions']])
    // YouTube loads its captions again when playback starts (the viewer's own YouTube setting).
    yt.events.onStateChange({ data: 1 })
    expect(captionCalls().at(-1)).toEqual(['unloadModule', 'captions'])

    h.setCaptions(true, 'nl')
    expect(captionCalls().slice(-2)).toEqual([['loadModule', 'captions'], ['setOption', 'captions', 'track', { languageCode: 'nl' }]])
  })

  it('a video mounted while the lesson is paused arrives paused', async () => {
    const players = fakeYT()
    setYouTubePaused(true)
    const f = document.createElement('iframe')
    f.src = 'https://www.youtube.com/embed/abcdefghijk?enablejsapi=1'
    document.body.appendChild(f)
    controlYouTube(f)
    await flush()
    expect(players[0].calls).toEqual([['pauseVideo']])
  })
})

describe('mountEmbedBg with lessonControl', () => {
  it('a driven YouTube film takes no taps and carries its controller', () => {
    fakeYT()
    const host = document.createElement('div')
    document.body.appendChild(host)
    const bg = mountEmbedBg(host, { kind: 'video', src: 'https://www.youtube.com/embed/abcdefghijk?controls=1' }, { lessonControl: {} })
    const frame = host.querySelector('iframe')
    expect(frame.style.pointerEvents).toBe('none')
    expect(new URL(frame.src).searchParams.get('controls')).toBe('0')
    expect(bg.video).not.toBeNull()
  })

  it("covers YouTube's own play button until the film plays, and its end screen after", async () => {
    const players = fakeYT()
    const host = document.createElement('div')
    document.body.appendChild(host)
    const onState = vi.fn()
    mountEmbedBg(host, { kind: 'video', id: 'abcdefghijk', src: 'https://www.youtube.com/embed/abcdefghijk' }, { lessonControl: { onState } })
    await flush()
    const cover = host.querySelector('[data-film-cover]')
    const state = (n) => players[0].events.onStateChange({ data: n })

    expect(cover.style.backgroundImage).toContain('i.ytimg.com/vi/abcdefghijk/hqdefault.jpg')
    expect(cover.style.opacity).toBe('1')
    state(1)   // playing
    expect(cover.style.opacity).toBe('0')
    state(2)   // paused: the frame stays, nothing of YouTube's shows
    expect(cover.style.opacity).toBe('0')
    state(0)   // ended: YouTube's end screen
    expect(cover.style.opacity).toBe('1')
    expect(onState).toHaveBeenCalledTimes(3)
  })

  it('without lessonControl (the wizard canvas) nothing changes', () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const src = 'https://www.youtube.com/embed/abcdefghijk?controls=1'
    const bg = mountEmbedBg(host, { kind: 'video', src })
    expect(host.querySelector('iframe').src).toBe(src)
    expect(host.querySelector('[data-film-cover]')).toBeNull()
    expect(bg.video).toBeNull()
  })
})
