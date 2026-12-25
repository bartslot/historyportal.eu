<?php

declare(strict_types=1);

namespace App\Services\Social\Publishers;

use App\Enums\SocialPostStatus;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Vimeo's pull upload: we give Vimeo the file's public address and it fetches the file itself, so nothing big
 * passes through a web request here.
 */
final class VimeoPublisher implements Publisher
{
    public function publish(SocialPost $post, SocialAccount $account): void
    {
        $render = $post->socialRender;
        $view = match ($post->privacy) {
            'unlisted' => 'unlisted',
            'private' => 'nobody',
            default => 'anybody',
        };
        $video = Http::withToken((string) $account->access_token)
            ->accept('application/vnd.vimeo.*+json;version=3.4')
            ->post('https://api.vimeo.com/me/videos', [
                'upload' => ['approach' => 'pull', 'link' => (string) $render->url()],
                'name' => mb_substr((string) $post->title, 0, 128),
                'description' => mb_substr((string) $post->caption, 0, 5000),
                'privacy' => ['view' => $view],
            ])->throw()->json();
        if (empty($video['uri'])) {
            throw new RuntimeException('Vimeo did not say which video it made.');
        }
        $post->update([
            'status' => SocialPostStatus::Published,
            'external_id' => basename((string) $video['uri']),
            'external_url' => (string) ($video['link'] ?? 'https://vimeo.com/'.basename((string) $video['uri'])),
            'published_at' => now(),
        ]);
    }

    public function check(SocialPost $post, SocialAccount $account): void {}
}
