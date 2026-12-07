<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Concerns;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanBoard;

/** CaravanRules' lay and travel steps (spec T3, R1 to R3). */
trait LaysAndTravels
{
    /** T3: one animal on a free road whose land suits it; no card is spent. The lay ends the turn. */
    private function lay(array $game, int $i, string $roadId, string $animal, int $now): array
    {
        $this->mustBeTurn($game, $i, 'lay');
        $road = CaravanBoard::road($roadId) ?? throw new CaravanRefused('no_road');
        if (! in_array($animal, CaravanBoard::ANIMALS, true)) {
            throw new CaravanRefused('bad_animal');
        }
        if (isset($game['roads'][$roadId])) {
            throw new CaravanRefused('road_taken');
        }
        if (! CaravanBoard::fits($animal, $road['land'])) {
            throw new CaravanRefused('wrong_land');
        }
        $game['roads'][$roadId] = ['animal' => $animal, 'flag' => $game['teams'][$i]['flag']];

        return $this->endTurn($game, $now);
    }

    /**
     * R1 to R3: one journey on the team's travel turn (J1: it makes at most one a round). By land: a road with an animal, one card of it, then the die.
     * By boat: BOAT_FARE Boat cards (taken from the hand by itself, no other card pays), no die, and the boat is gone for the round. A new city gives its seal. The turn ends with the journey.
     *
     * @return array{0: array, 1: array{seal: ?string, roll: ?int}}
     */
    private function move(array $game, int $i, string $city, bool $byBoat, int $now): array
    {
        $this->mustBeTurn($game, $i, 'travel');
        $team = $game['teams'][$i];
        if ($byBoat) {
            $boat = CaravanBoard::boatBetween($team['city'], $city) ?? throw new CaravanRefused('no_road');
            if (isset($game['boats'][$boat['id']])) {
                throw new CaravanRefused('boat_gone');
            }
            if ($team['hand']['boats'] < CaravanBoard::BOAT_FARE) {
                throw new CaravanRefused('bad_fare');
            }
            $pay = ['boats' => CaravanBoard::BOAT_FARE];
            $game['teams'][$i]['hand'] = self::minus($team['hand'], $pay);
            $game['boats'][$boat['id']] = $team['flag'];
            $game = $this->event($game, 'boat', ['flag' => $team['flag'], 'boat' => $boat['id'], 'paid' => $pay]);
        } elseif (CaravanBoard::roadBetween($team['city'], $city) === null) {
            $path = CaravanBoard::pathBetween($team['city'], $city) ?? throw new CaravanRefused('no_road');
            $game = $this->event($game, 'path', ['flag' => $team['flag'], 'path' => $path['id']]);
        } else {
            $road = CaravanBoard::roadBetween($team['city'], $city);
            $animal = $game['roads'][$road['id']]['animal'] ?? throw new CaravanRefused('no_animal');
            if ($team['hand'][$animal] < 1) {
                throw new CaravanRefused('no_card');
            }
            $game['teams'][$i]['hand'][$animal]--;
        }
        $game['teams'][$i]['city'] = $city;
        [$game, $seal] = $this->seal($game, $i, $city);
        $roll = null;
        if (! $byBoat && ! isset($path)) {
            [$game, $roll] = $this->rollDie($game, $team['flag']);
        }

        $game = $this->deliver($game, $i);

        // One journey a round: the turn ends with it.
        return [$this->endTurn($game, $now), ['seal' => $seal, 'roll' => $roll]];
    }

    /** O2: arriving in Astrakhan holding the goods of its order, the team hands them in at once and takes the reward. One order a team; a failed one costs nothing. */
    private function deliver(array $game, int $i): array
    {
        $team = $game['teams'][$i];
        $order = $team['order'] ?? null;
        if ($team['city'] !== CaravanBoard::START || $order === null || $order['done'] || $team['goods'][$order['good']] < $order['n']) {
            return $game;
        }
        $game['teams'][$i]['goods'][$order['good']] -= $order['n'];
        $game['teams'][$i]['silver'] += $order['reward'];
        $game['teams'][$i]['order']['done'] = true;

        return $this->event($game, 'order', ['flag' => $team['flag'], 'good' => $order['good'], 'n' => $order['n'], 'reward' => $order['reward'], 'round' => $game['round']]);
    }

    /** A city reached for the first time gives its seal; the start city and the villages give none. @return array{0: array, 1: ?string} */
    private function seal(array $game, int $i, string $city): array
    {
        $team = $game['teams'][$i];
        if ($city === CaravanBoard::START || CaravanBoard::isVillage($city) || in_array($city, $team['seals'], true)) {
            return [$game, null];
        }
        $game['teams'][$i]['seals'][] = $city;
        $game = $this->event($game, 'seal', ['flag' => $team['flag'], 'city' => $city]);
        // When it reached this many seals, in the game's event order (the tie-break).
        $game['teams'][$i]['sealed_at'] = $game['event_seq'];

        return [$game, $city];
    }

    /** R2: the server's die; a 6 brings the raiders a step closer and the third 6 is the raid. @return array{0: array, 1: int} */
    private function rollDie(array $game, string $flag): array
    {
        $value = ($this->roll)(6);
        $game = $this->event($game, 'roll', ['flag' => $flag, 'value' => $value]);
        if ($value !== 6) {
            return [$game, $value];
        }
        $game['raiders']++;
        if ($game['raiders'] < CaravanBoard::RAIDER_STEPS) {
            return [$this->event($game, 'raiders', ['step' => $game['raiders']]), $value];
        }

        return [$this->raid($game, $flag), $value];
    }

    /** R3: every team at once (with `raiders_leader` the team or teams highest in score). A guard is spent and keeps its team safe; else horses lose fewer cards; picked at random. */
    private function raid(array $game, string $by): array
    {
        $losses = [];
        $guarded = [];
        $scores = $this->scores($game);
        foreach ($game['teams'] as $i => $team) {
            if (($game['options']['raiders_leader'] ?? false) && $scores[$team['flag']] < max($scores)) {
                continue;
            }
            if ($team['hand']['guards'] > 0) {
                $game['teams'][$i]['hand']['guards']--;
                $guarded[] = $team['flag'];

                continue;
            }
            $loss = $team['hand']['horses'] > 0 ? CaravanBoard::RAID_LOSS_HORSES : CaravanBoard::RAID_LOSS;
            [$game['teams'][$i]['hand'], $losses[$team['flag']]] = $this->lose($team['hand'], $loss);
        }
        $game['raiders'] = 0;

        return $this->event($game, 'raid', ['by' => $by, 'losses' => $losses, 'guarded' => $guarded]);
    }

    /** Up to `$n` cards picked at random from a hand. @return array{0: array, 1: int} the hand, how many went */
    private function lose(array $hand, int $n): array
    {
        $lost = 0;
        while ($lost < $n && array_sum($hand) > 0) {
            $pick = ($this->roll)(array_sum($hand));
            foreach ($hand as $kind => $count) {
                if ($pick <= $count) {
                    $hand[$kind]--;

                    break;
                }
                $pick -= $count;
            }
            $lost++;
        }

        return [$hand, $lost];
    }

    /** Whether a journey is left this team can pay for: a road with an animal it holds a card of, or a boat no team took and the fare. */
    private function canTravel(array $game, array $team): bool
    {
        foreach (CaravanBoard::edges($team['city']) as $edge) {
            if ($edge['boat'] !== null && ! isset($game['boats'][$edge['boat']]) && $team['hand']['boats'] >= CaravanBoard::BOAT_FARE) {
                return true;
            }
            if ($edge['path'] !== null) {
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
