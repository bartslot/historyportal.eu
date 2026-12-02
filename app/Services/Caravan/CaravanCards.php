<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * The event cards (draft; Broken axle, Riders want a gift, the Volga and the Saray toll come from the
 * walkthrough). Only the effects live here: titles and option texts are front-end translation keys
 * (resources/js/caravan/shared/cards.js).
 */
final class CaravanCards
{
    public const DECKS = [
        'steppe' => ['broken_axle', 'riders_gift', 'lame_animal'],
        'volga' => ['volga'],
        'saray' => ['saray_toll'],
        'desert' => ['sandstorm', 'dry_well', 'lost_track'],
        'road' => ['sandstorm', 'dry_well', 'lost_track'],
        'mountains' => ['snow_pass', 'rock_slide', 'herders_apples'],
    ];

    public const OPTIONS = ['a', 'b', 'c'];

    /**
     * card => option => effect: silver/health/provisions deltas, `goods` (goods lost, largest stack
     * first), `caught`. `roll` [lo, hi]: the effect only happens on that roll of a die. `interpreter`:
     * the effect instead when the team hired one.
     */
    private const CARDS = [
        'broken_axle' => ['a' => ['provisions' => -2], 'b' => ['silver' => -3], 'c' => ['goods' => -1]],
        'riders_gift' => ['a' => ['silver' => -3, 'interpreter' => ['silver' => -1]], 'b' => ['goods' => -1], 'c' => ['roll' => [1, 3], 'health' => -1]],
        'lame_animal' => ['a' => ['provisions' => -2], 'b' => ['health' => -1], 'c' => ['silver' => -2]],
        'volga' => ['a' => ['silver' => -2], 'b' => ['provisions' => -2], 'c' => ['roll' => [1, 2], 'goods' => -1]],
        'saray_toll' => ['a' => ['silver' => -3, 'interpreter' => ['silver' => -1]], 'b' => ['goods' => -1], 'c' => ['roll' => [5, 6], 'caught' => true]],
        'sandstorm' => ['a' => ['provisions' => -2], 'b' => ['health' => -1], 'c' => ['silver' => -2]],
        'dry_well' => ['a' => ['silver' => -2], 'b' => ['health' => -1], 'c' => ['roll' => [1, 3], 'health' => -1]],
        'lost_track' => ['a' => ['provisions' => -2], 'b' => ['silver' => -2, 'interpreter' => []], 'c' => ['roll' => [1, 2], 'provisions' => -2]],
        'snow_pass' => ['a' => ['provisions' => -2], 'b' => ['health' => -1], 'c' => ['silver' => -3]],
        'rock_slide' => ['a' => ['health' => -1], 'b' => ['provisions' => -2], 'c' => ['goods' => -1]],
        'herders_apples' => ['a' => ['silver' => -1, 'provisions' => 3], 'b' => ['goods' => -1, 'provisions' => 6], 'c' => []],
    ];

    /**
     * One card off a deck. A deck of one is not rolled for.
     *
     * @param  callable(int): int  $roll
     */
    public static function draw(string $deck, callable $roll): string
    {
        $cards = self::DECKS[$deck];

        return count($cards) === 1 ? $cards[0] : $cards[$roll(count($cards)) - 1];
    }

    /** What makes a card do nothing for this team (and is used up if it is a spare axle), or null. */
    public static function cancelledBy(string $card, array $team): ?string
    {
        return match (true) {
            $card === 'broken_axle' && $team['spare_axle'] => 'spare_axle',
            $card === 'snow_pass' && $team['transport'] === 'donkeys' => 'donkeys',
            default => null,
        };
    }

    /**
     * The option as this team plays it: its effect (the interpreter's version where it has one) and
     * the die range it waits for, if any.
     *
     * @return array{0: array<string, int|bool>, 1: ?array{0: int, 1: int}}
     */
    public static function option(string $card, string $option, array $team): array
    {
        $spec = self::CARDS[$card][$option];
        if ($team['interpreter'] && isset($spec['interpreter'])) {
            $spec = $spec['interpreter'];
        }
        $roll = $spec['roll'] ?? null;
        unset($spec['roll'], $spec['interpreter']);

        return [$spec, $roll];
    }
}
