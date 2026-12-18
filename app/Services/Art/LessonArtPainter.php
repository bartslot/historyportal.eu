<?php

declare(strict_types=1);

namespace App\Services\Art;

use App\Models\LessonArtRequest;
use App\Models\SvgAsset;
use App\Services\Editor\LessonAssets;
use App\Services\Imaging\ImageRoute;
use App\Services\Local\LocalChatGpt;
use App\Support\LibraryEra;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Paints one Generate art request (App\Jobs\GenerateLessonArt) through the ChatGPT route (ImageRoute: ChatGPT on bart's
 * Mac, or the relay from prod), never the paid API. Always two fresh passes: pass 1 draws the ink from the teacher's
 * description, pass 2 colours exactly that ink (CLAUDE.md hard rule); prompts and references are HistoryLineStyle's.
 * Anything but a backdrop comes back on #00FF00, keyed out by the route. The result goes on the lesson's shelf.
 */
class LessonArtPainter
{
    /** Ink share outside these bounds is a blank page or a smudge: the ink pass is drawn once more. */
    private const INK_MIN = 0.04;

    private const INK_MAX = 0.28;

    public function __construct(private readonly ImageRoute $route, private readonly ImageRestyler $restyler) {}

    public function paint(LessonArtRequest $row): void
    {
        if (ImageRoute::usesOpenAi()) {
            $row->update(['status' => LessonArtRequest::FAILED, 'error' => __('Pictures are made by ChatGPT on the Mac, and that route is not set up here.')]);

            return;
        }

        $lesson = $row->lesson;
        $backdrop = $row->type === 'backdrop';
        $size = $backdrop ? '1536x1024' : '1024x1536';
        $era = ($e = LibraryEra::forLesson($lesson)) !== null ? LibraryEra::label($e) : '';

        // Pass 1: the ink. Every image is a reference (never a picture to edit), so each carries the reference mark.
        $refs = [];
        foreach (HistoryLineStyle::anchorBytes(1) as $file => $bytes) {
            $refs[] = ['bytes' => $bytes, 'name' => LocalChatGpt::REFERENCE_MARK.basename($file)];
        }
        if ($own = $this->referenceBytes($row)) {
            $refs[] = ['bytes' => $own, 'name' => LocalChatGpt::REFERENCE_MARK.'lesson-picture.png'];
        }
        $prompt = HistoryLineStyle::drawInk($row->prompt, $backdrop, $era, $row->type === 'character');

        $row->update(['status' => LessonArtRequest::INK]);
        $ink = $this->make($prompt, $size, false, $refs);
        $coverage = $this->restyler->inkCoverage($ink);
        if ($coverage < self::INK_MIN || $coverage > self::INK_MAX) {
            Log::warning('lesson art ink coverage off, drawing once more', ['id' => $row->id, 'coverage' => round($coverage, 3)]);
            $ink = $this->make($prompt, $size, false, $refs);
        }
        $dir = "lessons/{$lesson->id}/assets";
        $inkPath = "{$dir}/art-{$row->id}-ink.png";
        Storage::disk('public')->put($inkPath, $ink);

        // Pass 2: colour over exactly that ink (image 1 is the picture to change, the rest are colour references).
        $row->update(['status' => LessonArtRequest::COLOUR, 'ink_path' => $inkPath]);
        $images = [['bytes' => $ink, 'name' => 'ink.png']];
        foreach (HistoryLineStyle::anchorBytes(2) as $file => $bytes) {
            $images[] = ['bytes' => $bytes, 'name' => basename($file)];
        }
        $final = $this->make(HistoryLineStyle::restyleColour(! $backdrop), $size, ! $backdrop, $images);
        $path = "{$dir}/art-{$row->id}.png";
        Storage::disk('public')->put($path, $final);
        [$w, $h] = @getimagesizefromstring($final) ?: [null, null];

        $asset = SvgAsset::create([
            'user_id' => $row->user_id,
            'lesson_id' => $lesson->id,
            'source' => 'lesson-art',
            'source_ref' => pathinfo($path, PATHINFO_FILENAME),
            'source_url' => '',
            'collection' => null,
            'title' => Str::ucfirst(Str::limit(trim($row->prompt), 40, '')),
            'license' => __('Made for this lesson'),
            'svg_path' => $path,
            'width' => $w,
            'height' => $h,
        ]);
        $lesson->update(['asset_shelf' => [...LessonAssets::shelf($lesson), ['key' => 'svg:'.$asset->id, 'type' => $row->type]]]);
        $row->update(['status' => LessonArtRequest::READY, 'svg_asset_id' => $asset->id, 'error' => null]);
    }

    /** The lesson's own picture the teacher picked as a reference, as bytes; null for none or one we cannot read. */
    private function referenceBytes(LessonArtRequest $row): ?string
    {
        $key = (string) $row->reference_key;
        if ($key === '') {
            return null;
        }
        $item = collect(LessonAssets::for($row->lesson)['items'])->firstWhere('key', $key);
        $url = (string) ($item['url'] ?? '');
        if (str_starts_with($url, '/storage/')) {
            $path = substr($url, strlen('/storage/'));

            return Storage::disk('public')->exists($path) ? (string) Storage::disk('public')->get($path) : null;
        }
        if (preg_match('#^https://#', $url)) {
            return rescue(fn () => Http::timeout(20)->get($url)->throw()->body(), null, false);
        }

        return null;
    }

    /**
     * One picture from the route, PNG bytes. Its own method so a test can stand in for ChatGPT.
     *
     * @param  list<array{bytes: string, name: string}>  $images
     */
    protected function make(string $prompt, string $size, bool $transparent, array $images): string
    {
        return $this->route->make($prompt, $size, $transparent, $images);
    }
}
