@push('head-scripts')
    {{-- lesson-map.js (MapLibre, ~1.1 MB) is not here: the first map scene loads it (window.loadLessonMap, app.js). --}}
    {{-- The gallery renderer is dependency-free and ANY lesson can hold a gallery scene — including
         one the teacher adds without reloading the page — so it always loads. Gating it behind
         game_type === 'voyage' left window.renderGallery undefined in a normal lesson, and selecting
         a gallery scene died with "renderer unavailable". --}}
    @vite('resources/js/gallery-scene.js')
    {{-- voyage-tour stays gated: it drags in ships/fog/etch, which only a lesson that sails needs.
         insertVoyage reloads the editor, so a voyage added to a story lesson gets it too. --}}
    @if ($lesson->hasVoyage())
        @vite('resources/js/voyage-tour.js')
    @endif
@endpush

<div class="contents" x-data="step3SceneConfigurator"
     {{-- Optional chaining throughout: this effect runs on first paint, which can beat the view
          store's registration (a pushed script racing alpine:init). Without the `?.` the effect
          throws and Alpine tears down the component's reactive effects. --}}
     x-effect="document.documentElement.style.setProperty('--objlist-w', $store.view?.objects ? ($store.view?.objectsW ?? 208) + 'px' : '0px');
               document.documentElement.style.setProperty('--ruler-w', $store.view?.rulers ? '20px' : '0px');
               window.__placeRulers && requestAnimationFrame(window.__placeRulers)">
    {{-- The poll: every 3 s while something is being made, every 15 s otherwise (render()). The key swaps the
         element when the pace changes, so Livewire starts the new interval. --}}
    <div hidden wire:key="editor-poll-{{ $pollEvery }}" wire:poll.{{ $pollEvery }}="poll"></div>

    {{-- Letterboxed canvas stage. The lesson lives in the WORK AREA between the fixed chrome —
         the scene rail (left, 11rem) and the docked inspector (right, 24rem) — below the top
         toolbar (4rem). It never slides under those panels. Inside that area it fits a 16:9 band,
         centred vertically, so the darkest-blue page forms bars top & bottom (Keynote-style).
         The canvas fits its host via coverScale (clientWidth-based), so constraining it is safe.
         wire:ignore so Livewire never re-renders the canvas (which would reset camera/orbit). --}}
    {{-- --work-left / --work-right track the live widths of the rail and inspector (set by the
         work-area sync script below) so the stage always fills exactly the gap between them and
         never slides under either panel. Defaults match the rail (11rem) + docked inspector (24rem). --}}
    {{-- --work-right lives on <html> (set by the sync below) so the sibling script/notes panels
         inherit it too — the canvas-root is not their ancestor. --work-left/--work-bottom stay
         local to the canvas-root (only it needs them). --}}
    {{-- The stage is ALWAYS 16:9, as the player shows it: when the dock is pulled up the height
         runs out first, and the width follows it (--stw) instead of staying full width, which
         stretched the stage wider than 16:9 and cropped the picture differently at every drawer
         height (Bart, 2026-10-16). The leftover width is letterbox, centred. --}}
    {{-- The editor's shell: the panels' own deep blue behind and between them; a panel reads by its border. --}}
    <div class="fixed inset-0 z-0" style="background: var(--color-shell)" aria-hidden="true"></div>
    {{-- The bars beside the 16:9 stage: the panels' colour for every scene kind, not the page slate. Same box as the stage's
         work area (rail, ruler, inspector, toolbar). --}}
    <div id="lesson-stage-letterbox" class="fixed z-0" wire:ignore
         style="left: calc(var(--rail-w, 11rem) + var(--objlist-w, 0px) + var(--ruler-w, 0px) + var(--editor-gap) / 2);
                right: var(--work-right, 16rem); top: calc(4rem + var(--ruler-w, 0px)); bottom: 0;
                background: var(--color-panel);"></div>
    <div class="fixed z-0 bg-slate-950" id="lesson-canvas-root"
         style="--work-left: calc(var(--rail-w, 11rem) + var(--objlist-w, 0px) + var(--ruler-w, 0px) + var(--editor-gap) / 2); --work-bottom: 0px;
                --top-inset: calc(4rem + var(--ruler-w, 0px));
                --lbw: calc(100vw - var(--work-left) - var(--work-right, 16rem));
                --lbh: min(calc(var(--lbw) * 0.5625), calc(100vh - var(--top-inset) - var(--work-bottom)));
                --stw: calc(var(--lbh) * 16 / 9);
                --stz: var(--stage-zoom, 1);
                left: calc(var(--work-left) + (var(--lbw) - var(--stw) * var(--stz)) / 2 + var(--stage-pan-x, 0px)); width: calc(var(--stw) * var(--stz));
                height: calc(var(--lbh) * var(--stz)); top: calc(var(--top-inset) + (100vh - var(--top-inset) - var(--work-bottom) - var(--lbh) * var(--stz)) / 2 + var(--stage-pan-y, 0px));"
         data-character-url=""
         data-territory="{{ $lesson->topic }}"
         data-flag="{{ $lesson->territoryFlagUrl() }}"
         wire:ignore>
        <canvas id="lesson-canvas" class="w-full h-full block"></canvas>
        {{-- A new 3D scene starts with its world (Bart 11-14: continent, region, world). "None, build it yourself" leaves
             the two empty parts: the plus on each opens the pictures that fit it. --}}
        <div x-data="{ parts: [], build: false, scene: null,
                       sync () { const s = window.__stage25d; this.parts = s?.empty ?? []; if (s?.sceneId !== this.scene) { this.scene = s?.sceneId; this.build = false } },
                       fill (part) { window.Alpine.store('view').showTab('icons'); this.$nextTick(() => window.dispatchEvent(new CustomEvent('stage25d-replace', { detail: { kind: part, fill: part } }))) } }"
             x-init="sync()" x-on:stage25d-synced.window="sync()" x-on:world-chooser-build="build = true"
             x-show="$store.view.stage25d && parts.length" x-cloak data-stage25d-empty
             class="pointer-events-none absolute inset-0 z-[3] flex flex-col">
            <div x-show="parts.length === 2 && !build" class="pointer-events-auto m-auto max-h-full w-72 max-w-full overflow-y-auto rounded-box bg-base-100 px-3 py-2" data-stage25d-world-start>
                <x-lesson.world-chooser none="build" />
            </div>
            @foreach (['sky' => __('Sky'), 'ground' => __('Terrain')] as $part => $label)
                <div class="flex flex-1 items-center justify-center" x-show="build || parts.length < 2">
                    <button type="button" x-show="parts.includes(@js($part))" x-on:click="fill(@js($part))" data-stage25d-fill="{{ $part }}"
                            class="pointer-events-auto flex size-40 flex-col items-center justify-center gap-1 rounded-box border border-dashed border-base-100/40 text-base-100 transition-colors hover:border-base-100 hover:bg-base-100/10">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="size-20" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
                        <span class="text-sm">{{ $label }}</span>
                    </button>
                </div>
            @endforeach
        </div>
        {{-- Cinematic film-grain overlay (reuses the .lp-grain brand utility). --}}
        <div class="lp-grain pointer-events-none absolute inset-0 z-3"></div>
        {{-- The scene's edge, over every asset (Bart 11-17: "frame of scene should always be visible, also over
             overlapping assets"): a picture hanging past the edge no longer hides where the class's view stops.
             A hairline only, and clicks pass through it. --}}
        <div aria-hidden="true" data-scene-frame class="pointer-events-none absolute inset-0 z-[45] ring-1 ring-inset ring-base-content/50"></div>
        {{-- Scene overlay (flag + territory title). z-[6] so it sits ABOVE the map preview (z-[5]),
             not hidden behind the globe. pointer-events-none keeps the map interactive.
             NO vertical padding: SceneOverlay sets container-type:size on this host, and padding
             would force a 256px min-height that shoves the bottom-anchored caption off a short
             stage. overflow-hidden clips the caption to the canvas as a final guard on tiny stages. --}}
        <div id="lesson-overlay" class="absolute inset-0 pointer-events-none overflow-hidden z-6"></div>
        <div id="lesson-game-overlay" class="absolute inset-0 pointer-events-none"></div>
        {{-- Teacher text annotations (Freeform-style, draggable). z-[7]: above scene art + map. --}}
        <div id="lesson-text-overlay" class="absolute inset-0 z-7"></div>
        {{-- The Choices layer while it is selected (resources/js/scene/choices-preview.js): a picture of the card
             the class gets when the scene is over. Above the art, under the scene's edge; it takes no clicks. --}}
        <div id="lesson-choices-preview" class="pointer-events-none absolute inset-0 z-[44] overflow-hidden" wire:ignore></div>
        {{-- Map block preview — overlays the canvas when a map/voyage/gallery scene is selected.
             It fills the 16:9 STAGE, not the work area: a fixed child of this fixed stage escaped
             the stage and painted the map into the black bars. absolute inset-0 + overflow-hidden
             clips the map and its controls to the frame. MapLibre's `position:relative` stamp on
             its inner child is fine: the host keeps its explicit box. --}}
        <div id="lesson-map-preview" class="absolute inset-0 z-5 overflow-hidden" wire:ignore
             style="display:none;"></div>
        {{-- Editable clipart layers a teacher drops ON TOP of a Route waypoint (voyage) map. Same
             letterboxed coordinate box as the text overlay (and the student player), so a layer's
             %-position matches between editor and playback. z-6: above the map (z-5), below text
             (z-7) by default; raised to z-8 when the teacher stacks clipart above text. The host is
             transparent + pointer-events:none (only the layer nodes catch), so map panning still
             works between layers. --}}
        <div id="lesson-voyage-art" class="absolute inset-0" style="display:none; pointer-events:none;"></div>
    </div>

    {{-- Work-area sync — keep the stage's right edge glued to the live inspector width (16rem
         normal, 48rem for game scenes, 0 when hidden). The inspector is always docked (no
         floating), so we reserve exactly its width. The stage tracks it via --work-right; a
         resize nudge lets the WebGL scene refit. --}}
    @push('scripts')
    <script>
    (() => {
        const boot = () => {
            const root = document.getElementById('lesson-canvas-root')
            if (!root) return
            window.installStageZoom?.(root)   // pinch / Ctrl or Cmd + scroll: the stage bigger or smaller (editor/stage-zoom.js)
            const aside = document.querySelector('aside[x-ref="inspectorPanel"]')
            if (!aside) { requestAnimationFrame(boot); return }
            let raf = 0
            const SHELL_GAP_HALF = 4   // half of --editor-gap: the stage stops this far short of the panel's box
            const sync = () => {
                raf = 0
                const r = aside.getBoundingClientRect()
                // Docked panel → reserve its width; hidden (x-show off → 0 width) → reserve nothing.
                // Set it on <html> so the sibling script/notes panels inherit it (the canvas-root
                // is not their ancestor); the canvas-root inherits it too.
                document.documentElement.style.setProperty('--work-right', r.width > 0 ? `${Math.round(r.width) + SHELL_GAP_HALF}px` : '0px')
                window.dispatchEvent(new Event('resize'))   // nudge the scene renderer to refit
            }
            const schedule = () => { if (!raf) raf = requestAnimationFrame(sync) }
            new ResizeObserver(schedule).observe(aside)
            new MutationObserver(schedule).observe(aside, { attributes: true, attributeFilter: ['style', 'class'] })
            sync()
        }
        if (document.readyState !== 'loading') boot()
        else document.addEventListener('DOMContentLoaded', boot)
        document.addEventListener('livewire:navigated', boot)
    })()
    </script>
    @endpush

    {{-- Fog paint brush — when active, dragging over the voyage map paints an "undiscovered" region.
         Each stroke → a geo ring (inst.strokeToRing) → live fog (inst.setPaintedFog) + persisted
         ($wire.addFogRegion). Paint state lives on window.__voyagePaint, toggled from the inspector. --}}
    @push('scripts')
    <script>
    window.__voyagePaint = window.__voyagePaint || { active: false, erase: false, brushKm: 250 };
    // Set once from a preview "Edit scene?modal=1" deep-link; the voyage tour consumes it on arrival.
    if (window.__openGalleryOnLoad === undefined) window.__openGalleryOnLoad = @js((bool) ($openModalOnLoad ?? false));
    // Resolve THIS wizard's Step-3 component (NOT the outer lesson-wizard) so $wire calls land right.
    window.__step3Wire = () => {
        try { const c = window.Livewire.all().find((x) => x.name === 'wizard.step3-scene-configurator'); return c ? (c.$wire || window.Livewire.find(c.id).$wire) : null; } catch (_) { return null; }
    };

    {{-- THE undo. One listener for the whole editor, bound once: a deleted scene, a dragged
         waypoint and a painted fog region all come back through Cmd-Z / Ctrl-Z, and the Undo in the
         "Scene deleted." toast calls the same thing. Which edit to take back is the SERVER's
         decision (undoLastEdit) — a delete and its undo can be a keystroke apart, and asking the
         page "is a delete pending?" raced the very response that would have told it.

         Fog is the one case handled here first: its brush keeps the regions client-side, so the
         page pops one for instant feedback and lets undoFog re-sync from the server. --}}
    window.__undoLastEdit = () => {
        const w = window.__step3Wire();
        if (!w) return;
        // A timeline edit still waiting for its save goes out first, so the undo reverts it, not
        // the save that lands after it (timeline-panel.js flushes on this event).
        window.dispatchEvent(new CustomEvent('scene:before-undo'));

        const inst = window.__voyageTour;
        if (window.__voyagePaint && window.__voyagePaint.active && inst && typeof inst.getPaintedFog === 'function') {
            const cur = inst.getPaintedFog();
            if (!cur.length) return;
            cur.pop();
            try { inst.setPaintedFog(cur); } catch (_) {}
            if (typeof w.undoFog === 'function') { try { w.undoFog(); } catch (_) {} }
            return;
        }

        if (typeof w.undoLastEdit === 'function') { try { w.undoLastEdit(); } catch (_) {} }
    };
    if (!window.__editorUndoBound) {
        window.__editorUndoBound = true;
        window.addEventListener('scene:undo-delete', () => {
            const w = window.__step3Wire();
            if (w && typeof w.undoSceneDelete === 'function') { try { w.undoSceneDelete(); } catch (_) {} }
        });
        // The timeline's cut tool (CutsScenes): the toast's Undo makes the two scenes one again.
        window.addEventListener('scene:undo-cut', () => {
            const w = window.__step3Wire();
            if (w && typeof w.undoSceneCut === 'function') { try { w.undoSceneCut(); } catch (_) {} }
        });
        // "Add credits" on the out-of-allowance toast. A full navigation, not wire:navigate: the
        // teacher is leaving the editor for Stripe and comes back to a fresh page either way.
        // The lesson travels along so the buy screen can offer the way back to it.
        window.addEventListener('billing:buy-credits', () => {
            window.location.href = @js(route('teacher.credits.index', ['lesson' => $lesson->id]));
        });
        document.addEventListener('keydown', (e) => {
            if ((e.key !== 'z' && e.key !== 'Z') || !(e.metaKey || e.ctrlKey)) return;
            // Never steal the shortcut from a field the teacher is typing in. One shared guard —
            // resources/js/ui/keyboard.js — so this and Delete below and the timeline's Space all
            // agree on what "typing" means.
            // A slider, a colour swatch or a tick box keeps focus after a drag but holds no typing to undo: Cmd-Z there
            // is the editor's undo (the Sky panel's sliders, the look sliders).
            const pick = ['range', 'color', 'checkbox', 'radio'].includes(e.target?.type);
            if (window.__isTypingTarget?.(e.target) && !pick) return;
            e.preventDefault();
            if (e.shiftKey) {                       // Cmd-Shift-Z: redo
                const w = window.__step3Wire();
                if (w && typeof w.redoLastEdit === 'function') { try { w.redoLastEdit(); } catch (_) {} }
                return;
            }
            window.__undoLastEdit();
        });
    }
    window.__mountVoyagePaint = (inst, stageInner, payload) => {
        if (!inst || typeof inst.strokeToRing !== 'function') return;
        // The painted regions live on the tour instance (inst.getPaintedFog) — the single source of
        // truth. Reading it fresh every time keeps paint/erase/undo in sync with server resets, which
        // arrive via scene:load → inst.setPaintedFog(); a private copy here would drift and resurrect
        // erased regions on the next stroke.
        const brushKm = () => Number(window.__voyagePaint.brushKm) || 250;

        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:absolute;inset:0;z-index:30;touch-action:none;';
        stageInner.appendChild(overlay);
        const ink = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        ink.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'rgba(148,163,184,0.55)');
        path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
        // Live brush cursor — a ring sized to the ACTUAL painted footprint (brushKm → screen pixels).
        const cursor = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        cursor.setAttribute('fill', 'rgba(148,163,184,0.18)'); cursor.setAttribute('stroke', 'rgba(226,232,240,0.9)');
        cursor.setAttribute('stroke-width', '1.5'); cursor.setAttribute('r', '0'); cursor.style.display = 'none';
        ink.appendChild(path); ink.appendChild(cursor); overlay.appendChild(ink);

        let drawing = false, pts = [], lastR = 20;
        const sync = () => {
            const on = !!window.__voyagePaint.active;
            overlay.style.pointerEvents = on ? 'auto' : 'none';
            overlay.style.cursor = on ? 'none' : '';         // hide the OS cursor; the ring IS the cursor
            if (!on) { cursor.style.display = 'none'; path.setAttribute('d', ''); }
        };
        sync();
        window.addEventListener('voyage-paint-changed', sync);

        const isErase = () => !!window.__voyagePaint.erase;
        const rel = (e) => { const r = overlay.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
        const showCursor = (p) => {
            lastR = inst.brushRadiusPx(p, brushKm());
            // Both paint and erase show the TRUE brush footprint (same size slider) — amber to add fog,
            // red to reveal. The drawn band matches the painted/erased band.
            const r = Math.max(4, lastR);
            cursor.setAttribute('cx', p.x); cursor.setAttribute('cy', p.y); cursor.setAttribute('r', r);
            cursor.setAttribute('stroke', isErase() ? 'rgba(248,113,113,0.95)' : 'rgba(226,232,240,0.9)');
            cursor.setAttribute('fill', isErase() ? 'rgba(248,113,113,0.15)' : 'rgba(148,163,184,0.18)');
            cursor.style.display = 'block';
            path.setAttribute('stroke', isErase() ? 'rgba(248,113,113,0.55)' : 'rgba(245,158,11,0.5)');
            path.setAttribute('stroke-width', Math.max(4, lastR * 2));   // the drawn band == the painted band
        };
        overlay.addEventListener('pointerdown', (e) => {
            if (!window.__voyagePaint.active) return;
            // Paint AND erase are the same gesture — a brush stroke sized by the shared Brush size slider.
            drawing = true; pts = [rel(e)]; overlay.setPointerCapture(e.pointerId); e.preventDefault();
        });
        overlay.addEventListener('pointermove', (e) => {
            if (!window.__voyagePaint.active) return;
            const p = rel(e);
            showCursor(p);
            if (!drawing) return;
            pts.push(p);
            path.setAttribute('d', pts.map((q, i) => `${i ? 'L' : 'M'}${q.x},${q.y}`).join(' '));
        });
        overlay.addEventListener('pointerleave', () => { if (!drawing) cursor.style.display = 'none'; });
        const finish = () => {
            if (!drawing) return; drawing = false;
            path.setAttribute('d', '');
            const ring = inst.strokeToRing(pts, brushKm());
            pts = [];
            if (!ring) return;
            const w = window.__step3Wire();
            if (isErase()) {
                // Subtract the brush footprint from the painted fog (turf.difference) → reveal.
                let next = null;
                try { next = inst.eraseFog(ring); } catch (_) { next = null; }
                if (next) {
                    try { inst.setPaintedFog(next); } catch (_) {}                                 // instant feedback
                    if (w && typeof w.setVoyageFog === 'function') { try { w.setVoyageFog(next); } catch (_) {} }  // persist
                }
                return;
            }
            try { inst.setPaintedFog([...inst.getPaintedFog(), ring]); } catch (_) {}   // instant feedback
            if (w && typeof w.addFogRegion === 'function') { try { w.addFogRegion(ring); } catch (_) {} }   // persist
        };
        overlay.addEventListener('pointerup', finish);
        overlay.addEventListener('pointercancel', finish);

        // Cmd-Z is not wired up here: one editor-wide listener (window.__undoLastEdit, above) owns
        // the shortcut for fog, routes and deleted scenes alike. Two handlers on the same keystroke
        // meant whichever registered first won, and a painted region could undo a route edit.
    };
    </script>
    @endpush

    {{-- Mount/destroy the MapLibre map block when a map scene is (de)selected. --}}
    @push('scripts')
    <script>
    (() => {
    let booted = false
    function boot() {
        if (booted || !window.Livewire) return
        booted = true
        const host = document.getElementById('lesson-map-preview')
        if (!host) return
        let inst = null

        // ── Editable image / clipart layers on a map ──────────────────────────────
        // A single reusable ArtworkOverlay lives in #lesson-voyage-art (a canvas-root child, so it
        // survives map re-mounts). Shown on BOTH map and voyage scenes — the player has always
        // drawn layers for either, so the editor refusing them on a plain map was the odd one out.
        // Its %-coordinates match the student player because both use the same letterboxed box.
        // Same object-list / selection / delete plumbing as slideshow clipart, via
        // window.__lessonArtworkLayer.
        let artOverlay = null
        let artSig = null
        let artIdent = null
        const voyageArtHost = () => document.getElementById('lesson-voyage-art')
        const ensureArtOverlay = () => {
            if (artOverlay) return artOverlay
            const h = voyageArtHost()
            const Cls = window.LessonScene?.ArtworkOverlay
            if (!h || !Cls) return null   // scene bundle still loading — a later scene:load retries
            artOverlay = new Cls(h, {
                // Send the PLACE, not just the pixel. A layer on a map scene is anchored to a
                // lng/lat (see attachArtwork), and x/y is only where the current camera happens to
                // put it — so a move that reported x/y alone left the old coordinates untouched,
                // and the very next render put the icon back where it started. The server states
                // this explicitly: a caller that sends no `anchor` "leaves whatever the layer
                // already had alone", and this caller never sent one.
                //
                // Same unproject the drop path uses (window.__placeIcon), so placing and moving an
                // icon resolve its position by one route rather than two that can disagree. A
                // projector that cannot resolve a point sends anchor:null, which leaves the
                // existing pin alone rather than stranding the layer at nowhere.
                onChange: (assetId, t) => {
                    // An arrow's values save as one (its ends are on the stage, never pinned to a place).
                    if (t.end_x !== undefined) return window.Livewire.dispatch('artwork:arrow', { assetId, fields: t })
                    // A crop and the place that keeps the picture still (layer-crop.js); a pinned layer's lng/lat come with it.
                    if (t.crop !== undefined) return window.Livewire.dispatch('artwork:crop', { assetId, crop: t.crop, x: t.x, y: t.y, lng: t.lng, lat: t.lat })
                    const host = voyageArtHost()
                    const ll = (inst && host && typeof inst.textProjector === 'function')
                        ? inst.textProjector(host).unproject(t.x, t.y)
                        : null
                    // Let go of the pin (the inspector's toggle): say so, or the next save pins it again.
                    const free = t.anchor === 'screen'
                    window.Livewire.dispatch('artwork:move', {
                        assetId, x: t.x, y: t.y, scale: t.scale,
                        rotation: t.rotation,
                        anchor: free ? 'screen' : (ll ? 'map' : null),
                        lng: !free && ll ? ll.lng : null,
                        lat: !free && ll ? ll.lat : null,
                        geo: !free && ll ? (t.geo ?? null) : null,
                        pivotX: t.pivot_x ?? null,
                        pivotY: t.pivot_y ?? null,
                    })
                },
                onGroupChange: (groupId, values) => window.Livewire.dispatch('artwork:group', { groupId, values }),
            })
            return artOverlay
        }
        // Set while we wait for the scene bundle, so a burst of scene:load events queues one load.
        let artPending = false
        const showMapArt = (p) => {
            const overlay = ensureArtOverlay()
            const h = voyageArtHost()
            if (!overlay || !h) {
                // The scene bundle (three.js + the overlays) is imported on demand, so on a COLD
                // load of a voyage/map scene it usually isn't here yet. Nothing re-fires scene:load
                // for a voyage that is already mounted, so without this retry the teacher's layers
                // never appear at all until they click a different scene and back.
                if (!artPending && window.loadLessonScene) {
                    artPending = true
                    window.loadLessonScene()
                        .then(() => {
                            artPending = false
                            // Only paint if this scene is still the one on screen — the teacher may
                            // have moved on while the bundle downloaded.
                            if (p.sceneId === currentSceneId) showMapArt(p)
                        })
                        .catch(() => { artPending = false })
                }

                return
            }
            const layers = ((p.shots || [])[0]?.layers || []).filter((l) => l && (l.url || l.embed || l.kind === 'arrow') && l.asset_id != null)
            const onTop = !!(p.config || {}).clipart_on_top
            overlay.setOnTop(onTop)
            // Levels go on the LAYER NODES, not this host: a host with a z-index is a stacking
            // context, and that traps mix-blend-mode inside the overlay with an empty backdrop.
            overlay.setStackLevels(6, 8)            // above text (7) when stacked on top, else below it
            overlay.setGroups?.(((p.shots || [])[0] || {}).groups ?? null)   // its groups of pictures (art-groups.js)
            h.style.display = ''
            // Skip re-seeding on identical poll re-renders — it would reset an in-progress drag.
            const sig = window.LessonScene.layersSignature(layers)
            // Same rule as the slideshow overlay: re-seed only on a real change, and replay the
            // entrances then — not on every poll, which would flicker the layers while editing.
            // Before the layers, never after: a pinned layer has no usable x/y of its own, so a
            // seed without the projector paints it at a stale position for one frame.
            wireArtProjector()
            // A REBUILD IS VISIBLE, so only rebuild when the set of layers actually changed.
            // setLayers() tears every node down and playEntrances() then re-flies them in; doing
            // that after each saved edit is what made the scene flicker and distort every time a
            // teacher nudged a value. When the same layers are present and only their numbers
            // moved, syncProps applies the changes to the live nodes and nothing is torn down.
            if (sig !== artSig) {
                const ident = window.LessonScene.layersIdentity(layers)
                const inPlace = ident === artIdent && overlay.syncProps?.(layers)
                if (!inPlace) { overlay.setLayers(layers); overlay.playEntrances() }
                artSig = sig
                artIdent = ident
            }
            // A dedicated handle the object list reads on voyage scenes — the SHARED handle can be
            // repointed by a slideshow render (wizard-bridge), so it isn't reliable here.
            window.__voyageArtworkLayer = overlay
            window.__lessonArtworkLayer = overlay
            // A drawing pinned before pins kept the map's view grows the wrong amount and drifts off the map in play:
            // give it the view it shows now, once the opening camera has settled (ArtworkOverlay.adoptDrawingGeo).
            const sid = p.sceneId
            setTimeout(() => { if (sid === currentSceneId) overlay.adoptDrawingGeo?.() }, 1200)
        }
        const hideMapArt = () => {
            const h = voyageArtHost()
            if (h) h.style.display = 'none'
            artSig = null
            artIdent = null
            if (artOverlay) { try { artOverlay.clear() } catch (_) {} }
            window.__voyageArtworkLayer = null
            // Release the shared handle only if it still points at MY overlay (a slideshow scene
            // reclaims it on its own render).
            if (window.__lessonArtworkLayer === artOverlay) window.__lessonArtworkLayer = null
        }
        // The current voyage map centre — a new leg drops its destination here (the teacher pans to
        // roughly where the leg should end). null when no voyage map is mounted.
        window.__voyageCenter = () => { try { return (inst && inst.map) ? inst.map.getCenter() : null } catch (_) { return null } }
        let lastKey = null
        let lastVoyageId = null       // the mounted voyage's id — the ONLY thing that forces a REBUILD
        let lastMapStyle = null       // …and its ground: earth vs drawn chart is chosen when the map is built
        let lastVoyageDefStr = null   // last applied route geometry (waypoints/legs) — reshaped in place
        // Ships go round the land: a ship stretch of this lesson's route that crosses land is drawn
        // round it (sea-route.js), and saved that way, so the waypoint numbers the handles send match
        // the route on screen. Once per route version; the save comes back as an unchanged route.
        let seaSafeSent = null
        const keepShipsAtSea = (p, sceneId) => {
            if (p.kind !== 'voyage' || !p.voyage_def || !window.seaSafeVoyageDef) return
            const defStr = JSON.stringify(p.voyage_def)
            if (defStr === seaSafeSent) return
            seaSafeSent = defStr
            window.seaSafeVoyageDef(p.voyage_def).then((fixed) => {
                if (!fixed || sceneId !== currentSceneId) return
                window.Livewire.dispatch('voyageRouteKeptAtSea', {
                    sceneId,
                    waypoints: fixed.waypoints,
                    legWps: (fixed.legs || []).map((l) => l.wp),
                    labelAt: Number.isInteger(fixed.label_at) ? fixed.label_at : null,
                })
            }).catch(() => {})
        }
        let lastLeg = null            // last-played leg index (for the no-rebuild leg switch)
        let lastOverview = false      // was the last voyage scene the itinerary? (same switch, other mode)
        let lastGalleryId = null      // mounted standalone-gallery scene id — content edits refresh in place
        let currentSceneId = null     // the selected scene (callbacks read this, not the mount-time id)
        // Identity of the MAP is the VOYAGE ID alone. Switching legs, editing the route geometry
        // (dragging / inserting a waypoint) and toggling map detail all keep the same map instance —
        // we update it in place (playLeg / setVoyageDef / setMapOptions) instead of destroying +
        // rebuilding it, which reset the zoom / centre / globe-flat projection and reloaded every tile.
        // The lesson's one map (Bart 11-24: "preloaded map per lesson, only the top changes"): once mounted it
        // is never thrown away while the editor is open. A slide, a voyage or the title only hides it; the
        // next map scene puts itself on it (showScene), with every tile and picture of the chart still in.
        let keptMap = null      // the lesson map block
        // The voyage's map, kept the same way (Bart 11-26: "maps keep on being shown anew. on every scene"): a slide
        // between two legs only hides it, and the next leg of the same voyage plays on it with its tiles still in.
        let keptVoyage = null   // { inst, inner, voyage, style, def }
        const parkVoyage = () => { if (keptVoyage) keptVoyage.inner.style.visibility = 'hidden' }
        const dropVoyage = () => {
            if (!keptVoyage) return
            try { keptVoyage.inst.destroy() } catch (_) {}
            keptVoyage.inner.remove()
            keptVoyage = null
        }
        let keptInner = null    // its container, a child of host beside any voyage/gallery mount
        const parkMap = () => {
            if (!keptInner) return
            keptInner.style.visibility = 'hidden'
            try { keptMap.stopItinerary?.() } catch (_) {}
        }
        const destroy = () => {
            if (inst && inst !== keptMap && inst !== keptVoyage?.inst) inst.destroy()
            // The voyage on stage is parked like the map, with the route as it last drew it (see keptVoyage).
            if (keptVoyage && inst === keptVoyage.inst) keptVoyage.def = lastVoyageDefStr
            inst = null
            for (const c of [...host.children]) if (c !== keptInner && c !== keptVoyage?.inner) c.remove()
            parkMap()
            parkVoyage()
            // Out of sight but laid out, so the map keeps its size (and its tiles) for the next map scene.
            if (keptInner || keptVoyage) { host.style.display = 'block'; host.style.visibility = 'hidden' } else host.style.display = 'none'
            hideMapArt()
            lastKey = null; lastVoyageId = null; lastMapStyle = null; lastVoyageDefStr = null; lastLeg = null; lastGalleryId = null; lastOverview = false
        }
        // The title screen takes the stage: tear the map down so none is left mounted behind it.
        // Selecting the title sends no scene:load, so nothing else would destroy it.
        window.addEventListener('scene:title', () => { destroy(); wireMapProjectors() })

        // A re-mount key for voyage/gallery scenes: only scene-DEFINING bits belong in it, so the
        // 3s status poll (which re-fires scene:load) doesn't restart the sail / slideshow mid-view.
        const stageKey = (p) => {
            const cfg = p.config || {}
            if (p.kind === 'voyage') {
                const legDef = (p.voyage_def && p.voyage_def.legs) ? p.voyage_def.legs[Number(cfg.leg) || 0] : null
                // DELIBERATELY excluded (they apply LIVE, never re-mount): voyage_map + leg_labels
                // (setMapOptions), voyage_fog (setPaintedFog), route_line (setRouteLine), view
                // (setView) and intro (a playback-only flag, ignored in the editor's preview jump).
                // NOTE: route GEOMETRY (voyage_def.waypoints) is DELIBERATELY excluded — a waypoint edit
                // is handled by setVoyageDef() (defChanged), not by a content refresh. Including it here
                // too would double-build the HUD (setVoyageDef + refreshArrivalContent) → pins pop twice.
                return ['voyage', p.sceneId, cfg.voyage, cfg.leg,
                    legDef ? `${legDef.depart}_${legDef.arrive}` : '', (cfg.stop_images || []).join(','),
                    JSON.stringify(cfg.gallery || {}), JSON.stringify(cfg.checkpoints || [])].join('|')
            }
            return ['gallery', p.sceneId, cfg.title, cfg.date_label, cfg.story, cfg.fit || 'fit', JSON.stringify(cfg.images || [])].join('|')
        }

        // Text labels can be pinned to the live map — wire the projector whenever both the
        // map instance and the text layer exist (either can be created first).
        const wireTextProjector = () => {
            const layer = window.__lessonTextLayer
            const overlayHost = document.getElementById('lesson-text-overlay')
            if (!layer) return
            // Only the MAP block projects pinned text labels. Voyage/gallery instances share `inst`
            // but expose no textProjector — guard so their scenes don't throw here (which aborted
            // the seed flow and left the preview blank / with no arrival card).
            if (!inst || !overlayHost || typeof inst.textProjector !== 'function') { layer.setProjector(null); return }
            layer.setProjector(inst.textProjector(overlayHost))
            // Once per map, like the icons: this runs on every scene load and a listener each time piled up.
            if (!inst.map.__textMoveBound) {
                inst.map.__textMoveBound = true
                inst.map.on('move', () => window.__lessonTextLayer?.refreshPositions())
            }
        }

        // …and so can ICON layers. Same projector, same host box as the layers it positions, so
        // an icon dropped on a city sits on that city through every pan and zoom. Wired on the
        // same occasions as the text one (either the map or the overlay may be created first).
        const wireArtProjector = () => {
            const overlay = artOverlay
            const artHost = voyageArtHost()
            if (!overlay) return
            if (!inst || !artHost || typeof inst.textProjector !== 'function') { overlay.setProjector(null); return }
            overlay.setProjector(inst.textProjector(artHost))
            // Bind the move handler ONCE per map: wireArtProjector runs on every scene:load, and
            // a fresh listener each time would leave dozens of them repositioning on one pan.
            if (!inst.map.__artMoveBound) {
                inst.map.__artMoveBound = true
                inst.map.on('move', () => artOverlay && artOverlay.refreshPositions())
            }
        }

        // Every place the map or an overlay appears or disappears re-wires BOTH, because either
        // one can be created first and a half-wired pair is a pin that silently does nothing.
        const wireMapProjectors = () => { wireTextProjector(); wireArtProjector() }

        // ── Drop an icon from the Icons panel onto the scene ──────────────────────
        // The panel only picks the icon; WHERE it lands is decided here, because only the stage
        // knows its box and only the map knows which place a point is over.
        //
        // Both hosts listen: on a map scene the map preview is a fixed SIBLING painted over the
        // stage, so a drop there never reaches the canvas root. Positions are measured against
        // the stage either way — that is the box the layer's own x/y is a percentage of.
        const ICON_DND_TYPE = 'application/x-lp-icon'
        const carriesIcon = (e) => Array.from(e.dataTransfer ? e.dataTransfer.types : []).includes(ICON_DND_TYPE)

        /**
         * Put an icon on the scene at a point on the stage, or — with no point — at the spot a
         * figure reads best. THE one placement path: clicking an icon in the panel and dragging
         * one onto the canvas differ only in where the point comes from, so an icon put on a map
         * is pinned to a place either way.
         */
        window.__placeIcon = (assetId, clientX = null, clientY = null) => {
            const stage = document.getElementById('lesson-canvas-root')
            const r = stage ? stage.getBoundingClientRect() : null
            if (!assetId || !r || !r.width || !r.height) return

            // A diorama scene: the picture stands on the floor cell under the point, never off the grid.
            if (window.__diorama) {
                const at = window.__diorama.cellAt(clientX, clientY)
                window.Livewire.dispatch('diorama:add', { assetId, floor: at.floor, cell: at.cell })
                return
            }

            // A split scene: the panel under the point takes it, at the point in THAT panel's units.
            const pane = clientX === null ? null : window.__splitPanelAt?.(clientX, clientY)
            const x = pane ? pane.x : clientX === null ? 50 : ((clientX - r.left) / r.width) * 100
            const y = pane ? pane.y : clientY === null ? 58 : ((clientY - r.top) / r.height) * 100
            // Over a live map the icon belongs to the PLACE under that point, not to the pixel,
            // so it stays on it through every pan and zoom.
            const artHost = voyageArtHost()
            const ll = (inst && artHost && typeof inst.textProjector === 'function')
                ? inst.textProjector(artHost).unproject(x, y)
                : null

            window.Livewire.dispatch('svg-asset:attach', {
                assetId, x, y, lng: ll ? ll.lng : null, lat: ll ? ll.lat : null, panel: pane ? pane.panel : null,
            })
            // What was just put on the stage is what the teacher works on next: select it once the
            // stage has drawn it, so the Selection panel shows it (sweep 11-16: it stayed on the scene).
            const id = `art_${assetId}`
            let tries = 0
            const pick = () => {
                if (document.querySelector(`#lesson-canvas-root [data-layer-id="${id}"]`)) return window.__artOverlay?.()?.select?.(id)
                if (++tries < 20) setTimeout(pick, 150)
            }
            setTimeout(pick, 150)
        }

        // A picture dragged in from the desktop, as opposed to an icon from the panel. The two never
        // collide because each guards on its own payload type: an icon carries ICON_DND_TYPE, a file
        // carries 'Files'.
        const carriesFile = (e) => Array.from(e.dataTransfer ? e.dataTransfer.types : []).includes('Files')

        const onIconDragOver = (e) => {
            if (!carriesIcon(e) && !carriesFile(e)) return
            e.preventDefault()                     // without this the browser refuses the drop
            e.dataTransfer.dropEffect = 'copy'
        }
        const onIconDrop = (e) => {
            if (carriesFile(e)) {
                e.preventDefault()
                // Both the canvas root and the stage host listen, and on a map scene one sits
                // inside the other — so a single drop bubbled through both and uploaded the
                // picture TWICE, leaving two identical layers stacked on the same spot. The
                // teacher sees one picture and finds two objects in the list.
                e.stopPropagation()
                const file = e.dataTransfer.files[0]
                // Livewire's JS upload API, not a wire:model input: this whole region is wire:ignore,
                // so there is no bound field here to put the file into. Where it lands — a layer on
                // top, or the background — is the server's decision, because only it knows whether
                // the scene already has a backdrop.
                // Reach the component through the DOM rather than a captured id: this script runs
                // inside wire:ignore, and the element it is bound to is always inside the component's
                // own root, so `closest` finds the right one on a page that has several.
                const root = e.currentTarget.closest('[wire\\:id]') || document.getElementById('lesson-canvas-root')?.closest('[wire\\:id]')
                const cmp = root ? window.Livewire.find(root.getAttribute('wire:id')) : null
                if (file && cmp) cmp.upload('droppedImage', file)

                return
            }
            if (!carriesIcon(e)) return
            e.preventDefault()
            window.__placeIcon(Number(e.dataTransfer.getData(ICON_DND_TYPE)), e.clientX, e.clientY)
        }
        for (const el of [document.getElementById('lesson-canvas-root'), host]) {
            if (!el || el.__iconDropBound) continue
            el.__iconDropBound = true
            el.addEventListener('dragover', onIconDragOver)
            el.addEventListener('drop', onIconDrop)
        }

        // Everywhere else in the editor, a dropped file must do NOTHING. The browser's default is to
        // NAVIGATE to the file it was given, which throws the teacher out of the lesson they were
        // editing and loses whatever was on screen — a near-miss on the canvas was enough to do it.
        if (!document.__fileDropGuard) {
            document.__fileDropGuard = true
            for (const type of ['dragover', 'drop']) {
                document.addEventListener(type, (e) => { if (carriesFile(e)) e.preventDefault() })
            }
        }

        let latestLoad = null
        window.Livewire.on('scene:load', function onSceneLoad (e) {
            latestLoad = e
            const p = Array.isArray(e) ? e[0]?.payload : e?.payload
            // The map's code loads with the first map scene, not with the editor; then this load runs again,
            // unless the teacher has moved on to another scene meanwhile.
            if (p?.kind === 'map' && !window.renderLessonMap) {
                window.loadLessonMap().then(() => { if (latestLoad === e) onSceneLoad(e) },
                    (err) => console.error('[lesson-map] lesson-map.js did not load', err))
                return
            }
            // Globe layers only make sense over a map: a slide keeps its background settings alone.
            const view = window.Alpine?.store('view')
            if (view) view.mapScene = !!p && (p.kind === 'map' || p.kind === 'voyage')
            if (!p) { destroy(); wireMapProjectors(); return }

            // Tell the object/layers list what KIND of scene is on stage, so a Route waypoint scene can
            // list its own layers (the Waypoint map + the Gallery overlay) instead of a bare "Background".
            const _vcfg = p.config || {}
            const _gal = _vcfg.gallery || {}
            window.__objScene = {
                sceneId: p.sceneId,   // the copy/paste keys remember which scene an object came from
                kind: p.kind,
                gameType: p.gameType || null,   // a quiz lists its Quiz as an object
                // A split scene draws its figures under the text: the object list can't swap them.
                split: !!(p.split ?? _vcfg.split),
                hasGallery: !!(_gal.title || _gal.story || (_gal.images && _gal.images.length) || (_vcfg.stop_images && _vcfg.stop_images.length)),
                // The Choices layer (config.links / config.ending): a row in the object list when the scene has one.
                choices: (Array.isArray(_vcfg.links) && _vcfg.links.length > 0) || _vcfg.ending === true,
                links: Array.isArray(_vcfg.links) ? _vcfg.links : [],   // the stage's picture of the card (choices-preview.js)
                hud: _vcfg.hud ?? null,   // the team's hearts and silver over the stage (editor-hud.js)
                // The background moves (SceneLoop): its row wears the video glyph.
                loop: !!p.imageLoop,
            }
            try { window.dispatchEvent(new CustomEvent('objscene-changed')) } catch (_) { /* noop */ }

            // The 3s status poll re-fires scene:load for the last selected scene, even while the
            // title screen is up. No map may mount behind the title, so stop here.
            if (window.__stageOnTitle) { destroy(); wireMapProjectors(); return }

            // Voyage tour + image gallery are map-family stage scenes — preview them in the same
            // #lesson-map-preview host, reusing the student player's renderers so the wizard shows
            // exactly what students see. A voyage re-mounts ONLY when the voyage id itself changes;
            // every other edit (leg switch, route-geometry drag/insert, map detail, gallery content)
            // updates the SAME map in place so the world never flashes or jumps back to its fit.
            if (p.kind === 'voyage' || p.kind === 'gallery') {
                currentSceneId = p.sceneId
                const key = stageKey(p)
                const cfg = p.config || {}
                const applyLiveMap = () => {
                    if (p.kind !== 'voyage' || typeof inst.setMapOptions !== 'function') return
                    try { inst.setMapOptions(p.voyage_map, p.leg_labels) } catch (_) {}
                    try { inst.setPaintedFog(p.voyage_fog || []) } catch (_) {}
                    try { inst.setRouteLine(p.route_line) } catch (_) {}
                    try { inst.setView(cfg.view || 'flat') } catch (_) {}
                }
                // SAME voyage still mounted → NEVER re-mount. Apply every change live:
                //  • map detail / fog / route-line / view  → applyLiveMap()
                //  • route GEOMETRY edited (drag / insert / move a waypoint) → setVoyageDef() reshapes
                //    the ship + trail + fog + handles in place at the current camera (no jump, no flash)
                //  • leg changed → playLeg()   • same leg, content changed → refreshArrivalContent()
                // The same voyage, parked since a slide, the map or the title: back on stage, and the leg played on it again.
                const style = p.voyage_map?.style || 'earth'
                if (p.kind === 'voyage' && keptVoyage && inst !== keptVoyage.inst && keptVoyage.voyage === cfg.voyage && keptVoyage.style === style) {
                    destroy(); wireMapProjectors()
                    inst = keptVoyage.inst
                    keptVoyage.inner.style.visibility = ''
                    host.style.display = 'block'
                    host.style.visibility = ''
                    lastVoyageId = cfg.voyage; lastMapStyle = style; lastVoyageDefStr = keptVoyage.def
                    window.__voyageTour = inst
                }
                if (inst && p.kind === 'voyage' && cfg.voyage === lastVoyageId && style === lastMapStyle) {
                    applyLiveMap()
                    const legNow = Number(cfg.leg) || 0
                    const defStr = JSON.stringify(p.voyage_def || null)
                    const defChanged = defStr !== lastVoyageDefStr
                    const legChanged = legNow !== lastLeg
                    const contentChanged = key !== lastKey
                    // Route GEOMETRY edited (drag / insert / move a waypoint) → reshape in place.
                    if (defChanged && typeof inst.setVoyageDef === 'function') {
                        try { inst.setVoyageDef(p.voyage_def, legNow) } catch (_) {}
                    }
                    // The itinerary is a MODE, not a leg. Switching to it on this path used to fall
                    // through to playLeg/refreshArrivalContent, which rebuilt the leg's landfall
                    // handles — so walking overview → waypoint → overview left the amber Destination
                    // X sitting on the whole-trip map. Ask for the mode the scene actually wants.
                    const wantsOverview = !!cfg.overview
                    if (wantsOverview) {
                        try { inst.showOverview({ animate: false }) } catch (_) {}
                    } else if (legChanged || lastOverview) {
                        // `|| lastOverview`: coming back from the itinerary the leg index is often
                        // unchanged, and without this the map would stay zoomed out on the whole trip.
                        try {
                            inst.playLeg(legNow, {
                                intro: !!cfg.intro,
                                stopImages: cfg.stop_images || [],
                                gallery: cfg.gallery || null,
                                hotspot: cfg.hotspot || null,
                                checkpoints: cfg.checkpoints || [],
                            })
                        } catch (_) {}
                    } else if (contentChanged && typeof inst.refreshArrivalContent === 'function') {
                        // Same leg, CONTENT edited (gallery images/text, image fit, dates) → refresh the
                        // pins in place; an open gallery modal is left alone. NOTE: gated on a real change
                        // so the 3s status poll (which re-fires scene:load unchanged) never rebuilds the
                        // HUD — that was yanking handles out from under an in-progress drag.
                        try {
                            inst.refreshArrivalContent({
                                gallery: cfg.gallery || null,
                                stopImages: cfg.stop_images || [],
                                hotspot: cfg.hotspot || null,
                                checkpoints: cfg.checkpoints || [],
                            })
                        } catch (_) {}
                    }
                    lastKey = key; lastLeg = legNow; lastVoyageDefStr = defStr; lastOverview = wantsOverview
                    keepShipsAtSea(p, currentSceneId)
                    wireTextProjector()   // a text pinned on this voyage follows its map
                    showMapArt(p)   // keep the clipart layers in sync (a poll/leg switch may add/move one)
                    return
                }
                // Gallery scene: SAME scene → refresh content in place (title/date/story/fit/images)
                // instead of destroy+rebuild, so an inspector edit never restarts the slideshow / flashes.
                // Nothing changed → just return. A DIFFERENT gallery scene falls through to a fresh mount.
                if (inst && p.kind === 'gallery' && lastGalleryId === p.sceneId) {
                    if (key !== lastKey && typeof inst.setContent === 'function') {
                        try { inst.setContent(p.config || {}) } catch (_) {}
                    }
                    lastKey = key
                    hideMapArt()   // gallery scenes don't carry map clipart
                    return
                }
                destroy(); wireMapProjectors()
                // Another voyage (or its ground changed): the parked one goes for good.
                if (p.kind === 'voyage') dropVoyage()
                lastKey = key
                lastVoyageId = cfg.voyage
                lastMapStyle = style
                lastVoyageDefStr = JSON.stringify(p.voyage_def || null)
                lastLeg = Number(cfg.leg) || 0
                // `cfg`, not `vcfg`: the same scene config, but vcfg is declared further down and
                // reading it here threw before the tour ever mounted.
                lastOverview = !!cfg.overview
                host.style.display = 'block'
                host.style.visibility = ''
                const stageInner = document.createElement('div')
                // Over the kept lesson map (hidden), not below it in the flow.
                stageInner.style.cssText = 'position:absolute; inset:0; width:100%; height:100%'
                host.appendChild(stageInner)
                const vcfg = p.config || {}
                if (p.kind === 'voyage' && window.renderVoyageTour) {
                    inst = window.renderVoyageTour(stageInner, {
                        voyage: vcfg.voyage,
                        def: p.voyage_def || null,
                        view: vcfg.view || 'flat',
                        routeLine: p.route_line || null,
                        preview: true,   // editor: jump straight to the landfall, skip the sail
                        editable: true,  // teacher can edit the gallery title/date/story on the scene
                        mapOptions: p.voyage_map || null,   // hide cities/borders, show place labels
                        legLabels: p.leg_labels || [],
                        paintedFog: p.voyage_fog || [],     // teacher-painted undiscovered regions
                        overviewAnim: vcfg.overview_anim || null,   // itinerary: draw the route on
                        {{-- Read currentSceneId (not the mount-time id) so a no-rebuild leg switch still
                             saves edits against the scene now on screen. --}}
                        onGalleryEdit: (field, value) =>
                            window.Livewire.dispatch('galleryTextChanged', { sceneId: currentSceneId, field, value }),
                        onHotspotMove: (lng, lat) =>
                            window.Livewire.dispatch('voyageHotspotMoved', { sceneId: currentSceneId, lng, lat }),
                        // Drag a leg route point (destination or a bend) → persist that waypoint by index.
                        onEndpointMove: (wpIndex, lng, lat) =>
                            window.Livewire.dispatch('voyageWaypointMoved', { sceneId: currentSceneId, wpIndex, lng, lat }),
                        // The itinerary: drag a stop's number → move that stop's own waypoint.
                        lang: @js($this->lesson->language),   // the lesson's, not the editor's: a Dutch teacher builds English lessons
                        onStopMove: (wpIndex, lng, lat) =>
                            window.Livewire.dispatch('voyageStopMoved', { sceneId: currentSceneId, wpIndex, lng, lat }),
                        // Drop a NEW bend by dragging the route line → insert a waypoint after afterWpIndex.
                        onWaypointInsert: (afterWpIndex, lng, lat) =>
                            window.Livewire.dispatch('voyageWaypointInserted', { sceneId: currentSceneId, afterWpIndex, lng, lat }),
                        // Double-click a bend → drop that waypoint (undoable, like every other route edit).
                        onWaypointRemove: (wpIndex) =>
                            window.Livewire.dispatch('voyageWaypointRemoved', { sceneId: currentSceneId, wpIndex }),
                        // Click the route line: a checkpoint there. Drag a checkpoint: it slides along the route.
                        onCheckpointAdd: (lng, lat) =>
                            window.Livewire.dispatch('voyageCheckpointAdded', { sceneId: currentSceneId, lng, lat }),
                        onCheckpointMove: (id, lng, lat) =>
                            window.Livewire.dispatch('voyageCheckpointMoved', { sceneId: currentSceneId, id, lng, lat }),
                        onCheckpointFocus: (id) =>
                            window.dispatchEvent(new CustomEvent('voyage-obj-focus', { detail: { which: 'checkpoint', id } })),
                        // Restore the open gallery ONCE when arriving via a preview "Edit scene" deep-link.
                        openGalleryOnArrive: window.__openGalleryOnLoad === true,
                    })
                    window.__openGalleryOnLoad = false   // consume — later re-mounts start on the map
                    keepShipsAtSea(p, currentSceneId)
                    window.__mountVoyagePaint && window.__mountVoyagePaint(inst, stageInner, p)
                    if (vcfg.overview) {
                        // The itinerary scene: whole route, every stop, fitted. No leg is sailed.
                        inst.showOverview({ animate: false })
                    } else {
                        inst.playLeg(Number(vcfg.leg) || 0, {
                            intro: !!vcfg.intro,
                            stopImages: vcfg.stop_images || [],
                            gallery: vcfg.gallery || null,
                            hotspot: vcfg.hotspot || null,
                            checkpoints: vcfg.checkpoints || [],
                        })
                    }
                    // Expose the live tour so the zoom-out toggle can reach it from any voyage scene.
                    window.__voyageTour = inst
                    keptVoyage = { inst, inner: stageInner, voyage: vcfg.voyage, style: lastMapStyle, def: lastVoyageDefStr }
                    lastGalleryId = null
                } else if (p.kind === 'gallery' && window.renderGallery) {
                    inst = window.renderGallery(stageInner, vcfg)
                    lastGalleryId = p.sceneId
                } else {
                    console.error('[wizard] voyage/gallery renderer unavailable — is the module loaded?')
                }
                // Pinned texts follow the voyage map too (Bart 11-23: "it doesn't stick to the map").
                // The voyage mounts after the destroy() + wire above, so wire the text layer to it now.
                wireTextProjector()
                // Clipart layers ride ABOVE the voyage map (never on a standalone gallery scene).
                if (p.kind === 'voyage') showMapArt(p); else hideMapArt()
                return
            }

            if (p.kind !== 'map') { destroy(); wireMapProjectors(); return }
            // Layers ride above the map here exactly as they do on a voyage — and as the player
            // already draws them. Called before the in-place early-returns below so a poll or a
            // year/style tweak keeps them on screen; the re-mount path calls it again after
            // destroy(), which clears the overlay.
            currentSceneId = p.sceneId   // the map's callbacks save against the scene now on screen
            showMapArt(p)
            const cfg = p.config || {}
            const year = cfg.year ?? p.year ?? 1600
            // Only the scene-defining bits decide a re-mount. scene:load re-fires constantly (status
            // polling, saves, etc.); re-mounting each time would yank the globe back to its fit and
            // discard the camera the teacher panned. If nothing map-defining changed, keep the live
            // map and just sync the focus markers.
            // (projection is excluded — the Flat/Globe toggle flips it in place via lessonmap:projection,
            //  which keeps the camera; re-mounting for it would reset the view)
            const key = [p.sceneId, cfg.qid || '', year].join('|')
            if (inst && key === lastKey) {
                try { inst.setAnnotations(cfg.annotations || []) } catch (_) {}
                return
            }
            // SAME scene, only the YEAR and/or the linked territory (qid) changed → update the live
            // map in place instead of remounting. Remounting on every year/territory tweak was what
            // made the map blink and jump (a fresh mount re-fits + reloads tiles). setYear() reshapes
            // the period borders in place; setPolity() moves the red highlight — both keep the camera.
            const prev = lastKey ? lastKey.split('|') : null
            if (inst && prev && prev[0] === String(p.sceneId)) {
                lastKey = key
                if (prev[2] !== String(year)) { try { inst.setYear(year) } catch (_) {} }
                if (prev[1] !== String(cfg.qid || '')) { try { inst.setPolity(cfg.qid || null) } catch (_) {} }
                try { inst.setAnnotations(cfg.annotations || []) } catch (_) {}
                return
            }
            // ANOTHER map scene while a map is up: every map scene draws the same chart, so put the new
            // scene on the live map (its year, territory, pins, switches, framing) and keep the chart,
            // its images and its tiles. Rebuilding here refetched all of them on every scene click.
            // Only a lesson map has showScene: a voyage or gallery on stage still falls through and swaps.
            if (keptMap) {
                // A voyage or gallery on stage goes; the map was hidden behind it.
                if (inst && inst !== keptMap) { destroy(); showMapArt(p) }
                // Hidden since a slide, voyage or the title: it opens on this scene's frame, no glide.
                const wasHidden = !inst
                inst = keptMap
                lastKey = key
                host.style.display = 'block'
                host.style.visibility = ''
                keptInner.style.visibility = ''
                try {
                    inst.showScene({
                        jump: wasHidden,
                        qid: cfg.qid || null,
                        fit: cfg.fit || null,
                        year,
                        annotations: cfg.annotations || [],
                        showCities: cfg.show_cities === true,
                        showBorders: cfg.show_borders === true,
                        territory: cfg.territory || null,  // the linked territory's look (map/territory-look.js)
                        timeline: cfg.timeline || null,   // the scene opens at its timeline camera
                    })
                } catch (err) { console.error('[lesson-map] showScene failed', err) }
                wireMapProjectors()
                try { inst.prefetchScene?.(cfg) } catch (_) {}   // its camera move's tiles, before it plays
                return
            }
            destroy()                 // clears lastKey…
            lastKey = key             // …so set it after
            showMapArt(p)             // …and re-mounts the layers destroy() just cleared
            host.style.display = 'block'
            host.style.visibility = ''
            // MapLibre stamps `position:relative` on its container, which would override the host's
            // fixed positioning and collapse it — so mount into a full-size inner child instead.
            const inner = document.createElement('div')
            inner.style.cssText = 'position:absolute; inset:0; width:100%; height:100%'
            host.appendChild(inner)
            if (window.renderLessonMap) {
                inst = window.renderLessonMap(inner, {
                    qid: cfg.qid || null,
                    fit: cfg.fit || null,
                    year,
                    projection: cfg.projection || 'mercator',
                    showCities: cfg.show_cities === true,
                    showBorders: cfg.show_borders === true,
                    territory: cfg.territory || null,
                    interactive: true,
                    annotations: cfg.annotations || [],
                    timeline: cfg.timeline || null,   // the scene opens at its timeline camera, not the pins' close-up
                    editable: true,
                    // currentSceneId, not p.sceneId: the same map stays up across map scenes (showScene).
                    onAnnotationsChange: (a) => window.Livewire.dispatch('annotationsChanged', { sceneId: currentSceneId, annotations: a }),
                    // Click a polity on the map → link it as this block's territory (hover shows its name).
                    onPolityClick: (t) => window.Livewire.dispatch('mapTerritoryClicked', { sceneId: currentSceneId, qid: t.qid, name: t.name }),
                })
                keptMap = inst
                keptInner = inner
                wireMapProjectors()
                try { inst.prefetchScene?.(cfg) } catch (_) {}   // its camera move's tiles, before it plays
            } else {
                // lesson-map.js failed to load — surface it instead of silently leaving an empty host,
                // which reveals the 3D canvas (narration art) behind and reads as "the map didn't open".
                console.error('[lesson-map] renderLessonMap unavailable — lesson-map.js did not load')
            }
        })

        // Inspector "+ Add focus city" button → put the map into drop-a-pin mode.
        window.addEventListener('lessonmap:add-focus', () => inst && inst.beginAddFocus())

        // Inspector VIEW toggle (Flat 2D / Globe 3D) → flip the live preview projection immediately.
        window.addEventListener('lessonmap:projection', (e) => inst && inst.setProjection(e.detail.type))
        // The two atlas switches flip the live preview in place (no re-mount, the camera stays).
        window.Livewire.on('mapDetailChanged', ({ key, value }) => {
            if (!inst) return
            inst.setLayerToggles(key === 'show_cities' ? { cities: !!value } : { borders: !!value })
        })
        // The territory's look (border, fill) from the inspector, applied in place like the switches.
        window.Livewire.on('territoryLookChanged', ({ look }) => { if (inst?.setTerritoryLook) inst.setTerritoryLook(look) })


        // Focus-city rename/remove saved server-side → push fresh annotations so marker labels update live.
        window.Livewire.on('focusAnnotationsRefresh', (e) => {
            const p = Array.isArray(e) ? e[0] : e
            if (inst) inst.setAnnotations(p.annotations || [])
        })

        // ── Teacher text annotations ([T] tool) ────────────────────────────
        let textLayer = null
        let textSceneId = null
        let lastAppliedTexts = null
        // A just-added box/panel lives client-side for a beat before the save round-trips.
        // The 3s status poll can re-fire scene:load with STALE server texts in that window —
        // ignore it briefly so a fresh add (which has no focus to guard it) isn't wiped.
        let localDirtyUntil = 0
        const ensureTextLayer = () => {
            if (textLayer) return textLayer
            const layerHost = document.getElementById('lesson-text-overlay')
            if (!layerHost || !window.LessonScene?.TextOverlayLayer) return null
            textLayer = new window.LessonScene.TextOverlayLayer(layerHost, {
                editable: true,
                onChange: (texts, selectedTextId) => {
                    lastAppliedTexts = JSON.stringify(texts)
                    localDirtyUntil = Date.now() + 2500
                    // sceneId may still be null before the first scene:load — the server
                    // falls back to the currently selected scene in that case.
                    window.Livewire.dispatch('sceneTextsChanged', { sceneId: textSceneId ?? null, texts, selectedTextId })
                    // The timeline lists the scene's OBJECTS, so adding or removing a text layer
                    // changes its rows. Same event the object list uses.
                    announceObjects()
                },
            })
            window.__lessonTextLayer = textLayer
            // The overlay mounts LAZILY, long after the timeline's init() has already asked what is
            // on the scene and been told nothing. Nobody dispatched this event — it was listened
            // for in two places and fired by none — so the Timeline tab read "Nothing on this scene
            // can be animated yet" with a Title sitting on the canvas. Say so the moment there is
            // something to say.
            announceObjects()
            wireMapProjectors()   // a map block may already be live — pin labels to it now
            return textLayer
        }
        /** Tell every panel that lists the scene's objects to look again. */
        function announceObjects () {
            try { window.dispatchEvent(new CustomEvent('scene-objects-changed')) } catch (_) { /* noop */ }
        }

        window.Livewire.on('scene:text-updated', (e) => {
            const payload = Array.isArray(e) ? e[0] : e
            if (!payload || payload.sceneId !== textSceneId) return
            const layer = ensureTextLayer()
            layer?.patch?.(payload.textId, payload.text)
            if (layer) lastAppliedTexts = JSON.stringify(layer._texts)
        })
        window.Livewire.on('scene:text-removed', (e) => {
            const payload = Array.isArray(e) ? e[0] : e
            if (!payload || payload.sceneId !== textSceneId) return
            const layer = ensureTextLayer()
            layer?.remove?.(payload.textId)
            if (layer) lastAppliedTexts = JSON.stringify(layer._texts)
        })
        window.Livewire.on('scene:load', (e) => {
            const p = Array.isArray(e) ? e[0]?.payload : e?.payload
            if (!p) return
            const layer = ensureTextLayer()
            if (!layer) return
            const incoming = JSON.stringify(p.texts || [])
            const layerHost = document.getElementById('lesson-text-overlay')
            // scene:load re-fires every status poll — never nuke a box mid-typing, skip
            // no-op re-renders of the same content, and hold off on stale polls right after
            // a local add (until the save round-trips back).
            const sameScene = p.sceneId === textSceneId
            if (sameScene && (incoming === lastAppliedTexts || layerHost?.contains(document.activeElement) || Date.now() < localDirtyUntil)) return
            textSceneId = p.sceneId
            lastAppliedTexts = incoming
            layer.setTexts(p.texts || [])
        })
        window.addEventListener('lesson:add-text', () => ensureTextLayer()?.addText())
        window.addEventListener('lesson:add-rect', (e) => ensureTextLayer()?.addRect(e.detail?.side || 'left'))

        // Eager init: the initial scene:load (dispatched during Livewire hydration) can fire
        // BEFORE this boot registers its listener on slow devices/headless browsers — then the
        // text layer never exists and scene 1's saved text boxes don't render until the teacher
        // clicks away and back. Seed scene 1 from the bootstrap JSON. Retries because the Vite
        // bundle (window.LessonScene) also races this script on slow loads — ensureTextLayer()
        // returns null until it lands. The guard on textSceneId keeps a scene:load that DID
        // arrive first authoritative.
        let eagerTries = 0
        const eagerSeed = () => {
            const layer = ensureTextLayer()
            if (!layer) { if (++eagerTries < 60) setTimeout(eagerSeed, 500); return }
            if (textSceneId !== null) return   // a real scene:load already seeded — done
            try {
                const scenes = JSON.parse(document.getElementById('step3-scenes-data')?.textContent || '[]')
                const first = scenes[0]
                if (first) {
                    textSceneId = first.id
                    lastAppliedTexts = JSON.stringify(first.config?.texts || [])
                    layer.setTexts(first.config?.texts || [])
                }
            } catch (e) { /* malformed bootstrap JSON — scene:load will still seed on next poll */ }
        }
        eagerSeed()
    }
    // Livewire defers stacked scripts, so `livewire:initialized` has often ALREADY fired by the time
    // this runs — boot immediately in that case; otherwise wait for the event. (Same footgun the
    // timeline Sortable hit: a bare addEventListener never fired, so the scene:load handler never
    // registered and selecting/adding a map block did nothing.)
    if (window.Livewire) boot()
    else document.addEventListener('livewire:initialized', boot)
    })()
    </script>
    @endpush
    {{-- FIXED Format panel (was a draggable/dockable floating inspector — teachers lost it or
         dragged it over the canvas). Always pinned to the right edge below the app header;
         visibility is toggled by the toolbar "Format" button. Game/quiz scenes get a WIDE
         workspace (managing 5+ questions in a 24rem sidebar was unusable). --}}
    @php $inspectorSceneModel = $this->selectedSceneModel; @endphp
    <aside x-cloak
           x-ref="inspectorPanel"
           x-show="inspectorOpen"
           x-on:inspector-toggle.window="toggleInspector()"
           x-on:inspector-open.window="inspectorOpen = true"
           x-on:inspector-open-settings.window="inspectorOpen = true"
           {{-- Broadcast open-state + active tab to the toolbar (sibling scope, wire:ignore) so
                its Format/Settings buttons can render an open state. Re-runs when inspectorOpen
                flips AND when a Livewire morph rewrites the literal panelView below. --}}
           x-effect="window.dispatchEvent(new CustomEvent('inspector-state', { detail: { open: inspectorOpen, view: '{{ $panelView }}' } }))"
           {{-- The x-effect's FIRST broadcast fires before the toolbar's listener exists (and
                inspectorOpen never changes afterward, so it never re-fires) — the toolbar then never
                learned the panel was open. Re-broadcast on $nextTick (listener now ready) and answer
                an explicit request, so fmtOpen syncs no matter which scope inits first. --}}
           x-init="$nextTick(() => window.dispatchEvent(new CustomEvent('inspector-state', { detail: { open: inspectorOpen, view: '{{ $panelView }}' } })))"
           x-on:inspector-state-request.window="window.dispatchEvent(new CustomEvent('inspector-state', { detail: { open: inspectorOpen, view: '{{ $panelView }}' } }))"
           style="right:0; left:auto; top:64px; bottom:0;"
           data-resizable-drawer
           class="card card-compact lp-panel-host fixed z-50 rounded-none
                  {{-- 19.375rem is the Figma panel's 310px. The old 16rem was narrow enough that a
                       row label and its control competed for the same space, which is where the
                       three different label widths came from. --}}
                  {{ $inspectorSceneModel?->kind === 'game' ? 'w-[min(48rem,calc(100vw-1rem))]' : 'w-[min(19.375rem,calc(100vw-1rem))]' }}">
        <div class="lp-panel-surface" aria-hidden="true"></div>
        {{-- Drag the left edge to resize the drawer; double-click it for the default width again.
             The width lives on <html> (--inspector-w, remembered per browser), not on this aside:
             every Livewire morph rewrites the aside's own style attribute. The stage follows by
             itself (the --work-right sync measures the aside). The events are wired in the script
             below. --}}
        <x-ui.resize-handle axis="x" id="inspector-resize" class="absolute inset-y-0 -left-1 z-20"
                            label="{{ __('Resize the inspector') }}" />
    @push('scripts')
    <script>
    (() => {
        const KEY = 'wizard.inspector.w';
        const MIN_W = 280;
        const rootEl = document.documentElement;
        const clamp = (w) => Math.round(Math.min(Math.max(w, MIN_W), window.innerWidth * 0.75));
        const set = (w) => {
            if (w === null) { rootEl.style.removeProperty('--inspector-w'); delete rootEl.dataset.inspectorW; return; }
            rootEl.style.setProperty('--inspector-w', w + 'px'); rootEl.dataset.inspectorW = '';
        };
        const remember = (w) => {
            try { if (w === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(w)); } catch (_) {}
        };
        // The inspector is anchored to the window's right edge, so its width is the pointer's distance from it.
        // app.js (a module) defines onResize, and an inline script can run before it: wait for it.
        const register = () => window.onResize('inspector-resize', {
            drag: (d) => { const w = clamp(window.innerWidth - d.pos); set(w); remember(w); },
            step: (d) => {
                const aside = document.getElementById('inspector-resize')?.parentElement;
                const w = clamp((aside?.getBoundingClientRect().width ?? MIN_W) - d.dir * (d.big ? 32 : 12));
                set(w); remember(w);
            },
            reset: () => { set(null); remember(null); },
        });
        window.onResize ? register() : document.addEventListener('DOMContentLoaded', register);
        // Restore the width remembered in this browser.
        try { const w = Number(localStorage.getItem(KEY)) || null; if (w) set(w); } catch (_) {}
    })();
    </script>
    @endpush
        <div class="lp-panel-content">
        {{-- One panel, two subjects: what is selected on the stage, or the lesson as a whole.
             These tabs replaced the toolbar's separate Format and Settings buttons. Selecting
             anything on the stage switches back to Selection by itself (panelView 'scene'). --}}
        {{-- One full-width bar, no tray padding or border around it (Bart 11-15). --}}
        <div x-show="inspectorOpen" x-ref="inspectorTabs" class="flex shrink-0 border-b border-panel-hairline">
            <x-ui.segmented name="inspector-subject" class="tabs-sm w-full rounded-none! border-0! p-0!" tab-class="flex-1 h-11! rounded-none!"
                            :value="$panelView === 'settings' ? 'settings' : 'scene'"
                            :options="[['scene', __('Selection')], ['settings', __('Lesson')]]"
                            on-change="$event.target.value === 'settings' ? $wire.openSettings() : $wire.openFormat().then(() => { const at = window.__stage25d?.selection; if (at !== null && at !== undefined) $wire.selectInspectorTarget('s25_layer-' + at) })" />
        </div>
        <div x-show="inspectorOpen"
             x-transition.opacity.duration.150ms
             {{-- overflow-x-hidden, not the default `auto`: anything a shade too wide for the panel
                  (a long select, the easing curves at a narrow width) gave the body a sideways
                  scroll, and once it had scrolled a few pixels every label lost its first letter —
                  "Transition" read as "RANSITION". Nothing in an inspector wants sideways scroll. --}}
             class="card-body overflow-y-auto overflow-x-hidden p-4"
             :style="inspectorBodyStyle()">
            @if ($panelView === 'problems')
            {{-- The lesson's problems (LessonProblems), opened from the header's warning count. --}}
            <x-lesson.problems-panel :problems="$this->problems" :plan="$this->fixPlan()" :scenes="$this->scenes" />
            @elseif ($this->titleSelected && $panelView === 'scene')
            {{-- The pinned title screen's Format: its picture, where the title sits, the QR code. --}}
            <x-lesson.title-screen-inspector :lesson="$lesson" />
            @elseif ($activeTextId && ($activeText = $this->activeText))
            {{-- Text and backing-panel controls live in Format, never over the canvas object. --}}
            @if (($activeText['kind'] ?? null) === 'rect')
                <x-lesson.backing-panel-inspector :panel="$activeText" :images="$this->backingPanelImages" />
            @else
                <x-lesson.scene-text-inspector :text="$activeText" :scene="$this->selectedSceneModel" />
            @endif
            @elseif ($activeBalloonId && ($activeBalloon = $this->activeBalloon))
            {{-- A speech or thought balloon: its words, its type, who it points at. --}}
            <x-lesson.balloon-inspector :balloon="$activeBalloon" :speakers="$this->balloonSpeakers()" />
            @elseif ($activeLayerId && ($al = $this->activeLayer))
            {{-- A clipart layer is selected → its settings take over the inspector.
                 Format is what the layer LOOKS like; Animate is how it arrives. Alpine-local so
                 switching tabs never costs a round trip; keyed per layer so selecting a different
                 one starts on Format rather than inheriting the last layer's tab. --}}
            {{-- Figma order (settings-Maps-panel): title, then the tab row, then the sections. The
                 title bleeds to the panel edges; the tab row sits in the content width. --}}
            <div x-data="{ tab: 'format' }" wire:key="layer-tabs-{{ $al['asset_id'] ?? 0 }}">
                <x-lesson.layer-panel-title :layer="$al" class="-mx-4 -mt-4" />

                <x-ui.panel-tabs class="mb-1" name="layer-tabs-{{ $al['asset_id'] ?? 0 }}"
                                 :tabs="[['format', __('Format'), \App\Support\TabIcons::FORMAT], ['mask', __('Mask'), \App\Support\TabIcons::MASK], ['animate', __('Motion'), \App\Support\TabIcons::MOTION]]">
                    <x-slot:breadcrumb>
                        {{-- Back to the scene's own settings. Also clears the canvas ring and the
                             JS dedupe guard, or the layer stays visibly selected with nothing
                             selected. --}}
                        <x-ui.panel-breadcrumb :label="__('Scene')"
                                               wire:click="clearActiveLayer"
                                               x-on:click="window.__selectLayer?.(null); window.__clearLayerGuard?.()" />
                    </x-slot:breadcrumb>
                </x-ui.panel-tabs>

                <div x-show="tab === 'format'">
                    <x-lesson.settings-map-panel :layer="$al" :scene="$this->selectedSceneModel" />
                </div>
                {{-- Mask: the picture painted on paper or straight. Unset follows the layer's kind
                     (ArtworkOverlay layerEdge): a whole picture is painted, a cut-out keeps its outline. --}}
                <div x-show="tab === 'mask'" x-cloak>
                    @php $alEdge = in_array($al['edge'] ?? null, ['painted', 'straight'], true) ? $al['edge'] : (($al['kind'] ?? 'cover') === 'cover' ? 'painted' : 'straight'); @endphp
                    <x-lesson.paper-edge-control :value="$alEdge" name="layer-edge-{{ $al['asset_id'] ?? 0 }}"
                        on-change="window.__setLayerProp?.({{ (int) ($al['asset_id'] ?? 0) }}, 'edge', $event.target.value); $wire.updateArtworkLayer({{ (int) ($al['asset_id'] ?? 0) }}, 'edge', $event.target.value)" />
                    <x-lesson.layer-crop-control :layer="$al" />
                </div>
                <div x-show="tab === 'animate'" x-cloak class="pt-3">
                    <x-lesson.animate-inspector mode="layer" :layer="$al" :scene="$this->selectedSceneModel" />
                    <div class="mt-3">
                        <x-lesson.layer-motion-panel :layer="$al" :scene="$this->selectedSceneModel" />
                    </div>
                </div>
            </div>
            @elseif ($activeArtGroupId)
            {{-- A group of pictures: its name, place, size, angle, fade and pivot, keyed like a picture's (art-groups.js). --}}
            <x-lesson.art-group-inspector :group-id="$activeArtGroupId" wire:key="art-group-inspector-{{ $activeArtGroupId }}" />
            @elseif ($activeDioramaId)
            {{-- A diorama item: where it stands (X, Z on its floor), keyed like the timeline rows. --}}
            <x-lesson.diorama-item-inspector :item-id="$activeDioramaId" wire:key="dio-inspector-{{ $activeDioramaId }}" />
            @elseif ($activeStage25dLayer)
            {{-- A stage25d layer: its picture, place and motion (live off window.__stage25d). --}}
            <x-lesson.stage25d-inspector :layer-id="$activeStage25dLayer" wire:key="s25-inspector-{{ $activeStage25dLayer }}" />
            @elseif ($panelView === 'scene')
            @php $sceneModel = $this->selectedSceneModel; @endphp
            @if ($sceneModel)
                {{-- Key the inspector by scene id. The inspector partials seed their Alpine x-data
                     (view tabs, blur/opacity sliders, slideshow mode, colour) ONCE from $scene;
                     without a per-scene key, Livewire's morph preserves the previous scene's Alpine
                     state on switch, so sliders/tabs show — and can persist — the wrong scene's
                     values. A changing key forces Alpine to reinitialise from the new scene. --}}
                <div wire:key="scene-inspector-{{ $sceneModel->id }}" x-data="{ tab: 'format' }" class="space-y-3">
                @foreach ($this->problemsByScene[$sceneModel->id] ?? [] as $problem)
                    <x-lesson.scene-problem-row :problem="$problem" :scene="$sceneModel" />
                @endforeach
                {{-- Same two tabs as a layer, for the same reason: what the scene looks like, and
                     how it arrives. Every scene kind gets Animate — a map or a gallery replaces the
                     scene before it just as a narration scene does. --}}
                {{-- Same tab row as a selected layer gets. The two panels sat side by side with
                     different tab treatments, and a tab is a tab wherever it appears. --}}
                {{-- Mask only where the scene shows a picture of its own (the painted paper edge, paper-edge.js). --}}
                @php $sceneMaskable = ($sceneModel->image_path || ! empty($sceneModel->shots)) && ! in_array($sceneModel->kind, ['map', 'game', 'voyage', 'gallery', 'video', 'stage25d'], true); @endphp
                <x-ui.panel-tabs name="scene-tabs-{{ $sceneModel->id }}"
                                 :tabs="array_values(array_filter([['format', __('Format'), \App\Support\TabIcons::FORMAT], $sceneMaskable ? ['mask', __('Mask'), \App\Support\TabIcons::MASK] : null, ['animate', __('Motion'), \App\Support\TabIcons::MOTION], ['music', __('Music'), \App\Support\TabIcons::MUSIC]]))" />

                @if ($sceneMaskable)
                    <div x-show="tab === 'mask'" x-cloak>
                        <x-lesson.paper-edge-control :value="($sceneModel->config['paper_edge'] ?? true) === false ? 'straight' : 'painted'"
                            name="scene-edge-{{ $sceneModel->id }}"
                            on-change="$wire.call('setPaperEdge', $event.target.value === 'painted')" />
                        {{-- The edge's shape: Bart's book mask, or one of three watercolour blots. --}}
                        @php $paperMask = in_array($sceneModel->config['paper_mask'] ?? null, \App\Livewire\Wizard\Step3SceneConfigurator::PAPER_MASKS, true) ? $sceneModel->config['paper_mask'] : 'book'; @endphp
                        <div class="mt-3 space-y-1" data-paper-mask-control>
                            <span class="block text-2xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Shape') }}</span>
                            <div class="grid grid-cols-4 gap-1.5">
                                @foreach (\App\Livewire\Wizard\Step3SceneConfigurator::PAPER_MASKS as $mk)
                                    @php $file = $mk === 'book' ? 'edge-mask.webp' : "edge-mask-{$mk}.webp"; @endphp
                                    <button type="button" wire:click="setPaperMask('{{ $mk }}')" aria-pressed="{{ $paperMask === $mk ? 'true' : 'false' }}"
                                            aria-label="{{ $mk === 'book' ? __('Book') : __('Watercolour :n', ['n' => $loop->index]) }}"
                                            class="h-11 rounded border p-1 {{ $paperMask === $mk ? 'border-primary ring-1 ring-primary' : 'border-panel-border' }}">
                                        <span class="block h-full w-full bg-base-content/80"
                                              style="-webkit-mask: url('/images/paper/{{ $file }}') center / 100% 100% no-repeat; mask: url('/images/paper/{{ $file }}') center / 100% 100% no-repeat;"></span>
                                    </button>
                                @endforeach
                            </div>
                        </div>

                        {{-- The colour the picture fades into: paper unless the teacher picks one. --}}
                        @php $paperHex = preg_match('/^#[0-9a-f]{6}$/i', (string) ($sceneModel->config['paper_color'] ?? '')) ? $sceneModel->config['paper_color'] : null; @endphp
                        <div class="mt-3 space-y-1" data-paper-color-control>
                            <span class="block text-2xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Background') }}</span>
                            <div class="flex items-center gap-2">
                                <input type="color" value="{{ $paperHex ?? '#f6f1e7' }}" aria-label="{{ __('Background colour') }}"
                                       wire:change="setPaperColor($event.target.value)"
                                       class="h-8 w-11 cursor-pointer rounded border border-panel-border bg-transparent p-0.5" />
                                @if ($paperHex)
                                    <button type="button" class="btn btn-ghost btn-sm h-8 min-h-8" wire:click="setPaperColor(null)">{{ __('Paper') }}</button>
                                @else
                                    <span class="text-prose text-panel-hint">{{ __('Paper') }}</span>
                                @endif
                            </div>
                        </div>
                    </div>
                @endif

                {{-- Music under this scene. wire:ignore: the 3 s poll would re-render the child and drop a value being typed; it saves and re-renders itself. --}}
                @unless (auth()->user()?->isGuestDemo())
                    <div x-show="tab === 'music'" x-cloak wire:ignore>
                        <livewire:wizard.scene-music :scene="$sceneModel" :key="'music-'.$sceneModel->id" />
                    </div>
                @endunless

                <div x-show="tab === 'animate'" x-cloak>
                    @if ($sceneModel->kind === 'map')
                        {{-- The Map block is what is selected here, so its Motion tab holds the map's own presets
                             (Bart 11-24: "presets about the selection ... not about the scene animations"). How the
                             scene replaces the one before it folds away underneath. --}}
                        <x-lesson.map-motion-presets :scene="$sceneModel" />
                        <details class="mt-4 border-t border-panel-border pt-3" data-scene-transition>
                            <summary class="cursor-pointer text-xs font-semibold uppercase tracking-wide text-panel-label">{{ __('Scene transition') }}</summary>
                            <div class="pt-2">
                                <x-lesson.animate-inspector mode="scene" :scene="$sceneModel" :active-panel="$this->activePanel" />
                            </div>
                        </details>
                    @else
                        <x-lesson.animate-inspector mode="scene" :scene="$sceneModel" :active-panel="$this->activePanel" />
                    @endif
                </div>

                <div x-show="tab === 'format'">
                @if ($sceneModel->kind === 'map')
                    <x-lesson.scene-inspector-map :scene="$sceneModel"
                                                 :territory-results="$this->territoryResults"
                                                 :territory-query="$territoryQuery"
                                                 :city-results="$this->cityResults"
                                                 :city-query="$cityQuery" />
                @elseif ($sceneModel->kind === 'game')
                    <x-lesson.scene-inspector-game :scene="$sceneModel" :games="$this->games"
                                                  :quiz-draft="$quizDraft" :quiz-errors="$quizErrors" :quiz-saved="$quizSaved"
                                                  :quiz-difficulty="$this->quizDifficulty()" :quiz-scope="$this->quizScope()"
                                                  :quiz-shuffle="$this->quizShuffle()"
                                                  :team-draft="$teamDraft" :team-is-default="$this->teamGameIsDefault()"
                                                  :predict-draft="$predictDraft" />
                @elseif ($sceneModel->kind === 'voyage')
                    <x-lesson.scene-inspector-voyage :scene="$sceneModel" :voyage-def="$this->voyageDef()" :route-line="$this->routeLine()" :voyage-map="$this->voyageMap()" :voyage-fog="$this->voyageFog()" :voyage-view="$this->voyageView()" :transports="$this->transports()" :stops="$this->voyageStops()" :fillable-stops="$this->fillableStops()" />
                @elseif ($sceneModel->kind === 'gallery')
                    <x-lesson.scene-inspector-gallery :scene="$sceneModel" />
                @elseif ($sceneModel->kind === 'video')
                    <x-lesson.scene-inspector-video :scene="$sceneModel" />
                @elseif ($sceneModel->kind === 'stage25d')
                    {{-- A 3D World: its own view and look settings, then the same scene details (script, caption) as any narrated scene. --}}
                    <x-lesson.stage25d-inspector :scene="$sceneModel" wire:key="s25-scene-{{ $sceneModel->id }}" />
                    <x-lesson.scene-inspector-narration :scene="$sceneModel" :active-panel="$this->activePanel" :show-view="false" />
                @else
                    <x-lesson.scene-inspector-narration :scene="$sceneModel" :active-panel="$this->activePanel" />
                    <x-lesson.scene-inspector-moment :draft="$momentDraft" :is-default="$this->momentIsDefault()" :layers="$this->momentLayers()" />
                @endif

                @if ($sceneModel->takesTeacherEstimate())
                    <x-lesson.scene-estimate :scene="$sceneModel" />
                @endif

                {{-- Story-game: branch OPTION scenes get the "Game effects" editor. --}}
                {{-- An old Decision point (three scenes): one click makes it the Choices layer on its question scene. --}}
                @if ($sceneModel->kind !== 'game' && $sceneModel->branch_group !== null)
                    <div data-convert-decision class="mt-4 flex h-8 items-center justify-between border-t border-base-content/10 pt-3">
                        <h4 class="lp-card-label text-panel-label">{{ __('Decision point') }}</h4>
                        <button type="button" class="btn btn-ghost btn-sm text-panel-link"
                                wire:click="convertDecisionToChoices({{ $sceneModel->id }})">
                            <span class="h-4 w-4" x-html="window.__objIcons?.choices"></span> {{ __('Make it choices') }}
                        </button>
                    </div>
                @endif

                @if ($this->showsGameEffectsPanel($sceneModel))
                    <x-lesson.scene-inspector-story-effects :scene="$sceneModel" :meters="$this->storyMeters()" />
                @endif

                {{-- Twine-style choices: buttons at the end of the scene that jump to any scene. Not on a quiz or
                     game (those resume on their own) nor inside a Decision point (its options already branch). --}}
                @if ($sceneModel->kind !== 'game' && $sceneModel->branch_role === null)
                    <x-lesson.scene-links-inspector :scene="$sceneModel" :targets="$this->sceneLinkTargets()" />
                @endif
                </div>{{-- /format tab --}}
                </div>{{-- /scene-inspector-{{ $sceneModel->id }} --}}
            @else
                <p class="text-sm text-panel-hint">{{ __('No scene selected.') }}</p>
            @endif

            @else
            {{-- ══ SETTINGS view — lesson-global Story + class meters + Background Music ══════ --}}
            <x-lesson.scene-length-setting :lesson="$lesson" />
            <x-lesson.lesson-type-labels-setting :lesson="$lesson" />
            {{-- Class meters (story_game, lesson-level) — a lesson-wide setting, so it lives in
                 Settings, not the per-scene Format panel. --}}
            @if ($this->showsMetersPanel())
                <div class="mb-6">
                    <x-lesson.story-meters-panel :meters-draft="$metersDraft" />
                </div>
            @elseif ($lesson->hasChoices())
                <div class="mb-6">
                    <x-lesson.story-meters-add />
                </div>
            @endif

            {{-- Hidden from a landing-page demo guest: LessonWizard::clampForGuestDemo() pins them
                 to steps 4-5, so this would silently land them back on the screen they were already
                 looking at. A button that appears to do nothing is worse than no button. --}}
            @unless (auth()->user()?->isGuestDemo())
            <div class="space-y-1.5">
                <span class="text-2xs uppercase tracking-widest text-panel-hint">{{ __('Story') }}</span>
                <p class="text-xs text-panel-hint">{{ __('The narrative arc and framework this lesson is built on.') }}</p>
                <a href="{{ route('teacher.lessons.wizard', ['lesson' => $lesson->id, 'step' => 2]) }}" wire:navigate
                   class="btn btn-sm btn-outline mt-1 border-slate-600 text-slate-200 hover:border-primary hover:text-primary">
                    {{ __('Edit story') }}
                </a>
            </div>
            @endunless

            {{-- SUBTITLES — whether the lesson starts with the narration written along the bottom.
                 A class that needs captions should have them from the first scene, not after
                 someone finds the button; students can still toggle them while it plays. --}}
            <div class="mt-6 border-t border-slate-700/50 pt-4">
                <label class="flex items-center justify-between gap-3">
                    <span>
                        <span class="text-2xs uppercase tracking-widest text-panel-hint">{{ __('Subtitles') }}</span>
                        <span class="mt-0.5 block text-xs text-panel-hint">{{ __('Show the narration as text while it plays.') }}</span>
                    </span>
                    <input type="checkbox" @checked($lesson->subtitles)
                           wire:change="setSubtitles($event.target.checked)"
                           class="toggle toggle-sm shrink-0" />
                </label>
                {{-- Subtitles in other languages: made ahead of class, every line correctable.
                     wire:ignore: this component's 3s poll re-rendered the child and threw away the
                     chosen language (and a line being typed); the child updates itself. --}}
                @unless (auth()->user()?->isGuestDemo())
                    <div class="mt-4" wire:ignore>
                        <livewire:wizard.caption-translations :lesson="$lesson" :key="'captions-'.$lesson->id" />
                    </div>
                @endunless
            </div>

            {{-- CURRICULUM: kerndoelen, tijdvakken, kenmerkende aspecten and Canon windows this lesson
                 covers (Bart, 2026-10-17). wire:ignore for the same reason as the captions above. --}}
            @unless (auth()->user()?->isGuestDemo())
                <div class="mt-6 border-t border-slate-700/50 pt-4" wire:ignore>
                    <livewire:wizard.curriculum-picker :lesson="$lesson" :key="'curriculum-'.$lesson->id" />
                </div>
            @endunless

            {{-- POSTER — the lesson's cover image (Bart, 2026-09-29): Auto (the first picture the lesson
                 has) | Scene (one scene's picture) | Image (an upload). Never a stand-in portrait:
                 no picture yet shows as an empty tile. --}}
            @php
                $sceneOptions = $this->lesson->scenePosterOptions();
                $override = $this->lesson->posterOverrideUrl();
                $autoPick = $this->lesson->posterCandidates()[0]['url'] ?? null;
                $posterMode = $override === null ? 'auto'
                    : (collect($sceneOptions)->contains('url', $override) ? 'scene' : 'image');
                $posterShown = $override ?? $autoPick;
            @endphp
            <div class="mt-6 pt-4 border-t border-slate-700/50" x-data="{ mode: @js($posterMode) }">
                <span class="mb-2 block text-2xs uppercase tracking-widest text-panel-hint">{{ __('Poster') }}</span>
                <x-ui.segmented panel name="poster-mode" model="mode"
                                :options="[['auto', __('Auto')], ['scene', __('Scene')], ['image', __('Image')]]"
                                on-change="$event.target.value === 'auto' && $wire.call('resetPoster')" />
                <div class="mt-3 flex gap-3">
                    @if ($posterShown)
                        <img src="{{ $posterShown }}" alt="{{ __('Lesson poster') }}"
                             class="h-24 w-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-600" />
                    @else
                        <div class="h-24 w-16 shrink-0 rounded-lg border border-dashed border-slate-600" aria-label="{{ __('No poster yet') }}"></div>
                    @endif

                    {{-- Scene: one picture per scene --}}
                    <div x-show="mode === 'scene'" x-cloak class="grid grid-cols-4 content-start gap-1.5">
                        @forelse ($sceneOptions as $option)
                            <button type="button" wire:click="selectPoster(@js($option['url']))" data-tooltip="{{ $option['label'] }}"
                                    @class([
                                        'aspect-square overflow-hidden rounded ring-1 transition',
                                        'ring-primary' => $override === $option['url'],
                                        'ring-slate-700 hover:ring-slate-400' => $override !== $option['url'],
                                    ])>
                                <img src="{{ $option['url'] }}" alt="{{ $option['label'] }}" class="h-full w-full object-cover" onerror="this.closest('button').style.display='none'" />
                            </button>
                        @empty
                            <p class="col-span-4 self-center text-prose text-panel-hint">{{ __('No scene has a picture yet.') }}</p>
                        @endforelse
                    </div>

                    {{-- Image: upload one --}}
                    <div x-show="mode === 'image'" x-cloak class="flex flex-col justify-center gap-1.5">
                        <label class="btn btn-sm">
                            <span wire:loading.remove wire:target="posterUpload">{{ __('Upload image') }}</span>
                            <span wire:loading wire:target="posterUpload">{{ __('Uploading…') }}</span>
                            <input type="file" accept="image/*" wire:model="posterUpload" class="hidden" />
                        </label>
                        @error('posterUpload') <p class="text-prose text-error">{{ $message }}</p> @enderror
                    </div>
                </div>
            </div>

            {{-- BACKGROUND MUSIC — a quiet bed under the narration. One switch, not a picker: there
                 is one soundtrack, and the player shuffles and crossfades it by itself. Off unless
                 the teacher asks for it, because music under a voice on a classroom speaker makes
                 the narration harder to follow. Students can still mute it with everything else. --}}
            {{-- Its own foldable section (bart, 11-21), open by default and remembered per teacher. --}}
            <x-ui.settings-section :title="__('Music')" name="lesson-music" :open="true" class="-mx-4 mt-6 w-auto! pt-2" data-lesson-music-section>
                <label class="flex items-center justify-between gap-3">
                    <span>
                        <span class="text-2xs uppercase tracking-widest text-panel-hint">{{ __('Background music') }}</span>
                        <span class="mt-0.5 block text-xs text-panel-hint">{{ __('Play a quiet music bed under the narration.') }}</span>
                    </span>
                    <input type="checkbox" @checked($lesson->background_music)
                           wire:change="setBackgroundMusic($event.target.checked)"
                           class="toggle toggle-sm shrink-0" />
                </label>
                @unless (auth()->user()?->isGuestDemo())
                    <div class="mt-4" wire:ignore>
                        <livewire:wizard.lesson-music :lesson="$lesson" :key="'lesson-music-'.$lesson->id" />
                    </div>
                @endunless
            </x-ui.settings-section>

            {{-- STORY TO VIDEO (bart, 2026-11-23): character sheets, empty places, then one clip per narration beat,
                 made through ElevenLabs from the approved script, each step checked before the next. --}}
            @unless (auth()->user()?->isGuestDemo())
                <x-ui.settings-section :title="__('Video')" name="story-video" :open="false" class="-mx-4 mt-2 w-auto! pt-2" data-story-video-section>
                    <div wire:ignore>
                        <livewire:wizard.story-video :lesson="$lesson" :key="'story-video-'.$lesson->id" />
                    </div>
                </x-ui.settings-section>
            @endunless
            @endif
        </div>
        </div>{{-- /.lp-panel-content --}}
    </aside>

    {{-- Bottom CTA removed: the Play button (top toolbar) opens the player, and the back
         arrow (top-left) exits to the dashboard. --}}

    {{-- An imported lesson's notes (Twine), once. --}}
    @if (! empty($lesson->import_report))
        <livewire:wizard.import-notes :lesson="$lesson" :key="'import-notes-'.$lesson->id" />
    @endif

    {{-- Publish feedback banner (no global toast system yet) — auto-clears after 5s. Bottom-centre
         so it clears the top toolbar, step indicator and inspector. --}}
    @if ($publishNotice)
        <div class="fixed bottom-6 left-1/2 z-70 -translate-x-1/2"
             wire:key="publish-notice"
             x-data x-init="setTimeout(() => $wire.set('publishNotice', null), 5000)">
            <div @class([
                'flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm',
                'border-success/40 bg-success/10 text-success' => $publishOk,
                'border-primary bg-amber-950 text-amber-200' => ! $publishOk,
            ])>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4 shrink-0" aria-hidden="true">
                    @if ($publishOk)
                        <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    @else
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                    @endif
                </svg>
                {{ $publishNotice }}
            </div>
        </div>
    @endif

    {{-- Scene canvas tools — horizontal strip pinned to the top-left of the canvas, below the
         app header and right of the scene rail. Replaces the orphaned [T] button that used to
         sit in the bottom bar. Kept clear of the bottom-left scene caption (flag/year/location). --}}
    {{-- wire:ignore: the tools are static, so the 3s status poll must not morph this strip —
         that would re-init Alpine and snap the rectangle popover shut mid-interaction. --}}
    {{-- View state store — drives the View menu toggles: Scenes (rail), Object list, Rulers,
         Internal notes. Persisted to localStorage; the rail also syncs its Scenes checkbox. --}}
    @push('scripts')
    <script>
    // Object-list row icons: a glyph per kind, in the row's text colour (currentColor).
    window.__objIcons = {
        // Each kind's icon is a file in resources/ui-icons (App\Support\UiIcon), named for the kind.
        text: @js(\App\Support\UiIcon::svg('layer-text', ['class' => 'h-4 w-4'])),
        panelL: @js(\App\Support\UiIcon::svg('layer-panel-left', ['class' => 'h-4 w-4'])),
        panelR: @js(\App\Support\UiIcon::svg('layer-panel-right', ['class' => 'h-4 w-4'])),
        photo: @js(\App\Support\UiIcon::svg('layer-picture', ['class' => 'h-4 w-4'])),
        solid: @js(\App\Support\UiIcon::svg('layer-solid', ['class' => 'h-4 w-4'])),
        map: @js(\App\Support\UiIcon::svg('layer-map', ['class' => 'h-4 w-4'])),
        person: @js(\App\Support\UiIcon::svg('layer-person', ['class' => 'h-4 w-4'])),
        cloud: @js(\App\Support\UiIcon::svg('layer-sky', ['class' => 'h-4 w-4'])),
        vfx: @js(\App\Support\UiIcon::svg('layer-effect', ['class' => 'h-4 w-4'])),
        leaf: @js(\App\Support\UiIcon::svg('layer-plant', ['class' => 'h-4 w-4'])),
        balloon: @js(\App\Support\UiIcon::svg('layer-balloon', ['class' => 'h-4 w-4'])),
        camera: @js(\App\Support\UiIcon::svg('layer-camera', ['class' => 'h-4 w-4'])),
        voyage: @js(\App\Support\UiIcon::svg('voyage-leg', ['class' => 'h-4 w-4'])),
        terrain: @js(\App\Support\UiIcon::svg('layer-terrain', ['class' => 'h-4 w-4'])),
        group: @js(\App\Support\UiIcon::svg('layer-group', ['class' => 'h-4 w-4'])),
        choices: @js(\App\Support\UiIcon::svg('layer-choices', ['class' => 'h-4 w-4'])),
        quiz: @js(\App\Support\UiIcon::svg('layer-quiz', ['class' => 'h-4 w-4'])),
        video: @js(\App\Support\UiIcon::svg('video', ['class' => 'h-4 w-4'])),
    };
    // A diorama item's Format panel (components/lesson/diorama-item-inspector): read off the live stage at
    // the playhead, written back through it (the canvas drag's rules). Defined here, not in the
    // component: a script a morph brings in never runs.
    window.dioramaInspector = function dioramaInspector(id) {
        const round2 = (v) => Math.round(v * 100) / 100;
        return {
            label: '', description: '', heightM: null, x: 0, z: 0,
            init() { this.sync(); },
            sync() {
                const stage = window.__diorama;
                const item = stage?.items().find((i) => i.id === id);
                if (!item) return;
                const asset = stage.assets?.[item.asset] ?? {};
                this.label = item.label || asset.title || id;
                this.description = asset.description || '';
                this.heightM = asset.height_m ?? null;
                const cell = stage.poseCell(id);
                if (cell) { this.x = round2(cell[0]); this.z = round2(cell[1]); }
            },
            set(axis, value) {
                const v = Number(value);
                const cell = window.__diorama?.poseCell(id);
                if (!Number.isFinite(v) || !cell) return;
                const next = [...cell];
                next[axis] = v;
                window.__diorama.placeCell(id, next);
                this.sync();
            },
        };
    };

    // A stage25d layer's (or the scene's) Format panel: values are read off the live stage at the playhead and
    // written back through it, the way the canvas drag and the timeline row write them.
    // The world chooser (components/lesson/world-chooser): continent, region, world (Bart 11-14).
    window.worldChooser = function worldChooser(tree, none) { return {
                tree, none, continent: null, region: null, current: null, scene: undefined,
                init () { this.sync() },
                // another scene opens on its own world's region, or at the top
                sync () {
                    const stage = window.__stage25d
                    this.current = stage?.worldInfo?.() ?? null
                    if (stage?.sceneId === this.scene) return
                    this.scene = stage?.sceneId
                    this.continent = null
                    this.region = null
                    if (this.current?.key) this.openAt(this.current.key)
                },
                // the continent and region a world sits in, so a scene with a world opens there
                openAt (key) {
                    for (const [c, regions] of Object.entries(this.tree)) {
                        for (const [r, list] of Object.entries(regions)) if (list.some((w) => w.key === key)) { this.continent = c; this.region = r; return }
                    }
                },
                count (name) {
                    const regions = this.continent ? { [name]: this.tree[this.continent][name] } : this.tree[name]
                    return Object.values(regions).reduce((n, list) => n + list.length, 0)
                },
                open (name) {
                    if (this.continent) { this.region = name; return }
                    this.continent = name
                    const regions = Object.keys(this.tree[name])
                    if (regions.length === 1) this.region = regions[0]
                },
                worlds () { return this.continent && this.region ? this.tree[this.continent][this.region] ?? [] : [] },
                // a world from another period only goes on a scene with no layers of the teacher's own
                blocked (w) { return !!this.current && this.current.bundle !== w.bundle && this.current.own > 0 },
                pick (key) { window.__stage25d?.pickWorld?.(key) },
                pickNone () {
                    if (this.none === 'build') { this.$dispatch('world-chooser-build'); return }
                    window.__stage25d?.pickWorld?.('')
                },
    } }
    window.stage25dInspector = function stage25dInspector(id, names, poses) {
        const DOUBLE_CLICK_MS = 250;
        const HUD_HOLD_MS = 1500;
        const SPARK_POLL_MS = 3000;
        if (!window.Alpine.store('sparkBusy')) window.Alpine.store('sparkBusy', {});
        /** Until the edit lands. Not while the picture editor is open: its Save would write its old pixels over the result. */
        const followSpark = (wire, job, key) => {
            const store = window.Alpine.store('sparkBusy');
            store[key] = true;
            const poll = async () => {
                if (document.querySelector('[data-cutout]')) return setTimeout(poll, SPARK_POLL_MS);
                const now = await wire.sparkStatus(job).catch(() => ({ status: 'failed' }));
                if (now.status === 'running') return setTimeout(poll, SPARK_POLL_MS);
                store[key] = false;
            };
            setTimeout(poll, SPARK_POLL_MS);
        };
        const SHOWN = { x: 100, z: 1, y: 1, scale: 100, rotation: 1, opacity: 100 };
        const CAMERA_PREVIEW_IDLE_MS = 400;   // a drag settles before the preview is drawn again
        const round = (v) => Math.round(v * 100) / 100;
        return {
            names: names || {}, poses: poses || {}, info: null, series: null, look: [], ground: null, strew: null, skies: null, sky: null, drift: 0.4, terrainAt: 0, farEdge: null, cam: null, camPreview: null, camFrames: null, camEnds: null, camEnd: 'from', camPlaying: false, previewSig: null, previewTimer: null, hud: null, sparkOpen: false, sparkText: '', values: { x: 0, z: 0, y: 0, scale: 100, rotation: 0, opacity: 100 },
            init() {
                this.sync();
                // an edit that ran on through a reload lands too
                if (@js(\App\Services\Local\LocalChatGpt::available()) && !window.__sparkResumed) {
                    window.__sparkResumed = true;
                    this.$wire.sparkPending().then((jobs) => jobs.forEach((j) => followSpark(this.$wire, j.job, j.key)));
                }
            },
            sync() {
                const stage = window.__stage25d;
                if (!stage) return;
                if (id === 'world') { this.look = stage.lookControls?.() ?? []; this.farEdge = stage.farEdgeInfo?.() ?? null; return; }
                if (!id) return;
                if (id === 'camera') {
                    this.cam = stage.cameraInfo?.() ?? null;
                    this.camFrames = stage.cameraFrames?.(this.camPreview) ?? null;
                    this.camEnds = stage.cameraEnd ? { from: stage.cameraEnd('from'), to: stage.cameraEnd('to') } : null;
                    this.queuePreview(stage);
                    return;
                }
                this.info = stage.layerInfo?.(id) ?? null;
                this.ground = id === 'terrain' ? (stage.groundSlots?.() ?? null) : null;
                this.strew = id === 'terrain' ? (stage.strewInfo?.() ?? null) : null;
                this.skies = id === 'sky' ? (stage.skyOptions?.() ?? []) : null;
                this.sky = id === 'sky' ? (stage.daylightInfo?.() ?? null) : null;
                if (id === 'sky') this.drift = (stage.lookControls?.() ?? []).find((c) => c.key === 'cloudDrift')?.value ?? this.drift;
                this.series = stage.seriesOfLayer?.(id) ?? null;
                for (const p of Object.keys(SHOWN)) {
                    const v = window.__timelineKeying?.value?.('s25:' + id, p);
                    if (Number.isFinite(v)) this.values[p] = round(v * this.factorOf(p, SHOWN[p]));
                }
            },
            /** The size of a picture with a known height reads as that height in metres (Bart 11-17: "170 is 1 meter 70"). */
            get inMetres() { return id !== 'sky' && this.info?.baseM > 0; },
            factorOf(prop, factor) { return prop === 'scale' && this.inMetres ? this.info.baseM : factor; },
            set(prop, shown, factor) {
                const v = Number(shown) / this.factorOf(prop, factor);
                if (!Number.isFinite(v)) return;
                const target = 's25:' + id;
                if (!window.__timelineKeying?.edit?.(target, prop, v, { flush: false })) {
                    window.__stage25d?.commitLayerProp?.(id, prop, v);
                    if (prop === 'z' && id.startsWith('layer-')) window.__stage25d?.settleBand?.(Number(id.slice(6)));   // nearer or farther: its band follows (a ground band is its own)
                }
                this.sync();
            },
            setMotion(patch) { window.__stage25d?.setLayerMotion?.(id, patch); this.sync(); },
            get motionKind() { return this.info?.motion?.kind ?? 'none'; },
            set motionKind(kind) { this.setMotion({ kind }); },
            get cameraMotionKind() { return this.cam?.motion?.kind ?? 'none'; },
            set cameraMotionKind(kind) { this.cameraMotion({ kind }); },
            /** An animation's playback: speed (fps scale) and where it starts (s). Live, one save, Cmd-Z undoes it. */
            setPlay(patch) { window.__stage25d?.setLayerPlay?.(id, patch); this.sync(); },
            /** The spark: the edit runs on, whichever panel is open, until the server says it landed (EditsWithSpark). */
            get sparkKey() { return `${window.__stage25d?.sceneId}:${window.__stage25d?.editTarget?.(id)?.id}`; },
            get sparkBusy() { return !!window.Alpine.store('sparkBusy')?.[this.sparkKey]; },
            async sendSpark() {
                const text = this.sparkText.trim();
                const target = window.__stage25d?.editTarget?.(id)?.id;
                if (!text || !target) return;
                this.sparkOpen = false;
                this.sparkText = '';
                const key = this.sparkKey;
                const store = window.Alpine.store('sparkBusy');
                store[key] = true;
                const started = await this.$wire.sparkEdit(target, text).catch(() => null);
                if (started?.ok) return followSpark(this.$wire, started.job, key);
                store[key] = false;
                window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'error', message: @js(__('ChatGPT could not change this picture. Is the ChatGPT app open?')) } }));
            },
            /** A click on the picture changes it, unless it was the start of a double-click, which edits it. */
            pickPicture() {
                clearTimeout(this._picking);
                if (id === 'sky') return;   // the Sky panel has its own grid of skies
                this._picking = setTimeout(() => {
                    this.$store.view.showTab('icons');
                    this.$nextTick(() => window.dispatchEvent(new CustomEvent('stage25d-replace', { detail: { kind: this.info?.role } })));
                }, DOUBLE_CLICK_MS);
            },
            editPicture() {
                clearTimeout(this._picking);
                const target = window.__stage25d?.editTarget?.(id);
                if (target) window.dispatchEvent(new CustomEvent('image-edit:open', { detail: target }));
            },
            /** The setting in hand: the picture shows what it changes (picture-hud), until a moment after the last touch. */
            showHud(e) {
                const d = e.target.dataset ?? {};
                const key = d.stage25dField ?? d.stage25dInk ?? d.stage25dMotion ?? d.stage25dPlayField;
                if (!key) return;
                this.hud = key;
                clearTimeout(this._hudOff);
                this._hudOff = setTimeout(() => { this.hud = null; }, HUD_HOLD_MS);
            },
            setInk(patch) { window.__stage25d?.setLayerInk?.(id, patch); this.sync(); },
            /** Another picture of the same series (a pose, a facing); live, one save. */
            async pose(assetId) { await window.__stage25d?.swapAsset?.(id, assetId); this.sync(); },
            /** Another character in the same stance. */
            async character(series) { await window.__stage25d?.switchCharacter?.(id, series); this.sync(); },
            setLook(key, value) { window.__stage25d?.setLook?.(key, value); },
            /** The Sky panel (stage25d-sky): a time tile painted in that time's own sky, its icon readable on it. */
            tileSky(time) {
                const t = this.sky?.times?.find((x) => x.id === time);
                if (!t) return '';
                const dark = time === 'night';   // the label sits on the tile's lower, lighter half
                return `background: linear-gradient(to bottom, ${t.sky.top}, ${t.sky.mid} 55%, ${t.sky.horizon}); color: ${dark ? 'var(--color-base-content)' : 'var(--color-base-100)'}`;
            },
            /** A panel slider's fill (.range-panel reads --range-pct), for a 0..1 value. */
            fill(v) { const p = Math.round((Number(v) || 0) * 100); return `--range-pct: ${p}%; --range-t: ${p / 100}`; },
            /** Change the time of day: live on the canvas, saved, one undo step (engine setDaylight). */
            async daylight(patch) {
                await window.__stage25d?.setDaylight?.(patch);
                this.sky = window.__stage25d?.daylightInfo?.() ?? this.sky;
            },
            // a time brings its own sky and sun (a moved sun can sit under the land): a painted sky of another time
            // gives way to the period's painted sky of this one, else to the scene's own sky in this time's colours
            async setTime(time) {
                const own = this.sky?.own;
                const pic = own ? null : window.__stage25d?.paintedSkyFor?.(time);
                if (pic && pic !== this.sky?.asset) await this.pickSky(pic);
                await this.daylight({ time, sun: null, colours: null, ...(!own && !pic ? { painted: false } : {}) });
            },
            setColour(key, hex) { this.daylight({ colours: { ...(this.sky?.ownColours ?? {}), [key]: hex } }); },
            resetColours() { this.daylight({ colours: null }); },
            /** The cut-outs the sky draws its clouds from: all of them is no list; the last one stays on. */
            cloudPatch(amount, on) {
                const all = this.sky?.clouds ?? [];
                return { amount, ...(on.length && on.length < all.length ? { assets: on } : {}) };
            },
            toggleCloud(id) {
                const on = (this.sky?.clouds ?? []).filter((c) => c.on).map((c) => c.id);
                const next = on.includes(id) ? on.filter((x) => x !== id) : [...on, id];
                if (next.length) this.daylight({ clouds: this.cloudPatch(this.sky.amount, next) });
            },
            setAmount(v) { this.daylight({ clouds: this.cloudPatch(v, (this.sky?.clouds ?? []).filter((c) => c.on).map((c) => c.id)) }); },
            setSun(axis, v) { this.daylight({ sun: { ...(this.sky?.sun ?? {}), [axis]: v } }); },
            autoSun() { this.daylight({ sun: null }); },
            ownSky() { this.daylight({ painted: false }); },
            /** Snow, rain or dry (''): the values the sliders hold stay with it, so Snow after Rain keeps the amount. */
            setWeatherKind(kind) {
                const w = this.sky?.weather ?? {};
                this.daylight({ weather: kind ? { kind, amount: w.amount, wind: w.wind, size: w.size, speed: w.speed } : null });
            },
            setWeather(field, v) { if (this.sky?.weather?.kind) this.daylight({ weather: { ...this.sky.weather, [field]: v } }); },
            /** A weather slider's fill: its value as a share of its range (wind runs -1..1). */
            weatherShare(field, min, max) { return ((this.sky?.weather?.[field] ?? min) - min) / (max - min); },
            /** The last cloud cut-out that is on stays on (Cloud cover 0 is the clear sky). */
            lastCloud(c) { return c.on && (this.sky?.clouds ?? []).filter((x) => x.on).length === 1; },
            /** Put a library world under the scene, or none: live, and saved. */
            /** A ready-made world under the scene, or none (''): the server writes it, the stage rebuilds from the scene. */
            // Save as world: the stage as it looks now is the tile's picture (a small JPEG), the scene's place the world
            async saveWorld(name) { const still = await window.__stage25d?.still?.(320).catch(() => null); await this.$wire.saveStage25dWorldAs(name, still ?? null); },
            /** Frame the start or the end of the camera move on the canvas. */
            frame(end) { this.camEnd = end; window.__timelineKeying?.seekTo?.(end); this.sync(); },
            /** Draw the camera preview again once the start or end has settled (at once the first time). */
            queuePreview(stage) {
                const sig = JSON.stringify(stage.cameraEnds?.() ?? null);
                if (sig === this.previewSig) return;
                this.previewSig = sig;
                clearTimeout(this.previewTimer);
                this.previewTimer = setTimeout(async () => {
                    const shot = await stage.cameraPreview?.();
                    if (!shot || this.previewSig !== sig) return;
                    this.camPreview = shot;
                    this.camFrames = stage.cameraFrames(shot);
                }, this.camPreview ? CAMERA_PREVIEW_IDLE_MS : 0);
            },
            /** A frame on the preview: placed, sized and leaned as the camera is; the smaller one on top. */
            frameStyle(end) {
                const r = this.camFrames?.[end];
                if (!r) return '';
                return `left: ${(r.x - r.w / 2) * 100}%; top: ${(r.y - r.h / 2) * 100}%; width: ${r.w * 100}%; height: ${r.h * 100}%; transform: rotate(${-r.roll}deg); z-index: ${Math.round((1 - r.w) * 100) + 1}`;
            },
            /** Back to the still camera: no move. */
            stillCamera() { window.__stage25d?.resetCamera?.(); this.sync(); },
            /** One end of the move typed in its section. */
            setEnd(end, patch) { if (Object.values(patch).every(Number.isFinite)) window.__stage25d?.setCameraEnd?.(end, patch); this.sync(); },
            /** Play the scene from its start, so the canvas shows the camera move; again to pause. */
            playCamera() {
                const keying = window.__timelineKeying;
                if (keying?.playing?.()) return keying.pause?.();
                keying?.seekTo?.('from');
                keying?.play?.();
            },
            cameraMotion(patch) { window.__stage25d?.setCameraMotion?.(patch); this.sync(); },
            /** The terrain's slots near to far: change one, add one (40 m past the last), take one off. */
            async setGround(rows) { await window.__stage25d?.setGroundSlots?.(rows); window.__stage25d?.select?.('terrain'); this.sync(); },
            groundRow(i, patch) { this.setGround(this.ground.rows.map((r, n) => (n === i ? { ...r, ...patch } : r))); },
            addGround() { const last = this.ground.rows.at(-1); this.setGround([...this.ground.rows, { asset: last?.asset ?? this.ground.options[0]?.id, from_m: (last?.from_m ?? 0) + 40 }]); },
            removeGround(i) { this.terrainAt = 0; window.__stage25d?.pickTerrainSlot?.(0); this.setGround(this.ground.rows.filter((_, n) => n !== i)); },
            optionOf(id) { return this.ground?.options.find((o) => o.id === id) ?? null; },
            // the terrain's plants (Bart 11-24): which grow (on/off per plant, all as the teacher chose them) and a new throw
            async setStrew(patch) { await window.__stage25d?.setStrew?.(patch); window.__stage25d?.select?.('terrain'); this.sync(); },
            // the tile and the seed change here at once, so a second click before the rebuild is done builds on the first
            togglePlant(key) { this.strew = { ...this.strew, own: true, plants: this.strew.plants.map((p) => (p.key === key ? { ...p, on: !p.on } : p)) }; this.setStrew({ plants: this.strew.plants.filter((p) => p.on).map((p) => p.key) }); },
            shufflePlants() { this.strew = { ...this.strew, seed: (this.strew.seed % 999999) + 1 }; this.setStrew({ seed: this.strew.seed }); },
            plantCell(p) { const [u, v, du, dv] = p.cell; const x = du < 1 ? (u / (1 - du)) * 100 : 0, y = dv < 1 ? (v / (1 - dv)) * 100 : 0; return `background-image: url('${p.url}'); background-size: ${100 / du}% ${100 / dv}%; background-position: ${x}% ${y}%; background-repeat: no-repeat`; },
            /** A tile is the one the Assets tab replaces: picked, the tab opens on terrain pictures. */
            pickTerrain(i) { this.terrainAt = i; window.__stage25d?.pickTerrainSlot?.(i); },
            /** The Sky and Terrain panels carry their own grid of pictures (Bart 11-11), not a trip to the Assets tab. */
            async pickSky(assetId) { await window.__stage25d?.swapAsset?.('sky', assetId); window.__stage25d?.select?.('sky'); this.sync(); },
            terrainDrag(e) { const t = Array.from(e.dataTransfer?.types ?? []); return t.includes('application/x-lp-stage25d') || t.includes('application/x-lp-terrain-slot'); },
            /** A tile dragged onto another: the pictures swap places, the distances stay. A terrain picture from the Assets
             *  tab: onto a tile it replaces that picture, onto the list it is one more slot. */
            dropTerrain(e, at) {
                const rows = this.ground?.rows ?? [];
                const moved = e.dataTransfer.getData('application/x-lp-terrain-slot');
                if (moved !== '') {
                    const from = Number(moved), to = at ?? rows.length - 1;
                    if (from === to) return;
                    const looks = rows.map(({ from_m, ...rest }) => rest);
                    const [one] = looks.splice(from, 1);
                    looks.splice(to, 0, one);
                    this.terrainAt = to;
                    return void this.setGround(looks.map((l, k) => ({ ...l, from_m: rows[k].from_m })));
                }
                const id = e.dataTransfer.getData('application/x-lp-stage25d');
                if (!this.optionOf(id)) return;
                if (at === null) return void this.setGround([...rows, { asset: id, from_m: (rows.at(-1)?.from_m ?? 0) + 40 }]);
                this.groundRow(at, { asset: id, flip: false });
            },
        };
    };

    // The Assets tab of a stage25d scene: the library the stage draws from. A click replaces the picture of the
    // selected layer, or adds a layer when none is selected.
    window.stage25dAssets = function stage25dAssets() {
        return {
            lib: null, kind: 'all', query: '', selected: null, fill: null,
            // skies and terrains are picked in the Sky and Terrain panels' own grids (Bart 11-11: "hide terrain and sky
            // assets from the asset list"); only filling a scene's empty sky or terrain opens this tab on them
            ownPanel: ['sky', 'ground'],
            labels: @js(['all' => __('All'), 'sky' => __('Sky'), 'bg' => __('Backdrop'), 'mid' => __('Middle ground'), 'fg' => __('Foreground'), 'prop' => __('Props'), 'ground' => __('Terrain'), 'near_ground' => __('Near ground'), 'decal' => __('On the ground'), 'figure' => __('Characters'), 'band' => __('Ground bands'), 'ground_band' => __('Ground bands'), 'vfx' => __('VFX'), 'cloud' => __('Clouds'), 'cutouts' => __('My cut-outs'), 'characters' => __('My characters')]),
            init() { this.sync(); },
            // id: the editor id just selected (scene-object-selected). The stage may still hold the backdrop it had (its
            // own listener can run after this one), so the click decides: the ship kept the Terrain shelf (Bart 11-11)
            sync(id = null) {
                this.lib = window.__stage25d?.library?.() ?? null;
                this.selected = id
                    ? (/^s25_(sky|terrain|band-\d+)$/.exec(id)?.[1] ?? (id === 's25_world' ? null : id))
                    : (window.__stage25d?.backdrop ?? window.__stage25d?.selection ?? null);
                if (!(window.__stage25d?.empty ?? []).includes(this.fill)) this.fill = null;   // that part has its picture now, or this is another scene
            },
            /** Change picture: this tab in Replace mode, showing the pictures of the selected one's own kind. */
            replace(kind, fill = null) { Alpine.store('view').assetsView = 'library'; this.fill = fill; this.sync(); this.query = ''; this.kind = this.kinds.includes(kind) ? kind : 'all'; },
            // A ground band takes only strips of ground and the sky only skies (the stage refuses anything else): selected,
            // those are the one shelf. Everything else picks from every shelf.
            get kinds() {
                if (this.fill) return [this.fill];
                return ['all', ...new Set((this.lib?.assets ?? []).map((a) => a.shelf).filter((k) => !this.ownPanel.includes(k)))];
            },
            /** The shelf on show: the chosen one when the selection takes it, else the selection's own. */
            get active() { return this.kinds.includes(this.kind) ? this.kind : this.kinds[0]; },
            /** The tiles on show: a series (a character's poses) is one tile with its count (stage25d/series.js). */
            get shown() {
                const q = this.query.trim().toLowerCase();
                const kind = this.active;
                const rows = (this.lib?.assets ?? []).filter((a) => (this.fill || !this.ownPanel.includes(a.shelf))
                    && (kind === 'all' || (kind === 'band' ? a.band : a.shelf === kind))
                    && (!q || a.label.toLowerCase().includes(q) || a.tags.some((t) => t.includes(q))));
                return window.__stage25d?.tiles?.(rows) ?? rows.map((a) => ({ id: a.id, asset: a, series: null, count: 1 }));
            },
            /** The Character tab on a new person (resources/js/editor/character-tab.js); Save adds it to this scene. */
            newCharacter() {
                const target = window.__stage25d?.newCharacter?.();
                if (target) window.dispatchEvent(new CustomEvent('image-edit:open', { detail: target }));
            },
            /** A series on a selected figure switches who stands there and keeps the pose; anything else replaces or adds. */
            pick(tile) {
                const stage = window.__stage25d;
                if (!stage) return;
                if (this.fill === 'sky') return void stage.swapAsset('sky', tile.asset.id);
                if (this.fill === 'ground') return void stage.setGroundSlots([{ asset: tile.asset.id, from_m: 0 }]);
                const at = stage.selection;
                // the Assets list is never narrowed by a selection (Bart 11-11): with the sky or the terrain selected a
                // picture goes in the usual way (a sky replaces the sky, a terrain the terrain, the rest is a new layer)
                const band = /^band-\d+$/.test(String(stage.backdrop ?? ''));
                if (band && tile.asset.shelf === 'band') stage.swapAsset(stage.backdrop, tile.asset.id);
                else if (stage.backdrop) stage.addLayer(tile.asset.id);
                else if (at !== null && tile.series && stage.seriesOfLayer?.('layer-' + at)) stage.switchCharacter('layer-' + at, tile.series);
                else if (at !== null) stage.swapAsset('layer-' + at, tile.asset.id); else stage.addLayer(tile.asset.id);
            },
        };
    };

    // Object list — reads the live text layer (title/text boxes + backing panels) so the teacher
    // can find, flash-locate, and restack objects that overlap on the stage.
    window.objectList = function objectList() {
        return {
            items: [],
            dragging: false,
            selectedId: null,
            compact: false,   // icons-only rail (narrow drawer); drives :data-compact
            _sig: null,
            init() {
                this.refresh();
                setInterval(() => { if (!this.dragging && window.Alpine?.store('view')?.objects) this.refresh(); }, 2000);
                window.addEventListener('objscene-changed', () => this.refresh());   // scene switched → relist layers
                // Choices added or removed (EditsSceneLinks): the Choices row comes or goes.
                window.addEventListener('scene-choices', (e) => {
                    if (window.__objScene && (e.detail?.sceneId ?? null) === window.__objScene.sceneId) window.__objScene.choices = !!e.detail?.has;
                    this.refresh();
                });
                this.$nextTick(() => this.initSortable());
                // The canvas right-click menu: one document listener for the page's life, pointed at the live list.
                window.__layerMenuCanvas = (e) => this.canvasMenu(e);
                // Cmd-G groups the picked stage layers (or the selected one), Shift-Cmd-G takes the selected group apart.
                window.__layerGroupKey = (e) => {
                    const obj = this.items.find((i) => i.id === this.selectedId) ?? this.items.find((i) => i.id === this.picked[0]);
                    if (!obj) return;
                    if (e.shiftKey && this.groupOf(obj)) { e.preventDefault(); this.ungroup(obj); return; }
                    if (!e.shiftKey && this.canPick(obj)) { e.preventDefault(); this.groupLayers(this.picked.length > 1 ? this.items.find((i) => i.id === this.picked[0]) : obj); }
                };
                if (!window.__layerMenuCanvasMounted) {
                    window.__layerMenuCanvasMounted = true;
                    document.addEventListener('contextmenu', (e) => window.__layerMenuCanvas?.(e));
                    // What had focus before the press: a right-press puts focus in a text box itself, so only a text that was
                    // already being typed in keeps the browser's own menu (spelling).
                    document.addEventListener('pointerdown', () => { window.__layerMenuFocus = document.activeElement; }, true);
                    window.addEventListener('keydown', (e) => {
                        if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== 'g' || window.__isTypingTarget?.(e.target)) return;
                        window.__layerGroupKey?.(e);
                    });
                }
                // Compact (icons-only) toggle via a data attribute, NOT a CSS container query:
                // container-type would make this panel a containing block for SortableJS's
                // position:fixed drag ghost, offsetting/clipping it and breaking layer reordering.
                // Alpine owns the attribute (:data-compact below): `dataset.compact = ''` left an EMPTY
                // attribute that [data-compact] still matched, so the labels stayed hidden at full
                // width until a Livewire re-render happened to strip it.
                const setCompact = () => { this.compact = this.$el.clientWidth <= 108; };
                setCompact();
                new ResizeObserver(setCompact).observe(this.$el);
            },
            effZ(t) {
                const layer = window.__lessonTextLayer;
                if (layer && typeof layer._effZ === 'function') return layer._effZ(t);
                return Number.isFinite(t.z) ? t.z : (t.kind === 'rect' ? 0 : 1);
            },
            iconSvg(obj) { return window.__objIcons[obj.icon] || ''; },
            // Hide / show through the timeline's eye (one hidden state). keyingTick: the timeline is rebuilt per
            // scene and publishes window.__timelineKeying anew; the bump makes the rows read the new one.
            keyingTick: 0,
            _dragEndAt: 0,
            hideTarget(obj) { this.keyingTick; return window.__timelineKeying?.hideTarget?.(obj.id) ?? null; },
            isHidden(obj) { const t = this.hideTarget(obj); return !!t && !!window.__timelineKeying?.isHidden?.(t); },
            toggleHidden(obj) {
                if (performance.now() - this._dragEndAt < 300) return;   // the click a drag ends with
                const t = this.hideTarget(obj);
                if (t) window.__timelineKeying.toggleHidden(t);
            },
            /**
             * The artwork overlay the teacher is actually looking at.
             *
             * A map-backed scene (map or voyage) draws its layers into its own overlay above the
             * map, and wizard-bridge repoints the SHARED handle at the slideshow overlay whenever a
             * flat scene renders. Reading the shared handle on a map therefore listed the wrong
             * layers and sent select / delete / reorder to an overlay that wasn't on screen — so
             * every caller has to resolve it the same way, here.
             */
            artOverlay() { return window.__artOverlay?.() ?? window.__lessonArtworkLayer; },
            refresh() {
                const texts = (window.__lessonTextLayer && window.__lessonTextLayer._texts) || [];
                // Front-most first: the top row is the highest z (drawn last / on top). Ties keep
                // insertion order. Mirrors the canvas stacking so the list reads like a layers panel.
                const withZ = texts.map((t, i) => ({ t, i, z: this.effZ(t) }));
                withZ.sort((a, b) => (b.z - a.z) || (b.i - a.i));
                // locked: the canvas lets presses through (the right-click menu's Lock); pinnable/pinned: Pin to map, on a live map only.
                const textPin = !!window.__lessonTextLayer?.canPin?.();
                const textItems = withZ.map(({ t }) => t.kind === 'rect'
                    ? { id: t.id, icon: t.side === 'right' ? 'panelR' : 'panelL', label: ({ full: @js(__('Full screen')), right: @js(__('Right half')), top: @js(__('Top half')), bottom: @js(__('Bottom half')) })[t.side] ?? @js(__('Left half')), bg: false, text: true, locked: !!t.locked }
                    : { id: t.id, icon: 'text', label: (t.text || @js(__('Text'))).slice(0, 40), bg: false, text: true, locked: !!t.locked, pinnable: textPin, pinned: t.anchor === 'map' });
                // Clipart / artwork / embed layers (own overlay, drag-reorderable). _layers is bottom-first
                // (last painted = on top), so reverse it to list front-most first like the text rows.
                const objKind = (window.__objScene || {}).kind;
                const artLayer = this.artOverlay();
                const arts = (artLayer && artLayer._layers) || [];
                // Diorama items (config.diorama): front-most first, like the rest of the list.
                const dioItems = [...(window.__diorama?.items() ?? [])].reverse().map((i) =>
                    ({ id: 'dio_' + i.id, icon: 'photo', label: i.label || i.id, bg: false, dio: true }));
                // Stage25d layers (config.stage25d.set.layers): front-most first. Pinned like the diorama's: they stack by depth.
                // True front-to-back: the nearest on the ground first, and at one distance the later layer is in front.
                const s25All = window.__stage25d?.items?.() ?? [];
                const s25Sorted = [...s25All].filter((i) => i.id !== 'camera' && !i.backdrop && !i.scenery && !i.isGroup)
                    .map((i, at) => ({ i, at })).sort((a, b) => ((a.i.z ?? 22) - (b.i.z ?? 22)) || (b.at - a.at))
                    .map(({ i }) => ({ id: 's25_' + i.id, icon: i.icon || 'photo', label: i.label || i.id, bg: false, s25: true, locked: !!i.locked, inGroup: !!i.group, groupId: i.group ?? null }));
                // A group (Bart 11-25, as in Photoshop) is a row of its own, where its front-most layer stands, with its layers
                // indented under it. It stacks by depth like them, so it is never dragged (data-s25group).
                const s25Groups = new Map(s25All.filter((i) => i.isGroup).map((g) => [g.id.slice(6), { id: 's25_' + g.id, icon: 'group', label: g.label, bg: false, s25: true, s25group: true, groupId: g.id.slice(6) }]));
                const s25Items = [];
                const s25Done = new Set();
                for (const row of s25Sorted) {
                    if (s25Done.has(row.id)) continue;
                    if (!row.groupId || !s25Groups.has(row.groupId)) { s25Items.push({ ...row, inGroup: false }); continue; }
                    s25Items.push(s25Groups.get(row.groupId));
                    for (const m of s25Sorted.filter((r) => r.groupId === row.groupId)) { s25Items.push(m); s25Done.add(m.id); }
                }
                // The painted landscape (ground bands, nearest first) and the sky are the stage's backdrop: rows at the very
                // back, picture swappable, not restackable (s25sky: pinned like the sky).
                // Grouped under "World" (Bart, 2026-11-10/11): one ground and one sky, never copied or deleted, only swapped.
                // The World row itself is selectable: it opens the world's own settings (picker and look).
                // The strips (ground bands) live inside Terrain (Bart 11-12: "only 1 layer which is terrain"): its panel lists them.
                const s25Backdrop = (window.__stage25d?.items?.() ?? []).filter((i) => (i.backdrop || i.scenery) && !String(i.id).startsWith('band-'))
                    .map((i) => ({ id: 's25_' + i.id, icon: i.icon || 'photo', label: i.id === 'sky' ? @js(__('Sky')) : i.id === 'terrain' ? @js(__('Terrain')) : i.label, bg: false, s25: true, s25sky: true, inGroup: true, removable: !!i.scenery }));
                const s25Sky = s25Backdrop.length ? [{ id: 's25_world', icon: 'group', label: @js(__('World')), bg: false, s25: true, s25sky: true }, ...s25Backdrop] : [];
                // The camera: selected, the canvas frames its move (drag, scroll, pinch). Pinned, never copied or deleted.
                if (window.__stage25d) s25Sky.push({ id: 's25_camera', icon: 'camera', label: @js(__('Camera')), bg: false, s25: true, s25sky: true, cam: true });
                const artPin = !!artLayer?.canPin?.();
                const artRows = [...arts].reverse().map((a) =>
                    ({ id: 'art_' + a.asset_id, icon: a.embed ? (a.embed.type === 'video' ? 'photo' : 'map') : 'photo',
                       label: a.title || (a.embed ? (a.embed.type === 'video' ? @js(__('Video')) : @js(__('3D model'))) : @js(__('Icon'))), bg: false, art: true,
                       locked: !!a.locked, pinnable: artPin && a.kind !== 'arrow', pinned: a.anchor === 'map', arrow: a.kind === 'arrow',
                       inGroup: !!a.group, groupId: a.group ?? null }));
                // A group of pictures (Bart 11-28, as in Photoshop; art-groups.js) is a row of its own where its front-most picture
                // stands, with its pictures indented under it. Selected, the canvas shows its box and its pivot.
                const artGroups = new Map((artLayer?.groups?.() ?? []).map((g) => [g.id, { id: 'grp_' + g.id, icon: 'group', bg: false, artgroup: true, groupId: g.id,
                    label: g.name || @js(__('Group :n')).replace(':n', String(g.id).replace(/^g/, '')) }]));
                const artItems = [];
                const artDone = new Set();
                for (const row of artRows) {
                    if (artDone.has(row.id)) continue;
                    if (!row.groupId || !artGroups.has(row.groupId)) { artItems.push({ ...row, inGroup: false }); continue; }
                    artItems.push(artGroups.get(row.groupId));
                    for (const m of artRows.filter((r) => r.groupId === row.groupId)) { artItems.push(m); artDone.add(m.id); }
                }
                // The clipart group sits above the text objects only when the teacher dragged it there
                // (config.clipart_on_top → the overlay host's z-index is raised above the text layer).
                const onTop = !!(artLayer && artLayer.onTop);
                // Speech balloons are drawn over everything: listed first, never restacked by hand.
                const balloonItems = (window.__balloons?.list() ?? []).map((b) =>
                    ({ id: b.id, icon: 'balloon', label: b.text, bg: false, bal: true }));
                // The Choices layer fades in over everything when the scene is over: listed first, pinned.
                const choiceItems = (window.__objScene || {}).choices
                    ? [{ id: '__choices__', icon: 'choices', label: @js(__('Choices')), bg: true, section: 'choices' }] : [];
                const items = [...choiceItems, ...balloonItems, ...(onTop ? [...artItems, ...textItems] : [...textItems, ...artItems]), ...dioItems, ...s25Items, ...s25Sky];
                // Bottom layer(s), pinned (not drag-reorderable). A Route waypoint scene lists its own
                // stack — the Gallery overlay ON TOP of the Waypoint map — instead of a bare Background;
                // every other scene lists a single Background (or Slideshow for a standalone gallery).
                if (this.$wire?.titleSelected) {
                    // The title screen is selected: the scene still loaded under it is not what is
                    // being edited, so none of its objects are listed. (The 2s poll re-reads this.)
                    items.length = 0;
                } else if (objKind === 'voyage') {
                    items.push({ id: '__gallery__', icon: 'photo', label: @js(__('Gallery')), bg: true, voyage: 'gallery' });
                    items.push({ id: '__waypoint__', icon: 'map', label: @js(__('Waypoint')), bg: true, voyage: 'waypoint' });
                } else if (objKind === 'stage25d') {
                    // A 3D World has no background object: its layers are the objects.
                } else {
                    // A quiz is an object on its scene too: its row opens the questions. Pinned like
                    // the background (bg: true = no drag, no delete), just above it.
                    if (objKind === 'game' && (window.__objScene || {}).gameType === 'quiz') {
                        items.push({ id: '__quiz__', icon: 'quiz', label: @js(__('Quiz')), bg: true, section: 'quiz' });
                    }
                    // A map scene's bottom object IS the map: the Map block (Bart 11-23), as the timeline names it.
                    if (objKind === 'map') items.push({ id: '__bg__', icon: 'map', label: @js(__('Map block')), bg: true, section: 'bg' });
                    else items.push({ id: '__bg__', icon: (window.__objScene || {}).loop ? 'video' : 'photo', label: objKind === 'gallery' ? @js(__('Slideshow')) : @js(__('Background')), bg: true, section: 'bg' });
                }
                // Skip the re-render (and its churn under SortableJS) when nothing actually changed —
                // the 2s poll would otherwise rebuild identical rows and fight the drag layer.
                const sig = items.map((i) => i.id + ':' + i.icon + ':' + i.label + ':' + (i.locked ? 'L' : '') + (i.pinnable ? 'p' : '') + (i.pinned ? 'P' : '') + (i.groupId ?? '')).join('|');
                if (sig === this._sig) return;
                this._sig = sig;
                this.items = items;
            },
            // Drag-to-reorder (SortableJS). Top of the list = frontmost; dropping a row restacks
            // the objects on the canvas (their z-index) and persists it via the layer's onChange.
            initSortable() {
                const list = this.$refs.list;
                if (!list || !window.Sortable || list._objSortable) return;
                list._objSortable = true;
                window.Sortable.create(list, {
                    animation: 150,
                    // No handle — the whole row drags. Background ([data-bg]) is pinned, and the
                    // adjust button ([data-nodrag]) opts out so tapping it doesn't start a drag.
                    draggable: '[data-obj-id]',
                    // Diorama rows stack by depth on the floor, never by hand: pinned like the background.
                    filter: '[data-bg], [data-nodrag], [data-dio], [data-s25sky], [data-bal], [data-s25group], [data-artgroup]',
                    preventOnFilter: false,         // keep the adjust button's own click working
                    // Pointer-based dragging (not native HTML5 DnD): more reliable inside this
                    // fixed-position panel and works consistently across browsers.
                    forceFallback: true,
                    fallbackTolerance: 4,
                    // The fallback ghost is a clone of an x-for row: kept from Alpine while dragging,
                    // or it is initialised scopeless ("obj is not defined", object-list-drop.js).
                    onStart: (evt) => { this.dragging = true; evt.item._objNext = evt.item.nextSibling; window.__objectListShield(list, true); },
                    onEnd: (evt) => {
                        this.dragging = false;
                        this._dragEndAt = performance.now();
                        window.__objectListShield(list, false);
                        // Read the new top→bottom order Sortable applied (BG has no data-obj-id).
                        const ids = [...evt.to.querySelectorAll('[data-obj-id]')].map((el) => el.dataset.objId);
                        // Undo Sortable's DOM move so Alpine's keyed x-for stays the single source of
                        // truth (avoids the classic Alpine+Sortable double-move corruption)…
                        evt.from.insertBefore(evt.item, evt.item._objNext || null);
                        // …then restack each layer system and rebuild. Text and clipart are two
                        // separate overlays: split the dropped order by the rows' kind (not their id:
                        // a balloon's id is whatever its line carries) and let the DRAGGED row decide
                        // which band is in front (scene/object-list-drop.js).
                        // A stage25d layer: the list order is the depth order, saved on the server (it rebuilds the stage).
                        if (this.items.find((i) => i.id === evt.item.dataset.objId)?.s25) {
                            const order = ids.filter((id) => id.startsWith('s25_layer-')).map((id) => Number(id.slice(10)));
                            window.__stage25d?.reorderLayers(order, Number(evt.item.dataset.objId.slice(10)), (o, m, scene, x, z, scale, keys = null) => this.$wire.reorderStage25dLayers(o, m, scene, x, z, scale, keys));
                            this._sig = null;
                            return;
                        }
                        const kindOf = (id) => {
                            const it = this.items.find((i) => i.id === id);
                            return !it || it.bg || it.bal || it.dio || it.s25 || it.artgroup ? null : (it.art ? 'art' : 'text');
                        };
                        const drop = window.__objectListDrop({
                            ids, kindOf, movedId: evt.item.dataset.objId,
                            artOnTop: !!this.artOverlay()?.onTop,
                            canSwap: !(window.__objScene || {}).split,
                        });
                        if (drop.textIds.length) window.__lessonTextLayer?.reorder(drop.textIds);
                        if (drop.artIds.length) this.reorderClipart(drop.artIds, drop.artOnTop);
                        if (drop.blocked) {
                            window.dispatchEvent(new CustomEvent('toast', { detail: { message: @js(__('In a split scene the text stays in front of the pictures.')), type: 'info' } }));
                        }
                        // _sig is cleared or refresh() would no-op the reordered rows.
                        this._sig = null;
                        this.refresh();
                    },
                });
            },
            // Clipart lives in its own overlay (a single host in one z-band). Reorder the clipart
            // layers among themselves and raise/lower the whole overlay past the text layer as the
            // drop decided (onTop). Persisted server-side.
            reorderClipart(artRowIds, onTop) {
                const layer = this.artOverlay();
                if (!layer) return;
                layer.setOnTop(onTop);
                const paintOrder = layer.reorder(artRowIds.map((id) => Number(id.slice(4))));  // bottom-first
                // setOnTop above already restacked the layer NODES. The host must stay free of a
                // z-index — one there is a stacking context, which stops blend modes reaching the
                // scene behind them.
                window.Livewire?.dispatch('artwork:reorder', { assetIds: paintOrder, onTop });
            },
            // Click a row → select that object: highlight the row, ring the object on the canvas
            // (the layer broadcasts back so canvas↔list stay in sync), and scroll it into view.
            select(obj) {
                this.selectedId = obj.id;
                this.picked = [];
                if (obj.voyage) {
                    // Route waypoint layers → open the Format inspector and focus the Waypoint tab
                    // (Gallery also scrolls to its section). The voyage inspector listens for this.
                    try { window.dispatchEvent(new CustomEvent('inspector-open')); } catch (_) { /* noop */ }
                    try { window.dispatchEvent(new CustomEvent('voyage-obj-focus', { detail: { which: obj.voyage } })); } catch (_) { /* noop */ }
                    return;
                }
                if (obj.section === 'choices') {
                    // The Choices layer is a selection of its own: the stage shows its card and the timeline
                    // lights its row. Going through the background's select gave the row back to the map.
                    window.dispatchEvent(new CustomEvent('scene-object-selected', { detail: { id: '__choices__' } }));
                    this.locate(obj);
                    return;
                }
                if (obj.bg) {
                    window.__lessonTextLayer?.select?.('__bg__');   // clears any canvas object ring
                    this.locate(obj);                                // open Settings on its section
                    return;
                }
                if (obj.dio) {
                    window.__diorama?.select(obj.id.slice(4));
                    return;
                }
                if (obj.s25) {
                    window.__stage25d?.select(obj.id.slice(4));
                    return;
                }
                if (obj.bal) {
                    window.__balloons?.select(obj.id);
                    return;
                }
                if (obj.artgroup) {
                    this.artOverlay()?.select?.(obj.id);   // the group's box and pivot on the canvas; its panel opens
                    return;
                }
                if (obj.art) {
                    this.artOverlay()?.select?.(obj.id);   // ring the clipart (clears text ring)
                    document.querySelector(`[data-layer-id="${obj.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    return;
                }
                window.__lessonTextLayer?.select?.(obj.id);
                document.querySelector(`[data-text-id="${obj.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
            },
            // Delete any object type — the server router (scene:delete-object) dispatches to
            // detachArtwork (art_) or deleteSceneText (txt_/rect_) by the id. Background isn't deletable.
            deleteObject(obj) {
                if (!obj || obj.bg) return;
                window.Livewire.dispatch('scene:delete-object', { objectId: obj.id });
            },
            // Right-click on a row: select it and open Duplicate / Delete at the pointer. Rows that can't be
            // removed (the background, fixed scenery) have no menu, so the browser's own stays away too.
            menuObj: null,
            canPaste: false,
            pasteOnly: false,
            // The menu is teleported to <body> (x-teleport) so it opens over the canvas with the list hidden: found by its attribute.
            menuEl() { return document.querySelector('[data-obj-menu]'); },
            closeMenu() { try { this.menuEl()?.hidePopover(); } catch (_) {} },
            // Returns whether it opened, so the canvas keeps the browser's own menu when there is nothing to offer.
            openMenu(obj, e) {
                if (!obj) return false;
                this.canPaste = !!window.__objectClipboard?.has();
                // The background and the pinned rows can't be copied or deleted, but an empty scene has only those, and it is
                // the usual place to paste: with a copy waiting, they open a menu with Paste alone.
                this.pasteOnly = !!(obj.bg || (obj.s25sky && !obj.removable));
                if (this.pasteOnly && !this.canPaste) return false;
                if (!this.pasteOnly && !this.picked.includes(obj.id)) this.select(obj);   // a picked row keeps the others picked (Group)
                this.menuObj = obj;
                const m = this.menuEl();
                if (!m) return false;
                m.style.left = Math.min(e.clientX, innerWidth - 200) + 'px';
                m.style.top = Math.min(e.clientY, innerHeight - 260) + 'px';
                // On a Mac the menu event comes on the press: shown then, the release would light-dismiss it at once. Wait for it.
                const show = () => { try { m.showPopover(); } catch (_) {} };
                if (e.buttons) window.addEventListener('pointerup', () => setTimeout(show), { once: true, capture: true });
                else show();
                return true;
            },
            /**
             * Right-click on the canvas (Bart 2026-11-25, "as in Photoshop"): the same menu as a row's, for the layer under
             * the pointer. A text box, a balloon or a picture is the element under it; on the 2.5D stage it is the picture
             * painted there (stage25d/interact.js pickAt), locked ones too, so a locked layer can be unlocked where it is.
             * Nothing there: Paste alone, with a copy waiting. Typing in a text keeps the browser's menu (spelling).
             */
            canvasMenu(e) {
                const t = e.target;
                if (!t?.closest?.('#lesson-canvas-root') || this.$wire?.titleSelected) return;
                if (t.closest('[contenteditable="true"], input, textarea')?.contains(window.__layerMenuFocus ?? document.activeElement)) return;
                this._sig = null;
                this.refresh();
                const id = this.objectIdAt(e);
                const obj = (id && this.items.find((i) => i.id === id)) || { id: '__stage__', bg: true };
                if (this.openMenu(obj, e)) e.preventDefault();
            },
            objectIdAt(e) {
                const t = e.target;
                const text = t.closest('[data-text-id]');
                if (text) return text.dataset.textId;
                const bal = t.closest('[data-balloon-id]');
                if (bal) return bal.dataset.balloonId;
                const art = t.closest('[data-layer-id^="art_"]');
                if (art) return art.dataset.layerId;
                const s25 = window.__stage25d?.pickAt?.(e.clientX, e.clientY);
                return s25 ? 's25_' + s25 : null;
            },
            // Lock: text boxes save it with the texts (TextOverlayLayer.setLocked); pictures and stage layers on the server
            // (LocksSceneObjects). Either way one Cmd-Z takes it back.
            canLock(obj) { return !!obj && !obj.bg && !!(obj.text || obj.art || (obj.s25 && !obj.s25sky && !obj.s25group)); },
            setLocked(obj, locked) {
                if (!this.canLock(obj)) return;
                obj.locked = locked;
                const relist = () => { this._sig = null; this.refresh(); };
                if (obj.text) { window.__lessonTextLayer?.setLocked?.(obj.id, locked); relist(); }
                else this.$wire.lockObject(obj.id, locked).then(relist);
            },
            // Several stage layers picked at once (Shift- or Cmd-click on their rows), for Group.
            picked: [],
            // A picture on a flat scene can be picked too (its groups: art-groups.js), never with a stage layer.
            canPick(obj) { return (!!obj?.s25 && !obj.s25sky && !obj.s25group) || (!!obj?.art && !obj.arrow); },
            togglePicked(obj) {
                const now = this.picked.length ? this.picked : (this.selectedId && this.items.find((i) => i.id === this.selectedId && this.canPick(i)) ? [this.selectedId] : []);
                this.picked = now.includes(obj.id) ? now.filter((id) => id !== obj.id) : [...now, obj.id];
            },
            // Group: the picked layers when the menu is on one of them, else the layer under it. Ungroup: a group, or a layer's own group.
            canGroup(obj) { return this.canPick(obj); },
            groupOf(obj) { return obj?.s25group || obj?.artgroup ? obj.groupId : (obj?.inGroup ? obj.groupId : null); },
            groupLayers(obj) {
                const ids = this.picked.includes(obj?.id) && this.picked.length > 1 ? this.picked : [obj?.id];
                const indexes = ids.filter((id) => /^s25_layer-\d+$/.test(id ?? '')).map((id) => Number(id.slice(10)));
                if (indexes.length) this.$wire.groupStage25dLayers(indexes);
                // Pictures of a flat scene: the pivot starts in the middle of them, measured on the canvas.
                const arts = indexes.length ? [] : ids.filter((id) => /^art_\d+$/.test(id ?? ''));
                if (arts.length) {
                    const host = this.artOverlay()?.host;
                    const box = host?.getBoundingClientRect();
                    const rects = arts.map((id) => host?.querySelector(`[data-layer-id="${id}"]`)?.getBoundingClientRect()).filter((r) => r && (r.width || r.height));
                    let px = 50, py = 50;
                    if (box?.width && rects.length) {
                        const l = Math.min(...rects.map((r) => r.left)), r = Math.max(...rects.map((r) => r.right));
                        const t = Math.min(...rects.map((r) => r.top)), b = Math.max(...rects.map((r) => r.bottom));
                        px = Math.round(((l + r) / 2 - box.left) / box.width * 10000) / 100;
                        py = Math.round(((t + b) / 2 - box.top) / box.height * 10000) / 100;
                    }
                    this.$wire.groupArtworkLayers(arts.map((id) => Number(id.slice(4))), px, py, box?.height ? box.width / box.height : null);
                }
                this.picked = [];
            },
            ungroup(obj) {
                const id = this.groupOf(obj);
                if (!id) return;
                if (obj.art || obj.artgroup) {
                    const box = this.artOverlay()?.host?.getBoundingClientRect();
                    window.__clearLayerGuard?.();
                    this.$wire.ungroupArtwork(id, box?.height ? box.width / box.height : null);
                    return;
                }
                this.$wire.ungroupStage25d(id);
            },
            // Pin to map: the same toggle as the inspector's switch (togglePin on the overlay), so the two always agree.
            togglePin(obj) {
                if (!obj?.pinnable) return;
                if (obj.art) this.artOverlay()?.togglePin?.(Number(obj.id.slice(4)));
                else window.__lessonTextLayer?.togglePin?.(obj.id);
                this._sig = null;
                this.refresh();
            },
            // Copy / Paste: the same object copy as Cmd-C / Cmd-V, so a paste in another scene lands where it was.
            copyObject(obj) {
                if (!obj || obj.bg) return;
                window.__objectClipboard?.copy([obj.id]);
            },
            pasteObjects() { window.__objectClipboard?.paste(); },
            // Same server route as Cmd-D (scene:duplicate-objects); the copy comes back selected.
            duplicateObject(obj) {
                if (!obj || obj.bg) return;
                window.__duplicateObjects([obj.id]);
            },
            // Hover "adjust" icon → select the object, then open its editor: focus a text box
            // (reveals its font/size/align toolbar) or surface the panel's side/colour bar.
            edit(obj) {
                this.select(obj);
                if (obj.bg || obj.art) return;   // select() already handled these
                document.querySelector(`[data-text-id="${obj.id}"] [contenteditable]`)?.focus();
            },
            locate(obj) {
                if (obj.bg) {
                    // Open Settings on the Selection tab, then scroll to and flash the row's section
                    // (the background controls, or the quiz questions). Opening was missing: the
                    // row used to scroll a panel that might not even be showing.
                    window.dispatchEvent(new CustomEvent('inspector-open'));
                    const panel = () => document.querySelector('aside[x-ref="inspectorPanel"]');
                    const find = () => panel()?.querySelector(obj.section === 'quiz' ? '[data-quiz-section]' : obj.section === 'choices' ? '[data-scene-links-inspector]' : '[data-bg-section]');
                    const flash = (target) => {
                        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
                        target.style.transition = 'box- .2s';
                        target.style.boxShadow = '0 0 0 2px #38bdf8';
                        setTimeout(() => { target.style.boxShadow = ''; }, 900);
                    };
                    if (find()) { flash(find()); return; }
                    // Not rendered yet (the Lesson tab was showing): switch, then look again.
                    this.$wire.call('openFormat').then(() => { const t = find(); if (t) flash(t); });
                    return;
                }
                const node = document.querySelector(`[data-text-id="${obj.id}"]`);
                if (!node) return;
                node.scrollIntoView({ block: 'center', behavior: 'smooth' });
                node.style.outline = '2px solid #38bdf8';
                node.style.outlineOffset = '2px';
                setTimeout(() => { node.style.outline = ''; node.style.outlineOffset = ''; }, 900);
            },
        };
    };

    // One selection bridge owns the inspector target. Text, backing panels, and clipart each
    // select their own Format controls; the background or empty stage returns to scene settings.
    (() => {
        if (window.__lessonSelectionBridgeMounted) return;
        window.__lessonSelectionBridgeMounted = true;

        let lastSelection = Symbol('initial-selection');
        window.addEventListener('scene-object-selected', (e) => {
            const id = (e.detail && e.detail.id) || '';
            const isArtwork = id.indexOf('art_') === 0;
            const isDiorama = id.indexOf('dio_') === 0;
            const isText = !!window.__lessonTextLayer?._texts?.some((text) => text.id === id);
            const isBalloon = id.indexOf('bal_') === 0;
            const isStage25d = id.indexOf('s25_') === 0;
            const isArtGroup = id.indexOf('grp_') === 0;   // a group of pictures (art-groups.js)
            const objectId = (isArtwork || isDiorama || isText || isBalloon || isStage25d || isArtGroup) ? id : '';
            if (objectId) window.dispatchEvent(new CustomEvent('inspector-open'));
            if (objectId === lastSelection) return;
            lastSelection = objectId;
            window.Livewire?.dispatch('scene:selection-changed', { objectId });
        });
        // Empty canvas / background selection is scene-level formatting, not object formatting.
        document.addEventListener('pointerdown', (e) => {
            const target = e.target instanceof Element ? e.target : null;
            if (!target?.closest('#lesson-canvas-root') || target.closest('[data-text-id], [data-layer-id], [data-balloon-id]')) return;
            window.__lessonTextLayer?.select?.('__bg__');
        });
        // Called from an inspector's Back button so selecting the same object later reopens it.
        window.__clearLayerGuard = () => { lastSelection = Symbol('cleared-selection'); };
    })();

    // Registered on BOTH alpine:init and livewire:navigated (idempotent). Without the navigated hook,
    // arriving in the wizard via a wire:navigate SPA link (e.g. from the preview / dashboard) left
    // $store.view undefined — the panel x-effects then threw and the View toolbar couldn't move panels.
    const __registerViewStore = () => {
        if (!window.Alpine || window.Alpine.store('view')) return;
        Alpine.store('view', {
            // Seeded from the open scene: false until the stage mounted showed the 2D icon grid for seconds and its pictures all downloaded.
            stage25d: @js($this->selectedSceneModel?->kind === 'stage25d'), scenes: true, objects: false, rulers: false, notes: false, script: true, layers: false, railLast: 176,
            // Not persisted: set from each scene:load, so Globe layers never shows over a slide.
            mapScene: false,
            // Which tab the bottom dock is showing: 'icons' | 'script'.
            bottomTab: 'script',
            // The Assets tab shows 'lesson' (In this lesson) or 'library' (the picking library). Not persisted.
            assetsView: 'lesson',
            objectsW: 208,   // object-list width (px); drag-resizable, ≤108px → icons-only
            init() {
                try { Object.assign(this, JSON.parse(localStorage.getItem('wizard.view') || '{}')); } catch (_) {}
                // Seed --rail-w / --objlist-w from the persisted widths so a dragged-narrow (compact)
                // rail or object list survives a reload / SPA navigation.
                if (!(this.railLast > 0)) this.railLast = 176;
                if (!(this.objectsW > 0)) this.objectsW = 208;
                document.documentElement.style.setProperty('--rail-w', this.scenes ? this.railLast + 'px' : '0px');
                document.documentElement.style.setProperty('--objlist-w', this.objects ? this.objectsW + 'px' : '0px');
            },
            _save() {
                localStorage.setItem('wizard.view', JSON.stringify({
                    scenes: this.scenes, objects: this.objects, rulers: this.rulers,
                    notes: this.notes, script: this.script, layers: this.layers, bottomTab: this.bottomTab,
                    railLast: this.railLast, objectsW: this.objectsW,
                }));
            },
            /** Show a tab of the bottom dock, opening the dock if it was hidden. */
            showTab(tab) { this.bottomTab = tab; this.script = true; this._save(); },
            toggleScenes() {
                const el = document.documentElement;
                if (this.scenes) {
                    const cur = parseFloat(getComputedStyle(el).getPropertyValue('--rail-w')) || this.railLast;
                    if (cur > 0) this.railLast = cur;
                    el.style.setProperty('--rail-w', '0px');
                    localStorage.setItem('wizard.rail.w', '0');
                    this.scenes = false;
                } else {
                    const w = this.railLast || 176;
                    el.style.setProperty('--rail-w', w + 'px');
                    localStorage.setItem('wizard.rail.w', String(w));
                    this.scenes = true;
                }
                this._save();
            },
            toggle(k) { this[k] = !this[k]; this._save(); },
            hide(k) { this[k] = false; this._save(); },
        });
    };
    document.addEventListener('alpine:init', __registerViewStore);
    document.addEventListener('livewire:navigated', __registerViewStore);
    // …and register NOW when Alpine has already booted. This script is pushed to the scripts stack,
    // so on some loads it runs AFTER alpine:init has fired — then neither listener ever calls it,
    // $store.view stays undefined, and every x-effect reading it throws (which kills the panels and
    // the preview mount). NB: never write a bare Blade directive name in these comments — Blade
    // compiles it even inside a JS comment.
    __registerViewStore();
    </script>
    @endpush

    {{-- Top toolbar: icon buttons, each described on hover (data-tooltip) and to screen readers. No text labels (Bart, 2026-10-16).
         Solid background (no opacity/blur) so the composition never shows through. wire:ignore
         keeps the 3s status poll from morphing the strip and snapping the Panel popover shut. --}}
    {{-- z-50: must out-stack the z-40 resize handles (rail + object list) — they are later
         fixed siblings, so at equal z they'd sit above this toolbar's DROPDOWNS and swallow
         clicks on menu items (View ▸ Object list was dead at the default rail width). --}}
    <div data-editor-toolbar class="fixed right-0 top-0 z-50 flex h-16 items-center justify-between px-3 left-0" style="background: var(--color-panel); border-bottom: 1px solid var(--color-panel-border)"
         wire:ignore
         {{-- fmtOpen/fmtView mirror the Format panel's state (broadcast by the aside via
              inspector-state) so toolbar buttons can show a proper OPEN state — the toolbar is
              wire:ignore and a sibling Alpine scope, so it can't read the panel directly. --}}
         x-data="{ addOpen: false, viewOpen: false, fmtOpen: false, fmtView: 'scene' }"
         x-init="$nextTick(() => window.dispatchEvent(new CustomEvent('inspector-state-request')))"
         x-on:inspector-state.window="fmtOpen = $event.detail.open; if ($event.detail.view) fmtView = $event.detail.view">
        {{-- Left group: View menu + Play + insert tools --}}
        <div class="flex items-stretch gap-0.5">
        {{-- The way out of the editor, in the bar with the rest of its buttons. --}}
        @php
            $isGuestDemo = (bool) auth()->user()?->isGuestDemo();
            $wizardExitLabel = $isGuestDemo ? __('Back to the home page') : __('Back to lessons');
        @endphp
        <a href="{{ $isGuestDemo ? route('home') : route('teacher.lessons.index') }}" wire:navigate data-editor-exit
           class="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-base-200 hover:text-primary"
           data-tooltip="{{ $wizardExitLabel }}" aria-label="{{ $wizardExitLabel }}">
            <x-ui.icon name="exit" class="h-6 w-6" />
        </a>
        {{-- View menu — show/hide workspace surfaces (Keynote's View) --}}
        <div class="relative">
            <button type="button" @click="viewOpen = !viewOpen"
                    class="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-base-200 hover:text-primary"
                    :class="viewOpen && 'bg-base-200 text-base-content'"
                    data-tour="view" data-tooltip="{{ __('Show or hide workspace panels') }}" aria-label="{{ __('View') }}">
                <x-ui.icon name="panels" class="h-6 w-6" />
            </button>
            <div x-show="viewOpen" x-cloak @click.outside="viewOpen = false" x-transition.opacity.duration.150ms
                 class="absolute left-0 top-full z-50 mt-1.5 w-56 rounded-xl border border-slate-700 bg-slate-900 p-1.5">
                <p class="px-2 py-1 text-prose uppercase tracking-widest text-panel-hint">{{ __('Show') }}</p>
                <template x-for="item in [
                    { k: 'scenes',  label: @js(__('Scenes')) },
                    { k: 'script',  label: @js(__('Bottom panel')) },
                    { k: 'objects', label: @js(__('Object list')) },
                    { k: 'rulers',  label: @js(__('Rulers')) },
                    { k: 'notes',   label: @js(__('Internal notes')) },
                    { k: 'layers',  label: @js(__('Globe layers')) },
                ]" :key="item.k">
                    <button type="button" x-show="item.k !== 'layers' || $store.view.mapScene"
                            @click="(item.k === 'scenes' ? $store.view.toggleScenes() : $store.view.toggle(item.k)); viewOpen = false"
                            class="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-200 hover:bg-base-200">
                        <span class="flex h-4 w-4 shrink-0 items-center justify-center text-primary">
                            <x-ui.icon name="check" class="h-3.5 w-3.5" x-show="$store.view[item.k]" stroke-width="2.5" />
                        </span>
                        <span x-text="item.label"></span>
                    </button>
                </template>
            </div>
        </div>

        <div class="mx-1 my-1.5 w-px bg-slate-700"></div>

        {{-- Play → the real player over the editor, from the selected scene (the play overlay below) --}}
        <button type="button" data-play-lesson
                onclick="Livewire.dispatch('lesson:play')"
                class="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-base-200 hover:text-primary"
                data-tour="play" data-tooltip="{{ __('Play the lesson') }}" aria-label="{{ __('Play the lesson') }}">
            <x-ui.icon name="play" class="h-6 w-6" />
        </button>

        {{-- The view switch: the scene being edited, or the story map with every scene and choice as cards and the lines
             between them (components/lesson/story-map, Bart 2026-11-26: "a switch view option to the scene view"). --}}
        <div class="flex items-center rounded-xl border border-panel-hairline" role="group" aria-label="{{ __('View') }}">
            <button type="button" aria-pressed="true"
                    class="grid h-11 w-11 place-items-center rounded-xl bg-selected text-card-action-label"
                    data-tooltip="{{ __('Scene') }}" aria-label="{{ __('Scene') }}">
                <x-ui.icon name="scene-view" class="h-6 w-6" />
            </button>
            <button type="button" data-story-map-open aria-pressed="false"
                    onclick="window.dispatchEvent(new CustomEvent('story-map-open'))"
                    class="grid h-11 w-11 place-items-center rounded-xl text-panel-icon transition hover:bg-base-200 hover:text-primary"
                    data-tooltip="{{ __('Story map') }}" aria-label="{{ __('Story map') }}">
                <x-ui.icon name="story-map" class="h-6 w-6" />
            </button>
        </div>

        {{-- Add and Draw: two buttons, because adding a layer and drawing are different acts. Add puts a
             layer on the scene (scenes are added in the rail, where they live); Draw is a mode you switch
             on and off: pen, line and arrow over the scene, each line its own layer (editor/draw-layer.js). --}}
        <div class="flex items-stretch gap-0.5" x-data="drawTool()" x-on:keydown.escape.window="on && stop()" data-draw-tool>
        <div class="relative">
            <button type="button" @click="addOpen = !addOpen"
                    class="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-base-200 hover:text-primary"
                    :class="addOpen && 'bg-base-200 text-base-content'"
                    aria-haspopup="menu" :aria-expanded="addOpen.toString()"
                    data-tour="add" data-tooltip="{{ __('Add text, a picture, a balloon or a video') }}" aria-label="{{ __('Add') }}">
                <x-ui.icon name="add" class="h-6 w-6" />
            </button>
            <div x-show="addOpen" x-cloak @click.outside="addOpen = false" x-transition.opacity.duration.150ms
                 class="absolute left-0 top-full z-50 mt-1.5 w-56 rounded-xl border border-slate-700 bg-base-300 p-1.5" role="menu">
                <button type="button" @click="window.dispatchEvent(new CustomEvent('lesson:add-text')); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="text" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('Text') }}</span>
                </button>
                {{-- Choices (Twine-style links): buttons that fade in over the scene when it ends, each jumping to a scene. --}}
                <button type="button" @click="$wire.addChoicesToScene(null); addOpen = false" data-add-choices
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <span class="h-4 w-4 shrink-0 text-panel-hint" x-html="window.__objIcons?.choices"></span>
                    <span>{{ __('Choices') }}</span>
                </button>
                <button type="button" @click="$wire.addBalloon(); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="balloon" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('Speech balloon') }}</span>
                </button>
                {{-- A sound word or a shouted word (ComicAmerica): a balloon kind with no bubble and no tail. --}}
                <button type="button" @click="$wire.addBalloon('sound'); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="sound-word" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('Sound word') }}</span>
                </button>
                <button type="button" @click="Livewire.dispatch('open-image-library'); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="image" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('Image') }}</span>
                </button>
                {{-- Icons open the dock's Icons tab rather than a modal: the whole point of the
                     panel is that the scene stays visible while you pick and drag. --}}
                <button type="button" @click="$store.view.showTab('icons'); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="assets" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('Assets') }}</span>
                </button>
                {{-- 3D model / video AS A LAYER (an iframe layer on top of the scene, like clipart). --}}
                {{-- Opens OUR picker (the paintings modal, searching Sketchfab) rather than a browser
                     prompt that asked the teacher to go and find a link somewhere else. --}}
                <button type="button" @click="$wire.openModelPicker(); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="model-3d" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('3D model') }}</span>
                </button>
                <button type="button" @click="const l = window.prompt(@js(__('Paste a YouTube / Vimeo link'))); if (l) $wire.addEmbedLayer(l, 'video'); addOpen = false"
                        class="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-200 hover:bg-base-200" role="menuitem">
                    <x-ui.icon name="video" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span>{{ __('Video') }}</span>
                </button>
                <div class="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-200 hover:bg-base-200" role="group" aria-label="{{ __('Add panel') }}">
                    <x-ui.icon name="panel-half" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <span class="flex-1">{{ __('Panel') }}</span>
                    <button type="button" @click="window.dispatchEvent(new CustomEvent('lesson:add-rect', { detail: { side: 'left' } })); addOpen = false"
                            class="rounded border border-slate-600 px-1.5 py-0.5 text-xs text-slate-300 transition hover:border-primary hover:text-primary">{{ __('Left') }}</button>
                    <button type="button" @click="window.dispatchEvent(new CustomEvent('lesson:add-rect', { detail: { side: 'right' } })); addOpen = false"
                            class="rounded border border-slate-600 px-1.5 py-0.5 text-xs text-slate-300 transition hover:border-primary hover:text-primary">{{ __('Right') }}</button>
                </div>
            </div>
        </div>
        {{-- Draw works on the 2D stage's artwork. Where there is none (a 3D scene) the button is greyed and says why. --}}
        <button type="button" x-on:click="toggle()" :aria-pressed="on.toString()" data-draw-toggle :disabled="!available"
                class="grid h-11 w-11 place-items-center rounded-xl text-slate-300 transition hover:bg-base-200 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                :class="on && 'bg-base-200 text-primary'"
                :data-tooltip="available ? @js(__('Draw on the scene')) : @js(__('Drawing works on 2D scenes'))"
                aria-label="{{ __('Draw') }}">
            <x-ui.icon name="draw" class="h-6 w-6" />
        </button>
            <div x-show="on" x-cloak class="fixed left-1/2 top-16 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-box border border-base-300 bg-base-200 px-3 py-2" data-draw-strip>
                <div class="join">
                    <button type="button" class="btn btn-sm join-item" :class="tool === 'pen' && 'btn-primary'" x-on:click="pick('tool', 'pen')">{{ __('Pencil') }}</button>
                    <button type="button" class="btn btn-sm join-item" :class="tool === 'line' && 'btn-primary'" x-on:click="pick('tool', 'line')">{{ __('Line') }}</button>
                    <button type="button" class="btn btn-sm join-item" :class="tool === 'arrow' && 'btn-primary'" x-on:click="pick('tool', 'arrow')">{{ __('Arrow') }}</button>
                    <button type="button" class="btn btn-sm join-item" :class="tool === 'eraser' && 'btn-primary'" x-on:click="pick('tool', 'eraser')" data-draw-eraser>{{ __('Eraser') }}</button>
                </div>
                <div class="flex items-center gap-1.5" role="group" aria-label="{{ __('Colour') }}" :class="tool === 'eraser' && 'opacity-40'">
                    <template x-for="c in colours" :key="c">
                        <button type="button" class="h-8 w-8 rounded-full border-2" :style="`background:${c}`"
                                :class="colour === c ? 'border-sky-400' : 'border-base-300'" x-on:click="pick('colour', c)" :aria-label="c"></button>
                    </template>
                </div>
                <div class="flex items-center gap-1" role="group" aria-label="{{ __('Thickness') }}">
                    <template x-for="w in widths" :key="w">
                        <button type="button" class="btn btn-ghost btn-sm btn-square" :class="width === w && 'bg-base-300'" x-on:click="pick('width', w)" :aria-label="w">
                            <span class="block rounded-full bg-base-content" :style="`width:${w + 2}px;height:${w + 2}px`"></span>
                        </button>
                    </template>
                </div>
                <span class="loading loading-spinner loading-xs" x-show="busy > 0"></span>
                <button type="button" class="btn btn-sm" x-on:click="stop()">{{ __('Done') }}</button>
            </div>
        </div>
        </div>

        {{-- Right group: who else is here | Help | Settings, then Publish in the far corner --}}
        <div class="flex items-stretch gap-0.5">
        <x-editor.offline-copy-badge :lesson="$lesson" />
        <x-editor.collab-people :lesson="$lesson" />
        {{-- Help leaves the lesson (a new tab, the help centre), so a divider keeps it apart from
             the two things you do TO the lesson. Bart tried it centred first: it read as weird. --}}
        {{-- What is wrong with the lesson (LessonProblems): hidden when nothing is; red when the class
             will notice, amber when a scene only plays an older voice. Opens the Problems view. --}}
        @if ($problemCount = count($this->problems))
            @php $problemSeverity = \App\Support\LessonProblems::worst($this->problems); @endphp
            <button type="button" wire:click="openProblems"
                    data-problems-count="{{ $problemCount }}" data-severity="{{ $problemSeverity }}"
                    data-tooltip="{{ trans_choice('{1} 1 problem in this lesson|[2,*] :count problems in this lesson', $problemCount, ['count' => $problemCount]) }}"
                    aria-label="{{ trans_choice('{1} 1 problem in this lesson|[2,*] :count problems in this lesson', $problemCount, ['count' => $problemCount]) }}"
                    @class(['flex h-11 items-center gap-1 self-center rounded-xl px-2 text-sm font-semibold transition hover:bg-base-200',
                            'text-error' => $problemSeverity === \App\Support\LessonProblems::BLOCKS,
                            'text-warning' => $problemSeverity !== \App\Support\LessonProblems::BLOCKS])>
                <x-ui.icon name="problem" class="h-6 w-6" /><span>{{ $problemCount }}</span>
            </button>
        @endif
        <a href="{{ route('help.index') }}#edit" target="_blank" rel="noopener"
           class="grid h-11 w-11 place-items-center self-center rounded-xl text-panel-hint transition hover:bg-base-200 hover:text-primary"
           data-tooltip="{{ __('How the editor works') }}" aria-label="{{ __('Help') }}">
            <x-ui.icon name="help" class="h-6 w-6" />
                    </a>
        <div class="mx-1 my-1.5 w-px bg-slate-700"></div>
        {{-- Settings — the one panel. What it shows is picked by the tabs at its top: the
             selection (scene, layer, text, background, quiz, title screen) or the lesson. This
             used to be two buttons, Format and Settings, for one panel. --}}
        <button type="button"
                @click="window.dispatchEvent(new CustomEvent('inspector-toggle'))"
                class="grid h-11 w-11 place-items-center self-center rounded-xl text-slate-300 transition hover:bg-base-200 hover:text-primary"
                data-tour="settings"
                :class="fmtOpen && 'bg-base-200 text-base-content'"
                data-tooltip="{{ __('Settings') }}" aria-label="{{ __('Settings') }}">
            <x-ui.icon name="inspector" class="h-6 w-6" />
                    </button>

        {{-- Publishing belongs to account holders. A landing-page demo guest is editing a
             throwaway copy (App\Services\GuestDemoSession), so the Publish menu is replaced by
             the one thing that would make their edits keepable. --}}
        @if (auth()->user()?->isGuestDemo())
        <a href="{{ route('login') }}"
           class="flex min-w-14 flex-col items-center gap-1 whitespace-nowrap rounded-xl px-1.5 py-1.5 text-primary transition hover:bg-base-200"
           data-tooltip="{{ __('Create an account to keep this lesson') }}" aria-label="{{ __('Create an account') }}">
            <x-ui.icon name="account-add" class="h-6 w-6" />
            <span class="text-2xs font-medium">{{ __('Sign up') }}</span>
        </a>
        @elseif (! auth()->user()?->canManage($lesson))
            {{-- An editor the owner let in: who sees the lesson stays the owner's call (claimOwnerOnlyMethods). --}}
        @else
        {{-- Publish — who can see this lesson: share it with other teachers, publish it to a class
             now, or schedule that. Share lives here because it is the other visibility decision:
             Publish decides whether a CLASS can play it, Share whether other TEACHERS can find
             and copy it. `shared` is local because the toolbar is wire:ignore and never
             re-renders; it takes the server's answer, since sharing can be refused. --}}
        <div x-data="{ open: false, when: '', shared: @js((bool) $lesson->is_public), visibility: @js($lesson->visibility->value) }" class="relative self-center" @click.outside="open = false" @keydown.escape.window="open = false">
            <button type="button" @click="open = !open"
                    class="grid h-11 w-11 place-items-center rounded-xl text-primary transition hover:bg-base-200"
                    :class="open && 'bg-primary/15'"
                    data-tour="publish"
                    data-tooltip="{{ __('Publish') }}" aria-label="{{ __('Publish') }}">
                @php
                    $statusColor = match (true) {
                        $lesson->status === \App\Enums\LessonStatus::Published => 'fill-success',
                        $lesson->scheduled_publish_at !== null => 'fill-primary',
                        default => 'fill-purple-500',
                    };
                @endphp
                {{-- The icon, with the lesson's state as a dot over its top-right corner. --}}
                <span class="relative block h-6 w-6">
                    <x-ui.icon name="publish" class="h-6 w-6" />
                    <svg viewBox="0 0 24 24" class="pointer-events-none absolute inset-0 h-6 w-6" overflow="visible" aria-hidden="true">
                        <circle cx="20" cy="4" r="4" class="{{ $statusColor }} stroke-slate-900" stroke-width="1.5" />
                    </svg>
                </span>
                            </button>
            <div x-show="open" x-transition x-cloak
                 class="absolute right-0 top-full z-70 mt-1 w-64 rounded-xl border border-slate-700 bg-base-300 p-2 text-left">
                {{-- The code the class types to open the lesson (historyportal.eu/CODE). Local state like
                     `shared` above: the toolbar never re-renders, so the menu keeps the server's answer.
                     A replaced code keeps opening the lesson (App\Support\LessonCode). --}}
                <div x-data="{
                        code: @js((string) $lesson->lesson_code),
                        draft: '', editing: false, saving: false, error: '', copied: false,
                        get link() { return @js(url('/')) + '/' + this.code },
                        edit() { this.draft = this.code; this.error = ''; this.editing = true; this.$nextTick(() => this.$refs.codeInput.select()) },
                        async save() {
                            const wanted = this.draft.trim().toUpperCase();
                            if (wanted === this.code) { this.editing = false; return }
                            this.saving = true;
                            const r = await $wire.changeLessonCode(wanted);
                            this.saving = false;
                            this.code = r.code;
                            this.error = r.error || '';
                            if (!r.error) this.editing = false;
                        },
                        async copy() {
                            try { await navigator.clipboard.writeText(this.link) } catch (e) { return }
                            this.copied = true; setTimeout(() => this.copied = false, 1500);
                        },
                     }"
                     class="mb-2 border-b border-slate-700/50 px-1 pb-2" data-lesson-code>
                    <span class="mb-1 block text-2xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Lesson code') }}</span>
                    <div x-show="!editing" class="flex items-center gap-1">
                        <span class="min-w-0 flex-1 truncate font-mono text-base font-semibold tracking-widest text-slate-100" x-text="code"></span>
                        <button type="button" @click="copy()"
                                class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-300 transition hover:bg-base-200 hover:text-slate-100"
                                data-tooltip="{{ __('Copy link') }}" aria-label="{{ __('Copy link') }}">
                            <span x-show="!copied"><x-ui.icon name="copy" /></span>
                            <span x-show="copied" x-cloak class="text-success"><x-ui.icon name="check" /></span>
                        </button>
                        <button type="button" @click="edit()"
                                class="h-8 shrink-0 rounded-lg px-2 text-xs font-medium text-primary transition hover:bg-base-200">
                            {{ __('Change') }}
                        </button>
                    </div>
                    <span x-show="!editing" class="mt-0.5 block truncate text-2xs text-panel-hint" x-text="link.replace(/^https?:\/\//, '')"></span>
                    <form x-show="editing" x-cloak @submit.prevent="save()" class="flex items-center gap-1">
                        <input type="text" x-ref="codeInput" x-model="draft" maxlength="{{ \App\Support\LessonCode::MAX }}"
                               @input="draft = draft.toUpperCase().replace(/[^A-Z0-9]/g, ''); error = ''"
                               @keydown.escape.stop="editing = false"
                               autocomplete="off" spellcheck="false" aria-label="{{ __('Lesson code') }}"
                               class="input input-sm input-bordered min-w-0 flex-1 bg-slate-900 font-mono uppercase tracking-widest" />
                        <button type="submit" :disabled="saving || draft.length < {{ \App\Support\LessonCode::MIN }}"
                                class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-slate-950 transition hover:brightness-110 disabled:opacity-40"
                                data-tooltip="{{ __('Save') }}" aria-label="{{ __('Save') }}">
                            <x-ui.icon name="check" stroke-width="2" />
                        </button>
                        <button type="button" @click="editing = false"
                                class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-300 transition hover:bg-base-200"
                                data-tooltip="{{ __('Cancel') }}" aria-label="{{ __('Cancel') }}">
                            <x-ui.icon name="close" />
                        </button>
                    </form>
                    <p x-show="editing && error" x-cloak x-text="error" class="mt-1 text-2xs text-error" role="alert"></p>
                    <p x-show="editing && !error" x-cloak class="mt-1 text-2xs text-panel-hint">
                        {{ __(':min to :max letters or numbers. Links with the old code keep opening this lesson.', ['min' => \App\Support\LessonCode::MIN, 'max' => \App\Support\LessonCode::MAX]) }}
                    </p>
                </div>
                {{-- Who can find it once published, as on YouTube: listed, by code only, or the owner alone. --}}
                <label class="mb-2 flex items-center justify-between gap-3 border-b border-slate-700/50 px-1 pb-2" data-lesson-visibility>
                    <span class="text-sm text-slate-200">{{ __('Who can find it') }}</span>
                    <select class="select select-sm w-32 shrink-0 bg-slate-900" x-model="visibility"
                            @change="visibility = await $wire.setVisibility(visibility)">
                        @foreach (\App\Enums\LessonVisibility::cases() as $option)
                            <option value="{{ $option->value }}" title="{{ $option->hint() }}">{{ $option->label() }}</option>
                        @endforeach
                    </select>
                </label>
                <label class="mb-2 flex cursor-pointer items-center justify-between gap-3 border-b border-slate-700/50 px-1 pb-2">
                    <span class="text-sm text-slate-200">{{ __('Share with every teacher') }}</span>
                    <input type="checkbox" class="toggle toggle-sm shrink-0" :checked="shared"
                           @change="shared = await $wire.toggleSharing()" />
                </label>
                <button type="button" @click="open = false; Livewire.dispatch('lesson:publish')"
                        class="flex w-full items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-slate-950 transition hover:brightness-110">
                    <x-ui.icon name="publish" class="h-4 w-4" stroke-width="2" />
                    {{ __('Publish now') }}
                </button>
                <div class="mt-2 border-t border-slate-700/50 pt-2">
                    <span class="mb-1 block text-2xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Schedule for later') }}</span>
                    <input type="datetime-local" x-model="when"
                           class="input input-xs input-bordered w-full bg-slate-900" />
                    <button type="button" x-bind:disabled="!when"
                            @click="if (when) { $wire.schedulePublish(when); open = false }"
                            class="mt-1.5 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700 disabled:opacity-40">
                        <x-ui.icon name="schedule" class="h-4 w-4" />
                        {{ __('Schedule') }}
                    </button>
                </div>
                @if ($lesson->scheduled_publish_at)
                    <div class="mt-2 flex items-center justify-between gap-2 border-t border-slate-700/50 pt-2 text-2xs text-primary">
                        <span>{{ __('Scheduled') }}: {{ $lesson->scheduled_publish_at->isoFormat('D MMM, HH:mm') }}</span>
                        <button type="button" wire:click="cancelSchedule" class="text-error/80 underline hover:text-error">{{ __('Cancel') }}</button>
                    </div>
                @endif
            </div>
        </div>
        @endif

        </div>
    </div>

    {{-- ══ View surfaces (toggled by the View menu) ══════════════════════════════════ --}}

    {{-- Rulers — hug the actual canvas stage (top edge + left edge), positioned by JS so they
         always sit flush against the canvas and shift right when the rail/object list push it.
         The canvas reserves --ruler-w on its top & left so the rulers never overlap it. --}}
    {{-- Visibility AND position are driven entirely by the JS below (not Alpine x-show), so neither
         the 3s Livewire poll nor an Alpine re-init can flicker them. wire:ignore keeps the poll off
         their JS-injected number labels. --}}
    <div id="ruler-top" wire:ignore class="pointer-events-none fixed z-30"
         style="display:none; background: #0f172a repeating-linear-gradient(to right, rgba(148,163,184,.5) 0 1px, transparent 1px 50px);
                border-bottom: 1px solid rgba(148,163,184,.3);"></div>
    <div id="ruler-left" wire:ignore class="pointer-events-none fixed z-30"
         style="display:none; background: #0f172a repeating-linear-gradient(to bottom, rgba(148,163,184,.5) 0 1px, transparent 1px 50px);
                border-right: 1px solid rgba(148,163,184,.3);"></div>
    @push('scripts')
    <script>
    (() => {
        const RW = 20;
        // Number labels every 100px, origin (0) at the canvas top-left corner — like Keynote.
        const buildLabels = (el, len, axis) => {
            const key = Math.round(len / 100);
            let layer = el.querySelector('.ruler-nums');
            if (el._len === key && layer) return;   // rebuild on a 100px change or if morphed away
            el._len = key;
            if (!layer) {
                layer = document.createElement('div');
                layer.className = 'ruler-nums';
                layer.style.cssText = 'position:absolute;inset:0;overflow:hidden';
                el.appendChild(layer);
            }
            let html = '';
            for (let n = 0; n <= len; n += 100) {
                html += axis === 'x'
                    ? `<span style="position:absolute;left:${n + 2}px;bottom:1px;font-size:var(--text-2xs);line-height:1;color:#94a3b8;font-variant-numeric:tabular-nums">${n}</span>`
                    : `<span style="position:absolute;top:${n + 1}px;left:2px;font-size:var(--text-2xs);line-height:1;color:#94a3b8;font-variant-numeric:tabular-nums">${n}</span>`;
            }
            layer.innerHTML = html;
        };
        const boot = () => {
            const canvas = document.getElementById('lesson-canvas-root');
            const top = document.getElementById('ruler-top');
            const left = document.getElementById('ruler-left');
            if (!canvas || !top || !left) return;
            const place = () => {
                const r = canvas.getBoundingClientRect();
                Object.assign(top.style, { left: `${r.left}px`, top: `${r.top - RW}px`, width: `${r.width}px`, height: `${RW}px` });
                Object.assign(left.style, { left: `${r.left - RW}px`, top: `${r.top}px`, width: `${RW}px`, height: `${r.height}px` });
                buildLabels(top, r.width, 'x');
                buildLabels(left, r.height, 'y');
            };
            const tick = () => {
                const on = !!window.Alpine?.store('view')?.rulers;
                const disp = on ? 'block' : 'none';
                if (top.style.display !== disp) { top.style.display = disp; left.style.display = disp; }
                if (on) place();
            };
            window.__placeRulers = tick;   // View x-effect nudges visibility + position on toggle
            tick();
            new ResizeObserver(() => { if (window.Alpine?.store('view')?.rulers) place(); }).observe(canvas);
            window.addEventListener('resize', tick);
            // A light poll keeps the rulers glued to the stage through rail / object-list shifts.
            setInterval(tick, 120);
        };
        if (document.readyState !== 'loading') boot();
        else document.addEventListener('DOMContentLoaded', boot);
        document.addEventListener('livewire:navigated', boot);
    })();
    </script>
    @endpush

    {{-- Ruler guides — drag from a ruler onto the stage to drop a dotted guide line with a live
         pixel label. Guides are magnetic: an object snaps when dragged within 10px (the snap
         helper is read by TextOverlayLayer). Session-only; shown with the rulers. --}}
    @push('scripts')
    <script>
    (() => {
        const AMBER = '#f59e0b';  // amber-500, the theme primary (a canvas cannot read the token)
        const boot = () => {
            const canvas = document.getElementById('lesson-canvas-root');
            const rTop = document.getElementById('ruler-top');
            const rLeft = document.getElementById('ruler-left');
            if (!canvas || !rTop || !rLeft) return;
            document.getElementById('guide-host')?.remove();   // fresh start (SPA nav recreates the canvas)

            const host = document.createElement('div');
            host.id = 'guide-host';
            host.style.cssText = 'position:fixed;z-index:20;pointer-events:none;overflow:visible';
            document.body.appendChild(host);

            const label = document.createElement('div');
            label.style.cssText = 'position:fixed;z-index:60;pointer-events:none;display:none;background:' + AMBER +
                ';color:#1a1206;font:600 10px/1.4 ui-sans-serif,system-ui;padding:1px 5px;border-radius:3px;font-variant-numeric:tabular-nums';
            document.body.appendChild(label);
            const showLabel = (x, y, t) => { label.textContent = t; label.style.left = (x + 12) + 'px'; label.style.top = (y + 12) + 'px'; label.style.display = 'block'; };
            const hideLabel = () => { label.style.display = 'none'; };

            const guides = [];
            let idc = 0;
            const rect = () => canvas.getBoundingClientRect();

            const layout = () => {
                const r = rect();
                host.style.display = window.Alpine?.store('view')?.rulers ? 'block' : 'none';
                host.style.left = r.left + 'px'; host.style.top = r.top + 'px';
                host.style.width = r.width + 'px'; host.style.height = r.height + 'px';
                for (const g of guides) {
                    if (g.axis === 'v') {
                        g.el.style.cssText = `position:absolute;top:0;bottom:0;left:${g.frac * r.width}px;width:9px;margin-left:-4px;pointer-events:auto;cursor:ew-resize`;
                        g.line.style.cssText = 'position:absolute;left:4px;top:0;bottom:0;border-left:1px dotted ' + AMBER;
                    } else {
                        g.el.style.cssText = `position:absolute;left:0;right:0;top:${g.frac * r.height}px;height:9px;margin-top:-4px;pointer-events:auto;cursor:ns-resize`;
                        g.line.style.cssText = 'position:absolute;top:4px;left:0;right:0;border-top:1px dotted ' + AMBER;
                    }
                }
            };

            const moveTo = (g, cx, cy) => {
                const r = rect();
                if (g.axis === 'v') { const px = Math.max(0, Math.min(r.width, cx - r.left)); g.frac = px / r.width; showLabel(cx, cy, 'X ' + Math.round(px)); }
                else { const py = Math.max(0, Math.min(r.height, cy - r.top)); g.frac = py / r.height; showLabel(cx, cy, 'Y ' + Math.round(py)); }
                layout();
            };
            const offCanvas = (cx, cy) => { const r = rect(); return cx < r.left - 10 || cx > r.right + 10 || cy < r.top - 10 || cy > r.bottom + 10; };
            const del = (g) => { g.el.remove(); const i = guides.indexOf(g); if (i >= 0) guides.splice(i, 1); };

            const startDrag = (g, cx, cy) => {
                moveTo(g, cx, cy);
                const mv = (ev) => moveTo(g, ev.clientX, ev.clientY);
                const up = (ev) => {
                    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
                    hideLabel();
                    if (offCanvas(ev.clientX, ev.clientY)) del(g);
                };
                window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
            };

            const add = (axis) => {
                const el = document.createElement('div'); const line = document.createElement('div');
                el.appendChild(line); host.appendChild(el);
                const g = { id: ++idc, axis, frac: 0, el, line };
                el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); startDrag(g, e.clientX, e.clientY); });
                guides.push(g); return g;
            };

            const pull = (ruler, axis) => {
                ruler.style.pointerEvents = 'auto';
                ruler.style.cursor = axis === 'v' ? 'ew-resize' : 'ns-resize';
                ruler.addEventListener('pointerdown', (e) => { e.preventDefault(); startDrag(add(axis), e.clientX, e.clientY); });
            };
            pull(rLeft, 'v'); pull(rTop, 'h');

            // Magnetic snap — TextOverlayLayer calls this with the dragged object's screen rect.
            window.__guides = {
                snap(objRect) {
                    const r = rect(), T = 10; let dx = 0, dy = 0, bestX = T, bestY = T;
                    for (const g of guides) {
                        if (g.axis === 'v') {
                            const gx = r.left + g.frac * r.width;
                            for (const ox of [objRect.left, (objRect.left + objRect.right) / 2, objRect.right]) {
                                const d = gx - ox; if (Math.abs(d) <= bestX) { bestX = Math.abs(d); dx = d; }
                            }
                        } else {
                            const gy = r.top + g.frac * r.height;
                            for (const oy of [objRect.top, (objRect.top + objRect.bottom) / 2, objRect.bottom]) {
                                const d = gy - oy; if (Math.abs(d) <= bestY) { bestY = Math.abs(d); dy = d; }
                            }
                        }
                    }
                    return { dx, dy };
                },
                // Screen-x of every vertical guide + the canvas rect — TextOverlayLayer uses these
                // to auto-align a fresh title to a ruler dropped on the left half of the stage.
                verticals() {
                    const r = rect();
                    return { rect: r, xs: guides.filter(g => g.axis === 'v').map(g => r.left + g.frac * r.width) };
                },
            };

            layout();
            new ResizeObserver(layout).observe(canvas);
            window.addEventListener('resize', layout);
            setInterval(layout, 150);
        };
        if (document.readyState !== 'loading') boot();
        else document.addEventListener('DOMContentLoaded', boot);
        document.addEventListener('livewire:navigated', boot);
    })();
    </script>
    @endpush

    {{-- Object list — a full-height panel docked to the right of the Scenes rail. Lists the
         scene's objects (title/text boxes, backing panels); click to flash-locate on the stage.
         Drag its right edge to resize; drag it narrow (≤108px) and it collapses to icons-only
         (labels + adjust hidden, icons centred) so layers can still be reordered in a sliver. --}}
    {{-- Compact (icons-only) toggled by data-compact (set from the panel's clientWidth in the
         objectList Alpine). NOT a CSS container query: container-type would establish a containing
         block for SortableJS's position:fixed reorder ghost and break the layer-drag interaction. --}}
    <style>
        [data-objlist-col][data-compact] [data-obj-label] { display: none !important; }
        [data-objlist-col][data-compact] [data-obj-eye], [data-objlist-col][data-compact] [data-obj-lock] { display: none !important; }
        [data-objlist-col][data-compact] [data-obj-row] { justify-content: center; padding-left: 0.25rem; padding-right: 0.25rem; gap: 0; }
    </style>
    <div x-show="$store.view.objects" x-cloak x-data="objectList()" x-init="init()"
         @scene-objects-changed.window="refresh()"
         @timeline-keying.window="keyingTick++"
         @scene-object-selected.window="selectedId = $event.detail.id"
         data-objlist-col :data-compact="$data.compact ? '1' : null"
         class="fixed z-30 overflow-hidden"
         style="left: var(--rail-w, 11rem); width: var(--objlist-w, 13rem); top: 4rem; bottom: 0;">
        <div class="lp-panel-surface" aria-hidden="true"></div>
        {{-- wire:ignore: Alpine draws these rows. A Livewire morph re-inits them outside their x-for, where `obj` does not exist. --}}
        <div x-ref="list" wire:ignore class="h-full space-y-0.5 overflow-y-auto p-1.5">
            <template x-for="obj in items" :key="obj.id">
                {{-- The whole row is the drag handle (grab cursor); only the adjust button opts out.
                     Text and clipart rows reorder; the background is pinned to the bottom ([data-bg]). --}}
                <div :data-obj-id="obj.bg ? null : obj.id" :data-bg="obj.bg ? '1' : null" :data-dio="obj.dio ? '1' : null" :data-s25="obj.s25 ? '1' : null" :data-s25sky="obj.s25sky ? '1' : null" :data-bal="obj.bal ? '1' : null" :data-s25group="obj.s25group ? '1' : null" :data-artgroup="obj.artgroup ? '1' : null"
                     data-obj-row
                     @click="($event.shiftKey || $event.metaKey || $event.ctrlKey) && canPick(obj) ? togglePicked(obj) : select(obj)"
                     @contextmenu.prevent="openMenu(obj, $event)"
                     :class="[
                        obj.bg || obj.bal || obj.dio || obj.s25sky ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing',
                        selectedId === obj.id || picked.includes(obj.id) ? 'bg-sky-500/15 text-sky-100 ring-1 ring-sky-400/50' : 'text-slate-200 hover:bg-slate-800',
                        obj.inGroup ? 'pl-6' : '', obj.group ? 'cursor-default! hover:bg-transparent' : '',
                     ]"
                     class="group flex w-full select-none items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-sm">
                    {{-- The kind icon names the row; it does nothing. Hiding is the eye after the label. --}}
                    <span class="shrink-0 text-panel-hint" x-html="iconSvg(obj)" aria-hidden="true" :title="obj.label"></span>
                    <span data-obj-label class="flex-1 truncate" :class="isHidden(obj) && 'opacity-70'" x-text="obj.label"></span>
                    {{-- Hide and show, as an eye (Bart 2026-11-17 put it on the kind icon, where nobody looked for it). It is the
                         timeline eye's own state (window.__timelineKeying, anim/timeline-panel.js), so the two always agree; a
                         working state, never saved. Shown on hover, and always while the object is hidden so a hidden row says so.
                         NOT data-nodrag: a press that moves still drags the row (Sortable starts after 4 px). Kinds the eye
                         cannot hide (camera, World, sky, terrain, diorama items) have none. --}}
                    <template x-if="hideTarget(obj)">
                        <button type="button" @click.stop="toggleHidden(obj)" data-obj-eye
                                :aria-pressed="isHidden(obj) ? 'true' : 'false'"
                                :aria-label="isHidden(obj) ? @js(__('Show')) : @js(__('Hide'))"
                                :data-tooltip="isHidden(obj) ? @js(__('Show')) : @js(__('Hide'))"
                                :class="isHidden(obj) ? 'grid' : 'hidden group-hover:grid group-focus-within:grid'"
                                class="-my-1.5 h-8 w-8 shrink-0 cursor-pointer place-items-center rounded text-panel-hint hover:text-base-content">
                            <span x-show="!isHidden(obj)">{!! \App\Support\UiIcon::svg('visible', ['class' => 'h-4 w-4']) !!}</span>
                            <span x-show="isHidden(obj)" x-cloak>{!! \App\Support\UiIcon::svg('hidden', ['class' => 'h-4 w-4']) !!}</span>
                        </button>
                    </template>
                    {{-- Locked: a lock that stays on the row's right edge (after the eye, so a hover never moves it); a click unlocks (Figma's layer list). --}}
                    <template x-if="obj.locked">
                        <button type="button" @click.stop="setLocked(obj, false)" data-obj-lock
                                aria-label="{{ __('Unlock') }}" data-tooltip="{{ __('Unlock') }}"
                                class="-my-1.5 grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded text-panel-hint hover:text-base-content">
                            {!! \App\Support\UiIcon::svg('lock', ['class' => 'h-4 w-4']) !!}
                        </button>
                    </template>
                </div>
            </template>
        </div>
        {{-- The layer menu: a right-click on a row, as in Figma's and Keynote's layer lists (Bart 2026-11-19: the row's "..."
             clashed with the eye), and on the layer itself on the canvas (Bart 2026-11-25, as in Photoshop). ⌘C, ⌘V, ⌘D and ⌫
             do the same as these items. One native popover, opened at the pointer: the top layer, so no overflow clips it, and
             Escape or a click outside closes it. Teleported to <body>: it opens over the canvas while the list is hidden, and
             a Livewire morph never resets its position. --}}
        <div wire:ignore>
        <template x-teleport="body">
        <ul popover data-obj-menu
            class="menu m-0 hidden w-52 open:flex rounded-box border border-base-300 bg-base-200 p-1 text-sm shadow-none"
            style="position: fixed; inset: auto;">
            <li x-show="!pasteOnly && menuObj && !menuObj.bal && !menuObj.s25sky && !menuObj.dio && !menuObj.s25group && !menuObj.artgroup">
                <button type="button" @click="closeMenu(); copyObject(menuObj)">
                    <x-ui.icon name="copy" />
                    {{ __('Copy') }}
                    <span class="ml-auto opacity-60">⌘C</span>
                </button>
            </li>
            <li x-show="canPaste">
                <button type="button" @click="closeMenu(); pasteObjects()">
                    <x-ui.icon name="paste" />
                    {{ __('Paste') }}
                    <span class="ml-auto opacity-60">⌘V</span>
                </button>
            </li>
            <li x-show="!pasteOnly && menuObj && !menuObj.bal && !menuObj.s25sky && !menuObj.s25group && !menuObj.artgroup">
                <button type="button" @click="closeMenu(); duplicateObject(menuObj)">
                    <x-ui.icon name="duplicate" />
                    {{ __('Duplicate') }}
                    <span class="ml-auto opacity-60">⌘D</span>
                </button>
            </li>
            <li x-show="!pasteOnly && canLock(menuObj)">
                <button type="button" @click="closeMenu(); setLocked(menuObj, !menuObj.locked)">
                    <span x-show="!menuObj?.locked"><x-ui.icon name="lock" /></span>
                    <span x-show="menuObj?.locked" x-cloak><x-ui.icon name="unlock" /></span>
                    <span x-text="menuObj?.locked ? @js(__('Unlock')) : @js(__('Lock'))"></span>
                </button>
            </li>
            <li x-show="!pasteOnly && canGroup(menuObj)">
                <button type="button" @click="closeMenu(); groupLayers(menuObj)" data-obj-menu-group>
                    <x-ui.icon name="layer-group" />
                    {{ __('Group') }}
                    <span class="ml-auto opacity-60">⌘G</span>
                </button>
            </li>
            <li x-show="!pasteOnly && groupOf(menuObj)">
                <button type="button" @click="closeMenu(); ungroup(menuObj)" data-obj-menu-ungroup>
                    <x-ui.icon name="layer-group" />
                    {{ __('Ungroup') }}
                    <span class="ml-auto opacity-60">⇧⌘G</span>
                </button>
            </li>
            <li x-show="!pasteOnly && menuObj?.pinnable">
                <button type="button" @click="closeMenu(); togglePin(menuObj)">
                    <x-ui.icon name="pin" />
                    <span x-text="menuObj?.pinned ? @js(__('Unpin from map')) : @js(__('Pin to map'))"></span>
                </button>
            </li>
            <li x-show="!pasteOnly">
                <button type="button" class="text-error" @click="closeMenu(); deleteObject(menuObj)">
                    <x-ui.icon name="delete" />
                    {{ __('Delete') }}
                    <span class="ml-auto opacity-60">⌫</span>
                </button>
            </li>
        </ul>
        </template>
        </div>
    </div>

    {{-- Object-list resize handle — sits at the panel's right edge (rail + objlist). Drag to
         resize; it stops at the icons, and a pull to the rail edge hides it (View ▸ Object list
         re-opens). Only rendered while the list is shown. --}}
    <x-ui.resize-handle axis="x" id="objlist-resize" wire:ignore x-show="$store.view.objects" x-cloak
                        class="fixed z-40 -ml-1"
                        style="left: calc(var(--rail-w, 11rem) + var(--objlist-w, 13rem)); top: 4rem; bottom: var(--work-bottom, 0px)"
                        label="{{ __('Resize object list (arrow keys)') }}" />
    @push('scripts')
    <script>
    (() => {
        const rootEl = document.documentElement;   // --objlist-w lives on <html> so the stage inherits it
        const railW = () => parseFloat(getComputedStyle(rootEl).getPropertyValue('--rail-w')) || 0;
        const clamp = (v) => Math.max(0, Math.min(320, v));
        // Dragging narrow stops at the icon (its left padding kept); only a pull to the very edge
        // hides the list (Bart, 2026-09-29: it hid too early, while the icons still fitted).
        const ICONS_W = 44;   // p-1.5 + px-2 + the 16px icon + the same on the right
        const HIDE_W = 12;    // the pointer this close to the rail edge: hide
        const DEFAULT_W = 208;
        const widthFor = (raw) => (raw <= HIDE_W ? 0 : Math.max(ICONS_W, clamp(raw)));
        const store = () => window.Alpine?.store('view');
        const save = (w) => {
            rootEl.style.setProperty('--objlist-w', w + 'px');
            const s = store();
            if (s) { s.objectsW = w; s._save?.(); }
        };
        const hide = () => {
            const s = store();
            if (s) { s.objects = false; s._save?.(); }
        };
        // Keep a real 0 from a pull to the edge (don't let || swallow the hide gesture).
        // app.js (a module) defines onResize, and an inline script can run before it: wait for it.
        const register = () => window.onResize('objlist-resize', {
            drag: (d) => rootEl.style.setProperty('--objlist-w', widthFor(d.pos - railW()) + 'px'),
            end: () => {
                const raw = parseFloat(rootEl.style.getPropertyValue('--objlist-w'));
                const w = Number.isFinite(raw) ? raw : DEFAULT_W;
                if (w === 0) hide();                 // pulled to the edge → hide the list
                else save(w);
            },
            step: (d) => {
                const cur = parseFloat(getComputedStyle(rootEl).getPropertyValue('--objlist-w')) || 0;
                save(Math.max(ICONS_W, clamp(cur + d.dir * (d.big ? 32 : 12))));
            },
            reset: () => save(DEFAULT_W),
            hide: () => { rootEl.style.setProperty('--objlist-w', '0px'); hide(); },
        });
        window.onResize ? register() : document.addEventListener('DOMContentLoaded', register);
    })();
    </script>
    @endpush

    {{-- Backspace / Delete removes the currently-selected scene object (text box, backing panel, or
         image/clipart layer). Guarded so it NEVER fires while typing: any input/textarea/select or
         contenteditable (on-canvas text, the script editor, the scene caption, internal notes) puts
         document.activeElement on that surface, and a live text selection inside an editable region
         is also skipped. Routes through the same scene:delete-object as the object-list ×. --}}
    @push('scripts')
    <script>
    (() => {
        if (window.__lessonDeleteKeyMounted) return;
        window.__lessonDeleteKeyMounted = true;

        /**
         * The artwork overlay currently on screen — the ONE definition, used by the object list
         * and by the Delete key alike.
         *
         * A map-backed scene draws its layers into its own overlay above the map, and
         * wizard-bridge repoints the shared handle at the slideshow overlay whenever a flat scene
         * renders. Reading the shared handle on a map picks an overlay the teacher isn't looking
         * at, so nothing is selected and Delete quietly does nothing.
         */
        window.__artOverlay = () => {
            const kind = (window.__objScene || {}).kind;
            const mapBacked = kind === 'map' || kind === 'voyage';
            return (mapBacked && window.__voyageArtworkLayer) || window.__lessonArtworkLayer;
        };

        // Duplicate / copy / paste. The copy lives here, not on the system clipboard: it is a
        // reference (object ids + the scene they sit on), so Cmd-V works in any scene of this
        // lesson. Copying real text anywhere else clears it, so Cmd-V goes back to pasting text.
        window.__duplicateObjects = (ids, sourceSceneId = null) => {
            window.Livewire.dispatch('scene:duplicate-objects', { objectIds: ids, sourceSceneId });
        };
        let objClipboard = null;
        let ownCopy = false;          // this Cmd-C is copying objects, not page text
        let pendingObjPaste = null;   // object paste waiting on the paste event (see Cmd-V below)
        document.addEventListener('copy', (e) => {
            if (!ownCopy) { objClipboard = null; return; }
            // Mark the system clipboard as ours, which also drops whatever image was on it: an
            // image pasted after this copy would otherwise beat the objects the teacher just copied.
            ownCopy = false;
            e.clipboardData?.setData(window.__pasteObjectsMark, '1');
            e.preventDefault();
        });
        const pasteObjects = () => window.__duplicateObjects(objClipboard.ids, objClipboard.sceneId);
        // The object copy as the Object list's right-click menu uses it (Copy / Paste), the same copy as Cmd-C / Cmd-V.
        // A menu click is a user gesture, so execCommand('copy') fires the copy event that marks the system clipboard
        // as ours, exactly as Cmd-C does.
        window.__objectClipboard = {
            copy(ids) {
                objClipboard = { ids, sceneId: (window.__objScene || {}).sceneId ?? null };
                ownCopy = true;
                try { document.execCommand('copy'); } catch (_) {}
                ownCopy = false;
            },
            has: () => !!objClipboard,
            paste: () => { if (objClipboard) pasteObjects(); },
        };

        // Cmd/Ctrl-V. The paste EVENT decides (window.__routePaste, resources/js/ui/paste-router.js):
        // only it can see what is on the system clipboard, without a permission prompt. An image goes
        // to the open picker as an upload, or onto the scene as a layer; otherwise our object copy.
        document.addEventListener('paste', (e) => {
            clearTimeout(pendingObjPaste);
            const w = window.__step3Wire();
            if (!w) return;
            const { action, file } = window.__routePaste(e.clipboardData, {
                typing: typingIn() || !!window.__isTypingTarget?.(e.target),
                dialogOpen: !!w.paintingPickerOpen && w.paintingPickerMode !== 'model3d',
                hasObjects: !!objClipboard,
            });
            if (action === 'ignore' || action === 'none') return;
            e.preventDefault();
            if (action === 'objects') return pasteObjects();
            if (action === 'layer') return w.upload('pastedImage', file);
            // Into the picker: the same property a dropped or chosen file goes through. It closes
            // on success and keeps its error line on failure, so a closed picker means it landed.
            w.upload('uploadImage', file, () => {
                if (!w.paintingPickerOpen) window.dispatchEvent(new CustomEvent('toast', { detail: { message: @js(__('Image pasted.')), type: 'success' } }));
            });
        });
        // Add > Speech balloon: the new balloon opens for typing as soon as the stage draws it.
        window.Livewire.on('balloon:added', (e) => {
            const p = Array.isArray(e) ? e[0] : e;
            if (p?.id) window.__balloons?.edit(p.id);
        });
        window.Livewire.on('scene:objects-duplicated', (e) => {
            const p = Array.isArray(e) ? e[0] : e;
            const id = p?.objectIds?.[p.objectIds.length - 1];
            if (!id) return;
            // scene:load in the same response re-seeds the overlays first; select once it has.
            requestAnimationFrame(() => {
                if (id.startsWith('art_')) window.__artOverlay()?.select?.(id);
                else window.__lessonTextLayer?.select?.(id);
            });
        });

        const typingIn = () => {
            const a = document.activeElement;
            if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return true;
            const sel = window.getSelection?.();
            return !!(sel && !sel.isCollapsed && sel.anchorNode?.parentElement?.closest?.('[contenteditable], input, textarea'));
        };
        const selectedObjectId = () => {
            const stage = window.__stage25d?.selection;
            if (stage != null) return 's25_layer-' + stage;   // a stage25d layer picked on the canvas
            const id = window.__artOverlay()?._selectedId || window.__lessonTextLayer?._selectedId;
            return id && !id.startsWith('__') ? id : null;
        };

        window.addEventListener('keydown', (e) => {
            if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.defaultPrevented) return;
            const key = e.key.toLowerCase();
            if (!['d', 'c', 'v'].includes(key) || typingIn()) return;
            if (key === 'v') {
                // Not preventDefault: that would cancel the paste event, the only place that sees an
                // image on the clipboard. The paste listener takes it; this runs only in a browser
                // that sends no paste event outside a text field.
                if (objClipboard) pendingObjPaste = setTimeout(pasteObjects, 0);
                return;
            }
            if (key === 'c' && !window.getSelection?.()?.isCollapsed) return;   // copying page text
            const id = selectedObjectId();
            if (!id) return;
            if (key === 'd') {
                e.preventDefault();          // Cmd-D would bookmark the page
                window.__duplicateObjects([id]);
                return;
            }
            // Cmd-C runs on, so the copy event can mark the system clipboard as ours.
            objClipboard = { ids: [id], sceneId: (window.__objScene || {}).sceneId ?? null };
            ownCopy = true;
            setTimeout(() => { ownCopy = false; }, 0);   // a browser that fires no copy event here
        });

        window.addEventListener('keydown', (e) => {
            if (e.key !== 'Backspace' && e.key !== 'Delete') return;
            if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
            if (window.__isTypingTarget?.(document.activeElement)) return;
            // Selected keyframes are the selection: the Timeline removes those keys and nothing
            // else. Without this the layer they sit on was deleted with all its keyframes.
            if (window.__timelineKeying?.hasKeySelection?.()) return;
            const sel = window.getSelection?.();
            if (sel && !sel.isCollapsed && sel.anchorNode?.parentElement?.closest?.('[contenteditable], input, textarea')) return;
            const stageLayer = window.__stage25d?.selection;
            const id = window.__balloons?.selected() || (stageLayer != null ? 's25_layer-' + stageLayer : null) || window.__artOverlay()?._selectedId || window.__lessonTextLayer?._selectedId;
            if (!id || id === '__bg__') return;
            e.preventDefault();
            window.Livewire.dispatch('scene:delete-object', { objectId: id });
        });
    })();
    </script>
    @endpush

    {{-- Script editing view — timecoded narration synced to a play bar (View ▸ Script). The cut count is in the key: a cut
         or its undo changes what the open scene holds, so the editor and its timeline are made anew (CutsScenes). --}}
    @if ($this->selectedSceneModel)
        <x-lesson.script-editor :scene="$this->selectedSceneModel" wire:key="script-{{ $selectedSceneId }}-{{ $timelineEpoch }}" />
    @endif

    {{-- Internal notes — the teacher's private per-lesson scratchpad (this browser). --}}
    <div x-show="$store.view.notes" x-cloak
         x-data="{ note: '', key: 'wizard.notes.{{ $lesson->id }}',
                   init() { this.note = localStorage.getItem(this.key) || ''; },
                   save() { localStorage.setItem(this.key, this.note); } }"
         class="fixed bottom-0 z-40 w-72 overflow-hidden border-l border-t border-slate-700 bg-base-300"
         style="right: calc(var(--work-right, 16rem) - var(--editor-gap) / 2);">
        <div class="flex items-center justify-between border-b border-slate-700/60 bg-base-200/60 px-3 py-2">
            <span class="text-2xs font-semibold uppercase tracking-widest text-panel-hint">{{ __('Internal notes') }}</span>
            <button type="button" @click="$store.view.hide('notes')" class="text-panel-hint hover:text-slate-200" aria-label="{{ __('Close') }}">✕</button>
        </div>
        <textarea x-model="note" @input.debounce.400ms="save()" rows="6"
                  placeholder="{{ __('Private notes for this lesson. Only you can see these.') }}"
                  class="w-full resize-none border-0 bg-transparent p-3 text-sm text-slate-200 focus:outline-none"></textarea>
    </div>

    @php
        /**
         * The rows the panel shows. Keys only — the option each key maps to (`strength`,
         * `nightDarkness`, `opacity`, `brightness`, `reliefPower`) lives in
         * resources/js/timemap/layer-controls.js and is asserted there. Blade owns the words,
         * JavaScript owns the wiring, and `key` is the whole contract between them; neither has to
         * know the other's half.
         *
         * A layer whose branch has not merged is simply absent from this list — no stub rows.
         * Relief ships OFF: at 8192x4096 it is 171 MiB resident against a 96 MiB budget, which is
         * why asset-budget.json carries it as optional rather than as part of the map surface.
         */
        $globeLayerRows = [
            ['key' => 'starfield',  'label' => __('Stars'),         'default' => 0.5,  'max' => 1],
            ['key' => 'sun',        'label' => __('Sun'),           'default' => 1,    'max' => 1],
            ['key' => 'moon',       'label' => __('Moon'),          'default' => 1,    'max' => 1],
            ['key' => 'daylight',   'label' => __('Day and night'), 'default' => 0.85, 'max' => 1],
            ['key' => 'atmosphere', 'label' => __('Atmosphere'),    'default' => 1,    'max' => 1],
            ['key' => 'clouds',     'label' => __('Clouds'),        'default' => 1,    'max' => 1],
            ['key' => 'ocean',      'label' => __('Ocean'),         'default' => 1,    'max' => 1],
            ['key' => 'relief',     'label' => __('Relief'),        'default' => 0,    'max' => 2],
        ];
        $globeReferenceRow = ['key' => 'reference', 'label' => __('NASA reference'), 'default' => 0, 'max' => 1];
    @endphp

    {{-- Globe layers — a floating tool window, draggable over the scene.

         A DOCK WOULD DEFEAT THE PANEL. Its job is comparing the render against the NASA photograph,
         and the globe is in the middle of the canvas; a panel pinned to an edge cannot be moved off
         the thing you are trying to look at. Hence <x-ui.floating-window>, which clamps so it can
         never be lost — the failure that got the old floating Format inspector removed from this
         screen. See the note above that panel, and floating-window.test.js.

         The reference row is the point of it, not a garnish: it fades the photograph in over the
         render so the two can be compared directly. "The night side is too bright" is an argument;
         a cross-fade to the frame it is being measured against is not.

         Room is deliberately left for the animation-track UI, which is Bart's own work — it can be
         a second floating window and nothing here assumes it is absent.

         The slider idiom is the one already working in time-map.blade.php (tm-color-strength):
         x-model.number on a DaisyUI range, restored in init() rather than x-init because Alpine
         compiles an attribute as the right-hand side of an assignment, so a `try` statement there
         is a syntax error and the whole expression is silently dropped. The try/catch stays
         regardless — localStorage throws outright in a browser that blocks storage. --}}
    <x-ui.floating-window name="layers" :title="__('Globe layers')"
                          show="$store.view.layers && $store.view.mapScene" on-close="$store.view.hide('layers')">
    <div x-data="{
             rows: @js($globeLayerRows),
             reference: @js($globeReferenceRow),
             state: {},
             {{-- Why a row is not on offer. Keyed by row; empty until the map has read the device.
                  The WORDS are here and the RULE is in quality/availability.js, which is the same
                  split `key` already keeps with layer-controls.js. --}}
             availability: {},
             reasonText: {
                 network: @js(__('Needs Wi-Fi')),
                 device: @js(__('Needs a better GPU')),
             },
             /** A row the surface never asked for is not shown at all — see readAvailability. */
             shown(key) { return this.availability[key]?.reason !== 'scope'; },
             offered(key) { return this.availability[key]?.available !== false; },
             why(key) { return this.reasonText[this.availability[key]?.reason] ?? ''; },
             {{-- The map publishes __globeAvailability once it has resolved the plan, which is after
                  the globe chunk loads — so this both reads it now (if the map got there first) and
                  listens for the event (if it did not). One of the two always fires; neither alone
                  does, and getting that wrong shows as a panel that greys nothing on a slow load. --}}
             readAvailability() {
                 if (!window.__globeAvailability) return;
                 this.availability = window.__globeAvailability(
                     [...this.rows, this.reference].map((r) => r.key),
                 );
             },
             init() {
                 const fallback = {};
                 for (const row of [...this.rows, this.reference]) {
                     fallback[row.key] = { visible: row.default > 0, value: row.default };
                 }
                 this.state = fallback;
                 this.readAvailability();
                 window.addEventListener('globe-quality', () => this.readAvailability());
                 try {
                     const saved = JSON.parse(localStorage.getItem('tm-layers') || '{}');
                     for (const [key, entry] of Object.entries(saved)) {
                         if (!this.state[key] || !entry || typeof entry !== 'object') continue;
                         const v = entry.value;
                         this.state[key] = {
                             visible: entry.visible === true,
                             value: typeof v === 'number' && Number.isFinite(v) ? v : this.state[key].value,
                         };
                     }
                 } catch (e) {}
                 this.$nextTick(() => this.pushAll());
             },
             save() {
                 try { localStorage.setItem('tm-layers', JSON.stringify(this.state)); } catch (e) {}
             },
             push(key) {
                 const row = [...this.rows, this.reference].find((r) => r.key === key);
                 if (!row) return;
                 const s = this.state[key];
                 const value = s.visible ? Number(s.value) : 0;
                 window.__tmSetLayer?.(key, Number.isFinite(value) ? value : 0);
                 this.save();
             },
             pushAll() { for (const key of Object.keys(this.state)) this.push(key); },
         }">
        <div class="max-h-72 overflow-y-auto px-3 py-2">
            {{-- A layer this device cannot have is shown, greyed, with the one thing that would
                 change it — not hidden. Hiding it would leave a teacher on a school Chromebook
                 comparing notes with a colleague about a control they have never seen. A row this
                 SURFACE does not carry is a different matter and is omitted (shown()): no machine
                 would bring it back, so there is nothing to tell them. --}}
            <template x-for="row in rows" :key="row.key">
                <div class="flex items-center gap-2 py-1.5" x-show="shown(row.key)"
                     :class="!offered(row.key) && 'opacity-40'"
                     :data-tooltip="offered(row.key) ? null : why(row.key)">
                    {{-- Monochrome, not amber. This is chrome sitting ON the map, and the rule for
                         that is the dark surface, three greys and white — amber means selection and
                         hover on the map itself, and a panel full of it competes with the thing it
                         is there to adjust. See the history-portal-ui skill, section 2. --}}
                    <input type="checkbox" class="toggle toggle-xs shrink-0"
                           x-model="state[row.key].visible" @change="push(row.key)"
                           :disabled="!offered(row.key)"
                           :aria-label="offered(row.key) ? row.label : row.label + ': ' + why(row.key)">
                    <span class="w-24 shrink-0 truncate text-xs text-slate-300" x-text="row.label"></span>
                    <span class="range-panel-knob min-w-0 grow">
                        <input type="range" min="0" :max="row.max" step="0.05"
                               class="range range-panel"
                               x-model.number="state[row.key].value"
                               :disabled="!offered(row.key) || !state[row.key].visible"
                               @input="push(row.key)"
                               :aria-label="row.label + ': {{ __('opacity') }}'">
                    </span>
                </div>
            </template>

            <div class="my-2 border-t border-slate-700/60"></div>

            <div class="flex items-center gap-2 py-1.5">
                {{-- The reference row is a different KIND of thing — it fades the NASA photograph
                     over the render so the two can be compared — but it is still chrome over the
                     map, so the divider above it does that work rather than a colour. --}}
                <input type="checkbox" class="toggle toggle-xs shrink-0"
                       x-model="state[reference.key].visible" @change="push(reference.key)"
                       :aria-label="reference.label">
                <span class="w-24 shrink-0 truncate text-xs text-slate-300" x-text="reference.label"></span>
                <span class="range-panel-knob min-w-0 grow">
                    <input type="range" min="0" :max="reference.max" step="0.05"
                           class="range range-panel"
                           x-model.number="state[reference.key].value"
                           :disabled="!state[reference.key].visible"
                           @input="push(reference.key)"
                           :aria-label="reference.label + ': {{ __('opacity') }}'">
                </span>
            </div>
        </div>
    </div>
    </x-ui.floating-window>

    {{-- Uitknippen's words in this language (resources/js/editor/cutout-dialog.js reads them). --}}
    {{-- The teacher's own cut-outs, and the ones this lesson's 3D scenes use: rows of the 3D library (stage25d/engine.js). --}}
    <div hidden wire:ignore data-stage25d-cutouts="{{ json_encode([...\App\Services\Editor\Cutouts::forStage(auth()->user(), $lesson), ...\App\Services\Editor\Characters::forStage(auth()->user(), $lesson)]) }}"></div>
    <div hidden wire:ignore data-cutout-labels="{{ json_encode([...\App\Services\Editor\Cutouts::labels(), ...\App\Services\Editor\Characters::labels()]) }}" data-cutout-limit="{{ \App\Services\Editor\Cutouts::maxPictureBytes() }}"></div>

    {{-- Somebody else holds the scene on screen: read-only, with Take over (editor/collab.js). --}}
    <x-editor.collab-overlay :lesson="$lesson" />

    {{-- No connection: pause the work area and say so (no edit can be saved offline). --}}
    <x-editor.offline-lock />

    {{-- Scene rail (vertical, left edge): its own component, re-rendered only when what it shows changed (SceneRail).
         The selected thumb is announced to it here: the element is new whenever the selection changes. --}}
    <livewire:wizard.scene-rail :lesson-id="$lesson->id" :selected-scene-id="$selectedSceneId" :title-selected="$this->titleSelected" wire:key="scene-rail" />
    <div hidden wire:key="rail-sel-{{ $this->titleSelected ? 'title' : $selectedSceneId }}"
         x-data x-init="window.__railSel = { id: @js($selectedSceneId), title: @js($this->titleSelected) }; window.dispatchEvent(new CustomEvent('rail-selected', { detail: window.__railSel }))"></div>

    {{-- Rail resize handle — drag the rail's right edge to resize it; drag it under 24px (near
         the edge) and it disappears completely. Sits at the rail's right edge; when the rail is
         hidden (0) it rests at the far left so it can be dragged back out. --}}
    <x-ui.resize-handle axis="x" id="rail-resize" wire:ignore class="fixed top-16 z-40 -ml-1"
                        style="left: var(--rail-w, 11rem); bottom: var(--work-bottom, 0px)"
                        label="{{ __('Resize scene rail (arrow keys)') }}" />
    @push('scripts')
    <script>
    (() => {
        const KEY = 'wizard.rail.w';
        const RAIL_DEFAULT_W = 176;
        const rootEl = document.documentElement;   // --rail-w lives on <html> so panels inherit it
        const clamp = (v) => Math.max(0, Math.min(280, v));
        const railRaw = () => {
            const w = parseFloat(rootEl.style.getPropertyValue('--rail-w'));
            return Number.isFinite(w) ? w : RAIL_DEFAULT_W;   // keep a real 0 (hidden rail)
        };
        const commit = (w) => {
            w = clamp(w);
            if (w < 24) w = 0;                 // under 24px → hide completely
            else if (w < 44) w = 44;           // compact floor (numbers-only rail; ≤92px shows numbers)
            rootEl.style.setProperty('--rail-w', w + 'px');
            localStorage.setItem(KEY, String(w));
            // Keep the View ▸ Scenes checkbox in sync with a hide / drag-out.
            const store = window.Alpine?.store('view');
            if (store) { store.scenes = w > 0; if (w > 0) store.railLast = w; store._save?.(); }
        };
        // app.js (a module) defines onResize, and an inline script can run before it: wait for it.
        const register = () => window.onResize('rail-resize', {
            drag: (d) => rootEl.style.setProperty('--rail-w', clamp(d.pos) + 'px'),
            end: () => commit(railRaw()),
            step: (d) => commit(railRaw() + d.dir * (d.big ? 32 : 12)),
            reset: () => commit(RAIL_DEFAULT_W),
            hide: () => commit(0),
        });
        window.onResize ? register() : document.addEventListener('DOMContentLoaded', register);
    })();
    </script>
    @endpush

    {{-- Add-scene picker (Keynote-style). Replaces the old DaisyUI dropdown (broke in v5: the
         menu stayed opacity:0 on focus). Open state is Livewire-driven; tiles call addScene(). --}}
    <div class="modal modal-bottom sm:modal-middle {{ $addSceneOpen ? 'modal-open' : '' }}"
         role="dialog" aria-modal="true"
         x-data x-on:keydown.escape.window="if ($wire.addSceneOpen) $wire.set('addSceneOpen', false)">
        <div class="modal-box hp-modals max-w-lg border border-slate-700/70">
            <div class="mb-4 flex items-center justify-between">
                <h2 class="text-lg font-semibold text-slate-100">{{ __('Add a scene') }}</h2>
                <button type="button" class="btn btn-ghost btn-sm btn-circle text-panel-hint"
                        aria-label="{{ __('Close') }}" wire:click="$set('addSceneOpen', false)">✕</button>
            </div>

            {{-- Grouped (Bart 2026-11-21: "the amount of options is too big. Make categories, interaction together"
                 / "Map together with Reis route and overzicht"). --}}
            <div class="space-y-5">
                <section data-add-scene-group="story">
                    <h3 class="mb-2 text-2xs uppercase tracking-widest text-panel-hint">{{ __('Story and media') }}</h3>
                    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <button type="button" wire:click="addScene('narration')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="narration" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Story') }}</span>
                        </button>
                        <button type="button" wire:click="addScene('gallery')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="gallery" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Gallery') }}</span>
                        </button>
                        <button type="button" wire:click="addScene('video')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="video" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Video') }}</span>
                        </button>
                        {{-- A 3D scene: whenever there is a painted stage bundle to build it from. --}}
                        @if ($this->eraStageBundle)
                            <button type="button" wire:click="addScene('stage25d')" data-add-stage25d
                                    class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                                <x-lesson.scene-type-thumb kind="stage25d" />
                                <span class="text-sm font-medium text-slate-200">{{ __('3D scene') }}</span>
                            </button>
                        @endif
                    </div>
                </section>
                <section data-add-scene-group="interaction">
                    <h3 class="mb-2 text-2xs uppercase tracking-widest text-panel-hint">{{ __('Interaction') }}</h3>
                    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <button type="button" wire:click="addScene('game', 'quiz')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="game" game-type="quiz" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Quiz') }}</span>
                        </button>
                        <button type="button" wire:click="addScene('game', 'debate')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="game" game-type="debate" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Debate') }}</span>
                        </button>
                        <button type="button" wire:click="addScene('game', 'predict')" data-add-predict
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="game" game-type="predict" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Predict moment') }}</span>
                        </button>
                        {{-- No Decision point here (Bart 2026-11-21: "I actually want to remove this from scenes … it should become a layer"). --}}
                        <button type="button" wire:click="addScene('game', 'strategy')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="game" game-type="strategy" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Strategy game') }}</span>
                        </button>
                    </div>
                </section>
                <section data-add-scene-group="map">
                    <h3 class="mb-2 text-2xs uppercase tracking-widest text-panel-hint">{{ __('Map and voyage') }}</h3>
                    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <button type="button" wire:click="addScene('map')"
                                class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                            <x-lesson.scene-type-thumb kind="map" />
                            <span class="text-sm font-medium text-slate-200">{{ __('Map') }}</span>
                        </button>
                        {{-- ONE Voyage tile (Bart 2026-11-19: "just don't show it", on a greyed-out Voyage beside Route and Overview,
                             three tiles with the same ship). The tile always means the voyage; what it adds depends on the lesson:
                               - no voyage yet: pick one from the catalogue, inserted here as its itinerary and legs (insertVoyage);
                               - a voyage sails: add its next leg, or the whole-trip overview, each with its own icon.
                             An option that can't be used is not shown at all. The choice stays in Alpine so opening it never
                             re-renders the modal. --}}
                        @if ($lesson->hasVoyage() || count($this->voyageOptions))
                            <div class="contents" x-data="{ pick: false, voyage: '' }">
                                <button type="button" data-add-voyage x-show="!pick" @click="pick = true"
                                        class="group flex flex-col gap-2 rounded-box border border-slate-700/70 bg-base-200/60 p-2 text-left transition hover:border-primary">
                                    <x-lesson.scene-type-thumb kind="voyage" />
                                    <span class="text-sm font-medium text-slate-200">{{ __('Voyage') }}</span>
                                </button>
                                <div x-show="pick" x-cloak data-voyage-choice class="col-span-2 flex flex-col gap-2 rounded-box border border-primary bg-base-200 p-3 sm:col-span-3">
                                    @if ($lesson->hasVoyage())
                                        <span class="text-xs text-panel-hint">{{ __('Add to this lesson\'s voyage') }}</span>
                                        <div class="grid grid-cols-2 gap-2">
                                            {{-- The new leg's destination drops at the current map centre (fallback in PHP if none). --}}
                                            <button type="button" data-add-voyage-leg
                                                    @click="const c = (window.__voyageCenter && window.__voyageCenter()) || null; $wire.addScene('voyage', null, c ? c.lng : null, c ? c.lat : null)"
                                                    class="flex items-start gap-2.5 rounded-box border border-base-300 bg-base-100 p-3 text-left transition hover:border-primary">
                                                <x-ui.icon name="voyage-leg" class="mt-0.5 h-6 w-6 shrink-0 text-indigo-300" />
                                                <span>
                                                    <span class="block text-sm font-medium text-base-content">{{ __('Next leg') }}</span>
                                                    <span class="block text-xs text-panel-hint">{{ __('Sail on to a new place') }}</span>
                                                </span>
                                            </button>
                                            {{-- The itinerary: the whole trip on one screen. Same scene kind as a leg; it just stops nowhere. --}}
                                            <button type="button" data-add-voyage-overview wire:click="addScene('voyage-overview')"
                                                    class="flex items-start gap-2.5 rounded-box border border-base-300 bg-base-100 p-3 text-left transition hover:border-primary">
                                                <x-ui.icon name="voyage-overview" class="mt-0.5 h-6 w-6 shrink-0 text-indigo-300" />
                                                <span>
                                                    <span class="block text-sm font-medium text-base-content">{{ __('Whole voyage') }}</span>
                                                    <span class="block text-xs text-panel-hint">{{ __('Every stop on one map') }}</span>
                                                </span>
                                            </button>
                                        </div>
                                        <div class="flex justify-end">
                                            <button type="button" class="btn btn-ghost btn-sm" @click="pick = false">{{ __('Cancel') }}</button>
                                        </div>
                                    @else
                                        <label for="add-voyage-pick" class="text-xs text-panel-hint">{{ __('Which voyage do you want to sail here?') }}</label>
                                        <select id="add-voyage-pick" x-model="voyage" class="select select-sm select-bordered w-full">
                                            <option value="">{{ __('Choose a voyage…') }}</option>
                                            @foreach ($this->voyageOptions as $id => $name)
                                                <option value="{{ $id }}">{{ $name }}</option>
                                            @endforeach
                                        </select>
                                        <div class="flex justify-end gap-2">
                                            <button type="button" class="btn btn-ghost btn-sm" @click="pick = false">{{ __('Cancel') }}</button>
                                            <button type="button" class="btn btn-primary btn-sm" data-insert-voyage :disabled="!voyage"
                                                    @click="$wire.insertVoyage(voyage)" wire:loading.attr="disabled" wire:target="insertVoyage">
                                                {{ __('Add voyage') }}
                                            </button>
                                        </div>
                                    @endif
                                </div>
                            </div>
                        @endif
                    </div>
                </section>
            </div>
        </div>
        <button type="button" class="modal-backdrop" aria-label="{{ __('Close') }}"
                wire:click="$set('addSceneOpen', false)"></button>
    </div>

    {{-- Painting picker — public-domain artworks from the corpus. Click a thumbnail to set it
         as this scene's background (downloaded to lesson storage; attribution stored on the scene). --}}
    {{-- Visibility is driven by DaisyUI's `.modal-open` class (native open/close animation), NOT
         x-show — an x-show/x-cloak display:none stops DaisyUI 5's @starting-style opacity
         transition on .modal-box from ever running, leaving the box stuck at opacity 0 (invisible
         "open" modal). `dismissing` still gives an instant close when a thumbnail is picked. --}}
    <div class="modal modal-bottom sm:modal-middle"
         x-data="{ dismissing: false }"
         :class="{ 'modal-open': $wire.paintingPickerOpen && !dismissing }"
         x-on:painting-picker:open.window="dismissing = false"
         x-on:keydown.escape.window="if ($wire.paintingPickerOpen) $wire.set('paintingPickerOpen', false)"
         role="dialog" aria-modal="true">
        <div class="modal-box hp-modals max-w-6xl border border-slate-700/70">
            <div class="mb-3 flex items-center justify-between">
                <h2 class="text-sm font-semibold text-slate-200">
                    @switch($paintingPickerMode)
                        @case('layer') {{ __('Add an image on the slide') }} @break
                        @case('voyage_stop') {{ __('Add a landfall image') }} @break
                        @case('gallery_image') {{ __('Add a gallery image') }} @break
                        @case('checkpoint_image') {{ __('Add a checkpoint picture') }} @break
                        @case('model3d') {{ __('Add a 3D model') }} @break
                        @default {{ __('Set the scene background') }}
                    @endswitch
                </h2>
                <button type="button" class="btn btn-ghost btn-sm btn-circle text-panel-hint"
                        aria-label="{{ __('Close') }}" wire:click="$set('paintingPickerOpen', false)">✕</button>
            </div>

            {{-- Half the window is upload: most teachers bring their own pictures (Bart, 2026-10-15).
                 Click or drop; routed to the current mode like the old small button was. --}}
            <div @class(['lg:grid lg:grid-cols-2 lg:gap-5' => $paintingPickerMode !== 'model3d'])>
            @unless ($paintingPickerMode === 'model3d')
                <label x-data="{ depth: 0 }"
                       x-on:dragenter.prevent="depth++"
                       x-on:dragover.prevent="$event.dataTransfer.dropEffect = 'copy'"
                       x-on:dragleave="depth = Math.max(0, depth - 1)"
                       x-on:drop.prevent="depth = 0; const f = $event.dataTransfer.files[0]; if (f) $wire.upload('uploadImage', f)"
                       :class="depth > 0 ? 'border-primary bg-primary/10' : 'border-slate-600 bg-slate-900/40 hover:border-primary/60'"
                       class="mb-4 flex h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors lg:mb-0 lg:h-full lg:min-h-[62vh]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-12 w-12 text-primary" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"/></svg>
                    <span wire:loading.remove wire:target="uploadImage" class="text-lg font-semibold text-slate-100">{{ $this->pickerTakesVideo() ? __('Upload your own picture or video') : __('Upload your own image') }}</span>
                    <span wire:loading wire:target="uploadImage" class="inline-flex items-center gap-2 text-lg font-semibold text-slate-100">
                        <x-icons.spinner class="h-4 w-4 animate-spin" /> {{ __('Uploading…') }}
                    </span>
                    {{-- ⌘V on a Mac, Ctrl+V elsewhere; the paste itself is handled editor-wide (see Cmd-V). --}}
                    {{-- Bart, 2026-11-22: the drop line said "picture" only, so a video looked unwelcome here.
                         Two plain branches, no inline php directive: Blade paired one with a later php block and the view stopped compiling. --}}
                    @if ($this->pickerTakesVideo())
                        <span class="text-sm text-panel-hint"
                              x-data="{ key: /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘V' : 'Ctrl+V' }"
                              x-text="@js(__('Drop a picture or video here, click to choose one or paste with :key')).replace(':key', key)">{{ __('Drop a picture or video here, click to choose one or paste with :key', ['key' => '⌘V']) }}</span>
                    @else
                        <span class="text-sm text-panel-hint"
                              x-data="{ key: /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘V' : 'Ctrl+V' }"
                              x-text="@js(__('Drop a picture here, click to choose one or paste with :key')).replace(':key', key)">{{ __('Drop a picture here, click to choose one or paste with :key', ['key' => '⌘V']) }}</span>
                    @endif
                    {{-- The scene's own picture also takes a video, which loops as its moving picture (EditsSceneLoop). --}}
                    @if ($this->pickerTakesVideo())
                        <span class="text-2xs text-panel-hint">{{ __('JPG, PNG or WebP up to 8 MB, or an MP4 or WebM video up to :size', ['size' => $this->loopVideoLimit()]) }}</span>
                        <input type="file" wire:model="uploadImage" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime" class="hidden" />
                    @else
                        <span class="text-2xs text-panel-hint">{{ __('JPG, PNG or WebP, up to 8 MB') }}</span>
                        <input type="file" wire:model="uploadImage" accept="image/png,image/jpeg,image/webp,image/gif" class="hidden" />
                    @endif
                </label>
            @endunless
            {{-- imageGrid: the preview-size slider and the tile sizes (resources/js/ui/image-grid.js). --}}
            <div class="min-w-0" x-data="imageGrid({ id: 'picker', kind: 'image' })">
            {{-- Filters on one line; search collapses to an icon on the right that opens an overlay. --}}
            <div class="relative mb-5" x-data="{ searching: @entangle('searchOpen').live }">
                {{-- Wraps: in the half-width column the source pills, the region and the size
                     slider do not fit one line, and a clipped row hid the slider. --}}
                <div class="flex flex-wrap items-center gap-2">
                    {{-- "Library" is our own imagery: this lesson's pictures plus our Cloudinary
                         collection. It is also what the grid falls back to when the corpus and
                         Commons find nothing, so the teacher is never left with an empty modal. --}}
                    @foreach ($this->pickerShelves as [$kindVal, $kindLabel])
                        <button type="button" wire:click="$set('paintingKind', '{{ $kindVal }}')"
                                class="btn btn-xs flex-none {{ $paintingKind === $kindVal ? 'bg-primary text-slate-950 border-0 hover:brightness-110' : 'btn-outline border-slate-600 text-panel-hint hover:border-primary hover:text-primary' }}">
                            {{ $kindLabel }}
                        </button>
                    @endforeach

                    <span class="hidden flex-none text-2xs font-semibold uppercase tracking-wider text-panel-hint {{ $paintingPickerMode === 'model3d' ? 'lg:block' : '' }}">{{ __('Region') }}</span>
                    {{-- Region chips need ~26rem — on smaller screens they overflowed the modal,
                         so below lg they collapse into a compact dropdown. --}}
                    <div class="hidden flex-none items-center gap-2 {{ $paintingPickerMode === 'model3d' ? 'lg:flex' : '' }}">
                        @foreach (['' => __('Auto'), 'european' => __('Europe'), 'americas' => __('Americas'), 'asia' => __('Asia'), 'africa' => __('Africa'), 'all' => __('All')] as $regVal => $regLabel)
                            <button type="button" wire:click="$set('paintingRegion', '{{ $regVal }}')"
                                    class="btn btn-xs flex-none {{ $paintingRegion === $regVal ? 'bg-sky-600 text-white border-0 hover:bg-sky-500' : 'btn-outline border-slate-600 text-panel-hint hover:border-sky-400 hover:text-panel-link' }}">
                                {{ $regLabel }}
                            </button>
                        @endforeach
                    </div>
                    {{-- Region narrows the corpus; our own shelves have nothing to narrow. --}}
                    <select class="select select-xs flex-none border-slate-600 bg-base-200 text-slate-300 {{ $paintingPickerMode === 'model3d' ? 'lg:hidden' : '' }} {{ in_array($paintingKind, ['library', 'stage'], true) ? 'hidden' : '' }}"
                            aria-label="{{ __('Region') }}"
                            wire:change="$set('paintingRegion', $event.target.value)">
                        @foreach (['' => __('Region: Auto'), 'european' => __('Europe'), 'americas' => __('Americas'), 'asia' => __('Asia'), 'africa' => __('Africa'), 'all' => __('All')] as $regVal => $regLabel)
                            <option value="{{ $regVal }}" @selected($paintingRegion === $regVal)>{{ $regLabel }}</option>
                        @endforeach
                    </select>

                    <x-ui.thumb-size class="ml-auto" />
                    <button type="button" x-show="!searching"
                            @click="searching = true; $nextTick(() => $refs.psearch.focus())"
                            class="btn btn-xs btn-circle btn-ghost flex-none text-panel-hint hover:text-primary"
                            aria-label="{{ __('Search paintings') }}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-4 w-4">
                            <circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/>
                        </svg>
                    </button>
                </div>

                {{-- Overlay search bar, revealed by the icon --}}
                <div x-show="searching" x-cloak x-transition.opacity.duration.150ms
                     class="absolute inset-x-0 -top-2.5 z-20 flex items-center gap-3 rounded-xl border border-primary/50 bg-base-200 px-4 py-3">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-5 w-5 flex-none text-panel-hint">
                        <circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/>
                    </svg>
                    <input x-ref="psearch" type="search"
                           wire:model.live.debounce.400ms="paintingQuery"
                           placeholder="{{ __('Search paintings or painters (e.g. Caesar, Rembrandt)…') }}"
                           class="grow bg-transparent text-sm outline-none placeholder:text-panel-hint"
                           @keydown.escape="searching = false; $wire.set('paintingQuery', '')" />
                </div>
            </div>

            @if ($paintingPickerOpen)
                {{-- wire:init loads the scored grid AFTER the modal paints; a skeleton shows meanwhile. --}}
                <div wire:init="preparePaintings">
                @if (! $paintingReady)
                    {{-- Skeleton fills the SAME fixed height as the loaded grid → no size jump. --}}
                    <div class="h-[62vh] overflow-hidden p-1.5">
                        <div class="lp-thumb-grid gap-3" :style="gridStyle">
                            @for ($i = 0; $i < 15; $i++)
                                <div data-kind="image" class="animate-pulse rounded-lg bg-slate-700/40"></div>
                            @endfor
                        </div>
                    </div>
                @else
                {{-- Fixed-height scroll WRAPPER (not the grid — a fixed height on the grid would
                     stretch the tiles and kill their aspect ratio). p-1.5 keeps hover rings unclipped. --}}
                <div class="h-[62vh] overflow-y-auto p-1.5"
                     wire:loading.class="opacity-40"
                     wire:target="paintingQuery, paintingKind, paintingRegion, applyPaintingChoice">
                @php $collectionPending = ! $libraryCollectionReady && $paintingPickerMode !== 'model3d' && $paintingKind === 'library'; @endphp
                <div class="lp-thumb-grid gap-3" :style="gridStyle">
                    @forelse ($this->paintingResults as $art)
                        {{-- @js() escapes the source/key as safe JS literals (titles carry apostrophes,
                             e.g. "Anon - 'Les Noyades…'", which broke the old inline addslashes
                             wire:click → "Public property [$]"). $wire.… keeps wire:loading tracking. --}}
                        <button type="button"
                                wire:key="art-{{ md5($art['source'].$art['key']) }}"
                                @click="dismissing = true; $wire.applyPaintingChoice(@js($art['source']), @js($art['key']))"
                                wire:loading.attr="disabled" wire:target="applyPaintingChoice"
                                data-kind="image" data-zoom
                                aria-label="{{ $art['title'] }}"
                                class="group block rounded-lg ring-1 ring-slate-700 transition hover:ring-slate-400 disabled:cursor-wait"
                                data-tooltip="{{ trim($art['title'].' · '.$art['caption'], ' ·') }}">
                            <img src="{{ $art['thumb'] }}" loading="lazy" decoding="async" alt=""
                                 :srcset="srcset(@js($art['thumb']))" :sizes="sizes(@js($art['thumb']))" />
                            @if (($art['kind'] ?? 'painting') === 'city_map')
                                <span data-micro-label class="absolute right-1 top-1 rounded bg-sky-600/90 px-1 text-3xs font-semibold uppercase tracking-wider text-white">
                                    {{ __('plan') }}
                                </span>
                            @endif
                            @if (! empty($art['correctness']))
                                <span data-micro-label class="absolute left-1 top-1 rounded bg-success px-1 text-3xs font-semibold uppercase tracking-wider text-white"
                                      title="{{ __('Match correctness: soft criteria met') }}">
                                    ✓ {{ $art['correctness'] }}
                                </span>
                            @endif
                            <span class="absolute inset-x-0 bottom-0 truncate bg-black/70 px-2 py-1 text-left text-2xs text-white">
                                {{ $art['title'] }}@if($art['caption']) · {{ $art['caption'] }}@endif
                            </span>
                        </button>
                    @empty
                        @if ($collectionPending)
                            {{-- Our collection is still on its way (tiles below): no "nothing found" yet. --}}
                        @else
                        {{-- When the curated corpus comes up empty, "try another word" is dead-end advice:
                             the thing that actually finds obscure subjects is the Commons search, which
                             sits in the footer below and went unnoticed. Point at it instead. --}}
                        <div class="col-span-full py-10 text-center text-sm text-panel-hint">
                            @if ($paintingPickerMode === 'model3d')
                                {{-- Sketchfab, not the corpus: the advice that helps here is a
                                     different search term, never "try Wikimedia". --}}
                                <p>{{ trim($paintingQuery) === ''
                                    ? __('Search Sketchfab for a 3D model, for example a ship, a temple or a coin.')
                                    : __('No 3D models match that. Try a simpler word, in English.') }}</p>
                            @elseif ($paintingSearchThrottled)
                                {{-- Wikimedia throttled us. Saying "not found" here would be a lie about
                                     an archive that may well hold the painting. --}}
                                <p>{{ __('Wikimedia is busy right now and asked us to slow down.') }}</p>
                                <p class="mt-1 text-xs text-panel-hint">{{ __('Give it a few seconds, then search again.') }}</p>
                            @elseif ($paintingKind === 'city_map')
                                {{-- City plans are the curated Braun & Hogenberg set only: Commons is
                                     never searched for them, so offering it here would do nothing. --}}
                                <p>{{ __('No city plans match this scene.') }}</p>
                            @elseif ($paintingCommonsLoaded)
                                {{ __('No paintings found. Try a name, place or event, in Dutch or English.') }}
                            @else
                                <p>{{ __('Nothing in the curated collection matches that.') }}</p>
                                <button type="button" wire:click="$set('paintingCommonsLoaded', true)"
                                        class="btn btn-sm btn-outline mt-3 border-sky-500/60 text-panel-link hover:border-sky-400 hover:text-sky-200">
                                    {{ __('Search all of Wikimedia Commons') }}
                                </button>
                            @endif
                        </div>
                        @endif
                    @endforelse
                    @if ($collectionPending)
                        {{-- The lesson's own pictures are up; our Cloudinary collection follows. --}}
                        <div wire:init="loadLibraryCollection" class="contents">
                            @for ($i = 0; $i < 5; $i++)
                                <div data-kind="image" class="animate-pulse rounded-lg bg-slate-700/40"></div>
                            @endfor
                        </div>
                    @endif
                </div>
                </div>
                {{-- Wikimedia and image upload belong to the picture modes; a Sketchfab search has
                     nothing to top up and nothing to upload into. --}}
                <div @class(['mt-4 flex-wrap items-center gap-2', 'hidden' => $paintingPickerMode === 'model3d', 'flex' => $paintingPickerMode !== 'model3d'])>
                    {{-- Commons is every era: only the painting shelves top up from it, never our own. --}}
                    @unless ($paintingCommonsLoaded || in_array($paintingKind, ['library', 'stage'], true))
                        <button type="button"
                                wire:click="$set('paintingCommonsLoaded', true)"
                                wire:loading.attr="disabled" wire:target="paintingCommonsLoaded"
                                class="btn btn-sm btn-outline border-slate-600 text-slate-300 hover:border-sky-400 hover:text-panel-link inline-flex items-center gap-1.5">
                            <span wire:loading wire:target="paintingCommonsLoaded"><x-icons.spinner class="w-3 h-3 animate-spin" /></span>
                            <span wire:loading.remove wire:target="paintingCommonsLoaded">{{ __('More from Wikimedia Commons') }}</span>
                            <span wire:loading wire:target="paintingCommonsLoaded">{{ __('Searching Wikimedia…') }}</span>
                        </button>
                    @endunless

                </div>
                @error('uploadImage')
                    <p class="mt-1 text-prose text-error">{{ $message }}</p>
                @enderror
                <p @class(['mt-3 text-prose text-panel-hint', 'hidden' => in_array($paintingKind, ['library', 'stage'], true)])>
                    {{-- Not "public-domain works": the license filter admits CC BY and CC BY-SA too
                         (it only rejects NC/ND), so the grid genuinely serves openly licensed
                         photographs alongside public-domain art. Saying "public domain" told
                         teachers something false about what they were putting in front of a class. --}}
                    {{ __('Public-domain and openly licensed works from Wikimedia Commons, saved to this lesson and credited automatically. Or upload your own (JPG, PNG, WebP; max 8 MB).') }}
                </p>
                @endif
                </div>
            @endif
            </div>
            </div>
        </div>
        <button type="button" class="modal-backdrop" aria-label="{{ __('Close') }}"
                wire:click="$set('paintingPickerOpen', false)"></button>
    </div>

    {{-- Clipart library — teacher-imported public-domain SVGs, drawn line-by-line.
         The nested Livewire component only mounts while the modal is open. --}}
    <div class="modal modal-bottom sm:modal-middle {{ $svgLibraryOpen ? 'modal-open' : '' }}"
         role="dialog" aria-modal="true">
        <div class="modal-box hp-modals max-w-4xl border border-slate-700/70">
            <div class="mb-3 flex items-center justify-between gap-3">
                <h2 class="text-lg font-semibold text-slate-100">{{ __('Import assets') }}</h2>
                <button type="button" class="btn btn-ghost btn-sm btn-circle text-panel-hint"
                        aria-label="{{ __('Close') }}" wire:click="$set('svgLibraryOpen', false)">✕</button>
            </div>
            @if ($svgLibraryOpen)
                <livewire:svg-asset-library :key="'svg-library-'.$lesson->id" />
            @endif
        </div>
        <button type="button" class="modal-backdrop" aria-label="{{ __('Close') }}"
                wire:click="$set('svgLibraryOpen', false)"></button>
    </div>

    {{-- Play: the real player (lesson.play, what the class sees) over the whole editor, starting at
         the selected scene (?scene_id=, mapped to the player's index in player-start.js) and playing
         at once: the click on Play in this page lets the frame start with sound (mayAutoplay). X and
         Esc (here or inside the frame) close it; the editor is still on the same scene. Closing
         removes the frame, so nothing keeps talking. --}}
    <div x-data="{
            open: @js($playOnOpen),
            src: '',
            base: @js(route('lesson.play', ['lessonCode' => $lesson->lesson_code]).'?embed=1&autoplay=1&scene_id='),
            init() { if (this.open) this.openAt($wire.selectedSceneId) },
            // The frame is built here, not by <template x-if>: inside wire:ignore a morph can leave an x-if copy behind
            // and draw another, and two players is two voices (thumb-size, 11-11). replaceChildren holds one at most.
            openAt(id) {
                this.src = this.base + encodeURIComponent(id ?? '');
                this.open = true;
                const frame = Object.assign(document.createElement('iframe'), { src: this.src, title: @js(__('Play the lesson')), className: 'h-full w-full border-0' });
                frame.allow = 'autoplay; fullscreen';
                frame.addEventListener('load', () => this.watchEsc(frame));
                this.$refs.frameHost.replaceChildren(frame);
            },
            close() { this.open = false; this.src = ''; this.$refs.frameHost?.replaceChildren() },
            watchEsc(frame) {
                try { frame.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.close() }) } catch (_) {}
                frame.focus()
            },
         }"
         x-on:play-lesson-open.window="openAt($wire.selectedSceneId)"
         x-on:keydown.escape.window="open && close()"
         x-show="open" x-cloak wire:ignore
         data-play-overlay data-play-open="{{ $playOnOpen ? '1' : '0' }}"
         class="fixed inset-0 z-[300] bg-black" role="dialog" aria-modal="true" aria-label="{{ __('Play the lesson') }}">
        <div x-ref="frameHost" class="h-full w-full" data-play-frame-host></div>
        <button type="button" x-on:click="close()" data-play-close
                class="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
                data-tooltip="{{ __('Close') }}" aria-label="{{ __('Close') }}">
            <x-icons.x-mark class="h-5 w-5" />
        </button>
    </div>

    <x-lesson.story-map />

    {{-- Scenes payload as inert JSON so we don't string-interpolate it into JS. Built in PHP
         (scenesData(), batched asset titles) and wire:ignore'd — the preview bridge reads it once on
         first paint (live edits flow through scene:load), so the 3s status poll must not re-morph
         this large blob every tick. --}}
    <script type="application/json" id="step3-scenes-data" wire:ignore>
        {!! json_encode($this->scenesData()) !!}
    </script>
</div>

@script
<script>
    (function () {
        function registerStep3() {
            if (window.__step3AlpineRegistered) return;
            window.__step3AlpineRegistered = true;

            Alpine.data('step3SceneConfigurator', () => ({
                // The Format panel is FIXED (docked right, below the header) — the old floating
                // drag/dock machinery is gone; the toolbar "Format" button toggles visibility.
                inspectorOpen: true,
                docked: true,

                async init() {
                    this.inspectorOpen = (localStorage.getItem('wizard.inspector') ?? '1') === '1';
                    this.$watch('inspectorOpen', v => {
                        localStorage.setItem('wizard.inspector', v ? '1' : '0');
                    });

                    await window.loadLessonScene?.();
                    if (!window.LessonScene?.mountWizardScene) return;

                    const dataEl       = document.getElementById('step3-scenes-data');
                    const scenes       = dataEl ? JSON.parse(dataEl.textContent) : [];
                    const overlayEl    = document.getElementById('lesson-overlay');
                    const timerEl      = document.getElementById('lesson-game-overlay');
                    const canvasEl     = document.getElementById('lesson-canvas');
                    const rootEl       = document.getElementById('lesson-canvas-root');
                    const characterUrl = rootEl?.dataset.characterUrl || null;

                    const sceneId = this.$wire.selectedSceneId;
                    window.__lessonStage = await window.LessonScene.mountWizardScene({
                        canvasEl, overlayEl, timerEl, scenes, characterUrl, initialSceneId: sceneId,
                    });
                    // mount()'s scene:load fired during hydration, before the bridge was listening,
                    // so the stage only had the partial first-paint payload (no sceneId,
                    // identity, quiz questions, voyage route …). Ask for the full one, as a click does.
                    if (window.__lessonStage && sceneId) this.$wire.loadStageScene(sceneId);
                },

                // App nav height (h-16 = 64px) — the fixed panel sits flush under it, no gap.
                _headerOffset: 64,

                inspectorBodyStyle() {
                    // viewport − header − the Selection/Lesson tabs above the body
                    const tabs = this.$refs.inspectorTabs?.offsetHeight ?? 44;
                    return `max-height:${window.innerHeight - this._headerOffset - tabs}px;`;
                },

                toggleInspector() {
                    this.inspectorOpen = !this.inspectorOpen;
                },

                clamp(value, min, max) {
                    return Math.min(Math.max(value, min), max);
                },
            }));

            window.addEventListener('timeline:reordered', e => window.Livewire?.dispatch('reorder', { orderedIds: e.detail.ids }));
        }

        // Alpine may already be booted (Livewire defers scripts); register immediately if so.
        if (window.Alpine) {
            registerStep3();
        } else {
            document.addEventListener('alpine:init', registerStep3);
        }
    })();

    // The title screen on the stage: the REAL player, embedded at its title screen, over the
    // canvas. Inert (pointer-events-none): it is a picture of the title, edited in Format; a click on
    // its title focuses that field there.
    // Lives inside #lesson-canvas-root so it takes the stage's exact box; that root is
    // wire:ignore, so the frame is managed here rather than rendered by Blade.
    // The frame renders at a full-screen size and is scaled down to the stage, so the title screen
    // looks as students see it; at the stage's own size the player laid out for a phone.
    (function () {
        const FRAME_W = 1600, FRAME_H = 900;   // the stage is 16:9, so one scale fits both ways
        let resize = null;
        const showTitleFrame = () => {
            // Read by the map's scene:load handler: while the title is up, no map mounts behind it.
            window.__stageOnTitle = !!$wire.titleSelected
            if (window.__stageOnTitle) window.dispatchEvent(new CustomEvent('scene:title'))
            const stage = document.getElementById('lesson-canvas-root');
            if (!stage) return;
            let frame = stage.querySelector('iframe[data-title-frame]');
            // The object list follows the title selection (it reads $wire.titleSelected) — nudge it.
            window.dispatchEvent(new CustomEvent('objscene-changed'));
            if (!$wire.titleSelected) { frame?.remove(); resize?.disconnect(); resize = null; return; }
            if (!frame) {
                frame = document.createElement('iframe');
                frame.dataset.titleFrame = '';
                frame.title = @js(__('Title screen'));
                frame.setAttribute('tabindex', '-1');
                frame.className = 'pointer-events-none absolute left-0 top-0 z-40 origin-top-left border-0 bg-slate-950';
                frame.style.width = FRAME_W + 'px';
                frame.style.height = FRAME_H + 'px';
                stage.appendChild(frame);
                resize = new ResizeObserver(() => { frame.style.transform = `scale(${stage.clientWidth / FRAME_W})`; });
                resize.observe(stage);
            }
            // A click on the title in the frame opens its field in Format (editor/title-stage-pick.js).
            if (!stage.dataset.titlePick) {
                stage.dataset.titlePick = '1';
                window.installTitleStagePick?.(stage, FRAME_W, () => $wire.titleSelected);
            }
            if (frame.getAttribute('src') !== $wire.titleFrameSrc) frame.setAttribute('src', $wire.titleFrameSrc);
        };
        showTitleFrame();
        $wire.$watch('titleSelected', showTitleFrame);
        $wire.$watch('titleFrameSrc', showTitleFrame);
    })();
</script>
@endscript
