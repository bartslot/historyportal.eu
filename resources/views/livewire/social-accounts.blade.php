{{-- Settings > Social accounts. The editor's Publish > Share to social media posts to what is set up here. --}}
<section id="social" class="card mt-6 border border-slate-800 bg-base-200" data-social-accounts>
    <div class="card-body gap-5">
        <div>
            <h2 class="text-base font-semibold text-slate-100">{{ __('Social accounts') }}</h2>
            <p class="mt-1 text-sm text-panel-hint">{{ __('Connect where your lessons can go. You choose what to post each time, from Publish in the editor.') }}</p>
        </div>

        @if (session('social_connected'))
            <div class="alert alert-success text-sm" role="status">{{ session('social_connected') }}</div>
        @endif
        @if (session('social_error'))
            <div class="alert alert-error text-sm" role="alert">{{ session('social_error') }}</div>
        @endif

        <ul class="divide-y divide-slate-800">
            @foreach ($platforms as $platform)
                @continue(! $platform->usesOAuth())
                @php $account = $accounts->get($platform->value); @endphp
                <li class="flex items-center gap-3 py-3" data-social-platform="{{ $platform->value }}">
                    <x-social.platform-mark :platform="$platform" />
                    <div class="min-w-0 flex-1">
                        <p class="text-sm font-medium text-slate-100">{{ $platform->label() }}</p>
                        <p class="truncate text-xs text-panel-hint">
                            @if ($account?->isReady())
                                {{ __('Connected as :name', ['name' => $account->name ?: __('your account')]) }}
                            @elseif (! $platform->isSetUp())
                                {{ __('Not set up on this site yet.') }}
                            @else
                                {{ __('Not connected') }}
                            @endif
                        </p>
                    </div>
                    @if ($account?->isReady())
                        <button type="button" wire:click="disconnect('{{ $platform->value }}')" wire:confirm="{{ __('Disconnect :platform?', ['platform' => $platform->label()]) }}"
                                class="btn btn-sm btn-ghost text-slate-300">{{ __('Disconnect') }}</button>
                    @elseif ($platform->isSetUp())
                        <a href="{{ route('social.connect', $platform->value) }}" class="inline-flex h-8 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">{{ __('Connect') }}</a>
                    @endif
                </li>
            @endforeach
        </ul>
        @if (\App\Enums\SocialPlatform::YouTube->isSetUp())
            <p class="-mt-2 text-xs text-panel-hint" data-youtube-terms>
                {!! __('YouTube: connecting means you agree to the :terms and the :privacy. Disconnect deletes our access key; you can also remove it on your :permissions.', [
                    'terms' => '<a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener" class="link">'.e(__('YouTube Terms of Service')).'</a>',
                    'privacy' => '<a href="https://policies.google.com/privacy" target="_blank" rel="noopener" class="link">'.e(__('Google Privacy Policy')).'</a>',
                    'permissions' => '<a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener" class="link">'.e(__('Google account permissions page')).'</a>',
                ]) !!}
                <a href="{{ route('privacy') }}" class="link">{{ __('Our privacy policy') }}</a>
            </p>
        @endif

        {{-- Spotify: no upload API, so a podcast feed of this teacher's own that Spotify reads. --}}
        @php $spotify = $accounts->get('spotify'); @endphp
        <div class="border-t border-slate-800 pt-5" data-social-platform="spotify">
            <div class="flex items-center gap-3">
                <x-social.platform-mark :platform="\App\Enums\SocialPlatform::Spotify" />
                <div>
                    <p class="text-sm font-medium text-slate-100">{{ __('Spotify podcast') }}</p>
                    <p class="text-xs text-panel-hint">{{ __('Spotify takes podcasts through a feed. Fill this in once, give Spotify the feed address, and every lesson you share to Spotify becomes a new episode.') }}</p>
                </div>
            </div>
            <form wire:submit="savePodcast" class="mt-4 grid gap-3 sm:grid-cols-2">
                <label class="form-control sm:col-span-2">
                    <span class="mb-1 text-xs text-slate-300">{{ __('Podcast name') }}</span>
                    <input type="text" wire:model="showTitle" class="input input-sm input-bordered w-full bg-slate-900" required maxlength="120" />
                    @error('showTitle') <span class="mt-1 text-xs text-error">{{ $message }}</span> @enderror
                </label>
                <label class="form-control sm:col-span-2">
                    <span class="mb-1 text-xs text-slate-300">{{ __('What it is about') }}</span>
                    <textarea wire:model="showDescription" rows="2" class="textarea textarea-sm textarea-bordered w-full bg-slate-900" maxlength="1000"></textarea>
                </label>
                <label class="form-control">
                    <span class="mb-1 text-xs text-slate-300">{{ __('Made by') }}</span>
                    <input type="text" wire:model="author" class="input input-sm input-bordered w-full bg-slate-900" maxlength="120" />
                </label>
                <label class="form-control">
                    <span class="mb-1 text-xs text-slate-300">{{ __('Email for Spotify\'s check') }}</span>
                    <input type="email" wire:model="ownerEmail" class="input input-sm input-bordered w-full bg-slate-900" />
                    <span class="mt-1 text-2xs text-panel-hint">{{ __('Spotify sends a code here once. It is visible in the feed.') }}</span>
                    @error('ownerEmail') <span class="mt-1 text-xs text-error">{{ $message }}</span> @enderror
                </label>
                <label class="form-control sm:col-span-2">
                    <span class="mb-1 text-xs text-slate-300">{{ __('Cover picture address (square, at least 1400 px)') }}</span>
                    <input type="url" wire:model="coverUrl" placeholder="https://" class="input input-sm input-bordered w-full bg-slate-900" />
                    @error('coverUrl') <span class="mt-1 text-xs text-error">{{ $message }}</span> @enderror
                </label>
                <div class="sm:col-span-2">
                    <button type="submit" class="inline-flex h-8 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">{{ __('Save podcast') }}</button>
                </div>
            </form>
            @if ($spotify?->isReady())
                <div class="mt-4 rounded-lg border border-slate-700 bg-slate-900 p-3" x-data="{ copied: false }">
                    <p class="text-xs text-slate-300">{{ __('Your feed address') }}</p>
                    <div class="mt-1 flex items-center gap-2">
                        <code class="min-w-0 flex-1 truncate text-xs text-slate-100" data-feed-url>{{ route('social.podcast', $spotify->meta('feed_token')) }}</code>
                        <button type="button" class="btn btn-xs btn-ghost"
                                @click="navigator.clipboard.writeText(@js(route('social.podcast', $spotify->meta('feed_token')))); copied = true; setTimeout(() => copied = false, 1500)">
                            <span x-show="!copied">{{ __('Copy') }}</span><span x-show="copied" x-cloak>{{ __('Copied') }}</span>
                        </button>
                    </div>
                    <p class="mt-2 text-xs text-panel-hint">
                        {{ __('In Spotify for Creators choose "Find an existing show" and paste this address. You only do this once.') }}
                        <a href="https://creators.spotify.com" target="_blank" rel="noopener" class="link link-primary">creators.spotify.com</a>
                    </p>
                    <button type="button" wire:click="newFeedAddress" wire:confirm="{{ __('The old address stops working, and Spotify needs the new one. Go on?') }}"
                            class="mt-2 text-2xs text-panel-hint underline hover:text-slate-200">{{ __('New address') }}</button>
                </div>
            @endif
        </div>

        {{-- Skool: no public API, so we make the file and the text, and open the community. --}}
        <div class="border-t border-slate-800 pt-5" data-social-platform="skool">
            <div class="flex items-center gap-3">
                <x-social.platform-mark :platform="\App\Enums\SocialPlatform::Skool" />
                <div>
                    <p class="text-sm font-medium text-slate-100">{{ __('Skool community') }}</p>
                    <p class="text-xs text-panel-hint">{{ __('Skool lets no app post for you. We make the video and the text, and open your community so you can post it.') }}</p>
                </div>
            </div>
            <form wire:submit="saveSkool" class="mt-3 flex items-start gap-2">
                <label class="form-control flex-1">
                    <input type="url" wire:model="skoolUrl" placeholder="https://www.skool.com/your-community" class="input input-sm input-bordered w-full bg-slate-900" aria-label="{{ __('Skool community address') }}" />
                    @error('skoolUrl') <span class="mt-1 text-xs text-error">{{ $message }}</span> @enderror
                </label>
                <button type="submit" class="inline-flex h-8 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">{{ __('Save') }}</button>
            </form>
        </div>
    </div>
</section>
