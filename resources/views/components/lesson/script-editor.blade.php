@props(['scene' => null])

{{-- The BOTTOM DOCK (Figma "Script panel"), with a tab per thing that belongs under the stage:

       Icons  — the icon library; pick one, or drag it onto the scene.
       Script — the scene's narration as timecoded lines synced to a REAL WaveSurfer play bar.

     One dock, so there is one height, one --work-bottom reservation and one resize grip however
     many tabs it grows: the canvas shrinks above it and it never overlays the scene. Drag the grip
     on its top edge to make it taller (several layers in the timeline at once) or shorter; the
     height is remembered. Bart took the edge away on 2026-09-29 because it was grabbed by accident
     and dragging it small HID the dock; on 2026-10-14 he needed the room back. So it returns
     without the hide: the dock never goes below a usable height, and View ▸ Script is the one
     way to hide it. No close button, no cogwheel.

     It still lives in this file because the dock's geometry — height, resize, reserved space — is
     owned by the script editor's Alpine component. --}}
@php
    // One editable box per PARAGRAPH (blank-line separated). Single Enter = soft newline within a
    // paragraph; double Enter splits into a new paragraph (its own timecode + TTS topic).
    $paragraphs = $scene?->scriptParagraphs() ?? [];
    $audioUrl = $scene?->audioUrl();
    // Whether a recording is being made for this scene RIGHT NOW, decided on the server.
    // Pressing Re-narrate makes the wizard re-render, and that morph tears this panel down and
    // builds a new one — measured: destroy and init 300ms after the click. Everything the panel
    // only knew in the browser went with it, so the teacher was left looking at a play bar that
    // had forgotten it was waiting for anything, for ever. State the server owns survives that.
    $narrating = $scene?->status === 'generating' && ! $scene?->hasFreshAudio();
    // A recording that no longer says the words on the scene: edited since, or a duplicate whose words were
    // changed. Seeded from the server so a reload still says so; it used to come back looking fresh and
    // played the old voice (Bart 11-27).
    $audioStale = $audioUrl !== null && ! $scene->hasFreshAudio();
    // The Voice tags view (bart 12-19): each paragraph WITH its ElevenLabs audio tags ([softly], [pause]).
    $voiceParagraphs = $scene?->voiceParagraphs() ?? [];
    // Only an ElevenLabs narrator hears tags; Azure and the rest read the words alone (TtsService).
    $tagsHeard = $scene !== null
        && ((string) config('services.tts.provider_override', '') ?: (string) ($scene->lesson?->narrator?->voice_provider ?? 'elevenlabs')) === 'elevenlabs';
@endphp

{{-- {{ $attributes }} carries the wire:key="script-{sceneId}" from the parent so a scene change
     is a full teardown+rebuild (fresh lines + fresh WaveSurfer), not an in-place morph — otherwise
     the wire:ignore'd lines below would freeze the previous scene's script. --}}
<div x-show="$store.view.script" x-cloak
     {{ $attributes }}
     {{-- The server's view of the scene goes in a data attribute, read once when the panel starts, and NOT in
          the x-data expression. Livewire's morph rewrites changed attributes in place, and a changed x-data
          made Alpine start a second panel on the same element while the buttons inside stayed bound to the
          first, whose watcher had just been stopped: the recording came back and Re-narrate spun on for ever
          (Bart 11-26, the Hormuz stop). An x-data that never changes is never restarted by a morph. --}}
     data-script-init="{{ json_encode([$audioUrl, $paragraphs, $scene?->id, $narrating, $audioStale, $voiceParagraphs, $tagsHeard], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) }}"
     x-data="scriptEditor(...JSON.parse($el.dataset.scriptInit))"
     class="fixed bottom-0 z-30 flex flex-col overflow-hidden"
     :style="`left:var(--rail-w,11rem);right:calc(var(--work-right,16rem) - var(--editor-gap) / 2);height:${panelH}px`">
    <div class="lp-panel-surface" aria-hidden="true"></div>

    {{-- The resize handle along the dock's top edge: drag up for more room. Keyboard: arrows,
         Home resets. The shared handle (x-ui.resize-handle) reports the pointer; the dock sizes. --}}
    <x-ui.resize-handle axis="y" class="relative z-30 shrink-0 -mt-1" data-dock-resize
                        label="{{ __('Resize the panel') }}"
                        x-on:resize-start="dragStart($event.detail)"
                        x-on:resize-drag="dragMove($event.detail)"
                        x-on:resize-end="dragEnd()"
                        x-on:resize-step="dragStep($event.detail)"
                        x-on:resize-reset="resetHeight()" />

    {{-- The dock's content sits inside its panel surface and is clipped to it, so a tab bar or the
         footer never paints into the shell gap around the panel. The handle stays outside it. --}}
    <div class="lp-panel-content">
    {{-- Which tab the dock is showing. Lives in $store.view alongside the panel toggles, so it
         survives a scene change (this component is rebuilt per scene) and a reload. --}}
    {{-- One full-width bar like the inspector's Selection / Lesson tabs: no tray padding or border (Bart 11-15). --}}
    <div role="tablist" class="tabs tabs-box tabs-sm w-full shrink-0 rounded-none! border-x-0! border-t-0! border-b! border-panel-hairline! p-0! [&>.tab]:h-11! [&>.tab]:flex-1 [&>.tab]:rounded-none!">
        <button type="button" role="tab" x-on:click="$store.view.showTab('timeline')"
                :aria-selected="$store.view.bottomTab === 'timeline'"
                :class="$store.view.bottomTab === 'timeline' ? 'tab-active' : ''"
                class="tab gap-2" data-tab="timeline"><x-ui.icon name="tab-timeline" />{{ __('Timeline') }}</button>
        <button type="button" role="tab" x-on:click="$store.view.showTab('icons')"
                :aria-selected="$store.view.bottomTab === 'icons'"
                :class="$store.view.bottomTab === 'icons' ? 'tab-active' : ''"
                class="tab gap-2" data-tab="assets"><x-ui.icon name="tab-assets" />{{ __('Assets') }}</button>
        <button type="button" role="tab" x-on:click="$store.view.showTab('script')"
                :aria-selected="$store.view.bottomTab === 'script'"
                :class="$store.view.bottomTab === 'script' ? 'tab-active' : ''"
                class="tab gap-2" data-tab="script"><x-ui.icon name="tab-script" />{{ __('Script') }}</button>
    </div>

    {{-- ── Timeline tab ──────────────────────────────────────────────────────────
         The rows are the scene's objects; a camera is one a map scene has. --}}
    <div x-show="$store.view.bottomTab === 'timeline'" x-cloak class="flex min-h-0 flex-1 flex-col overflow-hidden">
        <x-lesson.animation-timeline :scene="$scene ?? null" />
    </div>

    {{-- ── Icons tab ─────────────────────────────────────────────────────────────
         Its own Livewire component: the dock owns the geometry, the panel owns the library. Lazy: rendered only once
         it is on screen, else a 3D scene (which never shows it) downloaded every icon picture (~5 MB). --}}
    <div x-show="$store.view.bottomTab === 'icons'" x-cloak class="flex min-h-0 flex-1 flex-col overflow-hidden">
        {{-- "In this lesson" (bart, 2026-12-18): every picture of the lesson, by type, with the scenes it is in. Nothing is
             listed until the tab is on screen (lesson-assets.js). --}}
        <div x-show="$store.view.assetsView !== 'library'" class="flex min-h-0 flex-1 flex-col overflow-hidden">
            @if ($scene?->lesson_id)
                <livewire:wizard.lesson-assets :lesson-id="$scene->lesson_id" :key="'lesson-assets-'.$scene->lesson_id" />
            @endif
        </div>
        {{-- The picking library: where "Change picture" on a stage layer and the Sky/Terrain fills land, and what Browse
             library's "Pick from the full library" opens. A tile is placed or dragged straight onto the scene. --}}
        <div x-show="$store.view.assetsView === 'library'" x-cloak class="flex h-9 shrink-0 items-center px-3">
            <button type="button" class="btn btn-ghost btn-sm text-panel-link" x-on:click="$store.view.assetsView = 'lesson'" data-back-to-lesson-assets>
                <x-icons.chevron-left class="h-4 w-4" />{{ __('In this lesson') }}
            </button>
        </div>
        <div x-show="$store.view.assetsView === 'library' && !$store.view.stage25d" class="flex min-h-0 flex-1 flex-col overflow-hidden">
            <livewire:wizard.icon-panel :lesson-id="$scene?->lesson_id" lazy />
        </div>
        {{-- A stage25d scene draws from its own painted library, not from the icon sets. --}}
        <div x-show="$store.view.assetsView === 'library' && $store.view.stage25d" x-cloak x-data="stage25dAssets()" data-stage25d-assets
             x-on:stage25d-synced.window="sync()" x-on:scene-object-selected.window="fill = null; sync($event.detail?.id ?? null)" x-on:stage25d-replace.window="replace($event.detail?.kind, $event.detail?.fill)"
             class="flex min-h-0 flex-1 flex-col gap-2 px-3 pb-2 pt-1">
            <div class="flex flex-wrap items-center gap-1.5">
                <template x-for="k in kinds" :key="k">
                    <button type="button" class="btn btn-xs" :class="active === k ? 'btn-neutral' : 'btn-ghost'"
                            x-on:click="kind = k" x-text="labels[k] ?? k"></button>
                </template>
                <input type="search" x-model="query" placeholder="{{ __('Search') }}" aria-label="{{ __('Search') }}"
                       class="input input-xs ml-auto w-40" />
                <button type="button" class="btn btn-sm" x-on:click="newCharacter()" data-new-character>
                    <x-icons.user-plus class="h-4 w-4" />{{ __('New character') }}
                </button>
            </div>
            <div class="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] content-start gap-2 overflow-y-auto">
                {{-- One tile per picture, and one per series (a character's poses and facings), with its count. --}}
                <template x-for="t in shown" :key="t.id">
                    <div class="group relative">
                    <button type="button" draggable="true" class="relative flex w-full cursor-grab flex-col items-stretch gap-1 rounded-md p-1 text-left hover:bg-base-200 active:cursor-grabbing"
                            x-on:dragstart="$event.dataTransfer.setData('application/x-lp-stage25d', t.asset.id); $event.dataTransfer.effectAllowed = 'copy'"
                            x-on:click="pick(t)" :title="(selected === null ? @js(__('Add')) : @js(__('Replace'))) + ': ' + t.asset.label" :data-stage25d-tile="t.id">
                        <span class="relative flex h-16 items-center justify-center overflow-hidden rounded bg-base-200">
                            {{-- With something selected a click replaces it: a surprise unless the tile says so. --}}
                            <span x-show="selected !== null" x-cloak class="absolute inset-x-0 bottom-0 z-10 hidden bg-base-100/90 py-0.5 text-center text-xs font-medium text-base-content group-hover:block group-focus-within:block">{{ __('Replace') }}</span>
                            {{-- An animation (VFX) plays in its tile: the sheet steps frame by frame behind a one-frame window. --}}
                            <template x-if="t.asset.anim">
                                <span class="s25-sheet" data-stage25d-anim
                                      :style="`aspect-ratio: ${t.asset.anim.w} / ${t.asset.anim.h}; --cols: ${t.asset.anim.cols}; --rows: ${t.asset.anim.rows}; --row-s: ${t.asset.anim.cols / t.asset.anim.fps}s`">
                                    <img :src="t.asset.url" loading="lazy" alt="" draggable="false" />
                                </span>
                            </template>
                            <template x-if="!t.asset.anim">
                                <img :src="t.asset.thumb ?? t.asset.url" x-on:error="$el.src === new URL(t.asset.url, location.href).href || ($el.src = t.asset.url)" loading="lazy" alt="" draggable="false" class="max-h-full max-w-full object-contain" />
                            </template>
                        </span>
                        <span class="truncate text-xs text-panel-label" x-text="t.asset.label"></span>
                        <span x-show="t.count > 1" class="badge badge-sm badge-neutral absolute right-1.5 top-1.5" x-text="t.count" data-series-count></span>
                    </button>
                    {{-- A teacher's own character can go too, the same way. --}}
                    <button type="button" x-show="t.asset.character" x-cloak x-on:click="$wire.removeCharacter(Number(String(t.asset.id).slice(4)))"
                            data-tooltip="{{ __('Remove from My characters') }}" aria-label="{{ __('Remove from My characters') }}"
                            class="btn btn-xs btn-square btn-neutral absolute right-1.5 top-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"><x-icons.x-mark class="h-3.5 w-3.5" /></button>
                    {{-- A teacher's own cut-out can go; scenes that use it keep showing it. --}}
                    <button type="button" x-show="t.asset.cutout" x-cloak x-on:click="$wire.removeCutout(Number(String(t.asset.id).slice(4)))"
                            data-tooltip="{{ __('Remove from My cut-outs') }}" aria-label="{{ __('Remove from My cut-outs') }}"
                            class="btn btn-xs btn-square btn-neutral absolute right-1.5 top-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"><x-icons.x-mark class="h-3.5 w-3.5" /></button>
                    </div>
                </template>
            </div>
        </div>
    </div>

    {{-- ── Script tab ────────────────────────────────────────────────────────── --}}
    <div x-show="$store.view.bottomTab === 'script'" class="flex min-h-0 flex-1 flex-col overflow-hidden">

    {{-- EMPTY STATE — a scene with no narration is not a scene that cannot HAVE narration. Every
         kind can be narrated, voyage legs and map scenes included (the script is saved on the
         scene and read by the same TTS job), so offer the field instead of a dead sentence.
         Switched on Alpine's paras.length, not the server's, so the box appears the instant the
         teacher asks for it rather than after a round trip. --}}
    <div x-show="!paras.length" x-cloak
         class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
        <p class="max-w-sm text-prose leading-relaxed text-panel-hint">
            {{ __('No narration yet. Write a few lines here and they will be read aloud over this scene.') }}
        </p>
        <button type="button" x-on:click="addNarration()"
                class="h-8 flex items-center gap-1.5 rounded-lg border border-slate-600/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-primary hover:text-amber-200">
            <!-- <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"/>
            </svg> -->
            <svg width="21" height="20" class="h-4 w-4" viewBox="0 0 21 20" fill="none" stroke="currentColor" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 6H15M6 9H10.5M0.75 10.5093C0.75 12.1104 1.87341 13.504 3.45746 13.737C4.58596 13.9029 5.72724 14.0296 6.87985 14.1155C7.23004 14.1416 7.55017 14.3253 7.74496 14.6174L10.5 18.75L13.255 14.6175C13.4498 14.3253 13.7699 14.1417 14.1201 14.1156C15.2727 14.0296 16.414 13.903 17.5425 13.7371C19.1266 13.5042 20.25 12.1106 20.25 10.5095V4.49056C20.25 2.88946 19.1266 1.49583 17.5425 1.26293C15.244 0.925013 12.8926 0.75 10.5003 0.75C8.10776 0.75 5.75612 0.925044 3.45747 1.26302C1.87342 1.49593 0.75 2.88956 0.75 4.49064V10.5093Z" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>

            {{ __('Add narration') }}
        </button>
    </div>

    <div x-show="paras.length" x-cloak class="flex min-h-0 flex-1 flex-col overflow-hidden">
        {{-- Text or Voice tags (bart 12-19, like ElevenLabs' v4 editor). In Voice tags the words carry their audio
             tags, [softly] or [pause], shown as marks the narrator follows; Auto-tag adds them for you. The plain
             Text view is what the class reads in the subtitles. --}}
        <div class="flex h-10 shrink-0 items-center gap-2 border-b border-panel-hairline px-3" data-script-views>
            <div class="join" role="group" aria-label="{{ __('Script view') }}">
                <button type="button" class="btn btn-xs join-item" :class="tagMode ? 'btn-ghost' : 'btn-neutral'"
                        :aria-pressed="!tagMode" x-on:click="setTagMode(false)" data-script-view="text">{{ __('Text') }}</button>
                <button type="button" class="btn btn-xs join-item" :class="tagMode ? 'btn-neutral' : 'btn-ghost'"
                        :aria-pressed="tagMode" x-on:click="setTagMode(true)" data-script-view="tags">{{ __('Voice tags') }}</button>
            </div>
            <span x-show="tagMode && !tagsHeard" x-cloak class="min-w-0 truncate text-xs text-panel-hint" data-tags-not-heard
                  title="{{ __('Tags are followed by ElevenLabs voices. This lesson is read by another voice, which skips them.') }}">
                {{ __('This narrator skips tags') }}
            </span>
            <div x-show="tagMode" x-cloak class="ml-auto flex items-center gap-1.5">
                <button type="button" x-show="hasTags" x-on:click="removeTags()" :disabled="tagging !== null"
                        class="btn btn-ghost btn-xs" data-remove-tags>{{ __('Remove tags') }}</button>
                {{-- Auto-tag: the words stay exactly as written; only tags are added. Three amounts, as in ElevenLabs. --}}
                <div class="relative" x-data="floatingMenu()" x-on:click.outside="open = false" x-on:keydown.escape.stop="open = false">
                    <button type="button" x-on:click="toggle($el, 'end')" :disabled="tagging !== null"
                            class="flex h-7 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-content transition hover:brightness-110 disabled:opacity-40"
                            :aria-expanded="open" data-auto-tag>
                        <x-icons.sparkles x-show="tagging === null" class="h-3.5 w-3.5" />
                        <span x-show="tagging !== null" x-cloak class="loading loading-spinner loading-xs"></span>
                        <span x-text="tagging !== null ? @js(__('Tagging…')) : (hasTags ? @js(__('Re-tag')) : @js(__('Auto-tag')))"></span>
                    </button>
                    <ul x-show="open" x-cloak :style="style" class="menu fixed z-50 w-64 rounded-box border border-panel-border bg-base-200 p-1 text-xs" data-auto-tag-menu>
                        <li><button type="button" x-on:click="open = false; autoTag('light')" data-amount="light">
                            <span class="font-semibold">{{ __('Light') }}</span><span class="text-panel-hint">{{ __('a few, where the mood turns') }}</span></button></li>
                        <li><button type="button" x-on:click="open = false; autoTag('medium')" data-amount="medium">
                            <span class="font-semibold">{{ __('Medium') }}</span><span class="text-panel-hint">{{ __('every sentence or two') }}</span></button></li>
                        <li><button type="button" x-on:click="open = false; autoTag('rich')" data-amount="rich">
                            <span class="font-semibold">{{ __('Rich') }}</span><span class="text-panel-hint">{{ __('nearly every sentence, with pauses') }}</span></button></li>
                    </ul>
                </div>
            </div>
        </div>
        {{-- Per-paragraph editable boxes, Alpine-managed (paras[]). wire:ignore so the 3s wire:poll
             morph can't reset the contenteditable text mid-edit; Alpine still updates timecodes /
             active state, and a scene change re-renders the whole component via wire:key.
             focusout saves; if focus left the panel entirely it also closes the script toolbar. --}}
        <div wire:ignore class="min-h-0 flex-1 overflow-y-auto px-3 py-2.5" x-on:focusout="onFocusOut($event)">
            <div class="space-y-3">
                <template x-for="(p, i) in paras" :key="p.id">
                    <div class="flex gap-3">
                        {{-- Timecode seeks; the paragraph is editable in place. --}}
                        <button type="button" x-on:click="seek(i)"
                                class="-mt-1.5 h-8 w-9 shrink-0 cursor-pointer text-right font-mono text-2xs tabular-nums text-panel-hint transition hover:text-primary"
                                x-text="fmt(starts[i] ?? 0)"></button>
                        {{-- contenteditable paragraph. white-space:pre-wrap keeps soft newlines (single
                             Enter). Double Enter splits into a new box; Backspace at start merges up.
                             x-init seeds the text once (Alpine won't clobber it on later renders). --}}
                        <p data-line contenteditable="true" spellcheck="false"
                           x-init="_paint($el, p.text)"
                           x-on:input="onInput(i, $event)"
                           x-on:keydown="onKeydown($event, i)"
                           x-on:paste="onPaste($event, i)"
                           x-on:focus="active = i; focusedPara = i"
                           x-on:blur="_paint($event.target, paras[i]?.text ?? $event.target.textContent)"
                           x-on:keydown.escape.stop.prevent="$event.target.blur()"
                           :class="{
                               'text-amber-100': active === i,
                               'text-slate-300': active !== i,
                               'border-l-2 border-primary/60 pl-2': p.dirty,
                           }"
                           class="min-h-[1.6em] min-w-0 flex-1 cursor-text whitespace-pre-wrap rounded font-serif text-[15px] leading-relaxed transition hover:bg-white/5 focus:bg-white/10 focus:outline-none focus:ring-1 focus:ring-primary/40"></p>
                    </div>
                </template>
            </div>
        </div>

        {{-- Script editing toolbar — shown while a paragraph is focused. Regenerate rewrites the
             focused paragraph from a short prompt; Summarize to list drops an on-slide bullet card.
             Cancelling mousedown keeps the paragraph's focus (and focusedPara) alive through a click
             on a BUTTON. It must not be cancelled over the toolbar's own prompt field, because the
             default action being cancelled IS the focus: the field could never be clicked into, and
             everything the teacher typed went into the narration behind it instead. --}}
        <div x-show="focusedPara !== null" x-cloak
             class="flex shrink-0 flex-wrap items-center gap-2 border-t border-slate-700/60 bg-base-200/40 px-3"
             x-on:mousedown="$event.target.closest('input, textarea, [contenteditable]') || $event.preventDefault()">
            <span class="text-2xs font-semibold uppercase tracking-widest text-panel-hint">{{ __('Paragraph') }}</span>
            {{-- Add a tag where the caret is (Voice tags view). The caret is remembered on mousedown, while the
                 paragraph still has focus; the own-tag field then takes it. --}}
            <div x-show="tagMode" x-cloak class="relative" x-data="floatingMenu()" x-on:click.outside="open = false" x-on:keydown.escape.stop="open = false" data-add-tag>
                <button type="button" x-on:mousedown="rememberCaret()" x-on:click="toggle($el, 'start')" :aria-expanded="open"
                        class="flex items-center gap-1 rounded-md border border-slate-600/70 px-2 py-1 text-2xs text-slate-200 transition hover:border-primary hover:text-amber-200">
                    <x-icons.plus class="h-3.5 w-3.5" />{{ __('Add tag') }}
                </button>
                <div x-show="open" x-cloak :style="style" class="fixed z-50 w-80 rounded-box border border-panel-border bg-base-200 p-2 text-xs" data-add-tag-menu>
                    <template x-for="g in tagGroups" :key="g.label">
                        <div class="mb-1.5">
                            <p class="mb-1 text-2xs font-semibold uppercase tracking-widest text-panel-hint" x-text="g.label"></p>
                            <div class="flex flex-wrap gap-1">
                                <template x-for="t in g.tags" :key="t">
                                    <button type="button" class="lp-voice-tag cursor-pointer" x-on:click="open = false; insertTag(t)" x-text="'[' + t + ']'" :data-tag="t"></button>
                                </template>
                            </div>
                        </div>
                    </template>
                    <form class="mt-2 flex gap-1" x-on:submit.prevent="if (ownTag.trim()) { open = false; insertTag(ownTag); ownTag = '' }">
                        <input type="text" x-model="ownTag" maxlength="40" placeholder="{{ __('Your own, e.g. with quiet pride') }}"
                               aria-label="{{ __('Your own tag') }}" class="input input-xs min-w-0 flex-1" data-own-tag />
                        <button type="submit" class="btn btn-xs btn-neutral">{{ __('Add') }}</button>
                    </form>
                </div>
            </div>
            {{-- Regenerate with a prompt (inline expanding input). --}}
            <div class="flex items-center gap-1" x-show="!promptOpen">
                <button type="button" x-on:click="openPrompt()"
                        class="flex items-center gap-1 rounded-md border border-slate-600/70 px-2 py-1 text-2xs text-slate-200 transition hover:border-primary hover:text-amber-200 disabled:opacity-40"
                        :disabled="regenPara"
                        title="{{ __('Rewrite this paragraph from a prompt') }}">
                    <svg x-show="!regenPara" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="h-3.5 w-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>
                    <svg x-show="regenPara" x-cloak class="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/></svg>
                    {{-- "Regenerate" read as "make the audio again" and teachers avoided it for fear
                         of losing the words they had just written. It rewrites TEXT; it says so. --}}
                    <span x-text="regenPara ? @js(__('rewriting…')) : @js(__('Rewrite text'))"></span>
                    <x-ui.elapsed when="regenPara" class="opacity-70" />
                </button>
            </div>
            <div class="flex min-w-0 flex-1 items-center gap-1" x-show="promptOpen" x-cloak>
                <input type="text" x-ref="prompt" x-model="promptText"
                       x-on:keydown.enter.stop.prevent="submitPrompt()"
                       x-on:keydown.escape.stop.prevent="closePrompt()"
                       placeholder="{{ __('e.g. make it shorter and more dramatic') }}"
                       class="min-w-0 flex-1 rounded-md border border-slate-600/70 bg-base-300 px-2 py-1 text-xs text-slate-100 placeholder:text-panel-hint focus:border-primary focus:outline-none" />
                <button type="button" x-on:click="submitPrompt()" :disabled="regenPara"
                        class="rounded-md bg-primary px-2 py-1 text-2xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-40">{{ __('Rewrite') }}</button>
                <button type="button" x-on:click="closePrompt()"
                        class="rounded-md px-1.5 py-1 text-2xs text-panel-hint hover:text-slate-200">✕</button>
            </div>
            {{-- Summarize the whole scene to an on-slide bullet list. --}}
            <button type="button" x-on:click="summarizeToList()" :disabled="summarizing"
                    class="flex items-center gap-1 rounded-md border border-slate-600/70 px-2 py-1 text-2xs text-slate-200 transition hover:border-primary hover:text-amber-200 disabled:opacity-40"
                    title="{{ __('Summarize the narration into a bullet list on the slide') }}">
                <svg x-show="!summarizing" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="h-3.5 w-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/></svg>
                <svg x-show="summarizing" x-cloak class="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/></svg>
                <span x-text="summarizing ? @js(__('summarizing…')) : @js(__('Summarize to list'))"></span>
                <x-ui.elapsed when="summarizing" class="opacity-70" />
            </button>
        </div>

        {{-- Play bar — the real WaveSurfer waveform, compact.
             Three states, and the control SAYS which one it is:
               · no audio yet     → a labelled "Narrate" button, because a dead play button left
                                    teachers with no way at all to get narration made;
               · text edited      → "Re-narrate" (the audio no longer matches the words);
               · audio up to date → the round Play/Pause. --}}
        <div class="flex shrink-0 items-center gap-2.5 border-t border-slate-700/60 bg-base-200/60 px-3 py-1.5">
            <button type="button" x-show="!hasAudio || dirty" x-on:click="renarrate()" :disabled="regenerating"
                    class="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-2xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-40"
                    :title="hasAudio ? @js(__('Re-narrate the edited audio')) : @js(__('Record the narration for this scene'))">
                <svg x-show="regenerating" x-cloak class="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/></svg>
                {{-- Microphone: this makes a recording, it does not touch the words. --}}
                <svg x-show="!regenerating" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="h-3.5 w-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"/></svg>
                {{-- While it records: a light line about the narrator getting ready (Bart 11-26, "like the Sims"),
                     and a countdown from what recordings like this have taken (NarrationEta). --}}
                <span x-text="regenerating ? narrateLine : (hasAudio ? @js(__('Re-narrate')) : @js(__('Narrate')))" data-narrate-label></span>
                <span x-show="regenerating && etaLeft !== null" x-cloak class="tabular-nums opacity-70" x-text="etaLabel" data-narrate-eta></span>
            </button>

            <button type="button" x-show="hasAudio && !dirty" x-on:click="toggle()" :disabled="!tl"
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-slate-950 transition hover:brightness-110 disabled:opacity-40"
                    :title="playing ? @js(__('Pause')) : @js(__('Play'))"
                    aria-label="{{ __('Play narration') }}">
                <svg x-show="!playing" viewBox="0 0 24 24" fill="currentColor" class="h-3.5 w-3.5"><path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 0 1 0 1.971l-11.54 6.347a1.125 1.125 0 0 1-1.667-.985V5.653Z"/></svg>
                <svg x-show="playing" x-cloak viewBox="0 0 24 24" fill="currentColor" class="h-3.5 w-3.5"><path d="M6.75 5.25h3v13.5h-3zM14.25 5.25h3v13.5h-3z"/></svg>
            </button>

            {{-- The timeline's narration clip, drawn the same way as on its lane: one clip, one waveform, one
                 play/pause for both tabs (Bart 11-27). Pressing it moves the timeline's playhead. --}}
            <div x-ref="waveform" x-show="hasAudio" data-script-wave
                 x-on:pointerdown="seekWave($event)"
                 class="relative h-7 min-w-0 flex-1 cursor-pointer overflow-hidden rounded-[3px] transition-opacity"
                 style="background: var(--color-timeline-bar-group)"
                 :class="dirty && 'pointer-events-none opacity-40'">
                <svg x-show="wave.path" class="pointer-events-none absolute inset-0 h-full w-full text-panel-value/70" preserveAspectRatio="none"
                     :view-box.camel="`0 0 ${wave.buckets || 1} 100`" aria-hidden="true">
                    <path :d="wave.path" stroke="currentColor" stroke-width="0.6" fill="none" vector-effect="non-scaling-stroke"/>
                </svg>
                <div class="pointer-events-none absolute inset-y-0 w-px" data-script-wave-playhead
                     :style="`left: ${progress * 100}%; background: var(--color-timeline-mark)`"></div>
            </div>
            <span x-show="!hasAudio && !regenerating" class="min-w-0 flex-1 truncate text-2xs text-panel-hint">
                {{ __('No narration yet') }}
            </span>
            <span class="shrink-0 font-mono text-2xs tabular-nums text-panel-hint"
                  x-text="regenerating ? @js(__('recording…')) : (hasAudio ? (fmt(t) + ' / ' + fmt(dur)) : '–:––')"></span>
        </div>
    </div>
    </div>{{-- /Script tab --}}
    </div>{{-- /.lp-panel-content --}}
</div>

@once
    @push('scripts')
    <script>
        const SCRIPT_DEF_H = 240;   // px — the dock's default height
        const SHELL_GAP_HALF = 4;   // half of --editor-gap: the stage stops this far above the dock's box
        const SCRIPT_MIN_H = 160;   // px — tabs, the timeline's transport and a row stay usable
        const STAGE_MIN_H = 200;    // px — the stage above never gets less than this
        const TOP_BAR_H = 64;       // px — the wizard's top bar
        const SCRIPT_H_KEY = 'wizard.dock.h';   // the teacher's chosen height, across scenes and reloads
        // The tallest the dock may be on this window: whatever leaves the stage its minimum.
        const dockMaxH = () => Math.max(SCRIPT_MIN_H, (window.innerHeight || 800) - TOP_BAR_H - STAGE_MIN_H);
        const clampDockH = (h) => Math.round(Math.min(dockMaxH(), Math.max(SCRIPT_MIN_H, h)));
        const savedDockH = () => {
            let h = NaN;
            try { h = parseFloat(localStorage.getItem(SCRIPT_H_KEY)); } catch (_) {}
            return clampDockH(Number.isFinite(h) ? h : SCRIPT_DEF_H);
        };
        // Narration is a queued job. If the worker never runs, or dies without writing a status,
        // nothing comes back to switch the waiting state off — so give up out loud after this.
        const NARRATE_GIVE_UP_MS = 180_000;
        // What the narrator is up to while the recording is made, one line every few seconds.
        const NARRATE_LINES = @js([
            __('Getting the narrator a hot tea…'),
            __('Warming up…'),
            __('Breathwork…'),
            __('Gathering the papers…'),
            __('Practising the voice lines…'),
            __('Clearing the throat…'),
            __('Finding the right page…'),
            __('Testing the microphone…'),
        ]);
        const NARRATE_ALMOST = @js(__('Almost there…'));
        // ElevenLabs audio tags, as App\\Services\\Support\\VoiceTags reads them: a short direction in square
        // brackets with a letter in it, not a markdown link. Keep the two in step.
        const VOICE_TAG = String.raw`\[(?=[^\]\n]*\p{L})[^\[\]\n]{1,60}\](?!\()`;
        const voiceTagRe = () => new RegExp(VOICE_TAG, 'gu');
        /** The words without their tags, spaced as if the tags were never typed (VoiceTags::strip). */
        const stripVoiceTags = (text) => {
            let m = String(text || '').replace(new RegExp('[ \\t\\u00a0]*' + VOICE_TAG + '[ \\t\\u00a0]*', 'gu'), '\x01').replace(/\x01+/g, '\x01');
            m = m.replace(/(^|\n)\x01|\x01(?=\n|$)/g, '$1').replace(/\x01(?=[,.;:!?…)»”’])/g, '');
            return m.replace(/\x01/g, ' ');
        };
        const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        // The tags a narrator most often wants, in the Add tag menu. Any other short direction can be typed.
        const VOICE_TAG_GROUPS = [
            { label: @js(__('Delivery')), tags: ['softly', 'quietly', 'whispers', 'warmly', 'gravely', 'with awe'] },
            { label: @js(__('Mood')), tags: ['curious', 'excited', 'tense', 'sadly', 'thoughtful', 'hopeful', 'ominous'] },
            { label: @js(__('Pace')), tags: ['slowly', 'rushed', 'pause', 'long pause'] },
            { label: @js(__('Breath')), tags: ['sighs', 'inhales deeply', 'gasps'] },
        ];
        const TAG_VIEW_KEY = 'wizard.script.tags';
        // A small menu that opens above or below its button in the viewport: the dock clips anything that
        // leaves it, and a fixed box is not clipped by an ancestor's overflow.
        window.floatingMenu = window.floatingMenu || function () {
            return {
                open: false,
                style: '',
                toggle(btn, align) {
                    if (this.open) { this.open = false; return; }
                    const r = btn.getBoundingClientRect();
                    const vh = window.innerHeight || 800;
                    const up = r.top > vh - r.bottom;   // open toward the side with more room
                    const x = align === 'end' ? `right:${Math.max(4, window.innerWidth - r.right)}px` : `left:${Math.max(4, r.left)}px`;
                    const y = up ? `bottom:${vh - r.top + 4}px` : `top:${r.bottom + 4}px`;
                    this.style = `${x};${y};max-height:${Math.max(160, (up ? r.top : vh - r.bottom) - 12)}px;overflow-y:auto`;
                    this.open = true;
                },
            };
        };
        window.scriptEditor = window.scriptEditor || function (url, paragraphs, sceneId, narrating, audioStale, voiceParagraphs, tagsHeard) {
            return {
                // Voice tags view: the boxes hold the words WITH their audio tags; Text view: the words alone.
                tagMode: (() => { try { return localStorage.getItem(TAG_VIEW_KEY) === '1'; } catch (_) { return false; } })(),
                tagsHeard: tagsHeard !== false,
                // The tagged text of each paragraph as last saved, so the Text view can hand them back.
                _voiceParas: Array.isArray(voiceParagraphs) ? voiceParagraphs.slice() : [],
                tagging: null,
                tagGroups: VOICE_TAG_GROUPS,
                ownTag: '',
                _tagAt: null,
                sceneId: sceneId ?? null,
                // Where the voice is on its own clock, and how long the clip is: both read from the timeline.
                t: 0,
                dur: 0,
                active: 0,
                _tlEffect: null,
                // One entry per PARAGRAPH: { id, text, dirty }. Seeded from the server; edits
                // (type / split / merge / paste) mutate this array and the DOM boxes track it.
                paras: [],
                starts: [],
                _pid: 0,
                _seed: Array.isArray(paragraphs) ? paragraphs : [],
                // Script-editing toolbar (shown while a paragraph is focused).
                focusedPara: null,
                promptOpen: false,
                promptText: '',
                regenPara: false,
                summarizing: false,
                // The teacher's last height, re-clamped to THIS window so a height chosen on a tall
                // screen cannot squeeze the stage on a short one. A scene change rebuilds this
                // component, which is why it lives in localStorage and not here.
                panelH: savedDockH(),
                dragging: false,
                _startY: 0,
                _startH: 0,
                // Does this scene have a recording at all? Drives Narrate vs Play — a scene that has
                // never been narrated used to show a disabled play button and nothing else.
                hasAudio: !!url,
                // Edited-since-narration state: the audio is stale until re-narrated. Both of these
                // are seeded from the server so a rebuilt panel comes back still waiting: while a
                // recording is being made the words on the scene are, by definition, not the words
                // in the recording.
                dirty: !!narrating || !!audioStale,
                // The server said the recording does not match the stored words. Stays until a new
                // recording comes back (or the server says the words are the same after all).
                audioStale: !!audioStale,
                _autosaveTimer: null,
                dirtyLines: [],
                regenerating: !!narrating,
                _narrateTimer: null,
                _narrateWatch: null,
                // The countdown: seconds left as the server last said, ticked down between answers.
                etaLeft: null,
                narrateLine: NARRATE_LINES[0],
                _narrateTick: null,
                _ro: null,
                _lastSaved: '',
                _savedBefore: '',
                _unwatchAudio: null,

                // The panel's own root element. $el is NOT it: Alpine binds $el to the element the
                // expression sits on, so inside a handler on a paragraph it is that paragraph and
                // inside one on the toolbar it is that button. Anything asking "is this node mine?"
                // or "where are my boxes?" has to ask the root, which only init() can see.
                _root: null,

                async init() {
                    this._root = this.$el;
                    // Mounted while a recording is being made (a fresh panel after a morph, or a
                    // reload mid-job): keep waiting, and keep the give-up timer that goes with it.
                    if (this.regenerating) { this._armGiveUpTimer(); this._watchNarration(); }
                    // The status lines and the countdown run exactly as long as the wait does, however it ends.
                    this.$watch('regenerating', (on) => this._narrateTicker(on));
                    this._narrateTicker(this.regenerating);
                    this.paras = this._seed.map((p, i) => ({ id: this._pid++, text: (this.tagMode ? this._voiceParas[i] : null) || p.text || '', dirty: false }));
                    this.starts = this._seed.map((p) => p.start || 0);   // server timecodes until audio loads
                    this.$nextTick(() => { this.reserveSpace(); this._lastSaved = this._currentScriptText(); });
                    // An edit is saved a moment after the typing stops, not only when the box loses focus.
                    // A paste followed by a reload, or a panel rebuilt while the caret was still in a box,
                    // lost the words: the scene came back with its old script (Bart 11-27, a duplicate).
                    this.$watch('paras', () => this._queueSave());
                    this._onPageHide = () => this._flushSave();
                    window.addEventListener('pagehide', this._onPageHide);
                    // The timeline's narration lane says when its clip no longer matches the words.
                    this.$watch('dirty', () => this._tellStale());
                    this.$nextTick(() => this._tellStale());
                    // Keep the reserved bottom space in sync with the panel's real height + its
                    // shown/hidden state, so the stage always sits ABOVE the script panel.
                    this._ro = new ResizeObserver(() => this.reserveSpace());
                    this._ro.observe(this.$el);
                    this.$watch('$store.view.script', () => this.$nextTick(() => this.reserveSpace()));
                    // A re-narrate flips the scene status; the wizard's status poll re-fires
                    // scene:load with the fresh audio URL. Reload the waveform only when WE
                    // asked for it (regenerating) and it's this scene.
                    this._unwatchAudio = window.Livewire.on('scene:load', (e) => {
                        const p = Array.isArray(e) ? e[0]?.payload : e?.payload;
                        if (!p || !this.regenerating || p.sceneId !== this.sceneId) return;
                        // 'generating' is the server ACCEPTING the request, not answering it: it
                        // re-fires scene:load the moment it queues the job, and the payload still
                        // carries the OLD recording. Taking that as the answer cleared the whole
                        // narrating state within 200ms and put the panel back to "this audio matches
                        // your words" while the words were the edited ones and the audio was not.
                        if (p.status === 'generating') return;
                        // Same trap one step earlier: pressing Re-narrate saves the edit first, and
                        // that save answers with a scene:load of its own carrying the audio we are
                        // replacing. audioFresh is the server saying the recording matches the words
                        // on the scene, which only the finished job can make true.
                        if (p.audioUrl && p.audioFresh) { this.reloadAudio(p.audioUrl, p.audioAlignment); return; }
                        // The narrator could not record it (no TTS service, a bad voice, a refusal).
                        // Say so and give the button back — this used to spin for ever.
                        if (p.status === 'failed') this.narrationFailed(p.errorMessage);
                    });
                    // Only punctuation or spacing changed: the recording still says these words, nothing to re-narrate.
                    this._unwatchFresh = window.Livewire.on('scene:audio-still-fresh', (e) => {
                        const p = Array.isArray(e) ? e[0] : e;
                        if (p && p.sceneId === this.sceneId && !this.regenerating && this.hasAudio) { this.audioStale = false; this._clearDirty(); }
                    });
                    // Regenerate-paragraph result: the server rewrites one paragraph and hands it back.
                    this._unwatchPara = window.Livewire.on('scene:paragraph-result', (e) => {
                        const p = Array.isArray(e) ? e[0] : e;
                        if (p && p.sceneId === this.sceneId && this.regenPara) this.applyParagraph(p.text);
                    });
                    // Summarize-to-list finished (or failed) — drop the spinner.
                    this._unwatchSummary = window.Livewire.on('scene:summarize-done', (e) => {
                        const p = Array.isArray(e) ? e[0] : e;
                        if (p && p.sceneId === this.sceneId) this.summarizing = false;
                    });
                    // The server refused the save (the lesson's script-editing allowance is spent).
                    // We had already written the text down as saved, so the next attempt — including
                    // the one Re-narrate makes — was skipped as "no change" and the scene would have
                    // been spoken from the words the teacher no longer has on screen.
                    this._unwatchRejected = window.Livewire.on('scene:script-rejected', (e) => {
                        const p = Array.isArray(e) ? e[0] : e;
                        if (!p || p.sceneId !== this.sceneId) return;
                        this._lastSaved = this._savedBefore;
                    });

                    this.$nextTick(() => this._followTimeline());
                },

                /**
                 * The Timeline tab's component, which owns the scene's narration clip: its audio, its waveform and
                 * its play/pause. The Script tab is a second view of that one clip (Bart 11-27: "these 2 should look
                 * and feel together"), so Space, the timeline's play button and this one are the same switch.
                 */
                get tl() {
                    const el = this._root?.querySelector('[data-timeline-config]');
                    const d = el && window.Alpine?.$data(el);
                    return d && 'narrationStart' in d ? d : null;
                },
                get playing() { return !!this.tl?.playing; },
                get wave() { const tl = this.tl; return { path: tl?.wavePath || '', buckets: tl?.waveBuckets || 0 }; },
                /** 0..1 along the clip, for the playhead on this bar. */
                get progress() { return this.dur > 0 ? Math.min(1, Math.max(0, this.t / this.dur)) : 0; },

                /** Follow the timeline's clock: the time label, the paragraph timecodes and the lit paragraph. */
                _followTimeline(tries = 0) {
                    if (!this.tl) { if (tries < 20) requestAnimationFrame(() => this._followTimeline(tries + 1)); return; }
                    this._tlEffect = window.Alpine.effect(() => {
                        const tl = this.tl;
                        if (!tl) return;
                        const length = tl.narrationLength || 0;
                        if (length !== this.dur) { this.dur = length; this.recomputeStarts(); }
                        this.t = Math.max(0, Math.min(length || Infinity, tl.time - tl.narrationStart));
                        if (tl.playing) this.syncActive();
                    });
                },

                // Pull each box's live text back into paras, then serialise: soft newlines (single
                // \n) stay inside a paragraph; paragraphs join with \n\n so the model — and TTS —
                // treat each as its own topic.
                _boxes() { return [...(this._root ?? this.$el).querySelectorAll('[data-line]')]; },
                _syncFromDom() {
                    this._boxes().forEach((el, i) => { if (this.paras[i]) this.paras[i].text = el.textContent; });
                },
                _currentScriptText() {
                    this._syncFromDom();
                    return this.paras
                        // Collapse any internal blank line to a single soft newline so a paragraph
                        // box never serialises as \n\n (which would reload as two paragraphs).
                        // A space typed next to a tag mark (or at a box's end) comes out of the browser as a
                        // no-break space: in a script it is an ordinary one.
                        .map((p) => (p.text || '').replace(/\u00a0/g, ' ').replace(/[ \t]+$/gm, '').replace(/\n{2,}/g, '\n').trim())
                        .filter(Boolean)
                        .join('\n\n');
                },
                saveScript() {
                    const text = this._currentScriptText();
                    // Never persist an empty script: deleting all narration isn't an inline edit,
                    // and the server refuses it too (updateSceneScript returns early on empty).
                    if (!text) {
                        // A focusout can also fire mid-teardown (a scene switch rebuilds this
                        // component) when the boxes are already gone. Nothing was emptied then, so
                        // there is nothing to say and nothing to put back.
                        if (!this._boxes().length) return;
                        // The teacher emptied the box by hand. The panel used to keep showing that
                        // empty box, so the narration looked deleted while the words were still in
                        // the database and still read aloud to students.
                        this._refuseEdit(@js(__('Narration cannot be emptied here, so the previous words are back. Delete the scene instead.')));

                        return;
                    }
                    if (text === this._lastSaved) return;   // no change → no round-trip
                    this._savedBefore = this._lastSaved;    // to fall back on if the server refuses
                    this._lastSaved = text;
                    // The stored words now differ from the recording: stale until a new one comes back, or the
                    // server answers that only punctuation changed (scene:audio-still-fresh). Kept apart from
                    // _lastSaved, or an autosave followed by an undo made the old voice look current.
                    if (this.hasAudio) this.audioStale = true;
                    // sceneId: the words land on THIS panel's scene, even after the editor moved to another one.
                    if (this.tagMode) this._voiceParas = text.split('\n\n');
                    try { window.Livewire.dispatch('scene:update-script', { text, sceneId: this.sceneId, tagged: this.tagMode }); } catch (_) {}
                },

                /** Put the stored words back on screen and say why the edit did not land. */
                _refuseEdit(message) {
                    this._reseed(this._lastSaved);
                    try { window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'warning', message } })); } catch (_) {}
                },

                /** Rebuild the boxes from a stored script, so the panel shows what is really saved. */
                _reseed(text) {
                    const chunks = String(text || '').split(/\n{2,}/).map((t) => t.trim()).filter(Boolean);
                    this.paras = chunks.map((t) => ({ id: this._pid++, text: t, dirty: false }));
                    this._lastSaved = chunks.join('\n\n');
                    // Nothing is unsaved any more — unless a recording is still being made, which
                    // keeps the audio out of date whatever the boxes say.
                    this.dirty = this.regenerating || this.audioStale;
                    this.recomputeStarts();
                    // Fresh ids mean x-for builds new boxes and x-init seeds them, but write the
                    // text in as well: a reused node never re-runs x-init and would keep the old
                    // characters on screen.
                    this.$nextTick(() => this._boxes().forEach((el, i) => { this._paint(el, this.paras[i]?.text ?? ''); }));
                },

                destroy() {
                    // Torn down with words still waiting (a scene switch, a duplicate): they go to THIS
                    // panel's scene, which the server now accepts even when another scene is open.
                    this._flushSave();
                    window.removeEventListener('pagehide', this._onPageHide);
                    clearTimeout(this._narrateTimer);
                    clearInterval(this._narrateWatch);
                    clearInterval(this._narrateTick);
                    if (this._tlEffect) { try { window.Alpine.release(this._tlEffect); } catch (_) {} }
                    if (this._ro) this._ro.disconnect();
                    if (this._unwatchAudio) { try { this._unwatchAudio(); } catch (_) {} }
                    if (this._unwatchFresh) { try { this._unwatchFresh(); } catch (_) {} }
                    if (this._unwatchPara) { try { this._unwatchPara(); } catch (_) {} }
                    if (this._unwatchSummary) { try { this._unwatchSummary(); } catch (_) {} }
                    if (this._unwatchRejected) { try { this._unwatchRejected(); } catch (_) {} }
                    document.getElementById('lesson-canvas-root')?.style.setProperty('--work-bottom', '0px');
                    document.documentElement.style.setProperty('--work-bottom', '0px');
                },

                // Start narrating a scene that has none: open one empty box and put the caret in
                // it. Nothing is saved until there are words — saveScript refuses an empty script,
                // so clicking this and walking away leaves the scene exactly as it was.
                addNarration() {
                    if (this.paras.length) { this._focusPara(0, 0); return }
                    this.paras.push({ id: this._pid++, text: '', dirty: false })
                    this.starts = [0]
                    this.$nextTick(() => this._focusPara(0, 0))
                },

                // ── Paragraph editing (single Enter = soft newline, double Enter = new paragraph) ──
                recomputeStarts() {
                    const total = Math.max(1, this.paras.reduce((n, p) => n + (p.text || '').length + 2, 0));
                    let at = 0;
                    this.starts = this.paras.map((p) => {
                        const s = (at / total) * (this.dur || 0);
                        at += (p.text || '').length + 2;   // + the "\n\n" join
                        return s;
                    });
                },
                onInput(i, e) {
                    const el = this._boxes()[i];
                    if (el && this.paras[i]) this.paras[i].text = el.textContent;
                    // A bracket typed or deleted makes or breaks a tag: paint it now, keeping the caret where it was.
                    if (el && this.tagMode && !(e && e.isComposing) && el.innerHTML !== this._tagHtml(el.textContent)) {
                        const at = this._caretOffset(el);
                        this._paint(el, el.textContent);
                        this._setCaret(el, at);
                    }
                    this.markDirty(i);
                },

                // ── Voice tags ([softly], [pause]: how the narrator says it, never read out) ──
                get hasTags() { return this.paras.some((p) => voiceTagRe().test(p.text || '')); },
                _tagHtml(text) {
                    const t = String(text ?? '');
                    let html = '', at = 0;
                    for (const m of t.matchAll(voiceTagRe())) {
                        html += escHtml(t.slice(at, m.index)) + '<span class="lp-voice-tag">' + escHtml(m[0]) + '</span>';
                        at = m.index + m[0].length;
                    }
                    return html + escHtml(t.slice(at));
                },
                /** Write a paragraph into its box: tags drawn as marks in the Voice tags view, plain text otherwise. */
                _paint(el, text) {
                    if (!el) return;
                    if (this.tagMode && voiceTagRe().test(text || '')) el.innerHTML = this._tagHtml(text);
                    else el.textContent = text ?? '';
                },
                /** Switch views. Whatever is waiting is saved first, in the view it was typed in. */
                setTagMode(on) {
                    on = !!on;
                    if (on === this.tagMode) return;
                    this._flushSave();
                    const plain = this.paras.map((p) => (this.tagMode ? stripVoiceTags(p.text || '') : (p.text || '')).trim());
                    this.tagMode = on;
                    try { localStorage.setItem(TAG_VIEW_KEY, on ? '1' : '0'); } catch (_) {}
                    const keepFresh = !this.dirty;
                    this._reseed((on ? this._mergeVoice(plain) : plain).join('\n\n'));
                    if (keepFresh) this.dirty = this.regenerating || this.audioStale;
                },
                /** Each plain paragraph with its saved tags, if its words have not changed since (VoiceTags::merge). */
                _mergeVoice(plain) {
                    const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim();
                    const keys = this._voiceParas.map((t) => norm(stripVoiceTags(t)));
                    let j = 0;
                    return plain.map((p) => {
                        const k = keys.indexOf(norm(p), j);
                        if (k === -1) return p;
                        j = k + 1;
                        return this._voiceParas[k];
                    });
                },
                /** Put the whole script back with new tags (Auto-tag, Remove tags), and save it like an edit. */
                _replaceTagged(text) {
                    const before = this._lastSaved;
                    this._reseed(text);
                    this._lastSaved = before;
                    this.paras.forEach((p) => { p.dirty = true; });
                    this.dirty = true;
                    // saveScript reads the boxes, and _reseed writes them on the next tick: save after that,
                    // or the old words are read back and nothing changes.
                    this.$nextTick(() => this.saveScript());
                },
                async autoTag(amount) {
                    if (this.tagging !== null || this.sceneId == null) return;
                    this._flushSave();
                    const text = this._currentScriptText();
                    if (!text) return;
                    this.tagging = amount;
                    let res = null;
                    try { res = await this.$wire.autoTagScript(this.sceneId, text, amount); } catch (_) {}
                    this.tagging = null;
                    if (res && res.text) { this._replaceTagged(res.text); return; }
                    const message = (res && res.error) || @js(__('Auto-tag did not work this time. Please try again.'));
                    try { window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'warning', message } })); } catch (_) {}
                },
                removeTags() {
                    this._flushSave();
                    this._replaceTagged(this.paras.map((p) => stripVoiceTags(p.text || '').trim()).filter(Boolean).join('\n\n'));
                },
                /** Where Add tag will put the tag: read while the paragraph still has the caret. */
                rememberCaret() {
                    const i = this.focusedPara;
                    const el = i !== null ? this._boxes()[i] : null;
                    this._tagAt = el ? { i, offset: this._hasSelection() ? this._selectionRange(el).start : this._caretOffset(el) } : null;
                },
                insertTag(tag) {
                    tag = String(tag || '').replace(/[\[\]\n]/g, '').trim().slice(0, 60);
                    const at = this._tagAt ?? (this.focusedPara !== null ? { i: this.focusedPara, offset: 0 } : null);
                    const el = at ? this._boxes()[at.i] : null;
                    if (!tag || !el || !this.paras[at.i]) return;
                    const text = el.textContent;
                    const offset = Math.min(at.offset, text.length);
                    const head = text.slice(0, offset);
                    const tail = text.slice(offset);
                    const mark = (head && !/\s$/.test(head) ? ' ' : '') + '[' + tag + ']' + (tail && !/^\s/.test(tail) ? ' ' : '');
                    const next = head + mark + tail;
                    this.paras[at.i].text = next;
                    this._paint(el, next);
                    this._tagAt = null;
                    this.markDirty(at.i);
                    this._queueSave();
                    this.$nextTick(() => this._focusPara(at.i, (head + mark).length));
                },
                onKeydown(e, i) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const el = e.target;
                        // Enter = start a NEW paragraph block and focus it. Shift+Enter = a soft
                        // newline within the current paragraph (same TTS topic).
                        if (e.shiftKey) { this._insertText('\n'); this.onInput(i); return; }
                        this.splitPara(i, el);
                        return;
                    }
                    // Backspace at a block's start (incl. an empty block) merges it into the previous
                    // one — the way to delete an empty paragraph you just created.
                    if (e.key === 'Backspace' && i > 0 && !this._hasSelection() && this._caretOffset(e.target) === 0) {
                        e.preventDefault();
                        this.mergeUp(i, e.target);
                    }
                },
                splitPara(i, el) {
                    const caret = this._caretOffset(el);
                    const text = el.textContent;
                    const before = text.slice(0, caret).replace(/\n+$/, '');   // drop the soft newline that triggered the split
                    const after = text.slice(caret);
                    this.paras[i].text = before;
                    this.paras[i].dirty = true;
                    this._paint(el, before);                                    // x-init won't re-run, so sync the DOM
                    this.paras.splice(i + 1, 0, { id: this._pid++, text: after, dirty: true });
                    this.dirty = true;
                    this.recomputeStarts();
                    this.$nextTick(() => this._focusPara(i + 1, 0));
                },
                mergeUp(i, el) {
                    const prev = this.paras[i - 1];
                    const joinAt = (prev.text || '').length;
                    const cur = el.textContent;
                    prev.text = (prev.text || '') + (cur ? ' ' + cur : '');
                    prev.dirty = true;
                    this.dirty = true;
                    this.paras.splice(i, 1);
                    this.recomputeStarts();
                    this.$nextTick(() => {
                        const prevEl = this._boxes()[i - 1];
                        if (prevEl) { this._paint(prevEl, prev.text); this._focusPara(i - 1, joinAt); }
                    });
                },
                onPaste(e, i) {
                    e.preventDefault();
                    const cd = e.clipboardData;
                    const html = cd && cd.getData('text/html');
                    const chunks = html ? this._htmlToParagraphs(html) : this._plainToParagraphs((cd && cd.getData('text/plain')) || '');
                    if (chunks.length === 0) return;
                    this._pasteParagraphs(i, e.target, chunks);
                },
                // Sanitise pasted HTML to plain paragraphs: strip ALL tags/attributes (no css/id/
                // aria/font). Block elements (p, h1-6, div, li, …) become paragraph breaks; <br>
                // becomes a soft newline. Only structure survives — never styling.
                _htmlToParagraphs(html) {
                    let doc;
                    try { doc = new DOMParser().parseFromString(html, 'text/html'); }
                    catch (_) { return this._plainToParagraphs(html); }
                    const BLOCK = new Set(['P','DIV','H1','H2','H3','H4','H5','H6','LI','UL','OL','BLOCKQUOTE','SECTION','ARTICLE','HEADER','FOOTER','TABLE','TR','PRE','HR','FIGURE','FIGCAPTION']);
                    const walk = (node) => {
                        let out = '';
                        node.childNodes.forEach((child) => {
                            if (child.nodeType === 3) { out += child.textContent.replace(/\s+/g, ' '); }
                            else if (child.nodeType === 1) {
                                const tag = child.tagName;
                                if (tag === 'BR') out += '\n';
                                else if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'HEAD') { /* drop */ }
                                else if (BLOCK.has(tag)) out += '\n\n' + walk(child) + '\n\n';
                                else out += walk(child);   // inline (span, b, i, a, strong, em…) → unwrap
                            }
                        });
                        return out;
                    };
                    return this._normalizeParas(walk(doc.body));
                },
                _plainToParagraphs(text) { return this._normalizeParas((text || '').replace(/\r\n?/g, '\n')); },
                _normalizeParas(raw) {
                    return raw
                        .replace(/ /g, ' ')
                        .replace(/[ \t]+/g, ' ')
                        .replace(/ *\n */g, '\n')
                        .replace(/\n{3,}/g, '\n\n')
                        .split(/\n[ \t]*\n+/)
                        .map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean).join('\n').trim())
                        .filter(Boolean);
                },
                _pasteParagraphs(i, el, chunks) {
                    // Single paragraph → insert at caret (replaces any selection via deleteContents).
                    if (chunks.length === 1) { this._insertText(chunks[0]); this.onInput(i); return; }
                    // Multi-paragraph → replace the selection (start..end): text before the selection
                    // takes the first chunk, text after takes the last; middles become new boxes.
                    const sel = this._selectionRange(el);
                    const text = el.textContent;
                    const before = text.slice(0, sel.start);
                    const after = text.slice(sel.end);
                    const first = before + chunks[0];
                    const tail = chunks.slice(1);
                    tail[tail.length - 1] = tail[tail.length - 1] + after;
                    this.paras[i].text = first; this.paras[i].dirty = true; this._paint(el, first);
                    const inserted = tail.map((t) => ({ id: this._pid++, text: t, dirty: true }));
                    this.paras.splice(i + 1, 0, ...inserted);
                    this.dirty = true;
                    this.recomputeStarts();
                    const caretPos = chunks[chunks.length - 1].length;
                    this.$nextTick(() => this._focusPara(i + inserted.length, caretPos));
                },

                // ── caret / selection helpers (char offsets within a contenteditable box) ──
                _insertText(t) {
                    const sel = window.getSelection();
                    if (!sel || !sel.rangeCount) return;
                    const range = sel.getRangeAt(0);
                    range.deleteContents();
                    const node = document.createTextNode(t);
                    range.insertNode(node);
                    range.setStartAfter(node); range.setEndAfter(node); range.collapse(true);
                    sel.removeAllRanges(); sel.addRange(range);
                },
                _hasSelection() { const s = window.getSelection(); return !!s && !s.isCollapsed; },
                _textBeforeCaret(el) {
                    const sel = window.getSelection();
                    if (!sel || !sel.rangeCount) return '';
                    const r = sel.getRangeAt(0).cloneRange();
                    r.selectNodeContents(el);
                    r.setEnd(sel.getRangeAt(0).endContainer, sel.getRangeAt(0).endOffset);
                    return r.toString();
                },
                _caretOffset(el) { return this._textBeforeCaret(el).length; },
                // Char offsets [start, end] of the current selection within el (equal when collapsed).
                _selectionRange(el) {
                    const sel = window.getSelection();
                    const n = (el.textContent || '').length;
                    if (!sel || !sel.rangeCount) return { start: n, end: n };
                    const range = sel.getRangeAt(0);
                    const pre = document.createRange();
                    pre.selectNodeContents(el);
                    pre.setEnd(range.startContainer, range.startOffset);
                    const start = pre.toString().length;
                    return { start, end: start + range.toString().length };
                },
                _setCaret(el, offset) {
                    const sel = window.getSelection();
                    const range = document.createRange();
                    let remaining = Math.max(0, offset), target = null, targetOff = 0;
                    const walk = (n) => {
                        if (target) return;
                        if (n.nodeType === 3) {
                            const len = n.textContent.length;
                            if (remaining <= len) { target = n; targetOff = remaining; } else { remaining -= len; }
                        } else { n.childNodes.forEach(walk); }
                    };
                    walk(el);
                    if (target) range.setStart(target, targetOff);
                    else { range.selectNodeContents(el); range.collapse(false); }
                    range.collapse(true);
                    sel.removeAllRanges(); sel.addRange(range);
                },
                _focusPara(i, offset) {
                    const el = this._boxes()[i];
                    if (!el) return;
                    el.focus({ preventScroll: true });
                    this.focusedPara = i;
                    this.active = i;
                    this._setCaret(el, offset ?? 0);
                    // Defer the scroll until AFTER the focus toolbar (shown by focusedPara) has laid
                    // out — it shrinks the scroller from the bottom, so scrolling any earlier leaves
                    // the caret hidden behind it. $nextTick flushes Alpine; rAF flushes browser layout.
                    this.$nextTick(() => requestAnimationFrame(() => this._scrollBoxIntoView(el)));
                },
                // Explicitly scroll the panel's own scroller (nested scrollIntoView is unreliable) so
                // the target box + caret are visible.
                _scrollBoxIntoView(el) {
                    const scroller = el.closest('.overflow-y-auto');
                    if (!scroller) return;
                    const er = el.getBoundingClientRect(), sr = scroller.getBoundingClientRect();
                    if (er.bottom > sr.bottom) scroller.scrollTop += (er.bottom - sr.bottom) + 12;
                    else if (er.top < sr.top) scroller.scrollTop -= (sr.top - er.top) + 12;
                },

                // ── Script-editing toolbar (regenerate paragraph / summarize to list) ──
                onFocusOut(e) {
                    this.saveScript();
                    // Close the toolbar only when focus left the whole script panel. Measured
                    // against the panel ROOT: $el here is the scroller this handler sits on, whose
                    // sibling is the toolbar — so every move from a paragraph INTO the toolbar read
                    // as "focus left the panel", and the prompt field was hidden the instant it
                    // took focus, which made Rewrite text impossible to use at all.
                    if (!this._root.contains(e.relatedTarget)) { this.focusedPara = null; this.closePrompt(); }
                },
                openPrompt() { this.promptOpen = true; this.promptText = ''; this.$nextTick(() => this.$refs.prompt?.focus()); },
                closePrompt() { this.promptOpen = false; this.promptText = ''; },
                submitPrompt() {
                    const prompt = (this.promptText || '').trim();
                    const i = this.focusedPara;
                    if (this.regenPara || i == null || !this.paras[i]) return;
                    this._syncFromDom();
                    const text = (this.paras[i].text || '').trim();
                    if (!text) { this.closePrompt(); return; }
                    this.regenPara = true;
                    // Track the paragraph by its STABLE id, not its index — the boxes stay editable
                    // during the async rewrite, so a split/merge could shift indices and make the
                    // result land on the wrong paragraph.
                    this._regenId = this.paras[i].id;
                    try { window.Livewire.dispatch('scene:regenerate-paragraph', { sceneId: this.sceneId, text, prompt }); } catch (_) { this.regenPara = false; }
                },
                applyParagraph(newText) {
                    this.regenPara = false;
                    this.closePrompt();
                    const i = this.paras.findIndex((p) => p.id === this._regenId);
                    if (i < 0 || !newText) return;   // the target paragraph was deleted meanwhile → drop the result
                    this.paras[i].text = newText;
                    this.paras[i].dirty = true;
                    this.dirty = true;
                    const el = this._boxes()[i];
                    if (el) this._paint(el, newText);
                    this.recomputeStarts();
                    this.saveScript();
                },
                summarizeToList() {
                    if (this.summarizing || this.sceneId == null) return;
                    this.saveScript();   // summarize the latest text
                    this.summarizing = true;
                    try { window.Livewire.dispatch('scene:summarize-to-list', { sceneId: this.sceneId }); } catch (_) { this.summarizing = false; }
                },

                // ── Edited-text → stale audio ────────────────────────────────────────────
                // Stale means "the recording no longer says what the words say". Only a change that
                // survives serialisation can do that: _currentScriptText trims each paragraph, so
                // typing a space used to take the Play button away, disable the waveform and offer
                // a re-narration for an edit that could never be saved and vanished on reload.
                markDirty(i) {
                    const changed = this._currentScriptText() !== this._lastSaved;
                    // While a recording is being made the audio is out of date whatever the text
                    // does, so typing and undoing must not hand the Play button back mid-job.
                    this.dirty = changed || this.regenerating || this.audioStale;
                    if (this.paras[i]) this.paras[i].dirty = changed;
                    if (!changed) this.paras.forEach((p) => { p.dirty = false; });
                },
                _queueSave() {
                    clearTimeout(this._autosaveTimer);
                    this._autosaveTimer = setTimeout(() => this._flushSave(), 1500);
                },
                /** Save words still waiting, if there are any. Never the empty-box refusal: that is the focusout's. */
                _flushSave() {
                    clearTimeout(this._autosaveTimer);
                    if (!this._boxes().length) return;
                    const text = this._currentScriptText();
                    if (text && text !== this._lastSaved) this.saveScript();
                },
                _tellStale() {
                    const detail = { sceneId: this.sceneId, stale: !!(this.hasAudio && this.dirty) };
                    window.dispatchEvent(new CustomEvent('script:audio-stale', { detail }));
                },
                _clearDirty() { this.dirty = false; this.paras.forEach((p) => { p.dirty = false; }); },
                onPlay() {
                    if (this.dirty) { this.renarrate(); return; }   // stale → re-narrate before playing
                    this.toggle();
                },
                renarrate() {
                    if (this.regenerating) return;
                    this.saveScript();               // persist the edited text first
                    if (this.sceneId == null) { this._clearDirty(); return; }
                    this.regenerating = true;
                    this._armGiveUpTimer();
                    try { window.Livewire.dispatch('scene:renarrate', { sceneId: this.sceneId }); } catch (_) {}
                    this._watchNarration();
                },
                /**
                 * Ask the server every 2 s how the recording is doing, instead of waiting for the editor's poll to
                 * notice (Bart 11-24: the audio was back in two seconds, the panel spun for minutes). A 'ready' that
                 * comes before the server has even taken the request still carries the old recording, so a stale
                 * answer only ends the wait once the server has said 'generating' or a few seconds have passed.
                 */
                _watchNarration() {
                    clearInterval(this._narrateWatch);
                    const since = Date.now();
                    let sawGenerating = false;
                    const ask = async () => {
                        if (!this.regenerating || this.sceneId == null) { clearInterval(this._narrateWatch); return; }
                        let s = null;
                        try { s = await this.$wire.narrationState(this.sceneId); } catch (_) { return; }
                        if (!s || !this.regenerating) return;
                        if (Number.isFinite(s.etaSeconds)) this.etaLeft = s.etaSeconds;
                        if (s.status === 'generating') { sawGenerating = true; return; }
                        if (s.audioUrl && s.audioFresh) { this.reloadAudio(s.audioUrl, s.audioAlignment); return; }
                        if (s.status === 'failed') { this.narrationFailed(s.errorMessage); return; }
                        if (!sawGenerating && Date.now() - since < 8000) return;
                        // The job gave up and the scene kept its earlier recording: say why, and leave the edit
                        // marked so the button offers to try again.
                        if (sawGenerating && s.errorMessage) { this.narrationFailed(s.errorMessage); this.dirty = true; return; }
                        // Recorded, but not these words: they were edited again while it was being made. Stop
                        // spinning and leave the edit marked, so the button offers to record the new words.
                        clearTimeout(this._narrateTimer);
                        clearInterval(this._narrateWatch);
                        this.regenerating = false;
                        this.dirty = true;
                    };
                    this._narrateWatch = setInterval(ask, 2000);
                    // The first answer carries the countdown: ask once straight away rather than after 2 s.
                    setTimeout(ask, 400);
                },
                get etaLabel() {
                    if (this.etaLeft === null) return '';
                    const s = Math.max(0, this.etaLeft);
                    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
                },
                /** Rotate the status line and run the countdown down between server answers; stop both when the wait ends. */
                _narrateTicker(on) {
                    clearInterval(this._narrateTick);
                    if (!on) { this.etaLeft = null; return; }
                    let n = 0;
                    this.narrateLine = NARRATE_LINES[0];
                    // One tick a second: the countdown drops a second, the status line moves on every third.
                    this._narrateTick = setInterval(() => {
                        if (this.etaLeft) this.etaLeft--;
                        n++;
                        this.narrateLine = this.etaLeft === 0 ? NARRATE_ALMOST : NARRATE_LINES[Math.floor(n / 3) % NARRATE_LINES.length];
                    }, 1000);
                },
                /** Never wait for ever: say the recording could not be made and give the button back. */
                _armGiveUpTimer() {
                    clearTimeout(this._narrateTimer);
                    this._narrateTimer = setTimeout(() => this.narrationFailed(null), NARRATE_GIVE_UP_MS);
                },
                narrationFailed(reason) {
                    clearTimeout(this._narrateTimer);
                    clearInterval(this._narrateWatch);
                    if (!this.regenerating) return;
                    this.regenerating = false;
                    const detail = {
                        type: 'error',
                        message: reason
                            ? @js(__('The narrator could not record this scene:')) + ' ' + reason
                            : @js(__('The narrator could not record this scene. Try again.')),
                    };
                    try { window.dispatchEvent(new CustomEvent('toast', { detail })); } catch (_) {}
                },
                reloadAudio(newUrl, alignment) {
                    clearTimeout(this._narrateTimer);
                    clearInterval(this._narrateWatch);
                    this.regenerating = false;
                    this.audioStale = false;
                    this._clearDirty();
                    if (!newUrl) return;
                    this.hasAudio = true;
                    // The new recording goes to the timeline's clip, which both tabs play. Its URL carries a version
                    // of the words and the voice, so the browser cannot hand back the old file.
                    this.tl?.followRecording({ audioUrl: newUrl, audioFresh: true, audioAlignment: alignment ?? [] });
                },

                reserveSpace() {
                    const root = document.getElementById('lesson-canvas-root');
                    if (!root) return;
                    const shown = !!this.$store.view.script;
                    const h = shown ? Math.round(this.$el.getBoundingClientRect().height) + SHELL_GAP_HALF : 0;
                    // Only write + nudge when the value actually changes, so the ResizeObserver
                    // can't churn a resize-dispatch loop.
                    if (root.style.getPropertyValue('--work-bottom') === h + 'px') return;
                    root.style.setProperty('--work-bottom', h + 'px');
                    // Also on <html> so the FIXED rail/objlist resize handles (siblings, not
                    // descendants of the canvas-root) can stop at the top of this panel instead
                    // of overlaying it.
                    document.documentElement.style.setProperty('--work-bottom', h + 'px');
                    window.dispatchEvent(new Event('resize'));   // refit the WebGL stage
                },

                /** The timeline's play/pause: the same switch as Space and the timeline's own button. */
                toggle() {
                    const tl = this.tl;
                    if (!tl) return;
                    if (tl.playing) tl.pause(); else tl.play();
                },
                /** Move the timeline's playhead to `clipTime` seconds into the clip, carrying on if it plays. */
                _seekClip(clipTime, play = false) {
                    const tl = this.tl;
                    if (!tl || this.dirty || this.regenerating) return;
                    const at = tl.narrationStart + Math.max(0, Math.min(clipTime, this.dur || 0));
                    // seekToWord seeks and plays, the way pressing a word in the timeline does.
                    if (play || tl.playing) tl.seekToWord(at); else tl.seek(at);
                    this.t = at - tl.narrationStart;
                    this.syncActive();
                },
                seekWave(e) {
                    const r = this.$refs.waveform.getBoundingClientRect();
                    if (r.width > 0) this._seekClip(((e.clientX - r.left) / r.width) * this.dur);
                },
                /** A paragraph's timecode: play the voice from there. */
                seek(i) { this._seekClip(this.starts[i] ?? 0, true); },
                syncActive() {
                    let a = 0;
                    for (let i = 0; i < this.starts.length; i++) { if (this.t >= this.starts[i]) a = i; }
                    this.active = a;
                },

                // The grip, driven by the shared handle's events. Pointer capture lives in the handle.
                dragStart(d) {
                    this.dragging = true;
                    this._startY = d.pos;
                    this._startH = this.panelH;
                },
                dragMove(d) {
                    if (!this.dragging) return;
                    this.panelH = clampDockH(this._startH + (this._startY - d.pos));   // up = taller
                },
                dragEnd() {
                    if (!this.dragging) return;
                    this.dragging = false;
                    this.keepHeight();
                },
                dragStep(d) {
                    this.panelH = clampDockH(this.panelH - d.dir * (d.big ? 64 : 16));   // dir -1 (up) = taller
                    this.keepHeight();
                },
                resetHeight() {
                    this.panelH = clampDockH(SCRIPT_DEF_H);
                    this.keepHeight();
                },
                keepHeight() {
                    try { localStorage.setItem(SCRIPT_H_KEY, String(this.panelH)); } catch (_) {}
                },
                fmt(s) {
                    s = Math.max(0, Math.round(s || 0));
                    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
                },
            };
        };
    </script>
    @endpush
@endonce
