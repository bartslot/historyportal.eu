/**
 * quiz-paper.js: the History Lines look of a quiz question, shared by the card a class answers
 * (QuizOverlay) and the slide a teacher edits (QuizEditorSlides). The lesson's own picture behind an
 * opaque sheet of paper, a compass bookmark, the progress, the coin score and the drawn answer shapes.
 * Markup only: the sizes and colours are in resources/css/quiz-paper.css.
 */
import { t } from '../i18n.js'

export const LETTERS = ['A', 'B', 'C', 'D']

// The four answers in Kahoot's shapes and colour order, which a class already knows (Bart 2026-11-03), drawn by hand with
// an ink line: red triangle, blue diamond, yellow circle, green square. The letter stays for screen readers.
const ANSWER_SHAPES = [
  '<path d="M18 3Q19 2 20.2 4.5L34 30.4Q35 33 32 33L4.1 32.5Q1 32.5 2.4 29.8Z"/>',
  '<path d="M17 2Q18 1 19.5 2.5L34 17Q35 18 34 19L19.2 34Q18 35 16.8 34L2 19Q1 18 2 17Z"/>',
  '<path d="M18 2.2C39 2 39.5 33.6 18.4 34C-2.6 34.2-3.1 2.8 18 2.2Z"/>',
  '<path d="M5.2 3.5L30.7 3.1Q33 3.1 33 5.3L32.8 30.9Q32.8 33 30.7 33L5.1 32.7Q3 32.6 3.1 30.5L3.2 5.5Q3.1 3.5 5.2 3.5Z"/>',
]
const TICK = 'M3 13l6 6L21 5'
const CROSS = 'M5 5l14 14M19 5L5 19'

const escapeAttr = (s) => String(s).replace(/[&"<>]/g, (c) => `&#${c.charCodeAt(0)};`)

/** The shape in front of answer i. */
export const answerChip = (i) =>
  `<span class="quiz-answer-${i} qz-symbol" role="img" aria-label="${LETTERS[i]}"><svg viewBox="0 0 36 36" aria-hidden="true">${ANSWER_SHAPES[i]}</svg></span>`

/** What stands in the shape's place once the question is answered: a tick, or a cross on a wrong pick. */
export const verdictMark = (kind) =>
  `<span data-verdict="${kind}" class="qz-symbol qz-verdict" role="img" aria-label="${escapeAttr(kind === 'correct' ? t('Correct answer') : t('Your answer'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${kind === 'correct' ? TICK : CROSS}"/></svg></span>`

/**
 * The lesson picture the paper lies on, as a node the card keeps from question to question (a new one
 * would blink). Without a picture, or when it does not load, it is empty and the stage is plain paper.
 *
 * @param {?{url: string, place?: string}} artwork  from quizArtwork (game-flow.js)
 */
export function artworkNode (artwork) {
  const node = document.createElement('div')
  node.className = 'qz-art'
  node.dataset.quizArt = '1'
  const url = String(artwork?.url ?? '')
  if (!/^(\/|https?:\/\/)/.test(url)) return node

  const img = document.createElement('img')
  img.alt = ''
  img.addEventListener('error', () => node.replaceChildren())
  img.src = url
  node.append(img)
  if (artwork.place) {
    const place = document.createElement('span')
    place.className = 'qz-place'
    place.textContent = artwork.place
    node.append(place)
  }
  return node
}

const BOOKMARK = `
  <span class="qz-flag" aria-hidden="true"><svg viewBox="0 0 54 94">
    <path class="qz-flag-cloth" d="M1 1L53 1 52.3 89 27 77 1.6 90Z"/>
    <path class="qz-flag-stitch" d="M5 2L5.5 83 27 72 48.5 82.4 49 2"/>
    <g class="qz-flag-rose" transform="translate(27 49)">
      <circle r="13"/><path d="M-11 -11L11 11M-11 11L11 -11"/>
      <path class="qz-flag-star" d="M0 -21L3.8 -4 17 0 4 4 0 21 -4 4 -17 0 -4 -4Z"/>
      <path class="qz-flag-shade" d="M0 -17L0 0 3 -3ZM14 0L0 0 3 3ZM0 17L0 0 -3 3ZM-14 0L0 0 -3 -3Z"/>
    </g></svg></span>`

/** The top of the sheet: bookmark, "Question 1 of 3" (not for a lone question), the streak, and the coin with the points. */
export function paperHeader ({ index, total, score = 0, streak = 0 }) {
  const progress = total > 1
    ? `<span data-pager class="qz-progress">${t('Question :n of :total', { n: index + 1, total })}</span>`
    : ''
  const inARow = escapeAttr(t(':count in a row', { count: streak }))
  const streakBadge = streak
    ? `<span class="qz-streak qz-streak-count" role="img" aria-label="${inARow}" title="${inARow}">▲ ${streak}</span>`
    : ''
  return `
    <div class="qz-head">
      ${BOOKMARK}${progress}<span class="qz-rule" aria-hidden="true"></span>${streakBadge}
      <span data-score class="qz-points"><img src="/images/quiz/coin.webp" alt="" /><span>${t(':count points', { count: `<span data-score-value>${score}</span>` })}</span></span>
    </div>`
}
