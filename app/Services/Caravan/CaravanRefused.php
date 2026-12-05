<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use Illuminate\Contracts\Debug\ShouldntReport;
use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * The rules say no. Carries the error code the devices know and a plain English message (the device
 * shows `t(message)`); Laravel renders it as `{error, message}` with its status. A normal answer, not
 * an incident: ShouldntReport keeps it out of the log (fix round 4, S46: a test session wrote 30 MB of
 * stack traces). Reading: not report() returning false, which Laravel answers by logging it anyway.
 */
final class CaravanRefused extends RuntimeException implements ShouldntReport
{
    /** v2's refusals (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md, S4 and S5), then joining's own. */
    public const MESSAGES = [
        'wrong_phase' => 'You cannot do that now.',
        'no_road' => 'There is no road there.',
        'bad_animal' => 'That animal is not in the game.',
        'already_laid' => 'You have already laid an animal this round.',
        'road_taken' => 'Another team already laid an animal on that road.',
        'no_animal' => 'No animal on this road.',
        'no_card' => 'You have no card for that animal.',
        'flag_taken' => 'That flag is already taken.',
        'game_full' => 'The game is full.',
        'finished' => 'This game has ended.',
        'not_joined' => 'Pick your flag first.',
        'name_taken' => 'Another team already has that name.',
    ];

    /** Every refusal is a conflict with the game as it is (409), but a device that never joined. */
    private const STATUS = ['not_joined' => 403];

    /** @param  ?int  $status  where one code answers differently (`finished`: 410 to a join, 409 to an act) */
    public function __construct(public readonly string $error, private readonly ?int $status = null)
    {
        parent::__construct(self::MESSAGES[$error]);
    }

    public function status(): int
    {
        return $this->status ?? self::STATUS[$this->error] ?? 409;
    }

    public function render(): JsonResponse
    {
        return response()->json(['error' => $this->error, 'message' => $this->getMessage()], $this->status());
    }
}
