<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Lesson;
use App\Models\QuizAnswer;
use App\Models\QuizScore;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

/**
 * All report math for the teacher results pages. Pure reads over quiz_scores +
 * quiz_answers SNAPSHOTS (never joins live quiz_questions — they get regenerated).
 * Needs-help rule (Kahoot-inspired): correct-rate < 50% on non-asks-ahead answers.
 * Open questions (is_open) are never right or wrong: they stay out of every rate and are listed,
 * answer by answer, in openAnswers().
 */
final class LessonResults
{
    public const NEEDS_HELP_BELOW_PCT = 50;

    public const DIFFICULT_BELOW_PCT = 50;

    public function __construct(
        private readonly Lesson $lesson,
        private readonly ?int $classroomId = null,
        private readonly ?CarbonInterface $from = null,
        private readonly ?CarbonInterface $to = null,
    ) {}

    /** @var \Illuminate\Support\Collection<int, QuizScore>|null */
    private ?\Illuminate\Support\Collection $scoresCache = null;

    /** @return Collection<int, QuizScore> */
    private function scores(): Collection
    {
        return $this->scoresCache ??= QuizScore::with(['answers', 'member'])
            ->where('lesson_id', $this->lesson->id)
            ->when($this->classroomId, fn ($q) => $q->whereHas(
                'member', fn ($m) => $m->where('classroom_id', $this->classroomId),
            ))
            ->when($this->from, fn ($q) => $q->where('created_at', '>=', $this->from))
            ->when($this->to, fn ($q) => $q->where('created_at', '<=', $this->to))
            ->orderByDesc('score')->orderBy('id')
            ->get()
            // A run with nothing answered (opened a quiz, then left) is not a player: it padded the
            // 30 Nov list with 0/0 rows. Kept in the database, left out of every row and count.
            ->reject(fn (QuizScore $s) => (int) $s->total === 0
                && $s->answers->every(fn (QuizAnswer $a) => trim((string) $a->chosen_text) === ''))
            ->values();
    }

    /**
     * Correct-rate (0-100, rounded) over non-asks-ahead answers; null when no gradable answers.
     *
     * @param  Collection<int, QuizScore>  $runs  one child's runs (one per quiz scene)
     */
    private function gradableRate(Collection $runs): ?int
    {
        $gradable = $runs->flatMap(fn (QuizScore $s) => $s->answers->where('asks_ahead', false)->where('is_open', false));
        if ($gradable->isEmpty()) {
            // Legacy rows without answer snapshots: fall back to the aggregate.
            $total = $runs->sum('total');

            return $total > 0 ? (int) round($runs->sum('correct') / $total * 100) : null;
        }

        return (int) round($gradable->where('was_correct', true)->count() / $gradable->count() * 100);
    }

    /**
     * One entry per CHILD, not per run. A lesson with several quiz scenes stores a run per scene
     * (QuizLeaderboardController), so listing runs split every child into partial scores that never
     * added up. Same identity rule as the public board: roster member, else nickname ignoring case.
     *
     * @return Collection<int, Collection<int, QuizScore>>
     */
    private function playerRuns(): Collection
    {
        // A child is one child within one class session: the 08:45 Emma and the 14:00 Emma are two.
        return $this->sessionClusters()
            ->flatMap(fn (Collection $session) => $session->groupBy(fn (QuizScore $s) => $this->identityKey($s))->values())
            ->sortBy([
                fn (Collection $a, Collection $b) => $b->sum('score') <=> $a->sum('score'),
                fn (Collection $a, Collection $b) => $a->first()->id <=> $b->first()->id,
            ])
            ->values();
    }

    /** Same identity rule as the public board: roster member, else nickname ignoring case. */
    private function identityKey(QuizScore $score): string
    {
        return $score->classroom_member_id !== null
            ? 'member:'.$score->classroom_member_id
            : 'nick:'.mb_strtolower(trim((string) $score->nickname));
    }

    /**
     * This view's runs split into class sessions (QuizScore::sessions), oldest first.
     *
     * @return Collection<int, Collection<int, QuizScore>>
     */
    private function sessionClusters(): Collection
    {
        return QuizScore::sessions($this->scores());
    }

    /**
     * The class sessions in this view, newest first, for the session picker.
     *
     * @return list<array{starts_at: \Carbon\CarbonInterface, ends_at: \Carbon\CarbonInterface, children: int}>
     */
    public function sessions(): array
    {
        return $this->sessionClusters()
            ->map(fn (Collection $session) => [
                'starts_at' => $session->min('created_at'),
                'ends_at' => $session->max('updated_at'),
                'children' => $session->map(fn (QuizScore $s) => $this->identityKey($s))->unique()->count(),
            ])
            ->reverse()->values()->all();
    }

    /**
     * One child's telemetry over all their quizzes: the longest same-position streak, and the
     * rushed answers and tab exits added up. Null when no run sent any.
     *
     * @param  Collection<int, QuizScore>  $runs
     * @return array{same_letter_streak: int, rapid_guesses: int, focus_drops: int}|null
     */
    private function combinedIntegrity(Collection $runs): ?array
    {
        $readings = $runs->pluck('integrity')->filter();
        if ($readings->isEmpty()) {
            return null;
        }

        return [
            'same_letter_streak' => (int) $readings->max(fn (array $r) => (int) ($r['same_letter_streak'] ?? 0)),
            'rapid_guesses' => (int) $readings->sum(fn (array $r) => (int) ($r['rapid_guesses'] ?? 0)),
            'focus_drops' => (int) $readings->sum(fn (array $r) => (int) ($r['focus_drops'] ?? 0)),
        ];
    }

    /**
     * @param  Collection<int, QuizScore>  $runs
     * @return array<string, mixed>
     */
    private function playerRow(Collection $runs): array
    {
        $first = $runs->first();
        $latest = $runs->last();
        $pct = $this->gradableRate($runs);

        return [
            'score_id' => $first->id,
            'name' => $this->nameFor($first),
            'score' => (int) $runs->sum('score'),
            'correct' => (int) $runs->sum('correct'),
            'total' => (int) $runs->sum('total'),
            'pct' => $pct,
            'needs_help' => ($pct ?? 100) < self::NEEDS_HELP_BELOW_PCT,
            'source' => $first->source,
            // Worst-looking reading wins, as on the public board.
            'integrity' => $this->combinedIntegrity($runs),
            'played_at' => $latest->created_at,
        ];
    }

    /** @return array{players: int, avg_correct_pct: int, needs_help: list<array{name: string, score_id: int, pct: int}>, leaderboard: list<array<string, mixed>>} */
    public function overview(): array
    {
        $scores = $this->scores();

        $gradable = $scores->flatMap(fn (QuizScore $s) => $s->answers->where('asks_ahead', false)->where('is_open', false));
        // Answer-weighted, not player-averaged: correct answers ÷ total gradable answers across
        // all players. Intentional — a strong minority should not get averaged away by weaker players.
        $avg = $gradable->isNotEmpty()
            ? (int) round($gradable->where('was_correct', true)->count() / $gradable->count() * 100)
            : 0;

        $leaderboard = $this->players();

        $needsHelp = collect($leaderboard)
            ->filter(fn (array $row) => $row['pct'] !== null && $row['pct'] < self::NEEDS_HELP_BELOW_PCT)
            ->map(fn (array $row) => ['name' => $row['name'], 'score_id' => $row['score_id'], 'pct' => $row['pct']])
            ->values()->all();

        return [
            'players' => count($leaderboard),
            'avg_correct_pct' => $avg,
            'needs_help' => $needsHelp,
            'leaderboard' => $leaderboard,
        ];
    }

    /** @return list<array{question_text: string, correct_pct: int, answered: int, asks_ahead: bool, missed_by: list<string>}> */
    public function difficultQuestions(): array
    {
        return collect($this->questionBreakdown())
            ->filter(fn (array $q) => $q['correct_pct'] < self::DIFFICULT_BELOW_PCT)
            ->sortBy('correct_pct')->values()->all();
    }

    /** Every question (snapshot-grouped), ranked worst-first, with answer distribution. */
    public function questionBreakdown(): array
    {
        $answers = QuizAnswer::whereIn(
            'quiz_score_id', $this->scores()->pluck('id'),
        )->where('is_open', false)->get()->groupBy('question_text');

        $scoresById = $this->scores()->keyBy('id');

        return $answers->map(function (Collection $group, string $questionText) use ($scoresById) {
            $distribution = $group->groupBy('chosen_text')
                ->map(fn (Collection $picks) => $picks->count())
                ->sortDesc()->all();

            return [
                'question_text' => $questionText,
                'answered' => $group->count(),
                'correct_pct' => (int) round($group->where('was_correct', true)->count() / max(1, $group->count()) * 100),
                'asks_ahead' => (bool) $group->first()->asks_ahead,
                'correct_text' => $group->first()->correct_text,
                'distribution' => $distribution,
                'missed_by' => $group->where('was_correct', false)
                    ->map(fn (QuizAnswer $a) => $this->nameFor($scoresById[$a->quiz_score_id] ?? null))
                    ->filter()->unique()->values()->all(),
            ];
        })->sortBy('correct_pct')->values()->all();
    }

    /**
     * Every open question with what each student typed, in the order the questions came.
     *
     * @return list<array{question_text: string, model_answer: string, answers: list<array{name: ?string, text: string}>}>
     */
    public function openAnswers(): array
    {
        $scoresById = $this->scores()->keyBy('id');

        return QuizAnswer::whereIn('quiz_score_id', $scoresById->keys())
            ->where('is_open', true)
            ->orderBy('question_order')->orderBy('id')
            ->get()
            ->groupBy('question_text')
            ->map(fn (Collection $group, string $questionText) => [
                'question_text' => $questionText,
                'model_answer' => (string) $group->first()->correct_text,
                'answers' => $group
                    ->filter(fn (QuizAnswer $a) => trim((string) $a->chosen_text) !== '')
                    ->map(fn (QuizAnswer $a) => [
                        'name' => $this->nameFor($scoresById[$a->quiz_score_id] ?? null),
                        'text' => (string) $a->chosen_text,
                    ])->values()->all(),
            ])->values()->all();
    }

    /** @return list<array{score_id: int, name: string, pct: ?int, needs_help: bool, source: string, integrity: ?array, played_at: mixed}> */
    public function players(): array
    {
        return $this->playerRuns()->map(fn (Collection $runs) => $this->playerRow($runs))->all();
    }

    /** Per-question drill-down for one child: every run of theirs in that class session, oldest first. @return list<array<string, mixed>> */
    public function drilldown(int $scoreId): array
    {
        $score = QuizScore::where('lesson_id', $this->lesson->id)->findOrFail($scoreId);

        // This child's runs in the same class session: not the namesake from another class.
        $runs = $this->playerRuns()->first(fn (Collection $runs) => $runs->contains('id', $score->id))
            ?? collect([$score->load('answers')]);

        return $runs->flatMap(fn (QuizScore $run) => $run->answers->sortBy('question_order'))->map(fn (QuizAnswer $a) => [
            'question_order' => $a->question_order,
            'question_text' => $a->question_text,
            'chosen_text' => $a->chosen_text,
            'correct_text' => $a->correct_text,
            'was_correct' => $a->was_correct,
            'response_ms' => $a->response_ms,
            'asks_ahead' => $a->asks_ahead,
            'is_open' => (bool) $a->is_open,
        ])->all();
    }

    private function nameFor(?QuizScore $score): ?string
    {
        return $score?->member?->display_name ?? $score?->nickname;
    }
}
