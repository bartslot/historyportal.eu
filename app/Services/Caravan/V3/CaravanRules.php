<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3;

use App\Services\Caravan\CaravanNames;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\Concerns\LaysAndTravels;
use App\Services\Caravan\V3\Concerns\Trades;
use InvalidArgumentException;

/**
 * The caravan game's rules, v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md), for
 * one table, as pure functions on its state array: no database, no clock (`$now` comes in, unix seconds), every
 * chance through the injected die. A tap becomes act(), which returns the changed state or throws CaravanRefused.
 * PHP arrays are values, so every function returns a changed copy and a refusal changes nothing.
 *
 * Rounds (the table's `rounds`) of draw, trade, lay and travel, the teams taking turns clockwise from the round's starting team.
 * This file: joining, the turns and the clock, the draw, the Amulet changing hands. Lay and travel:
 * Concerns\LaysAndTravels. Offers, the market and buying the Amulet: Concerns\Trades.
 */
final class CaravanRules
{
    use LaysAndTravels;
    use Trades;

    private const EVENTS_KEPT = 30;

    /** Cards a team's own animal takes of its hand each round, with the `families` option. */
    public const FAMILY_SHARE = 3;

    /** @var callable(int): int */
    private $roll;

    /** @var array<string, bool> */
    private array $options;

    /** @var array{rounds: int, hand: int} */
    private array $tuning;

    /**
     * @param  (callable(int): int)|null  $roll  a die with that many sides, 1..n
     * @param  array<string, bool>  $options  `families` (each team breeds one animal), `trade_pays` (a trade draws a bonus card); each key not given plays as CaravanBoard::OPTIONS
     * @param  array<string, int>  $tuning  `rounds` and `hand` of this table, whole numbers within CaravanBoard::TUNING; each key not given plays as CaravanBoard::ROUNDS and HAND
     */
    public function __construct(?callable $roll = null, array $options = [], array $tuning = [])
    {
        $this->roll = $roll ?? static fn (int $sides): int => random_int(1, $sides);
        $unknown = array_diff(array_keys($options), array_keys(CaravanBoard::OPTIONS));
        if ($unknown !== []) {
            throw new InvalidArgumentException('No caravan option '.implode(', ', $unknown).'.');
        }
        foreach ($options as $key => $on) {
            if (! is_bool($on)) {
                throw new InvalidArgumentException("Caravan option {$key} is true or false.");
            }
        }
        $this->options = array_replace(CaravanBoard::OPTIONS, $options);
        $unknown = array_diff(array_keys($tuning), array_keys(CaravanBoard::TUNING));
        if ($unknown !== []) {
            throw new InvalidArgumentException('No caravan setting '.implode(', ', $unknown).'.');
        }
        foreach ($tuning as $key => $n) {
            [$low, $high] = CaravanBoard::TUNING[$key];
            if (! is_int($n) || $n < $low || $n > $high) {
                throw new InvalidArgumentException("Caravan setting {$key} is a whole number from {$low} to {$high}.");
            }
        }
        $this->tuning = array_replace(['rounds' => CaravanBoard::ROUNDS, 'hand' => CaravanBoard::HAND], $tuning);
    }

    public function newGame(): array
    {
        return [
            'phase' => 'lobby', 'round' => 0, 'ends_at' => null,
            'seats' => [], 'button' => 0, 'start' => null, 'order' => [], 'turn' => null, 'turn_seq' => 0,
            'amulet' => null, 'roads' => [], 'boats' => [], 'raiders' => 0, 'offer' => null, 'offer_seq' => 0,
            'teams' => [], 'events' => [], 'event_seq' => 0, 'options' => $this->options, 'tuning' => $this->tuning,
        ];
    }

    public function newTeam(string $flag, int $now, ?string $name = null): array
    {
        return [
            'flag' => $flag, 'name' => $name, 'joined_at' => $now, 'seen_at' => $now, 'epoch' => 0, 'released' => false,
            'city' => CaravanBoard::START, 'hand' => self::emptyHand(), 'seals' => [], 'silver' => CaravanBoard::START_SILVER, 'goods' => array_fill_keys(CaravanBoard::GOODS, 0), 'order' => null,
        ];
    }

    /** @return array<string, int> */
    public static function emptyHand(): array
    {
        return array_fill_keys(CaravanBoard::CARDS, 0);
    }

    /**
     * A device picks its flag (as v2): fixed once taken, at most MAX_TEAMS, not after the end; a flag the teacher
     * released goes to the first device that joins it. A new team takes the next seat; joining a running game, it
     * plays from the next step and draws at the next round.
     */
    public function join(array $game, string $flag, int $now, ?string $name = null): array
    {
        $i = $this->find($game, $flag);
        if ($i !== null && ($game['teams'][$i]['released'] ?? false)) {
            $game['teams'][$i]['released'] = false;
            $game['teams'][$i]['seen_at'] = $now;

            return $game;
        }
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished', 410);
        }
        if ($i !== null) {
            throw new CaravanRefused('flag_taken');
        }
        if (count($game['teams']) >= CaravanBoard::MAX_TEAMS) {
            throw new CaravanRefused('game_full');
        }
        $name = CaravanNames::clean($name);
        if ($name !== null && CaravanNames::taken($game['teams'], $name, $flag)) {
            throw new CaravanRefused('name_taken');
        }
        $game['teams'][] = ['breeds' => CaravanBoard::BREEDS[count($game['teams']) % count(CaravanBoard::BREEDS)]] + $this->newTeam($flag, $now, $name);
        $game['seats'][] = $flag;

        return $game;
    }

    public function find(array $game, string $flag): ?int
    {
        foreach ($game['teams'] as $i => $team) {
            if ($team['flag'] === $flag) {
                return $i;
            }
        }

        return null;
    }

    /** A device that only reads: its team counts as present. */
    public function seen(array $game, string $flag, int $now): array
    {
        $i = $this->find($game, $flag);
        if ($i !== null) {
            $game['teams'][$i]['seen_at'] = $now;
        }

        return $game;
    }

    /**
     * A team's tap. Returns the new game and what the device shows of it (a journey's seal and roll).
     *
     * @return array{0: array, 1: array}
     */
    public function act(array $game, string $flag, string $action, array $input, int $now): array
    {
        $i = $this->find($game, $flag) ?? throw new CaravanRefused('not_joined');
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }

        return match ($action) {
            'done' => [$this->done($game, $i, $now), []],
            'lay' => [$this->lay($game, $i, self::text($input, 'road'), self::text($input, 'animal'), $now), []],
            'move' => $this->move($game, $i, self::text($input, 'city'), ($input['by'] ?? 'road') === 'boat', $now),
            'offer' => [$this->offer($game, $i, self::cards($input['give'] ?? []), self::cards($input['want'] ?? [])), []],
            'respond' => [$this->respond($game, $i, (int) ($input['offer'] ?? 0), self::text($input, 'answer'), self::cards($input['give'] ?? []), self::cards($input['want'] ?? [])), []],
            'confirm' => [$this->confirm($game, $i, self::text($input, 'with'), (int) ($input['answer'] ?? 0)), []],
            'market' => [$this->market($game, $i, self::cards($input['give'] ?? []), self::cards($input['take'] ?? [])), []],
            'amulet' => [$this->buyAmulet($game, $i, self::cards($input['pay'] ?? [])), []],
            'sell' => [$this->sell($game, $i, self::cards($input['cards'] ?? []), self::cards($input['goods'] ?? [])), []],
            'buy' => [$this->buy($game, $i, self::text($input, 'good'), self::cards([self::text($input, 'good') => $input['n'] ?? 0])), []],
            default => throw new InvalidArgumentException("No caravan action '{$action}'."),
        };
    }

    // The clock and the teacher.

    /** Round 1 begins (it needs a team). */
    public function start(array $game, int $now): array
    {
        return $game['phase'] === 'lobby' && $game['teams'] !== [] ? $this->beginRound($this->dealOrders($game), 1, $now) : $game;
    }

    /** O1: every team draws one order card from the shuffled deck (Fisher-Yates with the die, like the stack), in seat order. Secret from the other teams: hiding is the screens' job. */
    private function dealOrders(array $game): array
    {
        $deck = CaravanBoard::ORDERS;
        for ($k = count($deck) - 1; $k > 0; $k--) {
            $j = ($this->roll)($k + 1) - 1;
            [$deck[$k], $deck[$j]] = [$deck[$j], $deck[$k]];
        }
        foreach ($game['teams'] as $i => $team) {
            $card = array_pop($deck);
            if ($card !== null) {
                $game['teams'][$i]['order'] = $card + ['reward' => $card['n'] * CaravanBoard::ORDER_REWARD[$card['good']], 'done' => false];
            }
        }

        return $game;
    }

    /** Whether the turn is past its time (T4). */
    public function due(array $game, int $now): bool
    {
        return in_array($game['phase'], CaravanBoard::STEPS, true) && $game['ends_at'] !== null && $now >= $game['ends_at'];
    }

    /** A turn past its time is passed; every read and write runs this first. */
    public function tick(array $game, int $now): array
    {
        return $this->due($game, $now) ? $this->endTurn($game, $now) : $game;
    }

    /** The teacher's Next ends the turn it names (`turn_seq`): a Next sent as the clock ran out ends one turn, not two. */
    public function nextFrom(array $game, string $from, int $now): array
    {
        return in_array($game['phase'], CaravanBoard::STEPS, true) && $from === (string) $game['turn_seq']
            ? $this->endTurn($game, $now)
            : $game;
    }

    /** The teacher lets a team join again on another tablet (as v2): a new epoch, the flag free for the next join. */
    public function release(array $game, string $flag): array
    {
        $i = $this->find($game, $flag);
        if ($i !== null) {
            $game['teams'][$i]['epoch'] = ($game['teams'][$i]['epoch'] ?? 0) + 1;
            $game['teams'][$i]['released'] = true;
        }

        return $game;
    }

    /** The teacher's answer to a rude name: the team goes by its family again. Not after the end. */
    public function resetName(array $game, string $flag): array
    {
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }
        $i = $this->find($game, $flag);
        if ($i !== null) {
            $game['teams'][$i]['name'] = null;
        }

        return $game;
    }

    public function finish(array $game): array
    {
        return ['phase' => 'finished', 'ends_at' => null, 'turn' => null, 'offer' => null] + $game;
    }

    /** The same match again: flags, names and seats kept, everyone back in Astrakhan in the lobby; event, turn and offer ids keep counting (a stale tap matches nothing). */
    public function reset(array $game): array
    {
        $teams = array_map(
            fn (array $t): array => ['seen_at' => $t['seen_at'], 'epoch' => $t['epoch'] ?? 0, 'breeds' => $t['breeds'] ?? null] + $this->newTeam($t['flag'], $t['joined_at'], $t['name']),
            $game['teams'],
        );

        $counters = ['event_seq' => $game['event_seq'], 'turn_seq' => $game['turn_seq'], 'offer_seq' => $game['offer_seq']];

        return ['teams' => $teams, 'seats' => array_column($teams, 'flag'), 'options' => $game['options'] ?? $this->options, 'tuning' => $game['tuning'] ?? $this->tuning] + $counters + $this->newGame();
    }

    /**
     * Score first (a seal is SEAL_POINTS, a silver coin one), then more seals, then the team that reached its seal
     * count first (its `sealed_at`). Teams equal in all three share a place.
     *
     * @return list<array{flag: string, seals: int, silver: int, score: int, rank: int}>
     */
    public function ranking(array $teams): array
    {
        $rows = array_map(function (array $t): array {
            $seals = count($t['seals'] ?? []);
            $silver = (int) ($t['silver'] ?? 0);

            return ['flag' => $t['flag'], 'seals' => $seals, 'silver' => $silver, 'score' => $seals * CaravanBoard::SEAL_POINTS + $silver, 'at' => $t['sealed_at'] ?? PHP_INT_MAX];
        }, array_values($teams));
        $key = fn (array $r): array => [$r['score'], $r['seals'], $r['at']];
        usort($rows, fn (array $a, array $b): int => [$b['score'], $b['seals'], $a['at']] <=> [$a['score'], $a['seals'], $b['at']]);

        $out = [];
        foreach ($rows as $i => $row) {
            $tied = $i > 0 && $key($rows[$i - 1]) === $key($row);
            $out[] = ['flag' => $row['flag'], 'seals' => $row['seals'], 'silver' => $row['silver'], 'score' => $row['score'], 'rank' => $tied ? $out[$i - 1]['rank'] : $i + 1];
        }

        return $out;
    }

    // The turns.

    /** The team ends its own turn: Pass in lay, Done in trade and travel. */
    private function done(array $game, int $i, int $now): array
    {
        if (! in_array($game['phase'], CaravanBoard::STEPS, true)) {
            throw new CaravanRefused('wrong_phase');
        }
        $this->mustBeTurn($game, $i, $game['phase']);

        return $this->endTurn($game, $now);
    }

    private function mustBeTurn(array $game, int $i, string $step): void
    {
        if ($game['phase'] !== $step) {
            throw new CaravanRefused('wrong_phase');
        }
        if (($game['turn']['flag'] ?? null) !== $game['teams'][$i]['flag']) {
            throw new CaravanRefused('not_your_turn');
        }
    }

    /** T3: roads, boats and the offer cleared, a fresh draw, then the trade step from the starting team. */
    private function beginRound(array $game, int $round, int $now): array
    {
        $start = $this->starter($game);
        $game = ['round' => $round, 'start' => $start, 'roads' => [], 'boats' => [], 'offer' => null] + $game;
        $game = $this->amuletBack($this->event($game, 'round', ['round' => $round]));
        $game = $this->deal($game, $start);

        return $this->beginStep($game, CaravanBoard::steps($game)[0], $start, $now);
    }

    /** The Amulet goes back into the stack each round (after the starter is chosen): whoever draws its card holds it. */
    private function amuletBack(array $game): array
    {
        if ($game['amulet'] === null) {
            return $game;
        }
        $from = $game['amulet'];
        $game['amulet'] = null;

        return $this->event($game, 'amulet_back', ['from' => $from]);
    }

    /** T2: the Amulet holder, else the seat the button is on (it moves one seat each round, like poker's dealer); with `catchup_order` the team lowest in score, a tie to the later seat. */
    private function starter(array $game): string
    {
        if ($game['amulet'] !== null) {
            return $game['amulet'];
        }
        if ($game['options']['catchup_order'] ?? false) {
            $scores = $this->scores($game);
            $lowest = array_keys($scores, min($scores), true);

            return (string) end($lowest);
        }

        return $game['seats'][$game['button'] % count($game['seats'])];
    }

    /** A text field of an action; anything that is not a plain value (an array, an object) is refused, never a PHP warning. */
    private static function text(array $input, string $key): string
    {
        $value = $input[$key] ?? '';

        return is_scalar($value) ? (string) $value : throw new CaravanRefused('bad_input');
    }

    /** @return array<string, int> flag => score, in seat order */
    private function scores(array $game): array
    {
        $by = array_column($this->ranking($game['teams']), 'score', 'flag');

        return array_replace(array_flip($game['seats']), $by);
    }

    /** The teams highest in score (all of them when tied at the top); nobody while all scores are equal (the start: every team has the same silver). @return list<string> */
    private function leaders(array $game): array
    {
        $scores = $this->scores($game);

        return max($scores) > min($scores) ? array_map('strval', array_keys($scores, max($scores), true)) : [];
    }

    /** @return list<string> the seats clockwise, `$first` first */
    private function clockwise(array $seats, string $first): array
    {
        $at = (int) array_search($first, $seats, true);

        return [...array_slice($seats, $at), ...array_slice($seats, 0, $at)];
    }

    private function beginStep(array $game, string $step, string $first, int $now): array
    {
        return $this->beginTurn(['phase' => $step, 'order' => $this->clockwise($game['seats'], $first)] + $game, 0, 1, $now);
    }

    /**
     * The turn at `order[$index]` in lap `$lap`, passing a team that is away (T5) and, in travel, a team with no
     * journey it can pay for. Past the end of the order: the next lap, the next step or the next round.
     */
    private function beginTurn(array $game, int $index, int $lap, int $now): array
    {
        for ($n = count($game['order']); $index < $n; $index++) {
            if ($this->plays($game, $game['order'][$index], $now)) {
                return [
                    'turn' => ['flag' => $game['order'][$index], 'index' => $index, 'lap' => $lap, 'bought' => false],
                    'turn_seq' => $game['turn_seq'] + 1,
                    'ends_at' => $now + CaravanBoard::SECONDS[$game['phase']],
                    'offer' => null,
                ] + $game;
            }
        }

        return $this->afterLap($game, $lap, $now);
    }

    private function plays(array $game, string $flag, int $now): bool
    {
        $team = $game['teams'][$this->find($game, $flag)];
        if ($game['phase'] === 'travel' && ! $this->canTravel($game, $team)) {
            return false;
        }
        if (! $this->away($team, $now)) {
            return true;
        }
        // A whole table away (a test, a wifi drop) skips nobody: the clock runs the turns.
        foreach ($game['teams'] as $other) {
            if (! $this->away($other, $now)) {
                return false;
            }
        }

        return true;
    }

    private function away(array $team, int $now): bool
    {
        return ($team['released'] ?? false) || $team['seen_at'] < $now - CaravanBoard::AWAY_SECONDS;
    }

    /** Every seat had its turn: lay goes round again (LAY_LAPS), else the next step (CaravanBoard::steps); travel from the Amulet holder (whoever drew or bought it this round). */
    private function afterLap(array $game, int $lap, int $now): array
    {
        if ($game['phase'] === 'lay' && $lap < CaravanBoard::LAY_LAPS) {
            return $this->beginTurn($game, 0, $lap + 1, $now);
        }
        $steps = CaravanBoard::steps($game);
        $next = $steps[array_search($game['phase'], $steps, true) + 1] ?? null;

        return match ($next) {
            null => $this->endRound($game, $now),
            'travel' => $this->beginStep($game, 'travel', $game['amulet'] ?? $game['start'], $now),
            default => $this->beginStep($game, $next, $game['start'], $now),
        };
    }

    private function endRound(array $game, int $now): array
    {
        if ($game['round'] >= CaravanBoard::roundsOf($game)) {
            return $this->finish($game);
        }
        $game['button'] = ($game['button'] + 1) % count($game['seats']);

        return $this->beginRound($game, $game['round'] + 1, $now);
    }

    /** The turn is over (Done, a lay, the clock, the teacher, no journey left): the next one. */
    private function endTurn(array $game, int $now): array
    {
        return $this->beginTurn($game, $game['turn']['index'] + 1, $game['turn']['lap'], $now);
    }

    /**
     * T3 draw: the stack is the STACK less every card the teams keep (kept cards are out of it, spent and sold ones
     * are back in, and a kind the market or a bonus piled up past its count leaves none; the Amulet is always in it), shuffled with the die (Fisher-Yates), then HAND cards each, one at a
     * time round the table from the starting team. Hands are not emptied. The Amulet card counts as one of the six:
     * its team takes the Amulet at once. A stack that runs out deals nothing more. The round event says how many
     * cards were dealt (`dealt`, the Amulet not counted), for the ledger.
     */
    private function deal(array $game, string $first): array
    {
        $held = self::held($game);
        $stack = [];
        foreach (CaravanBoard::STACK as $kind => $n) {
            array_push($stack, ...array_fill(0, max(0, $n - ($held[$kind] ?? 0)), $kind));
        }
        for ($k = count($stack) - 1; $k > 0; $k--) {
            $j = ($this->roll)($k + 1) - 1;
            [$stack[$k], $stack[$j]] = [$stack[$j], $stack[$k]];
        }
        $order = $this->clockwise($game['seats'], $first);
        $draws = array_fill_keys($order, CaravanBoard::handOf($game));
        if ($game['options']['catchup_draw'] ?? false) {
            // The teams lowest in score draw one more (none when all are level: nobody is behind).
            $scores = $this->scores($game);
            foreach ($scores as $flag => $score) {
                $draws[$flag] += $score === min($scores) && min($scores) < max($scores) ? 1 : 0;
            }
        }
        if ($game['options']['families'] ?? false) {
            foreach ($order as $flag) {
                [$stack, $taken] = $this->takeFamily($stack, $game['teams'][$this->find($game, $flag)], $game['seats'], min(self::FAMILY_SHARE, $draws[$flag]));
                $game['teams'][$this->find($game, $flag)]['hand'][$taken['kind']] += $taken['n'];
                $draws[$flag] -= $taken['n'];
            }
        }
        for ($c = 0, $rounds = max($draws); $c < $rounds; $c++) {
            foreach ($order as $flag) {
                if ($draws[$flag] === 0 || $stack === []) {
                    continue;
                }
                $draws[$flag]--;
                $card = array_pop($stack);
                if ($card === 'amulet') {
                    $game = $this->takeAmulet($game, $flag, true);
                } else {
                    $game['teams'][$this->find($game, $flag)]['hand'][$card]++;
                }
            }
        }
        $at = array_key_last(array_filter($game['events'], fn (array $e): bool => $e['type'] === 'round'));
        $game['events'][$at]['dealt'] = array_sum(self::held($game)) - array_sum($held);

        return $game;
    }

    /**
     * The cards still in the paper stack: STACK less every card the teams hold, never below 0, the Amulet left out.
     * The market and the trade bonus hand out only these.
     *
     * @return array<string, int>
     */
    public static function supply(array $game): array
    {
        $held = self::held($game);
        $out = [];
        foreach (array_diff_key(CaravanBoard::STACK, ['amulet' => 0]) as $kind => $n) {
            $out[$kind] = max(0, $n - ($held[$kind] ?? 0));
        }

        return $out;
    }

    /** @return array<string, int> every kind of card all the teams hold together */
    private static function held(array $game): array
    {
        $held = [];
        foreach ($game['teams'] as $team) {
            foreach ($team['hand'] as $kind => $n) {
                $held[$kind] = ($held[$kind] ?? 0) + $n;
            }
        }

        return $held;
    }

    /**
     * `families`: up to FAMILY_SHARE cards of the team's own animal out of the stack, from the top (fewer when the
     * stack has run out of that animal). A team without `breeds` (an old state) breeds by its seat.
     *
     * @return array{0: list<string>, 1: array{kind: string, n: int}}
     */
    private function takeFamily(array $stack, array $team, array $seats, int $share): array
    {
        $kind = $team['breeds'] ?? CaravanBoard::BREEDS[(int) array_search($team['flag'], $seats, true) % count(CaravanBoard::BREEDS)];
        $n = 0;
        for ($k = count($stack) - 1; $k >= 0 && $n < $share; $k--) {
            if ($stack[$k] === $kind) {
                array_splice($stack, $k, 1);
                $n++;
            }
        }

        return [$stack, ['kind' => $kind, 'n' => $n]];
    }

    /** The Amulet goes to `$flag`, drawn or bought; the event says so (also when its holder draws the card again). */
    private function takeAmulet(array $game, string $flag, bool $drawn): array
    {
        $from = $game['amulet'];
        $game['amulet'] = $flag;

        return $this->event($game, 'amulet', ['from' => $from, 'to' => $flag, 'drawn' => $drawn]);
    }

    /** Cards from a request: kind => count above 0. Unknown kinds stay, so the rules refuse them by name. */
    private static function cards(mixed $raw): array
    {
        $out = [];
        foreach (is_array($raw) ? $raw : [] as $kind => $n) {
            // Whole counts only: 1 or a form's "1"; a fraction or "1.0" is no card.
            if (is_string($kind) && (is_int($n) || (is_string($n) && ctype_digit($n))) && (int) $n > 0) {
                $out[$kind] = (int) $n;
            }
        }

        return $out;
    }

    /** Events carry an `id` from the game's counter: screens tell them apart by it. */
    private function event(array $game, string $type, array $extra): array
    {
        $game['event_seq']++;
        $game['events'] = array_slice([...$game['events'], ['id' => $game['event_seq'], 'type' => $type] + $extra], -self::EVENTS_KEPT);

        return $game;
    }
}
