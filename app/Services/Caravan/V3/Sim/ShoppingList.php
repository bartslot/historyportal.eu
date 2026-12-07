<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;

/**
 * What one team's way asks of its hand. The way is the shortest one (journeys, boats counted) to the city worth
 * the most per journey (seal and silver). The list is a card per land road for the first few roads: the animal already laid on it, else
 * camels for desert, donkeys for mountains, and on empty steppe the animal the hand holds most of; plus a guard when
 * the raiders are one step from a raid. Needs are the list minus the hand; spare is the hand minus the list.
 */
final class ShoppingList
{
    /** Land roads of the way the list looks at. */
    public const ROADS = 3;

    /** Cards a team expects to sell in a city it reaches. */
    private const SELL_GUESS = 2;

    /** @var list<array{id: string, animal: string, laid: bool}> the first land roads of the way, the animal each one asks for */
    public readonly array $roads;

    /** @var array<string, int> kind => cards the way asks for */
    public readonly array $list;

    private readonly array $hand;

    public function __construct(array $game, array $me)
    {
        $this->hand = $me['hand'];
        $roads = [];
        foreach (self::ahead($game, $me) as $road) {
            $laid = $game['roads'][$road['id']]['animal'] ?? null;
            $roads[] = ['id' => $road['id'], 'animal' => $laid ?? $this->animalFor($road['land']), 'laid' => $laid !== null];
        }
        $this->roads = $roads;
        $list = [];
        foreach ($roads as $road) {
            $list[$road['animal']] = ($list[$road['animal']] ?? 0) + 1;
        }
        $boats = self::boatLegs($game, $me);
        if ($boats > 0) {
            $list['boats'] = $boats * CaravanBoard::BOAT_FARE;
        }
        if ($game['raiders'] === CaravanBoard::RAIDER_STEPS - 1) {
            $list['guards'] = 1;
        }
        $this->list = $list;
    }

    /** @return array<string, int> kind => cards it lacks */
    public function needs(): array
    {
        return self::above($this->list, $this->hand);
    }

    /** @return array<string, int> kind => cards it can give away */
    public function spare(): array
    {
        return self::above($this->hand, $this->list);
    }

    /** The spare kind it holds most of (animals before guards on a tie); null when nothing is spare. */
    public function spareKind(): ?string
    {
        $spare = $this->spare();
        arsort($spare);   // stable: a tie keeps the order of the hand, animals before guards

        return array_key_first($spare);
    }

    /**
     * The city worth the most per journey: (SEAL_POINTS if no seal there yet) + silver x SELL_GUESS, over the journeys
     * from here (`$game` given: the order's way first). Ties: fewer journeys, then the order of CITIES. Villages, the start and its own city are never targets.
     */
    public static function target(array $me, ?array $game = null): ?string
    {
        // The Khan's order, while it still fits the rounds left, is the way (Astrakhan is no target of its own).
        if ($game !== null && ($stop = OrderPlan::destination($game, $me)) !== null) {
            return $stop;
        }
        $dist = CaravanBoard::distances($me['city']);
        $best = null;
        $bestScore = 0.0;
        foreach (CaravanBoard::CITIES as $city) {
            $id = $city['id'];
            if ($id === CaravanBoard::START || $city['village'] || $id === $me['city']) {
                continue;
            }
            $value = (in_array($id, $me['seals'], true) ? 0 : CaravanBoard::SEAL_POINTS) + $city['silver'] * self::SELL_GUESS;
            $score = $value / $dist[$id];
            if ($best === null || $score > $bestScore || ($score === $bestScore && $dist[$id] < $dist[$best])) {
                $best = $id;
                $bestScore = $score;
            }
        }

        return $best;
    }

    /** @return list<string> the towns on a shortest way, `$from` first; a boat nobody took is preferred (it costs no card) */
    public static function path(string $from, string $to, array $boatsTaken = []): array
    {
        $dist = CaravanBoard::distances($to);
        $path = [$from];
        while ($from !== $to) {
            $next = null;
            foreach (CaravanBoard::edges($from) as $edge) {
                if ($dist[$edge['to']] !== $dist[$from] - 1) {
                    continue;
                }
                $free = $edge['boat'] !== null && ! isset($boatsTaken[$edge['boat']]);
                if ($next === null || ($free && ! $next['free'])) {
                    $next = ['to' => $edge['to'], 'free' => $free];
                }
            }
            $from = $next['to'];
            $path[] = $from;
        }

        return $path;
    }

    /** Free boat legs among the first ROADS journeys of its way: each one asks for a Boat card. */
    private static function boatLegs(array $game, array $me): int
    {
        $target = self::target($me, $game);
        if ($target === null) {
            return 0;
        }
        $path = self::path($me['city'], $target, $game['boats']);
        $legs = 0;
        for ($k = 1; $k < min(count($path), self::ROADS + 1); $k++) {
            $between = CaravanBoard::boatBetween($path[$k - 1], $path[$k]);
            $legs += $between !== null && ! isset($game['boats'][$between['id']]) ? 1 : 0;
        }

        return $legs;
    }

    /** @return list<array> the first land roads of its way (a boat is no road) */
    private static function ahead(array $game, array $me): array
    {
        $target = self::target($me, $game);
        if ($target === null) {
            return [];
        }
        $path = self::path($me['city'], $target, $game['boats']);
        $roads = [];
        for ($k = 1; $k < count($path) && count($roads) < self::ROADS; $k++) {
            $between = CaravanBoard::boatBetween($path[$k - 1], $path[$k]);
            $free = $between !== null && ! isset($game['boats'][$between['id']]);
            if (! $free && ($road = CaravanBoard::roadBetween($path[$k - 1], $path[$k])) !== null) {
                $roads[] = $road;
            }
        }

        return $roads;
    }

    /** Camels for desert, donkeys for mountains; on steppe the animal it holds most of (camels when none). */
    private function animalFor(string $land): string
    {
        $animals = CaravanBoard::LAND[$land];
        if (count($animals) === 1) {
            return $animals[0];
        }
        $best = $animals[0];
        foreach ($animals as $animal) {
            if ($this->hand[$animal] > $this->hand[$best]) {
                $best = $animal;
            }
        }

        return $best;
    }

    /** @return array<string, int> `$a` minus `$b`, the kinds left above zero */
    private static function above(array $a, array $b): array
    {
        $out = [];
        foreach ($a as $kind => $n) {
            if ($n - ($b[$kind] ?? 0) > 0) {
                $out[$kind] = $n - ($b[$kind] ?? 0);
            }
        }

        return $out;
    }
}
