<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\SocialPlatform;
use App\Enums\SocialPostStatus;
use App\Enums\SocialRenderStatus;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use App\Services\Social\Publishers\InstagramPublisher;
use App\Services\Social\Publishers\Publisher;
use App\Services\Social\Publishers\TikTokPublisher;
use App\Services\Social\Publishers\VimeoPublisher;
use App\Services\Social\Publishers\YouTubePublisher;
use App\Services\Social\SocialOAuth;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\Client\RequestException;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

/**
 * Sends one post to its platform once its file is ready, then keeps asking a platform that is still processing
 * (TikTok, Instagram) once a minute, for at most MAX_CHECKS minutes.
 *
 * Spotify posts join the teacher's podcast feed (App\Http\Controllers\PodcastFeedController) and Skool posts wait
 * for the teacher to post them by hand; neither talks to an API.
 */
class PublishSocialPost implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public const MAX_CHECKS = 20;

    public int $tries = 1;

    public int $timeout = 1800;

    public function __construct(public int $postId, public int $check = 0) {}

    public static function publisher(SocialPlatform $platform): ?Publisher
    {
        return match ($platform) {
            SocialPlatform::YouTube => new YouTubePublisher,
            SocialPlatform::Vimeo => new VimeoPublisher,
            SocialPlatform::TikTok => new TikTokPublisher,
            SocialPlatform::Instagram => new InstagramPublisher,
            default => null,
        };
    }

    public function handle(SocialOAuth $oauth): void
    {
        $post = SocialPost::with('socialRender.lesson')->find($this->postId);
        if ($post === null || $post->socialRender?->status !== SocialRenderStatus::Ready) {
            return;
        }
        try {
            match ($post->platform) {
                SocialPlatform::Spotify => $post->update(['status' => SocialPostStatus::Published, 'published_at' => now(), 'external_url' => route('social.podcast', $this->feedToken($post))]),
                SocialPlatform::Skool => $post->update(['status' => SocialPostStatus::Manual, 'external_url' => $this->account($post)?->meta('community_url')]),
                default => $this->send($post, $oauth),
            };
        } catch (Throwable $e) {
            report($e);
            $post->update(['status' => SocialPostStatus::Failed, 'error' => mb_substr($this->why($e), 0, 500)]);
        }
    }

    private function send(SocialPost $post, SocialOAuth $oauth): void
    {
        $account = $this->account($post);
        if ($account === null || ! $account->isReady()) {
            throw new \RuntimeException(__(':platform is not connected. Connect it in Settings.', ['platform' => $post->platform->label()]));
        }
        $account = $oauth->fresh($account);
        $publisher = self::publisher($post->platform);
        if ($post->status === SocialPostStatus::Queued) {
            $post->update(['status' => SocialPostStatus::Uploading, 'error' => null]);
            $publisher->publish($post, $account);
        } elseif ($post->status === SocialPostStatus::Processing) {
            $publisher->check($post, $account);
        }
        $post->refresh();
        if ($post->status === SocialPostStatus::Processing) {
            if ($this->check >= self::MAX_CHECKS) {
                $post->update(['status' => SocialPostStatus::Failed, 'error' => __(':platform is taking too long. Look on :platform itself.', ['platform' => $post->platform->label()])]);

                return;
            }
            self::dispatch($post->id, $this->check + 1)->delay(now()->addMinute());
        }
    }

    private function account(SocialPost $post): ?SocialAccount
    {
        return SocialAccount::where('user_id', $post->user_id)->where('platform', $post->platform->value)->first();
    }

    private function feedToken(SocialPost $post): string
    {
        $token = $this->account($post)?->meta('feed_token');
        if (! is_string($token) || $token === '') {
            throw new \RuntimeException(__('Set up your podcast in Settings first.'));
        }

        return $token;
    }

    /** What the platform said, not a stack of HTTP noise. */
    private function why(Throwable $e): string
    {
        if ($e instanceof RequestException) {
            $json = $e->response->json();
            $msg = data_get($json, 'error.message') ?? data_get($json, 'error.errors.0.message') ?? data_get($json, 'error_description')
                ?? data_get($json, 'developer_message') ?? data_get($json, 'error');

            return is_string($msg) && $msg !== '' ? $msg : 'HTTP '.$e->response->status();
        }

        return $e->getMessage();
    }
}
