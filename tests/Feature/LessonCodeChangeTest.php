<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\LessonStatus;
use App\Livewire\Wizard\Step3SceneConfigurator;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
use App\Support\LessonCode;
use App\Support\Seo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * The teacher changes the lesson code from the editor's Publish menu. The old code, already on the
 * board and in the class chat, keeps opening the lesson.
 */
class LessonCodeChangeTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;

    private Lesson $lesson;

    protected function setUp(): void
    {
        parent::setUp();
        $this->owner = User::factory()->teacher()->create();
        $this->lesson = $this->lessonFor($this->owner, 'FGLHQJ');
    }

    private function lessonFor(User $teacher, string $code): Lesson
    {
        $lesson = Lesson::create([
            'teacher_id' => $teacher->id, 'lesson_code' => $code,
            'topic' => 'Marco Polo', 'subject' => 'history', 'grade_level' => '6',
            'image_style' => 'cinematic', 'status' => LessonStatus::Published,
        ]);
        Scene::create(['lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'narration', 'script_segment' => 'Venice.', 'status' => 'ready']);

        return $lesson;
    }

    private function editor(User $user)
    {
        return Livewire::actingAs($user)->test(Step3SceneConfigurator::class, ['lesson' => $this->lesson]);
    }

    public function test_the_owner_changes_the_code_and_it_is_stored_in_capitals(): void
    {
        $this->editor($this->owner)->call('changeLessonCode', 'marco1')
            ->assertReturned(['code' => 'MARCO1', 'error' => null]);

        $this->assertSame('MARCO1', $this->lesson->fresh()->lesson_code);
    }

    public function test_the_old_code_keeps_opening_the_lesson(): void
    {
        LessonCode::change($this->lesson, 'MARCO1');

        $this->get('/FGLHQJ')->assertRedirect(route('lesson.play', ['lessonCode' => 'MARCO1']));
        $this->get('/lesson/FGLHQJ')->assertRedirect(route('lesson.play', ['lessonCode' => 'MARCO1']));
        $this->get('/lesson/MARCO1')->assertOk();
        $this->get('/marco1')->assertRedirect(route('lesson.play', ['lessonCode' => 'MARCO1']));
    }

    public function test_a_code_changed_twice_still_leads_to_the_current_one(): void
    {
        LessonCode::change($this->lesson, 'MARCO1');
        LessonCode::change($this->lesson, 'MARCO2');

        $this->get('/lesson/FGLHQJ')->assertRedirect(route('lesson.play', ['lessonCode' => 'MARCO2']));
        $this->get('/lesson/MARCO1')->assertRedirect(route('lesson.play', ['lessonCode' => 'MARCO2']));
    }

    public function test_going_back_to_an_old_code_makes_it_the_code_again(): void
    {
        LessonCode::change($this->lesson, 'MARCO1');
        $this->editor($this->owner)->call('changeLessonCode', 'FGLHQJ')
            ->assertReturned(['code' => 'FGLHQJ', 'error' => null]);

        $this->get('/lesson/FGLHQJ')->assertOk();
        $this->get('/lesson/MARCO1')->assertRedirect(route('lesson.play', ['lessonCode' => 'FGLHQJ']));
    }

    public function test_a_code_another_lesson_has_or_had_is_refused(): void
    {
        $other = $this->lessonFor(User::factory()->teacher()->create(), 'TAKEN1');
        LessonCode::change($other, 'TAKEN2');

        foreach (['TAKEN1', 'TAKEN2'] as $code) {
            $this->assertSame(__('Another lesson already uses that code.'), LessonCode::problem($code, $this->lesson));
        }
        $this->assertSame('FGLHQJ', $this->lesson->fresh()->lesson_code);
    }

    public function test_the_shape_of_a_code_is_checked(): void
    {
        $this->assertNotNull(LessonCode::problem('ABC', $this->lesson));          // too short
        $this->assertNotNull(LessonCode::problem('ABCDEFGHI', $this->lesson));    // too long
        $this->assertNotNull(LessonCode::problem('AB-CD', $this->lesson));        // not a letter or number
        $this->assertNotNull(LessonCode::problem('ÄBCDE', $this->lesson));        // only A to Z
        $this->assertNotNull(LessonCode::problem('about', $this->lesson));        // a page on the site
        $this->assertNull(LessonCode::problem('rome', $this->lesson));
        $this->assertNull(LessonCode::problem('FGLHQJ', $this->lesson));          // its own code
    }

    public function test_a_refused_code_is_reported_and_nothing_changes(): void
    {
        $this->editor($this->owner)->call('changeLessonCode', 'A!')
            ->assertReturned(['code' => 'FGLHQJ', 'error' => __('Use only letters A to Z and numbers.')]);

        $this->assertSame('FGLHQJ', $this->lesson->fresh()->lesson_code);
    }

    public function test_an_added_editor_cannot_change_the_code(): void
    {
        $joey = User::factory()->teacher()->create();
        $this->lesson->editors()->attach($joey->id);

        $this->editor($joey)->call('changeLessonCode', 'JOEY01')->assertForbidden();
        $this->assertSame('FGLHQJ', $this->lesson->fresh()->lesson_code);
    }

    public function test_a_new_lesson_never_gets_a_code_another_lesson_used_to_have(): void
    {
        LessonCode::change($this->lesson, 'MARCO1');

        $this->assertTrue(LessonCode::isTaken('FGLHQJ'));
        $this->assertFalse(LessonCode::isTaken('FGLHQJ', $this->lesson));
    }

    public function test_the_publish_menu_shows_the_code(): void
    {
        $this->editor($this->owner)->assertSeeHtml('data-lesson-code')->assertSee('FGLHQJ');
    }

    public function test_an_offline_copy_taken_under_the_old_code_still_reaches_the_lesson(): void
    {
        LessonCode::change($this->lesson, 'MARCO1');

        $this->actingAs($this->owner, 'sanctum')
            ->getJson(route('api.v1.offline.lessons.show', 'FGLHQJ'))
            ->assertOk();
    }

    public function test_the_public_page_under_the_old_code_moves_to_the_new_address(): void
    {
        $this->lesson->scenes()->update(['audio_path' => 'lessons/1/narration.mp3']);
        $oldSlug = Seo::lessonSlug($this->lesson);
        LessonCode::change($this->lesson, 'MARCO1');

        $this->get(Seo::url('lesson', ['slug' => $oldSlug]))
            ->assertRedirect(Seo::url('lesson', ['slug' => Seo::lessonSlug($this->lesson->fresh())]));
    }
}
