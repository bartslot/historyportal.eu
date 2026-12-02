<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * Orders to deliver (round 3, draft list in CaravanBoard::ORDERS): every city but Almaliq offers two,
 * the same for every team. A team takes at most MAX_ORDERS, leaves a deposit, and gets the reward and
 * the deposit back by bringing the goods to the order's city; leaving that city without them loses
 * the order. Pure functions on a team's array. Reading: `from` and `to` are stop indexes, like
 * `news.city` and `leg.to`; delivered goods go to the order's merchant, not into the market.
 */
final class CaravanOrders
{
    /** Take an order in its own city: the deposit now. A second tap on an order held changes nothing. */
    public static function take(array $team, string $id): array
    {
        self::inCity($team);
        $order = CaravanBoard::orders()[$id] ?? null;
        if ($order === null || $order['from'] !== $team['stop']) {
            throw new CaravanRefused('not_here');
        }
        if (self::held($team, $id) !== null) {
            return $team;
        }
        if (count($team['orders']) >= CaravanBoard::MAX_ORDERS) {
            throw new CaravanRefused('orders_full');
        }
        if ($team['silver'] < $order['deposit']) {
            throw new CaravanRefused('no_silver');
        }
        $team['silver'] -= $order['deposit'];
        $team['orders'][] = $order;

        return $team;
    }

    /** Give an order up, in any city: the deposit is lost. */
    public static function drop(array $team, string $id): array
    {
        self::inCity($team);
        $team['orders'] = array_values(array_filter($team['orders'], fn (array $o): bool => $o['id'] !== $id));

        return $team;
    }

    /**
     * Deliver an order that waited in its city for the goods. Reading: in another city it is refused
     * `not_here`; one no longer held (a second tap) changes nothing.
     *
     * @return array{0: array, 1: array}
     */
    public static function deliver(array $team, string $id): array
    {
        self::inCity($team);
        $order = self::held($team, $id);
        if ($order === null) {
            return [$team, []];
        }
        if ($order['to'] !== $team['stop']) {
            throw new CaravanRefused('not_here');
        }
        if ($team['goods'][$order['item']] < $order['qty']) {
            throw new CaravanRefused('no_goods');
        }

        return [self::hand($team, $order), ['delivered' => [['order' => $id, 'reward' => $order['reward']]]]];
    }

    /**
     * Arriving in a city: every order for it the team has the goods for, delivered at once.
     *
     * @return array{0: array, 1: list<array{order: string, reward: int}>}
     */
    public static function deliverHere(array $team): array
    {
        $delivered = [];
        foreach ($team['orders'] as $order) {
            if ($order['to'] === $team['stop'] && $team['goods'][$order['item']] >= $order['qty']) {
                $team = self::hand($team, $order);
                $delivered[] = ['order' => $order['id'], 'reward' => $order['reward']];
            }
        }

        return [$team, $delivered];
    }

    /**
     * Leaving a city (or ending in Almaliq): its orders not delivered are lost.
     *
     * @return array{0: array, 1: list<string>}
     */
    public static function loseHere(array $team): array
    {
        $lost = array_values(array_filter($team['orders'], fn (array $o): bool => $o['to'] === $team['stop']));
        $team['orders'] = array_values(array_filter($team['orders'], fn (array $o): bool => $o['to'] !== $team['stop']));

        return [$team, array_column($lost, 'id')];
    }

    private static function hand(array $team, array $order): array
    {
        $team['goods'][$order['item']] -= $order['qty'];
        $team['silver'] += $order['reward'] + $order['deposit'];
        $team['orders'] = array_values(array_filter($team['orders'], fn (array $o): bool => $o['id'] !== $order['id']));

        return $team;
    }

    private static function held(array $team, string $id): ?array
    {
        foreach ($team['orders'] as $order) {
            if ($order['id'] === $id) {
                return $order;
            }
        }

        return null;
    }

    /** Orders are city business: refused on the road. */
    private static function inCity(array $team): void
    {
        if ($team['status'] !== 'city') {
            throw new CaravanRefused('not_in_city');
        }
    }
}
