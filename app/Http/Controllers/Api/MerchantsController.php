<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\MerchantsActionRequest;
use App\Http\Requests\Api\MerchantsStateRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Process\Process;

/**
 * Merchants & Bandits online (Bart, 2026-12-07: "children tomorrow can play the game together in
 * the class"). The rules and the bots are the tested Python engine; this controller only carries a
 * move to it and reads back the pages it wrote.
 *
 * Moves (POST) start `engine.py <data dir> <op>` with the JSON on stdin; it answers one line of
 * {"status", "body"}. Polling (GET state) never starts Python: after every move the engine writes
 * each seat's page to <data>/<CODE>/<token>.json and a version number to <data>/<CODE>/ver.
 */
class MerchantsController extends Controller
{
    public const OPS = ['new', 'join', 'start', 'bots', 'act', 'botplay', 'trade', 'tick'];

    private const TIMEOUT_SECONDS = 20;

    private const FAILED = 'The game server had a problem. Try again.';

    public function op(MerchantsActionRequest $request, string $op): JsonResponse
    {
        $data = (string) config('services.merchants.data');
        if (! is_dir($data)) {
            @mkdir($data, 0775, true);
        }

        $engine = (string) config('services.merchants.engine');
        $process = new Process([(string) config('services.merchants.python'), $engine, $data, $op], dirname($engine));
        $process->setInput($request->payload());
        $process->setTimeout(self::TIMEOUT_SECONDS);

        try {
            $process->run();
        } catch (\Throwable $e) {
            Log::error('merchants engine did not run', ['op' => $op, 'error' => $e->getMessage()]);

            return response()->json(['error' => self::FAILED], 500);
        }

        $out = json_decode(trim($process->getOutput()), true);
        if (! $process->isSuccessful() || ! is_array($out) || ! is_int($out['status'] ?? null) || ! is_array($out['body'] ?? null)) {
            Log::error('merchants engine failed', ['op' => $op, 'exit' => $process->getExitCode(),
                'stderr' => mb_substr($process->getErrorOutput(), 0, 4000), 'stdout' => mb_substr($process->getOutput(), 0, 500)]);

            return response()->json(['error' => self::FAILED], 500);
        }

        return response()->json($out['body'], $out['status']);
    }

    public function state(MerchantsStateRequest $request): JsonResponse
    {
        $dir = config('services.merchants.data').'/'.$request->input('code');
        $page = $dir.'/'.$request->input('token').'.json';
        if (! is_file($page)) {
            return response()->json(['error' => 'No game with that code, or this seat is gone.'], 404);
        }

        $ver = is_file($dir.'/ver') ? (int) trim((string) file_get_contents($dir.'/ver')) : null;
        $v = $request->input('v');
        if ($v !== null && $ver !== null && (int) $v === $ver) {
            return $this->fresh(['same' => true, 'v' => $ver]);
        }

        $state = json_decode((string) file_get_contents($page), true);
        if (! is_array($state)) {
            Log::error('merchants page unreadable', ['page' => $page]);

            return response()->json(['error' => self::FAILED], 500);
        }

        $after = $request->input('after');
        if ($after !== null && is_array($state['steps'] ?? null)) {
            $state['steps'] = array_values(array_filter($state['steps'], fn ($s) => (int) ($s['id'] ?? 0) > (int) $after));
        }

        return $this->fresh($state);
    }

    /** Every page carries the server clock, so the laptops run turn timers on one time. @param array<mixed> $data */
    private function fresh(array $data): JsonResponse
    {
        return response()->json([...$data, 'now' => microtime(true)])->header('Cache-Control', 'no-store');
    }
}
