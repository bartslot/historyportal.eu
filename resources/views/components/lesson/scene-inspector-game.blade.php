@props(['scene' => null, 'games' => collect(), 'quizDraft' => [], 'quizErrors' => [], 'quizSaved' => false, 'quizDifficulty' => 2, 'quizScope' => 'taught', 'quizShuffle' => 'per_player', 'teamDraft' => [], 'teamIsDefault' => true, 'predictDraft' => []])

@php
    $isGenerating = $scene->status === 'generating';
    $gameType = $scene->game_type ?? $scene->lesson->game_type ?? 'strategy';
    $strategyGameId = $scene->strategy_game_id;
    $teamCount = $scene->team_count ?? $scene->lesson->team_count ?? 2;
    $heading = match ($gameType) {
        'quiz' => __('Quiz scene'),
        'debate' => __('Debate scene'),
        'predict' => __('Predict moment'),
        'team' => __('Team game scene'),
        default => __('Strategy game scene'),
    };
@endphp

<div class="space-y-3 text-sm">
    <header>
        <h3 class="font-semibold text-base-content">{{ $heading }}</h3>
        <p class="text-xs text-panel-hint">{{ __('Game element :n of :total', ['n' => $scene->game_segment_index ?? 1, 'total' => $scene->lesson->game_split_count]) }}</p>
    </header>

    <div class="space-y-2">
        <p class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Element type') }}</p>
        <x-ui.segmented panel class="w-full" name="game-type-{{ $scene->id }}" :value="$gameType"
                        :options="[['quiz', __('Quiz')], ['strategy', __('Strategy')], ['debate', __('Debate')], ['team', __('Team game')], ['predict', __('Predict')]]"
                        tab-class="flex-1"
                        on-change="$wire.call('setSceneGameType', {{ $scene->id }}, $event.target.value)" />
    </div>

    @if ($gameType === 'quiz')
        <div class="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
            <label class="form-control">
                <span class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Questions') }}</span>
                <input type="number"
                       wire:model.live="selectedScene.quiz_question_count"
                       wire:change="saveSelected"
                       min="1" max="10"
                       class="input input-sm input-bordered bg-slate-900 mt-1" />
            </label>
            <label class="form-control">
                <span class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Timing') }}</span>
                <select wire:model.live="selectedScene.quiz_timing"
                        wire:change="saveSelected"
                        class="select select-sm select-bordered bg-slate-900 mt-1">
                    <option value="during">{{ __('During lesson') }}</option>
                    <option value="after">{{ __('After lesson') }}</option>
                    <option value="both">{{ __('Both') }}</option>
                </select>
            </label>
        </div>

        {{-- Multiple-choice question editor. Questions are lesson-level (shared across quiz segments);
             each has up to four colour-coded options (A/B/C/D) with exactly one marked correct. This
             is the actual quiz content — the field below is only the spoken intro, not the questions. --}}
        @php $letters = ['A', 'B', 'C', 'D']; $shapes = ['<path d="M12 3 22 20H2z"/>', '<path d="M12 2 22 12 12 22 2 12z"/>', '<circle cx="12" cy="12" r="9.5"/>', '<rect x="3" y="3" width="18" height="18" rx="1"/>']; @endphp   {{-- Kahoot's shapes, QuizOverlay.js ANSWER_SHAPES --}}
        <div data-quiz-section class="space-y-3 border-t border-white/10 pt-3">
            <div class="flex items-center justify-between">
                <p class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Quiz questions') }}</p>
                <span class="text-2xs text-panel-hint">{{ __(':count total', ['count' => count($quizDraft)]) }}</span>
            </div>

            {{-- Difficulty (1-3 stars) + regenerate-all at that level. Difficulty applies to
                 every AI generation: per-question sparkles and the full regenerate. --}}
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                    <span class="text-2xs text-panel-hint">{{ __('Difficulty') }}</span>
                    @foreach ([1 => __('Easy'), 2 => __('Medium'), 3 => __('Hard')] as $level => $label)
                        <button type="button" wire:click="setQuizDifficulty({{ $level }})"
                                class="grid h-8 w-6 place-items-center transition {{ $quizDifficulty >= $level ? 'text-primary hover:text-primary' : 'text-panel-hint hover:text-panel-hint' }}"
                                data-tooltip="{{ $label }}" aria-label="{{ __('Set difficulty to :label', ['label' => $label]) }}"
                                aria-pressed="{{ $quizDifficulty === $level ? 'true' : 'false' }}">
                            <x-icons.star />
                        </button>
                    @endforeach
                    <span class="text-2xs text-panel-hint ml-1">{{ [1 => __('Easy'), 2 => __('Medium'), 3 => __('Hard')][$quizDifficulty] ?? __('Medium') }}</span>
                </div>
                <div class="flex items-center gap-1.5">
                    <span class="text-2xs text-panel-hint">{{ __('Scope') }}</span>
                    <x-ui.segmented panel name="quiz-scope-{{ $scene->id }}" :value="$quizScope"
                                    :options="[['taught', __('Taught so far')], ['full', __('Whole story')]]"
                                    on-change="$wire.call('setQuizScope', $event.target.value)" />
                </div>
                <div class="flex items-center gap-1.5">
                    <span class="text-2xs text-panel-hint">{{ __('Shuffle') }}</span>
                    <select wire:change="setQuizShuffle($event.target.value)" class="select select-xs select-bordered bg-slate-900">
                        <option value="per_player" @selected($quizShuffle === 'per_player')>{{ __('Per player') }}</option>
                        <option value="once" @selected($quizShuffle === 'once')>{{ __('Same for class (digibord/paper)') }}</option>
                        <option value="off" @selected($quizShuffle === 'off')>{{ __('Off') }}</option>
                    </select>
                </div>
                @php $quizHasText = collect($quizDraft)->contains(fn ($q) => trim(($q['question'] ?? '').($q['context'] ?? '')) !== '' || collect($q['options'] ?? [])->contains(fn ($o) => trim((string) $o) !== '')); @endphp
                <button type="button" wire:click="regenerateAllQuizQuestions"
                        @if ($quizHasText) wire:confirm="{{ __('This replaces the questions and answers you have now.') }}" @endif
                        wire:loading.attr="disabled" wire:target="regenerateAllQuizQuestions"
                        class="btn btn-xs btn-outline gap-1" data-quiz-generate>
                    <span wire:loading.remove wire:target="regenerateAllQuizQuestions"><x-icons.ai-generate class="w-3.5 h-3.5" /></span>
                    <span wire:loading wire:target="regenerateAllQuizQuestions" class="loading loading-spinner loading-xs"></span>
                    {{ __('Generate questions and answers') }}
                </button>
            </div>

            @if ($quizScope === 'full')
                {{-- The house notification shape: a neutral card with an accent line and an icon,
                     never a full-bleed colour block. It was `bg-primary/10` with amber text,
                     which spent the warning colour on an explanation; DaisyUI's `alert-info` fixed
                     the colour and broke the shape, painting the whole note bright cyan. --}}
                <div class="flex gap-2 rounded-lg border border-base-300/70 border-l-2 border-l-info bg-base-200/60 px-3 py-2 text-xs text-base-content/80">
                    <x-icons.question-mark-circle class="mt-px h-4 w-4 shrink-0 text-info" />
                    <p>
                    {{ __('Prior-knowledge mode: this quiz may ask about parts of the story the students haven\'t reached yet. It works well as a "what do you already know?" opener. Questions that reach ahead are marked, and students get gentle feedback instead of being graded on guesswork.') }}</p>
                </div>
            @endif

            {{-- By the room it has, not the window's: in the inspector's narrow panel a card takes the whole width. --}}
            <div class="@container">
            <div class="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
            @forelse ($quizDraft as $i => $q)
                @php $isOpen = ($q['type'] ?? 'choice') === 'open'; @endphp
                <div class="rounded-box border border-slate-700/70 bg-base-200/50 p-3 space-y-2"
                     wire:key="quiz-q-{{ $i }}" data-quiz-question="{{ $i }}" data-quiz-type="{{ $isOpen ? 'open' : 'choice' }}">
                    <div class="flex items-center justify-between gap-2">
                        <span class="flex items-center gap-2">
                            <span class="text-2xs font-semibold text-base-content/85">{{ __('Question') }} {{ $i + 1 }}</span>
                            @if (! empty($q['asks_ahead']))
                                <span class="badge badge-xs badge-warning badge-outline gap-1"
                                      data-tooltip="{{ __('Tests material that comes later in the story. Students will be guessing, which is the point of a prior-knowledge check.') }}">
                                    ⤳ {{ __('asks ahead') }}
                                </span>
                            @endif
                        </span>
                        <button type="button" wire:click="removeQuizQuestion({{ $i }})"
                                class="h-8 text-error/80 hover:text-error text-2xs underline">{{ __('Remove') }}</button>
                    </div>

                    {{-- Four answers to pick from, or an answer your class types itself. Switching keeps what was typed. --}}
                    <x-ui.segmented panel name="quiz-type-{{ $scene->id }}-{{ $i }}" :value="$isOpen ? 'open' : 'choice'"
                                    :options="[['choice', __('Multiple choice')], ['open', __('Open question')]]"
                                    on-change="$wire.call('setQuizQuestionType', {{ $i }}, $event.target.value)" />

                    {{-- A line or two your class reads above the question (optional). --}}
                    <label class="flex flex-col gap-1">
                        <span class="text-2xs text-panel-hint">{{ __('Context (optional, shown above the question)') }}</span>
                        <textarea wire:model.live.debounce.800ms="quizDraft.{{ $i }}.context" rows="2" maxlength="300"
                                  placeholder="{{ __('What your class needs to know first') }}"
                                  class="textarea textarea-sm textarea-bordered bg-slate-900 w-full"></textarea>
                    </label>

                    {{-- Question + AI-generate: drafts the question WITH its linked correct answer
                         and three plausible distractors as one unit. --}}
                    <div class="relative">
                        <textarea wire:model.live.debounce.800ms="quizDraft.{{ $i }}.question" rows="2" maxlength="140"
                                  placeholder="{{ __('Type a question, or let AI draft one…') }}"
                                  class="textarea textarea-sm textarea-bordered bg-slate-900 w-full pr-9"></textarea>
                        <button type="button" wire:click="generateQuizQuestion({{ $i }})"
                                wire:loading.attr="disabled" wire:target="generateQuizQuestion({{ $i }})"
                                class="absolute right-1.5 top-1.5 btn btn-xs btn-square btn-ghost text-base-content/70 hover:text-base-content"
                                data-tooltip="{{ __('Generate question + answers with AI (replaces answers too)') }}"
                                aria-label="{{ __('Generate question with AI') }}">
                            <span wire:loading.remove wire:target="generateQuizQuestion({{ $i }})"><x-icons.ai-generate /></span>
                            <span wire:loading wire:target="generateQuizQuestion({{ $i }})" class="loading loading-spinner loading-xs"></span>
                        </button>
                    </div>

                    {{-- A picture the class sees with the question (optional). --}}
                    <div class="flex items-center gap-2" data-quiz-image="{{ $i }}">
                        @if (! empty($q['image_path']))
                            <img src="{{ $q['image_path'] }}" alt="" class="h-12 w-20 shrink-0 rounded-md object-cover ring-1 ring-slate-700" />
                        @endif
                        <label class="btn btn-ghost btn-xs gap-1.5 px-2">
                            <x-icons.arrow-up-tray class="h-3.5 w-3.5" /> {{ empty($q['image_path']) ? __('Add image') : __('Change') }}
                            <input type="file" accept="image/*" wire:model="quizImageUploads.{{ $i }}" class="hidden" />
                        </label>
                        @if (! empty($q['image_path']))
                            <button type="button" wire:click="removeQuizImage({{ $i }})"
                                    class="h-8 text-error/80 hover:text-error text-2xs underline">{{ __('Remove') }}</button>
                        @endif
                        <span wire:loading wire:target="quizImageUploads.{{ $i }}" class="loading loading-spinner loading-xs"></span>
                    </div>
                    @error('quizImageUploads.'.$i) <p class="text-2xs text-error">{{ $message }}</p> @enderror

                    @if ($isOpen)
                        {{-- No answers to pick: your class types one. Nothing marks it right or wrong; the teacher reads them in Results. --}}
                        <label class="flex flex-col gap-1">
                            <span class="text-2xs text-panel-hint">{{ __('Model answer (optional, shown after answering)') }}</span>
                            <textarea wire:model.live.debounce.800ms="quizDraft.{{ $i }}.explanation" rows="2" maxlength="500"
                                      data-quiz-model-answer="{{ $i }}"
                                      placeholder="{{ __('What a good answer says') }}"
                                      class="textarea textarea-sm textarea-bordered bg-slate-900 w-full"></textarea>
                        </label>
                        <p class="text-2xs text-panel-hint">{{ __('Your class types its own answer. It earns no points, and you can read every answer in Results.') }}</p>
                    @else
                    {{-- Answers: drag handle in front to reorder A/B/C/D (Sortable). The correct
                         answer is locked (generated with the question, green) but still reorderable;
                         distractors get their own AI-redraw button. --}}
                    <div class="space-y-1.5"
                         x-data
                         x-init="window.Sortable && Sortable.create($el, {
                             handle: '.quiz-drag-handle',
                             animation: 150,
                             onEnd: (evt) => {
                                 const { oldIndex, newIndex } = evt
                                 if (oldIndex === newIndex) return
                                 // Revert the DOM move — Livewire owns the order and re-renders it,
                                 // otherwise morph and Sortable fight over the same nodes.
                                 evt.from.insertBefore(evt.item, evt.from.children[oldIndex + (newIndex < oldIndex ? 1 : 0)] ?? null)
                                 $wire.moveQuizOption({{ $i }}, oldIndex, newIndex)
                             },
                         })">
                        @foreach ($letters as $oi => $letter)
                            @php $isCorrect = (int) ($q['correct_index'] ?? 0) === $oi; @endphp
                            <div class="flex items-center gap-1.5" wire:key="quiz-q-{{ $i }}-opt-{{ $oi }}">
                                <span class="quiz-drag-handle cursor-grab active:cursor-grabbing text-panel-hint hover:text-slate-300 shrink-0"
                                      data-tooltip="{{ __('Drag to reorder') }}"><x-icons.reorder /></span>
                                <span class="quiz-answer-{{ $oi }} inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md" role="img" aria-label="{{ $letter }}">
                                    <svg viewBox="0 0 24 24" fill="currentColor" class="h-3.5 w-3.5" aria-hidden="true">{!! $shapes[$oi] !!}</svg>
                                </span>

                                @if ($isCorrect)
                                    {{-- Editable like any option — teachers own their answers. Only the
                                         AI-redraw stays distractor-only (a redrawn "correct" answer would
                                         silently change what the question tests). --}}
                                    <input type="text" wire:model.live.debounce.800ms="quizDraft.{{ $i }}.options.{{ $oi }}" maxlength="60"
                                           class="input input-xs input-bordered flex-1 bg-success/10 border-success/50 text-success"
                                           data-tooltip="{{ __('Correct answer. Edit it freely, and drag to reorder.') }}" />
                                    <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-success/20 text-success"
                                          data-tooltip="{{ __('Correct answer') }}" aria-label="{{ __('Correct answer') }}">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="w-3.5 h-3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                                    </span>
                                @else
                                    <input type="text" wire:model.live.debounce.800ms="quizDraft.{{ $i }}.options.{{ $oi }}" maxlength="60"
                                           placeholder="{{ __('Answer') }} {{ $letter }}"
                                           class="input input-xs input-bordered bg-slate-900 flex-1" />
                                    <button type="button" wire:click="regenerateQuizOption({{ $i }}, {{ $oi }})"
                                            wire:loading.attr="disabled" wire:target="regenerateQuizOption({{ $i }}, {{ $oi }})"
                                            class="btn btn-xs btn-square btn-ghost text-panel-hint hover:text-base-content"
                                            data-tooltip="{{ __('Redraw this wrong answer with AI') }}"
                                            aria-label="{{ __('Redraw answer :letter with AI', ['letter' => $letter]) }}">
                                        <span wire:loading.remove wire:target="regenerateQuizOption({{ $i }}, {{ $oi }})"><x-icons.ai-generate /></span>
                                        <span wire:loading wire:target="regenerateQuizOption({{ $i }}, {{ $oi }})" class="loading loading-spinner loading-xs"></span>
                                    </button>
                                @endif
                            </div>
                        @endforeach
                    </div>
                    @endif

                    @if (! empty($quizErrors[$i]))
                        <ul class="text-2xs text-error/80 list-disc list-inside space-y-0.5">
                            @foreach ($quizErrors[$i] as $err)<li>{{ $err }}</li>@endforeach
                        </ul>
                    @endif
                </div>
            @empty
                <p class="text-xs text-panel-hint @3xl:col-span-2">{{ __('No questions yet. Add one below, then hit the sparkle to draft it.') }}</p>
            @endforelse
            </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
                <button type="button" wire:click="addQuizQuestion" class="btn btn-xs btn-outline">+ {{ __('Add question') }}</button>
                {{-- Edits autosave — no manual save button. --}}
                <span wire:loading wire:target="autosaveQuiz, updatedQuizDraft, removeQuizQuestion, moveQuizOption"
                      class="text-2xs text-panel-hint inline-flex items-center gap-1">
                    <span class="loading loading-spinner loading-xs"></span> {{ __('Saving…') }}
                </span>
                @if ($quizSaved)
                    <span wire:loading.remove wire:target="autosaveQuiz, updatedQuizDraft"
                          class="text-2xs text-success">✓ {{ __('Saved automatically') }}</span>
                @endif
            </div>
        </div>
    @endif

    @if ($gameType === 'strategy')
        <div class="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
            <label class="form-control sm:col-span-2">
                <span class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Strategy game') }}</span>
                @if ($games->isEmpty())
                    <p class="mt-1 text-xs text-panel-hint" data-no-strategy-games>{{ __('There are no strategy games in this language yet. The class gets a general team challenge instead.') }}</p>
                @else
                <select wire:model.live="selectedScene.strategy_game_id"
                        wire:change="saveSelected"
                        class="select select-sm select-bordered bg-slate-900 mt-1">
                    <option value="">{{ __('Choose a game') }}</option>
                    @foreach ($games as $game)
                        <option value="{{ $game->id }}" @selected((int) $strategyGameId === (int) $game->id)>{{ $game->title }}</option>
                    @endforeach
                </select>
                @endif
            </label>
            <label class="form-control">
                <span class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Teams') }}</span>
                <input type="number"
                       wire:model.live="selectedScene.team_count"
                       wire:change="saveSelected"
                       min="1" max="8"
                       placeholder="{{ $teamCount }}"
                       class="input input-sm input-bordered bg-slate-900 mt-1" />
            </label>
        </div>
    @endif

    @if ($gameType === 'predict')
        <div class="border-t border-panel-hairline pt-3">
            <x-lesson.scene-inspector-predict :draft="$predictDraft" />
        </div>
    @endif

    @if ($gameType === 'team')
        <div class="border-t border-panel-hairline pt-3">
            <x-lesson.scene-inspector-team :draft="$teamDraft" :is-default="$teamIsDefault" />
        </div>
    @endif

    <div class="space-y-1">
        <p class="text-xs uppercase tracking-wider text-panel-hint">
            @if ($gameType === 'predict')
                {{ __('Spoken question (narrated before the class answers)') }}
            @elseif ($gameType === 'team')
                {{ __('Spoken intro (optional, narrated before the game)') }}
            @elseif ($gameType === 'quiz')
                {{ __('Spoken intro') }} <span class="normal-case text-panel-hint">{{ __('(optional, narrated before the quiz)') }}</span>
            @elseif ($gameType === 'debate')
                {{ __('Debate prompt') }}
            @else
                {{ __('Segment intro') }}
            @endif
        </p>
        <textarea wire:model.blur="selectedScene.script_segment" wire:change="saveSelected" rows="6"
                  class="textarea textarea-sm textarea-bordered bg-slate-900 w-full"></textarea>
        <div class="flex gap-2 flex-wrap">
            @if ($scene->hasFreshAudio() && ! $isGenerating)
                <button type="button" wire:click="playSelected"
                        class="btn btn-xs btn-neutral inline-flex items-center gap-1.5">
                    <x-icons.play class="w-3 h-3" />
                    <span>{{ __('Play') }}</span>
                </button>
            @else
                <button type="button"
                        wire:click="regenerate({{ $scene->id }}, 'audio')"
                        wire:loading.attr="disabled" wire:target="regenerate"
                        @disabled($isGenerating)
                        class="btn btn-xs btn-neutral disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5">
                    @if ($isGenerating)
                        <x-icons.spinner class="w-3 h-3 animate-spin" />
                        <span>{{ __('Re-narrating…') }}</span>
                        <x-ui.elapsed class="opacity-70" />
                    @else
                        <x-icons.regenerate class="w-3 h-3" />
                        <span>{{ __('Re-narrate') }}</span>
                    @endif
                </button>
            @endif
        </div>
    </div>

    <div class="space-y-1">
        <p class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Background image') }}</p>
        {{-- Image thumbnail, regenerate/delete, and motion controls all live in the shared
             skybox-controls slideshow tab — the old duplicate block here showed a second
             Regenerate button and confused teachers. --}}
        <x-lesson.skybox-controls :scene="$scene" />
    </div>

    <label class="form-control">
        <span class="text-xs uppercase tracking-wider text-panel-hint">{{ __('Challenge duration (mm:ss)') }}</span>
        <input type="text"
               x-data="{ v: '{{ sprintf('%d:%02d', intdiv((int) ($scene->duration_seconds ?? 0), 60), ((int) ($scene->duration_seconds ?? 0)) % 60) }}' }"
               x-model="v"
               @blur="
                   const [m, s] = v.split(':').map(Number)
                   $wire.set('selectedScene.duration_seconds', (m*60) + (s||0))
                   $wire.call('saveSelected')"
               class="input input-sm input-bordered bg-slate-900 mt-1" />
    </label>

    <button type="button" wire:click="deleteScene({{ $scene->id }})"
            wire:confirm="Delete this game segment?"
            class="h-8 text-error/80 hover:text-error text-xs underline mt-2">{{ __('Delete segment') }}</button>
</div>
