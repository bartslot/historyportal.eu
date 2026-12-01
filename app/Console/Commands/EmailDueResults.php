<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Mail\ResultsReportMail;
use App\Models\Lesson;
use App\Models\QuizScore;
use App\Models\User;
use App\Services\LessonResults;
use Illuminate\Console\Command;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Mails each class session's results to its teacher(s) once the class has finished.
 *
 * A session counts as finished when nothing has been submitted for QUIET_MINUTES. Sessions older than
 * a day are never mailed, so switching this on does not flood anyone with old classes.
 */
class EmailDueResults extends Command
{
    protected $signature = 'results:email-due';

    protected $description = 'Email teachers a report of each class session that has finished';

    private const QUIET_MINUTES = 30;

    private const MAX_AGE_HOURS = 24;

    public function handle(): int
    {
        $lessonIds = QuizScore::where('updated_at', '>=', now()->subHours(self::MAX_AGE_HOURS))
            ->distinct()->pluck('lesson_id');

        Lesson::with('teacher')->whereIn('id', $lessonIds)->get()
            ->each(fn (Lesson $lesson) => $this->mailLesson($lesson));

        return self::SUCCESS;
    }

    private function mailLesson(Lesson $lesson): void
    {
        $sessions = (new LessonResults($lesson, null, now()->subHours(self::MAX_AGE_HOURS * 2)))->sessions();

        foreach ($sessions as $session) {
            $ended = $session['ends_at'];
            if ($ended->gt(now()->subMinutes(self::QUIET_MINUTES)) || $ended->lt(now()->subHours(self::MAX_AGE_HOURS))) {
                continue;
            }
            $this->mailSession($lesson, $session);
        }
    }

    /** @param array{starts_at: \Carbon\CarbonInterface, ends_at: \Carbon\CarbonInterface, children: int} $session */
    private function mailSession(Lesson $lesson, array $session): void
    {
        $recipients = $this->recipients($lesson, $session);

        // Claim the session first: the unique key makes a second run (or an overlapping one) skip it.
        try {
            DB::table('result_report_sends')->insert([
                'lesson_id' => $lesson->id,
                'session_started_at' => $session['starts_at'],
                'recipients' => json_encode($recipients->pluck('id')->all()),
                'created_at' => now(), 'updated_at' => now(),
            ]);
        } catch (QueryException) {
            return;
        }

        if ($recipients->isEmpty()) {
            return;
        }

        $results = new LessonResults($lesson, null, $session['starts_at'], $session['ends_at']);
        $overview = $results->overview();
        $hardest = collect($results->questionBreakdown())->firstWhere('asks_ahead', false);

        foreach ($recipients as $teacher) {
            try {
                Mail::to($teacher)->locale($teacher->locale ?: config('app.locale'))->send(new ResultsReportMail(
                    lessonTitle: (string) ($lesson->title ?: $lesson->topic),
                    sessionAt: $session['starts_at'],
                    children: (int) $overview['players'],
                    avgCorrectPct: (int) $overview['avg_correct_pct'],
                    needsHelp: array_values(array_filter(array_column($overview['needs_help'], 'name'))),
                    hardestQuestion: $hardest['question_text'] ?? null,
                    hardestPct: $hardest['correct_pct'] ?? null,
                    url: route('teacher.lessons.results', ['lesson' => $lesson, 'session' => $session['starts_at']->getTimestamp()]),
                ));
            } catch (\Throwable $e) {
                Log::warning('results:email-due could not send a report', [
                    'lesson_id' => $lesson->id, 'user_id' => $teacher->id, 'error' => $e->getMessage(),
                ]);
            }
        }
    }

    /**
     * The lesson's teacher, plus the teacher of each class whose children played in this session.
     *
     * @param  array{starts_at: \Carbon\CarbonInterface, ends_at: \Carbon\CarbonInterface}  $session
     * @return Collection<int, User>
     */
    private function recipients(Lesson $lesson, array $session): Collection
    {
        $classTeachers = QuizScore::with('member.classroom.teacher')
            ->where('lesson_id', $lesson->id)
            ->whereNotNull('classroom_member_id')
            ->whereBetween('created_at', [$session['starts_at'], $session['ends_at']])
            ->get()
            ->map(fn (QuizScore $s) => $s->member?->classroom?->teacher);

        return collect([$lesson->teacher])->merge($classTeachers)
            ->filter(fn (?User $u) => $u !== null && filled($u->email) && $u->results_email && ! $u->is_guest_demo)
            ->unique('id')->values();
    }
}
