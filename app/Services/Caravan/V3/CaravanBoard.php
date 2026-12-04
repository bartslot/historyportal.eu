<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3;

/**
 * The caravan board, v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md, M): fifteen
 * towns on Pegolotti's route of 1340, twenty-two roads that each cross one kind of land, three boats, a market
 * rate per town, and every number of the game. Pure data. Every number is a draft the bots tune
 * (php artisan caravan:simulate); this file is their one home.
 */
final class CaravanBoard
{
    public const ANIMALS = ['camels', 'horses', 'donkeys'];

    /** What a hand holds. The one Amulet card in the stack is never kept: drawing it hands the team the Amulet. */
    public const CARDS = ['camels', 'horses', 'donkeys', 'guards'];

    /** The stack, new and shuffled every round (T3). */
    public const STACK = ['camels' => 11, 'horses' => 11, 'donkeys' => 9, 'guards' => 8, 'amulet' => 1];

    public const START = 'tana';

    public const HAND = 6;

    public const ROUNDS = 4;

    /** A round's steps after the draw, in order. */
    public const STEPS = ['trade', 'lay', 'travel'];

    public const LAY_LAPS = 2;

    /** Seconds per turn (T4); trade is online Catan's "Very Fast" turn. */
    public const SECONDS = ['trade' => 30, 'lay' => 15, 'travel' => 30];

    public const MAX_TEAMS = 5;

    /** A team not seen for this long has its turns passed (T5). */
    public const AWAY_SECONDS = 30;

    public const RAIDER_STEPS = 3;

    public const RAID_LOSS = 4;

    public const RAID_LOSS_HORSES = 2;

    public const AMULET_PRICE = 2;

    /** Which animals walk which land (M2). */
    public const LAND = [
        'steppe' => ['camels', 'horses', 'donkeys'],
        'desert' => ['camels'],
        'mountains' => ['donkeys'],
    ];

    /**
     * M1 + M5. `rate`: the market's [give, take], by the fewest journeys from Tana (BoardTest checks it); Tana has
     * none. `label`: the side of its icon the board writes the name on.
     */
    public const CITIES = [
        ['id' => 'caffa', 'name' => 'Caffa', 'lng' => 35.38, 'lat' => 45.03, 'label' => 'below', 'rate' => [3, 1]],
        ['id' => 'tana', 'name' => 'Tana', 'lng' => 39.42, 'lat' => 47.11, 'label' => 'below', 'rate' => null],
        ['id' => 'astrakhan', 'name' => 'Astrakhan', 'lng' => 48.03, 'lat' => 46.35, 'label' => 'below', 'rate' => [3, 1]],
        ['id' => 'saray', 'name' => 'Saray', 'lng' => 47.40, 'lat' => 47.15, 'label' => 'above', 'rate' => [3, 1]],
        ['id' => 'saraichuk', 'name' => 'Saraichuk', 'lng' => 51.73, 'lat' => 47.47, 'label' => 'above', 'rate' => [2, 1]],
        ['id' => 'urgench', 'name' => 'Urgench', 'lng' => 59.16, 'lat' => 42.33, 'label' => 'left', 'rate' => [2, 1]],
        ['id' => 'otrar', 'name' => 'Otrar', 'lng' => 68.30, 'lat' => 42.85, 'label' => 'above', 'rate' => [2, 1]],
        ['id' => 'merv', 'name' => 'Merv', 'lng' => 61.84, 'lat' => 37.66, 'label' => 'below', 'rate' => [1, 1]],
        ['id' => 'bukhara', 'name' => 'Bukhara', 'lng' => 64.42, 'lat' => 39.77, 'label' => 'left', 'rate' => [1, 1]],
        ['id' => 'chach', 'name' => 'Chach', 'lng' => 69.28, 'lat' => 41.31, 'label' => 'right', 'rate' => [1, 1]],
        ['id' => 'taraz', 'name' => 'Taraz', 'lng' => 71.37, 'lat' => 42.90, 'label' => 'above', 'rate' => [1, 1]],
        ['id' => 'samarkand', 'name' => 'Samarkand', 'lng' => 66.98, 'lat' => 39.67, 'label' => 'below', 'rate' => [1, 2]],
        ['id' => 'almaliq', 'name' => 'Almaliq', 'lng' => 80.85, 'lat' => 44.05, 'label' => 'above', 'rate' => [1, 2]],
        ['id' => 'kashgar', 'name' => 'Kashgar', 'lng' => 75.99, 'lat' => 39.47, 'label' => 'below', 'rate' => [1, 2]],
        ['id' => 'aksu', 'name' => 'Aksu', 'lng' => 80.26, 'lat' => 41.17, 'label' => 'right', 'rate' => [1, 2]],
    ];

    /** M3: `id` is "a-b". Desert and mountain roads after Pegolotti (camel wagons, pack donkeys). */
    public const ROADS = [
        ['id' => 'caffa-tana', 'a' => 'caffa', 'b' => 'tana', 'land' => 'steppe'],
        ['id' => 'tana-astrakhan', 'a' => 'tana', 'b' => 'astrakhan', 'land' => 'steppe'],
        ['id' => 'tana-saray', 'a' => 'tana', 'b' => 'saray', 'land' => 'steppe'],
        ['id' => 'astrakhan-saray', 'a' => 'astrakhan', 'b' => 'saray', 'land' => 'steppe'],
        ['id' => 'saray-saraichuk', 'a' => 'saray', 'b' => 'saraichuk', 'land' => 'steppe'],
        ['id' => 'astrakhan-saraichuk', 'a' => 'astrakhan', 'b' => 'saraichuk', 'land' => 'steppe'],
        ['id' => 'saraichuk-otrar', 'a' => 'saraichuk', 'b' => 'otrar', 'land' => 'steppe'],
        ['id' => 'bukhara-samarkand', 'a' => 'bukhara', 'b' => 'samarkand', 'land' => 'steppe'],
        ['id' => 'samarkand-chach', 'a' => 'samarkand', 'b' => 'chach', 'land' => 'steppe'],
        ['id' => 'chach-otrar', 'a' => 'chach', 'b' => 'otrar', 'land' => 'steppe'],
        ['id' => 'otrar-taraz', 'a' => 'otrar', 'b' => 'taraz', 'land' => 'steppe'],
        ['id' => 'chach-taraz', 'a' => 'chach', 'b' => 'taraz', 'land' => 'steppe'],
        ['id' => 'saraichuk-urgench', 'a' => 'saraichuk', 'b' => 'urgench', 'land' => 'desert'],
        ['id' => 'urgench-otrar', 'a' => 'urgench', 'b' => 'otrar', 'land' => 'desert'],
        ['id' => 'urgench-bukhara', 'a' => 'urgench', 'b' => 'bukhara', 'land' => 'desert'],
        ['id' => 'urgench-merv', 'a' => 'urgench', 'b' => 'merv', 'land' => 'desert'],
        ['id' => 'merv-bukhara', 'a' => 'merv', 'b' => 'bukhara', 'land' => 'desert'],
        ['id' => 'kashgar-aksu', 'a' => 'kashgar', 'b' => 'aksu', 'land' => 'desert'],
        ['id' => 'taraz-almaliq', 'a' => 'taraz', 'b' => 'almaliq', 'land' => 'mountains'],
        ['id' => 'samarkand-kashgar', 'a' => 'samarkand', 'b' => 'kashgar', 'land' => 'mountains'],
        ['id' => 'chach-kashgar', 'a' => 'chach', 'b' => 'kashgar', 'land' => 'mountains'],
        ['id' => 'aksu-almaliq', 'a' => 'aksu', 'b' => 'almaliq', 'land' => 'mountains'],
    ];

    /** M4: each beside a land road; free, one team a round. The Sea of Azov, the Volga, and Pegolotti's water way. */
    public const BOATS = [
        ['id' => 'caffa-tana', 'a' => 'caffa', 'b' => 'tana'],
        ['id' => 'astrakhan-saray', 'a' => 'astrakhan', 'b' => 'saray'],
        ['id' => 'saray-saraichuk', 'a' => 'saray', 'b' => 'saraichuk'],
    ];

    /** @return array{id: string, a: string, b: string, land: string}|null */
    public static function road(string $id): ?array
    {
        foreach (self::ROADS as $road) {
            if ($road['id'] === $id) {
                return $road;
            }
        }

        return null;
    }

    /** The land road between two towns, either way round. */
    public static function roadBetween(string $a, string $b): ?array
    {
        return self::between(self::ROADS, $a, $b);
    }

    /** The boat between two towns, either way round. */
    public static function boatBetween(string $a, string $b): ?array
    {
        return self::between(self::BOATS, $a, $b);
    }

    public static function city(string $id): ?array
    {
        foreach (self::CITIES as $city) {
            if ($city['id'] === $id) {
                return $city;
            }
        }

        return null;
    }

    public static function fits(string $animal, string $land): bool
    {
        return in_array($animal, self::LAND[$land] ?? [], true);
    }

    /**
     * Every journey out of a town, by road or by boat.
     *
     * @return list<array{to: string, road: ?string, boat: ?string, land: ?string}>
     */
    public static function edges(string $city): array
    {
        $out = [];
        foreach (self::ROADS as $road) {
            if (in_array($city, [$road['a'], $road['b']], true)) {
                $out[] = ['to' => $road['a'] === $city ? $road['b'] : $road['a'], 'road' => $road['id'], 'boat' => null, 'land' => $road['land']];
            }
        }
        foreach (self::BOATS as $boat) {
            if (in_array($city, [$boat['a'], $boat['b']], true)) {
                $out[] = ['to' => $boat['a'] === $city ? $boat['b'] : $boat['a'], 'road' => null, 'boat' => $boat['id'], 'land' => null];
            }
        }

        return $out;
    }

    /**
     * The fewest journeys from a town to every town (breadth first; the map never changes, so each answer is kept).
     *
     * @return array<string, int>
     */
    public static function distances(string $from): array
    {
        static $memo = [];
        if (isset($memo[$from])) {
            return $memo[$from];
        }
        $dist = [$from => 0];
        $queue = [$from];
        while ($queue !== []) {
            $town = array_shift($queue);
            foreach (self::edges($town) as $edge) {
                if (! isset($dist[$edge['to']])) {
                    $dist[$edge['to']] = $dist[$town] + 1;
                    $queue[] = $edge['to'];
                }
            }
        }

        return $memo[$from] = $dist;
    }

    /** The board as a screen gets it, once (not in every poll). */
    public static function config(): array
    {
        return [
            'cities' => self::CITIES, 'roads' => self::ROADS, 'boats' => self::BOATS, 'land' => self::LAND,
            'animals' => self::ANIMALS, 'cards' => self::CARDS, 'rounds' => self::ROUNDS, 'start' => self::START,
            'seconds' => self::SECONDS, 'amulet_price' => self::AMULET_PRICE,
        ];
    }

    private static function between(array $list, string $a, string $b): ?array
    {
        foreach ($list as $item) {
            if (($item['a'] === $a && $item['b'] === $b) || ($item['a'] === $b && $item['b'] === $a)) {
                return $item;
            }
        }

        return null;
    }
}
