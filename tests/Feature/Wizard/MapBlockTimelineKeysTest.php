<?php

declare(strict_types=1);

namespace Tests\Feature\Wizard;

use App\Enums\LessonStatus;
use App\Livewire\Wizard\Step3SceneConfigurator;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * The map block's own timeline rows survive a save: its territory (Fill, Border, Draw, Year) and each focus city
 * (Opacity, Ping). The server keeps only the properties it knows per target kind, and these two kinds were missing,
 * so their keys showed on the timeline until the page reloaded and never reached the class.
 *
 * Bart, 2026-12-19: "The map block is missing the ability to animate the city."
 */
class MapBlockTimelineKeysTest extends TestCase
{
    use RefreshDatabase;

    public function test_territory_and_city_keys_are_stored(): void
    {
        $teacher = User::create([
            'name' => 'Teacher', 'email' => 'teacher@example.com',
            'password' => 'secret-password', 'role' => 'teacher',
        ]);
        $lesson = Lesson::create([
            'teacher_id' => $teacher->id, 'title' => 'Ottomans', 'topic' => 'Ottomans',
            'subject' => 'history', 'grade_level' => '7', 'status' => LessonStatus::Configuring,
        ]);
        $scene = Scene::create([
            'lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'map', 'status' => 'ready',
            'script' => 'Constantinople falls.', 'config' => ['year' => 1453, 'qid' => 'Q12560',
                'annotations' => [['type' => 'focus', 'lng' => 28.955, 'lat' => 41.01, 'label' => 'Istanbul']]],
        ]);
        $fade = [['time' => 4.05, 'value' => 0, 'easing' => 'easeOutCubic'], ['time' => 4.35, 'value' => 1]];

        Livewire::actingAs($teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $lesson])
            ->call('selectScene', $scene->id)
            ->call('setTimeline', ['duration' => 15.4, 'tracks' => [
                ['target' => 'city:28.955_41.01', 'property' => 'opacity', 'base' => 1, 'keyframes' => $fade],
                ['target' => 'city:28.955_41.01', 'property' => 'ring', 'keyframes' => [['time' => 5, 'value' => 0], ['time' => 6, 'value' => 1]]],
                ['target' => 'terr:map', 'property' => 'draw', 'keyframes' => [['time' => 0, 'value' => 0], ['time' => 3, 'value' => 1]]],
                ['target' => 'terr:map', 'property' => 'year', 'keyframes' => [['time' => 0, 'value' => 1300], ['time' => 6, 'value' => 1453]]],
                // Still not a property of either kind: dropped as before.
                ['target' => 'city:28.955_41.01', 'property' => 'x', 'keyframes' => [['time' => 0, 'value' => 1], ['time' => 1, 'value' => 2]]],
            ]]);

        $tracks = collect($scene->refresh()->config['timeline']['tracks']);
        $this->assertSame(
            [['city:28.955_41.01', 'opacity'], ['city:28.955_41.01', 'ring'], ['terr:map', 'draw'], ['terr:map', 'year']],
            $tracks->map(fn (array $t): array => [$t['target'], $t['property']])->all(),
        );
        $opacity = $tracks->first();
        $this->assertSame([4.05, 4.35], array_column($opacity['keyframes'], 'time'));
        $this->assertSame('easeOutCubic', $opacity['keyframes'][0]['easing']);
        $this->assertEquals(1, $opacity['base']);
    }
}
