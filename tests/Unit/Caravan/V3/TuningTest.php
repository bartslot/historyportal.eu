<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;

/** One journey a round (J1) and the table's `rounds` and `hand` (J2). */
final class TuningTest extends RulesCase
{
    private const TWO_ROADS = [
        'astrakhan-saraichuk' => ['animal' => 'horses', 'flag' => 'pisani'],
        'saraichuk-ustyurt' => ['animal' => 'camels', 'flag' => 'pisani'],
    ];

    public function test_a_team_makes_one_journey_a_round_and_its_turn_ends_though_it_could_pay_another(): void
    {
        $game = $this->game(['contarini' => ['hand' => self::hand(horses: 1, camels: 1)], 'pisani' => []], ['phase' => 'travel', 'roads' => self::TWO_ROADS]);
        [$game, $team] = $this->act($this->rules(3), $game, 'move', ['city' => 'saraichuk']);

        $this->assertSame('saraichuk', $team['city']);
        $this->assertSame(['travel', 'pisani'], [$game['phase'], $game['turn']['flag']]);
    }

    public function test_a_team_may_still_end_its_travel_turn_without_moving(): void
    {
        $game = $this->game(over: ['phase' => 'travel', 'roads' => self::TWO_ROADS]);
        [$game, $team] = $this->act($this->rules(), $game, 'done');

        $this->assertSame(['astrakhan', 'pisani'], [$team['city'], $game['turn']['flag']]);
    }

    public function test_tuning_defaults_to_the_boards_and_is_kept_by_reset(): void
    {
        $this->assertSame(['rounds' => CaravanBoard::ROUNDS, 'hand' => CaravanBoard::HAND], (new CaravanRules)->newGame()['tuning']);
        $rules = new CaravanRules(null, [], ['rounds' => 3, 'hand' => 2]);
        $game = $rules->join($rules->newGame(), 'a', self::NOW);

        $this->assertSame(['rounds' => 3, 'hand' => 2], $rules->reset($game)['tuning']);
        $this->assertSame(['rounds' => 3, 'hand' => 2], (new CaravanRules)->reset($game)['tuning']);   // the game's own, not the new rules'
        $this->assertSame([3, 2], [CaravanBoard::roundsOf($game), CaravanBoard::handOf($game)]);
    }

    #[DataProvider('badTuning')]
    public function test_tuning_is_strict(array $tuning): void
    {
        $this->expectException(InvalidArgumentException::class);
        new CaravanRules(null, [], $tuning);
    }

    public static function badTuning(): array
    {
        return [[['rounds' => 1]], [['rounds' => 17]], [['hand' => 0]], [['hand' => 11]], [['rounds' => '8']], [['hand' => 6.0]], [['turns' => 8]]];
    }

    public function test_the_limits_are_allowed(): void
    {
        $this->assertSame(16, (new CaravanRules(null, [], ['rounds' => 16, 'hand' => 10]))->newGame()['tuning']['rounds']);
        $this->assertSame(2, (new CaravanRules(null, [], ['rounds' => 2, 'hand' => 1]))->newGame()['tuning']['rounds']);
    }

    public function test_the_deal_gives_the_tables_hand_and_the_game_ends_after_its_rounds(): void
    {
        $rules = new CaravanRules(static fn (int $sides): int => 1, [], ['rounds' => 2, 'hand' => 3]);
        $game = $rules->newGame();
        foreach (['a', 'b'] as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }
        $game = $rules->start($game, self::NOW);
        foreach ($game['teams'] as $team) {
            $this->assertSame(3, array_sum($team['hand']) + ($game['amulet'] === $team['flag'] ? 1 : 0));
        }
        for ($k = 0; $k < 40 && $game['phase'] !== 'finished'; $k++) {
            $game = $rules->act($game, $game['turn']['flag'], 'done', [], self::NOW)[0];
        }
        $this->assertSame(['finished', 2], [$game['phase'], $game['round']]);
    }
}
