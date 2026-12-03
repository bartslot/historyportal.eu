<?php

declare(strict_types=1);

namespace App\Http\Controllers\Caravan;

use App\Http\Controllers\Controller;
use App\Http\Requests\Caravan\OpenCaravanRequest;
use App\Http\Requests\Caravan\UpdateCaravanRequest;
use App\Models\CaravanRun;
use App\Models\Lesson;
use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanGame;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use InvalidArgumentException;

/**
 * The teacher's side of the caravan game: open it from the class screen (or get the running one back),
 * start, end a phase now (next), let a team back in, reset a team's name, end, reset, close. Only
 * someone who may manage the lesson.
 */
class CaravanController extends Controller
{
    public function __construct(private readonly CaravanGame $game) {}

    public function store(OpenCaravanRequest $request, string $lessonCode): JsonResponse
    {
        $lesson = Lesson::where('lesson_code', strtoupper($lessonCode))->firstOrFail();
        abort_unless($request->user()->canManage($lesson), 403);

        try {
            $run = $this->game->open($lesson, $request->integer('scene_id'));
        } catch (InvalidArgumentException $e) {
            abort(422, $e->getMessage());
        }

        return response()->json([
            'state' => $this->game->state($run),
            'board' => CaravanBoard::config(),
            'device_url' => route('caravan.device', $run->code),
        ], $run->wasRecentlyCreated ? 201 : 200);
    }

    public function update(UpdateCaravanRequest $request, string $code): JsonResponse
    {
        $run = $this->game->teacher($this->managed($request, $code), (string) $request->input('action'), $request->validated());

        return response()->json(['state' => $this->game->state($run)]);
    }

    public function destroy(Request $request, string $code): Response
    {
        $this->managed($request, $code)->delete();

        return response()->noContent();
    }

    private function managed(Request $request, string $code): CaravanRun
    {
        $run = CaravanRun::live()->where('code', strtoupper($code))->with('lesson')->firstOrFail();
        abort_unless($request->user()?->canManage($run->lesson), 403);

        return $run;
    }
}
