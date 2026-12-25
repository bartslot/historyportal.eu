import { describe, it, expect } from 'vitest'
import { TELLTALE, buildScript, fold, guessLanguage, heardWords, rareNames, sentenceAt, sentenceEnd, splitSentences, wordsOf } from '../script.js'

describe('a word as the matcher compares it', () => {
  it('drops case, accents and punctuation', () => {
    expect(fold('Niccolò’s')).toBe('niccolos')
    expect(fold('“Venice,”')).toBe('venice')
    expect(fold('Straße')).toBe('strasse')
    expect(fold('IJsselmeer')).toBe('ijsselmeer')
    expect(fold('—')).toBe('')
  })

  it('hears a hyphenated word as the two words a recogniser writes', () => {
    expect(wordsOf('thirteenth-century').map(w => w.norm)).toEqual(['thirteenth', 'century'])
    expect(heardWords('The thirteenth-century  city')).toEqual(['the', 'thirteenth', 'century', 'city'])
  })

  it('marks years, Roman numerals and acronyms as loose', () => {
    expect(wordsOf('1271.')[0].loose).toBe(true)
    expect(wordsOf('XIV')[0].loose).toBe(true)
    expect(wordsOf('VOC')[0].loose).toBe(true)
    expect(wordsOf('Venice')[0].loose).toBe(false)
    expect(wordsOf('I')[0].loose).toBe(false)
  })
})

describe('sentences, split as the scene script is', () => {
  it('breaks after a full stop before a capital', () => {
    expect(splitSentences('He left Venice. He was seventeen.')).toEqual(['He left Venice.', 'He was seventeen.'])
  })

  it('keeps dialogue with its sentence', () => {
    expect(splitSentences("'Build a tower!' he declared. Nobody answered."))
      .toEqual(["'Build a tower!' he declared.", 'Nobody answered.'])
  })

  it('breaks after a closing quote', () => {
    expect(splitSentences('He said “no.” Then he left.')).toEqual(['He said “no.”', 'Then he left.'])
  })

  it('does not break before a lower-case word', () => {
    expect(splitSentences('It cost approx. ten ducats.')).toEqual(['It cost approx. ten ducats.'])
  })
})

describe('the script', () => {
  const script = buildScript(`
    In 1271 Marco Polo left Venice. He was seventeen.

    The journey took three years…
  `)

  it('makes one line of every non-empty line', () => {
    expect(script.lines.map(l => l.text)).toEqual([
      'In 1271 Marco Polo left Venice. He was seventeen.',
      'The journey took three years…',
    ])
    expect(script.lines[0].sentenceCount).toBe(2)
    expect(script.lines[1].firstSentence).toBe(2)
  })

  it('numbers the words in one flat list', () => {
    expect(script.words.map(w => w.norm)).toEqual([
      'in', '1271', 'marco', 'polo', 'left', 'venice', 'he', 'was', 'seventeen', 'the', 'journey', 'took', 'three', 'years',
    ])
    expect(script.sentences.map(s => [s.firstWord, s.wordCount])).toEqual([[0, 6], [6, 3], [9, 5]])
    expect(sentenceEnd(script.sentences[1])).toBe(9)
  })

  it('knows the sentence of a position, also past the end', () => {
    expect(sentenceAt(script, 0)).toBe(0)
    expect(sentenceAt(script, 6)).toBe(1)
    expect(sentenceAt(script, 99)).toBe(2)
  })

  it('draws every chunk and ties it to its words', () => {
    const drawn = script.chunks.filter(c => c.sentence === 0)
    expect(drawn.map(c => c.text)).toEqual(['In', '1271', 'Marco', 'Polo', 'left', 'Venice.'])
    expect(drawn[5]).toMatchObject({ firstWord: 5, wordCount: 1 })
  })

  it('draws an unsayable sentence with the one before it', () => {
    const odd = buildScript('He paused. “?!” Then he spoke.')
    expect(odd.sentences.map(s => s.text)).toEqual(['He paused. “?!”', 'Then he spoke.'])
    expect(odd.words.map(w => w.norm)).toEqual(['he', 'paused', 'then', 'he', 'spoke'])
    expect(odd.chunks.filter(c => c.sentence === 0).map(c => c.text)).toEqual(['He', 'paused.', '“?!”'])
  })

  it('splits where the scene script splits, and nowhere else', () => {
    // No capital after the gap: Scene::scriptSegments() keeps this as one caption line too.
    expect(buildScript('Stop. — And then?').sentences).toHaveLength(1)
  })

  it('has nothing to read in an empty script', () => {
    expect(buildScript('  \n — \n')).toEqual({ lines: [], sentences: [], chunks: [], words: [] })
    expect(sentenceAt(buildScript(''), 0)).toBe(-1)
  })
})

describe('names for the recogniser', () => {
  it('finds capitalised words, and never a sentence opener alone', () => {
    const script = buildScript('The Polos reached Kublai Khan. Marco Polo stayed. In Venice, Niccolò waited. Then he left.')
    const names = rareNames(script)
    expect(names).toEqual(expect.arrayContaining(['Kublai Khan', 'Marco Polo', 'Niccolò']))
    expect(names.some(n => n.endsWith('Polos'))).toBe(true)
    expect(names).not.toContain('The')
    expect(names).not.toContain('Then')
  })

  it('keeps the most repeated names when there are too many', () => {
    const script = buildScript('He met Kublai Khan. He left Kublai Khan. He saw Venice.')
    expect(rareNames(script, 1)).toEqual(['Kublai Khan'])
  })
})

describe('the language of a script', () => {
  const samples = {
    en: 'In 1271 Marco Polo left Venice. He was seventeen and travelled with his father Niccolò and his uncle Maffeo to the court of Kublai Khan, which they reached after three years.',
    nl: 'In 1271 vertrok Marco Polo uit Venetië. Hij was zeventien jaar en reisde met zijn vader Niccolò en zijn oom Maffeo naar het hof van Kublai Khan.',
    de: 'Im Jahr 1271 verließ Marco Polo Venedig. Er war siebzehn und reiste mit seinem Vater Niccolò und seinem Onkel Maffeo an den Hof von Kublai Khan, den sie nach drei Jahren erreichten.',
    fr: 'En 1271, Marco Polo quitte Venise. Il a dix-sept ans et voyage avec son père Niccolò et son oncle Maffeo vers la cour de Kublai Khan. C’était une ville immense pour les marchands, et ils y restent.',
    it: 'Nel 1271 Marco Polo lasciò Venezia. Aveva diciassette anni e viaggiava con suo padre Niccolò e suo zio Maffeo verso la corte di Kublai Khan, che raggiunsero dopo tre anni.',
    es: 'En 1271 Marco Polo salió de Venecia. Tenía diecisiete años y viajaba con su padre Niccolò y su tío Maffeo hacia la corte de Kublai Khan, a la que llegaron después de tres años por el desierto.',
  }

  it('is read from its small words, in each of the six', () => {
    for (const [lang, text] of Object.entries(samples)) expect(guessLanguage(text), lang).toBe(lang)
  })

  it('is not guessed from a text that does not say', () => {
    expect(guessLanguage('')).toBeNull()
    expect(guessLanguage('Hij was zeventien.')).toBeNull()
    expect(guessLanguage('Marco Polo, Niccolò Polo, Maffeo Polo, Kublai Khan')).toBeNull()
    expect(guessLanguage(samples.nl + ' ' + samples.en)).toBeNull()
  })

  it('is not thrown by foreign names in the text', () => {
    expect(guessLanguage(samples.nl + ' Hij las The Travels of Marco Polo en het boek Il Milione.')).toBe('nl')
    expect(guessLanguage(samples.en + ' Later Vincent van Gogh and Willem van Oranje read it too.')).toBe('en')
  })

  it('counts no small word for two languages', () => {
    const words = Object.values(TELLTALE).flatMap(list => list.split(' '))
    expect(new Set(words).size).toBe(words.length)
    expect(words.every(word => word === fold(word))).toBe(true)
  })

  it('only names a language the booth offers', () => {
    expect(guessLanguage(samples.it, ['en', 'nl'])).toBeNull()
  })
})
