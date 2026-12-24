{{-- A series by its link (/series/CODE), laid out as a streaming service lays out a show: one big
     picture with the name and Play, the facts in one line, then the episodes of one season at a time. --}}
@php
    $first = $episodes->first();
    $hero = $first->titleBgUrl() ?? $first->cardImageUrl();
    $facts = array_filter([
        $seasons->count() > 1 ? trans_choice(':count season|:count seasons', $seasons->count(), ['count' => $seasons->count()]) : null,
        trans_choice(':count episode|:count episodes', $episodes->count(), ['count' => $episodes->count()]),
        // A bare number ("10") says nothing without its school system; a written level does.
        is_numeric($first->grade_level) ? null : $first->grade_level,
    ]);
@endphp
<x-layouts.landing :title="$series->title">
    <x-slot:head>
        <meta name="robots" content="noindex">
    </x-slot:head>

    <x-landing.header />

    <main class="pb-20" x-data="{ season: {{ (int) $seasons->keys()->first() }} }">
        <header class="relative isolate flex min-h-[26rem] items-end overflow-hidden sm:min-h-[62vh]" data-series-hero>
            @if ($hero)
                {{-- Picture and scrim dissolve into the page together, by a mask, so neither needs to know
                     the colour under it; the scrim only keeps the white type readable on a bright painting. --}}
                <div class="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_45%,transparent)]">
                    <img src="{{ $hero }}" alt="" fetchpriority="high" decoding="async" class="h-full w-full object-cover">
                    <div class="absolute inset-0 bg-linear-to-r from-base-100/80 via-base-100/35 to-transparent"></div>
                </div>
            @endif
            <div class="mx-auto w-full max-w-7xl px-4 pb-10 pt-32 sm:px-6 lg:px-8">
                <h1 class="font-history text-5xl font-light tracking-tight text-white sm:text-7xl">{{ $series->title }}</h1>
                <p class="mt-4 text-sm font-semibold text-white" data-series-facts>{{ implode(' · ', $facts) }}</p>
                @if ($series->description)
                    <p class="mt-4 max-w-2xl text-lg leading-relaxed text-white">{{ $series->description }}</p>
                @endif
                <a href="{{ route('lesson.play', ['lessonCode' => $first->lesson_code]) }}" class="btn btn-primary mt-7 h-11 gap-2 px-7" data-series-play>
                    <x-icons.play class="h-4 w-4" />
                    {{ __('Play') }}
                </a>
            </div>
        </header>

        <section class="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="series-episodes">
            <div class="flex flex-wrap items-center gap-4">
                <h2 id="series-episodes" class="font-history text-3xl font-light text-white">{{ __('Episodes') }}</h2>
                @if ($seasons->count() > 1)
                    <select x-model.number="season" class="select h-11 w-auto" aria-label="{{ __('Season') }}" data-series-season>
                        @foreach ($seasons->keys() as $number)
                            <option value="{{ $number }}">{{ __('Season :number', ['number' => $number]) }}</option>
                        @endforeach
                    </select>
                @endif
            </div>

            @foreach ($seasons as $number => $seasonEpisodes)
                <ol class="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-season="{{ $number }}"
                    @if ($seasons->count() > 1) x-show="season === {{ (int) $number }}" @if (! $loop->first) x-cloak @endif @endif>
                    @foreach ($seasonEpisodes as $lesson)
                        <li>
                            <a href="{{ route('lesson.play', ['lessonCode' => $lesson->lesson_code]) }}" class="group block" data-series-episode>
                                <span class="relative block aspect-video overflow-hidden rounded-xl border border-white/10 bg-white/5">
                                    @if ($image = $lesson->cardImageUrl() ?? $lesson->titleBgUrl())
                                        <img src="{{ $image }}" alt="" loading="lazy" decoding="async"
                                             class="h-full w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none">
                                    @endif
                                    <span class="absolute inset-0 flex items-center justify-center bg-base-100/40 opacity-0 transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                                        <span class="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-ink"><x-icons.play class="h-4 w-4" /></span>
                                    </span>
                                    @if ($minutes = $lesson->estimatedMinutes())
                                        <span class="absolute bottom-2 right-2 rounded-md bg-base-100/85 px-2 py-0.5 text-xs font-semibold text-white">{{ __(':minutes min', ['minutes' => $minutes]) }}</span>
                                    @endif
                                </span>
                                <span class="mt-3 block text-base font-semibold text-white">{{ $lesson->episode_number }}. {{ $lesson->title ?: $lesson->topic }}</span>
                                @if ($lesson->details)
                                    <span class="mt-1 line-clamp-3 block text-sm leading-relaxed text-base-content/70">{{ $lesson->details }}</span>
                                @endif
                            </a>
                        </li>
                    @endforeach
                </ol>
            @endforeach
        </section>
    </main>
</x-layouts.landing>
