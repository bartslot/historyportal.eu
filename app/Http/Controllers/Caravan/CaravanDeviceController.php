<?php

declare(strict_types=1);

namespace App\Http\Controllers\Caravan;

use App\Http\Controllers\Controller;
use App\Http\Requests\Caravan\ActCaravanRequest;
use App\Http\Requests\Caravan\JoinCaravanRequest;
use App\Models\CaravanRun;
use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanGame;
use App\Support\Locales;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\View\View;
use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * A team device in the caravan game: the device page /caravan/{code} (the QR opens it), picking a
 * flag, acting, reading the game. Public and throttled; pupils have no account and nothing about
 * them is stored. Refusals render themselves (CaravanRefused).
 */
class CaravanDeviceController extends Controller
{
    /** Unknown codes one address may try per minute (a typo or two, not a scan). */
    private const MISSES_PER_MINUTE = 20;

    /** A code as the class screen shows it: four of the race alphabet (no 0/O, 1/I/L). */
    private const CODE_PATTERN = '/^[A-HJ-NP-Z2-9]{4}$/';

    public function __construct(private readonly CaravanGame $game) {}

    /**
     * The code page /caravan, for a tablet that cannot scan the QR: type the code, Go. The form sends
     * ?code= here (no script needed), and a code of the right shape goes on to its game.
     */
    public function enter(Request $request): View|RedirectResponse
    {
        $code = strtoupper(trim((string) $request->query('code', '')));
        if (preg_match(self::CODE_PATTERN, $code) === 1) {
            return redirect()->route('caravan.device', $code);
        }

        return view('caravan.enter', ['code' => $code]);
    }

    /** The device page, or a friendly page (still 404 / 410) when the code is wrong or the game is over. */
    public function show(string $code): View|Response
    {
        try {
            $run = $this->live($code, ['lesson']);
        } catch (HttpException $e) {
            if (! in_array($e->getStatusCode(), [404, 410], true)) {
                throw $e;
            }

            return response()->view('caravan.gone', [], $e->getStatusCode());
        }
        // A pupil's device speaks the lesson's language, not whatever the visitor's browser last had.
        if (Locales::isSupported($run->lesson->language)) {
            app()->setLocale($run->lesson->language);
        }

        return view('caravan.device', ['config' => [
            'code' => $run->code,
            'locale' => app()->getLocale(),
            'poll_ms' => (int) config('caravan.poll_ms'),
            'urls' => [
                'state' => route('caravan.state', $run->code),
                'join' => route('caravan.join', $run->code),
                'act' => route('caravan.act', $run->code),
            ],
            'board' => CaravanBoard::config(),
            'flags' => $this->game->flags(),
            'flag_url' => asset('images/caravan/flags'),
            'image_url' => asset('images/caravan'),
        ]]);
    }

    /** The game, or {unchanged: true} when ?since is its version. A device with its token marks its team present. */
    public function state(Request $request, string $code): JsonResponse
    {
        // Before `since`: a phase past its time ends now and is news to every reader (S6).
        $run = $this->game->tick($this->live($code));
        $flag = (string) $request->query('flag', '');
        if ($flag !== '' && $this->game->validToken($run, $flag, $request->header('X-Caravan-Token'))) {
            $run = $this->game->markSeen($run, $flag);
        }
        if ($request->filled('since') && (string) $request->query('since') === (string) $run->version) {
            return response()->json(['unchanged' => true]);
        }

        return response()->json(['state' => $this->game->state($run)]);
    }

    public function join(JoinCaravanRequest $request, string $code): JsonResponse
    {
        $flag = (string) $request->input('flag');
        [$run, $token] = $this->game->join($this->live($code), $flag, $request->input('token'), $request->input('name'));

        return response()->json(['flag' => $flag, 'token' => $token, 'state' => $this->game->state($run)]);
    }

    public function act(ActCaravanRequest $request, string $code): JsonResponse
    {
        $run = $this->live($code);
        $flag = (string) $request->input('flag');
        abort_unless($this->game->validToken($run, $flag, $request->header('X-Caravan-Token')), 403);
        [$run, $result] = $this->game->act($run, $flag, (string) $request->input('action'), $request->validated());

        return response()->json(['state' => $this->game->state($run), 'result' => (object) $result]);
    }

    /**
     * A game that exists and has not expired; an expired one is gone (410). A code that never
     * existed counts against the asking address, so trying codes off the top of one's head stops
     * after a few dozen.
     *
     * @param  list<string>  $with
     */
    private function live(string $code, array $with = []): CaravanRun
    {
        $run = CaravanRun::where('code', strtoupper($code))->with($with)->first();
        if ($run !== null) {
            abort_if($run->expires_at->isPast(), 410);

            return $run;
        }
        $key = 'caravan-miss:'.request()->ip();
        abort_if(RateLimiter::tooManyAttempts($key, self::MISSES_PER_MINUTE), 429);
        RateLimiter::hit($key, 60);
        abort(404);
    }
}
