import * as THREE from 'three'
import { Avatar3DPlayer } from '../avatar-3d.js'
import { isTopAnchored, normalizeFit, PORTRAIT_TOP_BIAS } from './background-fit.js'
import { mountEmbedBg, embedBgSignature } from './embed-bg.js'
import { loopVideo } from './picture-loop.js'
import { isClipartLayer, backdropLayers, flatStageLayers } from './layer-filters.js'
import { fitToPlate, plateAspect } from './plate-box.js'
import { t } from '../i18n.js'
import { quizArtwork } from './game-flow.js'
import { gradientCanvas, gradientCss } from './background-gradient.js'
import { cameraSpec } from './camera.js'
import { applyPaperEdge, paperLook } from './paper-edge.js'
import { normalizeSplit, paneCount } from './split-layout.js'
import { singleSource, cropPlates, textureCrop, fade, publishBackgrounds } from './background-crop.js'
import { balloonOptions, hideStageBalloons, setBalloonScene, showStageBalloons, typingIn } from './editor-balloons.js'
import { createKeyedSaveQueue } from '../anim/save-queue.js'
import { mountStage25d } from './stage25d/mount.js'

/** Scene kinds the player draws its own way, without balloons (SceneSplit::NO_SPLIT_KINDS). */
const NO_BALLOON_KINDS = ['game', 'map', 'voyage', 'gallery', 'video']

/**
 * Push every alignment entry earlier by VISEME_LEAD_SECONDS. The avatar player
 * builds keyframes whose peak lands at the START of each phoneme; on screen the
 * morph-target update happens a frame or two after audio.currentTime advances,
 * so visemes visibly lag audio. Leading the alignment compensates.
 */
const VISEME_LEAD_SECONDS = 0.08
function shiftAlignment(alignment) {
    if (!Array.isArray(alignment)) return []
    return alignment.map(c => ({
        character:  c.character,
        start_time: Math.max(0, (c.start_time ?? 0) - VISEME_LEAD_SECONDS),
        end_time:   Math.max(0, (c.end_time   ?? 0) - VISEME_LEAD_SECONDS),
    }))
}

/**
 * Mount the 3D stage for Step 3 / Step 4. Reuses Avatar3DPlayer's built-in skybox
 * shader pipeline (player.setSkyboxFromUrl) instead of stacking a second sphere.
 */
export async function mountWizardScene({ canvasEl, overlayEl, timerEl, scenes, characterUrl, initialSceneId = null }) {
    let _stageBackgrounds = null   // what publishBackgrounds() hands the timeline after a scene load
    const Scene = window.LessonScene
    if (!Scene) {
        console.warn('[wizard-bridge] window.LessonScene not loaded')
        return null
    }
    if (!canvasEl) {
        console.warn('[wizard-bridge] missing canvas element')
        return null
    }

    // Idempotency: Alpine init can re-fire under some Livewire morph paths. Return
    // the cached bridge so we don't stack additional scene:load / scene:play
    // listeners (which would cause double audio playback, etc).
    //
    // Claim the slot SYNCHRONOUSLY before any await so two concurrent inits
    // don't both pass the check.
    if (canvasEl.__lessonBridge || canvasEl.__lessonBridgeMounting) {
        return canvasEl.__lessonBridge || null
    }
    canvasEl.__lessonBridgeMounting = true

    // Subscribe to scene:load BEFORE the slow avatar init so we don't miss the
    // initial dispatch that fires during Livewire hydration. Buffer the last
    // payload and apply it as soon as the player is ready.
    let pendingScene  = null
    let playerReady   = false
    let activePlayer  = null
    let overlay       = null
    let timer         = null
    let quizOverlay   = null
    let quizEditor    = null
    let baseTerritory = ''   // lesson-level territory title (fallback when a scene has no override)
    let baseFlag      = ''
    let readonlyTextLayer = null
    // Tracks a tab click that hasn't been confirmed by the DB yet.
    // Prevents wire:poll from snapping Three.js back to the old view.
    let _pendingView  = null
    // Image and layered-scene loads are asynchronous. Only the most recent scene payload may
    // update the stage; otherwise a late GenAI texture can overwrite a chosen painting.
    let _sceneRenderVersion = 0

    // Pre-warmed audio elements per URL — keeps the browser's HTTP cache hot AND
    // primes the media pipeline so audio.play() starts instantly when the teacher
    // hits ▶ (no ~1s decode gap that would freeze the visemes).
    const audioWarmCache = new Map()
    const preloadAudio = (url) => {
        if (!url || audioWarmCache.has(url)) return
        try {
            const a = new Audio()
            a.preload     = 'auto'
            a.crossOrigin = 'anonymous'
            a.src         = url
            audioWarmCache.set(url, a)
        } catch {}
    }

    const applyScene = async (payload) => {
        if (!payload) return
        const renderVersion = ++_sceneRenderVersion
        const isCurrent = () => renderVersion === _sceneRenderVersion
        const dbView = payload.sceneView === 'slideshow' ? 'slideshow'
                     : payload.sceneView === 'world'     ? 'world'
                     : 'skybox'
        // Once DB confirms the clicked tab, clear the pending guard.
        if (_pendingView && _pendingView === dbView) _pendingView = null

        // Video / 3D embed background — the editor stage shows exactly what the player will show.
        // map/voyage own their whole stage, so they skip it (mirrors lesson-player._playScene).
        const bgEmbed = payload.config?.bg_embed
        if (bgEmbed?.src && payload.kind !== 'map' && payload.kind !== 'voyage') {
            showEmbedBg(bgEmbed)
        } else {
            hideEmbedBg()
        }

        // While a tab click hasn't been confirmed by the DB yet, skip ALL Three.js
        // work — the lesson:scene:view handler already applied the correct view with
        // the correct payload. Running applyScene with a stale payload causes the
        // wrong branch to execute with the wrong image URL, creating extra texture loads.
        if (playerReady && !_pendingView) {
            const view = dbView
            // The background(s) this scene shows, for the timeline (background-crop.js). Each stage
            // path below sets it; anything else (a map, a world, a film) has none to animate.
            _stageBackgrounds = null
            fade(canvasEl, 1)
            setPaperEdge(null)   // the slideshow path below paints it back on a picture
            try {
                // Only a flat slideshow picture keeps its loop texture; every other stage lets it go.
                if (view !== 'slideshow' || payload.config?.diorama || payload.kind === 'stage25d' || payload.kind === 'video' || normalizeSplit(payload.split ?? payload.config?.split)) { wantedLoop = null; stopSlideshowLoop() }
                if (!payload.config?.diorama) hideDiorama()
                if (!(payload.kind === 'stage25d' && payload.config?.stage25d)) hideStage25d()
                if (payload.kind === 'stage25d' && payload.config?.stage25d) {
                    // The Babylon 2.5D stage owns the picture: the same mount module the player uses.
                    destroyWizardLayers()
                    applySlideshowCameraMode(activePlayer)
                    await showStage25d(payload, isCurrent)
                } else if (payload.config?.diorama) {
                    // A diorama owns the stage: its plate, occluders and items, placed on floor grids.
                    destroyWizardLayers()
                    applySlideshowCameraMode(activePlayer)
                    await showDiorama(payload, isCurrent)
                } else if (payload.kind === 'video') {
                    // The film owns the stage: clear whatever the scene before left on the canvas, so
                    // a video scene with no link yet reads as black rather than the last picture.
                    applySlideshowCameraMode(activePlayer)
                    await applySlideshowBackground(null, payload.sceneId ?? 0, 0, {
                        backgroundColor: payload.backgroundColor || '#000000',
                        isCurrent,
                    })
                } else if (view === 'slideshow' && normalizeSplit(payload.split ?? payload.config?.split)) {
                    // Two comic panels: the same SplitStage the player draws, editable here.
                    applySlideshowCameraMode(activePlayer)
                    await showSplitStage(payload, isCurrent)
                } else if (view === 'slideshow') {
                    applySlideshowCameraMode(activePlayer)
                    destroySplitStage()
                    const firstShot = (payload.shots && payload.shots.length) ? payload.shots[0] : null
                    await applySlideshowBackground(payload.imageUrl, payload.sceneId ?? 0, payload.duration ?? 10, {
                        backgroundColor: payload.backgroundColor,
                        gradient: payload.backgroundGradient ?? payload.config?.background_gradient,
                        loop: payload.imageLoop ?? null,
                        focus: payload.focus ?? payload.config?.background_focus,
                        fit: payload.fit ?? payload.config?.background_fit,
                        // A map or voyage draws its figures over the map itself (flatStageLayers).
                        layers: flatStageLayers(payload.kind, firstShot?.layers ?? null),
                        groups: firstShot?.groups ?? null,
                        camera: firstShot?.camera ?? null,
                        entry: firstShot?.entry ?? null,
                        clipartOnTop: !!payload.config?.clipart_on_top,
                        paperEdge: payload.config?.paper_edge !== false,
                        paperLook: paperLook(payload.config),
                        backdropDepth: payload.config?.backdrop_depth ?? null,
                        sceneId: payload.sceneId ?? 0,
                        isCurrent,
                    })
                } else if (view === 'world') {
                    destroyWizardLayers()
                    applyWorldCameraMode(activePlayer)
                    if (payload.worldPanoUrl && payload.worldLabsStatus === 'ready') {
                        // Idempotency (mirrors the scene:worldstatus poll handler): scene:load
                        // re-fires on every unrelated edit and on the 3s poll. Re-mounting a world
                        // that's already up reloads SPZ/GLB/pano and snaps the camera back, so skip
                        // it — just keep the world settings in sync.
                        if (_lastMountedWorldStatus === payload.sceneId + ':ready') {
                            applyWorldSettings(activePlayer, payload)
                        } else {
                            _lastMountedWorldStatus = payload.sceneId + ':ready'
                            hideWorldWaitingState(activePlayer._scene)
                            await activePlayer.mountWorldLabs({
                                panoUrl:   payload.worldPanoUrl,
                                spzUrl:    payload.worldSpzUrl,
                                glbUrl:    payload.worldGlbUrl,
                                semantics: payload.worldSemantics ?? {},
                            })
                            repositionWorldCamera(activePlayer)
                            applyWorldSettings(activePlayer, payload)
                            window.dispatchEvent(new CustomEvent('world:mounted', { detail: payload }))
                        }
                    } else {
                        activePlayer.dismountWorldLabs()
                        _lastMountedWorldStatus = null
                        applyWorldWaitingState()
                    }
                } else if (payload.imageUrl) {
                    destroyWizardLayers()
                    restoreDefaultCameraMode(activePlayer)
                    await applySkyboxView(payload.imageUrl, payload.skyboxBlur ?? 0)
                }
            } catch (err) {
                console.warn('[wizard-bridge] background load failed', err)
            }
            if (isCurrent()) {
                syncBalloons(payload, view)
                publishBackgrounds(_stageBackgrounds)
            }
        }
        if (!isCurrent()) return
        if (playerReady && dbView === 'skybox' && typeof payload.skyboxOpacity === 'number' && typeof activePlayer.setSkyboxOpacity === 'function') {
            try { activePlayer.setSkyboxOpacity(payload.skyboxOpacity) } catch {}
        }
        if (playerReady && dbView === 'skybox' && typeof payload.backgroundColor === 'string') {
            applyBackgroundColor(payload.backgroundColor)
        }
        if (playerReady && payload.animationClipUrl && typeof activePlayer.loadAnimation === 'function') {
            try { await activePlayer.loadAnimation(payload.animationClipUrl) }
            catch (err) { console.warn('[wizard-bridge] loadAnimation failed', err) }
        }
        if (payload.audioUrl) preloadAudio(payload.audioUrl)
        // Per-scene identity: a title override (else the lesson territory) and a hide flag.
        overlay?.setTerritory({ title: payload.identityTitle || baseTerritory, flagUrl: baseFlag })
        overlay?.update({
          sceneId: payload.sceneId,
          year: payload.year,
          location: payload.location,
          hidden: payload.hideIdentity,
        })
        // The challenge countdown belongs to the STUDENT run, not the editor — a frozen
        // "0:00" in Configure only confuses teachers. Keep it hidden here.
        timer?.hide()

        // Selecting a quiz scene in Configure shows its questions as still, editable slides. Only
        // Play runs the timed student quiz (SceneTimelinePlayer, whose payloads carry no
        // quizQuestions). Any other selection clears both.
        quizOverlay?.hide()
        if (payload.kind === 'game' && payload.gameType === 'quiz' && payload.quizQuestions?.length) {
            // The picture the class will see behind the question, as the player picks it (quizArtwork).
            const at = (scenes || []).findIndex(s => s.id === payload.sceneId)
            const artwork = payload.imageUrl ? { url: payload.imageUrl } : (at < 0 ? null : quizArtwork(scenes, at))
            quizEditor?.show({ questions: payload.quizQuestions, sceneId: payload.sceneId, artwork })
        } else {
            quizEditor?.hide()
        }

        // Preview playback: render teacher text annotations read-only. (Configure uses its
        // own EDITABLE layer wired in the blade — that path never sets textsReadonly.)
        if (payload.textsReadonly !== undefined) {
            if (!readonlyTextLayer && canvasEl?.parentElement && Scene.TextOverlayLayer) {
                const host = document.createElement('div')
                host.style.cssText = 'position:absolute; inset:0; z-index:7; pointer-events:none;'
                canvasEl.parentElement.appendChild(host)
                readonlyTextLayer = new Scene.TextOverlayLayer(host, { editable: false })
            }
            readonlyTextLayer?.setTexts(payload.textsReadonly)
        }
    }

    // Live preview while the teacher drags a slider — bypasses the Livewire
    // round-trip for instant feedback. The matching wire:change on the slider
    // persists the final value to the DB.
    window.addEventListener('lesson:world:character-y', e => {
        if (!playerReady || !activePlayer?._worldMode) return
        // Slider fine-tunes world Y: positive offset lifts the world (raises street surface).
        // Character stays at Y=0 where lights/shadows are tuned.
        const offset = Number(e.detail?.offset ?? 0)
        const base   = activePlayer._worldYAdjust ?? 0
        if (activePlayer._worldGlbMesh) {
            activePlayer._worldGlbMesh.position.y = base + offset
        }
        if (activePlayer._sparkRenderer) {
            activePlayer._sparkRenderer.position.y = base + offset
        }
    })
    window.addEventListener('lesson:world:scale', e => {
        if (!playerReady || !activePlayer?._worldMode) return
        activePlayer.setWorldScale(Number(e.detail?.scale ?? 1))
    })
    window.addEventListener('lesson:world:char-scale', e => {
        if (!playerReady || !activePlayer?._worldMode) return
        activePlayer.setCharScale(Number(e.detail?.scale ?? 1))
    })
    window.addEventListener('lesson:skybox:blur', e => {
        if (playerReady && typeof activePlayer.setSkyboxBlur === 'function') {
            try { activePlayer.setSkyboxBlur(Number(e.detail?.blur ?? 0)) } catch {}
        }
    })
    window.addEventListener('lesson:skybox:opacity', e => {
        if (playerReady && typeof activePlayer.setSkyboxOpacity === 'function') {
            try { activePlayer.setSkyboxOpacity(Number(e.detail?.opacity ?? 1)) } catch {}
        }
    })
    window.addEventListener('lesson:skybox:bgcolor', e => {
        applyBackgroundColor(String(e.detail?.color ?? '#000000'))
    })

    // Immediate scene-view tab switch — camera + background mode without waiting
    // for the next Livewire poll to call applyScene.
    window.addEventListener('lesson:scene:view', async e => {
        if (!playerReady) return
        const renderVersion = ++_sceneRenderVersion
        const isCurrent = () => renderVersion === _sceneRenderVersion
        const { view, imageUrl, sceneId, duration } = e.detail ?? {}
        _pendingView = view ?? null
        if (view === 'slideshow') {
            applySlideshowCameraMode(activePlayer)
            const firstShot = (e.detail?.shots && e.detail.shots.length) ? e.detail.shots[0] : null
            await applySlideshowBackground(imageUrl, sceneId ?? 0, duration ?? 10, {
                backgroundColor: e.detail?.backgroundColor,
                loop: e.detail?.imageLoop ?? null,
                focus: e.detail?.focus ?? e.detail?.config?.background_focus,
                fit: e.detail?.fit ?? e.detail?.config?.background_fit,
                layers: firstShot?.layers ?? null,
                groups: firstShot?.groups ?? null,
                camera: firstShot?.camera ?? null,
                entry: firstShot?.entry ?? null,
                clipartOnTop: !!e.detail?.config?.clipart_on_top,
                paperEdge: e.detail?.config?.paper_edge !== false,
                paperLook: paperLook(e.detail?.config),
                backdropDepth: e.detail?.config?.backdrop_depth ?? null,
                sceneId: sceneId ?? 0,
                isCurrent,
            })
        } else if (view === 'skybox') {
            // Skybox sphere is already loaded — just restore camera + make it visible.
            destroyWizardLayers()
            if (activePlayer._skyboxSphere) activePlayer._skyboxSphere.visible = true
            activePlayer?.dismountWorldLabs?.()
            hideWorldWaitingState(activePlayer?._scene)
            restoreDefaultCameraMode(activePlayer)
        } else if (view === 'world') {
            destroyWizardLayers()
            applyWorldCameraMode(activePlayer)
        }
    })

    // Update the scene clear color + the skybox shader's bg uniform without
    // clearing the skybox sphere (Avatar3DPlayer.setSceneBackground destroys it).
    function applyBackgroundColor(hex) {
        if (!playerReady || !activePlayer?._scene) return
        try {
            const color = new THREE.Color(hex)
            activePlayer._scene.background = color
            activePlayer._lastSolidBg      = hex
            if (activePlayer._skyboxSphere?.material?.uniforms?.uBgColor) {
                activePlayer._skyboxSphere.material.uniforms.uBgColor.value.set(hex)
            }
        } catch (err) {
            console.warn('[wizard-bridge] bg color failed', err)
        }
    }

    async function applySkyboxView(url, blur) {
        hideWorldWaitingState(activePlayer?._scene)
        activePlayer?.dismountWorldLabs?.()
        _lastMountedWorldStatus = null
        if (activePlayer._skyboxSphere) activePlayer._skyboxSphere.visible = true
        // Restore orbit + rotate when coming back from slideshow or world
        restoreDefaultCameraMode(activePlayer)
        await activePlayer.setSkyboxFromUrl(url, blur)
    }

    // World mode — waiting state: white animated noise dissolve over a dotted grid.
    // Uses the skybox sphere but swaps in a procedural ShaderMaterial so no texture
    // needs to load. The noise gradually animates to signal activity.
    let _worldWaitMat = null
    let _worldWaitRaf = null
    function applyWorldWaitingState() {
        if (!activePlayer) return
        const scene3 = activePlayer._scene
        if (!scene3) return

        // Hide the regular skybox sphere so our material takes over cleanly.
        if (activePlayer._skyboxSphere) activePlayer._skyboxSphere.visible = false
        scene3.background = null

        // Reuse or create the waiting mesh
        if (!scene3.__worldWaitMesh) {
            const geo = new THREE.SphereGeometry(490, 48, 32)
            const mat = new THREE.ShaderMaterial({
                side: THREE.BackSide,
                depthWrite: false,
                uniforms: { uTime: { value: 0 } },
                vertexShader: /* glsl */`
                    varying vec2 vUv;
                    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
                `,
                fragmentShader: /* glsl */`
                    uniform float uTime;
                    varying vec2  vUv;

                    float hash(vec2 p) {
                        p = fract(p * vec2(234.34, 435.345));
                        p += dot(p, p + 34.23);
                        return fract(p.x * p.y);
                    }
                    float vnoise(vec2 p) {
                        vec2 i = floor(p), f = fract(p);
                        vec2 u = f*f*(3.0-2.0*f);
                        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
                    }
                    float fbm(vec2 p) {
                        float v=0.0,a=0.5;
                        mat2 rot=mat2(0.8,0.6,-0.6,0.8);
                        for(int i=0;i<4;i++){v+=a*vnoise(p);p=rot*p*2.0+1.7;a*=0.5;}
                        return v;
                    }

                    void main() {
                        // Dotted grid
                        vec2 grid = fract(vUv * vec2(48.0, 24.0));
                        float dot = 1.0 - smoothstep(0.06, 0.10, length(grid - 0.5));
                        float gridAlpha = dot * 0.18;

                        // Animated white noise mask
                        float n = fbm(vUv * 6.0 + uTime * 0.12);
                        float noise = smoothstep(0.35, 0.65, n);

                        float brightness = mix(gridAlpha, 1.0, noise * 0.85);
                        gl_FragColor = vec4(vec3(brightness), 1.0);
                    }
                `,
            })
            _worldWaitMat = mat
            const mesh = new THREE.Mesh(geo, mat)
            mesh.scale.x = -1
            mesh.renderOrder = -1
            scene3.__worldWaitMesh = mesh
            scene3.add(mesh)
        }
        scene3.__worldWaitMesh.visible = true

        // Animate uTime
        if (_worldWaitRaf) cancelAnimationFrame(_worldWaitRaf)
        const tick = () => {
            if (!scene3.__worldWaitMesh?.visible) return
            _worldWaitMat.uniforms.uTime.value = performance.now() * 0.001
            _worldWaitRaf = requestAnimationFrame(tick)
        }
        tick()
    }

    function hideWorldWaitingState(scene3) {
        if (scene3?.__worldWaitMesh) scene3.__worldWaitMesh.visible = false
        if (_worldWaitRaf) { cancelAnimationFrame(_worldWaitRaf); _worldWaitRaf = null }
    }

    // Slideshow mode: hide the inverted-sphere skybox and put the image directly
    // on the scene's clear color so it renders as a flat 2D backdrop, or use ParallaxScene
    // for layered shots (E3c).
    const slideshowTextureCache = new Map()
    let currentBgFocus = 'center'   // 'top' anchors portrait backgrounds so faces survive the crop
    let currentBgFit   = 'cover'    // 'contain' shows the whole work, letterboxed
    // The flat picture's moving version, as a texture (picture-loop.js): {url, tex, video}. Kept
    // across the 3 s scene:load poll so the loop does not restart every time the scene is re-sent.
    let slideshowLoop = null
    const pendingLoops = new Map()   // url → Promise: two quick renders share one video, none is orphaned
    let wantedLoop = null            // the loop the latest flat render asked for
    function stopSlideshowLoop() {
        if (!slideshowLoop) return
        slideshowLoop.video.pause()
        slideshowLoop.video.removeAttribute('src')
        slideshowLoop.video.load()
        slideshowLoop.tex.dispose()
        slideshowLoop = null
    }
    /** A playing loop as a texture, sized like an image so coverScale reads it; null if it will not play. */
    function loopTexture(loopUrl) {
        return new Promise(resolve => {
            const video = loopVideo(loopUrl)
            let settled = false
            const done = (ok) => {
                if (settled) return   // the first answer counts: a later rejected play() must not undo a loop that played
                settled = true
                clearTimeout(timer)
                if (!ok) { video.removeAttribute('src'); video.load(); resolve(null); return }
                video.width = video.videoWidth
                video.height = video.videoHeight
                const tex = new THREE.VideoTexture(video)
                tex.colorSpace = THREE.SRGBColorSpace
                tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
                resolve({ url: loopUrl, tex, video })
            }
            const timer = setTimeout(() => done(false), 8000)
            video.addEventListener('playing', () => done(true), { once: true })
            video.addEventListener('error', () => done(false), { once: true })
            video.play?.()?.catch(() => done(false))
        })
    }

    async function applySlideshowBackground(url, sceneId = 0, durationSec = 10, motion = {}) {
        const isCurrent = motion.isCurrent ?? (() => true)
        wantedLoop = motion.loop || null
        if (slideshowLoop && slideshowLoop.url !== motion.loop) stopSlideshowLoop()
        currentBgFocus = motion.focus || 'center'
        currentBgFit   = normalizeFit(motion.fit)
        setPaperEdge(null)
        // Layered shot (E3c): render via ParallaxScene when the shot carries layers.
        if (Array.isArray(motion.layers) && motion.layers.length) {
            const didShow = await showLayeredSlideshowShot(motion)
            if (!isCurrent()) return
            if (didShow) { wantedLoop = null; stopSlideshowLoop(); return }   // the panel plays the loop on its own plane
            // Fall through to flat if layered show fails
        }
        if (!isCurrent()) return
        // Flat scene: make sure a previous scene's layer host isn't covering the canvas.
        destroyWizardLayers()

        // No image (deleted, or a blank/map scene): show the scene's solid backdrop instead of
        // whatever texture happened to be on the canvas before. Also avoids handing the loader
        // a null url — THREE would fetch the literal string "null" and log a stray 404.
        if (!url) {
            if (activePlayer._skyboxSphere) activePlayer._skyboxSphere.visible = false
            // A gradient, drawn the way the player's CSS draws it (background-gradient.js); else the colour.
            const canvas = gradientCanvas(motion.gradient)
            if (canvas) {
                const tex = new THREE.CanvasTexture(canvas)
                tex.colorSpace = THREE.SRGBColorSpace
                activePlayer._scene.background = tex
            } else {
                activePlayer._scene.background = new THREE.Color(motion.backgroundColor || '#0f172a')
            }
            return
        }
        try {
            // Cache per fit: 'contain' needs its own padded copy of the same file.
            const cacheKey = `${url}|${currentBgFit}`
            let tex = slideshowTextureCache.get(cacheKey)
            if (!tex) {
                tex = await new Promise((resolve, reject) => {
                    new THREE.TextureLoader().load(url, t => {
                        t.colorSpace        = THREE.SRGBColorSpace
                        t.mapping           = THREE.UVMapping
                        t.matrixAutoUpdate  = true
                        // Clamp (not wrap) so a top-anchored crop can never bleed the image's
                        // opposite edge in if an offset+repeat overshoots [0,1].
                        t.wrapS = t.wrapT   = THREE.ClampToEdgeWrapping
                        resolve(currentBgFit === 'contain'
                            ? padForContain(t.image, motion.backgroundColor)
                            : t)
                    }, undefined, reject)
                })
                slideshowTextureCache.set(cacheKey, tex)
            }
            if (!isCurrent()) return
            // The picture's moving version replaces the still once it plays ('contain' keeps the
            // still: its letterbox is baked into a padded copy, which a video cannot be).
            if (motion.loop && currentBgFit !== 'contain' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
                const url = motion.loop
                if (slideshowLoop?.url !== url) {
                    if (!pendingLoops.has(url)) {
                        // Adopted once, when it plays, and only if it is still the loop the stage wants;
                        // a render that was overtaken meanwhile lets it go.
                        pendingLoops.set(url, loopTexture(url).then(p => {
                            pendingLoops.delete(url)
                            if (p && wantedLoop === url) { stopSlideshowLoop(); slideshowLoop = p }
                            else if (p) { p.video.pause(); p.video.removeAttribute('src'); p.tex.dispose() }
                        }))
                    }
                    await pendingLoops.get(url)
                }
                if (!isCurrent()) return
                if (slideshowLoop?.url === url) tex = slideshowLoop.tex
            }
            // Hide sphere only after texture is ready — avoids black flash.
            if (activePlayer._skyboxSphere) activePlayer._skyboxSphere.visible = false
            activePlayer._scene.background = tex
            if (motion.paperEdge) setPaperEdge(canvasEl, motion.paperLook)

            // A still picture at a clean fit, as in the player: a scene moves by its shot camera
            // (a camera move makes it a layered shot), never by a Ken Burns drift of its own.
            const cv = coverScale(tex)
            tex.repeat.set(cv.rX, cv.rY)
            tex.offset.set(cv.oX, cv.oY)
            // As a background the timeline animates: the same crop the player's picture takes,
            // starting where the stage anchors it (a portrait's face).
            const top = isTopAnchored('cover', currentBgFocus, tex.image?.naturalWidth || tex.image?.width, tex.image?.naturalHeight || tex.image?.height)
            _stageBackgrounds = singleSource({
                base: { y: top ? (1 - PORTRAIT_TOP_BIAS) * 100 : 50 },
                draw: (c) => {
                    const r = textureCrop(coverScale(tex), c)
                    tex.repeat.set(r.rX, r.rY)
                    tex.offset.set(r.oX, r.oY)
                    fade(canvasEl, c.opacity)
                },
                el: () => canvasEl,
            })
        } catch (err) {
            if (!isCurrent()) return
            console.warn('[wizard-bridge] slideshow texture load failed', err)
        }
    }

    // Compute "cover" UV scale so the background image fills the viewport without
    // stretching regardless of how the window is resized.
    function coverScale(tex) {
        const img = tex.image
        const imgW = img?.naturalWidth  || img?.width  || 1
        const imgH = img?.naturalHeight || img?.height || 1
        const vpW  = activePlayer?.canvasEl?.clientWidth  || 1
        const vpH  = activePlayer?.canvasEl?.clientHeight || 1
        const imgAspect = imgW / imgH
        const vpAspect  = vpW  / vpH

        // 'contain': show the whole work and letterbox the rest. repeat > 1 samples beyond [0,1],
        // which ClampToEdge fills with the border baked on by padForContain() — a real letterbox
        // rather than a smear of the outermost pixel row.
        if (normalizeFit(currentBgFit) === 'contain') {
            if (vpAspect > imgAspect) {
                const rX = vpAspect / imgAspect          // bars left/right
                return { rX, rY: 1, oX: (1 - rX) / 2, oY: 0 }
            }
            const rY = imgAspect / vpAspect              // bars top/bottom
            return { rX: 1, rY, oX: 0, oY: (1 - rY) / 2 }
        }

        // Measure the real texture rather than trusting the stored focus hint, so a portrait is
        // anchored no matter how it was sourced. See scene/background-fit.js.
        const topAnchored = isTopAnchored('cover', currentBgFocus, imgW, imgH)

        if (vpAspect > imgAspect) {
            // viewport wider — fill by width, crop top/bottom
            const rY = imgAspect / vpAspect
            // Portrait focus: start the crop 10% down from the image top, so the face is kept
            // with a little headroom instead of being jammed against the edge. Otherwise centre.
            // (flipY textures: v=1 is the image top, so oY = (1-rY) is hard-top.)
            const oY = topAnchored ? (1 - rY) * PORTRAIT_TOP_BIAS : (1 - rY) / 2
            return { rX: 1, rY, oX: 0, oY }
        } else {
            // viewport taller — fill by height, crop left/right
            const rX = vpAspect / imgAspect
            return { rX, rY: 1, oX: (1 - rX) / 2, oY: 0 }
        }
    }

    /**
     * Bake a border of the stage colour around an image so a 'contain' fit letterboxes cleanly.
     *
     * THREE has no border colour for textures: sampling outside [0,1] with ClampToEdgeWrapping
     * repeats the outermost pixel row, which stretches the painting's edge across the bars. Padding
     * the source makes that repeated row the letterbox colour instead — correct at any viewport
     * aspect, with no texture rebuild on resize.
     *
     * Mipmaps must be OFF: at the repeat values a contained portrait needs (~3.5), THREE samples a
     * coarse mip level in which a thin border has been averaged into the artwork, and the bars come
     * back as faint horizontal streaks of the painting's edge colours.
     */
    const CONTAIN_PAD_PX = 4

    function padForContain(img, bgColor) {
        const w = img?.naturalWidth  || img?.width  || 1
        const h = img?.naturalHeight || img?.height || 1
        const canvas = document.createElement('canvas')
        canvas.width  = w + CONTAIN_PAD_PX * 2
        canvas.height = h + CONTAIN_PAD_PX * 2

        const ctx = canvas.getContext('2d')
        ctx.fillStyle = bgColor || '#0f172a'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, CONTAIN_PAD_PX, CONTAIN_PAD_PX, w, h)

        const tex = new THREE.CanvasTexture(canvas)
        tex.colorSpace       = THREE.SRGBColorSpace
        tex.mapping          = THREE.UVMapping
        tex.matrixAutoUpdate = true
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
        tex.generateMipmaps  = false
        tex.minFilter        = THREE.LinearFilter
        return tex
    }

    // ── Auto-orbit + handheld vibration ───────────────────────────────────────
    let resumeOrbitTimer = null
    let _worldCameraMode = false
    let _slideshowMode   = false
    function pauseOrbit() {
        if (!activePlayer?._controls) return
        activePlayer._controls.autoRotate = false
        if (resumeOrbitTimer) clearTimeout(resumeOrbitTimer)
    }
    function scheduleOrbitResume() {
        if (!activePlayer?._controls || _worldCameraMode || _slideshowMode) return
        if (resumeOrbitTimer) clearTimeout(resumeOrbitTimer)
        resumeOrbitTimer = setTimeout(() => {
            if (activePlayer?._controls && !_worldCameraMode && !_slideshowMode) activePlayer._controls.autoRotate = true
        }, 2000)
    }
    // ── WASD free-fly for World Scene View ───────────────────────────────────
    const _keys = new Set()
    let   _wasdRaf = null

    function _startWasd(player) {
        if (_wasdRaf) return
        const cam      = player._camera
        const controls = player._controls
        if (!cam || !controls) return

        const _fwd  = new THREE.Vector3()
        const _right= new THREE.Vector3()
        const _move = new THREE.Vector3()
        let   _last = performance.now()

        const tick = () => {
            if (!_worldCameraMode) { _wasdRaf = null; return }
            _wasdRaf = requestAnimationFrame(tick)

            const now = performance.now()
            const dt  = Math.min((now - _last) / 1000, 0.05)
            _last = now

            if (!_keys.size) return

            const speed = _keys.has('ShiftLeft') || _keys.has('ShiftRight') ? 12 : 4

            // forward = look direction projected onto XZ plane
            cam.getWorldDirection(_fwd)
            _fwd.y = 0
            if (_fwd.lengthSq() < 0.001) return
            _fwd.normalize()
            _right.crossVectors(_fwd, cam.up).normalize()

            _move.set(0, 0, 0)
            if (_keys.has('KeyW') || _keys.has('ArrowUp'))    _move.addScaledVector(_fwd,   speed * dt)
            if (_keys.has('KeyS') || _keys.has('ArrowDown'))  _move.addScaledVector(_fwd,  -speed * dt)
            if (_keys.has('KeyA') || _keys.has('ArrowLeft'))  _move.addScaledVector(_right,-speed * dt)
            if (_keys.has('KeyD') || _keys.has('ArrowRight')) _move.addScaledVector(_right, speed * dt)
            if (_keys.has('KeyE') || _keys.has('Space'))      _move.y +=  speed * dt
            if (_keys.has('KeyQ') || _keys.has('KeyC'))       _move.y += -speed * dt

            if (_move.lengthSq() < 1e-8) return
            cam.position.add(_move)
            controls.target.add(_move)
            // Floor clamp — don't let WASD descend below street level + 0.5 m
            if (cam.position.y < 0.5) {
                const dy = 0.5 - cam.position.y
                cam.position.y       = 0.5
                controls.target.y   += dy
            }
            controls.update()
        }
        _wasdRaf = requestAnimationFrame(tick)
    }

    function _stopWasd() {
        if (_wasdRaf) { cancelAnimationFrame(_wasdRaf); _wasdRaf = null }
        _keys.clear()
    }

    const _onKeyDown = e => { if (_worldCameraMode) _keys.add(e.code) }
    const _onKeyUp   = e => _keys.delete(e.code)
    window.addEventListener('keydown', _onKeyDown)
    window.addEventListener('keyup',   _onKeyUp)

    function applyWorldSettings(player, payload) {
        if (!player?._worldMode) return
        const yOffset   = payload.worldYOffset   ?? 0
        const scale     = payload.worldScale      ?? 1
        const charScale = payload.worldCharScale  ?? 0.53
        // Apply Y offset
        const base = player._worldYAdjust ?? 0
        if (player._worldGlbMesh)  player._worldGlbMesh.position.y  = base + yOffset
        if (player._sparkRenderer) player._sparkRenderer.position.y = base + yOffset
        // Apply scales
        player.setWorldScale(scale)
        player.setCharScale(charScale)
    }

    function applyWorldCameraMode(player) {
        if (!player?._controls) return
        _worldCameraMode = true
        _slideshowMode   = false
        if (resumeOrbitTimer) { clearTimeout(resumeOrbitTimer); resumeOrbitTimer = null }
        player._controls.enabled = true
        player._controls.autoRotate      = false
        player._controls.enableRotate    = true
        player._controls.enableZoom      = true
        player._controls.enablePan       = true
        player._controls.mouseButtons    = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }
        player._controls.minDistance     = 0.3
        player._controls.maxDistance     = 20   // allow drone shots; floor enforced via maxPolarAngle
        player._controls.maxPolarAngle   = Math.PI * 0.88   // initial value; overridden each frame

        _startWasd(player)
    }
    // Called after mountWorldLabs resolves. Street is always at Y=0 after world repositioning.
    function repositionWorldCamera(player) {
        if (!player?._camera || !player?._controls) return
        // Start 2 m back, 1.2 m up (eye-level), orbiting around head (~0.75 m)
        player._camera.position.set(0, 1.2, 2)
        player._controls.target.set(0, 0.75, 0)
        player._controls.update()
    }
    function restoreDefaultCameraMode(player) {
        if (!player?._controls) return
        _worldCameraMode = false
        _slideshowMode   = false
        _stopWasd()

        player._controls.enabled         = true
        player._controls.enableRotate    = true
        player._controls.enableDamping   = true
        if (player._renderer?.domElement) {
            player._renderer.domElement.style.pointerEvents = ''
        }
        player._controls.dampingFactor   = 0.08
        player._controls.autoRotate      = true
        player._controls.autoRotateSpeed = 0.4
        player._controls.enableZoom      = false
        player._controls.enablePan       = false
        player._controls.minDistance     = 0.5
        player._controls.maxDistance     = 6.0
        player._controls.maxPolarAngle   = Math.PI * 0.85
    }

    function applySlideshowCameraMode(player) {
        if (!player?._controls || !player?._camera) return
        _worldCameraMode = false
        _slideshowMode   = true
        _stopWasd()
        if (resumeOrbitTimer) { clearTimeout(resumeOrbitTimer); resumeOrbitTimer = null }

        // Fully lock camera — slideshow is a static 2D backdrop, no 3D navigation
        player._controls.autoRotate   = false
        player._controls.enableRotate = false
        player._controls.enableZoom   = false
        player._controls.enablePan    = false
        player._controls.enabled      = false
        // Belt-and-suspenders: block pointer events on the canvas so no drag/scroll
        // reaches OrbitControls even if enabled somehow gets reset.
        if (player._renderer?.domElement) {
            player._renderer.domElement.style.pointerEvents = 'none'
        }
        // Disable damping and zero residual angular velocity so the camera doesn't
        // keep drifting from whatever orbit speed it had before the mode switch.
        player._controls.enableDamping = false
        if (player._controls._sphericalDelta) {
            player._controls._sphericalDelta.theta = 0
            player._controls._sphericalDelta.phi   = 0
        }

        // Position camera directly front-facing at avatar
        player._camera.position.set(0, 1.4, 2.4)
        player._controls.target.set(0, 1.2, 0)
        player._controls.update()
    }

    // Subtle handheld jitter. Apply just before render, undo just after, so
    // OrbitControls' spherical state isn't perturbed. Suppressed in slideshow mode.
    function startHandheldVibration(player) {
        if (!player?._renderer || !player?._camera) return
        const originalRender = player._renderer.render.bind(player._renderer)
        player._renderer.render = function (scene, camera) {
            if (_slideshowMode) { return originalRender(scene, camera) }
            const t = performance.now() / 1000
            const dx = Math.sin(t * 1.7) * 0.0035 + Math.sin(t * 0.7) * 0.0015
            const dy = Math.cos(t * 2.3) * 0.0035 + Math.cos(t * 0.9) * 0.0015
            camera.position.x += dx
            camera.position.y += dy
            try { originalRender(scene, camera) }
            finally {
                camera.position.x -= dx
                camera.position.y -= dy
            }
        }
    }

    // Layered scene (wizard E3c preview): renders a multiplane shot via ParallaxScene
    // in a DOM host laid over the Three.js canvas. The wizard has no #background-layer
    // (that element belongs to the student player), so we own our host here.
    let _parallaxMod = null
    let _wizardLayeredScene = null
    let _wizardLayerHost = null
    let _bgSig = null   // skip re-fading the background when only unrelated inspector fields change

    // Editable clipart overlay (separate from the parallax bg): its own host, own module.
    let _artworkMod = null
    let _artworkOverlay = null
    let _artworkHost = null
    let _artworkSig = null   // skip re-seeding the overlay on identical poll re-renders
    let _artworkIdent = null // WHICH layers are on the scene; a change here is the only rebuild
    // Split scene (config.split): its comic panels, SplitStage, the player's own renderer.
    let _splitMod = null
    let _splitStage = null
    let _splitHost = null
    let _splitSig = null
    let _splitLinesSig = null

    /** The editor's balloons: in the split panels (SplitStage), or over a standard slide. */
    function syncBalloons(payload, view) {
        const split = !!normalizeSplit(payload.split ?? payload.config?.split)
        const lines = payload.config?.lines || []
        const shown = view === 'slideshow' && !payload.config?.diorama && !NO_BALLOON_KINDS.includes(payload.kind)
        setBalloonScene({
            lines: shown ? lines : [],
            split,
            panel: Number.isInteger(payload.activePanel) ? payload.activePanel : 0,
            panelLayers: (payload.shots || []).slice(0, Math.max(1, paneCount(payload.split ?? payload.config?.split))).map(s => s.layers || []),
        })
        // Only the scene editor (step 3) has a text overlay; a preview never edits balloons.
        if (shown && !split && document.getElementById('lesson-text-overlay')) showStageBalloons(canvasEl.parentElement, lines)
        else hideStageBalloons()
    }

    function destroySplitStage() {
        if (_splitStage) { try { _splitStage.destroy() } catch (_) {} }
        _splitStage = null
        window.__splitPanelAt = null
        if (_splitHost?.previousElementSibling?.hasAttribute('data-paper-sheet')) _splitHost.previousElementSibling.remove()
        _splitHost?.remove()
        _splitHost = null
        _splitSig = null
    }

    async function showSplitStage(payload, isCurrent) {
        if (!_splitMod) _splitMod = await import('./SplitStage.js')
        if (!isCurrent()) return
        const panel = Number.isInteger(payload.activePanel) ? payload.activePanel : 0
        const stripV = (u) => String(u || '').split('?')[0]
        const split = payload.split ?? payload.config?.split
        const shots = (payload.shots || []).slice(0, paneCount(split))
        // scene:load re-fires on every poll and unrelated edit: rebuild only on a real change, or
        // a figure mid-drag and every entrance would restart. A panel click only moves the ring.
        // The split's position and each panel's crop are left OUT of the signature: the divider
        // and the panes are dragged on the stage itself, and the save's echo must update them in
        // place. A rebuild would flash the stage and throw away what the hand is holding.
        const sig = JSON.stringify([payload.sceneId, normalizeSplit(split)?.layout, payload.backgroundColor,
            shots.map(({ focus, ...s }) => ({ ...s, image_url: stripV(s.image_url), layers: (s.layers || []).map(l => ({ ...l, url: stripV(l.url) })) }))])
        // The balloons are left out too: a typed word or a dragged tail is redrawn in place.
        const linesSig = JSON.stringify(payload.config?.lines ?? [])
        if (_splitStage && sig === _splitSig && _splitHost?.isConnected) {
            if (linesSig !== _splitLinesSig && !typingIn(_splitHost)) {
                _splitLinesSig = linesSig
                _splitStage.setLines(payload.config?.lines || [])
            }
            _splitStage.setSplit(split)
            shots.forEach((s, i) => _splitStage.setFocus(i, s.focus))
            _splitStage.select(panel)
            window.__lessonArtworkLayer = _splitStage.overlay(panel)
            _stageBackgrounds = _splitStage.backgrounds()
            setPaperEdge(payload.config?.paper_edge !== false ? _splitHost : null, paperLook(payload.config))
            return
        }
        // A figure's value changed (depth, a tint): the stage is rebuilt, and its new overlays held no
        // selection, so the handles went while the inspector still showed the figure (sweep 11-16).
        // Same scene: carry the active panel's selection over, silently (the inspector never let go).
        const sameScene = _splitSig && JSON.parse(_splitSig)[0] === payload.sceneId
        const keepSelected = sameScene ? _splitStage?.overlay(panel)?._selectedId ?? null : null
        destroyWizardLayers()
        const parent = canvasEl.parentElement
        if (!parent) return
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
        if (activePlayer?._skyboxSphere) activePlayer._skyboxSphere.visible = false
        activePlayer._scene.background = new THREE.Color(payload.backgroundColor || '#0f172a')
        const host = document.createElement('div')
        host.className = 'wizard-split-host'
        // Above the canvas, below the text overlay (z-7). The panels themselves catch the clicks.
        host.style.cssText = 'position:absolute;inset:0;overflow:hidden;z-index:1;pointer-events:none;'
        parent.appendChild(host)
        _splitHost = host
        // Both panels are painted on one sheet of paper, as in the player (the whole layer host is masked there too).
        setPaperEdge(payload.config?.paper_edge !== false ? host : null, paperLook(payload.config))
        // A drop on the stage lands in the panel under it, in that panel's own units (__placeIcon).
        window.__splitPanelAt = (x, y) => _splitStage?.panelAt?.(x, y) ?? null
        _splitStage = new _splitMod.SplitStage(host, {
            editable: true,
            onSelect: (i) => window.Livewire?.dispatch('split:panel', { panel: i }),
            onLayerChange: (i, assetId, t) => (t.crop !== undefined
              ? window.Livewire?.dispatch('artwork:crop', { assetId, crop: t.crop, x: t.x, y: t.y, lng: t.lng, lat: t.lat, panel: i })
              : t.end_x !== undefined
              ? window.Livewire?.dispatch('artwork:arrow', { assetId, fields: t, panel: i })
              : window.Livewire?.dispatch('artwork:move', { assetId, x: t.x, y: t.y, scale: t.scale, rotation: t.rotation, panel: i, pivotX: t.pivot_x ?? null, pivotY: t.pivot_y ?? null })),
            onGroupChange: (i, groupId, values) => {
                window.Livewire?.dispatch('split:panel', { panel: i })
                window.Livewire?.dispatch('artwork:group', { groupId, values })
            },
            // The divider and the panes, moved on the stage: the same values the sliders set.
            onSplitChange: (s) => window.Livewire?.dispatch('split:at', { at: s.at }),
            // A pane panned or zoomed on the stage: its crop, and a key at the playhead when the
            // timeline animates it (recordCanvasEdit), as a dragged layer gets one.
            onViewChange: (i, f) => {
                window.Livewire?.dispatch('split:view', { panel: i, x: f.x, y: f.y, zoom: f.zoom })
                window.dispatchEvent(new CustomEvent('scene-object-edited', { detail: { target: `bg:${i}`, values: { x: f.x, y: f.y, zoom: f.zoom } } }))
            },
            balloons: balloonOptions(),
        })
        _splitStage.show({
            split,
            shots,
            lines: payload.config?.lines || [],
            matte: payload.backgroundColor || null,
            gradient: payload.backgroundGradient ?? payload.config?.background_gradient ?? null,
            loop: true,
            selected: panel,
        })
        _splitSig = sig
        _splitLinesSig = linesSig
        if (keepSelected) _splitStage.overlay(panel)?.restoreSelection?.(keepSelected)
        // The layer list, the inspector and the timeline talk to the active panel's figures.
        window.__lessonArtworkLayer = _splitStage.overlay(panel)
        _stageBackgrounds = _splitStage.backgrounds()
    }

    function wizardLayerHost() {
        if (_wizardLayerHost?.isConnected) return _wizardLayerHost
        const parent = canvasEl.parentElement
        if (!parent) return null
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
        const host = document.createElement('div')
        host.className = 'wizard-parallax-host'
        // pointer-events:none keeps OrbitControls and canvas clicks working underneath.
        host.style.cssText = 'position:absolute;inset:0;overflow:hidden;z-index:1;pointer-events:none;'
        parent.appendChild(host)
        _wizardLayerHost = host
        return host
    }

    // The editable clipart overlay sits ABOVE the parallax background (z:2) but below the
    // text overlay. Its host is transparent + pointer-events:none; only the layer nodes catch.
    function wizardArtworkHost() {
        if (_artworkHost?.isConnected) return _artworkHost
        const parent = canvasEl.parentElement
        if (!parent) return null
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
        const host = document.createElement('div')
        host.className = 'wizard-artwork-host'
        // overflow:visible so clipart can be dragged to bleed off the stage edge while editing
        // (a design-tool expectation). Playback clips at the stage via ParallaxScene, so the
        // off-stage part isn't shown to students.
        // No z-index here on purpose: the layer NODES carry it (ArtworkOverlay.setStackLevels).
        // A positioned host with a z-index is a stacking context, which traps mix-blend-mode
        // inside the overlay so a Multiply layer has nothing but transparency to blend with.
        host.style.cssText = 'position:absolute;inset:0;overflow:visible;pointer-events:none;'
        parent.appendChild(host)
        _artworkHost = host
        return host
    }

    // ── Embed background (Sketchfab 3D / video) ───────────────────────────────────────────
    // The student player paints these behind the scene (lesson-player._showEmbedBg). The editor
    // left the stage black, so a teacher who pasted a video link saw nothing where the class will
    // see the film. Same host pattern as the parallax layer, at z-2: above the flat/parallax
    // background, below the grain (z-3), the map preview (z-5) and the text/clipart overlays.
    let _embedBg = null
    let _embedSig = null

    function hideEmbedBg() {
        if (_embedBg) { _embedBg.destroy(); _embedBg = null }
        _embedSig = null
    }

    function showEmbedBg(embed) {
        const parent = canvasEl.parentElement
        if (!parent) return
        // scene:load re-fires on every 3s status poll and on every unrelated edit. Rebuilding the
        // iframe there would restart the video every three seconds, so only a real change remounts.
        const sig = embedBgSignature(embed)
        if (_embedBg && sig === _embedSig) return
        hideEmbedBg()
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
        _embedBg = mountEmbedBg(parent, embed, { zIndex: 2 })
        _embedSig = _embedBg ? sig : null
    }

    // ── Diorama (config.diorama) ───────────────────────────────────────────────────────────
    // Drawn by DioramaStage, the same renderer as the player. scene:load re-fires on every edit
    // and poll, so an unchanged diorama is left alone: re-mounting would drop a drag in progress.
    let _dioramaMod = null
    let _diorama = null
    let _dioramaHost = null
    let _dioramaSceneId = null

    // Every step of a diorama drag or scrub calls onMove. The server takes the item's settled cell
    // once the teacher pauses, the same pause as the timeline's live rows, latest move wins, so a
    // scrub is one request. An undo or a scene switch sends the pending move first.
    const DIO_MOVE_PAUSE_MS = 400
    const dioMoves = createKeyedSaveQueue((move) => window.Livewire?.dispatch('diorama:move', move), DIO_MOVE_PAUSE_MS)
    // An undo restores what the server holds: every edit still waiting in a queue goes out first, or a Cmd-Z right after a
    // slider move undoes the edit before it and the waiting save then puts the slider's value back.
    const flushWaitingSaves = () => {
        dioMoves.flush()
        for (const q of [stage25dLayerSaves, stage25dLookSaves, stage25dWorldSaves, stage25dDaylightSaves, stage25dSoilSaves]) q.flush()
    }
    window.addEventListener('scene:before-undo', flushWaitingSaves)
    // A new gesture starts (editor/edit-steps.js): the last one's waiting edits are saved first, as their own undo step.
    window.addEventListener('scene:edit-step', flushWaitingSaves)
    document.addEventListener('click', (event) => {
        if (event.target.closest?.('[wire\\:click*="selectScene("]')) dioMoves.flush()
    }, true)

    // The scene's title block sits on the camera frame, not the canvas box: zoomed or panned, it
    // stays on the picture the class will see (Bart, 2026-09-29).
    const FRAME_KEYS = ['inset', 'left', 'top', 'width', 'height']
    function pinOverlayToFrame({ x, y, w, h }) {
        Object.assign(overlayEl.style, { inset: 'auto', left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` })
    }

    // ── Stage 2.5D (kind stage25d, config.stage25d) ────────────────────────────────────────
    // One stage per selected scene run: scene:load re-fires on every poll and edit, an unchanged config is left alone.
    // A base value the teacher set on a layer (a field, not a key): saved into set.layers[index], no scene:load.
    const stage25dLayerSaves = createKeyedSaveQueue((save) => window.Livewire?.dispatch('stage25d:layer', save), DIO_MOVE_PAUSE_MS)
    // The server copied a layer: select the copy (its index) once the stage has it.
    // An undo or a redo keeps a layer that is still there selected. When it is gone (or a balloon was deleted) the server
    // forgot what the panel pointed at: the stage drops its box too, or the next tile click would change a picture the
    // teacher no longer sees selected.
    // ...and the panel's own memory of it goes too, so a click on the same backdrop (the sky) opens its panel again
    window.addEventListener('timeline-restored', (e) => { if (!e.detail?.keepSelection) { window.__stage25d?.clearSelection?.(); window.__clearLayerGuard?.() } })
    window.addEventListener('stage25d:deselect', () => window.__stage25d?.clearSelection?.())
    // the server picked a row (a group just made): after the scene:load of the same response has handed the stage the new set
    // The server picks a row once the stage has the change: a layer by its index, or a row by its id (a new group).
    window.addEventListener('stage25d:select', (e) => {
      const id = e.detail?.id ?? (Number.isInteger(e.detail?.index) ? `layer-${e.detail.index}` : null)
      if (id) setTimeout(() => window.__stage25d?.select?.(id), 600)
    })
    // A group of pictures just made (GroupsSceneArtwork): its box and pivot once the canvas has the new groups.
    window.addEventListener('artwork:select-group', (e) => {
      const id = e.detail?.id
      if (id) setTimeout(() => (window.__artOverlay?.() ?? window.__lessonArtworkLayer)?.select?.(id), 600)
    })
    let _stage25d = null
    let _stage25dHost = null
    let _stage25dReq = 0
    const stage25dLookSaves = createKeyedSaveQueue((save) => window.Livewire?.dispatch('stage25d:look', save), DIO_MOVE_PAUSE_MS)
    const stage25dWorldSaves = createKeyedSaveQueue((save) => window.Livewire?.dispatch('stage25d:world', save), DIO_MOVE_PAUSE_MS)
    // The scene's time of day (the Sky panel): the whole set.daylight, the newest per scene
    const stage25dDaylightSaves = createKeyedSaveQueue((save) => window.Livewire?.dispatch('stage25d:daylight', save), DIO_MOVE_PAUSE_MS)
    const stage25dSoilSaves = createKeyedSaveQueue((save) => window.Livewire?.dispatch('stage25d:soil', save), DIO_MOVE_PAUSE_MS)
    const _stage25dStillAsked = new Set()
    const _stage25dStillBusy = new Set()
    // The open scene's thumbnail follows its edits, a few seconds after the last one; only while the stage shows the
    // scene's first frame (a scrubbed or half-hidden frame is not what the rail should show).
    let _stillTimer = null
    const refreshStill = () => {
        clearTimeout(_stillTimer)
        _stillTimer = setTimeout(async () => {
            const st = window.__stage25d
            if (!st?.atStart?.() || st.sceneId == null) return
            const sceneId = st.sceneId
            const frame = await st.still()
            if (frame && st.sceneId === sceneId) window.__step3Wire?.()?.saveStage25dStill(sceneId, frame, null)
        }, 3000)
    }
    let _stage25dStillWatch = false
    const watchStills = (on) => {
        if (on === _stage25dStillWatch) return
        _stage25dStillWatch = on
        for (const ev of ['timeline-changed', 'stage25d-edited']) window[on ? 'addEventListener' : 'removeEventListener'](ev, refreshStill)
        if (!on) clearTimeout(_stillTimer)
    }

    // Scenes never opened in the editor have no thumbnail on the rail: once per page, after the open scene has settled,
    // each of them is drawn on one small stage off screen (the same stage as the editor's) and its first frame saved.
    let _otherStillsDone = false
    const OTHER_STILLS_DELAY_MS = 6000
    const STILL_WAIT_MS = 1000
    const fillOtherStills = () => {
        if (_otherStillsDone) return
        _otherStillsDone = true
        setTimeout(async () => {
            const wire = window.__step3Wire?.()
            const todo = (await wire?.stage25dStaleStills?.().catch(() => null)) ?? []
            const open = window.__stage25d?.sceneId
            const scenes = todo.filter((s) => s.id !== open && !_stage25dStillAsked.has(s.id))
            if (!scenes.length) return
            const host = document.createElement('div')
            host.setAttribute('aria-hidden', 'true')
            host.style.cssText = 'position:fixed;left:-10000px;top:0;width:480px;height:270px;pointer-events:none;'
            document.body.appendChild(host)
            let stage = null
            let saved = 0
            try {
                stage = await mountStage25d(host)
                for (const s of scenes) {
                    try {
                        // a scene's textures block the page for seconds: never under a teacher's hand in the picture editor
                        while (document.querySelector('[data-cutout]')) await new Promise((resolve) => setTimeout(resolve, STILL_WAIT_MS))
                        await stage.show(s.config)
                        stage.update(0)
                        const frame = await stage.still()
                        if (!frame) break   // the page is hidden: nothing draws now; the next visit asks again
                        _stage25dStillAsked.add(s.id)
                        await window.__step3Wire?.()?.saveStage25dStill(s.id, frame, s.hash, true)   // quiet: one render at the end
                        saved++
                    } catch (e) { console.warn(`wizard-bridge: no thumbnail for scene ${s.id}`, e) }
                }
            } finally {
                stage?.destroy()
                host.remove()
                if (saved) window.__step3Wire?.()?.$refresh()   // the rail shows them all at once
            }
        }, OTHER_STILLS_DELAY_MS)
    }

    /** The editor's Alpine store tells the Assets tab which library to list. */
    function setStage25dFlag(on) {
        const view = window.Alpine?.store?.('view')
        if (view) view.stage25d = on
    }

    function hideStage25d() {
        _stage25dReq++
        _stage25d?.then(stage => stage.destroy()).catch(() => { /* never mounted */ })
        _stage25dHost?.remove()
        _stage25d = _stage25dHost = null
        window.__stage25d = null
        setStage25dFlag(false)
        watchStills(false)
    }

    async function showStage25d(payload, isCurrent) {
        const cfg = payload.config.stage25d
        const req = ++_stage25dReq
        setStage25dFlag(true)   // now, not once mounted: until then the 2D icon grid shows and downloads every picture
        if (!_stage25d) {
            const parent = canvasEl.parentElement
            if (!parent) return
            if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
            const host = document.createElement('div')
            host.className = 'wizard-stage25d-host'
            host.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;background:var(--color-panel);'   // only the stage's own canvas takes the pointer; the 2D canvas under it never shows through
            parent.appendChild(host)
            _stage25dHost = host
            _stage25d = mountStage25d(host, { editable: true, onGroundSlots: (slots, sceneId) => window.Livewire?.dispatch('stage25d:ground-slots', { slots, sceneId }), onStrew: (strew, sceneId) => window.Livewire?.dispatch('stage25d:strew', { strew, sceneId }), onWorldPick: (world, sceneId) => window.Livewire?.dispatch('stage25d:world-pick', { world, sceneId }), onLook: (key, value, sceneId) => { if (sceneId != null) stage25dLookSaves.schedule(`${sceneId}:${key}`, { key, value, sceneId }) }, onDaylight: (daylight, sceneId) => { if (sceneId != null) stage25dDaylightSaves.schedule(String(sceneId), { daylight, sceneId }) }, onSoil: (soil, sceneId) => { if (sceneId != null) stage25dSoilSaves.schedule(String(sceneId), { soil, sceneId }) }, onFarEdge: (farEdge, sceneId) => window.Livewire?.dispatch('stage25d:far-edge', { farEdge, sceneId }), onWorld: (key, value, sceneId) => { if (sceneId != null) stage25dWorldSaves.schedule(`${sceneId}:${key}`, { key, value, sceneId }) }, onCommit: (index, patch, sceneId) => { stage25dLayerSaves.schedule(`${sceneId}:${index}:${patch.group ? `group:${patch.group.id}:${Object.keys(patch.group).join(',')}` : Object.keys(patch)[0]}`, { index, patch, sceneId }); window.dispatchEvent(new CustomEvent('stage25d-edited')) } })
        }
        const mounting = _stage25d
        try {
            const stage = await mounting
            if (req !== _stage25dReq || !isCurrent()) return
            let synced = false
            if (stage.sceneId !== payload.sceneId) { window.__stage25d = null; stage.clearSelection() }   // the old scene's layers must not take a save meant for this one
            const savesPending = stage25dLayerSaves.isPending() || stage25dLookSaves.isPending() || stage25dWorldSaves.isPending() || stage25dDaylightSaves.isPending() || window.__timelineKeying?.pending?.()
            if (!stage.matches(cfg)) { if (!savesPending) { await stage.show(cfg); synced = true } }   // a rebuild now would drop an edit still waiting to be saved
            // A re-fired scene:load must not revert an edit still waiting to be saved.
            // Nor one under the picture editor: its Frames and Bones tabs show their work on the stage before it is saved.
            else if (!savesPending && !document.querySelector('[data-cutout]')) synced = stage.adopt(cfg)
            if (req !== _stage25dReq) return
            stage.sceneId = payload.sceneId
            window.__stage25d = stage
            setStage25dFlag(true)
            stage.update(0)
            watchStills(true)
            // A scene with no (or an old) thumbnail: the stage is drawn right here, so take its picture once it has settled.
            if (payload.stillStale && !_stage25dStillAsked.has(payload.sceneId) && !_stage25dStillBusy.has(payload.sceneId)) {
                _stage25dStillBusy.add(payload.sceneId)
                setTimeout(async () => {
                    try {
                        const st = window.__stage25d
                        if (!st || st.sceneId !== payload.sceneId || !st.atStart()) return
                        const frame = await st.still()
                        if (!frame || st.sceneId !== payload.sceneId) return   // not drawn (hidden tab, still compiling): asked again at the next load
                        _stage25dStillAsked.add(payload.sceneId)
                        window.__step3Wire?.()?.saveStage25dStill(payload.sceneId, frame, payload.stillHash ?? null)
                    } finally { _stage25dStillBusy.delete(payload.sceneId) }
                }, 2500)
            }
            fillOtherStills()
            // The timeline keeps the layers' keys as tracks: tell it the stage now holds a (new) copy.
            if (synced) window.dispatchEvent(new CustomEvent('stage25d-synced'))
        } catch (e) {
            console.warn('wizard-bridge: stage25d failed', e)
            if (_stage25d === mounting) hideStage25d()
        }
    }

    function hideDiorama() {
        if (_diorama) FRAME_KEYS.forEach(k => overlayEl.style.removeProperty(k))
        _diorama?.destroy()
        _dioramaHost?.remove()
        _diorama = _dioramaHost = _dioramaSceneId = null
        window.__diorama = null
    }

    async function showDiorama(payload, isCurrent) {
        const spec = payload.config.diorama
        // Same scene, same JSON: leave it. Unless this payload brings library pictures the stage
        // lacks: the first paint can come from the page's own scene list, which carries none, and
        // skipping the server's echo then left every library figure undrawn.
        const newAssets = Object.keys(payload.dioramaAssets ?? {}).some((k) => !_diorama?.assets?.[k])
        if (_diorama && _dioramaSceneId === payload.sceneId && _diorama.matches(spec) && !newAssets) return
        // payload.dioramaAssets: library pictures in this diorama, sized from their real height.
        if (!_dioramaMod) _dioramaMod = await import('./diorama/DioramaStage.js')
        const assets = await _dioramaMod.loadDioramaAssets(spec)
        if (!isCurrent()) return
        const parent = canvasEl.parentElement
        if (!parent) return
        if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative'
        // A drop or delete re-mounts the same scene: keep the teacher's zoom and pan.
        const keepView = _diorama && _dioramaSceneId === payload.sceneId ? _diorama.view : null
        hideDiorama()
        const host = document.createElement('div')
        host.className = 'wizard-diorama-host'
        // Above the canvas and the parallax host (z-1), below the text overlay (z-7).
        host.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;'
        parent.appendChild(host)
        _dioramaHost = host
        _diorama = new _dioramaMod.DioramaStage(host)
        _dioramaSceneId = payload.sceneId
        window.__diorama = _diorama       // the Icons panel drops onto it, the object list lists it
        _diorama.show(spec, { ...assets, ...(payload.dioramaAssets ?? {}) }, {
            editable: true,
            onMove: ({ itemId, floor, cell, keys }) => {
                dioMoves.schedule(itemId, { itemId, floor, cell, keys: keys ?? null })
                // An auto-keyed drag may have given the item its first path: the timeline shows it now.
                window.dispatchEvent(new CustomEvent('scene-objects-changed'))
                window.dispatchEvent(new CustomEvent('timeline-changed'))   // the Format panel's diamonds re-read
            },
            onFrame: pinOverlayToFrame,
            recording: () => window.__timelineKeying?.autoKey?.() === true,
        })
        if (keepView) _diorama.view = keepView
        // The object list and the timeline list what is on the stage: tell them it changed.
        window.dispatchEvent(new CustomEvent('scene-objects-changed'))
    }

    /**
     * The painted paper edge (paper-edge.js) on whichever element shows this scene's picture: the
     * layer host for a layered shot, the split host for comic panels, the WebGL canvas for a flat
     * one. null takes it off all of them. look: the scene's colour behind the edge and its edge shape (paperLook).
     */
    function setPaperEdge(target, look = {}) {
        for (const el of [canvasEl, _wizardLayerHost, _splitHost]) applyPaperEdge(el, !!target && el === target, look)
    }

    function destroyWizardLayers() {
        if (_wizardLayeredScene) {
            try { _wizardLayeredScene.destroy() } catch (_) {}
            _wizardLayeredScene = null
        }
        if (_wizardLayerHost) _wizardLayerHost.style.display = 'none'
        setPaperEdge(null)
        _bgSig = null
        if (_artworkOverlay) { try { _artworkOverlay.clear() } catch (_) {} }
        if (_artworkHost) _artworkHost.style.display = 'none'
        _artworkSig = null
        _artworkIdent = null
        destroySplitStage()
    }

    async function showLayeredSlideshowShot(payload) {
        try {
            const { layers } = payload
            const isCurrent = payload.isCurrent ?? (() => true)
            if (!Array.isArray(layers) || !layers.length) return false
            if (!isCurrent()) return false

            // Split: the background plane(s) render as parallax; free clipart (asset_id) is
            // rendered by the editable overlay so teachers can move + scale it directly.
            const bgLayers = backdropLayers(layers)
            const artLayers = layers.filter(isClipartLayer)

            if (!_parallaxMod) _parallaxMod = await import('./ParallaxScene.js')
            if (!isCurrent()) return false
            const host = wizardLayerHost()
            if (!host) return false

            host.style.display = ''
            setPaperEdge(payload.paperEdge && bgLayers.length ? host : null, payload.paperLook)
            if (activePlayer?._skyboxSphere) activePlayer._skyboxSphere.visible = false
            // Figures with no backdrop picture stand on the scene's own gradient or colour, as in the player
            host.style.background = bgLayers.length ? '' : (gradientCss(payload.gradient) || payload.backgroundColor || '#0f172a')

            // ── Background — only rebuild when the bg actually changes. Re-showing on every
            //    scene:load (a caption toggle, a script edit, a 3s poll) re-runs the 900ms fade =
            //    the flicker Bart saw. The shot camera is the ONE background motion: without one
            //    (Hold) nothing moves, backdrop or figures (Bart, 2026-10-16). ──
            const motion = { panX: 0, panY: 0, zoom: 1 }
            // Strip the ?v=<updated_at> cache-buster: it changes on EVERY scene save (a caption
            // toggle, a script edit), which would otherwise force a bg re-fade = flicker.
            const stripV = (u) => String(u || '').split('?')[0]
            const fit = normalizeFit(payload.fit)
            const matte = payload.backgroundColor || null
            // The shot's own camera (camera.js): previewed in a loop, the figures riding along.
            const camera = cameraSpec(payload.camera)
            const bgSig = JSON.stringify([bgLayers.map(l => [stripV(l.url), stripV(l.loop)]), fit, matte, camera, payload.entry ?? null])
            if (bgSig !== _bgSig || !_wizardLayeredScene) {
                _bgSig = bgSig
                if (_wizardLayeredScene) { try { _wizardLayeredScene.destroy() } catch (_) {} }
                _wizardLayeredScene = new _parallaxMod.ParallaxScene(host)
                _wizardLayeredScene.show({
                    // Backdrop planes only. Falling back to the whole list drew every library
                    // picture a second time, out of its selection box.
                    layers: bgLayers, motion, fit, matte,
                    camera, entry: payload.entry ?? null, loop: true, entryAlong: [_artworkHost],
                    onCameraFrame: (frameFor) => _artworkOverlay?.setCamera(frameFor),
                })
                // A shot camera drives the backdrop and the figures itself. Without one (Hold) both
                // stand still, and the figures drop any pose a previous camera left on them.
                if (!camera) {
                    _artworkOverlay?.setCamera(null)
                    _wizardLayeredScene.update(0.5)   // static, centred pose
                    _artworkOverlay?.setParallax(0, motion)   // no camera motion → clipart at rest
                }
            }

            const artHost = wizardArtworkHost()
            // Whole image: the figures share the plate's box, so their x/y stay on the drawn floor.
            if (artHost) {
                const aspect = fit === 'contain' ? await plateAspect(bgLayers[0]?.url) : null
                if (!isCurrent()) return false
                fitToPlate(artHost, canvasEl.parentElement, aspect)
            }

            if (artHost) {
                // Editable clipart overlay.
                artHost.style.display = ''
                if (!_artworkMod) _artworkMod = await import('./ArtworkOverlay.js')
                if (!isCurrent()) return false
                if (!_artworkOverlay) {
                    _artworkOverlay = new _artworkMod.ArtworkOverlay(artHost, {
                        onChange: (assetId, t) => {
                            // An arrow's values (end, bend, width, head) save as one; a picture moves.
                            if (t.end_x !== undefined) return window.Livewire?.dispatch('artwork:arrow', { assetId, fields: t })
                            // A crop and the place that keeps the picture still (layer-crop.js), in one save.
                            if (t.crop !== undefined) return window.Livewire?.dispatch('artwork:crop', { assetId, crop: t.crop, x: t.x, y: t.y, lng: t.lng, lat: t.lat })
                            window.Livewire?.dispatch('artwork:move', { assetId, x: t.x, y: t.y, scale: t.scale, rotation: t.rotation, pivotX: t.pivot_x ?? null, pivotY: t.pivot_y ?? null })
                        },
                        // A group let go on the canvas (art-groups.js): its values in one save.
                        onGroupChange: (groupId, values) => window.Livewire?.dispatch('artwork:group', { groupId, values }),
                    })
                }
                // Reclaim the shared object-list handle on EVERY slideshow render — a voyage scene
                // may have pointed it at its own map overlay, so re-point it here whenever a
                // slideshow scene with clipart is the one on stage.
                window.__lessonArtworkLayer = _artworkOverlay
                // Clipart can be stacked above the text overlay (teacher drags it there in the object
                // list). The host is cached with z-index:2, so re-apply the flag on every scene load.
                const clipartOnTop = !!payload.clipartOnTop
                _artworkOverlay.setOnTop(clipartOnTop)
                _artworkOverlay.setStackLevels(2, 8)   // on the nodes — a z-index here would break blending
                // The backdrop blend-into-scene samples its colours from.
                _artworkOverlay.setBackdrop(bgLayers.find(l => (l.kind ?? 'cover') === 'cover')?.url, payload.backdropDepth)
                // The shot's groups of pictures (art-groups.js), before the layers: they carry them.
                _artworkOverlay.setGroups(payload.groups ?? null)
                // Skip re-seeding on identical poll re-renders (would reset an in-progress edit).
                const sig = _artworkMod.layersSignature(artLayers)
                // Re-seed only on a real change, then replay the entrances so the teacher sees
                // the movement they just set. Gated on the same signature, or the 3s poll would
                // restart every entrance a few times a minute while they work.
                // Same rule as the map overlay: a rebuild is visible, so only rebuild when the
                // SET of layers changed. When the same layers are present and only their values
                // moved, syncProps applies them to the live nodes — no teardown, and no entrance
                // replaying itself every time a slider is let go.
                if (sig !== _artworkSig) {
                    const ident = _artworkMod.layersIdentity(artLayers)
                    const inPlace = ident === _artworkIdent && _artworkOverlay.syncProps?.(artLayers)
                    if (!inPlace) {
                        _artworkOverlay.setLayers(artLayers)
                        _artworkOverlay.playEntrances()
                    }
                    _artworkSig = sig
                    _artworkIdent = ident
                }
            }
            _stageBackgrounds = singleSource({ draw: (c) => cropPlates(host, c), el: () => host })
            return true
        } catch (e) {
            console.warn('[wizard-bridge] layered slideshow failed', e)
            destroyWizardLayers()
            return false
        }
    }

    const loadScene = (payload) => {
        pendingScene = payload
        if (playerReady) applyScene(payload)
    }

    window.Livewire?.on('scene:load', ({ payload }) => loadScene(payload))

    // Fired every poll tick while scene_view === 'world'.
    // When the job completes, mount the full WorldLabs scene (SPZ + GLB + pano).
    let _lastMountedWorldStatus = null
    window.Livewire?.on('scene:worldstatus', ({ payload }) => {
        if (!playerReady || !activePlayer) return
        const scene3 = activePlayer._scene
        if (payload.worldLabsStatus === 'ready' && payload.worldPanoUrl) {
            // Only remount if we haven't already (avoids re-loading every 3s poll)
            if (_lastMountedWorldStatus !== payload.sceneId + ':ready') {
                _lastMountedWorldStatus = payload.sceneId + ':ready'
                hideWorldWaitingState(scene3)
                applyWorldCameraMode(activePlayer)
                activePlayer.mountWorldLabs({
                    panoUrl:   payload.worldPanoUrl,
                    spzUrl:    payload.worldSpzUrl,
                    glbUrl:    payload.worldGlbUrl,
                    semantics: payload.worldSemantics ?? {},
                }).then(() => {
                    repositionWorldCamera(activePlayer)
                    applyWorldSettings(activePlayer, payload)
                    window.dispatchEvent(new CustomEvent('world:mounted', { detail: payload }))
                }).catch(err => console.warn('[wizard-bridge] mountWorldLabs failed', err))
            }
        } else if (payload.worldLabsStatus === 'failed') {
            hideWorldWaitingState(scene3)
            _lastMountedWorldStatus = null
        }
        // While generating: waiting state stays — no action needed
    })

    // Manual Play button from the inspector: lip-sync with the scene's alignment.
    window.Livewire?.on('scene:play', ({ payload }) => {
        if (!playerReady || !payload?.audioUrl) return
        try {
            activePlayer.speakWithElevenLabsAlignment(
                payload.audioUrl,
                shiftAlignment(payload.alignment || []),
                { zoom: false, delay: 0 },
            )
        } catch (err) {
            console.warn('[wizard-bridge] speak failed', err)
        }
    })

    // Re-use an existing player on the same canvas if we already mounted one.
    let player = canvasEl.__lessonPlayer
    if (!player) {
        player = new Avatar3DPlayer(canvasEl, { characterUrl: characterUrl || null })
        canvasEl.__lessonPlayer = player
        try {
            await player.init()
        } catch (err) {
            console.error('[wizard-bridge] Avatar3DPlayer init failed', err)
            return null
        }
    }

    // Allow the teacher to orbit and inspect the skybox, but keep zoom + pan off
    // so they can't dolly into the avatar or wander out of the panorama.
    // Auto-orbit slowly around the storyteller; pauses on user input and
    // resumes 2s after the last interaction ends.
    if (player._controls) {
        player._controls.enabled         = true
        player._controls.enableRotate    = true
        player._controls.enableZoom      = false
        player._controls.enablePan       = false
        player._controls.autoRotate      = true
        player._controls.autoRotateSpeed = 0.4
        player._controls.addEventListener('start', pauseOrbit)
        player._controls.addEventListener('end',   scheduleOrbitResume)
    }

    activePlayer = player
    playerReady  = true

    startHandheldVibration(player)
    // Configure = editable identity: inline-edit + an × to hide it, persisted per scene.
    overlay      = new Scene.SceneOverlay(overlayEl, {
      editable: true,
      onChange: (patch) => window.Livewire?.dispatch('sceneIdentityChanged', { patch }),
    })
    overlay.mount()
    // Territory identity (flag + title) from the lesson — the fallback across scenes.
    const rootData = document.getElementById('lesson-canvas-root')?.dataset || {}
    baseTerritory = rootData.territory || ''
    baseFlag = rootData.flag || ''
    overlay.setTerritory({ title: baseTerritory, flagUrl: baseFlag })
    timer        = new Scene.GameTimerOverlay(timerEl)
    quizOverlay  = new Scene.QuizOverlay(timerEl)   // same full-bleed host layer as the timer
    // Stage edits go into the same draft the inspector edits (EditsQuizQuestions::quizStageEdited),
    // which autosaves and sends the questions back as quiz:questions-updated.
    quizEditor   = new Scene.QuizEditorSlides(timerEl, {
        onEdit: (edit) => window.Livewire?.dispatch('quizStageEdited', edit),
        onGenerate: () => window.Livewire?.dispatch('quizStageGenerate'),
        onCorrectFocus: () => window.dispatchEvent(new CustomEvent('toast', { detail: {
            type: 'warning',
            message: t('This is the correct answer. Editing it changes what counts as right.'),
        } })),
    })
    window.addEventListener('quiz:generate-failed', () => quizEditor.generateFailed())
    window.addEventListener('quiz:questions-updated', (e) => {
        if (quizEditor.isVisible && e.detail?.sceneId === quizEditor.sceneId) quizEditor.update(e.detail.questions)
    })

    // DB stores asset paths as relative (e.g. "lessons/31/scenes/241/narration.mp3").
    // The sequencer feeds these straight to the avatar player / skybox, where the
    // browser would otherwise resolve them relative to the current URL. Normalise
    // once so every consumer downstream gets site-absolute URLs.
    const toStorage = (p) => (typeof p === 'string' && p.length > 0)
        ? (p.startsWith('/') || p.startsWith('http') ? p : '/storage/' + p)
        : null
    const normalizedScenes = (scenes || []).map(s => ({
        ...s,
        image_path:      toStorage(s.image_path),
        world_pano_path: toStorage(s.world_pano_path),
        audio_path:      toStorage(s.audio_path),
    }))

    // Only the open scene's narration is warmed (applyScene does it on each scene:load): warming every
    // scene here downloaded the whole lesson's audio (59 files, ~5 MB) before the editor could start.

    // First paint without a scene:load (it fires during hydration, before this bridge exists):
    // paint the scene the editor has OPEN, not the lesson's first one. A deep link to scene 9
    // used to paint scene 1 (usually a quiz title card) under scene 9's inspector.
    const first = normalizedScenes.find(s => s.id === initialSceneId) ?? normalizedScenes[0]
    if (pendingScene) {
        await applyScene(pendingScene)
    } else if (first) {
        // Apply even without an image — an imageless scene must paint its solid brand
        // backdrop instead of leaving the renderer's default (white) showing through.
        await applyScene({
            imageUrl:  first.image_path,
            sceneView: first.scene_view ?? 'slideshow',
            year:      first.year,
            location:  first.location,
            kind:      first.kind,
            duration:  first.duration_seconds,
            backgroundColor: first.background_color,
            focus: first.config?.background_focus,
            fit: first.config?.background_fit,
            // The scene config rides along so first paint honours per-scene flags
            // (background focus, clipart-above-text stacking, …).
            config: first.config ?? null,
            // Multiplane layers (E3c) ride along so the first paint is layered too.
            shots: first.shots ?? [],
            // A diorama's library figures: without them the first paint drew only the scene's own.
            sceneId: first.id,
            dioramaAssets: first.dioramaAssets ?? {},
        })
    }

    const adapter = {
        skybox: {
            crossfadeTo: (url, scene) => applyScene({
                imageUrl:   url,
                sceneView:  scene?.scene_view ?? 'slideshow',
                sceneId:    scene?.id,
                duration:   scene?.duration_seconds,
                skyboxBlur: scene?.skybox_blur,
                year:       scene?.year,
                location:   scene?.location,
                kind:       scene?.kind,
                backgroundColor: scene?.background_color,
                focus: scene?.config?.background_focus,
                fit: scene?.config?.background_fit,
                // The whole config rides along so a video/3D background plays in Step-4 playback
                // too — without it every scene change here tore the embed back down.
                config: scene?.config ?? null,
                // A split scene needs its two panels to draw them.
                shots: scene?.config?.split ? (scene?.shots ?? []) : undefined,
                textsReadonly: scene?.config?.texts || [],
                dioramaAssets: scene?.dioramaAssets ?? {},
            }),
        },
        overlay,
        timer,
        quiz: quizOverlay,
        avatar: {
            setClip: () => { /* now handled by applyScene via animationClipUrl */ },
            // Tracks the resolver for the currently-running speak() so stop() can short-circuit it.
            _resolveSpeak: null,
            speak ({ audioUrl, alignment }) {
                return new Promise(resolve => {
                    if (!audioUrl) return resolve()
                    this._resolveSpeak = resolve
                    try {
                        player.resumeAnimation?.()   // unfreeze body if a previous pause froze it
                        player.speakWithElevenLabsAlignment(audioUrl, shiftAlignment(alignment || []), { zoom: false, delay: 0 })
                    } catch {}
                    const tick = () => {
                        // External stop() already resolved — bail out
                        if (this._resolveSpeak !== resolve) return
                        if (!player._audio || player._audio.ended) {
                            this._resolveSpeak = null
                            return resolve()
                        }
                        setTimeout(tick, 250)
                    }
                    setTimeout(tick, 250)
                })
            },
            stop () {
                try { player.stopSpeech?.() } catch {}
                if (this._resolveSpeak) {
                    const r = this._resolveSpeak
                    this._resolveSpeak = null
                    r()
                }
            },
        },
    }

    // No pipeline job writes scene.duration_seconds, so the sequencer's total/scrubber ran on
    // zeros ("0:00 / 0:00" with a dead progress bar on every lesson). Resolve missing durations
    // from each narration clip's metadata — bounded, in parallel, before the sequencer mounts.
    await Promise.all(normalizedScenes
        .filter(s => !(s.duration_seconds > 0) && s.audio_path)
        .map(s => new Promise((resolve) => {
            let a = audioWarmCache.get(s.audio_path)
            if (!a) { a = new Audio(); a.preload = 'metadata'; a.src = s.audio_path }   // the length only, not the whole clip
            const done = () => {
                if (Number.isFinite(a.duration) && a.duration > 0) s.duration_seconds = a.duration
                resolve()
            }
            if (Number.isFinite(a.duration) && a.duration > 0) { done(); return }
            a.addEventListener('loadedmetadata', done, { once: true })
            a.addEventListener('error', () => resolve(), { once: true })
            setTimeout(resolve, 4000)   // never block mount on a slow/missing clip
        })))

    const sequencer = new Scene.SceneTimelinePlayer({ scenes: normalizedScenes, ...adapter })

    canvasEl.__lessonBridge = { player, sequencer, overlay, timer }
    canvasEl.__lessonBridgeMounting = false
    return canvasEl.__lessonBridge
}
