<?php

declare(strict_types=1);

namespace Tests\Feature\Teacher;

use App\Enums\LessonStatus;
use App\Livewire\Teacher\LessonReport;
use App\Mail\ResultsReportMail;
use App\Models\Classroom;
use App\Models\ClassroomMember;
use App\Models\Lesson;
use App\Models\QuizAnswer;
use App\Models\QuizScore;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\TestCase;

class ResultsEmailTest extends TestCase
{
    use RefreshDatabase;

    private User $author;

    private Lesson $lesson;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->author = User::factory()->create();
        $this->lesson = Lesson::create([
            'teacher_id' => $this->author->id, 'topic' => 'Marco Polo', 'title' => 'Marco Polo',
            'subject' => 'history', 'grade_level' => '7', 'status' => LessonStatus::Published,
        ]);
    }

    private function play(string $name, bool $correct, ?ClassroomMember $member = null): QuizScore
    {
        $score = QuizScore::create([
            'lesson_id' => $this->lesson->id, 'nickname' => $name, 'classroom_member_id' => $member?->id,
            'score' => $correct ? 10 : 0, 'correct' => $correct ? 1 : 0, 'total' => 1,
        ]);
        QuizAnswer::create(['quiz_score_id' => $score->id, 'question_order' => 1, 'question_text' => 'Why silk?',
            'chosen_text' => $correct ? 'Prized' : 'Cheap', 'correct_text' => 'Prized', 'was_correct' => $correct, 'asks_ahead' => false]);

        return $score;
    }

    public function test_nothing_is_sent_while_the_class_may_still_be_playing(): void
    {
        $this->play('Aron', true);
        // 40 minutes is still inside the 45-minute session gap: a child may yet play again.
        $this->travel(40)->minutes();

        $this->artisan('results:email-due')->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_one_email_per_session_to_the_lesson_teacher_and_the_class_teacher(): void
    {
        $classTeacher = User::factory()->create();
        $classroom = Classroom::create(['teacher_id' => $classTeacher->id, 'name' => '7B']);
        $member = ClassroomMember::create(['classroom_id' => $classroom->id, 'display_name' => 'Aron S.']);
        $this->play('Aron S.', true, $member);
        $this->play('Daan', false);

        $this->travel(55)->minutes();
        $this->artisan('results:email-due')->assertSuccessful();
        $this->artisan('results:email-due')->assertSuccessful();

        Mail::assertSent(ResultsReportMail::class, 2);
        // The lesson's teacher: the whole session, with the link to it.
        Mail::assertSent(ResultsReportMail::class, fn (ResultsReportMail $m) => $m->hasTo($this->author->email)
            && $m->children === 2 && $m->needsHelp === ['Daan'] && $m->url !== null);
        // The class teacher does not own the lesson: their own class only, and no link they can't open.
        Mail::assertSent(ResultsReportMail::class, fn (ResultsReportMail $m) => $m->hasTo($classTeacher->email)
            && $m->children === 1 && $m->needsHelp === [] && $m->url === null);
    }

    public function test_a_teacher_who_turned_it_off_gets_nothing(): void
    {
        $this->author->update(['results_email' => false]);
        $this->play('Aron', true);

        $this->travel(55)->minutes();
        $this->artisan('results:email-due')->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_switching_reports_back_on_the_same_day_still_sends_the_finished_session(): void
    {
        $this->author->update(['results_email' => false]);
        $this->play('Aron', true);
        $this->travel(55)->minutes();
        $this->artisan('results:email-due')->assertSuccessful();

        $this->author->update(['results_email' => true]);
        $this->artisan('results:email-due')->assertSuccessful();

        Mail::assertSent(ResultsReportMail::class, 1);
    }

    public function test_the_toggle_on_the_results_page_saves_the_choice(): void
    {
        Livewire::actingAs($this->author)
            ->test(LessonReport::class, ['lesson' => $this->lesson])
            ->set('emailReports', false);

        $this->assertFalse($this->author->fresh()->results_email);
    }

    public function test_the_email_link_opens_that_session(): void
    {
        $this->play('Daan', false);
        $this->travel(5)->hours();
        $this->play('Noor', true);
        $morning = QuizScore::orderBy('id')->first()->created_at->getTimestamp();

        $this->actingAs($this->author)
            ->get(route('teacher.lessons.results', ['lesson' => $this->lesson, 'session' => $morning]))
            ->assertOk()
            ->assertSee('Daan')
            ->assertDontSee('Noor');
    }
}
