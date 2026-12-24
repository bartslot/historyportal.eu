{{-- Lesson shelves — Netflix-style: one SECTION per place group (Netherlands / France / …),
     stacked vertically, each a title over a horizontal snap-scroll row of poster cards.
     Shared by the Dashboard (/teacher) and the Lessons page (/teacher/lessons).
     Needs: $shelves (label + lessons), $lessonCount, $lessonLimit; $seriesCards (App\Models\Series,
     episodes loaded) for the Series shelf. --}}
<div class="space-y-10">
    {{-- Series first: one card per series, which opens its episodes. Its lessons are not on the shelves below. --}}
    @if(filled($seriesCards ?? null))
        <section aria-label="{{ __('Series') }}">
            <h2 class="mb-4 font-history text-xl font-light text-slate-100">{{ __('Series') }}</h2>
            <div class="relative">
                <x-carousel aria-label="{{ __('Series') }}">
                    @foreach($seriesCards as $seriesCard)
                        <a href="{{ route('teacher.series.show', $seriesCard) }}" data-series-card
                           class="carousel-cell group relative mx-2 block aspect-2/3 w-52 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition duration-300 hover:border-primary/40 sm:w-[15rem]">
                            @if($seriesImage = $seriesCard->cardImageUrl())
                                <img src="{{ $seriesImage }}" alt="" loading="lazy" decoding="async"
                                     class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]">
                            @else
                                <div class="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
                                    <x-icons.building-library class="h-10 w-10 text-panel-hint" />
                                </div>
                            @endif
                            <div class="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent"></div>
                            <div class="absolute inset-x-0 bottom-0 p-4">
                                <h4 class="text-base font-semibold leading-snug text-slate-100">{{ $seriesCard->title }}</h4>
                                <p class="mt-1 text-xs text-slate-300">
                                    @php $seasonTotal = $seriesCard->episodes->pluck('season_number')->unique()->count(); @endphp
                                    {{-- As a streaming service counts a show: its seasons once it has more than one, else its episodes. --}}
                                    {{ $seasonTotal > 1
                                        ? trans_choice(':count season|:count seasons', $seasonTotal, ['count' => $seasonTotal])
                                        : trans_choice(':count episode|:count episodes', $seriesCard->episodes->count(), ['count' => $seriesCard->episodes->count()]) }}
                                </p>
                            </div>
                        </a>
                    @endforeach
                </x-carousel>
            </div>
        </section>
    @endif

    @if(empty($shelves) && blank($seriesCards ?? null))
        <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 px-6 py-12 text-center">
            <x-icons.building-library class="h-8 w-8 text-panel-hint" />
            <p class="mt-3 text-sm font-medium text-slate-300">{{ __('No lessons yet') }}</p>
            <p class="mt-1 text-sm text-panel-hint">{{ __('Create a lesson to get started.') }}</p>
            <a href="{{ route('teacher.lessons.chat') }}" class="btn btn-primary btn-sm mt-5">
                <x-icons.sparkles class="h-4 w-4" />
                {{ __('Create lesson') }}
            </a>
        </div>
    @elseif(! empty($shelves))
        @foreach($shelves as $shelf)
            <section aria-label="{{ __($shelf['label']) }}">
                <h2 class="mb-4 font-history text-xl font-light text-slate-100">{{ __($shelf['label']) }}</h2>

                {{-- The shared carousel — same drag/swipe/arrows as the landing shelves. It brings
                     its own arrow buttons, so the hand-rolled scroll-by-a-page pair that used to
                     live here is gone. --}}
                <div class="relative">
                    <x-carousel aria-label="{{ __($shelf['label']) }}">
                        @foreach($shelf['lessons'] as $lesson)
                            @php
                                $cardImage = $lesson->tallCardImageUrl();   // a 2:3 card: the upright poster when there is one
                                $isGenerating = $lesson->status->isGenerating();
                                // Open an existing lesson on Preview; see Lesson::cardEntryStep().
                                $entryStep = $lesson->cardEntryStep();
                                $statusClass = match($lesson->status) {
                                    \App\Enums\LessonStatus::Failed => 'bg-error',
                                    \App\Enums\LessonStatus::Ready,
                                    \App\Enums\LessonStatus::Published,
                                    \App\Enums\LessonStatus::Previewable,
                                    \App\Enums\LessonStatus::Configuring => 'bg-success',
                                    default => 'bg-primary',
                                };
                            @endphp

                            {{-- Poster card: full-height image, title-only over a bottom shadow scrim.
                                 The whole card opens the lesson on Preview once it has scenes, and
                                 otherwise resumes the wizard where the teacher left off. --}}
                            <a href="{{ $entryStep
                                    ? route('teacher.lessons.wizard', ['lesson' => $lesson->id, 'step' => $entryStep])
                                    : route('teacher.lessons.show', $lesson) }}"
                               class="carousel-cell group relative mx-2 block aspect-2/3 w-52 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition duration-300 hover:border-primary/40 sm:w-[15rem]">
                                @if($cardImage)
                                    <img
                                        src="{{ $cardImage }}"
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                                    >
                                @else
                                    <div class="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950">
                                        <x-icons.building-library class="h-10 w-10 text-panel-hint" />
                                    </div>
                                @endif

                                {{-- Shadow fading in over the image — the only backdrop the title gets. --}}
                                <div class="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent"></div>

                                <div class="absolute left-3 top-3 opacity-0 flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2.5 py-1 backdrop-blur-sm group-hover:opacity-100 transition duration-300">
                                    <span class="h-1.5 w-1.5 rounded-full {{ $statusClass }} {{ $isGenerating ? 'animate-pulse' : '' }}"></span>
                                    <span class="text-2xs text-slate-300">{{ $lesson->status->label() }}</span>
                                </div>

                                <h4 class="absolute inset-x-0 bottom-0 group-hover:translate-y-[-2em] p-4 text-base font-semibold leading-snug text-slate-100 group-hover:opacity-100 transition-transform">
                                    {{ $lesson->title ?: $lesson->topic }}
                                </h4>
                                <p class="absolute opacity-0 left-3 bottom-3 rounded-full border border-white/20 px-2 py-1 text-xs text-white bg-white/20 backdrop-blur-sm group-hover:opacity-100 transition-opacity">
                                    {{ __('Grade :grade', ['grade' => $lesson->grade ?: $lesson->grade_level ?: '—']) }}
                                    @if($minutes = $lesson->estimatedMinutes())
                                        · ≈ {{ $minutes }} min
                                    @endif
                                </p>
                            </a>
                        @endforeach
                    </x-carousel>
                </div>
            </section>
        @endforeach

        @if($lessonCount > $lessonLimit)
            <p class="text-right text-xs text-panel-hint">
                {{ __('Showing the :count most recent lessons.', ['count' => $lessonLimit]) }}
            </p>
        @endif
    @endif
</div>

{{-- Lessons another teacher added this account to as an editor (lesson_editors): they open in the editor. --}}
@if(filled($editingLessons ?? null))
    <section aria-label="{{ __('Edit with others') }}" class="mt-10">
        <h2 class="mb-4 font-history text-xl font-light">{{ __('Edit with others') }}</h2>
        <div class="relative">
            <x-carousel aria-label="{{ __('Edit with others') }}">
                @foreach($editingLessons as $lesson)
                    <a href="{{ route('teacher.lessons.show', $lesson) }}"
                       class="group relative block aspect-[2/3] w-40 shrink-0 overflow-hidden rounded-2xl border border-base-300 bg-base-200 sm:w-44"
                       aria-label="{{ $lesson->title ?: $lesson->topic }}">
                        @if($lesson->tallCardImageUrl())
                            <img src="{{ $lesson->tallCardImageUrl() }}" alt=""
                                 class="h-full w-full object-cover transition duration-300 group-hover:scale-105">
                        @endif
                        <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-base-300 via-base-300/70 to-transparent p-3 pt-10">
                            <p class="line-clamp-2 text-sm font-semibold">{{ $lesson->title ?: $lesson->topic }}</p>
                            <p class="mt-0.5 text-prose text-panel-hint">{{ $lesson->teacher?->name }}</p>
                        </div>
                    </a>
                @endforeach
            </x-carousel>
        </div>
    </section>
@endif

{{-- Shared by other teachers. Its own shelf, not mixed into the theme groups above: a shared
     lesson behaves differently — it opens and it copies, it does not edit. --}}
@if(!empty($sharedLessons) && count($sharedLessons))
    <section aria-label="{{ __('Shared by other teachers') }}" class="mt-10">
        <h2 class="mb-1 font-history text-xl font-light text-slate-100">{{ __('Shared by other teachers') }}</h2>
        <p class="mb-4 text-sm text-panel-hint">
            {{ __('Take a copy to change one for your own class. The original stays with its author.') }}
        </p>

        <div class="relative">
            <x-carousel aria-label="{{ __('Shared by other teachers') }}">
                @foreach($sharedLessons as $lesson)
                    <div class="group relative block aspect-[2/3] w-40 shrink-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 sm:w-44">
                        <a href="{{ route('lesson.play', ['lessonCode' => $lesson->lesson_code]) }}"
                           class="absolute inset-0"
                           aria-label="{{ $lesson->title ?: $lesson->topic }}">
                            @if($lesson->tallCardImageUrl())
                                <img src="{{ $lesson->tallCardImageUrl() }}" alt=""
                                     class="h-full w-full object-cover transition duration-300 group-hover:scale-105">
                            @endif
                            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-3 pt-10">
                                <p class="line-clamp-2 text-sm font-semibold text-slate-100">{{ $lesson->title ?: $lesson->topic }}</p>
                                <p class="mt-0.5 text-prose text-panel-hint">{{ $lesson->teacher?->name }}</p>
                            </div>
                        </a>

                        {{-- Sits ABOVE the card link, so copying never opens the player by accident. --}}
                        <form method="POST" action="{{ route('teacher.lessons.copy', $lesson) }}"
                              class="absolute right-2 top-2 z-10">
                            @csrf
                            <button type="submit" class="btn btn-xs btn-primary"
                                    data-tooltip="{{ __('Copy to my lessons') }}">
                                {{ __('Copy') }}
                            </button>
                        </form>
                    </div>
                @endforeach
            </x-carousel>
        </div>
    </section>
@endif
