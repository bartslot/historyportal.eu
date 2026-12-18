<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\LessonVisibility;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
use App\Support\Seo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Public, unlisted, private: a published lesson that is unlisted opens by its code and is in no
 * list; a private one opens for nobody but its owner.
 */
class LessonVisibilityTest extends TestCase
{
    use RefreshDatabase;

    private function lesson(User $teacher, LessonVisibility $visibility, string $code): Lesson
    {
        $lesson = Lesson::create([
            'teacher_id' => $teacher->id,
            'title' => 'Lesson '.$code,
            'topic' => 'Lesson '.$code,
            'subject' => 'history',
            'grade_level' => '7',
            'status' => 'published',
            'lesson_code' => $code,
            'visibility' => $visibility,
        ]);
        Scene::create(['lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'narration', 'status' => 'ready', 'audio_path' => 'a.mp3']);

        return $lesson;
    }

    public function test_a_new_lesson_is_public(): void
    {
        $lesson = Lesson::create(['teacher_id' => User::factory()->create()->id, 'title' => 'T', 'topic' => 'T', 'subject' => 'history', 'grade_level' => '7']);

        $this->assertSame(LessonVisibility::Public, $lesson->fresh()->visibility);
    }

    public function test_only_public_lessons_are_listed(): void
    {
        $teacher = User::factory()->create();
        $this->lesson($teacher, LessonVisibility::Public, 'PUBLIC');
        $this->lesson($teacher, LessonVisibility::Unlisted, 'UNLIST');
        $this->lesson($teacher, LessonVisibility::Private, 'PRIVAT');

        $this->assertSame(['PUBLIC'], Lesson::listed()->pluck('lesson_code')->all());
        $this->assertSame(['PUBLIC'], Seo::publicLessons()->pluck('lesson_code')->all());
        $this->assertEqualsCanonicalizing(['PUBLIC', 'UNLIST'], Lesson::openByCode()->pluck('lesson_code')->all());
    }

    public function test_an_unlisted_lesson_opens_by_its_code_and_a_private_one_only_for_its_owner(): void
    {
        $teacher = User::factory()->create();
        $this->lesson($teacher, LessonVisibility::Unlisted, 'UNLIST');
        $this->lesson($teacher, LessonVisibility::Private, 'PRIVAT');

        $this->get(route('lesson.play', 'UNLIST'))->assertOk();
        $this->get(route('lesson.play', 'PRIVAT'))->assertNotFound();

        $this->actingAs($teacher)->get(route('lesson.play', 'PRIVAT'))->assertOk();
    }

    public function test_a_private_lesson_cannot_be_copied_by_another_teacher_even_if_it_was_shared(): void
    {
        $owner = User::factory()->create();
        $lesson = $this->lesson($owner, LessonVisibility::Private, 'PRIVAT');
        $lesson->update(['is_public' => true]);
        $sharing = app(\App\Services\LessonSharing::class);

        $this->assertFalse($sharing->mayCopy($lesson->fresh(), User::factory()->create()));
        $this->assertTrue($sharing->mayCopy($lesson->fresh(), $owner));

        $lesson->update(['visibility' => LessonVisibility::Public]);
        $this->assertTrue($sharing->mayCopy($lesson->fresh(), User::factory()->create()));
    }

    public function test_the_language_switch_leaves_out_a_private_translation(): void
    {
        $teacher = User::factory()->create();
        $english = $this->lesson($teacher, LessonVisibility::Public, 'ENGLSH');
        $dutch = $this->lesson($teacher, LessonVisibility::Private, 'DUTCHH');
        $english->update(['translation_group' => 'g1', 'language' => 'en']);
        $dutch->update(['translation_group' => 'g1', 'language' => 'nl']);

        $this->assertSame([], $english->fresh()->translations()->pluck('lesson_code')->all());

        $dutch->update(['visibility' => LessonVisibility::Unlisted]);
        $this->assertSame(['DUTCHH'], $english->fresh()->translations()->pluck('lesson_code')->all());
    }

    public function test_a_lesson_made_private_leaves_the_cached_catalogue_at_once(): void
    {
        $lesson = $this->lesson(User::factory()->create(), LessonVisibility::Public, 'PUBLIC');
        $this->get(Seo::url('lessons'))->assertOk()->assertSee('Lesson PUBLIC');

        $lesson->update(['visibility' => LessonVisibility::Private]);

        $this->get(Seo::url('lessons'))->assertOk()->assertDontSee('Lesson PUBLIC');
    }
}
