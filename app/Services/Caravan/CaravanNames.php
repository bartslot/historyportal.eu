<?php

declare(strict_types=1);

namespace App\Services\Caravan;

/**
 * The names teams type on their tablets (docs/superpowers/specs/2026-12-03-caravan-class-screen-and-team-names.md,
 * S61): the class screen shows them in place of the family. A game started before names has no `name`
 * key: readers default it to null.
 */
final class CaravanNames
{
    public const MAX = 16;

    /**
     * A typed name made safe to show on the class screen: trimmed, control and invisible characters
     * (zero-width, direction marks) taken out, runs of white space made one space, at most MAX
     * characters. null when nothing is left: the board shows the family instead.
     */
    public static function clean(?string $raw): ?string
    {
        // White space (tabs and new lines too) becomes a space; what is left unseen goes.
        $text = preg_replace(['/[\s\p{Z}]+/u', '/[\p{Cc}\p{Cf}\p{Co}\p{Cn}]/u', '/ {2,}/'], [' ', '', ' '], (string) $raw);
        if ($text === null) {
            return null;   // not valid UTF-8
        }
        $text = trim(mb_substr(trim($text), 0, self::MAX));

        return $text === '' ? null : $text;
    }

    /** Whether another team of the game already goes by this name (case does not count). */
    public static function taken(array $teams, string $name, string $flag): bool
    {
        foreach ($teams as $team) {
            $other = $team['name'] ?? null;
            if ($team['flag'] !== $flag && $other !== null && mb_strtolower($other) === mb_strtolower($name)) {
                return true;
            }
        }

        return false;
    }
}
