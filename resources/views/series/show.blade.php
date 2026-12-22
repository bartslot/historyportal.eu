{{-- A series by its link (/series/CODE): its episodes in order, each opening in the player. --}}
<x-layouts.landing :title="$series->title">
    <x-slot:head>
        <meta name="robots" content="noindex">
    </x-slot:head>

    <x-landing.header />

    <main class="mx-auto max-w-4xl px-4 pb-16 pt-32 sm:px-6 lg:px-8">
        <header class="max-w-3xl">
            <h1 class="font-history text-4xl font-light tracking-tight text-white sm:text-5xl">{{ $series->title }}</h1>
            @if ($series->description)
                <p class="mt-5 text-lg leading-relaxed text-base-content/70">{{ $series->description }}</p>
            @endif
            <p class="mt-3 text-sm text-base-content/70">
                {{ trans_choice(':count episode|:count episodes', $episodes->count(), ['count' => $episodes->count()]) }}
            </p>
        </header>

        <ol class="mt-10 divide-y divide-slate-800 border-y border-slate-800">
            @foreach ($episodes as $lesson)
                <li>
                    <a href="{{ route('lesson.play', ['lessonCode' => $lesson->lesson_code]) }}"
                       class="group flex items-center gap-4 py-4 sm:gap-6">
                        <span class="w-8 shrink-0 text-center font-history text-2xl font-light text-base-content/70">{{ $lesson->episode_number }}</span>
                        <span class="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-slate-900 sm:w-44">
                            @if ($image = $lesson->cardImageUrl())
                                <img src="{{ $image }}" alt="" loading="lazy" decoding="async"
                                     class="h-full w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none">
                            @endif
                        </span>
                        <span class="min-w-0 flex-1">
                            <span class="block text-base font-semibold text-base-content group-hover:text-primary sm:text-lg">{{ $lesson->title ?: $lesson->topic }}</span>
                            @if ($minutes = $lesson->estimatedMinutes())
                                <span class="mt-1 block text-sm text-base-content/70">{{ __(':minutes min', ['minutes' => $minutes]) }}</span>
                            @endif
                        </span>
                        <span class="btn btn-primary btn-sm shrink-0">{{ __('Play') }}</span>
                    </a>
                </li>
            @endforeach
        </ol>
    </main>
</x-layouts.landing>
