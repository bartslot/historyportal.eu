<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

/** The event cards a stop deals and the teacher's raid, with dice that roll what each test says. */
class CaravanCardsAndRaidTest extends CaravanRulesCase
{
    private const PENDING = ['id' => null, 'land' => 'steppe', 'options' => ['a', 'b', 'c']];

    /** A team on the road with this card waiting for its answer. */
    private function holding(string $card, array $over = [], int $stop = 1): array
    {
        return $this->game(['contarini' => $this->onRoad($stop, ['card' => ['id' => $card] + self::PENDING] + $over)]);
    }

    public function test_a_question_mark_deals_a_card_from_its_lands_deck_and_it_must_be_answered_first(): void
    {
        $rules = $this->rules(2);                                               // the second steppe card
        [$game, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(0)]), 'travel');

        $this->assertSame(['id' => 'riders_gift', 'land' => 'steppe', 'options' => ['a', 'b', 'c']], $result['card']);
        $this->assertSame($result['card'], $team['card']);
        $this->assertRefused('card_pending', fn () => $rules->act($game, 'contarini', 'buy', ['item' => 'provisions']));

        [, $team, $result] = $this->act($rules, $game, 'choose', ['option' => 'a']);
        $this->assertSame([37, null], [$team['silver'], $team['card']]);
        $this->assertSame(['id' => 'riders_gift', 'option' => 'a', 'roll' => null, 'changes' => ['silver' => -3]], $team['card_result']);
        $this->assertSame(['roll' => null, 'changes' => ['silver' => -3]], $result);
    }

    public function test_an_interpreter_talks_the_price_down(): void
    {
        $rules = $this->rules();
        [, $team] = $this->act($rules, $this->holding('riders_gift', ['interpreter' => true]), 'choose', ['option' => 'a']);
        $this->assertSame(39, $team['silver']);

        [, $team] = $this->act($rules, $this->holding('lost_track', ['interpreter' => true]), 'choose', ['option' => 'b']);
        $this->assertSame([40, []], [$team['silver'], $team['card_result']['changes']]);
        [, $team] = $this->act($rules, $this->holding('lost_track'), 'choose', ['option' => 'b']);
        $this->assertSame(38, $team['silver']);
    }

    public function test_a_spare_axle_cancels_the_broken_axle_and_is_used_up(): void
    {
        [, $team, $result] = $this->act($this->rules(1), $this->game(['contarini' => $this->onRoad(0, ['spare_axle' => true])]), 'travel');

        $this->assertNull($team['card']);
        $this->assertFalse($team['spare_axle']);
        $this->assertSame(['id' => 'broken_axle', 'option' => null, 'roll' => null, 'changes' => [], 'cancelled_by' => 'spare_axle'], $result['card_result']);
    }

    public function test_donkeys_find_the_path_in_the_snow(): void
    {
        [, $team, $result] = $this->act($this->rules(1), $this->game(['contarini' => $this->onRoad(16, ['transport' => 'donkeys'])]), 'travel');

        $this->assertSame([null, 'donkeys'], [$team['card'], $result['card_result']['cancelled_by']]);
    }

    public function test_the_volga_always_deals_its_own_card_and_swimming_risks_a_good_on_a_roll(): void
    {
        $rules = $this->rules(2, 3);
        [$game, $team] = $this->act($rules, $this->game(['contarini' => $this->onRoad(2, ['goods' => ['furs' => 2]])]), 'travel');
        $this->assertSame('volga', $team['card']['id']);                       // a deck of one: no roll to draw it

        [, $team, $result] = $this->act($rules, $game, 'choose', ['option' => 'c']);
        $this->assertSame([2, ['goods' => ['furs' => -1]], 1], [$result['roll'], $result['changes'], $team['goods']['furs']]);
        [, $team, $result] = $this->act($rules, $game, 'choose', ['option' => 'c']);
        $this->assertSame([3, [], 2], [$result['roll'], $result['changes'], $team['goods']['furs']]);
    }

    public function test_a_rolled_danger_hurts_only_on_its_numbers(): void
    {
        $rules = $this->rules(3, 4);
        [, $team] = $this->act($rules, $this->holding('dry_well', [], 9), 'choose', ['option' => 'c']);
        $this->assertSame(4, $team['health']);
        [, $team] = $this->act($rules, $this->holding('dry_well', [], 9), 'choose', ['option' => 'c']);
        $this->assertSame(5, $team['health']);
    }

    public function test_what_a_team_does_not_have_it_cannot_give_but_another_option_is_always_open(): void
    {
        $rules = $this->rules();
        $poor = $this->holding('broken_axle', ['silver' => 2]);
        $this->assertRefused('no_silver', fn () => $rules->act($poor, 'contarini', 'choose', ['option' => 'b']));
        $this->assertRefused('no_goods', fn () => $rules->act($poor, 'contarini', 'choose', ['option' => 'c']));
        [, $team] = $this->act($rules, $poor, 'choose', ['option' => 'a']);
        $this->assertSame(8, $team['provisions']);
    }

    public function test_a_card_takes_what_provisions_there_are_and_running_out_is_not_caught(): void
    {
        [, $team, $result] = $this->act($this->rules(), $this->holding('broken_axle', ['provisions' => 1]), 'choose', ['option' => 'a']);

        $this->assertSame([0, 'road', 1, false], [$team['provisions'], $team['status'], $team['stop'], isset($result['caught'])]);
    }

    public function test_herders_trade_apples_for_silver_or_a_good(): void
    {
        $rules = $this->rules();
        [, $team] = $this->act($rules, $this->holding('herders_apples', [], 17), 'choose', ['option' => 'a']);
        $this->assertSame([39, 13], [$team['silver'], $team['provisions']]);
        [, $team] = $this->act($rules, $this->holding('herders_apples', ['goods' => ['linen' => 1]], 17), 'choose', ['option' => 'b']);
        $this->assertSame([0, 16], [$team['goods']['linen'], $team['provisions']]);
    }

    public function test_a_card_that_takes_the_last_health_catches_the_team_and_a_double_tap_answers_once(): void
    {
        $rules = $this->rules();
        [$game, $team, $result] = $this->act($rules, $this->holding('lame_animal', ['health' => 1, 'last_city' => 0]), 'choose', ['option' => 'b']);

        $this->assertTrue($result['caught']);
        $this->assertSame([0, 'city', 2, true], [$team['stop'], $team['status'], $team['health'], $team['card_result']['caught']]);
        [$again] = $rules->act($game, 'contarini', 'choose', ['option' => 'b']);
        $this->assertSame($game['teams'], $again['teams']);
    }

    public function test_saray_asks_its_toll_on_arrival_and_showing_the_pass_can_get_the_team_caught_there(): void
    {
        $rules = $this->rules(1, 5);                                            // Saray's news before its card, then the die for the pass
        [$game, $team, $result] = $this->act($rules, $this->game(['contarini' => $this->onRoad(4, ['goods' => ['cloth' => 2]])]), 'travel');
        $this->assertSame(['saray', 'saray_toll', 'river', 5], [$result['arrived'], $team['card']['id'], $team['card']['land'], $team['last_city']]);
        $this->assertRefused('card_pending', fn () => $rules->act($game, 'contarini', 'sell', ['item' => 'cloth']));

        [, $team, $result] = $this->act($rules, $game, 'choose', ['option' => 'c']);
        $this->assertSame([5, true, 5, 'city', 9, 2, 1], [$result['roll'], $result['caught'], $team['stop'], $team['status'], $team['provisions'], $team['health'], $team['goods']['cloth']]);

        [, $team] = $this->act($this->rules(), $this->holding('saray_toll', ['interpreter' => true, 'status' => 'city', 'stop' => 5]), 'choose', ['option' => 'a']);
        $this->assertSame(39, $team['silver']);
    }

    public function test_raiders_send_every_team_on_the_road_in_their_land_running_for_shelter(): void
    {
        // Dice in team order: Pisani's camels are caught in the open (3: robbed); Doria's cart balks (2)
        // and is caught in the open (6); Grimaldi's donkeys refuse (1) but stand in the dunes; Zeno runs
        // into Urgench and hears its news (1).
        $rules = $this->rules(3, 2, 6, 1, 1);
        $game = $this->game([
            'contarini' => $this->onRoad(8, ['provisions' => 4]),                                    // horses: Emba to the dunes
            'pisani' => $this->onRoad(8, ['transport' => 'camels', 'silver' => 41, 'goods' => ['linen' => 3, 'cloth' => 1]]),
            'doria' => $this->onRoad(8, ['transport' => 'oxcart', 'last_city' => 6, 'goods' => ['cloth' => 2]]),
            'grimaldi' => $this->onRoad(10, ['transport' => 'donkeys']),
            'spinola' => $this->onRoad(12, ['transport' => 'camels', 'last_city' => 12]),            // at Urgench's gate
            'zeno' => $this->onRoad(11, ['health' => 3, 'last_city' => 6]),                         // the well, a stop from Urgench
            'cornaro' => ['stop' => 6, 'last_city' => 6],                                           // in Saraichuk: safe
            'morosini' => $this->onRoad(13),                                                        // on the road past Urgench
        ]);

        $game = $rules->raid($game, 'desert');
        $raid = end($game['events']);
        $this->assertSame(['type' => 'raid', 'land' => 'desert'], array_intersect_key($raid, ['type' => 0, 'land' => 0]));
        $this->assertSame([
            ['flag' => 'contarini', 'outcome' => 'shelter', 'to_stop' => 10, 'rolls' => []],
            ['flag' => 'pisani', 'outcome' => 'robbed', 'to_stop' => 8, 'rolls' => [3], 'lost' => ['silver' => 20, 'goods' => ['linen' => 1, 'cloth' => 0, 'furs' => 0]]],
            ['flag' => 'doria', 'outcome' => 'caught', 'to_stop' => 6, 'rolls' => [2, 6]],
            ['flag' => 'grimaldi', 'outcome' => 'safe', 'to_stop' => 10, 'rolls' => [1]],
            ['flag' => 'spinola', 'outcome' => 'safe', 'to_stop' => 12, 'rolls' => []],
            ['flag' => 'zeno', 'outcome' => 'shelter', 'to_stop' => 12, 'rolls' => []],
        ], $raid['results']);

        [$contarini, $pisani, $doria, $grimaldi, , $zeno, $cornaro] = $game['teams'];
        $this->assertSame(3, $contarini['provisions']);                          // waiting it out costs a provision
        $this->assertSame([21, ['linen' => 2, 'cloth' => 1, 'furs' => 0]], [$pisani['silver'], $pisani['goods']]);
        $this->assertSame(['city', 1, 10], [$doria['status'], $doria['goods']['cloth'], $doria['provisions']]);   // caught keeps its food (S42)
        $this->assertSame(9, $grimaldi['provisions']);
        $this->assertSame(['city', 5, 12], [$zeno['status'], $zeno['health'], $zeno['last_city']]);   // ran into Urgench
        $this->assertSame([6, 'city', 0], [$cornaro['stop'], $cornaro['status'], $cornaro['provisions']]);
        $this->assertSame(13, $game['teams'][7]['stop']);
    }

    public function test_an_ox_cart_that_does_run_makes_one_stop_and_raids_wait_for_the_start(): void
    {
        $game = $this->rules(3)->raid($this->game(['contarini' => $this->onRoad(9, ['transport' => 'oxcart'])]), 'desert');
        $this->assertSame(['shelter', 10], [end($game['events'])['results'][0]['outcome'], $game['teams'][0]['stop']]);

        $this->assertRefused('not_playing', fn () => $this->rules()->raid($this->game([], ['phase' => 'lobby']), 'desert'));
    }
}
