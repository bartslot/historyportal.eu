<?php

declare(strict_types=1);

namespace Tests\Feature\Lessons;

use App\Enums\LessonStatus;
use App\Livewire\Wizard\Step3SceneConfigurator;
use App\Models\Classroom;
use App\Models\Lesson;
use App\Models\QuizQuestion;
use App\Models\Scene;
use App\Models\User;
use App\Services\LessonComposer;
use App\Services\LessonExporter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Features\SupportTesting\Testable;
use Livewire\Livewire;
use Tests\TestCase;

/** A question's `context`: the optional line or two above it. What the teacher types must reach everywhere the question goes. */
class QuizContextTest extends TestCase
{
    use RefreshDatabase;

    private const CONTEXT = 'In 1271 vertrok Marco Polo uit Venetië.';

    private User $teacher;

    private Lesson $lesson;

    private Scene $quiz;

    protected function setUp(): void
    {
        parent::setUp();
        $this->teacher = User::factory()->teacher()->create();
        $this->lesson = Lesson::factory()->create(['teacher_id' => $this->teacher->id, 'status' => LessonStatus::Published->value]);
        $this->lesson->quizQuestions()->delete();   // the factory's own pool
        $this->quiz = Scene::create(['lesson_id' => $this->lesson->id, 'order' => 1, 'kind' => 'game', 'game_type' => 'quiz', 'game_segment_index' => 1, 'status' => 'ready']);
    }

    private function question(array $over = []): QuizQuestion
    {
        return $this->lesson->quizQuestions()->create([
            'scene_id' => $this->quiz->id, 'order' => 0, 'context' => self::CONTEXT, 'question' => 'Waarheen?',
            'options' => ['China', 'Peru'], 'correct_index' => 0, 'points' => 10, ...$over,
        ]);
    }

    private function saved(): QuizQuestion
    {
        return QuizQuestion::where('scene_id', $this->quiz->id)->sole();
    }

    private function editor(): Testable
    {
        return Livewire::actingAs($this->teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson])
            ->call('selectScene', $this->quiz->id);
    }

    public function test_what_the_teacher_types_is_saved_and_clearing_it_saves_nothing(): void
    {
        $c = $this->editor()->call('addQuizQuestion')
            ->assertSeeHtml('wire:model.live.debounce.800ms="quizDraft.0.context"')
            ->set('quizDraft.0.question', 'Waarheen?')
            ->set('quizDraft.0.options', ['China', 'Peru', '', ''])
            ->set('quizDraft.0.context', '  '.self::CONTEXT.' ');
        $this->assertSame(self::CONTEXT, $this->saved()->context);

        $c->call('setQuizQuestionType', 0, 'open');
        $this->assertSame(self::CONTEXT, $this->saved()->context, 'an open question keeps it');

        $c->set('quizDraft.0.context', ' ');
        $this->assertNull($this->saved()->context);
    }

    public function test_a_saved_context_comes_back_into_the_editor_and_a_stage_edit_changes_it(): void
    {
        $this->question();

        $c = $this->editor()->assertSet('quizDraft.0.context', self::CONTEXT)
            ->dispatch('quizStageEdited', question: 0, option: -2, text: 'In 1271, met zijn vader.')
            ->assertDispatched('quiz:questions-updated', fn (string $name, array $p) => $p['questions'][0]['context'] === 'In 1271, met zijn vader.');

        $this->assertSame('Waarheen?', $c->get('quizDraft.0.question'));
        $this->assertSame('In 1271, met zijn vader.', $this->saved()->context);
    }

    public function test_a_context_with_no_question_yet_is_unfinished_and_survives_a_reload(): void
    {
        $this->editor()->call('addQuizQuestion')->set('quizDraft.0.context', self::CONTEXT)
            ->assertSet('quizErrors.0.0', __('Question text is required.'))
            ->call('syncQuizDraftCount', 1);

        $this->assertSame('pending', $this->quiz->fresh()->status);
        $this->editor()->assertSet('quizDraft.0.context', self::CONTEXT);
    }

    public function test_the_player_gets_it_for_a_quiz_scene_and_for_the_lessons_own_pool(): void
    {
        $this->question();
        $this->question(['scene_id' => null, 'context' => 'Vooraf']);

        $html = $this->get(route('lesson.play', ['lessonCode' => $this->lesson->lesson_code]))->assertOk()->getContent();

        $this->assertStringContainsString('1271 vertrok Marco Polo', $html);
        $this->assertStringContainsString('Vooraf', $html);
    }

    public function test_the_student_api_sends_it(): void
    {
        $this->question();
        $student = User::factory()->student()->create();
        $classroom = Classroom::factory()->create(['teacher_id' => $this->teacher->id]);
        $classroom->students()->attach($student);
        $classroom->lessons()->attach($this->lesson);

        $this->withToken($student->createToken('test')->plainTextToken)
            ->getJson("/api/v1/student/lessons/{$this->lesson->id}")
            ->assertOk()
            ->assertJsonPath('data.quiz_questions.0.context', self::CONTEXT);
    }

    public function test_a_duplicated_quiz_and_an_exported_lesson_keep_it(): void
    {
        $this->question();
        $this->editor()->call('duplicateScene', $this->quiz->id);
        $this->assertSame(2, QuizQuestion::where('context', self::CONTEXT)->count());

        $asked = ['ctx' => self::CONTEXT, 'q' => 'Waarheen?', 'o' => ['China', 'Peru'], 'c' => 0];
        $plain = ['q' => 'Wie?', 'o' => ['Marco', 'Dante'], 'c' => 0];
        $spec = ['key' => 'Context', 'title' => 'Context', 'subject' => 'history', 'grade_level' => '6', 'tone' => 'storytelling',
            'scenes' => [['type' => 'quiz', 'when' => 'post', 'questions' => [$asked, $plain]]]];
        $built = app(LessonComposer::class)->build($spec, $this->teacher, narrate: false);
        $this->assertEquals([$asked, $plain], app(LessonExporter::class)->toSpec($built->fresh())['scenes'][0]['questions']);
    }

    public function test_it_is_printed_with_the_question(): void
    {
        $q = $this->question();

        $this->actingAs($this->teacher)->get("/teacher/lessons/{$this->lesson->id}/results/answer-sheet")->assertOk()->assertSee(self::CONTEXT);
        $this->assertStringContainsString(self::CONTEXT, view('pdf.lesson.answer-key', ['questions' => collect([$q])])->render());
    }
}
