<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Mail\ResultsReportMail;
use App\Models\Lesson;
use App\Models\QuizScore;
use App\Models\User;
use App\Services\LessonResults;
use Illuminate\Console\Command;
use Illuminate\Database\UniqueConstraintViolationException;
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

    /** Longer than the session gap: until then, a child playing again still belongs to this session. */
    private const QUIET_MINUTES = QuizScore::SESSION_GAP_MINUTES + 5;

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

        // Nobody to tell yet: leave the session unclaimed, so a teacher who switches reports on
        // within the day still gets it.
        if ($recipients->isEmpty()) {
            return;
        }

        // Claim the session first: the unique key makes a second run (or an overlapping one) skip it.
        try {
            DB::table('result_report_sends')->insert([
                'lesson_id' => $lesson->id,
                'session_started_at' => $session['starts_at'],
                'recipients' => json_encode($recipients->map(fn (array $r) => $r['user']->id)->all()),
                'created_at' => now(), 'updated_at' => now(),
            ]);
        } catch (UniqueConstraintViolationException) {
            return;
        }

        foreach ($recipients as ['user' => $teacher, 'classroom_id' => $classroomId]) {
            $this->send($lesson, $session, $teacher, $classroomId);
        }
    }

    /**
     * One teacher's report. The lesson's own teacher sees the whole session and gets the link to it.
     * A class teacher who does not manage the lesson sees only their own class, and no link: the
     * results page is the lesson owner's (LessonReport checks canManage).
     *
     * @param  array{starts_at: \Carbon\CarbonInterface, ends_at: \Carbon\CarbonInterface}  $session
     */
    private function send(Lesson $lesson, array $session, User $teacher, ?int $classroomId): void
    {
        $results = new LessonResults($lesson, $classroomId, $session['starts_at'], $session['ends_at']);
        $overview = $results->overview();
        if ((int) $overview['players'] === 0) {
            return;
        }
        $hardest = collect($results->questionBreakdown())->firstWhere('asks_ahead', false);

        try {
            Mail::to($teacher)->locale($teacher->locale ?: config('app.locale'))->send(new ResultsReportMail(
                lessonTitle: (string) ($lesson->title ?: $lesson->topic),
                sessionAt: $session['starts_at'],
                children: (int) $overview['players'],
                avgCorrectPct: (int) $overview['avg_correct_pct'],
                needsHelp: array_values(array_filter(array_column($overview['needs_help'], 'name'))),
                hardestQuestion: $hardest['question_text'] ?? null,
                hardestPct: $hardest['correct_pct'] ?? null,
                url: $classroomId === null
                    ? route('teacher.lessons.results', ['lesson' => $lesson, 'session' => $session['starts_at']->getTimestamp()])
                    : null,
            ));
        } catch (\Throwable $e) {
            Log::warning('results:email-due could not send a report', [
                'lesson_id' => $lesson->id, 'user_id' => $teacher->id, 'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * The lesson's teacher (whole session), plus the teacher of each class whose children played
     * (that class only, unless they manage the lesson anyway).
     *
     * @param  array{starts_at: \Carbon\CarbonInterface, ends_at: \Carbon\CarbonInterface}  $session
     * @return Collection<int, array{user: User, classroom_id: ?int}>
     */
    private function recipients(Lesson $lesson, array $session): Collection
    {
        $wants = fn (?User $u) => $u !== null && filled($u->email) && $u->results_email && ! $u->is_guest_demo;

        $classes = QuizScore::with('member.classroom.teacher')
            ->where('lesson_id', $lesson->id)
            ->whereNotNull('classroom_member_id')
            ->whereBetween('created_at', [$session['starts_at'], $session['ends_at']])
            ->get()
            ->map(fn (QuizScore $s) => $s->member?->classroom)
            ->filter()
            ->unique('id');

        $owners = collect([$lesson->teacher])->merge($classes->map->teacher)
            ->filter(fn (?User $u) => $wants($u) && $u->canManage($lesson))
            ->unique('id');

        $classTeachers = $classes
            ->filter(fn ($classroom) => $wants($classroom->teacher) && ! $owners->contains('id', $classroom->teacher->id))
            ->map(fn ($classroom) => ['user' => $classroom->teacher, 'classroom_id' => (int) $classroom->id]);

        return $owners->map(fn (User $u) => ['user' => $u, 'classroom_id' => null])
            ->merge($classTeachers)->values();
    }
}
