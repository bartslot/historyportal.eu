<?php

declare(strict_types=1);

namespace App\Services\Social;

use App\Models\Lesson;
use App\Models\Scene;
use App\Services\OpenAiLlmService;
use Illuminate\Support\Collection;
use RuntimeException;

/**
 * The script of a short (bart, 2026-12-20: "it generates a shorter script and tries to get people to our
 * platform"): under a minute, read by the lesson's own narrator, built only from the lesson's own narration,
 * and ending on an open question and the lesson's link instead of the answer.
 *
 * Each line names the scene whose pictures play under it, so the short shows the lesson's real art.
 */
final class ShortScript
{
    /** Spoken words per second the narrator reads at; 55 s is about 130 words. */
    private const WORDS_PER_SECOND = 2.4;

    public function __construct(private readonly OpenAiLlmService $llm) {}

    /**
     * @return array{lines: list<array{text: string, scene_id: int}>, title: string, caption: string}
     */
    public function write(Lesson $lesson): array
    {
        $scenes = self::narratedScenes($lesson);
        if ($scenes->isEmpty()) {
            throw new RuntimeException(__('This lesson has no narration yet to make a short from.'));
        }
        $json = $this->llm->json(self::system($lesson), self::user($lesson, $scenes), maxTokens: 1800);

        return self::parse($json, $scenes, $lesson);
    }

    /** Scenes with narration, in lesson order. @return Collection<int, Scene> */
    public static function narratedScenes(Lesson $lesson): Collection
    {
        return $lesson->scenes()->ordered()->get()
            ->filter(fn (Scene $s): bool => trim((string) $s->script_segment) !== '' && ! in_array($s->kind, Scene::NO_VOICE_KINDS, true))
            ->values();
    }

    public static function link(Lesson $lesson): string
    {
        return preg_replace('#^https?://#', '', rtrim(url('/'), '/')).'/'.$lesson->lesson_code;
    }

    public static function system(Lesson $lesson): string
    {
        $words = (int) round((int) config('social.short_seconds', 55) * self::WORDS_PER_SECOND);
        $language = $lesson->language ?: 'en';
        $link = self::link($lesson);

        return <<<TXT
        You write the script of a short vertical video (TikTok, Instagram Reels, YouTube Shorts) that makes
        people want to play a history lesson on History Portal. One narrator reads it in the third person.

        Only use facts from the provided source. If uncertain, omit — never invent.

        - Write in the language with code "{$language}".
        - At most {$words} words in all, 7 to 11 lines, one or two short sentences per line.
        - Line 1 is the hook: the most surprising concrete moment of the story, in the first three seconds.
          No "Did you know", no greeting, no "In this video".
        - Then the story builds with "but" and "so", never "and then". Concrete people, places, objects.
        - Do NOT tell the ending. Stop on the open question the story raises.
        - The last line says the whole story is at {$link}, plainly, in one sentence.
        - Say "your class" if you address teachers; never "learners", "users", "educators".
        - No emoji, no hashtags and no em dash in the spoken lines.
        - Each line names the scene_id (from the source) whose pictures fit it best.

        Also write:
        - "title": the post title, at most 70 characters, no clickbait words like "shocking".
        - "caption": the post text, 1 to 3 short sentences that end with {$link}, then 3 to 5 hashtags.

        Answer in JSON: {"lines":[{"text":"…","scene_id":123}],"title":"…","caption":"…"}
        TXT;
    }

    /** @param Collection<int, Scene> $scenes */
    public static function user(Lesson $lesson, Collection $scenes): string
    {
        $parts = ['LESSON: '.$lesson->title, ''];
        foreach ($scenes as $scene) {
            $parts[] = "scene_id {$scene->id}".($scene->chapter_name ? " ({$scene->chapter_name})" : '').':';
            $parts[] = trim((string) $scene->script_segment);
            $parts[] = '';
        }

        return mb_substr(implode("\n", $parts), 0, 24000);
    }

    /**
     * Keep only lines with words, and a scene that is really in this lesson (the first scene otherwise).
     *
     * @param  array<string, mixed>  $json
     * @param  Collection<int, Scene>  $scenes
     * @return array{lines: list<array{text: string, scene_id: int}>, title: string, caption: string}
     */
    public static function parse(array $json, Collection $scenes, Lesson $lesson): array
    {
        $ids = $scenes->pluck('id')->map(fn ($id): int => (int) $id)->all();
        $lines = [];
        foreach ((array) ($json['lines'] ?? []) as $line) {
            $text = trim(str_replace(['—', '–'], ', ', (string) (is_array($line) ? ($line['text'] ?? '') : $line)));
            if ($text === '') {
                continue;
            }
            $id = is_array($line) ? (int) ($line['scene_id'] ?? 0) : 0;
            $lines[] = ['text' => $text, 'scene_id' => in_array($id, $ids, true) ? $id : $ids[min(count($lines), count($ids) - 1)]];
        }
        if ($lines === []) {
            throw new RuntimeException(__('The script came back empty. Try again.'));
        }
        $link = self::link($lesson);
        $caption = trim((string) ($json['caption'] ?? ''));
        if (! str_contains($caption, $link)) {
            $caption = trim($caption."\n\n".$link);
        }

        return [
            'lines' => $lines,
            'title' => mb_substr(trim((string) ($json['title'] ?? $lesson->title)) ?: (string) $lesson->title, 0, 100),
            'caption' => $caption,
        ];
    }
}
