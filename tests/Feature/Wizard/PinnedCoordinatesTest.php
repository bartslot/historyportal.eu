<?php

declare(strict_types=1);

namespace Tests\Feature\Wizard;

use App\Enums\LessonStatus;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Blade;
use Tests\TestCase;

/** Bart 12-01: a picture pinned to the map shows the place it is pinned to, in latitude and longitude. */
class PinnedCoordinatesTest extends TestCase
{
    use RefreshDatabase;

    private function panel(array $layer): string
    {
        $lesson = Lesson::create([
            'teacher_id' => User::factory()->create()->id, 'topic' => 'Marco Polo', 'subject' => 'history',
            'grade_level' => '7', 'status' => LessonStatus::Published,
        ]);
        $scene = Scene::create(['lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'map', 'status' => 'ready']);

        return Blade::render('<x-lesson.settings-map-panel :layer="$l" :scene="$s" />', ['l' => $layer, 's' => $scene]);
    }

    public function test_a_pinned_picture_shows_its_latitude_and_longitude(): void
    {
        $html = $this->panel(['asset_id' => 1, 'anchor' => 'map', 'lng' => -43.2, 'lat' => -22.9]);

        $this->assertMatchesRegularExpression('/data-pin-coords>\s*22\.9000° S, 43\.2000° W\s*</', $html);
    }

    public function test_a_picture_on_the_screen_shows_no_coordinates(): void
    {
        $this->assertStringNotContainsString('data-pin-coords', $this->panel(['asset_id' => 1, 'anchor' => 'screen']));
    }
}
