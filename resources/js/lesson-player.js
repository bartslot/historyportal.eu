/**
 * lesson-player.js — Game loop engine for /lesson/{code}
 *
 * Phases:  LOADING → TITLE_SCREEN → INTRO → GAME_BRIEF → GAME_ACTIVE → TIME_UP
 * Special: INTEL_DROP overlays during GAME_ACTIVE and extends the timer.
 *
 * LLM script tags parsed from lesson.script:
 *   [position:bottom-right]  — move avatar to preset
 *   [position:left-centre]
 *   [position:middle]
 *   [position:right-centre]
 *   [game]                   — transition to GAME_BRIEF → GAME_ACTIVE
 *   [intel_drop]             — trigger INTEL_DROP mid-game
 */

import { watchDeckReserve } from './scene/deck-reserve.js'
import Alpine from 'alpinejs'
import QRCode from 'qrcode'
import { resolveAnchorTime, pickShotIndex } from './scene/shot-sync.js'
import { buildChapters, canSeek, reachedFurther, chapterTooltip, formatClock, formatMinutes, chapterProgress, pointInChapter, chapterCardFor, chapterCardHoldMs } from './scene/chapter-timeline.js'
import { createTelemetry } from './lesson-telemetry.js'
import { createPausableTimeout } from './pausable-clock.js'
import { whenStageReady } from './stage-hold.js'
import { hasAnimation, frameAt, applyFrameTo, cameraEnd, cameraDrives, openingCamera } from './anim/scene-animation.js'
import { sceneViews } from './map/map-prefetch.js'
import { voyageStart } from './voyage-opening.js'
import { journeyLeg, sailClip, storedSail } from './anim/sail-clip.js'
import { storedNarrationStart } from './anim/narration-start.js'
import { renderGallery } from './gallery-scene.js'
import { mountStage25d } from './scene/stage25d/mount.js'
import { isStage25d } from './scene/stage25d/config.js'
import { createStageSound, hasStageSound } from './scene/stage25d/sound.js'
import { stageAdvance, stageFloorMs } from './scene/stage-auto.js'
import { isTopAnchored, normalizeFit, PORTRAIT_TOP_CSS } from './scene/background-fit.js'
import { isClipartLayer, backdropLayers } from './scene/layer-filters.js'
import { attachLoop, setLoopsPaused } from './scene/picture-loop.js'
import { setYouTubePaused, YT_STATE } from './scene/youtube-control.js'
import { fitToPlate, plateAspect } from './scene/plate-box.js'
import { outgoingStages, hideFlatLayers } from './scene/stage-handoff.js'
import { sceneMode } from './scene/split-layout.js'
import { gameFlowFor, quizArtwork, playsPredict } from './scene/game-flow.js'
import { hasChoices, hasMeters, hasVoyage } from './scene/lesson-content.js'
import { isEnding, routeAfter, showLinkChoices } from './scene/scene-links.js'
import { singleSource, cropBox, cropPlates } from './scene/background-crop.js'
import { mountEmbedBg } from './scene/embed-bg.js'
import { sameOriginMediaUrl } from './media-url.js'
import { playSceneTransition } from './scene/animations.js'
import { applyPaperEdge, hasPaperEdge, maskContainedPicture, paperLook } from './scene/paper-edge.js'
import { readProgress, saveProgress, clearProgress, canResume, safeStorage } from './scene/progress-store.js'
import { crewText, readCrew, saveCrew, clearCrew, readBest, saveBest } from './scene/race.js'
import { silentWavUrl, sceneSeconds } from './silent-audio.js'

// Player chrome idle timing (Bart 2026-10-14: "auto hide when the mouse doesn't move after 1
// second"). Fade in fast, fade out slower: appearing answers the hand, leaving should not snap.
// The bands are where the top bar and the deck sit. Live knobs: Test tools → Settings → Player.
const CHROME_IDLE = { idleMs: 1000, fadeInMs: 150, fadeOutMs: 400, topBandPx: 88, bottomBandPx: 176 }

// How long the challenge clock owns the middle of the stage before it shrinks to the corner HUD.
const BIG_TIMER_MS = 5000
/** Seconds of picture before the narrator starts a scene (Bart 11-24: "it needs a good second"). */
const NARRATOR_LEAD_IN_MS = 1000
// Two minutes left turns the clock red. Otherwise the brand amber, as on the corner HUD: the same
// number in the same colour, whichever of the two places it is being read in.
const BIG_TIMER_RED_FROM_SECS = 120
const BIG_TIMER_DIGIT = (secs) =>
  `font-history text-[calc(var(--lp-stage-w,100vw)*0.2)] ${secs <= BIG_TIMER_RED_FROM_SECS ? 'text-error' : 'text-primary'}`
import { cueAt } from './scene/captions.js'
import { isAutoplayBlock, leaseAudio, releaseAudio, unlockAudio } from './unlocked-audio.js'
import { translatedCues } from './scene/caption-menu.js'
import { captionPanel } from './scene/caption-panel.js'
import { createBackgroundMusic } from './scene/background-music.js'
import { createMusicMixer, hasSceneMusic, resolveSceneMusic } from './scene/music-mixer.js'
import { Sfx } from './scene/sfx.js'
import { captionVisible } from './scene/SceneOverlay.js'
import { gradientCss } from './scene/background-gradient.js'
import { t } from './i18n.js'
import { PredictMoment, askDevices, predictSession, DEVICE_MODES } from './scene/PredictMoment.js'
import { askName, lessonHasQuiz } from './scene/ask-name.js'
import { mountBigCountdown } from './big-countdown.js'
import { startSceneIndex, mayAutoplay, canStartLesson } from './player-start.js'
import { mountTitlePoster as mountPoster, posterFit, episodeSize, posterVariants, variantFor, hasUpright } from './title-poster.js'
import { QR, qrOptions, layoutTitleQr, drawQrDebug, coverRect, pictureSize } from './title-qr.js'
import { placeExpectStrip } from './title-expect.js'
import { TOOLS as DRAW_TOOLS, COLOURS as DRAW_COLOURS, WIDTHS as DRAW_WIDTHS } from './editor/draw-options.js'
import { FIT, FIT_START, collisions, nextFit, artHits, calmScale, lettersBox, scaleBoxAbout, titlePieces } from './title-fit.js'
import { splitTitle, canLetter, fitLines } from './title-letters.js'

// The smallest a lettered series gets before it may take a third line (px).
const LETTERS_MIN_PX = 24

// The 3D avatar CHARACTER is retired — the narrator is a flat 2D portrait badge (player.blade.php).
// The 3D SKYBOX background stays an OPT-IN: a lesson with any scene_view:'skybox' scene lazy-loads
// the Three.js chunk (avatar-3d.js, via the dynamic import in _initBgScene) for the skybox; pure-2D
// lessons never download it. `this._usesSkybox` (set in init from the scenes) is that runtime switch.

// ── Avatar canvas position presets ───────────────────────────────────────────
// Each preset is a CSS class set applied to the #avatar-wrap element.
// The inner Three.js scene always fills the wrapper; we just move the wrapper.
const AVATAR_POSITIONS = {
  'bottom-right':  'absolute bottom-0 right-0 w-[calc(var(--lp-stage-w,100vw)*0.38)] max-w-[500px] translate-y-4',
  'left-centre':   'absolute top-1/2 left-0 w-[calc(var(--lp-stage-w,100vw)*0.32)] max-w-[420px] -translate-y-1/2',
  'middle':        'absolute top-1/2 left-1/2 w-[calc(var(--lp-stage-w,100vw)*0.32)] max-w-[420px] -translate-x-1/2 -translate-y-1/2',
  'right-centre':  'absolute top-1/2 right-0 w-[calc(var(--lp-stage-w,100vw)*0.32)] max-w-[420px] -translate-y-1/2',
}

const DEFAULT_POSITION = 'bottom-right'

// Longest a scene will wait for its layers to animate out. A layer may carry a 10s delay, and a
// class must not sit on a finished scene that long because one icon leaves late.
const MAX_EXIT_WAIT_MS = 4000

// ── Ken Burns helper ──────────────────────────────────────────────────────────
// Ken Burns: scale from 110% → 105% while panning corner-to-corner.
// Using CSS scale() + translate() so background-size stays 'cover' (no black bars).
// Each direction pair: start scale/position → end scale/position.
const KB_DIRECTIONS = [
  { fromScale: 1.10, fromX:  2, fromY:  2, toScale: 1.05, toX: -2, toY: -2 }, // top-right → bottom-left
  { fromScale: 1.10, fromX: -2, fromY:  2, toScale: 1.05, toX:  2, toY: -2 }, // top-left  → bottom-right
  { fromScale: 1.10, fromX:  2, fromY: -2, toScale: 1.05, toX: -2, toY:  2 }, // bottom-right → top-left
  { fromScale: 1.10, fromX: -2, fromY: -2, toScale: 1.05, toX:  2, toY:  2 }, // bottom-left  → top-right
  { fromScale: 1.10, fromX:  0, fromY:  2, toScale: 1.05, toX:  0, toY: -2 }, // top-centre  → bottom-centre
]

// Title screen only. A scene's background moves by its shot camera (scene/camera.js) or not at
// all: the old per-scene Ken Burns moved the picture but never the figures on it.
function pickKbDirection (index) {
  return KB_DIRECTIONS[index % KB_DIRECTIONS.length]
}

// ── Script tag parser ─────────────────────────────────────────────────────────
// Returns sorted array of { time: seconds, type, value }
function parseScriptTags (script, audioDuration) {
  if (!script || !audioDuration) return []

  const events = []
  // Strip tags and count plain chars to estimate timestamp
  const plainText = script.replace(/\[[^\]]+\]/g, '')
  const totalChars = plainText.length

  let charPos = 0
  const tokenRegex = /(\[[^\]]+\]|[^\[]+)/g
  let m

  while ((m = tokenRegex.exec(script)) !== null) {
    const token = m[1]
    if (token.startsWith('[')) {
      const inner = token.slice(1, -1)
      const estimatedTime = (charPos / totalChars) * audioDuration

      if (inner.startsWith('position:')) {
        events.push({ time: estimatedTime, type: 'position', value: inner.replace('position:', '') })
      } else if (inner === 'game') {
        events.push({ time: estimatedTime, type: 'game', value: null })
      } else if (inner === 'intel_drop') {
        events.push({ time: estimatedTime, type: 'intel_drop', value: null })
      }
    } else {
      charPos += token.replace(/\s+/g, '').length
    }
  }

  return events.sort((a, b) => a.time - b.time)
}

// ── Module-level Avatar3D instance ───────────────────────────────────────────
// Three.js objects contain non-configurable properties (modelViewMatrix etc.) that
// break when stored inside Alpine's reactive Proxy. Keep the instance here, outside
// Alpine's data object, and access it via closure.
let _bgInstance     = null   // background-only Avatar3DPlayer (skybox, no character)
let _bgCanvas       = null   // module-level ref so both Alpine instances share it
let _sceneQueue     = []   // [{kind, config, audio_url, script, image_url, alignment}] for scene-based playback
let _mapInstance    = null   // MapLibre map block instance (lives outside Alpine's proxy)
let _mapTimer       = null   // timed-mode auto-advance timer
let _mapShown       = false  // the map block is the scene on screen (it stays mounted, hidden, between map scenes)
let _mapLoading     = null   // the one mount in flight (preload or first map scene)
const MAP_NARRATION_BEAT_MS = 600  // a narrated map moves on this long after its narrator stops
/**
 * One voyage's scenes, and what its tiles are warmed for: the zooms its timeline cameras fly through,
 * and whether any leg dives in from space. Only THIS voyage's scenes: a lesson with Tasman's 1642 and
 * 1644 voyages pinned 1642's "Tonga" and "Golden Bay" onto legs 2 and 3 of the 1644 route.
 */
const voyageScenes = (voyage) => {
  const mine = _sceneQueue.filter(s => s.kind === 'voyage' && ((s.config || {}).voyage ?? voyage) === voyage)
  return {
    mine,
    views: mine.flatMap(s => (cameraDrives((s.config || {}).timeline) ? sceneViews(s.config || {}) : [])),
    intro: mine.some(s => !!(s.config || {}).intro),
  }
}
// The editable copy of a voyage. A lesson can hold several, so the per-voyage store is asked first;
// the older single copy is only good for its own id (voyage-tour.js checks that).
const voyageDef = (lesson, voyage) => lesson.game_config?.voyage_defs?.[voyage] || lesson.game_config?.voyage_def || null
// ONE map per lesson (Bart 11-24: "preloaded map per lesson, only the top changes. we don't do different
// styles so it doesn't make sense to reload tiles"). It mounts, hidden, as the lesson loads, and every map
// scene goes on it with showScene; between map scenes it is only hidden. These are a scene's map options.
const mapSceneOpts = (cfg = {}) => ({
  qid: cfg.qid || null,
  fit: cfg.fit || null,                 // 'labels' → frame the pins, not the polity
  year: cfg.year ?? 1600,
  annotations: cfg.annotations || [],   // read-only focus cities for students
  // A 3D lesson's map scene (LessonImporter): place names without a dot, a highlighted region,
  // a route and the writer's camera; its names show at once.
  labels: cfg.labels || [],
  revealLabels: Array.isArray(cfg.labels),
  region: cfg.region || null,
  route: cfg.route || null,
  camera: cfg.camera || null,
  timeline: cfg.timeline || null,       // a timeline camera: the scene opens on its first frame
  // Atlas place names + territory: off unless the teacher turned them on (Bart 10-26).
  showCities: cfg.show_cities === true,
  showBorders: cfg.show_borders === true,
  territory: cfg.territory || null,     // the linked territory's look (map/territory-look.js)
  interactive: cfg.playback_mode !== 'timed',
})
let _voyageInstance = null   // voyage tour instance (kind 'voyage'; outside Alpine's proxy)
const _voyageWarmed = new Set()   // voyages whose tiles were fetched ahead (_warmVoyageAhead)
// How far into a scene the next voyage's tiles start loading: after the scene's own pictures and voice.
const VOYAGE_WARM_DELAY_MS = 3000
let _galleryInstance = null  // gallery slideshow instance (kind 'gallery'; outside Alpine's proxy)
const FURTHEST_STEP_SECONDS = 0.5  // how far narration runs before the chapter bar's furthest point moves
let _autoAdvanceRaf = null    // voyage auto-advance progress loop
let _stageGo = false          // a stop panel closed itself: the stage countdown moves on once the voice is done
let _music          = null   // BackgroundMusic bed (owns its own Audio elements; outside Alpine's proxy)
let _film          = null   // the video scene's YouTube controller (outside Alpine's proxy: compared by identity)
let _ambience       = null   // the scenes' ambience beds (SceneAmbience): a second MusicMixer, beside the music
let _primed         = { music: null, ambience: null }   // mixers whose AudioContext the Start click started (_unlockSound)
let _initDone       = false  // guard: prevent double-init from Vite HMR / Alpine re-mount
let _parallax       = null   // live ParallaxScene instance (layered bg+hero shot, E3b)
let _split          = null   // live SplitStage: a split scene's two comic panels
let _splitMod       = null
let _parallaxMod    = null   // cached ./scene/ParallaxScene.js module (lazy-loaded once)
let _diorama        = null   // live DioramaStage (a scene with config.diorama)
let _dioramaMod     = null   // cached ./scene/diorama/DioramaStage.js module
let _stage25d       = null   // live Babylon 2.5D stage (a scene of kind stage25d), mounted lazily
const _stageSound   = createStageSound()   // the stage scenes' beds + sfx; its AudioContext waits for startLesson's click
if (typeof window !== 'undefined') window.__stageSound = _stageSound   // tests and the dev panel read engine.state() / engine.log
if (typeof window !== 'undefined') window.__ambience = () => _ambience   // tests read the ambience mixer's voices
// The editor's title-screen miniatures (?title_preview=1): they only ever show the title, so they fetch no narration.
const TITLE_PREVIEW = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('title_preview') === '1'
// How many narrated scenes ahead the player fetches into the HTTP cache (_warmNarration).
const WARM_AHEAD = 3

// ── Alpine component ──────────────────────────────────────────────────────────
// Alpine is imported directly (no Livewire on this page) — register before start()
Alpine.data('lessonGame', (lesson) => ({
    // ── State ──────────────────────────────────────────────────────────
    phase:  'LOADING',          // LOADING | TITLE_SCREEN | WELCOME_VIDEO | INTRO | GAME_BRIEF | GAME_ACTIVE | TIME_UP | INTEL_DROP | ENDED
    canResumeAfterGame: false,  // shows the "Continue the lesson" button on the TIME_UP screen
    lesson: lesson,             // exposed to templates (title screen meta, etc.)
    prevPhase: null,            // phase before INTEL_DROP, to return to
    // The lesson sails (holds a voyage scene, whatever it was created as): one persistent map
    // across its legs, voyage navigation on the deck, A/B keys. Content decides (lesson-content.js).
    _sails: hasVoyage(lesson),

    /** The title's series (before ": ") and episode (after it). */
    get titleSplit () { return splitTitle(this.lesson.title) },

    /** The lettered title (ComicRoma) is drawn: chosen, and every series character is in the font. */
    get titleLettered () { return this.lesson.title_style === 'letters' && canLetter(this.lesson.title) },
    /** The title in ComicAmerica (brand-kit.css .lp-comic-america): the teacher's pick, never a default. */
    get titleComicAmerica () { return this.lesson.title_style === 'comic-america' },

    // Can the lesson start yet? Narration is still being made for a fresh lesson, but a scene that
    // carries itself — a map, a voyage leg, a gallery, a film — needs no audio to be playable.
    get canStart () { return canStartLesson(lesson) },

    // Location/Year overlay

    // Countdown timer
    timerSeconds:       0,
    timerDisplay:       '10:00',
    _bigTimer:          null,   // handle from big-countdown.js while the clock is centre-stage
    _timerInterval:     null,
    _gameDurationSecs:  600,    // 10 min default; overridden by strategy_game.duration_minutes

    // Intel drop
    intelDropMessage: '',

    // Audio controls
    audioPlaying: false,
    soundBlocked: false,   // the browser refused the narration without a click: show "Tap for sound" (unblockSound)
    audioMuted: false,
    volumeLevel: 1.0,  // narration volume (0..1) — the deck's slider; survives scene changes
    playbackPaused: false,  // student paused the stage (narration AND any scene animation)
    _momentActive: false,   // a power-meter moment is up (the caption steps aside for its panel)
    // The big centre play/pause glyph. It answers a press — it is not a state light. It used to
    // show whenever nothing happened to be playing, which on an interactive scene (a voyage
    // landfall waiting for the class) meant a 96px triangle parked over the map for as long as
    // anyone looked at it. Now: it flashes when the student presses play or pause, it stays up
    // while the lesson is actually paused, and while playing it rides with the idling chrome.
    playbackGlyph: false,
    // Player chrome idles the way Netflix and YouTube do: any pointer move, tap or key wakes it,
    // and while the lesson plays it fades away again after CHROME_IDLE.idleMs of stillness — the
    // cursor with it. It stays while the pointer rests on the top/bottom edge bands (that is where
    // the controls are), while keyboard focus is inside them, and while a menu is open. Paused,
    // waiting on the class, or reading: never hidden by idleness. See `chromeHidden`.
    chromeAwake: false,
    zoneHover: false,       // a mouse resting over the top or bottom band, where the controls live
    chromeFocus: false,     // keyboard focus is inside the player chrome
    chromeIdleMs: CHROME_IDLE.idleMs,
    chromeFadeInMs: CHROME_IDLE.fadeInMs,
    chromeFadeOutMs: CHROME_IDLE.fadeOutMs,
    _chromeTimer: null,
    readingOverlay: false,  // a gallery/reading surface owns the screen → the player shows no chrome
    // The stage-wide shade that darkens every backdrop (a painting or photo reads as a lit screen
    // without it). Line art is ink on white paper: shaded, it turns a flat grey while the figures
    // above the shade stay white and look pasted on. A scene opts out with config.backdrop_shade=false.
    backdropShade: true,
    // The bottom-left chapter line. A voyage leg reports its own place + date (they change as the
    // ship sails); everything else falls back to the scene's chapter name and year.
    infoPlace: '',
    infoDate: '',
    infoAtTop: false,
    sceneCaption: null,     // { place, year } when this scene opted into the caption, else null       // teacher chose the top date chip instead of the bottom line

    // Subtitles — the narration written along the bottom while it is spoken. The teacher sets
    // the starting state per lesson; a student toggling it (C) is remembered for this browser,
    // because someone who needs captions needs them in every lesson, not just this one.
    captionsOn:        false,
    // The title screen's join QR found no free spot (or is hidden, or this is a phone): the lesson
    // code then stands in the meta row instead, so the code is always on screen.
    titleCodeInMeta:   false,
    // The banner's white "what you can expect" strip (poster.json expect slot). Off: its lines live in
    // "About this lesson" below the fold. The strip code stays, so this one flag brings it back.
    titleStrip:        false,
    // How the title screen gave way so nothing overlaps (resources/js/title-fit.js); reset on a resize.
    titleFit:          { ...FIT_START },
    // The top row stands on the white expect strip: the logo turns dark and, on a slim strip, fits it.
    titleChromeOnStrip: false,
    titleLogoH:        0,
    captionText:       '',
    _cues:             [],
    // The Audio & Subtitles panel and the subtitle language (scene/caption-panel.js).
    ...captionPanel(lesson),

    // Chapters (Spotify-style bar + list): a run of scenes with one chapter name, quizzes and cards
    // joining the chapter before them (one per scene in a lesson without names). See
    // scene/chapter-timeline.js. A student jumps back anywhere they have been, never past `furthest`.
    chapters:          [],   // [{index, last, key, name, type, seconds, estimated, start, afterEstimate, parts}]
    // The chapter card: the chapter's name and year over the stage as playback enters a new chapter.
    chapterCard:       null, // { name, year } — kept after it fades so the text does not vanish mid-fade
    chapterCardOn:     false,
    furthest:          { index: 0, time: 0 },
    // Played on a pupil's own device (the join QR opens ?play=solo): no teams, and where they got
    // to is kept in this browser so they can stop and carry on (scene/progress-store.js).
    playSolo:          new URLSearchParams(window.location.search).get('play') === 'solo',
    // The board's answer to "Devices in class?" (scene/PredictMoment.js DEVICE_MODES), per start.
    devicesMode:       'paper',
    _devicesChosen:    false,
    _playerName:       '',     // solo: the name asked for before the lesson opens, used by every quiz
    _classroomId:      null,
    _pendingDebrief:   null,  // { index, scene, predictions }: the debrief after the consequence scene
    debriefOpen:       false, // a predict debrief owns the stage on a story scene (no deck over its buttons)
    resumable:         null,  // saved progress worth offering "continue" for, else null
    _done:             [],    // scene ids whose power-meter moment has played (never replayed)
    // Who crews the Heemskerck and the Zeehaen after a harbour race, for this run only (race.js).
    _crew:             readCrew(safeStorage('sessionStorage'), lesson.lesson_code),
    currentIsGame:     false, // current scene is a quiz/game → hide the chapter bar
    sceneProgress:     0,    // 0-1 through the current chapter's audio
    chaptersOpen:      false,
    // Drawing over the lesson in class (editor/draw-layer.js): the teacher's own marks, never saved
    drawing:           false,
    drawTool:          'pen',
    drawColour:        DRAW_COLOURS[0],
    drawWidth:         DRAW_WIDTHS[1],
    drawPicked:        false,
    drawTools:         DRAW_TOOLS,
    drawColours:       DRAW_COLOURS,
    drawWidths:        DRAW_WIDTHS,
    estimatedMinutes:  lesson.estimated_minutes ? formatMinutes(lesson.estimated_minutes * 60) : '',
    _quizRuns:         new Map(),  // queue index -> a finished quiz run, reopened read-only on return
    _pendingSeek:      0,          // seconds into the scene goToChapter is about to play (a click mid-segment)
    _seekOnStart:      0,          // …handed to that scene's narration, and dropped with the scene

    // Map block
    showMapContinue: false,  // stage slide waiting on the student (interactive map, gallery, video, landfall)
    autoAdvanceProgress: 0,  // 0..1 — voyage auto-advance progress line at the arrival

    // Internals
    _tel:               { log: () => {}, flush: () => {} }, // replaced in init(); stub keeps HMR re-mounts safe
    _audio:             null,
    _intelAudio:        null,   // intel-drop sfx — tracked so teardown can stop it
    _kbHandler:         null,   // keydown listener ref — removed on destroy()
    _navStop:           null,   // pagehide / livewire:navigating handler ref
    _scriptEvents:      [],
    _lastEventIndex:    0,
    _kbInterval:        null,
    _kbIndex:           0,
    _kbImages:          [],
    _usesSkybox:        false,  // true when any scene opts into scene_view:'skybox' → lazy-load 3D skybox
    _bgLayerA:          null,
    _bgLayerB:          null,
    _bgActive:          'A',
    _bgFadeDuration:    1000,   // ms
    _bgSlideMin:        8000,
    _bgSlideMax:        12000,
    _avatarWrap:        null,
    _currentPosition:   DEFAULT_POSITION,

    // ── Lifecycle ──────────────────────────────────────────────────────
    async init () {
      // Guard: Vite HMR re-registers Alpine.data which can trigger a second init()
      // on the same page load. Skip if already running.
      if (_initDone) return
      _initDone = true

      // Anonymous engagement telemetry (Phase 0 experiment) — per-page-load session id, no
      // identity, batched delivery. An inert stub when there is no lesson code, so every
      // call site below can log unconditionally. See resources/js/lesson-telemetry.js.
      this._tel = createTelemetry(lesson.lesson_code)
      if (this.playSolo) {
        const saved = readProgress(safeStorage('localStorage'), lesson.lesson_code)
        this.resumable = canResume(saved) ? saved : null
      }

      // Normalise OUR media URLs to the page origin so a localhost vs 127.0.0.1 mismatch doesn't
      // block audio. Anything on another host — a CDN-hosted cover, say — is left alone: rewriting
      // its origin turned https://res.cloudinary.com/<cloud>/… into a 404 on our own domain.
      const fixUrl = (u) => sameOriginMediaUrl(u, window.location.origin)
      if (lesson.audio_url)    lesson.audio_url    = fixUrl(lesson.audio_url)
      if (lesson.visemes_url)  lesson.visemes_url  = fixUrl(lesson.visemes_url)
      if (lesson.cover_image_url) lesson.cover_image_url = fixUrl(lesson.cover_image_url)
      lesson.scenes?.forEach(s => { s.audio_url = fixUrl(s.audio_url); s.image_url = fixUrl(s.image_url) })
      lesson.scene_images?.forEach(s => { s.url = fixUrl(s.url) })
      lesson.slideshow_images?.forEach(s => { s.url = fixUrl(s.url) })

      // The comic title poster in the view's orientation: a phone held upright gets the candidate's
      // portrait.json (Bart's upright Tasman poster) or, for a painted one, an upright layout of its
      // own assets (title-upright.js); anything else the landscape one. Re-chosen when the view
      // turns; the title screen remounts it then. The teacher's own picture centres on its subject.
      const ownPicture = lesson.title_bg_url && lesson.title_poster?.layers?.some(l => l.url === lesson.title_bg_url)
      this._posters = posterVariants(lesson.title_poster, ownPicture ? lesson.title_keep_clear ?? null : null)
      this._posterUpright = innerHeight > innerWidth && hasUpright(this._posters)
      lesson.title_poster = variantFor(this._posters, innerWidth, innerHeight)
      addEventListener('resize', () => {
        const upright = innerHeight > innerWidth && hasUpright(this._posters)
        if (upright === this._posterUpright) return
        this._posterUpright = upright
        this.lesson.title_poster = variantFor(this._posters, innerWidth, innerHeight)
        // The title screen mounted the other variant; build this one in its place.
        this.$nextTick(() => {
          const host = document.querySelector('[data-poster-stage]')?.parentElement
          if (host) this.mountTitlePoster(host)
        })
      })

      // Subtitles start where the teacher set them for this lesson — unless this browser has
      // already made its own choice, which wins: a pupil who needs captions should not have to
      // switch them back on in every lesson.
      const remembered = (() => { try { return localStorage.getItem('lp:captions') } catch (_) { return null } })()
      this.captionsOn = remembered === null ? !!lesson.subtitles : remembered === '1'
      this._initCaptionLanguage()

      // The quiz's right-answer chime obeys the deck from the first question, and is fetched now
      // so the first correct answer isn't waiting on a download.
      this._syncSoundLevels()
      Sfx.preload('correct')

      // Build image list: cover first, then slideshow images, then scene renders as fallback
      const coverImg    = lesson.cover_image_url ? [{ url: lesson.cover_image_url }] : []
      const slideshowImgs = lesson.slideshow_images ?? []
      const sceneImgs   = (slideshowImgs.length === 0) ? (lesson.scene_images ?? []) : []
      // The 3D skybox is opt-in per scene; if ANY scene uses it the lesson lazy-loads the
      // Three.js skybox engine (see _initBgScene). Pure-2D lessons never touch Three.js.
      this._usesSkybox = (lesson.scenes ?? []).some(s => s.scene_view === 'skybox')
      // For pure-2D lessons, fold each scene's panorama into the Ken-Burns slideshow so a
      // would-be skybox image still shows flat. Skybox lessons render those in 3D instead.
      const scenePanoramas = this._usesSkybox
        ? []
        : (lesson.scenes ?? [])
            .map(s => s.skybox_image_path || s.image_url)
            .filter(Boolean)
            .map(url => ({ url }))
      this._kbImages    = [...coverImg, ...slideshowImgs, ...sceneImgs, ...scenePanoramas]

      // Voyage/gallery lessons keep their imagery inside scene configs (gallery
      // slides), not on the lesson/scene rows — without this fallback their title
      // screen sits on a bare navy background.
      if (this._kbImages.length === 0) {
        const seen = new Set()
        this._kbImages = (lesson.scenes ?? [])
          .flatMap(s => s.config?.images ?? [])
          .filter(img => img?.url && !seen.has(img.url) && seen.add(img.url))
          .map(img => ({ url: img.url }))
      }

      this._buildBackgroundLayer()
      this._buildAvatarWrapper()

      // Start Ken Burns immediately for title screen — faster interval (4-7s) for drama
      if (this._kbImages.length > 0) {
        if (this._kbImages.length > 1) {
          this._bgSlideMin = 6000
          this._bgSlideMax = 6000
        }
        this._showBgImage(this._kbImages[0], 'A')
        // Also run for a SINGLE image. The drift is one CSS transition, so it ends after
        // _bgSlideMax and then sits perfectly still — which is what a lesson with one cover (every
        // voyage lesson) showed: twelve seconds of movement and then a frozen title screen. The
        // interval re-triggers the same drift instead of leaving it parked at its end frame.
        this._startKenBurns()
      }

      // Fire bg (skybox) init in background — should be ready by play time, but do
      // NOT block startLesson on it (Three.js chunk load has no timeout and can hang).
      this._initBgScene() // fire-and-forget

      // Only audio metadata is strictly required before lesson can start
      this._assetsReady = this._loadAudio()

      // Pick + preload the welcome video (full vs lite) while the title screen is up,
      // so it plays instantly on "Start lesson".
      if (lesson.narrator_welcome_url && this.$refs.welcomeVideo) {
        this.$refs.welcomeVideo.src = this._welcomeSrc()
      }

      this.phase = 'TITLE_SCREEN'

      // Render QR code into the canvas element
      this._renderQr()

      // Embedded autoplay (wizard "Play" preview): skip the title screen and play straight through,
      // optionally starting at a given scene index. Voyage lessons have no narration audio, so
      // starting without a click gesture is safe.
      try {
        const params = new URLSearchParams(window.location.search)
        this._embed = params.get('embed') === '1'
        // ?scene_id= (the editor's Play: a scene id) or ?scene= (an index); see player-start.js.
        this._startSceneIndex = startSceneIndex(lesson.scenes, params)
        // Autoplay only when a human actually asked for it in THIS visit.
        //
        // The wizard's Preview step embeds this player with autoplay=1, which is right when the
        // teacher clicks through to it — and wrong on a reload. A tab left parked on Preview
        // started narrating out loud every time it was refreshed, from a hidden iframe, with
        // nothing on screen to say where the voice was coming from.
        //
        // hasBeenActive is false on a cold load and true once the page has been clicked or typed
        // in, which is exactly the distinction. Browsers without it (Safari) keep the old
        // behaviour; their own autoplay policy is stricter anyway.
        // The editor's Play is a click in the page AROUND this frame: that counts too (mayAutoplay).
        if (params.get('autoplay') === '1') {
          if (mayAutoplay(window)) {
            setTimeout(() => { if (this.phase === 'TITLE_SCREEN') this.startLesson() }, 300)
          }
        }
      } catch (_) { /* no params */ }

      // A lesson that opens on a voyage loads its map behind the title screen.
      this._prewarmVoyage()

      // Attach keyboard listeners for audio controls
      this._attachKeyboardListeners()
      this._attachStagePause()
      this._registerChromeTuner()

      // new Audio() objects play independently of the DOM, so without explicit
      // teardown the narration keeps playing after the user leaves the page —
      // including the app's wire:navigate SPA transitions. Stop it on the way out.
      this._navStop = () => {
        // Exit telemetry BEFORE audio teardown, while position is still readable. Fires on
        // tab close, navigation and SPA transitions; skipped after a normal completion.
        if (this.phase !== 'ENDED') {
          this._tel.log('lesson_exited', {
            sceneIndex: this._sceneIndex,
            sceneId: _sceneQueue[this._sceneIndex]?.id,
            position: this._audio?.currentTime,
          })
        }
        this._tel.flush(true)
        this._stopAllAudio()
      }
      window.addEventListener('pagehide', this._navStop)
      document.addEventListener('livewire:navigating', this._navStop)

      // A landfall gallery (and any future reading surface) announces itself so the player can
      // clear its chrome out of the reader's way. See setReadingOverlayOpen in voyage-tour.js.
      this._readingOverlayHandler = (e) => { this.readingOverlay = !!e.detail?.open }
      window.addEventListener('lesson:reading-overlay', this._readingOverlayHandler)

      // A game overlay (quiz, team game, power meter) ends above the deck, so the deck never covers
      // a game's own buttons. One rule for every game: the gap is --lp-deck-reserve, measured here,
      // and app.css applies it while #lesson-game-overlay has content.
      this._deckReserve = watchDeckReserve(document.getElementById('lesson-game-overlay'), document.querySelector('[data-player-chrome="bottom"]'))

      // A voyage leg owns the place and date on the chapter line while it sails. See publishInfo
      // in voyage-tour.js — the tour reports, the player is the only one that draws.
      this._chapterInfoHandler = (e) => {
        this.infoPlace = e.detail?.place || ''
        this.infoDate = e.detail?.date || ''
        this.infoAtTop = !!e.detail?.atTop
      }
      window.addEventListener('lesson:chapter-info', this._chapterInfoHandler)
    },

    _renderQr () {
      // A pupil who scans this plays the lesson themselves, on their own device.
      const url = `${window.location.origin}/lesson/${lesson.lesson_code}?play=solo`
      // Dark on the white plate (brand ink), drawn at twice the full size so every smaller size stays crisp.
      const ink = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-ink').trim() || undefined
      const opts = (width) => qrOptions(width, ink)

      const small = document.getElementById('title-qr-canvas')
      if (small) QRCode.toCanvas(small, url, opts(QR.sizes[0] * 2)).catch(() => {}).finally(() => this.relayoutTitle())
      else this.relayoutTitle()

      const large = document.getElementById('qr-modal-canvas')
      if (large) QRCode.toCanvas(large, url, opts(320)).catch(() => {})
    },

    // ── Title screen "Start lesson" button ─────────────────────────────
    /** Solo: carry on from where this device stopped. */
    resumeLesson () {
      const p = this.resumable
      if (!p) return this.startLesson()
      this._startSceneIndex = p.index
      this._pendingSeek = p.time
      this.furthest = { index: p.index, time: p.time }
      this._done = [...p.done]
      this._resuming = true
      return this.startLesson()
    },

    _saveProgress () {
      if (!this.playSolo) return
      saveProgress(safeStorage('localStorage'), lesson.lesson_code, { index: this.furthest.index, time: this.furthest.time, done: this._done })
    },

    async startLesson () {
      // On the board, the first Start asks "Devices in class?" (a predict moment needs to know).
      if (this._needsDevicesChoice()) { this._chooseDevices(); return }
      // A pupil on their own device gives their name first, so every quiz goes on one class board.
      if (this._needsName()) { this._askName(); return }
      this._tel.log('lesson_started')
      // Solo "Start lesson" with progress saved = start over: what this device remembered goes.
      if (this.playSolo && !this._resuming) clearProgress(safeStorage('localStorage'), lesson.lesson_code)
      // A fresh start is a fresh run: last run's crews do not sail again until this class races.
      if (!this._resuming) { clearCrew(safeStorage('sessionStorage'), lesson.lesson_code); this._crew = {} }
      this._resuming = false
      this.resumable = null
      // Locked-mode (best effort): go fullscreen on the user's play gesture so tab/app
      // switching takes deliberate effort. Not supported on iPhone Safari — never block.
      // Skip when embedded (the wizard preview iframe) — no gesture, and fullscreen would be wrong.
      if (!this._embed) document.documentElement.requestFullscreen?.().catch(() => {})
      // Unlock browser audio NOW — must happen synchronously before any await breaks the gesture chain
      this._unlockSound()
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (AudioCtx) { const ctx = new AudioCtx(); ctx.resume(); ctx.close() }
      } catch (_) {}
      // The 3D scenes' sound plan gets its one AudioContext here, inside the click (autoplay rules).
      if (lesson.scenes?.some(hasStageSound)) _stageSound.unlock(this.audioMuted ? 0 : this.volumeLevel)

      // Narrator welcome video plays once, full-screen, before the first block. It runs
      // synchronously off this click gesture (so it keeps its sound), while lesson assets
      // keep preloading in the background. _endWelcomeVideo() advances into playback.
      if (lesson.narrator_welcome_url && !this._welcomePlayed) {
        this._welcomePlayed = true
        this.phase = 'WELCOME_VIDEO'
        // Play synchronously within the click gesture so autoplay-with-sound is allowed.
        // The overlay (x-show) becomes visible on Alpine's reactive flush a tick later.
        this._playWelcomeVideo()
        return
      }

      this._enterPlayback()
    },

    // ── Narrator welcome video ─────────────────────────────────────────
    _welcomePlayed: false,

    // Choose full vs lite source. Network Information API (Chrome/Android/Edge) is
    // authoritative when present; iOS Safari lacks it, so phones fall back to lite
    // (the clip renders ~390px wide there — the 480px lite file is plenty).
    _welcomeSrc () {
      const full = lesson.narrator_welcome_url
      const lite = lesson.narrator_welcome_lite_url
      if (!lite) return full

      const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection
      if (c) {
        if (c.saveData) return lite
        if (['slow-2g', '2g', '3g'].includes(c.effectiveType)) return lite
        return full // 4g / wifi
      }

      // No connection API → can't detect cellular. Default phones to lite, desktops to full.
      const isPhone = /iPhone|Android.*Mobile/i.test(navigator.userAgent)
        || Math.min(window.innerWidth, window.innerHeight) <= 480
      return isPhone ? lite : full
    },

    _playWelcomeVideo () {
      const v = this.$refs.welcomeVideo
      if (!v) { this._enterPlayback(); return }
      if (!v.getAttribute('src')) v.src = this._welcomeSrc() // safety: ensure a source



      // Advance to the first block when the intro ends (or fails) — only once.
      v.addEventListener('ended', () => this._endWelcomeVideo(), { once: true })
      v.addEventListener('error', () => this._endWelcomeVideo(), { once: true })

      try { v.currentTime = 0 } catch (_) {}
      v.play().catch(e => {
        // Autoplay-with-sound blocked despite the gesture — don't strand the student.
        console.warn('lesson-player: welcome video autoplay blocked', e)
        this._endWelcomeVideo()
      })
    },

    _endWelcomeVideo () {
      if (this.phase !== 'WELCOME_VIDEO') return // guard against double-fire (ended + skip)
      const v = this.$refs.welcomeVideo
      try { if (v) { v.pause(); v.removeAttribute('src'); v.load() } } catch (_) {}
      this._enterPlayback()
    },

    // ── Load assets, then start the first block ────────────────────────
    async _enterPlayback () {
      this.phase = 'LOADING'
      try {
        await Promise.race([
          this._assetsReady,
          new Promise((_, rej) => setTimeout(() => rej(new Error('_assetsReady timeout after 15s')), 15000))
        ])
      } catch (e) {
        console.warn('lesson-player: assets load error (starting anyway):', e?.message)
      }

      // Skybox lessons: the 3D canvas takes over — stop Ken Burns and reveal the skybox.
      // Pure-2D lessons keep the Ken-Burns slideshow running the whole lesson (each scene's
      // image is fed into it by _playScene).
      if (this._usesSkybox) {
        clearInterval(this._kbInterval)
        this._kbInterval = null
        this._showBgScene()
      }

      // Decision points: lazy-load the branch engine once for any lesson that has them. The class taps an
      // option and only that option plays. Class meters are an add-on: with none, there is no meter bar,
      // no game over and no closing summary, just the choice.
      if (hasChoices(lesson) && !this._storyGame) {
        try {
          const { StoryGameEngine } = await import('./scene/StoryGameEngine.js')
          const host = document.createElement('div')
          host.id = 'story-game-overlay'
          host.className = 'absolute inset-0 z-40 pointer-events-none'
          document.getElementById('lesson-stage')?.appendChild(host)
          this._storyGame = new StoryGameEngine(host, {
            meters: hasMeters(lesson) ? lesson.game_config.meters : [],
            failThreshold: lesson.game_config?.fail_threshold ?? 0,
            scenes: _sceneQueue,
            onAdvanceTo: (i) => { this._sceneIndex = i; this._playScene(i) },
            onOverrideContinue: () => this._advanceScene(this._sceneIndex),
          })
        } catch (e) { console.warn('lesson-player: story game engine failed to load', e) }
      }

      // The music bed starts with the lesson, not with the title screen: the student pressed Play
      // a moment ago, so the browser will let it make a sound. It is created here rather than in
      // init() so a lesson opened and never started never downloads a track.
      this._startBackgroundMusic()
      this._startAmbience()

      this.phase = 'INTRO'
      this._playIntro()
    },

    // ── Background music ───────────────────────────────────────────────
    // A per-lesson choice by the teacher. The bed shuffles and crossfades on its own; all this
    // has to do is hand it the student's volume and stop it when the lesson does.
    _startBackgroundMusic () {
      if (_music) return
      // Music the teacher set per scene wins; otherwise the lesson-wide shuffled bed (if switched on).
      _music = hasSceneMusic(lesson.scenes)
        ? (_primed.music ?? createMusicMixer(lesson.music_tracks || {}))
        : createBackgroundMusic(lesson.background_music)
      _primed.music = null
      if (!_music) return
      _music.setMuted(this.audioMuted)
      _music.setVolume(this.volumeLevel)
      _music.start()
    },

    // Wind, waves, a bazaar under each scene. Started with the lesson whether or not music plays.
    _startAmbience () {
      if (_ambience || !lesson.scenes?.some(s => s?.ambience)) return
      _ambience = _primed.ambience ?? createMusicMixer(lesson.music_tracks || {})
      _primed.ambience = null
      _ambience.setMuted(this.audioMuted)
      _ambience.setVolume(this.volumeLevel)
      _ambience.start()
    },

    /**
     * Inside the class's click (startLesson, Tap for sound): everything that will make a sound later
     * gets its permission now. Safari unlocks one <audio> element or AudioContext at a time, and only
     * in a click; Chrome remembers the click for the whole page. See unlocked-audio.js.
     */
    _unlockSound () {
      try {
        unlockAudio()
        if (!_music && hasSceneMusic(lesson.scenes)) {
          _primed.music ??= createMusicMixer(lesson.music_tracks || {})
          _primed.music.prime()
        }
        if (!_ambience && lesson.scenes?.some(s => s?.ambience)) {
          _primed.ambience ??= createMusicMixer(lesson.music_tracks || {})
          _primed.ambience.prime()
        }
      } catch (e) { console.warn('lesson-player: could not unlock sound', e) }
    },

    /** "Tap for sound": the browser refused to start the narration without a click. This is the click. */
    unblockSound () {
      this.soundBlocked = false
      this._unlockSound()
      if (lesson.scenes?.some(hasStageSound)) { _stageSound.unlock(this.audioMuted ? 0 : this.volumeLevel); _stageSound.resume() }
      if (!this._filmHoldsSound) { _music?.resume?.(); _ambience?.resume?.() }
      if (!this.playbackPaused) this._audio?.play().catch(e => console.warn('lesson-player: still blocked', e))
    },

    // ── Background / Ken Burns ─────────────────────────────────────────
    _buildBackgroundLayer () {
      const bg = document.getElementById('background-layer')
      if (!bg) return

      // bg-no-repeat: a 'Whole image' (contain) picture is smaller than the stage on one side, and
      // without it the browser tiled it above and below (Bart saw pictures repeat vertically).
      // Layer A
      const a = document.createElement('div')
      a.className = 'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity ease-in-out overflow-hidden'
      a.style.transitionDuration = `${this._bgFadeDuration}ms`
      a.style.opacity = '1'
      bg.appendChild(a)
      this._bgLayerA = a

      // Layer B
      const b = document.createElement('div')
      b.className = 'absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity ease-in-out overflow-hidden'
      b.style.transitionDuration = `${this._bgFadeDuration}ms`
      b.style.opacity = '0'
      bg.appendChild(b)
      this._bgLayerB = b
    },

    // Longest a scene will wait for its layers to animate out before moving on.
    _exitTimer: null,

    _embedBg: null,   // mounted Sketchfab-3D / video background (see scene/embed-bg.js)

    _filmTick: null,
    _filmHoldsSound: false,   // a video scene is on: the music and ambience wait for it
    filmPlaying: false,       // the video scene's film is running: the chrome idles away as on YouTube

    _hideEmbedBg () {
      if (this._embedBg) { this._embedBg.destroy(); this._embedBg = null }
      _film = null
      this.filmPlaying = false
      clearInterval(this._filmTick); this._filmTick = null
    },

    // A Sketchfab 3D model or a video (YouTube/Vimeo/…) as the full-bleed scene background.
    // A YouTube video is driven by the lesson's transport (scene/youtube-control.js): our play/pause,
    // the chapter bar, mute and volume. In a video scene it is the film and has its sound; behind
    // any other scene it is a muted moving picture that only follows play/pause.
    _showEmbedBg (embed, { film = false } = {}) {
      const bg = document.getElementById('background-layer')
      if (!bg) return
      this._hideEmbedBg()
      const epoch = this._playEpoch
      const mounted = mountEmbedBg(bg, embed, {
        lessonControl: film
          ? { onReady: (h) => this._filmReady(h, embed, epoch), onState: (state) => this._filmState(state, epoch) }
          : {},
      })
      this._embedBg = mounted
      // Kept off `this`: Alpine would hand back a proxy, and onReady compares the raw controller.
      if (film && mounted?.video) _film = mounted.video
    },

    _filmReady (h, embed, epoch) {
      if (epoch !== this._playEpoch || h !== _film) return
      h.setSound({ level: this.volumeLevel, muted: this.audioMuted })
      h.setCaptions(this.captionsOn, this.captionLang)
      // A film set not to autoplay waits for the class: the big play glyph is the way in.
      if (embed.autoplay === false && !this.playbackPaused) this.setPlaybackPaused(true)
      else if (!this.playbackPaused) h.play()   // unmuted from here on: the lesson's click allows it
      clearInterval(this._filmTick)
      this._filmTick = setInterval(() => {
        if (_film === h) this.sceneProgress = h.progress()
      }, 250)
    },

    // The film stopped by itself (the browser refused sound without a click, or it reached its end
    // while the lesson thinks it is playing): show the play glyph so one press starts it again.
    _filmState (state, epoch) {
      if (epoch !== this._playEpoch || !_film) return
      this.filmPlaying = state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING
      if (state === YT_STATE.PAUSED && !this.playbackPaused) this.setPlaybackPaused(true)
      if (state === YT_STATE.ENDED) this.sceneProgress = 1
    },

    /** A film's own sound replaces the music bed and the ambience for as long as it is on stage. */
    _holdSoundForFilm (on) {
      if (on === this._filmHoldsSound) return
      this._filmHoldsSound = on
      if (on) { _music?.pause(); _ambience?.pause() }
      else if (!this.playbackPaused) { _music?.resume(); _ambience?.resume() }
    },

    // `still`: a lesson scene. Only the title screen drifts; a scene moves by its shot camera.
    _showBgImage (img, layer, { still = false } = {}) {
      const el = layer === 'A' ? this._bgLayerA : this._bgLayerB
      if (!el || !img?.url) return

      const fit = normalizeFit(this._bgFit)

      el.style.backgroundImage = `url(${img.url})`
      el.style.backgroundSize  = fit
      el.style.backgroundColor = ''
      maskContainedPicture(el, img.url, fit === 'contain' && !!this._paperEdge)
      // A timeline crop from the scene before (background-crop.js cropBox) does not carry over.
      el.style.scale = ''
      el.style.filter = ''

      // Crop anchor. Centre unless the scene is explicitly marked as having a face up top, in
      // which case the crop starts 20% down — the face, with a little headroom. (Same anchor the
      // wizard's 3D stage uses via PORTRAIT_TOP_BIAS, so both crop identically.)
      const anchor = (w, h) => {
        el.style.backgroundPosition = isTopAnchored(fit, this._bgFocus, w, h)
          ? PORTRAIT_TOP_CSS
          : 'center center'
      }

      // The stored hint is now the only signal, so this settles it in one go. There used to be a
      // second pass here that loaded the file to measure its shape and re-anchored tall images to
      // the top; that is exactly what cropped a ship down to its mast, and it cost an extra image
      // load per scene to do it.
      anchor(0, 0)

      // A scene is a calm, static image. 'contain' is always static: the teacher asked to see the
      // whole work, and a Ken Burns zoom would crop straight back into it.
      if (still || fit === 'contain') {
        el.style.transition = `opacity ${this._bgFadeDuration}ms ease-in-out`
        el.style.transform = 'none'
        return
      }

      const kbDir = pickKbDirection(this._kbPass ?? this._kbIndex)
      el.style.transform = `scale(${kbDir.fromScale}) translate(${kbDir.fromX}%, ${kbDir.fromY}%)`

      // Animate Ken Burns — scale + pan simultaneously
      requestAnimationFrame(() => {
        el.style.transition = `opacity ${this._bgFadeDuration}ms ease-in-out, transform ${this._bgSlideMax}ms linear`
        el.style.transform  = `scale(${kbDir.toScale}) translate(${kbDir.toX}%, ${kbDir.toY}%)`
      })
    },

    /**
     * Read the scene's transition (Animate tab) for whichever renderer brings the scene in.
     *
     * Crossfade is what the player has always done and stays the default. A slide moves the
     * INCOMING picture only (sliding both reads as a shove rather than a change of scene), and
     * 'cut' means exactly that. animations.js playSceneTransition plays it, the same code as the
     * editor's preview. It was CSS on the incoming layer here, and _showBgImage reset that layer's
     * transform in the same task, so a slide never moved (2026-11-19).
     */
    _applySceneTransition (scene, cameFrom = null) {
      const t = (scene?.config || {}).transition || {}
      const seconds = Number.isFinite(t.duration) ? t.duration : 0.8
      this._bgFadeDuration = t.type === 'cut' ? 0 : Math.max(0, Math.min(3, seconds)) * 1000
      const from = cameFrom === null ? null : _sceneQueue[cameFrom]
      this._pendingTransition = { transition: t, fromUrl: from?.image_url || null }
    },

    /** The renderer that shows this scene plays its transition once; a later shot of the same scene just crossfades. */
    _takePendingTransition () {
      const pending = this._pendingTransition
      this._pendingTransition = null
      return pending
    },
    _pendingTransition: null,

    /** A stage scene comes in over a still of the scene before it, laid under the stage's canvas until the transition ends. */
    _transitionStageIn (host, pending) {
      const canvas = host.querySelector('canvas.stage25d-canvas')
      if (!canvas) return
      let under = null
      if (pending.fromUrl) {
        under = document.createElement('img')
        under.src = pending.fromUrl
        under.alt = ''
        under.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;'
        canvas.before(under)
      }
      playSceneTransition(canvas, under, pending.transition).then(() => under?.remove())
    },

    // No image on this scene: a solid brand-navy backdrop instead of a stale leftover photo.
    _showFlatColor (color, gradient = null) {
      this._destroyParallax()
      if (_bgCanvas) _bgCanvas.style.opacity = '0'
      const bgLayer = document.getElementById('background-layer')
      if (bgLayer) { bgLayer.style.transition = 'opacity 1s ease-in-out'; bgLayer.style.opacity = '1' }
      if (this._kbInterval) { clearInterval(this._kbInterval); this._kbInterval = null }

      const el = this._bgActive === 'A' ? this._bgLayerB : this._bgLayerA
      if (!el) return
      // A gradient paints over the colour; without one it is the plain colour (brand navy by default).
      el.style.backgroundImage = gradientCss(gradient) || 'none'
      el.style.backgroundColor = color || '#0f172a'
      el.style.transform = 'none'
      el.style.opacity = '1'
      const other = this._bgActive === 'A' ? this._bgLayerA : this._bgLayerB
      if (other) other.style.opacity = '0'
      const pending = this._takePendingTransition()
      if (pending) playSceneTransition(el, other, pending.transition)
      this._bgActive = this._bgActive === 'A' ? 'B' : 'A'
    },

    _startKenBurns () {
      const intervalMs = this._bgSlideMin + Math.random() * (this._bgSlideMax - this._bgSlideMin)
      this._kbInterval = setInterval(() => this._advanceBg(), intervalMs)
    },

    _advanceBg () {
      if (this._kbImages.length < 1) return
      this._kbIndex = (this._kbIndex + 1) % this._kbImages.length
      // Every drift gets the next direction. This used to key off _kbIndex, which is the IMAGE
      // index — fine while pictures kept changing, but with a single cover it stays 0, so each
      // repeat replayed the identical move and the picture snapped back to the start to do it.
      this._kbPass = (this._kbPass ?? 0) + 1
      const next = this._kbImages[this._kbIndex]

      if (this._bgActive === 'A') {
        this._showBgImage(next, 'B')
        this._bgLayerB.style.opacity = '1'
        this._bgLayerA.style.opacity = '0'
        this._bgActive = 'B'
      } else {
        this._showBgImage(next, 'A')
        this._bgLayerA.style.opacity = '1'
        this._bgLayerB.style.opacity = '0'
        this._bgActive = 'A'
      }
    },

    // ── Avatar wrapper & Three.js ──────────────────────────────────────
    _buildAvatarWrapper () {
      // Guard: if wrapper already exists (double-init from Vite HMR), reuse it
      const existing = document.getElementById('avatar-wrap')
      if (existing) { this._avatarWrap = existing; return }

      const canvas = document.getElementById('lesson-avatar-canvas')
      if (!canvas) return

      // Replace the full-screen blade canvas with a small positioned wrapper+canvas.
      // The avatar renders at bottom-right (portrait 9/16) with transparent background
      // so the 3D background scene shows through.
      const stage = document.getElementById('lesson-stage')
      canvas.remove()

      const wrap = document.createElement('div')
      wrap.id = 'avatar-wrap'
      // Never takes a click: it is a transparent box over the right of the stage, and it used to swallow the stop
      // panel's Continue and ✕ (Bart 2026-11-30). Nothing on the avatar is clickable.
      wrap.className = `z-20 pointer-events-none transition-all duration-700 ease-in-out ${AVATAR_POSITIONS[DEFAULT_POSITION]}`
      wrap.style.aspectRatio = '9/16'

      const newCanvas = document.createElement('canvas')
      newCanvas.id = 'lesson-avatar-canvas'
      newCanvas.className = 'w-full h-full'
      wrap.appendChild(newCanvas)
      stage.appendChild(wrap)

      this._avatarWrap = wrap
    },

    // ── Background 3D scene (skybox only, no character) ────────────────
    async _initBgScene () {
      // Skybox is opt-in — only lessons with a scene_view:'skybox' scene load the Three.js skybox.
      if (!this._usesSkybox) return

      // Destroy any stale instance (e.g. Vite HMR)
      if (_bgInstance) {
        try { _bgInstance.destroy?.() } catch (_) {}
        _bgInstance = null
      }

      const stage = document.getElementById('lesson-stage')
      if (!stage) return

      // Remove old bg canvas if present (re-init guard)
      document.getElementById('lesson-bg-canvas')?.remove()

      const canvas = document.createElement('canvas')
      canvas.id        = 'lesson-bg-canvas'
      // z-[1]: above Ken Burns (z-0), below gradient overlay (z-10) and avatar (z-20)
      // opacity-0: hidden during title screen — revealed when lesson starts via _showBgScene()
      canvas.className = 'absolute inset-0 w-full h-full pointer-events-none opacity-0 transition-opacity duration-1000 ease-in-out'
      canvas.style.zIndex = '1'
      stage.insertBefore(canvas, stage.firstChild)

      _bgCanvas = canvas   // module-level — set immediately (before any await) so _showBgScene never races

      // Wait a tick so the browser lays out the canvas (clientWidth/Height becomes non-zero).
      // Use setTimeout (not rAF) — rAF pauses in background/unfocused tabs.
      await new Promise(r => setTimeout(r, 50))

      try {
        // Dynamic import keeps the heavy Three.js skybox chunk out of the eager bundle.
        const { Avatar3DPlayer } = await import('./avatar-3d.js')
        _bgInstance = new Avatar3DPlayer(canvas, { characterUrl: null })
        await _bgInstance.init()

        // Disable user orbit — keep controls alive for autoRotate only
        if (_bgInstance._controls) {
          _bgInstance._controls.enableZoom   = false
          _bgInstance._controls.enablePan    = false
          _bgInstance._controls.enableRotate = false
          _bgInstance._controls.autoRotate   = true
          _bgInstance._controls.autoRotateSpeed = 0.12   // very slow pan
        }

        // Neutral dark bg while no skybox is loaded
        _bgInstance.setSceneBackground('#0c1a2e')

        // Pre-load first available image as initial skybox — fire-and-forget,
        // do NOT await here so this never blocks _assetsReady / startLesson
        const initialBg = lesson.cover_image_url
          || lesson.slideshow_images?.[0]?.url
          || lesson.scene_images?.[0]?.url
          || lesson.scenes?.[0]?.image_url
        if (initialBg) {
          _bgInstance.setSkyboxFromUrl(initialBg, 0.35).catch(() => {})
        }
      } catch (e) {
        console.warn('lesson-player: bg scene init failed', e)
      }
    },

    // Fade the 3D background scene in (called when lesson starts)
    _showBgScene () {
      // Pure-2D lesson: no 3D canvas — keep the Ken-Burns slideshow visible.
      if (!this._usesSkybox) return
      if (!_bgCanvas) return
      // Apply immediately (no rAF — rAF pauses in background/unfocused tabs)
      _bgCanvas.classList.remove('opacity-0')
      _bgCanvas.style.opacity = '1'

      // Fade out the CSS Ken Burns layers behind the 3D canvas
      const bgLayer = document.getElementById('background-layer')
      if (bgLayer) {
        bgLayer.style.transition = 'opacity 1.2s ease-in-out'
        bgLayer.style.opacity = '0'
      }
    },

    // Flat 2D scene render: the scene image on the CSS Ken Burns layers, 3D canvas hidden.
    // This is the default per scene (skybox is opt-in via scene_view).
    _showFlatScene (url, loop = null) {
      if (!url) return
      this._destroyParallax()   // a flat shot replaces any live layered (parallax) scene
      if (_bgCanvas) _bgCanvas.style.opacity = '0'
      const bgLayer = document.getElementById('background-layer')
      if (bgLayer) {
        bgLayer.style.transition = 'opacity 1s ease-in-out'
        bgLayer.style.opacity = '1'
      }
      // Stop the title auto-slideshow so it doesn't fight the per-scene image.
      if (this._kbInterval) { clearInterval(this._kbInterval); this._kbInterval = null }
      // Crossfade to this scene's image, held still (a camera move makes it a layered shot).
      const layer = this._bgActive === 'A' ? 'B' : 'A'
      this._showBgImage({ url }, layer, { still: true })
      // The picture's moving version (picture-loop.js); the layer fading out lets its own go.
      const [inEl, outEl] = layer === 'B' ? [this._bgLayerB, this._bgLayerA] : [this._bgLayerA, this._bgLayerB]
      attachLoop(inEl, loop, { fit: normalizeFit(this._bgFit) })
      const leaving = outEl?.querySelector(':scope > video.scene-picture-loop')
      setTimeout(() => {
        // Only the loop that was leaving: the layer may have been reused for a new scene since.
        if (leaving?.isConnected && outEl.style.opacity === '0') { leaving.pause(); leaving.removeAttribute('src'); leaving.load(); leaving.remove() }
      }, this._bgFadeDuration + 100)
      if (layer === 'B') {
        this._bgLayerB.style.opacity = '1'
        this._bgLayerA.style.opacity = '0'
        this._bgActive = 'B'
      } else {
        this._bgLayerA.style.opacity = '1'
        this._bgLayerB.style.opacity = '0'
        this._bgActive = 'A'
      }
      const pending = this._takePendingTransition()
      const [incoming, outgoing] = layer === 'B' ? [this._bgLayerB, this._bgLayerA] : [this._bgLayerA, this._bgLayerB]
      if (pending) playSceneTransition(incoming, outgoing, pending.transition)
    },

    // ── Storyboard shots: switch the flat image exactly when the narration reaches
    //    each shot's anchor sentence (via ElevenLabs character timings). ───────────
    _shotPlan: null,
    _shotCursor: 0,
    _parallaxReq: 0,   // async guard: only the latest layered-shot request may render

    // Route one shot to the right renderer: LAYERED (2-layer parallax) when it carries
    // a bg_url, otherwise a still flat picture — every existing lesson stays flat.
    _showShot (shot, fallbackUrl = null, fallbackLoop = null) {
      if (shot?.bg_url || (Array.isArray(shot?.layers) && shot.layers.length)) { this._showLayeredShot(shot); return }
      this._showFlatScene(shot?.image_url || shot?.url || fallbackUrl, shot?.image_url ? shot.loop : fallbackLoop)
    },

    // Layered shot (E3b): bg layer + optional transparent hero PNG, hero panning at
    // ~0.6× the background rate. Lazy-imports the ParallaxScene chunk once (same
    // pattern as the story-game engine) so flat-only lessons never download it.
    async _showLayeredShot (shot) {
      const req = ++this._parallaxReq
      let outgoing = null
      try {
        if (!_parallaxMod) _parallaxMod = await import('./scene/ParallaxScene.js')
        if (req !== this._parallaxReq) return   // a newer shot superseded this one mid-import

        const host = document.getElementById('background-layer')
        if (!host) return

        // Same reveal path as _showFlatScene: hide the 3D canvas, show the 2D layer host.
        if (_bgCanvas) _bgCanvas.style.opacity = '0'
        host.style.transition = 'opacity 1s ease-in-out'
        host.style.opacity = '1'
        if (this._kbInterval) { clearInterval(this._kbInterval); this._kbInterval = null }

        // The shot's camera is the ONE background motion, and it moves the figures with the plate.
        // No camera (Hold) = nothing moves. The old Ken Burns drift here panned the backdrop
        // planes under figures that stood still (Bart, 2026-10-16).
        const motion = { panX: 0, panY: 0, zoom: 1 }
        const fit = this._bgFit === 'contain' ? 'contain' : 'cover'
        // Figures with no backdrop picture stand on the scene's own gradient or colour, not on the scene before
        const noBackdrop = !shot.bg_url && !backdropLayers(shot.layers ?? []).length
        host.style.background = noBackdrop ? (gradientCss(this._bgGradient) || this._bgMatte || '#0f172a') : ''

        // The panel before stays on screen until this one is drawn (ParallaxScene `replaces`), and
        // one that slides, wipes or dissolves in keeps it underneath meanwhile. Removing it first
        // showed the stale flat picture underneath, full-bleed, for a frame or more (Bart, 10-21).
        // A split stage (two or three comic panels) leaves the same way as a single panel.
        outgoing = outgoingStages(_parallax, _split)
        _parallax = null
        _split = null
        this._destroyParallax(_parallaxMod.entryLingerMs(shot.entry))   // the figures' camera pose
        // No camera on this panel: the figures go back to rest (the last panel's may have moved them).
        if (!shot.camera) this._artLayer?.setCamera(null)
        _parallax = new _parallaxMod.ParallaxScene(host)
        _parallax.show({
          replaces: outgoing,
          // The flat layers under the panel keep an older picture; hidden once the panel is in.
          covers: [this._bgLayerA, this._bgLayerB],
          // The panel's own camera move and entry (camera.js). The figures in the clipart overlay
          // get the same frame, so they stay on their spot of the plate through the move.
          camera: shot.camera || null,
          entry: shot.entry || null,
          entryAlong: [document.getElementById('lesson-voyage-art')],
          onCameraFrame: (frameFor) => this._artLayer?.setCamera(frameFor),
          bgUrl: shot.bg_url,
          heroUrl: shot.hero_url || null,
          // Multiplane shots (E3c): ordered back→front, each {url, depth, kind, …}.
          // Library clipart is ArtworkOverlay's (see _renderSceneArtwork), so it is left out here.
          layers: Array.isArray(shot.layers) && shot.layers.length ? backdropLayers(shot.layers) : null,
          motion,
          // Whole image: the plate shows whole, letterboxed on the scene's own colour.
          fit,
          matte: this._bgMatte || null,
          // Portrait stage: the crop centres on the scene's figures. Figures are ArtworkOverlay's,
          // so this reads the FULL layer list — the same one _renderSceneArtwork fits its host with.
          subject: shot.layers,
        })
      } catch (e) {
        console.warn('lesson-player: parallax scene failed, falling back to flat', e)
        try { outgoing?.destroy() } catch (_) { /* already detached */ }
        this._showFlatScene(shot.image_url || shot.url || shot.bg_url)
      }
    },

    // A split scene: two comic panels at once, each with its own picture, figures, camera and
    // balloons (SplitStage, the same renderer as the editor preview). Drawn into the layer host.
    async _showSplit (scene) {
      const req = ++this._parallaxReq
      try {
        if (!_splitMod) _splitMod = await import('./scene/SplitStage.js')
        if (req !== this._parallaxReq) return
        const host = document.getElementById('background-layer')
        if (!host) return
        if (_bgCanvas) _bgCanvas.style.opacity = '0'
        host.style.transition = 'opacity 1s ease-in-out'
        host.style.opacity = '1'
        if (this._kbInterval) { clearInterval(this._kbInterval); this._kbInterval = null }
        this._destroyParallax()
        this._destroyDiorama()
        _split = new _splitMod.SplitStage(host)
        _split.show({
          split: scene.config.split,
          shots: scene.shots || [],
          lines: this._splitLines(scene.config?.lines),
          matte: scene.background_color || null,
          gradient: scene.background_gradient || null,
        })
        // The split stage is opaque from its first frame (gutter colour), so the flat layers under
        // it can go now. Left up, the next scene's fade or crossfade showed their old picture.
        hideFlatLayers([this._bgLayerA, this._bgLayerB])
      } catch (e) {
        console.warn('lesson-player: split scene failed, falling back to the first panel', e)
        this._showShot(scene.shots?.[0], scene.image_url, scene.image_loop)
      }
    },

    /** A split scene's balloon lines in the subtitle language, like the full-stage balloons. */
    _splitLines (lines) {
      return (lines || []).map(l => ({ ...l, text: this._crewed(this._ccLine(l.text)) }))
    },

    // A diorama scene (plate, occluders, items placed on floor grids) — the same DioramaStage the
    // editor uses, read-only. Drawn into the layer host like a layered shot.
    async _showDiorama (scene) {
      const req = ++this._parallaxReq
      try {
        if (!_dioramaMod) _dioramaMod = await import('./scene/diorama/DioramaStage.js')
        const assets = await _dioramaMod.loadDioramaAssets(scene.config.diorama)
        if (req !== this._parallaxReq) return
        const host = document.getElementById('background-layer')
        if (!host) return
        if (_bgCanvas) _bgCanvas.style.opacity = '0'
        host.style.opacity = '1'
        if (this._kbInterval) { clearInterval(this._kbInterval); this._kbInterval = null }
        this._destroyParallax()
        this._destroyDiorama()
        _diorama = new _dioramaMod.DioramaStage(host)
        _diorama.show(scene.config.diorama, { ...assets, ...(scene.diorama_assets ?? {}) })
        // Keyframes follow the narration clock, like the speech balloons.
        _diorama.play(() => this._sceneTime())
      } catch (e) {
        console.warn('lesson-player: diorama failed, falling back to flat', e)
        this._showFlatScene(scene.image_url, scene.image_loop)
      }
    },

    // A stage25d scene: the Babylon 2.5D stage from config.stage25d, read-only, following the narration clock.
    // One stage is kept across consecutive stage scenes (a WebGL context per scene would be slow).
    async _showStage25d (scene) {
      const req = ++this._parallaxReq
      const pending = this._takePendingTransition()   // now, before any await: the next scene sets its own
      try {
        const host = document.getElementById('background-layer')
        if (!host) return
        if (_diorama) { try { _diorama.destroy() } catch (_) { /* already detached */ } _diorama = null }
        _stage25d ??= mountStage25d(host)   // a promise: two quick scenes share one mount
        const stage = await _stage25d
        if (req !== this._parallaxReq) return
        await stage.show(scene.config.stage25d)
        if (req !== this._parallaxReq) return
        if (pending) this._transitionStageIn(host, pending)
        this._destroyParallax()   // a picture panel before stays up until the set is drawn: no black between them
        if (_bgCanvas) _bgCanvas.style.opacity = '0'
        host.style.opacity = '1'
        if (this._kbInterval) { clearInterval(this._kbInterval); this._kbInterval = null }
        stage.play(() => this._sceneTime(), () => this.playbackPaused)
        window.__stage25d = stage   // balloon tails ask it where a speaker's head is (BalloonLayer)
        this._preloadNextStage(stage, scene)
      } catch (e) {
        console.warn('lesson-player: stage25d failed, falling back to flat', e)
        this._destroyStage25d()
        this._showFlatColor(scene.background_color, scene.background_gradient)
      }
    },

    // A picture panel between two stage scenes parks the stage instead of tearing it down: a remount plus a set
    // rebuild left ~2 s of black after the panel (the Uruk lion panels). It loads the next stage scene meanwhile.
    _leaveStage25d (scene) {
      const index = _sceneQueue.indexOf(scene)
      const ahead = index >= 0 && _sceneQueue.slice(index + 1).some(isStage25d)
      if (!_stage25d || !ahead) return this._destroyStage25d()
      window.__stage25d = null
      _stage25d.then(stage => { stage.park?.(); this._preloadNextStage(stage, scene) }).catch(() => { /* never mounted */ })
    },

    _destroyStage25d () {
      const mounting = _stage25d
      _stage25d = null
      window.__stage25d = null
      mounting?.then(stage => stage.destroy()).catch(() => { /* never mounted, or already detached */ })
    },

    _destroyDiorama () {
      if (!_diorama) return
      try { _diorama.destroy() } catch (_) { /* already detached */ }
      _diorama = null
    },

    _destroyParallax (lingerMs = 0) {
      if (_split) { try { _split.destroy() } catch (_) { /* already detached */ } _split = null }
      // The figures leave the camera pose with the picture, unless they stay under a slide/wipe.
      if (!lingerMs) this._artLayer?.setCamera(null)
      if (!_parallax) return
      try { _parallax.destroy(lingerMs) } catch (_) { /* already detached */ }
      _parallax = null
    },

    _startShotPlayback (scene) {
      const shots = scene.shots || []
      this._showShot(shots[0], scene.image_url, scene.image_loop)
      this._shotCursor = 0
      // time: seconds when the shot should appear; null = unresolved (even-split fallback).
      // resolveAnchorTime / pickShotIndex are pure + unit-tested in scene/shot-sync.js.
      // bg_url/hero_url (optional, E3b) mark a shot as layered — see _showShot.
      this._shotPlan = shots.map((shot, i) => ({
        url: shot.image_url,
        bg_url: shot.bg_url ?? null,
        hero_url: shot.hero_url ?? null,
        layers: shot.layers ?? null,
        camera: shot.camera ?? null,
        entry: shot.entry ?? null,
        time: i === 0 ? 0 : resolveAnchorTime(scene.alignment, shot.anchor_sentence)
      }))
    },

    // Called on every audio timeupdate (piggybacks on _processScriptEvents).
    _processShots () {
      if (!this._audio) return

      // Chapter progress (drives the active segment fill in the chapter bar).
      this.sceneProgress = this._audio.duration
        ? Math.min(1, this._audio.currentTime / this._audio.duration)
        : 0
      // Every segment's lock and fill read `furthest`, so move it in steps, not on every tick.
      const t = this._audio.currentTime
      if (this._sceneIndex !== this.furthest.index || t - this.furthest.time >= FURTHEST_STEP_SECONDS) {
        this.furthest = reachedFurther(this.furthest, { index: this._sceneIndex, time: t })
        this._saveProgress()
      }

      // Drive the layered-scene parallax from narration progress (same tick as anchors).
      if (_parallax && this._audio.duration) {
        _parallax.update(this._audio.currentTime / this._audio.duration)
      }
      if (_split && this._audio.duration) {
        _split.update(this._audio.currentTime / this._audio.duration)
      }

      this._updateCaptions()
      this._balloons?.update(this._sceneTime())
      _split?.setTime(this._sceneTime())

      if (!this._shotPlan || this._shotPlan.length < 2) return

      const target = pickShotIndex(this._shotPlan, this._audio.currentTime, this._audio.duration || 0)
      const next = this._shotPlan[target]
      if (target !== this._shotCursor && (next.url || next.bg_url || next.layers?.length)) {
        this._shotCursor = target
        this._showShot(next)
      }
    },

    _moveAvatarTo (position) {
      const posKey = position in AVATAR_POSITIONS ? position : DEFAULT_POSITION
      if (posKey === this._currentPosition) return
      this._currentPosition = posKey

      const wrap = this._avatarWrap
      if (!wrap) return

      // Swap CSS position classes on the small avatar wrapper
      Object.values(AVATAR_POSITIONS).forEach(cls =>
        cls.split(' ').forEach(c => wrap.classList.remove(c))
      )
      AVATAR_POSITIONS[posKey].split(' ').forEach(c => wrap.classList.add(c))
    },

    // ── Audio ──────────────────────────────────────────────────────────
    async _loadAudio () {
      // Build scene queue — use lesson-level audio if available, otherwise chain scenes
      if (lesson.audio_url) {
        _sceneQueue = [{ audio_url: lesson.audio_url, script: lesson.script, image_url: null }]
      } else if (lesson.scenes?.length) {
        // EVERY scene is playable — no kind filter. A quiz (or any element) can be attached to any
        // lesson and must never be silently dropped. Each kind renders via its branch in _playScene;
        // a plain scene with no narration audio holds briefly on its visual, then advances.
        _sceneQueue = lesson.scenes
          .map(s => ({
            id: s.id ?? null,   // needed by editSceneHref → deep-link "Edit scene" to THIS exact scene
            kind: s.kind, game_type: s.game_type ?? null, config: s.config ?? null, diorama_assets: s.diorama_assets ?? {}, scene_view: s.scene_view,
            branch_group: s.branch_group ?? null, branch_role: s.branch_role ?? null,
            branch_choice_label: s.branch_choice_label ?? null,
            audio_url: s.audio_url, music: s.music ?? null, ambience: s.ambience ?? null, script: s.script, image_url: s.image_url,
            choices_audio_url: s.choices_audio_url ?? null,   // the narrator reading the choices out (_speakChoices)
            image_credit: s.image_credit ?? null,   // shown under the deck — CC BY obliges us to
            chapter: s.chapter ?? null, chapter_name: s.chapter_name ?? null, year: s.year ?? null, location: s.location ?? null,
            duration_seconds: s.duration_seconds ?? null,
            timeline: s.timeline ?? null,
            // shots entries carry image_url + anchor_sentence, plus optional bg_url/hero_url
            // (layered parallax shots, E3b) — the whole array passes through untouched.
            shots: s.shots ?? null, alignment: s.alignment ?? null,
            background_color: s.background_color ?? null, background_gradient: s.background_gradient ?? null,
            image_loop: s.image_loop ?? null,
            quiz_questions: s.quiz_questions ?? null,
            quiz_shuffle: s.quiz_shuffle ?? 'per_player',
          }))
      }

      if (!_sceneQueue.length) return

      // The chapters on the bar, quizzes and games in them too: the class sees what is coming.
      this.chapters = buildChapters(_sceneQueue, n => t('Chapter :number', { number: n + 1 }))
      if (TITLE_PREVIEW) return

      // The lesson's map, mounted out of sight while the title is up, with the first map scenes' tiles.
      this._preloadMap()

      // Warm the next narrated scenes, BEFORE the early return below — a lesson can open with
      // a quiz or map scene that has no audio of its own, and those lessons need warming most.
      this._warmNarration(this._startSceneIndex ?? 0)

      // A map block can be first in the queue — only preload audio when the first scene has it.
      if (!_sceneQueue[0].audio_url) return

      // Pre-fetch visemes (only for single-audio lessons with visemes_url)
      if (lesson.visemes_url) {
        try {
          const res  = await fetch(lesson.visemes_url)
          const data = await res.json()
          this._pendingVisemes = data.mouthCues ?? []
        } catch (e) { /* optional */ }
      }

      // Pre-load the first scene so duration is known. 'auto', not 'metadata': narration is around
      // 750 KB per scene, and with metadata-only the audio data is not fetched until playback starts,
      // which stalled the opening of every scene.
      this._audio = new Audio(_sceneQueue[0].audio_url)
      this._audio.preload = 'auto'
      this._audio.load() // must call load() explicitly to start fetching
      await new Promise(resolve => {
        if (this._audio.readyState >= 1) { resolve(); return } // already loaded
        this._audio.addEventListener('loadedmetadata', resolve, { once: true })
        this._audio.addEventListener('error', resolve, { once: true })
        setTimeout(resolve, 3000) // safety timeout — never block indefinitely
      })
      this._scriptEvents = parseScriptTags(_sceneQueue[0].script, this._audio.duration)
    },

    /**
     * Warm the narration of the next WARM_AHEAD narrated scenes into the HTTP cache, in order, one at a time,
     * and move the window on as the lesson plays (_playScene calls this with its index).
     *
     * A lesson is roughly 750 KB of audio per scene. Fetched on demand, the next scene waited for its download,
     * one to two seconds on classroom wifi. Warming the whole lesson up front fixed that but fetched every file
     * before the teacher pressed start: 155 files and 14.5 MB for a long lesson, sharing the line with the first
     * scene. Three ahead keeps the next scenes instant and leaves a class that loses wifi three scenes in hand.
     *
     * Sequential, and the first round waits a moment, so it never competes with the audio the class is
     * listening to right now. Failures are ignored: the player still fetches on demand.
     */
    _warmNarration (from = 0) {
      this._warmed ??= new Set()
      this._warmQueue = _sceneQueue.slice(from + 1)
        .map(s => s.audio_url)
        .filter(url => url && !this._warmed.has(url))
        .slice(0, WARM_AHEAD)
      if (this._warmingNarration) return
      this._warmingNarration = true

      const warmNext = () => {
        const url = this._warmQueue.shift()
        if (!url) { this._warmingNarration = false; return }
        this._warmed.add(url)

        const probe = new Audio()
        probe.preload = 'auto'
        probe.src = url

        let settled = false
        const done = () => {
          if (settled) return
          settled = true
          probe.removeEventListener('canplaythrough', done)
          probe.removeEventListener('error', done)
          // Hold the reference until the fetch settles, then let it go; the bytes stay in the
          // browser's HTTP cache, which is what the next play reads from.
          setTimeout(warmNext, 150)
        }

        probe.addEventListener('canplaythrough', done, { once: true })
        probe.addEventListener('error', done, { once: true })
        // A stalled fetch must never halt the chain — move on and let that scene load on demand.
        setTimeout(done, 20000)
        probe.load()
      }

      // Give the first scene a moment of clear air before competing for bandwidth.
      setTimeout(warmNext, this._warmed.size ? 0 : 1200)
    },

    // ── Script event processing ────────────────────────────────────────
    _processScriptEvents () {
      if (!this._audio) return
      this._processShots()
      const t = this._audio.currentTime

      while (this._lastEventIndex < this._scriptEvents.length) {
        const evt = this._scriptEvents[this._lastEventIndex]
        if (evt.time > t) break
        this._lastEventIndex++

        if (evt.type === 'position') {
          this._moveAvatarTo(evt.value)
        } else if (evt.type === 'game' && this.phase === 'GAME_BRIEF') {
          this._transitionToGameActive()
        } else if (evt.type === 'intel_drop' && this.phase === 'GAME_ACTIVE') {
          this._triggerIntelDrop()
        }
      }
    },

    // ── Phase transitions ──────────────────────────────────────────────
    _playIntro () {
      // Background is set per scene by _playScene (a still flat picture by default, skybox opt-in).
      this._moveAvatarTo('bottom-right')
      if (!_sceneQueue.length) return
      // Honour an embedded start-scene (wizard "Play" from the selected leg), once.
      const start = Math.min(Math.max(0, this._startSceneIndex || 0), _sceneQueue.length - 1)
      this._startSceneIndex = 0
      if (start > 0) this._storyGame?.startAt(_sceneQueue[start])
      this._sceneIndex = start
      this._lastPlayed = null   // the title screen just showed: no chapter card for the opening chapter
      this._playScene(start)
    },

    _sceneIndex: 0,
    _closeLinkChoices: null,   // closes the scene-links choice card while it is up (scene/scene-links.js)
    _choicesAudio: null,       // the narrator reading those choices out (_speakChoices)
    _choicesAudioTimer: null,
    _trail: null,              // [{from, to}] per link jump, newest last: Back walks it home (loops included)

    // The small grey line under the deck: where the words came from, and who made the picture.
    //
    // The image half is not decoration. Almost everything the sourcer finds on Wikimedia Commons is
    // CC BY or CC BY-SA, and both licences require naming the author wherever the work is shown —
    // so this has to follow the scene, not sit on a credits page nobody opens. Reads _sceneIndex
    // (reactive) so it changes with the picture.
    get attributionLine () {
      const scenes = (_sceneQueue && _sceneQueue.length) ? _sceneQueue : (this.lesson?.scenes || [])
      const credit = scenes[this._sceneIndex]?.image_credit
      return [this.lesson?.source_attribution, credit].filter(Boolean).join('  ·  ')
    },

    // Owner-preview "Edit scene": deep-link to the wizard scene editor (step 4) for the EXACT scene
    // being viewed, carrying whether the gallery/landfall modal is currently open so it can reopen.
    // Reads this._sceneIndex (reactive) so the link tracks the live scene.
    editSceneHref (base) {
      // Prefer the live play queue; before playback starts it's empty, so fall back to the lesson's
      // scene list (always present from window.LESSON) — both are the same ordered scenes.
      const scenes = (_sceneQueue && _sceneQueue.length) ? _sceneQueue : (this.lesson?.scenes || [])
      // _sceneIndex only becomes the embedded start scene once _playIntro runs. Reload a parked
      // Preview tab, where autoplay deliberately does not fire without a gesture, and the pill would
      // otherwise offer to edit scene 1 while the teacher is looking at the scene they selected.
      const index = this._sceneIndex || this._startSceneIndex || 0
      const scene = scenes[index]
      const params = new URLSearchParams({ step: '4' })
      if (scene?.id != null) params.set('scene', String(scene.id))
      params.set('modal', window.__voyageGalleryOpen ? '1' : '0')
      return `${base}?${params.toString()}`
    },

    /**
     * Follow "Edit scene" out of the player and into the editor.
     *
     * The wizard's Play step shows this player inside an iframe, and this pill is the teacher's only
     * way back to editing from there. `window.location` inside a frame is the FRAME, so assigning it
     * loaded the whole wizard into the player's own box and left the address bar on step=5 — after
     * which the router never moved again, because every step lived in the frame.
     */
    openEditor (base) {
      const href = this.editSceneHref(base)
      try {
        if (window.top && window.top !== window.self) {
          window.top.location.href = href
          return
        }
      } catch {
        // A cross-origin host forbids reaching its top document. Nothing to do but navigate here.
      }
      window.location.href = href
    },

    // ── Chapter bar ─────────────────────────────────────────────────────
    // May the class go to scene `i`, `time` seconds in? (A chapter is entered at its first scene, c.index.)
    mayEnter (i, time = 0) {
      const scene = _sceneQueue[i]
      if (!scene) return false
      return canSeek({ index: i, time }, this.furthest, { type: scene.timeline?.type ?? 'narration', teacher: !!lesson.can_skip_quiz })
    },

    isCurrentChapter (c) {
      return this._sceneIndex >= c.index && this._sceneIndex <= c.last
    },

    // How full a segment is drawn: `played` up to the playhead, `reached` up to the furthest point.
    segmentFill (c) {
      const part = c.parts.find(p => p.index === this._sceneIndex)
      const played = chapterProgress(c, { index: this._sceneIndex, time: this.sceneProgress * (part?.seconds ?? 0) })
      const reached = chapterProgress(c, this.furthest)
      return { played: played * 100, reached: Math.max(played, reached) * 100 }
    },

    // Seconds into chapter `c` under the pointer. A chapter of estimates only has no clock to land on.
    _offsetAt (c, e) {
      if (c.estimated) return 0
      const r = e.currentTarget.getBoundingClientRect()
      return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * c.seconds
    },

    typeLabel (type) {
      const label = { narration: t('Story'), quiz: t('Quiz'), game: t('Game'), map: t('Map'), gallery: t('Gallery'), video: t('Video'), voyage: t('Voyage') }
      return label[type] ?? label.narration
    },

    // The chapter list's right-hand column: "Quiz · ≈ 2 min", "Verhaal · 3:20".
    chapterMeta (c) {
      return `${this.typeLabel(c.type)} · ${c.estimated ? formatMinutes(c.seconds) : formatClock(c.seconds)}`
    },

    segmentTooltip (c, e) {
      const text = chapterTooltip(c, e ? this._offsetAt(c, e) : 0, type => this.typeLabel(type))
      return c.type === 'game' && c.index < this._sceneIndex ? `${text} · ${t('Played')}` : text
    },

    hoverSegment (c, e) {
      e.currentTarget.dataset.tooltip = this.segmentTooltip(c, e)
    },

    // The scene under the pointer; only a narrated scene has a time to land on.
    clickSegment (c, e) {
      // A click on the film's own stretch of its chapter scrubs the video (estimated or not).
      const part = _film?.ready && this.isCurrentChapter(c) && c.seconds > 0 && c.parts.find(p => p.index === this._sceneIndex)
      if (part?.seconds > 0) {
        const r = e.currentTarget.getBoundingClientRect()
        const offset = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * c.seconds
        if (offset >= part.start && offset <= part.start + part.seconds) {
          const f = (offset - part.start) / part.seconds
          _film.seek(f)
          this.sceneProgress = f
          return
        }
      }
      const p = pointInChapter(c, this._offsetAt(c, e))
      const scene = _sceneQueue[p.index]
      this.goToChapter(p.index, scene?.audio_url && !scene.timeline?.estimated ? p.time : 0)
    },

    // Jump to a chapter from the bar / list, optionally `at` seconds into its narration.
    goToChapter (i, at = 0) {
      this.chaptersOpen = false
      if (i == null || i < 0 || i >= _sceneQueue.length || !this.mayEnter(i, at)) return
      this._tel.log(i > this._sceneIndex ? 'seek_forward' : 'seek_backward', {
        sceneIndex: this._sceneIndex,
        sceneId: _sceneQueue[this._sceneIndex]?.id,
        position: this._audio?.currentTime,
      })
      if (i === this._sceneIndex && this._audio && _sceneQueue[i].audio_url) {
        this._audio.currentTime = at
        return
      }
      this._pendingSeek = at
      this._sceneIndex = i
      this._playScene(i)
    },

    /**
     * Silence and release the current narration.
     *
     * `new Audio()` plays independently of the DOM, so simply assigning a new one to `this._audio`
     * leaves the previous track audible — every jump between chapters stacked another voice. Pausing
     * is not enough either: the old element's `ended`/`timeupdate` listeners stay live and a late
     * `ended` would advance the queue from a scene the student already left. So detach the handlers,
     * stop the fetch, and drop the reference.
     */
    _stopAudio () {
      const a = this._audio
      this._audio = null
      this._voiceToken++   // a voice still waiting for its stage (_voiceWhenSet) belongs to a scene nobody is on
      // A pending no-audio scene hold is the same kind of stale timer — cancel it too, along with
      // a scene waiting on its layers to leave: if the student jumps, that wait is now for a scene
      // nobody is looking at, and letting it fire would advance them a second time.
      this._noAudioHold?.cancel()
      this._leadInHold?.cancel()
      this._leadInHold = null
      this._preVoiceHold?.cancel()
      this._preVoiceHold = null
      this._cancelChapterCard()
      clearTimeout(this._exitTimer)
      if (!a) return
      releaseAudio(a)     // stops it, aborts the download, and hands a pooled element back
      // The release drops the track's own pause listener, which used to lift the music's dip.
      _music?.duck?.(false); _ambience?.duck(false)
      this.audioPlaying = false
    },

    _playScene (index) {
      // A choice card still up belongs to the scene the class is leaving (Back, a chapter jump).
      this._closeLinkChoices?.()
      this._closeLinkChoices = null
      // marks drawn in class belong to the scene they were drawn on: the pen closes with them
      if (this.drawing) this.stopDraw()
      // A mid-segment click is for THIS scene's narration only; a scene that never starts narration
      // must not hand its offset on to whichever scene does next.
      this._seekOnStart = this._pendingSeek
      this._pendingSeek = 0
      const scene = _sceneQueue[index]
      if (!scene) { this._onAudioEnded(); return }
      const cameFrom = this._lastPlayed ?? null
      this._lastPlayed = index
      if (!TITLE_PREVIEW) { this._warmNarration(index); this._warmVoyageAhead(index) }

      this._tel.log('scene_started', { sceneIndex: index, sceneId: scene.id })

      // This scene's music, or the scene before it's still playing on (a chapter jump lands mid-chapter).
      _music?.enterScene?.(resolveSceneMusic(_sceneQueue, index))
      _ambience?.enterScene(scene.ambience ?? null)

      // A landfall gallery freezes this scene's auto-advance while it is open, and it is a GLOBAL
      // flag. If a tour is torn down with its modal still up, nothing ever clears it and every
      // later voyage scene sits on a frozen countdown with no visible modal to explain why. A new
      // scene means no modal is open by definition, so this is the one place it can be asserted.
      window.__voyageGalleryOpen = false
      this.readingOverlay = false

      // Moving to a new scene is an explicit "play" — never carry a pause across a chapter jump,
      // or the next scene would arrive frozen with no obvious reason why. Clear the flag directly
      // rather than through setPlaybackPaused: that would resume the OUTGOING scene's narration a
      // line before _stopAudio tears it down.
      if (this.playbackPaused) {
        this.playbackPaused = false
        try { _voyageInstance?.setPaused?.(false) } catch (_) { /* map gone */ }
        setLoopsPaused(false)
        setYouTubePaused(false)
      }

      // The outgoing scene's place/date must not linger on the next one — a voyage leg republishes
      // its own within the frame, anything else falls back to its chapter name and year.
      this.infoPlace = ''
      this.infoDate = ''
      this.sceneCaption = captionVisible(scene) ? { place: scene.location, year: scene.year || '' } : null
      // The edge scrims behind the controls (the full-scene 50% shade is gone: Bart, 11-26). A line-art
      // scene and the 2.5D stage keep their paper white to the edge (Bart, 11-03: "why so dark?").
      this.backdropShade = scene.config?.backdrop_shade !== false && !isStage25d(scene)

      // Whatever was narrating belongs to the scene we are leaving — silence it before anything
      // else, or jumping chapters layers voice over voice.
      this._stopAudio()

      // Same for a quiz card: it only clears itself on completion, so leaving a quiz scene
      // through a chapter jump left the card painted over every later scene.
      this._quizOverlay?.hide()
      this._teamGame?.hide()
      this._caravan?.close()
      this._caravan = null
      this._predict?.hide()
      this.debriefOpen = false
      this._powerMeter?.hide()
      this._closeRace()
      this._stopMomentAudio()
      // A moment still running belongs to the scene we are leaving, even if we come straight back.
      this._playEpoch = (this._playEpoch || 0) + 1
      this._momentActive = false
      this._hideBalloons(false)

      // And the same again for the strategy challenge, which is a PHASE rather than an overlay
      // object. GAME_BRIEF waits for the teacher to tap "Begin the challenge" and nothing else
      // clears it, so jumping out of a game scene left a full-bleed briefing card — backdrop, blur
      // and all — over every scene that followed. The Silk Road's map opened underneath a Julius
      // Caesar challenge, correct in every respect except that nobody could see it.
      //
      // Any scene that is not a game is ordinary playback, so put the phase back. TIME_UP and
      // ENDED are terminal states the lesson has genuinely reached, not leftovers — leave those be.
      if (scene.kind !== 'game' && (this.phase === 'GAME_BRIEF' || this.phase === 'GAME_ACTIVE')) {
        this.phase = 'INTRO'
        this._hideBigTimer()
      }

      // Chapter caption + bar (Micrio serial-tour). Chapters are filtered (no games), so look the
      // current one up by its queue index. A game scene (quiz) is not a chapter → hide the bar.
      this.currentIsGame = scene.kind === 'game'
      this.sceneProgress = 0
      this.furthest = reachedFurther(this.furthest, { index, time: 0 })

      // Story game: 'hold' = engine shows its choice overlay and resumes via onAdvanceTo;
      // a number = skip a non-chosen branch option to the reconvergence index.
      if (this._storyGame) {
        const redirect = this._storyGame.beforePlay(index, scene)
        if (redirect === 'hold') { _stageSound.hold(_sceneQueue); return }
        if (redirect != null && redirect !== index) { this._sceneIndex = redirect; return this._playScene(redirect) }
      }

      // The 3D scenes' sound: a stage scene starts its own with its narration (below), a quiz keeps the last
      // stage scene's beds low under its card, anything else (a map, a flat scene) fades it out.
      if (scene.kind === 'game') _stageSound.hold(_sceneQueue)
      else if (!isStage25d(scene)) _stageSound.leave()

      // Reset per-scene shot playback state (storyboard scenes rebuild it below).
      this._shotPlan = null
      this._shotCursor = 0

      // Subtitles follow the narration of THIS scene. Cues are built on the first timeupdate,
      // once the audio has reported its real length — every scene here goes on to play (or skip)
      // its own track, so resetting for all of them keeps the last scene's lines off this one.
      this._captionSource = { script: scene.script, alignment: scene.alignment || null, lines: scene.config?.lines || null }
      this._cues = []
      this._cueDuration = 0
      this.captionText = ''

      // The persistent voyage map is kept ALIVE only between voyage legs. A voyage lesson can now
      // open/close with standalone story slides (kind 'gallery'), so when this scene is NOT a voyage
      // leg, fully release the map first — otherwise its dead DOM lingers and backward nav replays a
      // torn-down instance.
      if (scene.kind !== 'voyage' && _voyageInstance) {
        try { _voyageInstance.destroy() } catch (_) { /* map already gone */ }
        _voyageInstance = null
        this._cancelVoyageAuto()
      }

      // Same for any other stage slide (map, gallery). Next/Previous tear the stage down on the way
      // out, but a chapter jump comes straight here, so a map left open covered the narration scene
      // after it and kept its "waiting on the student" state. Idempotent, and a voyage lesson's
      // persistent map survives it (see _teardownStageScene).
      this._teardownStageScene(false, scene)
      this._destroyDiorama()
      if (!isStage25d(scene)) this._leaveStage25d(scene)   // consecutive stage scenes keep one WebGL context

      // Teacher text annotations for this scene (URLs render as link chips → iframe modal).
      // Before the map early-return, so a map scene clears the previous scene's texts too.
      this._renderSceneTexts(scene)
      // A team's hearts and silver (config.hud); any other scene hides the last one's.
      this._renderSceneHud(scene)
      // Teacher clipart layers a voyage scene carries ON TOP of the map (read-only in playback).
      // Also before the early-returns, so leaving a decorated scene clears its clipart.
      this._renderSceneArtwork(scene)
      // The keyframes a teacher set in the editor's Timeline tab, on the same clock as the voice.
      this._playSceneTimeline(scene)
      // Speech balloons of a scene told in lines; any other scene clears the last one's.
      this._renderSceneBalloons(scene)

      // Embed background (Sketchfab 3D / video) — a full-bleed iframe behind the scene overlay.
      // Works for flat AND game scenes (quiz/debate); map/voyage own their whole stage so skip them.
      const _embed = scene.config && scene.config.bg_embed
      if (_embed && _embed.src && scene.kind !== 'map' && scene.kind !== 'voyage') {
        this._showEmbedBg(_embed, { film: scene.kind === 'video' })
      } else {
        this._hideEmbedBg()
      }
      this._holdSoundForFilm(scene.kind === 'video' && !!_embed?.src)

      // The picture is painted on the page: a soft irregular edge with paper around it, unless the
      // scene turned it off. Maps, films and embeds keep their plain full-bleed frame.
      const paintsPicture = !_embed?.src && !['map', 'voyage', 'video'].includes(scene.kind) && !!(scene.image_url || scene.shots?.length)
      this._paperEdge = hasPaperEdge(scene.config, paintsPicture)
      applyPaperEdge(document.getElementById('background-layer'), this._paperEdge, paperLook(scene.config))

      // Map block — render the historical atlas as a slide (no audio).
      if (scene.kind === 'map') { this._playMapScene(index, scene); return }

      // Voyage tour leg / image gallery — stage slides that move on by themselves (_startStageAuto).
      if (scene.kind === 'voyage') { this._playVoyageScene(index, scene); return }
      if (scene.kind === 'gallery') { this._playGalleryScene(index, scene); return }
      // Video scene — the film IS the scene, so nothing times it out from under the class.
      if (scene.kind === 'video') { this._playVideoScene(index, scene); return }
      // Game scene (quiz / strategy / debate) — may or may not have a narrated intro.
      if (scene.kind === 'game') { this._playGameScene(index, scene); return }

      // Crop anchor for this scene's background ('top' for portraits — see _showBgImage).
      this._bgFocus = scene.config?.background_focus || scene.focus || 'center'
      // How the background fills the stage: 'cover' (fill, crop) or 'contain' (whole image, bars).
      this._bgFit = scene.config?.background_fit || scene.background_fit || 'cover'
      this._bgMatte = scene.background_color || null
      this._bgGradient = scene.background_gradient || null

      // How this scene replaces the one before it (Animate tab). Read before the swap below so
      // _showBgImage / _showFlatColor apply it to whichever layer is coming in.
      this._applySceneTransition(scene, cameFrom)

      // Swap background. Default scenes are a still flat picture (2D); skybox is opt-in per
      // scene; no image at all = the scene's solid backdrop (brand navy by default).
      let stageShown = null   // the voice waits for this (stage-hold.js)
      if (isStage25d(scene)) {
        stageShown = this._showStage25d(scene)                // Babylon 2.5D stage, set from config.stage25d
      } else if (scene.config?.diorama) {
        this._showDiorama(scene)                              // plate + occluders + items on floor grids
      } else if (scene.image_url || scene.shots?.length) {
        if (scene.scene_view === 'skybox' && _bgInstance) {
          this._showBgScene()                                   // reveal the 3D canvas, fade out the flat layer
          _bgInstance.setSkyboxFromUrl(scene.image_url, 0.3).catch(() => {})
        } else if (sceneMode(scene.config) === 'split') {
          this._showSplit(scene)                                // two comic panels at once
        } else if (scene.shots?.length > 1) {
          this._startShotPlayback(scene)                        // storyboard: images follow the narration
        } else {
          this._showShot(scene.shots?.[0], scene.image_url, scene.image_loop)     // still flat 2D, or layered when the shot has bg_url
        }
      } else if (scene.kind !== 'map') {
        this._showFlatColor(scene.background_color, scene.background_gradient)
      }

      // The first scene of a new chapter opens on its chapter card; the voice starts as the card fades.
      const card = chapterCardFor(this.chapters, index, { from: cameFrom, at: this._seekOnStart })
      // after a chapter card the narrator starts as it fades: the card was the breath already
      const voice = () => this._voiceWhenSet(index, scene, stageShown, !card)
      if (card) this._showChapterCard(card, scene, voice)
      else voice()
    },

    /**
     * A stage scene's voice (the stage's clock) starts once its set is shown, or after STAGE_HOLD_MS; any other scene's
     * at once. A jump meanwhile (_stopAudio) drops the wait; a class that paused meanwhile stays paused.
     */
    _voiceWhenSet (index, scene, shown, leadIn = true) {
      if (!shown) { this._beginSceneVoice(index, scene, leadIn); return }
      const token = this._voiceToken
      whenStageReady(shown).then(() => {
        if (this._voiceToken !== token) return   // the class moved on
        this._beginSceneVoice(index, scene, leadIn)
        if (this.playbackPaused) this._audio?.pause()
      })
    },
    _voiceToken: 0,
    /** Where this scene's narration starts on its clock, in seconds (the editor's dragged clip, storedNarrationStart). */
    _voiceOffset: 0,
    /** The wait before a narration that starts later in its scene; the scene's clock runs on it meanwhile. */
    _preVoiceHold: null,

    /**
     * The scene's clock in seconds, which the keyframes, the stage and the balloons follow: the narration's own time
     * moved along by where the clip starts, and while the voice waits to come in, the time waited.
     * Captions and shot anchors stay on the voice's own time (this._audio.currentTime).
     */
    _sceneTime () {
      if (this._preVoiceHold) return this._preVoiceHold.elapsed() / 1000
      return this._audio ? this._voiceOffset + this._audio.currentTime : 0
    },

    _beginSceneVoice (index, scene, leadIn = false, waitForStart = true) {
      this._voiceOffset = scene.audio_url ? storedNarrationStart(scene.config?.timeline) : 0
      // No narration audio (e.g. a not-yet-narrated scene): hold on the visual for its set duration
      // (or a short default), then advance — never build `new Audio(null)`, which would hang the queue.
      if (!scene.audio_url) {
        const holdMs = sceneSeconds(scene) * 1000
        // Pausable: a paused class stays on this scene, and resume continues the hold (pair test 10-24).
        this._noAudioHold?.cancel()
        this._noAudioHold = createPausableTimeout(() => this._afterSceneAudio(index, scene), holdMs, { paused: this.playbackPaused })
        if (isStage25d(scene)) _stageSound.play(_sceneQueue, index)
        return
      }

      // A breath before the narrator speaks (Bart 11-24: "it needs a good second"): the picture is on screen for
      // NARRATOR_LEAD_IN_MS first. Not when the class lands mid-scene (a seek) or after a chapter card. Pausable,
      // and a jump cancels it like any other hold (_stopAudio).
      if (leadIn && !(this._seekOnStart > 0)) {
        this._leadInHold?.cancel()
        this._leadInHold = createPausableTimeout(() => {
          this._leadInHold = null
          this._beginSceneVoice(index, scene, false)
          if (this.playbackPaused) this._audio?.pause()
        }, NARRATOR_LEAD_IN_MS, { paused: this.playbackPaused })
        return
      }

      // A clip the teacher dragged later in the scene: the scene plays on its own clock until the voice comes in.
      // Not when the class lands mid-scene (a seek is on the voice's own time).
      if (waitForStart && this._voiceOffset > 0 && !(this._seekOnStart > 0)) {
        this._preVoiceHold?.cancel()
        this._preVoiceHold = createPausableTimeout(() => {
          this._preVoiceHold = null
          this._beginSceneVoice(index, scene, false, false)
          if (this.playbackPaused) this._audio?.pause()
        }, this._voiceOffset * 1000, { paused: this.playbackPaused })
        return
      }

      // Narrator is a flat 2D portrait badge — play the scene audio directly; its end moves on.
      const voice = this._startNarration(scene, { onEnded: () => this._afterSceneAudio(index, scene) })
      // The stage's sound runs on this narration's clock, from the moment the voice is really playing.
      if (isStage25d(scene)) {
        voice.addEventListener('playing', () => {
          if (this._audio === voice) _stageSound.play(_sceneQueue, index, () => voice.currentTime, voice.duration)
        }, { once: true })
      }
    },

    /**
     * The chapter card: the chapter's name and year over the stage, held for its reading time, then faded
     * (.lp-chapter-card in the view). `then` (the scene's voice) runs as the fade starts: the card is the
     * breath before a new chapter. Pause holds it; Next skips it (skipChapterCard); any jump cancels it (_stopAudio).
     */
    _showChapterCard (chapter, scene, then) {
      const year = scene.year || ''
      this.chapterCard = { name: chapter.name, year }
      this.chapterCardOn = true
      this._chapterCardDone = () => {
        this._chapterCardHold = null
        this._chapterCardDone = null
        this.chapterCardOn = false
        then()
      }
      this._chapterCardHold = createPausableTimeout(this._chapterCardDone, chapterCardHoldMs(`${chapter.name} ${year}`.trim()), { paused: this.playbackPaused })
    },

    skipChapterCard () {
      const done = this._chapterCardDone
      if (!done) return
      this._chapterCardHold?.cancel()
      done()
    },

    _cancelChapterCard () {
      this._chapterCardHold?.cancel()
      this._chapterCardHold = null
      this._chapterCardDone = null
      this.chapterCardOn = false
    },

    // Once a stage scene is on screen, load the next stage scene's set (its textures), so a change of world
    // does not hold up that scene's voice. Only the next one: the stage keeps memory for one set ahead.
    _preloadNextStage (stage, scene) {
      const index = _sceneQueue.indexOf(scene)
      const next = index < 0 ? null : _sceneQueue.slice(index + 1).find(isStage25d)
      if (!next) return
      stage.preload?.(next.config.stage25d)?.catch?.(() => { /* an optimisation: show() loads it anyway */ })
    },

    /**
     * The ONE way a scene's narration starts, whatever the scene kind: a fresh track with the
     * chosen volume, subtitles/script tags wired to it, and every handler gated on the track still
     * being the CURRENT one — a student who jumps away mid-sentence discards it, and it must not
     * pace or advance anything behind them.
     *
     * @param {object} scene has audio_url + script
     * @param {{ onDuration?: (sec:number)=>void, onEnded?: ()=>void }} [hooks]
     *   onDuration: the track's real length is known (pace a map tour / slideshow against it).
     *   onEnded: the narration finished — only for scenes the VOICE paces (story, game intro).
     *   A voice-over (map, voyage, gallery) leaves it off: the stage itself decides when to move on.
     */
    _startNarration (scene, { onDuration = null, onEnded = null } = {}) {
      // An element the Start click unlocked: Safari blocks a fresh Audio that starts outside a click.
      const a = this._audio = leaseAudio(scene.audio_url)
      this._attachAudioListeners()
      this._lastEventIndex = 0
      const seekTo = this._seekOnStart
      this._seekOnStart = 0
      a.addEventListener('loadedmetadata', () => {
        if (this._audio !== a) return
        if (seekTo > 0) a.currentTime = Math.min(seekTo, a.duration || seekTo)
        this._scriptEvents = parseScriptTags(scene.script, a.duration)
        if (onDuration) onDuration(a.duration)
      })
      a.addEventListener('timeupdate', () => {
        if (this._audio !== a) return
        this._processScriptEvents()
        this._momentAtTime(scene, a)
        this._hud?.setTime(this._sceneTime())
      })
      if (onEnded) a.addEventListener('ended', () => { if (this._audio === a) onEnded() }, { once: true })
      // A missing file or no network: the track errors and never ends, so the stage, the captions and the move
      // on all stood still. Silence of the scene's own length takes its place and every one of them carries on.
      a.addEventListener('error', () => {
        if (this._audio !== a || a.src.startsWith('blob:')) return
        console.warn('lesson-player: narration did not load, playing the scene silently', scene.audio_url)
        a.src = silentWavUrl(sceneSeconds(scene))
        if (!this.playbackPaused) a.play().catch(() => {})
      })
      a.play().catch(e => {
        console.warn('lesson-player: autoplay blocked', e)
        // The browser wants a click first (Safari with no unlocked element left): ask for one, or
        // the scene never ends and the subtitles stand still with it.
        if (isAutoplayBlock(e) && this._audio === a) this.soundBlocked = true
      })
      return a
    },

    // ── Game scene (quiz / strategy / debate) ──────────────────────────
    // Render the scene's backdrop like a normal slide, then run the challenge. If a spoken intro was
    // narrated we play it first and start the game when it ends (via _afterSceneAudio); with no audio
    // we go straight into the challenge — a quiz used to be silently skipped when its intro had no audio.
    _playGameScene (index, scene) {
      if (scene.image_url || scene.shots?.length) {
        this._showShot(scene.shots?.[0], scene.image_url, scene.image_loop)
      } else {
        this._showFlatColor(scene.background_color, scene.background_gradient)
      }
      if (scene.audio_url) {
        this._startNarration(scene, { onEnded: () => this._afterSceneAudio(index, scene) })
      } else {
        this._afterSceneAudio(index, scene)   // no narration → begin the quiz/challenge now
      }
    },

    // ── Map block slide ────────────────────────────────────────────────
    async _playMapScene (index, scene) {
      // Silence any narration carried over from the previous scene.
      if (this._audio && !this._audio.paused) { this._audio.pause(); this.audioPlaying = false }

      const cfg = scene.config || {}
      const mode = cfg.playback_mode === 'timed' ? 'timed' : 'interactive'

      // The lesson's one map (see mapSceneOpts): mounted as the lesson loaded, or now if it was not.
      const epoch = this._playEpoch
      const live = await this._ensureMap(cfg)
      if (epoch !== this._playEpoch) return   // the class moved on while the map mounted
      if (!live) { console.warn('lesson-player: map block failed to load, skipping map scene'); this._advanceScene(index); return }
      // Always, even on a map just mounted for this scene: showScene also ends a warm still flying the hidden
      // map through frames (the preload's), and puts the camera back on this scene's opening.
      // Out of sight until now (another kind of scene, or the title): open on this scene's frame, no glide.
      live.showScene({ ...mapSceneOpts(cfg), jump: !_mapShown })
      this._showMapHost(true)
      // Texts and pictures pinned to a place follow the map as the class pans and zooms.
      this._pinTextsToMap()
      this._pinArtToMap()
      // This scene's camera move, and the next map scene's frames: fetched now, so no tile loads on screen.
      this._prefetchMapViews(index)

      // Narrate the map as a VOICE-OVER, exactly as a voyage leg does. A map scene is paced by the
      // map itself (interactive Continue, or the timed hold below), never by the length of the
      // audio, so this must not be wired to _afterSceneAudio or it would advance the queue twice.
      // Without this the script authored for a map scene was generated and stored but never heard.
      // A timed map with a narrator moves on when the narrator is done, like every other scene: holding it for
      // its full Hold left seconds of silence and then a new map between two sentences (Bart 11-13). The Hold
      // times a map without narration. (Wired to the map's own advance, never _afterSceneAudio, see above.)
      const timed = mode === 'timed'
      const advanceIn = (ms) => {
        _mapTimer?.cancel()
        _mapTimer = createPausableTimeout(() => this._advanceFromMap(index), ms, { paused: this.playbackPaused })
      }
      if (scene.audio_url) {
        // Walk the camera through the focus cities in the order the script names them, paced to
        // this narration. Started once the duration is known rather than at mount because the
        // pacing needs it, and MapLibre needs the style up before it will ease anywhere.
        this._startNarration(scene, {
          onDuration: (sec) => this._startMapItinerary(sec * 1000),
          onEnded: timed ? () => advanceIn(MAP_NARRATION_BEAT_MS) : null,
        })
      } else {
        this._startMapItinerary(null)   // no narration — the itinerary's own natural pace
        if (timed) advanceIn(Math.max(2, Number(cfg.hold_seconds) || 7) * 1000)
      }

      this.showMapContinue = (mode === 'interactive')
    },

    /**
     * The host the lesson's one map lives in: beside the voyage/gallery stage (which empties itself
     * between scenes), the same box and layer, shown only while a map scene plays.
     */
    _mapKeepHost () {
      let keep = document.getElementById('lesson-map-keep')
      if (keep) return keep
      const stage = document.getElementById('lesson-map-stage')
      if (!stage) return null
      keep = document.createElement('div')
      keep.id = 'lesson-map-keep'
      keep.className = stage.className
      keep.setAttribute('lang', stage.getAttribute('lang') || '')
      keep.style.visibility = 'hidden'
      keep.style.pointerEvents = 'none'
      keep.setAttribute('aria-hidden', 'true')
      stage.parentNode.insertBefore(keep, stage)
      return keep
    },

    _showMapHost (on) {
      const keep = document.getElementById('lesson-map-keep')
      _mapShown = !!on
      if (!keep) return
      keep.style.visibility = on ? 'visible' : 'hidden'
      keep.style.pointerEvents = on ? '' : 'none'
      keep.setAttribute('aria-hidden', on ? 'false' : 'true')
      if (on) { try { _mapInstance?.map?.resize() } catch (_) {} }
    },

    /** Mount the lesson's map (once), on `cfg`'s scene. Resolves to the map block, or null. */
    _ensureMap (cfg) {
      if (_mapInstance) return Promise.resolve(_mapInstance)
      if (_mapLoading) return _mapLoading.promise
      const loading = { cfg, promise: null }
      _mapLoading = loading
      loading.promise = (async () => {
        // The MapLibre map block (+ its ~1 MB chunk) loads on demand; the module sets window.renderLessonMap.
        if (!window.renderLessonMap) {
          try { await import('./lesson-map.js') } catch (e) {
            console.warn('lesson-player: map block failed to load', e)
            if (_mapLoading === loading) _mapLoading = null
            return null
          }
        }
        if (_mapLoading !== loading) return _mapInstance   // torn down meanwhile
        const keep = this._mapKeepHost()
        if (!keep || !window.renderLessonMap) return null
        keep.innerHTML = ''
        // Inner child: MapLibre stamps position:relative on its container, which would collapse
        // a full-bleed host to height 0.
        const inner = document.createElement('div')
        inner.style.width = '100%'
        inner.style.height = '100%'
        keep.appendChild(inner)
        _mapInstance = window.renderLessonMap(inner, { ...mapSceneOpts(cfg), projection: 'mercator', interactive: true })
        _mapInstance.setInteractive?.(cfg.playback_mode !== 'timed')
        return _mapInstance
      })()
      return loading.promise
    },

    /** As the lesson loads: mount the map behind the title, then load the first map scenes' ground. */
    async _preloadMap () {
      const first = _sceneQueue.findIndex(s => s.kind === 'map')
      if (first < 0) return
      const live = await this._ensureMap(_sceneQueue[first].config || {})
      if (live && !_mapShown) this._warmNextMap(_sceneQueue[first])
    },

    /** While the map is out of sight: fly it through the next map scene's frames, so their tiles are in. */
    _warmNextMap (from) {
      if (!_mapInstance?.warmScene) return
      const start = from ? _sceneQueue.indexOf(from) : this._sceneIndex + 1
      const next = _sceneQueue.slice(Math.max(0, start)).find(s => s.kind === 'map')
      if (next) _mapInstance.warmScene(next.config || {}).catch(() => {})
    },

    /** On screen: fetch (never fly to) this map scene's camera frames and the next map scene's. */
    _prefetchMapViews (index) {
      if (!_mapInstance?.prefetchScene) return
      const next = _sceneQueue.slice(index + 1).find(s => s.kind === 'map')
      for (const s of [_sceneQueue[index], next]) if (s) _mapInstance.prefetchScene(s.config || {}).catch(() => {})
    },

    /**
     * Begin the focus-city tour for the map block now on screen.
     *
     * Waiting for the style is the map block's own business (see whenStyleReady in lesson-map.js) —
     * it is the only thing that knows when its style is up, and it has to get this right for the
     * palette too.
     *
     * @param {number|null} totalMs the narration duration to pace against, or null for the default
     */
    _startMapItinerary (totalMs) {
      try { _mapInstance?.startItinerary?.({ totalMs }) } catch (e) { console.warn('lesson-player: itinerary failed', e) }
    },

    // ── Voyage tour leg (kind 'voyage') ────────────────────────────────
    /**
     * Build the persistent voyage map for `scene`, opening on that scene's first frame.
     *
     * The tour is told which scene it is being built for (`start`, `camera`) so the map opens where
     * the scene begins instead of loading one view and then moving to another, which the class saw
     * as the map arriving late and jumping into place.
     */
    _buildVoyageTour (stage, scene) {
      const cfg = scene.config || {}
      stage.innerHTML = ''
      const inner = document.createElement('div')
      inner.style.width = '100%'
      inner.style.height = '100%'
      stage.appendChild(inner)
      // Period place labels come from the landfalls themselves — each voyage scene's location
      // pinned at its leg's arrival. The teacher hides modern cities/borders via game_config.voyage_map.
      const { mine, views, intro } = voyageScenes(cfg.voyage)
      const legLabels = mine
        .filter(s => s.location)
        .map(s => ({
          text: s.location,
          leg: Number((s.config || {}).leg) || 0,
          // Overview scene = the port the voyage leaves from; the rest = the leg's landfall.
          at: (s.config || {}).overview ? 'depart' : 'arrive',
        }))
      const sail = storedSail(cfg.timeline)
      _voyageInstance = window.renderVoyageTour(inner, {
        voyage: cfg.voyage,
        def: voyageDef(lesson, cfg.voyage),
        // The lesson's Globe switch, lesson-wide like the editor's (old 'view' values are ignored: see voyageView()).
        view: lesson.game_config?.voyage_globe === true ? 'globe' : 'flat',
        routeLine: lesson.game_config?.route_line || null, // styled/animated trail (lesson-wide)
        mapOptions: lesson.game_config?.voyage_map || null, // hide cities/borders, show place labels
        legLabels,
        paintedFog: lesson.game_config?.voyage_fog || null, // teacher-painted undiscovered regions
        overviewAnim: cfg.overview_anim || null,            // itinerary: draw the route on
        // Where the map opens: this scene's own first frame.
        start: voyageStart(cfg, { cameraHold: cameraEnd(cfg.timeline), sailStart: sail?.start || 0 }),
        camera: cameraEnd(cfg.timeline) ? openingCamera(cfg.timeline) : null,
        views,
        intro,
        // On each arrival: show the carousel controls + start the 10s auto-advance.
        onArrived: () => { this.showMapContinue = true; this._startStageAuto(_sceneQueue[this._sceneIndex]) },
        // The stop's panel closed by itself after its time: move on once the voice is done, with no second wait.
        onStopAutoClosed: () => { _stageGo = true },
        // The class pressed Continue on a stop's panel: on to the next scene now, the voice included.
        onStopContinue: () => { _stageGo = false; this._cancelVoyageAuto(); this.advanceMap() },
      })
      _voyageInstance.voyageId = cfg.voyage
    },

    /**
     * While the scenes before a voyage play: fetch that voyage's tiles into the browser cache.
     *
     * The trip's tiles (about 9 MB for Marco Polo) used to be asked for the moment the first voyage
     * scene started, on top of the map it was drawing; on a classroom laptop that is where the map
     * arrived late. Started a few seconds into the scene, so this scene's own pictures and voice go
     * first, and fetched at low priority. Needs the lesson's map block, whose style names the same
     * tile sets; a lesson without one warms at the voyage, as before.
     */
    _warmVoyageAhead (index) {
      const next = _sceneQueue.slice(index + 1).find(s => s.kind === 'voyage')
      const id = next?.config?.voyage
      if (id == null || _voyageWarmed.has(id) || _voyageInstance?.voyageId === id || !_mapInstance?.map) return
      _voyageWarmed.add(id)
      setTimeout(async () => {
        try {
          const { warmVoyageTiles } = await import('./voyage-tour.js')
          const { views, intro } = voyageScenes(id)
          const asked = await warmVoyageTiles(_mapInstance?.map, {
            voyage: id, def: voyageDef(lesson, id), mapOptions: lesson.game_config?.voyage_map || null, views, intro,
          })
          if (!asked) _voyageWarmed.delete(id)   // no map or no style yet: the next scene tries again
        } catch (_) { _voyageWarmed.delete(id) }
      }, VOYAGE_WARM_DELAY_MS)
    },

    /**
     * A lesson that opens on a voyage builds its map while the title screen is up.
     *
     * The map, its tiles, the ship and the route all load behind the title, out of sight, so the
     * first scene starts on a finished map instead of loading one in front of the class. Only for
     * the scene the lesson will actually start on; any other first scene leaves the stage alone.
     */
    async _prewarmVoyage () {
      if (TITLE_PREVIEW || _voyageInstance) return
      const scene = _sceneQueue[this._startSceneIndex || 0]
      if (scene?.kind !== 'voyage') return
      try {
        if (!window.renderVoyageTour) await import('./voyage-tour.js')
        await window.voyageSeaGridReady   // ships round the land: the mask first (sea-route.js)
      } catch (_) { return }   // the scene itself retries, and says so
      // Start may have been pressed while the module loaded: then the scene builds its own map.
      if (this.phase !== 'TITLE_SCREEN' || _voyageInstance || !window.renderVoyageTour) return
      const stage = document.getElementById('lesson-map-stage')
      if (!stage) return
      // Laid out at full size (a map in a display:none box has no size to frame), but not drawn
      // and not clickable over the title screen.
      stage.style.visibility = 'hidden'
      stage.style.display = 'block'
      try { this._buildVoyageTour(stage, scene) } catch (e) {
        console.warn('lesson-player: voyage prewarm failed', e)
        _voyageInstance = null
        stage.style.display = 'none'
        stage.style.visibility = ''
        stage.innerHTML = ''
      }
    },

    async _playVoyageScene (index, scene) {
      // (_playScene has already silenced the previous scene's narration.)
      const cfg = scene.config || {}

      // Narrate the leg as a VOICE-OVER while the ship sails. Deliberately not wired to
      // _afterSceneAudio: a voyage leg is paced by the map (onArrived → showMapContinue →
      // _startStageAuto), not by the length of the audio, so the track must never advance
      // the queue. Without this the narration authored for each leg was generated and stored
      // but never heard.
      if (scene.audio_url) this._startNarration(scene)
      if (!window.renderVoyageTour) {
        try {
          await import('./voyage-tour.js')
        } catch (e) {
          console.warn('lesson-player: voyage tour failed to load — skipping scene', e)
          this._advanceScene(index)
          return
        }
      }
      try { await window.voyageSeaGridReady } catch (_) { /* no mask: the route is drawn as stored */ }
      const stage = document.getElementById('lesson-map-stage')
      if (!stage || !window.renderVoyageTour) { this._advanceScene(index); return }
      stage.style.display = 'block'
      stage.style.visibility = ''   // built ahead behind the title screen (_prewarmVoyage)
      this.showMapContinue = false
      // ONE persistent map for the whole voyage — build it once, then play each leg on it (no
      // rebuild/re-fit between scenes). The map/ships/fog/trail survive; playLeg eases the camera.
      // A map of ANOTHER voyage is not this one's: a lesson can hold two (Tasman sailed twice), and
      // the map built behind the title is the opening scene's, while Continue may resume elsewhere.
      if (_voyageInstance && _voyageInstance.voyageId !== cfg.voyage) {
        try { _voyageInstance.destroy() } catch (_) { /* already gone */ }
        _voyageInstance = null
      }
      if (!_voyageInstance) this._buildVoyageTour(stage, scene)
      // Texts and pictures pinned on this voyage follow its map as it flies.
      this._pinTextsToMap()
      this._pinArtToMap()
      // The itinerary scene: the whole voyage on one screen, no leg sailed. Same branch the editor
      // takes (see step3-scene-configurator) — without it the player sailed leg 0 instead, so a
      // scene the teacher had set to Overview arrived as just another waypoint.
      if (cfg.overview) {
        // Already fitted when it appears — no fly-in. A lesson that opens by panning across the
        // world before it settles reads as the map loading, not as the itinerary being presented.
        // Coming back to it from a leg is different: the class has been on this map, so it zooms out
        // the way it zoomed in, instead of cutting to the wide view.
        // The journey is a clip on its timeline (anim/sail-clip.js): the traveller sets off at its start and lands
        // at its end. The one map serves every voyage scene, so this scene hands over its own reveal.
        const voyageLegs = _voyageInstance.legCount?.() ?? voyageDef(lesson, cfg.voyage)?.legs?.length ?? 0
        const journey = journeyLeg(cfg, voyageLegs)
        const clip = journey ? sailClip(cfg.timeline, journey) : null
        _voyageInstance.showOverview({
          animate: !!_voyageInstance.played,
          anim: clip
            ? { route: 'sail', duration: clip.end - clip.start, delay: clip.start, stops: cfg.overview_anim?.stops ?? true }
            : (cfg.overview_anim || null),
        })
        _voyageInstance.played = true
        // Nothing sails, so no arrival will ever fire: hand the class the same controls a landfall
        // gets — side arrows and the 10s auto-advance — or the lesson would stop here for good.
        this.showMapContinue = true
        this._startStageAuto(scene, { voyageLegs })
        return
      }
      // A camera keyed in the timeline IS the opening (the space intro is seeded there): the built-in fly-in
      // stands down and the ship waits for the camera to finish.
      const camHold = cameraEnd(cfg.timeline)
      // The crossing's own clip on the timeline (anim/sail-clip.js): when the ship sets off and how long it sails.
      // Without one the leg sets off after the camera and sails as long as its dates say.
      const sail = storedSail(cfg.timeline)
      _voyageInstance.played = true
      _voyageInstance.playLeg(Number(cfg.leg) || 0, {
        intro: voyageStart(cfg, { cameraHold: camHold, sailStart: sail?.start || 0 }).intro,
        holdMs: (sail ? sail.start : camHold) * 1000,
        sailMs: sail ? (sail.end - sail.start) * 1000 : 0,
        cameraUntilMs: camHold * 1000,
        stopImages: cfg.stop_images || [],
        gallery: cfg.gallery || null,
        hotspot: cfg.hotspot || null,
        checkpoints: cfg.checkpoints || [],
      })
    },

    // ── Stage slide auto-advance (voyage landfall, gallery) ─────────────
    //
    // A stage slide that asks nothing of the class moves on by itself once its narration and a
    // short look are done, like a story scene (rules + timing in scene/stage-auto.js). This used
    // to run on voyage lessons only, and a gallery never started it at all, so every gallery sat
    // on its last image until somebody pressed Next.
    //
    // It must outlast the narration: this used to advance on a flat ten seconds from the ship's
    // arrival, and a leg with thirty seconds to say was cut mid-sentence ("hij is om Australië
    // heen gevaren zonder het te zien,"). So the voice decides; the floor is for a silent slide.
    _startStageAuto (scene, { voyageLegs = 0 } = {}) {
      this._cancelVoyageAuto()
      _stageGo = false
      const floorMs = stageFloorMs(scene, { voyageLegs })

      let elapsed = 0
      let last = performance.now()
      let silentAt = null        // when the narration finished, measured on the same clock

      const tick = (now) => {
        // Hold the countdown while the landfall gallery is open, or while the student has paused —
        // an auto-advance that fires on a paused stage is just a lost stop.
        if (!window.__voyageGalleryOpen && !this.playbackPaused) elapsed += now - last
        last = now

        // `ended` rather than `paused`: a student who pauses mid-sentence has not finished hearing
        // it, and must not have the stop taken away when they come back. `error` is here because a
        // track that fails to load never ends, and without it the lesson would simply stop.
        const audio = this._audio
        const speaking = audio && !audio.ended && !audio.error
        if (!speaking && silentAt === null) silentAt = elapsed

        const { progress, done } = stageAdvance({ elapsed, silentAt, floorMs })
        this.autoAdvanceProgress = progress
        // A stop panel that already had its time (Bart 2026-11-30: "it should just continue and not wait another
        // time") moves on as soon as the voice is done, never after a second floor on the bare map.
        if (done || (_stageGo && silentAt !== null && !this.playbackPaused && !window.__voyageGalleryOpen)) { _stageGo = false; this.advanceMap(); return }
        _autoAdvanceRaf = requestAnimationFrame(tick)
      }
      _autoAdvanceRaf = requestAnimationFrame(tick)
    },
    _cancelVoyageAuto () {
      if (_autoAdvanceRaf) { cancelAnimationFrame(_autoAdvanceRaf); _autoAdvanceRaf = null }
      this.autoAdvanceProgress = 0
    },

    // ── Image gallery (kind 'gallery') — auto-cycling slideshow that moves on by itself ──
    //
    // Narrated like a map block: a VOICE-OVER (subtitles and all), not wired to _afterSceneAudio;
    // the stage countdown (_startStageAuto) moves on once the voice and the images are done. And paced like the map's itinerary: once the narration's length is known
    // the images spread across it, instead of a fixed 5 s cycle that ran out long before the voice.
    // It used to stop the audio and never start its own, so the narration was generated but unheard.
    _playGalleryScene (index, scene) {
      const cfg = scene.config || {}
      const stage = document.getElementById('lesson-map-stage')
      if (!stage) { this._advanceScene(index); return }
      stage.style.display = 'block'
      stage.innerHTML = ''
      const gallery = _galleryInstance = renderGallery(stage, cfg)
      if (scene.audio_url) {
        this._startNarration(scene, { onDuration: (sec) => { if (_galleryInstance === gallery) gallery.pace(sec * 1000) } })
      }
      // Next still leaves early; otherwise it moves on once the voice and the images are done.
      this.showMapContinue = true
      this._startStageAuto(scene)
    },

    // A whole scene that is one film. The embed is already full-bleed on the stage (see the
    // bg_embed block in _playScene), so all that is left is to stop any narration still running
    // and hand the pacing to the class: a video runs as long as it runs, and Continue moves on.
    _playVideoScene (index, scene) {
      if (this._audio && !this._audio.paused) { this._audio.pause(); this.audioPlaying = false }
      this._teardownStageScene()   // a map/gallery stage from the scene before would cover the film
      if (!scene.config?.bg_embed?.src) { this._showFlatColor(scene.background_color, scene.background_gradient) }
      this.showMapContinue = true
    },

    // Called by Next on a stage slide (interactive) and the timer (timed).
    advanceMap () {
      this._advanceFromMap(this._sceneIndex)
    },

    // The deck's skip controls. Prev / next work like a music player's: they are there on every
    // scene, greyed out on a quiz (a student answers it, never skips it) unless the viewer is the
    // teacher testing their own lesson.
    get _hasSlides () {
      return _sceneQueue.length > 1
    },
    get canSkip () {
      if (!this._hasSlides) return false
      const onQuiz = this.currentIsGame || this.phase === 'GAME_BRIEF'
      return !onQuiz || !!lesson.can_skip_quiz
    },
    // A stage slide's Next finishes the scene, so it is always allowed; a jump is only allowed into
    // a scene the student already reached.
    get hasNextSlide () {
      if (this.chapterCardOn) return true   // Next skips the chapter card
      // A scene that ends in choices or a jump: Next brings up the choice card or makes the jump.
      const route = routeAfter(_sceneQueue, this._sceneIndex).kind
      if (route === 'choose' || route === 'jump') return !this._closeLinkChoices
      // An ending marked mid-list: Next finishes the lesson (a map or video scene can only end through Next).
      if (isEnding(_sceneQueue[this._sceneIndex])) return true
      if (this._sceneIndex >= _sceneQueue.length - 1) return false
      return this.showMapContinue || this._sails || this.mayEnter(this._sceneIndex + 1)
    },

    // Next slide (→). A stage slide leaves through its own exits (Build Out, the voyage's persistent
    // map); a narrated scene jumps like a chapter click.
    nextSlide () {
      if (this.chapterCardOn) { this.skipChapterCard(); return }
      if (!this.canSkip) return
      if (this.showMapContinue || this._sails) { this.advanceMap(); return }
      // A scene that ends in choices, a jump or the end goes there, not to the next one in the list.
      const route = routeAfter(_sceneQueue, this._sceneIndex).kind
      if (route === 'choose' || route === 'jump' || isEnding(_sceneQueue[this._sceneIndex])) {
        if (this._closeLinkChoices) return   // the choice card is already up: the class taps a choice
        this._stopAudio()
        this._advanceSceneNow(this._sceneIndex)
        return
      }
      this.goToChapter(this._sceneIndex + 1)
    },

    // Previous slide (←). Replays the previous scene from its start.
    previousSlide () {
      // Step over a game the class already played: those are never replayed (mayEnter).
      // A scene the class reached by a link: Back returns the way it came, one jump at a time.
      const last = this._trail?.[this._trail.length - 1]
      const came = last && last.to === this._sceneIndex ? this._trail.pop().from : null
      let i = came ?? this._sceneIndex - 1
      while (i >= 0 && !this.mayEnter(i)) i--
      if (i < 0) return
      this._teardownStageScene(false, _sceneQueue[i])
      this._sceneIndex = i
      this._playScene(i)
    },

    // `next`: the scene about to play. The lesson keeps its one map (see mapSceneOpts); a map scene next keeps it on screen.
    _teardownStageScene (full = false, next = null) {
      _mapTimer?.cancel()
      _mapTimer = null
      this._cancelVoyageAuto()
      // The map stays mounted (one per lesson): the next map scene puts itself on it. Any other scene hides it.
      const keepMap = !full && next?.kind === 'map'
      if (_mapInstance && !full) {
        try { _mapInstance.stopItinerary?.() } catch (_) {}
        if (!keepMap && _mapShown) { this._textLayer?.setProjector(null); this._showMapHost(false); this._warmNextMap(next) }
      }
      // A lesson that sails keeps ONE persistent map across all legs — between scenes we only stop the
      // sail (playLeg re-drives it) and keep the map alive. Full teardown runs at lesson end /
      // player unmount (below), or when leaving voyage for a different scene kind.
      if (_voyageInstance && this._sails && !full) {
        // The voyage's stage sits over the map's host: out of the way for a map scene (the next leg shows it again).
        if (keepMap) { const st = document.getElementById('lesson-map-stage'); if (st) st.style.display = 'none' }
        this.showMapContinue = false
        return
      }
      if (_galleryInstance) { try { _galleryInstance.destroy() } catch (_) {} _galleryInstance = null }
      this._textLayer?.setProjector(null)   // map gone — pinned labels fall back to screen spots
      if (full) {
        if (_mapInstance) { try { _mapInstance.destroy() } catch (_) {} }
        _mapInstance = null; _mapShown = false; _mapLoading = null
        document.getElementById('lesson-map-keep')?.remove()
      }
      if (_voyageInstance) { try { _voyageInstance.destroy() } catch (_) {} _voyageInstance = null }
      const stage = document.getElementById('lesson-map-stage')
      // visibility: a map built ahead behind the title screen (_prewarmVoyage) that never played
      if (stage) { stage.style.display = 'none'; stage.style.visibility = ''; stage.innerHTML = '' }
      this.showMapContinue = false
    },

    _advanceFromMap (index) {
      // A map inside a story game ends like any scene: a question opens its choice, the last shot of the
      // chosen run its consequence. The map stays up under the overlay; the next scene tears it down.
      if (this._storyGame?.handleSceneEnd(index, _sceneQueue[index])) { this.showMapContinue = false; return }
      // Exits BEFORE the teardown: tearing the stage down first removes the very layers that are
      // supposed to be leaving, so the teacher's Build Out would never be seen on a map scene.
      this._afterExits(() => {
        this._teardownStageScene(false, _sceneQueue[index + 1])
        this._advanceSceneNow(index)
      })
    },

    /**
     * Let this scene's layers leave, then carry on.
     *
     * Runs `done` immediately when nothing is animating out, so an undecorated lesson keeps its
     * current pacing exactly. The wait is capped: a teacher can set a 10s delay on a layer, and a
     * class should not sit looking at a finished scene for that long because one icon is late.
     */
    _afterExits (done) {
      let wait = 0
      try { wait = this._artLayer?.playExits?.() || 0 } catch (_) { wait = 0 }

      clearTimeout(this._exitTimer)
      if (wait <= 0) { done(); return }
      this._exitTimer = setTimeout(done, Math.min(wait, MAX_EXIT_WAIT_MS))
    },

    // Advance to the next queued scene, or end the run — after the layers have left.
    _advanceScene (index) {
      this._afterExits(() => this._advanceSceneNow(index))
    },

    // Where the lesson goes after a scene: the next one in the list, or where the scene's links say
    // (scene/scene-links.js): an ending, a straight jump, or a choice the class taps.
    _advanceSceneNow (index) {
      this._tel.log('scene_completed', { sceneIndex: index, sceneId: _sceneQueue[index]?.id })
      const route = routeAfter(_sceneQueue, index)
      if (route.kind === 'next') {
        this._sceneIndex = route.index
        this._playScene(route.index)
      } else if (route.kind === 'jump') {
        this._followLink(index, route.index)
      } else if (route.kind === 'choose') {
        const host = document.getElementById('lesson-stage')
        if (!host) { this._followLink(index, route.links[0].index); return }
        _stageSound.hold(_sceneQueue)
        const close = showLinkChoices(host, route.links, _sceneQueue, (link) => {
          this._hushChoices()
          this._closeLinkChoices = null
          this._tel.log('scene_link_chosen', { sceneIndex: index, sceneId: _sceneQueue[index]?.id, to: link.to })
          this._followLink(index, link.index)
        })
        this._closeLinkChoices = () => { this._hushChoices(); close() }
        this._speakChoices(_sceneQueue[index]?.choices_audio_url)
      } else {
        this._onAudioEnded()
      }
    },

    // The narrator asks and reads the choices out as the card fades in (App\Services\Lessons\ChoicePrompt).
    // It starts once the buttons have risen, and never holds the class: a tap stops it and jumps.
    _speakChoices (url) {
      this._hushChoices()
      if (!url) return
      this._choicesAudioTimer = setTimeout(() => {
        this._choicesAudioTimer = null
        const a = this._choicesAudio = leaseAudio(url)
        a.volume = this.audioMuted ? 0 : this.volumeLevel
        a.play().catch(() => {})
      }, 500)
    },

    _hushChoices () {
      clearTimeout(this._choicesAudioTimer)
      this._choicesAudioTimer = null
      releaseAudio(this._choicesAudio)
      this._choicesAudio = null
    },

    // A jump by a link: Back from the scene it lands on returns to the scene the class came from.
    _followLink (from, to) {
      this._trail = [...(this._trail || []), { from, to }]
      this._teardownStageScene(false, _sceneQueue[to])
      this._sceneIndex = to
      this._playScene(to)
    },

    _onAudioEnded () {
      if (this.phase === 'GAME_BRIEF') {
        this._transitionToGameActive()
      } else {
        // End of the narrative. Games are now driven by their own kind='game' scene, so the
        // old end-of-narration team reveal is no longer the fallback — finish the lesson.
        this._endLesson()
      }
    },

    _transitionToGameBrief () {
      this.phase = 'GAME_BRIEF'
      this._moveAvatarTo('right-centre')

      // Narrate the setup if a brief-audio segment exists, but DON'T auto-advance — the challenge
      // stays on screen until the teacher taps "Begin the challenge" (beginGame), so students have
      // time to read the story-aligned scenario.
      if (lesson.game_brief_audio_url) {
        this._audio = new Audio(lesson.game_brief_audio_url)
        this._attachAudioListeners()
        this._audio.play().catch(() => {})
      }
    },

    _transitionToGameActive () {
      if (this.phase === 'TIME_UP') return
      this.phase = 'GAME_ACTIVE'

      if (this._audio && !this._audio.paused) this._audio.pause()
      this._moveAvatarTo('bottom-right')

      this.timerSeconds = lesson.game_duration_seconds ?? this._gameDurationSecs
      this._showBigTimer()

      // Show big timer for 5 seconds then shrink to HUD
      setTimeout(() => this._hideBigTimer(), BIG_TIMER_MS)

      this._startTimer()

      // Schedule intel drop if configured
      if (lesson.intel_drop_at_seconds) {
        const msUntilDrop = lesson.intel_drop_at_seconds * 1000
        setTimeout(() => this._triggerIntelDrop(), msUntilDrop)
      }
    },

    // ── Game flow (driven by a kind='game' scene) ──────────────────────
    // When narration reaches a game scene we play its intro audio, then show the
    // story-aligned challenge brief. The teacher taps "Begin the challenge" to start
    // the timer and "Continue the lesson" afterwards to return to the narrative.
    _afterSceneAudio (index, scene) {
      // Story game: branch scenes hand control to the engine (choice overlay after a
      // question, delta/consequence/game-over flow after a chosen option).
      if (this._storyGame?.handleSceneEnd(index, scene)) { _stageSound.hold(_sceneQueue); return }
      // A power-meter moment the narration reached the end of (or one timed past the narration).
      if (this._momentDue(index, scene)) {
        this._beginMoment(index, scene, () => this._afterSceneAudio(index, scene))
        return
      }
      // The story has shown what happened after a predict moment: now the debrief (why?).
      if (this._pendingDebrief?.index === index) {
        this._beginPredictDebrief(() => this._afterSceneAudio(index, scene))
        return
      }
      if (scene && scene.kind === 'game') {
        this._gameResumeIndex = index + 1
        this.canResumeAfterGame = this._gameResumeIndex < _sceneQueue.length
        // Quiz segments show the actual questions inline (navigable card overlay); predict and
        // team moments run on the class screen; the timer/teams brief belongs to strategy games
        // only. A game scene with nothing to run is skipped (game-flow.js).
        const { flow, questions } = gameFlowFor(scene, lesson.quiz_questions, lesson.game_type)
        if (flow === 'quiz') { this._beginQuizFlow(questions, scene.quiz_shuffle, scene.id ?? null); return }
        if (flow === 'predict') { this._beginPredictFlow(index, scene); return }
        if (flow === 'team') { this._beginTeamFlow(scene); return }
        if (flow === 'caravan') { this._beginCaravanFlow(scene); return }
        if (flow === 'strategy') { this._beginGameFlow(scene); return }
        this.canResumeAfterGame = false
      }
      this._advanceSceneNow(index)
    },

    /**
     * The map a pinned text or picture follows: the map block's, or a voyage's (Bart 11-23, a pinned
     * picture on a voyage scene did not stick to the map). Null when no map is on the stage.
     */
    _pinMap () {
      const m = (_mapShown ? _mapInstance : null) || _voyageInstance
      return m && typeof m.textProjector === 'function' && m.map ? m : null
    },

    _pinTextsToMap () {
      const m = this._pinMap()
      const host = document.getElementById('lesson-text-overlay')
      if (!m || !host || !this._textLayer) return
      this._textLayer.setProjector(m.textProjector(host))
      if (!m.map.__textMoveBound) {
        m.map.__textMoveBound = true
        m.map.on('move', () => this._textLayer?.refreshPositions())
      }
    },

    _pinArtToMap () {
      const m = this._pinMap()
      if (!m || !this._artLayer?.host) return
      this._artLayer.setProjector(m.textProjector(this._artLayer.host))
      if (!m.map.__artMoveBound) {
        m.map.__artMoveBound = true
        m.map.on('move', () => this._artLayer?.refreshPositions())
      }
    },

    async _renderSceneTexts (scene) {
      const host = document.getElementById('lesson-text-overlay')
      if (!host) return
      const texts = scene?.config?.texts || []
      if (!texts.length && !this._textLayer) return
      const { TextOverlayLayer } = await import('./scene/TextOverlayLayer.js')
      this._textLayer = this._textLayer || new TextOverlayLayer(host, { editable: false })
      this._textLayer.setTexts(texts)
      // The map block may already be up (this import is async) — pin labels to it now.
      this._pinTextsToMap()
    },

    async _renderSceneHud (scene) {
      const req = this._hudReq = (this._hudReq || 0) + 1   // a quick skip must not land the scene before's hud
      const host = document.getElementById('lesson-hud')
      const hud = scene?.config?.hud || null
      if (!host || (!hud && !this._hud)) return
      const { TeamHud } = await import('./scene/TeamHud.js')
      if (req !== this._hudReq) return
      this._hud = this._hud || new TeamHud(host)
      this._hud.set(hud)
    },

    // Balloons sit in the plate's box, the same box as the figures, so a mouth given in % of it
    // lands on the drawn mouth at any screen shape.
    async _renderSceneBalloons (scene) {
      const req = this._balloonReq = (this._balloonReq || 0) + 1
      const host = document.getElementById('lesson-balloons')
      if (!host) return
      // A split scene's balloons live in its panels (SplitStage).
      const lines = sceneMode(scene?.config) === 'split' ? [] : (scene?.config?.lines || [])
      if (!lines.length && !this._balloons) return
      const { BalloonLayer } = await import('./scene/BalloonLayer.js')
      this._balloons = this._balloons || new BalloonLayer(host)
      const layers = (scene.shots || [])[0]?.layers
      const cover = (layers || []).find(l => l?.url && !isClipartLayer(l))
      const aspect = (scene.config || {}).background_fit === 'contain' && cover ? await plateAspect(cover.url) : null
      if (req !== this._balloonReq) return
      fitToPlate(host, host.parentElement, aspect, layers)
      this._balloonSource = lines
      this._refreshBalloonText()
    },

    /** The balloons' words in the subtitle language when that is on and cached, else the original. */
    _refreshBalloonText () {
      if (_split) {   // a split scene: the same words, in its panels
        _split.setLines(this._splitLines(_sceneQueue[this._sceneIndex]?.config?.lines))
        if (this._audio) _split.setTime(this._sceneTime())
      }
      const host = document.getElementById('lesson-balloons')
      if (!this._balloons || !host) return
      const cached = Object.keys(this.ccSets[this.captionLang]?.texts || {}).length > 0
      const lang = this.captionsOn && cached ? this.captionLang : lesson.source_language
      host.lang = lang
      host.dir = this.ccDir(lang)
      this._balloons.setLines(this._splitLines(this._balloonSource))
      if (this._audio) this._balloons.update(this._sceneTime())
    },

    // Read-only clipart layers a teacher placed ON TOP of a voyage map. Same %-coordinate box as
    // the text overlay (both full-bleed, above the map stage), so a layer sits where the editor
    // showed it. Any non-voyage scene has no such layers → the host hides itself.
    async _renderSceneArtwork (scene) {
      // A number, not the scene: Alpine hands back a reactive proxy, never the object stored.
      const req = this._artReq = (this._artReq || 0) + 1
      const host = document.getElementById('lesson-voyage-art')
      if (!host) return
      // A split scene's figures live in its panels (SplitStage).
      const layers = sceneMode(scene.config) === 'split'
        ? []
        : ((scene.shots || [])[0]?.layers || []).filter(l => (l?.url || l?.embed || l?.kind === 'arrow') && isClipartLayer(l))
      if (!layers.length && !this._artLayer) { host.style.display = 'none'; return }
      const { ArtworkOverlay } = await import('./scene/ArtworkOverlay.js')
      this._artLayer = this._artLayer || new ArtworkOverlay(host, { readonly: true })
      const onTop = !!(scene.config || {}).clipart_on_top
      this._artLayer.setOnTop(onTop)
      this._artLayer.setStackLevels(30, 32)   // on the nodes: a z-index on the host would kill blending
      host.style.display = layers.length ? '' : 'none'
      // Whole image: the figures share the backdrop plate's box (see ParallaxScene), so their x/y
      // land on the same spot of the drawn floor at any screen shape. Otherwise the whole stage.
      const cover = ((scene.shots || [])[0]?.layers || []).find(l => l?.url && !isClipartLayer(l))
      const aspect = (scene.config || {}).background_fit === 'contain' && cover ? await plateAspect(cover.url) : null
      if (req !== this._artReq) return   // a newer scene took the stage while the plate loaded
      fitToPlate(host, host.parentElement, aspect, (scene.shots || [])[0]?.layers)
      // Layers pinned to a place need the map before they are seeded, or the first paint puts
      // them at whatever x/y the editor's camera happened to leave behind. Same projector, same
      // host box, as the text labels above.
      this._pinArtToMap()
      // Blend-into-scene samples its colours here; occlusion reads the plate's depth map.
      this._artLayer.setBackdrop(cover?.url, (scene.config || {}).backdrop_depth)
      // Groups of pictures (art-groups.js) carry their layers: set first, so the first paint is in place.
      this._artLayer.setGroups(sceneMode(scene.config) === 'split' ? null : (scene.shots || [])[0]?.groups)
      this._artLayer.setLayers(layers)
      // The stage its keys were set in: a keyed picture pinned to the map travels over the same places here.
      this._artLayer.setKeyBox(scene.config?.timeline?.box ?? null)
      // Each layer arrives the way the teacher set it in the Animate tab. Run after setLayers,
      // which rebuilds the nodes the animation targets.
      this._artLayer.playEntrances()
    },

    /**
     * The scene's keyframes (config.timeline), sampled every frame. Narration time when the scene
     * speaks, so a key the teacher dropped on a word lands on that word; wall time when it does not.
     * The loop ends with the scene: a new _playScene bumps _playEpoch.
     */
    _playSceneTimeline (scene) {
      if (this._timelineRaf) cancelAnimationFrame(this._timelineRaf)
      this._timelineRaf = null
      const timeline = scene?.config?.timeline
      const animated = hasAnimation(timeline)
      // A layer whose timeline bar ends before the scene does leaves on the same clock. Read from the
      // scene, not the overlay: the overlay is filled after the plate loads, a beat after this starts.
      const leaves = (scene?.shots || []).some((shot) => (shot?.layers || []).some((l) => Number.isFinite(l?.anim_until)))
      if (!animated && !leaves) return
      const epoch = this._playEpoch
      const started = performance.now()
      // Balloons keyframed like layers: the full-stage ones, or a split scene's in their panels.
      const balloonSink = { patch: (id, values) => { this._balloons?.applyValues(id, values); _split?.applyBalloonValues(id, values) } }
      // The background keyed like a layer: a split scene's panels, else the scene's own picture.
      const single = this._backgroundSource()
      const bgSink = { patch: (id, values) => (_split ? _split.backgrounds() : single).patch(id, values) }
      // Pictures and their groups: a split scene's groups live in its panels' overlays (group ids are unique per scene).
      const artSink = {
        setLayerProp: (id, property, value) => this._artLayer?.setLayerProp?.(id, property, value),
        setGroupProp: (id, property, value) => {
          this._artLayer?.setGroupProp?.(id, property, value)
          for (const p of _split?.panels ?? []) p.overlay?.setGroupProp?.(id, property, value)
        },
      }
      const camEnd = cameraEnd(timeline)
      // A silent scene's clock stands still while the class has paused, as its hold does (setPlaybackPaused).
      let silent = 0
      let last = started
      const clock = (now) => {
        if (!this.playbackPaused) silent += (now - last) / 1000
        last = now
        return scene.audio_url && (this._audio || this._preVoiceHold) ? this._sceneTime() : silent
      }
      const step = () => {
        if (epoch !== this._playEpoch) return
        const t = clock(performance.now())
        if (animated) {
          const frame = frameAt(timeline, t)
          if (t > camEnd) delete frame.camera   // the camera move is over: let the voyage camera have the map
          applyFrameTo(frame, { art: artSink, text: this._textLayer, bal: balloonSink, bg: bgSink, map: (_mapShown ? _mapInstance?.map : null) ?? _voyageInstance?.map, territory: _mapShown ? _mapInstance : null })
        }
        if (leaves) {
          this._artLayer?.applyLeaves(t)
          _split?.applyLeaves(t)   // a split scene's figures live in its panels
        }
        this._timelineRaf = requestAnimationFrame(step)
      }
      this._timelineRaf = requestAnimationFrame(step)
    },

    /**
     * This scene's picture as a background the timeline crops and fades (scene/background-crop.js):
     * the layered shot's plates when it has them, else the background layer showing now. It starts
     * where _showBgImage anchors the picture.
     */
    _backgroundSource () {
      const host = document.getElementById('background-layer')
      const top = isTopAnchored(normalizeFit(this._bgFit), this._bgFocus, 0, 0)
      return singleSource({
        base: { y: top ? parseFloat(PORTRAIT_TOP_CSS.split(' ')[1]) : 50 },
        draw: (crop) => {
          if (host?.querySelector('.px-layer-bg img')) return cropPlates(host, crop)
          const el = this._bgActive === 'A' ? this._bgLayerA : this._bgLayerB
          if (el) cropBox(el, crop)
        },
      })
    },

    // Quiz segment: step through the lesson's questions in the card overlay, then
    // resume the story where it left off.
    async _beginQuizFlow (questions, shuffleMode = 'per_player', quizSceneId = null) {
      this._tel.log('quiz_started', { sceneIndex: this._sceneIndex, sceneId: quizSceneId ?? undefined })
      const host = document.getElementById('lesson-game-overlay')
      if (!host) { this._resumeAfterQuiz(); return }
      const { QuizOverlay } = await import('./scene/QuizOverlay.js')
      this._quizOverlay = this._quizOverlay || new QuizOverlay(host)
      // Back on a quiz they finished: show their answers, never a second go (the teacher may retry).
      const quizIndex = this._sceneIndex
      const artwork = quizArtwork(_sceneQueue, quizIndex, lesson.cover_image_url || null)
      const finished = this._quizRuns.get(quizIndex)
      if (finished && !lesson.can_skip_quiz) {
        this._quizOverlay.review(finished, { artwork, onComplete: () => this._resumeAfterQuiz() })
        return
      }
      this._quizOverlay.show({
        questions: questions || lesson.quiz_questions,
        submitUrl: lesson.quiz_score_url || null,
        leaderboardUrl: lesson.leaderboard_url || null,
        hasClassroom: Boolean(lesson.has_classroom),
        shuffleMode,
        quizSceneId,
        artwork,
        // One running score for the whole lesson: start from what the earlier quizzes earned
        // (a retried quiz replaces its own run, so it is left out of its own starting total).
        ...this._lessonQuizTotals(quizIndex),
        joinedAs: this._playerName || null,
        onComplete: (run) => {
          if (run) this._quizRuns.set(quizIndex, run)
          this._resumeAfterQuiz()
        },
      })
    },

    _lessonQuizTotals (exceptIndex) {
      let scoreBefore = 0
      let streakBefore = 0
      const unsent = []
      for (const [index, run] of [...this._quizRuns.entries()].sort((a, b) => a[0] - b[0])) {
        if (index >= exceptIndex) continue
        scoreBefore += Number(run?.score) || 0
        streakBefore = Number(run?.streak) || 0
        if (!run?.submitted) unsent.push(run)   // QuizOverlay marks these submitted when it sends them
      }
      return { scoreBefore, streakBefore, unsent }
    },

    async _beginTeamFlow (scene) {
      const host = document.getElementById('lesson-game-overlay')
      if (!host) { this._resumeAfterQuiz(); return }
      const index = this._sceneIndex
      const { TeamGame } = await import('./scene/TeamGame.js')
      // A chapter jump during the import has moved the class on; the game must not open over it.
      if (this._sceneIndex !== index) return
      this._teamGame = this._teamGame || new TeamGame(host)
      const team = scene.config.team
      const crewed = Object.fromEntries(['title', 'intro', 'rules', 'situation', 'question', 'reveal', 'closing']
        .filter(k => typeof team[k] === 'string').map(k => [k, this._crewed(team[k])]))
      // This game's place among the run's team moments (a race, a team game), for rotating roles.
      // ponytail: counted from the scene order; the shared class-teams store makes it lesson-wide.
      const interaction = _sceneQueue.slice(0, index).filter(s => s.config?.moment?.race?.enabled
        || (s.kind === 'game' && s.game_type === 'team')).length
      this._teamGame.show({ config: { ...team, ...crewed, interaction }, solo: this.playSolo, onComplete: () => this._resumeAfterQuiz() })
    },

    // The caravan game (caravan/board): the class board opens a run the teams join on their devices.
    // Only a lesson manager has lesson.caravan; for pupils and guests the scene passes by.
    async _beginCaravanFlow (scene) {
      const host = document.getElementById('lesson-game-overlay')
      if (!host || !lesson.caravan) { this._resumeAfterQuiz(); return }
      const index = this._sceneIndex
      const { CaravanBoard } = await import('./caravan/board/index.js')
      // A chapter jump during the import has moved the class on; the game must not open over it.
      if (this._sceneIndex !== index) return
      this._caravan?.close()
      this._caravan = new CaravanBoard(host, { ...lesson.caravan, sceneId: scene.id, title: scene.config?.caravan?.title })
      // Bart, 2026-12-03: "the sound is really annoying". No music or ambience under the class game:
      // held like a film's (the next scene's own hold lets them go again after a chapter jump).
      this._holdSoundForFilm(true)
      this._caravan.open({ onComplete: () => { this._caravan = null; this._holdSoundForFilm(false); this._resumeAfterQuiz() } })
    },

    // ── Predict moment (scene game_type=predict; scene/PredictMoment.js) ─────────────────
    // Ask before the story shows what happened; the next scene is the consequence; when it has
    // played, the debrief compares the prediction with what happened and asks why.
    _predictor () {
      const host = document.getElementById('lesson-game-overlay')
      if (!host) return null
      const local = safeStorage('localStorage')
      const read = (k) => { try { return local?.getItem(k) || '' } catch { return '' } }
      this._predict = this._predict || new PredictMoment(host, {
        storeUrl: lesson.predict?.store_url,
        session: predictSession(this.playSolo ? local : safeStorage('sessionStorage'), lesson.lesson_code),
        solo: this.playSolo,
        // The pupil's name and class code as the quiz remembers them: names are replaced by child
        // ids on the server before anything is graded.
        nickname: this.playSolo ? read('lp_quiz_nickname') : '',
        classCode: this.playSolo ? read('lp_class_code') : '',
      })
      this._predict.opts.devices = this.devicesMode
      this._predict.opts.classroomId = this._classroomId ?? null
      return this._predict
    },

    _beginPredictFlow (index, scene) {
      const predictor = this._predictor()
      if (!predictor) { this._resumeAfterQuiz(); return }
      predictor.ask({
        sceneId: scene.id,
        config: scene.config.predict,
        onDone: (predictions) => {
          const pending = { index: index + 1, scene, predictions }
          // The last scene of the lesson: nothing shows what happened, so the debrief follows now.
          if (pending.index >= _sceneQueue.length) {
            this._pendingDebrief = pending
            this._beginPredictDebrief(() => this._resumeAfterQuiz())
            return
          }
          this._pendingDebrief = pending
          this._resumeAfterQuiz()
        },
      })
    },

    _beginPredictDebrief (then) {
      const pending = this._pendingDebrief
      this._pendingDebrief = null
      const predictor = pending && this._predictor()
      if (!predictor) { then(); return }
      this.debriefOpen = true
      predictor.debrief({
        sceneId: pending.scene.id, config: pending.scene.config.predict, predictions: pending.predictions,
        onDone: () => { this.debriefOpen = false; then() },
      })
    },

    /** The board asks "Devices in class?" once per start, when the lesson has a moment that needs it. */
    _needsDevicesChoice () {
      return !this.playSolo && !this._embed && !this._devicesChosen && !!lesson.can_skip_quiz
        && playsPredict(lesson.scenes, lesson.quiz_questions, lesson.game_type)
    },

    _needsName () {
      return this.playSolo && !this._embed && !this._playerName && !!lesson.quiz_score_url && lessonHasQuiz(lesson)
    },

    _askName () {
      askName(document.body, {
        storage: safeStorage('localStorage'),
        hasClassroom: Boolean(lesson.has_classroom),
        // Called from the Start press itself, so startLesson still has the gesture for sound.
        onDone: ({ name }) => { this._playerName = name; this.startLesson() },
      })
    },

    _chooseDevices () {
      const classrooms = lesson.predict?.classrooms || []
      const key = `lp_devices:${lesson.lesson_code}`
      const local = safeStorage('localStorage')
      let remembered = null
      try { remembered = local?.getItem(key) } catch { /* private mode */ }
      askDevices(document.body, {
        classrooms,
        remembered: DEVICE_MODES.includes(remembered) ? remembered : null,
        onChoose: ({ mode, classroomId }) => {
          this._devicesChosen = true
          this.devicesMode = mode
          this._classroomId = classroomId
          try { local?.setItem(key, mode) } catch { /* private mode */ }
          if (classroomId && lesson.predict?.mode_url) {
            const csrf = document.querySelector('meta[name="csrf-token"]')?.content || ''
            fetch(lesson.predict.mode_url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf, Accept: 'application/json' },
              body: JSON.stringify({ classroom_id: classroomId, mode }),
            }).catch(() => {})
            const c = classrooms.find(r => r.id === classroomId)
            if (c) c.devices_mode = mode
          }
          // Own devices: the children scan the join QR and play on their own; the board stays here.
          if (mode === 'solo') { document.getElementById('qr-modal')?.showModal?.(); return }
          this.startLesson()
        },
      })
    },

    /** A line with the crews' names put in ({crew:heemskerck}); "the crew" when there was no race. */
    _crewed (text) {
      return crewText(text, this._crew, t('the crew'))
    },

    // ── Power-meter moment (scene config.moment; scene/PowerMeter.js) ───────────────────
    // The panel's narration reaches the stuck point, the player holds, the class (or the pupil)
    // fills the meter, the payoff and the after line play, and the story goes on. A moment plays
    // once: jumping back to its panel plays the panel without it.

    /** A moment on this scene that has not played; `timed` asks for one set at a second mark. */
    _momentDue (index, scene, timed = false) {
      const m = scene?.kind !== 'game' ? scene?.config?.moment : null
      if (!m || m.enabled === false || this._momentActive || this._done.includes(scene.id)) return false
      // These fill without words (MomentSpec::WORDLESS_INPUTS).
      const sound = ['loudness', 'blow', 'rhythm', 'silence', 'motion'].includes(m.input)
      if (!sound && !(m.words?.right || []).some(w => String(w || '').trim())) return false
      const at = Number(m.at)
      return timed ? m.at !== 'end' && Number.isFinite(at) : true
    },

    _momentAtTime (scene, a) {
      const index = this._sceneIndex
      if (!this._momentDue(index, scene, true) || a.currentTime < Number(scene.config.moment.at)) return
      a.pause()
      this._beginMoment(index, scene, () => { if (this._audio === a) a.play().catch(() => {}) })
    },

    async _beginMoment (index, scene, resume) {
      const epoch = this._playEpoch
      const current = () => this._playEpoch === epoch
      this._momentActive = true
      const host = document.getElementById('lesson-game-overlay')
      if (!host) { this._momentActive = false; resume(); return }
      const mod = await import('./scene/PowerMeter.js')
      // A chapter jump during the import has moved the class on.
      if (!current()) return
      let cfg = scene.config.moment
      const art = document.getElementById('lesson-voyage-art')
      this._tel.log('moment_started', { sceneIndex: index, sceneId: scene.id })
      this._powerMeter = this._powerMeter || new mod.PowerMeter(host)
      const { figureRects } = await import('./scene/card-place.js')
      const race = cfg.race?.enabled ? await this._openRace(scene, cfg, art) : null
      if (!current()) { race?.close(); return }
      // No ship to race (its layer is gone): the moment plays as a single meter, no crews.
      if (cfg.race?.enabled && !race) cfg = { ...cfg, race: { ...cfg.race, enabled: false } }
      this._hideBalloons(true)
      const m = mod.readMoment(cfg)
      // In a race the pupil's own lane is the near one and the fleet's the far one.
      const lane = (meter) => (race && this.playSolo ? 1 : meter)
      // Outside a race the ship gets going with the wind: drift, sails, wake, roll (wind-world.js).
      const shipId = cfg.react?.layer ?? cfg.payoff?.layer
      const wind = !race && shipId && this._artLayer
        ? new (await import('./scene/wind-world.js')).WindWorld({ overlay: this._artLayer, stage: art, layerId: shipId, react: cfg.react || {}, payoff: cfg.payoff || {} })
        : null
      if (!current()) return
      // Skipped or full, the story still moves: history decides what happens, the game only when.
      // The race on the teams' phones ends here too, with the server's result.
      const finish = async (outcome) => {
        if (!current()) return
        this._done = [...this._done, scene.id]
        this._saveProgress()
        this._tel.log(outcome.skipped ? 'moment_skipped' : 'moment_completed', { sceneIndex: index, sceneId: scene.id })
        // The stage on the water now: the phones' lobby may have rebuilt it for another team count.
        const stage = race ? (this._race ?? race) : null
        const raced = stage && !outcome.skipped && outcome.crew
        wind?.stop()
        if (raced) this._crownRace(stage, outcome, scene)
        await (stage
          ? stage.sailOut(Number(cfg.payoff?.to_x) || m.race.finishX + 10, Number(cfg.payoff?.duration) || 6)
          : this._momentPayoff(mod, cfg.payoff || {}, art))
        if (!current()) return
        // After a race the narrator names the crews; their names are only known now, so it is read.
        // A pupil who raced the fleet alone gets the solo line: there is no Zeehaen crew to name.
        const raceLine = this.playSolo ? (m.race.afterSolo || m.race.after) : m.race.after
        await this._momentAfterLine(mod, raced && raceLine ? { after: this._crewed(raceLine), afterAudio: '' } : m)
        if (!current()) return
        this._powerMeter.hide()
        this._closeRace()
        this._hideBalloons(false)
        this._momentActive = false
        this.playbackPaused = false
        setLoopsPaused(false)
        resume()
      }
      const avoid = () => [...figureRects(art, host, [cfg.react?.layer, cfg.payoff?.layer].filter(Boolean)), ...(race ? race.band(host) : [])]
      this._powerMeter.show({
        config: { ...cfg, prompt: this._crewed(cfg.prompt) },
        solo: this.playSolo,
        best: race && this.playSolo ? readBest(safeStorage('localStorage'), `${lesson.lesson_code}:${scene.id}`) : null,
        avoid,
        // With the wind driving the ship, its roll follows the level instead of a gust per word.
        onReact: (meter) => (wind?.base ? null : mod.gust(race ? race.node(lane(meter)) : mod.layerNode(art, cfg.react?.layer), cfg.react || {})),
        onLevel: wind ? (level) => wind.set(level) : null,
        onProgress: race ? ({ levels, ghost }) => race.update(this.playSolo ? [ghost ?? 0, levels[0] ?? 0] : levels) : null,
        // A teacher's class race can move to the teams' phones before anyone has played.
        onPhones: race && !this.playSolo && lesson.race ? () => this._racePhones(scene, cfg, art, host, avoid, finish, current) : null,
        onDone: finish,
      })
    },

    /**
     * The race on the teams' phones: open it on the server, show the lobby (QR, code, team names),
     * follow it by polling, move the lanes with the server's progress, and finish with its crews.
     */
    async _racePhones (scene, cfg, art, host, avoid, finish, current) {
      if (this._raceRun || this._racePhonesOpening) return
      this._racePhonesOpening = true
      try {
        await this._racePhonesOpen(scene, cfg, art, host, avoid, finish, current)
      } finally {
        this._racePhonesOpening = false
      }
    },

    async _racePhonesOpen (scene, cfg, art, host, avoid, finish, current) {
      const send = (url, method, body) => fetch(url, {
        method,
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '' },
        body: body ? JSON.stringify(body) : undefined,
      })
      const opened = await send(lesson.race.store_url, 'POST', { scene_id: scene.id }).catch(() => null)
      if (!opened?.ok) {
        if (!current()) return
        // The meter card is still up: say so in it, and the class plays the race on this screen.
        const note = document.createElement('div')
        note.className = 'alert alert-warning text-sm'
        note.textContent = t('The race could not be opened. Play it on this screen.')
        host.querySelector('.card-body')?.prepend(note)
        return
      }
      let state = await opened.json()
      // Recorded at once: whatever happens next (a chapter jump mid-await), _closeRace deletes it.
      const runUrl = this._raceRun = `${lesson.race.run_url}/${state.code}`
      const gone = () => { if (!current()) { this._closeRace(); return true } return false }
      const [{ RaceLobby }, { RaceClient }] = await Promise.all([import('./scene/race-lobby.js'), import('./scene/race-sync.js')])
      if (gone()) return
      this._powerMeter.hide()
      const lobby = this._raceLobby = new RaceLobby(host)
      let finished = false
      // The lanes follow the lobby's teams: renamed in place, rebuilt (the stage only) when the
      // teacher adds or removes a team.
      const lanesFor = async (teams) => {
        if (this._race?.laneCount === teams.length) return teams.forEach((team, i) => this._race.label(i, team.name))
        this._race = await this._openRace(scene, cfg, art, teams.map(team => team.name))
      }
      const apply = async (next) => {
        if (!current() || finished) return
        // Decided before any await: a PATCH answer and a poll can both bring the finish.
        if (next.state === 'finished') finished = true
        state = next
        await lanesFor(next.teams)
        if (gone()) return
        this._race?.update(next.teams.map(team => team.progress / next.goal))
        if (!finished) return lobby.update(next)
        this._raceClient?.stop()
        lobby.hide()
        const names = next.teams.map(team => team.name)
        const roles = next.roles || {}
        // The crews as the server decided them (an early end ranks teams that never finished too).
        const order = ['heemskerck', 'zeehaen'].map(ship => next.teams.findIndex(team => team.id === roles[ship])).filter(i => i >= 0)
        const crew = Object.fromEntries(order.map((i, place) => [place === 0 ? 'heemskerck' : 'zeehaen', names[i]]))
        finish({ skipped: false, order, names, crew })
      }
      const act = async (body) => {
        const res = await send(runUrl, 'PATCH', body).catch(() => null)
        if (res?.ok) apply(await res.json())
      }
      lobby.show({
        race: state,
        joinUrl: `${lesson.race.device_url}/${state.code}`,
        drawQr: (canvas, url) => QRCode.toCanvas(canvas, url, { width: 224, margin: 1 }).catch(() => {}),
        avoid,
        onNames: (names) => act({ names }),
        onStart: () => act({ action: 'start' }),
        onEnd: () => act({ action: 'end' }),
      })
      await lanesFor(state.teams)
      if (gone()) return
      this._raceClient = new RaceClient({
        urls: { state: `${lesson.race.device_url}/${state.code}/state` },
        pollMs: lesson.race.screen_poll_ms,
        onState: apply,
        onGone: () => { if (!finished) finish({ skipped: true }) },
      })
      this._raceClient.start()
    },

    /** The panel's ship once per team (or the pupil and the 1642 fleet), as the race's lanes. */
    async _openRace (scene, cfg, art, teamNames = null) {
      const shipId = cfg.react?.layer ?? cfg.payoff?.layer
      const layers = ((scene.shots || [])[0]?.layers || []).filter(l => (l?.url || l?.embed || l?.kind === 'arrow') && isClipartLayer(l))
      const ship = layers.find(l => String(l.asset_id) === String(shipId))
      if (!ship || !this._artLayer || !art) return null
      const { RaceStage } = await import('./scene/race-stage.js')
      const teams = Number(cfg.teams) >= 2 ? Number(cfg.teams) : 4
      const names = teamNames ?? (this.playSolo
        ? [t('The 1642 fleet'), t('You')]
        : Array.from({ length: teams }, (_, i) => t('Team :number', { number: i + 1 })))
      // Only the stage: a race on the phones keeps its server run and its polling.
      this._race?.close()
      this._race = new RaceStage({ overlay: this._artLayer, host: art })
      const race = cfg.race || {}
      this._race.open({ layers, ship, lanes: names.length, startX: Number(race.start_x ?? 25), finishX: Number(race.finish_x ?? 85), names })
      return this._race
    },

    /** The crews for the rest of this run, their ships named on the lanes, a pupil's best time kept. */
    _crownRace (race, outcome, scene) {
      this._crew = outcome.crew
      saveCrew(safeStorage('sessionStorage'), lesson.lesson_code, outcome.crew)
      if (this.playSolo) {
        race.label(1, `${t('You')} · Heemskerck`)
        if (outcome.seconds) saveBest(safeStorage('localStorage'), `${lesson.lesson_code}:${scene.id}`, outcome.seconds)
        return
      }
      // The phones' race names its own teams; the class-screen race uses the meter's.
      const names = outcome.names ?? this._powerMeter.names
      ;(outcome.order || []).slice(0, 2).forEach((team, place) => {
        race.label(team, `${names[team]} · ${place === 0 ? 'Heemskerck' : 'Zeehaen'}`)
      })
    },

    _closeRace () {
      this._race?.close()
      this._race = null
      this._raceClient?.stop()
      this._raceClient = null
      this._raceLobby?.hide()
      this._raceLobby = null
      // A race on the phones lives only as long as its moment: the server forgets it now.
      if (this._raceRun) {
        fetch(this._raceRun, { method: 'DELETE', credentials: 'same-origin', headers: { Accept: 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '' } }).catch(() => {})
        this._raceRun = null
      }
    },

    /** A balloon left over from the panel's last line must not sit on the meter. */
    _hideBalloons (hidden) {
      document.getElementById('lesson-balloons')?.classList.toggle('invisible', hidden)
    },

    _momentPayoff (mod, payoff, art) {
      if (payoff.type === 'move') return mod.sail(mod.layerNode(art, payoff.layer), art, payoff)
      if (payoff.type === 'camera' && _parallax) return _parallax.runCamera(payoff.camera)
      return Promise.resolve()
    },

    /** The narrator's after line: recorded when the lesson was narrated, else shown to read. */
    async _momentAfterLine (mod, m) {
      if (!m.after) return
      this._powerMeter.say(m.after)
      if (m.afterAudio) {
        const a = this._momentAudio = leaseAudio(m.afterAudio)
        a.volume = this.audioMuted ? 0 : this.volumeLevel
        await new Promise((done) => {
          ['ended', 'error', 'pause'].forEach(e => a.addEventListener(e, done, { once: true }))
          a.play().catch(done)
        })
        if (this._momentAudio === a) this._momentAudio = null
        releaseAudio(a)
      } else {
        await new Promise((done) => setTimeout(done, mod.readingMs(m.after)))
      }
    },

    _stopMomentAudio () {
      const a = this._momentAudio
      this._momentAudio = null
      if (a) { try { a.pause(); a.removeAttribute('src') } catch (_) { /* gone */ } }
    },

    _resumeAfterQuiz () {
      const next = this._gameResumeIndex ?? this._sceneIndex + 1
      if (next < _sceneQueue.length) {
        this._sceneIndex = next
        this._playScene(next)
      } else {
        this._onAudioEnded()
      }
    },

    _beginGameFlow (scene) {
      this._gameScene = scene
      if (scene.duration_seconds) this._gameDurationSecs = scene.duration_seconds
      this._transitionToGameBrief()
    },

    beginGame () {
      if (this._audio && !this._audio.paused) this._audio.pause()
      this._transitionToGameActive()
    },

    resumeAfterGame () {
      if (this._timerInterval) clearInterval(this._timerInterval)
      this.canResumeAfterGame = false
      const next = this._gameResumeIndex
      if (next != null && next < _sceneQueue.length) {
        this.phase = 'INTRO'
        this._sceneIndex = next
        this._playScene(next)
      } else {
        this._endLesson()
      }
    },

    _endLesson () {
      this._tel.log('lesson_completed', { sceneIndex: this._sceneIndex })
      this._tel.flush()
      if (this._audio && !this._audio.paused) this._audio.pause()
      // A pupil who reached the end starts at the title next time, not on the last panel.
      if (this.playSolo) clearProgress(safeStorage('localStorage'), lesson.lesson_code)
      // The crews belong to this run of the lesson; the next class races again.
      clearCrew(safeStorage('sessionStorage'), lesson.lesson_code)
      this._crew = {}
      if (this._timerInterval) clearInterval(this._timerInterval)
      // The bed fades away over the closing screen rather than cutting on the last word.
      try { _music?.stop() } catch (_) {}
      _music = null
      try { _ambience?.stop() } catch (_) {}
      _ambience = null
      _stageSound.leave()
      try { this._teardownStageScene(true) } catch (_) { /* tear down the persistent voyage map */ }
      this.phase = 'ENDED'
      this.audioPlaying = false
      // Class meters: the run summary rendered into the engine's overlay host is the finale screen.
      // Choices without meters end like any lesson (no meters to sum up, no game to survive).
      if (this._storyGame && hasMeters(lesson)) this._storyGame.showSummaryInto(document.getElementById('story-game-overlay'))
    },

    // ── Timer ──────────────────────────────────────────────────────────
    _startTimer () {
      this._timerInterval = setInterval(() => {
        if (this.timerSeconds <= 0) {
          clearInterval(this._timerInterval)
          this.phase = 'TIME_UP'
          this._moveAvatarTo('middle')
          return
        }
        this.timerSeconds--
        this._paintTimer()
      }, 1000)

      this._paintTimer()
    },

    /** The clock, in both places it is shown: the corner HUD and the big centre countdown. */
    _paintTimer () {
      const m = Math.floor(this.timerSeconds / 60)
      const s = String(this.timerSeconds % 60).padStart(2, '0')
      this.timerDisplay = `${m}:${s}`
      this._bigTimer?.setText(this.timerDisplay, BIG_TIMER_DIGIT(this.timerSeconds))
    },

    /**
     * The remaining time, across the middle of the stage, for the opening seconds of a challenge.
     * Shared with the quiz's read-gate — see resources/js/big-countdown.js.
     */
    _showBigTimer () {
      const host = this.$refs?.bigTimer
      if (!host || this._bigTimer) return
      this._bigTimer = mountBigCountdown(host, {
        text: this.timerDisplay,
        digitClass: BIG_TIMER_DIGIT(this.timerSeconds),
      })
    },

    /** Scale it away to the corner HUD. Safe to call when nothing is showing. */
    _hideBigTimer () {
      const timer = this._bigTimer
      this._bigTimer = null
      timer?.leave()
    },

    // ── Intel drop ─────────────────────────────────────────────────────
    _triggerIntelDrop () {
      if (this.phase !== 'GAME_ACTIVE') return

      this.prevPhase = this.phase
      this.phase = 'INTEL_DROP'
      this.intelDropMessage = lesson.intel_drop_message ?? 'New intelligence has come in. Adapt your strategy!'

      // Play intel drop audio if available
      if (lesson.intel_drop_audio_url) {
        this._intelAudio = new Audio(lesson.intel_drop_audio_url)
        this._intelAudio.play().catch(() => {})
        this._intelAudio.addEventListener('ended', () => this._endIntelDrop())
      } else {
        setTimeout(() => this._endIntelDrop(), 8000)
      }

      // Extend timer by 5 minutes
      this.timerSeconds += 5 * 60
    },

    _endIntelDrop () {
      this.phase = 'GAME_ACTIVE'
      this.prevPhase = null
      this.intelDropMessage = ''
    },

    // ── Playback control ───────────────────────────────────────────────
    /**
     * "Playing" for the overlay is broader than narration: on a voyage the ship sailing
     * between stops IS playback (showMapContinue only turns true at a landfall). The
     * player chrome hides while this is true and the pointer is away from the edges.
     * A stage slide (interactive map, a landfall or gallery counting down) never counts, a film only while it runs:
     * its Next stays in reach, so the deck stays up even while its narration plays.
     */
    get isPlaying () {
      if (this.playbackPaused) return false
      // A running film is a stage slide that still idles the chrome away (Bart, 2026-12-02); a move brings Next back.
      if (this.filmPlaying) return true
      if (this.showMapContinue) return false
      if (this.audioPlaying || this.chapterCardOn) return true
      return this._sails
        && (this.phase === 'INTRO' || this.phase === 'GAME_ACTIVE')
        && !this.showMapContinue
    },

    /**
     * The one play/pause for the whole stage. A scene plays in more ways than narration —
     * a voyage leg sails, a landfall counts down to the next one — and every one of them has
     * to stop on a single press, whether it came from the deck button, Space, or a click on
     * the stage. Anything scene-specific hangs off this, never off the audio element alone.
     */
    togglePlayback () {
      this.setPlaybackPaused(!this.playbackPaused)
    },

    /**
     * Show the centre glyph for a moment, as feedback for a press.
     *
     * While paused it simply stays (setPlaybackPaused leaves `playbackGlyph` true and the view
     * keeps it on for as long as `playbackPaused` is). On resume it fades out on its own.
     */
    _flashPlaybackGlyph () {
      // Always on a timer, paused or not: the view keeps the glyph up for as long as
      // `playbackPaused` is true, so the flag never has to. Leaving it true on a pause is how the
      // pause bars got stuck over every later scene — a chapter jump clears `playbackPaused`
      // directly and nothing was left to clear this.
      this.playbackGlyph = true
      clearTimeout(this._glyphTimer)
      this._glyphTimer = setTimeout(() => { this.playbackGlyph = false }, 700)
    },

    /**
     * A full-screen surface owns the stage: a gallery or reading overlay, or a quiz / team game
     * card with its own scrim. The player draws no chrome over it; the deck used to sit under the
     * quiz's score card as a separate strip with a band of stage between them (Bart 2026-10-15:
     * "that part should hide"). Not idleness: the cursor stays, the class is working.
     */
    get overlayOwnsStage () {
      return this.readingOverlay || this.currentIsGame || this.debriefOpen
    },

    /** True when the player chrome (top bar, deck, scrims, centre glyph) is faded out. */
    get chromeHidden () {
      if (this.overlayOwnsStage) return true
      return this.isPlaying && !this.chromeAwake && !this.zoneHover && !this.chromeFocus && !this.chaptersOpen && !this.ccOpen && !this.drawing
    },

    /** Draw over the lesson (pen, line, arrow): marks stay until the scene changes; a tap selects one to delete. */
    async toggleDraw () {
      if (this.drawing) { this.stopDraw(); return }
      const host = document.getElementById('lesson-stage')
      if (!host) return
      const { mountDraw } = await import('./editor/draw-layer.js')
      this._draw = mountDraw(host, { keep: true, onSelect: (s) => { this.drawPicked = !!s } })
      this._draw.canvas.style.zIndex = '29'   // over the picture, under the UI layer (z-40: deck, buttons) and the strip
      this.drawSet()
      this.drawing = true
    },
    drawSet (key = null, value = null) {
      if (key) this[key] = value
      this._draw?.setTool(this.drawTool)
      this._draw?.setColour(this.drawColour)
      this._draw?.setWidth(this.drawWidth)
    },
    drawDelete () { this._draw?.removeSelected() },
    drawClear () { this._draw?.clear() },
    stopDraw () { this._draw?.destroy(); this._draw = null; this.drawing = false; this.drawPicked = false },

    /**
     * The centre glyph: up while paused and for a moment after a press. Never just because the
     * mouse moved (Bart, 2026-10-21: "only if you click on the story to pause it, then it shows").
     */
    get centreGlyphShown () {
      // Choice buttons own the middle of the stage: the big play button would sit over them.
      if (this.overlayOwnsStage || this.drawing || this._closeLinkChoices) return false
      return this.playbackPaused || this.playbackGlyph
    },

    /** Any pointer move, tap or key: show the chrome and restart the idle countdown. */
    wakeChrome () {
      this.chromeAwake = true
      clearTimeout(this._chromeTimer)
      this._chromeTimer = setTimeout(() => { this.chromeAwake = false }, this.chromeIdleMs)
    },

    /** Mouse over the top or bottom band keeps the chrome up. A touch has no hover to end it, so it never counts. */
    probeZones (e) {
      this.wakeChrome()
      // Measured on the stage, not the window: in a 16:9 frame with bars above and below, the
      // controls sit at the frame's edges.
      const frame = document.getElementById('lesson-stage').getBoundingClientRect()
      const z = e.pointerType !== 'touch'
        && (e.clientY <= frame.top + CHROME_IDLE.topBandPx || e.clientY >= frame.bottom - CHROME_IDLE.bottomBandPx)
      if (z !== this.zoneHover) this.zoneHover = z
    },

    _registerChromeTuner () {
      window.__tune?.register('Player chrome', [
        { key: 'idleMs', label: 'Hide after idle (ms)', min: 300, max: 5000, step: 100, value: CHROME_IDLE.idleMs,
          apply: (v) => { this.chromeIdleMs = v } },
        { key: 'fadeInMs', label: 'Fade in (ms)', min: 0, max: 1000, step: 10, value: CHROME_IDLE.fadeInMs,
          apply: (v) => { this.chromeFadeInMs = v } },
        { key: 'fadeOutMs', label: 'Fade out (ms)', min: 0, max: 1500, step: 10, value: CHROME_IDLE.fadeOutMs,
          apply: (v) => { this.chromeFadeOutMs = v } },
      ], { tab: 'Player' })
    },

    setPlaybackPaused (pause) {
      this.playbackPaused = !!pause
      this._flashPlaybackGlyph()

      this._tel.log(this.playbackPaused ? 'pause' : 'resume', {
        sceneIndex: this._sceneIndex,
        sceneId: _sceneQueue[this._sceneIndex]?.id,
        position: this._audio?.currentTime,
      })

      // During a power-meter moment the narration is held by the moment, not by this button: only
      // the after line's recording pauses and resumes.
      const voice = this._momentActive ? this._momentAudio : this._audio
      if (voice) {
        if (this.playbackPaused) {
          voice.pause()
        } else {
          voice.play().catch(e => console.warn('lesson-player: resume blocked', e))
        }
      }

      // The sailing ship freezes mid-ocean and picks up from the same spot; the landfall's
      // auto-advance countdown stops accumulating (see _startStageAuto).
      try { _voyageInstance?.setPaused?.(this.playbackPaused) } catch (_) { /* map gone */ }

      // The scene picture's moving version (a background video) stops on the same frame and goes on
      // from there (picture-loop.js), including in a layered shot.
      setLoopsPaused(this.playbackPaused)
      // A YouTube video on the stage, film or moving background, the same (youtube-control.js).
      setYouTubePaused(this.playbackPaused)

      // A silent scene's hold and a timed map's hold wait with the class instead of moving on.
      for (const hold of [this._noAudioHold, _mapTimer, this._chapterCardHold, this._leadInHold, this._preVoiceHold]) {
        if (this.playbackPaused) hold?.pause()
        else hold?.resume()
      }

      // Same for a map block touring its focus cities: a student who pauses on Constantinople must
      // not come back to find the camera two cities further on than the narrator.
      try {
        if (this.playbackPaused) _mapInstance?.pauseItinerary?.()
        else _mapInstance?.resumeItinerary?.()
      } catch (_) { /* map gone */ }

      // Pausing the lesson pauses everything the lesson is making, music included — a bed still
      // playing over a frozen picture is how you get a teacher hunting for a second stop button.
      // A video scene keeps them held either way: the film has its own sound.
      if (this.playbackPaused) { _music?.pause(); _ambience?.pause(); _stageSound.pause() }
      else {
        if (!this._filmHoldsSound) { _music?.resume(); _ambience?.resume() }
        _stageSound.resume()
      }
    },

    _attachAudioListeners () {
      if (!this._audio) return
      // Every scene builds a fresh Audio, so the chosen volume/mute must be re-applied here —
      // without this, a muted lesson came back at full volume on the next scene.
      this._audio.volume = this.audioMuted ? 0 : this.volumeLevel
      // The scene music dips while the narrator speaks and comes back up in the pauses.
      this._audio.addEventListener('play', () => { this.audioPlaying = true; _music?.duck?.(true); _ambience?.duck(true) }, { once: false })
      this._audio.addEventListener('pause', () => { this.audioPlaying = false; _music?.duck?.(false); _ambience?.duck(false) }, { once: false })
      this._audio.addEventListener('ended', () => { this.audioPlaying = false; _music?.duck?.(false); _ambience?.duck(false) }, { once: false })
    },

    toggleAudio () {
      if (!this._audio) return
      if (this._audio.paused) {
        this._audio.play().catch(e => console.warn('audio play failed:', e))
        this.audioPlaying = true
      } else {
        this._audio.pause()
        this.audioPlaying = false
      }
    },

    stopAudio () {
      if (!this._audio) return
      this._audio.pause()
      this._audio.currentTime = 0
      this.audioPlaying = false
    },

    /**
     * Mute means the lesson, not just the narration: the music bed and the quiz's right-answer
     * chime go quiet with it. A teacher who pressed M in a quiet classroom expects silence, and
     * a chime arriving anyway reads as the button being broken.
     */
    toggleMute () {
      this.audioMuted = !this.audioMuted
      if (this._audio) this._audio.volume = this.audioMuted ? 0 : this.volumeLevel
      this._syncSoundLevels()
    },

    /** Deck volume slider. Dragging to 0 mutes; dragging up from 0 unmutes. */
    setVolume (v) {
      const level = Math.min(1, Math.max(0, Number(v) || 0))
      this.audioMuted = level === 0
      if (level > 0) this.volumeLevel = level
      if (this._audio) this._audio.volume = level
      this._syncSoundLevels()
    },

    /** Push the deck's mute + volume out to everything else that makes a sound. */
    _syncSoundLevels () {
      const level = this.audioMuted ? 0 : this.volumeLevel
      _music?.setMuted(this.audioMuted)
      _music?.setVolume(this.volumeLevel)
      _ambience?.setMuted(this.audioMuted)
      _ambience?.setVolume(this.volumeLevel)
      Sfx.setMuted(this.audioMuted)
      Sfx.setVolume(level)
      _stageSound.setLevel(level)
      if (this._choicesAudio) this._choicesAudio.volume = level
      _film?.setSound({ level: this.volumeLevel, muted: this.audioMuted })
    },

    // ── Subtitles ──────────────────────────────────────────────────────
    // Cues are built from the scene script against the audio's REAL length, which only the client
    // knows — duration_seconds is often unset, and Azure (the current narrator) returns no word
    // timings at all. Built once per scene, on the first timeupdate that reports a duration.
    _updateCaptions () {
      if (!this.captionsOn || !this._audio) { this.captionText = ''; return }

      const duration = this._audio.duration
      if (!Number.isFinite(duration) || duration <= 0) return

      if (!this._cues.length || this._cueDuration !== duration) {
        // A scene in lines has exact times per line: only the narrator's become captions. In
        // another subtitle language each line is translated whole and cut over its own span.
        this._cues = translatedCues(this._captionSource, duration, this.ccSets[this.captionLang], this.captionLang, lesson.source_language)
        this._cueDuration = duration
      }

      const cue = cueAt(this._cues, this._audio.currentTime)
      this.captionText = cue?.text || ''
      if (cue && cue.lang !== this.captionShownLang) this.captionShownLang = cue.lang
      if (cue && cue.source !== this.ccLineSource) this.ccLineSource = cue.source
    },

    /** Pick a state outright (the subtitles menu); toggleCaptions is the keyboard's way in. */
    /**
     * The title's subtitle spans exactly the series logo's LETTERS: one line, its font scaled to
     * the ink, not the image box (a wordmark file has room around its letters). Again once the
     * lettering font has loaded and whenever the logo's box changes size.
     */
    /** A comic title candidate (TitlePoster) into its host; see resources/js/title-poster.js. */
    mountTitlePoster (host) {
      this._stopTitlePoster?.()
      this._stopTitlePoster = mountPoster(host, host.querySelector('[data-poster-stage]'), this.lesson.title_poster)
      setTimeout(() => this.relayoutTitle(), 0)
    },

    /**
     * The title screen's measured layout: the "what you can expect" strip in a candidate's slot,
     * then the join QR clear of faces, letters and every element (resources/js/title-qr.js). Again
     * on every resize and once the lettering fonts and the title picture are in.
     */
    /**
     * Lay the title screen out from scratch: everything tries its own place again before giving
     * way (title-fit.js). On every change of what is measured (a new size, the fonts, the QR, the
     * picture), so a step taken while something was still loading never sticks. Passes of an
     * older run stop.
     */
    relayoutTitle () {
      if (this.phase !== 'TITLE_SCREEN') return
      this._fitRun = (this._fitRun ?? 0) + 1
      this._fitPasses = 0
      this._fitConfirmed = false
      this.titleFit = { ...FIT_START }
      const run = this._fitRun
      this.$nextTick(() => this.layoutTitleScreen(run))
    },

    layoutTitleScreen (run = this._fitRun) {
      if (run !== this._fitRun) return
      const host = document.querySelector('[data-title-screen]')
      if (!host) return
      if (!this._titleRo && typeof ResizeObserver === 'function') {
        this._titleRo = new ResizeObserver(() => this.relayoutTitle())
        this._titleRo.observe(host)
        document.fonts?.ready.then(() => this.relayoutTitle())
        // A face first used later (the strip's comic lettering) loads after ready: lay out again then too.
        document.fonts?.addEventListener?.('loadingdone', () => this.relayoutTitle())
      }
      if (this.phase !== 'TITLE_SCREEN' || !host.clientWidth) return
      const poster = this.lesson.title_poster
      const stage = host.querySelector('[data-poster-stage]')
      const o = host.getBoundingClientRect()
      const strip = host.querySelector('[data-title-expect="strip"]')
      this._stopTitlePoster?.refit?.()
      if (strip && strip !== this._titleStrip && typeof ResizeObserver === 'function') {
        // The strip's lines re-wrap when their font arrives: the poster under it moves, so
        // measure again (the same run: a reset here would hide and show its lines in a loop).
        this._titleStripRo?.disconnect()
        let height = 0
        this._titleStripRo = new ResizeObserver(([e]) => {
          if (Math.abs(e.contentRect.height - height) < 1) return
          height = e.contentRect.height
          this._fitConfirmed = false
          setTimeout(() => this.layoutTitleScreen(), 30)
        })
        this._titleStripRo.observe(strip)
        this._titleStrip = strip
      }
      if (strip && stage && placeExpectStrip(strip, stage.getBoundingClientRect(), o, poster.expect?.box ?? { x: 0, y: 0, w: 100, h: 0 },
        stage.parentElement, !poster.expect, posterFit(o.width, o.height, poster).top).moved) {
        // The poster now starts under the strip: measure once it has been fitted there.
        setTimeout(() => this.layoutTitleScreen(run), 50)
        return
      }
      if (this._fitChromeToStrip(host, strip)) {
        this.$nextTick(() => this.layoutTitleScreen(run))
        return
      }
      this._fitLetters(host)
      if (this._shrinkTitlePicture(host, stage)) {
        // The picture refits on its own resize: measure once it has.
        setTimeout(() => this.layoutTitleScreen(run), 60)
        return
      }
      // The poster fitted to where it stands now, so the frame measured below is never a stale one.
      this._stopTitlePoster?.refit?.()

      let frame = null
      let keepClear = []
      if (poster && stage) {
        const r = stage.getBoundingClientRect()
        frame = () => ({ x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height })
        keepClear = poster.keep_clear ?? []
        // A painted candidate's lettering may be scaled down (title-fit.js): its letters boxes with it.
        const ls = Number(stage.dataset.letterScale ?? 1)
        if (poster.fit === 'cover' && ls !== 1) {
          const c = this._letteringCentre()
          keepClear = keepClear.map(k => (k.kind === 'letters' ? { ...k, box: scaleBoxAbout(k.box, c, ls) } : k))
        }
      } else if (this.lesson.title_bg_url && this.lesson.title_keep_clear?.length) {
        const size = pictureSize(this.lesson.title_bg_url, () => this.relayoutTitle())
        frame = () => size && coverRect(o.width, o.height, size.w, size.h)
        keepClear = this.lesson.title_keep_clear
      }
      const result = layoutTitleQr(host, { keepClear, frame, override: this.lesson.qr_position, maxSize: FIT.qrSteps[this.titleFit.qrStep], qrHidden: this.titleFit.qrHidden })

      // Anything still overlapping (or lines squeezed into a column): the screen gives way one
      // step (title-fit.js nextFit) and is measured again.
      const pieces = titlePieces(host)
      const hits = collisions(pieces, result.keepClear ?? [])
      const next = nextFit(this.titleFit, hits)
      const debug = new URLSearchParams(window.location.search).get('qr_debug') === '1'
      if (debug) (window.__titleFitLog ??= []).push({ run, fit: { ...this.titleFit }, hits, pieces: pieces.map(p => p.group).join(), t: Math.round(performance.now()) })
      if (next && (this._fitPasses = (this._fitPasses ?? 0) + 1) <= 3 * FIT.maxShrink) {
        this.titleFit = next
        this._fitConfirmed = false
        setTimeout(() => this.layoutTitleScreen(run), 60)
        return
      }
      // Clear once is not settled: a piece just shown again (a reset run) may not be laid out
      // yet. Measure once more a moment later before calling it done.
      if (!hits.length && !this._fitConfirmed) {
        this._fitConfirmed = true
        setTimeout(() => this.layoutTitleScreen(run), 60)
        return
      }
      this.titleCodeInMeta = !!result.hidden
      if (debug) {
        drawQrDebug(host, result)
        // run/latest: a proof waits until the newest run has settled.
        // art: the faces the static QR covers (an art problem, reported, never moved round).
        window.__titleQr = { ...result, fit: { ...this.titleFit }, hits, art: artHits(result.qr, result.keepClear).map(k => k.rect), run, latest: () => this._fitRun }
      }
    },

    /**
     * The top row on the white strip: the logo's dark variant, and on a slim strip (not the phone's
     * stacked one) a logo that fits inside it. True when that changed, so the screen is measured again.
     */
    _fitChromeToStrip (host, strip) {
      const r = strip?.offsetHeight ? strip.getBoundingClientRect() : null
      const onStrip = !!r && r.top - host.getBoundingClientRect().top <= 4
      const slim = onStrip && strip.dataset.stacked !== '1' ? parseFloat(strip.style.minHeight) || r.height : 0
      const logoH = slim ? Math.round(Math.min(96, Math.max(32, slim - 12))) : 0
      if (onStrip === this.titleChromeOnStrip && logoH === this.titleLogoH) return false
      this.titleChromeOnStrip = onStrip
      this.titleLogoH = logoH
      return true
    },

    /**
     * Shrink step n (title-fit.js): a painted candidate's lettering scales down over its painting;
     * a flat poster's frame keeps a band at the bottom for the title bar (its own colour fills it);
     * a series logo gets narrower and always starts under the top row. True when a size changed.
     */
    _shrinkTitlePicture (host, stage) {
      const n = this.titleFit.shrink
      const poster = this.lesson.title_poster
      const o = host.getBoundingClientRect()
      let moved = false
      if (poster && stage) {
        // The calm size first (the letters span a share of the screen), then a step down per give-way.
        const letters = lettersBox(poster.keep_clear ?? [])
        const s = calmScale(letters ? letters.w / 100 * stage.offsetWidth : 0, o.width, letters ? letters.h / 100 * stage.offsetHeight : 0, o.height) * FIT.letterScale ** n
        if (poster.fit === 'cover') {
          // A painting stays full-bleed: only its lettering scales, as one layer.
          moved = this._scaleTitleLettering(stage, s)
        } else {
          // A flat poster scales its whole frame about the middle, inside its own colour.
          const scale = s === 1 ? '' : String(Math.round(s * 1000) / 1000)
          moved = stage.style.scale !== scale
          stage.style.scale = scale
        }
      }
      const logo = host.querySelector('[data-title-piece="logo"]')
      if (logo) {
        const width = n ? `calc(clamp(16rem, calc(var(--lp-stage-w, 100vw) * 0.4), 40rem) * ${FIT.logoScale ** n})` : ''
        // Compared by step: the browser rewrites a calc() it is given, so the style never reads back the same.
        moved ||= (logo.dataset.shrink ?? '0') !== String(n)
        logo.dataset.shrink = String(n)
        logo.style.width = width
      }
      return moved
    },

    /**
     * A lettered series takes at most two lines and never runs past its box (a long word on a
     * phone): its size steps down from the CSS clamp until it does (title-letters.js fitLines).
     */
    _fitLetters (host) {
      const el = host.querySelector('[data-title-series].title-letters, [data-title-series].title-comic-america')
      if (!el?.offsetWidth) return
      el.style.fontSize = ''
      const comic = el.querySelector('.lp-comic-america')
      const base = parseFloat(getComputedStyle(el).fontSize)
      const size = fitLines((px) => {
        el.style.fontSize = `${px}px`
        // ComicAmerica's slant, outline and drop spill past the box by design (scrollWidth counts
        // them): its letters overflow only when their own box is wider than the title's.
        const wide = comic ? comic.offsetWidth : el.scrollWidth
        return { lines: Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight)), overflow: wide > el.clientWidth + 1 }
      }, base, LETTERS_MIN_PX)
      el.style.fontSize = size === base ? '' : `${Math.floor(size)}px`
    },

    /** The point (% of the frame) a painted candidate's lettering scales about: the middle of its letters boxes. */
    _letteringCentre () {
      const boxes = (this.lesson.title_poster?.keep_clear ?? []).filter(k => k.kind === 'letters').map(k => k.box)
      if (!boxes.length) return { x: 50, y: 50 }
      const x0 = Math.min(...boxes.map(b => b.x))
      const y0 = Math.min(...boxes.map(b => b.y))
      return { x: (x0 + Math.max(...boxes.map(b => b.x + b.w))) / 2, y: (y0 + Math.max(...boxes.map(b => b.y + b.h))) / 2 }
    },

    /**
     * Scale every lettering layer of a painted candidate (all but the full-frame painting, and the
     * live subtitle) by `s` about the lettering's centre, with the `scale`/`translate` properties
     * so each layer's own rotation and motion stay as they are. True when the scale changed.
     */
    _scaleTitleLettering (stage, s) {
      if (String(s) === (stage.dataset.letterScale ?? '1')) return false
      stage.dataset.letterScale = String(s)
      const full = new Set((this.lesson.title_poster.layers ?? []).filter(l => (l.box?.w ?? 0) >= 100).map(l => l.id))
      const c = this._letteringCentre()
      const cx = c.x / 100 * stage.offsetWidth
      const cy = c.y / 100 * stage.offsetHeight
      const offset = (el) => {
        let x = 0
        let y = 0
        for (let e = el; e && e !== stage; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop }
        return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 }
      }
      const layers = [...stage.querySelectorAll('[data-poster-layer]')].filter(el => !full.has(el.dataset.posterLayer))
      for (const el of [...layers, ...stage.querySelectorAll(':scope > [data-title-avoid]')]) {
        const e = offset(el)
        el.style.scale = s === 1 ? '' : String(s)
        el.style.translate = s === 1 ? '' : `${(1 - s) * (cx - e.x)}px ${(1 - s) * (cy - e.y)}px`
      }
      return true
    },

    /** The episode line's font-size on a comic candidate (cqw of the poster stage). */
    episodeSize (poster) { return episodeSize(poster) },

    setCaptions (on) {
      this.captionsOn = !!on
      // Someone who needs captions needs them in every lesson, so the choice outlives this one.
      try { localStorage.setItem('lp:captions', this.captionsOn ? '1' : '0') } catch (_) { /* private mode */ }
      this._captionLanguageChanged()
      _film?.setCaptions(this.captionsOn, this.captionLang)   // the film's own captions follow the CC button
    },

    toggleCaptions () {
      this.setCaptions(!this.captionsOn)
    },

    // ── Keyboard shortcuts ─────────────────────────────────────────────
    _attachKeyboardListeners () {
      this._kbHandler = (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return

        // The keys students already know from YouTube: K play/pause (Space too), M mute,
        // C subtitles, F fullscreen, ↑/↓ volume — plus ←/→ previous/next slide, as in any slide
        // deck (voyages keep A/B too). A modifier means the key belongs to the browser (⌘F is
        // Find), so leave those alone.
        if (e.metaKey || e.ctrlKey || e.altKey) return

        // An open dialog owns its keys: Esc closes it (the caravan board's code window).
        if (e.target.closest?.('dialog[open]')) return
        // The caravan board is the class's game screen: an arrow (a presenter clicker) would leave
        // it, Space would pause a lesson nobody hears, and Esc belongs to its menus. F and M still work.
        if (this._caravan && e.code !== 'KeyF' && e.code !== 'KeyM') return

        // The Audio & Subtitles panel owns the arrows, Enter and Esc while it is open (ccKeydown).
        if (this.ccOpen) { this.ccKeydown(e); return }

        const isVoyage = this._sails
        if (e.code === 'ArrowRight' || (isVoyage && e.code === 'KeyB')) {
          e.preventDefault()
          this.nextSlide()
          return
        }
        if (e.code === 'ArrowLeft' || (isVoyage && e.code === 'KeyA')) {
          e.preventDefault()
          if (this.canSkip) this.previousSlide()
          return
        }

        if (e.code === 'Space' || e.code === 'KeyK') {
          e.preventDefault()
          this.togglePlayback()
        } else if (e.code === 'Escape') {
          e.preventDefault()
          this.stopAudio()
        } else if (e.code === 'KeyM') {
          e.preventDefault()
          this.toggleMute()
        } else if (e.code === 'KeyC') {
          e.preventDefault()
          this.toggleCaptionPanel(true)
        } else if (e.code === 'KeyF') {
          e.preventDefault()
          this.toggleFullscreen()
        } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
          e.preventDefault()
          const step = e.code === 'ArrowUp' ? 0.05 : -0.05
          this.setVolume((this.audioMuted ? 0 : this.volumeLevel) + step)
        }
      }
      document.addEventListener('keydown', this._kbHandler)
    },

    /**
     * Fullscreen on the whole page, so the stage AND its controls go with it. Best effort:
     * iPhone Safari has no Element.requestFullscreen, and an embedded preview only gets it when
     * the host iframe allows it — never let either case throw at the student.
     */
    toggleFullscreen () {
      try {
        if (document.fullscreenElement) document.exitFullscreen?.()
        else document.documentElement.requestFullscreen?.().catch(() => {})
      } catch (_) { /* unsupported */ }
    },

    // ── Click the stage to pause ───────────────────────────────────────
    // Anywhere that isn't itself clickable acts as play/pause, the way a video does. Two things
    // must not be mistaken for that click: a control (button, link, map hotspot — everything
    // clickable in this player draws a pointer cursor, which is what we test for), and a map
    // pan or pinch, which is a pointerdown and a pointerup like any other.
    _attachStagePause () {
      const stage = document.getElementById('lesson-stage')
      if (!stage) return

      const DRAG_SLOP_PX = 6
      const HOLD_MS = 400

      let startX = 0
      let startY = 0
      let startT = 0

      const isControl = (el) => {
        for (let n = el; n && n !== stage; n = n.parentElement) {
          if (n.nodeType !== 1) continue
          if (n.matches('button, a, input, select, textarea, label, [role="button"], [data-no-pause]')) return true
          if (getComputedStyle(n).cursor === 'pointer') return true
        }
        return false
      }

      // A tap on a touch screen with the chrome faded out only brings the chrome back, the way a
      // phone video player does; the next tap (or the centre glyph) pauses. Read before the
      // window's own pointerdown wakes it — the stage listener runs first on the way up.
      let wakeOnly = false

      stage.addEventListener('pointerdown', (e) => {
        startX = e.clientX
        startY = e.clientY
        startT = performance.now()
        wakeOnly = e.pointerType === 'touch' && this.chromeHidden
      })

      stage.addEventListener('pointerup', (e) => {
        if (this.phase !== 'INTRO' && this.phase !== 'GAME_ACTIVE') return
        if (this.currentIsGame) return               // the quiz card owns its own clicks
        if (window.__voyageGalleryOpen) return       // so does an open landfall gallery
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > DRAG_SLOP_PX) return  // a map pan
        if (performance.now() - startT > HOLD_MS) return                               // a press-and-hold
        if (isControl(e.target)) return
        if (wakeOnly) return
        if (this.drawing) return                    // a tap while drawing picks a mark, never plays
        // A film is not paused by a tap on it: choices or buttons may sit over it (Bart, 2026-12-02).
        // The deck's play/pause, Space and K still drive it.
        if (_film) return

        this.togglePlayback()
      })
    },

    // ── Teardown ───────────────────────────────────────────────────────
    // Fully stop every Audio object. They live outside the DOM, so nothing
    // else releases them when the page goes away.
    // Leaving the page: silence the narration AND the intel-drop overlay.
    _stopAllAudio () {
      this._stopAudio()
      const intel = this._intelAudio
      this._intelAudio = null
      if (intel) {
        try { intel.pause(); intel.removeAttribute('src'); intel.load?.() } catch (_) {}
      }
      try { _music?.destroy() } catch (_) {}
      _music = null
      try { _ambience?.destroy() } catch (_) {}
      _ambience = null
      _stageSound.destroy()
      this.audioPlaying = false
    },

    // Alpine lifecycle hook — runs when the component element is removed,
    // including Livewire wire:navigate transitions. Belt-and-suspenders with
    // the pagehide / livewire:navigating listeners wired in init().
    destroy () {
      this._stopAllAudio()
      if (this._navStop) {
        window.removeEventListener('pagehide', this._navStop)
        document.removeEventListener('livewire:navigating', this._navStop)
        this._navStop = null
      }
      if (this._kbHandler) {
        document.removeEventListener('keydown', this._kbHandler)
        this._kbHandler = null
      }
      if (this._readingOverlayHandler) {
        window.removeEventListener('lesson:reading-overlay', this._readingOverlayHandler)
        this._readingOverlayHandler = null
      }
      this._deckReserve?.()
      this._deckReserve = null
      if (this._chapterInfoHandler) {
        window.removeEventListener('lesson:chapter-info', this._chapterInfoHandler)
        this._chapterInfoHandler = null
      }
      clearInterval(this._timerInterval); this._timerInterval = null
      clearInterval(this._kbInterval);    this._kbInterval = null
      try { _bgInstance?.destroy?.() } catch (_) {}
      try { _mapInstance?.destroy?.() } catch (_) {}
      try { _voyageInstance?.destroy?.() } catch (_) {}
      _bgInstance = null
      _mapInstance = null; _mapShown = false; _mapLoading = null
      document.getElementById('lesson-map-keep')?.remove()
      _voyageInstance = null
      _initDone = false  // allow a later mount (e.g. opening another lesson) to re-init
    },
  }))

Alpine.start()
