<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;
use PHPUnit\Framework\TestCase;

/** Shared set-up for the v3 rules: a table at any step, teams placed anywhere, a die that rolls what a test says. */
abstract class RulesCase extends TestCase
{
    protected const NOW = 1_733_200_000;

    /** The base rules: both trade options off (the game itself plays with CaravanBoard::OPTIONS). */
    protected const BASE = ['families' => false, 'trade_pays' => false];

    /** The base rules with a die (default: its top side). */
    protected function baseRules(?callable $roll = null): CaravanRules
    {
        return new CaravanRules($roll ?? static fn (int $sides): int => $sides, self::BASE);
    }

    /** Base rules whose die rolls exactly these numbers, in order; a roll nobody planned fails the test. */
    protected function rules(int ...$rolls): CaravanRules
    {
        return $this->baseRules(function (int $sides) use (&$rolls): int {
            $this->assertNotEmpty($rolls, "An unexpected roll of a {$sides}-sided die.");
            $roll = array_shift($rolls);
            $this->assertLessThanOrEqual($sides, $roll);

            return $roll;
        });
    }

    /** Rules whose die always rolls its top side: the shuffle leaves the stack as STACK lists it, the Amulet card on top. */
    protected function unshuffled(): CaravanRules
    {
        return $this->baseRules();
    }

    /**
     * A table in round 1 at a step (trade unless `$over` says), the first team on turn. `$teams`: flag => overrides
     * of a fresh team in Astrakhan holding 2 camels, 2 horses and 1 donkey. Every team was last seen long ago, so the
     * whole table counts as away and nobody's turn is skipped (TurnsTest tests T5 on its own).
     */
    protected function game(array $teams = ['contarini' => [], 'pisani' => []], array $over = []): array
    {
        $rules = $this->baseRules();
        $list = [];
        foreach ($teams as $flag => $team) {
            $list[] = array_replace($rules->newTeam($flag, 1000), ['hand' => self::hand(camels: 2, horses: 2, donkeys: 1)], $team);
        }
        $flags = array_keys($teams);
        $step = $over['phase'] ?? 'trade';

        return array_replace($rules->newGame(), [
            'phase' => $step, 'round' => 1, 'seats' => $flags, 'start' => $flags[0], 'order' => $flags,
            'turn' => ['flag' => $flags[0], 'index' => 0, 'lap' => 1, 'bought' => false], 'turn_seq' => 1,
            'ends_at' => self::NOW + (CaravanBoard::SECONDS[$step] ?? 0), 'teams' => $list,
        ], $over);
    }

    /** A hand: the named counts, the rest 0. */
    protected static function hand(int $camels = 0, int $horses = 0, int $donkeys = 0, int $guards = 0, int $boats = 0): array
    {
        return ['camels' => $camels, 'horses' => $horses, 'donkeys' => $donkeys, 'guards' => $guards, 'boats' => $boats];
    }

    /** @return array{0: array, 1: array, 2: array} the game, the acting team, the result */
    protected function act(CaravanRules $rules, array $game, string $action, array $input = [], string $flag = 'contarini'): array
    {
        [$game, $result] = $rules->act($game, $flag, $action, $input, self::NOW);

        return [$game, self::team($game, $flag), $result];
    }

    protected static function team(array $game, string $flag): array
    {
        foreach ($game['teams'] as $team) {
            if ($team['flag'] === $flag) {
                return $team;
            }
        }
        throw new \LogicException("No team {$flag}.");
    }

    /** @return list<string> the game's event types, oldest first */
    protected static function types(array $game): array
    {
        return array_column($game['events'], 'type');
    }

    protected static function lastEvent(array $game): array
    {
        return $game['events'][array_key_last($game['events'])];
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
