<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanSimulator;

/** Keeping cards and selling them for silver in cities (Bart, 2026-12-04), and the score that counts silver. */
final class SellTest extends RulesCase
{
    private function at(string $city, array $over = [], array $hand = []): array
    {
        return $this->game(['contarini' => ['city' => $city, 'silver' => 0] + ($hand === [] ? [] : ['hand' => $hand]), 'pisani' => ['silver' => 0]], $over);
    }

    public function test_a_card_sells_for_one_two_or_three_silver_by_the_city(): void
    {
        foreach (['derbent' => 1, 'tabriz' => 2, 'kashgar' => 3] as $city => $silver) {
            [$game, $team] = $this->act($this->baseRules(), $this->at($city), 'sell', ['cards' => ['camels' => 2, 'horses' => 1]]);

            $this->assertSame([self::hand(horses: 1, donkeys: 1), 3 * $silver], [$team['hand'], $team['silver']], $city);
            $this->assertSame(['sell', 'contarini', ['camels' => 2, 'horses' => 1], 3 * $silver], [self::lastEvent($game)['type'], self::lastEvent($game)['flag'], self::lastEvent($game)['cards'], self::lastEvent($game)['silver']]);
        }
    }

    public function test_a_boat_card_sells_for_silver_like_any_card(): void
    {
        [, $team] = $this->act($this->baseRules(), $this->at('tabriz', [], self::hand(boats: 2)), 'sell', ['cards' => ['boats' => 1]]);
        $this->assertSame([self::hand(boats: 1), 2], [$team['hand'], $team['silver']]);
    }

    public function test_it_sells_as_often_as_it_likes_in_a_turn_and_guards_too(): void
    {
        $rules = $this->baseRules();
        $game = $this->at('tabriz', hand: self::hand(camels: 2, guards: 2));
        [$game] = $this->act($rules, $game, 'sell', ['cards' => ['camels' => 1]]);
        [$game, $team] = $this->act($rules, $game, 'sell', ['cards' => ['guards' => 2, 'camels' => 1]]);

        $this->assertSame([self::hand(), 8], [$team['hand'], $team['silver']]);
    }

    public function test_it_refuses_a_village_the_wrong_turn_the_wrong_step_nothing_the_amulet_and_cards_it_lacks(): void
    {
        $rules = $this->baseRules();
        $sell = ['cards' => ['camels' => 1]];
        $this->assertRefused('no_market', fn () => $this->act($rules, $this->at('terek'), 'sell', $sell));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $this->at('derbent'), 'sell', $sell, 'pisani'));
        foreach (['lay', 'travel'] as $step) {
            $this->assertRefused('wrong_phase', fn () => $this->act($rules, $this->at('derbent', ['phase' => $step]), 'sell', $sell));
        }
        $this->assertRefused('empty', fn () => $this->act($rules, $this->at('derbent'), 'sell', ['cards' => []]));
        $this->assertRefused('bad_card', fn () => $this->act($rules, $this->at('derbent'), 'sell', ['cards' => ['amulet' => 1]]));
        $this->assertRefused('no_card', fn () => $this->act($rules, $this->at('derbent'), 'sell', ['cards' => ['camels' => 3]]));
    }

    public function test_ranking_goes_by_seals_times_points_plus_silver_then_seals_then_who_got_there_first(): void
    {
        $rows = $this->baseRules()->ranking([
            ['flag' => 'a', 'seals' => ['saraichuk'], 'silver' => 0, 'sealed_at' => 5],             // 3
            ['flag' => 'b', 'seals' => [], 'silver' => 7],                                         // 7
            ['flag' => 'c', 'seals' => ['x', 'y'], 'silver' => 1, 'sealed_at' => 9],               // 7, two seals
            ['flag' => 'd', 'seals' => ['x'], 'silver' => 4, 'sealed_at' => 2],                    // 7, one seal, early
            ['flag' => 'e', 'seals' => ['x'], 'silver' => 4, 'sealed_at' => 2],                    // tied with d
        ]);

        $this->assertSame([['c', 7, 1], ['d', 7, 2], ['e', 7, 2], ['b', 7, 4], ['a', 3, 5]], array_map(fn (array $r): array => [$r['flag'], $r['score'], $r['rank']], $rows));
        $this->assertSame(['flag' => 'c', 'seals' => 2, 'silver' => 1, 'score' => 7, 'rank' => 1], $rows[0]);
    }

    public function test_a_new_team_has_the_start_silver_and_reset_restores_it(): void
    {
        $rules = $this->baseRules();
        $this->assertSame(CaravanBoard::START_SILVER, $rules->newTeam('a', 1)['silver']);
        $reset = $rules->reset($this->at('tabriz', ['teams' => [['silver' => 9] + $this->at('tabriz')['teams'][0]]]));
        $this->assertSame(CaravanBoard::START_SILVER, $reset['teams'][0]['silver']);
    }

    private function lobbyWith(array $hands): array
    {
        $game = $this->game(array_map(fn (array $hand): array => ['hand' => $hand], $hands), ['phase' => 'lobby', 'turn' => null, 'round' => 0]);

        return $this->unshuffled()->start($game, self::NOW);
    }

    public function test_hands_are_kept_and_the_deal_comes_from_the_stack_without_the_cards_held(): void
    {
        $game = $this->lobbyWith(['contarini' => self::hand(camels: 2, horses: 2, donkeys: 1), 'pisani' => self::hand(camels: 2, horses: 2, donkeys: 1)]);

        // Unshuffled, dealt from the top: the Amulet, then Boat cards, then guards. Kept cards are not in that stack.
        $this->assertSame(self::hand(camels: 2, horses: 2, donkeys: 1, guards: 1, boats: 4), $game['teams'][0]['hand']);
        $this->assertSame(self::hand(camels: 2, horses: 2, donkeys: 1, guards: 1, boats: 5), $game['teams'][1]['hand']);
        $this->assertSame(11, $game['events'][0]['dealt']);
        foreach (CaravanBoard::CARDS as $kind) {
            $this->assertLessThanOrEqual(CaravanBoard::STACK[$kind], array_sum(array_column(array_column($game['teams'], 'hand'), $kind)), $kind);
        }
    }

    public function test_a_stack_that_runs_short_deals_fewer_cards_without_error(): void
    {
        $game = $this->lobbyWith(['contarini' => self::hand(camels: 11, horses: 11, donkeys: 9, guards: 8, boats: 9), 'pisani' => self::hand()]);
        $this->assertSame(['contarini', self::hand(), 0], [$game['amulet'], $game['teams'][1]['hand'], $game['events'][0]['dealt']]);

        $game = $this->lobbyWith(['contarini' => self::hand(camels: 11, horses: 11, donkeys: 9, guards: 6, boats: 9), 'pisani' => self::hand()]);
        $this->assertSame(['contarini', self::hand(guards: 1), 2], [$game['amulet'], $game['teams'][1]['hand'], $game['events'][0]['dealt']]);
    }

    public function test_the_ledger_balances_over_seeded_bot_games_with_sells(): void
    {
        $sold = 0;
        foreach (range(1, 8) as $seed) {
            [$result] = CaravanSimulator::seeded($seed, ['greedy', 'amulet', 'loner', 'random']);
            $this->assertSame([], $result['violations'], "seed {$seed}");
            $sold += count(array_filter($result['stats']['events'], fn (array $e): bool => $e['type'] === 'sell'));
        }
        $this->assertGreaterThan(0, $sold);
    }
}
