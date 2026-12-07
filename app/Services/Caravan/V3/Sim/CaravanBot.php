<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

/** A team played by code. Actions are [action, input] exactly as CaravanRules::act takes them. */
interface CaravanBot
{
    public function name(): string;

    /** Its next action on its own turn, or null to let the clock run out. @return array{0: string, 1: array}|null */
    public function act(array $game, string $flag): ?array;

    /** Its answer to another team's open offer, or null to stay silent. @return array{0: string, 1: array}|null */
    public function answer(array $game, string $flag, array $offer): ?array;
}
