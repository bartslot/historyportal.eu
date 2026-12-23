{{-- One series for its owner: name, description, the episodes in order, the link that plays them. --}}
<div class="space-y-10">
    <header class="border-b border-slate-800 pb-8">
        <a href="{{ route('teacher.lessons.index') }}" class="text-sm text-panel-hint hover:text-base-content">{{ __('Lessons') }}</a>

        <form wire:submit="save" class="mt-4 grid gap-4 sm:max-w-2xl">
            <label class="grid gap-1">
                <span class="text-sm text-panel-hint">{{ __('Series name') }}</span>
                <input type="text" wire:model="title" maxlength="{{ \App\Models\Series::TITLE_MAX_CHARS }}" class="input w-full" data-series-title />
                @error('title') <span class="text-sm text-error" role="alert">{{ $message }}</span> @enderror
            </label>
            <label class="grid gap-1">
                <span class="text-sm text-panel-hint">{{ __('What the series is about') }}</span>
                <textarea wire:model="description" rows="3" maxlength="{{ \App\Models\Series::DESCRIPTION_MAX_CHARS }}" class="textarea w-full"></textarea>
                @error('description') <span class="text-sm text-error" role="alert">{{ $message }}</span> @enderror
            </label>
            <div>
                <button type="submit" class="btn btn-primary btn-sm">{{ __('Save') }}</button>
            </div>
        </form>
    </header>

    <section aria-label="{{ __('Episodes') }}">
        <h2 class="mb-4 font-history text-xl font-light text-base-content">{{ __('Episodes') }}</h2>

        @if ($this->episodes->isEmpty())
            <p class="rounded-xl border border-dashed border-slate-800 px-6 py-8 text-sm text-panel-hint">
                {{ __('No episodes yet. Add your first lesson below.') }}
            </p>
        @else
            @php
                $seasons = $this->episodes->groupBy(fn ($lesson) => (int) $lesson->season_number);
                $seasonCount = $seasons->count();
            @endphp
            @foreach ($seasons as $seasonNumber => $seasonEpisodes)
            @if ($seasonCount > 1)
                <h3 class="mb-2 mt-6 text-sm font-semibold text-base-content first:mt-0" data-series-season-heading>{{ __('Season :number', ['number' => $seasonNumber]) }}</h3>
            @endif
            <ol class="divide-y divide-slate-800 border-y border-slate-800" data-series-episodes>
                @foreach ($seasonEpisodes as $lesson)
                    <li class="flex items-center gap-4 py-3" wire:key="episode-{{ $lesson->id }}-{{ $lesson->season_number }}-{{ $seasonCount }}">
                        <span class="w-8 shrink-0 text-center font-history text-2xl font-light text-panel-hint">{{ $lesson->episode_number }}</span>
                        <span class="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                            @if ($image = $lesson->cardImageUrl())
                                <img src="{{ $image }}" alt="" loading="lazy" decoding="async" class="h-full w-full object-cover">
                            @endif
                        </span>
                        <span class="min-w-0 flex-1">
                            <a href="{{ route('teacher.lessons.show', $lesson) }}" class="block truncate font-semibold text-base-content hover:text-primary">{{ $lesson->title ?: $lesson->topic }}</a>
                            <span class="text-sm text-panel-hint">{{ $lesson->status->label() }}</span>
                        </span>
                        <span class="flex shrink-0 items-center gap-1">
                            {{-- Which season the episode is in. The last option opens a new season; a season
                                 with only this episode has none, moving it on would leave the same season. --}}
                            <select class="select select-sm w-auto" aria-label="{{ __('Season') }}" data-series-episode-season
                                    x-data @change="$wire.season({{ $lesson->id }}, Number($event.target.value))">
                                @for ($n = 1; $n <= $seasonCount; $n++)
                                    <option value="{{ $n }}" @selected($n === (int) $seasonNumber)>{{ __('Season :number', ['number' => $n]) }}</option>
                                @endfor
                                @if ($seasonEpisodes->count() > 1 || (int) $seasonNumber !== $seasonCount)
                                    <option value="{{ $seasonCount + 1 }}">{{ __('New season') }}</option>
                                @endif
                            </select>
                            <button type="button" class="btn btn-ghost btn-sm btn-square" wire:click="move({{ $lesson->id }}, -1)"
                                    @disabled($loop->first) data-tooltip="{{ __('Earlier') }}" aria-label="{{ __('Earlier') }}">
                                <x-icons.chevron-down class="h-4 w-4 rotate-180" />
                            </button>
                            <button type="button" class="btn btn-ghost btn-sm btn-square" wire:click="move({{ $lesson->id }}, 1)"
                                    @disabled($loop->last) data-tooltip="{{ __('Later') }}" aria-label="{{ __('Later') }}">
                                <x-icons.chevron-down class="h-4 w-4" />
                            </button>
                            <button type="button" class="btn btn-ghost btn-sm" wire:click="remove({{ $lesson->id }})">
                                {{ __('Take out') }}
                            </button>
                        </span>
                    </li>
                @endforeach
            </ol>
            @endforeach
        @endif

        @if ($this->available->isNotEmpty())
            <label class="mt-6 grid gap-1 sm:max-w-md">
                <span class="text-sm text-panel-hint">{{ __('Add a lesson') }}</span>
                <select class="select w-full" data-series-add
                        x-data @change="if ($event.target.value) { $wire.add(Number($event.target.value)); $event.target.value = '' }">
                    <option value="">{{ __('Choose a lesson') }}</option>
                    @foreach ($this->available as $lesson)
                        <option value="{{ $lesson->id }}" wire:key="available-{{ $lesson->id }}">
                            {{ $lesson->title ?: $lesson->topic }}@if ($lesson->series) ({{ __('now in :series', ['series' => $lesson->series->title]) }})@endif
                        </option>
                    @endforeach
                </select>
            </label>
        @endif
    </section>

    <section aria-label="{{ __('Share') }}" class="sm:max-w-2xl">
        <h2 class="mb-2 font-history text-xl font-light text-base-content">{{ __('Share') }}</h2>
        <p class="mb-3 text-sm text-panel-hint">
            {{ __('One link for the whole series. It shows the published episodes in order; each one ends with the next.') }}
        </p>
        <div class="flex items-center gap-2" x-data="{ copied: false }">
            <input type="text" readonly value="{{ route('series.show', $series->code) }}" class="input w-full font-mono text-sm" x-ref="link" @focus="$el.select()" />
            <button type="button" class="btn btn-sm shrink-0"
                    @click="navigator.clipboard.writeText($refs.link.value).then(() => { copied = true; setTimeout(() => copied = false, 2000) })">
                <span x-show="!copied">{{ __('Copy link') }}</span>
                <span x-show="copied" x-cloak>{{ __('Copied') }}</span>
            </button>
        </div>
    </section>

    <section class="border-t border-slate-800 pt-6">
        <button type="button" class="btn btn-ghost btn-sm text-error" wire:click="delete"
                wire:confirm="{{ __('Delete this series? Its lessons stay in your library as lessons on their own.') }}">
            {{ __('Delete series') }}
        </button>
    </section>
</div>
