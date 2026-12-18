<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\LessonArtRequest;
use App\Services\Art\LessonArtPainter;
use App\Services\Imaging\ImageRoute;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

/**
 * Generate art (the editor's Assets tab, bart 2026-12-18): one new History Lines picture, ink then colour, painted by
 * App\Services\Art\LessonArtPainter through the ChatGPT route. The picture lands on the lesson's shelf, not placed.
 */
class GenerateLessonArt implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /** One try: a retry would make the pictures again. */
    public int $tries = 1;

    public int $timeout = 300;

    public function __construct(public readonly int $requestId)
    {
        // ink, perhaps a second ink, colour
        $this->timeout = ImageRoute::jobTimeout(300, 3);
    }

    public function handle(LessonArtPainter $painter): void
    {
        $row = LessonArtRequest::with('lesson')->find($this->requestId);
        if ($row !== null && $row->status === LessonArtRequest::QUEUED && $row->lesson !== null) {
            $painter->paint($row);
        }
    }

    /** A fatal, timeout or killed worker: the teacher sees why instead of a picture that never comes. */
    public function failed(Throwable $e): void
    {
        LessonArtRequest::query()->whereKey($this->requestId)
            ->whereIn('status', [LessonArtRequest::QUEUED, LessonArtRequest::INK, LessonArtRequest::COLOUR])
            ->update(['status' => LessonArtRequest::FAILED, 'error' => Str::limit($e instanceof RuntimeException ? $e->getMessage() : __('The picture could not be made.'), 300)]);
    }
}
