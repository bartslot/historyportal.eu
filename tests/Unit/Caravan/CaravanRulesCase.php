<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\CaravanRules;
use App\Services\Caravan\CaravanTeam;
use PHPUnit\Framework\TestCase;

/** Shared set-up for the caravan rules: a game in play, teams placed anywhere, dice that roll what a test says. */
abstract class CaravanRulesCase extends TestCase
{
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

    /**
     * A game in play with one team per entry: flag => overrides of a fresh team at Tana. The teams
     * hold 40 silver, the old start (round 4 starts with 60), so the sums in these tests stay short.
     */
    protected function game(array $teams = ['contarini' => []], array $over = []): array
    {
        $list = [];
        foreach ($teams as $flag => $team) {
            $list[] = array_replace_recursive(CaravanTeam::fresh($flag, 1000), ['silver' => 40], $team);
        }

        return array_replace((new CaravanRules)->newGame(), ['phase' => 'playing', 'teams' => $list], $over);
    }

    /** A team on the road at a stop, with animals and food. */
    protected function onRoad(int $stop, array $over = []): array
    {
        return array_replace_recursive(['stop' => $stop, 'status' => 'road', 'transport' => 'horses', 'provisions' => 10], $over);
    }

    /** @return array{0: array, 1: array, 2: array} the game, the team, the result */
    protected function act(CaravanRules $rules, array $game, string $action, array $input = [], string $flag = 'contarini'): array
    {
        [$game, $result] = $rules->act($game, $flag, $action, $input);

        return [$game, $game['teams'][$rules->find($game, $flag)], $result];
    }

    /** The last event of a type (other events may come after it). */
    protected function lastEvent(array $game, string $type): ?array
    {
        $events = array_values(array_filter($game['events'], fn (array $e): bool => $e['type'] === $type));

        return $events === [] ? null : $events[count($events) - 1];
    }

    /** An event without its id (the game's counter), to compare what it says. */
    protected function said(?array $event): ?array
    {
        unset($event['id']);

        return $event;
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
