<?php

declare(strict_types=1);

namespace App\Services\Caravan;

use InvalidArgumentException;

/**
 * One team's moves (docs/superpowers/specs/2026-12-02-caravan-game-design.md, round 3 in
 * 2026-12-02-caravan-own-pace-and-city-plans.md): pure functions on a team's array, dice through the
 * injected roller. The moves that trade in a city's market take the game's `market` and return it
 * changed. CaravanRules checks the game around them (phase, pending card) and keeps the events.
 * Readings of the spec where it is silent are marked "Reading:".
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
            'card' => null, 'card_result' => null, 'score' => null, 'log' => [],
            // Round 3: this city's news, the demand that came due here, the orders carried.
            'news' => null, 'bonus' => null, 'orders' => [],
            // The teacher's "let this team join again": a new epoch signs a new token (CaravanGame::token).
            'epoch' => 0, 'released' => false,
            // The class screen (CaravanActivity): the typed name, the city place its tablet shows, what it just did.
            'name' => null, 'screen' => null, 'last' => null,
        ];
    }

    public static function load(array $team): int
    {
        return array_sum($team['goods']);
    }

    /**
     * What a team in a city is missing to go on to the next city, after selling the goods it carries
     * at this city's prices: its family sends exactly that. A team whose own animals can go on is
     * missing the provisions they eat on the leg at a normal pace and full rations with its news
     * (fix round 5, S51: pricing a switch of animal looped a team that kept its horses). A team
     * without animals, or whose animals cannot go on, is missing the cheapest way: an animal this
     * stable sells it today (less what it pays for its own) plus that animal's provisions (S41).
     * null when it is not stuck, and for a team home in Almaliq.
     *
     * Reading: provisions beyond what a way needs count at the sell-back price, as goods do. Without
     * that a team could buy food it does not need, take its family's money for the animal, sell the
     * food back where it buys and sells for 1 (Tana) and repeat: free silver.
     *
     * @return array{amount: int, for: 'provisions'|'animals'}|null
     */
    public static function stranded(array $team, array $market): ?array
    {
        $leg = $team['status'] === 'city' ? self::leg(['pace' => 'normal', 'rations' => 'full'] + $team) : null;
        if ($leg === null) {
            return null;
        }
        $prices = CaravanPrices::city($team, $team['stop'], $market);
        $food = $prices['provisions'];
        $ownSells = $prices[$team['transport']]['sell'] ?? 0;
        $ownGoes = ($leg['need'][$team['transport']] ?? null) !== null;
        $ways = [];
        foreach ($ownGoes ? [$team['transport'] => $leg['need'][$team['transport']]] : $leg['need'] as $kind => $need) {
            $switch = $kind === $team['transport'] ? 0 : ($prices[$kind]['buy'] === null ? null : $prices[$kind]['buy'] - $ownSells);
            if ($need === null || $switch === null) {
                continue;
            }
            $short = $need - $team['provisions'];
            $ways[] = $switch + $short * ($short > 0 ? $food['buy'] : $food['sell']);
        }
        $amount = $ways === [] ? 0 : min($ways) - $team['silver'] - CaravanPrices::worth($team, $team['stop'], $market);

        return $amount > 0 ? ['amount' => $amount, 'for' => $ownGoes ? 'provisions' : 'animals'] : null;
    }

    /**
     * The road from the team's stop to the next city, as the gate shows it: the stops, the toll, and
     * the provisions each kind of animal would eat on them with this team's dials and news (the cost
     * travel charges; null where that animal cannot go). null for a team home in Almaliq.
     *
     * @return array{to: int, stops: list<int>, toll: int, need: array<string, ?int>}|null
     */
    public static function leg(array $team): ?array
    {
        $to = $team['status'] === 'finished' ? null : CaravanBoard::nextCity($team['stop']);
        if ($to === null) {
            return null;
        }
        $stops = array_map(fn (int $i): array => CaravanBoard::stop($i), range($team['stop'] + 1, $to));
        $need = [];
        foreach (CaravanBoard::ANIMALS as $kind) {
            $need[$kind] = 0;
            foreach ($stops as $stop) {
                $eats = CaravanBoard::eats($stop['land'], $kind);
                if ($eats === null) {
                    $need[$kind] = null;
                    break;
                }
                $need[$kind] += self::cost($team, $eats);
            }
        }

        return ['to' => $to, 'stops' => array_column($stops, 'i'), 'toll' => array_sum(array_column($stops, 'toll')), 'need' => $need];
    }

    /** The team hears the news of the city it stands in (Tana's at the start). */
    public function hearNews(array $team): array
    {
        $team['news'] = CaravanNews::draw($team, $team['stop'], $this->roll);

        return $team;
    }

    // The market, the stable, the inn and the gate.

    /**
     * One unit at the team's price here (CaravanPrices::here). A good bought in a city moves its
     * market up; a village stall and provisions never move.
     *
     * @return array{0: array, 1: array, 2: array} the team, what the device shows, the market
     */
    public function buy(array $team, string $item, array $market): array
    {
        $isGood = in_array($item, CaravanBoard::GOODS, true);
        $price = $this->priceHere($team, $item, 'buy', $market);
        // Reading: goods need animals to carry them (no_transport before bag_full); provisions do not.
        if ($isGood && $team['transport'] === 'none') {
            throw new CaravanRefused('no_transport');
        }
        if ($isGood && self::load($team) >= CaravanBoard::capacity($team['transport'])) {
            throw new CaravanRefused('bag_full');
        }
        $this->afford($team, $price);
        $team['silver'] -= $price;
        if (! $isGood) {
            $team['provisions']++;

            return [$team, [], $market];
        }
        $team['goods'][$item]++;

        return [$team, [], CaravanPrices::trade($market, $this->here($team), $item, 1)];
    }

    /**
     * One good, or (in a city) one provision back, so a team that spent everything on food can still
     * buy animals. A village buys goods only. A good sold in a city moves its market down.
     *
     * @return array{0: array, 1: array, 2: array} the team, what the device shows, the market
     */
    public function sell(array $team, string $item, array $market): array
    {
        $price = $this->priceHere($team, $item, 'sell', $market);
        $isProvisions = $item === 'provisions';
        if (($isProvisions ? $team['provisions'] : $team['goods'][$item]) < 1) {
            throw new CaravanRefused('no_goods');
        }
        $team['silver'] += $price;
        if ($isProvisions) {
            $team['provisions']--;

            return [$team, [], $market];
        }
        $team['goods'][$item]--;

        return [$team, [], $team['status'] === 'city' ? CaravanPrices::trade($market, $this->here($team), $item, -1) : $market];
    }

    /**
     * Buying a different kind sells the old one first, for half this city's price (0 where it sells
     * none). The price is the team's here: a horse fair halves it, camel sickness sells no camels.
     */
    public function buyTransport(array $team, string $kind, array $market): array
    {
        $this->city($team);
        $prices = CaravanPrices::city($team, $team['stop'], $market);
        $price = in_array($kind, CaravanBoard::ANIMALS, true) ? $prices[$kind]['buy'] : null;
        if ($price === null) {
            throw new CaravanRefused('not_here');
        }
        if ($team['transport'] === $kind) {
            return $team;   // a double tap buys nothing twice
        }
        $silver = $team['silver'] + ($prices[$team['transport']]['sell'] ?? 0);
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
     * take the last of the team's health. The khan's tax takes a silver per good carried (what the
     * team has), the orders for this city not delivered are lost, the demand that came due here ends.
     *
     * @return array{0: array, 1: array{tax?: int, orders_lost?: list<string>}}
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
        $tax = (CaravanNews::at($team, $team['stop'])['id'] ?? null) === 'tax' ? min($team['silver'], self::load($team)) : 0;
        [$team, $lost] = CaravanOrders::loseHere($team);
        $team['status'] = 'road';
        $team['card_result'] = null;
        $team['health'] -= $tired;
        $team['silver'] -= $tax;
        $team['bonus'] = null;

        return [$team, array_filter(['tax' => $tax, 'orders_lost' => $lost])];
    }

    // The road.

    /**
     * One stop on, at the team's own pace: pay the stop's provisions (a team that cannot pay is caught
     * where it stands; landing on exactly 0 is fine), the bridge's toll, then the city or the stop's card.
     *
     * @return array{0: array, 1: array, 2: array} the team, what the device shows, the market
     */
    public function travel(array $team, array $market): array
    {
        if ($team['status'] !== 'road') {
            throw new CaravanRefused('not_on_road');
        }
        $to = CaravanBoard::stop($team['stop'] + 1);
        $eats = CaravanBoard::eats($to['land'], $team['transport']) ?? throw new CaravanRefused('mountains_oxcart');
        $cost = self::cost($team, $eats);
        $team['card_result'] = null;
        if ($team['provisions'] < $cost) {
            return [$this->caught($team), ['caught' => true], $market];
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
            [$team, $arrival, $market] = $this->arrive($team, $market);

            return [$team, $result + $arrival, $market];
        }
        if ($to['card'] !== null) {
            [$team, $drawn] = $this->draw($team, $to);
            $result += $drawn;
        }

        return [$team, $result, $market];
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
     * Running into a city is arriving there (Reading: news, orders delivered, Almaliq's sale);
     * `delivered` carries what it delivered.
     *
     * @return array{0: array, 1: array{outcome: string, to_stop: int, rolls: list<int>, lost?: array, delivered?: list<array>}, 2: array}
     */
    public function runForShelter(array $team, array $market): array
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
            $arrival = [];
            if ($d > 0) {
                $team['stop'] = $to['i'];
                $team['card'] = null;   // it ran away from whatever the card was about
                [$team, $arrival, $market] = $to['kind'] === 'city' ? $this->arrive($team, $market) : [$team, [], $market];
            }
            $outcome = ['outcome' => $d === 0 ? 'safe' : 'shelter', 'to_stop' => $team['stop'], 'rolls' => $rolls];

            return [$team, $outcome + array_intersect_key($arrival, ['delivered' => true]), $market];
        }
        $rolls[] = ($this->roll)(6);
        if (end($rolls) > self::RAID_ROBBED_MAX) {
            $team = $this->caught($team);

            return [$team, ['outcome' => 'caught', 'to_stop' => $team['stop'], 'rolls' => $rolls], $market];
        }
        $lost = ['silver' => intdiv($team['silver'], 2), 'goods' => []];
        foreach (CaravanBoard::GOODS as $item) {
            $lost['goods'][$item] = intdiv($team['goods'][$item], 2);
            $team['goods'][$item] -= $lost['goods'][$item];
        }
        $team['silver'] -= $lost['silver'];

        return [$team, ['outcome' => 'robbed', 'to_stop' => $team['stop'], 'rolls' => $rolls, 'lost' => $lost], $market];
    }

    /**
     * Health back to full, the city remembered (Reading: before its card, so a team caught at Saray
     * goes free at Saray), the cart left at Otrar, a demand come due, the orders for this city
     * delivered. Almaliq then buys everything; any other city tells its news (Reading: before its
     * card) and deals its card.
     *
     * @return array{0: array, 1: array, 2: array} the team, what the device shows, the market
     */
    private function arrive(array $team, array $market): array
    {
        $city = CaravanBoard::stop($team['stop']);
        $team['health'] = CaravanBoard::MAX_HEALTH;
        $team['last_city'] = $city['i'];
        $team['status'] = 'city';
        $team['card'] = null;
        $team['screen'] = 'square';   // a tablet comes into a city on its square
        $result = ['arrived' => $city['id']];
        if ($city['id'] === 'otrar' && $team['transport'] === 'oxcart') {
            $team['transport'] = 'none';   // carts cannot climb: left behind for nothing
            $result['cart_left'] = true;
        }
        $news = $team['news'];
        $team['bonus'] = $news !== null && $news['id'] === 'demand' && CaravanBoard::nextCity($news['city']) === $city['i']
            ? ['city' => $city['i'], 'item' => $news['item'], 'amount' => CaravanPrices::DEMAND]
            : null;
        [$team, $delivered] = CaravanOrders::deliverHere($team);
        $result += $delivered === [] ? [] : ['delivered' => $delivered];
        if ($city['i'] === CaravanBoard::LAST_STOP) {
            return $this->home($team, $result, $market);
        }
        $team = $this->hearNews($team);
        $result['news'] = $team['news'];
        if ($city['card'] !== null) {
            [$team, $drawn] = $this->draw($team, $city);
            $result += $drawn;
        }

        return [$team, $result, $market];
    }

    /**
     * Home in Almaliq: every good sold one unit at a time at the moving price, each unit moving it
     * (the first family home gets the best prices); orders still held are lost. The silver is the score.
     *
     * @return array{0: array, 1: array, 2: array}
     */
    private function home(array $team, array $result, array $market): array
    {
        $city = CaravanBoard::stop($team['stop']);
        foreach (CaravanBoard::GOODS as $item) {
            for (; $team['goods'][$item] > 0; $team['goods'][$item]--) {
                $team['silver'] += CaravanPrices::city($team, $city['i'], $market)[$item]['sell'] ?? 0;
                $market = CaravanPrices::trade($market, $city['id'], $item, -1);
            }
        }
        [$team, $lost] = CaravanOrders::loseHere($team);
        $team['status'] = 'finished';
        $team['score'] = $team['silver'];

        return [$team, $result + array_filter(['orders_lost' => $lost]) + ['finished' => true, 'score' => $team['score']], $market];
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
     * Free again at the last city: one good lost (the largest stack), health 2, the provisions and
     * silver it had (fix round 4, S42). Its family's money (stranded) puts it back on the road.
     */
    private function caught(array $team): array
    {
        $team['stop'] = $team['last_city'];
        $team['status'] = 'city';
        $team['card'] = null;
        $team['screen'] = 'square';
        $team['goods'] = $this->loseOne($team['goods']);
        $team['health'] = CaravanBoard::CAUGHT['health'];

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
     * less than 1 (fix round 2, S14: fast and half together made every stop free); then the news,
     * a drought 1 more, good grass 1 less, still never less than 1.
     */
    private static function cost(array $team, int $eats): int
    {
        $cost = $team['pace'] === 'fast' ? $eats - 1 : $eats;
        $cost = max(1, $team['rations'] === 'half' ? (int) ceil($cost / 2) : $cost);

        return max(1, $cost + CaravanNews::roadDelta($team));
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

    /**
     * The team's price here to buy or sell one unit of provisions or a good: refused on the road
     * away from a village, and where it is not traded (`not_here`).
     */
    private function priceHere(array $team, string $item, string $side, array $market): int
    {
        if (! in_array($item, ['provisions', ...CaravanBoard::GOODS], true)) {
            throw new CaravanRefused('not_here');
        }
        $prices = CaravanPrices::here($team, $market) ?? throw new CaravanRefused('not_in_city');

        return $prices[$item][$side] ?? throw new CaravanRefused('not_here');
    }
}
