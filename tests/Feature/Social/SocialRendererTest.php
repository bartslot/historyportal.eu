<?php

declare(strict_types=1);

namespace Tests\Feature\Social;

use App\Enums\SocialFormat;
use App\Enums\SocialRenderStatus;
use App\Models\SocialRender;
use App\Services\Social\SocialCut;
use App\Services\Social\SocialRenderer;
use App\Services\TtsService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** Real ffmpeg runs: a tiny lesson made into each of the three files. Skipped where ffmpeg is not installed. */
class SocialRendererTest extends TestCase
{
    use RefreshDatabase;
    use SocialTestHelpers;

    protected function setUp(): void
    {
        parent::setUp();
        if (! Process::run(['ffmpeg', '-version'])->successful()) {
            $this->markTestSkipped('ffmpeg is not installed here.');
        }
        Storage::fake('public');
        $this->makeLesson();
        $this->lesson->update(['lesson_code' => 'MARCO1']);
        $disk = Storage::disk('public');
        $dir = $disk->path('lessons/'.$this->lesson->id.'/scenes/'.$this->scene->id);
        @mkdir($dir, 0777, true);
        Process::run(['ffmpeg', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=640x360', '-frames:v', '1', $dir.'/quay.jpg'])->throw();
        Process::run(['ffmpeg', '-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2.5', $dir.'/narration.m4a'])->throw();
        $this->scene->update([
            'image_path' => 'lessons/'.$this->lesson->id.'/scenes/'.$this->scene->id.'/quay.jpg',
            'audio_path' => 'lessons/'.$this->lesson->id.'/scenes/'.$this->scene->id.'/narration.m4a',
            'shots' => [['image_path' => 'lessons/'.$this->lesson->id.'/scenes/'.$this->scene->id.'/quay.jpg', 'camera' => ['move' => 'pan-r']]],
        ]);
    }

    private function render(SocialFormat $format, ?array $script = null): SocialRender
    {
        $render = SocialRender::create(['lesson_id' => $this->lesson->id, 'user_id' => $this->teacher->id, 'format' => $format,
            'status' => SocialRenderStatus::Rendering, 'script' => $script]);
        app(SocialRenderer::class)->render($render);

        return $render->fresh();
    }

    private function probe(string $file): array
    {
        $json = Process::run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', $file])->output();

        return json_decode($json, true)['streams'] ?? [];
    }

    public function test_the_audio_is_one_mp3(): void
    {
        $render = $this->render(SocialFormat::Audio);
        $this->assertSame(SocialRenderStatus::Ready, $render->status);
        $this->assertStringEndsWith('.mp3', $render->path);
        $this->assertEqualsWithDelta(2.5, $render->seconds, 0.3);
        $this->assertSame('mp3', $this->probe($render->absolutePath())[0]['codec_name']);
    }

    public function test_the_whole_lesson_is_a_wide_video_with_sound_and_a_closing_card(): void
    {
        $render = $this->render(SocialFormat::Full);
        $streams = collect($this->probe($render->absolutePath()))->keyBy('codec_type');
        $this->assertSame(1920, $streams['video']['width']);
        $this->assertSame(1080, $streams['video']['height']);
        $this->assertSame('aac', $streams['audio']['codec_name']);
        // 2.5 s of narration plus the 3.5 s card.
        $this->assertEqualsWithDelta(6.0, $render->seconds, 0.4);
    }

    public function test_the_short_is_upright_with_the_narrator_reading_each_line(): void
    {
        $tts = new class extends TtsService
        {
            public array $read = [];

            public function __construct() {}

            public function prepareSpeechText(string $text): string
            {
                return $text;
            }

            public function generateAudioRaw(string $text, string $voiceId, float $speed = 1.0, string $provider = 'auto', ?array &$timingData = null, ?string $locale = null): ?string
            {
                $this->read[] = $text;
                $f = tempnam(sys_get_temp_dir(), 'tts').'.mp3';
                Process::run(['ffmpeg', '-y', '-f', 'lavfi', '-i', 'sine=frequency=300:duration=1.5', $f])->throw();

                return (string) file_get_contents($f);
            }

            public function lastExtension(): string
            {
                return 'mp3';
            }
        };
        $this->app->instance(TtsService::class, $tts);

        $render = $this->render(SocialFormat::Short, [
            ['text' => 'Venice, 1271. A boy waits on the quay.', 'scene_id' => $this->scene->id],
            ['text' => "Will he go? It's a long way: to China.", 'scene_id' => $this->scene->id],
        ]);

        $this->assertSame(SocialRenderStatus::Ready, $render->status, (string) $render->error);
        $this->assertSame(['Venice, 1271. A boy waits on the quay.', "Will he go? It's a long way: to China."], $tts->read);
        $streams = collect($this->probe($render->absolutePath()))->keyBy('codec_type');
        $this->assertSame(1080, $streams['video']['width']);
        $this->assertSame(1920, $streams['video']['height']);
        // Two lines of 1.5 s with a 0.25 s pause, then the card.
        $this->assertEqualsWithDelta(1.5 + 0.25 + 1.5 + 3.5, $render->seconds, 0.4);
    }

    public function test_every_camera_move_makes_a_frame_of_the_right_size(): void
    {
        $work = sys_get_temp_dir().'/cut-'.uniqid();
        mkdir($work);
        $cut = SocialCut::make($work);
        $img = Storage::disk('public')->path($this->scene->image_path);
        foreach (['push', 'pull', 'pan-l', 'pan-r', 'tilt-up', 'tilt-down', 'hold'] as $move) {
            $out = "{$work}/{$move}.mp4";
            $cut->video([['image' => $img, 'seconds' => 0.6, 'move' => $move, 'caption' => 'A test: with "quotes", colons and 100%']], null, 360, 640, 10, null, $out);
            $v = collect($this->probe($out))->firstWhere('codec_type', 'video');
            $this->assertSame([360, 640], [$v['width'], $v['height']], $move);
        }
    }
}
