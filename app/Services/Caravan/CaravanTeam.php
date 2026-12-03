<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use InvalidArgumentException;

/**
 * One team's moves (docs/superpowers/specs/2026-12-02-caravan-game-design.md): pure functions on a
 * team's array, dice through the injected roller. CaravanRules checks the game around them (phase,
 * pending card) and keeps the turns and events. Readings of the spec where it is silent are marked
 * "Reading:".
 */
final class CaravanTeam
{
    /** Stops animals run from raiders, and the roll at or below which they do not run at all. */
    private const RAID_REACH = ['horses' => 2, 'camels' => 1, 'donkeys' => 1, 'oxcart' => 1];

    private const RAID_BALKS = ['donkeys' => 1, 'oxcart' => 2];

    /** Out in the open: a roll up to this is robbed, above it caught. */
    private const RAID_ROBBED_MAX = 4;

    /** @var callable(int): int */
    private $roll;

    /** @param  callable(int): int  $roll  a die with that many sides, 1..n */
    public function __construct(callable $roll)
    {
        $this->roll = $roll;
    }

    public static function fresh(string $flag, int $now): array
    {
        return [
            'flag' => $flag, 'joined_at' => $now, 'seen_at' => $now,
            'stop' => 0, 'last_city' => 0, 'status' => 'city',
            'silver' => CaravanBoard::START['silver'], 'health' => CaravanBoard::START['health'],
            'provisions' => CaravanBoard::START['provisions'],
            'transport' => 'none', 'goods' => array_fill_keys(CaravanBoard::GOODS, 0),
            'interpreter' => false, 'spare_axle' => false, 'pace' => 'normal', 'rations' => 'full',
            'moved_turn' => 0, 'card' => null, 'card_result' => null, 'score' => null, 'log' => [],
            // The teacher's "let this team join again": a new epoch signs a new token (CaravanGame::token).
            'epoch' => 0, 'released' => false,
        ];
    }

    public static function load(array $team): int
    {
        return array_sum($team['goods']);
    }

    /** What a team's goods fetch in a city's market. */
    public static function worth(array $team, string $city): int
    {
        $worth = 0;
        foreach (CaravanBoard::GOODS as $item) {
            $worth += $team['goods'][$item] * (CaravanBoard::sellPrice($city, $item) ?? 0);
        }

        return $worth;
    }

    /**
     * What a team in a city without animals is missing for the cheapest animal there, after selling
     * everything it carries here (provisions at the sell-back price, goods at this city's price): its
     * family sends exactly that (`draft`, fix round 2, S11). 0 when it is not stuck.
     */
    public static function stranded(array $team): int
    {
        if ($team['status'] !== 'city' || $team['transport'] !== 'none') {
            return 0;
        }
        $city = CaravanBoard::stop($team['stop'])['id'];
        $cheapest = CaravanBoard::cheapestAnimal($city) ?? 0;
        $has = $team['silver'] + $team['provisions'] * (CaravanBoard::sellPrice($city, 'provisions') ?? 0) + self::worth($team, $city);

        return max(0, $cheapest - $has);
    }

    // The market, the stable, the inn and the gate.

    public function buy(array $team, string $item): array
    {
        $isGood = in_array($item, CaravanBoard::GOODS, true);
        $price = match (true) {
            ! $isGood && $item !== 'provisions' => null,
            $this->atVillage($team) => $item === 'provisions' ? CaravanBoard::VILLAGE['provisions'] : null,
            $team['status'] === 'city' => CaravanBoard::price($this->here($team), $item),
            default => throw new CaravanRefused('not_in_city'),
        };
        if ($price === null) {
            throw new CaravanRefused('not_here');
        }
        // Reading: goods need animals to carry them (no_transport before bag_full); provisions do not.
        if ($isGood && $team['transport'] === 'none') {
            throw new CaravanRefused('no_transport');
        }
        if ($isGood && self::load($team) >= CaravanBoard::capacity($team['transport'])) {
            throw new CaravanRefused('bag_full');
        }
        $this->afford($team, $price);
        $team['silver'] -= $price;
        if ($isGood) {
            $team['goods'][$item]++;
        } else {
            $team['provisions']++;
        }

        return $team;
    }

    /**
     * One good, or (in a city) one provision back, so a team that spent everything on food can still
     * buy animals. A village buys goods only.
     */
    public function sell(array $team, string $item): array
    {
        $price = match (true) {
            $this->atVillage($team) => in_array($item, CaravanBoard::GOODS, true) ? CaravanBoard::VILLAGE['sell'] : null,
            $team['status'] === 'city' => CaravanBoard::sellPrice($this->here($team), $item),
            default => throw new CaravanRefused('not_in_city'),
        };
        if ($price === null) {
            throw new CaravanRefused('not_here');
        }
        $isProvisions = $item === 'provisions';
        if (($isProvisions ? $team['provisions'] : $team['goods'][$item]) < 1) {
            throw new CaravanRefused('no_goods');
        }
        if ($isProvisions) {
            $team['provisions']--;
        } else {
            $team['goods'][$item]--;
        }
        $team['silver'] += $price;

        return $team;
    }

    /** Buying a different kind sells the old one first, for half this city's price (0 where it sells none). */
    public function buyTransport(array $team, string $kind): array
    {
        $city = $this->city($team);
        $price = in_array($kind, CaravanBoard::ANIMALS, true) ? CaravanBoard::price($city, $kind) : null;
        if ($price === null) {
            throw new CaravanRefused('not_here');
        }
        if ($team['transport'] === $kind) {
            return $team;   // a double tap buys nothing twice
        }
        $silver = $team['silver'] + CaravanBoard::animalSellPrice($city, $team['transport']);
        if ($silver < $price) {
            throw new CaravanRefused('no_silver');
        }
        $team['silver'] = $silver - $price;
        $team['transport'] = $kind;

        return $team;
    }

    /** Refused in a city whose stable sells no animals, so the family's money cannot be gamed there. */
    public function sellTransport(array $team): array
    {
        $city = $this->city($team);
        if (CaravanBoard::cheapestAnimal($city) === null) {
            throw new CaravanRefused('not_here');
        }
        if ($team['transport'] === 'none') {
            throw new CaravanRefused('no_transport');
        }
        $team['silver'] += CaravanBoard::animalSellPrice($city, $team['transport']);
        $team['transport'] = 'none';

        return $team;
    }

    /** The inn at Tana: an interpreter or a spare axle, one of each. */
    public function hire(array $team, string $item): array
    {
        $price = CaravanBoard::INN[$item] ?? null;
        if ($this->city($team) !== 'tana' || $price === null) {
            throw new CaravanRefused('not_here');
        }
        if ($team[$item]) {
            return $team;
        }
        $this->afford($team, $price);
        $team['silver'] -= $price;
        $team[$item] = true;

        return $team;
    }

    /** Reading: the dials stay as set until the team changes them at a later gate. */
    public function setDials(array $team, array $input): array
    {
        $this->city($team);
        $team['pace'] = ($input['pace'] ?? $team['pace']) === 'fast' ? 'fast' : 'normal';
        $team['rations'] = ($input['rations'] ?? $team['rations']) === 'half' ? 'half' : 'full';

        return $team;
    }

    /**
     * Out of the city gate: the team stays on its stop with status road and moves from its next
     * action on. A fast pace and half rations each cost a health point now, refused when that would
     * take the last of the team's health.
     *
     * @return array{0: array, 1: array}
     */
    public function leave(array $team): array
    {
        $this->city($team);
        if ($team['transport'] === 'none') {
            throw new CaravanRefused('no_transport');
        }
        if (self::load($team) > CaravanBoard::capacity($team['transport'])) {
            throw new CaravanRefused('bag_full');
        }
        if (CaravanBoard::eats(CaravanBoard::stop($team['stop'] + 1)['land'], $team['transport']) === null) {
            throw new CaravanRefused('mountains_oxcart');
        }
        $tired = ($team['pace'] === 'fast' ? 1 : 0) + ($team['rations'] === 'half' ? 1 : 0);
        if ($tired > 0 && $tired >= $team['health']) {
            throw new CaravanRefused('too_tired');
        }
        $team['status'] = 'road';
        $team['card_result'] = null;
        $team['health'] -= $tired;

        return [$team, []];
    }

    // The road.

    /**
     * One stop on, once per turn: pay the stop's provisions (a team that cannot pay is caught where
     * it stands; landing on exactly 0 is fine), the bridge's toll, then the city or the stop's card.
     *
     * @return array{0: array, 1: array}
     */
    public function travel(array $team, int $turn): array
    {
        if ($team['status'] !== 'road') {
            throw new CaravanRefused('not_on_road');
        }
        if ($team['moved_turn'] >= $turn) {
            throw new CaravanRefused('not_your_turn');
        }
        $to = CaravanBoard::stop($team['stop'] + 1);
        $eats = CaravanBoard::eats($to['land'], $team['transport']) ?? throw new CaravanRefused('mountains_oxcart');
        $cost = $this->cost($team, $eats);
        $team['moved_turn'] = $turn;
        $team['card_result'] = null;
        if ($team['provisions'] < $cost) {
            return [$this->caught($team), ['caught' => true]];
        }
        $team['provisions'] -= $cost;
        $team['stop'] = $to['i'];
        $result = ['moved_to' => $to['i'], 'paid' => $cost];
        // Reading: a team without the silver crosses anyway and pays what it has. `toll` = what it paid.
        $toll = min($team['silver'], $to['toll'] ?? 0);
        if ($toll > 0) {
            $team['silver'] -= $toll;
            $result['toll'] = $toll;
        }
        if ($to['kind'] === 'city') {
            [$team, $arrival] = $this->arrive($team);

            return [$team, $result + $arrival];
        }
        if ($to['card'] !== null) {
            [$team, $drawn] = $this->draw($team, $to);
            $result += $drawn;
        }

        return [$team, $result];
    }

    /**
     * The answer to the pending card. An option that costs silver or a good the team does not have
     * is refused (every card has an option that is always open); one that asks more provisions than
     * the team has takes what there is; a die decides the rolled ones.
     *
     * @return array{0: array, 1: array}
     */
    public function choose(array $team, string $option): array
    {
        $card = $team['card'];
        if ($card === null) {
            return [$team, []];   // a double tap answers once
        }
        if (! in_array($option, CaravanCards::OPTIONS, true)) {
            throw new InvalidArgumentException("No card option '{$option}'.");   // the form request lets none through
        }
        [$effect, $range] = CaravanCards::option($card['id'], $option, $team);
        if ($range === null) {
            $this->afford($team, -($effect['silver'] ?? 0));
            if (($effect['goods'] ?? 0) < 0 && self::load($team) < 1) {
                throw new CaravanRefused('no_goods');
            }
        }
        $roll = $range === null ? null : ($this->roll)(6);
        if ($roll !== null && ($roll < $range[0] || $roll > $range[1])) {
            $effect = [];
        }
        $changed = $this->apply($team, $effect);
        $changed['card'] = null;
        $changed['card_result'] = ['id' => $card['id'], 'option' => $option, 'roll' => $roll, 'changes' => $this->changes($team, $changed)];
        // Caught when the card says so, or when it took the last health (never for provisions: S1).
        $caught = ($effect['caught'] ?? false) || $changed['health'] <= 0;
        if ($caught) {
            $changed = $this->caught($changed);
            $changed['card_result']['caught'] = true;
        }

        return [$changed, ['roll' => $roll, 'changes' => $changed['card_result']['changes']] + ($caught ? ['caught' => true] : [])];
    }

    /**
     * Raiders: run for the nearest shelter the animals reach (the stop the team stands on counts) and
     * wait out the raid for a provision; caught in the open, a die says robbed of half or caught.
     *
     * @return array{0: array, 1: array{outcome: string, to_stop: int, rolls: list<int>, lost?: array}}
     */
    public function runForShelter(array $team): array
    {
        $kind = $team['transport'];
        $reach = self::RAID_REACH[$kind] ?? 0;
        $rolls = [];
        if (isset(self::RAID_BALKS[$kind])) {
            $rolls[] = ($this->roll)(6);
            $reach = end($rolls) <= self::RAID_BALKS[$kind] ? 0 : $reach;
        }
        for ($d = 0; $d <= $reach && $team['stop'] + $d <= CaravanBoard::LAST_STOP; $d++) {
            $to = CaravanBoard::stop($team['stop'] + $d);
            if (! $to['shelter']) {
                continue;
            }
            $team['provisions'] = max(0, $team['provisions'] - 1);
            if ($d > 0) {
                $team['stop'] = $to['i'];
                $team['card'] = null;   // it ran away from whatever the card was about
                [$team] = $to['kind'] === 'city' ? $this->arrive($team) : [$team];
            }

            return [$team, ['outcome' => $d === 0 ? 'safe' : 'shelter', 'to_stop' => $team['stop'], 'rolls' => $rolls]];
        }
        $rolls[] = ($this->roll)(6);
        if (end($rolls) > self::RAID_ROBBED_MAX) {
            $team = $this->caught($team);

            return [$team, ['outcome' => 'caught', 'to_stop' => $team['stop'], 'rolls' => $rolls]];
        }
        $lost = ['silver' => intdiv($team['silver'], 2), 'goods' => []];
        foreach (CaravanBoard::GOODS as $item) {
            $lost['goods'][$item] = intdiv($team['goods'][$item], 2);
            $team['goods'][$item] -= $lost['goods'][$item];
        }
        $team['silver'] -= $lost['silver'];

        return [$team, ['outcome' => 'robbed', 'to_stop' => $team['stop'], 'rolls' => $rolls, 'lost' => $lost]];
    }

    /**
     * Health back to full, the city remembered (Reading: before its card, so a team caught at Saray
     * goes free at Saray), the cart left at Otrar, everything sold at Almaliq at its sell prices.
     *
     * @return array{0: array, 1: array}
     */
    private function arrive(array $team): array
    {
        $city = CaravanBoard::stop($team['stop']);
        $team['health'] = CaravanBoard::MAX_HEALTH;
        $team['last_city'] = $city['i'];
        $team['status'] = 'city';
        $team['card'] = null;
        $result = ['arrived' => $city['id']];
        if ($city['id'] === 'otrar' && $team['transport'] === 'oxcart') {
            $team['transport'] = 'none';   // carts cannot climb: left behind for nothing
            $result['cart_left'] = true;
        }
        if ($city['i'] === CaravanBoard::LAST_STOP) {
            $team['silver'] += self::worth($team, $city['id']);
            $team['goods'] = array_fill_keys(CaravanBoard::GOODS, 0);
            $team['status'] = 'finished';
            $team['score'] = $team['silver'];

            return [$team, $result + ['finished' => true, 'score' => $team['score']]];
        }
        if ($city['card'] !== null) {
            [$team, $drawn] = $this->draw($team, $city);
            $result += $drawn;
        }

        return [$team, $result];
    }

    /**
     * A card from the stop's deck: pending, or cancelled at once (a spare axle, used up; donkeys in
     * the snow), which shows as a result with no option.
     *
     * @return array{0: array, 1: array}
     */
    private function draw(array $team, array $stop): array
    {
        $id = CaravanCards::draw($stop['card'], $this->roll);
        $by = CaravanCards::cancelledBy($id, $team);
        if ($by === null) {
            $team['card'] = ['id' => $id, 'land' => $stop['land'], 'options' => CaravanCards::OPTIONS];

            return [$team, ['card' => $team['card']]];
        }
        if ($by === 'spare_axle') {
            $team['spare_axle'] = false;
        }
        $team['card_result'] = ['id' => $id, 'option' => null, 'roll' => null, 'changes' => [], 'cancelled_by' => $by];

        return [$team, ['card_result' => $team['card_result']]];
    }

    /**
     * Free again at the last city: one good lost (the largest stack), provisions 3, health 2, and
     * silver topped up to CAUGHT silver_min, so a caught team can always buy its way back on the road.
     */
    private function caught(array $team): array
    {
        $team['stop'] = $team['last_city'];
        $team['status'] = 'city';
        $team['card'] = null;
        $team['goods'] = $this->loseOne($team['goods']);
        $team['provisions'] = CaravanBoard::CAUGHT['provisions'];
        $team['health'] = CaravanBoard::CAUGHT['health'];
        $team['silver'] = max($team['silver'], CaravanBoard::CAUGHT['silver_min']);

        return $team;
    }

    /** One good off the largest stack, ties in GOODS order (never the JSON's key order, which MySQL sorts). */
    private function loseOne(array $goods): array
    {
        $most = null;
        foreach (CaravanBoard::GOODS as $item) {
            if ($goods[$item] > 0 && ($most === null || $goods[$item] > $goods[$most])) {
                $most = $item;
            }
        }
        if ($most !== null) {
            $goods[$most]--;
        }

        return $goods;
    }

    private function apply(array $team, array $effect): array
    {
        $team['silver'] = max(0, $team['silver'] + ($effect['silver'] ?? 0));
        $team['health'] = max(0, min(CaravanBoard::MAX_HEALTH, $team['health'] + ($effect['health'] ?? 0)));
        $team['provisions'] = max(0, $team['provisions'] + ($effect['provisions'] ?? 0));
        for ($n = -($effect['goods'] ?? 0); $n > 0; $n--) {
            $team['goods'] = $this->loseOne($team['goods']);
        }

        return $team;
    }

    /** @return array{silver?: int, health?: int, provisions?: int, goods?: array<string, int>} */
    private function changes(array $before, array $after): array
    {
        $changes = [];
        foreach (['silver', 'health', 'provisions'] as $key) {
            if ($after[$key] !== $before[$key]) {
                $changes[$key] = $after[$key] - $before[$key];
            }
        }
        foreach (CaravanBoard::GOODS as $item) {
            if ($after['goods'][$item] !== $before['goods'][$item]) {
                $changes['goods'][$item] = $after['goods'][$item] - $before['goods'][$item];
            }
        }

        return $changes;
    }

    /**
     * Provisions a stop costs: fast pace 1 less, then half rations half of that, rounded up; never
     * less than 1 (fix round 2, S14: fast and half together made every stop free).
     */
    private function cost(array $team, int $eats): int
    {
        $cost = $team['pace'] === 'fast' ? $eats - 1 : $eats;

        return max(1, $team['rations'] === 'half' ? (int) ceil($cost / 2) : $cost);
    }

    private function afford(array $team, int $price): void
    {
        if ($team['silver'] < $price) {
            throw new CaravanRefused('no_silver');
        }
    }

    /** The city a team is in, or refused: the market, stable, inn and gate are city places. */
    private function city(array $team): string
    {
        if ($team['status'] !== 'city') {
            throw new CaravanRefused('not_in_city');
        }

        return $this->here($team);
    }

    private function here(array $team): string
    {
        return CaravanBoard::stop($team['stop'])['id'];
    }

    private function atVillage(array $team): bool
    {
        return $team['status'] === 'road' && CaravanBoard::stop($team['stop'])['kind'] === 'village';
    }
}
