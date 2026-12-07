<?php

declare(strict_types=1);

namespace Tests\Feature\Lessons;

use App\Enums\LessonStatus;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

/**
 * `lessons:compose <spec> --lesson=<id>` builds a spec into a lesson a teacher already made in the
 * wizard (an empty "New lesson"), instead of creating a second lesson next to it.
 */
class ComposeIntoLessonTest extends TestCase
{
    use RefreshDatabase;

    private const SPEC = 'zz-compose-into-test';

    private string $specPath;

    protected function setUp(): void
    {
        parent::setUp();
        $this->specPath = resource_path('lessons/'.self::SPEC.'.php');
        File::put($this->specPath, <<<'PHP'
            <?php
            return [
                'key' => 'compose-into-test',
                'title' => 'Composed into it',
                'scenes' => [['type' => 'story', 'script' => 'Hello class.']],
            ];
            PHP);
    }

    protected function tearDown(): void
    {
        File::delete($this->specPath);
        parent::tearDown();
    }

    private function wizardLesson(User $teacher): Lesson
    {
        return Lesson::create([
            'teacher_id' => $teacher->id, 'title' => 'New lesson', 'topic' => 'New lesson',
            'subject' => 'history', 'grade_level' => '9th', 'language' => 'en',
            'image_style' => 'cinematic', 'status' => LessonStatus::Draft,
        ]);
    }

    public function test_it_builds_the_spec_into_the_given_lesson_for_that_lessons_teacher(): void
    {
        $owner = User::factory()->create();
        $lesson = $this->wizardLesson($owner);

        $this->artisan('lessons:compose', ['spec' => [self::SPEC], '--lesson' => $lesson->id, '--no-narrate' => true, '--no-publish' => true])
            ->assertSuccessful();

        $lesson->refresh();
        $this->assertSame('Composed into it', $lesson->title);
        $this->assertSame('compose-into-test', $lesson->topic);
        $this->assertSame($owner->id, $lesson->teacher_id);
        $this->assertSame(1, $lesson->scenes()->count());
        $this->assertSame(1, Lesson::withTrashed()->count(), 'no second lesson was created');
    }

    public function test_it_refuses_when_the_teacher_already_has_a_lesson_on_that_spec(): void
    {
        $owner = User::factory()->create();
        $lesson = $this->wizardLesson($owner);
        $this->wizardLesson($owner)->update(['topic' => 'compose-into-test']);

        $this->artisan('lessons:compose', ['spec' => [self::SPEC], '--lesson' => $lesson->id, '--no-narrate' => true, '--no-publish' => true])
            ->assertFailed();

        $this->assertSame('New lesson', $lesson->refresh()->title);
    }

    public function test_it_refuses_a_lesson_that_does_not_exist(): void
    {
        $this->artisan('lessons:compose', ['spec' => [self::SPEC], '--lesson' => 999999, '--no-narrate' => true])
            ->assertFailed();
    }
}
