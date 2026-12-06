@props(['scene' => null, 'voyageDef' => null, 'routeLine' => [], 'voyageMap' => ['cities' => true, 'borders' => true, 'labels' => true], 'voyageFog' => [], 'voyageView' => 'flat', 'transports' => [], 'stops' => [], 'fillableStops' => 0])

@php
    $config = $scene->config ?? [];
    $legIndex = (int) ($config['leg'] ?? 0);
    $legs = $voyageDef['legs'] ?? [];
    $legDef = $legs[$legIndex] ?? null;
    $fleet = $voyageDef['fleet'] ?? [];
    // Projection is GLOBAL to the voyage (all waypoints share it).
    $view = $voyageView ?? 'flat';
    // The waypoint's stop title (landfall name) lives in the voyage format; fall back to the scene's
    // location, which is what it was seeded from and stays mirrored to.
    $stopTitle = $legDef['title'] ?? ($scene->location ?? '');
    $intro = (bool) ($config['intro'] ?? false);
    $legCount = count($legs);
    // "Play the journey" plays for as long as the journey's clip on the timeline (anim/sail-clip.js); 0 = the preset.
    $clip = $config['timeline']['sail'] ?? null;
    $journeySeconds = is_array($clip) && is_numeric($clip['start'] ?? null) && is_numeric($clip['end'] ?? null)
        ? max(0.0, (float) $clip['end'] - (float) $clip['start'])
        : (float) (($config['overview_anim']['route'] ?? 'sail') === 'sail' ? ($config['overview_anim']['duration'] ?? 0) : 0);
    $gallery = $config['gallery'] ?? [];
    $galleryImages = array_values($gallery['images'] ?? []);
    $rl = array_merge(['enabled' => true, 'color' => '#7c2d12', 'opacity' => 0.9, 'thickness' => 3, 'wobble' => 0.3, 'curve' => 'bezier'], $routeLine ?? []);

    // How this leg was travelled. Transport belongs to the CROSSING, so it is edited per leg: the
    // marker swaps at each landfall as the traveller comes ashore or puts to sea.
    $legTransport = $legDef['transport'] ?? 'sea';
    $legMarkerImage = $legDef['marker_image'] ?? '';
    $transportById = collect($transports)->keyBy('id');
    // Which collection to show: the leg's own choice decides, so a sea leg opens on ships and a
    // desert crossing opens on mounts, with the other a click away.
    $legTerrain = $transportById[$legTransport]['terrain'] ?? 'water';
    // The itinerary scene — the whole trip on one screen. It is a voyage scene like any other, but
    // it sails nothing and stops nowhere, so everything that belongs to a LANDFALL (its name, dates,
    // how it was travelled, its gallery) and everything that belongs to SAILING (fog of war, the
    // ship and the cinematic camera) has nothing to act on here. Only the route and how it is
    // labelled remain. The whole-trip toggle in the header puts any voyage scene in the same state,
    // so both drive the one `overview` flag below.
    $isOverview = (bool) ($config['overview'] ?? false);
@endphp

{{-- The voyage inspector is split into three tabs — Leg (this stop's content), Map (how the whole
     map looks) and Route (the sailed line + fleet). Alpine owns the active tab; Livewire preserves
     that state across the component's 3s wire:poll, and every panel stays in the DOM (x-show) so the
     wire:model bindings never detach. --}}
<div class="text-sm" x-data="{ tab: @js($isOverview ? 'map' : 'leg'), wide: @js($isOverview) }"
     x-on:voyage-obj-focus.window="if (wide) return; tab = 'leg'; if ($event.detail?.which === 'gallery') $nextTick(() => { if ($refs.gallerySection) $refs.gallerySection.open = true; $refs.gallerySection?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }); if ($event.detail?.which === 'checkpoint') $nextTick(() => { const d = $el.querySelector(`[data-checkpoint-id='${$event.detail.id}']`); if (d) { d.open = true; d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } })">
    {{-- Header. Wraps rather than clips: the inspector is a narrow column and the rail beside it is
         resizable, so the switch and the waypoint counter have to be able to drop onto a second row. --}}
    <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <h3 class="flex items-center gap-2 font-semibold text-indigo-300">
            <x-lesson.icon-voyage class="h-5 w-5" />
            <span x-text="wide ? @js(__('Route overview')) : @js(__('Route'))"></span>
        </h3>
        @if ($legCount)
            {{-- Which landfall is being edited. Meaningless on the overview: it stops nowhere. --}}
            <span x-show="!wide" class="rounded-full bg-slate-800 px-2 py-0.5 text-2xs font-medium text-panel-hint">{{ __('Waypoint :n / :total', ['n' => $legIndex + 1, 'total' => $legCount]) }}</span>
        @endif
    </div>

    {{-- The voyage's own stop copy (resources/js/timemap/<id>-tour.json) can fill the stops a teacher has not
         written yet: name, date, title and story (Step3SceneConfigurator::fillVoyageStops), in the lesson's language,
         also replacing pack text left in another language. Shown only while there is something to fill; it never
         overwrites what a teacher wrote. --}}
    @if ($fillableStops > 0)
        <button type="button" wire:click="fillVoyageStops(true)" wire:loading.attr="disabled" wire:target="fillVoyageStops" data-fill-voyage-stops
                class="btn btn-sm mt-3 w-full justify-start gap-2">
            <x-ui.icon name="voyage-overview" />
            {{ trans_choice('{1} Fill in 1 stop|[2,*] Fill in :count stops', $fillableStops, ['count' => $fillableStops]) }}
        </button>
    @endif

    {{-- What the editor is looking at: one waypoint, or the whole voyage. Same control as the tab
         row below — same box, same button size — because it is the same kind of choice, and two
         switches stacked in one panel must not be two different sizes. Purely a camera move on the
         live map (nothing is saved), but it also decides which controls make sense: see `wide`. --}}
    <div role="group" aria-label="{{ __('Route view') }}" class="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-800/60 p-1">
        <button type="button" wire:click="setVoyageOverview(false)"
                x-on:click="if (wide) { wide = false; window.__voyageTour?.hideOverview?.() }"
                :class="!wide ? 'bg-primary text-slate-950' : 'text-slate-300 hover:text-slate-100'"
                class="rounded-lg py-1.5 text-xs font-medium transition-colors">{{ __('Single') }}</button>
        <button type="button" wire:click="setVoyageOverview(true)"
                x-on:click="if (!wide) { wide = true; if (tab === 'leg') tab = 'map'; window.__voyageTour?.showOverview?.() }"
                :class="wide ? 'bg-primary text-slate-950' : 'text-slate-300 hover:text-slate-100'"
                class="rounded-lg py-1.5 text-xs font-medium transition-colors">{{ __('Overview') }}</button>
    </div>

    {{-- Play the journey (Bart 2026-11-30: "I would like to have the ability to show the journey animated"): the
         whole voyage sailed on the overview, the line drawn behind the traveller, each stop numbering as it lands.
         The same sail the class sees when the scene's Animate tab says "Sail the whole voyage"; here it is on demand,
         and nothing is saved. Pressed again it stops, with the whole route shown. --}}
    <button type="button" x-show="wide" x-cloak x-data="{ playing: false }" data-play-journey
            x-on:click="const tour = window.__voyageTour; if (!tour?.playJourney) return; if (playing) { tour.stopJourney(); return } playing = true; tour.playJourney({ seconds: {{ $journeySeconds }}, onDone: () => { playing = false } })"
            :aria-pressed="playing"
            class="btn btn-sm mt-2 w-full gap-2">
        <template x-if="!playing"><x-icons.play class="h-3.5 w-3.5" /></template>
        <template x-if="playing"><x-icons.pause class="h-3.5 w-3.5" /></template>
        <span x-text="playing ? @js(__('Stop the journey')) : @js(__('Play the journey'))"></span>
    </button>

    {{-- TABS --}}
    <div role="tablist" class="tabs tabs-box tabs-sm mt-3 w-full">
        <button type="button" role="tab" x-on:click="tab = 'leg'" :aria-selected="tab === 'leg'" x-show="!wide"
                :class="tab === 'leg' ? 'tab-active' : ''"
                class="tab flex-1">
            {{ __('Waypoint') }}
        </button>
        <button type="button" role="tab" x-on:click="tab = 'map'" :aria-selected="tab === 'map'"
                :class="tab === 'map' ? 'tab-active' : ''"
                class="tab flex-1">
            {{ __('Map') }}
        </button>
        <button type="button" role="tab" x-on:click="tab = 'route'" :aria-selected="tab === 'route'"
                :class="tab === 'route' ? 'tab-active' : ''"
                class="tab flex-1">
            {{ __('Route') }}
        </button>
    </div>

    {{-- ══════════════════ TAB: WAYPOINT — this stop's title, dates, thumbnails and story ══════════ --}}
    <div x-show="tab === 'leg' && !wide" class="mt-3 space-y-4">
        {{-- STOP TITLE — the landfall's name, stored in the voyage format (voyage_def leg), NOT the
             gallery title. It's the single source for the landfall name: the map label, the date chip
             and the scene-list label all follow it. --}}
        <section>
            <label class="form-control">
                <span class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"/></svg>
                    {{ __('Stop title') }}
                </span>
                <input type="text" value="{{ $stopTitle }}"
                       wire:change="setLegTitle($event.target.value)"
                       placeholder="{{ __('e.g. :example', ['example' => 'Hispaniola']) }}"
                       class="input input-sm input-bordered bg-slate-900 mt-1.5" />
            </label>
        </section>

        {{-- FROM → TO — the waypoint's departure and arrival dates. These live in the lesson's editable
             voyage copy (game_config.voyage_def), so editing one clones the shared catalog on first save. --}}
        <section class="border-t border-slate-700/50 pt-3">
            <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/></svg>
                {{ __('Dates') }}
            </div>
            @if ($legDef)
                <div class="mt-2 grid grid-cols-2 gap-2">
                    <label class="form-control">
                        <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Departs') }}</span>
                        <input type="date" value="{{ $legDef['depart'] ?? '' }}"
                               wire:change="setLegDepart($event.target.value)"
                               class="input input-xs input-bordered bg-slate-900 mt-1" />
                    </label>
                    <label class="form-control">
                        <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Arrives') }}</span>
                        <input type="date" value="{{ $legDef['arrive'] ?? '' }}"
                               wire:change="setLegArrive($event.target.value)"
                               class="input input-xs input-bordered bg-slate-900 mt-1" />
                    </label>
                </div>
                {{-- How to drag the Destination X and bend the sailing line lives in Help, not here:
                     a teacher edits the same lesson dozens of times and reads the instructions once. --}}
            @else
                <p class="mt-2 rounded-lg border border-amber-700/40 bg-amber-950/20 px-2.5 py-1.5 text-prose text-primary/80">
                    {{ __('This voyage has no waypoint data yet, so dates can\'t be edited.') }}
                </p>
            @endif
        </section>


        {{-- TRAVELLED BY — the model (or picture) that crosses THIS leg. Per leg, not per stop: the
             journey is what has a means of travel, so the marker swaps at the landfall where the
             traveller comes ashore. Alpine owns which collection is on show; the choice itself is
             saved server-side. Keyed per scene so the open collection doesn't leak between legs. --}}
        @if ($legDef && count($transports))
            <section class="border-t border-slate-700/50 pt-3"
                     wire:key="transport-{{ $scene->id }}"
                     x-data="{ terrain: '{{ $legTerrain }}' }">
                <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"/></svg>
                    {{ __('Travelled by') }}
                </div>

                {{-- Water or land splits the collection: a sea crossing is offered ships, an overland
                     stretch is offered mounts. --}}
                <div role="tablist" class="tabs tabs-box tabs-sm mt-2 w-full">
                    @foreach ([['water', __('By sea')], ['land', __('Overland')]] as [$terrainKey, $terrainLabel])
                        <button type="button" role="tab" x-on:click="terrain = '{{ $terrainKey }}'"
                                :aria-selected="terrain === '{{ $terrainKey }}'"
                                :class="terrain === '{{ $terrainKey }}' ? 'tab-active' : ''"
                                class="tab flex-1">{{ $terrainLabel }}</button>
                    @endforeach
                </div>

                <div class="mt-2 grid grid-cols-3 gap-1.5">
                    @foreach ($transports as $t)
                        <button type="button"
                                x-show="terrain === '{{ $t['terrain'] }}'" x-cloak
                                wire:click="setLegTransport('{{ $t['id'] }}')"
                                data-tooltip="{{ $t['hint'] }}"
                                @class([
                                    'group flex flex-col items-center gap-1 rounded-lg border p-1.5 transition',
                                    'border-primary bg-primary/10 ring-2 ring-primary/60' => $legMarkerImage === '' && $legTransport === $t['id'],
                                    'border-slate-700 bg-slate-900/60 hover:border-slate-500' => $legMarkerImage !== '' || $legTransport !== $t['id'],
                                ])>
                            <span class="flex aspect-square w-full items-center justify-center overflow-hidden rounded-md bg-slate-950/60">
                                <img src="{{ $t['thumb'] }}" alt="" class="h-full w-full object-contain" loading="lazy" />
                            </span>
                            <span @class([
                                'text-2xs font-medium',
                                'text-primary' => $legMarkerImage === '' && $legTransport === $t['id'],
                                'text-panel-hint' => $legMarkerImage !== '' || $legTransport !== $t['id'],
                            ])>{{ $t['label'] }}</span>
                        </button>
                    @endforeach
                </div>

                {{-- A picture instead of a model, for the journeys no model covers (on foot, by sledge,
                     by canoe). Drawn on the map as this same round portrait with its ring. --}}
                <div class="mt-2.5 flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-900/40 p-2">
                    @if ($legMarkerImage !== '')
                        {{-- The whole picture, zoomed out inside the disc, as the map draws it (voyage-ships.js
                             roundTexture). The disc takes the picture's corner colour once it loads. --}}
                        <span class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-base-content ring-2 ring-primary">
                            <img src="{{ $legMarkerImage }}" alt="" class="h-[72%] w-[72%] object-contain"
                                 x-data x-on:load="(() => { try { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage($el, 0, 0, 1, 1, 0, 0, 1, 1); const [r, g, b, a] = x.getImageData(0, 0, 1, 1).data; if (a > 15) $el.parentElement.style.backgroundColor = `rgb(${r},${g},${b})` } catch (e) {} })()" />
                        </span>
                        <div class="min-w-0 flex-1">
                            <p class="text-prose text-slate-300">{{ __('A picture travels this leg.') }}</p>
                            <div class="mt-1 flex gap-2">
                                <button type="button" wire:click="openMarkerImagePicker"
                                        class="text-2xs text-primary underline hover:text-amber-200">{{ __('Change') }}</button>
                                <button type="button" wire:click="clearLegMarkerImage"
                                        class="text-2xs text-panel-hint underline hover:text-slate-200">{{ __('Use a model') }}</button>
                            </div>
                        </div>
                    @else
                        <span class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-600 text-panel-hint">
                            <x-ui.icon name="image" class="h-6 w-6" />
                        </span>
                        <div class="min-w-0 flex-1">
                            <button type="button" wire:click="openMarkerImagePicker"
                                    class="text-2xs text-primary underline hover:text-amber-200">{{ __('Use a picture instead') }}</button>
                        </div>
                    @endif
                </div>
            </section>
        @endif

        {{-- OPENS ON ARRIVAL — whether this stop opens for the class (config.gallery.button): by itself when they
             arrive (Bart 2026-11-26), and again from its bubble.
             Bart 2026-11-23: an empty stop kept a button the children could click. Unset, it is on once the stop
             has a story or a picture (App\Support\VoyageStopButton); flipping it pins the teacher's choice. Off,
             the name stays on the map as plain text and the pictures stay as pictures. --}}
        @php $stopButtonOn = \App\Support\VoyageStopButton::isOn($config); @endphp
        <div class="flex items-center justify-between gap-3 border-t border-slate-700/50 pt-3" data-stop-button-switch>
            <span class="min-w-0">
                <span class="block text-xs uppercase tracking-wider text-panel-hint">{{ __('Opens when the class arrives') }}</span>
                <span class="block text-2xs text-panel-hint">{{ $stopButtonOn ? __('Opens by itself; the bubble opens it again.') : __('Nothing opens; the class sees the name only.') }}</span>
            </span>
            <input type="checkbox" @checked($stopButtonOn) aria-label="{{ __('Opens when the class arrives') }}"
                   wire:change="setStopButton($event.target.checked)"
                   class="toggle toggle-sm toggle-warning" />
        </div>

        {{-- GALLERY / DESCRIPTION — the "just a description" layer. Opens as a modal over the map when
             the landfall hotspot (or a thumbnail) is clicked, so it lives in THIS voyage scene. --}}
        {{-- Folded away by default: a landfall's title, date line, story and images are a lot of
             panel for something most stops never set, and it pushed the controls above it out of
             reach. wire:ignore.self keeps it open through the component's 3s poll once expanded,
             and voyage-obj-focus (clicking the hotspot on the map) opens it. --}}
        <details x-ref="gallerySection" wire:ignore.self class="group border-t border-slate-700/50 pt-3"
                 x-on:voyage-obj-focus.window="if ($event.detail?.which === 'gallery') $el.open = true">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                    <svg class="h-3 w-3 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/></svg>
                    {{ __('Gallery / description') }}
                </span>
                {{-- What is in there, without opening it. --}}
                <span class="text-2xs text-panel-hint">
                    {{ trim((string) ($gallery['title'] ?? '')) !== '' ? $gallery['title'] : __('unnamed') }}@if (count($galleryImages)) · {{ count($galleryImages) }} @endif
                </span>
            </summary>
            <span class="mt-0.5 block text-2xs text-panel-hint">{{ __('Opens as a modal from the landfall hotspot.') }}</span>

            <label class="form-control mt-2">
                <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Title') }}</span>
                <input type="text" wire:model.blur="selectedScene.config.gallery.title" wire:change="saveSelected"
                       placeholder="{{ __('e.g. :example', ['example' => __('Refreshment station')]) }}" class="input input-sm input-bordered bg-slate-900 mt-1" />
            </label>
            <label class="form-control mt-2">
                <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Date label') }}</span>
                <input type="text" wire:model.blur="selectedScene.config.gallery.date_label" wire:change="saveSelected"
                       placeholder="{{ __('e.g. :example', ['example' => '5 september 1642']) }}" class="input input-sm input-bordered bg-slate-900 mt-1" />
            </label>
            <label class="form-control mt-2">
                <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Story') }}</span>
                <textarea wire:model.blur="selectedScene.config.gallery.story" wire:change="saveSelected" rows="4"
                          placeholder="{{ __('What happened at this stop…') }}"
                          class="textarea textarea-bordered bg-slate-900 mt-1 leading-relaxed"></textarea>
            </label>

            {{-- Image fit — cover (fill, may crop) vs fit (letterbox on a blurred backdrop). --}}
            @php $gfit = ($gallery['fit'] ?? 'fit') === 'cover' ? 'cover' : 'fit'; @endphp
            <div class="mt-3 flex items-center justify-between gap-2">
                <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Image fit') }}</span>
                <div class="inline-flex overflow-hidden rounded-lg border border-slate-700/60">
                    <button type="button" wire:click="setGalleryFit('cover')"
                            class="px-2.5 py-1 text-xs font-medium transition-colors {{ $gfit === 'cover' ? 'bg-primary text-slate-950' : 'bg-slate-800 text-panel-hint' }}">{{ __('Cover') }}</button>
                    <button type="button" wire:click="setGalleryFit('fit')"
                            class="px-2.5 py-1 text-xs font-medium transition-colors {{ $gfit === 'fit' ? 'bg-primary text-slate-950' : 'bg-slate-800 text-panel-hint' }}">{{ __('Fit') }}</button>
                </div>
            </div>

            <span class="mt-3 block text-2xs uppercase tracking-wider text-panel-hint">{{ __('Images') }}</span>
            <span class="text-2xs text-panel-hint">{{ __('The first three pin as thumbnails on the map; all show in the gallery.') }}</span>
            @if (count($galleryImages))
                <ul class="mt-1 space-y-2" x-data="{ drag: null }">
                    @foreach ($galleryImages as $i => $img)
                        @php $gsrc = is_array($img) ? ($img['url'] ?? '') : $img; @endphp
                        <li wire:key="galimg-{{ $i }}" draggable="true"
                            x-on:dragstart="drag = {{ $i }}; $el.classList.add('opacity-50')"
                            x-on:dragend="$el.classList.remove('opacity-50')"
                            x-on:dragover.prevent
                            x-on:drop.prevent="if (drag !== null && drag !== {{ $i }}) $wire.moveGalleryImage(drag, {{ $i }}); drag = null"
                            class="rounded-lg border border-slate-700/50 bg-slate-900/60 p-1.5 cursor-grab active:cursor-grabbing">
                            <div class="flex items-center gap-2">
                                <span class="shrink-0 select-none text-panel-hint" aria-hidden="true" data-tooltip="{{ __('Drag to reorder') }}">⠿</span>
                                <img src="{{ $gsrc }}" alt="" class="h-9 w-9 shrink-0 rounded object-cover" onerror="this.style.visibility='hidden'" />
                                <span class="min-w-0 flex-1 truncate text-2xs text-panel-hint">{{ $gsrc }}</span>
                                <button type="button" wire:click="removeGalleryImage({{ $i }})"
                                        class="shrink-0 px-1 text-error/80 hover:text-error" data-tooltip="{{ __('Remove') }}" aria-label="{{ __('Remove') }}">✕</button>
                            </div>
                            <input type="text" value="{{ is_array($img) ? ($img['credit'] ?? '') : '' }}"
                                   wire:change="setGalleryImageCredit({{ $i }}, $event.target.value)"
                                   placeholder="{{ __('Credit / source') }}"
                                   class="input input-xs input-bordered bg-slate-900 mt-1.5 w-full" />
                        </li>
                    @endforeach
                </ul>
            @else
                <p class="mt-1 text-prose text-panel-hint">{{ __('No gallery images yet.') }}</p>
            @endif

            <div x-data="{ url: '' }" class="mt-2">
                <button type="button" wire:click="openGalleryImagePicker"
                        class="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-600 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-400 hover:text-slate-100">
                    <x-ui.icon name="add" class="h-4 w-4" /> {{ __('Add image') }}
                </button>
                <div class="mt-1.5 flex items-center gap-1.5">
                    <input type="url" x-model="url" placeholder="{{ __('or paste an image URL') }}"
                           class="input input-xs input-bordered bg-slate-900 flex-1" />
                    <button type="button" class="btn btn-xs btn-primary"
                            @click="if (url.trim()) { $wire.addGalleryImage(url); url='' }">{{ __('Add') }}</button>
                </div>
            </div>
        </details>

        {{-- CHECKPOINTS — pictures and text along the route (Bart 2026-11-26). Added by clicking the route line on
             the map; the class sees each one as a card bottom-left as the traveller passes (voyage-checkpoints.js).
             Stored at config.checkpoints (App\Support\VoyageCheckpoints). --}}
        @php
            $checkpoints = \App\Support\VoyageCheckpoints::clean($config['checkpoints'] ?? []);
            $cpFocus = $this->voyageCheckpointFocus ?? null;
        @endphp
        <section class="border-t border-slate-700/50 pt-3" data-voyage-checkpoints>
            <div class="flex items-center justify-between gap-2">
                <span class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Checkpoints') }}</span>
                @if (count($checkpoints))
                    <span class="text-2xs text-panel-hint">{{ count($checkpoints) }}</span>
                @endif
            </div>
            @if (! count($checkpoints))
                <p class="mt-1 text-prose text-panel-hint">{{ __('Click the route on the map to add one.') }}</p>
            @endif
            <div class="mt-2 space-y-2">
                @foreach ($checkpoints as $n => $cp)
                    @php $cpImages = $cp['images']; @endphp
                    <details wire:key="cp-{{ $cp['id'] }}" wire:ignore.self data-checkpoint-id="{{ $cp['id'] }}"
                             @if ($cpFocus === $cp['id']) open @endif
                             x-on:toggle="if ($el.open) window.__voyageTour?.showCheckpoint?.(@js($cp['id']))"
                             class="group rounded-lg border border-slate-700/50 bg-slate-900/40 px-2 py-1.5">
                        <summary class="flex h-8 cursor-pointer list-none items-center justify-between gap-2">
                            <span class="flex min-w-0 items-center gap-1.5 text-xs text-slate-200">
                                <svg class="h-3 w-3 shrink-0 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/></svg>
                                <span class="truncate">{{ trim($cp['title']) !== '' ? $cp['title'] : __('Checkpoint :n', ['n' => $n + 1]) }}</span>
                            </span>
                            @if (count($cpImages))
                                <span class="shrink-0 text-2xs text-panel-hint">{{ trans_choice('{1} 1 picture|[2,*] :count pictures', count($cpImages), ['count' => count($cpImages)]) }}</span>
                            @endif
                        </summary>

                        <label class="form-control mt-2">
                            <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Title') }}</span>
                            <input type="text" value="{{ $cp['title'] }}" maxlength="120"
                                   wire:change="setCheckpointText(@js($cp['id']), 'title', $event.target.value)"
                                   class="input input-sm input-bordered bg-slate-900 mt-1" />
                        </label>
                        <label class="form-control mt-2">
                            <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Text') }}</span>
                            <textarea rows="3" maxlength="2000"
                                      wire:change="setCheckpointText(@js($cp['id']), 'story', $event.target.value)"
                                      class="textarea textarea-bordered bg-slate-900 mt-1 leading-relaxed">{{ $cp['story'] }}</textarea>
                        </label>

                        <span class="mt-3 block text-2xs uppercase tracking-wider text-panel-hint">{{ __('Pictures') }}</span>
                        @if (count($cpImages))
                            <ul class="mt-1 space-y-1.5" x-data="{ drag: null }">
                                @foreach ($cpImages as $i => $img)
                                    <li wire:key="cpimg-{{ $cp['id'] }}-{{ $i }}" draggable="true"
                                        x-on:dragstart="drag = {{ $i }}; $el.classList.add('opacity-50')"
                                        x-on:dragend="$el.classList.remove('opacity-50')"
                                        x-on:dragover.prevent
                                        x-on:drop.prevent="if (drag !== null && drag !== {{ $i }}) $wire.moveCheckpointImage(@js($cp['id']), drag, {{ $i }}); drag = null"
                                        class="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-900/60 p-1.5 cursor-grab active:cursor-grabbing">
                                        <img src="{{ $img['url'] }}" alt="" class="h-9 w-16 shrink-0 rounded object-cover" onerror="this.style.visibility='hidden'" />
                                        <span class="min-w-0 flex-1 truncate text-2xs text-panel-hint">{{ $img['credit'] !== '' ? $img['credit'] : basename(parse_url($img['url'], PHP_URL_PATH) ?: $img['url']) }}</span>
                                        <button type="button" wire:click="removeCheckpointImage(@js($cp['id']), {{ $i }})"
                                                class="grid h-8 w-8 shrink-0 place-items-center text-error/80 hover:text-error" data-tooltip="{{ __('Remove') }}" aria-label="{{ __('Remove') }}">
                                            <x-ui.icon name="close" class="h-4 w-4" />
                                        </button>
                                    </li>
                                @endforeach
                            </ul>
                        @endif
                        <div x-data="{ url: '' }" class="mt-2">
                            <button type="button" wire:click="openCheckpointImagePicker(@js($cp['id']))"
                                    class="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-600 text-xs font-medium text-slate-300 hover:border-slate-400 hover:text-slate-100">
                                <x-ui.icon name="add" class="h-4 w-4" /> {{ __('Add picture') }}
                            </button>
                            <div class="mt-1.5 flex items-center gap-1.5">
                                <input type="url" x-model="url" placeholder="{{ __('or paste an image URL') }}"
                                       class="input input-xs input-bordered bg-slate-900 flex-1" />
                                <button type="button" class="btn btn-xs btn-primary"
                                        @click="if (url.trim()) { $wire.addCheckpointImage(@js($cp['id']), url); url='' }">{{ __('Add') }}</button>
                            </div>
                        </div>

                        <div class="mt-3 flex items-center justify-between gap-3">
                            <span class="min-w-0">
                                <span class="block text-xs uppercase tracking-wider text-panel-hint">{{ __('Behind a button') }}</span>
                                <span class="block text-2xs text-panel-hint">{{ $cp['button'] ? __('A bubble on the map opens it.') : __('Shows by itself as they pass.') }}</span>
                            </span>
                            <input type="checkbox" @checked($cp['button']) aria-label="{{ __('Behind a button') }}"
                                   wire:change="setCheckpointButton(@js($cp['id']), $event.target.checked)"
                                   class="toggle toggle-sm toggle-warning" />
                        </div>

                        <button type="button" wire:click="removeVoyageCheckpoint(@js($cp['id']))"
                                class="mt-3 h-8 text-xs text-error/80 underline hover:text-error">{{ __('Delete checkpoint') }}</button>
                    </details>
                @endforeach
            </div>
        </section>
    </div>

    {{-- ══════════════════ TAB: MAP — projection, visible detail, fog of war ══════════════════ --}}
    <div x-show="tab === 'map'" x-cloak class="mt-3 space-y-4">
        {{-- Space intro, and the Globe switch: the same painted chart on a sphere, lesson-wide (Bart 11-30). --}}
        <section>
            <div class="mt-2 flex items-end justify-between gap-3">
                <label class="flex items-center gap-2" data-tooltip="{{ __('Show the map on a globe') }}">
                    <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Globe') }}</span>
                    <input type="checkbox" @checked($view === 'globe') data-voyage-globe
                           wire:change="setVoyageGlobe($event.target.checked)"
                           class="toggle toggle-sm toggle-warning" />
                </label>
                {{-- INTRO — the "from space" fly-in. Switching it on keys the scene's camera in the timeline (timeline-panel
                     introChanged), from the globe down to the stage's view, ending tilted; the player plays those keys. --}}
                <label class="flex items-center gap-2" data-tooltip="{{ __('Fly in from orbit before departure (first leg only)') }}">
                    <span class="text-2xs uppercase tracking-wider text-panel-hint">{{ __('Space intro') }}</span>
                    <input type="checkbox" @checked($intro)
                           wire:change="setVoyageIntro($event.target.checked)"
                           x-on:change="$dispatch('voyage-intro-changed', { on: $event.target.checked })"
                           class="toggle toggle-sm toggle-warning" />
                </label>
            </div>
        </section>

        {{-- MAP DETAIL — hide anachronistic modern cities/borders (they didn't exist yet) and pin the
             landfall names as period place labels. Lesson-wide, applies to every leg. --}}
        <section class="border-t border-slate-700/50 pt-3">
            <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                <x-ui.icon name="visible" class="h-4 w-4" />
                {{ __('Visible detail') }}
            </div>
            <div class="mt-2 space-y-2">
                {{-- Each element: a visibility toggle + (when shown) its style controls, applied live. --}}
                @php
                    $vm = fn ($k, $d) => $voyageMap[$k] ?? $d;
                    $swatch = 'h-5 w-7 shrink-0 cursor-pointer rounded border border-slate-600 bg-slate-900';
                    $mini = 'range range-panel';
                @endphp

                {{-- WAYPOINT TITLES — the landfall names pinned along the route --}}
                <div class="rounded-lg bg-slate-800/30 p-2">
                    <label class="flex items-center justify-between gap-2">
                        <span class="text-2xs text-slate-300">{{ __('Waypoint titles') }}</span>
                        <input type="checkbox" @checked($vm('labels', true)) wire:change="setVoyageMap('labels', $event.target.checked)" class="toggle toggle-sm toggle-warning" />
                    </label>
                    @if ($vm('labels', true))
                        <div class="mt-2 flex items-center gap-2">
                            <input type="color" value="{{ $vm('label_color', '#3a2c1a') }}" wire:change="setVoyageMap('label_color', $event.target.value)" class="{{ $swatch }}" data-tooltip="{{ __('Label colour') }}" />
                            <label class="flex flex-1 items-center gap-1.5">
                                <span class="text-2xs text-panel-hint">{{ __('Size') }}</span>
                                <span class="range-panel-knob min-w-0 flex-1">
                                    <input type="range" min="0.5" max="2.2" step="0.1" value="{{ $vm('label_size', 1.0) }}" wire:change="setVoyageMap('label_size', $event.target.value)" class="{{ $mini }}" />
                                </span>
                            </label>
                        </div>
                    @endif
                </div>

                {{-- CITY NAMES --}}
                <div class="rounded-lg bg-slate-800/30 p-2">
                    <label class="flex items-center justify-between gap-2">
                        <span class="text-2xs text-slate-300">{{ __('City names') }}</span>
                        <input type="checkbox" @checked($vm('cities', false)) wire:change="setVoyageMap('cities', $event.target.checked)" class="toggle toggle-sm toggle-warning" />
                    </label>
                    @if ($vm('cities', false))
                        <div class="mt-2 flex items-center gap-2">
                            <input type="color" value="{{ $vm('city_color', '#3a2c1a') }}" wire:change="setVoyageMap('city_color', $event.target.value)" class="{{ $swatch }}" data-tooltip="{{ __('City name colour') }}" />
                            <label class="flex flex-1 items-center gap-1.5">
                                <span class="text-2xs text-panel-hint">{{ __('Size') }}</span>
                                <span class="range-panel-knob min-w-0 flex-1">
                                    <input type="range" min="0.5" max="2.2" step="0.1" value="{{ $vm('city_size', 1.0) }}" wire:change="setVoyageMap('city_size', $event.target.value)" class="{{ $mini }}" />
                                </span>
                            </label>
                        </div>
                    @endif
                </div>

                {{-- COUNTRY BORDERS --}}
                <div class="rounded-lg bg-slate-800/30 p-2">
                    <label class="flex items-center justify-between gap-2">
                        <span class="text-2xs text-slate-300">{{ __('Country borders') }}</span>
                        <input type="checkbox" @checked($vm('borders', false)) wire:change="setVoyageMap('borders', $event.target.checked)" class="toggle toggle-sm toggle-warning" />
                    </label>
                    @if ($vm('borders', false))
                        <div class="mt-2 space-y-1.5">
                            <div class="flex items-center gap-2">
                                <input type="color" value="{{ $vm('border_color', '#5b4a36') }}" wire:change="setVoyageMap('border_color', $event.target.value)" class="{{ $swatch }}" data-tooltip="{{ __('Border colour') }}" />
                                <label class="flex flex-1 items-center gap-1.5">
                                    <span class="text-2xs text-panel-hint">{{ __('Width') }}</span>
                                    <span class="range-panel-knob min-w-0 flex-1">
                                        <input type="range" min="0.2" max="4" step="0.2" value="{{ $vm('border_width', 0.6) }}" wire:change="setVoyageMap('border_width', $event.target.value)" class="{{ $mini }}" />
                                    </span>
                                </label>
                            </div>
                            <label class="flex items-center gap-1.5">
                                <span class="w-9 text-2xs text-panel-hint">{{ __('Opacity') }}</span>
                                <span class="range-panel-knob min-w-0 flex-1">
                                    <input type="range" min="0" max="1" step="0.05" value="{{ $vm('border_opacity', 0.3) }}" wire:change="setVoyageMap('border_opacity', $event.target.value)" class="{{ $mini }}" />
                                </span>
                            </label>
                        </div>
                    @endif
                </div>
            </div>
        </section>

        {{-- PAINT FOG — brush over the map to hide land the voyagers hadn't discovered yet.
             The header count + undo/reset are server-state (reactive); the brush toggle/size live in a
             wire:ignore island so Alpine's paint state survives Livewire re-renders.
             Hidden on the overview: fog is what the SAILING reveals, and the overview is the one
             screen that is meant to show the whole trip at once. --}}
        <section x-show="!wide" class="border-t border-slate-700/50 pt-3">
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.332-7.257 3 3 0 0 0-3.758-3.848 5.25 5.25 0 0 0-10.233 2.33A4.502 4.502 0 0 0 2.25 15Z"/></svg>
                    {{ __('Undiscovered land') }}
                </div>
                <span class="text-2xs text-panel-hint">{{ ($voyageMap['fog_auto'] ?? false) ? __('automatic') : __(':count painted', ['count' => count($voyageFog)]) }}</span>
            </div>

            {{-- AUTO fog-of-war: mask all new land along the route; the ship's range unmasks it on
                 approach and the coastline draws on at landfall. When on, the manual brush is hidden. --}}
            <label class="mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-800/40 px-2.5 py-2">
                <span class="text-2xs text-slate-300">{{ __('Fog undiscovered land automatically') }}</span>
                <input type="checkbox" @checked($voyageMap['fog_auto'] ?? false)
                       wire:change="setVoyageMap('fog_auto', $event.target.checked)"
                       class="toggle toggle-sm toggle-warning" />
            </label>

            <div @class(['mt-2 opacity-40 pointer-events-none' => ($voyageMap['fog_auto'] ?? false)])
                 wire:ignore x-data="{ paint: false, erase: false, brush: 250 }"
                 x-init="window.__voyagePaint = window.__voyagePaint || {}; window.__voyagePaint.brushKm = brush; window.__voyagePaint.erase = false">
                <button type="button"
                        x-on:click="paint = !paint; window.__voyagePaint.active = paint; if(!paint){erase=false; window.__voyagePaint.erase=false;} window.dispatchEvent(new Event('voyage-paint-changed'))"
                        :class="paint ? 'bg-primary text-slate-950' : 'bg-slate-800 text-slate-300 hover:text-slate-100'"
                        class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors">
                    <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42"/></svg>
                    <span x-show="!paint">{{ __('Paint undiscovered land') }}</span>
                    <span x-show="paint" x-cloak>{{ __('Painting, click to stop') }}</span>
                </button>
                {{-- Paint vs Erase segmented toggle + brush size, only while the tool is active. --}}
                <div x-show="paint" x-cloak>
                    <div class="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-800/60 p-0.5">
                        <button type="button"
                                x-on:click="erase = false; window.__voyagePaint.erase = false; window.dispatchEvent(new Event('voyage-paint-changed'))"
                                :class="!erase ? 'bg-primary text-slate-950' : 'text-slate-300 hover:text-slate-100'"
                                class="rounded-md py-1 text-2xs font-medium transition-colors">{{ __('Paint') }}</button>
                        <button type="button"
                                x-on:click="erase = true; window.__voyagePaint.erase = true; window.dispatchEvent(new Event('voyage-paint-changed'))"
                                :class="erase ? 'bg-error text-slate-950' : 'text-slate-300 hover:text-slate-100'"
                                class="rounded-md py-1 text-2xs font-medium transition-colors">{{ __('Erase') }}</button>
                    </div>
                    <p class="mt-1 text-prose text-panel-hint" x-text="erase ? @js(__('Drag over masked land to reveal it.')) : @js(__('Drag over land to hide it.'))"></p>
                    {{-- Brush size — shared between Paint and Erase (the value stays put when you switch). --}}
                    <label class="mt-2 block">
                        <span class="flex justify-between text-2xs text-slate-300">{{ __('Brush size') }} <span class="text-panel-hint" x-text="brush + ' km'"></span></span>
                        <span class="range-panel-knob min-w-0 mt-1">
                            <input type="range" min="60" max="600" step="20" x-model.number="brush"
                                   x-on:input="window.__voyagePaint.brushKm = brush"
                                   class="range range-panel" />
                        </span>
                    </label>
                </div>
            </div>

            @if (count($voyageFog))
                <div class="mt-2 flex items-center gap-3">
                    <button type="button" wire:click="undoFog"
                            class="flex items-center gap-1 text-2xs text-slate-300 hover:text-slate-100">
                        <svg class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"/></svg>
                        {{ __('Undo') }} <span class="text-panel-hint">(⌘Z)</span>
                    </button>
                    <button type="button" wire:click="clearFog"
                            class="text-2xs text-error/80 underline hover:text-error">{{ __('Reset all') }}</button>
                </div>
            @endif
        </section>
    </div>

    {{-- ══════════════════ TAB: ROUTE — the sailed line + fleet ══════════════════ --}}
    <div x-show="tab === 'route'" x-cloak class="mt-3 space-y-4">
        {{-- ITINERARY — every place the voyage calls at, numbered in sailing order, drag to re-sail
             it in a different order. Same row as the object list (grab cursor, icon slot, truncated
             label, hover-revealed actions) and the same SortableJS contract, so a list is a list
             everywhere in the editor. Only scenes ON the route appear: the overview is the screen
             that shows them all, not a place the voyage calls at. --}}
        @if (count($stops) > 1)
            <section>
                <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                    <x-lesson.icon-voyage-overview class="h-4 w-auto" />
                    {{ __('Itinerary') }}
                </div>
                {{-- Sortable is set up inline, exactly as the quiz answers list does it, because this
                     inspector usually arrives by Livewire morph rather than in the page Blade renders:
                     a teacher clicks a voyage scene in the rail. Markup a morph brings in is inert, so
                     anything reached through a page-global declared in a neighbouring <script> is not
                     there yet, and `x-data` calling it threw twice on every scene switch. --}}
                <div data-stop-list class="mt-2 space-y-0.5"
                     x-data
                     x-init="if (window.Sortable && !$el._stopSortable) {
                         $el._stopSortable = true
                         window.Sortable.create($el, {
                             animation: 150,
                             draggable: '[data-stop-leg]',
                             // Pointer dragging, like the object list: reliable inside this fixed panel.
                             forceFallback: true,
                             fallbackTolerance: 4,
                             // Typing a stop's new name is not a drag.
                             filter: 'input',
                             preventOnFilter: false,
                             onStart: (evt) => { evt.item._stopNext = evt.item.nextSibling },
                             onEnd: (evt) => {
                                 const order = [...evt.to.querySelectorAll('[data-stop-leg]')]
                                     .map((el) => Number(el.dataset.stopLeg))
                                 // Put the DOM back the way Blade rendered it and let the server's
                                 // re-render be the single source of truth (the Alpine+Sortable
                                 // double-move trap the object list already learned about).
                                 evt.from.insertBefore(evt.item, evt.item._stopNext || null)
                                 if (order.length) window.Livewire.dispatch('reorderVoyageStops', { order })
                             },
                         })
                     }">
                    @foreach ($stops as $stop)
                        <div @class([
                                'group flex w-full select-none items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-sm text-slate-200 hover:bg-slate-800',
                                'cursor-grab active:cursor-grabbing' => true,
                            ])
                             data-stop-leg="{{ $stop['leg'] }}"
                             @if ($stop['scene_id']) wire:click="selectScene({{ $stop['scene_id'] }})" @endif>
                            <span data-stop-number class="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-700/70 text-2xs font-semibold text-slate-200">{{ $stop['n'] }}</span>
                            {{-- Double-click (or the pencil) to rename the stop in place, scene or no scene. --}}
                            <span class="flex min-w-0 flex-1 items-center gap-1" x-data="{ editing: false, name: @js($stop['title']),
                                    edit() { this.editing = true; this.$nextTick(() => { this.$refs.name.focus(); this.$refs.name.select() }) },
                                    save() { if (!this.editing) return; this.editing = false; if (this.name.trim() !== @js($stop['title'])) $wire.renameVoyageStop({{ $stop['leg'] }}, this.name) } }">
                                <span x-show="!editing" x-on:dblclick.stop="edit()" class="min-w-0 flex-1 truncate">{{ $stop['title'] ?: __('Unnamed stop') }}</span>
                                <input x-show="editing" x-cloak x-ref="name" type="text" x-model="name" maxlength="80" data-stop-rename
                                       x-on:click.stop x-on:keydown.enter.prevent="save()" x-on:keydown.escape.prevent="name = @js($stop['title']); editing = false"
                                       x-on:blur="save()" aria-label="{{ __('Stop name') }}" class="input input-xs min-w-0 flex-1 select-text" />
                                <button type="button" data-nodrag data-stop-rename-button x-show="!editing" x-on:click.stop="edit()"
                                        class="btn btn-ghost btn-xs shrink-0 px-1 text-panel-hint opacity-0 transition group-hover:opacity-100 hover:text-primary focus-visible:opacity-100"
                                        aria-label="{{ __('Rename this stop') }}" data-tooltip="{{ __('Rename this stop') }}">
                                    <x-icons.pencil class="h-3.5 w-3.5" />
                                </button>
                            </span>
                            @if (! $stop['scene_id'])
                                {{-- A stop the class cannot watch: this leg has no scene. One click makes
                                     one, rather than leaving a row that only says something is wrong. --}}
                                <button type="button" data-nodrag wire:click.stop="addVoyageSceneForLeg({{ $stop['leg'] }})"
                                        class="btn btn-ghost btn-xs shrink-0 gap-1 text-primary hover:text-amber-200"
                                        data-tooltip="{{ __('This stop has no scene yet') }}">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-3.5 w-3.5" aria-hidden="true">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                    </svg>
                                    {{ __('Scene') }}
                                </button>
                            @endif
                            {{-- Drop the stop. Hover-revealed like every other list row's actions, and
                                 never on the last one: a voyage with no crossing left is not a voyage. --}}
                            @if (count($stops) > 1)
                                <button type="button" data-nodrag
                                        wire:click.stop="deleteVoyageStop({{ $stop['leg'] }})"
                                        wire:confirm="{{ __('Remove this stop from the voyage?') }}"
                                        class="btn btn-ghost btn-xs shrink-0 px-1 text-panel-hint opacity-0 transition group-hover:opacity-100 hover:text-error focus-visible:opacity-100"
                                        aria-label="{{ __('Remove this stop') }}"
                                        data-tooltip="{{ __('Remove this stop') }}">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-3.5 w-3.5" aria-hidden="true">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            @endif
                        </div>
                    @endforeach
                </div>
            </section>
        @endif

        {{-- FLEET — compact chips (editing ships is coming). Reads the lesson's voyage copy. --}}
        <section>
            <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                <x-lesson.icon-voyage class="h-4 w-4" />
                {{ __('Fleet') }}
            </div>
            @if (count($fleet))
                <div class="mt-2 flex flex-wrap items-center gap-1.5">
                    @foreach ($fleet as $ship)
                        <span class="inline-flex items-center gap-1 rounded-full border border-slate-700/50 bg-slate-900/60 px-2 py-0.5 text-2xs text-slate-300">
                            {{ $ship['name'] ?? __('Ship') }}
                            @if ($ship['flagship'] ?? false)<span class="text-2xs font-semibold text-primary">★</span>@endif
                        </span>
                    @endforeach
                </div>
            @else
                <p class="mt-1 text-prose text-panel-hint">{{ __('This voyage has no fleet data.') }}</p>
            @endif
        </section>

        {{-- SHIP & CAMERA — whole-voyage. Ship on-screen size + whether it scales with zoom; plus the
             cinematic camera moves that play during the sail (Preview / student player, not the editor
             jump). Hidden on the overview, which sails nothing and holds one still camera. --}}
        @php $vmr = fn ($k, $d) => $voyageMap[$k] ?? $d; @endphp
        <section x-show="!wide" class="border-t border-slate-700/50 pt-3">
            <div class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                <x-lesson.icon-voyage class="h-4 w-4" />
                {{ __('Ship & camera') }}
            </div>

            {{-- WHERE THE DATE AND PLACE ARE WRITTEN. One or the other: the map used to carry both,
                 so the landfall name appeared twice within a few centimetres of itself. --}}
            <div class="mt-2">
                <span class="text-2xs text-slate-300">{{ __('Date and place') }}</span>
                <div class="mt-1 grid grid-cols-2 gap-1">
                    @foreach ([['bottom', __('Bottom left')], ['top', __('Top centre')]] as [$pos, $label])
                        <button type="button" wire:click="setVoyageMap('info_position', '{{ $pos }}')"
                                @class([
                                    'rounded-md border px-2 py-1 text-2xs transition',
                                    'border-primary bg-primary/10 text-primary' => $vmr('info_position', 'bottom') === $pos,
                                    'border-slate-700 text-panel-hint hover:border-slate-500' => $vmr('info_position', 'bottom') !== $pos,
                                ])>{{ $label }}</button>
                    @endforeach
                </div>
                <p class="mt-1 text-prose text-panel-hint">{{ __('One line in the corner, or the date chip above the map.') }}</p>
            </div>

            <label class="mt-3 block">
                <span class="flex justify-between text-2xs text-slate-300">{{ __('Ship size') }} <span class="text-panel-hint">{{ number_format((float) $vmr('ship_scale', 1.0), 1) }}×</span></span>
                <span class="range-panel-knob min-w-0 mt-1">
                    <input type="range" min="0.4" max="2.5" step="0.1" value="{{ $vmr('ship_scale', 1.0) }}"
                           wire:change="setVoyageMap('ship_scale', $event.target.value)"
                           class="range range-panel" />
                </span>
            </label>

            <label class="mt-2 flex items-center justify-between gap-2">
                <span class="text-2xs text-slate-300">{{ __('Scale with zoom') }}
                    <span class="block text-2xs text-panel-hint">{{ __('On: pinned to the map (shrinks as you zoom out). Off: constant size.') }}</span>
                </span>
                <input type="checkbox" @checked($vmr('ship_anchored', false)) wire:change="setVoyageMap('ship_anchored', $event.target.checked)" class="toggle toggle-sm toggle-warning shrink-0" />
            </label>

            {{-- How much the traveller moves on the spot. The rocking was tuned for an ocean and can
                 read as too much on a big classroom screen, so the swing is adjustable — 0 parks the
                 ship dead still on the water. --}}
            <label class="mt-3 block">
                <span class="flex justify-between text-2xs text-slate-300">{{ __('Animation') }} <span class="text-panel-hint">{{ (int) $vmr('motion', 100) }}%</span></span>
                <span class="range-panel-knob min-w-0 mt-1">
                    <input type="range" min="0" max="100" step="5" value="{{ (int) $vmr('motion', 100) }}"
                           wire:change="setVoyageMap('motion', $event.target.value)"
                           class="range range-panel" />
                </span>
                <span class="mt-0.5 flex justify-between text-2xs text-panel-hint"><span>{{ __('Still') }}</span><span>{{ __('Full rock') }}</span></span>
            </label>

            {{-- Sailing zoom: how closely the camera follows the ship. 0 = tight on the ship + a small
                 island; 100 = a continental view (never the whole world). --}}
            <label class="mt-3 block">
                <span class="flex justify-between text-2xs text-slate-300">{{ __('Sailing zoom') }} <span class="text-panel-hint">{{ (int) $vmr('ocean_zoom', 30) }}%</span></span>
                <span class="range-panel-knob min-w-0 mt-1">
                    <input type="range" min="0" max="100" step="5" value="{{ (int) $vmr('ocean_zoom', 30) }}"
                           wire:change="setVoyageMap('ocean_zoom', $event.target.value)"
                           class="range range-panel" />
                </span>
                <span class="mt-0.5 flex justify-between text-2xs text-panel-hint"><span>{{ __('Ship + island') }}</span><span>{{ __('Continental') }}</span></span>
            </label>

            <label class="mt-3 flex items-center justify-between gap-2">
                <span class="text-2xs text-slate-300">{{ __('Dolly in on arrival') }}
                    <span class="block text-2xs text-panel-hint">{{ __('Zoom in a little more as the ship makes landfall.') }}</span>
                </span>
                <input type="checkbox" @checked($vmr('cam_dolly_arrival', false)) wire:change="setVoyageMap('cam_dolly_arrival', $event.target.checked)" class="toggle toggle-sm toggle-warning shrink-0" />
            </label>
            <p class="mt-2 text-prose text-panel-hint">{{ __('The sail (with these camera moves) plays in Preview and for students. The editor jumps straight to each landfall.') }}</p>
        </section>

        {{-- ROUTE LINE — the sailed (visible) part of the journey. Lesson-wide (one setting for every
             waypoint). Animated: the line grows as the ship sails. wire:ignore.self keeps the open/closed
             state through the component's 3s wire:poll. --}}
        <details wire:ignore.self class="group form-control border-t border-slate-700/50 pt-3" open>
            <summary class="flex cursor-pointer list-none items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-xs uppercase tracking-wider text-panel-hint">
                    <svg class="h-3 w-3 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/></svg>
                    {{ __('Route line') }}
                </span>
                <input type="checkbox" @checked($rl['enabled'])
                       x-on:click.stop
                       wire:change="setRouteLine('enabled', $event.target.checked)"
                       class="toggle toggle-sm toggle-warning" />
            </summary>

            <div class="mt-2 space-y-2.5" @disabled(! $rl['enabled']) @class(['opacity-40 pointer-events-none' => ! $rl['enabled']])>
                {{-- Colour (fill) --}}
                <label class="flex items-center justify-between gap-2">
                    <span class="text-2xs text-slate-300">{{ __('Colour') }}</span>
                    <input type="color" value="{{ $rl['color'] }}"
                           wire:change="setRouteLine('color', $event.target.value)"
                           class="h-6 w-10 cursor-pointer rounded border border-slate-600 bg-slate-900" />
                </label>

                {{-- Opacity --}}
                <label class="block">
                    <span class="flex justify-between text-2xs text-slate-300">{{ __('Opacity') }} <span class="text-panel-hint">{{ number_format((float) $rl['opacity'], 2) }}</span></span>
                    <span class="range-panel-knob min-w-0 mt-1">
                        <input type="range" min="0" max="1" step="0.05" value="{{ $rl['opacity'] }}"
                               wire:change="setRouteLine('opacity', $event.target.value)"
                               class="range range-panel" />
                    </span>
                </label>

                {{-- Thickness --}}
                <label class="block">
                    <span class="flex justify-between text-2xs text-slate-300">{{ __('Thickness') }} <span class="text-panel-hint">{{ (float) $rl['thickness'] }}px</span></span>
                    <span class="range-panel-knob min-w-0 mt-1">
                        <input type="range" min="0.5" max="12" step="0.5" value="{{ $rl['thickness'] }}"
                               wire:change="setRouteLine('thickness', $event.target.value)"
                               class="range range-panel" />
                    </span>
                </label>

                {{-- Wobble --}}
                <label class="block">
                    <span class="flex justify-between text-2xs text-slate-300">{{ __('Wobble') }} <span class="text-panel-hint">{{ number_format((float) $rl['wobble'], 2) }}</span></span>
                    <span class="range-panel-knob min-w-0 mt-1">
                        <input type="range" min="0" max="1" step="0.05" value="{{ $rl['wobble'] }}"
                               wire:change="setRouteLine('wobble', $event.target.value)"
                               class="range range-panel" />
                    </span>
                </label>

                {{-- Curve: straight vs bezier --}}
                <div>
                    <span class="text-2xs text-slate-300">{{ __('Line style') }}</span>
                    <div class="mt-1 inline-flex overflow-hidden rounded-lg border border-slate-700/60">
                        <button type="button" wire:click="setRouteLine('curve', 'bezier')"
                                class="px-3 py-1 text-xs font-medium transition-colors {{ ($rl['curve'] ?? 'bezier') === 'straight' ? 'bg-slate-800 text-panel-hint' : 'bg-primary text-slate-950' }}">
                            {{ __('Curved') }}
                        </button>
                        <button type="button" wire:click="setRouteLine('curve', 'straight')"
                                class="px-3 py-1 text-xs font-medium transition-colors {{ ($rl['curve'] ?? 'bezier') === 'straight' ? 'bg-primary text-slate-950' : 'bg-slate-800 text-panel-hint' }}">
                            {{ __('Straight') }}
                        </button>
                    </div>
                </div>
            </div>
        </details>

        {{-- Recover a route tangled by dragging — revert the geometry to the original catalog route. --}}
        {{-- Undo the last route edit. Cmd-Z does the same thing; this is here so it is findable,
             and because an accidental drag is exactly when nobody thinks to try a shortcut. --}}
        <button type="button" wire:click="undoVoyage"
                @disabled(! $this->canUndoVoyage)
                class="mt-3 flex items-center gap-1.5 border-t border-slate-700/50 pt-3 text-2xs transition
                       {{ $this->canUndoVoyage ? 'text-slate-300 hover:text-primary' : 'cursor-not-allowed text-panel-hint' }}">
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"/></svg>
            {{ __('Undo last route change') }}
            <span class="ml-auto font-mono text-2xs text-panel-hint">⌘Z</span>
        </button>

        <button type="button" wire:click="resetVoyageRoute"
                wire:confirm="{{ __('Reset the whole route to its original shape? Your dragged waypoints and bends will be discarded (dates, gallery and map settings stay).') }}"
                class="mt-2 flex items-center gap-1.5 border-t border-slate-700/50 pt-3 text-2xs text-panel-hint hover:text-primary">
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"/></svg>
            {{ __('Reset route to original') }}
        </button>
    </div>

    {{-- Footer — under every tab, except on the overview: there is no waypoint there to delete, and
         offering it would read as "delete the voyage". --}}
    <button type="button" wire:click="deleteScene({{ $scene->id }})"
            x-show="!wide"
            wire:confirm="{{ __('Delete this waypoint?') }}"
            class="mt-4 flex items-center gap-1 border-t border-slate-700/50 pt-3 text-xs text-error/80 hover:text-error">
        <x-ui.icon name="delete" class="h-3.5 w-3.5" />
        {{ __('Delete waypoint') }}
    </button>
</div>
