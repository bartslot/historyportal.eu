<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;

/** The five options to bot-test, all off: `lay_first`, `catchup_order`, `catchup_draw`, `raiders_leader`, `amulet_not_leader` (spec J3, C1, C2, C3, C5). */
final class CatchupOptionsTest extends RulesCase
{
    private const OFF = ['lay_first' => false, 'catchup_order' => false, 'catchup_draw' => false, 'raiders_leader' => false, 'amulet_not_leader' => false];

    private function with(string $option, ?callable $roll = null): CaravanRules
    {
        return new CaravanRules($roll ?? static fn (int $sides): int => $sides, [$option => true] + self::BASE);
    }

    /** Teams a, b, c with `$silver` (flag => silver), in a lobby. */
    private function lobby(CaravanRules $rules, array $silver): array
    {
        $game = $rules->newGame();
        foreach ($silver as $flag => $coins) {
            $game = $rules->join($game, $flag, self::NOW);
            $game['teams'][array_key_last($game['teams'])]['silver'] = $coins;
        }

        return $game;
    }

    private static function raid(array $game): array
    {
        $raids = array_values(array_filter($game['events'], fn (array $e): bool => $e['type'] === 'raid'));

        return $raids[array_key_last($raids)];
    }

    /** @return list<int> the cards each team was dealt (the Amulet card is one of them) */
    private static function dealt(array $game): array
    {
        return array_map(fn (array $t): int => array_sum($t['hand']) + ($game['amulet'] === $t['flag'] ? 1 : 0), $game['teams']);
    }

    /** A table at the last turn of a round's travel, with these scores in silver. */
    private function endOfRound(string $option, array $silver, array $over = []): array
    {
        $rules = $this->with($option);
        $game = $this->game(array_map(fn (int $coins): array => ['silver' => $coins], $silver), ['phase' => 'travel', 'options' => [$option => true] + self::BASE, 'turn' => ['flag' => array_key_last($silver), 'index' => count($silver) - 1, 'lap' => 1, 'bought' => false]] + $over);

        return $rules->act($game, array_key_last($silver), 'done', [], self::NOW)[0];
    }

    public function test_all_five_are_off_by_default_and_unknown_keys_are_refused(): void
    {
        $this->assertSame(self::OFF, array_intersect_key(CaravanBoard::OPTIONS, self::OFF));
        $this->assertSame(array_keys(self::OFF), array_slice(array_keys(CaravanBoard::OPTIONS), 2));
        $this->expectException(\InvalidArgumentException::class);
        new CaravanRules(null, ['catchup' => true]);
    }

    public function test_lay_first_makes_the_round_lay_then_trade_then_travel(): void
    {
        $rules = $this->with('lay_first');
        $game = $rules->start($this->lobby($rules, ['a' => 0, 'b' => 0]), self::NOW);
        $seen = [];
        while ($game['round'] === 1) {
            $seen[] = $game['phase'].' '.$game['turn']['flag'];
            $game = $rules->act($game, $game['turn']['flag'], 'done', [], self::NOW)[0];
        }

        $this->assertSame(['lay a', 'lay b', 'lay a', 'lay b', 'trade a', 'trade b', 'travel a', 'travel b'], $seen);
        $this->assertSame(['lay', 'a'], [$game['phase'], $game['turn']['flag']]);
    }

    public function test_lay_first_still_travels_from_the_amulet_holder(): void
    {
        $rules = $this->with('lay_first');
        $game = $this->game(['a' => [], 'b' => [], 'c' => []], ['phase' => 'trade', 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'b']], 'options' => ['lay_first' => true] + self::BASE, 'amulet' => 'c', 'turn' => ['flag' => 'c', 'index' => 2, 'lap' => 1, 'bought' => false]]);
        $game = $rules->act($game, 'c', 'done', [], self::NOW)[0];

        $this->assertSame(['travel', ['c', 'a', 'b']], [$game['phase'], $game['order']]);
    }

    public function test_without_lay_first_the_order_is_trade_lay_travel(): void
    {
        $this->assertSame(['trade', 'lay', 'travel'], CaravanBoard::steps(['options' => self::BASE]));
        $this->assertSame(['lay', 'trade', 'travel'], CaravanBoard::steps(['options' => ['lay_first' => true]]));
        $this->assertSame(['trade', 'lay', 'travel'], CaravanBoard::steps([]));
    }

    public function test_catchup_order_starts_round_one_with_the_last_seat(): void
    {
        $rules = $this->with('catchup_order', static fn (int $sides): int => 1);   // the Amulet card goes to the last card dealt: not the starter
        $game = $rules->start($this->lobby($rules, ['a' => 0, 'b' => 0, 'c' => 0]), self::NOW);

        $this->assertSame(['c', ['c', 'a', 'b']], [$game['start'], $game['order']]);
    }

    public function test_catchup_order_starts_with_the_lowest_score_and_a_tie_goes_to_the_later_seat(): void
    {
        $game = $this->endOfRound('catchup_order', ['a' => 5, 'b' => 2, 'c' => 9]);
        $this->assertSame([2, 'b'], [$game['round'], $game['start']]);

        $tie = $this->endOfRound('catchup_order', ['a' => 2, 'b' => 7, 'c' => 2]);
        $this->assertSame('c', $tie['start']);
    }

    public function test_the_amulet_holder_still_starts_under_catchup_order(): void
    {
        $game = $this->endOfRound('catchup_order', ['a' => 5, 'b' => 2, 'c' => 9], ['amulet' => 'c']);

        $this->assertSame('c', $game['start']);
    }

    public function test_without_catchup_order_the_button_still_moves_one_seat(): void
    {
        $game = $this->endOfRound('lay_first', ['a' => 5, 'b' => 2, 'c' => 9]);

        $this->assertSame('b', $game['start']);
    }

    public function test_catchup_draw_gives_the_lowest_teams_one_more_card(): void
    {
        $rules = $this->with('catchup_draw', static fn (int $sides): int => 1);   // the Amulet card goes last: nobody holds it
        $game = $rules->start($this->lobby($rules, ['a' => 4, 'b' => 1, 'c' => 1]), self::NOW);

        $this->assertSame([CaravanBoard::HAND, CaravanBoard::HAND + 1, CaravanBoard::HAND + 1], self::dealt($game));
    }

    public function test_catchup_draw_gives_nothing_extra_when_all_scores_are_equal_or_the_option_is_off(): void
    {
        $rules = $this->with('catchup_draw', static fn (int $sides): int => 1);
        $even = $rules->start($this->lobby($rules, ['a' => 0, 'b' => 0]), self::NOW);
        $this->assertSame([CaravanBoard::HAND, CaravanBoard::HAND], self::dealt($even));

        $rules = $this->baseRules(static fn (int $sides): int => 1);
        $off = $rules->start($this->lobby($rules, ['a' => 4, 'b' => 1]), self::NOW);
        $this->assertSame([CaravanBoard::HAND, CaravanBoard::HAND], self::dealt($off));
    }

    public function test_catchup_draw_takes_only_cards_left_in_the_stack(): void
    {
        $rules = $this->with('catchup_draw', static fn (int $sides): int => 1);
        $game = $this->lobby($rules, ['a' => 4, 'b' => 1]);
        $game['tuning']['hand'] = 10;
        $game['teams'][0]['hand']['camels'] = 11;   // the stack has 11 camels in all
        $game['teams'][1]['hand'] = ['camels' => 0, 'horses' => 11, 'donkeys' => 9, 'guards' => 8, 'boats' => 9];
        $dealt = $rules->start($game, self::NOW);

        $this->assertSame(0, $dealt['events'][array_key_first($dealt['events'])]['dealt']);   // nothing was left
    }

    public function test_raiders_leader_strikes_only_the_team_highest_in_score_and_a_guard_still_saves_it(): void
    {
        $teams = fn (array $guard): array => [
            'a' => ['silver' => 9, 'hand' => self::hand(camels: 3, horses: 2, guards: $guard[0])],
            'b' => ['silver' => 1, 'hand' => self::hand(camels: 3)],
            'c' => ['silver' => 4, 'hand' => self::hand(camels: 3, horses: 2)],
        ];
        $options = ['raiders_leader' => true] + self::BASE;
        $road = ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'b']];

        $game = $this->game($teams([0]), ['phase' => 'travel', 'raiders' => 2, 'options' => $options, 'roads' => $road]);
        [$game] = $this->act($this->with('raiders_leader', fn (int $s): int => $s === 6 ? 6 : 1), $game, 'move', ['city' => 'terek'], 'a');
        $raid = self::raid($game);

        $this->assertSame(['raid', ['a' => 2], []], [$raid['type'], $raid['losses'], $raid['guarded']]);   // horses cut the loss to 2; b and c untouched
        $this->assertSame([3, 3], [self::team($game, 'b')['hand']['camels'], self::team($game, 'c')['hand']['camels']]);

        $guarded = $this->game($teams([1]), ['phase' => 'travel', 'raiders' => 2, 'options' => $options, 'roads' => $road]);
        [$guarded] = $this->act($this->with('raiders_leader', fn (int $s): int => $s === 6 ? 6 : 1), $guarded, 'move', ['city' => 'terek'], 'a');
        $this->assertSame([[], ['a']], [self::raid($guarded)['losses'], self::raid($guarded)['guarded']]);
    }

    public function test_the_leaders_all_lose_when_tied_at_the_top_and_everyone_when_all_are_equal(): void
    {
        $options = ['raiders_leader' => true] + self::BASE;
        $road = ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'b']];
        $hand = self::hand(camels: 5, horses: 1);
        $game = $this->game(['a' => ['silver' => 5, 'hand' => $hand], 'b' => ['silver' => 5, 'hand' => $hand], 'c' => ['silver' => 1, 'hand' => $hand]], ['phase' => 'travel', 'raiders' => 2, 'options' => $options, 'roads' => $road]);
        [$game] = $this->act($this->with('raiders_leader', fn (int $s): int => $s === 6 ? 6 : 1), $game, 'move', ['city' => 'terek'], 'a');
        $this->assertSame(['a', 'b'], array_keys(self::raid($game)['losses']));

        $even = $this->game(['a' => ['hand' => $hand], 'b' => ['hand' => $hand]], ['phase' => 'travel', 'raiders' => 2, 'options' => $options, 'roads' => $road]);
        [$even] = $this->act($this->with('raiders_leader', fn (int $s): int => $s === 6 ? 6 : 1), $even, 'move', ['city' => 'terek'], 'a');
        $this->assertSame(['a', 'b'], array_keys(self::raid($even)['losses']));
    }

    public function test_without_raiders_leader_every_team_is_struck(): void
    {
        $hand = self::hand(camels: 5, horses: 1);
        $game = $this->game(['a' => ['silver' => 9, 'hand' => $hand], 'b' => ['hand' => $hand]], ['phase' => 'travel', 'raiders' => 2, 'roads' => ['astrakhan-terek' => ['animal' => 'horses', 'flag' => 'b']]]);
        [$game] = $this->act($this->baseRules(fn (int $s): int => $s === 6 ? 6 : 1), $game, 'move', ['city' => 'terek'], 'a');

        $this->assertSame(['a', 'b'], array_keys(self::raid($game)['losses']));
    }

    public function test_the_team_in_the_lead_cannot_buy_the_amulet(): void
    {
        $rules = $this->with('amulet_not_leader');
        $hand = self::hand(camels: 2);
        $game = $this->game(['a' => ['silver' => 6, 'hand' => $hand], 'b' => ['silver' => 2, 'hand' => $hand], 'c' => ['silver' => 6, 'hand' => $hand]], ['amulet' => 'c', 'options' => ['amulet_not_leader' => true] + self::BASE]);

        $this->assertRefused('leader_no_amulet', fn () => $this->act($rules, $game, 'amulet', ['pay' => ['camels' => 2]], 'a'));   // tied at the top counts as leading
        $this->assertSame('The team in the lead cannot buy the Amulet.', \App\Services\Caravan\CaravanRefused::MESSAGES['leader_no_amulet']);
        [$game, $team] = $this->act($rules, array_replace($game, ['turn' => ['flag' => 'b', 'index' => 1, 'lap' => 1, 'bought' => false]]), 'amulet', ['pay' => ['camels' => 2]], 'b');
        $this->assertSame(['b', self::hand()], [$game['amulet'], $team['hand']]);
    }

    public function test_before_any_seal_or_silver_nobody_leads_and_without_the_option_the_leader_may_buy(): void
    {
        $hand = self::hand(camels: 2);
        $over = ['amulet' => 'b', 'options' => ['amulet_not_leader' => true] + self::BASE];
        [$game] = $this->act($this->with('amulet_not_leader'), $this->game(['a' => ['hand' => $hand], 'b' => []], $over), 'amulet', ['pay' => ['camels' => 2]], 'a');
        $this->assertSame('a', $game['amulet']);

        [$game] = $this->act($this->baseRules(), $this->game(['a' => ['silver' => 9, 'hand' => $hand], 'b' => []], ['amulet' => 'b']), 'amulet', ['pay' => ['camels' => 2]], 'a');
        $this->assertSame('a', $game['amulet']);
    }
}
