<?php

declare(strict_types=1);

namespace App\Http\Controllers\Social;

use App\Enums\SocialPlatform;
use App\Enums\SocialPostStatus;
use App\Http\Controllers\Controller;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use Illuminate\Http\Response;

/**
 * A teacher's podcast feed (RSS 2.0 with the Apple podcast tags Spotify reads). Spotify has no upload API, so the
 * teacher hands this address to Spotify for Creators once ("I have a podcast hosted elsewhere"); every lesson they
 * then share to Spotify becomes a new episode there by itself. The address carries a long random token, so it
 * can't be guessed, and a new token in Settings ends the old address.
 */
class PodcastFeedController extends Controller
{
    public function __invoke(string $token): Response
    {
        $account = SocialAccount::where('platform', SocialPlatform::Spotify->value)->get()
            ->first(fn (SocialAccount $a): bool => hash_equals((string) $a->meta('feed_token'), $token));
        abort_if($account === null, 404);

        $episodes = SocialPost::with('socialRender.lesson')
            ->where('user_id', $account->user_id)
            ->where('platform', SocialPlatform::Spotify->value)
            ->where('status', SocialPostStatus::Published->value)
            ->latest('published_at')->limit(300)->get()
            ->filter(fn (SocialPost $p): bool => $p->socialRender?->path !== null && $p->socialRender->lesson !== null);

        return response()
            ->view('social.podcast-feed', ['account' => $account, 'episodes' => $episodes])
            ->header('Content-Type', 'application/rss+xml; charset=UTF-8');
    }
}
