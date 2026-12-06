@props(['mode', 'layer' => null, 'scene' => null, 'activePanel' => 0])
@use(App\Services\Support\ShotCamera)

@php
    /**
     * The Animate tab. Two modes, one panel:
     *   'layer' — how THIS layer arrives: movement, delay, easing.
     *   'scene' — how this scene REPLACES the one before it, and how long that takes.
     *
     * The option lists mirror resources/js/scene/animations.js, which is what actually plays them
     * in the editor preview and the student player.
     */
    $isLayer = $mode === 'layer';

    $entrances = \App\Support\LayerEntrances::labels();

    $transitions = [
        'crossfade' => __('Crossfade'),
        'slide-left' => __('Slide left'),
        'slide-right' => __('Slide right'),
        'slide-up' => __('Slide up'),
        'slide-down' => __('Slide down'),
        'cut' => __('Cut'),
    ];

    $transition = ($scene?->config['transition'] ?? []) + ['type' => 'crossfade', 'duration' => 0.8, 'ease' => 'move'];

    // The itinerary scene has something to animate that no other scene has: the route itself. It
    // sails nothing, so "how it arrives" is the only motion it would otherwise own — and a whole
    // voyage appearing at once tells the class nothing about the order it was sailed in.
    $isOverview = $scene?->kind === 'voyage' && (bool) ($scene->config['overview'] ?? false);
    // It sails the whole voyage unless the teacher picks otherwise; that journey is a clip on the timeline (sail-clip.js).
    $routeAnim = ($scene?->config['overview_anim'] ?? []) + ['route' => 'sail', 'stops' => true];
    $routeAnim['duration'] ??= $routeAnim['route'] === 'sail'
        ? (float) ((isset($this) && method_exists($this, 'sailLeg') ? $this->sailLeg()['seconds'] ?? null : null) ?? 10.0)
        : 3.0;
    $routeReveals = [
        'draw' => __('Draw the route'),
        // The whole voyage animated in one scene: the traveller sails every leg in order, each stop numbering as it lands.
        'sail' => __('Sail the whole voyage'),
        'none' => __('Show it all at once'),
    ];

    $aid = $isLayer ? (int) ($layer['asset_id'] ?? 0) : 0;
    // Keynote's Build In / Build Out. Only a layer has two halves; a scene transition is one thing.
    $exits = [
        'none' => __('Stay'),
        'fade' => __('Fade out'),
        'slide-left' => __('Out to left'),
        'slide-right' => __('Out to right'),
        'slide-up' => __('Out upwards'),
        'slide-down' => __('Out downwards'),
        'zoom' => __('Zoom out'),
        'pop' => __('Pop out'),
    ];
    $current = $isLayer
        ? ['anim' => $layer['anim'] ?? 'none', 'delay' => (float) ($layer['anim_delay'] ?? 0), 'ease' => $layer['anim_ease'] ?? 'enter', 'duration' => (int) ($layer['anim_duration'] ?? 600)]
        : ['anim' => $transition['type'], 'delay' => (float) $transition['duration'], 'ease' => $transition['ease'], 'duration' => 600];
    // The camera of each panel (shot): resources/js/scene/camera.js plays it, ShotCamera validates
    // it. Every control READS the stored shot; a reset removes the key, so the default shows again.
    // A scene with a picture but no shot yet still gets panel 0: setShotCamera creates it.
    $cameraShots = [];
    if (! $isLayer && $scene && ! in_array($scene->kind, ['map', 'voyage', 'video', 'game'], true)) {
        // Keys kept: they are the shot indices setShotCamera writes to.
        $storedShots = array_filter((array) ($scene->shots ?? []), 'is_array');
        if ($storedShots === [] && $scene->image_path) {
            $storedShots = [[]];
        }
        foreach ($storedShots as $i => $shot) {
            $cam = ShotCamera::payload($shot['camera'] ?? null) ?? ShotCamera::DEFAULTS + ['duration' => ShotCamera::MOVE_DURATION['hold']];
            $cameraShots[$i] = $cam + [
                'duration_default' => ShotCamera::MOVE_DURATION[$cam['move']],
                'entry' => ShotCamera::entry($shot['entry'] ?? null) ?? ShotCamera::DEFAULT_ENTRY,
            ];
        }
    }
    $cameraMoves = [
        'hold' => __('Hold'),
        'push' => __('Push in'),
        'pull' => __('Pull out'),
        'pan-l' => __('Pan left'),
        'pan-r' => __('Pan right'),
        'tilt-up' => __('Tilt up'),
        'tilt-down' => __('Tilt down'),
        'truck-l' => __('Truck left'),
        'truck-r' => __('Truck right'),
        'shake' => __('Shake'),
    ];
    $panelEntries = [
        'fade' => __('Fade'),
        'cut' => __('Cut'),
        'slide' => __('Slide'),
        'reveal' => __('Wipe'),
        'match' => __('Dissolve'),
    ];
    $cameraEases = [
        'move' => __('Smooth'),
        'enter' => __('Settle'),
        'exit' => __('Accelerate'),
        'pop' => __('Overshoot'),
        'linear' => __('Constant'),
    ];
    $num1 = fn ($v) => round((float) $v, 1);

    $out = [
        'anim' => $layer['anim_out'] ?? 'none',
        'delay' => (float) ($layer['anim_out_delay'] ?? 0),
        'ease' => $layer['anim_out_ease'] ?? 'exit',
        'duration' => (int) ($layer['anim_out_duration'] ?? 600),
    ];
@endphp

{{-- A scene's transition plays on the stage on every change, and again from Preview (scene/transition-preview.js). --}}
<div class="space-y-3"
     @if ($isLayer) x-data="{ build: 'in' }"
     @else x-data="{ t: @js($transition), preview (key = null, value = null) { if (key) this.t = { ...this.t, [key]: value }; window.LessonScene?.previewSceneTransition?.(document.getElementById('lesson-canvas-root'), {{ (int) $scene?->id }}, this.t) } }"
     @endif>
    @if ($isLayer)
        {{-- Build In / Build Out, the two halves of a layer's life on the scene. --}}
        <div role="tablist" class="tabs tabs-box tabs-sm w-full">
            @foreach (['in' => __('In'), 'out' => __('Out')] as $key => $label)
                <button type="button" role="tab" @click="build = '{{ $key }}'"
                        :aria-selected="build === '{{ $key }}'"
                        :class="build === '{{ $key }}' ? 'tab-active' : ''"
                        class="tab flex-1">{{ $label }}</button>
            @endforeach
        </div>
    @endif

    <p class="text-prose leading-tight text-panel-hint">
        @if ($isLayer)
            <span x-show="build === 'in'">{{ __('How this layer arrives when the scene starts.') }}</span>
            <span x-show="build === 'out'" x-cloak>{{ __('How this layer leaves at the end of the scene.') }}</span>
        @else
            {{ __('How this scene replaces the one before it.') }}
        @endif
    </p>

    @if ($isOverview)
        {{-- ROUTE — the itinerary's own motion: the line drawing itself from the home port outwards,
             with each numbered stop appearing as the route reaches it. Same controls as everything
             else in this tab (a choice, then a time), so it reads as one panel. --}}
        <section class="space-y-2 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <label class="block space-y-1">
                <span class="block text-2xs uppercase tracking-wide text-panel-hint">{{ __('Route') }}</span>
                <select class="select select-xs select-bordered w-full border-slate-700 bg-slate-900 text-slate-300"
                        wire:change="setOverviewAnim('route', $event.target.value)">
                    @foreach ($routeReveals as $value => $label)
                        <option value="{{ $value }}" @selected($routeAnim['route'] === $value)>{{ $label }}</option>
                    @endforeach
                </select>
            </label>

            <div @class(['space-y-2', 'pointer-events-none opacity-40' => $routeAnim['route'] === 'none'])>
                <x-ui.slider-row :label="__('Time')" :min="0.5" :max="$routeAnim['route'] === 'sail' ? 90 : 10" :step="0.5"
                                 :value="$routeAnim['duration']"
                                 :display="rtrim(rtrim(number_format((float) $routeAnim['duration'], 1), '0'), '.')" unit="s"
                                 on-change="setOverviewAnim('duration', $event.target.value)" />

                <label class="flex items-center justify-between gap-2">
                    <span class="text-2xs text-slate-300">{{ __('Number the stops as it goes') }}</span>
                    <input type="checkbox" @checked($routeAnim['stops'])
                           wire:change="setOverviewAnim('stops', $event.target.checked)"
                           class="toggle toggle-xs toggle-warning" />
                </label>
            </div>
        </section>
    @endif

    {{-- Movement. The label sits ABOVE its control rather than in the 3rem gutter the sliders use:
         "Transition" does not fit there and was rendering clipped. --}}
    @if ($isLayer)
        {{-- In: Appear, its speed and its delay, the control a speech balloon uses too. --}}
        <div x-show="build === 'in'">
            <x-lesson.appear-control :name="'appear-speed-art-'.$aid" :anim="$current['anim']"
                                     :natural="\App\Support\LayerEntrances::naturalMs($current['anim'], 'art')"
                                     :duration="$current['duration']" :delay="$current['delay']"
                                     :on-anim="'updateArtworkLayer('.$aid.', \'anim\', $event.target.value)'"
                                     :on-speed="'setLayerSpeed('.$aid.', $event.target.value)'"
                                     :on-delay="'updateArtworkLayer('.$aid.', \'anim_delay\', $event.target.value)'" />
        </div>
    @endif
    <label class="block space-y-1" @if ($isLayer) x-show="build === 'out'" x-cloak @endif>
        <span class="block text-xs font-semibold uppercase tracking-wide text-panel-label">
            {{ $isLayer ? __('Disappear') : __('Transition') }}
        </span>
        @if ($isLayer)
            <select x-show="build === 'out'" x-cloak
                    class="select select-xs select-bordered w-full border-slate-700 bg-slate-900 text-slate-300"
                    wire:change="updateArtworkLayer({{ $aid }}, 'anim_out', $event.target.value)">
                @foreach ($exits as $value => $label)
                    <option value="{{ $value }}" @selected($out['anim'] === $value)>{{ $label }}</option>
                @endforeach
            </select>
        @else
            <div class="flex items-center gap-1">
            <select class="select select-xs select-bordered w-full border-slate-700 bg-slate-900 text-slate-300" data-scene-transition
                    wire:change="setSceneTransition('type', $event.target.value)" x-on:change="preview('type', $event.target.value)">
                @foreach ($transitions as $value => $label)
                    <option value="{{ $value }}" @selected($current['anim'] === $value)>{{ $label }}</option>
                @endforeach
            </select>
            <button type="button" x-on:click.prevent="preview()" data-scene-transition-preview
                    aria-label="{{ __('Preview') }}" data-tooltip="{{ __('Preview') }}"
                    class="btn btn-ghost btn-sm btn-square shrink-0">
                <x-icons.play class="h-3.5 w-3.5" />
            </button>
            </div>
        @endif
    </label>

    {{-- Delay: how long the layer waits before it moves. --}}
    @if ($isLayer)
        {{-- NOTHING BUT ATTRIBUTES between `<x-…` and `>`. These rows carried
             `@if ($half === 'out') x-cloak @endif` inside the tag, and Blade's component parser
             cannot read a directive there: the tag silently failed to compile, landed in the page
             verbatim, and Alpine then evaluated `:label="__('Delay')"` as JavaScript — which is
             where a flood of "__ is not defined", "$vals is not defined" and "rtrim is not
             defined" came from. x-cloak is unconditional now; cloaking both halves costs one frame
             before Alpine boots, and the panel is Alpine-gated anyway. --}}
        @foreach ([['out', $out, 'anim_out_delay']] as [$half, $vals, $field])
            <x-ui.slider-row :label="__('Delay')" :min="0" :max="10" :step="0.1"
                             :value="$vals['delay']"
                             :display="rtrim(rtrim(number_format($vals['delay'], 1), '0'), '.') ?: '0'" unit="s"
                             :on-change="'updateArtworkLayer(' . $aid . ', \'' . $field . '\', $event.target.value)'"
                             x-show="build === '{{ $half }}'" x-cloak />
        @endforeach

        {{-- Duration — the industry term for how long the movement itself takes (Keynote, After
             Effects, CSS all call it that). Stored in ms to match the Web Animations API. --}}
        @foreach ([['in', $current, 'anim_duration'], ['out', $out, 'anim_out_duration']] as [$half, $vals, $field])
            <x-ui.slider-row :label="__('Duration')" :min="100" :max="5000" :step="50"
                             :value="$vals['duration']"
                             :display="rtrim(rtrim(number_format($vals['duration'] / 1000, 2), '0'), '.')" unit="s"
                             :on-change="'updateArtworkLayer(' . $aid . ', \'' . $field . '\', $event.target.value)'"
                             x-show="build === '{{ $half }}'" x-cloak />
        @endforeach
    @else
        <div x-on:change="preview('duration', $event.target.value)">
            <x-ui.slider-row :label="__('Duration')" :min="0" :max="3" :step="0.1"
                             :value="$current['delay']"
                             :display="rtrim(rtrim(number_format($current['delay'], 1), '0'), '.') ?: '0'" unit="s"
                             on-change="setSceneTransition('duration', $event.target.value)" />
        </div>
    @endif

    {{-- Easing, chosen from live curves rather than a list of names --}}
    <div class="space-y-1.5" wire:ignore>
        <span class="block text-2xs uppercase tracking-wide text-panel-hint">{{ __('Easing') }}</span>
        {{-- auto-fit rather than a fixed 3 columns: the panel is resizable, and three fixed columns
             overflowed it at narrow widths, which is what pushed the whole tab sideways. --}}
        <div x-data="easingPreview(@js($current['ease']))" x-init="init()" x-on:destroy="destroy()"
             class="grid gap-1.5 [grid-template-columns:repeat(auto-fit,minmax(4rem,1fr))]">
            <template x-for="opt in options" :key="opt.key">
                <button type="button"
                        @click="choose(opt.key, (k) => {{ $isLayer ? "\$wire.updateArtworkLayer($aid, build === 'out' ? 'anim_out_ease' : 'anim_ease', k)" : "{ \$wire.setSceneTransition('ease', k); preview('ease', k) }" }})"
                        :class="selected === opt.key
                            ? 'border-primary bg-slate-900 text-primary'
                            : 'border-slate-700 bg-slate-900/60 text-panel-hint hover:border-slate-500'"
                        class="flex flex-col items-center gap-0.5 rounded-lg border p-1 transition">
                    <svg viewBox="0 0 72 44" class="h-8 w-full" aria-hidden="true">
                        {{-- Rest line: where the value starts and ends, so the curve has a frame of reference. --}}
                        <line x1="6" y1="38" x2="66" y2="38" stroke="currentColor" stroke-width="0.5" opacity="0.25" />
                        <line x1="6" y1="6" x2="66" y2="6" stroke="currentColor" stroke-width="0.5" opacity="0.25" />
                        <path :d="opt.path" fill="none" stroke="currentColor" stroke-width="1.5"
                              stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />
                        {{-- The entity: a dot running the curve on the shared clock. --}}
                        <circle :cx="dot(opt.key).x" :cy="dot(opt.key).y" r="3.2" fill="currentColor" />
                    </svg>
                    <span class="text-2xs leading-none" x-text="opt.label"></span>
                </button>
            </template>
        </div>
    </div>

    @if ($cameraShots !== [])
        {{-- CAMERA: each panel's own move over its picture, and how the panel comes in. The common
             two are open; timing and easing wait under Advanced. --}}
        <section x-data="{ panel: @js(isset($cameraShots[$activePanel]) ? $activePanel : 0) }" class="space-y-2 border-t border-panel-hairline pt-3" data-camera-panel>
            <div class="flex items-center justify-between gap-2">
                <span class="text-2xs font-semibold uppercase tracking-wide text-panel-label">{{ __('Camera') }}</span>
                @if (count($cameraShots) > 1)
                    <select x-model.number="panel" aria-label="{{ __('Panel') }}"
                            class="select select-xs w-auto text-2xs">
                        @foreach ($cameraShots as $i => $_)
                            <option value="{{ $i }}">{{ __('Panel') }} {{ $i + 1 }}</option>
                        @endforeach
                    </select>
                @endif
            </div>

            @foreach ($cameraShots as $i => $cam)
                <div x-show="panel === {{ $i }}" @if ($i !== (isset($cameraShots[$activePanel]) ? $activePanel : 0)) x-cloak @endif class="space-y-2" wire:key="camera-{{ $scene->id }}-{{ $i }}">
                    <label class="block space-y-1">
                        <span class="block text-2xs uppercase tracking-wide text-panel-label">{{ __('Move') }}</span>
                        <select class="select select-xs w-full text-2xs" data-camera-move
                                wire:change="setShotCamera({{ $i }}, 'move', $event.target.value)">
                            @foreach ($cameraMoves as $value => $label)
                                <option value="{{ $value }}" @selected($cam['move'] === $value)>{{ $label }}</option>
                            @endforeach
                        </select>
                    </label>

                    <label class="block space-y-1">
                        <span class="block text-2xs uppercase tracking-wide text-panel-label">{{ __('Panel entry') }}</span>
                        <select class="select select-xs w-full text-2xs" data-camera-entry
                                wire:change="setShotCamera({{ $i }}, 'entry', $event.target.value)">
                            @foreach ($panelEntries as $value => $label)
                                <option value="{{ $value }}" @selected($cam['entry'] === $value)>{{ $label }}</option>
                            @endforeach
                        </select>
                    </label>

                    @if ($cam['move'] !== 'hold')
                        <x-ui.slider-row :label="__('Amount')" :min="0" :max="2" :step="0.05"
                                         :value="$cam['amount']" :display="$num1($cam['amount'])" unit="×" :default="1"
                                         :on-change="'setShotCamera(' . $i . ', \'amount\', $event.target.value)'" />

                        {{-- wire:ignore.self: the 3 s wire:poll morph would drop `open` and fold it shut mid-edit. --}}
                        <details wire:ignore.self class="collapse collapse-arrow rounded-lg border border-panel-hairline" data-camera-advanced>
                            <summary class="collapse-title min-h-0 px-3 py-2 text-2xs font-semibold uppercase tracking-wide text-panel-label">{{ __('Advanced') }}</summary>
                            <div class="collapse-content space-y-2 px-3">
                                <x-ui.slider-row :label="__('Duration')" :min="0.3" :max="30" :step="0.1"
                                                 :value="$cam['duration']" :display="$num1($cam['duration'])" unit="s" :default="$cam['duration_default']"
                                                 :on-change="'setShotCamera(' . $i . ', \'duration\', $event.target.value)'" />
                                <x-ui.slider-row :label="__('Delay')" :min="0" :max="10" :step="0.1"
                                                 :value="$cam['delay']" :display="$num1($cam['delay'])" unit="s" :default="0"
                                                 :on-change="'setShotCamera(' . $i . ', \'delay\', $event.target.value)'" />
                                <label class="block space-y-1">
                                    <span class="block text-2xs uppercase tracking-wide text-panel-label">{{ __('Easing') }}</span>
                                    <select class="select select-xs w-full text-2xs"
                                            wire:change="setShotCamera({{ $i }}, 'ease', $event.target.value)">
                                        @foreach ($cameraEases as $value => $label)
                                            <option value="{{ $value }}" @selected($cam['ease'] === $value)>{{ $label }}</option>
                                        @endforeach
                                    </select>
                                </label>
                            </div>
                        </details>
                    @endif

                    <div class="flex justify-end">
                        <button type="button" wire:click="resetShotCamera({{ $i }})" data-camera-reset
                                data-tooltip="{{ __('Camera and panel entry back to their defaults') }}"
                                class="btn btn-ghost btn-xs rounded-full">
                            <x-icons.arrow-uturn-left class="h-3.5 w-3.5" />
                            {{ __('Reset') }}
                        </button>
                    </div>
                </div>
            @endforeach
        </section>
    @endif
</div>
