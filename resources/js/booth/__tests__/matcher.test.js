import { describe, it, expect } from 'vitest'
import { buildScript } from '../script.js'
import { alike, align, createMatcher, distance, joined } from '../matcher.js'
import { listen, read, recognise, seeded } from './support/reader.js'

const MARCO = `In 1271 Marco Polo left Venice with his father and his uncle. He was seventeen years old.
The journey to the court of Kublai Khan took more than three years. They crossed deserts, mountains and wide rivers.
At the palace the Great Khan welcomed the travellers. Marco learned the languages of the empire. He served the Khan for seventeen years.`

const script = buildScript(MARCO)
const firstWord = (s) => script.sentences[s].firstWord
const endOf = (s) => script.sentences[s].firstWord + script.sentences[s].wordCount

/** Say the whole breath at once, the way a final result arrives. */
const hearAll = (matcher, text, t = 1) => matcher.hear({ final: text, t })

/** How far the matcher was from the word the recogniser had just reported, per report. */
const drift = (out) => out.filter(o => o.event.truth !== null).map(o => Math.abs(o.now.pos - (o.event.truth + 1)))

describe('two words to the ear', () => {
  it('counts the letters that differ', () => {
    expect(distance('venice', 'venice')).toBe(0)
    expect(distance('venice', 'vince')).toBe(2)
    expect(distance('kublai', 'cool')).toBeGreaterThan(3)
    expect(distance('a', 'abcdefgh', 2)).toBe(3)
  })

  it('takes a near miss for the word, and a short word only exactly', () => {
    expect(alike('vince', 'venice')).toBe(2)
    expect(alike('marko', 'marco')).toBe(2)
    expect(alike('de', 'te')).toBe(0)
    expect(alike('he', 'the')).toBe(0)
    expect(alike('can', 'khan')).toBe(1)
    expect(alike('banana', 'venice')).toBe(0)
  })

  it('joins two written words into one only when they really are it', () => {
    expect(joined('zijderoute', 'zijderoute')).toBe(true)
    expect(joined('zijderoutes', 'zijderoute')).toBe(true)
    expect(joined('fatherand', 'father')).toBe(false)
    expect(joined('unclehe', 'uncle')).toBe(false)
  })
})

describe('following a clean read', () => {
  const { spoken } = read(script)
  const out = listen(createMatcher(script), recognise(spoken))

  it('stands on the word after the one just heard, every time', () => {
    expect(Math.max(...drift(out))).toBe(0)
  })

  it('ends past the last word', () => {
    const last = out[out.length - 1].now
    expect(last.pos).toBe(script.words.length)
    expect(last.finished).toBe(true)
  })

  it('visits every sentence once, each straight after the one before', () => {
    const { visits } = out[out.length - 1].now
    expect(visits.map(v => v.sentence)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(visits.every(v => v.done && !v.jump)).toBe(true)
    expect(visits.map(v => v.follows)).toEqual([null, 1, 2, 3, 4, 5, 6])
  })

  it('times a visit by when its words were first heard', () => {
    const { visits } = out[out.length - 1].now
    for (const visit of visits) {
      const said = spoken.filter(w => script.words[w.word].sentence === visit.sentence)
      // Heard after it was said, and not much after.
      expect(visit.tFirst).toBeGreaterThan(said[0].t1)
      expect(visit.tFirst).toBeLessThan(said[0].t1 + 0.7)
      expect(visit.tDone).toBeGreaterThan(said[said.length - 1].t1)
      expect(visit.tDone).toBeLessThan(said[said.length - 1].t1 + 0.7)
    }
  })
})

describe('what a recogniser does to a script', () => {
  it('reads a year written as words, and a year written as digits', () => {
    expect(hearAll(createMatcher(script), 'in twelve seventy one marco polo left venice').pos).toBe(6)
    expect(hearAll(createMatcher(script), 'in 1271 marco polo left venice').pos).toBe(6)
    expect(hearAll(createMatcher(script), 'in marco polo left venice').pos).toBe(6)
  })

  it('reads on through a name it cannot write', () => {
    const matcher = createMatcher(script, { start: 2 })
    expect(matcher.hear({ interim: 'the journey to the court of cool by can took more than', t: 1 }).pos).toBe(firstWord(2) + 11)
  })

  it('does not move for words that are not in the script', () => {
    const matcher = createMatcher(script)
    expect(hearAll(matcher, 'okay here we go').pos).toBe(0)
    expect(hearAll(matcher, 'in 1271 marco').pos).toBe(3)
  })

  it('waits for a second word before it believes a skipped one', () => {
    const matcher = createMatcher(script)
    expect(matcher.hear({ interim: 'in 1271 polo', t: 1 }).pos).toBe(4)        // one word missed: moved on
    expect(matcher.hear({ interim: 'in 1271 polo father', t: 2 }).pos).toBe(4) // four missed: not yet
    expect(matcher.hear({ interim: 'in 1271 polo father and his', t: 3 }).pos).toBe(11)
  })

  it('takes a repeated word as a repeat, not as a restart', () => {
    const matcher = createMatcher(script)
    expect(hearAll(matcher, 'in 1271 marco polo left left venice with his').pos).toBe(8)
    expect(matcher.now().visits.every(v => !v.jump)).toBe(true)
  })

  it('follows a word written as two, and two written as one', () => {
    const dutch = buildScript('De zijderoute liep van Venetië naar het verre oosten. Over de handels route reisden kooplieden.')
    const matcher = createMatcher(dutch)
    expect(hearAll(matcher, 'de zijde route liep van venetie naar het verre oosten').pos).toBe(9)
    expect(hearAll(matcher, 'over de handelsroute reisden kooplieden', 2).pos).toBe(dutch.words.length)
  })

  it('lets the recogniser change its mind', () => {
    const matcher = createMatcher(script)
    expect(matcher.hear({ interim: 'in 1271 mark', t: 1 }).pos).toBe(3)      // near enough to "Marco"
    expect(matcher.hear({ interim: 'in 1271 mark oh', t: 1.2 }).pos).toBe(3)
    expect(matcher.hear({ interim: 'in 1271 marco polo', t: 1.4 }).pos).toBe(4)
    expect(matcher.hear({ interim: 'in 1271 marco polo left', t: 1.6 }).pos).toBe(5)
    // A guess that ran ahead and was taken back: the position comes back with it.
    expect(matcher.hear({ interim: 'in 1271 marco polo left venice with', t: 1.8 }).pos).toBe(7)
    expect(matcher.hear({ interim: 'in 1271 marco polo left', t: 2 }).pos).toBe(5)
  })

  it('counts a sentence as read when a pause falls on a name it could not write', () => {
    const matcher = createMatcher(script, { start: 4 })
    // "welcomed the travellers" ends the sentence; the recogniser lost the last word.
    const now = hearAll(matcher, 'at the palace the great khan welcomed the')
    expect(now.pos).toBe(endOf(4))
    expect(now.visits[0]).toMatchObject({ sentence: 4, done: true, tail: 1 })
  })

  it('does not count half a sentence as read', () => {
    const matcher = createMatcher(script, { start: 4 })
    const now = hearAll(matcher, 'at the palace the great')
    expect(now.pos).toBe(firstWord(4) + 5)
    expect(now.visits[0]).toMatchObject({ sentence: 4, done: false })
  })
})

describe('saying a sentence again', () => {
  it('goes back after a pause, on the first word of the sentence it stopped in', () => {
    const matcher = createMatcher(script, { start: 2 })
    hearAll(matcher, 'the journey to the court', 10)
    expect(matcher.hear({ interim: 'the', t: 12 }).pos).toBe(firstWord(2) + 1)
    expect(matcher.hear({ interim: 'the journey', t: 12.3 }).pos).toBe(firstWord(2) + 2)
    const now = hearAll(matcher, 'the journey to the court of kublai khan took more than three years', 16)
    expect(now.visits.map(v => [v.sentence, v.done, v.jump])).toEqual([[2, false, true], [2, true, true]])
  })

  it('takes one repeated first word after a pause for a restart', () => {
    const matcher = createMatcher(script, { start: 4 })
    hearAll(matcher, 'at', 20)
    const now = hearAll(matcher, 'at the palace the great khan welcomed the travellers', 25)
    expect(now.visits.map(v => [v.sentence, v.done, v.jump])).toEqual([[4, false, true], [4, true, true]])
  })

  it('reads on after a pause in the middle of a sentence', () => {
    const matcher = createMatcher(script, { start: 4 })
    hearAll(matcher, 'at the palace', 20)
    // "the" is how the sentence goes on, not the "At" it started with.
    const now = hearAll(matcher, 'the great khan welcomed the travellers', 25)
    expect(now.visits.map(v => [v.sentence, v.done])).toEqual([[4, true]])
  })

  it('goes back in the middle of a breath, on the third word', () => {
    const matcher = createMatcher(script, { start: 2 })
    const said = 'the journey to the court of'
    expect(matcher.hear({ interim: said + ' the journey', t: 1 }).pos).toBe(firstWord(2) + 6)
    expect(matcher.hear({ interim: said + ' the journey to', t: 1.3 }).pos).toBe(firstWord(2) + 3)
  })

  it('times the new visit by its own first word, not by when the restart was believed', () => {
    const matcher = createMatcher(script, { start: 2 })
    matcher.hear({ interim: 'the journey to the court', t: 10 })
    matcher.hear({ interim: 'the journey to the court the', t: 12 })
    matcher.hear({ interim: 'the journey to the court the journey', t: 12.4 })
    const now = matcher.hear({ interim: 'the journey to the court the journey to', t: 12.8 })
    expect(now.visits.map(v => v.done)).toEqual([false, false])
    expect(now.visits[1]).toMatchObject({ sentence: 2, jump: true, tFirst: 12 })
  })

  it('keeps an aside out of the new visit', () => {
    const matcher = createMatcher(script, { start: 2 })
    hearAll(matcher, 'the journey to the court', 10)
    const now = matcher.hear({ interim: 'sorry', t: 11 })
    expect(now.pos).toBe(firstWord(2) + 5)
    matcher.hear({ interim: 'sorry the', t: 12 })
    const again = matcher.hear({ interim: 'sorry the journey to', t: 12.5 })
    expect(again.pos).toBe(firstWord(2) + 3)
    expect(again.visits[1]).toMatchObject({ jump: true, tFirst: 12 })
  })

  it('goes back two sentences when the reader does', () => {
    const matcher = createMatcher(script, { start: 2 })
    hearAll(matcher, 'the journey to the court of kublai khan took more than three years they crossed deserts', 10)
    const now = matcher.hear({ interim: 'the journey to the court', t: 14 })
    expect(now.sentence).toBe(2)
    expect(now.pos).toBe(firstWord(2) + 5)
  })

  it('is not fooled by two sentences that open alike', () => {
    const twins = buildScript('He went to Venice in the spring. He went to Rome in the autumn. Then he rested.')
    const matcher = createMatcher(twins)
    hearAll(matcher, 'he went to venice in the spring', 3)
    const now = matcher.hear({ interim: 'he went to', t: 5 })
    expect(now.sentence).toBe(1)
    expect(now.visits.some(v => v.jump)).toBe(false)
  })

  it('does not leap five sentences back for two words that happen to fit there', () => {
    // "He was seventeen years old." is sentence 1; the reader is in sentence 6, "He served the Khan
    // for seventeen years.", the recogniser lost "served the Khan", and there was a pause.
    const matcher = createMatcher(script, { start: 4 })
    const said = 'at the palace the great khan welcomed the travellers marco learned the languages of the empire he'
    matcher.hear({ interim: said, t: 20 })
    matcher.hear({ interim: said + ' for', t: 21.5 })
    const now = matcher.hear({ interim: said + ' for seventeen', t: 22 })
    expect(now.sentence).toBe(6)
    expect(now.pos).toBe(firstWord(6) + 6)
  })

  it('goes back three sentences at most, counted from the sentence being read', () => {
    const matcher = createMatcher(script, { start: 4 })
    hearAll(matcher, 'at the palace the great khan welcomed the travellers', 20)
    // Sentence 1 is three back from sentence 4: allowed. From sentence 6 it would not be.
    expect(hearAll(matcher, 'he was seventeen years old', 30).visits.pop()).toMatchObject({ sentence: 1, done: true, jump: true })
  })

  it('follows a reader who leaves a sentence out', () => {
    const matcher = createMatcher(script)
    hearAll(matcher, 'in 1271 marco polo left venice with his father and his uncle', 5)
    const now = hearAll(matcher, 'the journey to the court of kublai khan', 9)
    expect(now.sentence).toBe(2)
    expect(now.visits.map(v => v.sentence)).toEqual([0, 2])
    expect(now.visits[1].follows).toBe(null)
  })
})

describe('a whole read with a stumble, as a recogniser reports it', () => {
  const { spoken } = read(script, { stumbles: [{ sentence: 2, after: 5, pause: 0.8, aside: 'sorry' }, { sentence: 5, after: 3, pause: 0 }] })
  const out = listen(createMatcher(script), recognise(spoken))
  const { visits } = out[out.length - 1].now

  it('ends with every sentence read to the end', () => {
    const read = new Set(visits.filter(v => v.done).map(v => v.sentence))
    expect([...read].sort()).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('keeps the unfinished tries, in the order they happened', () => {
    expect(visits.map(v => [v.sentence, v.done])).toEqual([
      [0, true], [1, true], [2, false], [2, true], [3, true], [4, true], [5, false], [5, true], [6, true],
    ])
  })

  it('knows which visits came in one go', () => {
    const byId = new Map(visits.map(v => [v.id, v]))
    const chain = visits.map(v => (v.follows ? byId.get(v.follows).sentence : null))
    expect(chain).toEqual([null, 0, 1, null, 2, 3, 4, null, 5])
  })

  it('is back on the sentence within three words of the restart', () => {
    const late = drift(out).filter(d => d > 0).length
    expect(late).toBeLessThanOrEqual(5)
  })
})

describe('a bad day for the recogniser', () => {
  const long = buildScript(Array.from({ length: 6 }, () => MARCO).join('\n'))

  it.each([11, 12, 13, 14, 15])('keeps its place with one word in eight wrong, dropped or split (seed %i)', (seed) => {
    const random = seeded(seed)
    const { spoken } = read(long, { random })
    const events = recognise(spoken, { wrong: 0.07, dropped: 0.04, split: 0.03, rewritten: 0.08, random })
    const out = listen(createMatcher(long), events)
    const off = drift(out)
    const within = (n) => off.filter(d => d <= n).length / off.length
    expect(within(0)).toBeGreaterThan(0.85)
    expect(within(2)).toBeGreaterThan(0.97)
    expect(Math.max(...off)).toBeLessThanOrEqual(8)
    const { visits, pos } = out[out.length - 1].now
    expect(pos).toBeGreaterThanOrEqual(long.words.length - 2)
    const read_ = new Set(visits.filter(v => v.done).map(v => v.sentence))
    expect(read_.size).toBeGreaterThanOrEqual(long.sentences.length - 1)
    expect(visits.filter(v => v.jump).length).toBe(0)
  })

  it('catches up after the recogniser misses a few words in a row', () => {
    const matcher = createMatcher(script, { start: 2 })
    // "of Kublai Khan" never arrived.
    const now = hearAll(matcher, 'the journey to the court took more than three years')
    expect(now.pos).toBe(endOf(2))
    expect(now.visits[0]).toMatchObject({ sentence: 2, done: true })
  })

  it('does not call a sentence read when half of it was never said', () => {
    const matcher = createMatcher(script, { start: 2 })
    // "to the court of Kublai Khan" is missing: six words in a row is the reader, not the recogniser.
    const now = hearAll(matcher, 'the journey took more than three years')
    expect(now.pos).toBe(endOf(2))
    expect(now.visits[0]).toMatchObject({ sentence: 2, done: false })
  })

  it('calls a sentence read when its last words came out garbled before a pause', () => {
    const matcher = createMatcher(script, { start: 3 })
    // "and wide rivers" came out as two words of nonsense.
    const now = hearAll(matcher, 'they crossed deserts mountains garden banana')
    expect(now.pos).toBe(endOf(3))
    expect(now.visits[0]).toMatchObject({ sentence: 3, done: true, tail: 3 })
  })
})

describe('a breath that never ends', () => {
  it('settles its beginning and keeps following', () => {
    const long = buildScript(Array.from({ length: 5 }, () => MARCO).join(' '))
    const { spoken } = read(long, { sentencePause: 0.1, linePause: 0.1 })
    const events = recognise(spoken, { closeAfter: 99 })
    const matcher = createMatcher(long)
    const out = listen(matcher, events.filter(e => !e.final))
    expect(Math.max(...drift(out))).toBe(0)
    expect(matcher.stop().visits.filter(v => v.done)).toHaveLength(long.sentences.length)
  })

  it('does the same work for the hundredth word as for the tenth', () => {
    const long = buildScript(Array.from({ length: 5 }, () => MARCO).join(' '))
    const words = long.words.map(w => w.norm)
    const short = align(long, words.slice(0, 10), 0).steps
    expect(short.filter(s => s.type === 'read')).toHaveLength(10)
    const matcher = createMatcher(long)
    let now
    const started = performance.now()
    for (let n = 1; n <= words.length; n++) now = matcher.hear({ interim: words.slice(0, n).join(' '), t: n })
    expect(now.pos).toBe(words.length)
    expect(performance.now() - started).toBeLessThan(4000)
  })
})

describe('the booth moves the reader', () => {
  it('starts where it is told to', () => {
    const matcher = createMatcher(script, { start: 3 })
    expect(matcher.now()).toMatchObject({ pos: firstWord(3), sentence: 3 })
    expect(hearAll(matcher, 'they crossed deserts mountains and wide rivers').visits[0]).toMatchObject({ sentence: 3, jump: true, done: true })
  })

  it('forgets the rest of the breath when it seeks', () => {
    const matcher = createMatcher(script)
    matcher.hear({ interim: 'in 1271 marco polo', t: 1 })
    expect(matcher.seek(4, 2)).toMatchObject({ pos: firstWord(4), sentence: 4 })
    // The recogniser is still on the same breath, old words and all.
    const now = matcher.hear({ interim: 'in 1271 marco polo at the palace', t: 3 })
    expect(now.pos).toBe(firstWord(4) + 3)
    expect(now.visits.map(v => [v.sentence, v.done, v.jump])).toEqual([[0, false, false], [4, false, true]])
  })

  it('marks sentences by key, each from the key before it', () => {
    const matcher = createMatcher(script)
    matcher.mark(6.5)
    matcher.mark(9)
    const now = matcher.mark(15)
    expect(now.pos).toBe(firstWord(3))
    expect(now.visits.map(v => [v.sentence, v.tFirst, v.tDone, v.follows, v.startBy, v.endBy])).toEqual([
      [0, 0, 6.5, null, 'key', 'key'],
      [1, 6.5, 9, 1, 'key', 'key'],
      [2, 9, 15, 2, 'key', 'key'],
    ])
  })

  it('says a sentence again by key', () => {
    const matcher = createMatcher(script)
    matcher.mark(6.5)
    matcher.seek(0, 8)
    const now = matcher.mark(14)
    expect(now.visits.map(v => [v.sentence, v.tFirst, v.tDone, v.jump])).toEqual([[0, 0, 6.5, false], [0, 8, 14, true]])
  })

  it('lets a key end a sentence the recogniser could not', () => {
    const matcher = createMatcher(script, { start: 4 })
    matcher.hear({ interim: 'at the palace the', t: 2 })
    const now = matcher.mark(5)
    expect(now.pos).toBe(endOf(4))
    expect(now.visits[0]).toMatchObject({ sentence: 4, done: true, startBy: 'voice', endBy: 'key', tFirst: 2, tDone: 5 })
  })

  it('leaves the sentence being read unfinished when the recording stops', () => {
    const matcher = createMatcher(script)
    matcher.hear({ interim: 'in 1271 marco polo left', t: 2 })
    expect(matcher.stop().visits).toMatchObject([{ sentence: 0, done: false }])
  })

  it('has nothing to follow in an empty script', () => {
    const matcher = createMatcher(buildScript(''))
    expect(matcher.hear({ interim: 'hello', t: 1 })).toMatchObject({ pos: 0, sentence: -1, visits: [] })
    expect(matcher.mark(2).visits).toEqual([])
  })
})
