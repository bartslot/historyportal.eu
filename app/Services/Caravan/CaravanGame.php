<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use App\Models\CaravanRun;
use App\Models\Lesson;
use App\Models\Scene;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * The caravan game on team devices, stored: the class screen opens a run for its caravan scene, team
 * devices join with a flag and act with a token, everyone polls. Every write runs under a lock on the
 * run's row and raises its version, so two devices taking one flag at once: exactly one wins.
 *
 * Nothing personal is stored: a team is a flag, devices are not recorded. A run is replaced when its
 * scene opens a new one and gone after config caravan.ttl_hours; every new run prunes expired ones.
 */
final class CaravanGame
{
    /** Codes pupils type: no 0/O, 1/I/L, so a code read off the board is the code that works (as the race). */
    private const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    private const CODE_LENGTH = 4;

    /** A reading device marks its team present at most this often (s): a locked write each time. */
    private const SEEN_EVERY = 5;

    /** @var list<array<string, mixed>>|null */
    private ?array $flags = null;

    public function __construct(private readonly CaravanRules $rules) {}

    /**
     * The scene's game: the one still running (a reload or a chapter jump on the class screen must not
     * lose it), else a new one in place of a finished or expired one. `wasRecentlyCreated` tells which.
     */
    public function open(Lesson $lesson, int $sceneId): CaravanRun
    {
        $scene = Scene::where('lesson_id', $lesson->id)->whereKey($sceneId)->first();
        if ($scene === null || $scene->game_type !== 'caravan') {
            throw new InvalidArgumentException('This scene has no caravan game.');
        }
        $running = CaravanRun::live()->where('scene_id', $scene->id)->latest('id')->first();
        // A game of the old rules (no `round`) is replaced, not resumed.
        if ($running !== null && $running->state['phase'] !== 'finished' && isset($running->state['round'])) {
            return $this->tick($running);
        }
        $this->prune();
        CaravanRun::where('scene_id', $scene->id)->delete();

        return CaravanRun::create([
            'lesson_id' => $lesson->id,
            'scene_id' => $scene->id,
            'code' => $this->freshCode(),
            'state' => $this->rules->newGame(),
            'version' => 0,
            'expires_at' => Carbon::now()->addHours((int) config('caravan.ttl_hours', 24)),
        ]);
    }

    /**
     * Take a flag (a new team may bring a `name`), or take it back: a device that kept its token
     * rejoins its own team as it is.
     *
     * @return array{0: CaravanRun, 1: string}
     */
    public function join(CaravanRun $run, string $flag, ?string $token, ?string $name = null): array
    {
        [$run] = $this->write($run, function (array $state, CaravanRun $locked) use ($flag, $token, $name): array {
            $mine = $this->rules->find($state, $flag) !== null && $this->validToken($locked, $flag, $token);

            return [$mine ? $state : $this->rules->join($state, $flag, Carbon::now()->getTimestamp(), $name), null];
        });

        return [$run, $this->token($run, $flag)];
    }

    /**
     * A team's tap, judged by the rules on the locked state.
     *
     * @return array{0: CaravanRun, 1: array}
     */
    public function act(CaravanRun $run, string $flag, string $action, array $input): array
    {
        return $this->write($run, fn (array $state): array => $this->rules->act($state, $flag, $action, $input));
    }

    /** The class screen: start, next (ends the phase named in `from` now), release or reset_name (a `flag`), end, reset. */
    public function teacher(CaravanRun $run, string $action, array $input = []): CaravanRun
    {
        $now = Carbon::now()->getTimestamp();
        [$run] = $this->write($run, fn (array $state): array => [match ($action) {
            'start' => $this->rules->start($state, $now),
            'next' => $this->rules->nextFrom($state, (string) ($input['from'] ?? ''), $now),
            'release' => $this->rules->release($state, (string) ($input['flag'] ?? '')),
            'reset_name' => $this->rules->resetName($state, (string) ($input['flag'] ?? '')),
            'end' => $this->rules->finish($state),
            'reset' => $this->rules->reset($state),
        }, null]);

        return $run;
    }

    /** A reading device with its token: its team counts as present. No version bump (nothing to redraw). */
    public function markSeen(CaravanRun $run, string $flag): CaravanRun
    {
        $i = $this->rules->find($run->state, $flag);
        $now = Carbon::now()->getTimestamp();
        if ($i === null || $run->state['teams'][$i]['seen_at'] > $now - self::SEEN_EVERY) {
            return $run;
        }

        return DB::transaction(function () use ($run, $flag, $now): CaravanRun {
            $locked = CaravanRun::whereKey($run->id)->lockForUpdate()->firstOrFail();
            $locked->state = $this->rules->seen($locked->state, $flag, $now);
            $locked->save();

            return $locked;
        });
    }

    /**
     * S6: a phase past its time ends on the first read after it, inside the locked write (so fifteen
     * tablets polling at that second end it once). Every write ticks first too (write()).
     */
    public function tick(CaravanRun $run): CaravanRun
    {
        if (! $this->rules->due($run->state, Carbon::now()->getTimestamp())) {
            return $run;
        }
        [$run] = $this->write($run, fn (array $state): array => [$state, null]);

        return $run;
    }

    /**
     * Everything the class board and the devices show (the board itself comes once, in their config).
     * `now` is the server's clock, so a screen counts down to `ends_at` whatever its own clock says.
     * A team from a game started before team names answers `name` null.
     */
    public function state(CaravanRun $run): array
    {
        $state = $run->state;
        $teams = array_map(fn (array $t): array => $t + ['name' => null], $state['teams']);

        return [
            'code' => $run->code,
            'version' => $run->version,
            'phase' => $state['phase'],
            'round' => $state['round'] ?? 0,
            'ends_at' => $state['ends_at'] ?? null,
            'now' => Carbon::now()->getTimestamp(),
            'roads' => (object) ($state['roads'] ?? []),
            'teams' => $teams,
            // A flag the teacher released is free for the next tablet.
            'flags_taken' => array_column(array_filter($teams, fn (array $t): bool => ! ($t['released'] ?? false)), 'flag'),
            'events' => $state['events'],
            'ranking' => $this->rules->ranking($teams),
        ];
    }

    /**
     * The proof a device took a flag: a signature of run + flag + the team's epoch, given at join and
     * required to act. Nothing is stored; a code read off the board is not enough to forge it, and the
     * teacher's release (a new epoch) retires the old tablet's token.
     */
    public function token(CaravanRun $run, string $flag): string
    {
        $i = $this->rules->find($run->state, $flag);
        $epoch = $i === null ? 0 : (int) ($run->state['teams'][$i]['epoch'] ?? 0);

        return hash_hmac('sha256', "caravan:{$run->id}:{$run->code}:{$flag}:{$epoch}", (string) config('app.key'));
    }

    public function validToken(CaravanRun $run, string $flag, ?string $token): bool
    {
        return is_string($token) && $token !== '' && hash_equals($this->token($run, $flag), $token);
    }

    /**
     * The merchant families' flags (config caravan.flags_path, a JSON array of {id, ...}); empty
     * while the file is missing.
     *
     * @return list<array<string, mixed>>
     */
    public function flags(): array
    {
        if ($this->flags === null) {
            $path = (string) config('caravan.flags_path');
            $list = is_file($path) ? json_decode((string) file_get_contents($path), true) : null;
            $this->flags = array_values(array_filter(is_array($list) ? $list : [], fn ($f): bool => is_array($f) && is_string($f['id'] ?? null)));
        }

        return $this->flags;
    }

    /** @return list<string> */
    public function flagIds(): array
    {
        return array_column($this->flags(), 'id');
    }

    /** Delete every run past its time. Runs before each new game. */
    public function prune(): int
    {
        return CaravanRun::where('expires_at', '<', Carbon::now())->delete();
    }

    /**
     * One change to a run's state under a lock on its row, after the clock (S6: a phase past its time
     * ends first, so a lay sent a second late is judged in the travel phase); the version goes up only
     * when something changed. A refusal thrown inside rolls back and writes nothing.
     *
     * @param  callable(array, CaravanRun): array{0: array, 1: mixed}  $change  the locked state (and its run)
     * @return array{0: CaravanRun, 1: mixed}
     */
    private function write(CaravanRun $run, callable $change): array
    {
        return DB::transaction(function () use ($run, $change): array {
            $locked = CaravanRun::whereKey($run->id)->lockForUpdate()->firstOrFail();
            [$state, $result] = $change($this->rules->tick($locked->state, Carbon::now()->getTimestamp()), $locked);
            if ($state !== $locked->state) {
                $locked->state = $state;
                $locked->version = $locked->version + 1;
                $locked->save();
            }

            return [$locked, $result];
        });
    }

    private function freshCode(): string
    {
        do {
            $code = '';
            for ($i = 0; $i < self::CODE_LENGTH; $i++) {
                $code .= self::CODE_ALPHABET[random_int(0, strlen(self::CODE_ALPHABET) - 1)];
            }
        } while (CaravanRun::where('code', $code)->exists());

        return $code;
    }
}
