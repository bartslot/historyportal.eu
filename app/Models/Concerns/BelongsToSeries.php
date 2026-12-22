<?php

declare(strict_types=1);

namespace App\Models\Concerns;

use App\Models\Series;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A lesson as an episode of a series (App\Models\Series). In no series, it is a lesson on its own.
 */
trait BelongsToSeries
{
    /** A deleted lesson leaves its series, so the episodes that stay keep counting 1 to n. */
    public static function bootBelongsToSeries(): void
    {
        static::deleted(fn (self $lesson) => $lesson->series?->remove($lesson));
    }

    public function series(): BelongsTo
    {
        return $this->belongsTo(Series::class);
    }

    /**
     * What the player shows about the episode: its number, how many the series has, and the next
     * one a class can open (null on the last). Null for a lesson in no series.
     *
     * @return array{series: string, url: string, number: int, total: int, next: ?array{number: int, title: string, url: string}}|null
     */
    public function episode(): ?array
    {
        $series = $this->series;
        if ($series === null) {
            return null;
        }

        $next = $series->playableEpisodes()
            ->where('episode_number', '>', (int) $this->episode_number)
            ->first(['id', 'title', 'topic', 'lesson_code', 'episode_number']);

        return [
            'series' => $series->title,
            'url' => route('series.show', $series->code),
            'number' => (int) $this->episode_number,
            'total' => $series->episodes()->count(),
            'next' => $next ? [
                'number' => (int) $next->episode_number,
                'title' => (string) ($next->title ?: $next->topic),
                'url' => route('lesson.play', ['lessonCode' => $next->lesson_code]),
            ] : null,
        ];
    }
}
