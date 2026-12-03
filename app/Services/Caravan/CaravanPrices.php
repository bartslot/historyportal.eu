<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * Prices as one team meets them (round 3, docs/superpowers/specs/2026-12-02-caravan-own-pace-and-city-plans.md):
 * the city's moving market (`market` = {city: {good: units bought minus sold}}, plus `step`: units per
 * silver for this class, round 4), then the team's news
 * there and the demand for one of its goods. Pure; the market itself changes only through trade().
 * The rules, the family's money, the score and the state the devices show all read these, so a
 * price a device shows is the price the server charges.
 */
final class CaravanPrices
{
    /** Silver the merchants who want a good pay more for it in the city after the news. */
    public const DEMAND = 3;

    /** Silver a glut takes off a good, to buy and to sell. */
    private const GLUT = 2;

    /**
     * A city's prices for one team. Animals: `sell` is what the stable pays, half the base price
     * (Reading: a horse fair or camel sickness changes what it asks, not what it pays).
     *
     * @return array<string, array{buy: ?int, sell: ?int}> provisions, the goods, the animals
     */
    public static function city(array $team, int $stop, array $market): array
    {
        $city = CaravanBoard::stop($stop)['id'];
        $news = CaravanNews::at($team, $stop);
        $demanded = self::demanded($team, $stop);
        $step = (int) ($market['step'] ?? CaravanBoard::MARKET_STEP);
        $prices = [];
        foreach (['provisions', ...CaravanBoard::GOODS] as $item) {
            $net = (int) ($market[$city][$item] ?? 0);
            // Reading: the merchants who want a good also ask 3 more for it, so the demand pays for
            // goods carried in, not for buying and selling on the spot (that was a loop of free silver).
            $shift = ($item === $demanded ? self::DEMAND : 0) - ($news !== null && $news['id'] === 'glut' && $news['item'] === $item ? self::GLUT : 0);
            $prices[$item] = [
                'buy' => self::shifted(CaravanBoard::price($city, $item, $net, $step), $shift),
                'sell' => self::shifted(CaravanBoard::sellPrice($city, $item, $net, $step), $shift),
            ];
        }
        foreach (CaravanBoard::ANIMALS as $kind) {
            $base = CaravanBoard::price($city, $kind);
            $prices[$kind] = [
                'buy' => match (true) {
                    $base === null, $kind === 'camels' && $news !== null && $news['id'] === 'camel_sickness' => null,
                    $news !== null && $news['id'] === 'horse_fair' => (int) ceil($base / 2),
                    default => $base,
                },
                'sell' => $base === null ? null : intdiv($base, 2),
            ];
        }

        return $prices;
    }

    /**
     * Where the team stands: its city, or a village stall on the road (provisions to buy, goods to
     * sell, never moving); null elsewhere on the road. Reading: null for a team home in Almaliq too.
     *
     * @return array<string, array{buy: ?int, sell: ?int}>|null
     */
    public static function here(array $team, array $market): ?array
    {
        if ($team['status'] === 'city') {
            return self::city($team, $team['stop'], $market);
        }
        if ($team['status'] !== 'road' || CaravanBoard::stop($team['stop'])['kind'] !== 'village') {
            return null;
        }
        $stall = [];
        foreach (['provisions', ...CaravanBoard::GOODS, ...CaravanBoard::ANIMALS] as $item) {
            $stall[$item] = ['buy' => null, 'sell' => null];
        }
        $stall['provisions']['buy'] = CaravanBoard::VILLAGE['provisions'];
        foreach (CaravanBoard::GOODS as $item) {
            $stall[$item]['sell'] = CaravanBoard::VILLAGE['sell'];
        }

        return $stall;
    }

    /**
     * What the team's goods fetch in the next city right now, with its demand; null once it is home.
     *
     * @return array{city: int, sell: array<string, ?int>}|null
     */
    public static function next(array $team, array $market): ?array
    {
        $to = $team['status'] === 'finished' ? null : CaravanBoard::nextCity($team['stop']);
        if ($to === null) {
            return null;
        }
        $prices = self::city($team, $to, $market);

        return ['city' => $to, 'sell' => array_combine(CaravanBoard::GOODS, array_map(fn (string $item): ?int => $prices[$item]['sell'], CaravanBoard::GOODS))];
    }

    /**
     * Per good, the city ahead where it sells for most right now, its demand included (fix round 4,
     * S47); null once the team is home. Reading: a tie goes to the nearer city.
     *
     * @return array<string, array{city: int, sell: int}|null>|null
     */
    public static function best(array $team, array $market): ?array
    {
        if ($team['status'] === 'finished') {
            return null;
        }
        $best = array_fill_keys(CaravanBoard::GOODS, null);
        foreach (CaravanBoard::stops() as $stop) {
            if ($stop['kind'] !== 'city' || $stop['i'] <= $team['stop']) {
                continue;
            }
            $prices = self::city($team, $stop['i'], $market);
            foreach (CaravanBoard::GOODS as $item) {
                $sell = $prices[$item]['sell'];
                if ($sell !== null && $sell > ($best[$item]['sell'] ?? 0)) {
                    $best[$item] = ['city' => $stop['i'], 'sell' => $sell];
                }
            }
        }

        return $best;
    }

    /** What a team's goods fetch in the city at `$stop` at today's prices, without moving them. */
    public static function worth(array $team, int $stop, array $market): int
    {
        $prices = self::city($team, $stop, $market);
        $worth = 0;
        foreach (CaravanBoard::GOODS as $item) {
            $worth += $team['goods'][$item] * ($prices[$item]['sell'] ?? 0);
        }

        return $worth;
    }

    /**
     * The market with the step for a class of `$teams` (S43). Reading: set as the game starts and
     * again whenever a team joins a running game; a released team still counts.
     */
    public static function stepped(array $market, int $teams): array
    {
        return ['step' => CaravanBoard::marketStep($teams)] + $market;
    }

    /** The market after units of a good changed hands in a city (+ bought, - sold). */
    public static function trade(array $market, string $city, string $item, int $units): array
    {
        $market[$city][$item] = (int) ($market[$city][$item] ?? 0) + $units;

        return $market;
    }

    /**
     * The good this team's demand news is about in the city at `$stop`: arrived (its bonus) or on
     * its way (the news of the city before it), so prices.next shows the demand too.
     */
    private static function demanded(array $team, int $stop): ?string
    {
        if (($team['bonus']['city'] ?? null) === $stop) {
            return $team['bonus']['item'];
        }
        $news = $team['news'] ?? null;

        return $news !== null && $news['id'] === 'demand' && CaravanBoard::nextCity($news['city']) === $stop ? $news['item'] : null;
    }

    private static function shifted(?int $price, int $shift): ?int
    {
        return $price === null ? null : max(1, $price + $shift);
    }
}
