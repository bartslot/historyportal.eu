@php
    $typeLabels = ['backdrop' => __('Backdrops'), 'character' => __('Characters'), 'vessel' => __('Vessels'), 'prop' => __('Props')];
    $typeOne = ['backdrop' => __('Backdrop'), 'character' => __('Character'), 'vessel' => __('Vessel'), 'prop' => __('Prop')];
    $typeIcons = ['backdrop' => 'asset-backdrop', 'character' => 'asset-character', 'vessel' => 'asset-vessel', 'prop' => 'asset-prop'];
    $jsLabels = [
        'oneScene' => __('1 scene'), 'scenes' => __(':n scenes'),
        'placed' => __('Placed in :scene'), 'addedOne' => __('Added to this lesson'), 'added' => __(':n pictures added to this lesson'),
        'painting' => __('Painting: ink first, then colour. It shows under Not placed when it is done.'),
    ];
@endphp

{{-- The dock's Assets tab, "In this lesson" (bart's mockup, 2026-12-18). Data and actions: App\Livewire\Wizard\LessonAssets;
     filters, sizes and dialogs: resources/js/editor/lesson-assets.js. --}}
<div x-data="lessonAssets(@js($jsLabels))" class="flex min-h-0 flex-1 flex-col overflow-hidden" data-lesson-assets>
    <div class="shrink-0 border-b border-panel-hairline px-4 pb-3 pt-3">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h2 class="text-base font-semibold text-base-content">{{ __('In this lesson') }}</h2>
            <span class="badge badge-sm bg-base-300 border-0 text-panel-value" x-text="items.length" data-asset-count></span>
            <span class="flex min-w-0 items-center gap-2 border-l border-panel-hairline pl-3 text-xs text-panel-label">
                <x-ui.icon name="book" />
                <span class="truncate">{{ $lessonTitle }}@if ($eraLabel) · {{ $eraLabel }}@endif</span>
            </span>
            <div class="ml-auto flex items-center gap-2">
                <button type="button" class="btn btn-ghost btn-sm" x-on:click="openLibrary()" data-browse-library>
                    <x-ui.icon name="library" />{{ __('Browse library') }}
                </button>
                <button type="button" class="btn btn-sm" x-on:click="$refs.import.showModal()" data-import>
                    <x-ui.icon name="import" />{{ __('Import') }}
                </button>
                <button type="button" class="btn btn-primary btn-sm" x-on:click="openGenerate()" data-generate-art>
                    <x-ui.icon name="generate-art" />{{ __('Generate art') }}
                </button>
            </div>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-2">
            <label class="input input-sm w-72 max-w-full">
                <x-ui.icon name="search" class="h-4 w-4 shrink-0 text-panel-hint" />
                <input type="search" x-ref="search" x-model="q" x-on:input="expanded = []" placeholder="{{ __('Search lesson assets') }}" aria-label="{{ __('Search lesson assets') }}" class="grow" />
                <kbd class="kbd kbd-sm">/</kbd>
            </label>
            <select x-model="type" x-on:change="expanded = []" class="select select-sm w-36" :class="type && 'border-base-content/40'" aria-label="{{ __('Asset type') }}">
                <option value="">{{ __('All types') }}</option>
                @foreach ($typeLabels as $key => $label)
                    <option value="{{ $key }}">{{ $label }}</option>
                @endforeach
            </select>
            <select x-model="scope" x-on:change="expanded = []" class="select select-sm w-48" :class="scope && 'border-base-content/40'" aria-label="{{ __('Filter by scene') }}">
                <option value="">{{ __('All scenes') }}</option>
                <option value="current">{{ __('Current scene') }}</option>
                <option value="unused">{{ __('Not placed') }}</option>
                <template x-for="s in scenes" :key="s.id">
                    <option :value="String(s.id)" x-text="s.label"></option>
                </template>
            </select>
            <div class="ml-auto flex items-center gap-2 text-panel-hint" x-show="mode === 'grid'">
                <x-ui.icon name="thumb-size" class="h-3 w-3" />
                <span class="range-panel-knob w-24"><input type="range" min="0" max="4" step="1" x-model.number="size" class="range range-panel" aria-label="{{ __('Thumbnail size') }}" /></span>
                <x-ui.icon name="thumb-size" class="h-4 w-4" />
            </div>
            <div class="join" :class="mode === 'list' && 'ml-auto'" role="group" aria-label="{{ __('View') }}">
                <button type="button" class="btn btn-sm btn-square join-item" :class="mode === 'grid' ? 'btn-active' : 'btn-ghost'" :aria-pressed="mode === 'grid'"
                        x-on:click="mode = 'grid'" aria-label="{{ __('Grid view') }}"><x-ui.icon name="view-grid" /></button>
                <button type="button" class="btn btn-sm btn-square join-item" :class="mode === 'list' ? 'btn-active' : 'btn-ghost'" :aria-pressed="mode === 'list'"
                        x-on:click="mode = 'list'" aria-label="{{ __('List view') }}"><x-ui.icon name="view-list" /></button>
            </div>
        </div>
    </div>

    <div x-ref="main" class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <template x-for="g in groups" :key="g.type">
            <section class="border-b border-panel-hairline pb-3 last:border-0" :data-asset-section="g.type">
                <div class="flex h-12 items-center justify-between">
                    <h3 class="flex items-center gap-2 text-sm font-semibold text-base-content">
                        @foreach ($typeIcons as $key => $icon)
                            <template x-if="g.type === '{{ $key }}'"><x-ui.icon :name="$icon" class="h-4 w-4 text-panel-label" /></template>
                        @endforeach
                        <span x-text="@js($typeLabels)[g.type]"></span>
                        <span class="badge badge-sm bg-base-300 border-0 text-panel-value" x-text="g.all.length"></span>
                    </h3>
                    <button type="button" x-show="g.limited" x-on:click="toggle(g.type)" class="btn btn-ghost btn-sm text-panel-link" data-view-all>
                        <span x-text="g.open ? @js(__('Show less')) : @js(__('View all :n')).replace(':n', g.all.length)"></span>
                        <x-icons.chevron-right class="h-4 w-4 transition-transform" ::class="g.open && '-rotate-90'" />
                    </button>
                </div>

                <div :class="mode === 'grid' ? 'grid gap-3' : 'flex flex-col'" :style="mode === 'grid' && `grid-template-columns: repeat(${g.n}, minmax(0, 1fr))`">
                    {{-- Pictures being painted (Generate art), then a failed one with its reason. --}}
                    <template x-for="r in requestsOf(g.type)" :key="'r' + r.id">
                        <div class="relative" :class="mode === 'list' && 'flex items-center gap-3 border-b border-panel-hairline py-2'" data-art-request>
                            <span class="lp-asset-art flex items-center justify-center rounded-lg" :class="mode === 'list' && 'h-11 w-20 shrink-0'" :style="mode === 'grid' && `height:${g.h}px`">
                                <span x-show="r.status !== 'failed'" class="loading loading-spinner loading-md text-base-100"></span>
                                <x-icons.exclamation-triangle x-show="r.status === 'failed'" class="h-6 w-6 text-base-100" />
                            </span>
                            <span class="block min-w-0 pt-2 text-xs">
                                <span class="block truncate text-base-content" x-text="r.prompt"></span>
                                <span class="block truncate text-panel-hint" x-show="r.status !== 'failed'"
                                      x-text="({ queued: @js(__('Waiting for ChatGPT')), ink: @js(__('Ink pass')), colour: @js(__('Colour pass')) })[r.status]"></span>
                                <span class="flex items-center gap-2 text-panel-hint" x-show="r.status === 'failed'">
                                    <span class="truncate" :title="r.error" x-text="r.error"></span>
                                    <button type="button" class="link text-panel-link" x-on:click="dismiss(r)">{{ __('Dismiss') }}</button>
                                </span>
                            </span>
                        </div>
                    </template>

                    <template x-for="a in g.shown" :key="a.key">
                        <button type="button" draggable="true" x-on:dragstart="drag($event, a)" x-on:click="inspect(a)"
                                :title="a.name + ' · ' + (a.scenes.length ? usedLabel(a) : @js(__('Not placed')))"
                                class="group block min-w-0 text-left" :data-asset="a.key"
                                :class="mode === 'list' && 'flex! w-full items-center gap-3 border-b border-panel-hairline py-2'">
                            <span class="lp-asset-art flex items-center justify-center overflow-hidden rounded-lg group-hover:outline-2 group-hover:outline-base-content/60 group-focus-visible:outline-2"
                                  :class="[a.type === 'backdrop' && 'lp-asset-art--full', mode === 'list' && 'h-11 w-20 shrink-0']"
                                  :style="mode === 'grid' && `height:${g.h}px`">
                                <img :src="a.url" alt="" loading="lazy" draggable="false" class="h-full w-full" :class="a.type === 'backdrop' ? 'object-cover' : 'object-contain p-1'" />
                            </span>
                            <span class="flex min-w-0 flex-1 items-center gap-2 pt-2 text-xs" :class="mode === 'list' && 'pt-0!'">
                                <span class="min-w-0 flex-1 truncate font-medium text-base-content" x-text="a.name"></span>
                                <span x-show="mode === 'list'" class="w-32 truncate text-panel-hint" x-text="a.style"></span>
                                <span x-show="a.scenes.length" class="flex shrink-0 items-center gap-1 text-panel-label" :aria-label="usedLabel(a)">
                                    <x-ui.icon name="used-in" class="h-3.5 w-3.5" />
                                    <span x-text="mode === 'list' ? usedLabel(a) : a.scenes.length"></span>
                                </span>
                                <span x-show="!a.scenes.length" class="shrink-0 text-panel-hint">{{ __('Not placed') }}</span>
                            </span>
                        </button>
                    </template>
                </div>
            </section>
        </template>

        <div x-show="loaded && !groups.length" x-cloak class="flex flex-col items-center gap-3 py-10 text-center">
            <p class="text-sm font-semibold text-base-content" x-text="scope === 'unused' ? @js(__('Every picture is in a scene')) : (filtered ? @js(__('Nothing matches')) : @js(__('No pictures in this lesson yet')))"></p>
            <div class="flex gap-2">
                <button type="button" class="btn btn-sm" x-show="filtered" x-on:click="clear()">{{ __('Clear filters') }}</button>
                <button type="button" class="btn btn-sm" x-show="!filtered" x-on:click="openLibrary()">{{ __('Browse library') }}</button>
            </div>
        </div>
        <div x-show="!loaded" class="flex justify-center py-10"><span class="loading loading-spinner loading-md text-base-content/50"></span></div>
    </div>

    {{-- ── One picture: where it is, and where it can go ──────────────────────────────── --}}
    <dialog x-ref="inspect" class="modal" wire:ignore.self data-asset-dialog>
        <div class="modal-box max-w-lg p-0">
            <template x-if="inspecting">
                <div>
                    <div class="flex items-center gap-2 border-b border-panel-hairline px-5 py-3">
                        <h3 class="min-w-0 flex-1 truncate text-base font-semibold" x-text="inspecting.name"></h3>
                        <form method="dialog"><button class="btn btn-ghost btn-sm btn-square" aria-label="{{ __('Close') }}"><x-icons.x-mark class="h-4 w-4" /></button></form>
                    </div>
                    <div class="grid gap-4 px-5 py-4">
                        <span class="lp-asset-art flex h-56 items-center justify-center overflow-hidden rounded-lg">
                            <img :src="inspecting.url" alt="" class="h-full w-full object-contain" />
                        </span>
                        <p class="text-xs text-panel-label">
                            <span x-text="@js($typeOne)[inspecting.type]"></span> · <span x-text="inspecting.style"></span><template x-if="inspecting.size"><span> · <span x-text="inspecting.size"></span></span></template>
                        </p>
                        <div>
                            <h4 class="text-sm font-semibold" x-text="inspecting.scenes.length ? @js(__('Used in :n')).replace(':n', usedLabel(inspecting)) : @js(__('Not placed yet'))"></h4>
                            <template x-for="id in inspecting.scenes" :key="id">
                                <button type="button" class="flex h-8 w-full items-center gap-2 border-b border-panel-hairline text-left text-xs hover:text-base-content text-panel-label" x-on:click="goTo(id)">
                                    <span class="min-w-0 flex-1 truncate" x-text="sceneLabel(id)"></span>
                                    <x-icons.chevron-right class="h-4 w-4" />
                                </button>
                            </template>
                        </div>
                        <label class="grid gap-1 text-xs font-medium" x-show="targets.length">
                            {{ __('Place in scene') }}
                            <select x-model="target" class="select select-sm w-full">
                                <template x-for="s in targets" :key="s.id"><option :value="String(s.id)" x-text="s.label"></option></template>
                            </select>
                        </label>
                        <p class="text-xs text-panel-hint" x-show="!targets.length && inspecting.place?.kind === 'stage' && inspecting.type === 'backdrop'">{{ __('Change it in the scene\'s Sky or Terrain panel.') }}</p>
                    </div>
                    <div class="flex items-center gap-2 border-t border-panel-hairline px-5 py-3">
                        <button type="button" class="link text-xs text-panel-link" x-show="inspecting.shelf && !inspecting.scenes.length" x-on:click="remove(inspecting)">{{ __('Remove from lesson') }}</button>
                        <div class="ml-auto flex gap-2">
                            <button type="button" class="btn btn-sm" x-show="inspecting.style === 'History Lines'" x-on:click="openGenerate(inspecting)">
                                <x-ui.icon name="generate-art" />{{ __('Create variation') }}
                            </button>
                            <button type="button" class="btn btn-primary btn-sm" x-show="targets.length" :disabled="busy" x-on:click="place()" data-place
                                    x-text="inspecting.type === 'backdrop' ? @js(__('Set backdrop')) : @js(__('Place asset'))"></button>
                        </div>
                    </div>
                </div>
            </template>
        </div>
        <form method="dialog" class="modal-backdrop"><button>{{ __('Close') }}</button></form>
    </dialog>

    {{-- ── Browse library: pictures from outside this lesson, added to its shelf ───────── --}}
    <dialog x-ref="library" class="modal" wire:ignore.self data-library-dialog>
        <div class="modal-box flex max-h-[90vh] max-w-4xl flex-col p-0">
            <div class="flex items-center gap-2 border-b border-panel-hairline px-5 py-3">
                <x-ui.icon name="library" />
                <h3 class="flex-1 text-base font-semibold">{{ __('Browse library') }}</h3>
                <form method="dialog"><button class="btn btn-ghost btn-sm btn-square" aria-label="{{ __('Close') }}"><x-icons.x-mark class="h-4 w-4" /></button></form>
            </div>
            <div class="flex flex-wrap items-center gap-2 px-5 pt-4">
                <label class="input input-sm min-w-48 flex-1">
                    <x-ui.icon name="search" class="h-4 w-4 shrink-0 text-panel-hint" />
                    <input type="search" x-model="lib.q" x-on:input.debounce.300ms="search()" placeholder="{{ __('Search library') }}" aria-label="{{ __('Search library') }}" class="grow" />
                </label>
                <select x-model="lib.era" x-on:change="search()" class="select select-sm w-56" aria-label="{{ __('Era') }}">
                    <option value="">{{ __('All eras') }}</option>
                    <template x-for="e in lib.filters?.eras ?? []" :key="e[0]"><option :value="e[0]" x-text="e[1]" :selected="e[0] === lib.era"></option></template>
                </select>
                <select x-model="lib.style" x-on:change="search()" class="select select-sm w-40" aria-label="{{ __('Style') }}">
                    <template x-for="s in lib.filters?.styles ?? []" :key="s[0]"><option :value="s[0]" x-text="s[1]" :selected="s[0] === lib.style"></option></template>
                    <option value="">{{ __('All styles') }}</option>
                </select>
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <div class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4" x-show="lib.results.length">
                    <template x-for="x in lib.results" :key="x.key">
                        <button type="button" class="relative block min-w-0 text-left" :aria-pressed="lib.picks.includes(x.key)" x-on:click="pick(x.key)" :data-pick="x.key">
                            <span class="lp-asset-art flex h-28 items-center justify-center overflow-hidden rounded-lg" :class="[x.type === 'backdrop' && 'lp-asset-art--full', lib.picks.includes(x.key) && 'outline-2 outline-base-content']">
                                <img :src="x.url" alt="" loading="lazy" class="h-full w-full" :class="x.type === 'backdrop' ? 'object-cover' : 'object-contain p-1'" />
                            </span>
                            <span class="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border border-base-content/60 bg-base-100/80"
                                  :class="lib.picks.includes(x.key) && 'bg-base-content text-base-100'">
                                <x-icons.plus x-show="!lib.picks.includes(x.key)" class="h-3.5 w-3.5" />
                                <x-ui.icon name="check" x-show="lib.picks.includes(x.key)" class="h-3.5 w-3.5" />
                            </span>
                            <span class="block truncate pt-2 text-xs font-medium" x-text="x.name"></span>
                            <span class="block truncate text-xs text-panel-hint" x-text="[x.era, x.style].filter(Boolean).join(' · ')"></span>
                        </button>
                    </template>
                </div>
                <p class="rounded-lg bg-base-300 p-3 text-xs text-panel-label" x-show="!lib.loading && !lib.results.length">{{ __('No matches. Try all eras and all styles.') }}</p>
                <div class="flex justify-center py-6" x-show="lib.loading && !lib.results.length"><span class="loading loading-spinner loading-md text-base-content/50"></span></div>
            </div>
            <div class="flex items-center justify-end gap-2 border-t border-panel-hairline px-5 py-3">
                <form method="dialog"><button class="btn btn-ghost btn-sm">{{ __('Cancel') }}</button></form>
                <button type="button" class="btn btn-primary btn-sm" :disabled="!lib.picks.length" x-on:click="addPicks()" data-add-picks
                        x-text="@js(__('Add to lesson')) + (lib.picks.length ? ` (${lib.picks.length})` : '')"></button>
            </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>{{ __('Close') }}</button></form>
    </dialog>

    {{-- ── Import: the teacher's own picture ─────────────────────────────────────────── --}}
    <dialog x-ref="import" class="modal" wire:ignore.self data-import-dialog>
        <div class="modal-box max-w-md p-0">
            <div class="flex items-center gap-2 border-b border-panel-hairline px-5 py-3">
                <x-ui.icon name="import" />
                <h3 class="flex-1 text-base font-semibold">{{ __('Import') }}</h3>
                <form method="dialog"><button class="btn btn-ghost btn-sm btn-square" aria-label="{{ __('Close') }}"><x-icons.x-mark class="h-4 w-4" /></button></form>
            </div>
            <div class="grid gap-4 px-5 py-4">
                <label class="grid gap-1 text-xs font-medium">
                    {{ __('Picture') }}
                    <input type="file" accept="image/png,image/webp,image/jpeg" wire:model="importFile" class="file-input file-input-sm w-full" />
                </label>
                @if ($importFile && method_exists($importFile, 'temporaryUrl'))
                    <span class="lp-asset-art flex h-40 items-center justify-center overflow-hidden rounded-lg"><img src="{{ $importFile->temporaryUrl() }}" alt="" class="h-full w-full object-contain" /></span>
                @endif
                @error('importFile') <p class="text-xs text-error">{{ $message }}</p> @enderror
                <label class="grid gap-1 text-xs font-medium">
                    {{ __('Asset type') }}
                    <select wire:model="importType" class="select select-sm w-full">
                        @foreach ($typeOne as $key => $label)
                            <option value="{{ $key }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </label>
            </div>
            <div class="flex justify-end gap-2 border-t border-panel-hairline px-5 py-3">
                <form method="dialog"><button class="btn btn-ghost btn-sm">{{ __('Cancel') }}</button></form>
                <button type="button" class="btn btn-primary btn-sm" x-on:click="doImport()" :disabled="importBusy" wire:loading.attr="disabled" wire:target="importFile" data-import-submit>{{ __('Add to lesson') }}</button>
            </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>{{ __('Close') }}</button></form>
    </dialog>

    {{-- ── Generate art: a History Lines picture through ChatGPT, ink then colour ─────── --}}
    <dialog x-ref="generate" class="modal" wire:ignore.self data-generate-dialog>
        <div class="modal-box max-w-md p-0">
            <div class="flex items-center gap-2 border-b border-panel-hairline px-5 py-3">
                <x-ui.icon name="generate-art" />
                <h3 class="flex-1 text-base font-semibold">{{ __('Generate art') }}</h3>
                <form method="dialog"><button class="btn btn-ghost btn-sm btn-square" aria-label="{{ __('Close') }}"><x-icons.x-mark class="h-4 w-4" /></button></form>
            </div>
            <div class="grid gap-4 px-5 py-4">
                <div class="flex items-center gap-3 rounded-lg bg-base-300 p-3">
                    <x-ui.icon name="book" class="h-5 w-5 text-panel-label" />
                    <div class="min-w-0 text-xs">
                        <p class="truncate font-semibold text-base-content">{{ $lessonTitle }}@if ($eraLabel) · {{ $eraLabel }}@endif</p>
                        <p class="text-panel-label">{{ __('History Lines: ink first, then watercolour') }}</p>
                    </div>
                </div>
                <label class="grid gap-1 text-xs font-medium">
                    {{ __('Asset type') }}
                    <select x-model="gen.type" x-on:change="gen.ref = ''" class="select select-sm w-full">
                        @foreach ($typeOne as $key => $label)
                            <option value="{{ $key }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </label>
                <div class="flex items-end gap-3">
                    <span x-show="refItem" class="lp-asset-art flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded">
                        <img :src="refItem?.url" alt="" class="h-full w-full object-contain" />
                    </span>
                    <label class="grid min-w-0 flex-1 gap-1 text-xs font-medium">
                        {{ __('Reference from this lesson') }}
                        <select x-model="gen.ref" class="select select-sm w-full">
                            <option value="">{{ __('None') }}</option>
                            <template x-for="a in refs" :key="a.key"><option :value="a.key" x-text="a.name" :selected="a.key === gen.ref"></option></template>
                        </select>
                    </label>
                </div>
                <label class="grid gap-1 text-xs font-medium">
                    {{ __('Describe the artwork') }}
                    <textarea x-model="gen.prompt" rows="4" maxlength="1000" class="textarea textarea-sm w-full" placeholder="{{ __('The subject, what it does, and from where we see it') }}" data-generate-prompt></textarea>
                </label>
            </div>
            <div class="flex justify-end gap-2 border-t border-panel-hairline px-5 py-3">
                <form method="dialog"><button class="btn btn-ghost btn-sm">{{ __('Cancel') }}</button></form>
                <button type="button" class="btn btn-primary btn-sm" :disabled="gen.prompt.trim().length < 3" x-on:click="generate()" data-generate-submit>
                    <x-ui.icon name="generate-art" />{{ __('Generate') }}
                </button>
            </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>{{ __('Close') }}</button></form>
    </dialog>
</div>
