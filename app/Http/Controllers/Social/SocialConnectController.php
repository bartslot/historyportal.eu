<?php

declare(strict_types=1);

namespace App\Http\Controllers\Social;

use App\Enums\SocialPlatform;
use App\Http\Controllers\Controller;
use App\Services\Social\SocialOAuth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Throwable;

/**
 * Settings > Social accounts > Connect: off to the platform to say yes, and back to the callback with a code.
 * The state is kept in the session so a callback that this teacher did not start is refused. A teacher who
 * started from the Share dialog in the editor goes back there (`back` in the session).
 */
class SocialConnectController extends Controller
{
    public function redirect(Request $request, string $platform, SocialOAuth $oauth): RedirectResponse
    {
        $platform = $this->platform($platform);
        if (! $platform->isSetUp()) {
            return redirect()->route('settings.index')->with('social_error', __(':platform is not set up on this site yet.', ['platform' => $platform->label()]));
        }
        $state = Str::random(40);
        $back = $request->query('back');
        $request->session()->put('social_oauth', [
            'state' => $state,
            'platform' => $platform->value,
            // Only a path on this site: never an open redirect.
            'back' => is_string($back) && str_starts_with($back, '/') && ! str_starts_with($back, '//') ? $back : null,
        ]);

        return redirect()->away($oauth->authorizeUrl($platform, $state));
    }

    public function callback(Request $request, string $platform, SocialOAuth $oauth): RedirectResponse
    {
        $platform = $this->platform($platform);
        $started = $request->session()->pull('social_oauth');
        $back = is_array($started) && is_string($started['back'] ?? null) ? $started['back'] : route('settings.index').'#social';
        $state = (string) $request->query('state', '');
        if (! is_array($started) || ($started['platform'] ?? null) !== $platform->value || $state === '' || ! hash_equals((string) ($started['state'] ?? ''), $state)) {
            return redirect($back)->with('social_error', __('That connection was not started here. Try again.'));
        }
        if ($request->filled('error') || ! $request->filled('code')) {
            return redirect($back)->with('social_error', __(':platform was not connected.', ['platform' => $platform->label()]));
        }
        try {
            $account = $oauth->connect($request->user(), $platform, (string) $request->query('code'));
        } catch (Throwable $e) {
            report($e);

            return redirect($back)->with('social_error', __(':platform could not be connected: :why', ['platform' => $platform->label(), 'why' => mb_substr($e->getMessage(), 0, 200)]));
        }

        return redirect($back)->with('social_connected', __(':platform connected as :name.', ['platform' => $platform->label(), 'name' => $account->name ?: __('your account')]));
    }

    private function platform(string $value): SocialPlatform
    {
        $platform = SocialPlatform::tryFrom($value);
        abort_if($platform === null || ! $platform->usesOAuth(), 404);

        return $platform;
    }
}
