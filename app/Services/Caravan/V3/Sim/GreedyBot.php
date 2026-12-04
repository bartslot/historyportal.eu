<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;
use LogicException;

/**
 * A sensible team: it heads for the nearest city without its seal, lays animals on its own way, buys what that way
 * needs (camels for desert, donkeys for mountains, a guard when the raiders are close), takes a fair 1-for-1 that
 * gives it what it needs, and travels only when that brings it closer or to a new town. Three flavours:
 * greedy (all of that), amulet (also buys the Amulet when a boat is ahead), loner (never trades with teams).
 */
final class GreedyBot implements CaravanBot
{
    /** Goods bought beyond the order's (or glass held in all), and the lowest price a bot sells a good for. */
    private const GOODS_EXTRA = 4;

    private const GOOD_SELL_MIN = 4;

    /** Glass is bought only with this many journeys left to carry it somewhere it pays. */
    private const GLASS_ROUNDS = 4;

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

    /** Take an answer that gives it a needed card; else offer spare for need; else the Amulet; else the market. */
    public function answer(array $game, string $flag, array $offer): ?array
    {
        $me = self::team($game, $flag);
        $shop = new ShoppingList($game, $me);
        $needs = $shop->needs();
        $spare = $shop->spare();
        $reply = ['decline', []];
        if ($this->trades) {
            $gives = array_intersect_key($offer['give'], $needs) !== [];
            $keeps = self::covers($spare, $offer['want']);
            if ($keeps && ($gives || array_sum($offer['give']) > array_sum($offer['want']))) {
                $reply = ['accept', []];
            } elseif (self::swapsForBonus($game, $me, $offer) && $keeps) {
                $reply = ['accept', []];
            } elseif ($gives && array_intersect_key($offer['want'], $needs) !== [] && ($kind = $shop->spareKind()) !== null) {
                $reply = ['counter', ['give' => [$kind => 1], 'want' => [array_key_first(array_intersect_key($offer['give'], $needs)) => 1]]];
            }
        }

        return ['respond', ['offer' => $offer['id'], 'answer' => $reply[0]] + $reply[1]];
    }

    /** Confirm a useful yes; else one offer; else the Amulet when a boat is ahead; else the market; then spare cards for silver; then Done. */
    private function trade(array $game, array $me): array
    {
        $shop = new ShoppingList($game, $me);
        $need = array_key_first($shop->needs());
        $offer = $game['offer'];
        if ($offer !== null && $offer['from'] === $me['flag'] && ($with = $this->confirmable($game, $me, $offer, $shop)) !== null) {
            return ['confirm', $with];
        }
        if (($goods = $this->goods($game, $me, $shop)) !== null) {
            return $goods;
        }
        $kind = $shop->spareKind();
        if ($this->trades && $need !== null && $kind !== null && $this->offeredOn !== $game['turn_seq']) {
            $this->offeredOn = $game['turn_seq'];
            // Two for one when the way stays closed without that card and it holds three of the spare kind.
            $n = $me['hand'][$need] === 0 && $shop->spare()[$kind] >= 3 ? 2 : 1;

            return ['offer', ['give' => [$kind => $n], 'want' => [$need => 1]]];
        }
        if ($this->trades && $this->offeredOn !== $game['turn_seq'] && ($swap = self::bonusSwap($game, $me, $shop)) !== null) {
            $this->offeredOn = $game['turn_seq'];

            return ['offer', $swap];
        }
        if ($this->buysAmulet && $game['amulet'] !== null && $game['amulet'] !== $me['flag'] && array_sum($me['hand']) >= 4 && $this->boatAhead($game, $me) && ! self::barredAsLeader($game, $me['flag'])) {
            return ['amulet', ['pay' => self::cheapest($me['hand'], CaravanBoard::AMULET_PRICE, $need)]];
        }
        $rate = CaravanBoard::city($me['city'])['rate'] ?? null;
        // A good rate is always worth it; a poor one only when the way ahead is closed without that card.
        $worth = $rate !== null && ($rate[0] <= $rate[1] || ($need !== null && $me['hand'][$need] === 0));
        if ($need !== null && $worth && ! $game['turn']['bought'] && array_sum($shop->spare()) >= $rate[0] && CaravanRules::supply($game)[$need] >= $rate[1]) {
            return ['market', ['give' => self::cheapest($me['hand'], $rate[0], $need, $shop->spare()), 'take' => [$need => $rate[1]]]];
        }

        $sale = $this->sale($game, $me, $shop);

        return $sale === [] ? ['done', []] : ['sell', ['cards' => $sale]];
    }

    /**
     * Goods: at the source of its order's good, buy what the order lacks (and up to GOODS_EXTRA more to sell on the way home), selling spare cards first
     * when the silver falls short; sell goods where they pay GOOD_SELL_MIN or more (all of them in the last round) but keep the order's; in Astrakhan
     * spend silver beyond the order's on glass while there is time to sell it.
     */
    private function goods(array $game, array $me, ShoppingList $shop): ?array
    {
        $price = CaravanBoard::GOOD_PRICE;
        $held = fn (string $good): int => array_sum(array_column(array_column($game['teams'], 'goods'), $good));
        $missing = OrderPlan::missing($game, $me);
        if ($missing > 0) {
            $good = $me['order']['good'];
            $room = CaravanBoard::GOOD_SUPPLY - $held($good);
            if ($room >= $missing && $me['silver'] >= $missing * $price) {
                $extra = min(self::GOODS_EXTRA, intdiv($me['silver'] - $missing * $price, $price), $room - $missing);

                return ['buy', ['good' => $good, 'n' => $missing + $extra]];
            }
            if ($room >= $missing && array_sum($shop->spare()) > 0 && (CaravanBoard::city($me['city'])['silver'] ?? null) !== null) {
                return ['sell', ['cards' => $shop->spare()]];
            }
        }
        $last = $game['round'] === CaravanBoard::roundsOf($game);
        $sell = [];
        foreach (CaravanBoard::GOODS as $good) {
            $n = $me['goods'][$good] - OrderPlan::keep($game, $me, $good);
            $at = CaravanBoard::goodPrice($me['city'], $good);
            if ($n > 0 && $at !== null && ($at >= self::GOOD_SELL_MIN || $last)) {
                $sell[$good] = $n;
            }
        }
        if ($sell !== []) {
            return ['sell', ['cards' => [], 'goods' => $sell]];
        }
        if ($me['city'] === CaravanBoard::START && OrderPlan::left($game) >= self::GLASS_ROUNDS) {
            $n = min(self::GOODS_EXTRA - $me['goods']['glass'], intdiv($me['silver'] - OrderPlan::reserve($game, $me), $price), CaravanBoard::GOOD_SUPPLY - $held('glass'));
            if ($n > 0) {
                return ['buy', ['good' => 'glass', 'n' => $n]];
            }
        }

        return null;
    }

    /**
     * Spare cards to sell for silver here (selling is not trading with teams: the loner does it too). At 2 or 3 silver a card all of it goes; at 1 only what is spare beyond
     * two; in the last round all of it, wherever a city pays.
     *
     * @return array<string, int>
     */
    private function sale(array $game, array $me, ShoppingList $shop): array
    {
        $price = CaravanBoard::city($me['city'])['silver'] ?? null;
        if ($price === null) {
            return [];
        }
        $spare = $shop->spare();
        $last = $game['round'] === CaravanBoard::roundsOf($game);
        $keep = $price === 1 && ! $last ? 2 : 0;
        $sell = [];
        for ($left = array_sum($spare) - $keep; $left > 0; $left--) {
            $kind = array_search(max($spare), $spare, true);
            $spare[$kind]--;
            $sell[$kind] = ($sell[$kind] ?? 0) + 1;
        }

        return $sell;
    }

    /** The confirm input for the first answer that gives it a needed card for spare ones (or, with `trade_pays`, any 1-for-1 swap of two kinds that earns its bonus); null when none does. */
    private function confirmable(array $game, array $me, array $offer, ShoppingList $shop): ?array
    {
        $needs = $shop->needs();
        foreach ($offer['answers'] as $with => $reply) {
            [$gives, $gets] = match ($reply['answer']) {
                'accept' => [$offer['give'], $offer['want']],
                'counter' => [$reply['want'], $reply['give']],
                default => [null, null],
            };
            $bonus = $gives !== null && self::swapsForBonus($game, $me, ['give' => $gives, 'want' => $gets]);
            if ($gives !== null && ($bonus || array_intersect_key($gets, $needs) !== []) && self::covers($shop->spare(), $gives)) {
                return ['with' => (string) $with, 'answer' => $reply['id']];
            }
        }

        return null;
    }

    /** `trade_pays`, bonus not yet drawn this round: a 1-for-1 offer or counter of two different kinds earns it. */
    private static function swapsForBonus(array $game, array $me, array $offer): bool
    {
        return ($game['options']['trade_pays'] ?? false)
            && ($me['bonus_round'] ?? 0) !== $game['round']
            && array_sum($offer['give']) === 1 && array_sum($offer['want']) === 1
            && array_intersect_key($offer['give'], $offer['want']) === [];
    }

    /** One spare card for a different kind it also has spare, or lacks; null when the bonus is out of reach. */
    private static function bonusSwap(array $game, array $me, ShoppingList $shop): ?array
    {
        $give = $shop->spareKind();
        if ($give === null || ! self::swapsForBonus($game, $me, ['give' => [$give => 1], 'want' => ['x' => 1]])) {
            return null;
        }
        $want = array_key_first(array_diff_key($shop->needs(), [$give => 1])) ?? array_key_first(array_diff_key($me['hand'], [$give => 1]));

        return ['give' => [$give => 1], 'want' => [$want => 1]];
    }

    /** The first free road of its way: the animal its list asks for, held or not (a lay costs no card); else one it holds. */
    private function lay(array $game, array $me): array
    {
        foreach ((new ShoppingList($game, $me))->roads as $road) {
            if (! $road['laid']) {
                return ['lay', ['road' => $road['id'], 'animal' => $road['animal']]];
            }
        }

        return ['done', []];
    }

    /** The journey that reaches a new town or comes closer to the nearest one, a boat first; else Done. */
    private function travel(array $game, array $me): array
    {
        $target = ShoppingList::target($me, $game);
        // With no Boat card in hand the river is shut to it: it measures the way on foot, so a river path counts.
        $toTarget = $target !== null ? CaravanBoard::distances($target, $me['hand']['boats'] >= CaravanBoard::BOAT_FARE) : [];
        $forced = OrderPlan::destination($game, $me) !== null;   // on the Khan's errand a new seal is no reason to turn aside
        $best = null;
        $bestScore = 0;
        foreach (CaravanBoard::edges($me['city']) as $edge) {
            if (! self::canTake($game, $me, $edge)) {
                continue;
            }
            $new = ! $forced && $edge['to'] !== CaravanBoard::START && ! CaravanBoard::isVillage($edge['to']) && ! in_array($edge['to'], $me['seals'], true);
            $closer = $target !== null ? $toTarget[$me['city']] - $toTarget[$edge['to']] : 0;
            // A camp is a stop (no seal, no market), so it comes last: every other journey scores above it.
            $score = ($new ? 10 : 0) + $closer + ($edge['boat'] !== null ? 1 : 0) - (CaravanBoard::isCamp($edge['to']) ? 0.5 : 0);
            if (($new || $closer > 0) && $score > $bestScore) {
                [$best, $bestScore] = [$edge, $score];
            }
        }

        return $best === null
            ? ['done', []]
            : ['move', ['city' => $best['to']] + ($best['boat'] !== null
                ? ['by' => 'boat']
                : ['by' => 'road'])];
    }

    /** Whether one of its next two journeys could be a boat. */
    private function boatAhead(array $game, array $me): bool
    {
        $target = ShoppingList::target($me, $game);
        if ($target === null) {
            return false;
        }
        $path = ShoppingList::path($me['city'], $target, $game['boats']);
        for ($k = 1; $k < min(count($path), 3); $k++) {
            if (CaravanBoard::boatBetween($path[$k - 1], $path[$k]) !== null) {
                return true;
            }
        }

        return false;
    }

    private static function canTake(array $game, array $me, array $edge): bool
    {
        if ($edge['boat'] !== null) {
            return ! isset($game['boats'][$edge['boat']]) && $me['hand']['boats'] >= CaravanBoard::BOAT_FARE;
        }
        if ($edge['path'] !== null) {
            return true;
        }
        $animal = $game['roads'][$edge['road']]['animal'] ?? null;

        return $animal !== null && $me['hand'][$animal] > 0;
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

    /** Whether `$hand` holds every card in `$cards`. */
    private static function covers(array $hand, array $cards): bool
    {
        foreach ($cards as $kind => $n) {
            if (($hand[$kind] ?? 0) < $n) {
                return false;
            }
        }

        return true;
    }

    /** `$n` cards to give, from the kinds it holds most of (`$from`, else the whole hand), the needed kind last. */
    private static function cheapest(array $hand, int $n, ?string $need, ?array $from = null): array
    {
        $from ??= $hand;
        $pay = [];
        for ($k = 0; $k < $n; $k++) {
            $kind = null;
            foreach ($from as $c => $count) {
                if ($c !== $need && $count > 0 && ($kind === null || $count > $from[$kind])) {
                    $kind = $c;
                }
            }
            $kind ??= $need;
            $from[$kind] = ($from[$kind] ?? 0) - 1;
            $pay[$kind] = ($pay[$kind] ?? 0) + 1;
        }

        return $pay;
    }

    /** With `amulet_not_leader` the team highest in score may not buy the Amulet (nobody leads while all are level). */
    private static function barredAsLeader(array $game, string $flag): bool
    {
        if (! ($game['options']['amulet_not_leader'] ?? false)) {
            return false;
        }
        $scores = array_column((new CaravanRules)->ranking($game['teams']), 'score', 'flag');

        return max($scores) > min($scores) && ($scores[$flag] ?? 0) === max($scores);
    }
}
