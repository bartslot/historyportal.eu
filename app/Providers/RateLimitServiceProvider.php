<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

/**
 * Named rate limiters.
 *
 * The app had none, and that single omission was doing damage in both directions at once.
 *
 * TOO TIGHT, in the worst possible place. `throttle:10,1` with no name resolves its key with
 * ThrottleRequests::resolveRequestSignature(), which for an anonymous visitor is `domain|ip` with
 * NO per-route prefix. So every unnamed throttle in the app shared ONE counter per address: the
 * guest demo, the leaderboard, the quiz score, forgot-password and reset-password all drew from the
 * same ten. A school is one NAT address, so a school was one bucket. Measured on a class-sized run:
 * children 1 to 10 scored, children 11 upward got 429 and their answers were never written, and the
 * Skip button sits beside Submit, so a child who gave up after two failures vanished from the
 * teacher's report with no trace anywhere.
 *
 * ABSENT, at the front door. Neither /login nor /api/v1/auth/login was throttled at all: thirty
 * wrong passwords and then the right one, in nine seconds, no delay and no lockout.
 *
 * Naming a limiter is what fixes the first problem, because a named limiter's key is whatever `by()`
 * returns and nothing else shares it. Which is also why every limiter below says explicitly who it
 * is counting.
 */
class RateLimitServiceProvider extends ServiceProvider
{
    /**
     * A class, generously. This counts ONE CHILD's submissions, not a school's, so it only has to
     * be larger than the number of quizzes one child can legitimately answer in a minute.
     */
    private const QUIZ_SUBMISSIONS_PER_MINUTE = 30;

    /**
     * The whole-address backstop. A class of 30 answering a quiz a minute does not come close; a
     * script with cookies switched off, which would otherwise get a new session per request and no
     * limit at all, does.
     */
    private const QUIZ_SUBMISSIONS_PER_CLASS_PER_MINUTE = 300;

    /** Wrong passwords for one account before it stops answering, per minute. */
    private const LOGIN_ATTEMPTS_PER_MINUTE = 5;

    /** …and a wider net for one address hammering many accounts. */
    private const LOGIN_ATTEMPTS_PER_IP_PER_MINUTE = 20;

    public function boot(): void
    {
        $this->quizScoring();
        $this->signingIn();
        $this->anonymousWrites();
        $this->caravanGame();
    }

    /**
     * The caravan game on team devices. A school is ONE address, so all fifteen devices of a class
     * share the per-address limits, and the game's own buckets are per run (its code): sized for
     * fifteen tablets tapping and polling every 1.5 s at once, with the class board on top.
     */
    private function caravanGame(): void
    {
        $code = fn (Request $request): string => strtoupper((string) $request->route('code'));

        RateLimiter::for('caravan-read', fn (Request $request) => [
            Limit::perMinute(2400)->by('caravan-read-run:'.$code($request)),
            // Above the run's own limit, or the shared school address would cap a class first.
            Limit::perMinute(3000)->by('caravan-read-ip:'.$request->ip()),
        ]);
        RateLimiter::for('caravan-act', fn (Request $request) => Limit::perMinute(2400)->by('caravan-act:'.$code($request)));
        RateLimiter::for('caravan-join', fn (Request $request) => Limit::perMinute(300)->by('caravan-join-ip:'.$request->ip()));
        // The code page: a class opens it at once from one address.
        RateLimiter::for('caravan-enter', fn (Request $request) => Limit::perMinute(300)->by('caravan-enter:'.$request->ip()));
    }

    /**
     * Quiz submissions, counted per CHILD rather than per address.
     *
     * The session is the right key: every child's browser has its own, one child cannot spend
     * another child's allowance, and thirty children behind one school router are thirty buckets.
     * It falls back to the IP only when there is no session at all, which in practice means a
     * script rather than a classroom.
     */
    private function quizScoring(): void
    {
        RateLimiter::for('quiz-score', fn (Request $request) => [
            Limit::perMinute(self::QUIZ_SUBMISSIONS_PER_MINUTE)
                ->by($request->hasSession() ? 'quiz:'.$request->session()->getId() : 'quiz-ip:'.$request->ip()),
            // A backstop, wide enough that a whole class never reaches it. Without it a client that
            // refuses cookies gets a fresh session every request and therefore no limit at all.
            Limit::perMinute(self::QUIZ_SUBMISSIONS_PER_CLASS_PER_MINUTE)->by('quiz-room:'.$request->ip()),
        ]);

        // Reading a leaderboard is cheap and a whole class refreshes it at once, so this is per
        // address on purpose — it is here to stop a scraper, not a classroom.
        RateLimiter::for('leaderboard', fn (Request $request) => Limit::perMinute(120)->by('lb:'.$request->ip()));
        // Subtitle sets: a whole class behind one school IP polls while a language is translating.
        RateLimiter::for('captions', fn (Request $request) => Limit::perMinute(600)->by('cc:'.$request->ip()));
        // The Flutter catalogue: a class of tablets syncs at once from one school IP. It used to share
        // the login limiter (5/min), so the sixth tablet got a 429 (infra audit 2026-10-17).
        RateLimiter::for('catalog', fn (Request $request) => Limit::perMinute(120)->by('catalog:'.$request->ip()));
        // Player telemetry batches: every pupil's device posts, all behind the same school address.
        RateLimiter::for('telemetry', fn (Request $request) => Limit::perMinute(600)->by('telemetry:'.$request->ip()));
        // Predict-moment answers: a child sends two per moment (a few on a retry), each WHY costs two
        // grading calls. Per child like the quiz, with the same per-room backstop.
        RateLimiter::for('predict', fn (Request $request) => [
            Limit::perMinute(20)->by($request->hasSession() ? 'predict:'.$request->session()->getId() : 'predict-ip:'.$request->ip()),
            Limit::perMinute(self::QUIZ_SUBMISSIONS_PER_CLASS_PER_MINUTE)->by('predict-room:'.$request->ip()),
        ]);
        // Polling for the feedback: every 2 s for under a minute, a whole class behind one address.
        RateLimiter::for('predict-read', fn (Request $request) => Limit::perMinute(1200)->by('predict-read:'.$request->ip()));
        // Merchants & Bandits: every laptop of a class plays from one school address. Moves are rare,
        // the page polls its state about once a second.
        RateLimiter::for('merchants', fn (Request $request) => Limit::perMinute(240)->by('mb:'.$request->ip()));
        RateLimiter::for('merchants-read', fn (Request $request) => Limit::perMinute(2400)->by('mb-read:'.$request->ip()));
    }

    /**
     * Signing in. Two limits, because they stop two different attacks.
     *
     * Per email+address stops someone guessing one teacher's password. Per address alone stops
     * someone spraying one common password across many accounts, which the first limit would let
     * through entirely since each account would only see one attempt.
     */
    private function signingIn(): void
    {
        foreach (['login', 'api-login'] as $name) {
            RateLimiter::for($name, fn (Request $request) => [
                Limit::perMinute(self::LOGIN_ATTEMPTS_PER_MINUTE)
                    ->by($name.':'.mb_strtolower((string) $request->input('email')).'|'.$request->ip()),
                Limit::perMinute(self::LOGIN_ATTEMPTS_PER_IP_PER_MINUTE)->by($name.'-ip:'.$request->ip()),
            ]);
        }
    }

    /**
     * Anonymous requests that WRITE, each in its own bucket.
     *
     * /try creates a user, a lesson and its scenes on a plain GET. It has to stay tight, but it no
     * longer eats the same ten requests a child needs to submit an answer.
     */
    private function anonymousWrites(): void
    {
        RateLimiter::for('guest-demo', fn (Request $request) => Limit::perMinute(10)->by('try:'.$request->ip()));

        // Password reset keeps its own six. The comment on the route explains why it is low: the
        // form sends mail to an address the sender chooses.
        RateLimiter::for('password-reset', fn (Request $request) => Limit::perMinute(6)->by('pw:'.$request->ip()));

        // Joining a class writes children into a teacher's roster.
        RateLimiter::for('class-join', fn (Request $request) => Limit::perMinute(20)->by('join:'.$request->ip()));

        // The test-session recorder posts every 5 s (12/min) plus a beacon per page change. Per code
        // and address, so a second tab is fine and a runaway loop is not.
        RateLimiter::for('test-session', fn (Request $request) => Limit::perMinute(40)
            ->by('test-session:'.strtoupper((string) $request->route('code')).':'.$request->ip()));
        $this->harbourRace();
    }

    /**
     * The harbour race on team devices. A school is one IP address, so the race is limited per run
     * (its code) and per device, with only a loose per-address cap against a scraper: thirty phones
     * behind one school router join in the same minute and poll every two seconds.
     */
    private function harbourRace(): void
    {
        $code = fn (Request $request): string => strtoupper((string) $request->route('code'));
        // A device sends a random id it keeps in localStorage; anything else falls back to the address.
        $device = function (Request $request): string {
            $id = (string) $request->header('X-Race-Device', '');

            return preg_match('/^[A-Za-z0-9-]{16,40}$/', $id) ? $id : $request->ip();
        };

        RateLimiter::for('race-join', fn (Request $request) => [
            Limit::perMinute(60)->by('race-join:'.$code($request)),
            Limit::perMinute(120)->by('race-join-ip:'.$request->ip()),
        ]);
        // Per team (the device id is only a client's word, so it is not the key that counts): a team's
        // three or four phones push about once a second each. The server also caps how fast a team
        // may gain, whatever the request count (HarbourRace::GAIN_PER_SECOND).
        RateLimiter::for('race-push', fn (Request $request) => [
            Limit::perMinute(300)->by('race-push:'.$code($request).':'.(int) $request->input('team_id')),
            Limit::perMinute(90)->by('race-push-device:'.$code($request).':'.$device($request)),
            Limit::perMinute(2400)->by('race-push-run:'.$code($request)),
        ]);
        // Reads: per address and race, so one address hammering a race does not lock out the others.
        RateLimiter::for('race-read', fn (Request $request) => [
            Limit::perMinute(1200)->by('race-read:'.$code($request).':'.$request->ip()),
            Limit::perMinute(6000)->by('race-read-run:'.$code($request)),
        ]);
    }
}
