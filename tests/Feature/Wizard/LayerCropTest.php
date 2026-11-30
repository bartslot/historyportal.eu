<?php

declare(strict_types=1);

namespace Tests\Feature\Wizard;

use App\Enums\LessonStatus;
use App\Livewire\Wizard\Step3SceneConfigurator;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\SvgAsset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * The Mask tab's crop (the middle handles on the stage) and circle (Bart 2026-11-30): saved on the layer with the
 * place that keeps the picture still, in one undo step; Reset takes it off; the editor and the player receive it.
 */
class LayerCropTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_crop_saves_with_its_place_resets_and_undoes(): void
    {
        Storage::fake('public');
        $teacher = User::factory()->create();
        Storage::disk('public')->put('svg-assets/ship.webp', 'bytes');
        $ship = SvgAsset::factory()->create(['user_id' => $teacher->id, 'svg_path' => 'svg-assets/ship.webp', 'title' => 'Ship']);
        $lesson = Lesson::create([
            'teacher_id' => $teacher->id, 'topic' => 'Venice', 'subject' => 'history', 'grade_level' => '6',
            'image_style' => 'cinematic', 'status' => LessonStatus::ScenesReady,
        ]);
        $scene = Scene::create([
            'lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'narration', 'status' => 'ready', 'image_path' => 'bg.png',
            'shots' => [['order' => 0, 'image_path' => 'bg.png', 'layers' => [
                ['path' => 'bg.png', 'kind' => 'cover', 'depth' => 1.0],
                ['asset_id' => $ship->id, 'path' => $ship->svg_path, 'kind' => 'figure', 'x' => 40.0, 'y' => 60.0, 'scale' => 1.0, 'height' => 30],
            ]]],
        ]);
        $layer = fn () => collect($scene->refresh()->shots[0]['layers'])->firstWhere('asset_id', $ship->id);
        $wizard = Livewire::actingAs($teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $lesson])
            ->call('selectScene', $scene->id);

        $wizard->call('setLayerCrop', $ship->id, ['l' => 0.2, 'r' => 3, 'junk' => 1], 44.5, 61.0);
        $this->assertSame(['l' => 0.1636, 't' => 0.0, 'r' => 0.7364, 'b' => 0.0], array_map(fn ($v) => round($v, 4), $layer()['crop']));
        $this->assertEquals(44.5, $layer()['x']);
        $this->assertEquals($layer()['crop'], $wizard->instance()->serializeShots($scene->refresh())[0]['layers'][1]['crop']);

        $this->travel(5)->seconds();   // its own undo step
        $wizard->call('updateArtworkLayer', $ship->id, 'mask_shape', 'circle');
        $this->assertSame('circle', $layer()['mask_shape']);
        $wizard->call('updateArtworkLayer', $ship->id, 'mask_shape', 'star');
        $this->assertSame('circle', $layer()['mask_shape']);
        $wizard->call('updateArtworkLayer', $ship->id, 'mask_shape', 'rect');
        $this->assertArrayNotHasKey('mask_shape', $layer());

        $this->travel(5)->seconds();
        $wizard->call('setLayerCrop', $ship->id, null, 40.0, 60.0);
        $this->assertArrayNotHasKey('crop', $layer());

        $wizard->call('undoLastEdit');
        $this->assertArrayHasKey('crop', $layer());
        $this->assertEquals(44.5, $layer()['x']);
    }
}
