<?php

declare(strict_types=1);

namespace App\Services\Social;

use App\Enums\SocialPlatform;
use App\Models\SocialAccount;
use App\Models\User;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Connecting a teacher's TikTok, Instagram, YouTube or Vimeo account: the plain OAuth 2 authorization-code
 * flow on Laravel's HTTP client. Each platform differs only in its URLs, its scopes and two quirks (TikTok
 * calls the client id `client_key`; Instagram hands out an hour-long token that is swapped for a 60-day one).
 *
 * The tokens are stored encrypted on SocialAccount and refreshed here before an upload (fresh()).
 */
final class SocialOAuth
{
    /** @return array{authorize: string, token: string, scopes: list<string>, scope_separator: string} */
    public static function spec(SocialPlatform $platform): array
    {
        return match ($platform) {
            SocialPlatform::TikTok => [
                'authorize' => 'https://www.tiktok.com/v2/auth/authorize/',
                'token' => 'https://open.tiktokapis.com/v2/oauth/token/',
                'scopes' => ['user.info.basic', 'video.publish'],
                'scope_separator' => ',',
            ],
            SocialPlatform::Instagram => [
                'authorize' => 'https://www.instagram.com/oauth/authorize',
                'token' => 'https://api.instagram.com/oauth/access_token',
                'scopes' => ['instagram_business_basic', 'instagram_business_content_publish'],
                'scope_separator' => ',',
            ],
            SocialPlatform::YouTube => [
                'authorize' => 'https://accounts.google.com/o/oauth2/v2/auth',
                'token' => 'https://oauth2.googleapis.com/token',
                // openid adds an id_token naming the Google account, so connecting YouTube also enables Sign in with Google.
                'scopes' => ['openid', 'https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.readonly'],
                'scope_separator' => ' ',
            ],
            SocialPlatform::Vimeo => [
                'authorize' => 'https://api.vimeo.com/oauth/authorize',
                'token' => 'https://api.vimeo.com/oauth/access_token',
                'scopes' => ['public', 'private', 'upload', 'video_files'],
                'scope_separator' => ' ',
            ],
            default => throw new RuntimeException($platform->label().' does not connect with OAuth.'),
        };
    }

    public static function redirectUri(SocialPlatform $platform): string
    {
        return route('social.callback', $platform->value);
    }

    public function authorizeUrl(SocialPlatform $platform, string $state): string
    {
        $spec = self::spec($platform);
        $query = [
            $platform === SocialPlatform::TikTok ? 'client_key' : 'client_id' => (string) config("social.{$platform->value}.client_id"),
            'redirect_uri' => self::redirectUri($platform),
            'response_type' => 'code',
            'scope' => implode($spec['scope_separator'], $spec['scopes']),
            'state' => $state,
        ];
        if ($platform === SocialPlatform::YouTube) {
            // offline + consent: Google only hands out a refresh token when asked like this.
            $query += ['access_type' => 'offline', 'prompt' => 'consent', 'include_granted_scopes' => 'true'];
        }

        return $spec['authorize'].'?'.http_build_query($query, '', '&', PHP_QUERY_RFC3986);
    }

    /** Swap the code for tokens, look up whose account it is and store it. */
    public function connect(User $user, SocialPlatform $platform, string $code): SocialAccount
    {
        $tokens = $this->exchange($platform, $code);
        $who = $this->whoAmI($platform, $tokens['access_token'], $tokens);
        if ($platform === SocialPlatform::YouTube) {
            $this->linkGoogleSignIn($user, $tokens);
        }

        return SocialAccount::updateOrCreate(
            ['user_id' => $user->id, 'platform' => $platform->value],
            [
                'external_id' => $who['id'],
                'name' => $who['name'],
                'access_token' => $tokens['access_token'],
                'refresh_token' => $tokens['refresh_token'] ?? null,
                'expires_at' => isset($tokens['expires_in']) ? now()->addSeconds((int) $tokens['expires_in']) : null,
                'meta' => $who['meta'] ?? null,
            ],
        );
    }

    /**
     * The account with a token that still works, refreshed first when it ran out. Vimeo's tokens never run
     * out; Instagram's long-lived token is refreshed by itself (it has no refresh token).
     */
    public function fresh(SocialAccount $account): SocialAccount
    {
        if (! $account->tokenExpired()) {
            return $account;
        }
        $platform = $account->platform;
        if ($platform === SocialPlatform::Instagram) {
            $r = Http::get('https://graph.instagram.com/refresh_access_token', [
                'grant_type' => 'ig_refresh_token', 'access_token' => $account->access_token,
            ])->throw()->json();
        } else {
            if (blank($account->refresh_token)) {
                throw new RuntimeException(__(':platform needs to be connected again.', ['platform' => $platform->label()]));
            }
            $r = $this->tokenRequest($platform, ['grant_type' => 'refresh_token', 'refresh_token' => $account->refresh_token]);
        }
        $account->update([
            'access_token' => $r['access_token'],
            'refresh_token' => $r['refresh_token'] ?? $account->refresh_token,
            'expires_at' => isset($r['expires_in']) ? now()->addSeconds((int) $r['expires_in']) : null,
        ]);

        return $account;
    }

    /**
     * The Google account behind a YouTube connection becomes the teacher's Google sign-in, unless they
     * already have one or another account uses it. The id_token came straight from Google's token
     * endpoint over TLS, so its payload can be read without checking the signature (OpenID Connect 3.1.3.7).
     *
     * @param  array<string, mixed>  $tokens
     */
    private function linkGoogleSignIn(User $user, array $tokens): void
    {
        $parts = explode('.', (string) ($tokens['id_token'] ?? ''));
        $claims = count($parts) === 3 ? json_decode((string) base64_decode(strtr($parts[1], '-_', '+/')), true) : null;
        $sub = is_array($claims) ? (string) ($claims['sub'] ?? '') : '';
        if ($sub === '' || filled($user->google_id) || User::withTrashed()->where('google_id', $sub)->exists()) {
            return;
        }
        $user->forceFill(['google_id' => $sub])->save();
    }

    /** @return array<string, mixed> */
    private function exchange(SocialPlatform $platform, string $code): array
    {
        $tokens = $this->tokenRequest($platform, [
            'grant_type' => 'authorization_code',
            'code' => $code,
            'redirect_uri' => self::redirectUri($platform),
        ]);
        if ($platform === SocialPlatform::Instagram) {
            // The code buys an hour-long token; swap it for the 60-day one at once.
            $long = Http::get('https://graph.instagram.com/access_token', [
                'grant_type' => 'ig_exchange_token',
                'client_secret' => (string) config('social.instagram.client_secret'),
                'access_token' => $tokens['access_token'],
            ])->throw()->json();
            $tokens = ['access_token' => $long['access_token'], 'expires_in' => $long['expires_in'] ?? null, 'user_id' => $tokens['user_id'] ?? null];
        }
        if (blank($tokens['access_token'] ?? null)) {
            throw new RuntimeException(__(':platform sent no access token.', ['platform' => $platform->label()]));
        }

        return $tokens;
    }

    /**
     * @param  array<string, string>  $fields
     * @return array<string, mixed>
     */
    private function tokenRequest(SocialPlatform $platform, array $fields): array
    {
        $id = (string) config("social.{$platform->value}.client_id");
        $secret = (string) config("social.{$platform->value}.client_secret");
        $request = Http::asForm()->acceptJson();
        if ($platform === SocialPlatform::Vimeo) {
            $request = $request->withBasicAuth($id, $secret);
        } else {
            $fields += [$platform === SocialPlatform::TikTok ? 'client_key' : 'client_id' => $id, 'client_secret' => $secret];
        }
        $json = $request->post(self::spec($platform)['token'], $fields)->throw()->json();
        if (! is_array($json) || isset($json['error'])) {
            $why = is_array($json) ? (string) ($json['error_description'] ?? $json['error']) : 'no answer';
            throw new RuntimeException($platform->label().': '.$why);
        }

        // Instagram wraps the first token in data[0] on some API versions.
        return isset($json['data'][0]) && is_array($json['data'][0]) ? $json['data'][0] : $json;
    }

    /**
     * @param  array<string, mixed>  $tokens
     * @return array{id: string|null, name: string|null, meta?: array<string, mixed>}
     */
    private function whoAmI(SocialPlatform $platform, string $token, array $tokens): array
    {
        $http = fn (): PendingRequest => Http::withToken($token)->acceptJson();

        return match ($platform) {
            SocialPlatform::TikTok => (function () use ($http, $tokens): array {
                $u = $http()->get('https://open.tiktokapis.com/v2/user/info/', ['fields' => 'open_id,display_name,avatar_url'])->json('data.user') ?? [];

                return ['id' => $u['open_id'] ?? ($tokens['open_id'] ?? null), 'name' => $u['display_name'] ?? null];
            })(),
            SocialPlatform::Instagram => (function () use ($token, $tokens): array {
                $u = Http::get('https://graph.instagram.com/'.config('social.instagram.graph_version').'/me', [
                    'fields' => 'user_id,username', 'access_token' => $token,
                ])->json() ?? [];

                return ['id' => (string) ($u['user_id'] ?? $u['id'] ?? $tokens['user_id'] ?? ''), 'name' => isset($u['username']) ? '@'.$u['username'] : null];
            })(),
            SocialPlatform::YouTube => (function () use ($http): array {
                $c = $http()->get('https://www.googleapis.com/youtube/v3/channels', ['part' => 'snippet', 'mine' => 'true'])->json('items.0') ?? [];

                return ['id' => $c['id'] ?? null, 'name' => $c['snippet']['title'] ?? null];
            })(),
            SocialPlatform::Vimeo => (function () use ($tokens): array {
                $u = $tokens['user'] ?? [];

                return ['id' => isset($u['uri']) ? basename((string) $u['uri']) : null, 'name' => $u['name'] ?? null];
            })(),
            default => ['id' => null, 'name' => null],
        };
    }
}
