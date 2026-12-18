<?php

declare(strict_types=1);

namespace Tests\Feature\Editor;

use App\Enums\LessonStatus;
use App\Jobs\GenerateLessonArt;
use App\Livewire\Wizard\LessonAssets as LessonAssetsPanel;
use App\Models\Lesson;
use App\Models\LessonArtRequest;
use App\Models\Scene;
use App\Models\SvgAsset;
use App\Models\User;
use App\Services\Art\ImageRestyler;
use App\Services\Art\LessonArtPainter;
use App\Services\Editor\LessonAssets;
use App\Services\Imaging\ImageRoute;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

/** The editor's Assets tab, "In this lesson": every picture once, by type, with the scenes it is in. */
class LessonAssetsTest extends TestCase
{
    use RefreshDatabase;

    private Lesson $lesson;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        Storage::disk('public')->put('library/nl-golden-age/library.json', json_encode(['assets' => [
            ['id' => 'fig-sailor-stand-01', 'layer' => 'figure', 'file' => 'sailor.webp', 'tags' => ['figure', 'char:sailor']],
            ['id' => 'ship-fluyt-01', 'layer' => 'mid', 'file' => 'fluyt.webp', 'tags' => ['ship']],
            ['id' => 'harbour-01', 'layer' => 'bg', 'file' => 'harbour.webp'],
        ]]));
        $this->lesson = Lesson::create([
            'teacher_id' => User::factory()->create()->id,
            'topic' => 'Abel Tasman', 'title' => 'Abel Tasman', 'subject' => 'history', 'grade_level' => '8',
            'image_style' => 'cinematic', 'status' => LessonStatus::ScenesReady,
        ]);
    }

    private function bundled(string $ref, string $category, string $title): SvgAsset
    {
        return SvgAsset::factory()->create([
            'user_id' => null, 'source' => 'bundled', 'source_ref' => $ref, 'collection' => 'history-line', 'category' => $category,
            'subcategory' => 'tasman', 'title' => $title, 'svg_path' => "icons/{$ref}",
        ]);
    }

    private function scene(int $order, array $attrs): Scene
    {
        return Scene::create($attrs + ['lesson_id' => $this->lesson->id, 'order' => $order, 'kind' => 'story', 'script_segment' => 'x', 'status' => 'ready']);
    }

    public function test_it_lists_every_picture_once_by_type_with_its_scenes(): void
    {
        $tasman = $this->bundled('history-line/figures/tasman/tasman_spyglass.webp', 'figures', 'Tasman, spyglass');
        $ship = $this->bundled('history-line/props/tasman/zeehaen_side_sail.webp', 'props', 'Zeehaen under sail');
        $bay = $this->bundled('history-line/backdrops/tasman/golden_bay_dusk.webp', 'backdrops', 'Golden Bay at dusk');
        $compass = $this->bundled('history-line/props/tasman/cargo_kompas.webp', 'props', 'Compass');

        $one = $this->scene(1, ['chapter_name' => 'Golden Bay', 'image_path' => 'lessons/1/bg.webp',
            'config' => ['backdrop' => 'history-line/backdrops/tasman/golden_bay_dusk'],
            'shots' => [['layers' => [['asset_id' => $tasman->id], ['asset_id' => $ship->id, 'waterline' => 0.07]]]]]);
        $two = $this->scene(2, ['image_path' => 'lessons/1/own.webp',
            'config' => ['game' => ['items' => [['image' => 'asset:history-line/props/tasman/cargo_kompas']]]],
            'shots' => [['layers' => [['asset_id' => $tasman->id]]]]]);
        $stage = $this->scene(3, ['kind' => 'stage25d', 'config' => ['stage25d' => ['bundle' => 'nl-golden-age', 'set' => [
            'layers' => [['asset' => 'fig-sailor-stand-01'], ['asset' => 'ship-fluyt-01']],
        ]]]]);

        $list = LessonAssets::for($this->lesson);
        $items = collect($list['items'])->keyBy('key');

        $this->assertSame([$one->id, $two->id], $items['svg:'.$tasman->id]['scenes'], 'one picture, two scenes');
        $this->assertSame('character', $items['svg:'.$tasman->id]['type']);
        $this->assertSame('vessel', $items['svg:'.$ship->id]['type']);
        $this->assertSame('backdrop', $items['svg:'.$bay->id]['type']);
        $this->assertSame([$one->id], $items['svg:'.$bay->id]['scenes'], 'the backdrop ref, not its copy under the scene');
        $this->assertSame('prop', $items['svg:'.$compass->id]['type']);
        $this->assertSame([$two->id], $items['svg:'.$compass->id]['scenes'], 'a game in a scene uses its goods');
        $this->assertSame('backdrop', $items['img:lessons/1/own.webp']['type']);
        $this->assertSame('character', $items['s25:nl-golden-age/fig-sailor-stand-01']['type']);
        $this->assertSame('vessel', $items['s25:nl-golden-age/ship-fluyt-01']['type']);
        $this->assertSame([$stage->id], $items['s25:nl-golden-age/ship-fluyt-01']['scenes']);
        $this->assertSame('History Lines', $items['svg:'.$tasman->id]['style']);
        $this->assertSame('Scene 1 · Golden Bay', $list['scenes'][0]['label']);
        $this->assertCount(7, $items);
    }

    public function test_library_picks_go_on_the_shelf_as_not_placed_and_come_off_again(): void
    {
        $prop = $this->bundled('history-line/props/tasman/cargo_rijst.webp', 'props', 'Rice');
        $this->scene(1, ['kind' => 'stage25d', 'config' => ['stage25d' => ['bundle' => 'nl-golden-age', 'set' => ['layers' => []]]]]);

        $panel = Livewire::actingAs($this->lesson->teacher)->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id]);
        $keys = array_column($panel->instance()->library('', '', ''), 'key');
        $this->assertContains('svg:'.$prop->id, $keys);
        $this->assertContains('s25:nl-golden-age/harbour-01', $keys, 'the stage library of the lesson is in it too');

        $this->assertSame(2, $panel->instance()->addToLesson(['svg:'.$prop->id, 's25:nl-golden-age/harbour-01', 'svg:999999', 's25:other/x']));
        $items = collect(LessonAssets::for($this->lesson->fresh())['items'])->keyBy('key');
        $this->assertSame([], $items['svg:'.$prop->id]['scenes']);
        $this->assertTrue($items['svg:'.$prop->id]['shelf']);
        $this->assertNotContains('svg:'.$prop->id, array_column($panel->instance()->library('', '', ''), 'key'), 'in the lesson now');

        $panel->call('removeFromLesson', 'svg:'.$prop->id);
        $this->assertArrayNotHasKey('svg:'.$prop->id, collect(LessonAssets::for($this->lesson->fresh())['items'])->keyBy('key')->all());
    }

    public function test_an_imported_picture_is_the_teachers_own_with_the_type_they_gave_it(): void
    {
        $key = Livewire::actingAs($this->lesson->teacher)->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id])
            ->set('importFile', UploadedFile::fake()->image('heemskerck-at-anchor.png', 300, 200))
            ->set('importType', 'vessel')
            ->call('import')->assertHasNoErrors()->effects['returns'][0];

        $item = collect(LessonAssets::for($this->lesson->fresh())['items'])->firstWhere('key', $key);
        $this->assertSame('vessel', $item['type']);
        $this->assertSame('Heemskerck at anchor', $item['name']);
        $this->assertSame('Imported', $item['style']);
        $this->assertSame($this->lesson->teacher_id, SvgAsset::find((int) substr($key, 4))->user_id);
    }

    public function test_set_backdrop_puts_a_lesson_picture_behind_another_scene(): void
    {
        $this->scene(1, ['image_path' => 'lessons/1/deck.webp']);
        $two = $this->scene(2, ['image_path' => 'lessons/1/other.webp', 'config' => ['backdrop' => 'x/y']]);

        $ok = Livewire::actingAs($this->lesson->teacher)->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id])
            ->call('setBackdrop', $two->id, 'img:lessons/1/deck.webp')->effects['returns'][0];

        $this->assertTrue($ok);
        $this->assertSame('lessons/1/deck.webp', $two->fresh()->image_path);
        $this->assertArrayNotHasKey('backdrop', $two->fresh()->config);
    }

    public function test_set_backdrop_replaces_the_old_picture_in_the_shots_and_keeps_what_is_placed_on_it(): void
    {
        $this->scene(1, ['image_path' => 'lessons/1/deck.webp']);
        $two = $this->scene(2, ['image_path' => 'lessons/1/other.webp', 'shots' => [[
            'order' => 0, 'image_path' => 'lessons/1/other.webp',
            'layers' => [['asset_id' => null, 'src' => 'lessons/1/other.webp', 'depth' => 0.1], ['asset_id' => 77, 'x' => 30.0]],
        ]]]);

        Livewire::actingAs($this->lesson->teacher)->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id])
            ->call('setBackdrop', $two->id, 'img:lessons/1/deck.webp');

        $shot = $two->fresh()->shots[0];
        $this->assertSame('lessons/1/deck.webp', $shot['image_path']);
        $this->assertStringNotContainsString('other.webp', json_encode($shot), 'the old backdrop is gone from the shot');
        $this->assertSame(77, $shot['layers'][1]['asset_id'], 'the placed picture stays on top');
        $this->assertCount(2, $shot['layers']);
    }

    public function test_another_teacher_cannot_open_the_lesson_assets(): void
    {
        Livewire::actingAs(User::factory()->create())->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id])->assertForbidden();
    }

    public function test_generate_art_never_runs_on_the_paid_api(): void
    {
        Queue::fake();
        config(['services.image_generation.driver' => ImageRoute::OPENAI]);

        Livewire::actingAs($this->lesson->teacher)->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id])
            ->call('generate', 'prop', 'A wooden sea chest')->assertDispatched('toast');

        Queue::assertNothingPushed();
        $this->assertSame(0, LessonArtRequest::count());
    }

    public function test_generate_art_queues_a_history_lines_picture_and_lists_it_while_it_paints(): void
    {
        Queue::fake();
        config(['services.image_generation.driver' => ImageRoute::RELAY]);

        $panel = Livewire::actingAs($this->lesson->teacher)->test(LessonAssetsPanel::class, ['lessonId' => $this->lesson->id]);
        $id = $panel->call('generate', 'vessel', 'The Heemskerck at anchor, seen from the quay')->effects['returns'][0];

        Queue::assertPushed(GenerateLessonArt::class, fn ($job) => $job->requestId === $id);
        $this->assertSame([['id' => $id, 'type' => 'vessel', 'prompt' => 'The Heemskerck at anchor, seen from the quay', 'status' => 'queued', 'error' => null]], $panel->instance()->requests());
    }

    public function test_the_job_draws_ink_then_colours_that_ink_and_shelves_the_picture(): void
    {
        config(['services.image_generation.driver' => ImageRoute::RELAY]);
        $row = LessonArtRequest::create(['lesson_id' => $this->lesson->id, 'user_id' => $this->lesson->teacher_id, 'type' => 'prop', 'prompt' => 'A wooden sea chest', 'status' => 'queued']);

        $painter = new class(app(ImageRoute::class), app(ImageRestyler::class)) extends LessonArtPainter
        {
            /** @var list<array<string,mixed>> */
            public array $calls = [];

            protected function make(string $prompt, string $size, bool $transparent, array $images): string
            {
                $this->calls[] = compact('prompt', 'transparent', 'images');
                if (count($this->calls) === 2) {
                    // The teacher adds a picture from the library while the colour pass runs.
                    Lesson::query()->firstOrFail()->update(['asset_shelf' => [['key' => 'svg:424242', 'type' => null]]]);
                }
                $im = imagecreatetruecolor(40, 60);
                imagefill($im, 0, 0, imagecolorallocate($im, 255, 255, 255));
                imagefilledrectangle($im, 0, 0, 39, 5, imagecolorallocate($im, 0, 0, 0));   // about 10% ink
                ob_start();
                imagepng($im);

                return (string) ob_get_clean();
            }
        };
        $this->app->instance(LessonArtPainter::class, $painter);

        app()->call([new GenerateLessonArt($row->id), 'handle']);
        $calls = $painter->calls;
        $this->assertCount(2, $calls, 'one ink, one colour');
        $this->assertStringContainsString('10 to 14% black coverage', $calls[0]['prompt'], 'the ink share is in the ink pass');
        $this->assertStringContainsString('A wooden sea chest', $calls[0]['prompt']);
        $this->assertFalse($calls[0]['transparent']);
        $this->assertSame('ink.png', $calls[1]['images'][0]['name'], 'pass 2 edits exactly the new ink');
        $this->assertTrue($calls[1]['transparent'], 'a prop comes back on green and is keyed out');

        $row->refresh();
        $this->assertSame('ready', $row->status);
        $this->assertNotNull($row->ink_path);
        $item = collect(LessonAssets::for($this->lesson->fresh())['items'])->firstWhere('key', 'svg:'.$row->svg_asset_id);
        $this->assertSame('prop', $item['type']);
        $this->assertSame([], $item['scenes']);
        $this->assertSame('History Lines', $item['style']);
        $this->assertSame(['svg:424242', 'svg:'.$row->svg_asset_id], array_column(LessonAssets::shelf($this->lesson->fresh()), 'key'), 'what was added meanwhile stays');
    }
}
