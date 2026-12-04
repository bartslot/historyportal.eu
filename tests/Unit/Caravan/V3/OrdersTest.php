<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanInvariants;
use App\Services\Caravan\V3\Sim\CaravanLedger;
use App\Services\Caravan\V3\Sim\GreedyBot;
use App\Services\Caravan\V3\Sim\OrderPlan;

/** The Khan's orders (spec O): one secret order a team, goods brought home to Astrakhan for a reward. */
final class OrdersTest extends RulesCase
{
    private static function order(string $good = 'silk', int $n = 3, bool $done = false): array
    {
        return ['good' => $good, 'n' => $n, 'reward' => $n * CaravanBoard::ORDER_REWARD[$good], 'done' => $done];
    }

    private static function goods(int $glass = 0, int $silk = 0, int $spices = 0): array
    {
        return ['glass' => $glass, 'silk' => $silk, 'spices' => $spices];
    }

    /** A team in terek with a horse road home: it arrives in Astrakhan by `move`. */
    private function home(array $team, ?string $city = 'terek'): array
    {
        return $this->game(['contarini' => ['city' => $city, 'hand' => self::hand(horses: 1), 'silver' => 0] + $team, 'pisani' => ['hand' => self::hand(horses: 1)]], [
            'phase' => 'travel', 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'pisani']],
        ]);
    }

    public function test_the_deck_is_eight_orders_and_silk_pays_ten_a_good_spices_six(): void
    {
        $this->assertSame([['silk', 2], ['silk', 2], ['silk', 3], ['silk', 3], ['spices', 3], ['spices', 3], ['spices', 4], ['spices', 4]], array_map(fn (array $o): array => [$o['good'], $o['n']], CaravanBoard::ORDERS));
        $this->assertSame(['silk' => 10, 'spices' => 6], CaravanBoard::ORDER_REWARD);
    }

    public function test_the_start_deals_every_team_one_order_from_the_deck_and_a_new_team_has_none(): void
    {
        $this->assertNull($this->baseRules()->newTeam('a', self::NOW)['order']);
        $rules = $this->unshuffled();
        $game = $rules->newGame();
        foreach (['a', 'b', 'c'] as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }
        $game = $rules->start($game, self::NOW);

        $this->assertSame([self::order('spices', 4), self::order('spices', 4), self::order('spices', 3)], array_column($game['teams'], 'order'));
        $shuffled = $this->baseRules(fn (int $sides): int => 1);
        $again = $shuffled->start(array_reduce(['a', 'b', 'c', 'd', 'e'], fn (array $g, string $f): array => $shuffled->join($g, $f, self::NOW), $shuffled->newGame()), self::NOW);
        $dealt = array_map(fn (array $t): string => $t['order']['good'].$t['order']['n'], $again['teams']);
        $deck = array_map(fn (array $o): string => $o['good'].$o['n'], CaravanBoard::ORDERS);
        $this->assertSame([], array_diff($dealt, $deck));
        $left = $deck;
        foreach ($dealt as $card) {
            unset($left[array_search($card, $left, true)]);   // each dealt card is a different card of the deck
        }
        $this->assertCount(3, $left);
        $this->assertNull($rules->reset($game)['teams'][0]['order']);
    }

    public function test_arriving_in_astrakhan_with_the_goods_hands_them_in_for_the_reward(): void
    {
        $game = $this->home(['order' => self::order('silk', 3), 'goods' => self::goods(silk: 4, glass: 1)]);
        [$game, $team] = $this->act($this->rules(2), $game, 'move', ['city' => 'astrakhan']);

        $this->assertSame([self::goods(silk: 1, glass: 1), 30, true], [$team['goods'], $team['silver'], $team['order']['done']]);
        $event = array_values(array_filter($game['events'], fn (array $e): bool => $e['type'] === 'order'))[0];
        $this->assertSame(['contarini', 'silk', 3, 30, 1], [$event['flag'], $event['good'], $event['n'], $event['reward'], $event['round']]);
    }

    public function test_too_few_goods_the_wrong_city_a_done_order_or_none_pay_nothing(): void
    {
        foreach ([
            'too few' => [['order' => self::order('silk', 3), 'goods' => self::goods(silk: 2)], 'terek', 'astrakhan'],
            'wrong good' => [['order' => self::order('silk', 3), 'goods' => self::goods(spices: 5)], 'terek', 'astrakhan'],
            'done already' => [['order' => self::order('silk', 3, true), 'goods' => self::goods(silk: 3)], 'terek', 'astrakhan'],
            'no order' => [['order' => null, 'goods' => self::goods(silk: 3)], 'terek', 'astrakhan'],
        ] as $name => [$team, $from, $to]) {
            [$game, $after] = $this->act($this->rules(2), $this->home($team, $from), 'move', ['city' => $to]);
            $this->assertSame([0, $team['goods']], [$after['silver'], $after['goods']], $name);
            $this->assertNotContains('order', self::types($game), $name);
        }
        // Not in Astrakhan: the goods stay in the hand of the team.
        $far = $this->game(['contarini' => ['city' => 'astrakhan', 'hand' => self::hand(horses: 1), 'order' => self::order('silk', 2), 'goods' => self::goods(silk: 2)], 'pisani' => ['hand' => self::hand(horses: 1)]], ['phase' => 'travel', 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'pisani']]]);
        [, $after] = $this->act($this->rules(2), $far, 'move', ['city' => 'terek']);
        $this->assertSame([self::goods(silk: 2), false], [$after['goods'], $after['order']['done']]);
    }

    public function test_the_ledger_takes_delivered_goods_out_and_the_invariants_allow_the_silver(): void
    {
        $game = $this->home(['order' => self::order('silk', 3), 'goods' => self::goods(silk: 3)]);
        $game['teams'][0]['hand'] = self::hand(horses: 1);
        $game['teams'][1]['hand'] = self::hand(horses: 1);
        $ledger = new CaravanLedger;
        $ledger->follow([['type' => 'buy', 'n' => 3]], $game);   // the 3 silk came from a purchase
        [$after] = $this->act($this->rules(2), $game, 'move', ['city' => 'astrakhan']);
        $events = array_values(array_filter($after['events'], fn (array $e): bool => $e['type'] !== 'roll'));

        $this->assertSame([], array_filter($ledger->follow($events, $after), fn (string $v): bool => str_contains($v, 'goods')));
        $this->assertSame([], array_filter(CaravanInvariants::check($after, $game), fn (string $v): bool => str_contains($v, 'silver') || str_contains($v, 'goods')));
    }

    public function test_the_plan_fits_when_the_trip_to_the_source_and_home_fits_the_rounds_left(): void
    {
        $at = fn (string $city, array $order, int $round, int $rounds): array => $this->game(['a' => ['city' => $city, 'order' => $order, 'goods' => self::goods()], 'b' => []], ['round' => $round, 'tuning' => ['rounds' => $rounds, 'hand' => 6]]);
        $spices = fn () => self::order('spices', 3);

        $game = $at('astrakhan', $spices(), 1, 8);                       // tabriz 3 journeys each way, 1 slack: 7 of 8
        $this->assertTrue(OrderPlan::fits($game, $game['teams'][0]));
        $this->assertSame('tabriz', OrderPlan::destination($game, $game['teams'][0]));
        $game = $at('astrakhan', self::order('silk', 3), 1, 8);          // samarkand 5 each way: 11 of 8
        $this->assertFalse(OrderPlan::fits($game, $game['teams'][0]));
        $this->assertNull(OrderPlan::destination($game, $game['teams'][0]));
        $game = $at('astrakhan', self::order('silk', 3), 1, 12);
        $this->assertSame('bukhara', OrderPlan::destination($game, $game['teams'][0]));   // the nearest silk source
        $game = $at('astrakhan', $spices(), 6, 8);                       // too late now
        $this->assertNull(OrderPlan::destination($game, $game['teams'][0]));
        $game = $at('astrakhan', self::order('spices', 3, true), 1, 12);
        $this->assertNull(OrderPlan::destination($game, $game['teams'][0]));   // delivered
        $game = $at('tabriz', $spices(), 3, 8);
        $this->assertSame('astrakhan', OrderPlan::destination($game, $game['teams'][0]));   // standing at the source, able to pay: buy, then the way on is home (lay_first lays before the buy)
        $this->assertTrue(OrderPlan::fits($game, $game['teams'][0]));
    }

    public function test_holding_the_goods_the_plan_heads_home(): void
    {
        $game = $this->game(['a' => ['city' => 'derbent', 'order' => self::order('spices', 3), 'goods' => self::goods(spices: 3)], 'b' => []], ['round' => 5, 'tuning' => ['rounds' => 8, 'hand' => 6]]);

        $this->assertSame('astrakhan', OrderPlan::destination($game, $game['teams'][0]));   // 1 journey by boat, 4 rounds left
    }

    public function test_the_bot_buys_the_order_goods_at_the_source_and_more_with_the_silver_it_has(): void
    {
        $game = $this->game(['a' => ['city' => 'tabriz', 'order' => self::order('spices', 3), 'silver' => 7, 'goods' => self::goods()], 'b' => []], ['round' => 3, 'tuning' => ['rounds' => 8, 'hand' => 6]]);
        $bot = new GreedyBot('greedy', false, true);
        $action = $bot->act($game, 'a');

        $this->assertSame(['buy', ['good' => 'spices', 'n' => 3]], $action);   // 3 cost 6 of its 7: nothing to spare for more
        $game['teams'][0]['silver'] = 13;
        $this->assertSame(['buy', ['good' => 'spices', 'n' => 6]], $bot->act($game, 'a'));   // 3 for the order and up to 4 more
    }

    public function test_the_bot_sells_spare_cards_for_the_silver_the_order_goods_cost(): void
    {
        $game = $this->game(['a' => ['city' => 'tabriz', 'order' => self::order('spices', 3), 'silver' => 2, 'hand' => self::hand(guards: 3), 'goods' => self::goods()], 'b' => []], ['round' => 3, 'tuning' => ['rounds' => 8, 'hand' => 6]]);
        $action = (new GreedyBot('greedy', false, true))->act($game, 'a');

        $this->assertSame('sell', $action[0]);
    }

    public function test_the_bot_sells_spare_goods_where_they_pay_four_or_more_and_keeps_the_order_goods(): void
    {
        $bot = new GreedyBot('greedy', false, true);
        $spare = $this->game(['a' => ['city' => 'astrakhan', 'order' => null, 'goods' => self::goods(silk: 2)], 'b' => []], ['round' => 2, 'tuning' => ['rounds' => 8, 'hand' => 6]]);
        $this->assertSame(['sell', ['cards' => [], 'goods' => ['silk' => 2]]], $bot->act($spare, 'a'));

        $kept = $this->game(['a' => ['city' => 'derbent', 'order' => self::order('spices', 3), 'goods' => self::goods(spices: 4)], 'b' => []], ['round' => 3, 'tuning' => ['rounds' => 8, 'hand' => 6]]);
        $kept['teams'][0]['hand'] = self::hand();
        $this->assertSame('done', $bot->act($kept, 'a')[0]);                    // derbent pays 2 for spices: not worth it, and 3 are the order's
        $glass = $this->game(['a' => ['city' => 'tabriz', 'order' => null, 'goods' => self::goods(glass: 2)], 'b' => []], ['round' => 3, 'tuning' => ['rounds' => 8, 'hand' => 6]]);
        $glass['teams'][0]['hand'] = self::hand();
        $this->assertSame(['sell', ['cards' => [], 'goods' => ['glass' => 2]]], $bot->act($glass, 'a'));   // tabriz is 3 journeys from the glass: 4
    }

    public function test_the_bot_spends_spare_silver_on_glass_in_astrakhan_but_not_the_silver_of_its_order(): void
    {
        $bot = new GreedyBot('greedy', false, true);
        $game = $this->game(['a' => ['city' => 'astrakhan', 'order' => null, 'silver' => 6, 'goods' => self::goods(), 'hand' => self::hand()], 'b' => []], ['round' => 1, 'tuning' => ['rounds' => 8, 'hand' => 6]]);
        $this->assertSame(['buy', ['good' => 'glass', 'n' => 3]], $bot->act($game, 'a'));

        $game['teams'][0]['order'] = self::order('spices', 3);   // it needs 6 silver for the spices
        $this->assertSame('done', $bot->act($game, 'a')[0]);
        $game['teams'][0]['silver'] = 10;
        $this->assertSame(['buy', ['good' => 'glass', 'n' => 2]], $bot->act($game, 'a'));
    }
}
