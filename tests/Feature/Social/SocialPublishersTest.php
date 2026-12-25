<?php

declare(strict_types=1);

namespace Tests\Feature\Social;

use App\Enums\SocialFormat;
use App\Enums\SocialPostStatus;
use App\Enums\SocialRenderStatus;
use App\Jobs\PublishSocialPost;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use App\Models\SocialRender;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SocialPublishersTest extends TestCase
{
    use RefreshDatabase;
    use SocialTestHelpers;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->makeLesson();
    }

    private function makePost(string $platform, SocialFormat $format = SocialFormat::Short, array $account = []): SocialPost
    {
        Storage::disk('public')->put("lessons/{$this->lesson->id}/social/x.mp4", str_repeat('v', 2048));
        $render = SocialRender::create(['lesson_id' => $this->lesson->id, 'user_id' => $this->teacher->id, 'format' => $format,
            'status' => SocialRenderStatus::Ready, 'path' => "lessons/{$this->lesson->id}/social/x.mp4", 'seconds' => 50]);
        SocialAccount::create($account + ['user_id' => $this->teacher->id, 'platform' => $platform, 'external_id' => '1784', 'name' => 'me', 'access_token' => 'tok']);

        return SocialPost::create(['social_render_id' => $render->id, 'user_id' => $this->teacher->id, 'platform' => $platform,
            'status' => SocialPostStatus::Queued, 'title' => 'Marco Polo leaves Venice', 'caption' => 'A boy of 17. historyportal.eu/ABCD', 'privacy' => 'public']);
    }

    public function test_youtube_uploads_in_two_steps_and_marks_a_short(): void
    {
        Http::fake(function (Request $r) {
            if (str_contains($r->url(), 'upload_id=U1')) {
                return Http::response(['id' => 'vid123']);
            }

            return Http::response('', 200, ['Location' => 'https://www.googleapis.com/upload/youtube/v3/videos?upload_id=U1']);
        });
        $post = $this->makePost('youtube');
        $post->update(['options' => ['made_for_kids' => true]]);

        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));

        $post->refresh();
        $this->assertSame(SocialPostStatus::Published, $post->status, (string) $post->error);
        $this->assertSame('https://www.youtube.com/shorts/vid123', $post->external_url);
        Http::assertSent(function (Request $r) {
            return str_contains($r->url(), 'uploadType=resumable')
                && $r['snippet']['title'] === 'Marco Polo leaves Venice #Shorts'
                && $r['snippet']['categoryId'] === '27'
                && $r['status']['containsSyntheticMedia'] === true
                && $r['status']['selfDeclaredMadeForKids'] === true
                && $r->header('X-Upload-Content-Length')[0] === '2048';
        });
        Http::assertSent(fn (Request $r) => $r->method() === 'PUT' && strlen($r->body()) === 2048);
    }

    public function test_vimeo_pulls_the_file_from_its_public_address(): void
    {
        Http::fake(['api.vimeo.com/me/videos' => Http::response(['uri' => '/videos/987', 'link' => 'https://vimeo.com/987'])]);
        $post = $this->makePost('vimeo', SocialFormat::Full);
        $post->update(['privacy' => 'unlisted']);

        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));

        $this->assertSame('https://vimeo.com/987', $post->fresh()->external_url);
        Http::assertSent(fn (Request $r) => $r['upload']['approach'] === 'pull'
            && str_ends_with($r['upload']['link'], '/social/x.mp4')
            && $r['privacy']['view'] === 'unlisted');
    }

    public function test_tiktok_uploads_the_file_then_waits_for_tiktok(): void
    {
        Queue::fake();
        Http::fake([
            'open.tiktokapis.com/v2/post/publish/creator_info/query/' => Http::response(['data' => ['creator_nickname' => 'hp', 'privacy_level_options' => ['SELF_ONLY']], 'error' => ['code' => 'ok']]),
            'open.tiktokapis.com/v2/post/publish/video/init/' => Http::response(['data' => ['publish_id' => 'p1', 'upload_url' => 'https://open-upload.tiktokapis.com/video/?upload_id=1'], 'error' => ['code' => 'ok']]),
            'open-upload.tiktokapis.com/*' => Http::response('', 201),
        ]);
        $post = $this->makePost('tiktok');
        $post->update(['privacy' => 'SELF_ONLY']);

        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));

        $post->refresh();
        $this->assertSame(SocialPostStatus::Processing, $post->status, (string) $post->error);
        $this->assertSame('SELF_ONLY', $post->privacy);
        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), 'video/init/')
            && $r['source_info']['source'] === 'FILE_UPLOAD' && $r['source_info']['video_size'] === 2048
            && $r['source_info']['total_chunk_count'] === 1 && $r['post_info']['is_aigc'] === true);
        Http::assertSent(fn (Request $r) => $r->method() === 'PUT' && $r->header('Content-Range')[0] === 'bytes 0-2047/2048');
        Queue::assertPushed(PublishSocialPost::class, fn ($job) => $job->postId === $post->id && $job->check === 1);

        Http::fake(['open.tiktokapis.com/v2/post/publish/status/fetch/' => Http::response(['data' => ['status' => 'PUBLISH_COMPLETE'], 'error' => ['code' => 'ok']])]);
        (new PublishSocialPost($post->id, 1))->handle(app(\App\Services\Social\SocialOAuth::class));
        $this->assertSame(SocialPostStatus::Published, $post->fresh()->status);
    }

    public function test_tiktok_never_picks_an_audience_the_teacher_did_not_choose(): void
    {
        Http::fake(['*/creator_info/query/' => Http::response(['data' => ['privacy_level_options' => ['PUBLIC_TO_EVERYONE', 'FOLLOWER_OF_CREATOR']], 'error' => ['code' => 'ok']])]);
        $post = $this->makePost('tiktok');
        $post->update(['privacy' => 'SELF_ONLY']);
        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));
        $this->assertSame(SocialPostStatus::Failed, $post->fresh()->status);
        Http::assertNotSent(fn (Request $r) => str_ends_with($r->url(), 'video/init/'));
    }

    public function test_tiktok_says_plainly_when_the_app_is_not_audited(): void
    {
        Http::fake([
            '*/creator_info/query/' => Http::response(['data' => ['privacy_level_options' => ['PUBLIC_TO_EVERYONE']], 'error' => ['code' => 'ok']]),
            '*/video/init/' => Http::response(['error' => ['code' => 'unaudited_client_can_only_post_to_private_accounts', 'message' => 'x']]),
        ]);
        $post = $this->makePost('tiktok');
        $post->update(['privacy' => 'PUBLIC_TO_EVERYONE']);
        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));
        $post->refresh();
        $this->assertSame(SocialPostStatus::Failed, $post->status);
        $this->assertStringContainsString('private', (string) $post->error);
    }

    public function test_instagram_makes_a_reel_container_and_publishes_it_when_finished(): void
    {
        Queue::fake();
        Http::fake([
            'graph.instagram.com/*/1784/media' => Http::response(['id' => 'C1']),
            'graph.instagram.com/*/C1*' => Http::response(['status_code' => 'FINISHED']),
            'graph.instagram.com/*/1784/media_publish' => Http::response(['id' => 'M1']),
            'graph.instagram.com/*/M1*' => Http::response(['permalink' => 'https://www.instagram.com/reel/abc/']),
        ]);
        $post = $this->makePost('instagram', SocialFormat::Short, ['expires_at' => now()->addDays(30)]);

        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));
        $this->assertSame(SocialPostStatus::Processing, $post->fresh()->status);
        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), '/1784/media') && $r['media_type'] === 'REELS' && str_ends_with($r['video_url'], '/social/x.mp4'));

        (new PublishSocialPost($post->id, 1))->handle(app(\App\Services\Social\SocialOAuth::class));
        $post->refresh();
        $this->assertSame(SocialPostStatus::Published, $post->status, (string) $post->error);
        $this->assertSame('https://www.instagram.com/reel/abc/', $post->external_url);
    }

    public function test_skool_waits_for_the_teacher_and_spotify_joins_the_feed(): void
    {
        $skool = $this->makePost('skool', SocialFormat::Full, ['meta' => ['community_url' => 'https://www.skool.com/history']]);
        (new PublishSocialPost($skool->id))->handle(app(\App\Services\Social\SocialOAuth::class));
        $this->assertSame(SocialPostStatus::Manual, $skool->fresh()->status);
        $this->assertSame('https://www.skool.com/history', $skool->fresh()->external_url);
    }

    public function test_a_post_without_a_connected_account_fails_with_a_reason(): void
    {
        $post = $this->makePost('vimeo', SocialFormat::Full);
        SocialAccount::query()->delete();
        (new PublishSocialPost($post->id))->handle(app(\App\Services\Social\SocialOAuth::class));
        $this->assertSame(SocialPostStatus::Failed, $post->fresh()->status);
        $this->assertStringContainsString('Vimeo is not connected', (string) $post->fresh()->error);
    }
}
