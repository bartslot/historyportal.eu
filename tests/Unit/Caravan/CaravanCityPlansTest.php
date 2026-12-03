<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanPrices;
use App\Services\Caravan\CaravanRules;
use App\Services\Caravan\CaravanTeam;

/**
 * Round 3, a new plan in every city (docs/superpowers/specs/2026-12-02-caravan-own-pace-and-city-plans.md):
 * prices that move, city news, the leg ahead, orders to deliver, and the prices the state shows.
 */
class CaravanCityPlansTest extends CaravanRulesCase
{
    /** Rules that roll these numbers and write down how many sides each roll had. */
    private function recording(array &$sides, int ...$rolls): CaravanRules
    {
        return new CaravanRules(function (int $n) use (&$sides, &$rolls): int {
            $sides[] = $n;

            return array_shift($rolls);
        });
    }

    private function news(string $id, int $city, ?string $item = null): array
    {
        return ['news' => ['id' => $id, 'city' => $city] + ($item === null ? [] : ['item' => $item])];
    }

    private function order(string $id): array
    {
        return CaravanBoard::orders()[$id];
    }

    // Prices that move.

    public function test_a_goods_price_moves_a_silver_every_three_units_between_half_and_double_its_base(): void
    {
        $linen = fn (int $net): ?int => CaravanBoard::price('tana', 'linen', $net);   // base 3

        $this->assertSame([3, 3, 4, 4, 5, 6, 6], array_map($linen, [0, 2, 3, 5, 6, 9, 30]));
        $this->assertSame([3, 2, 2], array_map($linen, [-2, -3, -30]));             // never under half, rounded up
        $this->assertSame(7, CaravanBoard::price('almaliq', 'furs', -30));
        $this->assertSame([1, 6], [CaravanBoard::price('tana', 'provisions', 30), CaravanBoard::price('tana', 'horses', 30)]);   // these never move
        $this->assertSame([2, 3, 6], [CaravanBoard::sellPrice('tana', 'linen', 0), CaravanBoard::sellPrice('tana', 'linen', 4), CaravanBoard::sellPrice('urgench', 'linen', 0)]);
    }

    public function test_the_step_grows_with_the_class_so_the_rush_at_tana_is_no_tapping_race(): void
    {
        $this->assertSame([3, 3, 5, 18], array_map(CaravanBoard::marketStep(...), [1, 2, 3, 12]));   // max(3, ceil(1.5 x teams))
        $this->assertSame([3, 4, 6], [CaravanBoard::price('tana', 'linen', 17, 18), CaravanBoard::price('tana', 'linen', 18, 18), CaravanBoard::price('tana', 'linen', 60, 18)]);

        $teams = array_fill_keys(['contarini', 'pisani', 'doria', 'grimaldi'], ['transport' => 'horses']);
        $game = $this->rules(1, 1, 1, 1)->start($this->game($teams, ['phase' => 'lobby']));
        $this->assertSame(6, $game['market']['step']);                                // 4 teams: 6 units a silver
        $game = $this->rules(1)->join($game, 'zeno', 5);
        $this->assertSame(8, $game['market']['step']);                                // a team joining a running game counts
        foreach ([...array_fill(0, 4, 'contarini'), ...array_fill(0, 3, 'pisani')] as $flag) {
            [$game, $team] = $this->act($this->rules(), $game, 'buy', ['item' => 'linen'], $flag);
        }
        $this->assertSame([40 - 3 * 3, 3], [$team['silver'], CaravanPrices::here($team, $game['market'])['linen']['buy']]);   // 7 units: still 3
        [$game, $team] = $this->act($this->rules(), $game, 'buy', ['item' => 'linen'], 'pisani');
        $this->assertSame(4, CaravanPrices::here($team, $game['market'])['linen']['buy']);
    }

    public function test_what_one_team_buys_raises_the_price_for_every_team_and_selling_lowers_it(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => ['transport' => 'horses'], 'pisani' => ['transport' => 'horses']]);

        foreach (range(1, 3) as $n) {
            [$game, $team] = $this->act($rules, $game, 'buy', ['item' => 'linen']);
        }
        $this->assertSame([31, ['tana' => ['linen' => 3]]], [$team['silver'], $game['market']]);
        $this->assertSame(['buy' => 4, 'sell' => 2], CaravanPrices::here($game['teams'][1], $game['market'])['linen']);
        [$game, $pisani] = $this->act($rules, $game, 'buy', ['item' => 'linen'], 'pisani');
        $this->assertSame(36, $pisani['silver']);

        [$game, $team] = $this->act($rules, $game, 'sell', ['item' => 'linen']);
        $this->assertSame([34, 3], [$team['silver'], $game['market']['tana']['linen']]);
        [$game] = $this->act($rules, $game, 'buy', ['item' => 'provisions']);
        $this->assertSame(['tana' => ['linen' => 3]], $game['market']);              // provisions never move

        [$game] = $this->act($rules, $this->game(['contarini' => $this->onRoad(2, ['goods' => ['cloth' => 1]])]), 'sell', ['item' => 'cloth']);
        $this->assertSame([], $game['market']);                                       // nor does a village stall
    }

    public function test_buying_one_and_selling_it_straight_back_never_makes_silver_even_at_urgench(): void
    {
        $rules = $this->rules();
        $urgench = $this->game(['contarini' => ['stop' => 12, 'last_city' => 12, 'transport' => 'camels']], ['market' => ['urgench' => ['linen' => 2]]]);

        [$game, $team] = $this->act($rules, $urgench, 'buy', ['item' => 'linen']);   // 6, and now a step up
        $this->assertSame([34, 7], [$team['silver'], CaravanPrices::here($team, $game['market'])['linen']['buy']]);
        [$game, $team] = $this->act($rules, $game, 'sell', ['item' => 'linen']);
        $this->assertSame([40, 2], [$team['silver'], $game['market']['urgench']['linen']]);
    }

    public function test_almaliq_buys_one_unit_at_a_time_so_the_first_family_home_gets_the_best_price(): void
    {
        $rules = $this->rules();
        $game = $this->game([
            'contarini' => $this->onRoad(19, ['transport' => 'donkeys', 'goods' => ['furs' => 5]]),
            'pisani' => $this->onRoad(19, ['transport' => 'donkeys', 'goods' => ['furs' => 2]]),
            'doria' => $this->onRoad(8, ['silver' => 12, 'last_city' => 6, 'goods' => ['furs' => 2]]),
        ]);

        [$game, $team] = $this->act($rules, $game, 'travel');
        $this->assertSame([40 + 12 + 12 + 11 + 11 + 11, -5], [$team['score'], $game['market']['almaliq']['furs']]);
        [$game, $team] = $this->act($rules, $game, 'travel', [], 'pisani');
        $this->assertSame([40 + 10 + 10, -7], [$team['score'], $game['market']['almaliq']['furs']]);

        $ended = $rules->finish($game);                                               // the End scores where the team stands, moving nothing
        $this->assertSame([12 + 5 + 5, $game['market']], [$ended['teams'][2]['score'], $ended['market']]);   // Saraichuk's furs
    }

    // City news.

    public function test_every_city_but_almaliq_tells_news_never_the_same_twice_and_camel_sickness_only_where_camels_are_sold(): void
    {
        $sides = [];
        $game = $this->recording($sides, 6)->start($this->game(['contarini' => []], ['phase' => 'lobby']));
        $this->assertSame([[6], ['id' => 'tax', 'city' => 0]], [$sides, $game['teams'][0]['news']]);   // Tana sells no camels: six news

        $sides = [];
        $rules = $this->recording($sides, 6);
        [, $team] = $this->act($rules, $this->game(['contarini' => $this->onRoad(3, $this->news('tax', 0))]), 'travel');
        $this->assertSame([[6], ['id' => 'camel_sickness', 'city' => 4]], [$sides, $team['news']]);   // not tax again: six news

        [, $team, $result] = $this->act($this->rules(4, 2), $this->game(['contarini' => $this->onRoad(3, $this->news('drought', 0))]), 'travel');
        $this->assertSame(['id' => 'demand', 'city' => 4, 'item' => 'cloth'], $team['news']);   // the die picks its good too
        $this->assertSame($team['news'], $result['news']);

        [, $team] = $this->act($this->rules(), $this->game(['contarini' => $this->onRoad(19, $this->news('tax', 16) + ['transport' => 'donkeys'])]), 'travel');
        $this->assertSame(['finished', 16], [$team['status'], $team['news']['city']]);   // Almaliq tells nothing

        $joined = $this->rules(1)->join($this->game(['contarini' => []]), 'pisani', 5);
        $this->assertSame(['id' => 'drought', 'city' => 0], $joined['teams'][1]['news']);   // joining a running game: Tana's news
    }

    public function test_a_drought_or_good_grass_changes_every_stop_up_to_the_next_city(): void
    {
        $rules = $this->rules(3, 1, 3);
        [, , $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(0, $this->news('drought', 0))]), 'travel');
        $this->assertSame(2, $result['paid']);                                         // horses on the steppe: 1 + 1
        [, , $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(3, $this->news('drought', 0))]), 'travel');
        $this->assertSame(2, $result['paid']);                                         // the stop into the city too
        [, , $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(0, $this->news('green_grass', 0) + ['transport' => 'oxcart'])]), 'travel');
        $this->assertSame(2, $result['paid']);                                         // 3 - 1

        $grass = $this->game(['contarini' => $this->news('green_grass', 0)])['teams'][0];
        $this->assertSame(['oxcart' => 8, 'horses' => 4, 'camels' => 4, 'donkeys' => 4], CaravanTeam::leg($grass)['need']);   // never under 1
    }

    public function test_a_horse_fair_halves_what_animals_cost_and_camel_sickness_sells_no_camels(): void
    {
        $rules = $this->rules();
        $fair = $this->game(['contarini' => $this->news('horse_fair', 0)]);
        $prices = CaravanPrices::here($fair['teams'][0], []);
        $this->assertSame([['buy' => 1, 'sell' => 1], ['buy' => 3, 'sell' => 3], ['buy' => 2, 'sell' => 1]], [$prices['oxcart'], $prices['horses'], $prices['donkeys']]);
        [, $team] = $this->act($rules, $fair, 'buy_transport', ['kind' => 'horses']);
        $this->assertSame(37, $team['silver']);

        $sick = $this->game(['contarini' => ['stop' => 4, 'last_city' => 4] + $this->news('camel_sickness', 4)]);
        $this->assertRefused('not_here', fn () => $rules->act($sick, 'contarini', 'buy_transport', ['kind' => 'camels']));
        $this->assertSame(['buy' => null, 'sell' => 2], CaravanPrices::here($sick['teams'][0], [])['camels']);

        $old = $this->game(['contarini' => ['stop' => 4, 'last_city' => 4] + $this->news('horse_fair', 0)]);
        $this->assertSame(6, CaravanPrices::here($old['teams'][0], [])['horses']['buy']);   // another city's fair does nothing here
    }

    public function test_a_glut_takes_two_off_a_good_to_buy_and_to_sell(): void
    {
        $glut = $this->game(['contarini' => ['transport' => 'horses'] + $this->news('glut', 0, 'linen')]);
        $prices = CaravanPrices::here($glut['teams'][0], []);

        $this->assertSame([['buy' => 1, 'sell' => 1], ['buy' => 6, 'sell' => 5]], [$prices['linen'], $prices['cloth']]);   // never under 1
        [, $team] = $this->act($this->rules(), $glut, 'buy', ['item' => 'linen']);
        $this->assertSame(39, $team['silver']);
    }

    public function test_a_demand_pays_three_more_in_the_next_city_and_ends_when_the_team_leaves_it(): void
    {
        $tana = $this->game(['contarini' => $this->news('demand', 0, 'furs')])['teams'][0];
        $this->assertSame(['city' => 4, 'sell' => ['linen' => 4, 'cloth' => 3, 'furs' => 9]], CaravanPrices::next($tana, []));

        $rules = $this->rules(1);                                                     // Astrakhan's news: drought
        [$game, $team] = $this->act($rules, $this->game(['contarini' => $this->onRoad(3, ['goods' => ['furs' => 2]] + $this->news('demand', 0, 'furs'))]), 'travel');
        $this->assertSame(['city' => 4, 'item' => 'furs', 'amount' => 3], $team['bonus']);
        $this->assertSame(['buy' => 10, 'sell' => 9], CaravanPrices::here($team, [])['furs']);   // the merchants who want it ask more too
        $this->assertSame(7, CaravanPrices::next($team, [])['sell']['furs']);                 // Saray pays its own price

        [$game, $team] = $this->act($rules, $game, 'sell', ['item' => 'furs']);
        $this->assertSame(49, $team['silver']);
        [, $team] = $this->act($rules, $game, 'leave');
        $this->assertNull($team['bonus']);
    }

    public function test_the_khans_tax_takes_a_silver_per_good_at_the_gate_or_what_the_team_has(): void
    {
        $rules = $this->rules();
        $taxed = ['transport' => 'horses', 'goods' => ['linen' => 2, 'cloth' => 1]] + $this->news('tax', 0);

        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $taxed]), 'leave');
        $this->assertSame([37, ['tax' => 3]], [$team['silver'], $result]);
        [, $team, $result] = $this->act($rules, $this->game(['contarini' => ['silver' => 1] + $taxed]), 'leave');
        $this->assertSame([0, ['tax' => 1]], [$team['silver'], $result]);
        [, , $result] = $this->act($rules, $this->game(['contarini' => ['transport' => 'horses'] + $this->news('tax', 0)]), 'leave');
        $this->assertSame([], $result);
    }

    // The leg ahead.

    public function test_the_leg_ahead_tells_what_each_animal_eats_on_the_way_to_the_next_city(): void
    {
        $leg = fn (array $team): ?array => CaravanTeam::leg($this->game(['contarini' => $team])['teams'][0]);

        $this->assertSame(['to' => 4, 'stops' => [1, 2, 3, 4], 'toll' => 0, 'need' => ['oxcart' => 12, 'horses' => 4, 'camels' => 8, 'donkeys' => 8]], $leg([]));
        $this->assertSame(['oxcart' => 4, 'horses' => 4, 'camels' => 4, 'donkeys' => 4], $leg(['pace' => 'fast', 'rations' => 'half'])['need']);
        $this->assertSame(['oxcart' => 16, 'horses' => 8, 'camels' => 12, 'donkeys' => 12], $leg($this->news('drought', 0))['need']);
        $this->assertSame(['to' => 12, 'toll' => 1, 'need' => ['oxcart' => 18, 'horses' => 18, 'camels' => 6, 'donkeys' => 12]], array_diff_key($leg(['stop' => 6]), ['stops' => 0]));
        $this->assertSame(['oxcart' => null, 'horses' => 8, 'camels' => 12, 'donkeys' => 4], $leg(['stop' => 16])['need']);   // no cart into the mountains
        $this->assertSame([3, 4], $leg($this->onRoad(2))['stops']);                // on the road: the stops still ahead
        $this->assertNull($leg(['stop' => 20, 'status' => 'finished']));
    }

    // Orders to deliver.

    public function test_an_order_is_taken_in_its_city_for_a_deposit_and_a_team_carries_two_at_most(): void
    {
        $rules = $this->rules();
        [$game, $team] = $this->act($rules, $this->game(), 'take_order', ['order' => 'tana_linen']);
        $this->assertSame([35, [['id' => 'tana_linen', 'from' => 0, 'to' => 12, 'item' => 'linen', 'qty' => 3, 'reward' => 30, 'deposit' => 5]]], [$team['silver'], $team['orders']]);
        [$again] = $rules->act($game, 'contarini', 'take_order', ['order' => 'tana_linen']);
        $this->assertSame($game, $again);                                             // a double tap takes it once
        $this->assertRefused('not_here', fn () => $rules->act($game, 'contarini', 'take_order', ['order' => 'astrakhan_cloth']));
        [, $team] = $this->act($rules, $game, 'take_order', ['order' => 'tana_furs']);
        $this->assertSame([30, ['tana_linen', 'tana_furs']], [$team['silver'], array_column($team['orders'], 'id')]);

        $full = $this->game(['contarini' => ['stop' => 4, 'last_city' => 4, 'orders' => [$this->order('tana_linen'), $this->order('tana_furs')]]]);
        $this->assertRefused('orders_full', fn () => $rules->act($full, 'contarini', 'take_order', ['order' => 'astrakhan_cloth']));
        $this->assertRefused('no_silver', fn () => $rules->act($this->game(['contarini' => ['silver' => 4]]), 'contarini', 'take_order', ['order' => 'tana_linen']));
        $this->assertRefused('not_in_city', fn () => $rules->act($this->game(['contarini' => $this->onRoad(1)]), 'contarini', 'take_order', ['order' => 'tana_linen']));
    }

    public function test_dropping_an_order_in_any_city_loses_its_deposit(): void
    {
        $rules = $this->rules();
        $held = $this->game(['contarini' => ['stop' => 4, 'last_city' => 4, 'silver' => 35, 'orders' => [$this->order('tana_linen')]]]);

        [$game, $team] = $this->act($rules, $held, 'drop_order', ['order' => 'tana_linen']);
        $this->assertSame([35, []], [$team['silver'], $team['orders']]);
        $this->assertSame($game, $rules->act($game, 'contarini', 'drop_order', ['order' => 'tana_linen'])[0]);
    }

    public function test_an_order_is_delivered_on_arrival_when_the_team_carries_the_goods(): void
    {
        $road = $this->onRoad(11, ['transport' => 'camels', 'goods' => ['linen' => 4], 'orders' => [$this->order('tana_linen')]]);

        [$game, $team, $result] = $this->act($this->rules(1), $this->game(['contarini' => $road]), 'travel');

        $this->assertSame([['order' => 'tana_linen', 'reward' => 30]], $result['delivered']);
        $this->assertSame([40 + 30 + 5, 1, []], [$team['silver'], $team['goods']['linen'], $team['orders']]);
        $this->assertSame(['type' => 'delivered', 'flag' => 'contarini', 'order' => 'tana_linen', 'stop' => 12, 'reward' => 30], $this->said($this->lastEvent($game, 'delivered')));
        $this->assertSame([], $game['market']);                                       // the order's merchant takes them, not the market
    }

    public function test_an_order_short_of_goods_waits_in_its_city_for_deliver_and_is_lost_on_leaving(): void
    {
        $rules = $this->rules(1);
        $road = $this->onRoad(11, ['transport' => 'camels', 'goods' => ['linen' => 2], 'orders' => [$this->order('tana_linen')]]);
        [$game, $team, $result] = $this->act($rules, $this->game(['contarini' => $road]), 'travel');
        $this->assertSame([false, ['tana_linen']], [isset($result['delivered']), array_column($team['orders'], 'id')]);

        $this->assertRefused('no_goods', fn () => $rules->act($game, 'contarini', 'deliver', ['order' => 'tana_linen']));
        [$waiting] = $this->act($rules, $game, 'buy', ['item' => 'linen']);
        [$done, $team, $result] = $this->act($rules, $waiting, 'deliver', ['order' => 'tana_linen']);
        $this->assertSame([['delivered' => [['order' => 'tana_linen', 'reward' => 30]]], 40 - 6 + 35, []], [$result, $team['silver'], $team['orders']]);
        $this->assertSame('delivered', end($done['events'])['type']);
        $this->assertSame($done, $rules->act($done, 'contarini', 'deliver', ['order' => 'tana_linen'])[0]);   // a double tap delivers once

        [, $team, $result] = $this->act($rules, $game, 'leave');
        $this->assertSame([['orders_lost' => ['tana_linen']], []], [$result, $team['orders']]);

        $elsewhere = $this->game(['contarini' => ['stop' => 4, 'last_city' => 4, 'goods' => ['linen' => 3], 'orders' => [$this->order('tana_linen')]]]);
        $this->assertRefused('not_here', fn () => $rules->act($elsewhere, 'contarini', 'deliver', ['order' => 'tana_linen']));
    }

    public function test_orders_for_almaliq_are_delivered_before_it_buys_the_rest_and_the_others_are_lost(): void
    {
        $road = $this->onRoad(19, ['transport' => 'donkeys', 'goods' => ['linen' => 3, 'cloth' => 1], 'orders' => [$this->order('otrar_linen'), $this->order('otrar_cloth')]]);

        [, $team, $result] = $this->act($this->rules(), $this->game(['contarini' => $road]), 'travel');

        $this->assertSame([['order' => 'otrar_linen', 'reward' => 16]], $result['delivered']);
        $this->assertSame(['otrar_cloth'], $result['orders_lost']);
        $this->assertSame([40 + 16 + 5 + 7 + 11, [], 'finished'], [$team['score'], $team['orders'], $team['status']]);   // then one linen and one cloth sold
    }

    public function test_running_from_raiders_into_an_orders_city_delivers_it(): void
    {
        $road = $this->onRoad(11, ['transport' => 'camels', 'goods' => ['linen' => 3], 'orders' => [$this->order('tana_linen')]]);

        $game = $this->rules(1)->raid($this->game(['contarini' => $road]), 'desert');

        $this->assertSame(['flag' => 'contarini', 'outcome' => 'shelter', 'to_stop' => 12, 'rolls' => []], end($game['events'])['results'][0]);
        $this->assertSame([75, 30], [$game['teams'][0]['silver'], $this->lastEvent($game, 'delivered')['reward']]);
    }

    // Prices in the state.

    public function test_prices_here_are_the_city_or_the_village_stall_or_nothing_and_next_are_the_next_citys(): void
    {
        $team = fn (array $over): array => $this->game(['contarini' => $over])['teams'][0];

        $this->assertSame([
            'provisions' => ['buy' => 1, 'sell' => 1], 'linen' => ['buy' => 3, 'sell' => 2], 'cloth' => ['buy' => 6, 'sell' => 5], 'furs' => ['buy' => 4, 'sell' => 3],
            'oxcart' => ['buy' => 2, 'sell' => 1], 'horses' => ['buy' => 6, 'sell' => 3], 'camels' => ['buy' => null, 'sell' => null], 'donkeys' => ['buy' => 3, 'sell' => 1],
        ], CaravanPrices::here($team([]), []));
        $stall = CaravanPrices::here($team($this->onRoad(2)), []);
        $this->assertSame([['buy' => 2, 'sell' => null], ['buy' => null, 'sell' => 3], ['buy' => null, 'sell' => null]], [$stall['provisions'], $stall['linen'], $stall['horses']]);
        $this->assertNull(CaravanPrices::here($team($this->onRoad(1)), []));

        $this->assertSame(['city' => 4, 'sell' => ['linen' => 4, 'cloth' => 3, 'furs' => 6]], CaravanPrices::next($team([]), []));
        $this->assertSame(['city' => 12, 'sell' => ['linen' => 6, 'cloth' => 9, 'furs' => 10]], CaravanPrices::next($team($this->onRoad(11)), []));   // Urgench's +1
        $this->assertSame(['city' => 16, 'sell' => ['linen' => 7, 'cloth' => 5, 'furs' => 8]], CaravanPrices::next($team($this->onRoad(13)), ['otrar' => ['linen' => -4]]));
        $home = $team(['stop' => 20, 'status' => 'finished']);
        $this->assertSame([null, null, null], [CaravanPrices::here($home, []), CaravanPrices::next($home, []), CaravanPrices::best($home, [])]);
    }

    public function test_the_best_place_to_sell_is_the_city_ahead_that_pays_most_for_each_good_right_now(): void
    {
        $team = fn (array $over): array => $this->game(['contarini' => $over])['teams'][0];
        $best = fn (string $item, int $city, int $sell): array => [$item => ['city' => $city, 'sell' => $sell]];

        $this->assertSame($best('linen', 16, 8) + $best('cloth', 20, 11) + $best('furs', 20, 12), CaravanPrices::best($team([]), []));   // Otrar for linen, Almaliq for the rest
        $linen = fn (array $market): array => CaravanPrices::best($team([]), $market)['linen'];
        $this->assertSame([['city' => 16, 'sell' => 8], ['city' => 20, 'sell' => 9]], [$linen(['almaliq' => ['linen' => 4]]), $linen(['almaliq' => ['linen' => 7]])]);   // a tie goes to the nearer city
        $this->assertSame($best('furs', 16, 11), array_intersect_key(CaravanPrices::best($team(['stop' => 12, 'last_city' => 12, 'transport' => 'camels'] + $this->news('demand', 12, 'furs')), ['almaliq' => ['furs' => -9]]), ['furs' => 0]));   // a demand counts
        $this->assertSame($best('cloth', 20, 11), array_intersect_key(CaravanPrices::best($team($this->onRoad(18)), []), ['cloth' => 0]));   // only cities still ahead
    }
}
