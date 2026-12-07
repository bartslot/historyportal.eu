<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;

/** The balance over many bot games: length, wins by strategy and by seat, what happened per game, broken rules. */
final class CaravanReport
{
    /** @var list<array> */
    private array $games = [];

    /**
     * @param  string  $variant  the options played, for the first line
     * @param  array<string, int>  $tuning  the table's `rounds` and `hand`, for the first line; each key not given is the board's
     */
    public function __construct(private readonly string $variant = 'none', private readonly array $tuning = []) {}

    /** @param  array<string, string>  $strategies  flag => bot name */
    public function add(array $result, array $strategies): void
    {
        $game = $result['game'];
        $events = $result['stats']['events'];
        $of = fn (string $type): array => array_values(array_filter($events, fn (array $e): bool => $e['type'] === $type));
        $far = array_column(array_filter(CaravanBoard::CITIES, fn (array $c): bool => $c['rate'] === [1, 2]), 'id');
        $teams = [];
        foreach ((new CaravanRules)->ranking($game['teams']) as $row) {
            $team = $game['teams'][array_search($row['flag'], array_column($game['teams'], 'flag'), true)];
            $teams[] = [
                'flag' => $row['flag'],
                'strategy' => $strategies[$row['flag']],
                'seat' => array_search($row['flag'], $game['seats'], true) + 1,
                'seals' => $row['seals'],
                'silver' => $row['silver'],
                'score' => $row['score'],
                'won' => $row['rank'] === 1,
                'far' => array_intersect($team['seals'], $far) !== [],
            ];
        }
        $ranked = array_column($teams, 'score');
        $raids = $of('raid');
        $amulets = $of('amulet');
        $sensible = array_keys(array_filter($strategies, fn (string $s): bool => $s !== 'random'));
        $this->games[] = [
            'minutes' => $result['stats']['seconds'] / 60,
            'teams' => $teams,
            'gap' => max($ranked) - min($ranked),
            'leader_won' => ($leader = self::leaderAfter($events, 2, array_keys($strategies))) === null ? null : in_array($leader, array_column(array_filter($teams, fn (array $t): bool => $t['won']), 'flag'), true),
            'silver' => array_sum(array_column($teams, 'silver')) / max(1, count($teams)),
            'sales' => count($of('sell')),
            'raids' => count($raids),
            'guarded' => array_sum(array_map(fn (array $e): int => count($e['guarded']), $raids)),
            'lost' => array_sum(array_map(fn (array $e): int => array_sum($e['losses']), $raids)),
            'journeys' => count($of('roll')) + count($of('boat')) + count($of('path')),
            'orders' => array_values(array_filter(array_map(fn (array $t): ?array => $t['order'] ?? null, $game['teams']))),
            'order_rounds' => array_column($of('order'), 'round'),
            'goods_bought' => array_sum(array_column($of('buy'), 'n')),
            'goods_sold' => array_sum(array_map(fn (array $e): int => array_sum($e['goods'] ?? []), $of('sell'))),
            'goods_silver' => array_sum(array_column($of('sell'), 'goods_silver')),
            'boats' => count($of('boat')),
            'paths' => count($of('path')),
            'trades' => count($of('trade')),
            'bonuses' => count($of('bonus')),
            'markets' => count($of('market')),
            'drawn' => count(array_filter($amulets, fn (array $e): bool => $e['drawn'] && $e['from'] !== $e['to'])),
            'bought' => count(array_filter($amulets, fn (array $e): bool => ! $e['drawn'])),
            'timeouts' => $result['stats']['timeouts'],
            'refused' => array_sum(array_map(fn (string $flag): int => array_sum($result['stats']['refused'][$flag] ?? []), $sensible)),
            'violations' => $result['violations'],
        ];
    }

    /** @return list<string> */
    public function lines(): array
    {
        $n = max(1, count($this->games));
        $avg = fn (string $key): float => array_sum(array_column($this->games, $key)) / $n;
        $minutes = array_column($this->games, 'minutes') ?: [0];
        $lines = [
            sprintf('Variant: %s | Rounds: %d, hand: %d', $this->variant, $this->tuning['rounds'] ?? CaravanBoard::ROUNDS, $this->tuning['hand'] ?? CaravanBoard::HAND),
            'Games: '.count($this->games),
            sprintf('Minutes per game: avg %.1f, min %.1f, max %.1f (every action counted as %s seconds: a guess until a class plays)',
                array_sum($minutes) / $n, min($minutes), max($minutes), json_encode(CaravanSimulator::THINK)),
        ];
        $teams = array_merge(...array_column($this->games, 'teams'));
        foreach (['strategy', 'seat'] as $by) {
            $groups = [];
            foreach ($teams as $team) {
                $groups[$team[$by]][] = $team;
            }
            ksort($groups);
            foreach ($groups as $key => $list) {
                $mean = fn (array $rows, string $field): float => array_sum(array_column($rows, $field)) / count($rows);
                $share = fn (string $field): float => 100 * count(array_filter($list, fn (array $t): bool => $t[$field])) / count($list);
                $lines[] = sprintf('%s %s: wins %.0f%%, score %.1f, seals %.1f, silver %.1f, far east %.0f%% (%d teams)',
                    ucfirst($by), $key, $share('won'), $mean($list, 'score'), $mean($list, 'seals'), $mean($list, 'silver'), $share('far'), count($list));
            }
        }
        $led = array_filter(array_column($this->games, 'leader_won'), fn (mixed $won): bool => $won !== null);
        $lines[] = sprintf('Leader after round 2 wins: %.0f%% (%d games with a leader); final gap, first to last: avg %.1f points', 100 * count(array_filter($led)) / max(1, count($led)), count($led), $avg('gap'));
        $orders = array_merge(...array_column($this->games, 'orders'));
        $rounds = array_merge(...array_column($this->games, 'order_rounds'));
        $share = function (array $list): string {
            return sprintf('%.0f%% of %d', 100 * count(array_filter($list, fn (array $o): bool => $o['done'])) / max(1, count($list)), count($list));
        };
        $of = fn (string $good): array => array_filter($orders, fn (array $o): bool => $o['good'] === $good);
        $lines[] = sprintf('Orders delivered: %s teams (silk %s, spices %s), average round of delivery %.1f', $share($orders), $share($of('silk')), $share($of('spices')), array_sum($rounds) / max(1, count($rounds)));
        $lines[] = sprintf('Goods per game: bought %.1f, sold %.1f, silver from goods %.1f', $avg('goods_bought'), $avg('goods_sold'), $avg('goods_silver'));
        $lines[] = sprintf('Per game: journeys %.1f, raids %.1f, guard saves %.1f, cards lost %.1f, boats %.1f, paths %.1f, trades %.1f, market buys %.1f, sales %.1f, silver per team %.1f, bonuses %.1f, Amulet drawn %.1f, bought %.1f',
            $avg('journeys'), $avg('raids'), $avg('guarded'), $avg('lost'), $avg('boats'), $avg('paths'), $avg('trades'), $avg('markets'), $avg('sales'), $avg('silver'), $avg('bonuses'), $avg('drawn'), $avg('bought'));
        $lines[] = sprintf('Timeouts per game: %.1f; refusals of sensible bots: %d', $avg('timeouts'), $this->sensibleRefusals());
        $violations = array_merge(...array_column($this->games, 'violations'));
        $lines[] = 'Broken rules: '.count($violations);
        foreach (array_slice(array_values(array_unique($violations)), 0, 10) as $violation) {
            $lines[] = "  {$violation}";
        }

        return $lines;
    }

    /**
     * The team alone at the top of the score when round `$rounds` ended, from the events (a seal is SEAL_POINTS, a sale its silver, a purchase costs its silver, an order pays its reward; the start silver is the same for all); null
     * when the top is shared. A game shorter than that counts to its end.
     *
     * @param  list<array>  $events
     * @param  list<string>  $flags
     */
    private static function leaderAfter(array $events, int $rounds, array $flags): ?string
    {
        $score = array_fill_keys($flags, 0);
        foreach ($events as $e) {
            if ($e['type'] === 'round' && $e['round'] > $rounds) {
                break;
            }
            $score[$e['flag'] ?? ''] = ($score[$e['flag'] ?? ''] ?? 0) + match ($e['type']) {
                'seal' => CaravanBoard::SEAL_POINTS,
                'sell' => $e['silver'],
                'buy' => -$e['silver'],
                'order' => $e['reward'],
                default => 0,
            };
        }
        unset($score['']);
        arsort($score);
        $top = array_keys($score);

        return count($top) > 1 && $score[$top[0]] === $score[$top[1]] ? null : ($top[0] ?? null);
    }

    public function sensibleRefusals(): int
    {
        return array_sum(array_column($this->games, 'refused'));
    }

    public function broken(): int
    {
        return count(array_merge(...array_column($this->games, 'violations')));
    }
}
