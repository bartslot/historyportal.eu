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

/** Bart 12-01: a picture pinned to the map shows the place it is pinned to, in latitude and longitude, editable. */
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

    public function test_a_pinned_picture_shows_its_latitude_and_longitude_in_fields_that_save(): void
    {
        $html = html_entity_decode($this->panel(['asset_id' => 1, 'anchor' => 'map', 'lng' => -43.2, 'lat' => -22.9]), ENT_QUOTES);

        $this->assertStringContainsString('data-pin-coords', $html);
        $this->assertMatchesRegularExpression('/value="-22\.9"[^>]*aria-label="Latitude"[^>]*x-on:input="window\.__setLayerProp\?\.\(1, \'lat\'/s', $html);
        $this->assertStringContainsString("wire:change=\"updateArtworkLayer(1, 'lng'", $html);
    }

    public function test_a_picture_on_the_screen_shows_no_coordinates(): void
    {
        $this->assertStringNotContainsString('data-pin-coords', $this->panel(['asset_id' => 1, 'anchor' => 'screen']));
    }
}
