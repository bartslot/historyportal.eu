<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One Generate art request of the Assets tab: queued, then the ink pass, then the colour pass, then ready (its
 * picture is `svgAsset`, on the lesson's shelf) or failed (`error`, for the teacher). See App\Jobs\GenerateLessonArt.
 */
class LessonArtRequest extends Model
{
    public const QUEUED = 'queued';

    public const INK = 'ink';

    public const COLOUR = 'colour';

    public const READY = 'ready';

    public const FAILED = 'failed';

    /** A request still "busy" after this long lost its worker: it is failed on the next look. */
    public const STALE_MINUTES = 45;

    protected $fillable = ['lesson_id', 'user_id', 'type', 'prompt', 'reference_key', 'status', 'ink_path', 'svg_asset_id', 'error'];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function svgAsset(): BelongsTo
    {
        return $this->belongsTo(SvgAsset::class);
    }

    public function isBusy(): bool
    {
        return in_array($this->status, [self::QUEUED, self::INK, self::COLOUR], true);
    }
}
