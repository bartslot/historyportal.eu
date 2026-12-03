<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanTeam;

/**
 * The caravan rules on the road from Tana to Almaliq: start, the market, the stable, the gate, own
 * pace, being caught, the cities, the end. Cards and raids: CaravanCardsAndRaidTest; moving prices,
 * news, the leg ahead and orders: CaravanCityPlansTest.
 */
class CaravanRulesTest extends CaravanRulesCase
{
    public function test_every_team_starts_at_tana_with_sixty_silver_five_health_and_nothing_else(): void
    {
        $team = $this->rules()->newTeam('contarini', 1733150000);

        $this->assertSame(['stop' => 0, 'last_city' => 0, 'status' => 'city', 'silver' => 60, 'health' => 5, 'provisions' => 0, 'transport' => 'none'],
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

    public function test_a_city_buys_provisions_back_for_one_less(): void
    {
        $rules = $this->rules();
        $fed = $this->game(['contarini' => ['stop' => 6, 'last_city' => 6, 'transport' => 'camels', 'silver' => 1, 'provisions' => 8]]);   // Saraichuk: provisions 2

        [$game, $team] = $this->act($rules, $fed, 'sell', ['item' => 'provisions']);
        [, $team] = $this->act($rules, $game, 'sell', ['item' => 'provisions']);
        $this->assertSame([3, 6], [$team['silver'], $team['provisions']]);        // still the 6 its camels eat to Urgench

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
        $this->assertRefused('no_silver', fn () => $rules->act($poor, 'contarini', 'buy', ['item' => 'cloth']));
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
        $rules = $this->rules(3, 3, 1, 3, 3, 3);                            // the cards drawn on the way, Saray's news (1: drought)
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
        $rules = $this->rules(1);                                                // Otrar's news
        [$game, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(15, ['transport' => 'oxcart'])]), 'travel');
        $this->assertSame(['otrar', true, 'none', 40], [$result['arrived'], $result['cart_left'], $team['transport'], $team['silver']]);
        $this->assertRefused('no_transport', fn () => $rules->act($game, 'contarini', 'leave'));

        $stubborn = $this->game(['contarini' => ['stop' => 16, 'last_city' => 16, 'transport' => 'oxcart']]);
        $this->assertRefused('mountains_oxcart', fn () => $rules->act($stubborn, 'contarini', 'leave'));
        $this->assertRefused('not_here', fn () => $rules->act($stubborn, 'contarini', 'buy_transport', ['kind' => 'oxcart']));
    }

    public function test_every_team_travels_at_its_own_pace_and_nobody_waits_for_anybody(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => $this->onRoad(1), 'pisani' => $this->onRoad(2), 'doria' => ['transport' => 'horses', 'provisions' => 5]]);
        $this->assertArrayNotHasKey('turn', $game);

        [$game] = $this->act($rules, $game, 'travel', ['from' => 1]);
        [$game, $team] = $this->act($rules, $game, 'travel', ['from' => 2]);     // straight on: no turn to wait for
        $this->assertSame([3, 'volga', 2], [$team['stop'], $team['card']['id'], $game['teams'][1]['stop']]);
        $this->assertSame(['1 travel 2', '2 travel 3'], $team['log']);         // each line starts with the stop it was sent from
        $this->assertRefused('not_on_road', fn () => $rules->act($game, 'doria', 'travel'));   // still in Tana: leave first

        [$game, $team] = $this->act($rules, $game, 'travel', [], 'pisani');
        $this->assertSame(3, $team['stop']);
    }

    public function test_a_double_tap_on_travel_moves_one_stop_only(): void
    {
        $rules = $this->rules();
        [$game, $team] = $this->act($rules, $this->game(['contarini' => $this->onRoad(6, ['transport' => 'camels'])]), 'travel', ['from' => 6]);
        $this->assertSame(7, $team['stop']);

        $this->assertRefused('stale_move', fn () => $rules->act($game, 'contarini', 'travel', ['from' => 6]));
        $this->assertRefused('stale_move', fn () => $rules->act($game, 'contarini', 'travel', ['from' => '9']));
        [, $team] = $this->act($rules, $game, 'travel', ['from' => '7']);          // the stop the device now shows
        $this->assertSame(8, $team['stop']);
        [, $team] = $this->act($rules, $game, 'travel');                         // no stop sent: as before
        $this->assertSame(8, $team['stop']);

        $card = $this->game(['contarini' => $this->onRoad(3, ['card' => ['id' => 'volga', 'land' => 'steppe', 'options' => ['a', 'b', 'c']]])]);
        $this->assertRefused('stale_move', fn () => $rules->act($card, 'contarini', 'travel', ['from' => 2]));   // the second tap that dealt the card: silent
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
        $this->assertSame([6, 'city', 2, 2, 40], [$team['stop'], $team['status'], $team['provisions'], $team['health'], $team['silver']]);   // no free food, no silver (S42)
        $this->assertSame(['health' => 2], CaravanBoard::CAUGHT);
        $this->assertSame(['linen' => 1, 'cloth' => 2, 'furs' => 3], $team['goods']);   // the largest stack, first of a tie
        $this->assertSame(['type' => 'caught', 'flag' => 'contarini', 'stop' => 6], $this->said($this->lastEvent($game, 'caught')));
        $this->assertSame(['9 travel'], $team['log']);
    }

    public function test_a_team_stranded_at_otrar_without_animals_gets_exactly_what_the_cheapest_way_on_costs(): void
    {
        $rules = $this->rules(6, 6);                                             // Otrar's news, twice: the khan's tax
        $cart = $this->onRoad(15, ['transport' => 'oxcart', 'silver' => 1, 'provisions' => 3]);   // the road costs a cart 2

        [$game, $team] = $this->act($rules, $this->game(['contarini' => $cart]), 'travel');
        $this->assertSame([16, 'none', 9, 1], [$team['last_city'], $team['transport'], $team['silver'], $team['provisions']]);   // donkeys 3 + 3 provisions at 2
        $this->assertSame(['type' => 'family_money', 'flag' => 'contarini', 'amount' => 8, 'for' => 'animals'], $this->said($this->lastEvent($game, 'family_money')));

        [$game] = $this->act($rules, $game, 'buy_transport', ['kind' => 'donkeys']);
        foreach (range(1, 3) as $n) {
            [$game, $team] = $this->act($rules, $game, 'buy', ['item' => 'provisions']);
        }
        $this->assertSame(['donkeys', 0, 4], [$team['transport'], $team['silver'], $team['provisions']]);   // what donkeys eat to Almaliq
        $this->assertCount(1, array_filter($game['events'], fn (array $e): bool => $e['type'] === 'family_money'));
        $this->assertSame('road', $this->act($rules, $game, 'leave')[1]['status']);

        [, $team] = $this->act($rules, $this->game(['contarini' => ['goods' => ['cloth' => 1]] + $cart]), 'travel');
        $this->assertSame(4, $team['silver']);                                   // its cloth fetches 5 at Otrar: 5 less from home
    }

    public function test_a_team_without_animals_gets_the_cheapest_animal_and_its_food_after_every_city_act(): void
    {
        $rules = $this->rules();
        $saraichuk = $this->game(['contarini' => ['stop' => 6, 'last_city' => 6, 'silver' => 3]]);   // camels 4 + 6 provisions at 2

        [$game, $team] = $this->act($rules, $saraichuk, 'buy', ['item' => 'provisions']);
        $this->assertSame([14, 1], [$team['silver'], $team['provisions']]);
        $this->assertSame(['type' => 'family_money', 'flag' => 'contarini', 'amount' => 13, 'for' => 'animals'], $this->said($this->lastEvent($game, 'family_money')));
        $stranded = fn (array $over): ?array => CaravanTeam::stranded($this->game(['contarini' => $over])['teams'][0], []);
        $this->assertSame([null, 1, null], [$stranded(['silver' => 10]), $stranded(['silver' => 9])['amount'], $stranded(['silver' => 0, 'goods' => ['cloth' => 2]])]);   // Tana: horses 6 + 4 provisions; goods count
        $this->assertSame([null, null], [$stranded($this->onRoad(2, ['transport' => 'none', 'silver' => 0])), $stranded(['stop' => 20, 'status' => 'finished', 'silver' => 0])]);
        $this->assertSame(['amount' => 11, 'for' => 'animals'], $stranded(['stop' => 16, 'last_city' => 16, 'transport' => 'oxcart', 'silver' => 0]));   // a cart cannot climb: donkeys 3 + 4 provisions

        // Food it does not need counts at the sell-back price: no silver from buying it and selling it back.
        [$game] = $this->act($rules, $this->game(['contarini' => ['silver' => 10]]), 'buy', ['item' => 'provisions']);
        foreach (range(2, 10) as $n) {
            [$game, $team] = $this->act($rules, $game, 'buy', ['item' => 'provisions']);
        }
        $this->assertSame([0, 10, null], [$team['silver'], $team['provisions'], $this->lastEvent($game, 'family_money')]);
        // Selling its own animals and buying them back: its family pays the loss, nothing more.
        $camels = $this->game(['contarini' => ['stop' => 6, 'last_city' => 6, 'transport' => 'camels', 'silver' => 0, 'provisions' => 6]]);
        [$game, $team] = $this->act($rules, $camels, 'sell_transport');
        $this->assertSame([4, 2], [$team['silver'], $this->lastEvent($game, 'family_money')['amount']]);
        [, $team] = $this->act($rules, $game, 'buy_transport', ['kind' => 'camels']);
        $this->assertSame(['camels', 0], [$team['transport'], $team['silver']]);

        $almaliq = $this->game(['contarini' => ['stop' => 20, 'last_city' => 20]]);
        $this->assertRefused('not_here', fn () => $rules->act($almaliq, 'contarini', 'sell_transport'));
        $this->assertNull(CaravanBoard::cheapestAnimal('almaliq'));
        $this->assertSame(3, CaravanBoard::cheapestAnimal('otrar'));
    }

    /**
     * The tester's locks: caught again and again at Saraichuk by drought or camel sickness (round 4,
     * S41), then a team that kept its horses looping 746 times on a family's 1 silver (round 5, S51).
     */
    public function test_a_caught_team_that_keeps_its_horses_gets_their_food_from_its_family_so_it_is_never_stuck(): void
    {
        $rules = $this->rules();
        $astrakhan = $this->game(['contarini' => $this->onRoad(4, ['last_city' => 4, 'provisions' => 0, 'silver' => 0])]);
        [$game, $team] = $this->act($rules, $astrakhan, 'travel');                    // the river to Saray costs a horse 1
        $this->assertSame(['type' => 'family_money', 'flag' => 'contarini', 'amount' => 1, 'for' => 'provisions'], $this->said($this->lastEvent($game, 'family_money')));
        $this->assertSame([4, 'horses', 1], [$team['stop'], $team['transport'], $team['silver']]);   // not the cart swap that was "free" (2 - 3 + 1)

        foreach (['drought' => [45, 24], 'camel_sickness' => [33, 18]] as $news => [$amount, $need]) {
            $broke = $this->game(['contarini' => $this->onRoad(9, ['last_city' => 6, 'provisions' => 0, 'silver' => 3, 'news' => ['id' => $news, 'city' => 6]])]);

            [$game, $team] = $this->act($rules, $broke, 'travel');
            $this->assertSame([6, 'city', 0, 3 + $amount], [$team['stop'], $team['status'], $team['provisions'], $team['silver']]);
            $this->assertSame(['amount' => $amount, 'for' => 'provisions'], array_intersect_key($this->lastEvent($game, 'family_money'), ['amount' => 0, 'for' => 0]));

            foreach (range(1, $need) as $n) {
                [$game, $team] = $this->act($rules, $game, 'buy', ['item' => 'provisions']);
            }
            $this->assertSame([0, $need], [$team['silver'], CaravanTeam::leg($team)['need']['horses']]);
            [, $team] = $this->act($rules, $game, 'leave');
            $this->assertSame(['road', 'horses', $need], [$team['status'], $team['transport'], $team['provisions']]);   // the whole desert paid for
        }
    }

    /** Fix round 5, S52: the family pays on arriving (caught included), not after buying goods or taking an order. */
    public function test_a_broke_team_with_animals_cannot_pump_a_price_or_have_its_deposits_paid(): void
    {
        $rules = $this->rules();
        $paid = $this->game(['contarini' => ['stop' => 6, 'last_city' => 6, 'transport' => 'horses', 'silver' => 36, 'provisions' => 0]]);   // just what 18 provisions cost

        [$game, $team] = $this->act($rules, $paid, 'buy', ['item' => 'linen']);
        [$game, $team] = $this->act($rules, $game, 'take_order', ['order' => 'saraichuk_linen']);
        $this->assertSame([36 - 7 - 5, null], [$team['silver'], $this->lastEvent($game, 'family_money')]);   // no spread, no deposit from home

        [$game] = $this->act($rules, $game, 'leave');
        [$game, $team, $result] = $this->act($rules, $game, 'travel');                 // no food: caught at the Ural bridge
        $this->assertSame([true, 6, 0], [$result['caught'], $team['stop'], $team['goods']['linen']]);   // the linen is lost
        $this->assertSame(['amount' => 36 - 24, 'for' => 'provisions'], array_intersect_key($this->lastEvent($game, 'family_money'), ['amount' => 0, 'for' => 0]));   // the food only
    }

    public function test_landing_on_the_last_provision_is_fine_only_a_stop_the_team_cannot_pay_catches_it(): void
    {
        $rules = $this->rules(3, 1);                                             // a steppe card, Astrakhan's news
        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(0, ['provisions' => 1])]), 'travel');
        $this->assertSame([false, 1, 0, 'road'], [isset($result['caught']), $team['stop'], $team['provisions'], $team['status']]);

        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(1, ['provisions' => 0])]), 'travel');
        $this->assertSame([true, 0, 0], [$result['caught'], $team['stop'], $team['provisions']]);

        [, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(3, ['provisions' => 1])]), 'travel');
        $this->assertSame(['astrakhan', 0, 'city'], [$result['arrived'], $team['provisions'], $team['status']]);
    }

    public function test_a_city_heals_remembers_the_team_and_tells_the_board(): void
    {
        [$game, $team, $result] = $this->act($this->rules(1), $this->game(['contarini' => $this->onRoad(3, ['health' => 2])]), 'travel');

        $this->assertSame(['astrakhan', 4, 4, 5, 'city'], [$result['arrived'], $team['stop'], $team['last_city'], $team['health'], $team['status']]);
        $this->assertSame(['type' => 'arrived', 'flag' => 'contarini', 'stop' => 4], $this->said($this->lastEvent($game, 'arrived')));
        $this->assertSame(['id' => 'drought', 'city' => 4], $team['news']);
    }

    public function test_almaliq_buys_everything_and_the_silver_is_the_score(): void
    {
        $rules = $this->rules();
        $game = $this->game([
            'contarini' => $this->onRoad(19, ['transport' => 'donkeys', 'silver' => 10, 'goods' => ['linen' => 1, 'cloth' => 2, 'furs' => 1]]),
            'pisani' => $this->onRoad(19, ['transport' => 'donkeys', 'silver' => 40, 'health' => 3]),
        ]);

        [$game, $team, $result] = $this->act($rules, $game, 'travel');
        $this->assertSame(10 + 7 + 2 * 11 + 12, $team['silver']);           // Almaliq buys at price - 1
        $this->assertSame([51, 'finished', ['linen' => 0, 'cloth' => 0, 'furs' => 0], true], [$team['score'], $team['status'], $team['goods'], $result['finished']]);
        $this->assertRefused('arrived', fn () => $rules->act($game, 'contarini', 'buy', ['item' => 'linen']));   // home while the others travel
        $this->assertSame('playing', $game['phase']);
        $this->assertRefused('finished', fn () => $rules->act($rules->finish($game), 'contarini', 'buy', ['item' => 'linen']));

        [$game] = $this->act($rules, $game, 'travel', [], 'pisani');
        $this->assertSame('finished', $game['phase']);                       // the last team in ends the game
        $this->assertSame([['flag' => 'contarini', 'score' => 51, 'rank' => 1], ['flag' => 'pisani', 'score' => 40, 'rank' => 2]], $rules->ranking($game['teams']));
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
            'silver_only' => $this->onRoad(8, ['silver' => 20, 'last_city' => 6]),
            'with_furs' => $this->onRoad(8, ['silver' => 12, 'last_city' => 6, 'goods' => ['furs' => 2]]),   // 12 + 2 x 5 at Saraichuk
        ]));

        $this->assertSame([['flag' => 'with_furs', 'score' => 22, 'rank' => 1], ['flag' => 'silver_only', 'score' => 20, 'rank' => 2]], $this->rules()->ranking($game['teams']));
    }

    public function test_the_teachers_end_scores_a_team_still_on_its_way_at_the_prices_where_it_stands(): void
    {
        $game = $this->rules()->finish($this->game([
            'contarini' => $this->onRoad(8, ['silver' => 12, 'last_city' => 6, 'goods' => ['furs' => 2]]),   // on the road: its last city, Saraichuk
            'pisani' => ['transport' => 'horses', 'goods' => ['furs' => 4]],                                  // never left Tana
        ]));

        $this->assertSame(['finished', 12 + 2 * 5, 8], [$game['phase'], $game['teams'][0]['score'], $game['teams'][0]['stop']]);
        $this->assertSame(40 + 4 * 3, $game['teams'][1]['score']);                     // Tana's furs, not Almaliq's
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

    public function test_the_teacher_starts_every_team_hears_tanas_news_and_a_reset_starts_over_at_tana(): void
    {
        $rules = $this->rules(6, 1);
        $lobby = $rules->join($rules->join($rules->newGame(), 'contarini', 5), 'pisani', 5);
        $this->assertNull($lobby['teams'][0]['news']);                          // the lobby hears nothing

        $game = $rules->start($lobby);
        $this->assertSame(['playing', ['id' => 'tax', 'city' => 0], ['id' => 'drought', 'city' => 0]], [$game['phase'], $game['teams'][0]['news'], $game['teams'][1]['news']]);
        $this->assertSame($game, $rules->start($game));                       // a second Start changes nothing
        $this->assertArrayNotHasKey('turn', $game);

        $game['teams'][0] = $this->onRoad(5, ['orders' => [['id' => 'tana_linen']]]) + $game['teams'][0];
        $game = array_replace($game, ['market' => ['tana' => ['linen' => 3]], 'event_seq' => 7]);
        $reset = $rules->reset($game);
        $this->assertSame(['lobby', [], [], 7, 'contarini', 0, 60, null, []],
            [$reset['phase'], $reset['events'], $reset['market'], $reset['event_seq'], $reset['teams'][0]['flag'], $reset['teams'][0]['stop'], $reset['teams'][0]['silver'], $reset['teams'][0]['news'], $reset['teams'][0]['orders']]);
    }
}
