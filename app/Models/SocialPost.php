<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SocialPlatform;
use App\Enums\SocialPostStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One render sent to one platform. `external_id` is the platform's own id (video id, publish id, container id). */
class SocialPost extends Model
{
    protected $fillable = ['social_render_id', 'user_id', 'platform', 'status', 'title', 'caption', 'privacy', 'options', 'external_id', 'external_url', 'error', 'published_at'];

    protected function casts(): array
    {
        return [
            'platform' => SocialPlatform::class,
            'status' => SocialPostStatus::class,
            'published_at' => 'datetime',
            'options' => 'array',
        ];
    }

    public function socialRender(): BelongsTo
    {
        return $this->belongsTo(SocialRender::class, 'social_render_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
