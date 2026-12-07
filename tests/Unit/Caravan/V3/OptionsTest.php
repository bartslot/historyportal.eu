<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;
use App\Services\Caravan\V3\Sim\CaravanSimulator;
use InvalidArgumentException;

/** The two trade options: `families` (each team breeds one animal) and `trade_pays` (a trade draws a bonus card). */
final class OptionsTest extends RulesCase
{
    private function withOptions(array $options, int ...$rolls): CaravanRules
    {
        return new CaravanRules(function (int $sides) use (&$rolls): int {
            $this->assertNotEmpty($rolls, "An unexpected roll of a {$sides}-sided die.");

            return array_shift($rolls);
        }, $options);
    }

    private function started(CaravanRules $rules, array $flags): array
    {
        $game = $rules->newGame();
        foreach ($flags as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }

        return $rules->start($game, self::NOW);
    }

    public function test_no_options_play_the_games_rules_and_each_key_overrides_alone(): void
    {
        $off = ['lay_first' => false, 'catchup_order' => false, 'catchup_draw' => false, 'raiders_leader' => false, 'amulet_not_leader' => false];
        $this->assertSame(['families' => false, 'trade_pays' => true] + $off, CaravanBoard::OPTIONS);
        $this->assertSame(CaravanBoard::OPTIONS, (new CaravanRules)->newGame()['options']);
        $this->assertSame(['families' => true, 'trade_pays' => true] + $off, (new CaravanRules(null, ['families' => true]))->newGame()['options']);
        $this->assertSame(['families' => false, 'trade_pays' => false] + $off, (new CaravanRules(null, ['trade_pays' => false]))->newGame()['options']);
        $this->assertSame(['families' => false, 'trade_pays' => false] + $off, $this->baseRules()->newGame()['options']);
    }

    public function test_an_unknown_option_is_refused(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new CaravanRules(null, ['bonus' => true]);
    }

    public function test_four_teams_breed_four_kinds_and_a_fifth_breeds_camels_again(): void
    {
        $rules = $this->withOptions(['families' => true]);
        $game = $rules->newGame();
        foreach (['a', 'b', 'c', 'd', 'e'] as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }
        $this->assertSame(['camels', 'horses', 'donkeys', 'boats', 'camels'], array_column($game['teams'], 'breeds'));
    }

    public function test_families_deal_a_boats_breeding_team_three_boat_cards(): void
    {
        $rules = new CaravanRules(static fn (int $sides): int => $sides, ['families' => true]);
        $game = $this->started($rules, ['a', 'b', 'c', 'd']);
        $this->assertSame('boats', $game['teams'][3]['breeds']);
        $this->assertGreaterThanOrEqual(3, $game['teams'][3]['hand']['boats']);
    }

    public function test_reset_keeps_the_options_and_the_breeds(): void
    {
        $rules = $this->withOptions(['families' => true, 'trade_pays' => true]);
        $game = $rules->newGame();
        foreach (['a', 'b', 'c', 'd'] as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }
        $this->assertSame(['camels', 'horses', 'donkeys', 'boats'], array_column($game['teams'], 'breeds'));
        $reset = $rules->reset($game);
        $this->assertSame(['families' => true, 'trade_pays' => true, 'lay_first' => false, 'catchup_order' => false, 'catchup_draw' => false, 'raiders_leader' => false, 'amulet_not_leader' => false], $reset['options']);
        $this->assertSame(['camels', 'horses', 'donkeys', 'boats'], array_column($reset['teams'], 'breeds'));
    }

    public function test_families_deal_three_of_the_own_animal_and_the_hand_stays_six(): void
    {
        $rules = new CaravanRules(static fn (int $sides): int => $sides, ['families' => true]);
        $game = $this->started($rules, ['a', 'b', 'c']);
        foreach ($game['teams'] as $team) {
            $this->assertGreaterThanOrEqual(3, $team['hand'][$team['breeds']]);
            $this->assertSame(CaravanBoard::HAND, array_sum($team['hand']) + ($game['amulet'] === $team['flag'] ? 1 : 0));
        }
    }

    public function test_families_take_what_is_left_when_the_stack_runs_out_of_the_animal(): void
    {
        $rules = new CaravanRules(static fn (int $sides): int => $sides, ['families' => true]);
        $game = $rules->newGame();
        foreach (['a', 'b', 'c', 'd', 'e'] as $flag) {
            $game['teams'][] = ['breeds' => 'donkeys'] + $rules->newTeam($flag, self::NOW);
            $game['seats'][] = $flag;
        }
        $game = $rules->start($game, self::NOW);
        $this->assertSame([3, 3, 3, 0, 0], array_map(fn (array $t): int => $t['hand']['donkeys'], $game['teams']));
        foreach ($game['teams'] as $team) {
            $this->assertSame(CaravanBoard::HAND, array_sum($team['hand']) + ($game['amulet'] === $team['flag'] ? 1 : 0));
        }
    }

    public function test_without_families_the_deal_is_the_old_one(): void
    {
        $plain = $this->started($this->baseRules(), ['a', 'b', 'c']);
        $off = $this->started(new CaravanRules(static fn (int $sides): int => $sides, ['families' => false]), ['a', 'b', 'c']);
        $this->assertSame(array_column($plain['teams'], 'hand'), array_column($off['teams'], 'hand'));
    }

    private function tradeTable(CaravanRules $rules): array
    {
        return $this->game(['contarini' => [], 'pisani' => ['hand' => self::hand(camels: 1, guards: 1)]], ['options' => ['families' => false, 'trade_pays' => true]]);
    }

    private function swap(CaravanRules $rules, array $game, array $give, array $want, int $seq): array
    {
        [$game] = $this->act($rules, $game, 'offer', ['give' => $give, 'want' => $want]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => $game['offer']['id'], 'answer' => 'accept'], 'pisani');

        return $this->act($rules, $game, 'confirm', ['with' => 'pisani', 'answer' => $game['offer']['answers']['pisani']['id']])[0];
    }

    public function test_a_confirmed_trade_draws_one_bonus_card_for_each_team_once_a_round(): void
    {
        $rules = $this->withOptions(['trade_pays' => true], 3, 35);   // 3 is a camel, 35 a Boat card (weights 11/11/9/8/9; the last card of the stack takes any roll too high)
        $game = $this->swap($rules, $this->tradeTable($rules), ['camels' => 1], ['guards' => 1], 1);

        $this->assertSame(['trade', 'bonus', 'bonus'], array_slice(self::types($game), -3));
        $this->assertSame(['bonus', 'contarini', 'camels'], [$game['events'][1]['type'], $game['events'][1]['flag'], $game['events'][1]['card']]);
        $this->assertSame(self::hand(camels: 2, horses: 2, donkeys: 1, guards: 1), self::team($game, 'contarini')['hand']);
        $this->assertSame(self::hand(camels: 2, boats: 1), self::team($game, 'pisani')['hand']);   // camel in, guard out, boat bonus

        // The next trade this round pays nothing: the die is not rolled (the rules would fail on it).
        $again = $this->swap($rules, $game, ['horses' => 1], ['boats' => 1], 2);
        $this->assertSame(['trade'], array_slice(self::types($again), -1));
    }

    public function test_a_die_out_of_range_never_pays_the_amulet(): void
    {
        foreach ([[999, 'boats'], [0, 'camels']] as [$roll, $card]) {
            $rules = $this->withOptions(['trade_pays' => true], $roll, $roll);
            $game = $this->swap($rules, $this->tradeTable($rules), ['camels' => 1], ['guards' => 1], 1);
            $this->assertSame([$card, $card], array_column(array_slice($game['events'], -2), 'card'));
            $this->assertArrayNotHasKey('amulet', self::team($game, 'contarini')['hand']);
        }
    }

    public function test_the_bonus_draws_only_cards_still_in_the_stack_and_none_when_it_is_empty(): void
    {
        // Every camel, horse and donkey is held; one guard is with pisani: the stack holds 7 guards and 9 Boat cards, and a roll of 1 picks the first kind left (guards).
        $rules = $this->withOptions(['trade_pays' => true], 1, 1);
        $game = $this->game(
            ['contarini' => ['hand' => self::hand(camels: 11, horses: 6)], 'pisani' => ['hand' => self::hand(horses: 5, donkeys: 9, guards: 1)]],
            ['options' => ['families' => false, 'trade_pays' => true]],
        );
        $game = $this->swap($rules, $game, ['camels' => 1], ['guards' => 1], 1);
        $this->assertSame(['guards', 'guards'], array_column(array_slice($game['events'], -2), 'card'));

        // All 48 cards held: no bonus card, and the die is not rolled.
        $full = $this->game(
            ['contarini' => ['hand' => self::hand(camels: 11, horses: 11, guards: 4)], 'pisani' => ['hand' => self::hand(donkeys: 9, guards: 4, boats: 9)]],
            ['options' => ['families' => false, 'trade_pays' => true]],
        );
        $full = $this->swap($this->withOptions(['trade_pays' => true]), $full, ['camels' => 1], ['guards' => 1], 1);
        $this->assertSame('trade', self::lastEvent($full)['type']);
    }

    public function test_an_option_is_true_or_false_never_a_string(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new CaravanRules(null, ['families' => 'false']);
    }

    public function test_a_swap_of_the_same_kind_pays_nothing(): void
    {
        $rules = $this->withOptions(['trade_pays' => true]);   // no rolls planned: any roll fails
        $game = $this->swap($rules, $this->tradeTable($rules), ['camels' => 1], ['camels' => 1], 1);
        $this->assertSame('trade', self::lastEvent($game)['type']);
    }

    public function test_the_bonus_is_off_without_the_option(): void
    {
        $rules = $this->withOptions([]);
        $game = $this->tradeTable($rules);
        $game['options']['trade_pays'] = false;
        $game = $this->swap($rules, $game, ['camels' => 1], ['guards' => 1], 1);
        $this->assertSame('trade', self::lastEvent($game)['type']);
    }

    public function test_bot_games_stay_clean_with_each_option_and_the_bonus_is_paid(): void
    {
        $bonuses = 0;
        foreach ([['families' => true], ['trade_pays' => true], ['families' => true, 'trade_pays' => true]] as $options) {
            foreach ([1, 2, 3, 4] as $seed) {
                [$result] = CaravanSimulator::seeded($seed, ['greedy', 'amulet', 'loner', 'greedy'], $seed, $options);
                $this->assertSame([], $result['violations'], json_encode($options)." seed {$seed}");
                $bonuses += count(array_filter($result['stats']['events'], fn (array $e): bool => $e['type'] === 'bonus'));
            }
        }
        $this->assertGreaterThan(0, $bonuses);
    }
}
