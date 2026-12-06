<?php

declare(strict_types=1);

namespace Tests\Feature\Caravan;

use App\Models\User;
use App\Services\LessonComposer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** A lesson spec's `caravan` scene becomes the class board's game scene: kind game, game_type caravan. */
class CaravanSceneComposeTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_caravan_scene_is_a_game_scene_with_its_title(): void
    {
        Storage::fake('public');
        $lesson = app(LessonComposer::class)->build(['key' => 'Caravan compose test', 'language' => 'en', 'scenes' => [
            ['type' => 'caravan', 'title' => 'Tana to <b>Almaliq</b>', 'script' => 'Pick your flag.'],
            ['type' => 'caravan'],
        ]], User::factory()->create(), narrate: false);

        [$titled, $plain] = $lesson->scenes()->orderBy('order')->get()->all();
        $this->assertSame(['game', 'caravan', 1, 'Tana to Almaliq', 'Pick your flag.'], [$titled->kind, $titled->game_type, $titled->game_segment_index, $titled->chapter_name, $titled->script_segment]);
        $this->assertSame(['title' => 'Tana to Almaliq'], $titled->config['caravan']);
        $this->assertSame([2, null, []], [$plain->game_segment_index, $plain->chapter_name, $plain->config['caravan']]);
    }
}
