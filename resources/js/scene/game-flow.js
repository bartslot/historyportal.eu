// Which flow a kind='game' scene runs once its narration is over. A game scene that has nothing
// to run (a quiz without questions, a predict or team moment without its config) is skipped:
// it must never fall through to the strategy brief, which shows the LESSON-level game (on the
// live demo that was another lesson's "Cross the Rubicon" card with an 8:00 timer).

import { captionVisible } from './SceneOverlay.js'

const STRATEGY_TYPES = ['strategy', 'debate']

/**
 * @param {object} scene             the game scene
 * @param {Array}  lessonQuestions   the lesson's own unscoped quiz questions (legacy fallback)
 * @param {?string} lessonGameType   the lesson's game_type, for scenes saved without one
 * @returns {{ flow: 'quiz'|'predict'|'team'|'caravan'|'strategy'|'skip', questions?: Array }}
 */
export function gameFlowFor (scene, lessonQuestions = [], lessonGameType = null) {
  const type = scene?.game_type || lessonGameType
  if (type === 'quiz') {
    const questions = scene.quiz_questions?.length ? scene.quiz_questions : (lessonQuestions || [])
    return questions.length ? { flow: 'quiz', questions } : { flow: 'skip' }
  }
  // A predict moment without a question has nothing to ask the class.
  if (type === 'predict') return { flow: String(scene.config?.predict?.question ?? '').trim() ? 'predict' : 'skip' }
  if (type === 'team') return { flow: scene.config?.team ? 'team' : 'skip' }
  // The caravan game runs on the teams' devices; the player skips it where no board can open one.
  if (type === 'caravan') return { flow: 'caravan' }
  return { flow: STRATEGY_TYPES.includes(type) ? 'strategy' : 'skip' }
}

/**
 * Whether the class will actually meet a predict moment, by the same rule the player uses to skip
 * one. The "Devices in class?" question at Start asked about an empty predict scene the player
 * then skipped (pair test round 4).
 */
export function playsPredict (scenes = [], lessonQuestions = [], lessonGameType = null) {
  return (scenes || []).some((s) => s?.kind === 'game' && gameFlowFor(s, lessonQuestions, lessonGameType).flow === 'predict')
}

const storageUrl = (path) => (path && !/^(\/|https?:)/.test(path) ? `/storage/${path}` : path)

/** A scene's flat picture: its own, or the last of its shots (the one the class saw last). */
const scenePicture = (scene) => storageUrl(
  scene?.image_url || scene?.image_path || (scene?.shots || []).map((s) => s?.image_url || s?.bg_url).filter(Boolean).at(-1) || null,
)

/**
 * The lesson picture a quiz card lies on: the quiz scene's own, else the last one the class saw, else
 * the cover, else the first still to come. Its place and year come along when the teacher shows them.
 *
 * @returns {?{url: string, place: string}}
 */
export function quizArtwork (scenes, index, coverUrl = null) {
  const before = scenes.slice(0, index + 1).reverse().find(scenePicture)
  const scene = before || (coverUrl ? null : scenes.slice(index + 1).find(scenePicture))
  if (!scene) return coverUrl ? { url: coverUrl, place: '' } : null
  return {
    url: scenePicture(scene),
    place: captionVisible(scene) ? [scene.location, scene.year].filter(Boolean).join(', ') : '',
  }
}
