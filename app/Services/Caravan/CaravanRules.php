<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use InvalidArgumentException;

/**
 * The caravan game's rules (docs/superpowers/specs/2026-12-02-caravan-game-design.md) as pure
 * functions on the game's state array: no database, no clock, dice through the injected roller. The
 * server is the only judge: a device's tap becomes act(), which returns the changed state or throws
 * CaravanRefused. PHP arrays are values, so every function returns a changed copy. A team's own
 * moves are CaravanTeam's (orders CaravanOrders'); this class keeps the game around them: joining,
 * the market every team trades in, raids, the events, the end. There are no turns (round 3): every
 * team travels at its own pace.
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

    /** `market`: per city, per good, the units the class bought there minus the units it sold (CaravanPrices). */
    public function newGame(): array
    {
        return ['phase' => 'lobby', 'teams' => [], 'events' => [], 'event_seq' => 0, 'market' => []];
    }

    public function newTeam(string $flag, int $now): array
    {
        return CaravanTeam::fresh($flag, $now);
    }

    /**
     * A device picks its flag: fixed once taken, at most MAX_TEAMS teams, not after the end. A flag the
     * teacher released is taken over by the first device that joins it (any phase): the team as it was,
     * its name too. A new team may bring a name (CaravanActivity::cleanName), one no other team has.
     * A team joining a running game hears Tana's news, and the market's step grows with the class.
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
        $name = CaravanActivity::cleanName($name);
        if ($name !== null && CaravanActivity::nameTaken($game['teams'], $name, $flag)) {
            throw new CaravanRefused('name_taken');
        }
        $team = ['name' => $name] + $this->newTeam($flag, $now);
        if ($game['phase'] !== 'playing') {
            $game['teams'][] = $team;

            return $game;
        }
        $game['teams'][] = $this->team->hearNews($team);
        $game['market'] = CaravanPrices::stepped($game['market'], count($game['teams']));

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
     * a pending card is answered first. A travel sent from a stop the team has already left (`from`,
     * a double tap) is refused `stale_move`, so one tap moves one stop. `look` (the tablet's city
     * place) is not a move: it only notes the screen. What the team did goes into its `last` at
     * `$now`. Returns the new game and what the device shows of it.
     *
     * @return array{0: array, 1: array}
     */
    public function act(array $game, string $flag, string $action, array $input = [], int $now = 0): array
    {
        $i = $this->find($game, $flag) ?? throw new CaravanRefused('not_joined');
        $team = $game['teams'][$i];
        if ($action === 'look') {
            // Cosmetic: in the lobby, on the road or after the end it changes nothing and says nothing.
            if ($game['phase'] === 'playing') {
                $game['teams'][$i] = CaravanActivity::look($team, (string) ($input['screen'] ?? ''));
            }

            return [$game, []];
        }
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }
        if ($team['status'] === 'finished') {
            throw new CaravanRefused('arrived');   // home in Almaliq while the others still travel
        }
        if ($game['phase'] !== 'playing') {
            throw new CaravanRefused('not_playing');
        }
        if ($action === 'travel' && isset($input['from']) && (int) $input['from'] !== $team['stop']) {
            throw new CaravanRefused('stale_move');
        }
        if ($team['card'] !== null && $action !== 'choose') {
            throw new CaravanRefused('card_pending');
        }

        $market = $game['market'];
        $item = (string) ($input['item'] ?? '');
        $order = (string) ($input['order'] ?? '');
        [$team, $result, $market] = match ($action) {
            'buy' => $this->team->buy($team, $item, $market),
            'sell' => $this->team->sell($team, $item, $market),
            'buy_transport' => [$this->team->buyTransport($team, (string) ($input['kind'] ?? ''), $market), [], $market],
            'sell_transport' => [$this->team->sellTransport($team), [], $market],
            'hire' => [$this->team->hire($team, $item), [], $market],
            'set_dials' => [$this->team->setDials($team, $input), [], $market],
            'leave' => [...$this->team->leave($team), $market],
            'travel' => $this->team->travel($team, $market),
            'choose' => [...$this->team->choose($team, (string) ($input['option'] ?? '')), $market],
            'take_order' => [CaravanOrders::take($team, $order), [], $market],
            'drop_order' => [CaravanOrders::drop($team, $order), [], $market],
            'deliver' => [...CaravanOrders::deliver($team, $order), $market],
            default => throw new InvalidArgumentException("No caravan action '{$action}'."),   // the form request lets none through
        };
        if ($team === $game['teams'][$i]) {
            return [$game, $result];   // a double tap: nothing to log, no new version
        }
        $detail = $input['item'] ?? $input['kind'] ?? $input['option'] ?? $input['order'] ?? $result['moved_to'] ?? '';
        $team['log'] = array_slice([...$team['log'], trim("{$game['teams'][$i]['stop']} {$action} {$detail}")], -self::LOG_KEPT);
        $team = CaravanActivity::afterAct($game['teams'][$i], $team, $action, $input, $result, $now);
        $game['teams'][$i] = $team;
        $game['market'] = $market;
        // S52: the family pays on arriving in a city (caught included), else only a team without animals.
        $due = ! empty($result['arrived']) || ! empty($result['caught']) || $team['transport'] === 'none';

        return [$this->afterward($this->record($game, $team, $result), $due ? [$flag] : [], $now), $result];
    }

    // The teacher.

    /** Every team hears Tana's news as the game starts; the market's step is set for the class. */
    public function start(array $game): array
    {
        if ($game['phase'] !== 'lobby') {
            return $game;
        }
        $game['phase'] = 'playing';
        $game['teams'] = array_map(fn (array $team): array => $this->team->hearNews($team), $game['teams']);
        $game['market'] = CaravanPrices::stepped($game['market'], count($game['teams']));

        return $game;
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

    /**
     * Raiders in a land: every team on the road there runs for shelter (CaravanTeam::runForShelter).
     * Reading: a team is in the land of the stop it stands on. Orders a team delivers by running into
     * their city are `delivered` events of their own, not part of the raid's results.
     */
    public function raid(array $game, string $land, int $now = 0): array
    {
        if ($game['phase'] !== 'playing') {
            throw new CaravanRefused('not_playing');
        }
        $results = [];
        $due = [];
        foreach ($game['teams'] as $i => $team) {
            if ($team['status'] !== 'road' || CaravanBoard::stop($team['stop'])['land'] !== $land) {
                continue;
            }
            [$game['teams'][$i], $outcome, $game['market']] = $this->team->runForShelter($team, $game['market']);
            $ran = $game['teams'][$i];
            if ($ran['status'] === 'city') {
                $due[] = $team['flag'];   // ran into a city or was caught: arrived in one
            }
            $game['teams'][$i] = CaravanActivity::happened($ran, [
                'arrived' => $outcome['outcome'] === 'shelter' && CaravanBoard::stop($ran['stop'])['kind'] === 'city' ? CaravanBoard::stop($ran['stop'])['id'] : null,
                'delivered' => $outcome['delivered'] ?? [],
                'caught' => $outcome['outcome'] === 'caught',
            ], $now);
            $game = $this->record($game, $game['teams'][$i], array_intersect_key($outcome, ['delivered' => true]));
            unset($outcome['delivered']);
            $results[] = ['flag' => $team['flag']] + $outcome;
        }

        return $this->afterward($this->event($game, 'raid', ['land' => $land, 'results' => $results]), $due, $now);
    }

    /**
     * The end: the teacher's End, or every team in Almaliq. A team still on its way scores its silver
     * plus what its goods fetch where it stands: its city, on the road its last city (fix round 4,
     * S45; Almaliq's prices let a team that never left Tana score 75), at that city's prices now (its
     * news there included), without moving them.
     */
    public function finish(array $game): array
    {
        if ($game['phase'] === 'finished') {
            return $game;
        }
        $game['phase'] = 'finished';
        foreach ($game['teams'] as $i => $team) {
            $game['teams'][$i]['score'] ??= $team['silver'] + CaravanPrices::worth($team, $team['last_city'], $game['market']);
        }

        return $this->event($game, 'finished', []);
    }

    /**
     * Reading: the same match again: the teams keep their flags and start over at Tana, in the lobby,
     * the market back at its base prices. Event ids keep counting, so no device takes a new event
     * for one it has already shown.
     */
    public function reset(array $game): array
    {
        $teams = array_map(
            fn (array $t): array => ['seen_at' => $t['seen_at'], 'name' => $t['name'] ?? null] + $this->newTeam($t['flag'], $t['joined_at']),
            $game['teams'],
        );

        return ['teams' => $teams, 'event_seq' => $game['event_seq']] + $this->newGame();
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
        foreach (['caught' => 'stop', 'arrived' => 'stop'] as $type => $key) {
            if (! empty($result[$type])) {
                $game = $this->event($game, $type, ['flag' => $team['flag'], $key => $team[$key]]);
            }
        }
        foreach ($result['delivered'] ?? [] as $delivered) {
            $game = $this->event($game, 'delivered', ['flag' => $team['flag'], 'order' => $delivered['order'], 'stop' => $team['stop'], 'reward' => $delivered['reward']]);
        }
        if (! empty($result['finished'])) {
            $game = $this->event($game, 'finished', ['flag' => $team['flag'], 'score' => $team['score']]);
        }

        return $game;
    }

    /**
     * After every write: every team in Almaliq ends the game; the `$due` teams (fix round 5, S52: the
     * team that arrived in a city, caught included, or acted without animals) that cannot go on get
     * their family's money (CaravanTeam::stranded). Not after buying goods or taking an order with
     * animals: that paid the spread of a pumped price and order deposits. Reading: a team without
     * animals is paid after any of its acts (it cannot leave to be caught), its inn and deposits too.
     *
     * @param  list<string>  $due  flags
     */
    private function afterward(array $game, array $due = [], int $now = 0): array
    {
        if ($game['phase'] !== 'playing') {
            return $game;
        }
        $playing = array_filter($game['teams'], fn (array $t): bool => $t['status'] !== 'finished');
        if ($game['teams'] !== [] && $playing === []) {
            return $this->finish($game);
        }
        foreach ($playing as $i => $team) {
            $money = in_array($team['flag'], $due, true) ? CaravanTeam::stranded($team, $game['market']) : null;
            if ($money !== null) {
                $game['teams'][$i]['silver'] += $money['amount'];
                $game['teams'][$i] = CaravanActivity::did($game['teams'][$i], 'family_money', $money['for'], $now, $money['amount']);
                $game = $this->event($game, 'family_money', ['flag' => $team['flag']] + $money);
            }
        }

        return $game;
    }

    /** Events carry an `id` from the game's counter: devices tell them apart by it. */
    private function event(array $game, string $type, array $extra): array
    {
        $game['event_seq']++;
        $game['events'] = array_slice([...$game['events'], ['id' => $game['event_seq'], 'type' => $type] + $extra], -self::EVENTS_KEPT);

        return $game;
    }
}
