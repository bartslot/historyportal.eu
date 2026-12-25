import './bootstrap';
import { gsap } from 'gsap';
import { GSAP_EASE } from './easing.js';
import Sortable                from 'sortablejs';
import { createTour } from './onboarding/tour.js';
import { createScreenshotTour } from './onboarding/screenshot-tour.js';
import { initTooltips } from './tooltip.js';
import { watchCarousels } from './carousel.js';
import { easingPreview } from './easing-preview.js';
import { animationTimeline } from './anim/timeline-panel.js';
import { animationPresets } from './anim/presets-picker.js';
import { stage25dWater } from './scene/stage25d/water-panel.js';
import { lessonAssets } from './editor/lesson-assets.js';
import { characterExpressions, timelineFace } from './character/face-keys.js';
import { setupHeroLessonDemo } from './hero/lesson-demo.js';
import { setupSiteHeader } from './site-header.js';
import { setupLandingReveal } from './landing-reveal.js';
import { isHeroBackgroundHover } from './landing-cursor.js';
import { clampToViewport, restorePosition, savePosition, defaultPosition, isViewportUsable } from './ui/floating-window.js';
// Dev settings sliders. Imported unconditionally because it is a registry and nothing more until
// something registers a knob — it builds no DOM and adds no listeners beyond one window event.
import './dev/tuner.js';
import { settingsPanelTuner } from './dev/settings-panel-tuner.js';
import { layerSizeRow } from './ui/layer-size-row.js';
import { elapsed } from './ui/elapsed.js';
import { resizeHandle, onResize } from './ui/resize-handle.js';
import { layerAngleRow } from './ui/angle-dial.js';
import { initScrub } from './ui/scrub.js';
import { initKeyedFields } from './ui/keyed-fields.js';
import { initColorFields } from './ui/color-field.js';
import { initRangeFill } from './ui/range-fill.js';
import { initNumericFields } from './ui/numeric-field.js';
import { layerOverlay, setLayerPropEverywhere, setGroupPropEverywhere, selectLayerEverywhere } from './scene/layer-overlays.js';
import { isTypingTarget } from './ui/keyboard.js';
import { installEditSteps } from './editor/edit-steps.js';
import { routePaste, OBJECTS_MARK } from './ui/paste-router.js';
import { initDragScroll } from './ui/drag-scroll.js';
import { imageGrid, initImageZoom } from './ui/image-grid.js';
import { lessonMusicTempo, sceneMusicPreview, songListPreview } from './scene/music-preview.js';
import { installTitleStagePick } from './editor/title-stage-pick.js';
import { installStageZoom } from './editor/stage-zoom.js';
import { drawTool } from './editor/draw-layer.js';
import { pendingCode as pendingTestSession } from './test-session/pending.js';
import { resolveDrop, shieldListFromAlpine } from './scene/object-list-drop.js';
import { registerArtGroupInspector } from './editor/art-group-inspector.js';
import './scene/choices-preview.js';   // the Choices layer shown on the editor's stage while it is selected
import './scene/editor-hud.js';   // the team's hearts and silver on the editor's stage, at the playhead

window.Sortable = Sortable;
// The editor's object list: which band of the stage a dropped row lands in (object-list-drop.test.js).
window.__objectListDrop = resolveDrop;
window.__objectListShield = shieldListFromAlpine;
// The editor's stage: a click on the title screen's title opens its field (step3 @script).
window.installTitleStagePick = installTitleStagePick;
window.installStageZoom = installStageZoom;
// Uitknippen: a double-click on any picture on the canvas opens it (editor/cutout-dialog.js, loaded on first use).
window.addEventListener('image-edit:open', (e) => {
    document.documentElement.style.cursor = 'progress';   // the first time its code still has to come in
    const done = () => { document.documentElement.style.cursor = ''; };
    import('./editor/cutout-dialog.js').then((m) => { done(); m.openCutout(e.detail); }, done);
});
// Tekenen: pen, line and arrow over the scene, each saved as its own layer: x-data="drawTool()".
window.drawTool = drawTool;
// Several accounts in one lesson: who is where, scene locks, Take over (editor/collab.js).
// Loaded only when an editor page asks for it, so pages without the editor do not carry it.
window.startLessonCollab = (wire, config) => import('./editor/collab.js').then((m) => m.startLessonCollab(wire, config));
// The story map: the lesson's scenes and choices as cards and lines (editor/story-map.js), fetched the first time it opens.
window.loadStoryMap = () => import('./editor/story-map.js');

// Geometry for <x-ui.floating-window>, exposed as globals for the same reason as the factories
// below: the component's x-data has to call them without depending on alpine:init ordering. The
// maths lives in resources/js/ui/floating-window.js because a window that drifts off-screen has no
// error and no empty state — it is simply gone — so floating-window.test.js holds it.
window.__uiClampWindow = clampToViewport;
window.__uiRestoreWindow = restorePosition;
window.__uiSaveWindow = savePosition;
window.__uiDefaultWindowPos = defaultPosition;
window.__uiViewportUsable = isViewportUsable;

// The shared resize handle (<x-ui.resize-handle>): its Alpine factory, and the router that hands
// each handle's events to its owner by element id.
window.resizeHandle = resizeHandle;
window.onResize = onResize;

// Hover hints for icon-only controls, app-wide. Opt in per element with data-tooltip
// (+ data-tooltip-key for the shortcut); see resources/js/tooltip.js.
initTooltips();

// Card rows, app-wide: any .js-disney-carousel becomes the one shared carousel.
watchCarousels();

// Pill lists and strips wider than their space, app-wide: data-drag-scroll → mouse drag scrolls.
initDragScroll();

// Live test sessions: ?test=CODE (or an ongoing one) loads the recorder and rrweb. Every other
// visit pays for the check above and nothing else. See resources/js/test-session/recorder.js.
if (pendingTestSession()) import('./test-session/recorder.js').then((m) => m.boot()).catch(() => {});

// Alpine factory for the onboarding spotlight: x-data="onboardingTour(@js($config))".
// Registered as a global (like wavePlayer in the app layout) so the Blade view can call it without
// waiting on alpine:init ordering.
window.onboardingTour = createTour;

// Scene inspector > Music > Preview: x-data="sceneMusicPreview(@js($trackUrls))".
window.sceneMusicPreview = sceneMusicPreview;
window.lessonMusicTempo = lessonMusicTempo;
// The song list (components/wizard/song-list.blade.php): x-data="songListPreview()".
window.songListPreview = songListPreview;

// The About page's product tour, the same spotlight over screenshots: x-data="screenshotTour(@js($config))".
window.screenshotTour = createScreenshotTour;

// Animated easing swatches for the wizard's Animate tab: x-data="easingPreview('enter')".
// Same global-factory pattern, for the same reason.
window.easingPreview = easingPreview;

// The settings panel's geometry knobs: x-data="settingsPanelTuner()". Same global-factory pattern.
// It registers a tuner group while an inspector is open and unregisters when it closes, so the
// knobs follow the panel rather than sitting in the list on every page.
window.settingsPanelTuner = settingsPanelTuner;

// The inspector's Dimensions row: x-data="layerSizeRow({ ... })". Same global-factory pattern.
// The proportion maths it drives lives in resources/js/ui/aspect-lock.js, where aspect-lock.test.js
// holds it — a lock that recomputes its ratio from the rounded fields drifts a square out of
// square with every individual step still looking right, so it is not left in a template.
window.layerSizeRow = layerSizeRow;
// A generation's running time beside its spinner: <x-ui.elapsed when="..." />.
window.elapsed = elapsed;

// Every picture grid a teacher browses: x-data="imageGrid({ id, kind })" owns the size slider,
// and ONE delegated listener zooms any [data-zoom] tile at the cursor (long press on touch opens
// <x-ui.image-lightbox>). See resources/js/ui/image-grid.js.
window.imageGrid = imageGrid;
initImageZoom();

// A map or voyage scene keeps TWO artwork overlays alive over the same layers, so "set this
// property live" has to reach both and "measure this layer" has to read the one on screen. See
// resources/js/scene/layer-overlays.js — the panel's live previews all go through these.
window.__layerOverlay = layerOverlay;
window.__setLayerProp = setLayerPropEverywhere;
window.__setGroupProp = setGroupPropEverywhere;
registerArtGroupInspector();   // the group panel and the pivot presets (Alpine x-data, art-groups.js)
window.__selectLayer = selectLayerEverywhere;

// The rotation dial: x-data="layerAngleRow({ ... })". Same global-factory pattern.
window.layerAngleRow = layerAngleRow;

// Drag a field's label sideways to change its number, app-wide. ONE delegated listener — these
// panels are morphed constantly by Livewire and a per-element binding would quietly stop working
// on whichever row was re-rendered last. Opt in with `data-scrub` on the label.
initScrub();

// Format-panel fields of a keyframed property show and record the value at the playhead.
initKeyedFields();
initColorFields();

// The panel sliders paint their fill INTO the track (see .range-panel in app.css), so the stop
// position has to follow the value. Server-rendered for the first frame; this handles the drag.
initRangeFill();

// How the panel's numeric fields behave beyond typing: Esc restores the value they were focused
// with, double-clicking a label resets that property to its default, and a pasted "50%" is a 50.
// Delegated for the same reason as the two above: Livewire morphs these panels constantly.
initNumericFields();

// The wizard's Timeline tab: x-data="animationTimeline({...})". Registered from a bundled
// module because the dock is morphed in, and a <script> that arrives through a morph never runs.
window.animationTimeline = animationTimeline;
// A figure's Animation section: x-data="animationPresets(layerId, presets)".
window.animationPresets = animationPresets;
// A picture's Water rows and its Paint the water brush: x-data="stage25dWater(layerId)".
window.stage25dWater = stage25dWater;
// The dock's Assets tab, "In this lesson": x-data="lessonAssets()" (editor/lesson-assets.js).
window.lessonAssets = lessonAssets;
window.characterExpressions = characterExpressions;
window.__timelineFace = timelineFace;

// "Is someone typing?" — the guard every global shortcut owes a teacher before it takes a key.
// A global as well as an import because the wizard's own shortcuts (⌘Z, Delete) live in an inline
// <script> that cannot import a module, and they used to carry their own copy of the same test.
// See resources/js/ui/keyboard.js.
window.__isTypingTarget = isTypingTarget;
// The scene editor's undo: every press or typing burst is its own step. See resources/js/editor/edit-steps.js.
installEditSteps();
// Cmd/Ctrl-V in the scene editor: image, object copy or plain text. See resources/js/ui/paste-router.js.
window.__routePaste = routePaste;
window.__pasteObjectsMark = OBJECTS_MARK;

// The 3D scene system (three.js, ~1.7 MB) is used ONLY by the lesson-creation wizard. Load it on
// demand via window.loadLessonScene() so the landing page and other app pages never download three.
// The wizard step views await this before touching window.LessonScene.
// Quick mask (Instant Alpha) for an image layer: only the wizard's Mask dialog loads it.
window.loadQuickMask = () => import('./scene/quick-mask.js');
// The editor's map scenes (MapLibre, ~1.1 MB): fetched with the first map scene. Sets window.renderLessonMap.
window.loadLessonMap = () => import('./lesson-map.js');

window.loadLessonScene = () => import('./scene/index.js').then((module) => {
    window.LessonScene = module;
    return module;
});

const setupWheelMotion = () => {
    const wheel = document.querySelector('.wheel');

    if (!wheel) {
        return;
    }

    gsap.set(wheel, {
        transformOrigin: '50% 50%',
        opacity: 0.56,
        willChange: 'transform',
    });

    let breathingTween = null;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const getBreathingConfig = () => {
        const width = window.innerWidth;

        if (width >= 1440) {
            return { scale: 1.08, duration: 12 };
        }

        if (width >= 1024) {
            return { scale: 1.06, duration: 9 };
        }

        if (width >= 640) {
            return { scale: 1.045, duration: 7.5 };
        }

        return { scale: 1.03, duration: 6.5 };
    };

    const startBreathing = () => {
        const { scale, duration } = getBreathingConfig();

        if (breathingTween) {
            breathingTween.kill();
        }

        breathingTween = gsap.to(wheel, {
            scale,
            duration,
            ease: GSAP_EASE.move,
            repeat: -1,
            yoyo: true,
            overwrite: true,
        });
    };

    startBreathing();

    const wheelX = gsap.quickTo(wheel, 'x', { duration: 0.9, ease: GSAP_EASE.enter });
    const wheelY = gsap.quickTo(wheel, 'y', { duration: 0.9, ease: GSAP_EASE.enter });
    const wheelRotation = gsap.quickTo(wheel, 'rotation', { duration: 1.1, ease: GSAP_EASE.enter });
    const wheelOpacity = gsap.quickTo(wheel, 'opacity', { duration: 0.3, ease: GSAP_EASE.enter });

    const moveWheel = (clientX, clientY, target) => {
        if (!finePointer || document.documentElement.classList.contains('portal-exiting')) {
            return;
        }

        const width = window.innerWidth;
        const height = window.innerHeight;
        const xRatio = (clientX / width) - 0.5;
        const yRatio = (clientY / height) - 0.5;

        const maxX = width >= 1440 ? 28 : width >= 1024 ? 22 : 16;
        const maxY = width >= 1440 ? 18 : width >= 1024 ? 14 : 10;
        const maxRotation = width >= 1440 ? 8 : width >= 1024 ? 6 : 4;

        wheelX(xRatio * maxX);
        wheelY(yRatio * maxY);
        wheelRotation((xRatio * maxRotation) + (yRatio * 1.5));
        wheelOpacity(isHeroBackgroundHover(target) ? 0.92 : 0.56);
    };

    window.addEventListener('pointermove', (event) => {
        moveWheel(event.clientX, event.clientY, event.target);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
        wheelX(0);
        wheelY(0);
        wheelRotation(0);
        wheelOpacity(0.56);
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(startBreathing, 150);
    }, { passive: true });
};

const setupHeroParallax = () => {
    const hero = document.querySelector('#home');
    const glow = document.querySelector('.hero-glow');
    const spotlight = document.querySelector('.hero-spotlight');
    const orb = document.querySelector('.hero-orb');
    const copy = document.querySelector('.hero-copy');
    const cta = document.querySelector('.hero-cta');

    if (!hero || !glow || !spotlight || !orb || !copy || !cta) {
        return;
    }

    const finePointer = window.matchMedia('(pointer: fine)').matches;

    gsap.set([glow, spotlight, orb, copy, cta], { willChange: 'transform' });

    const glowX = gsap.quickTo(glow, 'x', { duration: 1.4, ease: GSAP_EASE.enter });
    const glowY = gsap.quickTo(glow, 'y', { duration: 1.4, ease: GSAP_EASE.enter });
    const spotlightX = gsap.quickTo(spotlight, 'x', { duration: 1.6, ease: GSAP_EASE.enter });
    const spotlightY = gsap.quickTo(spotlight, 'y', { duration: 1.6, ease: GSAP_EASE.enter });
    const orbX = gsap.quickTo(orb, 'x', { duration: 1.8, ease: GSAP_EASE.enter });
    const orbY = gsap.quickTo(orb, 'y', { duration: 1.8, ease: GSAP_EASE.enter });
    const copyX = gsap.quickTo(copy, 'x', { duration: 1.0, ease: GSAP_EASE.enter });
    const copyY = gsap.quickTo(copy, 'y', { duration: 1.0, ease: GSAP_EASE.enter });
    const ctaX = gsap.quickTo(cta, 'x', { duration: 0.9, ease: GSAP_EASE.enter });
    const ctaY = gsap.quickTo(cta, 'y', { duration: 0.9, ease: GSAP_EASE.enter });

    const moveHero = (clientX, clientY) => {
        if (!finePointer || document.documentElement.classList.contains('portal-exiting')) {
            return;
        }

        const width = window.innerWidth;
        const height = window.innerHeight;
        const xRatio = (clientX / width) - 0.5;
        const yRatio = (clientY / height) - 0.5;
        const intensity = width >= 1440 ? 1.25 : width >= 1024 ? 1 : 0.75;

        glowX(xRatio * 28 * intensity);
        glowY(yRatio * 18 * intensity);
        spotlightX(xRatio * 18 * intensity);
        spotlightY(yRatio * 12 * intensity);
        orbX(xRatio * -42 * intensity);
        orbY(yRatio * -26 * intensity);
        copyX(xRatio * 10 * intensity);
        copyY(yRatio * 8 * intensity);
        ctaX(xRatio * 14 * intensity);
        ctaY(yRatio * 10 * intensity);
    };

    window.addEventListener('pointermove', (event) => {
        moveHero(event.clientX, event.clientY);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
        glowX(0);
        glowY(0);
        spotlightX(0);
        spotlightY(0);
        orbX(0);
        orbY(0);
        copyX(0);
        copyY(0);
        ctaX(0);
        ctaY(0);
    });
};

const setupPortalExitAnimation = () => {
    const hero = document.querySelector('#home');
    const trigger = hero?.querySelector('[data-portal-launch]');

    if (!hero || !trigger) {
        return;
    }

    const images = JSON.parse(hero.dataset.portalImages || '[]');

    if (!Array.isArray(images) || images.length === 0) {
        return;
    }

    const wheel = hero.querySelector('.wheel');
    const glow = hero.querySelector('.hero-glow');
    const spotlight = hero.querySelector('.hero-spotlight');
    const orb = hero.querySelector('.hero-orb');
    // The invite link lives in the hero's finished state, so that block — not the demo
    // conversation above it — is what this animation fades away behind the portal.
    const copy = hero.querySelector('[data-demo-reveal]') ?? hero.querySelector('.hero-copy');
    const cta = hero.querySelector('.hero-cta');
    const signup = hero.querySelector('[data-portal-signup]');

    let isRunning = false;

    trigger.addEventListener('click', async (event) => {
        if (isRunning) {
            event.preventDefault();
            return;
        }

        isRunning = true;
        event.preventDefault();

        document.documentElement.classList.add('portal-exiting');
        document.body.classList.add('portal-exiting');
        document.body.style.overflow = 'hidden';

        try {
            const THREE = await import('three');

            const currentWheelRotation = Number(gsap.getProperty(wheel, 'rotation')) || 0;
            const rect = wheel.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const cardCount = Math.min(images.length, 10);
            const selectedImages = gsap.utils.shuffle(images.slice()).slice(0, cardCount);

            const scene = document.createElement('div');
            scene.className = 'hero-portal-scene';
            hero.appendChild(scene);

            const heroRect = hero.getBoundingClientRect();
            const width = Math.max(1, Math.round(heroRect.width));
            const height = Math.max(1, Math.round(heroRect.height));

            const renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            renderer.setSize(width, height, false);
            renderer.domElement.className = 'hero-portal-canvas';
            scene.appendChild(renderer.domElement);

            const scene3d = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(52, width / height, 1, 9000);
            camera.position.set(0, 0, 1200);
            scene3d.add(new THREE.AmbientLight(0xffffff, 1));

            const toWorldAtZ = (screenX, screenY, targetZ = 0) => {
                const ndcX = ((screenX - heroRect.left) / width) * 2 - 1;
                const ndcY = -(((screenY - heroRect.top) / height) * 2 - 1);
                const vector = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
                const dir = vector.sub(camera.position).normalize();
                const distance = (targetZ - camera.position.z) / dir.z;
                return camera.position.clone().add(dir.multiplyScalar(distance));
            };

            const origin = toWorldAtZ(centerX, centerY, 0);
            const loader = new THREE.TextureLoader();
            const cardAspect = 1.38;
            const baseWidth = Math.max(120, Math.min(220, width * 0.11));
            const baseHeight = baseWidth * cardAspect;
            const geometry = new THREE.PlaneGeometry(baseWidth, baseHeight, 1, 1);
            const cards = [];

            const createRoundedAlphaMap = () => {
                const maskWidth = 512;
                const maskHeight = Math.round(maskWidth * cardAspect);
                const radius = Math.round(maskWidth * 0.075);
                const canvas = document.createElement('canvas');
                canvas.width = maskWidth;
                canvas.height = maskHeight;
                const context = canvas.getContext('2d');

                if (!context) {
                    return null;
                }

                context.clearRect(0, 0, maskWidth, maskHeight);
                context.fillStyle = '#fff';
                context.beginPath();
                context.moveTo(radius, 0);
                context.lineTo(maskWidth - radius, 0);
                context.quadraticCurveTo(maskWidth, 0, maskWidth, radius);
                context.lineTo(maskWidth, maskHeight - radius);
                context.quadraticCurveTo(maskWidth, maskHeight, maskWidth - radius, maskHeight);
                context.lineTo(radius, maskHeight);
                context.quadraticCurveTo(0, maskHeight, 0, maskHeight - radius);
                context.lineTo(0, radius);
                context.quadraticCurveTo(0, 0, radius, 0);
                context.closePath();
                context.fill();

                const texture = new THREE.CanvasTexture(canvas);
                texture.minFilter = THREE.LinearFilter;
                texture.magFilter = THREE.LinearFilter;
                texture.wrapS = THREE.ClampToEdgeWrapping;
                texture.wrapT = THREE.ClampToEdgeWrapping;
                texture.needsUpdate = true;
                return texture;
            };

            const roundedAlphaMap = createRoundedAlphaMap();

            selectedImages.forEach((src) => {
                const texture = loader.load(src);
                texture.colorSpace = THREE.SRGBColorSpace;
                texture.minFilter = THREE.LinearMipmapLinearFilter;
                texture.magFilter = THREE.LinearFilter;
                texture.generateMipmaps = true;

                const material = new THREE.MeshBasicMaterial({
                    map: texture,
                    alphaMap: roundedAlphaMap || null,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    alphaTest: 0.02,
                    side: THREE.DoubleSide,
                });
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.copy(origin);
                mesh.position.z = -2600;
                mesh.scale.setScalar(0.02);
                mesh.rotation.set(
                    gsap.utils.random(-0.12, 0.12),
                    gsap.utils.random(-0.14, 0.14),
                    gsap.utils.random(-0.18, 0.18),
                );
                scene3d.add(mesh);
                cards.push({ mesh, material, texture });
            });

            gsap.set(scene, { opacity: 0 });
            if (signup) {
                gsap.set(signup, { y: 18, opacity: 0, pointerEvents: 'none' });
            }

            const render = () => {
                renderer.render(scene3d, camera);
            };

            gsap.ticker.add(render);

            const onResize = () => {
                const nextRect = hero.getBoundingClientRect();
                const nextWidth = Math.max(1, Math.round(nextRect.width));
                const nextHeight = Math.max(1, Math.round(nextRect.height));
                renderer.setSize(nextWidth, nextHeight, false);
                camera.aspect = nextWidth / nextHeight;
                camera.updateProjectionMatrix();
            };

            window.addEventListener('resize', onResize, { passive: true });

            const cleanup = () => {
                window.removeEventListener('resize', onResize);
                gsap.ticker.remove(render);
                document.documentElement.classList.remove('portal-exiting');
                document.body.classList.remove('portal-exiting');
                document.body.style.overflow = '';
                isRunning = false;
            };

            const tl = gsap.timeline({
                defaults: { ease: GSAP_EASE.enter },
                onComplete: cleanup,
            });

            tl.to(scene, { opacity: 1, duration: 0.04 }, 0)
                .to([glow, spotlight, orb], { opacity: 0.8, duration: 0.18 }, 0)
                .to(wheel, {
                    scale: 5.5,
                    opacity: 0.08,
                    rotation: currentWheelRotation + 24,
                    duration: 0.18,
                    ease: GSAP_EASE.exit,
                }, 0)
                .to(copy, { opacity: 1, duration: 0.01 }, 0)
                .to(cta, { opacity: 1, duration: 0.01 }, 0);

            cards.forEach(({ mesh, material }) => {
            const baseAngle = gsap.utils.random(0, Math.PI * 2);
            const baseRadius = gsap.utils.random(340, 780);
            const driftX = Math.cos(baseAngle) * baseRadius;
            const driftY = Math.sin(baseAngle) * baseRadius * gsap.utils.random(0.62, 0.88);
            const driftZ = gsap.utils.random(-360, 240);
            const arcAngle = baseAngle + gsap.utils.random(-0.8, 0.8);
            const arcRadius = baseRadius * gsap.utils.random(0.8, 1.25);
            const arcX = Math.cos(arcAngle) * arcRadius * 0.2;
            const arcY = Math.sin(arcAngle) * arcRadius * 0.2;
            const spinX = gsap.utils.random(-22, 22);
            const spinY = gsap.utils.random(-34, 34);
            const spinZ = gsap.utils.random(-26, 26);
            const nearScale = gsap.utils.random(0.9, 1.28);
            const burstDelay = gsap.utils.random(0.01, 0.22);
            const startZ = gsap.utils.random(-3200, -2200);
            const nearX = origin.x + (driftX * 0.86);
            const nearY = origin.y + (driftY * 0.86);

                const burst = gsap.timeline();

                burst
                    .set(mesh.position, {
                        x: origin.x,
                        y: origin.y,
                        z: startZ,
                    }, 0)
                    .set(mesh.scale, { x: 0.02, y: 0.02, z: 0.02 }, 0)
                    .set(material, { opacity: 0 }, 0)
                    .to(material, {
                        opacity: 0.98,
                        duration: 0.28,
                        ease: GSAP_EASE.enter,
                    }, 0)
                    .to(mesh.position, {
                        x: nearX,
                        y: nearY,
                        z: driftZ,
                        duration: 1.05,
                        ease: GSAP_EASE.enter,
                    }, 0)
                    .to(mesh.scale, {
                        x: nearScale,
                        y: nearScale,
                        z: nearScale,
                        duration: 1.05,
                        ease: GSAP_EASE.enter,
                    }, 0)
                    .to(mesh.rotation, {
                        x: (spinX * Math.PI) / 180,
                        y: (spinY * Math.PI) / 180,
                        z: (spinZ * Math.PI) / 180,
                        duration: 1.05,
                        ease: GSAP_EASE.enter,
                    }, 0)
                    .to(material, {
                        opacity: 0.92,
                        duration: 0.32,
                        ease: GSAP_EASE.enter,
                    }, 0.24)
                    .to(mesh.position, {
                        x: nearX + arcX,
                        y: nearY + arcY,
                        z: driftZ + gsap.utils.random(-40, 120),
                        duration: 0.8,
                        ease: GSAP_EASE.move,
                    }, 1.06);

                tl.add(burst, burstDelay);
            });

            tl.to([copy, cta], {
                opacity: 0,
                y: -18,
                duration: 0.45,
                ease: GSAP_EASE.enter,
            }, 1.15);

            if (signup) {
                tl.set(signup, { pointerEvents: 'auto' }, 1.22)
                    .call(() => { signup.inert = false; }, null, 1.22)
                    .to(signup, {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                        ease: GSAP_EASE.enter,
                    }, 1.22);
            }
        } catch (error) {
            document.documentElement.classList.remove('portal-exiting');
            document.body.classList.remove('portal-exiting');
            document.body.style.overflow = '';
            isRunning = false;
            throw error;
        }
    });
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupWheelMotion();
        setupHeroParallax();
        setupPortalExitAnimation();
        setupHeroLessonDemo();
        setupSiteHeader();
        setupLandingReveal();
    }, { once: true });
} else {
    setupWheelMotion();
    setupHeroParallax();
    setupPortalExitAnimation();
    setupHeroLessonDemo();
    setupSiteHeader();
    setupLandingReveal();
}
