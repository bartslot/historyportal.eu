<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\Auth\GoogleSignIn;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirect;
use Throwable;

/** Sign in, or create an account, with Google (Laravel Socialite). */
class GoogleLoginController extends Controller
{
    public function redirect(Request $request): RedirectResponse|SymfonyRedirect
    {
        if (! GoogleSignIn::isSetUp()) {
            return redirect()->route('login')->withErrors(['email' => __('Sign in with Google is not set up yet.')]);
        }
        if ($this->signedIn()) {
            return redirect('/');
        }

        return Socialite::driver('google')->with(['prompt' => 'select_account'])->redirect();
    }

    public function callback(Request $request, GoogleSignIn $signIn): RedirectResponse
    {
        if ($this->signedIn()) {
            return redirect('/');
        }
        if ($request->filled('error')) {
            // The teacher pressed Cancel on Google's screen.
            return redirect()->route('login');
        }

        try {
            $user = $signIn->resolve(Socialite::driver('google')->user(), Auth::user());
        } catch (\RuntimeException $e) {
            return redirect()->route('login')->withErrors(['email' => $e->getMessage()]);
        } catch (Throwable $e) {
            Log::warning('Google sign-in failed', ['error' => $e->getMessage()]);

            return redirect()->route('login')->withErrors(['email' => __('Google sign-in did not work. Please try again.')]);
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        return ($user->isTeacher() || $user->role === 'admin')
            ? redirect()->route('teacher.timemap')
            : redirect()->intended('/');
    }

    /** A real account is signed in. A guest trying the demo may still sign in, and keeps their lesson. */
    private function signedIn(): bool
    {
        $user = Auth::user();

        return $user !== null && ! $user->is_guest_demo;
    }
}
