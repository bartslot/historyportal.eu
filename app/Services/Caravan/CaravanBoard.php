<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * The caravan game's board, Tana to Almaliq in 1341: the route, prices, what animals carry and eat.
 * Pure data. Numbers the walkthrough (resources/lessons/caravan-walkthrough.php) does not give are
 * `draft` placeholders until Bart's price list and card deck arrive; this file is their one home.
 */
final class CaravanBoard
{
    public const LANDS = ['steppe', 'river', 'desert', 'road', 'mountains'];

    public const GOODS = ['linen', 'cloth', 'furs'];

    public const ANIMALS = ['oxcart', 'horses', 'camels', 'donkeys'];

    /** Fix round 4, S44: 60 silver (was 40), so there is money to trade after food and animals. */
    public const START = ['silver' => 60, 'health' => 5, 'provisions' => 0];

    public const MAX_HEALTH = 5;

    public const MAX_TEAMS = 15;

    public const LAST_STOP = 20;

    /**
     * Units the class buys (or sells) in a city's market that move a good's price there by 1 silver, at
     * least (draft). Fix round 4, S43: it grows with the class (marketStep), so the rush at Tana is no
     * tapping race.
     */
    public const MARKET_STEP = 3;

    /** Orders a team may carry at once, and the silver it leaves for each until delivery (draft). */
    public const MAX_ORDERS = 2;

    public const ORDER_DEPOSIT = 5;

    /** Orders every city but Almaliq offers, the same for every team (draft): id => [from, good, qty, to, reward]. */
    public const ORDERS = [
        'tana_linen' => ['tana', 'linen', 3, 'urgench', 30],
        'tana_furs' => ['tana', 'furs', 2, 'saray', 18],
        'astrakhan_cloth' => ['astrakhan', 'cloth', 2, 'saraichuk', 16],
        'astrakhan_furs' => ['astrakhan', 'furs', 3, 'otrar', 36],
        'saray_cloth' => ['saray', 'cloth', 3, 'urgench', 30],
        'saray_linen' => ['saray', 'linen', 2, 'otrar', 18],
        'saraichuk_furs' => ['saraichuk', 'furs', 3, 'urgench', 40],
        'saraichuk_linen' => ['saraichuk', 'linen', 4, 'almaliq', 36],
        'urgench_cloth' => ['urgench', 'cloth', 3, 'otrar', 30],
        'urgench_furs' => ['urgench', 'furs', 2, 'almaliq', 30],
        'otrar_cloth' => ['otrar', 'cloth', 3, 'almaliq', 42],
        'otrar_linen' => ['otrar', 'linen', 2, 'almaliq', 16],
    ];

    /**
     * [id, lng, lat, land, kind, name] + shelter/card/toll where they apply. `land` is the land you
     * travel through to reach the stop. Coordinates: the walkthrough's $P.
     */
    private const STOPS = [
        ['tana', 39.42, 47.11, 'steppe', 'city', 'Tana'],
        ['q1', 41.6, 46.95, 'steppe', 'event', 'Steppe', 'card' => 'steppe'],
        ['village1', 44.0, 46.65, 'steppe', 'village', 'Village'],
        ['volga', 47.6, 46.45, 'steppe', 'river', 'Volga', 'card' => 'volga'],
        ['astrakhan', 48.03, 46.35, 'steppe', 'city', 'Astrakhan'],
        ['saray', 47.40, 47.15, 'river', 'city', 'Saray', 'card' => 'saray'],
        ['saraichuk', 51.73, 47.47, 'river', 'city', 'Saraichuk'],
        ['ural', 52.1, 47.15, 'desert', 'bridge', 'Ural bridge', 'toll' => 1],
        ['emba', 53.9, 46.3, 'desert', 'stop', 'Emba'],
        ['q2', 55.5, 45.2, 'desert', 'event', 'Desert', 'card' => 'desert'],
        ['dunes', 56.4, 44.4, 'desert', 'shelter', 'Dunes', 'shelter' => true],
        ['well', 57.3, 43.9, 'desert', 'stop', 'Well'],
        ['urgench', 59.16, 42.33, 'desert', 'city', 'Urgench'],
        ['r1', 61.5, 42.9, 'road', 'event', 'Road', 'card' => 'road'],
        ['r2', 64.0, 43.3, 'road', 'shelter', 'Rocks', 'shelter' => true],
        ['r3', 66.3, 43.0, 'road', 'event', 'Road', 'card' => 'road'],
        ['otrar', 68.30, 42.85, 'road', 'city', 'Otrar'],
        ['q4', 71.5, 42.9, 'mountains', 'event', 'Mountains', 'card' => 'mountains'],
        ['village3', 74.6, 43.1, 'mountains', 'village', 'Forest village', 'shelter' => true],
        ['q5', 77.5, 43.6, 'mountains', 'event', 'Mountain pass', 'card' => 'mountains'],
        ['almaliq', 80.85, 44.05, 'mountains', 'city', 'Almaliq'],
    ];

    /**
     * Silver (draft). Buy at the price, sell at price - 1 (min 1); animals sell for half. null = not sold
     * there. Fix round 4, S44: every city has its own bargain (Tana furs, Astrakhan cloth, Saray linen,
     * Saraichuk furs, Urgench linen, Otrar cloth), so each leg has a good worth carrying on.
     */
    private const PRICES = [
        'tana' => ['linen' => 3, 'cloth' => 6, 'furs' => 4, 'provisions' => 1, 'oxcart' => 2, 'horses' => 6, 'camels' => null, 'donkeys' => 3],
        'astrakhan' => ['linen' => 5, 'cloth' => 4, 'furs' => 7, 'provisions' => 1, 'oxcart' => 2, 'horses' => 6, 'camels' => 5, 'donkeys' => 3],
        'saray' => ['linen' => 4, 'cloth' => 7, 'furs' => 8, 'provisions' => 1, 'oxcart' => 2, 'horses' => 6, 'camels' => 5, 'donkeys' => 3],
        'saraichuk' => ['linen' => 7, 'cloth' => 6, 'furs' => 6, 'provisions' => 2, 'oxcart' => 3, 'horses' => 6, 'camels' => 4, 'donkeys' => 3],
        'urgench' => ['linen' => 6, 'cloth' => 9, 'furs' => 10, 'provisions' => 2, 'oxcart' => 3, 'horses' => 7, 'camels' => 4, 'donkeys' => 3],
        'otrar' => ['linen' => 9, 'cloth' => 6, 'furs' => 9, 'provisions' => 2, 'oxcart' => null, 'horses' => 7, 'camels' => 5, 'donkeys' => 3],
        'almaliq' => ['linen' => 8, 'cloth' => 12, 'furs' => 13, 'provisions' => null, 'oxcart' => null, 'horses' => null, 'camels' => null, 'donkeys' => null],
    ];

    /** Goods an animal kind carries (provisions do not count). */
    private const CAPACITY = ['oxcart' => 7, 'horses' => 4, 'camels' => 6, 'donkeys' => 5];

    /** Provisions per stop, by the land of the stop entered (draft where the walkthrough is silent). null = cannot go. */
    private const EATS = [
        'steppe' => ['oxcart' => 3, 'horses' => 1, 'camels' => 2, 'donkeys' => 2],
        'river' => ['oxcart' => 1, 'horses' => 1, 'camels' => 1, 'donkeys' => 1],
        'desert' => ['oxcart' => 3, 'horses' => 3, 'camels' => 1, 'donkeys' => 2],
        'road' => ['oxcart' => 2, 'horses' => 2, 'camels' => 1, 'donkeys' => 2],
        'mountains' => ['oxcart' => null, 'horses' => 2, 'camels' => 3, 'donkeys' => 1],
    ];

    public const INN = ['interpreter' => 4, 'spare_axle' => 2];

    public const VILLAGE = ['provisions' => 2, 'sell' => 3];

    /**
     * A caught team goes free at its last city with this health (the walkthrough). Fix round 4, S42: no
     * free provisions and no silver floor any more; the family's money (CaravanTeam::stranded) is the
     * only safety net.
     */
    public const CAUGHT = ['health' => 2];

    /** Sell price bonus "goods sell readily" while a team visits Urgench. */
    private const URGENCH_BONUS = 1;

    /** @var list<array<string, mixed>>|null built once a request: every price, leg and news reads it */
    private static ?array $stops = null;

    /**
     * Every stop as the front-ends get it. `shelter` is true wherever a raid counts as shelter: a city,
     * a stop on the river (the boat), the dunes, the rocks and the forest village; `kind` tells them apart.
     *
     * @return list<array{i: int, id: string, lng: float, lat: float, land: string, kind: string, name: string, shelter: bool, card: ?string, toll: ?int}>
     */
    public static function stops(): array
    {
        return self::$stops ??= self::build();
    }

    private static function build(): array
    {
        $stops = [];
        foreach (self::STOPS as $i => $s) {
            $stops[] = [
                'i' => $i, 'id' => $s[0], 'lng' => $s[1], 'lat' => $s[2], 'land' => $s[3], 'kind' => $s[4], 'name' => $s[5],
                'shelter' => ($s['shelter'] ?? false) || $s[4] === 'city' || $s[3] === 'river',
                'card' => $s['card'] ?? null,
                'toll' => $s['toll'] ?? null,
            ];
        }

        return $stops;
    }

    /** @return array{i: int, id: string, lng: float, lat: float, land: string, kind: string, name: string, shelter: bool, card: ?string, toll: ?int} */
    public static function stop(int $i): array
    {
        return self::stops()[$i];
    }

    /**
     * A city's price for one unit. A good's price moves with what the class traded there (`$net` =
     * units bought minus units sold): 1 silver per `$step` units, kept between half its base price
     * (rounded up, at least 1) and double. Provisions and animals never move.
     */
    public static function price(string $city, string $item, int $net = 0, int $step = self::MARKET_STEP): ?int
    {
        $base = self::PRICES[$city][$item] ?? null;
        if ($base === null || ! in_array($item, self::GOODS, true)) {
            return $base;
        }
        $drift = ($net <=> 0) * intdiv(abs($net), max(1, $step));

        return max(max(1, (int) ceil($base / 2)), min($base * 2, $base + $drift));
    }

    /**
     * What a city pays for one good or provision: price - 1 (min 1), goods +1 at Urgench. null where it
     * is not traded. Reading: a good sells at the price its market has once this unit is sold (`$net - 1`),
     * so buying one and selling it straight back never makes silver, also where a step of the price
     * falls between the two (with Urgench's +1 that was a loop of free silver).
     */
    public static function sellPrice(string $city, string $item, int $net = 0, int $step = self::MARKET_STEP): ?int
    {
        $isGood = in_array($item, self::GOODS, true);
        $price = $isGood || $item === 'provisions' ? self::price($city, $item, $net - 1, $step) : null;

        return $price === null ? null : max(1, $price - 1) + ($isGood && $city === 'urgench' ? self::URGENCH_BONUS : 0);
    }

    /** Units per silver for a class of `$teams` (S43): max(MARKET_STEP, ceil(1.5 x teams)); 12 teams: 18. */
    public static function marketStep(int $teams): int
    {
        return max(self::MARKET_STEP, (int) ceil(1.5 * $teams));
    }

    /** The first city after a stop, null after Almaliq. */
    public static function nextCity(int $stop): ?int
    {
        foreach (self::stops() as $s) {
            if ($s['i'] > $stop && $s['kind'] === 'city') {
                return $s['i'];
            }
        }

        return null;
    }

    /**
     * Every order on offer as the front-ends and the teams get it: `from` and `to` are stop indexes.
     *
     * @return array<string, array{id: string, from: int, to: int, item: string, qty: int, reward: int, deposit: int}>
     */
    public static function orders(): array
    {
        $index = array_column(self::stops(), 'i', 'id');
        $orders = [];
        foreach (self::ORDERS as $id => [$from, $item, $qty, $to, $reward]) {
            $orders[$id] = ['id' => $id, 'from' => $index[$from], 'to' => $index[$to], 'item' => $item, 'qty' => $qty, 'reward' => $reward, 'deposit' => self::ORDER_DEPOSIT];
        }

        return $orders;
    }

    /** The cheapest animal a city's stable sells, null where it sells none (Almaliq). */
    public static function cheapestAnimal(string $city): ?int
    {
        $prices = array_filter(array_map(fn (string $kind): ?int => self::price($city, $kind), self::ANIMALS), fn (?int $p): bool => $p !== null);

        return $prices === [] ? null : min($prices);
    }

    /** What a city's stable pays for a team's animals: half its price, rounded down; 0 where it has none. */
    public static function animalSellPrice(string $city, string $kind): int
    {
        return intdiv(self::price($city, $kind) ?? 0, 2);
    }

    public static function capacity(string $kind): int
    {
        return self::CAPACITY[$kind] ?? 0;
    }

    public static function eats(string $land, string $kind): ?int
    {
        return self::EATS[$land][$kind] ?? null;
    }

    /** The board as the device page and the class board get it, once (not in every poll). */
    public static function config(): array
    {
        return [
            'stops' => self::stops(),
            'lands' => self::LANDS,
            'prices' => self::PRICES,
            'capacity' => self::CAPACITY,
            'eats' => self::EATS,
            'inn' => self::INN,
            'village' => self::VILLAGE,
            'caught' => self::CAUGHT,
            'start' => self::START,
            'max_health' => self::MAX_HEALTH,
            'max_teams' => self::MAX_TEAMS,
            'orders' => array_values(self::orders()),
        ];
    }
}
