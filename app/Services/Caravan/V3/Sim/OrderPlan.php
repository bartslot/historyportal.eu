<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;

/**
 * A bot's plan for the Khan's order: buy its good at the nearest source, bring it home to Astrakhan. It holds only while the trip still fits
 * the journeys left (the journeys to the source and from there back, boats counted, and SLACK more); once it does not, the order is dropped
 * and the bot plays as without one. Every call looks at the game as it is, so the plan drops itself the moment it becomes impossible.
 */
final class OrderPlan
{
    /** Journeys of margin: a six, a missing card or a taken boat costs a round. */
    public const SLACK = 1;

    /** Journeys this team can still make: this round's (the travel step is not over) and every round after. */
    public static function left(array $game): int
    {
        return CaravanBoard::roundsOf($game) - $game['round'] + 1;
    }

    /** The order the team still holds, if any. */
    private static function open(array $me): ?array
    {
        $order = $me['order'] ?? null;

        return $order !== null && ! $order['done'] ? $order : null;
    }

    /** Where the trip goes next: Astrakhan with the goods in hand, else the source on the shortest trip there and back; null when there is no order. */
    private static function stop(array $me, array $order): array
    {
        if ($me['goods'][$order['good']] >= $order['n']) {
            return [CaravanBoard::START, CaravanBoard::distances(CaravanBoard::START)[$me['city']]];
        }
        $best = null;
        foreach (CaravanBoard::GOOD_SOURCES[$order['good']] as $source) {
            $back = CaravanBoard::distances($source)[CaravanBoard::START];
            $trip = CaravanBoard::distances($source)[$me['city']] + $back;
            if ($best === null || $trip < $best[1]) {
                $best = [$source, $trip];
            }
        }

        return $best;
    }

    /** Whether the order can still be delivered in the journeys left. */
    public static function fits(array $game, array $me): bool
    {
        $order = self::open($me);
        if ($order === null) {
            return false;
        }
        [, $journeys] = self::stop($me, $order);

        return $journeys + self::SLACK <= self::left($game);
    }

    /** The town the plan heads for, or null: no order, it does not fit, or the team already stands there (it buys, or has nothing to do). */
    public static function destination(array $game, array $me): ?string
    {
        if (! self::fits($game, $me)) {
            return null;
        }
        [$stop] = self::stop($me, self::open($me));
        if ($stop !== $me['city']) {
            return $stop;
        }
        // At the source with the goods still to buy (with lay_first the lay comes before the buy): the way on is home.
        $canPay = self::reserve($game, $me) <= $me['silver'] + array_sum($me['hand']) * (CaravanBoard::city($me['city'])['silver'] ?? 0);

        return $stop !== CaravanBoard::START && $canPay ? CaravanBoard::START : null;
    }

    /** Silver the team must keep to buy what its order still lacks. */
    public static function reserve(array $game, array $me): int
    {
        $order = self::open($me);
        if ($order === null || ! self::fits($game, $me)) {
            return 0;
        }

        return max(0, $order['n'] - $me['goods'][$order['good']]) * CaravanBoard::GOOD_PRICE;
    }

    /** Goods of this kind the team keeps for its order (not to be sold). */
    public static function keep(array $game, array $me, string $good): int
    {
        $order = self::open($me);

        return $order !== null && $order['good'] === $good && self::fits($game, $me) ? $order['n'] : 0;
    }

    /** The goods the team still has to buy, and where it stands: the order's good when it stands in a source of it. */
    public static function missing(array $game, array $me): int
    {
        $order = self::open($me);
        if ($order === null || ! self::fits($game, $me) || ! in_array($me['city'], CaravanBoard::GOOD_SOURCES[$order['good']], true)) {
            return 0;
        }

        return max(0, $order['n'] - $me['goods'][$order['good']]);
    }
}
