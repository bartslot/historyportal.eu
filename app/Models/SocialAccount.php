<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SocialPlatform;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A teacher's account on one platform (Settings > Social accounts). Tokens are encrypted at rest and never
 * leave the server. See App\Enums\SocialPlatform for the three kinds of connection.
 */
class SocialAccount extends Model
{
    protected $fillable = ['user_id', 'platform', 'external_id', 'name', 'access_token', 'refresh_token', 'expires_at', 'meta'];

    protected $hidden = ['access_token', 'refresh_token'];

    protected function casts(): array
    {
        return [
            'platform' => SocialPlatform::class,
            'access_token' => 'encrypted',
            'refresh_token' => 'encrypted',
            'expires_at' => 'datetime',
            'meta' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Is the access token past (or within a minute of) its end? A token with no end date never expires. */
    public function tokenExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->lte(now()->addMinute());
    }

    public function meta(string $key, mixed $default = null): mixed
    {
        return data_get($this->meta ?? [], $key, $default);
    }

    /** Ready to post: an OAuth account with a token, a feed with a title, a Skool link. */
    public function isReady(): bool
    {
        return match ($this->platform->connection()) {
            'oauth' => filled($this->access_token),
            'feed' => filled($this->meta('feed_token')),
            default => filled($this->meta('community_url')),
        };
    }
}
