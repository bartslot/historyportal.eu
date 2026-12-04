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
}
