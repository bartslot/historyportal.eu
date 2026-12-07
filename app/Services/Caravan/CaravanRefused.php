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
    /** v2's refusals (S4, S5), joining's own, then v3's. */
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
        // v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md, T and R).
        'not_your_turn' => 'It is not your turn.',
        'wrong_land' => 'That animal cannot walk this land.',
        'boat_gone' => 'Another team already took this boat.',
        'empty' => 'Pick cards to give and cards you want.',
        'bad_card' => 'That card is not in the game.',
        'no_offer' => 'There is no offer to answer.',
        'stale_offer' => 'That offer has changed.',
        'own_offer' => 'This is your own offer.',
        'bad_answer' => 'Accept, decline or counter.',
        'no_answer' => 'That team did not accept or counter.',
        'no_market' => 'This town has no market.',
        'already_bought' => 'You already traded with the market this turn.',
        'bad_rate' => 'That is not the rate of this town.',
        'already_yours' => 'You already have the Amulet.',
        'no_holder' => 'Nobody holds the Amulet. It is in the stack.',
        'bad_price' => 'That is not the price of the Amulet.',
        'bad_input' => 'The game does not understand that.',
        'bad_fare' => 'A boat costs one Boat card.',
        'leader_no_amulet' => 'The team in the lead cannot buy the Amulet.',
        'not_source' => 'You cannot buy that here.',
        'no_silver' => 'Not enough silver.',
        'no_goods_left' => 'There is no more of that good.',
        'none_left' => 'The stack has no more of those cards.',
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
