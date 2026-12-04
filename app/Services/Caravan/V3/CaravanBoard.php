<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3;

/**
 * The caravan board, v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md, M): an adapted,
 * compact board on the Silk Road of the 1340s: fifteen cities and thirteen villages between them, thirty-eight roads
 * that each cross one kind of land, eight boats between cities, a market rate and a silver price per city, and every number of the game.
 * Not the real map: Bart, 2026-12-04, "it's not very important to make the map super realistic ... I want to make it
 * more compact and more routes in between. Some routes sea and rivers are faster, you go further." and "You can add
 * villages in between cities." So a boat skips the villages a land way would pass. Pure data. Every number is a draft
 * the bots tune (php artisan caravan:simulate); this file is their one home.
 */
final class CaravanBoard
{
    public const ANIMALS = ['camels', 'horses', 'donkeys'];

    /** What a hand holds. The one Amulet card in the stack is never kept: drawing it hands the team the Amulet. */
    public const CARDS = ['camels', 'horses', 'donkeys', 'guards', 'boats'];

    /** The kinds a team can breed with `families`: the animals, and boats (Bart, 2026-12-04: "a boat is also transportation. that could be the next animal"). */
    public const BREEDS = ['camels', 'horses', 'donkeys', 'boats'];

    /** The stack, new and shuffled every round (T3). */
    public const STACK = ['camels' => 11, 'horses' => 11, 'donkeys' => 9, 'guards' => 8, 'boats' => 9, 'amulet' => 1];

    public const START = 'astrakhan';

    /** Trade goods (docs/superpowers/specs/2026-12-04-caravan-v3-goods-orders-catchup-design.md, G): not cards, never dealt, held apart from the hand. */
    public const GOODS = ['glass', 'silk', 'spices'];

    /**
     * Where each good is bought (Bart, 2026-12-04: "real trade goods ... like silk or venetian glass"). Bukhara sells
     * silk too (Bart, 2026-12-04, "Yes, set defaults"): 4 journeys out, so a silk order fits in 10 rounds.
     */
    public const GOOD_SOURCES = ['glass' => ['astrakhan'], 'silk' => ['kashgar', 'samarkand', 'bukhara'], 'spices' => ['tabriz', 'merv']];

    /** Silver a good costs at its source, and how many of each good a table holds in all. Drafts the bots tune. */
    public const GOOD_PRICE = 2;

    public const GOOD_SUPPLY = 8;

    /** Silver each team starts with, so it can buy glass in round 1. A draft. */
    public const START_SILVER = 4;

    /**
     * The Khan's orders (spec O): a deck of 8, one dealt to each team at the start. "The Khan in Astrakhan has ordered 3 silk": bring them home
     * to Astrakhan for ORDER_REWARD silver a good (Bart, 2026-12-04: "A king has ordered Y and awaits your return in Astrakhan"). Drafts.
     */
    public const ORDERS = [
        ['good' => 'silk', 'n' => 2], ['good' => 'silk', 'n' => 2], ['good' => 'silk', 'n' => 3], ['good' => 'silk', 'n' => 3],
        ['good' => 'spices', 'n' => 3], ['good' => 'spices', 'n' => 3], ['good' => 'spices', 'n' => 4], ['good' => 'spices', 'n' => 4],
    ];

    public const ORDER_REWARD = ['silk' => 10, 'spices' => 6];

    /** What a good sells for by the fewest journeys from its nearest source: [up to this many journeys, silver]. A draft. */
    public const GOOD_BANDS = [[2, 2], [4, 4], [PHP_INT_MAX, 6]];

    public const HAND = 6;

    /**
     * Rounds a table plays unless it sets `rounds` (2 to 16). Bart, 2026-12-04, "moving cost 1 round": a team makes
     * one journey a round, so a game needs more rounds than the four it had; 10 lets a silk order out and back
     * (Bart: "Yes, set defaults"; bots: about 17 minutes a game).
     */
    public const ROUNDS = 10;

    /** The range a table may set `rounds` and `hand` to. */
    public const TUNING = ['rounds' => [2, 16], 'hand' => [1, 10]];

    /** The names of a round's steps after the draw; their order is steps(). */
    public const STEPS = ['trade', 'lay', 'travel'];

    /** Laps of the lay step: one (Bart, 2026-12-04, "Yes, set defaults"): with one journey a round a second lap was all passes. */
    public const LAY_LAPS = 1;

    /** Seconds per turn (T4); trade is online Catan's "Very Fast" turn. */
    public const SECONDS = ['trade' => 30, 'lay' => 15, 'travel' => 30];

    public const MAX_TEAMS = 5;

    /** A team not seen for this long has its turns passed (T5). */
    public const AWAY_SECONDS = 30;

    public const RAIDER_STEPS = 3;

    public const RAID_LOSS = 4;

    public const RAID_LOSS_HORSES = 2;

    public const AMULET_PRICE = 2;

    /** A seal is worth this many points of score; a silver coin is worth one (Bart, 2026-12-04: silver counts next to seals). A draft the bots tune. */
    public const SEAL_POINTS = 3;

    /** A boat costs one Boat card, and only a Boat card (Bart, 2026-12-04: "boats do need a card. you pay for transport"; "Only a Boat card"). */
    public const BOAT_FARE = 1;

    /**
     * The game's rules: the trade options a table plays with unless it says otherwise. Both were on (Bart, 2026-12-04,
     * "Yes, make default"); families went off once cards were kept (Bart, 2026-12-04: "we should turn families off"):
     * two teams breed camels, the first one dealt drains them, and camels are the only way to the far east.
     */
    public const OPTIONS = [
        'families' => false, 'trade_pays' => true,
        // To bot-test, all off (docs/superpowers/specs/2026-12-04-caravan-v3-goods-orders-catchup-design.md, J3 and C): the round is lay, trade, travel;
        // the lowest in score starts; the lowest draw a card more; raiders strike the leader; the leader cannot buy the Amulet.
        'lay_first' => false, 'catchup_order' => false, 'catchup_draw' => false, 'raiders_leader' => false, 'amulet_not_leader' => false,
    ];

    /** Which animals walk which land (M2). */
    public const LAND = [
        'steppe' => ['camels', 'horses', 'donkeys'],
        'desert' => ['camels'],
        'mountains' => ['donkeys'],
    ];

    /**
     * M1 + M5. Fifteen cities and thirteen villages on one list (`village`). `rate`: the market's [give, take], by the
     * fewest journeys from Astrakhan, boats counted (BoardTest checks it); the start city and every village have none.
     * `silver`: what one card sells for in that city (Bart, 2026-12-04: "close to home 1 card for 1 silver. 1 card for 2 silver.. Far east 1 for 3"):
     * 1 within two journeys of Astrakhan, 2 within four, 3 beyond; a village buys nothing (BoardTest checks it).
     * `x`, `y`: board units on a 1260 x 900 board. `label`: the side of its icon the board writes the name on.
     * A village is a stop on the way: no seal, no market.
     */
    public const CITIES = [
        ['id' => 'astrakhan', 'name' => 'Astrakhan', 'x' => 290, 'y' => 110, 'label' => 'below', 'village' => false, 'rate' => null, 'silver' => 1],
        ['id' => 'saraichuk', 'name' => 'Saraichuk', 'x' => 530, 'y' => 80, 'label' => 'below', 'village' => false, 'rate' => [3, 1], 'silver' => 1],
        ['id' => 'derbent', 'name' => 'Derbent', 'x' => 200, 'y' => 330, 'label' => 'below', 'village' => false, 'rate' => [3, 1], 'silver' => 1],
        ['id' => 'baku', 'name' => 'Baku', 'x' => 235, 'y' => 500, 'label' => 'below', 'village' => false, 'rate' => [2, 1], 'silver' => 1],
        ['id' => 'tabriz', 'name' => 'Tabriz', 'x' => 70, 'y' => 600, 'label' => 'below', 'village' => false, 'rate' => [2, 1], 'silver' => 2],
        ['id' => 'mangyshlak', 'name' => 'Mangyshlak', 'x' => 470, 'y' => 300, 'label' => 'below', 'village' => false, 'rate' => [3, 1], 'silver' => 1],
        ['id' => 'astarabad', 'name' => 'Astarabad', 'x' => 450, 'y' => 725, 'label' => 'below', 'village' => false, 'rate' => [2, 1], 'silver' => 2],
        ['id' => 'urgench', 'name' => 'Urgench', 'x' => 680, 'y' => 440, 'label' => 'below', 'village' => false, 'rate' => [2, 1], 'silver' => 2],
        ['id' => 'jend', 'name' => 'Jend', 'x' => 820, 'y' => 195, 'label' => 'below', 'village' => false, 'rate' => [2, 1], 'silver' => 2],
        ['id' => 'otrar', 'name' => 'Otrar', 'x' => 990, 'y' => 280, 'label' => 'below', 'village' => false, 'rate' => [1, 2], 'silver' => 3],
        ['id' => 'merv', 'name' => 'Merv', 'x' => 650, 'y' => 700, 'label' => 'below', 'village' => false, 'rate' => [1, 2], 'silver' => 3],
        ['id' => 'bukhara', 'name' => 'Bukhara', 'x' => 850, 'y' => 565, 'label' => 'below', 'village' => false, 'rate' => [1, 1], 'silver' => 2],
        ['id' => 'samarkand', 'name' => 'Samarkand', 'x' => 985, 'y' => 615, 'label' => 'below', 'village' => false, 'rate' => [1, 2], 'silver' => 3],
        ['id' => 'chach', 'name' => 'Chach', 'x' => 1080, 'y' => 385, 'label' => 'below', 'village' => false, 'rate' => [1, 1], 'silver' => 2],
        ['id' => 'kashgar', 'name' => 'Kashgar', 'x' => 1190, 'y' => 575, 'label' => 'below', 'village' => false, 'rate' => [1, 2], 'silver' => 3],
        ['id' => 'terek', 'name' => 'Terek ford', 'x' => 215, 'y' => 210, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'shamakhi', 'name' => 'Shamakhi', 'x' => 120, 'y' => 430, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'gilan', 'name' => 'Gilan', 'x' => 255, 'y' => 690, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'emba', 'name' => 'Emba well', 'x' => 525, 'y' => 195, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'ustyurt', 'name' => 'Ustyurt', 'x' => 585, 'y' => 330, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'irgiz', 'name' => 'Irgiz', 'x' => 690, 'y' => 115, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'kyzylkum', 'name' => 'Kyzylkum well', 'x' => 835, 'y' => 385, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'sauran', 'name' => 'Sauran', 'x' => 920, 'y' => 205, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'dehistan', 'name' => 'Dehistan', 'x' => 560, 'y' => 600, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'amul', 'name' => 'Amul', 'x' => 765, 'y' => 640, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'jizzakh', 'name' => 'Jizzakh', 'x' => 1030, 'y' => 490, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'osh', 'name' => 'Osh', 'x' => 1135, 'y' => 470, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'naryn', 'name' => 'Naryn', 'x' => 1185, 'y' => 330, 'label' => 'above', 'village' => true, 'rate' => null, 'silver' => null],
        ['id' => 'syr-camp', 'name' => 'Syr Darya camp', 'x' => 950, 'y' => 290, 'label' => 'above', 'village' => true, 'camp' => true, 'rate' => null, 'silver' => null],
        ['id' => 'amu-camp', 'name' => 'Amu Darya camp', 'x' => 765, 'y' => 500, 'label' => 'above', 'village' => true, 'camp' => true, 'rate' => null, 'silver' => null],
    ];

    /** M3: `id` is "a-b". Desert roads need camels, mountain roads donkeys. */
    public const ROADS = [
        ['id' => 'astrakhan-saraichuk', 'a' => 'astrakhan', 'b' => 'saraichuk', 'land' => 'steppe'],
        ['id' => 'derbent-baku', 'a' => 'derbent', 'b' => 'baku', 'land' => 'steppe'],
        ['id' => 'bukhara-samarkand', 'a' => 'bukhara', 'b' => 'samarkand', 'land' => 'steppe'],
        ['id' => 'otrar-chach', 'a' => 'otrar', 'b' => 'chach', 'land' => 'steppe'],
        ['id' => 'astrakhan-terek', 'a' => 'astrakhan', 'b' => 'terek', 'land' => 'steppe'],
        ['id' => 'terek-derbent', 'a' => 'terek', 'b' => 'derbent', 'land' => 'steppe'],
        ['id' => 'derbent-shamakhi', 'a' => 'derbent', 'b' => 'shamakhi', 'land' => 'mountains'],
        ['id' => 'baku-shamakhi', 'a' => 'baku', 'b' => 'shamakhi', 'land' => 'steppe'],
        ['id' => 'shamakhi-tabriz', 'a' => 'shamakhi', 'b' => 'tabriz', 'land' => 'mountains'],
        ['id' => 'tabriz-gilan', 'a' => 'tabriz', 'b' => 'gilan', 'land' => 'mountains'],
        ['id' => 'gilan-baku', 'a' => 'gilan', 'b' => 'baku', 'land' => 'steppe'],
        ['id' => 'gilan-astarabad', 'a' => 'gilan', 'b' => 'astarabad', 'land' => 'steppe'],
        ['id' => 'saraichuk-emba', 'a' => 'saraichuk', 'b' => 'emba', 'land' => 'steppe'],
        ['id' => 'emba-mangyshlak', 'a' => 'emba', 'b' => 'mangyshlak', 'land' => 'desert'],
        ['id' => 'mangyshlak-ustyurt', 'a' => 'mangyshlak', 'b' => 'ustyurt', 'land' => 'desert'],
        ['id' => 'saraichuk-ustyurt', 'a' => 'saraichuk', 'b' => 'ustyurt', 'land' => 'desert'],
        ['id' => 'ustyurt-urgench', 'a' => 'ustyurt', 'b' => 'urgench', 'land' => 'desert'],
        ['id' => 'saraichuk-irgiz', 'a' => 'saraichuk', 'b' => 'irgiz', 'land' => 'steppe'],
        ['id' => 'irgiz-jend', 'a' => 'irgiz', 'b' => 'jend', 'land' => 'steppe'],
        ['id' => 'urgench-kyzylkum', 'a' => 'urgench', 'b' => 'kyzylkum', 'land' => 'desert'],
        ['id' => 'jend-kyzylkum', 'a' => 'jend', 'b' => 'kyzylkum', 'land' => 'desert'],
        ['id' => 'kyzylkum-otrar', 'a' => 'kyzylkum', 'b' => 'otrar', 'land' => 'desert'],
        ['id' => 'kyzylkum-bukhara', 'a' => 'kyzylkum', 'b' => 'bukhara', 'land' => 'desert'],
        ['id' => 'jend-sauran', 'a' => 'jend', 'b' => 'sauran', 'land' => 'steppe'],
        ['id' => 'sauran-otrar', 'a' => 'sauran', 'b' => 'otrar', 'land' => 'steppe'],
        ['id' => 'astarabad-dehistan', 'a' => 'astarabad', 'b' => 'dehistan', 'land' => 'desert'],
        ['id' => 'dehistan-urgench', 'a' => 'dehistan', 'b' => 'urgench', 'land' => 'desert'],
        ['id' => 'dehistan-merv', 'a' => 'dehistan', 'b' => 'merv', 'land' => 'steppe'],
        ['id' => 'merv-amul', 'a' => 'merv', 'b' => 'amul', 'land' => 'desert'],
        ['id' => 'amul-bukhara', 'a' => 'amul', 'b' => 'bukhara', 'land' => 'steppe'],
        ['id' => 'amul-urgench', 'a' => 'amul', 'b' => 'urgench', 'land' => 'desert'],
        ['id' => 'samarkand-jizzakh', 'a' => 'samarkand', 'b' => 'jizzakh', 'land' => 'steppe'],
        ['id' => 'jizzakh-chach', 'a' => 'jizzakh', 'b' => 'chach', 'land' => 'steppe'],
        ['id' => 'chach-osh', 'a' => 'chach', 'b' => 'osh', 'land' => 'mountains'],
        ['id' => 'samarkand-osh', 'a' => 'samarkand', 'b' => 'osh', 'land' => 'mountains'],
        ['id' => 'osh-kashgar', 'a' => 'osh', 'b' => 'kashgar', 'land' => 'mountains'],
        ['id' => 'chach-naryn', 'a' => 'chach', 'b' => 'naryn', 'land' => 'mountains'],
        ['id' => 'naryn-kashgar', 'a' => 'naryn', 'b' => 'kashgar', 'land' => 'mountains'],
    ];

    /** M4: city to city, over water; free, one team a round. No land road need run beside one. */
    public const BOATS = [
        ['id' => 'astrakhan-derbent', 'a' => 'astrakhan', 'b' => 'derbent', 'water' => 'Caspian'],
        ['id' => 'derbent-baku', 'a' => 'derbent', 'b' => 'baku', 'water' => 'Caspian'],
        ['id' => 'astrakhan-mangyshlak', 'a' => 'astrakhan', 'b' => 'mangyshlak', 'water' => 'Caspian'],
        ['id' => 'baku-mangyshlak', 'a' => 'baku', 'b' => 'mangyshlak', 'water' => 'Caspian'],
        ['id' => 'baku-astarabad', 'a' => 'baku', 'b' => 'astarabad', 'water' => 'Caspian'],
        ['id' => 'urgench-jend', 'a' => 'urgench', 'b' => 'jend', 'water' => 'Aral Sea'],
        ['id' => 'jend-chach', 'a' => 'jend', 'b' => 'chach', 'water' => 'Syr Darya'],
        ['id' => 'urgench-bukhara', 'a' => 'urgench', 'b' => 'bukhara', 'water' => 'Amu Darya'],
    ];

    /**
     * Bart, 2026-12-04: "along a river, there's also a path, but the path takes 1 extra round. the river takes a boat card
     * and is faster". A walking way beside each river boat, two legs with a camp halfway. A leg costs nothing (no card, no
     * animal, no die) and walking into the camp ends the team's travel turn. Nothing is laid on a path.
     */
    public const PATHS = [
        ['id' => 'jend-syr-camp', 'a' => 'jend', 'b' => 'syr-camp', 'river' => 'Syr Darya'],
        ['id' => 'syr-camp-chach', 'a' => 'syr-camp', 'b' => 'chach', 'river' => 'Syr Darya'],
        ['id' => 'urgench-amu-camp', 'a' => 'urgench', 'b' => 'amu-camp', 'river' => 'Amu Darya'],
        ['id' => 'amu-camp-bukhara', 'a' => 'amu-camp', 'b' => 'bukhara', 'river' => 'Amu Darya'],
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

    /** The river path between two towns, either way round. */
    public static function pathBetween(string $a, string $b): ?array
    {
        return self::between(self::PATHS, $a, $b);
    }

    /** A camp halfway along a path: a village where the travel turn ends. */
    public static function isCamp(string $id): bool
    {
        return (self::city($id)['camp'] ?? false) === true;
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

    public static function isVillage(string $id): bool
    {
        return (self::city($id)['village'] ?? false) === true;
    }

    public static function fits(string $animal, string $land): bool
    {
        return in_array($animal, self::LAND[$land] ?? [], true);
    }

    /**
     * Every journey out of a town, by road, by boat or along a river path.
     *
     * @return list<array{to: string, road: ?string, boat: ?string, path: ?string, land: ?string}>
     */
    public static function edges(string $city): array
    {
        $out = [];
        foreach (self::ROADS as $road) {
            if (in_array($city, [$road['a'], $road['b']], true)) {
                $out[] = ['to' => $road['a'] === $city ? $road['b'] : $road['a'], 'road' => $road['id'], 'boat' => null, 'path' => null, 'land' => $road['land']];
            }
        }
        foreach (self::BOATS as $boat) {
            if (in_array($city, [$boat['a'], $boat['b']], true)) {
                $out[] = ['to' => $boat['a'] === $city ? $boat['b'] : $boat['a'], 'road' => null, 'boat' => $boat['id'], 'path' => null, 'land' => null];
            }
        }
        foreach (self::PATHS as $path) {
            if (in_array($city, [$path['a'], $path['b']], true)) {
                $out[] = ['to' => $path['a'] === $city ? $path['b'] : $path['a'], 'road' => null, 'boat' => null, 'path' => $path['id'], 'land' => null];
            }
        }

        return $out;
    }

    /**
     * The fewest journeys from a town to every town, boats left out when `$byBoat` is false (breadth first; the map never changes, so each answer is kept).
     *
     * @return array<string, int>
     */
    public static function distances(string $from, bool $byBoat = true): array
    {
        static $memo = [];
        $key = $from.($byBoat ? '' : '|walking');
        if (isset($memo[$key])) {
            return $memo[$key];
        }
        $dist = [$from => 0];
        $queue = [$from];
        while ($queue !== []) {
            $town = array_shift($queue);
            foreach (self::edges($town) as $edge) {
                if (! $byBoat && $edge['boat'] !== null) {
                    continue;
                }
                if (! isset($dist[$edge['to']])) {
                    $dist[$edge['to']] = $dist[$town] + 1;
                    $queue[] = $edge['to'];
                }
            }
        }

        return $memo[$key] = $dist;
    }

    /**
     * What one good sells for in a city: by the fewest journeys (boats counted) from the city to the good's nearest source, GOOD_BANDS;
     * null in a village or camp, which buy nothing. Worked out once per city and good.
     */
    public static function goodPrice(string $city, string $good): ?int
    {
        static $memo = [];
        $key = "{$city}|{$good}";
        if (array_key_exists($key, $memo)) {
            return $memo[$key];
        }
        $memo[$key] = null;
        if (self::city($city) !== null && ! self::isVillage($city)) {
            $near = min(array_map(fn (string $source): int => self::distances($source)[$city], self::GOOD_SOURCES[$good]));
            foreach (self::GOOD_BANDS as [$journeys, $silver]) {
                if ($near <= $journeys) {
                    $memo[$key] = $silver;

                    break;
                }
            }
        }

        return $memo[$key];
    }

    /** @return array<string, array<string, int>> city => good => silver, the cities only */
    public static function goodPrices(): array
    {
        $out = [];
        foreach (self::CITIES as $city) {
            if (! $city['village']) {
                foreach (self::GOODS as $good) {
                    $out[$city['id']][$good] = self::goodPrice($city['id'], $good);
                }
            }
        }

        return $out;
    }

    /** A round's steps after the draw, in this table's order: trade, lay, travel; with `lay_first` lay, trade, travel. @return list<string> */
    public static function steps(array $game): array
    {
        return ($game['options']['lay_first'] ?? false) ? ['lay', 'trade', 'travel'] : ['trade', 'lay', 'travel'];
    }

    /** The rounds this table plays (its tuning, else the default). */
    public static function roundsOf(array $game): int
    {
        return $game['tuning']['rounds'] ?? self::ROUNDS;
    }

    /** The cards a team is dealt a round at this table (its tuning, else the default). */
    public static function handOf(array $game): int
    {
        return $game['tuning']['hand'] ?? self::HAND;
    }

    /** The board as a screen gets it, once (not in every poll). */
    public static function config(): array
    {
        return [
            'cities' => self::CITIES, 'roads' => self::ROADS, 'boats' => self::BOATS, 'paths' => self::PATHS, 'land' => self::LAND,
            'animals' => self::ANIMALS, 'breeds' => self::BREEDS, 'cards' => self::CARDS, 'rounds' => self::ROUNDS, 'start' => self::START,
            'seconds' => self::SECONDS, 'amulet_price' => self::AMULET_PRICE, 'boat_fare' => self::BOAT_FARE, 'seal_points' => self::SEAL_POINTS,
            'goods' => self::GOODS, 'good_sources' => self::GOOD_SOURCES, 'good_prices' => self::goodPrices(), 'good_price' => self::GOOD_PRICE, 'good_supply' => self::GOOD_SUPPLY,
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
