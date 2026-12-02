<?php

declare(strict_types=1);

namespace App\Services\Caravan;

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

    /** A device picks its flag: fixed once taken, at most MAX_TEAMS teams, not after the end. */
    public function join(array $game, string $flag, int $now): array
    {
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }
        if ($this->find($game, $flag) !== null) {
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
        if ($game['phase'] !== 'playing' || $team['status'] === 'finished') {
            throw new CaravanRefused('not_playing');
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
            default => throw new CaravanRefused('not_here'),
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

    public function nextTurn(array $game): array
    {
        if ($game['phase'] !== 'playing') {
            throw new CaravanRefused('not_playing');
        }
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
     * Scored teams by score, ties by health.
     *
     * @return list<array{flag: string, score: int, rank: int}>
     */
    public function ranking(array $teams): array
    {
        $scored = array_values(array_filter($teams, fn (array $t): bool => $t['score'] !== null));
        usort($scored, fn (array $a, array $b): int => [$b['score'], $b['health']] <=> [$a['score'], $a['health']]);

        // Teams equal on score AND health share a place (1, 1, 3), as the board and devices show it.
        $out = [];
        foreach ($scored as $i => $t) {
            $prev = $scored[$i - 1] ?? null;
            $rank = $prev !== null && [$prev['score'], $prev['health']] === [$t['score'], $t['health']] ? $out[$i - 1]['rank'] : $i + 1;
            $out[] = ['flag' => $t['flag'], 'score' => $t['score'], 'rank' => $rank];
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
     * After every write: every team in Almaliq ends the game; every team on the road having moved
     * starts the next turn (teams in a city never block, and with nobody on the road nothing advances).
     */
    private function afterward(array $game): array
    {
        if ($game['phase'] !== 'playing') {
            return $game;
        }
        $teams = $game['teams'];
        $playing = array_filter($teams, fn (array $t): bool => $t['status'] !== 'finished');
        if ($teams !== [] && $playing === []) {
            return $this->finish($game);
        }
        $road = array_filter($teams, fn (array $t): bool => $t['status'] === 'road');
        $waiting = array_filter($road, fn (array $t): bool => $t['moved_turn'] < $game['turn']);

        return $road !== [] && $waiting === [] ? $this->nextTurn($game) : $game;
    }

    private function event(array $game, string $type, array $extra): array
    {
        $game['events'] = array_slice([...$game['events'], ['turn' => $game['turn'], 'type' => $type] + $extra], -self::EVENTS_KEPT);

        return $game;
    }
}
