<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\User as GoogleUser;
use RuntimeException;

/**
 * Sign in with Google, and create an account with it. Finds the teacher by their Google id first, then by
 * a VERIFIED email (so a teacher who has a password account can start using Google without a second
 * account), and otherwise makes a new teacher account. A guest trying the demo keeps their lesson: the
 * guest row itself becomes the real account.
 */
class GoogleSignIn
{
    public static function isSetUp(): bool
    {
        return filled(config('services.google.client_id')) && filled(config('services.google.client_secret'));
    }

    public function resolve(GoogleUser $google, ?User $current = null): User
    {
        $sub = (string) $google->getId();
        if ($sub === '') {
            throw new RuntimeException(__('Google did not say which account this is.'));
        }

        $byId = User::withTrashed()->where('google_id', $sub)->first();
        if ($byId !== null) {
            return $this->usable($byId);
        }

        $raw = $google->getRaw();
        $email = Str::lower(trim((string) $google->getEmail()));
        $verified = filter_var($raw['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if ($email === '' || ! $verified) {
            throw new RuntimeException(__('This Google account has no confirmed email address.'));
        }

        $byEmail = User::withTrashed()->whereRaw('lower(email) = ?', [$email])->first();
        if ($byEmail !== null) {
            $this->usable($byEmail)->forceFill([
                'google_id' => $sub,
                'email_verified_at' => $byEmail->email_verified_at ?? now(),
            ])->save();

            return $byEmail;
        }

        $name = trim((string) $google->getName()) ?: Str::before($email, '@');

        if ($current !== null && $current->is_guest_demo) {
            $current->forceFill([
                'name' => $name,
                'email' => $email,
                'google_id' => $sub,
                'email_verified_at' => now(),
                'is_guest_demo' => false,
            ])->save();

            return $current;
        }

        $user = new User([
            'name' => $name,
            'email' => $email,
            // No password: the teacher signs in with Google, or sets one through "Forgot password?".
            'password' => Str::random(64),
            'role' => 'teacher',
            'locale' => app()->getLocale(),
        ]);
        $user->forceFill(['google_id' => $sub, 'email_verified_at' => now()])->save();

        return $user;
    }

    private function usable(User $user): User
    {
        if ($user->trashed()) {
            throw new RuntimeException(__('This account has been closed.'));
        }

        return $user;
    }
}
