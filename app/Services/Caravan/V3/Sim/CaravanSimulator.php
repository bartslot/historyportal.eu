<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanRules;

/**
 * One table played by bots, start to end, on a simulated clock. The team on turn's bot acts; after its offer every
 * other bot answers. Each action costs THINK seconds; an action that would land past the turn's time, or a bot
 * that stays silent, lets the clock pass the turn. After every action the invariants and the card ledger are
 * checked: anything they find is a broken rule.
 */
final class CaravanSimulator
{
    private const START_AT = 1_800_000_000;

    private const MAX_ACTIONS = 5_000;

    /** Seconds a team thinks before an action: a guess at a class of 10 to 14, until a real class plays. */
    public const THINK = ['trade' => 5, 'lay' => 6, 'travel' => 4];

    /** @param  array<string, CaravanBot>  $bots  flag => bot, in seat order */
    public function __construct(private readonly CaravanRules $rules, private readonly array $bots) {}

    /**
     * One seeded game. The bots sit rotated by `$rotate` seats, so over many games every strategy plays every seat.
     *
     * @param  list<string>  $names  bot names (CaravanBots), one per team
     * @param  array<string, bool>  $options  the rules' options
     * @param  array<string, int>  $tuning  the table's `rounds` and `hand`
     * @return array{0: array, 1: array<string, string>} the result, and flag => strategy
     */
    public static function seeded(int $seed, array $names, int $rotate = 0, array $options = [], array $tuning = []): array
    {
        mt_srand($seed);
        $pick = static fn (int $n): int => mt_rand(0, $n - 1);
        $die = static fn (int $sides): int => mt_rand(1, $sides);
        $shift = $rotate % count($names);
        $names = [...array_slice($names, $shift), ...array_slice($names, 0, $shift)];
        $bots = [];
        $strategies = [];
        foreach ($names as $k => $name) {
            $flag = 'team'.($k + 1);
            $bots[$flag] = CaravanBots::make($name, $pick);
            $strategies[$flag] = $name;
        }

        return [(new self(new CaravanRules($die, $options, $tuning), $bots))->play(), $strategies];
    }

    /** @return array{game: array, stats: array, violations: list<string>} */
    public function play(): array
    {
        $now = self::START_AT;
        $game = $this->rules->newGame();
        foreach (array_keys($this->bots) as $flag) {
            $game = $this->rules->join($game, (string) $flag, $now);
        }
        $game = $this->rules->start($game, $now);
        $ledger = new CaravanLedger;
        $stats = ['actions' => 0, 'timeouts' => 0, 'refused' => [], 'events' => []];
        $violations = [];
        $seen = 0;
        $before = null;
        while (true) {
            $new = array_values(array_filter($game['events'], fn (array $e): bool => $e['id'] > $seen));
            if ($new !== [] && $new[0]['id'] !== $seen + 1) {
                $violations[] = 'events were lost between two actions';
            }
            $seen = $new === [] ? $seen : $new[count($new) - 1]['id'];
            $stats['events'] = [...$stats['events'], ...$new];
            $violations = [...$violations, ...CaravanInvariants::check($game, $before), ...$ledger->follow($new, $game)];
            if ($game['phase'] === 'finished' || $stats['actions'] >= self::MAX_ACTIONS) {
                break;
            }
            $before = $game;
            [$game, $now] = $this->step($game, $now, $stats);
            $stats['actions']++;
        }
        if ($game['phase'] !== 'finished') {
            $violations[] = 'the game did not finish within '.self::MAX_ACTIONS.' actions';
        }
        $stats['seconds'] = $now - self::START_AT;

        return ['game' => $game, 'stats' => $stats, 'violations' => array_values(array_unique($violations))];
    }

    /** @return array{0: array, 1: int} the game and the clock after one action (or the clock passing a turn) */
    private function step(array $game, int $now, array &$stats): array
    {
        $flag = $game['turn']['flag'];
        $action = $this->bots[$flag]->act($game, $flag);
        $at = $now + self::THINK[$game['phase']];
        if ($action === null || $at >= $game['ends_at']) {
            $stats['timeouts']++;
            $now = max($now, $game['ends_at']);

            return [$this->rules->tick($game, $now), $now];
        }
        $game = $this->send($game, $flag, $action, $at, $stats);
        if ($action[0] === 'offer' && ($game['offer']['from'] ?? null) === $flag) {
            // The others answer in a shuffled order (seeded by mt_srand): in seat order the first seat won every tie as trade partner.
            $others = array_keys($this->bots);
            shuffle($others);
            foreach ($others as $other) {
                $answer = $other === $flag ? null : $this->bots[$other]->answer($game, (string) $other, $game['offer']);
                if ($answer !== null) {
                    $game = $this->send($game, (string) $other, $answer, $at, $stats);
                }
            }
        }

        return [$game, $at];
    }

    private function send(array $game, string $flag, array $action, int $now, array &$stats): array
    {
        try {
            [$game] = $this->rules->act($game, $flag, $action[0], $action[1], $now);
        } catch (CaravanRefused $e) {
            $stats['refused'][$flag][$e->error] = ($stats['refused'][$flag][$e->error] ?? 0) + 1;
        }

        return $game;
    }
}
