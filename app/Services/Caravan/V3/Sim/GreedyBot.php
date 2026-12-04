<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use LogicException;

/**
 * A sensible team: it heads for the nearest city without its seal, lays animals on its own way, buys what that way
 * needs (camels for desert, donkeys for mountains, a guard when the raiders are close), takes a fair 1-for-1 that
 * gives it what it needs, and travels only when that brings it closer or to a new town. Three flavours:
 * greedy (all of that), amulet (also buys the Amulet when a boat is ahead), loner (never trades with teams).
 */
final class GreedyBot implements CaravanBot
{
    /** The turn it last made an offer on: one offer a turn. */
    private int $offeredOn = -1;

    public function __construct(
        private readonly string $name,
        private readonly bool $buysAmulet,
        private readonly bool $trades,
    ) {}

    public function name(): string
    {
        return $this->name;
    }

    public function act(array $game, string $flag): ?array
    {
        $me = self::team($game, $flag);

        return match ($game['phase']) {
            'trade' => $this->trade($game, $me),
            'lay' => $this->lay($game, $me),
            'travel' => $this->travel($game, $me),
            default => null,
        };
    }

    public function answer(array $game, string $flag, array $offer): ?array
    {
        $me = self::team($game, $flag);
        $need = $this->need($game, $me);
        $useful = $need !== null && ($offer['give'][$need] ?? 0) > 0 && ! isset($offer['want'][$need]);
        $fair = array_sum($offer['want']) <= array_sum($offer['give']);
        $yes = $this->trades && $useful && $fair && self::holds($me['hand'], $offer['want']);

        return ['respond', ['offer' => $offer['id'], 'answer' => $yes ? 'accept' : 'decline']];
    }

    /** Confirm a yes; else the Amulet when a boat is ahead; else the market; else one offer; then Done. */
    private function trade(array $game, array $me): array
    {
        $offer = $game['offer'];
        if ($offer !== null && $offer['from'] === $me['flag']) {
            foreach ($offer['answers'] as $with => $reply) {
                if ($reply['answer'] === 'accept') {
                    return ['confirm', ['with' => (string) $with, 'answer' => $reply['id']]];
                }
            }
        }
        $need = $this->need($game, $me);
        if ($this->buysAmulet && $game['amulet'] !== $me['flag'] && array_sum($me['hand']) >= 4 && $this->boatAhead($me)) {
            return ['amulet', ['pay' => self::cheapest($me['hand'], CaravanBoard::AMULET_PRICE, $need)]];
        }
        $rate = CaravanBoard::city($me['city'])['rate'] ?? null;
        // A good rate is always worth it; a poor one only when the way ahead is closed without that card.
        $worth = $rate !== null && ($rate[0] <= $rate[1] || ($need !== null && $me['hand'][$need] === 0));
        if ($need !== null && $worth && ! $game['turn']['bought'] && self::spare($me['hand'], $need) >= $rate[0]) {
            return ['market', ['give' => self::cheapest($me['hand'], $rate[0], $need), 'take' => [$need => $rate[1]]]];
        }
        $kind = self::spareKind($me['hand'], $need);
        if ($this->trades && $need !== null && $kind !== null && $this->offeredOn !== $game['turn_seq']) {
            $this->offeredOn = $game['turn_seq'];

            return ['offer', ['give' => [$kind => 1], 'want' => [$need => 1]]];
        }

        return ['done', []];
    }

    /** An animal it holds cards of on the next free road of its way; else Pass. */
    private function lay(array $game, array $me): array
    {
        foreach ($this->roadsAhead($me, 3) as $road) {
            $animal = isset($game['roads'][$road['id']]) ? null : self::bestAnimal($me['hand'], $road['land']);
            if ($animal !== null) {
                return ['lay', ['road' => $road['id'], 'animal' => $animal]];
            }
        }

        return ['done', []];
    }

    /** The journey that reaches a new town or comes closer to the nearest one, a boat first; else Done. */
    private function travel(array $game, array $me): array
    {
        $target = $this->target($me);
        $toTarget = $target !== null ? CaravanBoard::distances($target) : [];
        $best = null;
        $bestScore = 0;
        foreach (CaravanBoard::edges($me['city']) as $edge) {
            if (! self::canTake($game, $me, $edge)) {
                continue;
            }
            $new = $edge['to'] !== CaravanBoard::START && ! CaravanBoard::isVillage($edge['to']) && ! in_array($edge['to'], $me['seals'], true);
            $closer = $target !== null ? $toTarget[$me['city']] - $toTarget[$edge['to']] : 0;
            $score = ($new ? 10 : 0) + $closer + ($edge['boat'] !== null ? 1 : 0);
            if (($new || $closer > 0) && $score > $bestScore) {
                [$best, $bestScore] = [$edge, $score];
            }
        }

        return $best === null
            ? ['done', []]
            : ['move', ['city' => $best['to'], 'by' => $best['boat'] !== null ? 'boat' : 'road']];
    }

    /** The card the next roads of its way call for and it lacks; null when it has what it needs. */
    private function need(array $game, array $me): ?string
    {
        $lands = array_column($this->roadsAhead($me, 3), 'land');
        if (in_array('desert', $lands, true) && $me['hand']['camels'] === 0) {
            return 'camels';
        }
        if (in_array('mountains', $lands, true) && $me['hand']['donkeys'] === 0) {
            return 'donkeys';
        }
        if ($game['raiders'] === CaravanBoard::RAIDER_STEPS - 1 && $me['hand']['guards'] === 0) {
            return 'guards';
        }
        // Short of animals: camels walk the most land.
        if (array_sum($me['hand']) - $me['hand']['guards'] < 3) {
            return 'camels';
        }

        return null;
    }

    /** The nearest city without its seal (ties: the order of CITIES). */
    private function target(array $me): ?string
    {
        $dist = CaravanBoard::distances($me['city']);
        $best = null;
        foreach (CaravanBoard::CITIES as $city) {
            $id = $city['id'];
            if ($id === CaravanBoard::START || CaravanBoard::isVillage($id) || $id === $me['city'] || in_array($id, $me['seals'], true)) {
                continue;
            }
            if ($best === null || $dist[$id] < $dist[$best]) {
                $best = $id;
            }
        }

        return $best;
    }

    /** @return list<array> the first `$n` land roads on its shortest way to the target */
    private function roadsAhead(array $me, int $n): array
    {
        $target = $this->target($me);
        if ($target === null) {
            return [];
        }
        $path = self::path($me['city'], $target);
        $roads = [];
        for ($k = 1; $k < count($path) && count($roads) < $n; $k++) {
            $roads[] = CaravanBoard::roadBetween($path[$k - 1], $path[$k]);
        }

        return array_values(array_filter($roads));
    }

    /** Whether one of its next two journeys could be a boat. */
    private function boatAhead(array $me): bool
    {
        $target = $this->target($me);
        if ($target === null) {
            return false;
        }
        $path = self::path($me['city'], $target);
        for ($k = 1; $k < min(count($path), 3); $k++) {
            if (CaravanBoard::boatBetween($path[$k - 1], $path[$k]) !== null) {
                return true;
            }
        }

        return false;
    }

    /** @return list<string> the towns on a shortest way, `$from` first */
    private static function path(string $from, string $to): array
    {
        $dist = CaravanBoard::distances($to);
        $path = [$from];
        while ($from !== $to) {
            foreach (CaravanBoard::edges($from) as $edge) {
                if ($dist[$edge['to']] === $dist[$from] - 1) {
                    $from = $edge['to'];

                    break;
                }
            }
            $path[] = $from;
        }

        return $path;
    }

    private static function canTake(array $game, array $me, array $edge): bool
    {
        if ($edge['boat'] !== null) {
            return ! isset($game['boats'][$edge['boat']]);
        }
        $animal = $game['roads'][$edge['road']]['animal'] ?? null;

        return $animal !== null && $me['hand'][$animal] > 0;
    }

    /** Of the animals that walk this land, the one it holds most cards of; null when it holds none. */
    private static function bestAnimal(array $hand, string $land): ?string
    {
        $best = null;
        foreach (CaravanBoard::LAND[$land] as $animal) {
            if ($hand[$animal] > 0 && ($best === null || $hand[$animal] > $hand[$best])) {
                $best = $animal;
            }
        }

        return $best;
    }

    private static function team(array $game, string $flag): array
    {
        foreach ($game['teams'] as $team) {
            if ($team['flag'] === $flag) {
                return $team;
            }
        }
        throw new LogicException("No team {$flag}.");
    }

    private static function holds(array $hand, array $cards): bool
    {
        foreach ($cards as $kind => $n) {
            if (($hand[$kind] ?? 0) < $n) {
                return false;
            }
        }

        return true;
    }

    /** Cards it can give away: all but the kind it needs. */
    private static function spare(array $hand, ?string $need): int
    {
        return array_sum($hand) - ($need !== null ? $hand[$need] : 0);
    }

    /** The animal it holds most of (two or more), never the kind it needs. */
    private static function spareKind(array $hand, ?string $need): ?string
    {
        $best = null;
        foreach ($hand as $kind => $n) {
            if ($kind !== $need && $kind !== 'guards' && $n >= 2 && ($best === null || $n > $hand[$best])) {
                $best = $kind;
            }
        }

        return $best;
    }

    /** `$n` cards to give, from the kinds it holds most of, the needed kind last. Callers check it holds `$n`. */
    private static function cheapest(array $hand, int $n, ?string $need): array
    {
        $pay = [];
        for ($k = 0; $k < $n; $k++) {
            $kind = null;
            foreach ($hand as $c => $count) {
                if ($c !== $need && $count > 0 && ($kind === null || $count > $hand[$kind])) {
                    $kind = $c;
                }
            }
            $kind ??= $need;
            $hand[$kind]--;
            $pay[$kind] = ($pay[$kind] ?? 0) + 1;
        }

        return $pay;
    }
}
