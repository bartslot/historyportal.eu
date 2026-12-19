/**
 * The script as the recording booth reads it. Pure: text in, lists out.
 *
 *   line      one line of the pasted text: one scene's narration, and one file on disk
 *   sentence  what you say again after a stumble. Split exactly as Scene::scriptSegments() splits a
 *             scene's script, so a sentence here is a caption line there
 *   chunk     what is drawn: a word with the punctuation that hangs on it
 *   word      what is matched against the recogniser: lower case, no accents, no punctuation
 *
 * Every list is flat and every item knows where it sits (line, sentence, chunk), so a position in
 * the script is one number: the index of the next word to be read.
 */

// After . ! ? (and a closing quote), whitespace, and then a capital or an opening quote: the same
// rule as the PHP side, written without a lookbehind so an older Safari can still parse the file.
const SENTENCE_GAP = /([.!?]['"”’]?)(\s+)(?=[\p{Lu}"“‘'])/gu
// A hyphen, a dash or a slash inside a chunk separates two spoken words: "thirteenth-century".
const INSIDE = /[-‐‑‒–—/]+/u
const ROMAN = /^(?=[IVXLCDM]{2,}$)M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/
const ACRONYM = /^\p{Lu}{2,5}$/u

/** A word as it is compared: "Niccolò’s" and "niccolo's" are the same word. */
export function fold (text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/ĳ/g, 'ij')
    .normalize('NFD').replace(/\p{M}+/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
}

// Small words that give a language away: common in one of the six, and not a word in the others.
// "de", "en", "in", "is", "was" and their like are left out: they prove nothing.
export const TELLTALE = {
  en: 'the and with were they from this which their would there when what who but not have into after for by his it to that she you are at',
  nl: 'het een van dat niet zijn hij op voor werd naar ook maar aan uit bij nog toen deze hun heeft zij ze wij ik omdat om wordt hebben hadden kon kwam zo veel geen onder twee jaar eeuw stad',
  de: 'der das und ist nicht ein eine dem mit sich auf zu sie auch wurde nach bei aus durch einen einer uber hatte ich im oder aber wenn dass noch nur vom zum zur wir ihr ihre haben wird sind kann diese dieser',
  fr: 'et est une dans pour au avec ses elle cette mais ont par etait ils nous vous aux leur comme tout fait ete sont ou',
  it: 'gli di che sono della nel piu anche suo alla dei delle questo loro fu dopo suoi e nella sua dalla degli ed cui erano aveva molto quando dove perche citta anni poi cosi ancora tra sul sulla',
  es: 'el los las y por para pero sus fue muy sobre tambien cuando desde hasta habia este esta como mas anos ciudad despues ya donde porque eran tenia siglo ella ellos',
}
const TELLS = new Map(Object.entries(TELLTALE).flatMap(([lang, words]) => words.split(' ').map(word => [word, lang])))
const GUESS = { least: 4, lead: 2 }   // this many telltale words, and this many times the runner-up

/**
 * The language a script is written in, or null when the text does not say (too short, a list of
 * names, two languages mixed). The recogniser listens in one language only, so a Dutch script read
 * to an English recogniser would never move.
 * @param {string} text
 * @param {string[]} languages  the languages to choose from
 */
export function guessLanguage (text, languages = Object.keys(TELLTALE)) {
  const hits = new Map()
  for (const token of String(text ?? '').split(/[^\p{L}]+/u)) {
    const lang = TELLS.get(fold(token))
    if (lang) hits.set(lang, (hits.get(lang) ?? 0) + 1)
  }
  const [best, next] = [...hits.entries()].sort((a, b) => b[1] - a[1])
  if (!best || best[1] < GUESS.least || (next && best[1] < next[1] * GUESS.lead)) return null
  return languages.includes(best[0]) ? best[0] : null
}

/** The sentences of one line, in order. */
export function splitSentences (text) {
  const source = String(text ?? '').trim()
  const out = []
  let from = 0
  for (const gap of source.matchAll(SENTENCE_GAP)) {
    const until = gap.index + gap[1].length
    const sentence = source.slice(from, until).trim()
    if (sentence) out.push(sentence)
    from = gap.index + gap[0].length
  }
  const rest = source.slice(from).trim()
  if (rest) out.push(rest)
  return out
}

/**
 * The spoken words inside one drawn chunk. A year, a Roman numeral or an acronym is `loose`: a
 * recogniser writes "1271" as digits or as three words and "XIV" as "the fourteenth", so the
 * matcher lets anything stand in for it.
 */
export function wordsOf (chunk) {
  const out = []
  for (const part of String(chunk ?? '').split(INSIDE)) {
    const norm = fold(part)
    if (!norm) continue
    const bare = part.replace(/[^\p{L}\p{N}]+/gu, '')
    out.push({ norm, loose: /\p{N}/u.test(norm) || ROMAN.test(bare) || ACRONYM.test(bare) })
  }
  return out
}

/** What a recogniser heard, as the words the matcher compares. */
export function heardWords (text) {
  const out = []
  for (const part of String(text ?? '').split(/\s+/)) {
    for (const piece of part.split(INSIDE)) {
      const norm = fold(piece)
      if (norm) out.push(norm)
    }
  }
  return out
}

/**
 * @param {string} text  the pasted script: every non-empty line is one line to read
 * @returns {{ lines: object[], sentences: object[], chunks: object[], words: object[] }}
 */
export function buildScript (text) {
  const lines = []
  const sentences = []
  const chunks = []
  const words = []

  for (const raw of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const lineText = raw.trim().replace(/\s+/g, ' ')
    if (!lineText) continue

    const line = { index: lines.length, text: lineText, firstSentence: sentences.length, sentenceCount: 0, firstWord: words.length, wordCount: 0 }
    let sentence = null
    for (const sentenceText of splitSentences(lineText)) {
      const drawn = sentenceText.split(' ').map((chunkText) => ({ text: chunkText, spoken: wordsOf(chunkText) }))
      const spokenCount = drawn.reduce((n, c) => n + c.spoken.length, 0)
      // A "sentence" nobody can say (an ellipsis, a dash) is drawn with the one before it.
      if (spokenCount === 0 && sentence === null) continue
      if (spokenCount > 0) {
        sentence = { index: sentences.length, line: line.index, text: sentenceText, firstChunk: chunks.length, chunkCount: 0, firstWord: words.length, wordCount: 0 }
        sentences.push(sentence)
        line.sentenceCount++
      } else {
        sentence.text += ' ' + sentenceText
      }
      for (const { text: chunkText, spoken } of drawn) {
        const chunk = { index: chunks.length, text: chunkText, sentence: sentence.index, firstWord: words.length, wordCount: spoken.length }
        chunks.push(chunk)
        sentence.chunkCount++
        for (const word of spoken) {
          words.push({ index: words.length, norm: word.norm, loose: word.loose, chunk: chunk.index, sentence: sentence.index, line: line.index })
        }
      }
      sentence.wordCount = words.length - sentence.firstWord
    }

    if (line.sentenceCount === 0) continue
    line.wordCount = words.length - line.firstWord
    lines.push(line)
  }
  for (const word of words) word.sentenceWords = sentences[word.sentence].wordCount

  return { lines, sentences, chunks, words }
}

/** The sentence a position falls in; past the last word it is the last sentence. */
export function sentenceAt (script, position) {
  if (!script.words.length) return -1
  const word = script.words[Math.max(0, Math.min(script.words.length - 1, position))]
  return word.sentence
}

/** Where a sentence ends: the position just past its last word. */
export const sentenceEnd = (sentence) => sentence.firstWord + sentence.wordCount

/**
 * Names and other words a recogniser has likely never heard: capitalised words that do not open a
 * sentence, with their capitalised neighbours ("Kublai Khan"). Handed to the recogniser as hints
 * where the browser takes them.
 */
export function rareNames (script, limit = 60) {
  const seen = new Map()
  for (const sentence of script.sentences) {
    let run = []
    let opensSentence = false
    const flush = () => {
      // A capital on the first word of a sentence says nothing by itself: "The" is not a name.
      if (run.length > (opensSentence ? 1 : 0)) {
        const name = run.join(' ')
        seen.set(name, (seen.get(name) ?? 0) + 1)
      }
      run = []
      opensSentence = false
    }
    for (let c = 0; c < sentence.chunkCount; c++) {
      const text = script.chunks[sentence.firstChunk + c].text
      const bare = text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').replace(/[’']s$/u, '')
      if (/^\p{Lu}\p{Ll}/u.test(bare)) {
        if (c === 0) opensSentence = true
        run.push(bare)
        // A comma or a full stop ends the name: "Venice, Niccolò" is two.
        if (/[,;:.!?]$/.test(text)) flush()
      } else {
        flush()
      }
    }
    flush()
  }
  return [...seen.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([name]) => name)
}
