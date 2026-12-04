<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Concerns;

use App\Services\Caravan\V3\CaravanBoard;

/** CaravanRules' lay and travel steps (spec T3, R1 to R3). */
trait LaysAndTravels
{
    /** Whether a journey is left this team can pay for: a road with an animal it holds a card of, or a free boat. */
    private function canTravel(array $game, array $team): bool
    {
        foreach (CaravanBoard::edges($team['city']) as $edge) {
            if ($edge['boat'] !== null && ! isset($game['boats'][$edge['boat']])) {
                return true;
            }
            $animal = $edge['road'] !== null ? ($game['roads'][$edge['road']]['animal'] ?? null) : null;
            if ($animal !== null && $team['hand'][$animal] > 0) {
                return true;
            }
        }

        return false;
    }
}
