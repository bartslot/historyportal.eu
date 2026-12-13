{{-- The recording booth, a try-out for admins: paste a narration, read it from the screen while the
     text keeps its place (by voice, or by a key after each sentence), and save one sound file per
     line. Everything happens in the browser; nothing is uploaded and no scene is touched.

     The page is drawn by resources/js/booth/booth.js, fetched here on first use so no other page
     carries the recorder. Its strings are all in this file: the script holds no words of its own.

     Monochrome like the editor (history-portal-ui): white is what is still to read, muted is what
     has been read. The only colour is the recording dot and a level that clips. --}}
<x-layouts.app :title="__('Recording booth')">
<div data-narration-booth
     x-data="{ async boot () {
         if (this.$refs.host.firstElementChild) return;
         window.narrationBooth = (await window.loadNarrationBooth()).narrationBooth;
         this.$refs.host.appendChild(this.$refs.booth.content.cloneNode(true));
     } }"
     x-init="boot()">
    <div x-ref="host" class="contents"></div>
    <template x-ref="booth">
<div x-data="narrationBooth(@js(['language' => $language, 'languages' => array_keys($languages)]))"
     x-on:keydown.window.capture="keydown($event)"
     class="space-y-4">

    <h1 class="font-history text-2xl font-semibold md:text-3xl">{{ __('Recording booth') }}</h1>

    <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">

        {{-- The script, until there are takes; then the takes, one row per line. --}}
        <div>
            <textarea x-show="view !== 'takes' && lines.length === 0" x-model="text" data-booth-script
                      class="textarea textarea-bordered h-[65vh] w-full text-base leading-relaxed"
                      placeholder="{{ __('One line per scene') }}" aria-label="{{ __('Script') }}"></textarea>

            <ol x-show="lines.length > 0" x-cloak data-booth-takes
                class="divide-y divide-panel-hairline rounded-xl border border-panel-hairline bg-card-surface">
                <template x-for="line in lines" :key="line.index">
                    <li class="flex items-center gap-3 py-2 pl-3 pr-2" :data-state="line.state">
                        <span class="w-6 shrink-0 text-right text-xs tabular-nums text-panel-label" x-text="line.index + 1"></span>
                        <p class="min-w-0 flex-1 text-prose" :class="line.state === 'ready' ? 'text-card-title' : 'text-panel-hint'" x-text="line.text"></p>
                        <span class="shrink-0 text-xs text-panel-hint" x-show="line.state === 'ready' && line.soft">{{ __('Tight cut') }}</span>
                        <span class="shrink-0 text-xs tabular-nums text-panel-hint" x-show="line.state === 'ready'" x-text="line.time"></span>
                        <span class="shrink-0 text-xs text-panel-hint" x-show="line.state === 'part'">{{ __('Partly read') }}</span>
                        <span class="shrink-0 text-xs text-panel-hint" x-show="line.state === 'none'">{{ __('Not read') }}</span>
                        <button type="button" class="btn btn-ghost btn-sm btn-square" data-booth-play
                                x-on:click="play(line.index)" :disabled="line.state !== 'ready'"
                                :aria-label="playing === line.index ? @js(__('Stop')) : @js(__('Play'))">
                            <span x-show="playing !== line.index"><x-icons.play class="h-4 w-4" /></span>
                            <span x-show="playing === line.index" x-cloak><x-icons.pause class="h-4 w-4" /></span>
                        </button>
                        <button type="button" class="btn btn-ghost btn-sm btn-square" data-booth-again
                                x-on:click="again(line.index)" :disabled="busy || saving"
                                aria-label="{{ __('Read again') }}" data-tooltip="{{ __('Read again') }}">
                            <x-icons.arrow-path class="h-4 w-4" />
                        </button>
                    </li>
                </template>
            </ol>
        </div>

        {{-- How to read, and the one thing to do next. --}}
        <aside class="space-y-2 rounded-xl border border-panel-hairline bg-card-surface p-4">
            <x-ui.panel-row :label="__('Language')" stacked>
                <select x-model="lang" class="select select-sm select-bordered w-full" aria-label="{{ __('Language') }}">
                    @foreach ($languages as $code => $name)
                        <option value="{{ $code }}">{{ $name }}</option>
                    @endforeach
                </select>
            </x-ui.panel-row>

            <x-ui.panel-row :label="__('Text follows')" stacked x-show="canFollowVoice">
                <x-ui.segmented name="booth-follow" :options="[['voice', __('Voice')], ['keys', __('Keys')]]"
                                model="follow" panel class="w-full" tab-class="flex-1" />
            </x-ui.panel-row>

            <x-ui.panel-row :label="__('Microphone')" stacked>
                <select x-model="micId" class="select select-sm select-bordered w-full" aria-label="{{ __('Microphone') }}">
                    <option value="">{{ __('System microphone') }}</option>
                    <template x-for="mic in mics" :key="mic.id">
                        <option :value="mic.id" :selected="mic.id === micId" x-text="mic.label"></option>
                    </template>
                </select>
            </x-ui.panel-row>

            <x-ui.slider-row :label="__('Pace')" min="110" max="200" step="2" value="156" display="156" :default="156" stacked
                             on-input="pace = Number($event.target.value)"
                             data-booth-slider="pace" data-tooltip="{{ __('Words a minute') }}" />

            <x-ui.slider-row :label="__('Size')" min="24" max="72" step="2" value="40" display="40" :default="40" stacked
                             on-input="size = Number($event.target.value)"
                             data-booth-slider="size" />

            <p class="text-xs text-panel-hint" x-show="canFollowVoice && follow === 'voice' && local !== true" x-cloak data-booth-notice>
                {{ __('The browser sends your voice to its speech service') }}
            </p>

            <p class="text-xs text-error" x-show="error === 'denied'" x-cloak role="alert">{{ __('No permission for the microphone') }}</p>
            <p class="text-xs text-error" x-show="error === 'no-microphone' || !canRecord" x-cloak role="alert">{{ __('No microphone found') }}</p>
            <p class="text-xs text-error" x-show="error === 'lost'" x-cloak role="alert">{{ __('The microphone stopped') }}</p>
            <p class="text-xs text-error" x-show="error === 'save'" x-cloak role="alert">{{ __('Saving failed') }}</p>

            {{-- Before the first take: Start. --}}
            <div class="flex items-center justify-between gap-3 border-t border-panel-hairline pt-3" x-show="lines.length === 0">
                <span class="text-xs tabular-nums text-panel-hint">
                    <span x-text="outline.lines"></span> {{ __('lines') }} · <span x-text="outline.time"></span>
                </span>
                <button type="button" class="btn btn-primary" data-booth-start
                        x-on:click="start()" :disabled="busy || outline.lines === 0 || !canRecord">{{ __('Start') }}</button>
            </div>

            {{-- With takes: save them. Reading on and starting over are the quiet ways out. --}}
            <div class="space-y-3 border-t border-panel-hairline pt-3" x-show="lines.length > 0" x-cloak>
                <div class="flex items-center justify-between gap-3">
                    <span class="text-xs tabular-nums text-panel-hint">
                        <span x-text="readyCount"></span> / <span x-text="lines.length"></span> {{ __('lines') }} · <span x-text="totalTime"></span>
                    </span>
                    <button type="button" class="btn btn-primary" data-booth-save
                            x-on:click="save()" :disabled="busy || saving || readyCount === 0">{{ __('Save files') }}</button>
                </div>
                <p class="text-xs tabular-nums text-panel-hint" x-show="savedCount !== null" x-cloak data-booth-saved>
                    <span x-text="savedCount"></span> {{ __('files saved') }}
                </p>
                <div class="flex items-center gap-4 text-xs" x-show="!confirming">
                    <button type="button" class="link link-hover text-panel-value" data-booth-read-on
                            x-show="nextUnread !== null" x-on:click="readOn()" :disabled="busy || saving">{{ __('Read on') }}</button>
                    <button type="button" class="link link-hover text-panel-value" data-booth-fresh
                            x-on:click="fresh()" :disabled="saving">{{ __('New script') }}</button>
                </div>
                <div class="flex items-center gap-4 text-xs" x-show="confirming" x-cloak>
                    <span class="text-panel-hint">{{ __('Discard the takes?') }}</span>
                    <button type="button" class="link link-hover text-panel-value" data-booth-discard x-on:click="fresh()" :disabled="saving">{{ __('Discard') }}</button>
                    <button type="button" class="link link-hover text-panel-value" x-on:click="confirming = false">{{ __('Keep') }}</button>
                </div>
            </div>
        </aside>
    </div>

    {{-- Reading: the whole screen, the microphone open. Esc, Stop, or the last word closes it.
         Tab stays inside (the script field behind it would take the keys); nothing is focused on
         opening, so Space is free for "that was the sentence". --}}
    <div x-show="view === 'reading'" x-cloak data-booth-reading
         x-trap.inert.noautofocus="view === 'reading'"
         class="fixed inset-0 z-[200] flex flex-col bg-card-surface"
         role="dialog" aria-modal="true" aria-label="{{ __('Recording booth') }}">

        <header class="flex h-14 shrink-0 items-center gap-5 border-b border-panel-hairline px-4">
            <span class="flex w-14 items-center gap-2 text-xs tabular-nums text-panel-value">
                <span class="h-2 w-2 shrink-0 rounded-full bg-error" aria-hidden="true"></span><span x-text="elapsed" data-booth-elapsed></span>
            </span>

            {{-- How loud the microphone hears the reader. --}}
            <span class="flex items-center gap-2">
                <span class="block h-2 w-24 overflow-hidden rounded-full bg-panel-hairline" aria-hidden="true">
                    <span class="block h-full rounded-full bg-panel-value" data-booth-level :style="`width: ${Math.round(level * 100)}%`"></span>
                </span>
                <span class="text-xs text-error" x-show="loud" x-cloak>{{ __('Too loud') }}</span>
                <span class="text-xs text-panel-hint" x-show="quiet" x-cloak>{{ __('Too quiet') }}</span>
            </span>

            {{-- Pace against the narrator's: the band in the middle is on pace. --}}
            <span class="ml-auto flex items-center gap-2" data-tooltip="{{ __('Words a minute') }}">
                <span class="relative block h-2 w-24 rounded-full bg-panel-hairline" aria-hidden="true">
                    <span class="absolute inset-y-0 left-[38%] w-[24%] bg-panel-label/50"></span>
                    <span class="absolute -inset-y-1 w-0.5 rounded-full bg-card-title" data-booth-pace
                          x-show="wordsPerMinute !== null" :style="`left: ${Math.round(paceAt * 100)}%`"></span>
                </span>
                <span class="w-7 text-right text-xs tabular-nums text-panel-hint" x-text="wordsPerMinute ?? ''"></span>
                <span class="w-24 whitespace-nowrap text-xs text-panel-value">
                    <span x-show="paceIs === 1" x-cloak>{{ __('Slower') }}</span>
                    <span x-show="paceIs === -1" x-cloak>{{ __('Faster') }}</span>
                </span>
            </span>

            <div class="flex items-center gap-1">
                <button type="button" class="btn btn-ghost btn-sm gap-2" data-booth-back x-on:click="back()">
                    {{ __('Again') }} <kbd class="font-sans text-xs font-normal opacity-70">R</kbd>
                </button>
                <button type="button" class="btn btn-primary btn-sm gap-2" data-booth-stop x-on:click="stop()" :disabled="busy">
                    {{ __('Stop') }} <kbd class="font-sans text-xs font-normal opacity-70">Esc</kbd>
                </button>
            </div>
        </header>

        {{-- The text. The words being read sit a little above the middle; the page follows them. --}}
        <div x-ref="scroller" data-booth-scroller x-on:click="pick($event)"
             class="relative min-h-0 flex-1 overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent,black_16%,black_72%,transparent)]">
            <div x-ref="page" data-booth-page
                 class="mx-auto box-content px-20 pb-[75vh] pt-[45vh] font-medium text-card-title"
                 :style="`font-size: ${size}px; --booth-row: calc(${size}px * var(--booth-leading, 1.45)); line-height: var(--booth-leading, 1.45); max-width: var(--booth-measure, 24em)`"
                 data-line-class="relative mb-[0.8em]"
                 data-number-class="absolute right-full top-0 mr-6 flex h-[var(--booth-row)] select-none items-center text-xs tabular-nums text-panel-label"
                 data-sentence-class="cursor-pointer"
                 data-word-class="transition-colors duration-150"
                 data-read-class="text-panel-label"></div>
        </div>

        <footer class="flex h-10 shrink-0 items-center justify-between gap-4 border-t border-panel-hairline px-4 text-prose text-panel-hint">
            <span class="min-w-0 truncate" x-text="heard" data-booth-heard></span>
            <span class="shrink-0" x-show="voiceLost" x-cloak>{{ __('Voice following stopped. Press Space after each sentence.') }}</span>
            <span class="shrink-0" x-show="follow === 'keys' && !voiceLost">{{ __('Space after each sentence') }}</span>
        </footer>
    </div>
</div>
    </template>
</div>
</x-layouts.app>
