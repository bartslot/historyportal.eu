@props([
    'scene' => null,
])

@php
    $config    = $scene?->config ?? [];
    $timeline  = $config['timeline'] ?? [];
    $alignment = is_array($scene?->audio_alignment) ? $scene->audio_alignment : [];
    // NOT the narration's length. A game segment runs three minutes and a 180,000ms ruler puts
    // every keyframe in the first few pixels. The lesson sets the standard (8 seconds until it
    // does); the field beside the playhead changes one scene. (The JS carries the same default —
    // this is the one that reaches the page.)
    $duration = (float) ($timeline['duration'] ?? ($scene?->lesson?->sceneLengthMs() ?? \App\Models\Lesson::SCENE_LENGTH_MS) / 1000);
    // A voyage leg's crossing is a clip on this timeline (resources/js/anim/sail-clip.js).
    $sailLeg = isset($this) && method_exists($this, 'sailLeg') ? $this->sailLeg() : null;
@endphp

{{-- The wizard's Timeline tab (Figma 1417:1999).

     The rows ARE the scene's objects. A camera is an object a map scene HAS, added by the author,
     not an ambient property of every scene — which is why there is an "Add camera" affordance and
     no camera group until one exists.

     The ruler is in SECONDS of narration, not abstract milliseconds, because scenes.audio_alignment
     already gives every spoken word a timestamp. Dragging a keyframe snaps it to a word. --}}
{{-- The config rides a DATA ATTRIBUTE, and the x-data expression is a CONSTANT string. That is
     load-bearing, and it is not a style choice.

     Spelling the tracks into the x-data expression put server state inside the expression itself,
     so every save rewrote the attribute and Livewire's morph then rebuilt the Alpine component.
     The panel ended up with two of them: the elements the morph PRESERVED (this div's .window
     handlers, the lanes div and its pointerdown) kept listeners closed over the ORIGINAL scope,
     while the rows inside x-for were re-created against the NEW one. Dragging the playhead moved
     the old component's clock; typing a value asked the new component what time it was, got the
     stale answer, and wrote the keyframe back over the one at 0 — so a recorded keyframe silently
     replaced its predecessor instead of joining it.

     A constant expression gives Alpine no reason to re-evaluate x-data, so there is exactly ONE
     component for the life of the panel. Switching scenes still rebuilds it, because that changes
     the dock's wire:key and the element is destroyed outright rather than morphed. --}}
<div data-timeline-config="{{ json_encode([
        'sceneId'   => $scene?->id,
        // A cut or its undo changes what a scene id holds: the panel's in-page memory of it is then stale (CutsScenes).
        'epoch'     => isset($this) && property_exists($this, 'timelineEpoch') ? $this->timelineEpoch : 0,
        'sceneKind' => $scene?->kind,
        'duration'  => $duration,
        'durationSet' => ($timeline['durationSet'] ?? false) === true,
        // The stage the keys were set in; a scene keyed before it was kept saves it once (timeline-panel.js).
        'box' => $timeline['box'] ?? null,
        // The scene's narration: play plays it, and the Length follows it (Bart, 2026-11-23).
        'audioUrl'  => $scene?->audioUrl(),
        'alignment' => $alignment,
        // The words it says: a clip without timings (Azure) has them spread over its length (timeline-panel.js wordsOfClip).
        'script'    => $scene?->audio_path ? (string) $scene->script_segment : '',
        // The clip no longer says the scene's words (edited since it was recorded): the lane says so.
        'audioStale' => $scene?->audio_path !== null && ! $scene?->hasFreshAudio(),
        'targets'   => $timeline['targets'] ?? [],
        'tracks'    => $timeline['tracks'] ?? [],
        'sail'      => $timeline['sail'] ?? null,
        'narrationStart' => $timeline['narrationStart'] ?? 0,
        // The background's moving version, drawn as a clip on its row (SceneLoop, video-clip.js).
        'loop'      => $scene ? \App\Services\Support\SceneLoop::urlForScene($scene) : null,
        'sailLeg'   => $sailLeg,
        'sailLabel' => ($sailLeg['journey'] ?? false) ? __('Play the journey') : ($sailLeg ? ($scene?->location ? __('Crossing to :place', ['place' => $scene->location]) : __('Crossing')) : null),
        'easingLabels' => [
            'auto'           => __('Automatic'),
            'linear'         => __('Linear'),
            'easeInCubic'    => __('Ease in'),
            'easeOutCubic'   => __('Ease out'),
            'easeInOutCubic' => __('Ease in and out'),
            'easeInBack'     => __('Ease in back'),
            'easeOutBack'    => __('Ease out back'),
            'easeInOutBack'  => __('Ease in and out back'),
            'hold'           => __('Hold'),
            'custom'         => __('Custom bezier'),
        ],
        'objectLabels' => ['background' => __('Background'), 'mapBlock' => __('Map block'), 'choices' => __('Choices')],
        'propertyLabels' => [
            'bone:head' => __('Neck'), 'bone:chest' => __('Upper body'), 'bone:upperarm_n' => __('Near upper arm'), 'bone:forearm_n' => __('Near forearm'),
            'bone:upperarm_f' => __('Far upper arm'), 'bone:forearm_f' => __('Far forearm'), 'bone:braid' => __('Braid'),
            'bone:thigh_n' => __('Near thigh'), 'bone:shin_n' => __('Near knee'), 'bone:foot_n' => __('Near foot'),
            'bone:thigh_f' => __('Far thigh'), 'bone:shin_f' => __('Far knee'), 'bone:foot_f' => __('Far foot'),
            'face' => __('Expression'), 'height' => __('Height'),
            'x' => __('Position').' X', 'y' => __('Position').' Y', 'z' => 'Z',
            'w' => __('Width'), 'width' => __('Width'), 'height' => __('Height'),
            'scale' => __('Scale'), 'rotation' => __('Rotate'), 'blur' => __('Blur'),
            'opacity' => __('Opacity'),
            'color' => __('Colour'), 'colorOpacity' => __('Colour').' %',
            'reveal' => __('Letters shown'), 'revealWords' => __('Words shown'),
            'tint' => __('Colour'), 'tint_opacity' => __('Colour').' %',
            'lng' => __('Longitude'), 'lat' => __('Latitude'), 'zoom' => __('Zoom'),
            'heading' => __('Direction'), 'tilt' => __('Tilt'), 'fov' => __('Zoom'), 'roll' => __('Rotate'),
            'tip_x' => __('Tail').' X', 'tip_y' => __('Tail').' Y', 'root' => __('Tail root'), 'bend' => __('Bend'),
            'end_x' => __('End').' X', 'end_y' => __('End').' Y', 'shaft' => __('Width'), 'head' => __('Head'),
            'fill' => __('Area'), 'border' => __('Border'), 'draw' => __('Draw'), 'year' => __('Year'),
        ],
        'groupLabels' => [
            'transform' => __('Transform'), 'appearance' => __('Appearance'), 'tail' => __('Tail'),
            'arrow' => __('Arrow'), 'position' => __('Position'), 'view' => __('Viewing angle'), 'bones' => __('Bones'), 'face' => __('Expression'),
            'territory' => __('Territory'), 'year' => __('Year'),
        ],
     ]) }}"
     x-data="animationTimeline(JSON.parse($el.dataset.timelineConfig))"
     x-on:pointermove.window="onPointerMove($event)"
     x-on:pointerup.window="onPointerUp()"
     x-on:pointercancel.window="onPointerUp()"
     x-on:keydown.escape.window="onEscape()"
     {{-- Space = play/pause. Bound here, not in init(), because Alpine removes a .window listener
          with the component that declared it. Switching scenes changes the dock's wire:key, so
          Livewire tears this whole panel down and a brand new component is built — measured: four
          switches, five instances. A listener added by hand would outlive every one of them and
          the next press would play and immediately pause. onKeydown() does the deciding: it
          ignores fields, ignores modifiers, and only cancels the page's scroll once it has
          actually taken the key. --}}
     x-on:keydown.window="onKeydown($event)"
     x-on:scene-length-changed.window="followSceneLength($event.detail)"
     x-on:scene-object-edited.window="recordCanvasEdit($event.detail.target, $event.detail.values)"
     x-on:scene-object-selected.window="onObjectSelected($event.detail?.id)"
     data-timeline
     class="flex min-h-0 flex-1 flex-col overflow-hidden"
     style="background: var(--color-timeline-ground)">

    {{-- ── Transport ──────────────────────────────────────────────────────────────────────── --}}
    {{-- The dock is only `window − inspector − rail` wide, and a game scene's inspector is 48rem:
         at 1280px that leaves 336px for four controls, and the zoom slider fell off the end
         entirely. Rather than hide something, the row scrolls — nothing here is ever unreachable,
         and at a normal width there is nothing to scroll. --}}
    <div data-drag-scroll class="no-scrollbar flex shrink-0 items-center gap-2 overflow-x-auto px-4"
         style="height: 44px; background: var(--color-timeline-strip)">

        {{-- Always alive: a scene with no keyframes still plays, its figures and its camera move on the clock.
             The hint is the app's own tooltip carrying its key cap, exactly as the player's play button
             wears K — never `title` as well, which is what puts two tooltips on screen at once. --}}
        <span class="shrink-0"
              :data-tooltip="playing ? @js(__('Pause')) : @js(__('Play'))"
              data-tooltip-key="{{ __('Space') }}">
        <button type="button" x-on:click="playing ? pause() : play()" data-timeline-play
                class="grid h-8 w-8 cursor-pointer place-items-center rounded text-panel-value
                       hover:text-white"
                aria-keyshortcuts="Space"
                :aria-label="playing ? @js(__('Pause')) : @js(__('Play'))">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4" aria-hidden="true">
                <path x-show="!playing" stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 0 1 0 1.971l-11.54 6.347a1.125 1.125 0 0 1-1.667-.985V5.653Z"/>
                <path x-show="playing" x-cloak stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5"/>
            </svg>
        </button>
        </span>

        {{-- Auto-key. A value change records itself at the playhead; this is the way to stop it.

             A button that stays pressed, not a switch: the HIG reserves the switch style for a
             list row, and asks for an interface icon whose BACKGROUND changes with the state —
             never colour alone. So the diamond fills when recording is live. --}}
        <button type="button" x-on:click="autoKey = !autoKey; remember()" data-timeline-autokey
                :aria-pressed="autoKey ? 'true' : 'false'"
                :class="autoKey ? 'bg-white/10 text-panel-value' : 'text-panel-label'"
                class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded hover:text-white"
                :data-tooltip="autoKey ? @js(__('Auto-keyframe on')) : @js(__('Auto-keyframe off'))"
                :aria-label="autoKey ? @js(__('Auto-keyframe on')) : @js(__('Auto-keyframe off'))">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4" aria-hidden="true">
                <circle cx="12" cy="12" r="9"/>
                <path d="M12 8.5 15.5 12 12 15.5 8.5 12Z" :fill="autoKey ? 'currentColor' : 'none'"/>
            </svg>
        </button>

        {{-- Current time, and the WORD being spoken there, which is the readout that means
             something to a teacher. --}}
        <label class="flex shrink-0 items-center gap-1.5" data-scrub-scope>
            <span data-scrub class="cursor-col-resize select-none text-xs uppercase tracking-wide text-panel-label">{{ __('Time') }}</span>
            {{-- In seconds like the ruler (Bart, 2026-11-28: "6000 is a bit much, we should do 6.00").
                 Bound one way and rounded: x-model showed 10.444200824847092 in a field two
                 digits wide. The model keeps the full precision; the teacher does not need it. --}}
            <input type="number" min="0" step="0.01" :max="duration.toFixed(2)"
                   :value="time.toFixed(2)"
                   x-on:change="seek(Number($event.target.value))"
                   data-timeline-time
                   class="h-8 w-16 rounded bg-panel-hairline px-1.5 text-right font-mono text-2xs text-panel-value focus:outline-none" />
            <span class="text-xs text-panel-label">s</span>
        </label>

        <label class="flex shrink-0 items-center gap-1.5" data-scrub-scope>
            <span data-scrub class="cursor-col-resize select-none text-xs uppercase tracking-wide text-panel-label">{{ __('Length') }}</span>
            <input type="number" min="0.1" step="0.01" :value="duration.toFixed(2)"
                   x-on:change="setDuration(Number($event.target.value))"
                   data-timeline-duration
                   class="h-8 w-16 rounded bg-panel-hairline px-1.5 text-right font-mono text-2xs text-panel-value focus:outline-none" />
            <span class="text-xs text-panel-label">s</span>
        </label>
        {{-- A Length the teacher typed stays theirs; this hands it back to the narration's clip. --}}
        <template x-if="durationSet && narrationLength > 0">
            <button type="button" x-on:click="matchNarration()" data-timeline-match-narration
                    class="h-8 shrink-0 cursor-pointer rounded px-2 text-xs text-panel-label hover:text-white"
                    :data-tooltip="@js(__('Make the timeline as long as the narration'))">
                {{ __('Match narration') }}
            </button>
        </template>

        {{-- Loop, which is how you watch a two-second build twenty times while tuning it. --}}
        <button type="button" x-on:click="loop = !loop; remember()" data-timeline-loop
                :aria-pressed="loop ? 'true' : 'false'"
                :class="loop ? 'bg-white/10 text-panel-value' : 'text-panel-label'"
                class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded hover:text-white"
                :data-tooltip="loop ? @js(__('Looping')) : @js(__('Loop'))"
                :aria-label="loop ? @js(__('Looping')) : @js(__('Loop'))">
            {{-- Repeat, not refresh (Bart, 2026-10-17: "isn't there a hero icon for repeating?"). --}}
            <x-icons.arrow-path-rounded-square class="h-4 w-4" />
        </button>

        {{-- The cut tool (Bart, 2026-11-24): the scene in two at the playhead, so each part can take
             its own background. The cut lands on a pause in the narration, never inside a word, and
             the second part opens. Cmd-Z puts the scene back together. --}}
        @if ($scene && ! in_array($scene->kind, \App\Services\Editor\SceneCut::UNCUTTABLE_KINDS, true))
            <button type="button" x-on:click="cutAtPlayhead()" data-timeline-cut
                    :disabled="cutting"
                    class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded text-panel-label hover:text-white disabled:cursor-wait disabled:opacity-50"
                    data-tooltip="{{ __('Cut the scene at the playhead') }}"
                    aria-label="{{ __('Cut the scene at the playhead') }}">
                <x-ui.icon name="cut" />
            </button>
        @endif

        <span class="h-4 w-px shrink-0 bg-panel-hairline" aria-hidden="true"></span>

        {{-- Collapse every group, or open them all when none is open. One button, because the
             rows themselves say which half of the pair the next press gives you. --}}
        <button type="button" x-on:click="toggleAllGroups()" data-timeline-collapse-all
                :aria-expanded="anyGroupOpen ? 'true' : 'false'"
                class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded text-panel-label hover:text-white"
                :data-tooltip="anyGroupOpen ? @js(__('Collapse all')) : @js(__('Expand all'))"
                :aria-label="anyGroupOpen ? @js(__('Collapse all')) : @js(__('Expand all'))">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6h16.5M3.75 10.5h10.5M3.75 15h6"/>
                <path stroke-linecap="round" stroke-linejoin="round"
                      :d="anyGroupOpen ? 'M15.5 13.5 18.5 16.5 21.5 13.5' : 'M15.5 16.5 18.5 13.5 21.5 16.5'"/>
            </svg>
        </button>

        {{-- Zoom keeps its place at the trailing edge, as the file draws it, but it is shrink-0 and
             wears no word.

             The dock is only `window − inspector − rail` wide, and a game scene's inspector is
             48rem — so on a narrower screen the row runs out of space and the LAST thing on it is
             the first to be squeezed away. That is how the zoom control disappeared. The spoken
             word used to sit here too; it has its own row below now. --}}
        <div class="ml-auto flex shrink-0 items-center gap-2">
            {{-- Logarithmic: every step multiplies the zoom, so it is equally gentle at both ends. --}}
            <span class="range-panel-knob" style="width: 88px" :style="{ '--range-t': zoomSlider / 1000 }">
                <input type="range" min="0" max="1000" step="1" :value="zoomSlider"
                       :style="{ '--range-t': zoomSlider / 1000 }"
                       x-on:input="setZoomFromSlider($event.target.value)"
                       aria-label="{{ __('Zoom') }}" data-tooltip="{{ __('Zoom') }}"
                       data-timeline-zoom class="range range-panel" />
            </span>
        </div>
    </div>

    {{-- ── Narration ──────────────────────────────────────────────────────────────────────── --}}
    {{-- The sentence being spoken, readable, with the word under the playhead in white (Bart,
         2026-11-22: "make that row where the sentences are bigger, so we can check what words
         it's on"). It replaced a 10px italic word squeezed in beside the zoom, which was the only
         way to tell where a keyframe sits in the script.

         One line that never wraps: a strip that grew a line mid-sentence would shove every track
         down while the teacher is aiming at one. A long sentence scrolls sideways under its own
         steam to keep the lit word in view. Each word is a button: pressing it puts the playhead
         on it, which is the quickest way to land a keyframe on "Samarkand". --}}
    <div x-show="spans.length" data-timeline-narration
         x-effect="spokenSentence.current; $nextTick(() => revealSpokenWord($el))"
         class="no-scrollbar relative flex shrink-0 items-center gap-x-0.5 overflow-x-auto whitespace-nowrap px-4 text-base leading-none"
         style="height: 48px; background: var(--color-timeline-strip); border-top: 1px solid var(--color-panel-hairline)">
        <template x-for="(w, i) in spokenSentence.words" :key="w.start">
            <button type="button" x-on:click="seekToWord(w.start)"
                    :data-timeline-word="i === spokenSentence.current ? '' : null"
                    :aria-current="i === spokenSentence.current ? 'true' : null"
                    :class="i === spokenSentence.current ? 'text-white' : 'text-panel-label hover:text-panel-value'"
                    class="shrink-0 cursor-pointer rounded px-0.5 py-1 transition-colors duration-75"
                    x-text="w.word"></button>
        </template>
    </div>

    {{-- ── Tracks ─────────────────────────────────────────────────────────────────────────── --}}
    <div class="flex min-h-0 flex-1 overflow-y-auto overflow-x-hidden" data-timeline-tracks
         x-on:scroll="tracksScrolled = $el.scrollTop">

        {{-- Left: the object list, which is the same list the Object list panel shows. --}}
        <div class="relative shrink-0 border-r border-panel-hairline" style="width: var(--timeline-label-col)"
             :style="labelColW ? { width: labelColW + 'px' } : {}" x-ref="labels" data-timeline-labels>

            {{-- The column's right edge: the shared resize handle (drag, arrow keys, double-click or
                 Home to reset). The column sizes itself; remembered per teacher. Its grab zone is
                 only 6px, centred on the border (data-timeline-col-grip in app.css): the shared
                 20px zone covered the rows' next-keyframe arrow (Bart 2026-11-30). --}}
            <x-ui.resize-handle axis="x" :label="__('Resize the column')"
                class="absolute inset-y-0 -right-[3px] z-10" style="width: 6px" data-timeline-col-grip
                x-on:resize-start="colStart($event.detail.pos)" x-on:resize-drag="colMove($event.detail.pos)"
                x-on:resize-end="colEnd()" x-on:resize-step="colStep($event.detail)"
                x-on:resize-reset="colReset()" />

            {{-- Matches the ruler's height on the other side. Without it every lane sits one row
                 below the property it belongs to, and a keyframe on Altitude is drawn beside
                 Heading — which looks like a data bug and is a layout one. --}}
            <div class="shrink-0" :style="'height: 32px;' + rulerPinStyle"></div>

            {{-- Adding a camera is not part of the empty state. It was, and that meant a map scene
                 with a single caption on it could never be given one: the button was inside the
                 "nothing here" branch, which stopped rendering the moment a layer existed. --}}
            {{-- A fixed height, mirrored by a spacer beside the ruler on the lanes' side, so the rows below it still
                 line up with their bars (the voyage's crossing sat one row above its name). --}}
            <div x-show="canHaveCamera && !hasCamera" class="flex items-center px-4" style="height: 40px">
                <button type="button" x-on:click="addCamera()" data-timeline-add-camera
                        class="btn btn-xs rounded-full">{{ __('Add camera') }}</button>
            </div>

            {{-- Only when it is TRUE. On a map scene this sat directly under an "Add camera"
                 button, denying what the panel was offering in the same breath. --}}
            <template x-if="!objects.length && !canHaveCamera">
                <div class="px-4 pb-3">
                    <p class="text-prose text-panel-label">{{ __('Nothing on this scene can be animated yet.') }}</p>
                </div>
            </template>

            <template x-for="object in objects" :key="object.target">
                <div>
                    {{-- "Camera >" — the file puts the chevron at the trailing edge, not before
                         the name, and the icon says which kind of object this is. --}}
                    {{-- The row is a DIV holding two buttons, not one button holding another:
                         the eye is its own command and a button inside a button is not markup a
                         browser will honour. The row's border and height live here so the
                         geometry is unchanged by the split. --}}
                    {{-- The NAME selects the layer (on the canvas too) and its keys, as in Figma;
                         the CHEVRON opens and closes the group. Selecting the layer on the canvas
                         lights this row up — the active object. --}}
                    <div class="flex w-full items-center border-t border-panel-hairline"
                         :class="activeTarget === object.target && 'bg-white/5'"
                         :data-timeline-active="activeTarget === object.target ? 'true' : 'false'"
                         :style="'height: 32px;' + pinnedStyle(object)">
                    {{-- Double-click: every property of this object back to what it was before it
                         was keyed. A gesture rather than a "Reset all" button, which took the room
                         the name needs (Bart, 2026-10-16). --}}
                    <button type="button" x-on:click="clickObjectName(object.target)"
                            :aria-expanded="object.kind !== 'sail' ? (openGroups[object.target] ? 'true' : 'false') : null"
                            x-on:dblclick="canResetObject(object.target) && resetObject(object.target)"
                            :data-tooltip="canResetObject(object.target) ? @js(__('Double-click to reset all')) : null"
                            class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 pl-4 text-left"
                            style="height: 32px" :data-timeline-group="object.target">
{{-- The same glyph as the object list (window.__objIcons): T for text, a half for a panel, a
     picture for artwork and diorama items. A camera gets Bart's glyph from the file (13x8). --}}
                        <span x-show="object.kind !== 'camera'" aria-hidden="true"
                              class="grid h-3.5 w-3.5 shrink-0 place-items-center text-panel-icon [&>svg]:h-3.5 [&>svg]:w-3.5"
                              x-html="window.__objIcons?.[object.icon ?? { text: 'text', rect: 'panelL', bal: 'balloon' }[object.kind] ?? 'photo'] ?? ''"></span>
                        <svg x-show="object.kind === 'camera'" width="13" height="8" viewBox="0 0 13 8" fill="none" stroke="currentColor"
                             class="shrink-0 text-panel-icon" aria-hidden="true">
                            <path d="M7.9834 0.666992L8.0918 0.671875C8.59069 0.723453 8.98766 1.12018 9.04004 1.61914L9.0459 1.72754V3.5791L10.0664 2.94043L12.1113 1.65918C12.2007 1.60333 12.2661 1.58345 12.3037 1.5752C12.3089 1.58957 12.3164 1.60809 12.3213 1.63281L12.335 1.7832V6.14551C12.3349 6.24973 12.3175 6.31464 12.3047 6.35059C12.2674 6.34246 12.2025 6.3233 12.1133 6.26758L10.0654 4.98828L9.0459 4.35059V6.20312C9.04312 6.78886 8.56842 7.26242 7.9834 7.26367H1.72852C1.17907 7.26189 0.728515 6.84471 0.672852 6.30957L0.666992 6.20117V1.72852C0.668771 1.17918 1.08513 0.728656 1.62012 0.672852L1.72852 0.666992H7.9834Z" stroke-width="1.33333"/>
                        </svg>
                        <span class="truncate text-2xs font-semibold text-panel-value" x-text="object.label"></span>
                    </button>
                    <button type="button" x-on:click="toggleGroup(object.target, $event)" x-show="object.kind !== 'sail' && object.kind !== 'choices'"
                            :data-timeline-toggle="object.target"
                            :aria-expanded="openGroups[object.target] ? 'true' : 'false'"
                            :aria-label="openGroups[object.target] ? @js(__('Collapse')) : @js(__('Expand'))"
                            class="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded text-panel-label hover:bg-white/5 hover:text-white">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                             class="h-3 w-3 transition-transform"
                             :class="openGroups[object.target] && 'rotate-90'" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
                        </svg>
                    </button>

                    {{-- The eye takes this object off the canvas while you work on the one behind
                         it. A WORKING state — it is never saved, because "hidden while I was
                         positioning the title" must not follow the lesson into a classroom.

                         The icon CHANGES rather than only its colour, which is what the HIG asks
                         for: not everyone can perceive a tint. --}}
                    <button type="button" x-on:click="toggleHidden(object.target)" x-show="object.kind !== 'sail' && object.kind !== 'choices'"
                            :data-timeline-eye="object.target"
                            :aria-pressed="isHidden(object.target) ? 'true' : 'false'"
                            :class="isHidden(object.target) ? 'text-panel-label' : 'text-panel-icon'"
                            class="mr-3 grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded hover:bg-white/5 hover:text-white"
                            :data-tooltip="isHidden(object.target) ? @js(__('Show')) : @js(__('Hide'))"
                            :aria-label="isHidden(object.target) ? @js(__('Show')) : @js(__('Hide'))">
                        <svg x-show="!isHidden(object.target)" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             stroke-width="1.5" class="h-3.5 w-3.5" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178Z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
                        </svg>
                        <svg x-show="isHidden(object.target)" x-cloak viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             stroke-width="1.5" class="h-3.5 w-3.5" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243"/>
                        </svg>
                    </button>
                    </div>

                    {{-- Layer > group > property (After Effects). A group's header twirls its rows;
                         Alt/Option-click twirls every group of the layer. --}}
                    <div x-show="openGroups[object.target]">
                    <template x-for="group in groupsOf(object.target)" :key="group.id">
                        <div>
                            <button type="button" x-on:click="toggleSection(object.target, group.id, $event)"
                                    :data-timeline-section="object.target + '#' + group.id"
                                    :aria-expanded="isSectionOpen(object.target, group.id) ? 'true' : 'false'"
                                    class="flex w-full cursor-pointer items-center gap-1.5 pl-6 pr-3 text-left hover:bg-white/5"
                                    style="height: var(--timeline-row-pitch)">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
                                     class="h-3 w-3 shrink-0 text-panel-label transition-transform"
                                     :class="isSectionOpen(object.target, group.id) && 'rotate-90'" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
                                </svg>
                                <span class="min-w-0 truncate text-xs font-semibold text-panel-value" x-text="groupLabel(group)"></span>
                            </button>

                            <template x-for="property in group.props" :key="property.key">
                                <div class="grid items-center gap-x-1.5 pl-9 pr-2" data-scrub-scope data-timeline-row
                                     x-show="isSectionOpen(object.target, group.id)"
                                     style="height: var(--timeline-row-pitch); grid-template-columns: 1.25rem minmax(var(--settings-panel-label-w), 1fr) 4.5rem auto">
                                    {{-- The stopwatch: animate this property, or stop (Reset). --}}
                                    <button type="button" x-on:click.prevent="toggleAnimated(object.target, property.key)" :style="property.type === 'face' ? 'visibility: hidden' : ''" :disabled="property.type === 'face'"
                                            :data-timeline-stopwatch="object.target + ':' + property.key"
                                            :aria-pressed="isAnimated(object.target, property.key) ? 'true' : 'false'"
                                            :aria-label="isAnimated(object.target, property.key) ? @js(__('Stop animating')) : @js(__('Animate'))"
                                            :data-tooltip="isAnimated(object.target, property.key) ? @js(__('Stop animating')) : @js(__('Animate'))"
                                            :class="isAnimated(object.target, property.key) ? 'text-info' : 'text-panel-label hover:text-base-content'"
                                            class="grid h-8 w-5 cursor-pointer place-items-center rounded bg-transparent transition-colors">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-3.5 w-3.5" aria-hidden="true">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
                                        </svg>
                                    </button>
                                    {{-- Drag the label to scrub, click it to type, double-click to reset
                                         (a gesture rather than a button: the button took the room the
                                         value needs, Bart 2026-10-16). The double-click lets go of the
                                         field its first click focused, so Cmd-Z undoes the reset, not
                                         the field's text (sweep 11-16). --}}
                                    <span data-scrub class="cursor-col-resize select-none whitespace-nowrap text-xs uppercase tracking-wide text-panel-label"
                                          x-show="property.type !== 'face'"
                                          x-text="propertyLabel(property, object.target)"
                                          x-on:click="$el.closest('[data-timeline-row]').querySelector('[data-timeline-value]')?.focus()"
                                          x-on:dblclick.prevent="document.activeElement?.blur(); canReset(object.target, property.key) && resetProperty(object.target, property.key)"
                                          :data-tooltip="canReset(object.target, property.key) ? @js(__('Double-click to reset')) : null"
                                          :data-timeline-label="object.target + ':' + property.key"></span>
                                    <template x-if="property.type === 'color'">
                                        <input type="color" data-timeline-value
                                               :value="valueAt(object.target, property.key) || '#ffffff'"
                                               x-on:input="setValue(object.target, property.key, $event.target.value, { flush: false })"
                                               x-on:change="setValue(object.target, property.key, $event.target.value)"
                                               class="h-8 w-full min-w-0 cursor-pointer rounded bg-panel-hairline px-0.5" />
                                    </template>
                                    {{-- The value at the playhead, in the Format panel's unit. Drag it to scrub,
                                         click to type; Enter keeps, Escape gives the old number back, the
                                         arrows step (Shift x10, Alt /10). The input only takes the pointer
                                         once it is focused, so a press on it scrubs instead of selecting. --}}
                                    {{-- A figure's expression: a word, keyed at the playhead when picked (character/face-keys.js). --}}
                                    <template x-if="property.type === 'face'">
                                        <select class="select select-sm w-full min-w-0 text-xs" style="grid-column: 2 / span 2; padding-left: 0.375rem; padding-right: 1.25rem; background-position: calc(100% - 0.6rem) 50%, calc(100% - 0.3rem) 50%;" data-timeline-value data-timeline-face
                                                aria-label="{{ __('Expression') }}"
                                                x-effect="void time; void tracks; $el.value = window.__timelineFace?.at(object.target) ?? 'calm'"
                                                x-on:change="window.__timelineFace?.key(object.target, $event.target.value)">
                                            @foreach (['calm' => 'Calm', 'curious' => 'Curious', 'sad' => 'Sad', 'angry' => 'Angry', 'amazed' => 'Amazed'] as $faceId => $faceLabel)
                                                <option value="{{ $faceId }}">{{ __($faceLabel) }}</option>
                                            @endforeach
                                        </select>
                                    </template>
                                    <template x-if="property.type !== 'color' && property.type !== 'face'">
                                        <span data-scrub
                                              x-on:click="$el.querySelector('input').focus(); $el.querySelector('input').select()"
                                              class="flex h-8 min-w-0 cursor-col-resize items-center rounded bg-panel-hairline pl-1.5 pr-1.5 focus-within:cursor-text">
                                            <input type="number" data-timeline-value
                                                   :step="displayFor(object.target, property.key).step"
                                                   :value="shownValue(object.target, property.key)"
                                                   x-on:input="commitShown(object.target, property.key, $event.target.value, { flush: false })"
                                                   x-on:change="commitShown(object.target, property.key, $event.target.value)"
                                                   x-on:keydown="valueKey($event, object.target, property.key)"
                                                   class="pointer-events-none min-w-0 flex-1 appearance-none bg-transparent text-right font-mono [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-xs text-panel-value focus:pointer-events-auto focus:outline-none" />
                                            <span class="w-3 shrink-0 select-none pl-0.5 text-xs text-panel-label"
                                                  x-text="unitOf(object.target, property.key)"></span>
                                        </span>
                                    </template>
                                    {{-- < diamond > — the diamond keys THIS property at the playhead, the
                                         arrows step the playhead to this object's previous and next
                                         keyframe. Disabled when there is none in that direction, rather
                                         than hidden: a control that moves as you use it is worse than one
                                         that greys out. --}}
                                    <span class="flex items-center">
                                    <button type="button" x-on:click.prevent="jumpKey(object.target, -1)"
                                            :disabled="prevKeyTime(object.target) === null"
                                            :data-timeline-prev="object.target"
                                            data-tooltip="{{ __('Previous keyframe') }}"
                                            class="grid h-8 w-5 shrink-0 place-items-center rounded text-panel-label hover:bg-white/5 disabled:opacity-25">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-3 w-3" aria-hidden="true">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/>
                                        </svg>
                                    </button>
                                    <button type="button" x-on:click.prevent="toggleKey(object.target, property.key); announce()" x-show="property.type !== 'face'"
                                            :data-timeline-key="object.target + ':' + property.key"
                                            :data-keyframe-state="keyState(object.target, property.key)"
                                            :aria-pressed="hasKeyHere(object.target, property.key) ? 'true' : 'false'"
                                            :aria-label="hasKeyHere(object.target, property.key) ? @js(__('Remove keyframe')) : @js(__('Add keyframe'))"
                                            :data-tooltip="hasKeyHere(object.target, property.key) ? @js(__('Remove keyframe')) : @js(__('Add keyframe'))"
                                            class="grid h-8 w-5 shrink-0 place-items-center rounded text-panel-label hover:bg-white/5 hover:text-white">
                                        <x-ui.keyframe-diamond state="keyState(object.target, property.key)" />
                                    </button>
                                    <button type="button" x-on:click.prevent="jumpKey(object.target, 1)"
                                            :disabled="nextKeyTime(object.target) === null"
                                            :data-timeline-next="object.target"
                                            data-tooltip="{{ __('Next keyframe') }}"
                                            class="grid h-8 w-5 shrink-0 place-items-center rounded text-panel-label hover:bg-white/5 disabled:opacity-25">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-3 w-3" aria-hidden="true">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
                                        </svg>
                                    </button>
                                    </span>
                                </div>
                            </template>
                        </div>
                    </template>
                    </div>
                </div>
            </template>

            {{-- The narration clip, at the bottom (Bart, 2026-11-24), with the editor's own listening
                 volume: the speaker mutes, the slider sets the level. It is not the lesson's volume;
                 the class sets that on the player's deck. --}}
            <template x-if="hasNarration">
                <div class="flex items-center gap-2 border-t border-panel-hairline pl-4 pr-3" style="height: 40px" data-timeline-narration-label>
                    <button type="button" x-on:click="toggleNarrationMute()" data-timeline-narration-mute
                            class="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded hover:text-white"
                            :class="narrationMuted ? 'text-panel-label opacity-40' : 'text-panel-icon'"
                            :aria-pressed="narrationMuted ? 'true' : 'false'"
                            :aria-label="narrationMuted ? @js(__('Unmute narration')) : @js(__('Mute narration'))"
                            :data-tooltip="narrationMuted ? @js(__('Unmute narration')) : @js(__('Mute narration'))">
                        <x-ui.icon name="sound" class="h-3.5 w-3.5" />
                    </button>
                    <span class="min-w-0 flex-1 truncate text-2xs font-semibold text-panel-value">{{ __('Narration') }}</span>
                    {{-- The clip still says the old words: say so where the clip is (Bart 11-27). --}}
                    <span x-show="narrationStale" x-cloak data-timeline-narration-stale
                          class="badge badge-xs badge-warning shrink-0"
                          data-tooltip="{{ __('The words changed. Re-narrate in the Script tab to hear them.') }}">{{ __('Old audio') }}</span>
                    <span class="range-panel-knob w-16 shrink-0" :style="`--range-t: ${narrationMuted ? 0 : narrationVolume}`">
                        <input type="range" min="0" max="1" step="0.05" data-timeline-narration-volume
                               :value="narrationMuted ? 0 : narrationVolume"
                               x-on:input="setNarrationVolume($event.target.value)"
                               x-on:change="$el.blur()"
                               aria-label="{{ __('Narration volume') }}"
                               class="range range-panel" />
                    </span>
                </div>
            </template>
        </div>

        {{-- Right: the lanes, and the playhead over them.

             The browser does the horizontal scrolling. An earlier pass positioned everything
             against a scrollLeft the component tracked itself, inside overflow-hidden — so zooming
             in past a second or two put the playhead somewhere off to the right with no way to
             reach it, which is what made the zoom control feel broken. --}}
        {{-- Figma's split: the RULER scrubs (col-resize says so), the TRACKS select — press a key,
             Shift+press to add, drag across empty track for a marquee, press empty track to
             clear. Cmd/Ctrl+wheel and pinch zoom about the pointer. --}}
        {{-- self-start + overflow-y-hidden: the lanes scroll SIDEWAYS only. overflow-x on its own
             makes the browser compute overflow-y as auto, and a stretched flex item is only as
             tall as the dock — so the lanes became a second vertical scroller, the wheel over them
             scrolled the bars away from their rows, and the row on screen named a different
             property than the bar beside it (Bart, 2026-10-14). The tracks box above is the one
             vertical scroller, so names and bars move together under a fixed transport. --}}
        <div x-ref="lanes" data-timeline-lanes class="relative min-w-0 flex-1 self-start overflow-x-auto overflow-y-hidden"
             x-on:wheel="onWheel($event)">
            <div x-ref="content" class="relative select-none" :style="`width: ${Math.max(contentWidth, 100)}px`"
                 x-on:pointerdown="startMarquee($event)">

                {{-- Ruler --}}
                <div class="relative shrink-0 cursor-col-resize select-none" :style="'height: 32px;' + rulerPinStyle"
                     data-timeline-ruler x-on:pointerdown="startScrub($event)">
                    <template x-for="t in ticks" :key="t">
                        <span class="absolute top-1.5 text-xs text-panel-label"
                              :style="`left: ${xOf(t)}px`" x-text="t.toFixed(2)"></span>
                    </template>
                    {{-- Word marks: faint, because they are somewhere to land, not something to read. --}}
                    <template x-for="span in spans" :key="span.start">
                        <span class="absolute bottom-0 w-px bg-panel-label/25"
                              :style="`left: ${xOf(span.start)}px; height: 6px`" :title="span.word"></span>
                    </template>
                </div>

                <div x-show="canHaveCamera && !hasCamera" style="height: 40px" data-timeline-add-camera-spacer></div>

                <template x-for="object in objects" :key="object.target">
                    <div :class="activeTarget === object.target && 'bg-white/5'">
                        {{-- The object's own lane: one bar covering everything its properties do,
                             so a collapsed group still says when it moves. --}}
                        <div class="relative" :style="'height: 32px;' + pinnedStyle(object)">
                            {{-- Drag it to move everything this object does; click it to select all
                                 of its keys (Figma selects a layer's keys from its track). --}}
                            <div x-show="objectSpan(object.target)"
                                 class="absolute cursor-grab rounded-[3px]"
                                 :data-timeline-bar-group="object.target"
                                 x-on:pointerdown="startObjectBar($event, object.target)"
                                 :style="barStyle(objectSpan(object.target)) + '; top: var(--timeline-lane-top); height: var(--timeline-lane-h); background: var(--color-timeline-bar-group)'">
                                {{-- A diorama item's path is one clip: its body moves it in time, its
                                     ends stretch it (slower) or squeeze it (faster). --}}
                                <template x-if="object.kind === 'dio'">
                                    <div class="pointer-events-none absolute inset-0 flex items-center justify-between overflow-hidden">
                                        <span class="h-full w-1.5 cursor-ew-resize rounded-l-[3px] bg-base-content/40"></span>
                                        <span class="truncate px-1 text-xs text-base-content/80"
                                              x-text="dioramaWalks(object.target) ? @js(__('Walk')) : @js(__('Move'))"></span>
                                        <span class="h-full w-1.5 cursor-ew-resize rounded-r-[3px] bg-base-content/40"></span>
                                    </div>
                                </template>
                            </div>
                            {{-- The 3D camera's keys, on its own row: it stays closed and pinned, a press selects and frames that key, a drag moves it. --}}
                            <template x-if="object.kind === 's25cam'">
                                <div>
                                    <template x-for="key in keysOf(object.target, 'x')" :key="key.time">
                                        <span class="absolute grid cursor-grab touch-none place-items-center" data-timeline-camera-key
                                              :style="`left: ${Math.round(xOf(key.time) - 6.5)}px; top: calc(5px + (var(--timeline-lane-h) - 13px) / 2)`"
                                              x-on:pointerdown.stop="startKeyDrag($event, object.target, 'x', key.time)"
                                              :aria-selected="isSelected(object.target, 'x', key.time) ? 'true' : 'false'"
                                              x-on:dblclick.stop="jumpToKey(object.target, 'x', key.time)"
                                              x-on:contextmenu.prevent.stop="openKeyMenu($event, object.target, 'x', key.time)">
                                            <x-ui.keyframe-diamond solid on="isSelected(object.target, 'x', key.time)" />
                                        </span>
                                    </template>
                                </div>
                            </template>
                            {{-- A balloon is on screen for a span of the scene: its clip, under its
                                 keyframe bar. The body moves it in time, the ends stretch it. --}}
                            {{-- The bar: a balloon's time on screen, or a figure's layer bar (After
                                 Effects): from when it appears to the scene's end. Drag a balloon's
                                 to move it, an end to stretch it; drag a figure's to set when it
                                 appears, which gives it an entrance (Bart, 2026-11-10). --}}
                            {{-- A voyage leg's crossing (Bart 2026-11-21: "I want it to control the time"): the body moves
                                 when the ship sets off, the ends stretch or squeeze how long it sails. --}}
                            <template x-if="object.kind === 'sail'">
                                <div class="absolute flex cursor-grab items-center justify-between overflow-hidden rounded-[3px]"
                                     data-timeline-sail
                                     x-on:pointerdown="startBar($event, object.target)"
                                     :style="barStyle(barOf(object.target)) + '; top: var(--timeline-lane-top); height: var(--timeline-lane-h); background: var(--color-timeline-bar-group)'">
                                    <span class="pointer-events-none h-full w-1.5 cursor-ew-resize rounded-l-[3px] bg-base-content/40"></span>
                                    <span class="pointer-events-none truncate px-1 text-xs" style="color: var(--color-timeline-bar-ink)"
                                          x-text="(Math.round((barOf(object.target).to - barOf(object.target).from) * 10) / 10) + ' s'"></span>
                                    <span class="pointer-events-none h-full w-1.5 cursor-ew-resize rounded-r-[3px] bg-base-content/40"></span>
                                </div>
                            </template>
                            {{-- The Choices layer: the card comes when the scene is over, so its clip closes the ruler.
                                 A press selects it (the stage shows the card); it has no time of its own to drag. --}}
                            <template x-if="object.kind === 'choices'">
                                <div class="absolute flex cursor-pointer items-center overflow-hidden rounded-[3px]"
                                     data-timeline-choices
                                     x-on:pointerdown.stop="selectObject(object.target)"
                                     :style="barStyle(barOf(object.target)) + '; top: 5px; height: var(--timeline-lane-h); background: var(--color-timeline-bar-group)'">
                                    <span class="flex min-w-0 items-center gap-1 truncate px-2 text-xs text-base-content/80">
                                        <span class="grid h-3 w-3 shrink-0 place-items-center [&>svg]:h-3 [&>svg]:w-3" x-html="window.__objIcons?.choices ?? ''"></span>
                                        <span class="truncate">{{ __('Choices') }}</span>
                                    </span>
                                </div>
                            </template>
                            {{-- A background that moves: its video as a clip over the whole scene, cut where each
                                 pass starts again (Bart, 2026-11-23). It only shows; the video plays from 0 and loops. --}}
                            <template x-if="object.kind === 'bg' && videoSpan">
                                <div class="pointer-events-none absolute flex items-center overflow-hidden rounded-[3px]"
                                     data-timeline-video
                                     :style="barStyle(videoSpan) + '; top: 5px; height: var(--timeline-lane-h); background: var(--color-timeline-bar-group)'">
                                    <template x-for="(x, i) in videoRestarts" :key="i">
                                        <span class="absolute inset-y-0 w-px bg-base-content/40" :style="`left: ${x}px`" data-timeline-video-restart></span>
                                    </template>
                                    <span class="flex min-w-0 items-center gap-1 truncate px-2 text-xs text-base-content/80">
                                        <span class="grid h-3 w-3 shrink-0 place-items-center [&>svg]:h-3 [&>svg]:w-3" x-html="window.__objIcons?.video ?? ''"></span>
                                        <span class="truncate" x-text="videoLabel ? @js(__('Video')) + ' · ' + videoLabel : @js(__('Video'))"></span>
                                    </span>
                                </div>
                            </template>
                            {{-- Both ends take a drag (Bart, 2026-11-28: the end could not be found): a figure's end is
                                 the scene's end until it is dragged in, then the figure leaves there. The press area is
                                 taller than the 6 px bar, so an end is easy to take. --}}
                            <template x-if="object.kind === 'bal' || object.kind === 'art'">
                                <div class="absolute flex cursor-grab items-center"
                                     :data-timeline-span="object.target"
                                     x-on:pointerdown="startBar($event, object.target)"
                                     :style="barStyle(barOf(object.target)) + '; bottom: 0; height: 12px'">
                                    <div class="flex h-1.5 w-full items-center justify-between overflow-hidden rounded-[3px] bg-base-content/25">
                                        <span class="h-full w-2 cursor-ew-resize bg-base-content/60" data-timeline-span-start></span>
                                        <span class="h-full w-2 cursor-ew-resize bg-base-content/60" data-timeline-span-end></span>
                                    </div>
                                </div>
                            </template>
                        </div>
                        <div x-show="openGroups[object.target]">
                        <template x-for="group in groupsOf(object.target)" :key="group.id">
                            <div>
                                {{-- The group's own row: closed, it shows where any of its rows is keyed. --}}
                                <div class="relative" style="height: var(--timeline-row-pitch)" :data-timeline-summary="object.target + '#' + group.id">
                                    <template x-if="!isSectionOpen(object.target, group.id)">
                                        <div>
                                            <template x-for="time in sectionKeyTimes(object.target, group.id)" :key="time">
                                                <span class="pointer-events-none absolute grid place-items-center"
                                                      :style="`left: ${Math.round(xOf(time) - 6.5)}px; top: calc((var(--timeline-row-pitch) - 13px) / 2)`"
                                                      data-timeline-summary-diamond>
                                                    <x-ui.keyframe-diamond solid on="false" />
                                                </span>
                                            </template>
                                        </div>
                                    </template>
                                </div>
                                <template x-for="property in group.props" :key="property.key">
                                <div class="relative" x-show="isSectionOpen(object.target, group.id)"
                                     style="height: var(--timeline-row-pitch)">
                                    {{-- Same top and height as the bar on it (Bart 2026-11-22: the bars ran 2px over the lane). --}}
                                    <div class="absolute inset-x-0 rounded-[2px]"
                                         style="top: var(--timeline-lane-top); height: var(--timeline-lane-h); background: var(--color-panel-hairline)"
                                         :data-timeline-lane="object.target + ':' + property.key"></div>
                                    {{-- The span, drawn BEHIND the diamonds rather than instead of
                                         them: the bar is what you read, the diamonds are what you
                                         drag, and replacing one with the other would have cost the
                                         gestures that are already there. --}}
                                    <div x-show="spanOf(object.target, property.key)"
                                         class="pointer-events-none absolute grid place-items-center overflow-hidden rounded-[3px]"
                                         :data-timeline-bar="object.target + ':' + property.key"
                                         :style="barStyle(spanOf(object.target, property.key)) + '; top: var(--timeline-lane-top); height: var(--timeline-lane-h); background: var(--color-timeline-bar)'">
                                        <span class="select-none truncate px-2 text-xs font-medium" style="color: var(--color-timeline-bar-ink)"
                                              x-text="property.label"></span>
                                    </div>
                                    {{-- One hit area per stretch between two keys, over the bar. Click:
                                         the Easing menu for that stretch (Figma: "click the line between
                                         two keyframes"). Drag: the whole property's animation moves. --}}
                                    <template x-for="segment in segmentsOf(object.target, property.key)" :key="segment.index">
                                        <div class="absolute cursor-grab rounded-[2px] hover:bg-white/10"
                                             :class="isOpenSegment(object.target, property.key, segment.index) && 'bg-white/20'"
                                             :data-timeline-segment="object.target + ':' + property.key + ':' + segment.index"
                                             :data-tooltip="easingLabel(segment.easing)"
                                             :style="barStyle(segment) + '; top: var(--timeline-lane-top); height: var(--timeline-lane-h)'"
                                             x-on:pointerdown="startSegment($event, object.target, property.key, segment.index)"></div>
                                    </template>
                                    {{-- Click selects (filled), Shift+click adds, drag moves the whole
                                         selection, double-click jumps the playhead here — Figma's
                                         gestures. Delete/Backspace removes what is selected. --}}
                                    <template x-for="key in keysOf(object.target, property.key)" :key="key.time">
                                        <span class="absolute grid cursor-grab place-items-center"
                                              :style="`left: ${Math.round(xOf(key.time) - 6.5)}px; top: calc((var(--timeline-row-pitch) - 13px) / 2)`"
                                              :data-timeline-diamond="object.target + ':' + property.key"
                                              :data-key-id="object.target + '|' + property.key + '|' + key.time"
                                              :aria-selected="isSelected(object.target, property.key, key.time) ? 'true' : 'false'"
                                              x-on:pointerdown.stop="startKeyDrag($event, object.target, property.key, key.time)"
                                              x-on:dblclick.stop="jumpToKey(object.target, property.key, key.time)"
                                              x-on:contextmenu.prevent.stop="openKeyMenu($event, object.target, property.key, key.time)">
                                            <x-ui.keyframe-diamond solid on="isSelected(object.target, property.key, key.time)" />
                                        </span>
                                    </template>
                                </div>
                                </template>
                            </div>
                        </template>
                        </div>
                    </div>
                </template>

                {{-- The narration clip with its waveform. It plays with the timeline: play (or Space,
                     wherever the pointer is) plays the voice in sync, and pressing the clip moves
                     the playhead there, like the ruler. --}}
                <template x-if="hasNarration">
                    <div class="relative cursor-col-resize border-t border-panel-hairline" style="height: 40px" data-timeline-narration-lane
                         x-on:pointerdown.stop="startScrub($event)">
                        {{-- Drag the clip left or right to start the voice later in the scene (Bart, 2026-11-24). --}}
                        <div x-show="narrationSpan" class="absolute cursor-grab overflow-hidden rounded-[3px] active:cursor-grabbing"
                             data-timeline-narration-clip :title="@js(__('Drag to move the narration'))"
                             x-on:pointerdown.stop="startNarrationDrag($event)"
                             :class="narrationStale && 'opacity-40'"
                             :style="barStyle(narrationSpan) + '; top: 5px; height: 30px; background: var(--color-timeline-bar-group)'">
                            {{-- view-box.camel: HTML lowercases a bound :viewBox to "viewbox", which SVG ignores, and the
                                 peaks were then drawn one pixel per column from the left instead of across the clip. --}}
                            <svg x-show="wavePath" class="pointer-events-none absolute inset-0 h-full w-full text-panel-value/70" preserveAspectRatio="none"
                                 :view-box.camel="`0 0 ${waveBuckets || 1} 100`" aria-hidden="true">
                                <path :d="wavePath" stroke="currentColor" stroke-width="0.6" fill="none" vector-effect="non-scaling-stroke"/>
                            </svg>
                        </div>
                    </div>
                </template>

                {{-- The marquee, while one is being drawn. --}}
                <div x-show="marquee" x-cloak data-timeline-marquee
                     class="pointer-events-none absolute rounded-[2px] border border-white/40 bg-white/10"
                     :style="marquee && `left: ${marquee.x}px; top: ${marquee.y}px; width: ${marquee.w}px; height: ${marquee.h}px`"></div>

                {{-- Playhead: a plain light line, per the house rule that the mark saying "here"
                     needs no accent, no arrowhead and no glow. --}}
                <div class="pointer-events-none absolute inset-y-0 z-10 w-px"
                     data-timeline-playhead
                     :style="`left: ${playheadX}px; background: var(--color-timeline-mark)`"></div>
            </div>
        </div>
    </div>

    {{-- Right-click on a keyframe: its values to another key, or remove that keyframe and only that one. --}}
    <template x-if="keyMenu">
        <div class="fixed z-50 rounded-box border border-panel-hairline bg-base-200 p-1"
             data-timeline-key-menu
             :style="`top: ${keyMenu.top}px; left: ${keyMenu.left}px`"
             x-on:pointerdown.outside="keyMenu = null" x-on:pointerdown.stop>
            <ul class="menu menu-sm p-0">
                <li><button type="button" class="text-xs" data-timeline-key-copy x-on:click="copyMenuKey()">{{ __('Copy values') }}</button></li>
                <li :class="!keyMenu.canPaste && 'menu-disabled'"><button type="button" class="text-xs" data-timeline-key-paste :disabled="!keyMenu.canPaste" x-on:click="pasteMenuKey()">{{ __('Paste values') }}</button></li>
                <li><button type="button" class="text-xs" data-timeline-key-remove x-on:click="removeMenuKey()">{{ __('Remove keyframe') }}</button></li>
            </ul>
        </div>
    </template>

    {{-- The Easing menu for the stretch that was clicked — Figma's presets, each with its curve.
         Fixed to the viewport so the short dock never clips it. Esc and a click outside CANCEL it
         (the stretch keeps its curve); choosing an option closes it. The outside listener is a
         CAPTURE one: the lanes, ruler and stage stop their own pointerdowns from bubbling, and a
         bubbling listener on document never heard a click there (Bart, 2026-10-16).
         Hovering or focusing an option plays the stretch once on the stage with that curve, and
         its icon's dot travels the curve in step. --}}
    <template x-if="easingMenu">
        <div class="fixed z-50 w-52 rounded-box border border-panel-hairline bg-base-200 p-1"
             data-timeline-easing-menu
             :style="`top: ${easingMenu.top}px; left: ${easingMenu.left}px`"
             x-on:pointerdown.outside.capture="closeEasing()" x-on:pointerdown.stop>
            <ul class="menu menu-sm w-full p-0" x-show="!easingMenu.editing">
                <template x-for="option in easingOptions" :key="option.name">
                    <li>
                        <button type="button" class="flex items-center gap-2"
                                :class="currentEasingName === option.name && 'menu-active'"
                                :data-easing="option.name"
                                x-on:mouseenter="previewEasing(option.name, option.curve)"
                                x-on:focus="previewEasing(option.name, option.curve)"
                                x-on:click="chooseEasing(option.name)">
                            <svg viewBox="0 0 40 24" class="h-4 w-7 shrink-0 overflow-visible" aria-hidden="true">
                                <path :d="curvePath(option.curve)" fill="none" stroke="currentColor" stroke-width="1.5"
                                      stroke-linecap="round" stroke-linejoin="round"/>
                                {{-- x-show, not a <template>: inside an <svg> a template has no
                                     content for Alpine to clone. --}}
                                <circle r="2.5" fill="currentColor" data-easing-dot
                                        x-show="previewName === option.name && !reducedMotion"
                                        :cx="previewDot(option.curve).x" :cy="previewDot(option.curve).y"/>
                            </svg>
                            <span class="flex-1 text-left text-xs" x-text="option.label"></span>
                        </button>
                    </li>
                </template>
            </ul>

            {{-- Custom bezier: drag the two handles, or type the curve. The canvas follows the
                 drag live; the save waits for the release. Esc mid-drag puts the handle back. --}}
            <div x-show="easingMenu.editing" class="p-1" data-timeline-bezier>
                <button type="button" class="btn btn-ghost btn-xs mb-1 gap-1 px-1" x-on:click="backToPresets()">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-3 w-3" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/>
                    </svg>
                    <span class="text-xs">{{ __('Custom bezier') }}</span>
                </button>
                <svg viewBox="0 0 152 216" class="w-full touch-none select-none" data-timeline-bezier-plot>
                    {{-- the unit square: where 0 and 1 are --}}
                    <rect :x="plotX(0)" :y="plotY(1)" :width="plotX(1) - plotX(0)" :height="plotY(0) - plotY(1)"
                          fill="none" stroke="currentColor" stroke-opacity="0.15"/>
                    <line :x1="plotX(0)" :y1="plotY(0)" :x2="plotX(bezierDraft[0])" :y2="plotY(bezierDraft[1])"
                          stroke="currentColor" stroke-opacity="0.45"/>
                    <line :x1="plotX(1)" :y1="plotY(1)" :x2="plotX(bezierDraft[2])" :y2="plotY(bezierDraft[3])"
                          stroke="currentColor" stroke-opacity="0.45"/>
                    <path :d="bezierPath" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>
                    <circle :cx="plotX(bezierDraft[0])" :cy="plotY(bezierDraft[1])" r="6" fill="white"
                            class="cursor-grab" data-timeline-bezier-handle="0"
                            x-on:pointerdown="startHandle($event, 0)"/>
                    <circle :cx="plotX(bezierDraft[2])" :cy="plotY(bezierDraft[3])" r="6" fill="white"
                            class="cursor-grab" data-timeline-bezier-handle="1"
                            x-on:pointerdown="startHandle($event, 1)"/>
                </svg>
                <input type="text" spellcheck="false" data-timeline-bezier-text
                       :value="bezierText"
                       x-on:change="typeBezier($event.target.value); $event.target.value = bezierText"
                       x-on:keydown.escape.stop="$event.target.value = bezierText; $event.target.blur()"
                       class="input input-xs mt-1 w-full font-mono text-xs" />
            </div>
        </div>
    </template>
</div>
