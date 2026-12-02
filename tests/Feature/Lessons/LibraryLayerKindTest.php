<?php

declare(strict_types=1);

namespace Tests\Feature\Lessons;

use App\Models\Lesson;
use App\Models\Scene;
use App\Models\SvgAsset;
use App\Models\User;
use App\Services\Lessons\LibraryLayers;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Spec layers the player can actually draw: a `kind` it knows, and one picture used more than once
 * on a scene (seven castles on one map) as separate layers, the way the editor's duplicate makes them.
 */
class LibraryLayerKindTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_kind_the_player_does_not_know_is_refused_before_anything_is_built(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('kind must be one of');

        app(LibraryLayers::class)->preflight(['scenes' => [
            ['type' => 'map', 'layers' => [['asset' => 'line-art/anything', 'kind' => 'prop']]],
        ]]);
    }

    public function test_the_same_picture_twice_on_a_scene_becomes_two_layers_with_their_own_ids(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('svg-assets/library/castle.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
        $castle = SvgAsset::factory()->create([
            'user_id' => null, 'source' => 'bundled', 'source_ref' => 'line-art/test/castle.svg',
            'svg_path' => 'svg-assets/library/castle.svg', 'cdn_url' => null,
        ]);
        $lesson = Lesson::create([
            'teacher_id' => User::factory()->create()->id, 'title' => 'Map', 'topic' => 'map',
            'subject' => 'history', 'grade_level' => '7', 'language' => 'en', 'image_style' => 'cinematic',
        ]);
        $scene = Scene::create(['lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'map', 'status' => 'ready']);
        $spec = ['type' => 'map', 'layers' => [
            ['asset' => 'line-art/test/castle', 'anchor' => 'map', 'lng' => 39.4, 'lat' => 47.1],
            ['asset' => 'line-art/test/castle', 'anchor' => 'map', 'lng' => 48.0, 'lat' => 46.4],
        ]];

        app(LibraryLayers::class)->applyLayers($scene, $spec, 1);

        $layers = $scene->refresh()->shots[0]['layers'];
        $this->assertCount(2, $layers);
        $this->assertSame($castle->id, $layers[0]['asset_id']);
        $this->assertNotSame($castle->id, $layers[1]['asset_id']);
        $this->assertSame($castle->id, $layers[1]['src_asset_id']);
        $this->assertEquals([39.4, 48.0], array_column($layers, 'lng'));

        // A rebuild gives the copy the same id, so a teacher's timeline keys on it still match.
        app(LibraryLayers::class)->applyLayers($scene, $spec, 1);
        $this->assertSame($layers[1]['asset_id'], $scene->refresh()->shots[0]['layers'][1]['asset_id']);
    }
}
