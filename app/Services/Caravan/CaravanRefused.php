<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * The rules say no. Carries the error code the devices know and a plain English message (the device
 * shows `t(message)`); Laravel renders it as `{error, message}` with its status.
 */
final class CaravanRefused extends RuntimeException
{
    /** The contract's refusals (docs/superpowers/specs/2026-12-02-caravan-api-contract.md), then joining's own. */
    public const MESSAGES = [
        'not_your_turn' => 'Wait for the next turn.',
        'no_silver' => 'Not enough silver.',
        'bag_full' => 'Your animals cannot carry more.',
        'no_transport' => 'Buy animals at the stable first.',
        'not_here' => 'That is not sold here.',
        'card_pending' => 'Choose what to do first.',
        'not_playing' => 'The game has not started yet.',
        'no_goods' => 'You have none of that.',
        'mountains_oxcart' => 'An ox-cart cannot climb into the mountains.',
        'flag_taken' => 'That flag is already taken.',
        'game_full' => 'The game is full.',
        'finished' => 'This game has ended.',
        'not_joined' => 'Pick your flag first.',
    ];

    private const STATUS = ['flag_taken' => 409, 'game_full' => 409, 'finished' => 410, 'not_joined' => 403];

    public function __construct(public readonly string $error)
    {
        parent::__construct(self::MESSAGES[$error]);
    }

    public function status(): int
    {
        return self::STATUS[$this->error] ?? 422;
    }

    public function render(): JsonResponse
    {
        return response()->json(['error' => $this->error, 'message' => $this->getMessage()], $this->status());
    }
}
