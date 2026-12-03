<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanTeam;

/**
 * The caravan rules on the road from Tana to Almaliq: start, the market, the stable, the gate, one
 * move a turn, being caught, the cities, the end. Cards and raids: CaravanCardsAndRaidTest.
 */
class CaravanRulesTest extends CaravanRulesCase
{
    public function test_every_team_starts_at_tana_with_forty_silver_five_health_and_nothing_else(): void
    {
        $team = $this->rules()->newTeam('contarini', 1733150000);

        $this->assertSame(['stop' => 0, 'last_city' => 0, 'status' => 'city', 'silver' => 40, 'health' => 5, 'provisions' => 0, 'transport' => 'none'],
            array_intersect_key($team, array_flip(['stop', 'last_city', 'status', 'silver', 'health', 'provisions', 'transport'])));
        $this->assertSame(['linen' => 0, 'cloth' => 0, 'furs' => 0], $team['goods']);
        $this->assertFalse($team['interpreter']);
        $this->assertSame(['normal', 'full', null], [$team['pace'], $team['rations'], $team['card']]);
    }

    public function test_a_city_buys_at_its_price_and_buys_back_for_one_less(): void
    {
        $rules = $this->rules();
        [$game, $team] = $this->act($rules, $this->game(['contarini' => ['transport' => 'horses']]), 'buy', ['item' => 'linen']);
        $this->assertSame([37, 1], [$team['silver'], $team['goods']['linen']]);

        [$game, $team] = $this->act($rules, $game, 'buy', ['item' => 'provisions']);
        $this->assertSame([36, 1], [$team['silver'], $team['provisions']]);

        [, $team] = $this->act($rules, $game, 'sell', ['item' => 'linen']);
        $this->assertSame([38, 0], [$team['silver'], $team['goods']['linen']]);

        $this->assertRefused('no_goods', fn () => $rules->act($game, 'contarini', 'sell', ['item' => 'furs']));
    }

    public function test_a_city_buys_provisions_back_so_a_team_that_spent_everything_on_food_can_still_buy_animals(): void
    {
        $rules = $this->rules();
        $hungry = $this->game(['contarini' => ['stop' => 6, 'last_city' => 6, 'silver' => 1, 'provisions' => 3]]);   // Saraichuk: provisions 2

        [$game, $team] = $this->act($rules, $hungry, 'sell', ['item' => 'provisions']);
        [$game, $team] = $this->act($rules, $game, 'sell', ['item' => 'provisions']);
        $this->assertSame([3, 1], [$team['silver'], $team['provisions']]);
        [, $team] = $this->act($rules, $game, 'buy_transport', ['kind' => 'donkeys']);
        $this->assertSame(['donkeys', 0], [$team['transport'], $team['silver']]);

        $this->assertSame(1, CaravanBoard::sellPrice('tana', 'provisions'));         // never below 1
        $this->assertRefused('no_goods', fn () => $rules->act($this->game(), 'contarini', 'sell', ['item' => 'provisions']));
        $village = $this->game(['contarini' => $this->onRoad(2)]);
        $this->assertRefused('not_here', fn () => $rules->act($village, 'contarini', 'sell', ['item' => 'provisions']));   // a village buys goods only
    }

    public function test_urgench_buys_goods_for_their_full_price_and_almaliq_sells_no_provisions(): void
    {
        $rules = $this->rules();
        $urgench = $this->game(['contarini' => ['stop' => 12, 'transport' => 'camels', 'goods' => ['furs' => 1]]]);
        [, $team] = $this->act($rules, $urgench, 'sell', ['item' => 'furs']);
        $this->assertSame(40 + 10, $team['silver']);                     // 10 - 1, +1 while visiting Urgench

        $this->assertSame(2, CaravanBoard::sellPrice('tana', 'linen'));
        $this->assertNull(CaravanBoard::price('almaliq', 'provisions'));
    }

    public function test_a_village_sells_provisions_for_two_and_buys_any_good_for_three(): void
    {
        $rules = $this->rules();
        $village = $this->game(['contarini' => $this->onRoad(2, ['goods' => ['cloth' => 1]])]);

        [, $team] = $this->act($rules, $village, 'buy', ['item' => 'provisions']);
        $this->assertSame([38, 11], [$team['silver'], $team['provisions']]);
        [, $team] = $this->act($rules, $village, 'sell', ['item' => 'cloth']);
        $this->assertSame([43, 0], [$team['silver'], $team['goods']['cloth']]);
        $this->assertRefused('not_here', fn () => $rules->act($village, 'contarini', 'buy', ['item' => 'linen']));

        $eventStop = $this->game(['contarini' => $this->onRoad(1, ['goods' => ['cloth' => 1]])]);
        $this->assertRefused('not_in_city', fn () => $rules->act($eventStop, 'contarini', 'buy', ['item' => 'provisions']));
        $this->assertRefused('not_in_city', fn () => $rules->act($eventStop, 'contarini', 'sell', ['item' => 'cloth']));
    }

    public function test_goods_need_animals_and_room_and_silver_but_provisions_take_no_room(): void
    {
        $rules = $this->rules();
        $this->assertRefused('no_transport', fn () => $rules->act($this->game(), 'contarini', 'buy', ['item' => 'cloth']));

        $full = $this->game(['contarini' => ['transport' => 'horses', 'goods' => ['cloth' => 4]]]);
        $this->assertRefused('bag_full', fn () => $rules->act($full, 'contarini', 'buy', ['item' => 'linen']));
        [, $team] = $this->act($rules, $full, 'buy', ['item' => 'provisions']);
        $this->assertSame(1, $team['provisions']);

        $poor = $this->game(['contarini' => ['transport' => 'horses', 'silver' => 4]]);
        $this->assertRefused('no_silver', fn () => $rules->act($poor, 'contarini', 'buy', ['item' => 'furs']));
    }

    public function test_one_kind_of_animal_and_buying_another_sells_the_old_ones_for_half_this_citys_price(): void
    {
        $rules = $this->rules();
        [$game, $team] = $this->act($rules, $this->game(), 'buy_transport', ['kind' => 'horses']);
        $this->assertSame(['horses', 34], [$team['transport'], $team['silver']]);
        [$game, $team] = $this->act($rules, $game, 'buy_transport', ['kind' => 'horses']);
        $this->assertSame(34, $team['silver']);                          // a double tap buys nothing twice
        $this->assertRefused('not_here', fn () => $rules->act($game, 'contarini', 'buy_transport', ['kind' => 'camels']));   // no camels at Tana

        $astrakhan = $this->game(['contarini' => ['stop' => 4, 'transport' => 'horses', 'silver' => 10]]);
        [$game, $team] = $this->act($rules, $astrakhan, 'buy_transport', ['kind' => 'camels']);
        $this->assertSame(['camels', 10 + 3 - 5], [$team['transport'], $team['silver']]);
        [, $team] = $this->act($rules, $game, 'sell_transport');
        $this->assertSame(['none', 8 + 2], [$team['transport'], $team['silver']]);

        $broke = $this->game(['contarini' => ['stop' => 4, 'transport' => 'donkeys', 'silver' => 4]]);
        $this->assertRefused('no_silver', fn () => $rules->act($broke, 'contarini', 'buy_transport', ['kind' => 'horses']));   // 4 + 1 < 6
        $this->assertRefused('no_transport', fn () => $rules->act($this->game(), 'contarini', 'sell_transport'));
    }

    public function test_the_inn_at_tana_hires_an_interpreter_and_sells_a_spare_axle_once(): void
    {
        $rules = $this->rules();
        [$game, $team] = $this->act($rules, $this->game(), 'hire', ['item' => 'interpreter']);
        [$game, $team] = $this->act($rules, $game, 'hire', ['item' => 'spare_axle']);
        [, $team] = $this->act($rules, $game, 'hire', ['item' => 'spare_axle']);
        $this->assertSame([true, true, 40 - 4 - 2], [$team['interpreter'], $team['spare_axle'], $team['silver']]);

        $this->assertRefused('not_here', fn () => $rules->act($this->game(['contarini' => ['stop' => 4]]), 'contarini', 'hire', ['item' => 'interpreter']));
    }

    public function test_leaving_needs_animals_that_can_carry_the_load_and_does_not_move_the_team(): void
    {
        $rules = $this->rules();
        $this->assertRefused('no_transport', fn () => $rules->act($this->game(), 'contarini', 'leave'));
        $heavy = $this->game(['contarini' => ['transport' => 'donkeys', 'goods' => ['linen' => 6]]]);
        $this->assertRefused('bag_full', fn () => $rules->act($heavy, 'contarini', 'leave'));

        [, $team] = $this->act($rules, $this->game(['contarini' => ['transport' => 'horses', 'provisions' => 4]]), 'leave');
        $this->assertSame(['road', 0, 5], [$team['status'], $team['stop'], $team['health']]);
    }

    public function test_the_dials_cost_health_at_the_gate_and_change_what_each_stop_eats(): void
    {
        $rules = $this->rules(3, 3, 3, 3);                                  // q1 draws Lame animal each time
        $team = ['transport' => 'oxcart', 'provisions' => 10];

        // Steppe, ox-cart: 3 a stop. Fast: 2. Half: 2 (3 halved, rounded up). Both: 1.
        foreach ([['normal', 'full', 5, 3], ['fast', 'full', 4, 2], ['normal', 'half', 4, 2], ['fast', 'half', 3, 1]] as [$pace, $rations, $health, $paid]) {
            [$game] = $this->act($rules, $this->game(['contarini' => $team]), 'set_dials', ['pace' => $pace, 'rations' => $rations]);
            [$game, $left] = $this->act($rules, $game, 'leave');
            [, $moved, $result] = $this->act($rules, $game, 'travel');
            $this->assertSame([$health, $paid, 10 - $paid], [$left['health'], $result['paid'], $moved['provisions']], "{$pace}/{$rations}");
        }
    }

    public function test_the_market_stable_inn_and_gate_are_city_places_and_the_road_starts_at_the_gate(): void
    {
        $rules = $this->rules();
        $road = $this->game(['contarini' => $this->onRoad(1)]);
        foreach ([['buy_transport', ['kind' => 'camels']], ['sell_transport', []], ['hire', ['item' => 'interpreter']], ['set_dials', ['pace' => 'fast']], ['leave', []]] as [$action, $input]) {
            $this->assertRefused('not_in_city', fn () => $rules->act($road, 'contarini', $action, $input));
        }
        $this->assertRefused('not_on_road', fn () => $rules->act($this->game(['contarini' => ['transport' => 'horses']]), 'contarini', 'travel'));
    }

    public function test_leaving_is_refused_when_the_dials_would_take_the_last_hearts(): void
    {
        $rules = $this->rules();
        $caught = ['transport' => 'horses', 'provisions' => 5, 'health' => 2];

        foreach ([['fast', 'half'], ['fast', 'full'], ['normal', 'half']] as [$pace, $rations]) {
            $game = $this->game(['contarini' => $caught + ['pace' => $pace, 'rations' => $rations]]);
            if ($pace === 'fast' && $rations === 'half') {
                $this->assertRefused('too_tired', fn () => $rules->act($game, 'contarini', 'leave'));   // 2 hearts for 2 health

                continue;
            }
            [, $team] = $this->act($rules, $game, 'leave');
            $this->assertSame(['road', 1], [$team['status'], $team['health']]);
        }
        $this->assertRefused('too_tired', fn () => $rules->act($this->game(['contarini' => ['health' => 1, 'pace' => 'fast'] + $caught]), 'contarini', 'leave'));
        [, $team] = $this->act($rules, $this->game(['contarini' => ['health' => 1] + $caught]), 'leave');   // a normal pace and full rations cost nothing
        $this->assertSame(['road', 1], [$team['status'], $team['health']]);
    }

    public function test_each_land_feeds_each_animal_its_own_amount(): void
    {
        $rules = $this->rules(3, 3, 3, 3, 3);                               // the cards drawn on the way
        // [stop the team stands on, animals, provisions the next stop costs]
        foreach ([[0, 'horses', 1], [0, 'oxcart', 3], [4, 'camels', 1], [6, 'camels', 1], [6, 'horses', 3], [12, 'donkeys', 2], [16, 'donkeys', 1], [16, 'camels', 3]] as [$stop, $kind, $eats]) {
            $game = $this->game(['contarini' => $this->onRoad($stop, ['transport' => $kind])]);
            [, $team, $result] = $this->act($rules, $game, 'travel');
            $this->assertSame([$eats, 10 - $eats], [$result['paid'], $team['provisions']], "{$kind} from stop {$stop}");
        }
    }

    public function test_the_ural_bridge_takes_its_toll_and_says_what_it_took(): void
    {
        [, $team, $result] = $this->act($this->rules(), $this->game(['contarini' => $this->onRoad(6, ['transport' => 'camels'])]), 'travel');
        $this->assertSame([7, 39, 1], [$team['stop'], $team['silver'], $result['toll']]);

        [, $team, $result] = $this->act($this->rules(), $this->game(['contarini' => $this->onRoad(6, ['transport' => 'camels', 'silver' => 0])]), 'travel');
        $this->assertSame([7, 0, false], [$team['stop'], $team['silver'], isset($result['toll'])]);   // nothing to pay: crosses anyway
    }

    public function test_an_ox_cart_stays_behind_at_otrar_and_cannot_climb_into_the_mountains(): void
    {
        $rules = $this->rules();
        [$game, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(15, ['transport' => 'oxcart'])]), 'travel');
        $this->assertSame(['otrar', true, 'none', 40], [$result['arrived'], $result['cart_left'], $team['transport'], $team['silver']]);
        $this->assertRefused('no_transport', fn () => $rules->act($game, 'contarini', 'leave'));

        $stubborn = $this->game(['contarini' => ['stop' => 16, 'last_city' => 16, 'transport' => 'oxcart']]);
        $this->assertRefused('mountains_oxcart', fn () => $rules->act($stubborn, 'contarini', 'leave'));
        $this->assertRefused('not_here', fn () => $rules->act($stubborn, 'contarini', 'buy_transport', ['kind' => 'oxcart']));
    }

    public function test_the_class_moves_together_a_team_shopping_in_a_city_holds_the_turn_until_it_travels(): void
    {
        $rules = $this->rules(3);                                                // Doria's first stop deals a steppe card
        $home = ['stop' => 20, 'status' => 'finished', 'score' => 30, 'moved_turn' => 0];   // in Almaliq: never holds the turn
        $game = $this->game(['contarini' => $this->onRoad(1), 'pisani' => $this->onRoad(2), 'doria' => ['transport' => 'horses', 'provisions' => 5], 'zeno' => $home]);

        [$game, $team] = $this->act($rules, $game, 'travel');
        $this->assertSame([2, 1, 1], [$team['stop'], $team['moved_turn'], $game['turn']]);
        $this->assertRefused('not_your_turn', fn () => $rules->act($game, 'contarini', 'travel'));
        $this->assertRefused('not_on_road', fn () => $rules->act($game, 'doria', 'travel'));   // still in Tana: leave first

        [$game] = $this->act($rules, $game, 'travel', [], 'pisani');
        $this->assertSame(1, $game['turn']);                                     // Doria still shops in Tana
        [$game] = $this->act($rules, $game, 'leave', [], 'doria');
        $this->assertSame(1, $game['turn']);                                     // leaving is not a move
        [$game] = $this->act($rules, $game, 'travel', [], 'doria');
        $this->assertSame(2, $game['turn']);
        $this->assertSame(['turn' => 2, 'type' => 'turn'], end($game['events']));
        [, $team] = $this->act($rules, $game, 'travel');
        $this->assertSame(3, $team['stop']);
    }

    public function test_arriving_in_a_city_is_this_turns_move_and_the_next_turn_waits_for_the_team_to_travel_on(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => $this->onRoad(3), 'pisani' => $this->onRoad(1, ['moved_turn' => 1])]);

        [$game, $team] = $this->act($rules, $game, 'travel');                    // into Astrakhan
        $this->assertSame(['city', 2], [$team['status'], $game['turn']]);

        [$game] = $this->act($rules, $game, 'travel', [], 'pisani');
        [$game] = $this->act($rules, $game, 'buy', ['item' => 'provisions']);
        $this->assertSame(2, $game['turn']);                                     // Contarini in Astrakhan holds it
        $this->assertSame(3, $rules->nextTurn($game)['turn']);                   // unless the teacher moves on
    }

    public function test_a_double_tap_across_the_turn_change_moves_one_stop_only(): void
    {
        $rules = $this->rules();
        [$game, $team] = $this->act($rules, $this->game(['contarini' => $this->onRoad(6, ['transport' => 'camels'])]), 'travel', ['turn' => 1]);
        $this->assertSame([7, 2], [$team['stop'], $game['turn']]);               // the only team: the turn moved on

        $this->assertRefused('stale_turn', fn () => $rules->act($game, 'contarini', 'travel', ['turn' => 1]));
        $this->assertRefused('stale_turn', fn () => $rules->act($game, 'contarini', 'travel', ['turn' => '3']));
        [, $team] = $this->act($rules, $game, 'travel', ['turn' => '2']);         // the turn the device now shows
        $this->assertSame(8, $team['stop']);

        $this->assertRefused('stale_turn', fn () => $rules->nextTurn($game, 1));  // the board's second tap
        $this->assertSame(3, $rules->nextTurn($game, 2)['turn']);
        $this->assertSame(3, $rules->nextTurn($game)['turn']);                   // no turn sent: as before
    }

    public function test_a_stop_always_costs_at_least_one_provision(): void
    {
        $rules = $this->rules();
        $light = ['transport' => 'camels', 'pace' => 'fast', 'rations' => 'half'];   // camels eat 1 in the desert

        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(6, $light + ['provisions' => 2])]), 'travel');
        $this->assertSame([1, 1], [$result['paid'], $team['provisions']]);
        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(6, ['transport' => 'camels', 'pace' => 'fast', 'provisions' => 2])]), 'travel');
        $this->assertSame([1, 1], [$result['paid'], $team['provisions']]);
        [, , $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(6, $light + ['provisions' => 0, 'last_city' => 6])]), 'travel');
        $this->assertTrue($result['caught']);
    }

    public function test_a_team_that_cannot_pay_is_caught_and_goes_free_at_its_last_city(): void
    {
        $rules = $this->rules();
        $broke = $this->game(['contarini' => $this->onRoad(9, ['last_city' => 6, 'transport' => 'horses', 'provisions' => 2, 'health' => 4, 'goods' => ['linen' => 1, 'cloth' => 3, 'furs' => 3]])]);

        [$game, $team, $result] = $this->act($rules, $broke, 'travel');

        $this->assertTrue($result['caught']);
        $this->assertSame([6, 'city', 3, 2, 40], [$team['stop'], $team['status'], $team['provisions'], $team['health'], $team['silver']]);
        $this->assertSame(['linen' => 1, 'cloth' => 2, 'furs' => 3], $team['goods']);   // the largest stack, first of a tie
        $this->assertSame(['type' => 'caught', 'flag' => 'contarini', 'stop' => 6], array_diff_key($this->lastEvent($game, 'caught'), ['turn' => 1]));
        $this->assertSame([1, 2], [$team['moved_turn'], $game['turn']]);              // the move is used: the turn moved on
    }

    public function test_a_team_stranded_at_otrar_without_animals_gets_exactly_what_it_misses_from_home(): void
    {
        $rules = $this->rules();
        $cart = $this->onRoad(15, ['transport' => 'oxcart', 'silver' => 1, 'provisions' => 3]);   // the road costs a cart 2

        [$game, $team] = $this->act($rules, $this->game(['contarini' => $cart]), 'travel');
        $this->assertSame([16, 'none', 2, 1], [$team['last_city'], $team['transport'], $team['silver'], $team['provisions']]);   // Otrar
        $this->assertSame(['type' => 'family_money', 'flag' => 'contarini', 'amount' => 1], array_diff_key($this->lastEvent($game, 'family_money'), ['turn' => 1]));

        [$game] = $this->act($rules, $game, 'sell', ['item' => 'provisions']);    // a provision back for 1: 3 silver
        [$game, $team] = $this->act($rules, $game, 'buy_transport', ['kind' => 'donkeys']);
        $this->assertSame(['donkeys', 0], [$team['transport'], $team['silver']]);
        $this->assertCount(1, array_filter($game['events'], fn (array $e): bool => $e['type'] === 'family_money'));

        [, $team] = $this->act($rules, $this->game(['contarini' => ['goods' => ['cloth' => 1]] + $cart]), 'travel');
        $this->assertSame(1, $team['silver']);                                   // its cloth fetches 7 at Otrar: not stuck
    }

    public function test_the_family_money_is_checked_after_every_city_act_and_cannot_be_gamed_where_no_animals_are_sold(): void
    {
        $rules = $this->rules();
        $saraichuk = $this->game(['contarini' => ['stop' => 6, 'last_city' => 6, 'silver' => 3]]);   // provisions 2, sold back for 1; an ox-cart 3

        [$game, $team] = $this->act($rules, $saraichuk, 'buy', ['item' => 'provisions']);
        $this->assertSame([2, 1], [$team['silver'], $team['provisions']]);      // 1 silver + a provision worth 1, topped up by 1
        $this->assertSame(1, $this->lastEvent($game, 'family_money')['amount']);
        $this->assertSame(0, CaravanTeam::stranded($this->game(['contarini' => ['silver' => 2]])['teams'][0]));   // an ox-cart at Tana costs 2
        $this->assertSame(0, CaravanTeam::stranded($this->game(['contarini' => $this->onRoad(2, ['transport' => 'none', 'silver' => 0])])['teams'][0]));

        $almaliq = $this->game(['contarini' => ['stop' => 20, 'last_city' => 20]]);
        $this->assertRefused('not_here', fn () => $rules->act($almaliq, 'contarini', 'sell_transport'));
        $this->assertNull(CaravanBoard::cheapestAnimal('almaliq'));
        $this->assertSame(3, CaravanBoard::cheapestAnimal('otrar'));
    }

    public function test_a_caught_team_gets_money_from_its_family_so_it_is_never_stuck(): void
    {
        $broke = $this->game(['contarini' => $this->onRoad(9, ['last_city' => 6, 'provisions' => 0, 'silver' => 3])]);

        [, $team] = $this->act($this->rules(), $broke, 'travel');

        $this->assertSame([6, 10, 3], [$team['stop'], $team['silver'], $team['provisions']]);
        $this->assertSame(10, CaravanBoard::CAUGHT['silver_min']);
    }

    public function test_landing_on_the_last_provision_is_fine_only_a_stop_the_team_cannot_pay_catches_it(): void
    {
        $rules = $this->rules(3);
        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(0, ['provisions' => 1])]), 'travel');
        $this->assertSame([false, 1, 0, 'road'], [isset($result['caught']), $team['stop'], $team['provisions'], $team['status']]);

        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(1, ['provisions' => 0])]), 'travel');
        $this->assertSame([true, 0, 3], [$result['caught'], $team['stop'], $team['provisions']]);

        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(3, ['provisions' => 1])]), 'travel');
        $this->assertSame(['astrakhan', 0, 'city'], [$result['arrived'], $team['provisions'], $team['status']]);
    }

    public function test_a_city_heals_remembers_the_team_and_tells_the_board(): void
    {
        [$game, $team, $result] = $this->act($this->rules(), $this->game(['contarini' => $this->onRoad(3, ['health' => 2])]), 'travel');

        $this->assertSame(['astrakhan', 4, 4, 5, 'city'], [$result['arrived'], $team['stop'], $team['last_city'], $team['health'], $team['status']]);
        $this->assertSame(['type' => 'arrived', 'flag' => 'contarini', 'stop' => 4], array_diff_key($this->lastEvent($game, 'arrived'), ['turn' => 1]));
    }

    public function test_almaliq_buys_everything_and_the_silver_is_the_score(): void
    {
        $rules = $this->rules();
        $game = $this->game([
            'contarini' => $this->onRoad(19, ['transport' => 'donkeys', 'silver' => 10, 'goods' => ['linen' => 1, 'cloth' => 2, 'furs' => 1]]),
            'pisani' => $this->onRoad(19, ['transport' => 'donkeys', 'silver' => 40, 'health' => 3]),
        ]);

        [$game, $team, $result] = $this->act($rules, $game, 'travel');
        $this->assertSame(10 + 6 + 2 * 10 + 11, $team['silver']);           // Almaliq buys at price - 1
        $this->assertSame([47, 'finished', ['linen' => 0, 'cloth' => 0, 'furs' => 0], true], [$team['score'], $team['status'], $team['goods'], $result['finished']]);
        $this->assertRefused('arrived', fn () => $rules->act($game, 'contarini', 'buy', ['item' => 'linen']));   // home while the others travel
        $this->assertSame('playing', $game['phase']);
        $this->assertRefused('finished', fn () => $rules->act($rules->finish($game), 'contarini', 'buy', ['item' => 'linen']));

        [$game] = $this->act($rules, $game, 'travel', [], 'pisani');
        $this->assertSame('finished', $game['phase']);                       // the last team in ends the game
        $this->assertSame([['flag' => 'contarini', 'score' => 47, 'rank' => 1], ['flag' => 'pisani', 'score' => 40, 'rank' => 2]], $rules->ranking($game['teams']));
    }

    public function test_the_ranking_puts_almaliq_first_then_how_far_each_team_got(): void
    {
        $game = $this->game([
            'stayed' => ['silver' => 90],                                                     // rich, never left Tana
            'far' => $this->onRoad(17, ['silver' => 5]),
            'near_rich' => $this->onRoad(9, ['silver' => 30]),
            'near_poor' => $this->onRoad(9, ['silver' => 20, 'health' => 5]),
            'near_poor_hurt' => $this->onRoad(9, ['silver' => 20, 'health' => 3]),
            'arrived_low' => ['stop' => 20, 'status' => 'finished', 'score' => 20, 'silver' => 20, 'health' => 5],
            'arrived_high' => ['stop' => 20, 'status' => 'finished', 'score' => 60, 'silver' => 60, 'health' => 2],
        ]);

        $ranking = $this->rules()->ranking($game['teams']);

        $this->assertSame(['arrived_high', 'arrived_low', 'far', 'near_rich', 'near_poor', 'near_poor_hurt', 'stayed'], array_column($ranking, 'flag'));
        $this->assertSame([60, 20, null, null, null, null, null], array_column($ranking, 'score'));   // still on the road: no score yet
        $this->assertSame([1, 2, 3, 4, 5, 6, 7], array_column($ranking, 'rank'));
    }

    public function test_teams_equal_on_the_whole_key_share_a_place(): void
    {
        $arrived = ['stop' => 20, 'status' => 'finished', 'score' => 30, 'silver' => 30];
        $game = $this->game([
            'a' => $arrived, 'b' => $arrived, 'c' => ['health' => 2] + $arrived,
            'd' => $this->onRoad(4, ['silver' => 12]), 'e' => $this->onRoad(4, ['silver' => 12]), 'f' => $this->onRoad(4, ['silver' => 11]),
        ]);

        $this->assertSame([1, 1, 3, 4, 4, 6], array_column($this->rules()->ranking($game['teams']), 'rank'));
    }

    public function test_after_the_end_a_team_on_the_road_ranks_by_its_score_where_it_stands(): void
    {
        $game = $this->rules()->finish($this->game([
            'silver_only' => $this->onRoad(8, ['silver' => 20]),
            'with_furs' => $this->onRoad(8, ['silver' => 12, 'goods' => ['furs' => 2]]),           // 12 + 2 x 11
        ]));

        $this->assertSame([['flag' => 'with_furs', 'score' => 34, 'rank' => 1], ['flag' => 'silver_only', 'score' => 20, 'rank' => 2]], $this->rules()->ranking($game['teams']));
    }

    public function test_the_teachers_end_scores_a_team_still_on_its_way_with_its_goods_at_almaliq_prices(): void
    {
        $game = $this->rules()->finish($this->game(['contarini' => $this->onRoad(8, ['silver' => 12, 'goods' => ['furs' => 2]])]));

        $this->assertSame(['finished', 12 + 2 * 11, 8], [$game['phase'], $game['teams'][0]['score'], $game['teams'][0]['stop']]);
    }

    public function test_nothing_moves_before_the_start_or_after_the_end_and_a_pending_card_comes_first(): void
    {
        $rules = $this->rules();
        $this->assertRefused('not_playing', fn () => $rules->act($this->game(['contarini' => []], ['phase' => 'lobby']), 'contarini', 'buy', ['item' => 'provisions']));
        $this->assertRefused('finished', fn () => $rules->act($this->game(['contarini' => []], ['phase' => 'finished']), 'contarini', 'buy', ['item' => 'provisions']));
        $this->assertRefused('not_joined', fn () => $rules->act($this->game(), 'pisani', 'buy', ['item' => 'provisions']));

        $pending = $this->game(['contarini' => $this->onRoad(1, ['card' => ['id' => 'lame_animal', 'land' => 'steppe', 'options' => ['a', 'b', 'c']]])]);
        $this->assertRefused('card_pending', fn () => $rules->act($pending, 'contarini', 'travel'));
    }

    public function test_a_flag_is_fixed_once_taken_and_fifteen_teams_fill_the_game(): void
    {
        $rules = $this->rules();
        $game = $rules->join($rules->newGame(), 'contarini', 5);
        $this->assertSame(['contarini', 5], [$game['teams'][0]['flag'], $game['teams'][0]['joined_at']]);
        $this->assertRefused('flag_taken', fn () => $rules->join($game, 'contarini', 6));

        foreach (range(2, 15) as $n) {
            $game = $rules->join($game, "family{$n}", 6);
        }
        $this->assertRefused('game_full', fn () => $rules->join($game, 'family16', 7));
        $this->assertRefused('finished', fn () => $rules->join($rules->finish($rules->newGame()), 'contarini', 7));
    }

    public function test_the_teacher_lets_a_team_join_again_on_another_tablet_with_everything_it_had(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => $this->onRoad(9, ['silver' => 17]), 'pisani' => []]);

        $released = $rules->release($game, 'contarini');
        $team = $released['teams'][0];
        $this->assertSame([1, true, 9, 17], [$team['epoch'], $team['released'], $team['stop'], $team['silver']]);
        $this->assertSame($released, $rules->release($released, 'nobody'));            // an unknown flag changes nothing

        $back = $rules->join($released, 'contarini', 2000);
        $this->assertSame([1, false, 9, 17, 2], [$back['teams'][0]['epoch'], $back['teams'][0]['released'], $back['teams'][0]['stop'], $back['teams'][0]['silver'], count($back['teams'])]);
        $this->assertRefused('flag_taken', fn () => $rules->join($back, 'contarini', 2001));

        $ended = $rules->release($rules->finish($game), 'contarini');                    // after the end it may still come back for the podium
        $this->assertFalse($rules->join($ended, 'contarini', 2002)['teams'][0]['released']);
    }

    public function test_the_teacher_starts_moves_the_turn_and_resets_to_the_same_teams_at_tana(): void
    {
        $rules = $this->rules();
        $lobby = $rules->join($rules->newGame(), 'contarini', 5);
        $this->assertRefused('not_playing', fn () => $rules->nextTurn($lobby));

        $game = $rules->nextTurn($rules->start($lobby));
        $this->assertSame(['playing', 2], [$game['phase'], $game['turn']]);
        $this->assertSame($game, $rules->start($game));                       // a second Start changes nothing

        $game['teams'][0] = $this->onRoad(5) + $game['teams'][0];
        $reset = $rules->reset($game);
        $this->assertSame(['lobby', 0, [], 'contarini', 0, 40], [$reset['phase'], $reset['turn'], $reset['events'], $reset['teams'][0]['flag'], $reset['teams'][0]['stop'], $reset['teams'][0]['silver']]);
    }
}
