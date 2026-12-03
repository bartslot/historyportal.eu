<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * What the class screen shows of a team besides its numbers (docs/superpowers/specs/2026-12-03-caravan-class-screen-and-team-names.md):
 * the name the players typed (S61), the screen its tablet is on in a city (S63) and what it just did
 * (S64). Pure functions on a team's array. A game started before this round has none of these keys:
 * every reader here defaults them (name, screen and last null).
 */
final class CaravanActivity
{
    public const NAME_MAX = 16;

    /** The city places a tablet can be on, as `look` sends them. */
    public const SCREENS = ['square', 'market', 'stable', 'inn', 'gate', 'orders'];

    /**
     * A typed name made safe to show on the class screen: trimmed, control and invisible characters
     * (zero-width, direction marks) taken out, runs of white space made one space, at most NAME_MAX
     * characters. null when nothing is left: the board shows the family instead.
     */
    public static function cleanName(?string $raw): ?string
    {
        // White space (tabs and new lines too) becomes a space; what is left unseen goes.
        $text = preg_replace(['/[\s\p{Z}]+/u', '/[\p{Cc}\p{Cf}\p{Co}\p{Cn}]/u', '/ {2,}/'], [' ', '', ' '], (string) $raw);
        if ($text === null) {
            return null;   // not valid UTF-8
        }
        $text = trim(mb_substr(trim($text), 0, self::NAME_MAX));

        return $text === '' ? null : $text;
    }

    /** Whether another team of the game already goes by this name (case does not count). */
    public static function nameTaken(array $teams, string $name, string $flag): bool
    {
        foreach ($teams as $team) {
            $other = $team['name'] ?? null;
            if ($team['flag'] !== $flag && $other !== null && mb_strtolower($other) === mb_strtolower($name)) {
                return true;
            }
        }

        return false;
    }

    /**
     * The team's tablet shows a city place (S63). Only a team in a city has one; on the road or home
     * in Almaliq it changes nothing.
     */
    public static function look(array $team, string $screen): array
    {
        if ($team['status'] !== 'city' || ! in_array($screen, self::SCREENS, true)) {
            return $team;
        }
        $team['screen'] = $screen;

        return $team;
    }

    /**
     * What the team just did (S64): `{action, item, count, at, stop}` (`choose` adds the card's `card`
     * and `changes`). The same action on the same item at the same stop adds to `count` ("bought 3
     * linen"); anything else replaces it. `family_money` counts silver, not taps.
     */
    public static function did(array $team, string $action, ?string $item, int $now, int $count = 1, array $extra = []): array
    {
        $last = $team['last'] ?? null;
        $same = $last !== null && $last['action'] === $action && $last['item'] === $item && $last['stop'] === $team['stop'];
        $team['last'] = ['action' => $action, 'item' => $item, 'count' => ($same ? $last['count'] : 0) + $count, 'at' => $now, 'stop' => $team['stop']] + $extra;

        return $team;
    }

    /**
     * A team's act, written down: `$before` is the team before it, `$team` after, `$result` what the
     * device was told. Reading: on arriving the city comes first, its automatic deliveries after it,
     * so the board says what the team got there; a catch is the last word.
     */
    public static function afterAct(array $before, array $team, string $action, array $input, array $result, int $now): array
    {
        $team = match ($action) {
            'buy', 'sell', 'hire' => self::did($team, $action, (string) ($input['item'] ?? ''), $now),
            'buy_transport' => self::did($team, $action, (string) ($input['kind'] ?? ''), $now),
            'sell_transport' => self::did($team, $action, $before['transport'], $now),
            'take_order', 'drop_order' => self::did($team, $action, (string) ($input['order'] ?? ''), $now),
            'choose' => self::chose($team, $now),
            default => $team,
        };

        return self::happened($team, $result, $now);
    }

    /** What the road or a raid did to a team: a city reached, orders delivered there, a catch. */
    public static function happened(array $team, array $result, int $now): array
    {
        if (! empty($result['arrived'])) {
            $team = self::did($team, 'arrived', (string) $result['arrived'], $now);
        }
        foreach ($result['delivered'] ?? [] as $delivered) {
            $team = self::did($team, 'deliver', $delivered['order'], $now);
        }
        if (! empty($result['caught'])) {
            $team = self::did($team, 'caught', CaravanBoard::stop($team['stop'])['id'], $now);
        }

        return $team;
    }

    /** The card answered: the option, and what it did (the card's result). */
    private static function chose(array $team, int $now): array
    {
        $card = $team['card_result'] ?? null;
        if ($card === null) {
            return $team;
        }

        return self::did($team, 'choose', $card['option'], $now, 1, ['card' => $card['id'], 'changes' => $card['changes']]);
    }
}
