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
     * What the player shows about the episode: its season and number, how many episodes the season
     * and how many seasons the series has, and the next one a class can open, which may be the
     * first of the next season (null on the last). Null for a lesson in no series.
     *
     * @return array{series: string, url: string, season: int, seasons: int, number: int, total: int, next: ?array{season: int, number: int, title: string, url: string}}|null
     */
    public function episode(): ?array
    {
        $series = $this->series;
        if ($series === null) {
            return null;
        }

        $season = (int) $this->season_number;
        $number = (int) $this->episode_number;
        $next = $series->playableEpisodes()
            ->where(fn ($q) => $q->where('season_number', '>', $season)
                ->orWhere(fn ($q) => $q->where('season_number', $season)->where('episode_number', '>', $number)))
            ->first(['id', 'title', 'topic', 'lesson_code', 'season_number', 'episode_number']);

        return [
            'series' => $series->title,
            'url' => route('series.show', $series->code),
            'season' => $season,
            'seasons' => $series->seasonCount(),
            'number' => $number,
            'total' => $series->episodes()->where('season_number', $season)->count(),
            'next' => $next ? [
                'season' => (int) $next->season_number,
                'number' => (int) $next->episode_number,
                'title' => (string) ($next->title ?: $next->topic),
                'url' => route('lesson.play', ['lessonCode' => $next->lesson_code]),
            ] : null,
        ];
    }
}
