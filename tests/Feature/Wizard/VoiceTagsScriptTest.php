<?php

declare(strict_types=1);

namespace Tests\Feature\Wizard;

use App\Jobs\GenerateSceneAudio;
use App\Livewire\Wizard\Step3SceneConfigurator;
use App\Models\Lesson;
use App\Models\Narrator;
use App\Models\Scene;
use App\Models\User;
use App\Services\Llm\LlmRouter;
use App\Services\OpenAiLlmService;
use App\Services\TtsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

/**
 * The Script panel's Voice tags view and Auto-tag (bart 2026-12-19): ElevenLabs audio tags such as [softly]
 * steer the narrator, stay out of every text a class reads, and make an old recording out of date.
 */
class VoiceTagsScriptTest extends TestCase
{
    use RefreshDatabase;

    /** @return array{0: User, 1: Lesson, 2: Scene} */
    private function scene(string $script): array
    {
        $teacher = User::factory()->create();
        $narrator = Narrator::factory()->create(['voice_provider' => 'elevenlabs', 'voice_id' => 'Gwv6uO8RNVuOAN68JgUb', 'voice_speed' => 1.0]);
        $lesson = Lesson::create([
            'teacher_id' => $teacher->id, 'avatar_id' => $narrator->id, 'title' => 'T', 'topic' => 'T',
            'subject' => 'history', 'language' => 'en', 'grade_level' => '7',
        ]);
        $scene = Scene::create([
            'lesson_id' => $lesson->id, 'order' => 1, 'kind' => 'narration', 'status' => 'ready',
            'script_segment' => $script, 'audio_path' => 'x.mp3', 'audio_script_hash' => sha1($script),
        ]);

        return [$teacher, $lesson, $scene];
    }

    private function modelAnswers(string $answer): void
    {
        $llm = \Mockery::mock(OpenAiLlmService::class);
        $llm->shouldReceive('text')->andReturn($answer);
        $this->mock(LlmRouter::class)->shouldReceive('for')->with('improve')->andReturn($llm);
    }

    public function test_a_tagged_save_keeps_the_words_plain_and_the_tags_beside_them(): void
    {
        [$teacher, $lesson, $scene] = $this->scene("Marco left Venice.\n\nHe was seventeen.");
        $this->assertTrue($scene->hasFreshAudio());

        Livewire::actingAs($teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $lesson])
            ->call('selectScene', $scene->id)
            ->call('updateSceneScript', "[softly] Marco left Venice.\n\nHe was seventeen.", $scene->id, true);

        $scene->refresh();
        $this->assertSame("Marco left Venice.\n\nHe was seventeen.", $scene->script_segment);
        $this->assertSame("[softly] Marco left Venice.\n\nHe was seventeen.", $scene->voiceScript());
        $this->assertSame(['[softly] Marco left Venice.', 'He was seventeen.'], $scene->voiceParagraphs());
        $this->assertFalse($scene->hasFreshAudio(), 'a new tag must ask for a new recording');
    }

    public function test_a_plain_edit_keeps_the_tags_of_the_paragraphs_it_did_not_touch(): void
    {
        [$teacher, $lesson, $scene] = $this->scene("Marco left Venice.\n\nHe was seventeen.");
        $scene->update(['voice_script' => "[softly] Marco left Venice.\n\n[warmly] He was seventeen."]);

        Livewire::actingAs($teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $lesson])
            ->call('selectScene', $scene->id)
            ->call('updateSceneScript', "Marco left Venice.\n\nHe was only seventeen.", $scene->id);

        $this->assertSame("[softly] Marco left Venice.\n\nHe was only seventeen.", $scene->refresh()->voiceScript());
    }

    public function test_auto_tag_adds_tags_without_changing_a_word(): void
    {
        [$teacher, $lesson, $scene] = $this->scene('Marco left Venice. He was seventeen.');
        $this->modelAnswers('[softly] Marco left Venice, [pause] he was seventeen.');

        $editor = Livewire::actingAs($teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $lesson])
            ->call('selectScene', $scene->id);

        $this->assertSame(
            ['text' => '[softly] Marco left Venice. [pause] He was seventeen.'],
            $editor->instance()->autoTagScript($scene->id, 'Marco left Venice. He was seventeen.', 'light'),
        );
    }

    public function test_auto_tag_refuses_an_answer_that_changed_the_words(): void
    {
        [$teacher, $lesson, $scene] = $this->scene('Marco left Venice.');
        $this->modelAnswers('[softly] Young Marco left Venice.');

        $editor = Livewire::actingAs($teacher)
            ->test(Step3SceneConfigurator::class, ['lesson' => $lesson])
            ->call('selectScene', $scene->id);
        $result = $editor->instance()->autoTagScript($scene->id, 'Marco left Venice.', 'medium');

        $this->assertNull($result['text']);
        $this->assertArrayHasKey('error', $result);
    }

    public function test_elevenlabs_reads_the_tags_with_v4_and_the_subtitles_never_see_them(): void
    {
        Storage::fake('public');
        config(['services.tts.provider_override' => '', 'services.elevenlabs.api_key' => 'test']);
        [, , $scene] = $this->scene('Marco left Venice, a city of merchants and ships and bridges.');
        $scene->update(['voice_script' => '[softly] Marco left Venice, a city of merchants and ships and bridges.', 'status' => 'generating']);

        $spoken = '[softly] Marco left Venice, a city of merchants and ships and bridges.';
        $chars = preg_split('//u', $spoken, -1, PREG_SPLIT_NO_EMPTY);
        $times = array_map(static fn (int $i): float => $i * 0.06, array_keys($chars));
        Http::fake(['api.elevenlabs.io/*' => Http::response([
            'audio_base64' => base64_encode('ID3fake-mp3'),
            'alignment' => ['characters' => $chars, 'character_start_times_seconds' => $times, 'character_end_times_seconds' => $times],
        ])]);

        (new GenerateSceneAudio($scene->id))->handle(app(TtsService::class));

        Http::assertSent(fn (Request $r) => str_contains($r->url(), '/with-timestamps')
            && $r['model_id'] === 'eleven_v4' && str_starts_with($r['text'], '[softly] Marco'));
        $scene->refresh();
        $this->assertSame(
            'Marco left Venice, a city of merchants and ships and bridges.',
            implode('', array_column($scene->audio_alignment, 'character')),
        );
        $this->assertTrue($scene->hasFreshAudio());
    }

    public function test_a_scene_without_tags_is_read_by_v4_too(): void
    {
        Storage::fake('public');
        config(['services.tts.provider_override' => '', 'services.elevenlabs.api_key' => 'test']);
        [, , $scene] = $this->scene('Marco left Venice, a city of merchants and ships and bridges.');
        $spoken = 'Marco left Venice, a city of merchants and ships and bridges.';
        $chars = preg_split('//u', $spoken, -1, PREG_SPLIT_NO_EMPTY);
        $times = array_map(static fn (int $i): float => $i * 0.06, array_keys($chars));
        Http::fake(['api.elevenlabs.io/*' => Http::response([
            'audio_base64' => base64_encode('ID3fake-mp3'),
            'alignment' => ['characters' => $chars, 'character_start_times_seconds' => $times, 'character_end_times_seconds' => $times],
        ])]);

        (new GenerateSceneAudio($scene->id))->handle(app(TtsService::class));

        Http::assertSent(fn (Request $r) => str_contains($r->url(), '/with-timestamps') && $r['model_id'] === 'eleven_v4');
    }

    public function test_when_v4_refuses_the_words_are_read_by_the_older_model_without_tags(): void
    {
        Storage::fake('public');
        config(['services.tts.provider_override' => '', 'services.elevenlabs.api_key' => 'test']);
        [, , $scene] = $this->scene('Marco left Venice, a city of merchants and ships and bridges.');
        $scene->update(['voice_script' => '[softly] Marco left Venice, a city of merchants and ships and bridges.', 'status' => 'generating']);
        $spoken = 'Marco left Venice, a city of merchants and ships and bridges.';
        $chars = preg_split('//u', $spoken, -1, PREG_SPLIT_NO_EMPTY);
        $times = array_map(static fn (int $i): float => $i * 0.06, array_keys($chars));
        Http::fake(function (Request $r) use ($chars, $times) {
            return $r['model_id'] === 'eleven_v4'
                ? Http::response(['detail' => 'model not available'], 400)
                : Http::response(['audio_base64' => base64_encode('ID3fake-mp3'), 'alignment' => [
                    'characters' => $chars, 'character_start_times_seconds' => $times, 'character_end_times_seconds' => $times]]);
        });

        (new GenerateSceneAudio($scene->id))->handle(app(TtsService::class));

        Http::assertSent(fn (Request $r) => $r['model_id'] === 'eleven_multilingual_v2' && $r['text'] === $spoken);
        $this->assertSame($spoken, implode('', array_column($scene->refresh()->audio_alignment, 'character')));
    }
}
