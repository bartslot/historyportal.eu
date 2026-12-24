<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\LessonStatus;
use App\Models\Concerns\BelongsToTeacher;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

/**
 * A series of lessons: its lessons are episodes in seasons. Seasons count 1 to k and the episodes
 * of each season 1 to n, both without gaps. The numbers are only ever written here (add, remove,
 * reorder, moveToSeason), so they cannot drift.
 */
class Series extends Model
{
    use BelongsToTeacher;

    public const TITLE_MAX_CHARS = 120;

    public const DESCRIPTION_MAX_CHARS = 600;

    protected $table = 'series';

    protected $fillable = ['teacher_id', 'title', 'description', 'code'];

    protected static function booted(): void
    {
        static::creating(function (Series $series): void {
            if (empty($series->code)) {
                do {
                    $series->code = strtoupper(Str::random(6));
                } while (static::where('code', $series->code)->exists());
            }
        });

        // The foreign key clears series_id by itself; the episode number has to go with it. Through
        // the models, so each lesson's cached player payload is dropped too.
        static::deleting(function (Series $series): void {
            $series->episodes()->get()->each->update(['series_id' => null, 'season_number' => null, 'episode_number' => null]);
        });
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /** Every lesson in the series, season by season, in episode order. */
    public function episodes(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('season_number')->orderBy('episode_number');
    }

    /** How many seasons the series has; an empty series has one, the season its first lesson joins. */
    public function seasonCount(): int
    {
        return max(1, (int) $this->episodes()->max('season_number'));
    }

    /** The episodes anyone with the link can play: published or previewable, not private, with scenes. */
    public function playableEpisodes(): HasMany
    {
        return $this->episodes()->where(fn (Builder $q) => $q
            ->whereIn('status', [LessonStatus::Published->value, LessonStatus::Previewable->value])
            ->openByCode()
            ->has('scenes'));
    }

    /** Put a lesson in as the last episode of a season: the last season unless one is named. It leaves the series it was in. */
    public function add(Lesson $lesson, ?int $season = null): void
    {
        if ((int) $lesson->teacher_id !== (int) $this->teacher_id) {
            throw new InvalidArgumentException('A series holds only its owner\'s lessons.');
        }
        if ((int) $lesson->series_id === (int) $this->id) {
            return;
        }

        DB::transaction(function () use ($lesson, $season): void {
            $lesson->series?->remove($lesson);
            $this->place($lesson, $season ?? $this->seasonCount());
        });
    }

    /** Take a lesson out; the episodes after it move up, and a season left empty closes. */
    public function remove(Lesson $lesson): void
    {
        if ((int) $lesson->series_id !== (int) $this->id) {
            return;
        }

        DB::transaction(function () use ($lesson): void {
            $lesson->update(['series_id' => null, 'season_number' => null, 'episode_number' => null]);
            $this->reorder([]);
        });
    }

    /** Move an episode to the end of another season; one past the last season opens a new one. */
    public function moveToSeason(Lesson $lesson, int $season): void
    {
        if ((int) $lesson->series_id !== (int) $this->id) {
            return;
        }

        DB::transaction(function () use ($lesson, $season): void {
            $this->place($lesson, $season);
            $this->reorder([]);
        });
    }

    /** Write the lesson in as the last episode of the season, clamped to 1 .. one past the last season. */
    private function place(Lesson $lesson, int $season): void
    {
        $season = max(1, min($season, $this->seasonCount() + 1));
        $lesson->update([
            'series_id' => $this->id,
            'season_number' => $season,
            'episode_number' => (int) $this->episodes()->where('season_number', $season)->whereKeyNot($lesson->id)->max('episode_number') + 1,
        ]);
    }

    /**
     * Number the episodes in the order given, inside their seasons: an episode never changes season
     * here. Ids that are not in this series are ignored; episodes left out of the list keep their
     * place behind the listed ones. Seasons close up too, so they always count 1 to k.
     *
     * @param  list<int>  $orderedIds
     */
    public function reorder(array $orderedIds): void
    {
        $current = $this->episodes()->get()->keyBy('id');
        $wanted = collect($orderedIds)->map(fn ($id) => (int) $id)->filter(fn (int $id) => $current->has($id))->unique();
        $seasons = $wanted->concat($current->keys()->diff($wanted))
            ->map(fn (int $id) => $current[$id])
            ->groupBy(fn (Lesson $lesson) => (int) $lesson->season_number)
            ->sortKeys()
            ->values();

        DB::transaction(function () use ($seasons): void {
            foreach ($seasons as $seasonIndex => $episodes) {
                foreach ($episodes->values() as $index => $lesson) {
                    $numbers = ['season_number' => $seasonIndex + 1, 'episode_number' => $index + 1];
                    if ((int) $lesson->season_number !== $numbers['season_number'] || (int) $lesson->episode_number !== $numbers['episode_number']) {
                        $lesson->update($numbers);
                    }
                }
            }
        });
    }

    /** The picture on the series card: the first episode that has one. */
    public function cardImageUrl(): ?string
    {
        return $this->episodes->map(fn (Lesson $lesson) => $lesson->tallCardImageUrl())->filter()->first();
    }

    /**
     * The library's split: one entry per series (with its episodes loaded), and the lessons that
     * are in no series.
     *
     * @param  Collection<int, Lesson>  $lessons
     * @return array{0: Collection<int, Series>, 1: Collection<int, Lesson>}
     */
    public static function splitLibrary(Collection $lessons): array
    {
        [$episodes, $loose] = $lessons->partition(fn (Lesson $lesson) => $lesson->series_id !== null);
        $series = static::query()
            ->whereKey($episodes->pluck('series_id')->unique()->all())
            ->orderBy('title')
            ->get()
            ->each(fn (Series $s) => $s->setRelation('episodes', $episodes->where('series_id', $s->id)->sortBy(fn (Lesson $l) => [(int) $l->season_number, (int) $l->episode_number])->values()));

        return [$series, $loose->values()];
    }
}
