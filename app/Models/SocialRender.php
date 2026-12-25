<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SocialFormat;
use App\Enums\SocialRenderStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

/**
 * One file made from a lesson for social media. `script` holds a short's lines:
 *
 *     [['text' => 'In 1271 a boy of seventeen…', 'scene_id' => 12], …]
 *
 * The file lives on the public disk under lessons/{lesson}/social/, because Instagram and Vimeo fetch it
 * from its URL.
 */
class SocialRender extends Model
{
    protected $fillable = ['lesson_id', 'user_id', 'format', 'status', 'script', 'title', 'caption', 'path', 'seconds', 'progress', 'error'];

    protected function casts(): array
    {
        return [
            'format' => SocialFormat::class,
            'status' => SocialRenderStatus::class,
            'script' => 'array',
            'seconds' => 'float',
            'progress' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::deleting(function (SocialRender $render): void {
            if ($render->path) {
                Storage::disk('public')->delete($render->path);
            }
        });
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function posts(): HasMany
    {
        return $this->hasMany(SocialPost::class);
    }

    public function url(): ?string
    {
        return $this->path ? Storage::disk('public')->url($this->path) : null;
    }

    public function absolutePath(): ?string
    {
        return $this->path ? Storage::disk('public')->path($this->path) : null;
    }

    /** The script as one text, line by line. */
    public function scriptText(): string
    {
        return implode("\n", array_map(fn (array $line): string => (string) ($line['text'] ?? ''), $this->script ?? []));
    }
}
