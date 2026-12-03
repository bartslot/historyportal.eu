<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A caravan game on team devices (App\Services\Caravan\CaravanGame): one row, the whole game in
 * `state`. Lives for one lesson: replaced when the scene opens a new game, gone after config
 * caravan.ttl_hours.
 */
class CaravanRun extends Model
{
    protected $fillable = ['lesson_id', 'scene_id', 'code', 'state', 'version', 'expires_at'];

    protected function casts(): array
    {
        return [
            'state' => 'array',
            'version' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    /** A game anyone may still reach: not past its time, even when the prune has not run yet. */
    public function scopeLive(Builder $query): Builder
    {
        return $query->where('expires_at', '>', now());
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function scene(): BelongsTo
    {
        return $this->belongsTo(Scene::class);
    }
}
