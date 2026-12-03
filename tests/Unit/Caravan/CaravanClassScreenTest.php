<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanActivity;
use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\CaravanRules;

/**
 * What the class screen shows of a team (docs/superpowers/specs/2026-12-03-caravan-class-screen-and-team-names.md):
 * the name its players typed (S61, S62), the city place its tablet is on (S63) and what it just did (S64).
 */
class CaravanClassScreenTest extends CaravanRulesCase
{
    private const NOW = 1_733_200_000;

    /** @return array{0: array, 1: array, 2: array} the game, the team, the result */
    private function did(CaravanRules $rules, array $game, string $action, array $input = [], int $now = self::NOW): array
    {
        [$game, $result] = $rules->act($game, 'contarini', $action, $input, $now);

        return [$game, $game['teams'][$rules->find($game, 'contarini')], $result];
    }

    private function lobby(): array
    {
        return (new CaravanRules)->newGame();
    }

    // S61: team names.

    public function test_a_typed_name_is_trimmed_cleaned_of_unseen_characters_and_cut_to_sixteen(): void
    {
        $this->assertSame('Wolves', CaravanActivity::cleanName("  Wol\u{200B}ves \u{200F}"));
        $this->assertSame('The Red Hats', CaravanActivity::cleanName("The\t\tRed \n Hats"));
        $this->assertSame('Émile Zolà ÄÖ 12', CaravanActivity::cleanName('Émile Zolà ÄÖ 12345'));   // 16 characters, not bytes
        $this->assertSame('abcdefghijklmno', CaravanActivity::cleanName('abcdefghijklmno pq'));        // no space left at the cut
        $this->assertNull(CaravanActivity::cleanName("  \u{200B}\u{00A0} "));
        $this->assertNull(CaravanActivity::cleanName(null));
        $this->assertNull(CaravanActivity::cleanName("\xff\xfe"));                                     // not text at all
    }

    public function test_a_team_joins_with_its_name_or_without_one(): void
    {
        $rules = $this->rules();
        $game = $rules->join($this->lobby(), 'contarini', self::NOW, '  Wolves ');
        $game = $rules->join($game, 'pisani', self::NOW, " \u{200B} ");
        $game = $rules->join($game, 'doria', self::NOW);

        $this->assertSame(['Wolves', null, null], array_column($game['teams'], 'name'));
        $this->assertSame([null, null], [$game['teams'][0]['screen'], $game['teams'][0]['last']]);
    }

    public function test_a_name_another_team_has_is_refused_whatever_its_case_and_the_flag_stays_free(): void
    {
        $rules = $this->rules();
        $game = $rules->join($this->lobby(), 'contarini', self::NOW, 'Wolves');

        $this->assertRefused('name_taken', fn () => $rules->join($game, 'pisani', self::NOW, ' wOLVES'));
        $this->assertSame('Another team already has that name.', CaravanRefused::MESSAGES['name_taken']);
        $this->assertSame(['contarini', 'pisani'], array_column($rules->join($game, 'pisani', self::NOW, 'Bears')['teams'], 'flag'));
    }

    public function test_a_team_let_in_again_keeps_its_name_and_a_reset_game_too(): void
    {
        $rules = $this->rules(1);
        $game = $rules->start($rules->join($this->lobby(), 'contarini', self::NOW, 'Wolves'));
        $released = $rules->release($game, 'contarini');

        $this->assertSame('Wolves', $rules->join($released, 'contarini', self::NOW, 'Sharks')['teams'][0]['name']);
        $this->assertSame('Wolves', $rules->reset($game)['teams'][0]['name']);
    }

    // S62: the teacher resets a name.

    public function test_the_teacher_resets_a_name_in_any_phase_but_finished(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => ['name' => 'Rude'], 'pisani' => ['name' => 'Bears']]);

        $reset = $rules->resetName($game, 'contarini');
        $this->assertSame([null, 'Bears'], array_column($reset['teams'], 'name'));
        $this->assertSame($game, $rules->resetName($game, 'medici'));                    // no such team: nothing changes
        $this->assertRefused('finished', fn () => $rules->resetName($rules->finish($game), 'contarini'));
    }

    // S63: which screen a team is on.

    public function test_look_notes_the_city_place_and_nothing_else(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => ['transport' => 'none', 'silver' => 0]]);   // broke, no animals: no family money for a look

        [$looked, $team, $result] = $this->did($rules, $game, 'look', ['screen' => 'market']);

        $this->assertSame(['market', [], [], 0], [$team['screen'], $result, $looked['events'], $team['silver']]);
        $this->assertSame([[], null], [$team['log'], $team['last']]);
        $this->assertSame($looked, $rules->act($looked, 'contarini', 'look', ['screen' => 'market'])[0]);   // the same screen again
    }

    public function test_look_on_the_road_in_almaliq_in_the_lobby_or_after_the_end_changes_nothing(): void
    {
        $rules = $this->rules();
        foreach ([
            $this->game(['contarini' => $this->onRoad(2)]),
            $this->game(['contarini' => ['stop' => 20, 'status' => 'finished', 'score' => 50]]),
            $this->game(['contarini' => []], ['phase' => 'lobby']),
            $this->game(['contarini' => []], ['phase' => 'finished']),
            $this->game(['contarini' => ['card' => ['id' => 'broken_axle', 'land' => 'steppe', 'options' => ['a', 'b', 'c']]]], ['phase' => 'finished']),
        ] as $game) {
            $this->assertSame([$game, []], $rules->act($game, 'contarini', 'look', ['screen' => 'stable']));
        }
        $game = $this->game();
        $this->assertSame($game, $rules->act($game, 'contarini', 'look', ['screen' => 'throne_room'])[0]);
    }

    public function test_arriving_in_a_city_or_being_caught_puts_the_team_on_the_square(): void
    {
        $road = $this->onRoad(3, ['screen' => 'gate']);
        [, $team] = $this->did($this->rules(1), $this->game(['contarini' => $road]), 'travel');
        $this->assertSame([4, 'square'], [$team['stop'], $team['screen']]);

        $hungry = $this->onRoad(2, ['screen' => 'market', 'provisions' => 0, 'last_city' => 0]);
        [, $team] = $this->did($this->rules(), $this->game(['contarini' => $hungry]), 'travel');
        $this->assertSame([0, 'square'], [$team['stop'], $team['screen']]);
    }

    // S64: what a team just did.

    public function test_buying_the_same_good_again_in_the_same_city_counts_up_and_anything_else_replaces_it(): void
    {
        $rules = $this->rules();
        $game = $this->game(['contarini' => ['transport' => 'oxcart']]);

        [$game] = $this->did($rules, $game, 'buy', ['item' => 'linen'], self::NOW);
        [$game] = $this->did($rules, $game, 'look', ['screen' => 'market'], self::NOW + 1);   // a look is not an act
        [$game, $team] = $this->did($rules, $game, 'buy', ['item' => 'linen'], self::NOW + 2);
        $this->assertSame(['action' => 'buy', 'item' => 'linen', 'count' => 2, 'at' => self::NOW + 2, 'stop' => 0], $team['last']);

        [$game, $team] = $this->did($rules, $game, 'sell', ['item' => 'linen']);
        $this->assertSame(['sell', 'linen', 1], [$team['last']['action'], $team['last']['item'], $team['last']['count']]);
        [, $team] = $this->did($rules, $game, 'buy', ['item' => 'linen']);
        $this->assertSame(1, $team['last']['count']);                                   // after a sell the count starts again

        $elsewhere = $this->game(['contarini' => ['transport' => 'oxcart', 'last' => ['action' => 'buy', 'item' => 'linen', 'count' => 4, 'at' => 1, 'stop' => 4]]]);
        [, $team] = $this->did($rules, $elsewhere, 'buy', ['item' => 'linen']);
        $this->assertSame(1, $team['last']['count']);                                   // the 4 were bought in another city
    }

    public function test_the_stable_the_inn_and_orders_are_written_down_with_what_they_were_about(): void
    {
        $rules = $this->rules();
        $last = fn (array $team): array => [$team['last']['action'], $team['last']['item'], $team['last']['count']];

        [$game, $team] = $this->did($rules, $this->game(['contarini' => ['transport' => 'oxcart']]), 'buy_transport', ['kind' => 'horses']);
        $this->assertSame(['buy_transport', 'horses', 1], $last($team));
        [, $team] = $this->did($rules, $game, 'sell_transport');
        $this->assertSame(['sell_transport', 'horses', 1], $last($team));             // the animals it sold
        [, $team] = $this->did($rules, $game, 'hire', ['item' => 'spare_axle']);
        $this->assertSame(['hire', 'spare_axle', 1], $last($team));
        [$game, $team] = $this->did($rules, $game, 'take_order', ['order' => 'tana_linen']);
        $this->assertSame(['take_order', 'tana_linen', 1], $last($team));
        $this->assertSame($game, $rules->act($game, 'contarini', 'take_order', ['order' => 'tana_linen'], self::NOW + 9)[0]);   // a double tap writes nothing
        [, $team] = $this->did($rules, $game, 'drop_order', ['order' => 'tana_linen']);
        $this->assertSame(['drop_order', 'tana_linen', 1], $last($team));
        [, $team] = $this->did($rules, $game, 'set_dials', ['pace' => 'fast']);
        $this->assertSame(['take_order', 'tana_linen', 1], $last($team));              // the dials are not news
    }

    public function test_a_card_answered_keeps_the_option_and_what_it_did(): void
    {
        $card = ['id' => 'broken_axle', 'land' => 'steppe', 'options' => ['a', 'b', 'c']];
        [, $team] = $this->did($this->rules(), $this->game(['contarini' => $this->onRoad(1, ['card' => $card])]), 'choose', ['option' => 'b']);

        $this->assertSame(['action' => 'choose', 'item' => 'b', 'count' => 1, 'at' => self::NOW, 'stop' => 1, 'card' => 'broken_axle', 'changes' => ['silver' => -3]], $team['last']);
    }

    public function test_reaching_a_city_delivers_its_orders_and_says_what_it_got_there(): void
    {
        $road = $this->onRoad(3);
        [, $team] = $this->did($this->rules(1), $this->game(['contarini' => $road]), 'travel');
        $this->assertSame(['arrived', 'astrakhan'], [$team['last']['action'], $team['last']['item']]);

        $loaded = $this->onRoad(11, ['transport' => 'camels', 'goods' => ['linen' => 4], 'orders' => [CaravanBoard::orders()['tana_linen']]]);
        [, $team] = $this->did($this->rules(1), $this->game(['contarini' => $loaded]), 'travel');
        $this->assertSame(['deliver', 'tana_linen', 12], [$team['last']['action'], $team['last']['item'], $team['last']['stop']]);

        $deliver = $this->game(['contarini' => ['stop' => 12, 'last_city' => 12, 'transport' => 'camels', 'goods' => ['linen' => 3], 'orders' => [CaravanBoard::orders()['tana_linen']]]]);
        [, $team] = $this->did($this->rules(), $deliver, 'deliver', ['order' => 'tana_linen']);
        $this->assertSame(['deliver', 'tana_linen'], [$team['last']['action'], $team['last']['item']]);
    }

    public function test_a_catch_and_the_familys_money_are_the_last_word(): void
    {
        // Out of food two stops from Tana: caught, back at Tana with nothing to go on, so the family pays.
        $hungry = $this->onRoad(2, ['provisions' => 0, 'silver' => 0, 'last_city' => 0]);
        [$game, $team] = $this->did($this->rules(), $this->game(['contarini' => $hungry]), 'travel');

        $money = $this->lastEvent($game, 'family_money');
        $this->assertSame(['family_money', 'provisions', $money['amount'], 0], [$team['last']['action'], $team['last']['item'], $team['last']['count'], $team['last']['stop']]);
        $this->assertGreaterThan(0, $money['amount']);

        $fed = $this->onRoad(2, ['provisions' => 0, 'silver' => 50, 'last_city' => 0]);
        [, $team] = $this->did($this->rules(), $this->game(['contarini' => $fed]), 'travel');
        $this->assertSame(['caught', 'tana', 'square'], [$team['last']['action'], $team['last']['item'], $team['screen']]);
    }

    public function test_a_raid_writes_down_a_catch_and_a_run_into_a_city(): void
    {
        // The ox-cart balks (1), then a 6 in the open: caught. Horses reach two stops: Astrakhan from the Volga.
        $game = $this->rules(1, 6)->raid($this->game(['contarini' => $this->onRoad(1, ['silver' => 50, 'transport' => 'oxcart'])]), 'steppe', self::NOW);
        $this->assertSame(['caught', 'tana', self::NOW], [$game['teams'][0]['last']['action'], $game['teams'][0]['last']['item'], $game['teams'][0]['last']['at']]);

        $game = $this->rules(1)->raid($this->game(['contarini' => $this->onRoad(3)]), 'steppe', self::NOW);
        $this->assertSame(['arrived', 'astrakhan', 'square'], [$game['teams'][0]['last']['action'], $game['teams'][0]['last']['item'], $game['teams'][0]['screen']]);
    }

    public function test_a_team_from_a_game_started_before_this_round_still_plays(): void
    {
        $old = $this->game(['contarini' => ['transport' => 'horses']]);
        unset($old['teams'][0]['name'], $old['teams'][0]['screen'], $old['teams'][0]['last']);
        $rules = $this->rules(1);   // the joining team hears Tana's news

        [, $team] = $this->did($rules, $old, 'buy', ['item' => 'linen']);
        $this->assertSame(['buy', 1], [$team['last']['action'], $team['last']['count']]);
        $this->assertSame('stable', $rules->act($old, 'contarini', 'look', ['screen' => 'stable'])[0]['teams'][0]['screen']);
        $this->assertNull($rules->resetName($old, 'contarini')['teams'][0]['name']);
        $this->assertSame(['contarini', 'pisani'], array_column($rules->join($old, 'pisani', self::NOW, 'Wolves')['teams'], 'flag'));
    }
}
