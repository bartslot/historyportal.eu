<?php

declare(strict_types=1);

namespace Tests\Feature\Social;

use App\Enums\SocialPlatform;
use App\Models\SocialAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SocialConnectTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'social.youtube.client_id' => 'yt-id', 'social.youtube.client_secret' => 'yt-secret',
            'social.tiktok.client_id' => 'tt-key', 'social.tiktok.client_secret' => 'tt-secret',
            'social.instagram.client_id' => 'ig-id', 'social.instagram.client_secret' => 'ig-secret',
        ]);
    }

    public function test_connect_sends_the_teacher_to_the_platform_with_a_state(): void
    {
        $user = User::factory()->create();
        $response = $this->actingAs($user)->get(route('social.connect', ['platform' => 'youtube', 'back' => '/lessons/5/edit']));

        $location = (string) $response->headers->get('Location');
        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/v2/auth?', $location);
        parse_str((string) parse_url($location, PHP_URL_QUERY), $q);
        $this->assertSame('yt-id', $q['client_id']);
        $this->assertSame('offline', $q['access_type']);
        $this->assertStringContainsString('youtube.upload', $q['scope']);
        $this->assertSame(session('social_oauth.state'), $q['state']);
        $this->assertSame('/lessons/5/edit', session('social_oauth.back'));
    }

    public function test_tiktok_asks_with_client_key(): void
    {
        $response = $this->actingAs(User::factory()->create())->get(route('social.connect', 'tiktok'));
        parse_str((string) parse_url((string) $response->headers->get('Location'), PHP_URL_QUERY), $q);
        $this->assertSame('tt-key', $q['client_key']);
        $this->assertSame('user.info.basic,video.publish', $q['scope']);
    }

    public function test_a_platform_without_an_app_is_not_set_up(): void
    {
        config(['social.vimeo.client_id' => null]);
        $this->actingAs(User::factory()->create())->get(route('social.connect', 'vimeo'))
            ->assertRedirect(route('settings.index'))->assertSessionHas('social_error');
        $this->assertFalse(SocialPlatform::Vimeo->isSetUp());
        $this->assertTrue(SocialPlatform::Spotify->isSetUp());
    }

    public function test_an_open_redirect_is_not_kept(): void
    {
        $this->actingAs(User::factory()->create())->get(route('social.connect', ['platform' => 'youtube', 'back' => '//evil.example']));
        $this->assertNull(session('social_oauth.back'));
    }

    public function test_the_callback_stores_the_account_with_encrypted_tokens(): void
    {
        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['access_token' => 'ya29.token', 'refresh_token' => '1//refresh', 'expires_in' => 3599]),
            'www.googleapis.com/youtube/v3/channels*' => Http::response(['items' => [['id' => 'UC123', 'snippet' => ['title' => 'History Portal']]]]),
        ]);
        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession(['social_oauth' => ['state' => 'abc', 'platform' => 'youtube', 'back' => '/lessons/5/edit']])
            ->get(route('social.callback', ['platform' => 'youtube', 'state' => 'abc', 'code' => 'the-code']))
            ->assertRedirect('/lessons/5/edit')
            ->assertSessionHas('social_connected');

        $account = SocialAccount::where('user_id', $user->id)->firstOrFail();
        $this->assertSame(SocialPlatform::YouTube, $account->platform);
        $this->assertSame('History Portal', $account->name);
        $this->assertSame('ya29.token', $account->access_token);
        $this->assertSame('1//refresh', $account->refresh_token);
        $this->assertNotSame('ya29.token', DB::table('social_accounts')->value('access_token'), 'tokens are encrypted at rest');
        Http::assertSent(fn ($r) => $r->url() === 'https://oauth2.googleapis.com/token' && $r['code'] === 'the-code' && $r['client_secret'] === 'yt-secret');
    }

    public function test_instagram_swaps_the_short_token_for_a_long_one(): void
    {
        Http::fake([
            'api.instagram.com/oauth/access_token' => Http::response(['access_token' => 'short', 'user_id' => 1784]),
            'graph.instagram.com/access_token*' => Http::response(['access_token' => 'long-lived', 'expires_in' => 5183944]),
            'graph.instagram.com/*/me*' => Http::response(['user_id' => '1784', 'username' => 'historyportal']),
        ]);
        $user = User::factory()->create();
        $this->actingAs($user)->withSession(['social_oauth' => ['state' => 's', 'platform' => 'instagram', 'back' => null]])
            ->get(route('social.callback', ['platform' => 'instagram', 'state' => 's', 'code' => 'c']));

        $account = SocialAccount::where('user_id', $user->id)->firstOrFail();
        $this->assertSame('long-lived', $account->access_token);
        $this->assertSame('@historyportal', $account->name);
        $this->assertSame('1784', $account->external_id);
        $this->assertTrue($account->expires_at->gt(now()->addDays(50)));
    }

    public function test_a_callback_with_the_wrong_state_is_refused(): void
    {
        Http::fake();
        $user = User::factory()->create();
        $this->actingAs($user)->withSession(['social_oauth' => ['state' => 'abc', 'platform' => 'youtube', 'back' => null]])
            ->get(route('social.callback', ['platform' => 'youtube', 'state' => 'other', 'code' => 'x']))
            ->assertSessionHas('social_error');
        $this->assertSame(0, SocialAccount::count());
        Http::assertNothingSent();
    }

    public function test_an_expired_token_is_refreshed_before_use(): void
    {
        Http::fake(['oauth2.googleapis.com/token' => Http::response(['access_token' => 'new-token', 'expires_in' => 3600])]);
        $account = SocialAccount::create([
            'user_id' => User::factory()->create()->id, 'platform' => 'youtube', 'access_token' => 'old', 'refresh_token' => 'r', 'expires_at' => now()->subMinute(),
        ]);
        $fresh = app(\App\Services\Social\SocialOAuth::class)->fresh($account);
        $this->assertSame('new-token', $fresh->access_token);
        $this->assertSame('r', $fresh->refresh_token);
    }
}
