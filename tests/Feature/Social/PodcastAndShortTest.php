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

    public function test_the_dialog_writes_a_script_makes_the_short_and_posts_it(): void
    {
        Queue::fake();
        $this->actingAs($this->teacher);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'skool', 'name' => 'h', 'meta' => ['community_url' => 'https://www.skool.com/h']]);

        $c = Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])
            ->dispatch('social:open')->assertSet('open', true)
            ->call('toggle', 'skool')->call('setFormat', 'skool', 'short')
            ->assertSee('Write the script')
            ->call('writeScript');
        Queue::assertPushed(WriteShortScript::class);

        // The script comes back.
        $render = SocialRender::where('format', 'short')->firstOrFail();
        $render->update(['status' => SocialRenderStatus::Script, 'title' => 'The boy', 'caption' => 'Go? historyportal.eu/MARCO1',
            'script' => [['text' => 'Venice, 1271.', 'scene_id' => $this->scene->id], ['text' => 'Will he go?', 'scene_id' => $this->scene->id]]]);
        $c->call('$refresh')->assertSet('script.1.text', 'Will he go?')
            ->assertSet('fields.skool.caption', 'Go? historyportal.eu/MARCO1')
            ->set('script.1.text', 'Will Marco go?')
            ->call('make', 'short');
        Queue::assertPushed(RenderSocialCut::class, fn ($job) => $job->renderId === $render->id);
        $this->assertSame('Will Marco go?', $render->fresh()->script[1]['text']);

        // Posting while the file is still being made: the post waits for it.
        $c->call('post')->assertSet('selected', []);
        $post = SocialPost::firstOrFail();
        $this->assertSame(SocialPostStatus::Queued, $post->status);
        Queue::assertNotPushed(PublishSocialPost::class);

        // Making the short again leaves the posted one alone: a new render.
        $c->call('make', 'short');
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

    public function test_tiktok_needs_the_music_terms_and_other_teachers_cannot_open_the_dialog(): void
    {
        $this->actingAs($this->teacher);
        SocialAccount::create(['user_id' => $this->teacher->id, 'platform' => 'tiktok', 'name' => 'hp', 'access_token' => 't', 'expires_at' => now()->addDay()]);
        \Illuminate\Support\Facades\Http::fake(['*' => \Illuminate\Support\Facades\Http::response(['data' => ['creator_nickname' => 'hp', 'privacy_level_options' => ['SELF_ONLY']], 'error' => ['code' => 'ok']])]);
        Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])
            ->call('toggle', 'tiktok')->assertSet('tiktok.nickname', 'hp')
            ->call('post')->assertSet('notice', "Agree to TikTok's music terms first.")
            ->set('tiktokConsent', true)->call('post')->assertSet('notice', 'Choose who can see it on TikTok.');

        $this->actingAs(User::factory()->create());
        Livewire::test(SocialPublish::class, ['lesson' => $this->lesson])->assertForbidden();
    }
}
