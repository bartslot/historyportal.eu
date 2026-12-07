<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;
use App\Services\Caravan\V3\Sim\CaravanReport;
use App\Services\Caravan\V3\Sim\CaravanSimulator;
use Illuminate\Console\Command;
use InvalidArgumentException;

/**
 * Bart, 2026-12-04: "we need to test it out first, to balance the game, with bots. This can be purely in code."
 * Plays caravan v3 tables with bots and prints the balance; fails when any rule broke.
 */
final class CaravanSimulate extends Command
{
    /** Variant name => the rules option it switches on. */
    private const VARIANTS = [
        'families' => 'families', 'trade-pays' => 'trade_pays', 'lay-first' => 'lay_first', 'catchup-order' => 'catchup_order',
        'catchup-draw' => 'catchup_draw', 'raiders-leader' => 'raiders_leader', 'amulet-not-leader' => 'amulet_not_leader',
    ];

    protected $signature = 'caravan:simulate
        {--games=200 : how many games}
        {--seed=1 : the first game\'s seed; game n plays seed + n}
        {--bots=greedy,amulet,loner,greedy : one bot per team, 2 to 5 (greedy, amulet, loner, random)}
        {--rounds= : rounds per game, 2 to 16 (default: CaravanBoard::ROUNDS)}
        {--hand= : cards dealt a team a round, 1 to 10 (default: CaravanBoard::HAND)}
        {--variant= : options, comma separated: none, families, trade-pays, lay-first, catchup-order, catchup-draw, raiders-leader, amulet-not-leader (default: the game\'s rules, CaravanBoard::OPTIONS)}';

    protected $description = 'Play caravan v3 tables with bots, purely in code: the balance and any broken rule';

    public function handle(): int
    {
        $bots = array_values(array_filter(array_map('trim', explode(',', (string) $this->option('bots')))));
        if (count($bots) < 2 || count($bots) > CaravanBoard::MAX_TEAMS) {
            $this->error('Give 2 to '.CaravanBoard::MAX_TEAMS.' bots, for example --bots=greedy,amulet,loner,greedy');

            return self::FAILURE;
        }
        $given = trim((string) $this->option('variant'));
        $variant = $given === '' ? array_keys(array_filter(self::VARIANTS, fn (string $option): bool => CaravanBoard::OPTIONS[$option])) : array_values(array_filter(array_map('trim', explode(',', $given))));
        $variant = $variant === ['none'] ? [] : $variant;
        $unknown = array_diff($variant, array_keys(self::VARIANTS));
        if ($unknown !== []) {
            $this->error('No variant '.implode(', ', $unknown).'. Use none, or '.implode(' and/or ', array_keys(self::VARIANTS)).'.');

            return self::FAILURE;
        }
        $options = array_fill_keys(self::VARIANTS, false);
        foreach ($variant as $v) {
            $options[self::VARIANTS[$v]] = true;
        }
        $tuning = [];
        foreach (['rounds', 'hand'] as $key) {
            $set = trim((string) $this->option($key));
            if ($set !== '') {
                $tuning[$key] = ctype_digit($set) ? (int) $set : $set;
            }
        }
        try {
            new CaravanRules(null, [], $tuning);
        } catch (InvalidArgumentException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
        $name = $variant === [] ? 'none' : implode(',', $variant);
        $report = new CaravanReport($given === '' ? $name." (the game's rules)" : $name, $tuning);
        $first = (int) $this->option('seed');
        $games = max(1, (int) $this->option('games'));
        for ($g = 0; $g < $games; $g++) {
            [$result, $strategies] = CaravanSimulator::seeded($first + $g, $bots, $g, $options, $tuning);
            $report->add($result, $strategies);
        }
        foreach ($report->lines() as $line) {
            $this->line($line);
        }

        return $report->broken() === 0 ? self::SUCCESS : self::FAILURE;
    }
}
