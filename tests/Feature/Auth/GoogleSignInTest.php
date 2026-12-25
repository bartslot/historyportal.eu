<?php

declare(strict_types=1);

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Tests\TestCase;

class GoogleSignInTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.google.client_id' => 'g-id', 'services.google.client_secret' => 'g-secret']);
    }

    private function google(string $sub = 'g-123', string $email = 'anna@school.nl', bool $verified = true): void
    {
        $user = (new GoogleUser)->setRaw(['sub' => $sub, 'email' => $email, 'email_verified' => $verified])
            ->map(['id' => $sub, 'name' => 'Anna de Vries', 'email' => $email]);
        Socialite::shouldReceive('driver->user')->andReturn($user);
    }

    public function test_the_login_page_offers_google_only_when_it_is_set_up(): void
    {
        $this->get(route('login'))->assertOk()->assertSee('Continue with Google')->assertSee(route('auth.google'), false);

        config(['services.google.client_id' => null]);
        $this->get(route('login'))->assertOk()->assertDontSee('Continue with Google');
    }

    public function test_the_button_sends_the_teacher_to_google(): void
    {
        $to = $this->get(route('auth.google'))->assertRedirect()->headers->get('Location');

        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/auth', (string) $to);
        $this->assertStringContainsString('client_id=g-id', (string) $to);
        $this->assertStringContainsString(urlencode(url('/auth/google/callback')), (string) $to);
    }

    public function test_a_new_google_account_becomes_a_teacher_and_is_signed_in(): void
    {
        $this->google();

        $this->get(route('auth.google.callback', ['code' => 'c', 'state' => 's']))->assertRedirect(route('teacher.timemap'));

        $user = User::where('email', 'anna@school.nl')->firstOrFail();
        $this->assertSame('teacher', $user->role);
        $this->assertSame('g-123', $user->google_id);
        $this->assertSame('Anna de Vries', $user->name);
        $this->assertNotNull($user->email_verified_at);
        $this->assertAuthenticatedAs($user);
    }

    public function test_the_same_google_account_signs_in_to_the_same_teacher(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher', 'email' => 'old@school.nl']);
        $teacher->forceFill(['google_id' => 'g-123'])->save();
        $this->google(email: 'new-address@school.nl');

        $this->get(route('auth.google.callback'))->assertRedirect(route('teacher.timemap'));

        $this->assertAuthenticatedAs($teacher);
        $this->assertSame(1, User::count());
    }

    public function test_a_password_account_with_the_same_confirmed_email_starts_using_google(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher', 'email' => 'Anna@School.nl']);
        $this->google();

        $this->get(route('auth.google.callback'))->assertRedirect(route('teacher.timemap'));

        $this->assertAuthenticatedAs($teacher);
        $this->assertSame('g-123', $teacher->fresh()->google_id);
        $this->assertSame(1, User::count());
    }

    public function test_an_unconfirmed_google_email_is_refused(): void
    {
        User::factory()->create(['email' => 'anna@school.nl']);
        $this->google(verified: false);

        $this->get(route('auth.google.callback'))->assertRedirect(route('login'))->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_a_closed_account_cannot_come_back_through_google(): void
    {
        User::factory()->create(['email' => 'anna@school.nl'])->delete();
        $this->google();

        $this->get(route('auth.google.callback'))->assertRedirect(route('login'))->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_a_guest_trying_the_demo_keeps_their_account_and_lesson(): void
    {
        $guest = User::factory()->create(['role' => 'teacher', 'is_guest_demo' => true, 'email' => 'guest-x@demo.invalid']);
        $this->google();

        $this->actingAs($guest)->get(route('auth.google.callback'))->assertRedirect(route('teacher.timemap'));

        $guest->refresh();
        $this->assertFalse((bool) $guest->is_guest_demo);
        $this->assertSame('anna@school.nl', $guest->email);
        $this->assertSame('g-123', $guest->google_id);
        $this->assertSame(1, User::count());
    }

    public function test_cancel_on_googles_screen_goes_back_to_the_login_page(): void
    {
        $this->get(route('auth.google.callback', ['error' => 'access_denied']))->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_connecting_youtube_also_turns_on_sign_in_with_google(): void
    {
        config(['social.youtube.client_id' => 'yt-id', 'social.youtube.client_secret' => 'yt-secret']);
        $idToken = 'h.'.rtrim(strtr(base64_encode((string) json_encode(['sub' => 'g-777'])), '+/', '-_'), '=').'.sig';
        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['access_token' => 'ya29', 'refresh_token' => 'r', 'expires_in' => 3599, 'id_token' => $idToken]),
            'www.googleapis.com/youtube/v3/channels*' => Http::response(['items' => [['id' => 'UC1', 'snippet' => ['title' => 'Mine']]]]),
        ]);
        $teacher = User::factory()->create(['role' => 'teacher']);

        $this->actingAs($teacher)
            ->withSession(['social_oauth' => ['state' => 'abc', 'platform' => 'youtube', 'back' => '/settings']])
            ->get(route('social.callback', ['platform' => 'youtube', 'state' => 'abc', 'code' => 'c']));

        $this->assertSame('g-777', $teacher->fresh()->google_id);
    }
}
