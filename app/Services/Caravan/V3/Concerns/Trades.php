<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Concerns;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanBoard;

/**
 * CaravanRules' trade step (spec R4 to R6). Catan trading: only the team on turn offers, to the whole table; the
 * others accept, decline or counter; the team on turn picks one answer. Teams not on turn never trade with each
 * other: no action lets them. Cards are kind => count.
 */
trait Trades
{
    /** R4: a new offer replaces the open one; it must give and want something, and give only cards the team holds. */
    private function offer(array $game, int $i, array $give, array $want): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        if ($give === [] || $want === []) {
            throw new CaravanRefused('empty');
        }
        $this->mustHold($game['teams'][$i]['hand'], $give);
        $this->mustBeCards($want);
        $game['offer_seq']++;
        $game['offer'] = ['id' => $game['offer_seq'], 'from' => $game['teams'][$i]['flag'], 'give' => $give, 'want' => $want, 'answers' => []];

        return $game;
    }

    /** R4: another team answers the open offer: accept (it must hold what is wanted), decline, or counter (its own give and want). */
    private function respond(array $game, int $i, int $offerId, string $answer, array $give, array $want): array
    {
        if ($game['phase'] !== 'trade') {
            throw new CaravanRefused('wrong_phase');
        }
        $offer = $game['offer'] ?? throw new CaravanRefused('no_offer');
        $flag = $game['teams'][$i]['flag'];
        if ($offer['from'] === $flag) {
            throw new CaravanRefused('own_offer');
        }
        if ($offer['id'] !== $offerId) {
            throw new CaravanRefused('stale_offer');
        }
        if (! in_array($answer, ['accept', 'decline', 'counter'], true)) {
            throw new CaravanRefused('bad_answer');
        }
        if ($answer === 'accept') {
            $this->mustHold($game['teams'][$i]['hand'], $offer['want']);
        }
        if ($answer === 'counter') {
            if ($give === [] || $want === []) {
                throw new CaravanRefused('empty');
            }
            $this->mustHold($game['teams'][$i]['hand'], $give);
            $this->mustBeCards($want);
        }
        $game['offer_seq']++;
        $reply = ['id' => $game['offer_seq'], 'answer' => $answer];
        $game['offer']['answers'][$flag] = $answer === 'counter' ? $reply + ['give' => $give, 'want' => $want] : $reply;

        return $game;
    }

    /** R4: the team on turn trades with one team that accepted or countered, naming the answer it saw; both must still hold their cards. */
    private function confirm(array $game, int $i, string $with, int $answerId): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $offer = $game['offer'] ?? throw new CaravanRefused('no_offer');
        $reply = $offer['answers'][$with] ?? ['answer' => 'none', 'id' => 0];
        $j = $this->find($game, $with);
        if ($j === null || ! in_array($reply['answer'], ['accept', 'counter'], true)) {
            throw new CaravanRefused('no_answer');
        }
        if ($reply['id'] !== $answerId) {
            throw new CaravanRefused('stale_offer');
        }
        // What the team on turn gives and gets: its own offer, or the counter seen from its side.
        [$gives, $gets] = $reply['answer'] === 'accept' ? [$offer['give'], $offer['want']] : [$reply['want'], $reply['give']];
        $this->mustHold($game['teams'][$i]['hand'], $gives);
        $this->mustHold($game['teams'][$j]['hand'], $gets);
        $game['teams'][$i]['hand'] = self::plus(self::minus($game['teams'][$i]['hand'], $gives), $gets);
        $game['teams'][$j]['hand'] = self::plus(self::minus($game['teams'][$j]['hand'], $gets), $gives);
        $game['offer'] = null;

        $game = $this->event($game, 'trade', ['from' => $game['teams'][$i]['flag'], 'to' => $with, 'gave' => $gives, 'got' => $gets]);

        // `trade_pays`: dealing made merchants rich, unless it only swapped a kind for the same kind.
        if (($game['options']['trade_pays'] ?? false) && array_intersect_key($gives, $gets) === []) {
            foreach ([$i, $j] as $k) {
                $game = $this->bonus($game, $k);
            }
        }

        return $game;
    }

    /** One bonus card, drawn like the stack without the Amulet, for a team that has not had one this round. */
    private function bonus(array $game, int $k): array
    {
        if (($game['teams'][$k]['bonus_round'] ?? 0) === $game['round']) {
            return $game;
        }
        // Only cards still in the paper stack; with none left there is no bonus card.
        $cards = array_filter(self::supply($game));
        if ($cards === []) {
            return $game;
        }
        // Clamped, so even a die that rolls out of range lands on a real card, never the Amulet.
        $pick = min(max(($this->roll)(array_sum($cards)), 1), array_sum($cards));
        foreach ($cards as $kind => $n) {
            if (($pick -= $n) <= 0) {
                break;
            }
        }
        $game['teams'][$k]['hand'][$kind]++;
        $game['teams'][$k]['bonus_round'] = $game['round'];

        return $this->event($game, 'bonus', ['flag' => $game['teams'][$k]['flag'], 'card' => $kind]);
    }

    /** R5: once a trade turn, at the market of the team's town: exactly the town's rate, any kinds. */
    private function market(array $game, int $i, array $give, array $take): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $rate = CaravanBoard::city($game['teams'][$i]['city'])['rate'] ?? null;
        if ($rate === null) {
            throw new CaravanRefused('no_market');
        }
        if ($game['turn']['bought']) {
            throw new CaravanRefused('already_bought');
        }
        if (array_sum($give) !== $rate[0] || array_sum($take) !== $rate[1]) {
            throw new CaravanRefused('bad_rate');
        }
        $this->mustHold($game['teams'][$i]['hand'], $give);
        $this->mustBeCards($take);
        // The cards handed in go back into the stack first; the market gives only what the stack still has.
        $game['teams'][$i]['hand'] = self::minus($game['teams'][$i]['hand'], $give);
        $left = self::supply($game);
        foreach ($take as $kind => $n) {
            if ($n > $left[$kind]) {
                throw new CaravanRefused('none_left');
            }
        }
        $game['teams'][$i]['hand'] = self::plus($game['teams'][$i]['hand'], $take);
        $game['turn']['bought'] = true;

        return $this->event($game, 'market', ['flag' => $game['teams'][$i]['flag'], 'gave' => $give, 'got' => $take]);
    }

    /** R6: AMULET_PRICE cards of the team's choice, a gift to the lord, in any town, to take it from the team that holds it (nobody does at a round's start: it went back into the stack). */
    private function buyAmulet(array $game, int $i, array $pay): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $flag = $game['teams'][$i]['flag'];
        if ($game['amulet'] === null) {
            throw new CaravanRefused('no_holder');
        }
        if ($game['amulet'] === $flag) {
            throw new CaravanRefused('already_yours');
        }
        if (($game['options']['amulet_not_leader'] ?? false) && in_array($flag, $this->leaders($game), true)) {
            throw new CaravanRefused('leader_no_amulet');
        }
        if (array_sum($pay) !== CaravanBoard::AMULET_PRICE) {
            throw new CaravanRefused('bad_price');
        }
        $this->mustHold($game['teams'][$i]['hand'], $pay);
        $game['teams'][$i]['hand'] = self::minus($game['teams'][$i]['hand'], $pay);

        return $this->takeAmulet($game, $flag, false);
    }

    /**
     * Bart, 2026-12-04: "you can sell the cards for silver (only in cities)": any cards it holds, at the town's silver price each, on its own trade turn,
     * as often as it likes. `$goods` (kind => count) sell in the same tap at the town's price for each good (CaravanBoard::goodPrice).
     */
    private function sell(array $game, int $i, array $cards, array $goods = []): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $team = $game['teams'][$i];
        $price = CaravanBoard::city($team['city'])['silver'] ?? null;
        if ($price === null) {
            throw new CaravanRefused('no_market');
        }
        if ($cards === [] && $goods === []) {
            throw new CaravanRefused('empty');
        }
        $this->mustHold($team['hand'], $cards);
        foreach ($goods as $good => $n) {
            if (! in_array($good, CaravanBoard::GOODS, true)) {
                throw new CaravanRefused('bad_card');
            }
            if ($team['goods'][$good] < $n) {
                throw new CaravanRefused('no_card');
            }
        }
        $fromGoods = 0;
        foreach ($goods as $good => $n) {
            $fromGoods += $n * CaravanBoard::goodPrice($team['city'], $good);
            $game['teams'][$i]['goods'][$good] -= $n;
        }
        $silver = array_sum($cards) * $price + $fromGoods;
        $game['teams'][$i]['hand'] = self::minus($team['hand'], $cards);
        $game['teams'][$i]['silver'] += $silver;

        return $this->event($game, 'sell', ['flag' => $team['flag'], 'cards' => $cards, 'goods' => $goods, 'silver' => $silver, 'goods_silver' => $fromGoods]);
    }

    /** G2: `$want` is the good and its count (empty: no whole count was sent). On the team's own trade turn, in a source city of the good, with the silver, from what the table's supply still holds. */
    private function buy(array $game, int $i, string $good, array $want): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        if (! in_array($good, CaravanBoard::GOODS, true)) {
            throw new CaravanRefused('bad_card');
        }
        if ($want === []) {
            throw new CaravanRefused('empty');
        }
        $n = $want[$good];
        $team = $game['teams'][$i];
        if (! in_array($team['city'], CaravanBoard::GOOD_SOURCES[$good], true)) {
            throw new CaravanRefused('not_source');
        }
        if (CaravanBoard::GOOD_SUPPLY - array_sum(array_column(array_column($game['teams'], 'goods'), $good)) < $n) {
            throw new CaravanRefused('no_goods_left');
        }
        $cost = $n * CaravanBoard::GOOD_PRICE;
        if ($team['silver'] < $cost) {
            throw new CaravanRefused('no_silver');
        }
        $game['teams'][$i]['silver'] -= $cost;
        $game['teams'][$i]['goods'][$good] += $n;

        return $this->event($game, 'buy', ['flag' => $team['flag'], 'good' => $good, 'n' => $n, 'silver' => $cost]);
    }

    /** Cards a team gives: cards of the game, and in its hand. */
    private function mustHold(array $hand, array $cards): void
    {
        $this->mustBeCards($cards);
        foreach ($cards as $kind => $n) {
            if ($hand[$kind] < $n) {
                throw new CaravanRefused('no_card');
            }
        }
    }

    private function mustBeCards(array $cards): void
    {
        foreach (array_keys($cards) as $kind) {
            if (! in_array($kind, CaravanBoard::CARDS, true)) {
                throw new CaravanRefused('bad_card');
            }
        }
    }

    private static function plus(array $hand, array $cards): array
    {
        foreach ($cards as $kind => $n) {
            $hand[$kind] += $n;
        }

        return $hand;
    }

    private static function minus(array $hand, array $cards): array
    {
        foreach ($cards as $kind => $n) {
            $hand[$kind] -= $n;
        }

        return $hand;
    }
}
