import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildScript } from '../script.js'
import { replay } from '../matcher.js'
import { CUT } from '../cut.js'
import { BOOTH, clock, narrationBooth, stamp } from '../booth.js'
import { read, recognise } from './support/reader.js'
import { voice } from './support/voice.js'

// The page with a microphone, a recogniser and a disk that do not exist: the booth takes all three
// through its second argument, so the whole of it runs here, start to save.

const RATE = 16000
const MARCO = `In 1271 Marco Polo left Venice with his father and his uncle. He was seventeen years old.
The journey to the court of Kublai Khan took more than three years. They crossed deserts, mountains and wide rivers.
At the palace the Great Khan welcomed the travellers. Marco learned the languages of the empire. He served the Khan for seventeen years.`
const DUTCH = 'In 1271 vertrok Marco Polo uit Venetië. Hij was zeventien jaar en reisde met zijn vader en zijn oom naar het hof van Kublai Khan.'
const script = buildScript(MARCO)

/** A folder as the browser hands one out, kept in a Map: path → Blob. */
function folder (files = new Map(), prefix = '') {
  return {
    files,
    getDirectoryHandle: async (name) => folder(files, `${prefix}${name}/`),
    getFileHandle: async (name) => ({
      createWritable: async () => {
        let held = null
        return { write: async (blob) => { held = blob }, close: async () => { files.set(prefix + name, held) } }
      },
    }),
  }
}

/**
 * A booth on a page of two elements, with everything outside it stood in for.
 * @param {object} [options.deps]    stand-ins that replace the ones below
 * @param {object} [options.kept]    what this browser remembered
 * @param {number} [options.late]    ms between "recording" and the first sample
 */
function seat ({ deps = {}, kept = null, late = 0, language = 'en' } = {}) {
  const world = {
    ms: 1000,              // the clock
    opened: [],            // every microphone that was opened: { deviceId, closed }
    recognisers: [],       // every recogniser that was made
    said: null,            // what the reader says in the recording that is running, from read()
    disk: folder(),
    stored: new Map(kept ? [[BOOTH.store, JSON.stringify(kept)]] : []),
    played: [],
  }
  const page = document.createElement('div')
  page.dataset.readClass = 'is-read'
  const watchers = {}

  const booth = narrationBooth({ language, languages: ['en', 'nl', 'de', 'fr', 'it', 'es'] }, {
    now: () => world.ms,
    storage: { getItem: key => world.stored.get(key) ?? null, setItem: (key, value) => world.stored.set(key, value) },
    microphoneSupported: () => true,
    listMicrophones: async () => [{ id: 'usb', label: 'USB microphone' }],
    openMicrophone: async (deviceId) => {
      const mic = { deviceId, closed: false, lost: null }
      world.opened.push(mic)
      return {
        label: 'Microphone',
        id: deviceId ?? 'system',
        meter: (onLevel) => { mic.level = onLevel; return () => { mic.level = null } },
        onLost: (callback) => { mic.lost = callback },
        close: () => { mic.closed = true },
        record: async () => {
          const startedAt = world.ms
          return {
            startedAt,
            stop: async () => ({
              samples: voice(world.said.spoken, world.said.duration, { sampleRate: RATE }),
              sampleRate: RATE,
              startedAt,
              stoppedAt: world.ms,
              began: startedAt + late,
            }),
          }
        },
      }
    },
    speechSupported: () => true,
    speechStaysLocal: async () => true,
    createRecognizer: async (options) => {
      const recogniser = { ...options, local: true, started: false, stopped: false }
      world.recognisers.push(recogniser)
      return { local: true, start: () => { recogniser.started = true }, stop: async () => { recogniser.stopped = true } }
    },
    pickFolder: async () => world.disk,
    audio: (url) => {
      const audio = { url, paused: false, play: async () => {}, pause: () => { audio.paused = true }, addEventListener: (name, heard) => { audio[name] = heard } }
      world.played.push(audio)
      return audio
    },
    ...deps,
  })

  // What Alpine would have given it.
  booth.$refs = { page, scroller: document.createElement('div') }
  booth.$el = document.createElement('div')
  booth.$nextTick = (then) => then()
  booth.$watch = (key, then) => { (watchers[key] ??= []).push(then) }
  booth.init()

  /** Change something the reader sets, as the page would. */
  const set = (key, value) => { booth[key] = value; for (const then of watchers[key] ?? []) then(value) }

  /** Say `how` of the script into the open microphone, the recogniser reporting it, and let the booth end. */
  const speak = async (how = {}, hearing = {}) => {
    world.said = read(script, how)
    const t0 = world.ms + late
    for (const event of recognise(world.said.spoken, hearing)) {
      world.ms = t0 + event.t * 1000
      world.recognisers.at(-1).onHear({ final: event.final, interim: event.interim })
    }
    world.ms = t0 + world.said.duration * 1000
  }

  /** Read by key: Space when each sentence is done. */
  const speakByKey = async (how = {}) => {
    world.said = read(script, how)
    const t0 = world.ms
    for (const sentence of world.said.reads) {
      world.ms = t0 + (sentence.t1 + 0.25) * 1000
      booth.mark()
    }
    world.ms = t0 + world.said.duration * 1000
  }

  /** The meter of the open microphone: `db` for `seconds`, twenty reports a second. */
  const sounds = (db, seconds) => {
    for (let i = 0; i < Math.round(seconds * 20); i++) {
      world.ms += 50
      world.opened.at(-1).level({ db, peakDb: db + 6, clipped: false })
    }
  }

  /** How many drawn words are dimmed as read. */
  const dimmed = () => page.querySelectorAll('.is-read').length

  /** How long a line's own words took, with the room kept around them. */
  const lineSeconds = (line) => {
    const words = world.said.spoken.filter(word => word.word !== null && script.words[word.word].line === line)
    return words.at(-1).t1 - words[0].t0 + CUT.head + CUT.tail
  }

  return { booth, world, page, set, speak, speakByKey, sounds, dimmed, lineSeconds }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 13, 15, 32, 10))   // a Sunday afternoon, in whatever zone the test runs
  URL.createObjectURL = vi.fn(() => 'blob:take')
  URL.revokeObjectURL = vi.fn()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('reading a script by voice', () => {
  it('follows the voice, stops after the last word and has a take of every line', async () => {
    const { booth, world, page, set, speak, lineSeconds } = seat()
    set('text', MARCO)
    expect(booth.outline).toEqual({ lines: 3, time: clock(script.words.length / booth.pace * 60) })

    await booth.start()
    expect(booth.view).toBe('reading')
    expect(world.recognisers[0].lang).toBe('en-US')
    expect(world.recognisers[0].names).toContain('Kublai Khan')
    expect(world.recognisers[0].started).toBe(true)
    expect(page.querySelectorAll('[data-line]')).toHaveLength(3)

    await speak()
    expect(page.querySelectorAll('.is-read')).toHaveLength(script.chunks.length)

    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    expect(booth.view).toBe('takes')
    expect(booth.busy).toBe(false)
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'ready', 'ready'])
    expect(booth.lines.every(line => !line.soft)).toBe(true)
    booth.lines.forEach((line, n) => expect(line.seconds, `line ${n + 1}`).toBeCloseTo(lineSeconds(n), 1))
    expect(booth.readyCount).toBe(3)
    expect(booth.nextUnread).toBeNull()
    expect(booth.dirty).toBe(true)

    // Closing the booth undoes all that opening it did.
    expect(world.opened).toHaveLength(1)
    expect(world.opened[0].closed).toBe(true)
    expect(world.recognisers[0].stopped).toBe(true)
  })

  it('times what it heard by the sound, not by the moment the recorder said it had started', async () => {
    // The same reading twice; the second time the first sample comes 180 ms after "recording".
    const heard = async (late) => {
      const { booth, set, speak, lineSeconds } = seat({ late })
      set('text', MARCO)
      await booth.start()
      await speak()
      await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
      booth.lines.forEach((line, n) => expect(line.seconds, `line ${n + 1}`).toBeCloseTo(lineSeconds(n), 1))
      return booth.log(['a', 'b', 'c']).recordings[0].visits.flatMap(visit => [visit.tFirst, visit.tDone])
    }
    const onTime = await heard(0)
    const late = await heard(180)
    expect(late).toHaveLength(onTime.length)
    late.forEach((t, n) => expect(Math.abs(t - onTime[n]), `time ${n}`).toBeLessThan(0.003))
  })

  it('keeps what was read when the reader stops halfway, and reads on from there', async () => {
    const { booth, world, set, speak } = seat()
    set('text', MARCO)
    await booth.start()
    await speak({ until: script.lines[1].firstSentence + 1 })   // line 1, and one sentence of line 2
    await booth.stop()
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'part', 'none'])
    expect(booth.nextUnread).toBe(1)

    await booth.readOn()
    expect(booth.view).toBe('reading')
    await speak({ from: script.lines[1].firstSentence })
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'ready', 'ready'])
    expect(world.opened.every(mic => mic.closed)).toBe(true)
  })

  it('reads one line again and stops by itself after it', async () => {
    const { booth, page, set, speak } = seat()
    set('text', MARCO)
    await booth.start()
    await speak()
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    const before = booth.lines.map(line => line.seconds)

    await booth.again(1)
    // Only the line to say is lit: what comes before it and after it is dimmed.
    const lit = [...page.querySelectorAll('[data-line]')].map(line => line.querySelectorAll('[data-sentence] > span:not(.is-read)').length)
    expect(lit).toEqual([0, script.chunks.filter(chunk => script.sentences[chunk.sentence].line === 1).length, 0])
    await speak({ from: script.lines[1].firstSentence, until: script.lines[2].firstSentence, wordsPerSecond: 2.0 })
    expect(page.querySelectorAll('[data-sentence] > span:not(.is-read)')).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)

    expect(booth.view).toBe('takes')
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'ready', 'ready'])
    expect(booth.lines[0].seconds).toBe(before[0])
    expect(booth.lines[2].seconds).toBe(before[2])
    expect(booth.lines[1].seconds).toBeGreaterThan(before[1] * 1.15)   // the slower take is the one kept
    expect(booth.log(['a', 'b', 'c']).lines[1].parts.map(part => part.recording)).toEqual([2])
  })

  it('says the sentence again on Again, though the recogniser has not caught up with it yet', async () => {
    const { booth, set, speak, sounds, dimmed } = seat()
    set('text', MARCO)
    await booth.start()
    sounds(-62, 0.5)                                   // the room
    await speak({ until: 1 })                          // sentence 1 is read and heard
    expect(dimmed()).toBe(script.sentences[1].firstChunk)

    sounds(-20, 0.4)                                   // sentence 2 is begun, and goes wrong before a word of it is reported
    booth.back()
    expect(dimmed()).toBe(script.sentences[1].firstChunk)

    booth.back()                                       // nothing said since: the sentence before
    expect(dimmed()).toBe(0)
    await booth.stop()
  })

  it('falls back to the keys when the recogniser gives up', async () => {
    const { booth, world, set, speakByKey } = seat()
    set('text', MARCO)
    await booth.start()
    world.recognisers[0].onError('network')
    expect(booth.voiceLost).toBe(true)

    await speakByKey()
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'ready', 'ready'])
  })
})

describe('reading by key', () => {
  it('needs no recogniser: Space after each sentence', async () => {
    const { booth, world, page, set, speakByKey, lineSeconds } = seat({ kept: { follow: 'keys' } })
    set('text', MARCO)
    await booth.start()
    expect(world.recognisers).toHaveLength(0)

    await speakByKey()
    expect(page.querySelectorAll('.is-read')).toHaveLength(script.chunks.length)
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'ready', 'ready'])
    booth.lines.forEach((line, n) => expect(line.seconds, `line ${n + 1}`).toBeCloseTo(lineSeconds(n), 1))
  })

  it('says the sentence again on Again once a voice was heard in it, else the one before', async () => {
    const { booth, set, sounds, dimmed } = seat({ kept: { follow: 'keys' } })
    set('text', MARCO)
    await booth.start()
    sounds(-62, 0.5)                                   // the room
    sounds(-20, 2.0)                                   // sentence 1
    booth.mark()
    expect(dimmed()).toBe(script.sentences[1].firstChunk)

    sounds(-62, 0.4)
    sounds(-20, 0.6)                                   // sentence 2 is begun, and goes wrong
    booth.back()
    expect(dimmed()).toBe(script.sentences[1].firstChunk)

    sounds(-62, 0.4)
    booth.back()                                       // nothing said since: the sentence before
    expect(dimmed()).toBe(0)
    await booth.stop()
  })

  it('takes its keys only while reading, and never from a text field', async () => {
    const { booth, set } = seat({ kept: { follow: 'keys' } })
    set('text', MARCO)
    const press = (key, target = document.body) => {
      const event = { key, code: key === ' ' ? 'Space' : key, target, preventDefault: vi.fn() }
      booth.keydown(event)
      return event.preventDefault.mock.calls.length > 0
    }
    expect(press(' ')).toBe(false)

    await booth.start()
    expect(press(' ', document.createElement('textarea'))).toBe(false)
    expect(press(' ')).toBe(true)
    expect(press('r')).toBe(true)

    // Space is the reader's key: a button that kept the focus is not pressed by it.
    const button = document.body.appendChild(document.createElement('button'))
    button.focus()
    expect(press(' ')).toBe(true)
    expect(document.activeElement).toBe(document.body)
    button.remove()

    expect(press('x')).toBe(false)
    expect(press('Escape')).toBe(true)
    await vi.advanceTimersByTimeAsync(0)
    expect(booth.view).not.toBe('reading')
  })
})

describe('the microphone', () => {
  const refuses = (name) => ({ openMicrophone: async () => { throw Object.assign(new Error(name), { name }) } })

  it('says so when the reader gave no permission', async () => {
    const { booth, set } = seat({ deps: refuses('NotAllowedError') })
    set('text', MARCO)
    await booth.start()
    expect(booth.error).toBe('denied')
    expect(booth.view).toBe('script')
    expect(booth.busy).toBe(false)
  })

  it('says so when there is none', async () => {
    const { booth, set } = seat({ deps: refuses('NotFoundError') })
    set('text', MARCO)
    await booth.start()
    expect(booth.error).toBe('no-microphone')
    expect(booth.view).toBe('script')
  })

  it('takes the system microphone when the chosen one is gone', async () => {
    const asked = []
    const { booth, set } = seat({
      kept: { micId: 'unplugged' },
      deps: {
        openMicrophone: async (deviceId) => {
          asked.push(deviceId)
          if (deviceId) throw Object.assign(new Error('gone'), { name: 'OverconstrainedError' })
          return { meter: () => () => {}, close: () => {}, record: async () => ({ startedAt: 0, stop: async () => null }) }
        },
      },
    })
    set('text', MARCO)
    await booth.start()
    expect(asked).toEqual(['unplugged', null])
    expect(booth.micId).toBe('')
    expect(booth.view).toBe('reading')
    await booth.stop()
  })

  it('tells the page when it starts and stops listening, so nothing else listens along', async () => {
    const said = []
    const note = (event) => said.push(event.type.split(':')[1])
    window.addEventListener('recording-booth:open', note)
    window.addEventListener('recording-booth:close', note)

    const { booth, set } = seat()
    set('text', MARCO)
    await booth.start()
    expect(said).toEqual(['open'])
    await booth.stop()
    expect(said.at(-1)).toBe('close')

    // Also when the microphone never opened.
    said.length = 0
    const refused = seat({ deps: refuses('NotAllowedError') })
    refused.set('text', MARCO)
    await refused.booth.start()
    expect(said).toEqual(['open', 'close'])

    window.removeEventListener('recording-booth:open', note)
    window.removeEventListener('recording-booth:close', note)
  })

  it('stops and keeps the takes when the microphone is pulled out', async () => {
    const { booth, world, set, speak } = seat()
    set('text', MARCO)
    await booth.start()
    await speak({ until: script.lines[1].firstSentence })
    world.opened[0].lost()
    await vi.advanceTimersByTimeAsync(0)
    expect(booth.error).toBe('lost')
    expect(booth.view).toBe('takes')
    expect(booth.lines.map(line => line.state)).toEqual(['ready', 'none', 'none'])
  })
})

describe('the takes', () => {
  /** A booth with the whole script read. */
  async function read3 (options) {
    const seated = seat(options)
    seated.set('text', MARCO)
    await seated.booth.start()
    await seated.speak()
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    return seated
  }

  it('are saved as one file per line, with the recording and a log beside them', async () => {
    const { booth, world } = await read3()
    await booth.save()

    expect([...world.disk.files.keys()]).toEqual([
      '01-in-1271-marco-polo-left.wav',
      '02-the-journey-to-the-court.wav',
      '03-at-the-palace-the-great.wav',
      'recordings/2026-12-13-153211-01.wav',
      'booth-2026-12-13-153211.json',
    ])
    expect(booth.savedCount).toBe(3)
    expect(booth.dirty).toBe(false)
    expect(booth.error).toBeNull()

    // A line's file is as long as the line, at the microphone's own rate.
    const first = world.disk.files.get('01-in-1271-marco-polo-left.wav')
    expect(first.type).toBe('audio/wav')
    expect((first.size - 44) / 2 / RATE).toBeCloseTo(booth.lines[0].seconds, 2)

    const log = JSON.parse(await world.disk.files.get('booth-2026-12-13-153211.json').text())
    expect(log.script).toBe(script.lines.map(line => line.text).join('\n'))
    expect(log.lines.map(line => line.file)).toEqual([...world.disk.files.keys()].slice(0, 3))
    expect(log.recordings).toHaveLength(1)
    expect(log.recordings[0]).toMatchObject({ file: 'recordings/2026-12-13-153211-01.wav', voice: 'device' })
  })

  it('keep the whole recordings and the log of an earlier reading in the same folder', async () => {
    const first = await read3()
    await first.booth.save()

    vi.setSystemTime(new Date(2026, 11, 14, 9, 5))        // the next morning, the same script again
    const second = await read3({ deps: { pickFolder: async () => first.world.disk } })
    await second.booth.again(0)
    await second.speak({ until: script.lines[1].firstSentence })
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)
    await second.booth.save()

    expect([...first.world.disk.files.keys()].sort()).toEqual([
      '01-in-1271-marco-polo-left.wav',                   // the lines are the newest takes
      '02-the-journey-to-the-court.wav',
      '03-at-the-palace-the-great.wav',
      'booth-2026-12-13-153211.json',
      'booth-2026-12-14-090501.json',
      'recordings/2026-12-13-153211-01.wav',
      'recordings/2026-12-14-090501-01.wav',
      'recordings/2026-12-14-090501-02.wav',
    ])
    expect(stamp(new Date(2026, 0, 2, 3, 4, 5))).toBe('2026-01-02-030405')
  })

  it('keep those of another reading in the same minute too', async () => {
    const first = await read3()
    await first.booth.save()

    vi.setSystemTime(new Date(2026, 11, 13, 15, 32, 50))  // forty seconds on: a short try, and another
    const second = await read3({ deps: { pickFolder: async () => first.world.disk } })
    await second.booth.save()

    const saved = [...first.world.disk.files.keys()]
    expect(saved.filter(name => name.startsWith('recordings/'))).toHaveLength(2)
    expect(saved.filter(name => name.startsWith('booth-'))).toHaveLength(2)
  })

  it('cannot be read again or thrown away while they are being written', async () => {
    let release
    const held = new Promise((resolve) => { release = resolve })
    const disk = folder()
    const slow = { ...disk, getFileHandle: async (name) => { await held; return disk.getFileHandle(name) } }
    const { booth, world } = await read3({ deps: { pickFolder: async () => slow } })

    const saving = booth.save()
    await vi.advanceTimersByTimeAsync(0)
    expect(booth.saving).toBe(true)

    await booth.again(0)                                  // Read again: not now
    await booth.readOn()
    expect(booth.view).toBe('takes')
    expect(world.opened).toHaveLength(1)
    booth.fresh()                                         // New script, and Discard: not now
    booth.fresh()
    expect(booth.confirming).toBe(false)
    expect(booth.lines).toHaveLength(3)

    release()
    await saving
    expect(booth.error).toBeNull()
    expect(booth.dirty).toBe(false)
    expect([...disk.files.keys()]).toHaveLength(5)

    await booth.again(0)                                  // and again once they are on disk
    expect(booth.view).toBe('reading')
  })

  it('are handed over as downloads where the browser cannot pick a folder', async () => {
    const { booth } = await read3({ deps: { pickFolder: null } })
    const clicked = []
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { clicked.push(this.download) })
    await booth.save()
    click.mockRestore()

    expect(clicked).toEqual(['01-in-1271-marco-polo-left.wav', '02-the-journey-to-the-court.wav', '03-at-the-palace-the-great.wav', 'booth-2026-12-13-153211.json'])
    expect(booth.savedCount).toBe(3)
    expect(booth.dirty).toBe(false)
  })

  it('stay unsaved when the reader closes the folder picker', async () => {
    const { booth } = await read3({ deps: { pickFolder: async () => { throw Object.assign(new Error('closed'), { name: 'AbortError' }) } } })
    await booth.save()
    expect(booth.savedCount).toBeNull()
    expect(booth.dirty).toBe(true)
    expect(booth.error).toBeNull()
  })

  it('say so when the disk refuses', async () => {
    const { booth } = await read3({ deps: { pickFolder: async () => ({ getFileHandle: async () => { throw new Error('read-only') } }) } })
    await booth.save()
    expect(booth.error).toBe('save')
    expect(booth.saving).toBe(false)
    expect(booth.dirty).toBe(true)
  })

  it('play one at a time', async () => {
    const { booth, world } = await read3()
    booth.play(0)
    expect(booth.playing).toBe(0)
    booth.play(2)
    expect(world.played[0].paused).toBe(true)
    expect(booth.playing).toBe(2)
    world.played[1].ended()
    expect(booth.playing).toBeNull()
    booth.play(2)
    booth.play(2)   // the same button again stops it
    expect(booth.playing).toBeNull()
  })

  it('are only thrown away after asking, when they are not on disk yet', async () => {
    const { booth } = await read3()
    booth.fresh()
    expect(booth.confirming).toBe(true)
    expect(booth.lines).toHaveLength(3)
    booth.fresh()
    expect(booth.lines).toHaveLength(0)
    expect(booth.view).toBe('script')
    expect(booth.text).toBe(MARCO)
  })

  it('go without asking once they are saved', async () => {
    const { booth } = await read3()
    await booth.save()
    booth.fresh()
    expect(booth.confirming).toBe(false)
    expect(booth.lines).toHaveLength(0)
  })
})

describe('the log', () => {
  /** The visits a saved recording gives when it is heard again, on the clock of the sound. */
  const heardAgain = (recording) => replay(script, recording).visits
    .map(visit => [visit.sentence, visit.done, visit.tFirst - recording.late, visit.tDone === null ? null : visit.tDone - recording.late])
  const asLogged = (recording) => recording.visits.map(visit => [visit.sentence, visit.done, visit.tFirst, visit.tDone])
  const expectSame = (recording) => {
    const again = heardAgain(recording)
    const logged = asLogged(recording)
    expect(again.map(visit => visit.slice(0, 2))).toEqual(logged.map(visit => visit.slice(0, 2)))
    again.forEach((visit, n) => {
      expect(Math.abs(visit[2] - logged[n][2]), `visit ${n} began`).toBeLessThan(0.003)
      if (logged[n][3] !== null) expect(Math.abs(visit[3] - logged[n][3]), `visit ${n} ended`).toBeLessThan(0.003)
    })
  }

  it('holds all the matcher was told, so a reading by voice can be heard again away from the microphone', async () => {
    const { booth, set, speak } = seat({ late: 120 })
    set('text', MARCO)
    await booth.start()
    await speak({ stumbles: [{ sentence: 2, after: 3, pause: 0.9, aside: 'sorry' }] }, { wrong: 0.06, dropped: 0.04, rewritten: 0.08 })
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)

    await booth.again(2)
    booth.back()                 // to the sentence before, and on again: two moves of the booth's own
    booth.forward()
    await speak({ from: script.lines[2].firstSentence })
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)

    const log = JSON.parse(JSON.stringify(booth.log(['a', 'b', 'c'])))   // as it comes back from disk
    expect(log.recordings).toHaveLength(2)
    expect(log.recordings[0]).toMatchObject({ from: 0, late: 0.12 })
    expect(log.recordings[1].from).toBe(script.lines[2].firstSentence)
    expect(log.recordings[1].events.filter(event => event.seek !== undefined).map(event => event.seek))
      .toEqual([script.lines[2].firstSentence - 1, script.lines[2].firstSentence])
    expect(log.recordings[0].visits.some(visit => !visit.done)).toBe(true)   // the stumble is in it
    log.recordings.forEach(expectSame)
  })

  it('holds the key presses of a reading by key', async () => {
    const { booth, set, speakByKey } = seat({ kept: { follow: 'keys' } })
    set('text', MARCO)
    await booth.start()
    await speakByKey()
    await vi.advanceTimersByTimeAsync(BOOTH.endAfter * 1000 + 50)

    const log = JSON.parse(JSON.stringify(booth.log(['a', 'b', 'c'])))
    expect(log.recordings[0].events.filter(event => event.mark)).toHaveLength(script.sentences.length)
    expect(log.recordings[0].voice).toBe('none')
    expectSame(log.recordings[0])
  })
})

describe('what the reader set', () => {
  it('is remembered in this browser', async () => {
    const { booth, world, set } = seat()
    set('text', MARCO)
    set('pace', 140)
    set('size', 56)
    await vi.advanceTimersByTimeAsync(500)
    expect(JSON.parse(world.stored.get(BOOTH.store))).toMatchObject({ text: MARCO, pace: 140, size: 56, lang: 'en', follow: 'voice' })

    const again = seat({ kept: JSON.parse(world.stored.get(BOOTH.store)) })
    expect(again.booth.text).toBe(MARCO)
    expect(again.booth.pace).toBe(140)
    expect(again.booth.size).toBe(56)
    expect(booth.outline.time).toBe(clock(script.words.length / 140 * 60))
  })

  it('has its language follow the script, until the reader picks another', () => {
    const { booth, set } = seat()
    expect(booth.lang).toBe('en')
    set('text', DUTCH)
    expect(booth.lang).toBe('nl')

    set('lang', 'de')                      // by hand
    set('text', DUTCH + ' Hij bleef daar zeventien jaar.')
    expect(booth.lang).toBe('de')

    set('text', MARCO)                     // another script, in another language
    expect(booth.lang).toBe('en')
  })

  it('keeps the language this browser remembered for the script it remembered', () => {
    const { booth } = seat({ kept: { text: DUTCH, lang: 'en' } })
    expect(booth.lang).toBe('en')
  })
})
