<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\LessonVisibility;
use App\Livewire\Teacher\SeriesManage;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\Series;
use App\Models\User;
use App\Services\LessonCopier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * A series holds lessons as numbered episodes. A lesson is in one series or in none; the player
 * says which episode it is and offers the next one; the series page plays them in order.
 */
class SeriesTest extends TestCase
{
    use RefreshDatabase;

    private function lesson(User $teacher, string $code, string $status = 'published', LessonVisibility $visibility = LessonVisibility::Public): Lesson
    {
        $lesson = Lesson::create([
            'teacher_id' => $teacher->id,
            'title' => 'Lesson '.$code,
            'topic' => 'Lesson '.$code,
            'subject' => 'history',
            'grade_level' => '7',
            'status' => $status,
            'lesson_code' => $code,
            'visibility' => $visibility,
        ]);
        Scene::create(['lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'narration', 'status' => 'ready', 'audio_path' => 'a.mp3']);

        return $lesson;
    }

    private function series(User $teacher, string $title = 'De wilde man'): Series
    {
        return Series::create(['teacher_id' => $teacher->id, 'title' => $title]);
    }

    public function test_a_lesson_without_a_series_is_no_episode(): void
    {
        $lesson = $this->lesson(User::factory()->create(), 'ALONE1');

        $this->assertNull($lesson->series);
        $this->assertNull($lesson->episode());
    }

    public function test_lessons_join_a_series_as_the_next_episode(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);

        $series->add($one = $this->lesson($teacher, 'EPONE1'));
        $series->add($two = $this->lesson($teacher, 'EPTWO2'));

        $this->assertSame([1, 2], [$one->fresh()->episode_number, $two->fresh()->episode_number]);
        $this->assertSame(['EPONE1', 'EPTWO2'], $series->episodes()->pluck('lesson_code')->all());
    }

    public function test_a_series_takes_only_its_owners_lessons(): void
    {
        $series = $this->series(User::factory()->create());
        $foreign = $this->lesson(User::factory()->create(), 'OTHER1');

        $this->expectException(\InvalidArgumentException::class);
        $series->add($foreign);
    }

    public function test_reordering_and_removing_keep_the_numbers_one_to_n(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($one = $this->lesson($teacher, 'EPONE1'));
        $series->add($two = $this->lesson($teacher, 'EPTWO2'));
        $series->add($three = $this->lesson($teacher, 'EPTHR3'));

        $series->reorder([$three->id, $one->id, $two->id]);
        $this->assertSame(['EPTHR3', 'EPONE1', 'EPTWO2'], $series->episodes()->pluck('lesson_code')->all());

        $series->remove($one->fresh());
        $this->assertNull($one->fresh()->series_id);
        $this->assertSame([1, 2], $series->episodes()->pluck('episode_number')->all());
    }

    public function test_the_player_names_the_episode_and_the_next_one(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($one = $this->lesson($teacher, 'EPONE1'));
        $series->add($this->lesson($teacher, 'EPTWO2'));

        $episode = $one->fresh()->episode();
        $this->assertSame(1, $episode['number']);
        $this->assertSame(2, $episode['total']);
        $this->assertSame('De wilde man', $episode['series']);
        $this->assertSame(route('lesson.play', 'EPTWO2'), $episode['next']['url']);

        $this->get(route('lesson.play', 'EPONE1'))->assertOk()->assertSee(route('lesson.play', 'EPTWO2'), false);
    }

    public function test_the_next_episode_skips_what_a_class_cannot_open(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($one = $this->lesson($teacher, 'EPONE1'));
        $series->add($this->lesson($teacher, 'DRAFT2', 'draft'));
        $series->add($this->lesson($teacher, 'PRIVT3', 'published', LessonVisibility::Private));
        $series->add($this->lesson($teacher, 'EPFOUR'));

        $episode = $one->fresh()->episode();
        $this->assertSame(4, $episode['total']);
        $this->assertSame(route('lesson.play', 'EPFOUR'), $episode['next']['url']);

        $last = Lesson::where('lesson_code', 'EPFOUR')->first();
        $this->assertNull($last->episode()['next']);
    }

    public function test_the_series_page_lists_the_episodes_a_class_can_open_in_order(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($this->lesson($teacher, 'EPONE1'));
        $series->add($this->lesson($teacher, 'DRAFT2', 'draft'));
        $series->add($this->lesson($teacher, 'EPTHR3'));

        $this->get(route('series.show', $series->code))
            ->assertOk()
            ->assertSee('De wilde man')
            ->assertSeeInOrder([route('lesson.play', 'EPONE1'), route('lesson.play', 'EPTHR3')], false)
            ->assertDontSee(route('lesson.play', 'DRAFT2'), false);
    }

    public function test_a_series_with_nothing_to_play_is_not_found(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($this->lesson($teacher, 'DRAFT1', 'draft'));

        $this->get(route('series.show', $series->code))->assertNotFound();
        $this->get(route('series.show', 'NOSUCH'))->assertNotFound();
    }

    public function test_the_library_shows_a_series_as_one_card(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($this->lesson($teacher, 'EPONE1'));
        $series->add($this->lesson($teacher, 'EPTWO2'));
        $this->lesson($teacher, 'ALONE1');

        $this->actingAs($teacher)->get(route('teacher.lessons.index'))
            ->assertOk()
            ->assertSee(route('teacher.series.show', $series), false)
            ->assertSee('Lesson ALONE1')
            ->assertDontSee('Lesson EPONE1');
    }

    public function test_only_the_owner_manages_a_series(): void
    {
        $series = $this->series($owner = User::factory()->create());

        $this->actingAs(User::factory()->create())->get(route('teacher.series.show', $series))->assertForbidden();
        $this->actingAs($owner)->get(route('teacher.series.show', $series))->assertOk();
    }

    public function test_new_series_makes_one_and_opens_it(): void
    {
        $teacher = User::factory()->create();

        $response = $this->actingAs($teacher)->post(route('teacher.series.store'));

        $series = Series::where('teacher_id', $teacher->id)->sole();
        $response->assertRedirect(route('teacher.series.show', $series));
        $this->assertMatchesRegularExpression('/^[A-Z0-9]{6}$/', $series->code);
    }

    public function test_the_owner_names_fills_and_orders_a_series_on_its_page(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher, 'New series');
        $one = $this->lesson($teacher, 'EPONE1');
        $two = $this->lesson($teacher, 'EPTWO2');
        $foreign = $this->lesson(User::factory()->create(), 'OTHER1');

        $page = Livewire::actingAs($teacher)->test(SeriesManage::class, ['series' => $series]);
        $page->set('title', 'De wilde man')->set('description', 'Drie afleveringen.')->call('save');
        $page->call('add', $one->id)->call('add', $two->id)->call('move', $two->id, -1);

        $this->assertSame('De wilde man', $series->fresh()->title);
        $this->assertSame(['EPTWO2', 'EPONE1'], $series->episodes()->pluck('lesson_code')->all());

        $page->call('remove', $two->id);
        $this->assertSame(['EPONE1'], $series->episodes()->pluck('lesson_code')->all());

        // Another teacher's lesson is not there to add.
        $this->expectException(\Illuminate\Database\Eloquent\ModelNotFoundException::class);
        $page->call('add', $foreign->id);
    }

    public function test_a_deleted_lesson_leaves_its_series(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($one = $this->lesson($teacher, 'EPONE1'));
        $series->add($two = $this->lesson($teacher, 'EPTWO2'));

        $one->fresh()->delete();

        $this->assertSame(1, $two->fresh()->episode_number);
        $this->assertSame(1, $two->fresh()->episode()['total']);
    }

    public function test_deleting_a_series_keeps_its_lessons(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($lesson = $this->lesson($teacher, 'EPONE1'));

        $series->delete();

        $this->assertNotNull($lesson->fresh());
        $this->assertNull($lesson->fresh()->series_id);
        $this->assertNull($lesson->fresh()->episode_number);
    }

    public function test_a_copy_of_an_episode_is_a_lesson_on_its_own(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($lesson = $this->lesson($teacher, 'EPONE1'));

        $copy = app(LessonCopier::class)->copy($lesson->fresh(), User::factory()->create());

        $this->assertNull($copy->series_id);
        $this->assertNull($copy->episode_number);
    }

    public function test_episodes_count_from_one_inside_each_season(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($one = $this->lesson($teacher, 'S1EP01'));
        $series->add($two = $this->lesson($teacher, 'S1EP02'));
        $series->add($three = $this->lesson($teacher, 'S2EP01'), 2);
        $series->add($four = $this->lesson($teacher, 'S2EP02'));

        $numbers = fn () => $series->episodes()->get()->map(fn (Lesson $l) => $l->lesson_code.' '.$l->season_number.'.'.$l->episode_number)->all();
        $this->assertSame(['S1EP01 1.1', 'S1EP02 1.2', 'S2EP01 2.1', 'S2EP02 2.2'], $numbers());
        $this->assertSame(2, $series->seasonCount());

        // The last of season 1 leads into the first of season 2.
        $episode = $two->fresh()->episode();
        $this->assertSame([1, 2, 2, 2], [$episode['season'], $episode['seasons'], $episode['number'], $episode['total']]);
        $this->assertSame(route('lesson.play', 'S2EP01'), $episode['next']['url']);
        $this->assertSame(2, $episode['next']['season']);

        // Moving on opens a new season; emptying a season closes it and the rest move up.
        $series->moveToSeason($four->fresh(), 3);
        $this->assertSame(['S1EP01 1.1', 'S1EP02 1.2', 'S2EP01 2.1', 'S2EP02 3.1'], $numbers());
        $series->remove($three->fresh());
        $this->assertSame(['S1EP01 1.1', 'S1EP02 1.2', 'S2EP02 2.1'], $numbers());
        $series->moveToSeason($four->fresh(), 99);
        $this->assertSame(['S1EP01 1.1', 'S1EP02 1.2', 'S2EP02 2.1'], $numbers());

        // Reordering never carries an episode into another season.
        $series->reorder([$four->id, $two->id, $one->id]);
        $this->assertSame(['S1EP02 1.1', 'S1EP01 1.2', 'S2EP02 2.1'], $numbers());
    }

    public function test_the_series_page_shows_a_season_picker_only_with_more_than_one_season(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($this->lesson($teacher, 'S1EP01'));
        $series->add($two = $this->lesson($teacher, 'S1EP02'));

        $this->get(route('series.show', $series->code))->assertOk()
            ->assertSee('data-series-play', false)
            ->assertDontSee('data-series-season', false);

        $series->moveToSeason($two->fresh(), 2);

        $this->get(route('series.show', $series->code))->assertOk()
            ->assertSee('data-series-season', false)
            ->assertSee('data-season="2"', false)
            ->assertSeeInOrder([route('lesson.play', 'S1EP01'), route('lesson.play', 'S1EP02')], false);
        $this->get(route('lesson.play', 'S1EP02'))->assertOk()->assertSee('data-title-episode', false);
    }

    public function test_the_owner_moves_an_episode_to_a_new_season_on_the_series_page(): void
    {
        $teacher = User::factory()->create();
        $series = $this->series($teacher);
        $series->add($this->lesson($teacher, 'S1EP01'));
        $series->add($two = $this->lesson($teacher, 'S1EP02'));

        Livewire::actingAs($teacher)->test(SeriesManage::class, ['series' => $series])
            ->call('season', $two->id, 2)
            ->assertSee('data-series-season-heading', false);

        $this->assertSame([2, 1], [(int) $two->fresh()->season_number, (int) $two->fresh()->episode_number]);
    }
}
