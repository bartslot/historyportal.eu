<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use InvalidArgumentException;

/**
 * The caravan game's rules (docs/superpowers/specs/2026-12-02-caravan-game-design.md) as pure
 * functions on the game's state array: no database, no clock, dice through the injected roller. The
 * server is the only judge: a device's tap becomes act(), which returns the changed state or throws
 * CaravanRefused. PHP arrays are values, so every function returns a changed copy. A team's own
 * moves are CaravanTeam's; this class keeps the game around them: joining, turns, raids, the end.
 */
final class CaravanRules
{
    private const EVENTS_KEPT = 20;

    private const LOG_KEPT = 10;

    private readonly CaravanTeam $team;

    /** @param  (callable(int): int)|null  $roll  a die with that many sides, 1..n */
    public function __construct(?callable $roll = null)
    {
        $this->team = new CaravanTeam($roll ?? static fn (int $sides): int => random_int(1, $sides));
    }

    public function newGame(): array
    {
        return ['phase' => 'lobby', 'turn' => 0, 'teams' => [], 'events' => []];
    }

    public function newTeam(string $flag, int $now): array
    {
        return CaravanTeam::fresh($flag, $now);
    }

    /**
     * A device picks its flag: fixed once taken, at most MAX_TEAMS teams, not after the end. A flag the
     * teacher released is taken over by the first device that joins it (any phase): the team as it was.
     */
    public function join(array $game, string $flag, int $now): array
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
        $game['teams'][] = $this->newTeam($flag, $now);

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
     * A team's tap. Refused, with nothing changed, unless the game runs, the team still plays and
     * a pending card is answered first. Returns the new game and what the device shows of it.
     *
     * @return array{0: array, 1: array}
     */
    public function act(array $game, string $flag, string $action, array $input = []): array
    {
        $i = $this->find($game, $flag) ?? throw new CaravanRefused('not_joined');
        $team = $game['teams'][$i];
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }
        if ($team['status'] === 'finished') {
            throw new CaravanRefused('arrived');   // home in Almaliq while the others still travel
        }
        if ($game['phase'] !== 'playing') {
            throw new CaravanRefused('not_playing');
        }
        if ($action === 'travel') {
            $this->sameTurn($game, $input['turn'] ?? null);
        }
        if ($team['card'] !== null && $action !== 'choose') {
            throw new CaravanRefused('card_pending');
        }

        [$team, $result] = match ($action) {
            'buy' => [$this->team->buy($team, (string) ($input['item'] ?? '')), []],
            'sell' => [$this->team->sell($team, (string) ($input['item'] ?? '')), []],
            'buy_transport' => [$this->team->buyTransport($team, (string) ($input['kind'] ?? '')), []],
            'sell_transport' => [$this->team->sellTransport($team), []],
            'hire' => [$this->team->hire($team, (string) ($input['item'] ?? '')), []],
            'set_dials' => [$this->team->setDials($team, $input), []],
            'leave' => $this->team->leave($team),
            'travel' => $this->team->travel($team, $game['turn']),
            'choose' => $this->team->choose($team, (string) ($input['option'] ?? '')),
            default => throw new InvalidArgumentException("No caravan action '{$action}'."),   // the form request lets none through
        };
        if ($team === $game['teams'][$i]) {
            return [$game, $result];   // a double tap: nothing to log, no new version
        }
        $detail = $input['item'] ?? $input['kind'] ?? $input['option'] ?? $result['moved_to'] ?? '';
        $team['log'] = array_slice([...$team['log'], trim("{$game['turn']} {$action} {$detail}")], -self::LOG_KEPT);
        $game['teams'][$i] = $team;

        return [$this->afterward($this->record($game, $team, $result)), $result];
    }

    // The teacher.

    public function start(array $game): array
    {
        if ($game['phase'] !== 'lobby') {
            return $game;
        }

        return $this->event(['phase' => 'playing', 'turn' => 1] + $game, 'turn', []);
    }

    /**
     * The teacher lets a team join again on another tablet: the team keeps everything, its epoch goes
     * up (the old tablet's token stops working) and its flag is free for the next join.
     */
    public function release(array $game, string $flag): array
    {
        $i = $this->find($game, $flag);
        if ($i !== null) {
            $game['teams'][$i]['epoch'] = ($game['teams'][$i]['epoch'] ?? 0) + 1;
            $game['teams'][$i]['released'] = true;
        }

        return $game;
    }

    /** @param  int|string|null  $turn  the turn the class screen showed; a second tap for the same turn is refused */
    public function nextTurn(array $game, int|string|null $turn = null): array
    {
        if ($game['phase'] !== 'playing') {
            throw new CaravanRefused('not_playing');
        }
        $this->sameTurn($game, $turn);
        $game['turn']++;

        return $this->event($game, 'turn', []);
    }

    /**
     * Raiders in a land: every team on the road there runs for shelter (CaravanTeam::runForShelter).
     * Reading: a team is in the land of the stop it stands on.
     */
    public function raid(array $game, string $land): array
    {
        if ($game['phase'] !== 'playing') {
            throw new CaravanRefused('not_playing');
        }
        $results = [];
        foreach ($game['teams'] as $i => $team) {
            if ($team['status'] !== 'road' || CaravanBoard::stop($team['stop'])['land'] !== $land) {
                continue;
            }
            [$game['teams'][$i], $outcome] = $this->team->runForShelter($team);
            $results[] = ['flag' => $team['flag']] + $outcome;
        }

        return $this->afterward($this->event($game, 'raid', ['land' => $land, 'results' => $results]));
    }

    /**
     * The end: the teacher's End, or every team in Almaliq. Reading: a team still on its way scores
     * its silver plus what its goods would fetch in Almaliq (the walkthrough's score), its place unchanged.
     */
    public function finish(array $game): array
    {
        if ($game['phase'] === 'finished') {
            return $game;
        }
        $game['phase'] = 'finished';
        foreach ($game['teams'] as $i => $team) {
            $game['teams'][$i]['score'] ??= $team['silver'] + CaravanTeam::worth($team, 'almaliq');
        }

        return $this->event($game, 'finished', []);
    }

    /** Reading: the same match again: the teams keep their flags and start over at Tana, in the lobby. */
    public function reset(array $game): array
    {
        $teams = array_map(
            fn (array $t): array => ['seen_at' => $t['seen_at']] + $this->newTeam($t['flag'], $t['joined_at']),
            $game['teams'],
        );

        return ['teams' => $teams] + $this->newGame();
    }

    /**
     * Every team's place: first the teams that reached Almaliq, by score then health; then the others
     * by how far they got, then silver (their score after the end), then health. Teams equal on the
     * whole key share a place (1, 1, 3). `score` is null for a team still on its way while the game runs.
     *
     * @return list<array{flag: string, score: ?int, rank: int}>
     */
    public function ranking(array $teams): array
    {
        $key = fn (array $t): array => $t['status'] === 'finished'
            ? [1, $t['score'], $t['health'], 0]
            : [0, $t['stop'], $t['score'] ?? $t['silver'], $t['health']];
        $teams = array_values($teams);
        usort($teams, fn (array $a, array $b): int => $key($b) <=> $key($a));

        $out = [];
        foreach ($teams as $i => $t) {
            $tied = $i > 0 && $key($teams[$i - 1]) === $key($t);
            $out[] = ['flag' => $t['flag'], 'score' => $t['score'], 'rank' => $tied ? $out[$i - 1]['rank'] : $i + 1];
        }

        return $out;
    }

    private function record(array $game, array $team, array $result): array
    {
        foreach (['caught' => 'stop', 'arrived' => 'stop', 'finished' => 'score'] as $type => $key) {
            if (! empty($result[$type])) {
                $game = $this->event($game, $type, ['flag' => $team['flag'], $key => $team[$key]]);
            }
        }

        return $game;
    }

    /**
     * After every write: every team in Almaliq ends the game; a team stuck in a city without animals
     * gets its family's money; once every unfinished team has moved this turn (in a city too: a
     * travel counts, arriving counts, leaving does not) the next turn starts (fix round 2, S11, S12).
     */
    private function afterward(array $game): array
    {
        if ($game['phase'] !== 'playing') {
            return $game;
        }
        $playing = array_filter($game['teams'], fn (array $t): bool => $t['status'] !== 'finished');
        if ($game['teams'] !== [] && $playing === []) {
            return $this->finish($game);
        }
        foreach ($playing as $i => $team) {
            $amount = CaravanTeam::stranded($team);
            if ($amount > 0) {
                $game['teams'][$i]['silver'] += $amount;
                $game = $this->event($game, 'family_money', ['flag' => $team['flag'], 'amount' => $amount]);
            }
        }
        $waiting = array_filter($playing, fn (array $t): bool => $t['moved_turn'] < $game['turn']);

        return $playing !== [] && $waiting === [] ? $this->nextTurn($game) : $game;
    }

    /** A tap sent for a turn that is over (a double tap across the turn change) changes nothing. */
    private function sameTurn(array $game, int|string|null $turn): void
    {
        if ($turn !== null && (int) $turn !== $game['turn']) {
            throw new CaravanRefused('stale_turn');
        }
    }

    private function event(array $game, string $type, array $extra): array
    {
        $game['events'] = array_slice([...$game['events'], ['turn' => $game['turn'], 'type' => $type] + $extra], -self::EVENTS_KEPT);

        return $game;
    }
}
