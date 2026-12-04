<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use Closure;
use InvalidArgumentException;

final class CaravanBots
{
    public const NAMES = ['greedy', 'amulet', 'loner', 'random'];

    /** @param  Closure(int): int  $pick  the seeded random number source (0..n-1) */
    public static function make(string $name, Closure $pick): CaravanBot
    {
        return match ($name) {
            'greedy' => new GreedyBot('greedy', buysAmulet: false, trades: true),
            'amulet' => new GreedyBot('amulet', buysAmulet: true, trades: true),
            'loner' => new GreedyBot('loner', buysAmulet: false, trades: false),
            'random' => new RandomBot($pick),
            default => throw new InvalidArgumentException("No caravan bot '{$name}'. Bots: ".implode(', ', self::NAMES).'.'),
        };
    }
}
