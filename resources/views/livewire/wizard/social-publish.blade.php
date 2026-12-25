{{-- Publish > Share to social media, laid out like CapCut's export: the video on the left, the step on the right.
     See App\Livewire\Wizard\SocialPublish. --}}
@php
    $primary = 'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-40';
    $quiet = 'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 text-sm font-medium text-slate-100 transition hover:bg-slate-700';
    $ready = $render?->status->value === 'ready';
    $wide = $current->value !== 'short';
    $specs = [
        'short' => '1080 × 1920 · 30 fps · MP4',
        'full' => '1920 × 1080 · 25 fps · MP4',
        'audio' => 'MP3 · 128 kbps',
    ];
@endphp
<div data-social-publish @if ($open && $busy) wire:poll.2s @endif>
    @if ($open)
        <div class="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="social-publish-title" @keydown.escape.window="$wire.close()">
            <div class="modal-box flex max-h-[92vh] w-11/12 max-w-5xl flex-col overflow-hidden border border-slate-700 bg-base-300 p-0">
                {{-- Header: the two steps, as tabs you can see but only walk forward through. --}}
                <div class="flex items-center gap-4 border-b border-slate-700/60 px-6 py-3">
                    <h2 id="social-publish-title" class="sr-only">{{ __('Share to social media') }}</h2>
                    <ol class="flex flex-1 items-center gap-2 text-sm" data-social-steps>
                        <li>
                            <button type="button" wire:click="toExport" @class(['rounded-lg px-3 py-1.5 font-semibold', 'bg-slate-800 text-slate-100' => $step === 'export', 'text-panel-hint hover:text-slate-200' => $step !== 'export'])>1&nbsp; {{ __('Export') }}</button>
                        </li>
                        <li class="text-panel-hint" aria-hidden="true">›</li>
                        <li>
                            <button type="button" wire:click="toShare" @disabled(! $ready) @class(['rounded-lg px-3 py-1.5 font-semibold disabled:opacity-40', 'bg-slate-800 text-slate-100' => $step === 'share', 'text-panel-hint hover:text-slate-200' => $step !== 'share'])>2&nbsp; {{ __('Share to') }}</button>
                        </li>
                    </ol>
                    <button type="button" wire:click="close" class="grid h-8 w-8 place-items-center rounded-lg text-slate-300 hover:bg-base-200" aria-label="{{ __('Close') }}">
                        <x-ui.icon name="close" />
                    </button>
                </div>

                <div class="grid min-h-0 flex-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                    {{-- Left: the video, or what it will be. --}}
                    <div class="flex min-h-0 items-center justify-center bg-slate-950 p-6" data-social-preview>
                        <div @class(['relative overflow-hidden rounded-xl bg-black', 'aspect-[9/16] h-[58vh] max-h-[560px]' => ! $wide, 'aspect-video w-full' => $wide])>
                            @if ($ready && $current->isVideo())
                                <video src="{{ $render->url() }}" controls playsinline preload="metadata" class="h-full w-full object-contain" wire:key="video-{{ $render->id }}"></video>
                            @else
                                <img src="{{ $poster }}" alt="" class="h-full w-full object-cover opacity-70" />
                                <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                                    <p class="text-sm font-semibold text-white">{{ $render?->title ?: $lesson->title }}</p>
                                    @if ($current->value === 'audio' && $ready)
                                        <audio src="{{ $render->url() }}" controls preload="none" class="mt-2 w-full" wire:key="audio-{{ $render->id }}"></audio>
                                    @endif
                                </div>
                            @endif
                        </div>
                    </div>

                    {{-- Right: the step. --}}
                    <div class="flex min-h-0 flex-col">
                        <div class="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
                            @if ($notice !== '')
                                <div class="alert py-2 text-sm" role="status" data-social-notice>{{ $notice }}</div>
                            @endif

                            @if ($step === 'export')
                                {{-- 1. Export --}}
                                <section data-social-export>
                                    <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('What to export') }}</h3>
                                    <div class="grid grid-cols-3 gap-2">
                                        @foreach (\App\Enums\SocialFormat::cases() as $f)
                                            <button type="button" wire:click="chooseFormat('{{ $f->value }}')" data-social-format="{{ $f->value }}"
                                                    @class(['flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition', 'border-primary bg-primary/10' => $current === $f, 'border-slate-700 hover:border-slate-500' => $current !== $f])>
                                                <span class="grid h-12 place-items-center" aria-hidden="true">
                                                    @if ($f->value === 'short')
                                                        <span class="block h-12 w-7 rounded border-2 border-current text-slate-300"></span>
                                                    @elseif ($f->value === 'full')
                                                        <span class="block h-7 w-12 rounded border-2 border-current text-slate-300"></span>
                                                    @else
                                                        <x-ui.icon name="sound" class="h-8 w-8 text-slate-300" />
                                                    @endif
                                                </span>
                                                <span class="text-sm font-medium text-slate-100">{{ $f->label() }}</span>
                                                <span class="text-2xs text-panel-hint">{{ $specs[$f->value] }}</span>
                                            </button>
                                        @endforeach
                                    </div>
                                    <p class="mt-2 text-xs text-panel-hint">{{ $current->hint() }}</p>
                                </section>

                                @if ($current->value === 'short')
                                    <section data-short-script>
                                        <div class="mb-2 flex items-center justify-between">
                                            <h3 class="text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Script') }}</h3>
                                            @unless ($render?->status->value === 'writing')
                                                <button type="button" wire:click="writeScript" class="text-xs font-medium text-primary hover:underline">{{ $script === [] ? __('Write the script') : __('Write a new one') }}</button>
                                            @endunless
                                        </div>
                                        @if ($render?->status->value === 'writing')
                                            <p class="flex items-center gap-2 text-sm text-slate-300"><span class="loading loading-spinner loading-xs"></span>{{ __('Writing a script from your lesson…') }}</p>
                                        @elseif ($script === [])
                                            <p class="text-sm text-panel-hint">{{ __('A short gets its own script: a hook, the story up to its big question, and your lesson link. You read it before anything is made.') }}</p>
                                        @else
                                            <div class="space-y-2">
                                                @foreach ($script as $i => $line)
                                                    <div class="flex items-start gap-2" wire:key="line-{{ $i }}">
                                                        <span class="mt-2 w-4 shrink-0 text-right text-2xs tabular-nums text-panel-hint">{{ $i + 1 }}</span>
                                                        <textarea wire:model="script.{{ $i }}.text" rows="2" maxlength="400"
                                                                  class="textarea textarea-sm textarea-bordered min-h-0 min-w-0 flex-1 bg-slate-900 text-sm leading-snug"
                                                                  aria-label="{{ __('Line :n', ['n' => $i + 1]) }}"></textarea>
                                                        <div class="flex shrink-0 flex-col items-end gap-1">
                                                            <select wire:model="script.{{ $i }}.scene_id" class="select select-xs w-32 bg-slate-900" aria-label="{{ __('Pictures for line :n', ['n' => $i + 1]) }}">
                                                                @foreach ($scenes as $scene)
                                                                    <option value="{{ $scene['id'] }}">{{ \Illuminate\Support\Str::limit($scene['label'], 20) }}</option>
                                                                @endforeach
                                                            </select>
                                                            <button type="button" wire:click="removeLine({{ $i }})" class="text-2xs text-panel-hint hover:text-error">{{ __('Remove') }}</button>
                                                        </div>
                                                    </div>
                                                @endforeach
                                                <button type="button" wire:click="addLine" class="ml-6 text-xs text-primary hover:underline">{{ __('Add a line') }}</button>
                                            </div>
                                        @endif
                                    </section>
                                @endif

                                @if ($render?->status->value === 'failed' && $render->error)
                                    <p class="text-sm text-error" role="alert">{{ $render->error }}</p>
                                @endif
                            @else
                                {{-- 2. Share to --}}
                                <section>
                                    <h3 class="mb-3 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Share to') }}</h3>
                                    <div class="flex flex-wrap gap-4" role="radiogroup" aria-label="{{ __('Share to') }}">
                                        @foreach ($platforms as $p)
                                            @php
                                                $fits = in_array($current, $p->formats(), true);
                                                $connected = $accounts->get($p->value)?->isReady() ?? false;
                                            @endphp
                                            <button type="button" role="radio" aria-checked="{{ $platform === $p->value ? 'true' : 'false' }}"
                                                    wire:click="pick('{{ $p->value }}')" @disabled(! $fits) data-social-tile="{{ $p->value }}"
                                                    @if (! $fits) data-tooltip="{{ __('Takes :formats', ['formats' => collect($p->formats())->map->label()->join(', ')]) }}" @endif
                                                    class="group flex w-16 flex-col items-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-30">
                                                <span @class(['relative rounded-full p-0.5 ring-2 transition', 'ring-primary' => $platform === $p->value, 'ring-transparent group-hover:ring-slate-600' => $platform !== $p->value])>
                                                    <x-social.platform-mark :platform="$p" class="h-12 w-12" />
                                                    @if ($connected)
                                                        <span class="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-success text-slate-950 ring-2 ring-base-300" aria-label="{{ __('Connected') }}">
                                                            <x-ui.icon name="check" class="h-3 w-3" stroke-width="2.5" />
                                                        </span>
                                                    @endif
                                                </span>
                                                <span class="text-xs text-slate-200">{{ $p->label() }}</span>
                                            </button>
                                        @endforeach
                                    </div>
                                </section>

                                @if ($platform !== '')
                                    @php
                                        $p = \App\Enums\SocialPlatform::from($platform);
                                        $account = $accounts->get($platform);
                                    @endphp
                                    <section class="rounded-xl border border-slate-700 p-4" data-social-post-fields="{{ $platform }}" wire:key="panel-{{ $platform }}">
                                        @if (! ($account?->isReady()))
                                            <div class="flex items-center gap-3">
                                                <x-social.platform-mark :platform="$p" class="h-10 w-10" />
                                                <div class="min-w-0 flex-1">
                                                    <p class="text-sm font-medium text-slate-100">{{ __('Connect :platform', ['platform' => $p->label()]) }}</p>
                                                    <p class="text-xs text-panel-hint">
                                                        @if (! $p->isSetUp()) {{ __('Not set up on this site yet.') }}
                                                        @elseif ($p->usesOAuth()) {{ __('Sign in once and share straight from here.') }}
                                                        @elseif ($p->value === 'spotify') {{ __('Set up your podcast once; every share becomes a new episode.') }}
                                                        @else {{ __('Add your community once.') }}
                                                        @endif
                                                    </p>
                                                </div>
                                                @if ($p->isSetUp())
                                                    <a href="{{ $p->usesOAuth() ? route('social.connect', ['platform' => $p->value, 'back' => $backUrl]) : route('settings.index').'#social' }}"
                                                       class="{{ $primary }} h-9">{{ $p->usesOAuth() ? __('Connect') : __('Set up') }}</a>
                                                @endif
                                            </div>
                                        @else
                                            <div class="mb-3 flex items-center gap-3">
                                                <x-social.platform-mark :platform="$p" class="h-8 w-8" />
                                                <p class="min-w-0 flex-1 truncate text-sm text-slate-200">
                                                    {{ __('Posting as') }} <span class="font-semibold text-slate-100">{{ $platform === 'tiktok' && ! empty($tiktok['nickname']) ? $tiktok['nickname'] : ($account->name ?: $p->label()) }}</span>
                                                </p>
                                                <a href="{{ route('settings.index') }}#social" class="text-xs text-panel-hint hover:text-slate-200">{{ __('Change') }}</a>
                                            </div>

                                            @if (in_array($platform, ['youtube', 'vimeo', 'spotify'], true))
                                                <label class="mb-2 block">
                                                    <span class="mb-1 block text-xs text-slate-300">{{ __('Title') }}</span>
                                                    <input type="text" wire:model="fields.{{ $platform }}.title" maxlength="100" class="input input-sm input-bordered w-full bg-slate-900" />
                                                </label>
                                            @endif
                                            <label class="block" x-data="{ n: @js(mb_strlen((string) ($fields[$platform]['caption'] ?? ''))) }">
                                                <span class="mb-1 flex justify-between text-xs text-slate-300">
                                                    <span>{{ $platform === 'youtube' || $platform === 'vimeo' ? __('Description') : __('Caption') }}</span>
                                                    <span class="tabular-nums text-panel-hint"><span x-text="n"></span>/{{ $p->captionLimit() }}</span>
                                                </span>
                                                <textarea wire:model="fields.{{ $platform }}.caption" rows="4" maxlength="{{ $p->captionLimit() }}" @input="n = $event.target.value.length"
                                                          class="textarea textarea-sm textarea-bordered w-full bg-slate-900 text-sm" placeholder="{{ __('Add a caption, #hashtags') }}"></textarea>
                                            </label>

                                            @if (in_array($platform, ['youtube', 'vimeo'], true))
                                                <label class="mt-3 flex items-center justify-between gap-3 text-sm text-slate-200">
                                                    {{ __('Who can watch this video') }}
                                                    <select wire:model="fields.{{ $platform }}.privacy" class="select select-sm w-36 bg-slate-900">
                                                        <option value="public">{{ __('Public') }}</option>
                                                        <option value="unlisted">{{ __('Unlisted') }}</option>
                                                        <option value="private">{{ __('Private') }}</option>
                                                    </select>
                                                </label>
                                                @if ($platform === 'youtube')
                                                    <fieldset class="mt-3" data-youtube-kids>
                                                        <legend class="text-sm text-slate-200">{{ __('Is this video made for kids?') }}</legend>
                                                        <div class="mt-1 flex gap-4 text-sm text-slate-200">
                                                            <label class="flex items-center gap-2"><input type="radio" value="yes" wire:model="fields.youtube.kids" class="radio radio-xs" />{{ __('Yes, it is made for kids') }}</label>
                                                            <label class="flex items-center gap-2"><input type="radio" value="no" wire:model="fields.youtube.kids" class="radio radio-xs" />{{ __('No') }}</label>
                                                        </div>
                                                        <p class="mt-1 text-xs text-panel-hint">{{ __('YouTube asks this by law. Made for kids turns off comments and personalised ads.') }}</p>
                                                    </fieldset>
                                                    <p class="mt-3 text-xs text-panel-hint">{{ __('Labelled as AI-generated content.') }}</p>
                                                    <p class="mt-2 text-xs text-slate-300" data-youtube-terms>
                                                        {!! __('By sharing, you agree to YouTube\'s :terms. See also the :privacy.', [
                                                            'terms' => '<a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener" class="link">'.e(__('Terms of Service')).'</a>',
                                                            'privacy' => '<a href="https://policies.google.com/privacy" target="_blank" rel="noopener" class="link">'.e(__('Google Privacy Policy')).'</a>',
                                                        ]) !!}
                                                    </p>
                                                @endif
                                            @elseif ($platform === 'tiktok')
                                                @if (! empty($tiktok['error']))
                                                    <p class="mt-2 text-xs text-error">{{ $tiktok['error'] }}</p>
                                                @else
                                                    <label class="mt-3 flex items-center justify-between gap-3 text-sm text-slate-200">
                                                        {{ __('Who can watch this video') }}
                                                        <select wire:model="fields.tiktok.privacy" class="select select-sm w-36 bg-slate-900">
                                                            <option value="">{{ __('Choose') }}</option>
                                                            @foreach ($tiktok['privacy'] ?? [] as $level)
                                                                <option value="{{ $level }}">{{ match ($level) { 'PUBLIC_TO_EVERYONE' => __('Everyone'), 'MUTUAL_FOLLOW_FRIENDS' => __('Friends'), 'FOLLOWER_OF_CREATOR' => __('Followers'), 'SELF_ONLY' => __('Only me'), default => $level } }}</option>
                                                            @endforeach
                                                        </select>
                                                    </label>
                                                    <p class="mt-3 text-xs text-slate-300">{{ __('Allow users to') }}</p>
                                                    <div class="mt-1 flex gap-4 text-sm text-slate-200">
                                                        <label class="flex items-center gap-2"><input type="checkbox" wire:model="fields.tiktok.comment" class="checkbox checkbox-xs" />{{ __('Comment') }}</label>
                                                        <label class="flex items-center gap-2"><input type="checkbox" wire:model="fields.tiktok.duet" class="checkbox checkbox-xs" />{{ __('Duet') }}</label>
                                                        <label class="flex items-center gap-2"><input type="checkbox" wire:model="fields.tiktok.stitch" class="checkbox checkbox-xs" />{{ __('Stitch') }}</label>
                                                    </div>
                                                    <p class="mt-3 text-xs text-panel-hint">{{ __('Labelled as AI-generated content.') }}</p>
                                                    <label class="mt-2 flex items-start gap-2 text-xs text-slate-300">
                                                        <input type="checkbox" wire:model="tiktokConsent" class="checkbox checkbox-xs mt-0.5" />
                                                        <span>{!! __('By posting, you agree to TikTok\'s :link.', ['link' => '<a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noopener" class="link">'.e(__('Music Usage Confirmation')).'</a>']) !!}</span>
                                                    </label>
                                                @endif
                                            @elseif ($platform === 'instagram')
                                                <p class="mt-2 text-xs text-panel-hint">{{ __('Shared as a Reel, also on your profile grid.') }}</p>
                                            @elseif ($platform === 'spotify')
                                                <p class="mt-2 text-xs text-panel-hint">{{ __('Added as a new episode to your podcast. Spotify picks it up within a few hours.') }}</p>
                                            @elseif ($platform === 'skool')
                                                <p class="mt-2 text-xs text-panel-hint">{{ __('Skool lets no app post for you: you get the file and this text, and your community opens.') }}</p>
                                            @endif
                                        @endif
                                    </section>
                                @else
                                    <p class="text-sm text-panel-hint">{{ __('Pick where to share it.') }}</p>
                                @endif

                                @if ($posts->isNotEmpty())
                                    <section>
                                        <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Shared') }}</h3>
                                        <ul class="divide-y divide-slate-800 rounded-xl border border-slate-700">
                                            @foreach ($posts as $post)
                                                <li class="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm" data-social-sent="{{ $post->platform->value }}">
                                                    <x-social.platform-mark :platform="$post->platform" class="h-6 w-6" />
                                                    <span class="w-24 shrink-0 text-xs text-panel-hint">{{ $post->socialRender?->format->label() }}</span>
                                                    <span @class(['min-w-0 flex-1 text-xs', 'text-success' => $post->status->value === 'published', 'text-error' => $post->status->value === 'failed', 'text-slate-300' => ! in_array($post->status->value, ['published', 'failed'], true)])>
                                                        @if ($post->status->isBusy())<span class="loading loading-spinner loading-xs mr-1 align-middle"></span>@endif
                                                        {{ $post->status->label() }}@if ($post->error): {{ $post->error }}@endif
                                                    </span>
                                                    @if ($post->status->value === 'published' && $post->external_url && $post->platform->value !== 'spotify')
                                                        <a href="{{ $post->external_url }}" target="_blank" rel="noopener" class="text-xs text-primary hover:underline">{{ __('View') }}</a>
                                                    @elseif ($post->status->value === 'manual')
                                                        <span class="flex items-center gap-3 text-xs" x-data="{ copied: false }">
                                                            <a href="{{ $post->socialRender?->url() }}" download class="text-primary hover:underline">{{ __('Download') }}</a>
                                                            <button type="button" class="text-primary hover:underline" @click="navigator.clipboard.writeText(@js((string) $post->caption)); copied = true; setTimeout(() => copied = false, 1500)">
                                                                <span x-show="!copied">{{ __('Copy text') }}</span><span x-show="copied" x-cloak>{{ __('Copied') }}</span>
                                                            </button>
                                                            @if ($post->external_url)
                                                                <a href="{{ $post->external_url }}" target="_blank" rel="noopener" class="text-primary hover:underline">{{ __('Open Skool') }}</a>
                                                            @endif
                                                            <button type="button" wire:click="markPosted({{ $post->id }})" class="text-slate-300 hover:underline">{{ __('Done') }}</button>
                                                        </span>
                                                    @elseif ($post->status->value === 'failed')
                                                        <button type="button" wire:click="retry({{ $post->id }})" class="text-xs text-primary hover:underline">{{ __('Try again') }}</button>
                                                    @endif
                                                </li>
                                            @endforeach
                                        </ul>
                                    </section>
                                @endif
                            @endif
                        </div>

                        {{-- Footer: the one thing to do next. --}}
                        <div class="flex items-center gap-3 border-t border-slate-700/60 px-6 py-4">
                            @if ($step === 'export')
                                @if ($render?->status->value === 'rendering')
                                    <div class="min-w-0 flex-1" data-social-progress>
                                        <div class="mb-1 flex justify-between text-xs text-slate-300">
                                            <span>{{ __('Exporting…') }}</span><span class="tabular-nums">{{ $render->progress }}%</span>
                                        </div>
                                        <progress class="progress progress-primary w-full" value="{{ $render->progress }}" max="100"></progress>
                                    </div>
                                @else
                                    <span class="min-w-0 flex-1 truncate text-xs text-panel-hint">{{ $specs[$current->value] }}</span>
                                    @if ($ready)
                                        <button type="button" wire:click="export" class="{{ $quiet }}" @disabled($current->value === 'short' && $script === [])>{{ __('Export again') }}</button>
                                        <button type="button" wire:click="toShare" class="{{ $primary }}" data-social-next>{{ __('Share') }}</button>
                                    @else
                                        <button type="button" wire:click="export" class="{{ $primary }}" data-social-export-button @disabled($current->value === 'short' && $script === [])>
                                            {{ __('Export') }}
                                        </button>
                                    @endif
                                @endif
                            @else
                                @if ($ready)
                                    <a href="{{ $render->url() }}" download class="{{ $quiet }}">{{ __('Download') }}</a>
                                @endif
                                <span class="flex-1"></span>
                                @php $pp = \App\Enums\SocialPlatform::tryFrom($platform); @endphp
                                <button type="button" wire:click="share" class="{{ $primary }}" data-social-post
                                        @disabled($pp === null || ! ($accounts->get($platform)?->isReady() ?? false))>
                                    {{ $pp ? __('Share to :platform', ['platform' => $pp->label()]) : __('Share') }}
                                </button>
                            @endif
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-backdrop bg-black/60" wire:click="close"></div>
        </div>
    @endif
</div>
