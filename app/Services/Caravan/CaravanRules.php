<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use InvalidArgumentException;

/**
 * The caravan game's rules, v2 (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md) as pure
 * functions on the game's state array: no database, no clock (the time comes in as `$now`, unix seconds),
 * cards dealt through the injected die. The server is the only judge: a device's tap becomes act(), which
 * returns the changed state or throws CaravanRefused. PHP arrays are values, so every function returns a
 * changed copy.
 *
 * Three rounds of two timed phases: lay (every team puts one animal on one free road), then travel (pay
 * one card of a road's animal to go along it; every new city is a seal). Most seals wins.
 */
final class CaravanRules
{
    private const EVENTS_KEPT = 20;

    /** @var callable(int): int */
    private $roll;

    /** @param  (callable(int): int)|null  $roll  a die with that many sides, 1..n */
    public function __construct(?callable $roll = null)
    {
        $this->roll = $roll ?? static fn (int $sides): int => random_int(1, $sides);
    }

    public function newGame(): array
    {
        return ['phase' => 'lobby', 'round' => 0, 'ends_at' => null, 'roads' => [], 'teams' => [], 'events' => [], 'event_seq' => 0];
    }

    public function newTeam(string $flag, int $now, ?string $name = null): array
    {
        return [
            'flag' => $flag, 'name' => $name, 'joined_at' => $now, 'seen_at' => $now,
            // The teacher's "let this team join again": a new epoch signs a new token (CaravanGame::token).
            'epoch' => 0, 'released' => false,
            'city' => CaravanBoard::START, 'hand' => array_fill_keys(CaravanBoard::ANIMALS, 0), 'laid' => false, 'seals' => [],
        ];
    }

    /**
     * A device picks its flag: fixed once taken, at most MAX_TEAMS teams, not after the end. A flag the
     * teacher released is taken over by the first device that joins it (any phase): the team as it was,
     * its name too. A new team may bring a name (CaravanNames::clean), one no other team has. A team that
     * joins a running game (S7) stands in Tana with a fresh hand for this round.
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
        $team = $this->newTeam($flag, $now, $name);
        $game['teams'][] = $game['phase'] === 'lobby' ? $team : ['hand' => $this->deal()] + $team;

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
     * A team's tap: `lay` {road, animal} in the lay phase (S4), `move` {city} in the travel phase (S5).
     * Refused, with nothing changed, otherwise. Returns the new game and what the device shows of it.
     *
     * @return array{0: array, 1: array}
     */
    public function act(array $game, string $flag, string $action, array $input = []): array
    {
        $i = $this->find($game, $flag) ?? throw new CaravanRefused('not_joined');
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }

        return match ($action) {
            'lay' => [$this->lay($game, $i, (string) ($input['road'] ?? ''), (string) ($input['animal'] ?? '')), []],
            'move' => $this->move($game, $i, (string) ($input['city'] ?? '')),
            default => throw new InvalidArgumentException("No caravan action '{$action}'."),   // the form request lets none through
        };
    }

    /** S4: one animal of the team's choice on one free road; first come, first served, never moved. */
    private function lay(array $game, int $i, string $roadId, string $animal): array
    {
        if ($game['phase'] !== 'lay') {
            throw new CaravanRefused('wrong_phase');
        }
        if (CaravanBoard::road($roadId) === null) {
            throw new CaravanRefused('no_road');
        }
        if (! in_array($animal, CaravanBoard::ANIMALS, true)) {
            throw new CaravanRefused('bad_animal');
        }
        if ($game['teams'][$i]['laid']) {
            throw new CaravanRefused('already_laid');
        }
        if (isset($game['roads'][$roadId])) {
            throw new CaravanRefused('road_taken');
        }
        $game['roads'][$roadId] = ['animal' => $animal, 'flag' => $game['teams'][$i]['flag']];
        $game['teams'][$i]['laid'] = true;

        return $game;
    }

    /**
     * S5: to a city next to the team's, along a road with an animal on it (any team's), paying one card
     * of that animal. A city reached for the first time gives its seal; Tana gives none.
     *
     * @return array{0: array, 1: array{seal: ?string}}
     */
    private function move(array $game, int $i, string $city): array
    {
        if ($game['phase'] !== 'travel') {
            throw new CaravanRefused('wrong_phase');
        }
        $team = $game['teams'][$i];
        $road = CaravanBoard::roadBetween($team['city'], $city) ?? throw new CaravanRefused('no_road');
        $animal = $game['roads'][$road['id']]['animal'] ?? throw new CaravanRefused('no_animal');
        if ($team['hand'][$animal] < 1) {
            throw new CaravanRefused('no_card');
        }
        $team['hand'][$animal]--;
        $team['city'] = $city;
        $seal = $city !== CaravanBoard::START && ! in_array($city, $team['seals'], true) ? $city : null;
        if ($seal !== null) {
            $team['seals'][] = $seal;
            $game = $this->event($game, 'seal', ['flag' => $team['flag'], 'city' => $seal]);
            // F5: when it reached this many seals, in the game's event order (the tie-break).
            $team['sealed_at'] = $game['event_seq'];
        }
        $game['teams'][$i] = $team;

        return [$game, ['seal' => $seal]];
    }

    // The clock and the teacher.

    /** S3: round 1's lay phase; every team gets its hand. */
    public function start(array $game, int $now): array
    {
        return $game['phase'] === 'lobby' ? $this->layPhase($game, 1, $now) : $game;
    }

    /** Whether a running phase is past its time (S6). */
    public function due(array $game, int $now): bool
    {
        return in_array($game['phase'], ['lay', 'travel'], true) && $game['ends_at'] !== null && $now >= $game['ends_at'];
    }

    /** S6: a phase past its time ends; any read or write runs this first. */
    public function tick(array $game, int $now): array
    {
        return $this->due($game, $now) ? $this->next($game, $now) : $game;
    }

    /**
     * The phase ends now (S6, the teacher's Next): lay -> travel; travel -> the next round's lay (roads
     * cleared, fresh hands, unused cards gone) or, after the last round, the end.
     */
    public function next(array $game, int $now): array
    {
        if ($game['phase'] === 'lay') {
            return ['phase' => 'travel', 'ends_at' => $now + CaravanBoard::PHASE_SECONDS['travel']] + $game;
        }
        if ($game['phase'] !== 'travel') {
            return $game;
        }

        return $game['round'] < CaravanBoard::ROUNDS ? $this->layPhase($game, $game['round'] + 1, $now) : $this->finish($game);
    }

    /**
     * The teacher's Next (F1): ends the phase only when `from` ("{round}:{phase}") is still the phase after
     * the clock, so a Next tapped as the countdown hit 0, or three Nexts at once, end one phase, not two.
     */
    public function nextFrom(array $game, string $from, int $now): array
    {
        return $from === "{$game['round']}:{$game['phase']}" ? $this->next($game, $now) : $game;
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

    /** The end: the teacher's End, or the last round's travel phase over. */
    public function finish(array $game): array
    {
        return ['phase' => 'finished', 'ends_at' => null] + $game;
    }

    /**
     * The same match again: the teams keep their flags and names and start over in Tana, in the lobby.
     * Event ids keep counting, so no screen takes a new event for one it has already shown.
     */
    public function reset(array $game): array
    {
        $teams = array_map(
            fn (array $t): array => ['seen_at' => $t['seen_at']] + $this->newTeam($t['flag'], $t['joined_at'] ?? $t['seen_at'], $t['name'] ?? null),
            $game['teams'],
        );

        return ['teams' => $teams, 'event_seq' => $game['event_seq']] + $this->newGame();
    }

    /**
     * S8 + F5: every team's place by its number of seals; on equal seals, the team that reached that number
     * first (its `sealed_at`, the game's event order) is ahead. Only teams with no seal share a place.
     *
     * @return list<array{flag: string, seals: int, rank: int}>
     */
    public function ranking(array $teams): array
    {
        $rows = array_map(fn (array $t): array => [
            'flag' => $t['flag'],
            'seals' => count($t['seals'] ?? []),
            'at' => $t['sealed_at'] ?? PHP_INT_MAX,
        ], array_values($teams));
        usort($rows, fn (array $a, array $b): int => [$b['seals'], $a['at']] <=> [$a['seals'], $b['at']]);

        $out = [];
        foreach ($rows as $i => $row) {
            $tied = $i > 0 && [$rows[$i - 1]['seals'], $rows[$i - 1]['at']] === [$row['seals'], $row['at']];
            $out[] = ['flag' => $row['flag'], 'seals' => $row['seals'], 'rank' => $tied ? $out[$i - 1]['rank'] : $i + 1];
        }

        return $out;
    }

    private function layPhase(array $game, int $round, int $now): array
    {
        $game['teams'] = array_map(fn (array $t): array => ['hand' => $this->deal(), 'laid' => false] + $t, $game['teams']);

        return ['phase' => 'lay', 'round' => $round, 'ends_at' => $now + CaravanBoard::PHASE_SECONDS['lay'], 'roads' => []] + $game;
    }

    /** HAND animal cards at random. @return array<string, int> */
    private function deal(): array
    {
        $hand = array_fill_keys(CaravanBoard::ANIMALS, 0);
        for ($n = 0; $n < CaravanBoard::HAND; $n++) {
            $hand[CaravanBoard::ANIMALS[($this->roll)(count(CaravanBoard::ANIMALS)) - 1]]++;
        }

        return $hand;
    }

    /** Events carry an `id` from the game's counter: screens tell them apart by it. */
    private function event(array $game, string $type, array $extra): array
    {
        $game['event_seq']++;
        $game['events'] = array_slice([...$game['events'], ['id' => $game['event_seq'], 'type' => $type] + $extra], -self::EVENTS_KEPT);

        return $game;
    }
}
