<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanReport;
use App\Services\Caravan\V3\Sim\CaravanSimulator;
use PHPUnit\Framework\TestCase;

/** Whole games played by bots (spec build order part 1): nothing breaks, sensible bots are never refused, the clocks hold. */
final class SimulationTest extends TestCase
{
    private const SENSIBLE = ['greedy', 'amulet', 'loner', 'greedy'];

    public function test_sensible_bots_play_whole_games_without_breaking_a_rule_or_being_refused(): void
    {
        $report = new CaravanReport;
        for ($seed = 1; $seed <= 30; $seed++) {
            [$result, $strategies] = CaravanSimulator::seeded($seed, self::SENSIBLE, $seed);
            $this->assertSame(['finished', CaravanBoard::ROUNDS], [$result['game']['phase'], $result['game']['round']], "seed {$seed}");
            $this->assertSame([], $result['violations'], "seed {$seed}");
            $report->add($result, $strategies);
        }
        $this->assertSame(0, $report->sensibleRefusals());
    }

    public function test_random_bots_trying_wrong_moves_break_nothing(): void
    {
        for ($seed = 1; $seed <= 30; $seed++) {
            [$result] = CaravanSimulator::seeded($seed, ['random', 'greedy', 'random', 'random', 'random'], $seed);
            $this->assertSame('finished', $result['game']['phase'], "seed {$seed}");
            $this->assertSame([], $result['violations'], "seed {$seed}");
        }
    }

    public function test_no_game_runs_past_its_turn_clocks(): void
    {
        foreach ([self::SENSIBLE, ['random', 'random', 'random', 'random', 'random']] as $bots) {
            $perTeam = CaravanBoard::SECONDS['trade'] + CaravanBoard::LAY_LAPS * CaravanBoard::SECONDS['lay'] + CaravanBoard::SECONDS['travel'];
            $limit = CaravanBoard::ROUNDS * count($bots) * $perTeam;
            for ($seed = 1; $seed <= 10; $seed++) {
                [$result] = CaravanSimulator::seeded($seed, $bots, $seed);
                $this->assertLessThanOrEqual($limit, $result['stats']['seconds'], "seed {$seed}");
            }
        }
    }

    public function test_the_same_seed_plays_the_same_game(): void
    {
        [$a] = CaravanSimulator::seeded(7, self::SENSIBLE);
        [$b] = CaravanSimulator::seeded(7, self::SENSIBLE);

        $this->assertSame($a['game'], $b['game']);
    }

    public function test_the_report_counts_wins_by_strategy_and_seat(): void
    {
        $report = new CaravanReport;
        [$result, $strategies] = CaravanSimulator::seeded(3, self::SENSIBLE);
        $report->add($result, $strategies);
        $lines = implode("\n", $report->lines());

        foreach (['Games: 1', 'Strategy greedy', 'Strategy amulet', 'Strategy loner', 'Seat 1', 'Seat 4', 'Per game: journeys', 'raids ', 'score ', 'silver per team', 'sales ', 'Broken rules: 0'] as $part) {
            $this->assertStringContainsString($part, $lines);
        }
    }

    /** A two-team game as the report reads it: `$events` and the final seals and silver of a and b. */
    private static function played(array $events, array $final): array
    {
        $teams = [];
        foreach ($final as $flag => [$seals, $silver]) {
            $teams[] = ['flag' => $flag, 'seals' => $seals, 'silver' => $silver, 'city' => 'astrakhan', 'sealed_at' => 1];
        }
        $events = array_map(fn (array $e, int $id): array => $e + ['id' => $id], $events, range(1, count($events)));

        return ['game' => ['teams' => $teams, 'seats' => array_keys($final)], 'stats' => ['events' => $events, 'seconds' => 60, 'refused' => [], 'timeouts' => 0], 'violations' => []];
    }

    public function test_the_report_measures_the_leader_after_round_two_and_the_final_gap(): void
    {
        $strategies = ['a' => 'greedy', 'b' => 'greedy'];
        $round = fn (int $n): array => ['type' => 'round', 'round' => $n];
        $seal = fn (string $flag): array => ['type' => 'seal', 'flag' => $flag, 'city' => 'derbent'];
        $sell = fn (string $flag, int $silver): array => ['type' => 'sell', 'flag' => $flag, 'silver' => $silver, 'cards' => []];
        $report = new CaravanReport;
        // a leads after round 2 (3 points to 2) and wins 10 to 6: the gap is 4.
        $report->add(self::played([$round(1), $seal('a'), $sell('b', 2), $round(2), $round(3), $sell('a', 7), $sell('b', 4)], ['a' => [['derbent'], 7], 'b' => [[], 6]]), $strategies);
        // b is ahead after round 2 but a wins 9 to 4: the gap is 5.
        $report->add(self::played([$round(1), $sell('b', 5), $round(2), $seal('a'), $round(3), $seal('a')], ['a' => [['x', 'y'], 3], 'b' => [[], 4]]), $strategies);
        // A tie after round 2 counts as nobody leading: the game is left out of the share.
        $report->add(self::played([$round(1), $seal('a'), $sell('b', 3), $round(2), $round(3)], ['a' => [['derbent'], 0], 'b' => [[], 3]]), $strategies);
        // b buys goods with its silver in round 1 and a delivers an order in round 2: a, 3 + 10 = 13, leads b, 2 - 4 = -2; a wins 13 to -2.
        $report->add(self::played([$round(1), $seal('a'), $sell('b', 2), ['type' => 'buy', 'flag' => 'b', 'silver' => 4, 'good' => 'silk', 'n' => 2], ['type' => 'order', 'flag' => 'a', 'reward' => 10, 'good' => 'silk', 'n' => 2, 'round' => 2], $round(2), $round(3)], ['a' => [['derbent'], 10], 'b' => [[], 0]]), $strategies);
        $lines = implode("\n", $report->lines());

        $this->assertStringContainsString('Leader after round 2 wins: 67% (3 games with a leader)', $lines);
        $this->assertStringContainsString('final gap, first to last: avg 5.5 points', $lines);   // (4 + 5 + 0 + 13) / 4
    }

    public function test_the_report_counts_orders_delivered_by_good_and_the_round(): void
    {
        $strategies = ['a' => 'greedy', 'b' => 'greedy'];
        $silk = ['good' => 'silk', 'n' => 3, 'reward' => 30, 'done' => true];
        $spices = ['good' => 'spices', 'n' => 3, 'reward' => 18, 'done' => false];
        $report = new CaravanReport;
        $played = self::played([['type' => 'order', 'flag' => 'a', 'good' => 'silk', 'n' => 3, 'reward' => 30, 'round' => 7]], ['a' => [[], 30], 'b' => [[], 4]]);
        $played['game']['teams'][0]['order'] = $silk;
        $played['game']['teams'][1]['order'] = $spices;
        $report->add($played, $strategies);
        $lines = implode("\n", $report->lines());

        $this->assertStringContainsString('Orders delivered: 50% of 2 teams (silk 100% of 1, spices 0% of 1), average round of delivery 7.0', $lines);
        $this->assertStringContainsString('Goods per game: bought', $lines);
    }
}
