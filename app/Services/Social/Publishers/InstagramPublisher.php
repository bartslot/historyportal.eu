<?php

declare(strict_types=1);

namespace App\Services\Social\Publishers;

use App\Enums\SocialPostStatus;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Instagram API with Instagram Login: a Reel is a container made from the video's public address; once Meta
 * has fetched and processed it (status_code FINISHED) it is published. Meta asks to check about once a minute.
 */
final class InstagramPublisher implements Publisher
{
    private function base(): string
    {
        return 'https://graph.instagram.com/'.config('social.instagram.graph_version');
    }

    public function publish(SocialPost $post, SocialAccount $account): void
    {
        $r = Http::asForm()->post($this->base().'/'.$account->external_id.'/media', [
            'media_type' => 'REELS',
            'video_url' => (string) $post->socialRender->url(),
            'caption' => mb_substr((string) $post->caption, 0, 2200),
            'share_to_feed' => 'true',
            'access_token' => (string) $account->access_token,
        ])->throw()->json();
        if (empty($r['id'])) {
            throw new RuntimeException('Instagram did not make the Reel.');
        }
        $post->update(['status' => SocialPostStatus::Processing, 'external_id' => (string) $r['id']]);
    }

    public function check(SocialPost $post, SocialAccount $account): void
    {
        $token = (string) $account->access_token;
        $container = Http::get($this->base().'/'.$post->external_id, ['fields' => 'status_code,status', 'access_token' => $token])->throw()->json();
        $status = (string) ($container['status_code'] ?? '');
        if (in_array($status, ['ERROR', 'EXPIRED'], true)) {
            throw new RuntimeException('Instagram: '.((string) ($container['status'] ?? strtolower($status))));
        }
        if ($status !== 'FINISHED') {
            return;
        }
        $media = Http::asForm()->post($this->base().'/'.$account->external_id.'/media_publish', [
            'creation_id' => $post->external_id, 'access_token' => $token,
        ])->throw()->json();
        $id = (string) ($media['id'] ?? '');
        $link = $id !== '' ? Http::get($this->base().'/'.$id, ['fields' => 'permalink', 'access_token' => $token])->json('permalink') : null;
        $post->update([
            'status' => SocialPostStatus::Published,
            'external_id' => $id ?: $post->external_id,
            'external_url' => is_string($link) ? $link : 'https://www.instagram.com/',
            'published_at' => now(),
        ]);
    }
}
