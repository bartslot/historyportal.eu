<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;

/** What must be true of every v3 table state, whatever the teams do. Each line found is a broken rule. */
final class CaravanInvariants
{
    /**
     * @param  array|null  $before  the state one action earlier: silver only ever goes up
     * @return list<string>
     */
    public static function check(array $game, ?array $before = null): array
    {
        $bad = [];
        $flags = array_column($game['teams'], 'flag');
        $towns = array_column(CaravanBoard::CITIES, 'id');
        if (! in_array($game['phase'], ['lobby', ...CaravanBoard::STEPS, 'finished'], true)) {
            $bad[] = "phase {$game['phase']}";
        }
        if ($game['round'] < 0 || $game['round'] > CaravanBoard::roundsOf($game)) {
            $bad[] = "round {$game['round']}";
        }
        if ($game['seats'] !== $flags) {
            $bad[] = 'seats are not the teams in join order';
        }
        foreach (array_diff_key(CaravanBoard::STACK, ['amulet' => 0]) as $kind => $n) {
            $held = array_sum(array_map(fn (array $t): int => $t['hand'][$kind] ?? 0, $game['teams']));
            if ($held > $n) {
                $bad[] = "{$held} {$kind} held, the stack has {$n}";
            }
        }
        foreach ($game['teams'] as $i => $team) {
            $bad = [...$bad, ...self::team($team, $towns)];
            $bad = [...$bad, ...self::silverSpent($team, $before['teams'][$i] ?? null)];
        }
        foreach (CaravanBoard::GOODS as $good) {
            $held = array_sum(array_map(fn (array $t): int => $t['goods'][$good] ?? 0, $game['teams']));
            if ($held > CaravanBoard::GOOD_SUPPLY) {
                $bad[] = "{$held} {$good} held, the supply is ".CaravanBoard::GOOD_SUPPLY;
            }
        }
        if ($game['amulet'] !== null && ! in_array($game['amulet'], $flags, true)) {
            $bad[] = "the Amulet is with {$game['amulet']}";
        }
        foreach ($game['roads'] as $id => $laid) {
            $road = CaravanBoard::road((string) $id);
            if ($road === null || ! CaravanBoard::fits($laid['animal'], $road['land'])) {
                $bad[] = "{$laid['animal']} laid on {$id}";
            }
        }
        if (count($game['roads']) > CaravanBoard::LAY_LAPS * count($flags)) {
            $bad[] = count($game['roads']).' animals laid in one round';
        }
        foreach ($game['boats'] as $id => $flag) {
            if (! in_array($flag, $flags, true) || ! in_array($id, array_column(CaravanBoard::BOATS, 'id'), true)) {
                $bad[] = "boat {$id} taken by {$flag}";
            }
        }
        if ($game['raiders'] < 0 || $game['raiders'] >= CaravanBoard::RAIDER_STEPS) {
            $bad[] = "raiders at {$game['raiders']}";
        }
        $playing = in_array($game['phase'], CaravanBoard::STEPS, true);
        if ($playing && ! in_array($game['turn']['flag'] ?? null, $flags, true)) {
            $bad[] = 'nobody on turn';
        }
        if (! $playing && $game['turn'] !== null) {
            $bad[] = 'a turn outside the steps';
        }
        if ($game['offer'] !== null && ($game['phase'] !== 'trade' || $game['offer']['from'] !== ($game['turn']['flag'] ?? null))) {
            $bad[] = 'an open offer from a team not on turn';
        }
        $ids = array_column($game['events'], 'id');
        $sorted = $ids;
        sort($sorted);
        if ($ids !== $sorted || count($ids) !== count(array_unique($ids))) {
            $bad[] = 'events out of order';
        }

        return $bad;
    }

    /**
     * Silver only goes down by buying goods: the goods it holds went up by n and its silver down by GOOD_PRICE x n.
     *
     * @return list<string>
     */
    private static function silverSpent(array $team, ?array $before): array
    {
        $drop = ($before['silver'] ?? 0) - $team['silver'];
        if ($drop <= 0) {
            return [];
        }
        $bought = array_sum($team['goods'] ?? []) - array_sum($before['goods'] ?? []);

        return $bought > 0 && $drop === $bought * CaravanBoard::GOOD_PRICE ? [] : ["{$team['flag']} lost silver"];
    }

    /** @return list<string> */
    private static function team(array $team, array $towns): array
    {
        $bad = [];
        if (array_keys($team['hand']) !== CaravanBoard::CARDS) {
            $bad[] = "{$team['flag']} holds kinds ".implode(',', array_keys($team['hand']));
        }
        foreach ($team['hand'] as $kind => $n) {
            if (! is_int($n) || $n < 0) {
                $bad[] = "{$team['flag']} holds {$n} {$kind}";
            }
        }
        if (! is_int($team['silver']) || $team['silver'] < 0) {
            $bad[] = "{$team['flag']} has {$team['silver']} silver";
        }
        if (array_keys($team['goods'] ?? []) !== CaravanBoard::GOODS) {
            $bad[] = "{$team['flag']} holds goods ".implode(',', array_keys($team['goods'] ?? []));
        }
        foreach ($team['goods'] ?? [] as $good => $n) {
            if (! is_int($n) || $n < 0) {
                $bad[] = "{$team['flag']} holds {$n} {$good}";
            }
        }
        $order = $team['order'] ?? null;
        if ($order !== null && (! isset(CaravanBoard::ORDER_REWARD[$order['good']]) || $order['n'] < 2 || $order['n'] > 4 || $order['reward'] !== $order['n'] * CaravanBoard::ORDER_REWARD[$order['good']] || ! is_bool($order['done']))) {
            $bad[] = "{$team['flag']} holds a bad order";
        }
        if (! in_array($team['city'], $towns, true)) {
            $bad[] = "{$team['flag']} stands in {$team['city']}";
        }
        if (count($team['seals']) !== count(array_unique($team['seals']))) {
            $bad[] = "{$team['flag']} has a seal twice";
        }
        foreach ($team['seals'] as $seal) {
            if ($seal === CaravanBoard::START || ! in_array($seal, $towns, true)) {
                $bad[] = "{$team['flag']} sealed {$seal}";
            }
        }

        return $bad;
    }
}
