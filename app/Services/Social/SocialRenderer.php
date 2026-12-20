<?php

declare(strict_types=1);

namespace App\Services\Social;

use App\Enums\SocialFormat;
use App\Enums\SocialRenderStatus;
use App\Jobs\GenerateSceneAudio;
use App\Models\Lesson;
use App\Models\Scene;
use App\Models\SocialRender;
use App\Services\Support\PronunciationLexicon;
use App\Services\TtsService;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * Makes the file of a SocialRender (App\Jobs\RenderSocialCut runs it):
 *
 *  - short: each line of its script read by the lesson's narrator, over the pictures of the scene the line names,
 *           with the line as a caption, ending on a card with the lesson's link. 1080x1920, 30 fps.
 *  - full:  every narrated scene's own recording over its shots, with each shot's camera move. 1920x1080, 25 fps.
 *           A shot never stays more than MAX_SHOT seconds (docs/lesson-rules.md: shots of 3-8 s).
 *  - audio: every narrated scene's recording, one after the other, as a podcast MP3.
 */
final class SocialRenderer
{
    private const MAX_SHOT = 7.0;

    private const SHORT_MOVES = ['pan-r', 'push', 'pan-l', 'pull'];

    private const FULL_MOVES = ['push', 'pan-r', 'pull', 'pan-l'];

    public function __construct(private readonly TtsService $tts) {}

    public function render(SocialRender $render): void
    {
        $lesson = $render->lesson()->with('narrator', 'teacher')->firstOrFail();
        $work = storage_path('app/social-work/'.$render->id.'-'.uniqid());
        File::ensureDirectoryExists($work);
        try {
            $cut = SocialCut::make($work);
            $pictures = new ScenePictures($work);
            $out = $work.'/out.'.$render->format->extension();
            $seconds = match ($render->format) {
                SocialFormat::Short => $this->short($render, $lesson, $cut, $pictures, $work, $out),
                SocialFormat::Full => $this->full($render, $lesson, $cut, $pictures, $work, $out),
                SocialFormat::Audio => $this->audio($lesson, $cut, $work, $out),
            };
            $path = "lessons/{$lesson->id}/social/{$render->format->value}-{$render->id}-".now()->format('YmdHis').'.'.$render->format->extension();
            Storage::disk('public')->put($path, (string) file_get_contents($out));
            $old = $render->path;
            $render->update(['status' => SocialRenderStatus::Ready, 'progress' => 100, 'path' => $path, 'seconds' => $seconds, 'error' => null]);
            if ($old !== null && $old !== $path) {
                Storage::disk('public')->delete($old);
            }
        } finally {
            File::deleteDirectory($work);
        }
    }

    private function short(SocialRender $render, Lesson $lesson, SocialCut $cut, ScenePictures $pictures, string $work, string $out): float
    {
        $lines = $render->script ?? [];
        if ($lines === []) {
            throw new RuntimeException(__('The short has no script.'));
        }
        $scenes = $lesson->scenes()->get()->keyBy('id');
        $voiceScene = $scenes->get((int) ($lines[0]['scene_id'] ?? 0)) ?? $scenes->first();
        if ($voiceScene === null) {
            throw new RuntimeException(__('This lesson has no scenes.'));
        }
        $files = [];
        foreach ($lines as $i => $line) {
            $files[] = $this->speak($voiceScene, (string) $line['text'], $work.'/line-'.$i);
        }
        $timing = $cut->joinAudio($files, 0.25, $work.'/narration.wav');

        $beats = [];
        $used = [];
        foreach ($lines as $i => $line) {
            $scene = $scenes->get((int) ($line['scene_id'] ?? 0)) ?? $voiceScene;
            $pics = $pictures->of($scene) ?: $this->anyPictures($lesson, $pictures);
            $seconds = $timing[$i]['seconds'] + ($i < count($lines) - 1 ? 0.25 : 0.0);
            // A long line gets two pictures, so no shot outstays its welcome.
            $pieces = $seconds > self::MAX_SHOT ? 2 : 1;
            foreach (range(1, $pieces) as $p) {
                $n = $used[$scene->id] = ($used[$scene->id] ?? -1) + 1;
                $beats[] = [
                    'image' => $pics[$n % count($pics)],
                    'seconds' => $seconds / $pieces,
                    'move' => self::SHORT_MOVES[count($beats) % count(self::SHORT_MOVES)],
                    'caption' => (string) $line['text'],
                ];
            }
        }
        [$w, $h] = SocialFormat::Short->size();

        $render->update(['progress' => 20]);

        return $cut->video($beats, $work.'/narration.wav', $w, $h, 30, $this->endCard($lesson, $pictures), $out, $this->progress($render, 20));
    }

    private function full(SocialRender $render, Lesson $lesson, SocialCut $cut, ScenePictures $pictures, string $work, string $out): float
    {
        $scenes = $this->recordedScenes($lesson);
        $timing = $cut->joinAudio(array_map(fn (array $s): string => $s['audio'], $scenes), 0.6, $work.'/narration.wav');
        $beats = [];
        foreach ($scenes as $i => ['scene' => $scene]) {
            $pics = $pictures->of($scene) ?: $this->anyPictures($lesson, $pictures);
            $moves = $this->shotMoves($scene);
            $seconds = $timing[$i]['seconds'] + ($i < count($scenes) - 1 ? 0.6 : 0.0);
            $count = max(count($pics), (int) ceil($seconds / self::MAX_SHOT));
            foreach (range(0, $count - 1) as $n) {
                $beats[] = [
                    'image' => $pics[$n % count($pics)],
                    'seconds' => $seconds / $count,
                    'move' => $moves[$n % max(1, count($moves))] ?? self::FULL_MOVES[count($beats) % count(self::FULL_MOVES)],
                ];
            }
        }
        [$w, $h] = SocialFormat::Full->size();

        $render->update(['progress' => 5]);

        return $cut->video($beats, $work.'/narration.wav', $w, $h, 25, $this->endCard($lesson, $pictures), $out, $this->progress($render, 5));
    }

    private function audio(Lesson $lesson, SocialCut $cut, string $work, string $out): float
    {
        $scenes = $this->recordedScenes($lesson);
        $cut->joinAudio(array_map(fn (array $s): string => $s['audio'], $scenes), 0.6, $work.'/narration.wav');

        return $cut->mp3($work.'/narration.wav', $out);
    }

    /** The export bar: from `$from` percent to 95 as the pictures are encoded, written at most every 5 points. */
    private function progress(SocialRender $render, int $from): \Closure
    {
        $last = $from;

        return function (float $done) use ($render, $from, &$last): void {
            $pct = (int) floor($from + (95 - $from) * $done);
            if ($pct >= $last + 5) {
                $last = $pct;
                $render->update(['progress' => $pct]);
            }
        };
    }

    /**
     * Narrated scenes whose recording is on disk, in lesson order.
     *
     * @return list<array{scene: Scene, audio: string}>
     */
    public function recordedScenes(Lesson $lesson): array
    {
        $disk = Storage::disk('public');
        $found = [];
        foreach ($lesson->scenes()->ordered()->get() as $scene) {
            if ($scene->audio_path && ! in_array($scene->kind, Scene::NO_VOICE_KINDS, true) && $disk->exists($scene->audio_path)) {
                $found[] = ['scene' => $scene, 'audio' => $disk->path($scene->audio_path)];
            }
        }
        if ($found === []) {
            throw new RuntimeException(__('No scene of this lesson has narration yet. Narrate it first.'));
        }

        return $found;
    }

    /** The camera move of each shot of a scene, as the teacher set it. @return list<string> */
    private function shotMoves(Scene $scene): array
    {
        $moves = [];
        foreach ((array) ($scene->shots ?? []) as $shot) {
            $move = is_array($shot) ? ($shot['camera']['move'] ?? null) : null;
            if (is_string($move) && $move !== 'shake') {
                $moves[] = $move === 'hold' ? 'push' : $move;
            }
        }

        return $moves;
    }

    /** @return list<string> */
    private function anyPictures(Lesson $lesson, ScenePictures $pictures): array
    {
        foreach ($lesson->scenes()->ordered()->get() as $scene) {
            if ($pics = $pictures->of($scene)) {
                return $pics;
            }
        }
        $poster = $pictures->file($lesson->posterUrl());
        if ($poster !== null) {
            return [$poster];
        }
        throw new RuntimeException(__('This lesson has no pictures to show.'));
    }

    /** @return array{image: ?string, title: string, link: string, seconds: float} */
    private function endCard(Lesson $lesson, ScenePictures $pictures): array
    {
        return [
            'image' => $pictures->file($lesson->posterUrl()),
            'title' => (string) $lesson->title,
            'link' => ShortScript::link($lesson),
            'seconds' => (float) config('social.end_card_seconds', 3.5),
        ];
    }

    /** One line in the lesson narrator's voice, as a file. */
    private function speak(Scene $scene, string $text, string $base): string
    {
        $spoken = PronunciationLexicon::apply($this->tts->prepareSpeechText($text), $scene->lesson->teacher?->locale);
        ['provider' => $provider, 'voice' => $voice, 'locale' => $locale] = GenerateSceneAudio::narratorVoice($scene, $spoken);
        $timing = null;
        $audio = $this->tts->generateAudioRaw($spoken, $voice, (float) ($scene->lesson->narrator?->voice_speed ?? 1.0), $provider, $timing, $locale);
        if ($audio === null) {
            throw new RuntimeException(__('The narrator voice could not read the script.'));
        }
        $file = $base.'.'.$this->tts->lastExtension();
        file_put_contents($file, $audio);

        return $file;
    }
}
