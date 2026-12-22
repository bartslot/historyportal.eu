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
 * A series of lessons: its lessons are episodes, numbered 1 to n without gaps. The numbers are
 * only ever written here (add, remove, reorder), so they cannot drift.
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
            $series->episodes()->get()->each->update(['series_id' => null, 'episode_number' => null]);
        });
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /** Every lesson in the series, in episode order. */
    public function episodes(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('episode_number');
    }

    /** The episodes anyone with the link can play: published or previewable, not private, with scenes. */
    public function playableEpisodes(): HasMany
    {
        return $this->episodes()->where(fn (Builder $q) => $q
            ->whereIn('status', [LessonStatus::Published->value, LessonStatus::Previewable->value])
            ->openByCode()
            ->has('scenes'));
    }

    /** Put a lesson in as the last episode. It leaves the series it was in. */
    public function add(Lesson $lesson): void
    {
        if ((int) $lesson->teacher_id !== (int) $this->teacher_id) {
            throw new InvalidArgumentException('A series holds only its owner\'s lessons.');
        }
        if ((int) $lesson->series_id === (int) $this->id) {
            return;
        }

        DB::transaction(function () use ($lesson): void {
            $lesson->series?->remove($lesson);
            $lesson->update([
                'series_id' => $this->id,
                'episode_number' => (int) $this->episodes()->max('episode_number') + 1,
            ]);
        });
    }

    /** Take a lesson out; the episodes after it move up. */
    public function remove(Lesson $lesson): void
    {
        if ((int) $lesson->series_id !== (int) $this->id) {
            return;
        }

        DB::transaction(function () use ($lesson): void {
            $lesson->update(['series_id' => null, 'episode_number' => null]);
            $this->reorder($this->episodes()->pluck('id')->all());
        });
    }

    /**
     * Number the episodes in the order given. Ids that are not in this series are ignored; episodes
     * left out of the list keep their place behind the listed ones.
     *
     * @param  list<int>  $orderedIds
     */
    public function reorder(array $orderedIds): void
    {
        $current = $this->episodes()->get()->keyBy('id');
        $wanted = collect($orderedIds)->map(fn ($id) => (int) $id)->filter(fn (int $id) => $current->has($id))->unique();
        $order = $wanted->concat($current->keys()->diff($wanted))->values();

        DB::transaction(function () use ($order, $current): void {
            foreach ($order as $index => $id) {
                if ((int) $current[$id]->episode_number !== $index + 1) {
                    $current[$id]->update(['episode_number' => $index + 1]);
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
            ->each(fn (Series $s) => $s->setRelation('episodes', $episodes->where('series_id', $s->id)->sortBy('episode_number')->values()));

        return [$series, $loose->values()];
    }
}
