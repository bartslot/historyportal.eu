{{-- Publish > Share to social media. See App\Livewire\Wizard\SocialPublish. --}}
<div data-social-publish @if ($open && $busy) wire:poll.3s @endif>
    @if ($open)
        <div class="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="social-publish-title" @keydown.escape.window="$wire.close()">
            <div class="modal-box max-h-[90vh] w-11/12 max-w-3xl border border-slate-700 bg-base-300 p-0">
                <div class="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-700/60 bg-base-300 px-6 py-4">
                    <x-ui.icon name="share-social" class="h-5 w-5 text-primary" />
                    <h2 id="social-publish-title" class="flex-1 text-base font-semibold text-slate-100">{{ __('Share to social media') }}</h2>
                    <button type="button" wire:click="close" class="grid h-8 w-8 place-items-center rounded-lg text-slate-300 hover:bg-base-200" aria-label="{{ __('Close') }}">
                        <x-ui.icon name="close" />
                    </button>
                </div>

                <div class="space-y-6 px-6 py-5">
                    @if ($notice !== '')
                        <div class="alert py-2 text-sm" role="status" data-social-notice>{{ $notice }}</div>
                    @endif

                    {{-- 1. Where --}}
                    <section>
                        <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Where') }}</h3>
                        <div class="grid gap-2 sm:grid-cols-2">
                            @foreach ($platforms as $platform)
                                @php
                                    $account = $accounts->get($platform->value);
                                    $ready = $account?->isReady() ?? false;
                                    $on = in_array($platform->value, $selected, true);
                                @endphp
                                <div @class(['flex items-center gap-3 rounded-xl border px-3 py-2', 'border-primary bg-primary/10' => $on, 'border-slate-700' => ! $on])
                                     data-social-tile="{{ $platform->value }}" wire:key="tile-{{ $platform->value }}-{{ $on ? 'on' : 'off' }}">
                                    <x-social.platform-mark :platform="$platform" />
                                    <div class="min-w-0 flex-1">
                                        <p class="text-sm font-medium text-slate-100">{{ $platform->label() }}</p>
                                        <p class="truncate text-xs text-panel-hint">
                                            @if ($ready)
                                                {{ $account->name ?: __('Connected') }}
                                            @elseif (! $platform->isSetUp())
                                                {{ __('Not set up on this site yet') }}
                                            @else
                                                {{ __('Not connected') }}
                                            @endif
                                        </p>
                                    </div>
                                    @if ($ready)
                                        @if ($on && count($platform->formats()) > 1)
                                            <select class="select select-xs w-32 bg-slate-900" aria-label="{{ __('What to post on :platform', ['platform' => $platform->label()]) }}"
                                                    wire:change="setFormat('{{ $platform->value }}', $event.target.value)">
                                                @foreach ($platform->formats() as $f)
                                                    <option value="{{ $f->value }}" @selected(($formats[$platform->value] ?? '') === $f->value)>{{ $f->label() }}</option>
                                                @endforeach
                                            </select>
                                        @endif
                                        <input type="checkbox" class="checkbox checkbox-sm checkbox-primary" @checked($on)
                                               wire:click="toggle('{{ $platform->value }}')" aria-label="{{ __('Post to :platform', ['platform' => $platform->label()]) }}" />
                                    @elseif ($platform->isSetUp())
                                        <a href="{{ $platform->usesOAuth() ? route('social.connect', ['platform' => $platform->value, 'back' => $backUrl]) : route('settings.index').'#social' }}"
                                           class="inline-flex h-8 items-center gap-2 rounded-lg bg-slate-800 px-3 text-sm font-medium text-slate-100 transition hover:bg-slate-700">{{ $platform->usesOAuth() ? __('Connect') : __('Set up') }}</a>
                                    @endif
                                </div>
                            @endforeach
                        </div>
                    </section>

                    {{-- 2. Files --}}
                    @if ($needed !== [])
                        <section>
                            <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Files') }}</h3>
                            <div class="space-y-3">
                                @foreach ($needed as $format)
                                    @php $render = $renders[$format->value]; @endphp
                                    <div class="rounded-xl border border-slate-700 p-3" data-social-file="{{ $format->value }}">
                                        <div class="flex items-center gap-3">
                                            <div class="min-w-0 flex-1">
                                                <p class="text-sm font-medium text-slate-100">{{ $format->label() }}</p>
                                                <p class="text-xs text-panel-hint">{{ $format->hint() }}</p>
                                            </div>
                                            @if ($render)
                                                <span @class(['badge badge-sm', 'badge-success' => $render->status->value === 'ready', 'badge-error' => $render->status->value === 'failed', 'badge-ghost' => ! in_array($render->status->value, ['ready', 'failed'], true)])>
                                                    @if ($render->status->isBusy())<span class="loading loading-spinner loading-xs mr-1"></span>@endif
                                                    {{ $render->status->label() }}
                                                </span>
                                            @endif
                                        </div>
                                        @if ($render?->status->value === 'failed' && $render->error)
                                            <p class="mt-2 text-xs text-error" role="alert">{{ $render->error }}</p>
                                        @endif

                                        @if ($format->value === 'short')
                                            @if ($script !== [] && $render && ! $render->status->isBusy())
                                                <div class="mt-3 space-y-2" data-short-script>
                                                    <p class="text-xs text-panel-hint">{{ __('Read the script and change what you like. Each line plays over the pictures of the scene next to it.') }}</p>
                                                    @foreach ($script as $i => $line)
                                                        <div class="flex items-start gap-2" wire:key="line-{{ $i }}">
                                                            <span class="mt-2 w-5 shrink-0 text-right text-2xs tabular-nums text-panel-hint">{{ $i + 1 }}</span>
                                                            <textarea wire:model="script.{{ $i }}.text" rows="2" maxlength="400"
                                                                      class="textarea textarea-sm textarea-bordered min-h-0 min-w-0 flex-1 bg-slate-900 text-sm leading-snug"
                                                                      aria-label="{{ __('Line :n', ['n' => $i + 1]) }}"></textarea>
                                                            <select wire:model="script.{{ $i }}.scene_id" class="select select-xs mt-1 w-36 bg-slate-900" aria-label="{{ __('Scene for line :n', ['n' => $i + 1]) }}">
                                                                @foreach ($scenes as $scene)
                                                                    <option value="{{ $scene['id'] }}">{{ \Illuminate\Support\Str::limit($scene['label'], 24) }}</option>
                                                                @endforeach
                                                            </select>
                                                            <button type="button" wire:click="removeLine({{ $i }})" class="mt-1 grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-base-200" aria-label="{{ __('Remove line :n', ['n' => $i + 1]) }}">
                                                                <x-ui.icon name="delete" />
                                                            </button>
                                                        </div>
                                                    @endforeach
                                                    <button type="button" wire:click="addLine" class="ml-7 text-xs text-primary hover:underline">{{ __('Add a line') }}</button>
                                                </div>
                                            @endif
                                            @unless ($render?->status->isBusy())
                                                <div class="mt-3 flex flex-wrap items-center gap-2">
                                                    <button type="button" wire:click="writeScript"
                                                            class="inline-flex h-8 items-center gap-2 rounded-lg bg-slate-800 px-3 text-sm font-medium text-slate-100 transition hover:bg-slate-700">{{ $script === [] ? __('Write the script') : __('New script') }}</button>
                                                    @if ($script !== [])
                                                        <button type="button" wire:click="make('short')"
                                                                class="inline-flex h-8 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">{{ $render?->path ? __('Make the short again') : __('Make the short') }}</button>
                                                    @endif
                                                </div>
                                            @endunless
                                        @else
                                            @unless ($render?->status->isBusy())
                                                <div class="mt-3">
                                                    <button type="button" wire:click="make('{{ $format->value }}')"
                                                            class="inline-flex h-8 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">{{ $render?->path ? __('Make it again') : __('Make the file') }}</button>
                                                </div>
                                            @endunless
                                        @endif

                                        @if ($render?->path && $render->status->value === 'ready')
                                            <div class="mt-3">
                                                @if ($format->isVideo())
                                                    <video src="{{ $render->url() }}" controls preload="metadata" muted
                                                           @class(['rounded-lg bg-black', 'h-80' => $format->value === 'short', 'w-full' => $format->value !== 'short'])></video>
                                                @else
                                                    <audio src="{{ $render->url() }}" controls preload="none" class="w-full"></audio>
                                                @endif
                                                <a href="{{ $render->url() }}" download class="mt-1 inline-block text-xs text-primary hover:underline">{{ __('Download') }}</a>
                                            </div>
                                        @endif
                                    </div>
                                @endforeach
                            </div>
                        </section>

                        {{-- 3. Post --}}
                        <section>
                            <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Post') }}</h3>
                            <div class="space-y-3">
                                @foreach ($selected as $value)
                                    @php $platform = \App\Enums\SocialPlatform::from($value); @endphp
                                    <div class="rounded-xl border border-slate-700 p-3" data-social-post-fields="{{ $value }}">
                                        <div class="mb-2 flex items-center gap-2">
                                            <x-social.platform-mark :platform="$platform" class="h-6 w-6 text-2xs" />
                                            <p class="flex-1 text-sm font-medium text-slate-100">{{ $platform->label() }}</p>
                                            @if (in_array($value, ['youtube', 'vimeo'], true))
                                                <select wire:model="fields.{{ $value }}.privacy" class="select select-xs w-28 bg-slate-900" aria-label="{{ __('Who can see it') }}">
                                                    <option value="public">{{ __('Public') }}</option>
                                                    <option value="unlisted">{{ __('Unlisted') }}</option>
                                                    <option value="private">{{ __('Private') }}</option>
                                                </select>
                                            @elseif ($value === 'tiktok' && ! empty($tiktok['privacy']))
                                                <select wire:model="fields.tiktok.privacy" class="select select-xs w-40 bg-slate-900" aria-label="{{ __('Who can see it') }}">
                                                    <option value="">{{ __('Who can see it?') }}</option>
                                                    @foreach ($tiktok['privacy'] as $level)
                                                        <option value="{{ $level }}">{{ match ($level) { 'PUBLIC_TO_EVERYONE' => __('Everyone'), 'MUTUAL_FOLLOW_FRIENDS' => __('Friends'), 'FOLLOWER_OF_CREATOR' => __('Followers'), 'SELF_ONLY' => __('Only me'), default => $level } }}</option>
                                                    @endforeach
                                                </select>
                                            @endif
                                        </div>
                                        @if (in_array($value, ['youtube', 'vimeo', 'spotify'], true))
                                            <input type="text" wire:model="fields.{{ $value }}.title" maxlength="100" class="input input-sm input-bordered mb-2 w-full bg-slate-900" aria-label="{{ __('Title on :platform', ['platform' => $platform->label()]) }}" />
                                        @endif
                                        <textarea wire:model="fields.{{ $value }}.caption" rows="3" maxlength="{{ $platform->captionLimit() }}"
                                                  class="textarea textarea-sm textarea-bordered w-full bg-slate-900 text-sm" aria-label="{{ __('Text on :platform', ['platform' => $platform->label()]) }}"></textarea>
                                        @if ($value === 'tiktok')
                                            @if (! empty($tiktok['error']))
                                                <p class="mt-1 text-xs text-error">{{ $tiktok['error'] }}</p>
                                            @elseif (! empty($tiktok['nickname']))
                                                <p class="mt-1 text-xs text-panel-hint">{{ __('Posts as :name. Marked as made with AI.', ['name' => $tiktok['nickname']]) }}</p>
                                            @endif
                                            <label class="mt-2 flex items-start gap-2 text-xs text-slate-300">
                                                <input type="checkbox" wire:model="tiktokConsent" class="checkbox checkbox-xs mt-0.5" />
                                                <span>{!! __('By posting, you agree to TikTok\'s :link.', ['link' => '<a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noopener" class="link">'.e(__('Music Usage Confirmation')).'</a>']) !!}</span>
                                            </label>
                                        @elseif ($value === 'skool')
                                            <p class="mt-1 text-xs text-panel-hint">{{ __('Skool lets no app post for you: you get the file and this text to post yourself.') }}</p>
                                        @endif
                                    </div>
                                @endforeach
                            </div>
                            <button type="button" wire:click="post" data-social-post
                                    class="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">
                                <x-ui.icon name="share-social" class="h-4 w-4" />
                                {{ trans_choice('{1} Post to one place|[2,*] Post to :count places', count($selected), ['count' => count($selected)]) }}
                            </button>
                        </section>
                    @endif

                    {{-- Posted --}}
                    @if ($posts->isNotEmpty())
                        <section>
                            <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-panel-hint">{{ __('Sent') }}</h3>
                            <ul class="divide-y divide-slate-800 rounded-xl border border-slate-700">
                                @foreach ($posts as $post)
                                    <li class="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm" data-social-sent="{{ $post->platform->value }}">
                                        <span class="w-20 shrink-0 font-medium text-slate-100">{{ $post->platform->label() }}</span>
                                        <span class="w-28 shrink-0 text-xs text-panel-hint">{{ $post->socialRender?->format->label() }}</span>
                                        <span @class(['flex-1 text-xs', 'text-success' => $post->status->value === 'published', 'text-error' => $post->status->value === 'failed', 'text-slate-300' => ! in_array($post->status->value, ['published', 'failed'], true)])>
                                            {{ $post->status->label() }}@if ($post->error): {{ $post->error }}@endif
                                        </span>
                                        @if ($post->status->value === 'published' && $post->external_url && $post->platform->value !== 'spotify')
                                            <a href="{{ $post->external_url }}" target="_blank" rel="noopener" class="text-xs text-primary hover:underline">{{ __('Open') }}</a>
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
                </div>
            </div>
            <div class="modal-backdrop bg-black/60" wire:click="close"></div>
        </div>
    @endif
</div>
