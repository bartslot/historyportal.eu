<?php

declare(strict_types=1);

namespace App\Services\Social\Publishers;

use App\Enums\SocialFormat;
use App\Enums\SocialPostStatus;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use GuzzleHttp\Psr7\Utils;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * YouTube Data API v3, videos.insert as a resumable upload: one request with the details gets an upload address,
 * a second sends the file. An upright video under three minutes becomes a Short by itself; "#Shorts" in the title
 * helps it along. Until Google audits the API project, YouTube locks every upload to private.
 */
final class YouTubePublisher implements Publisher
{
    /** YouTube's category "Education". */
    private const EDUCATION = '27';

    public function publish(SocialPost $post, SocialAccount $account): void
    {
        $render = $post->socialRender;
        $file = (string) $render->absolutePath();
        $title = mb_substr((string) $post->title, 0, 100);
        if ($render->format === SocialFormat::Short && ! str_contains(mb_strtolower($title), '#shorts') && mb_strlen($title) <= 91) {
            $title .= ' #Shorts';
        }
        $start = Http::withToken((string) $account->access_token)
            ->withHeaders(['X-Upload-Content-Type' => 'video/mp4', 'X-Upload-Content-Length' => (string) filesize($file)])
            ->post('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', [
                'snippet' => [
                    'title' => $title,
                    'description' => mb_substr((string) $post->caption, 0, 5000),
                    'categoryId' => self::EDUCATION,
                    'defaultLanguage' => $render->lesson?->language ?: 'en',
                ],
                'status' => [
                    'privacyStatus' => in_array($post->privacy, ['public', 'unlisted', 'private'], true) ? $post->privacy : 'public',
                    // The teacher's own answer in the Share dialog (YouTube requires one for every upload, COPPA).
                    'selfDeclaredMadeForKids' => (bool) (($post->options ?? [])['made_for_kids'] ?? false),
                    // The narration and pictures are made with AI: YouTube asks for that to be said.
                    'containsSyntheticMedia' => true,
                ],
            ]);
        $start->throw();
        $location = $start->header('Location');
        if ($location === '') {
            throw new RuntimeException('YouTube gave no upload address.');
        }
        $video = Http::withToken((string) $account->access_token)->timeout(1800)
            ->withBody(Utils::streamFor(fopen($file, 'rb')), 'video/mp4')
            ->put($location)->throw()->json();
        $id = (string) ($video['id'] ?? '');
        if ($id === '') {
            throw new RuntimeException('YouTube did not say which video it made.');
        }
        $post->update([
            'status' => SocialPostStatus::Published,
            'external_id' => $id,
            'external_url' => $render->format === SocialFormat::Short ? "https://www.youtube.com/shorts/{$id}" : "https://www.youtube.com/watch?v={$id}",
            'published_at' => now(),
        ]);
    }

    public function check(SocialPost $post, SocialAccount $account): void {}
}
