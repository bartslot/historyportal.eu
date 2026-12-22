<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\LessonStatus;
use App\Models\Lesson;
use App\Models\StrategyGame;
use App\Services\Captions\CaptionTranslator;
use App\Support\LessonCode;
use App\Support\Locales;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Cache;
use Illuminate\View\View;

class LessonPlayerController extends Controller
{
    public function __invoke(Request $request, string $lessonCode): View|RedirectResponse
    {
        $code = strtoupper($lessonCode);
        $playableStatuses = array_column([LessonStatus::Published, LessonStatus::Previewable], 'value');

        // Published lessons are static content. Cache the heavy eager-loaded payload
        // (scenes + strategyGame + narrator + source) for 30 min against the remote Supabase DB —
        // this is what takes the player from ~3s to ~40ms per open. The key is busted on any
        // Lesson save (see Lesson::booted). Only a *found* lesson is cached: Cache::remember
        // treats a null return as a miss, so unpublished/invalid codes fall through every time.
        $lesson = Cache::remember("lesson.player.{$code}", now()->addMinutes(30), function () use ($code, $playableStatuses) {
            $lesson = Lesson::where('lesson_code', $code)
                ->whereIn('status', $playableStatuses)
                // A private lesson plays only through the owner's path below (LessonVisibility).
                ->openByCode()
                // Same rule as the catalogue: no scenes, nothing to play. Without this the player
                // renders its whole chrome around an empty stage and the class sits looking at it.
                ->has('scenes')
                ->with(['strategyGame', 'narrator', 'source', 'scenes'])
                ->first();

            if (! $lesson) {
                return null;
            }

            // Auto-match a strategy game if none assigned, but only for a lesson that plays one:
            // the matcher falls back to the first active game, so every other lesson used to get
            // "Cross the Rubicon" pinned on it. The update persists, so this runs once.
            $playsStrategy = $lesson->game_type === 'strategy'
                || $lesson->scenes->contains(fn ($s) => $s->kind === 'game' && $s->game_type === 'strategy');
            if (! $lesson->strategy_game_id && $playsStrategy) {
                $game = StrategyGame::matchForLesson($lesson);
                if ($game) {
                    $lesson->update(['strategy_game_id' => $game->id]);
                    $lesson->setRelation('strategyGame', $game);
                }
            }

            return $lesson;
        });

        // The owner, an admin and the editors the owner added can preview it regardless of status (User::canEdit).
        // This path depends on the authenticated user, so it is intentionally never cached.
        if (! $lesson && auth()->check()) {
            $candidate = Lesson::where('lesson_code', $code)
                ->with(['strategyGame', 'narrator', 'source', 'scenes'])
                ->first();
            $lesson = $candidate && auth()->user()->canEdit($candidate) ? $candidate : null;
        }

        if (! $lesson) {
            // The teacher changed the code; the old one on the board still opens the lesson.
            $current = LessonCode::redirectFor($code);
            if ($current !== null && $current !== $code) {
                return redirect()->route('lesson.play', ['lessonCode' => $current] + $request->query());
            }

            abort(404, 'Lesson not found or not yet published.');
        }

        // A game pinned before games had a language ("Cross the Rubicon" on every lesson) stays
        // off a lesson in another language: the brief falls back to the general team challenge.
        if ($lesson->strategyGame && ! $lesson->strategyGame->speaks($lesson)) {
            $lesson->setRelation('strategyGame', null);
        }

        // The player speaks the LESSON's language (buttons, quiz, pause and score screens), not the
        // visitor's: the class is following an Italian lesson. Unshipped languages keep the UI locale.
        if (Locales::isSupported($lesson->language)) {
            App::setLocale($lesson->language);
            Carbon::setLocale($lesson->language);
        }

        $translations = $lesson->translations();
        $audioLanguages = $this->audioLanguages($lesson, $translations);

        // Which episode of a series this is, and the next one. Outside the cached payload on
        // purpose: publishing episode 2 must show on episode 1's end screen at once.
        $episode = $lesson->episode();

        return view('lesson.player', compact('lesson', 'translations', 'audioLanguages', 'episode'));
    }

    /**
     * The Audio column of the subtitle panel: this lesson and its translation_group siblings, each
     * a lesson of its own. `same_scenes` says the sibling has the same scene kinds in the same
     * order, so switching can land on the scene the class is watching; otherwise it starts over.
     *
     * @return list<array{code: string, name: string, url: string, current: bool, same_scenes: bool}>
     */
    private function audioLanguages(Lesson $lesson, \Illuminate\Database\Eloquent\Collection $translations): array
    {
        $kinds = $lesson->scenes->sortBy('order')->pluck('kind')->values()->all();

        return collect([$lesson])->merge($translations)->map(fn (Lesson $l) => [
            'code' => (string) $l->language,
            'name' => CaptionTranslator::LANGUAGES[$l->language] ?? Locales::name((string) $l->language),
            'url' => route('lesson.play', ['lessonCode' => $l->lesson_code]),
            'current' => $l->is($lesson),
            'same_scenes' => $l->is($lesson) || $l->scenes()->ordered()->pluck('kind')->all() === $kinds,
        ])->values()->all();
    }
}
