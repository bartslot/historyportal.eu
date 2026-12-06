<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanBoard;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\CaravanRules;
use PHPUnit\Framework\TestCase;

/** Shared set-up for the caravan rules: a game in a phase, teams placed anywhere, a die that rolls what a test says. */
abstract class CaravanRulesCase extends TestCase
{
    protected const NOW = 1_733_200_000;

    protected const LAY = CaravanBoard::PHASE_SECONDS['lay'];

    protected const TRAVEL = CaravanBoard::PHASE_SECONDS['travel'];

    /** Rules whose die rolls exactly these numbers, in order; a roll nobody planned fails the test. */
    protected function rules(int ...$rolls): CaravanRules
    {
        return new CaravanRules(function (int $sides) use (&$rolls): int {
            $this->assertNotEmpty($rolls, "An unexpected roll of a {$sides}-sided die.");
            $roll = array_shift($rolls);
            $this->assertLessThanOrEqual($sides, $roll);

            return $roll;
        });
    }

    /** A game in a phase (round 1, ending after the lay time) with one team per entry: flag => overrides of a fresh team in Tana. */
    protected function game(array $teams = ['contarini' => []], array $over = []): array
    {
        $rules = new CaravanRules;
        $list = [];
        foreach ($teams as $flag => $team) {
            $list[] = array_replace($rules->newTeam($flag, 1000), ['hand' => ['camels' => 2, 'horses' => 2, 'donkeys' => 1]], $team);
        }

        return array_replace($rules->newGame(), ['phase' => 'lay', 'round' => 1, 'ends_at' => self::NOW + self::LAY, 'teams' => $list], $over);
    }

    /** @return array{0: array, 1: array, 2: array} the game, the team, the result */
    protected function act(CaravanRules $rules, array $game, string $action, array $input = [], string $flag = 'contarini'): array
    {
        [$game, $result] = $rules->act($game, $flag, $action, $input);

        return [$game, $game['teams'][$rules->find($game, $flag)], $result];
    }

    protected function assertRefused(string $error, callable $attempt): void
    {
        try {
            $attempt();
        } catch (CaravanRefused $e) {
            $this->assertSame($error, $e->error);
            $this->assertSame(CaravanRefused::MESSAGES[$error], $e->getMessage());

            return;
        }
        $this->fail("The rules should refuse with {$error}.");
    }
}
