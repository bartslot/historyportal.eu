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
    /** The contract's refusals (docs/superpowers/specs/2026-12-02-caravan-api-contract.md), then joining's own. */
    public const MESSAGES = [
        // A travel sent from a stop the team has already left (a double tap): devices refresh silently.
        'stale_move' => 'That move already happened.',
        'orders_full' => 'You already carry two orders.',
        'no_silver' => 'Not enough silver.',
        'bag_full' => 'Your animals cannot carry more.',
        'no_transport' => 'Buy animals at the stable first.',
        'not_here' => 'That is not sold here.',
        'not_in_city' => 'You can only do that in a city.',
        'not_on_road' => 'Leave the city through the gate first.',
        'too_tired' => 'Your caravan is too tired for that. Choose a normal pace and full rations.',
        'card_pending' => 'Choose what to do first.',
        'not_playing' => 'The game has not started yet.',
        'no_goods' => 'You have none of that.',
        'mountains_oxcart' => 'An ox-cart cannot climb into the mountains.',
        'flag_taken' => 'That flag is already taken.',
        'game_full' => 'The game is full.',
        'finished' => 'This game has ended.',
        'arrived' => 'Your caravan has reached Almaliq.',
        'not_joined' => 'Pick your flag first.',
        'name_taken' => 'Another team already has that name.',
    ];

    private const STATUS = ['flag_taken' => 409, 'game_full' => 409, 'name_taken' => 409, 'not_joined' => 403];

    /** @param  ?int  $status  where one code answers differently (`finished`: 410 to a join, 422 to an act) */
    public function __construct(public readonly string $error, private readonly ?int $status = null)
    {
        parent::__construct(self::MESSAGES[$error]);
    }

    public function status(): int
    {
        return $this->status ?? self::STATUS[$this->error] ?? 422;
    }

    public function render(): JsonResponse
    {
        return response()->json(['error' => $this->error, 'message' => $this->getMessage()], $this->status());
    }
}
