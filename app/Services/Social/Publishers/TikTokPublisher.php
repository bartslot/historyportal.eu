<?php

declare(strict_types=1);

namespace App\Services\Social\Publishers;

use App\Enums\SocialPostStatus;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * TikTok Content Posting API, Direct Post with a file upload (no domain check needed, unlike PULL_FROM_URL).
 * The privacy level must be one the creator's account offers (creator_info); until TikTok audits the app,
 * only SELF_ONLY works. The narration and pictures are AI made, so posts carry TikTok's AI label.
 */
final class TikTokPublisher implements Publisher
{
    private const API = 'https://open.tiktokapis.com/v2/post/publish/';

    /** TikTok's chunk rules: 5 to 64 MB a chunk; a file under 5 MB goes as one. */
    private const CHUNK = 10 * 1024 * 1024;

    /** @return array<string, mixed> the creator's posting options: privacy_level_options, creator_nickname, … */
    public function creatorInfo(SocialAccount $account): array
    {
        $r = Http::withToken((string) $account->access_token)->asJson()->post(self::API.'creator_info/query/')->throw()->json();
        $this->guard($r);

        return (array) ($r['data'] ?? []);
    }

    public function publish(SocialPost $post, SocialAccount $account): void
    {
        $file = (string) $post->socialRender->absolutePath();
        $size = (int) filesize($file);
        $info = $this->creatorInfo($account);
        $options = (array) ($info['privacy_level_options'] ?? ['SELF_ONLY']);
        // Never a level the teacher did not pick: TikTok asks the poster to choose, and a wider audience must not
        // slip in because the account's options changed in the meantime.
        if (! in_array($post->privacy, $options, true)) {
            throw new RuntimeException(__('TikTok no longer offers the audience you chose. Choose again and post once more.'));
        }
        $privacy = (string) $post->privacy;
        $chunk = $size <= self::CHUNK ? $size : self::CHUNK;
        $count = $size <= self::CHUNK ? 1 : intdiv($size, self::CHUNK);
        $init = Http::withToken((string) $account->access_token)->asJson()->post(self::API.'video/init/', [
            'post_info' => [
                'title' => mb_substr((string) $post->caption, 0, 2200),
                'privacy_level' => $privacy,
                // What the teacher allowed in the Share panel (TikTok asks for these to be the poster's choice).
                'disable_comment' => ! ($post->options['comment'] ?? true),
                'disable_duet' => ! ($post->options['duet'] ?? false),
                'disable_stitch' => ! ($post->options['stitch'] ?? false),
                'is_aigc' => true,
                'brand_content_toggle' => false,
                'brand_organic_toggle' => false,
            ],
            'source_info' => ['source' => 'FILE_UPLOAD', 'video_size' => $size, 'chunk_size' => $chunk, 'total_chunk_count' => $count],
        ])->throw()->json();
        $this->guard($init);
        $publishId = (string) ($init['data']['publish_id'] ?? '');
        $uploadUrl = (string) ($init['data']['upload_url'] ?? '');
        if ($publishId === '' || $uploadUrl === '') {
            throw new RuntimeException('TikTok gave no upload address.');
        }
        $handle = fopen($file, 'rb');
        try {
            for ($i = 0; $i < $count; $i++) {
                $from = $i * $chunk;
                // The last chunk takes the rest of the file.
                $to = $i === $count - 1 ? $size - 1 : $from + $chunk - 1;
                fseek($handle, $from);
                $bytes = (string) fread($handle, $to - $from + 1);
                Http::withHeaders(['Content-Range' => "bytes {$from}-{$to}/{$size}"])->timeout(600)
                    ->withBody($bytes, 'video/mp4')->put($uploadUrl)->throw();
            }
        } finally {
            fclose($handle);
        }
        $post->update(['status' => SocialPostStatus::Processing, 'external_id' => $publishId, 'privacy' => $privacy]);
    }

    public function check(SocialPost $post, SocialAccount $account): void
    {
        $r = Http::withToken((string) $account->access_token)->asJson()
            ->post(self::API.'status/fetch/', ['publish_id' => $post->external_id])->throw()->json();
        $this->guard($r);
        $status = (string) ($r['data']['status'] ?? '');
        if ($status === 'FAILED') {
            throw new RuntimeException('TikTok: '.((string) ($r['data']['fail_reason'] ?? 'the post failed')));
        }
        if ($status === 'PUBLISH_COMPLETE') {
            $ids = (array) ($r['data']['publicaly_available_post_id'] ?? []);
            $post->update([
                'status' => SocialPostStatus::Published,
                // A private (SELF_ONLY) post has no public id; it is on the creator's own profile.
                'external_url' => $ids !== [] ? 'https://www.tiktok.com/@/video/'.$ids[0] : 'https://www.tiktok.com/',
                'published_at' => now(),
            ]);
        }
    }

    /** @param array<string, mixed>|null $r */
    private function guard(?array $r): void
    {
        $code = (string) ($r['error']['code'] ?? 'ok');
        if ($code !== 'ok' && $code !== '') {
            throw new RuntimeException('TikTok: '.match ($code) {
                'unaudited_client_can_only_post_to_private_accounts' => __('until TikTok approves the app, posts can only be private.'),
                'spam_risk_too_many_posts' => __('too many posts today, try again tomorrow.'),
                default => (string) ($r['error']['message'] ?? $code),
            });
        }
    }
}
