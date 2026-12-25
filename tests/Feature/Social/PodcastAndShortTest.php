<?php

declare(strict_types=1);

namespace Tests\Feature\Social;

use App\Enums\SocialFormat;
use App\Enums\SocialPostStatus;
use App\Enums\SocialRenderStatus;
use App\Livewire\SocialAccounts;
use App\Livewire\Wizard\SocialPublish;
use App\Jobs\PublishSocialPost;
use App\Jobs\RenderSocialCut;
use App\Jobs\WriteShortScript;
use App\Models\SocialAccount;
use App\Models\SocialPost;
use App\Models\SocialRender;
use App\Models\User;
use App\Services\Social\ShortScript;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

class PodcastAndShortTest extends TestCase
{
    use RefreshDatabase;
    use SocialTestHelpers;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->makeLesson();
        $this->lesson->update(['lesson_code' => 'MARCO1']);
    }

    public function test_the_short_script_keeps_only_real_scenes_and_ends_on_the_link(): void
    {
        $scenes = ShortScript::narratedScenes($this->lesson);
        $parsed = ShortScript::parse([
            'lines' => [['text' => 'Venice, 1271 — a boy waits.', 'scene_id' => 99999], ['text' => '  '], ['text' => 'Will he go?', 'scene_id' => $this->scene->id]],
            'title' => 'The boy on the quay',
            'caption' => 'Where does Marco go? #history',
        ], $scenes, $this->lesson);

        $this->assertCount(2, $parsed['lines']);
        $this->assertSame($this->scene->id, $parsed['lines'][0]['scene_id'], 'a scene that is not in the lesson falls back to one that is');
        $this->assertStringNotContainsString('—', $parsed['lines'][0]['text']);
        $this->assertStringEndsWith('/MARCO1', $parsed['caption']);
        $this->assertStringContainsString('Only use facts from the provided source', ShortScript::system($this->lesson));
        $this->assertStringContainsString('scene_id '.$this->scene->id, ShortScript::user($this->lesson, $scenes));
    }

    public function test_the_podcast_feed_lists_the_episodes_shared_to_spotify(): void
    {
        $token = str_repeat('a', 40);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'spotify', 'name' => 'Stories',
            'meta' => ['feed_token' => $token, 'show_title' => 'History stories', 'owner_email' => 'teacher@example.com']]);
        Storage::disk('public')->put('lessons/1/social/a.mp3', 'mp3data');
        $render = SocialRender::create(['lesson_id' => $this->lesson->id, 'user_id' => $this->teacher->id, 'format' => SocialFormat::Audio,
            'status' => SocialRenderStatus::Ready, 'path' => 'lessons/1/social/a.mp3', 'seconds' => 612.4]);
        SocialPost::create(['social_render_id' => $render->id, 'user_id' => $this->teacher->id, 'platform' => 'spotify',
            'status' => SocialPostStatus::Published, 'title' => 'Marco Polo & the quay', 'caption' => 'A boy of 17.', 'published_at' => now()]);

        $xml = $this->get(route('social.podcast', $token))->assertOk()
            ->assertHeader('Content-Type', 'application/rss+xml; charset=UTF-8')->getContent();

        $feed = simplexml_load_string($xml);
        $this->assertNotFalse($feed, 'the feed is well-formed XML');
        $this->assertSame('History stories', (string) $feed->channel->title);
        $this->assertSame('Marco Polo & the quay', (string) $feed->channel->item->title);
        $this->assertSame('audio/mpeg', (string) $feed->channel->item->enclosure['type']);
        $this->assertSame('7', (string) $feed->channel->item->enclosure['length']);
        $this->assertSame('612', (string) $feed->channel->item->children('itunes', true)->duration);

        $this->get('/podcast/'.str_repeat('b', 40).'.xml')->assertNotFound();
    }

    public function test_settings_set_up_the_podcast_and_skool(): void
    {
        $this->actingAs($this->teacher);
        Livewire::test(SocialAccounts::class)
            ->set('showTitle', 'History stories')
            ->call('savePodcast')->assertHasNoErrors()
            ->set('skoolUrl', 'https://evil.example/x')->call('saveSkool')->assertHasErrors('skoolUrl')
            ->set('skoolUrl', 'https://www.skool.com/history-teachers/')->call('saveSkool')->assertHasNoErrors();

        $spotify = SocialAccount::where('platform', 'spotify')->firstOrFail();
        $this->assertSame(40, strlen((string) $spotify->meta('feed_token')));
        $this->assertTrue($spotify->isReady());
        $skool = SocialAccount::where('platform', 'skool')->firstOrFail();
        $this->assertSame('https://www.skool.com/history-teachers', $skool->meta('community_url'));
        $this->assertSame('history-teachers', $skool->name);

        $this->get(route('settings.index'))->assertOk()->assertSee('Social accounts')->assertSee(route('social.podcast', $spotify->meta('feed_token')));
    }

    public function test_export_then_share_like_capcut(): void
    {
        Queue::fake();
        $this->actingAs($this->teacher);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'skool', 'name' => 'h', 'meta' => ['community_url' => 'https://www.skool.com/h']]);

        $c = Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])
            ->dispatch('social:open')->assertSet('open', true)->assertSet('step', 'export')
            ->call('chooseFormat', 'short')
            ->assertSee('Write the script')
            ->call('export')->assertSet('notice', 'Write the script first.')
            ->call('writeScript');
        Queue::assertPushed(WriteShortScript::class);

        // The script comes back.
        $render = SocialRender::where('format', 'short')->firstOrFail();
        $render->update(['status' => SocialRenderStatus::Script, 'title' => 'The boy', 'caption' => 'Go? historyportal.eu/MARCO1',
            'script' => [['text' => 'Venice, 1271.', 'scene_id' => $this->scene->id], ['text' => 'Will he go?', 'scene_id' => $this->scene->id]]]);
        $c->call('$refresh')->assertSet('script.1.text', 'Will he go?')
            ->set('script.1.text', 'Will Marco go?')
            ->call('export')->assertSet('exporting', $render->id);
        Queue::assertPushed(RenderSocialCut::class, fn ($job) => $job->renderId === $render->id);
        $this->assertSame('Will Marco go?', $render->fresh()->script[1]['text']);
        $c->assertSee('Exporting');

        // The export finishes: Share to opens by itself.
        Storage::disk('public')->put('lessons/x/short.mp4', 'v');
        $render->update(['status' => SocialRenderStatus::Ready, 'path' => 'lessons/x/short.mp4', 'progress' => 100]);
        $c->call('$refresh')->assertSet('step', 'share')->assertSet('exporting', null);

        // Spotify does not take a video; Skool does.
        $c->call('pick', 'spotify')->assertSet('platform', '')
            ->call('pick', 'skool')->assertSet('platform', 'skool')
            ->assertSet('fields.skool.caption', 'Go? historyportal.eu/MARCO1')
            ->call('share')->assertSet('notice', 'Sent to Skool.');
        $post = SocialPost::firstOrFail();
        $this->assertSame($render->id, $post->social_render_id);
        Queue::assertPushed(PublishSocialPost::class, fn ($job) => $job->postId === $post->id);

        // Exporting the short again leaves the posted one alone: a new render.
        $c->call('toExport')->call('export');
        $this->assertSame(2, SocialRender::where('format', 'short')->count());
        $this->assertSame($render->id, $post->fresh()->social_render_id);

        // The file failed: Try again makes the file again first.
        $render->update(['status' => SocialRenderStatus::Failed]);
        $post->update(['status' => SocialPostStatus::Failed]);
        $c->call('retry', $post->id);
        $this->assertSame(SocialRenderStatus::Rendering, $render->fresh()->status);
        $this->assertSame(SocialPostStatus::Queued, $post->fresh()->status);
        Queue::assertPushed(RenderSocialCut::class, 3);
    }

    public function test_tiktok_needs_an_audience_and_the_music_terms_and_other_teachers_cannot_open_it(): void
    {
        Queue::fake();
        $this->actingAs($this->teacher);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'tiktok', 'name' => 'hp', 'access_token' => 't', 'expires_at' => now()->addDay()]);
        Storage::disk('public')->put('lessons/x/short.mp4', 'v');
        SocialRender::create(['lesson_id' => $this->lesson->id, 'user_id' => $this->teacher->id, 'format' => 'short', 'status' => 'ready', 'path' => 'lessons/x/short.mp4']);
        \Illuminate\Support\Facades\Http::fake(['*' => \Illuminate\Support\Facades\Http::response(['data' => ['creator_nickname' => 'hp', 'privacy_level_options' => ['SELF_ONLY']], 'error' => ['code' => 'ok']])]);
        Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])
            ->dispatch('social:open')->call('toShare')->assertSet('step', 'share')
            ->call('pick', 'tiktok')->assertSet('tiktok.nickname', 'hp')->assertSee('Posting as')
            ->call('share')->assertSet('notice', 'Choose who can see it on TikTok.')
            ->set('fields.tiktok.privacy', 'SELF_ONLY')
            ->call('share')->assertSet('notice', "Agree to TikTok's music terms first.")
            ->set('tiktokConsent', true)->set('fields.tiktok.duet', true)
            ->call('share')->assertSet('notice', 'Sent to TikTok.');
        $this->assertSame(['comment' => true, 'duet' => true, 'stitch' => false], SocialPost::firstOrFail()->options);

        $this->actingAs(User::factory()->create());
        Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])->assertForbidden();
    }

    public function test_youtube_asks_made_for_kids_and_shows_its_terms(): void
    {
        Queue::fake();
        $this->actingAs($this->teacher);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'youtube', 'name' => 'History Portal', 'access_token' => 't', 'expires_at' => now()->addDay()]);
        Storage::disk('public')->put('lessons/x/short.mp4', 'v');
        SocialRender::create(['lesson_id' => $this->lesson->id, 'user_id' => $this->teacher->id, 'format' => 'short', 'status' => 'ready', 'path' => 'lessons/x/short.mp4']);
        Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])
            ->dispatch('social:open')->call('toShare')
            ->call('pick', 'youtube')->assertSee('Is this video made for kids?')->assertSee('https://www.youtube.com/t/terms', false)
            ->call('share')->assertSet('notice', 'Say whether this video is made for kids.')
            ->set('fields.youtube.kids', 'yes')
            ->call('share')->assertSet('notice', 'Sent to YouTube.');
        $this->assertSame(['made_for_kids' => true], SocialPost::firstOrFail()->options);
    }

    public function test_disconnecting_youtube_deletes_the_key_and_revokes_it_at_google(): void
    {
        \Illuminate\Support\Facades\Http::fake(['oauth2.googleapis.com/revoke' => \Illuminate\Support\Facades\Http::response('', 200)]);
        $this->actingAs($this->teacher);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'youtube', 'name' => 'me', 'access_token' => 'a', 'refresh_token' => '1//r']);

        Livewire::test(\App\Livewire\SocialAccounts::class)->call('disconnect', 'youtube');

        $this->assertSame(0, SocialAccount::count());
        \Illuminate\Support\Facades\Http::assertSent(fn ($r) => $r->url() === 'https://oauth2.googleapis.com/revoke' && $r['token'] === '1//r');
    }
}
