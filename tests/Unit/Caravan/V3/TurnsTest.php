<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;

/** Spec T2 to T5: seats, the button, the steps, the laps, the clock, a team that is away, the end, joining, reset. */
final class TurnsTest extends RulesCase
{
    private function lobby(string ...$flags): array
    {
        $rules = $this->baseRules();
        $game = $rules->newGame();
        foreach ($flags as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }

        return $game;
    }

    public function test_the_start_deals_six_cards_from_the_stack_and_opens_the_first_seats_trade_turn(): void
    {
        $game = $this->unshuffled()->start($this->lobby('contarini', 'pisani'), self::NOW);

        $this->assertSame(['trade', 1, 'contarini', self::NOW + 30, 1], [$game['phase'], $game['round'], $game['turn']['flag'], $game['ends_at'], $game['turn_seq']]);
        // Dealt one at a time from the top of the unshuffled stack: the Amulet card, then boats, then guards.
        $this->assertSame(self::hand(guards: 1, boats: 4), $game['teams'][0]['hand']);
        $this->assertSame(self::hand(guards: 1, boats: 5), $game['teams'][1]['hand']);
        $this->assertSame('contarini', $game['amulet']);
        $this->assertSame(['round', 'amulet'], self::types($game));
        $this->assertSame([null, 'contarini', true], [$game['events'][1]['from'], $game['events'][1]['to'], $game['events'][1]['drawn']]);
        $this->assertSame($this->lobby(), $this->unshuffled()->start($this->lobby(), self::NOW));     // nobody to play
        $this->assertSame($game, $this->unshuffled()->start($game, self::NOW + 5));                    // started once
    }

    public function test_turns_go_clockwise_through_trade_two_lay_laps_and_travel_then_the_button_moves(): void
    {
        $rules = $this->unshuffled();
        $game = $this->game(['contarini' => ['hand' => self::hand(camels: 2, horses: 2, donkeys: 1, boats: 1)], 'pisani' => ['hand' => self::hand(camels: 2, horses: 2, donkeys: 1, boats: 1)]]);
        $seen = [];
        for ($k = 0; $k < 8; $k++) {
            $seen[] = "{$game['phase']} {$game['turn']['flag']} {$game['turn']['lap']}";
            [$game] = $this->act($rules, $game, 'done', [], $game['turn']['flag']);
        }

        $this->assertSame([
            'trade contarini 1', 'trade pisani 1',
            'lay contarini 1', 'lay pisani 1', 'lay contarini 2', 'lay pisani 2',
            'travel contarini 1', 'travel pisani 1',
        ], $seen);
        // Round 2: the button on the second seat, so pisani starts, and the unshuffled stack hands it the Amulet card.
        $this->assertSame(['trade', 2, 1, 'pisani', 'pisani', 'pisani'], [$game['phase'], $game['round'], $game['button'], $game['start'], $game['turn']['flag'], $game['amulet']]);
        $this->assertSame([[], []], [$game['roads'], $game['boats']]);
    }

    /** @return list<int> a die that buries the Amulet card at the bottom of a stack of `$size` (hands are kept, so it shrinks): nobody draws it with up to four teams */
    private static function buried(int $size = 39): array
    {
        return [1, ...range($size - 1, 2)];
    }

    private function playRound(CaravanRules $rules, array $game): array
    {
        $round = $game['round'];
        while ($game['round'] === $round && $game['phase'] !== 'finished') {
            [$game] = $this->act($rules, $game, 'done', [], $game['turn']['flag']);
        }

        return $game;
    }

    public function test_the_amulet_goes_back_into_the_stack_at_the_round_start_and_its_holder_starts(): void
    {
        $game = $this->playRound($this->rules(...self::buried()), $this->game(over: ['amulet' => 'pisani']));

        $this->assertSame([2, 'pisani', 'pisani', null], [$game['round'], $game['start'], $game['turn']['flag'], $game['amulet']]);
        $this->assertSame(['round', 'amulet_back'], array_slice(self::types($game), -2));
        $this->assertSame('pisani', self::lastEvent($game)['from']);
        $this->assertSame(1, $game['button']);
    }

    public function test_a_drawn_amulet_is_held_again(): void
    {
        $game = $this->playRound($this->unshuffled(), $this->game(over: ['amulet' => 'pisani']));

        $this->assertSame(['round', 'amulet_back', 'amulet'], array_slice(self::types($game), -3));
        $this->assertSame([null, 'pisani', true], [self::lastEvent($game)['from'], self::lastEvent($game)['to'], self::lastEvent($game)['drawn']]);
        $this->assertSame('pisani', $game['amulet']);
    }

    public function test_nobody_holding_the_amulet_sends_nothing_back_and_the_button_rotates(): void
    {
        $rules = $this->rules(...self::buried(39), ...self::buried(27));   // 49 less the 10 cards held, then less 22
        $game = $this->game();
        $starters = [$game['start']];
        for ($k = 0; $k < 2; $k++) {
            $game = $this->playRound($rules, $game);
            $starters[] = $game['start'];
        }

        $this->assertSame(['contarini', 'pisani', 'contarini'], $starters);
        $this->assertNotContains('amulet_back', self::types($game));
        $this->assertNull($game['amulet']);
    }

    public function test_the_clock_passes_a_turn_and_the_teachers_next_ends_only_the_turn_it_names(): void
    {
        $rules = $this->baseRules();
        $game = $this->game();

        $this->assertSame($game, $rules->tick($game, self::NOW + 29));
        $game = $rules->tick($game, self::NOW + 30);
        $this->assertSame(['pisani', 2, self::NOW + 60], [$game['turn']['flag'], $game['turn_seq'], $game['ends_at']]);

        $this->assertSame($game, $rules->nextFrom($game, '1', self::NOW + 31));        // a Next for a turn already over
        $game = $rules->nextFrom($game, '2', self::NOW + 31);
        $this->assertSame(['lay', 'contarini', 3, self::NOW + 46], [$game['phase'], $game['turn']['flag'], $game['turn_seq'], $game['ends_at']]);
    }

    public function test_a_team_away_for_thirty_seconds_has_its_turns_passed_while_others_are_here(): void
    {
        $rules = $this->baseRules();
        $here = ['seen_at' => self::NOW];
        $game = $this->game(['contarini' => $here, 'pisani' => ['seen_at' => self::NOW - 31], 'doria' => $here]);

        [$skipped] = $this->act($rules, $game, 'done');
        $this->assertSame('doria', $skipped['turn']['flag']);
        [$back] = $this->act($rules, $rules->seen($game, 'pisani', self::NOW), 'done');
        $this->assertSame('pisani', $back['turn']['flag']);
        [$all] = $this->act($rules, $this->game(['contarini' => [], 'pisani' => [], 'doria' => []]), 'done');
        $this->assertSame('pisani', $all['turn']['flag']);                                 // a whole table away skips nobody
    }

    public function test_only_the_team_on_turn_ends_it(): void
    {
        $rules = $this->baseRules();
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $this->game(), 'done', [], 'pisani'));
        $this->assertRefused('wrong_phase', fn () => $this->act($rules, $this->game(over: ['phase' => 'lobby', 'turn' => null]), 'done'));
        $this->assertRefused('not_joined', fn () => $this->act($rules, $this->game(), 'done', [], 'doria'));
    }

    public function test_the_last_turn_of_the_last_round_ends_the_game(): void
    {
        $game = $this->game(over: ['phase' => 'travel', 'round' => CaravanBoard::ROUNDS, 'turn' => ['flag' => 'pisani', 'index' => 1, 'lap' => 1, 'bought' => false]]);
        [$game] = $this->act($this->baseRules(), $game, 'done', [], 'pisani');

        $this->assertSame(['finished', null, null], [$game['phase'], $game['turn'], $game['ends_at']]);
        $this->assertRefused('finished', fn () => $this->act($this->baseRules(), $game, 'done'));
    }

    public function test_a_team_joining_a_running_game_sits_last_and_plays_from_the_next_step(): void
    {
        $rules = $this->baseRules();
        // Joined long ago like the others: a joiner seen just now would make the rest count as away (T5).
        $game = $rules->join($this->game(), 'doria', 1000);

        $this->assertSame([['contarini', 'pisani', 'doria'], ['contarini', 'pisani']], [$game['seats'], $game['order']]);
        $this->assertSame(self::hand(), self::team($game, 'doria')['hand']);                // it draws at the next round
        [$game] = $this->act($rules, $game, 'done');
        [$game] = $this->act($rules, $game, 'done', [], 'pisani');
        $this->assertSame(['lay', ['contarini', 'pisani', 'doria']], [$game['phase'], $game['order']]);
    }

    public function test_a_table_holds_five_teams(): void
    {
        $this->assertRefused('game_full', fn () => $this->baseRules()->join($this->lobby('a', 'b', 'c', 'd', 'e'), 'f', self::NOW));
    }

    public function test_reset_keeps_the_teams_their_names_and_seats_and_clears_the_rest(): void
    {
        $game = $this->game(['contarini' => ['name' => 'Wolves', 'seals' => ['saraichuk'], 'epoch' => 2], 'pisani' => []], ['amulet' => 'pisani', 'raiders' => 2, 'event_seq' => 7, 'turn_seq' => 5, 'offer_seq' => 3]);
        $reset = $this->baseRules()->reset($game);

        $this->assertSame(['lobby', ['contarini', 'pisani'], null, 0, 7], [$reset['phase'], $reset['seats'], $reset['amulet'], $reset['raiders'], $reset['event_seq']]);
        $this->assertSame(['Wolves', [], 'astrakhan'], [$reset['teams'][0]['name'], $reset['teams'][0]['seals'], $reset['teams'][0]['city']]);
        $this->assertSame(2, $reset['teams'][0]['epoch']);
        $this->assertSame(0, $reset['teams'][1]['epoch']);
        // Turn and offer ids keep counting, so a Next or an answer sent just before the reset matches nothing after it.
        $this->assertSame([5, 3], [$reset['turn_seq'], $reset['offer_seq']]);
    }

    public function test_a_travel_step_where_no_team_can_travel_goes_straight_to_the_next_round(): void
    {
        $game = $this->game(['contarini' => ['city' => 'otrar'], 'pisani' => ['city' => 'otrar']], [
            'phase' => 'lay', 'turn' => ['flag' => 'pisani', 'index' => 1, 'lap' => 2, 'bought' => false],
        ]);
        [$game] = $this->act($this->unshuffled(), $game, 'done', [], 'pisani');

        $this->assertSame(['trade', 2], [$game['phase'], $game['round']]);
    }

    public function test_most_seals_wins_and_on_equal_seals_who_got_there_first(): void
    {
        $rows = $this->baseRules()->ranking([
            ['flag' => 'a', 'seals' => ['saraichuk'], 'sealed_at' => 5],
            ['flag' => 'b', 'seals' => ['saraichuk', 'derbent'], 'sealed_at' => 9],
            ['flag' => 'c', 'seals' => ['astrakhan'], 'sealed_at' => 3],
            ['flag' => 'd', 'seals' => []],
        ]);

        $this->assertSame([['b', 1], ['c', 2], ['a', 3], ['d', 4]], array_map(fn (array $r): array => [$r['flag'], $r['rank']], $rows));
    }
}
