# Caravan v3 Rules and Bots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The caravan v3 rules as pure PHP, plus bots that play thousands of games in code, so we can balance the game and find
broken rules and loopholes before any screen is built.

**Architecture:** The v3 rules live in a new namespace beside v2: `App\Services\Caravan\V3`. Live v2 and its tests stay
untouched until part 2 of the spec switches over. `CaravanRules` holds the turns, the clock and the draw; two traits hold
lay/travel and trade. All of them are pure functions on one table's state array, with the die injected. Bots live in `V3\Sim`:
- `CaravanSimulator` plays a whole game with one bot per team.
- `CaravanInvariants` and `CaravanLedger` check every rule and every card after each action.
- `CaravanReport` sums up the balance.

`php artisan caravan:simulate` runs it.

**Tech Stack:** PHP 8.2 (strict types), Laravel 12 artisan, PHPUnit.

**Spec:** `docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md` (build order part 1). Bart, 2026-12-04:
"we need to test it out first, to balance the game, with bots. This can be purely in code. so I want to make sure the
game doesn't break and there are loopholes."

**Not in this plan:** tables, HTTP, the database, the laptop screen, the class screen, the board art (spec parts 2 to 4).

---

## File structure

| File | Responsibility |
|---|---|
| `app/Services/Caravan/CaravanRefused.php` (modify) | v3's refusal codes and messages, added beside v2's |
| `app/Services/Caravan/V3/CaravanBoard.php` | the map (15 towns, 22 roads, 3 boats, land, rates) and every number |
| `app/Services/Caravan/V3/CaravanRules.php` | joining, turns, the clock, the draw, the Amulet hand-over, ranking |
| `app/Services/Caravan/V3/Concerns/LaysAndTravels.php` | lay, move, boats, seals, the die, raids |
| `app/Services/Caravan/V3/Concerns/Trades.php` | offers, answers, confirm, market, buying the Amulet |
| `app/Services/Caravan/V3/Sim/CaravanBot.php` | the bot interface |
| `app/Services/Caravan/V3/Sim/GreedyBot.php` | a sensible player (three flavours: greedy, amulet, loner) |
| `app/Services/Caravan/V3/Sim/RandomBot.php` | a fuzzer: random and mostly wrong moves |
| `app/Services/Caravan/V3/Sim/CaravanBots.php` | bots by name |
| `app/Services/Caravan/V3/Sim/CaravanInvariants.php` | what must always be true of a state |
| `app/Services/Caravan/V3/Sim/CaravanLedger.php` | every card accounted for, from the events |
| `app/Services/Caravan/V3/Sim/CaravanSimulator.php` | one seeded game, bots acting on a simulated clock |
| `app/Services/Caravan/V3/Sim/CaravanReport.php` | the balance numbers over many games |
| `app/Console/Commands/CaravanSimulate.php` | `php artisan caravan:simulate` |
| `tests/Unit/Caravan/V3/RulesCase.php` | shared test set-up |
| `tests/Unit/Caravan/V3/BoardTest.php`, `TurnsTest.php`, `LayAndTravelTest.php`, `TradeTest.php`, `SimulationTest.php` | unit tests |
| `tests/Feature/Caravan/CaravanSimulateCommandTest.php` | the command |
| `docs/superpowers/reports/2026-12-05-caravan-v3-balance.md` | the first balance report (Task 10) |

Never stage the walkthrough session's files in this worktree (`resources/icons/history-line/cdn.json`, `meta.json`,
`resources/lessons/caravan-walkthrough.php`, `resources/icons/history-line/props/caravan/`, `output/`): always `git add`
the exact paths below.

---

### Task 0: Branch

- [ ] **Step 1: Branch from the live caravan branch (it carries the spec)**

```bash
cd /Users/bartslot/BartsAutomation/BartsDev/apps/historyportal.eu/.claude/worktrees/teacher-results
git switch -c feat/caravan-v3
git log --oneline -1
```
Expected: the last commit is `docs: Caravan v3, bots first purely in code, ...` (2fb8f5650 or later).

The walkthrough session (local_435b1c66) shares this worktree. Its uncommitted files stay put across the switch,
untouched. Tell it (SendMessage) that the checkout is now `feat/caravan-v3`, so it switches back to
`feat/caravan-walkthrough` before it commits.

---

### Task 1: Refusal messages

**Files:**
- Modify: `app/Services/Caravan/CaravanRefused.php` (the `MESSAGES` constant)

- [ ] **Step 1: Add v3's codes after `'name_taken'`**

```php
        'name_taken' => 'Another team already has that name.',
        // v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md, T and R).
        'not_your_turn' => 'It is not your turn.',
        'wrong_land' => 'That animal cannot walk this land.',
        'boat_gone' => 'Another team already took this boat.',
        'empty' => 'Pick cards to give and cards you want.',
        'bad_card' => 'That card is not in the game.',
        'no_offer' => 'There is no offer to answer.',
        'stale_offer' => 'That offer has changed.',
        'own_offer' => 'This is your own offer.',
        'bad_answer' => 'Accept, decline or counter.',
        'no_answer' => 'That team did not accept or counter.',
        'no_market' => 'This town has no market.',
        'already_bought' => 'You already traded with the market this turn.',
        'bad_rate' => 'That is not the rate of this town.',
        'already_yours' => 'You already have the Amulet.',
        'bad_price' => 'That is not the price of the Amulet.',
```

And change the docblock line above `MESSAGES` to: `/** v2's refusals (S4, S5), joining's own, then v3's. */`

`no_card` keeps its v2 words ("You have no card for that animal."). The v3 HTTP part rewords it once v2 is gone.

- [ ] **Step 2: v2's tests still pass**

Run: `php artisan test tests/Unit/Caravan tests/Feature/Caravan`
Expected: PASS (only new keys).

- [ ] **Step 3: Commit**

```bash
git add app/Services/Caravan/CaravanRefused.php
git commit -m "feat(caravan): v3 refusal messages beside v2's"
```

---

### Task 2: The board

**Files:**
- Create: `app/Services/Caravan/V3/CaravanBoard.php`
- Test: `tests/Unit/Caravan/V3/BoardTest.php`

- [ ] **Step 1: Write the failing test**

```php
<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use PHPUnit\Framework\TestCase;

/** The v3 map (spec M1 to M5): towns, roads with their land, boats, market rates, the stack. */
final class BoardTest extends TestCase
{
    public function test_the_map_is_fifteen_towns_twenty_two_roads_and_three_boats(): void
    {
        $ids = array_column(CaravanBoard::CITIES, 'id');
        $this->assertCount(15, $ids);
        $this->assertCount(22, CaravanBoard::ROADS);
        $this->assertCount(3, CaravanBoard::BOATS);
        foreach (CaravanBoard::ROADS as $road) {
            $this->assertSame("{$road['a']}-{$road['b']}", $road['id']);
            $this->assertContains($road['a'], $ids);
            $this->assertContains($road['b'], $ids);
            $this->assertArrayHasKey($road['land'], CaravanBoard::LAND);
        }
        foreach (CaravanBoard::BOATS as $boat) {
            $this->assertNotNull(CaravanBoard::roadBetween($boat['a'], $boat['b']), "{$boat['id']} runs beside a road");
        }
        $this->assertSame(['steppe' => 12, 'desert' => 6, 'mountains' => 4], array_count_values(array_column(CaravanBoard::ROADS, 'land')));
        $this->assertSame('tana-saray', CaravanBoard::roadBetween('saray', 'tana')['id']);
        $this->assertSame('astrakhan-saray', CaravanBoard::boatBetween('saray', 'astrakhan')['id']);
        $this->assertNull(CaravanBoard::boatBetween('tana', 'saray'));
        $this->assertNull(CaravanBoard::roadBetween('tana', 'kashgar'));
    }

    public function test_every_town_is_reachable_and_its_market_rate_follows_its_distance_from_tana(): void
    {
        $dist = CaravanBoard::distances(CaravanBoard::START);
        $this->assertCount(15, $dist);
        foreach (CaravanBoard::CITIES as $city) {
            $d = $dist[$city['id']];
            $rate = match (true) {
                $d === 0 => null,
                $d === 1 => [3, 1],
                $d <= 3 => [2, 1],
                $d === 4 => [1, 1],
                default => [1, 2],
            };
            $this->assertSame($rate, $city['rate'], "{$city['id']} is {$d} journeys from Tana");
        }
    }

    public function test_the_land_decides_which_animal_walks_a_road(): void
    {
        foreach (CaravanBoard::ANIMALS as $animal) {
            $this->assertTrue(CaravanBoard::fits($animal, 'steppe'));
        }
        $this->assertSame([true, false, false], [CaravanBoard::fits('camels', 'desert'), CaravanBoard::fits('horses', 'desert'), CaravanBoard::fits('donkeys', 'desert')]);
        $this->assertSame([false, false, true], [CaravanBoard::fits('camels', 'mountains'), CaravanBoard::fits('horses', 'mountains'), CaravanBoard::fits('donkeys', 'mountains')]);
        $this->assertFalse(CaravanBoard::fits('camels', 'sea'));
    }

    public function test_the_stack_is_forty_cards_with_one_amulet_and_deals_a_table_of_five(): void
    {
        $this->assertSame(40, array_sum(CaravanBoard::STACK));
        $this->assertSame([...CaravanBoard::CARDS, 'amulet'], array_keys(CaravanBoard::STACK));
        $this->assertSame(1, CaravanBoard::STACK['amulet']);
        $this->assertGreaterThanOrEqual(CaravanBoard::HAND * CaravanBoard::MAX_TEAMS, array_sum(CaravanBoard::STACK));
    }

    public function test_the_config_carries_what_a_screen_draws(): void
    {
        $this->assertSame(
            ['cities', 'roads', 'boats', 'land', 'animals', 'cards', 'rounds', 'start', 'seconds', 'amulet_price'],
            array_keys(CaravanBoard::config()),
        );
    }
}
```

- [ ] **Step 2: Run it to see it fail**

Run: `php artisan test tests/Unit/Caravan/V3/BoardTest.php`
Expected: FAIL, `Class "App\Services\Caravan\V3\CaravanBoard" not found`.

- [ ] **Step 3: Write the board**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3;

/**
 * The caravan board, v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md, M): fifteen
 * towns on Pegolotti's route of 1340, twenty-two roads that each cross one kind of land, three boats, a market
 * rate per town, and every number of the game. Pure data. Every number is a draft the bots tune
 * (php artisan caravan:simulate); this file is their one home.
 */
final class CaravanBoard
{
    public const ANIMALS = ['camels', 'horses', 'donkeys'];

    /** What a hand holds. The one Amulet card in the stack is never kept: drawing it hands the team the Amulet. */
    public const CARDS = ['camels', 'horses', 'donkeys', 'guards'];

    /** The stack, new and shuffled every round (T3). */
    public const STACK = ['camels' => 11, 'horses' => 11, 'donkeys' => 9, 'guards' => 8, 'amulet' => 1];

    public const START = 'tana';

    public const HAND = 6;

    public const ROUNDS = 4;

    /** A round's steps after the draw, in order. */
    public const STEPS = ['trade', 'lay', 'travel'];

    public const LAY_LAPS = 2;

    /** Seconds per turn (T4); trade is online Catan's "Very Fast" turn. */
    public const SECONDS = ['trade' => 30, 'lay' => 15, 'travel' => 30];

    public const MAX_TEAMS = 5;

    /** A team not seen for this long has its turns passed (T5). */
    public const AWAY_SECONDS = 30;

    public const RAIDER_STEPS = 3;

    public const RAID_LOSS = 4;

    public const RAID_LOSS_HORSES = 2;

    public const AMULET_PRICE = 2;

    /** Which animals walk which land (M2). */
    public const LAND = [
        'steppe' => ['camels', 'horses', 'donkeys'],
        'desert' => ['camels'],
        'mountains' => ['donkeys'],
    ];

    /**
     * M1 + M5. `rate`: the market's [give, take], by the fewest journeys from Tana (BoardTest checks it); Tana has
     * none. `label`: the side of its icon the board writes the name on.
     */
    public const CITIES = [
        ['id' => 'caffa', 'name' => 'Caffa', 'lng' => 35.38, 'lat' => 45.03, 'label' => 'below', 'rate' => [3, 1]],
        ['id' => 'tana', 'name' => 'Tana', 'lng' => 39.42, 'lat' => 47.11, 'label' => 'below', 'rate' => null],
        ['id' => 'astrakhan', 'name' => 'Astrakhan', 'lng' => 48.03, 'lat' => 46.35, 'label' => 'below', 'rate' => [3, 1]],
        ['id' => 'saray', 'name' => 'Saray', 'lng' => 47.40, 'lat' => 47.15, 'label' => 'above', 'rate' => [3, 1]],
        ['id' => 'saraichuk', 'name' => 'Saraichuk', 'lng' => 51.73, 'lat' => 47.47, 'label' => 'above', 'rate' => [2, 1]],
        ['id' => 'urgench', 'name' => 'Urgench', 'lng' => 59.16, 'lat' => 42.33, 'label' => 'left', 'rate' => [2, 1]],
        ['id' => 'otrar', 'name' => 'Otrar', 'lng' => 68.30, 'lat' => 42.85, 'label' => 'above', 'rate' => [2, 1]],
        ['id' => 'merv', 'name' => 'Merv', 'lng' => 61.84, 'lat' => 37.66, 'label' => 'below', 'rate' => [1, 1]],
        ['id' => 'bukhara', 'name' => 'Bukhara', 'lng' => 64.42, 'lat' => 39.77, 'label' => 'left', 'rate' => [1, 1]],
        ['id' => 'chach', 'name' => 'Chach', 'lng' => 69.28, 'lat' => 41.31, 'label' => 'right', 'rate' => [1, 1]],
        ['id' => 'taraz', 'name' => 'Taraz', 'lng' => 71.37, 'lat' => 42.90, 'label' => 'above', 'rate' => [1, 1]],
        ['id' => 'samarkand', 'name' => 'Samarkand', 'lng' => 66.98, 'lat' => 39.67, 'label' => 'below', 'rate' => [1, 2]],
        ['id' => 'almaliq', 'name' => 'Almaliq', 'lng' => 80.85, 'lat' => 44.05, 'label' => 'above', 'rate' => [1, 2]],
        ['id' => 'kashgar', 'name' => 'Kashgar', 'lng' => 75.99, 'lat' => 39.47, 'label' => 'below', 'rate' => [1, 2]],
        ['id' => 'aksu', 'name' => 'Aksu', 'lng' => 80.26, 'lat' => 41.17, 'label' => 'right', 'rate' => [1, 2]],
    ];

    /** M3: `id` is "a-b". Desert and mountain roads after Pegolotti (camel wagons, pack donkeys). */
    public const ROADS = [
        ['id' => 'caffa-tana', 'a' => 'caffa', 'b' => 'tana', 'land' => 'steppe'],
        ['id' => 'tana-astrakhan', 'a' => 'tana', 'b' => 'astrakhan', 'land' => 'steppe'],
        ['id' => 'tana-saray', 'a' => 'tana', 'b' => 'saray', 'land' => 'steppe'],
        ['id' => 'astrakhan-saray', 'a' => 'astrakhan', 'b' => 'saray', 'land' => 'steppe'],
        ['id' => 'saray-saraichuk', 'a' => 'saray', 'b' => 'saraichuk', 'land' => 'steppe'],
        ['id' => 'astrakhan-saraichuk', 'a' => 'astrakhan', 'b' => 'saraichuk', 'land' => 'steppe'],
        ['id' => 'saraichuk-otrar', 'a' => 'saraichuk', 'b' => 'otrar', 'land' => 'steppe'],
        ['id' => 'bukhara-samarkand', 'a' => 'bukhara', 'b' => 'samarkand', 'land' => 'steppe'],
        ['id' => 'samarkand-chach', 'a' => 'samarkand', 'b' => 'chach', 'land' => 'steppe'],
        ['id' => 'chach-otrar', 'a' => 'chach', 'b' => 'otrar', 'land' => 'steppe'],
        ['id' => 'otrar-taraz', 'a' => 'otrar', 'b' => 'taraz', 'land' => 'steppe'],
        ['id' => 'chach-taraz', 'a' => 'chach', 'b' => 'taraz', 'land' => 'steppe'],
        ['id' => 'saraichuk-urgench', 'a' => 'saraichuk', 'b' => 'urgench', 'land' => 'desert'],
        ['id' => 'urgench-otrar', 'a' => 'urgench', 'b' => 'otrar', 'land' => 'desert'],
        ['id' => 'urgench-bukhara', 'a' => 'urgench', 'b' => 'bukhara', 'land' => 'desert'],
        ['id' => 'urgench-merv', 'a' => 'urgench', 'b' => 'merv', 'land' => 'desert'],
        ['id' => 'merv-bukhara', 'a' => 'merv', 'b' => 'bukhara', 'land' => 'desert'],
        ['id' => 'kashgar-aksu', 'a' => 'kashgar', 'b' => 'aksu', 'land' => 'desert'],
        ['id' => 'taraz-almaliq', 'a' => 'taraz', 'b' => 'almaliq', 'land' => 'mountains'],
        ['id' => 'samarkand-kashgar', 'a' => 'samarkand', 'b' => 'kashgar', 'land' => 'mountains'],
        ['id' => 'chach-kashgar', 'a' => 'chach', 'b' => 'kashgar', 'land' => 'mountains'],
        ['id' => 'aksu-almaliq', 'a' => 'aksu', 'b' => 'almaliq', 'land' => 'mountains'],
    ];

    /** M4: each beside a land road; free, one team a round. The Sea of Azov, the Volga, and Pegolotti's water way. */
    public const BOATS = [
        ['id' => 'caffa-tana', 'a' => 'caffa', 'b' => 'tana'],
        ['id' => 'astrakhan-saray', 'a' => 'astrakhan', 'b' => 'saray'],
        ['id' => 'saray-saraichuk', 'a' => 'saray', 'b' => 'saraichuk'],
    ];

    /** @return array{id: string, a: string, b: string, land: string}|null */
    public static function road(string $id): ?array
    {
        foreach (self::ROADS as $road) {
            if ($road['id'] === $id) {
                return $road;
            }
        }

        return null;
    }

    /** The land road between two towns, either way round. */
    public static function roadBetween(string $a, string $b): ?array
    {
        return self::between(self::ROADS, $a, $b);
    }

    /** The boat between two towns, either way round. */
    public static function boatBetween(string $a, string $b): ?array
    {
        return self::between(self::BOATS, $a, $b);
    }

    public static function city(string $id): ?array
    {
        foreach (self::CITIES as $city) {
            if ($city['id'] === $id) {
                return $city;
            }
        }

        return null;
    }

    public static function fits(string $animal, string $land): bool
    {
        return in_array($animal, self::LAND[$land] ?? [], true);
    }

    /**
     * Every journey out of a town, by road or by boat.
     *
     * @return list<array{to: string, road: ?string, boat: ?string, land: ?string}>
     */
    public static function edges(string $city): array
    {
        $out = [];
        foreach (self::ROADS as $road) {
            if (in_array($city, [$road['a'], $road['b']], true)) {
                $out[] = ['to' => $road['a'] === $city ? $road['b'] : $road['a'], 'road' => $road['id'], 'boat' => null, 'land' => $road['land']];
            }
        }
        foreach (self::BOATS as $boat) {
            if (in_array($city, [$boat['a'], $boat['b']], true)) {
                $out[] = ['to' => $boat['a'] === $city ? $boat['b'] : $boat['a'], 'road' => null, 'boat' => $boat['id'], 'land' => null];
            }
        }

        return $out;
    }

    /**
     * The fewest journeys from a town to every town (breadth first; the map never changes, so each answer is kept).
     *
     * @return array<string, int>
     */
    public static function distances(string $from): array
    {
        static $memo = [];
        if (isset($memo[$from])) {
            return $memo[$from];
        }
        $dist = [$from => 0];
        $queue = [$from];
        while ($queue !== []) {
            $town = array_shift($queue);
            foreach (self::edges($town) as $edge) {
                if (! isset($dist[$edge['to']])) {
                    $dist[$edge['to']] = $dist[$town] + 1;
                    $queue[] = $edge['to'];
                }
            }
        }

        return $memo[$from] = $dist;
    }

    /** The board as a screen gets it, once (not in every poll). */
    public static function config(): array
    {
        return [
            'cities' => self::CITIES, 'roads' => self::ROADS, 'boats' => self::BOATS, 'land' => self::LAND,
            'animals' => self::ANIMALS, 'cards' => self::CARDS, 'rounds' => self::ROUNDS, 'start' => self::START,
            'seconds' => self::SECONDS, 'amulet_price' => self::AMULET_PRICE,
        ];
    }

    private static function between(array $list, string $a, string $b): ?array
    {
        foreach ($list as $item) {
            if (($item['a'] === $a && $item['b'] === $b) || ($item['a'] === $b && $item['b'] === $a)) {
                return $item;
            }
        }

        return null;
    }
}
```

- [ ] **Step 4: Run it to see it pass**

Run: `php artisan test tests/Unit/Caravan/V3/BoardTest.php`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add app/Services/Caravan/V3/CaravanBoard.php tests/Unit/Caravan/V3/BoardTest.php
git commit -m "feat(caravan): v3 board, 15 towns, 22 roads with their land, 3 boats, market rates"
```

---

### Task 3: Turns, the clock and the draw

**Files:**
- Create: `app/Services/Caravan/V3/CaravanRules.php`
- Create: `app/Services/Caravan/V3/Concerns/LaysAndTravels.php` (only `canTravel` for now)
- Create: `app/Services/Caravan/V3/Concerns/Trades.php` (empty for now)
- Create: `tests/Unit/Caravan/V3/RulesCase.php`
- Test: `tests/Unit/Caravan/V3/TurnsTest.php`

- [ ] **Step 1: Write the shared test set-up**

```php
<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;
use PHPUnit\Framework\TestCase;

/** Shared set-up for the v3 rules: a table at any step, teams placed anywhere, a die that rolls what a test says. */
abstract class RulesCase extends TestCase
{
    protected const NOW = 1_733_200_000;

    /** Rules whose die rolls exactly these numbers, in order; a roll nobody planned fails the test. */
    protected function rules(int ...$rolls): CaravanRules
    {
        return new CaravanRules(function (int $sides) use (&$rolls): int {
            $this->assertNotEmpty($rolls, "An unexpected roll of a {$sides}-sided die.");
            $roll = array_shift($rolls);
            $this->assertLessThanOrEqual($sides, $roll);

            return $roll;
        });
    }

    /** Rules whose die always rolls its top side: the shuffle leaves the stack as STACK lists it, the Amulet card on top. */
    protected function unshuffled(): CaravanRules
    {
        return new CaravanRules(static fn (int $sides): int => $sides);
    }

    /**
     * A table in round 1 at a step (trade unless `$over` says), the first team on turn. `$teams`: flag => overrides
     * of a fresh team in Tana holding 2 camels, 2 horses and 1 donkey. Every team was last seen long ago, so the
     * whole table counts as away and nobody's turn is skipped (TurnsTest tests T5 on its own).
     */
    protected function game(array $teams = ['contarini' => [], 'pisani' => []], array $over = []): array
    {
        $rules = new CaravanRules;
        $list = [];
        foreach ($teams as $flag => $team) {
            $list[] = array_replace($rules->newTeam($flag, 1000), ['hand' => self::hand(camels: 2, horses: 2, donkeys: 1)], $team);
        }
        $flags = array_keys($teams);
        $step = $over['phase'] ?? 'trade';

        return array_replace($rules->newGame(), [
            'phase' => $step, 'round' => 1, 'seats' => $flags, 'start' => $flags[0], 'order' => $flags,
            'turn' => ['flag' => $flags[0], 'index' => 0, 'lap' => 1, 'bought' => false], 'turn_seq' => 1,
            'ends_at' => self::NOW + (CaravanBoard::SECONDS[$step] ?? 0), 'teams' => $list,
        ], $over);
    }

    /** A hand: the named counts, the rest 0. */
    protected static function hand(int $camels = 0, int $horses = 0, int $donkeys = 0, int $guards = 0): array
    {
        return ['camels' => $camels, 'horses' => $horses, 'donkeys' => $donkeys, 'guards' => $guards];
    }

    /** @return array{0: array, 1: array, 2: array} the game, the acting team, the result */
    protected function act(CaravanRules $rules, array $game, string $action, array $input = [], string $flag = 'contarini'): array
    {
        [$game, $result] = $rules->act($game, $flag, $action, $input, self::NOW);

        return [$game, self::team($game, $flag), $result];
    }

    protected static function team(array $game, string $flag): array
    {
        foreach ($game['teams'] as $team) {
            if ($team['flag'] === $flag) {
                return $team;
            }
        }
        throw new \LogicException("No team {$flag}.");
    }

    /** @return list<string> the game's event types, oldest first */
    protected static function types(array $game): array
    {
        return array_column($game['events'], 'type');
    }

    protected static function lastEvent(array $game): array
    {
        return $game['events'][array_key_last($game['events'])];
    }

    protected function assertRefused(string $error, callable $attempt): void
    {
        try {
            $attempt();
        } catch (CaravanRefused $e) {
            $this->assertSame($error, $e->error);
            $this->assertSame(CaravanRefused::MESSAGES[$error], $e->getMessage());

            return;
        }
        $this->fail("The rules should refuse with {$error}.");
    }
}
```

- [ ] **Step 2: Write the failing turn tests**

```php
<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanRules;

/** Spec T2 to T5: seats, the button, the steps, the laps, the clock, a team that is away, the end, joining, reset. */
final class TurnsTest extends RulesCase
{
    private function lobby(string ...$flags): array
    {
        $rules = new CaravanRules;
        $game = $rules->newGame();
        foreach ($flags as $flag) {
            $game = $rules->join($game, $flag, self::NOW);
        }

        return $game;
    }

    public function test_the_start_deals_six_cards_from_the_stack_and_opens_the_first_seats_trade_turn(): void
    {
        $game = $this->unshuffled()->start($this->lobby('contarini', 'pisani'), self::NOW);

        $this->assertSame(['trade', 1, 'contarini', self::NOW + 30, 1], [$game['phase'], $game['round'], $game['turn']['flag'], $game['ends_at'], $game['turn_seq']]);
        // Dealt one at a time from the top of the unshuffled stack: the Amulet card, then guards, then donkeys.
        $this->assertSame(self::hand(donkeys: 1, guards: 4), $game['teams'][0]['hand']);
        $this->assertSame(self::hand(donkeys: 2, guards: 4), $game['teams'][1]['hand']);
        $this->assertSame('contarini', $game['amulet']);
        $this->assertSame(['round', 'amulet'], self::types($game));
        $this->assertSame([null, 'contarini', true], [$game['events'][1]['from'], $game['events'][1]['to'], $game['events'][1]['drawn']]);
        $this->assertSame($this->lobby(), $this->unshuffled()->start($this->lobby(), self::NOW));     // nobody to play
        $this->assertSame($game, $this->unshuffled()->start($game, self::NOW + 5));                    // started once
    }

    public function test_turns_go_clockwise_through_trade_two_lay_laps_and_travel_then_the_button_moves(): void
    {
        $rules = $this->unshuffled();
        $game = $this->game();
        $seen = [];
        for ($k = 0; $k < 8; $k++) {
            $seen[] = "{$game['phase']} {$game['turn']['flag']} {$game['turn']['lap']}";
            [$game] = $this->act($rules, $game, 'done', [], $game['turn']['flag']);
        }

        $this->assertSame([
            'trade contarini 1', 'trade pisani 1',
            'lay contarini 1', 'lay pisani 1', 'lay contarini 2', 'lay pisani 2',
            'travel contarini 1', 'travel pisani 1',
        ], $seen);
        // Round 2: the button on the second seat, so pisani starts, and the unshuffled stack hands it the Amulet card.
        $this->assertSame(['trade', 2, 1, 'pisani', 'pisani', 'pisani'], [$game['phase'], $game['round'], $game['button'], $game['start'], $game['turn']['flag'], $game['amulet']]);
        $this->assertSame([[], []], [$game['roads'], $game['boats']]);
    }

    public function test_the_clock_passes_a_turn_and_the_teachers_next_ends_only_the_turn_it_names(): void
    {
        $rules = new CaravanRules;
        $game = $this->game();

        $this->assertSame($game, $rules->tick($game, self::NOW + 29));
        $game = $rules->tick($game, self::NOW + 30);
        $this->assertSame(['pisani', 2, self::NOW + 60], [$game['turn']['flag'], $game['turn_seq'], $game['ends_at']]);

        $this->assertSame($game, $rules->nextFrom($game, '1', self::NOW + 31));        // a Next for a turn already over
        $game = $rules->nextFrom($game, '2', self::NOW + 31);
        $this->assertSame(['lay', 'contarini', 3, self::NOW + 46], [$game['phase'], $game['turn']['flag'], $game['turn_seq'], $game['ends_at']]);
    }

    public function test_a_team_away_for_thirty_seconds_has_its_turns_passed_while_others_are_here(): void
    {
        $rules = new CaravanRules;
        $here = ['seen_at' => self::NOW];
        $game = $this->game(['contarini' => $here, 'pisani' => ['seen_at' => self::NOW - 31], 'doria' => $here]);

        [$skipped] = $this->act($rules, $game, 'done');
        $this->assertSame('doria', $skipped['turn']['flag']);
        [$back] = $this->act($rules, $rules->seen($game, 'pisani', self::NOW), 'done');
        $this->assertSame('pisani', $back['turn']['flag']);
        [$all] = $this->act($rules, $this->game(['contarini' => [], 'pisani' => [], 'doria' => []]), 'done');
        $this->assertSame('pisani', $all['turn']['flag']);                                 // a whole table away skips nobody
    }

    public function test_only_the_team_on_turn_ends_it(): void
    {
        $rules = new CaravanRules;
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $this->game(), 'done', [], 'pisani'));
        $this->assertRefused('wrong_phase', fn () => $this->act($rules, $this->game(over: ['phase' => 'lobby', 'turn' => null]), 'done'));
        $this->assertRefused('not_joined', fn () => $this->act($rules, $this->game(), 'done', [], 'doria'));
    }

    public function test_the_last_turn_of_round_four_ends_the_game(): void
    {
        $game = $this->game(over: ['phase' => 'travel', 'round' => 4, 'turn' => ['flag' => 'pisani', 'index' => 1, 'lap' => 1, 'bought' => false]]);
        [$game] = $this->act(new CaravanRules, $game, 'done', [], 'pisani');

        $this->assertSame(['finished', null, null], [$game['phase'], $game['turn'], $game['ends_at']]);
        $this->assertRefused('finished', fn () => $this->act(new CaravanRules, $game, 'done'));
    }

    public function test_a_team_joining_a_running_game_sits_last_and_plays_from_the_next_step(): void
    {
        $rules = new CaravanRules;
        // Joined long ago like the others: a joiner seen just now would make the rest count as away (T5).
        $game = $rules->join($this->game(), 'doria', 1000);

        $this->assertSame([['contarini', 'pisani', 'doria'], ['contarini', 'pisani']], [$game['seats'], $game['order']]);
        $this->assertSame(self::hand(), self::team($game, 'doria')['hand']);                // it draws at the next round
        [$game] = $this->act($rules, $game, 'done');
        [$game] = $this->act($rules, $game, 'done', [], 'pisani');
        $this->assertSame(['lay', ['contarini', 'pisani', 'doria']], [$game['phase'], $game['order']]);
    }

    public function test_a_table_holds_five_teams(): void
    {
        $this->assertRefused('game_full', fn () => (new CaravanRules)->join($this->lobby('a', 'b', 'c', 'd', 'e'), 'f', self::NOW));
    }

    public function test_reset_keeps_the_teams_their_names_and_seats_and_clears_the_rest(): void
    {
        $game = $this->game(['contarini' => ['name' => 'Wolves', 'seals' => ['saray']], 'pisani' => []], ['amulet' => 'pisani', 'raiders' => 2, 'event_seq' => 7]);
        $reset = (new CaravanRules)->reset($game);

        $this->assertSame(['lobby', ['contarini', 'pisani'], null, 0, 7], [$reset['phase'], $reset['seats'], $reset['amulet'], $reset['raiders'], $reset['event_seq']]);
        $this->assertSame(['Wolves', [], 'tana'], [$reset['teams'][0]['name'], $reset['teams'][0]['seals'], $reset['teams'][0]['city']]);
    }

    public function test_most_seals_wins_and_on_equal_seals_who_got_there_first(): void
    {
        $rows = (new CaravanRules)->ranking([
            ['flag' => 'a', 'seals' => ['saray'], 'sealed_at' => 5],
            ['flag' => 'b', 'seals' => ['saray', 'caffa'], 'sealed_at' => 9],
            ['flag' => 'c', 'seals' => ['astrakhan'], 'sealed_at' => 3],
            ['flag' => 'd', 'seals' => []],
        ]);

        $this->assertSame([['b', 1], ['c', 2], ['a', 3], ['d', 4]], array_map(fn (array $r): array => [$r['flag'], $r['rank']], $rows));
    }
}
```

- [ ] **Step 3: Run them to see them fail**

Run: `php artisan test tests/Unit/Caravan/V3/TurnsTest.php`
Expected: FAIL, `Class "App\Services\Caravan\V3\CaravanRules" not found`.

- [ ] **Step 4: Write the two traits (only what the turns need yet)**

`app/Services/Caravan/V3/Concerns/LaysAndTravels.php`:

```php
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
```

`app/Services/Caravan/V3/Concerns/Trades.php`:

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Concerns;

/** CaravanRules' trade step (spec R4 to R6). */
trait Trades {}
```

- [ ] **Step 5: Write the rules**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3;

use App\Services\Caravan\CaravanNames;
use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\Concerns\LaysAndTravels;
use App\Services\Caravan\V3\Concerns\Trades;
use InvalidArgumentException;

/**
 * The caravan game's rules, v3 (docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md), for
 * one table, as pure functions on its state array: no database, no clock (`$now` comes in, unix seconds), every
 * chance through the injected die. A tap becomes act(), which returns the changed state or throws CaravanRefused.
 * PHP arrays are values, so every function returns a changed copy and a refusal changes nothing.
 *
 * Four rounds of draw, trade, lay and travel, the teams taking turns clockwise from the round's starting team.
 * This file: joining, the turns and the clock, the draw, the Amulet changing hands. Lay and travel:
 * Concerns\LaysAndTravels. Offers, the market and buying the Amulet: Concerns\Trades.
 */
final class CaravanRules
{
    use LaysAndTravels;
    use Trades;

    private const EVENTS_KEPT = 30;

    /** @var callable(int): int */
    private $roll;

    /** @param  (callable(int): int)|null  $roll  a die with that many sides, 1..n */
    public function __construct(?callable $roll = null)
    {
        $this->roll = $roll ?? static fn (int $sides): int => random_int(1, $sides);
    }

    public function newGame(): array
    {
        return [
            'phase' => 'lobby', 'round' => 0, 'ends_at' => null,
            'seats' => [], 'button' => 0, 'start' => null, 'order' => [], 'turn' => null, 'turn_seq' => 0,
            'amulet' => null, 'roads' => [], 'boats' => [], 'raiders' => 0, 'offer' => null, 'offer_seq' => 0,
            'teams' => [], 'events' => [], 'event_seq' => 0,
        ];
    }

    public function newTeam(string $flag, int $now, ?string $name = null): array
    {
        return [
            'flag' => $flag, 'name' => $name, 'joined_at' => $now, 'seen_at' => $now, 'epoch' => 0, 'released' => false,
            'city' => CaravanBoard::START, 'hand' => self::emptyHand(), 'seals' => [],
        ];
    }

    /** @return array<string, int> */
    public static function emptyHand(): array
    {
        return array_fill_keys(CaravanBoard::CARDS, 0);
    }

    /**
     * A device picks its flag (as v2): fixed once taken, at most MAX_TEAMS, not after the end; a flag the teacher
     * released goes to the first device that joins it. A new team takes the next seat; joining a running game, it
     * plays from the next step and draws at the next round.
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
        $name = CaravanNames::clean($name);
        if ($name !== null && CaravanNames::taken($game['teams'], $name, $flag)) {
            throw new CaravanRefused('name_taken');
        }
        $game['teams'][] = $this->newTeam($flag, $now, $name);
        $game['seats'][] = $flag;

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
     * A team's tap. Returns the new game and what the device shows of it (a journey's seal and roll).
     *
     * @return array{0: array, 1: array}
     */
    public function act(array $game, string $flag, string $action, array $input, int $now): array
    {
        $i = $this->find($game, $flag) ?? throw new CaravanRefused('not_joined');
        if ($game['phase'] === 'finished') {
            throw new CaravanRefused('finished');
        }

        return match ($action) {
            'done' => [$this->done($game, $i, $now), []],
            'lay' => [$this->lay($game, $i, (string) ($input['road'] ?? ''), (string) ($input['animal'] ?? ''), $now), []],
            'move' => $this->move($game, $i, (string) ($input['city'] ?? ''), ($input['by'] ?? 'road') === 'boat', $now),
            'offer' => [$this->offer($game, $i, self::cards($input['give'] ?? []), self::cards($input['want'] ?? [])), []],
            'respond' => [$this->respond($game, $i, (int) ($input['offer'] ?? 0), (string) ($input['answer'] ?? ''), self::cards($input['give'] ?? []), self::cards($input['want'] ?? [])), []],
            'confirm' => [$this->confirm($game, $i, (string) ($input['with'] ?? '')), []],
            'market' => [$this->market($game, $i, self::cards($input['give'] ?? []), self::cards($input['take'] ?? [])), []],
            'amulet' => [$this->buyAmulet($game, $i, self::cards($input['pay'] ?? [])), []],
            default => throw new InvalidArgumentException("No caravan action '{$action}'."),
        };
    }

    // The clock and the teacher.

    /** Round 1 begins (it needs a team). */
    public function start(array $game, int $now): array
    {
        return $game['phase'] === 'lobby' && $game['teams'] !== [] ? $this->beginRound($game, 1, $now) : $game;
    }

    /** Whether the turn is past its time (T4). */
    public function due(array $game, int $now): bool
    {
        return in_array($game['phase'], CaravanBoard::STEPS, true) && $game['ends_at'] !== null && $now >= $game['ends_at'];
    }

    /** A turn past its time is passed; every read and write runs this first. */
    public function tick(array $game, int $now): array
    {
        return $this->due($game, $now) ? $this->endTurn($game, $now) : $game;
    }

    /** The teacher's Next ends the turn it names (`turn_seq`): a Next sent as the clock ran out ends one turn, not two. */
    public function nextFrom(array $game, string $from, int $now): array
    {
        return in_array($game['phase'], CaravanBoard::STEPS, true) && $from === (string) $game['turn_seq']
            ? $this->endTurn($game, $now)
            : $game;
    }

    /** The teacher lets a team join again on another tablet (as v2): a new epoch, the flag free for the next join. */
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

    public function finish(array $game): array
    {
        return ['phase' => 'finished', 'ends_at' => null, 'turn' => null, 'offer' => null] + $game;
    }

    /** The same match again: flags, names and seats kept, everyone back in Tana in the lobby; event ids keep counting. */
    public function reset(array $game): array
    {
        $teams = array_map(
            fn (array $t): array => ['seen_at' => $t['seen_at']] + $this->newTeam($t['flag'], $t['joined_at'], $t['name']),
            $game['teams'],
        );

        return ['teams' => $teams, 'seats' => array_column($teams, 'flag'), 'event_seq' => $game['event_seq']] + $this->newGame();
    }

    /**
     * Most seals first; on equal seals, the team that reached that number first (its `sealed_at`). Only teams with
     * no seal share a place.
     *
     * @return list<array{flag: string, seals: int, rank: int}>
     */
    public function ranking(array $teams): array
    {
        $rows = array_map(fn (array $t): array => [
            'flag' => $t['flag'],
            'seals' => count($t['seals'] ?? []),
            'at' => $t['sealed_at'] ?? PHP_INT_MAX,
        ], array_values($teams));
        usort($rows, fn (array $a, array $b): int => [$b['seals'], $a['at']] <=> [$a['seals'], $b['at']]);

        $out = [];
        foreach ($rows as $i => $row) {
            $tied = $i > 0 && [$rows[$i - 1]['seals'], $rows[$i - 1]['at']] === [$row['seals'], $row['at']];
            $out[] = ['flag' => $row['flag'], 'seals' => $row['seals'], 'rank' => $tied ? $out[$i - 1]['rank'] : $i + 1];
        }

        return $out;
    }

    // The turns.

    /** The team ends its own turn: Pass in lay, Done in trade and travel. */
    private function done(array $game, int $i, int $now): array
    {
        if (! in_array($game['phase'], CaravanBoard::STEPS, true)) {
            throw new CaravanRefused('wrong_phase');
        }
        $this->mustBeTurn($game, $i, $game['phase']);

        return $this->endTurn($game, $now);
    }

    private function mustBeTurn(array $game, int $i, string $step): void
    {
        if ($game['phase'] !== $step) {
            throw new CaravanRefused('wrong_phase');
        }
        if (($game['turn']['flag'] ?? null) !== $game['teams'][$i]['flag']) {
            throw new CaravanRefused('not_your_turn');
        }
    }

    /** T3: roads, boats and the offer cleared, a fresh draw, then the trade step from the starting team. */
    private function beginRound(array $game, int $round, int $now): array
    {
        $start = $this->starter($game);
        $game = ['round' => $round, 'start' => $start, 'roads' => [], 'boats' => [], 'offer' => null] + $game;
        $game = $this->deal($this->event($game, 'round', ['round' => $round]), $start);

        return $this->beginStep($game, 'trade', $start, $now);
    }

    /** T2: the Amulet holder, else the seat the button is on (it moves one seat each round, like poker's dealer). */
    private function starter(array $game): string
    {
        return $game['amulet'] ?? $game['seats'][$game['button'] % count($game['seats'])];
    }

    /** @return list<string> the seats clockwise, `$first` first */
    private function clockwise(array $seats, string $first): array
    {
        $at = (int) array_search($first, $seats, true);

        return [...array_slice($seats, $at), ...array_slice($seats, 0, $at)];
    }

    private function beginStep(array $game, string $step, string $first, int $now): array
    {
        return $this->beginTurn(['phase' => $step, 'order' => $this->clockwise($game['seats'], $first)] + $game, 0, 1, $now);
    }

    /**
     * The turn at `order[$index]` in lap `$lap`, passing a team that is away (T5) and, in travel, a team with no
     * journey it can pay for. Past the end of the order: the next lap, the next step or the next round.
     */
    private function beginTurn(array $game, int $index, int $lap, int $now): array
    {
        for ($n = count($game['order']); $index < $n; $index++) {
            if ($this->plays($game, $game['order'][$index], $now)) {
                return [
                    'turn' => ['flag' => $game['order'][$index], 'index' => $index, 'lap' => $lap, 'bought' => false],
                    'turn_seq' => $game['turn_seq'] + 1,
                    'ends_at' => $now + CaravanBoard::SECONDS[$game['phase']],
                    'offer' => null,
                ] + $game;
            }
        }

        return $this->afterLap($game, $lap, $now);
    }

    private function plays(array $game, string $flag, int $now): bool
    {
        $team = $game['teams'][$this->find($game, $flag)];
        if ($game['phase'] === 'travel' && ! $this->canTravel($game, $team)) {
            return false;
        }
        if (! $this->away($team, $now)) {
            return true;
        }
        // A whole table away (a test, a wifi drop) skips nobody: the clock runs the turns.
        foreach ($game['teams'] as $other) {
            if (! $this->away($other, $now)) {
                return false;
            }
        }

        return true;
    }

    private function away(array $team, int $now): bool
    {
        return ($team['released'] ?? false) || $team['seen_at'] < $now - CaravanBoard::AWAY_SECONDS;
    }

    /** Every seat had its turn: lay goes round again (LAY_LAPS), else the next step; travel from the Amulet holder. */
    private function afterLap(array $game, int $lap, int $now): array
    {
        return match ($game['phase']) {
            'trade' => $this->beginStep($game, 'lay', $game['start'], $now),
            'lay' => $lap < CaravanBoard::LAY_LAPS
                ? $this->beginTurn($game, 0, $lap + 1, $now)
                : $this->beginStep($game, 'travel', $game['amulet'] ?? $game['start'], $now),
            'travel' => $this->endRound($game, $now),
        };
    }

    private function endRound(array $game, int $now): array
    {
        if ($game['round'] >= CaravanBoard::ROUNDS) {
            return $this->finish($game);
        }
        $game['button'] = ($game['button'] + 1) % count($game['seats']);

        return $this->beginRound($game, $game['round'] + 1, $now);
    }

    /** The turn is over (Done, a lay, the clock, the teacher, no journey left): the next one. */
    private function endTurn(array $game, int $now): array
    {
        return $this->beginTurn($game, $game['turn']['index'] + 1, $game['turn']['lap'], $now);
    }

    /**
     * T3 draw: a fresh STACK shuffled with the die (Fisher-Yates), every hand emptied (unused cards are gone), then
     * HAND cards each, one at a time round the table from the starting team. The Amulet card counts as one of the
     * six: its team takes the Amulet at once.
     */
    private function deal(array $game, string $first): array
    {
        $stack = [];
        foreach (CaravanBoard::STACK as $kind => $n) {
            array_push($stack, ...array_fill(0, $n, $kind));
        }
        for ($k = count($stack) - 1; $k > 0; $k--) {
            $j = ($this->roll)($k + 1) - 1;
            [$stack[$k], $stack[$j]] = [$stack[$j], $stack[$k]];
        }
        $game['teams'] = array_map(fn (array $t): array => ['hand' => self::emptyHand()] + $t, $game['teams']);
        $order = $this->clockwise($game['seats'], $first);
        for ($c = 0; $c < CaravanBoard::HAND; $c++) {
            foreach ($order as $flag) {
                $card = array_pop($stack);
                if ($card === 'amulet') {
                    $game = $this->takeAmulet($game, $flag, true);
                } else {
                    $game['teams'][$this->find($game, $flag)]['hand'][$card]++;
                }
            }
        }

        return $game;
    }

    /** The Amulet goes to `$flag`, drawn or bought; the event says so (also when its holder draws the card again). */
    private function takeAmulet(array $game, string $flag, bool $drawn): array
    {
        $from = $game['amulet'];
        $game['amulet'] = $flag;

        return $this->event($game, 'amulet', ['from' => $from, 'to' => $flag, 'drawn' => $drawn]);
    }

    /** Cards from a request: kind => count above 0. Unknown kinds stay, so the rules refuse them by name. */
    private static function cards(mixed $raw): array
    {
        $out = [];
        foreach (is_array($raw) ? $raw : [] as $kind => $n) {
            if (is_string($kind) && is_numeric($n) && (int) $n > 0) {
                $out[$kind] = (int) $n;
            }
        }

        return $out;
    }

    /** Events carry an `id` from the game's counter: screens tell them apart by it. */
    private function event(array $game, string $type, array $extra): array
    {
        $game['event_seq']++;
        $game['events'] = array_slice([...$game['events'], ['id' => $game['event_seq'], 'type' => $type] + $extra], -self::EVENTS_KEPT);

        return $game;
    }
}
```

- [ ] **Step 6: Run the turn tests**

Run: `php artisan test tests/Unit/Caravan/V3/TurnsTest.php`
Expected: PASS, 10 tests.

- [ ] **Step 7: Commit**

```bash
git add app/Services/Caravan/V3/CaravanRules.php app/Services/Caravan/V3/Concerns/LaysAndTravels.php app/Services/Caravan/V3/Concerns/Trades.php tests/Unit/Caravan/V3/RulesCase.php tests/Unit/Caravan/V3/TurnsTest.php
git commit -m "feat(caravan): v3 turns, clockwise from the button or the Amulet, the clock and the draw"
```

---

### Task 4: Lay, travel, boats, the die and raids

**Files:**
- Modify: `app/Services/Caravan/V3/Concerns/LaysAndTravels.php`
- Test: `tests/Unit/Caravan/V3/LayAndTravelTest.php`

- [ ] **Step 1: Write the failing tests**

```php
<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanRules;

/** Spec T3 lay, R1 to R3: laying on the right land, journeys by road and by boat, seals, the die, the raid. */
final class LayAndTravelTest extends RulesCase
{
    private const HORSES_TO_SARAY = ['tana-saray' => ['animal' => 'horses', 'flag' => 'pisani']];

    public function test_a_lay_puts_an_animal_that_suits_the_land_on_a_free_road_and_passes_the_turn(): void
    {
        [$game, $team] = $this->act(new CaravanRules, $this->game(over: ['phase' => 'lay']), 'lay', ['road' => 'tana-saray', 'animal' => 'horses']);

        $this->assertSame(['tana-saray' => ['animal' => 'horses', 'flag' => 'contarini']], $game['roads']);
        $this->assertSame(['lay', 'pisani'], [$game['phase'], $game['turn']['flag']]);
        $this->assertSame(self::hand(camels: 2, horses: 2, donkeys: 1), $team['hand']);          // no card spent
    }

    public function test_a_lay_is_refused_off_turn_off_step_off_the_map_or_on_the_wrong_land(): void
    {
        $rules = new CaravanRules;
        $lay = $this->game(over: ['phase' => 'lay', 'roads' => ['tana-saray' => ['animal' => 'camels', 'flag' => 'pisani']]]);
        $try = fn (array $input, string $flag = 'contarini', ?array $game = null): \Closure => fn () => $this->act($rules, $game ?? $lay, 'lay', $input, $flag);

        $this->assertRefused('not_your_turn', $try(['road' => 'tana-astrakhan', 'animal' => 'horses'], 'pisani'));
        $this->assertRefused('wrong_phase', $try(['road' => 'tana-astrakhan', 'animal' => 'horses'], 'contarini', $this->game()));
        $this->assertRefused('no_road', $try(['road' => 'tana-kashgar', 'animal' => 'horses']));
        $this->assertRefused('bad_animal', $try(['road' => 'tana-astrakhan', 'animal' => 'guards']));
        $this->assertRefused('road_taken', $try(['road' => 'tana-saray', 'animal' => 'horses']));
        $this->assertRefused('wrong_land', $try(['road' => 'saraichuk-urgench', 'animal' => 'horses']));   // desert: camels only
        $this->assertRefused('wrong_land', $try(['road' => 'taraz-almaliq', 'animal' => 'camels']));       // mountains: donkeys only
    }

    public function test_a_land_journey_pays_one_card_rolls_the_die_and_gives_a_new_towns_seal(): void
    {
        $game = $this->game(over: ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAY]);
        [$game, $team, $result] = $this->act($this->rules(3), $game, 'move', ['city' => 'saray']);

        $this->assertSame(['saray', ['saray'], 1], [$team['city'], $team['seals'], $team['hand']['horses']]);
        $this->assertSame(['seal' => 'saray', 'roll' => 3], $result);
        $this->assertSame(['seal', 'roll'], self::types($game));
        $this->assertSame([0, 'contarini'], [$game['raiders'], $game['turn']['flag']]);   // a horse left for the road back
    }

    public function test_a_journey_is_refused_without_a_road_an_animal_or_its_card(): void
    {
        $rules = $this->rules();
        $donkeys = ['tana-saray' => ['animal' => 'donkeys', 'flag' => 'pisani']];
        $travel = $this->game(over: ['phase' => 'travel', 'roads' => $donkeys]);
        $poor = $this->game(['contarini' => ['hand' => self::hand(camels: 1)], 'pisani' => []], ['phase' => 'travel', 'roads' => $donkeys]);

        $this->assertRefused('no_road', fn () => $this->act($rules, $travel, 'move', ['city' => 'kashgar']));
        $this->assertRefused('no_road', fn () => $this->act($rules, $travel, 'move', ['city' => 'astrakhan', 'by' => 'boat']));
        $this->assertRefused('no_animal', fn () => $this->act($rules, $travel, 'move', ['city' => 'astrakhan']));
        $this->assertRefused('no_card', fn () => $this->act($rules, $poor, 'move', ['city' => 'saray']));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $travel, 'move', ['city' => 'saray'], 'pisani'));
        $this->assertRefused('wrong_phase', fn () => $this->act($rules, $this->game(), 'move', ['city' => 'saray']));
    }

    public function test_a_boat_is_free_rolls_no_die_and_carries_one_team_a_round(): void
    {
        $rules = $this->rules();                                   // no roll may happen
        $game = $this->game(over: ['phase' => 'travel', 'roads' => ['tana-astrakhan' => ['animal' => 'horses', 'flag' => 'pisani']]]);
        [$game, $team, $result] = $this->act($rules, $game, 'move', ['city' => 'caffa', 'by' => 'boat']);

        $this->assertSame(['caffa', ['caffa'], self::hand(camels: 2, horses: 2, donkeys: 1)], [$team['city'], $team['seals'], $team['hand']]);
        $this->assertSame(['seal' => 'caffa', 'roll' => null], $result);
        $this->assertSame(['caffa-tana' => 'contarini'], $game['boats']);
        // In Caffa with no animal on its road and the boat gone, no journey is left: the turn passes by itself.
        $this->assertSame('pisani', $game['turn']['flag']);
        $this->assertRefused('boat_gone', fn () => $this->act($rules, $game, 'move', ['city' => 'caffa', 'by' => 'boat'], 'pisani'));
    }

    public function test_tana_gives_no_seal_and_a_town_seals_once(): void
    {
        $game = $this->game(['contarini' => ['city' => 'saray', 'seals' => ['saray']], 'pisani' => []], ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAY]);
        [$game, $team, $result] = $this->act($this->rules(2), $game, 'move', ['city' => 'tana']);
        $this->assertSame([null, ['saray']], [$result['seal'], $team['seals']]);

        [, $team, $result] = $this->act($this->rules(2), $game, 'move', ['city' => 'saray']);
        $this->assertSame([null, ['saray']], [$result['seal'], $team['seals']]);
    }

    public function test_a_six_brings_the_raiders_one_step_closer(): void
    {
        [$game] = $this->act($this->rules(6), $this->game(over: ['phase' => 'travel', 'roads' => self::HORSES_TO_SARAY]), 'move', ['city' => 'saray']);

        $this->assertSame([1, ['seal', 'roll', 'raiders']], [$game['raiders'], self::types($game)]);
        $this->assertSame(1, self::lastEvent($game)['step']);
    }

    public function test_the_third_six_raids_every_team_a_guard_keeps_safe_and_horses_lose_less(): void
    {
        $game = $this->game([
            'contarini' => ['hand' => self::hand(camels: 2, horses: 2)],
            'pisani' => ['hand' => self::hand(camels: 3, guards: 1)],
            'doria' => ['hand' => self::hand(camels: 2, donkeys: 1)],
        ], ['phase' => 'travel', 'raiders' => 2, 'roads' => self::HORSES_TO_SARAY]);

        // The 6, then each lost card picked at random (a 1: the first card in the hand).
        [$game] = $this->act($this->rules(6, 1, 1, 1, 1, 1), $game, 'move', ['city' => 'saray']);

        $this->assertSame(self::hand(horses: 1), self::team($game, 'contarini')['hand']);     // paid a horse, then lost 2: it had horses
        $this->assertSame(self::hand(camels: 3), self::team($game, 'pisani')['hand']);        // its guard spent, nothing lost
        $this->assertSame(self::hand(), self::team($game, 'doria')['hand']);                   // 4 to lose, it held 3
        $raid = self::lastEvent($game);
        $this->assertSame(['raid', 'contarini', ['contarini' => 2, 'doria' => 3], ['pisani']], [$raid['type'], $raid['by'], $raid['losses'], $raid['guarded']]);
        $this->assertSame([0, 'contarini'], [$game['raiders'], $game['turn']['flag']]);
    }
}
```

- [ ] **Step 2: Run them to see them fail**

Run: `php artisan test tests/Unit/Caravan/V3/LayAndTravelTest.php`
Expected: FAIL, `Call to undefined method App\Services\Caravan\V3\CaravanRules::lay()`.

- [ ] **Step 3: Write lay and travel into the trait**

Replace `app/Services/Caravan/V3/Concerns/LaysAndTravels.php` with:

```php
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
     * R1 to R3: one journey on the team's travel turn. By land: a road with an animal, one card of it, then the die.
     * By boat: free, no die, and the boat is gone for the round. A new town gives its seal. The turn ends by itself
     * when no journey the team can pay for is left.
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
            $game['boats'][$boat['id']] = $team['flag'];
            $game = $this->event($game, 'boat', ['flag' => $team['flag'], 'boat' => $boat['id']]);
        } else {
            $road = CaravanBoard::roadBetween($team['city'], $city) ?? throw new CaravanRefused('no_road');
            $animal = $game['roads'][$road['id']]['animal'] ?? throw new CaravanRefused('no_animal');
            if ($team['hand'][$animal] < 1) {
                throw new CaravanRefused('no_card');
            }
            $game['teams'][$i]['hand'][$animal]--;
        }
        $game['teams'][$i]['city'] = $city;
        [$game, $seal] = $this->seal($game, $i, $city);
        $roll = null;
        if (! $byBoat) {
            [$game, $roll] = $this->rollDie($game, $team['flag']);
        }
        if (! $this->canTravel($game, $game['teams'][$i])) {
            $game = $this->endTurn($game, $now);
        }

        return [$game, ['seal' => $seal, 'roll' => $roll]];
    }

    /** A town reached for the first time gives its seal; Tana gives none. @return array{0: array, 1: ?string} */
    private function seal(array $game, int $i, string $city): array
    {
        $team = $game['teams'][$i];
        if ($city === CaravanBoard::START || in_array($city, $team['seals'], true)) {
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

    /** R3: every team at once. A guard is spent and keeps its team safe; else horses lose fewer cards; picked at random. */
    private function raid(array $game, string $by): array
    {
        $losses = [];
        $guarded = [];
        foreach ($game['teams'] as $i => $team) {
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
```

- [ ] **Step 4: Run lay, travel and the turns**

Run: `php artisan test tests/Unit/Caravan/V3`
Expected: PASS (Board, Turns, LayAndTravel).

- [ ] **Step 5: Commit**

```bash
git add app/Services/Caravan/V3/Concerns/LaysAndTravels.php tests/Unit/Caravan/V3/LayAndTravelTest.php
git commit -m "feat(caravan): v3 lay on the right land, journeys by road and boat, the die and the raid"
```

---

### Task 5: Trade, market and the Amulet

**Files:**
- Modify: `app/Services/Caravan/V3/Concerns/Trades.php`
- Test: `tests/Unit/Caravan/V3/TradeTest.php`

- [ ] **Step 1: Write the failing tests**

```php
<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanRules;

/** Spec R4 to R6: Catan trading (the team on turn with the whole table), the market, the Amulet. */
final class TradeTest extends RulesCase
{
    /** Contarini on turn (2 camels, 2 horses, 1 donkey); pisani holds a camel and a guard; doria two donkeys. */
    private function table(array $over = []): array
    {
        return $this->game([
            'contarini' => [],
            'pisani' => ['hand' => self::hand(camels: 1, guards: 1)],
            'doria' => ['hand' => self::hand(donkeys: 2)],
        ], $over);
    }

    public function test_the_team_on_turn_offers_to_the_table_and_trades_with_a_team_that_accepted(): void
    {
        $rules = new CaravanRules;
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        $this->assertSame(['id' => 1, 'from' => 'contarini', 'give' => ['camels' => 1], 'want' => ['guards' => 1], 'answers' => []], $game['offer']);

        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'decline'], 'doria');
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani');
        [$game, $team] = $this->act($rules, $game, 'confirm', ['with' => 'pisani']);

        $this->assertSame(self::hand(camels: 1, horses: 2, donkeys: 1, guards: 1), $team['hand']);
        $this->assertSame(self::hand(camels: 2), self::team($game, 'pisani')['hand']);
        $this->assertNull($game['offer']);
        $trade = self::lastEvent($game);
        $this->assertSame(['trade', 'contarini', 'pisani', ['camels' => 1], ['guards' => 1]], [$trade['type'], $trade['from'], $trade['to'], $trade['gave'], $trade['got']]);
        $this->assertSame(['trade', 'contarini'], [$game['phase'], $game['turn']['flag']]);   // trading does not end the turn
    }

    public function test_a_counter_offer_is_traded_as_the_answering_team_put_it(): void
    {
        $rules = new CaravanRules;
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'counter', 'give' => ['donkeys' => 1], 'want' => ['horses' => 1]], 'doria');
        [$game, $team] = $this->act($rules, $game, 'confirm', ['with' => 'doria']);

        $this->assertSame(self::hand(camels: 2, horses: 1, donkeys: 2), $team['hand']);
        $this->assertSame(self::hand(horses: 1, donkeys: 1), self::team($game, 'doria')['hand']);
    }

    public function test_only_the_team_on_turn_offers_and_confirms_and_the_others_only_answer_its_open_offer(): void
    {
        $rules = new CaravanRules;
        $table = $this->table();
        [$open] = $this->act($rules, $table, 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$declined] = $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'decline'], 'doria');

        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $table, 'offer', ['give' => ['camels' => 1], 'want' => ['donkeys' => 1]], 'pisani'));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $open, 'confirm', ['with' => 'doria'], 'pisani'));
        $this->assertRefused('no_offer', fn () => $this->act($rules, $table, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani'));
        $this->assertRefused('own_offer', fn () => $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'accept']));
        $this->assertRefused('stale_offer', fn () => $this->act($rules, $open, 'respond', ['offer' => 9, 'answer' => 'accept'], 'pisani'));
        $this->assertRefused('bad_answer', fn () => $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'maybe'], 'pisani'));
        $this->assertRefused('no_card', fn () => $this->act($rules, $open, 'respond', ['offer' => 1, 'answer' => 'accept'], 'doria'));
        $this->assertRefused('no_answer', fn () => $this->act($rules, $declined, 'confirm', ['with' => 'doria']));
        $this->assertRefused('wrong_phase', fn () => $this->act($rules, array_replace($open, ['phase' => 'lay']), 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani'));
    }

    public function test_a_yes_is_checked_again_when_the_trade_is_made(): void
    {
        $rules = new CaravanRules;
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 2], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'respond', ['offer' => 1, 'answer' => 'accept'], 'pisani');
        [$game] = $this->act($rules, $game, 'amulet', ['pay' => ['camels' => 2]]);              // the camels went to the lord

        $this->assertRefused('no_card', fn () => $this->act($rules, $game, 'confirm', ['with' => 'pisani']));
    }

    public function test_an_offer_gives_and_wants_cards_of_the_game_and_gives_only_what_the_team_holds(): void
    {
        $rules = new CaravanRules;
        $offer = fn (array $give, array $want): \Closure => fn () => $this->act($rules, $this->table(), 'offer', ['give' => $give, 'want' => $want]);

        $this->assertRefused('empty', $offer([], ['guards' => 1]));
        $this->assertRefused('empty', $offer(['camels' => -2], ['guards' => 1]));                  // a negative count is no card
        $this->assertRefused('empty', $offer(['camels' => 1], []));                                // no gifts
        $this->assertRefused('no_card', $offer(['camels' => 5], ['guards' => 1]));
        $this->assertRefused('bad_card', $offer(['camels' => 1], ['silver' => 1]));
    }

    public function test_the_open_offer_closes_when_the_turn_ends(): void
    {
        $rules = new CaravanRules;
        [$game] = $this->act($rules, $this->table(), 'offer', ['give' => ['camels' => 1], 'want' => ['guards' => 1]]);
        [$game] = $this->act($rules, $game, 'done');

        $this->assertSame([null, 'pisani'], [$game['offer'], $game['turn']['flag']]);
    }

    public function test_the_market_trades_once_a_turn_at_the_towns_rate(): void
    {
        $rules = new CaravanRules;
        $saray = $this->game(['contarini' => ['city' => 'saray'], 'pisani' => []]);
        [$game, $team] = $this->act($rules, $saray, 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['guards' => 1]]);

        $this->assertSame(self::hand(horses: 1, donkeys: 1, guards: 1), $team['hand']);
        $this->assertTrue($game['turn']['bought']);
        $this->assertSame(['market', ['camels' => 2, 'horses' => 1], ['guards' => 1]], [self::lastEvent($game)['type'], self::lastEvent($game)['gave'], self::lastEvent($game)['got']]);
        $this->assertRefused('already_bought', fn () => $this->act($rules, $game, 'market', ['give' => ['horses' => 1, 'donkeys' => 1, 'guards' => 1], 'take' => ['camels' => 1]]));
        $this->assertRefused('no_market', fn () => $this->act($rules, $this->game(), 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['guards' => 1]]));
        $this->assertRefused('bad_rate', fn () => $this->act($rules, $saray, 'market', ['give' => ['camels' => 2], 'take' => ['guards' => 1]]));
        $this->assertRefused('bad_card', fn () => $this->act($rules, $saray, 'market', ['give' => ['camels' => 2, 'horses' => 1], 'take' => ['silver' => 1]]));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $saray, 'market', ['give' => ['camels' => 3], 'take' => ['guards' => 1]], 'pisani'));
    }

    public function test_a_market_far_east_gives_two_cards_for_one(): void
    {
        $kashgar = $this->game(['contarini' => ['city' => 'kashgar'], 'pisani' => []]);
        [, $team] = $this->act(new CaravanRules, $kashgar, 'market', ['give' => ['donkeys' => 1], 'take' => ['guards' => 2]]);

        $this->assertSame(self::hand(camels: 2, horses: 2, guards: 2), $team['hand']);
    }

    public function test_the_amulet_costs_two_cards_in_any_town_and_is_taken_from_its_holder(): void
    {
        $rules = new CaravanRules;
        [$game, $team] = $this->act($rules, $this->table(['amulet' => 'doria']), 'amulet', ['pay' => ['camels' => 1, 'horses' => 1]]);

        $this->assertSame(['contarini', self::hand(camels: 1, horses: 1, donkeys: 1)], [$game['amulet'], $team['hand']]);
        $event = self::lastEvent($game);
        $this->assertSame(['amulet', 'doria', 'contarini', false], [$event['type'], $event['from'], $event['to'], $event['drawn']]);
        $this->assertRefused('already_yours', fn () => $this->act($rules, $game, 'amulet', ['pay' => ['camels' => 1, 'donkeys' => 1]]));
        $this->assertRefused('bad_price', fn () => $this->act($rules, $this->table(), 'amulet', ['pay' => ['camels' => 1]]));
        $this->assertRefused('no_card', fn () => $this->act($rules, $this->table(), 'amulet', ['pay' => ['guards' => 2]]));
        $this->assertRefused('not_your_turn', fn () => $this->act($rules, $this->table(), 'amulet', ['pay' => ['camels' => 1, 'guards' => 1]], 'pisani'));
    }

    public function test_the_amulet_holder_travels_first_and_starts_the_next_round(): void
    {
        $rules = $this->unshuffled();
        $game = $this->game(['contarini' => [], 'pisani' => [], 'doria' => []], [
            'phase' => 'lay', 'amulet' => 'doria', 'roads' => ['tana-saray' => ['animal' => 'horses', 'flag' => 'pisani']],
            'turn' => ['flag' => 'doria', 'index' => 2, 'lap' => 2, 'bought' => false],
        ]);

        [$game] = $this->act($rules, $game, 'done', [], 'doria');
        $this->assertSame(['travel', ['doria', 'contarini', 'pisani']], [$game['phase'], $game['order']]);   // from the Amulet, not the start

        foreach (['doria', 'contarini', 'pisani'] as $flag) {
            [$game] = $this->act($rules, $game, 'done', [], $flag);
        }
        $this->assertSame([2, 1, 'doria', 'doria'], [$game['round'], $game['button'], $game['start'], $game['turn']['flag']]);
    }
}
```

- [ ] **Step 2: Run them to see them fail**

Run: `php artisan test tests/Unit/Caravan/V3/TradeTest.php`
Expected: FAIL, `Call to undefined method App\Services\Caravan\V3\CaravanRules::offer()`.

- [ ] **Step 3: Write the trade step into the trait**

Replace `app/Services/Caravan/V3/Concerns/Trades.php` with:

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Concerns;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanBoard;

/**
 * CaravanRules' trade step (spec R4 to R6). Catan trading: only the team on turn offers, to the whole table; the
 * others accept, decline or counter; the team on turn picks one answer. Teams not on turn never trade with each
 * other: no action lets them. Cards are kind => count.
 */
trait Trades
{
    /** R4: a new offer replaces the open one; it must give and want something, and give only cards the team holds. */
    private function offer(array $game, int $i, array $give, array $want): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        if ($give === [] || $want === []) {
            throw new CaravanRefused('empty');
        }
        $this->mustHold($game['teams'][$i]['hand'], $give);
        $this->mustBeCards($want);
        $game['offer_seq']++;
        $game['offer'] = ['id' => $game['offer_seq'], 'from' => $game['teams'][$i]['flag'], 'give' => $give, 'want' => $want, 'answers' => []];

        return $game;
    }

    /** R4: another team answers the open offer: accept (it must hold what is wanted), decline, or counter (its own give and want). */
    private function respond(array $game, int $i, int $offerId, string $answer, array $give, array $want): array
    {
        if ($game['phase'] !== 'trade') {
            throw new CaravanRefused('wrong_phase');
        }
        $offer = $game['offer'] ?? throw new CaravanRefused('no_offer');
        $flag = $game['teams'][$i]['flag'];
        if ($offer['from'] === $flag) {
            throw new CaravanRefused('own_offer');
        }
        if ($offer['id'] !== $offerId) {
            throw new CaravanRefused('stale_offer');
        }
        if (! in_array($answer, ['accept', 'decline', 'counter'], true)) {
            throw new CaravanRefused('bad_answer');
        }
        if ($answer === 'accept') {
            $this->mustHold($game['teams'][$i]['hand'], $offer['want']);
        }
        if ($answer === 'counter') {
            if ($give === [] || $want === []) {
                throw new CaravanRefused('empty');
            }
            $this->mustHold($game['teams'][$i]['hand'], $give);
            $this->mustBeCards($want);
        }
        $game['offer']['answers'][$flag] = $answer === 'counter' ? ['answer' => 'counter', 'give' => $give, 'want' => $want] : ['answer' => $answer];

        return $game;
    }

    /** R4: the team on turn trades with one team that accepted or countered; both must still hold their cards. */
    private function confirm(array $game, int $i, string $with): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $offer = $game['offer'] ?? throw new CaravanRefused('no_offer');
        $reply = $offer['answers'][$with] ?? ['answer' => 'none'];
        $j = $this->find($game, $with);
        if ($j === null || ! in_array($reply['answer'], ['accept', 'counter'], true)) {
            throw new CaravanRefused('no_answer');
        }
        // What the team on turn gives and gets: its own offer, or the counter seen from its side.
        [$gives, $gets] = $reply['answer'] === 'accept' ? [$offer['give'], $offer['want']] : [$reply['want'], $reply['give']];
        $this->mustHold($game['teams'][$i]['hand'], $gives);
        $this->mustHold($game['teams'][$j]['hand'], $gets);
        $game['teams'][$i]['hand'] = self::plus(self::minus($game['teams'][$i]['hand'], $gives), $gets);
        $game['teams'][$j]['hand'] = self::plus(self::minus($game['teams'][$j]['hand'], $gets), $gives);
        $game['offer'] = null;

        return $this->event($game, 'trade', ['from' => $game['teams'][$i]['flag'], 'to' => $with, 'gave' => $gives, 'got' => $gets]);
    }

    /** R5: once a trade turn, at the market of the team's town: exactly the town's rate, any kinds. */
    private function market(array $game, int $i, array $give, array $take): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $rate = CaravanBoard::city($game['teams'][$i]['city'])['rate'] ?? null;
        if ($rate === null) {
            throw new CaravanRefused('no_market');
        }
        if ($game['turn']['bought']) {
            throw new CaravanRefused('already_bought');
        }
        if (array_sum($give) !== $rate[0] || array_sum($take) !== $rate[1]) {
            throw new CaravanRefused('bad_rate');
        }
        $this->mustHold($game['teams'][$i]['hand'], $give);
        $this->mustBeCards($take);
        $game['teams'][$i]['hand'] = self::plus(self::minus($game['teams'][$i]['hand'], $give), $take);
        $game['turn']['bought'] = true;

        return $this->event($game, 'market', ['flag' => $game['teams'][$i]['flag'], 'gave' => $give, 'got' => $take]);
    }

    /** R6: AMULET_PRICE cards of the team's choice, a gift to the lord, in any town; the Amulet is its own from now. */
    private function buyAmulet(array $game, int $i, array $pay): array
    {
        $this->mustBeTurn($game, $i, 'trade');
        $flag = $game['teams'][$i]['flag'];
        if ($game['amulet'] === $flag) {
            throw new CaravanRefused('already_yours');
        }
        if (array_sum($pay) !== CaravanBoard::AMULET_PRICE) {
            throw new CaravanRefused('bad_price');
        }
        $this->mustHold($game['teams'][$i]['hand'], $pay);
        $game['teams'][$i]['hand'] = self::minus($game['teams'][$i]['hand'], $pay);

        return $this->takeAmulet($game, $flag, false);
    }

    /** Cards a team gives: cards of the game, and in its hand. */
    private function mustHold(array $hand, array $cards): void
    {
        $this->mustBeCards($cards);
        foreach ($cards as $kind => $n) {
            if ($hand[$kind] < $n) {
                throw new CaravanRefused('no_card');
            }
        }
    }

    private function mustBeCards(array $cards): void
    {
        foreach (array_keys($cards) as $kind) {
            if (! in_array($kind, CaravanBoard::CARDS, true)) {
                throw new CaravanRefused('bad_card');
            }
        }
    }

    private static function plus(array $hand, array $cards): array
    {
        foreach ($cards as $kind => $n) {
            $hand[$kind] += $n;
        }

        return $hand;
    }

    private static function minus(array $hand, array $cards): array
    {
        foreach ($cards as $kind => $n) {
            $hand[$kind] -= $n;
        }

        return $hand;
    }
}
```

- [ ] **Step 4: Run every v3 rules test**

Run: `php artisan test tests/Unit/Caravan/V3`
Expected: PASS (Board 5, Turns 10, LayAndTravel 8, Trade 10).

- [ ] **Step 5: Commit**

```bash
git add app/Services/Caravan/V3/Concerns/Trades.php tests/Unit/Caravan/V3/TradeTest.php
git commit -m "feat(caravan): v3 Catan trading, the market at the town's rate, buying the Amulet"
```

---

### Task 6: What must always be true (invariants and the card ledger)

**Files:**
- Create: `app/Services/Caravan/V3/Sim/CaravanInvariants.php`
- Create: `app/Services/Caravan/V3/Sim/CaravanLedger.php`

They are tested through the simulator in Task 8 (a broken rule there names the invariant). This step only adds the code.

- [ ] **Step 1: Write the invariants**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;

/** What must be true of every v3 table state, whatever the teams do. Each line found is a broken rule. */
final class CaravanInvariants
{
    /** @return list<string> */
    public static function check(array $game): array
    {
        $bad = [];
        $flags = array_column($game['teams'], 'flag');
        $towns = array_column(CaravanBoard::CITIES, 'id');
        if (! in_array($game['phase'], ['lobby', ...CaravanBoard::STEPS, 'finished'], true)) {
            $bad[] = "phase {$game['phase']}";
        }
        if ($game['round'] < 0 || $game['round'] > CaravanBoard::ROUNDS) {
            $bad[] = "round {$game['round']}";
        }
        if ($game['seats'] !== $flags) {
            $bad[] = 'seats are not the teams in join order';
        }
        foreach ($game['teams'] as $team) {
            $bad = [...$bad, ...self::team($team, $towns)];
        }
        if ($game['amulet'] !== null && ! in_array($game['amulet'], $flags, true)) {
            $bad[] = "the Amulet is with {$game['amulet']}";
        }
        foreach ($game['roads'] as $id => $laid) {
            $road = CaravanBoard::road((string) $id);
            if ($road === null || ! CaravanBoard::fits($laid['animal'], $road['land'])) {
                $bad[] = "{$laid['animal']} laid on {$id}";
            }
        }
        if (count($game['roads']) > CaravanBoard::LAY_LAPS * count($flags)) {
            $bad[] = count($game['roads']).' animals laid in one round';
        }
        foreach ($game['boats'] as $id => $flag) {
            if (! in_array($flag, $flags, true) || ! in_array($id, array_column(CaravanBoard::BOATS, 'id'), true)) {
                $bad[] = "boat {$id} taken by {$flag}";
            }
        }
        if ($game['raiders'] < 0 || $game['raiders'] >= CaravanBoard::RAIDER_STEPS) {
            $bad[] = "raiders at {$game['raiders']}";
        }
        $playing = in_array($game['phase'], CaravanBoard::STEPS, true);
        if ($playing && ! in_array($game['turn']['flag'] ?? null, $flags, true)) {
            $bad[] = 'nobody on turn';
        }
        if (! $playing && $game['turn'] !== null) {
            $bad[] = 'a turn outside the steps';
        }
        if ($game['offer'] !== null && ($game['phase'] !== 'trade' || $game['offer']['from'] !== ($game['turn']['flag'] ?? null))) {
            $bad[] = 'an open offer from a team not on turn';
        }
        $ids = array_column($game['events'], 'id');
        $sorted = $ids;
        sort($sorted);
        if ($ids !== $sorted || count($ids) !== count(array_unique($ids))) {
            $bad[] = 'events out of order';
        }

        return $bad;
    }

    /** @return list<string> */
    private static function team(array $team, array $towns): array
    {
        $bad = [];
        if (array_keys($team['hand']) !== CaravanBoard::CARDS) {
            $bad[] = "{$team['flag']} holds kinds ".implode(',', array_keys($team['hand']));
        }
        foreach ($team['hand'] as $kind => $n) {
            if (! is_int($n) || $n < 0) {
                $bad[] = "{$team['flag']} holds {$n} {$kind}";
            }
        }
        if (! in_array($team['city'], $towns, true)) {
            $bad[] = "{$team['flag']} stands in {$team['city']}";
        }
        if (count($team['seals']) !== count(array_unique($team['seals']))) {
            $bad[] = "{$team['flag']} has a seal twice";
        }
        foreach ($team['seals'] as $seal) {
            if ($seal === CaravanBoard::START || ! in_array($seal, $towns, true)) {
                $bad[] = "{$team['flag']} sealed {$seal}";
            }
        }

        return $bad;
    }
}
```

- [ ] **Step 2: Write the ledger**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;

/**
 * Every card accounted for. From the events alone it knows how many cards the hands must hold: a fresh draw sets
 * it, the drawn Amulet card is one fewer, a land journey pays one, the market changes it by its rate, buying the
 * Amulet costs its price, a raid takes the losses and the guards spent; trades between teams change nothing. Any
 * difference means a rule made or lost a card.
 */
final class CaravanLedger
{
    private int $expected = 0;

    /** @param  list<array>  $events  the events new since the last call @return list<string> */
    public function follow(array $events, array $game): array
    {
        foreach ($events as $e) {
            $this->expected += match ($e['type']) {
                'round' => CaravanBoard::HAND * count($game['teams']) - $this->expected,
                'amulet' => $e['drawn'] ? -1 : -CaravanBoard::AMULET_PRICE,
                'roll' => -1,
                'market' => array_sum($e['got']) - array_sum($e['gave']),
                'raid' => -array_sum($e['losses']) - count($e['guarded']),
                default => 0,
            };
        }
        if (! in_array($game['phase'], CaravanBoard::STEPS, true)) {
            return [];
        }
        $held = array_sum(array_map(fn (array $t): int => array_sum($t['hand']), $game['teams']));

        return $held === $this->expected ? [] : ["the hands hold {$held} cards, the events say {$this->expected}"];
    }
}
```

- [ ] **Step 3: Commit**

```bash
git add app/Services/Caravan/V3/Sim/CaravanInvariants.php app/Services/Caravan/V3/Sim/CaravanLedger.php
git commit -m "feat(caravan): v3 invariants and a card ledger for the bot games"
```

---

### Task 7: The bots

**Files:**
- Create: `app/Services/Caravan/V3/Sim/CaravanBot.php`
- Create: `app/Services/Caravan/V3/Sim/GreedyBot.php`
- Create: `app/Services/Caravan/V3/Sim/RandomBot.php`
- Create: `app/Services/Caravan/V3/Sim/CaravanBots.php`

They are tested through the simulator in Task 8. The sensible bots must never be refused: a refusal means the bot or the rules are wrong.

- [ ] **Step 1: The interface**

```php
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
```

- [ ] **Step 2: The sensible bot**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use LogicException;

/**
 * A sensible team: it heads for the nearest town without its seal, lays animals on its own way, buys what that way
 * needs (camels for desert, donkeys for mountains, a guard when the raiders are close), takes a fair 1-for-1 that
 * gives it what it needs, and travels only when that brings it closer or to a new town. Three flavours:
 * greedy (all of that), amulet (also buys the Amulet when a boat is ahead), loner (never trades with teams).
 */
final class GreedyBot implements CaravanBot
{
    /** The turn it last made an offer on: one offer a turn. */
    private int $offeredOn = -1;

    public function __construct(
        private readonly string $name,
        private readonly bool $buysAmulet,
        private readonly bool $trades,
    ) {}

    public function name(): string
    {
        return $this->name;
    }

    public function act(array $game, string $flag): ?array
    {
        $me = self::team($game, $flag);

        return match ($game['phase']) {
            'trade' => $this->trade($game, $me),
            'lay' => $this->lay($game, $me),
            'travel' => $this->travel($game, $me),
            default => null,
        };
    }

    public function answer(array $game, string $flag, array $offer): ?array
    {
        $me = self::team($game, $flag);
        $need = $this->need($game, $me);
        $useful = $need !== null && ($offer['give'][$need] ?? 0) > 0 && ! isset($offer['want'][$need]);
        $fair = array_sum($offer['want']) <= array_sum($offer['give']);
        $yes = $this->trades && $useful && $fair && self::holds($me['hand'], $offer['want']);

        return ['respond', ['offer' => $offer['id'], 'answer' => $yes ? 'accept' : 'decline']];
    }

    /** Confirm a yes; else the Amulet when a boat is ahead; else the market; else one offer; then Done. */
    private function trade(array $game, array $me): array
    {
        $offer = $game['offer'];
        if ($offer !== null && $offer['from'] === $me['flag']) {
            foreach ($offer['answers'] as $with => $reply) {
                if ($reply['answer'] === 'accept') {
                    return ['confirm', ['with' => (string) $with]];
                }
            }
        }
        $need = $this->need($game, $me);
        if ($this->buysAmulet && $game['amulet'] !== $me['flag'] && array_sum($me['hand']) >= 4 && $this->boatAhead($me)) {
            return ['amulet', ['pay' => self::cheapest($me['hand'], CaravanBoard::AMULET_PRICE, $need)]];
        }
        $rate = CaravanBoard::city($me['city'])['rate'] ?? null;
        // A good rate is always worth it; a poor one only when the way ahead is closed without that card.
        $worth = $rate !== null && ($rate[0] <= $rate[1] || ($need !== null && $me['hand'][$need] === 0));
        if ($need !== null && $worth && ! $game['turn']['bought'] && self::spare($me['hand'], $need) >= $rate[0]) {
            return ['market', ['give' => self::cheapest($me['hand'], $rate[0], $need), 'take' => [$need => $rate[1]]]];
        }
        $kind = self::spareKind($me['hand'], $need);
        if ($this->trades && $need !== null && $kind !== null && $this->offeredOn !== $game['turn_seq']) {
            $this->offeredOn = $game['turn_seq'];

            return ['offer', ['give' => [$kind => 1], 'want' => [$need => 1]]];
        }

        return ['done', []];
    }

    /** An animal it holds cards of on the next free road of its way; else Pass. */
    private function lay(array $game, array $me): array
    {
        foreach ($this->roadsAhead($me, 3) as $road) {
            $animal = isset($game['roads'][$road['id']]) ? null : self::bestAnimal($me['hand'], $road['land']);
            if ($animal !== null) {
                return ['lay', ['road' => $road['id'], 'animal' => $animal]];
            }
        }

        return ['done', []];
    }

    /** The journey that reaches a new town or comes closer to the nearest one, a boat first; else Done. */
    private function travel(array $game, array $me): array
    {
        $target = $this->target($me);
        $toTarget = $target !== null ? CaravanBoard::distances($target) : [];
        $best = null;
        $bestScore = 0;
        foreach (CaravanBoard::edges($me['city']) as $edge) {
            if (! self::canTake($game, $me, $edge)) {
                continue;
            }
            $new = $edge['to'] !== CaravanBoard::START && ! in_array($edge['to'], $me['seals'], true);
            $closer = $target !== null ? $toTarget[$me['city']] - $toTarget[$edge['to']] : 0;
            $score = ($new ? 10 : 0) + $closer + ($edge['boat'] !== null ? 1 : 0);
            if (($new || $closer > 0) && $score > $bestScore) {
                [$best, $bestScore] = [$edge, $score];
            }
        }

        return $best === null
            ? ['done', []]
            : ['move', ['city' => $best['to'], 'by' => $best['boat'] !== null ? 'boat' : 'road']];
    }

    /** The card the next roads of its way call for and it lacks; null when it has what it needs. */
    private function need(array $game, array $me): ?string
    {
        $lands = array_column($this->roadsAhead($me, 3), 'land');
        if (in_array('desert', $lands, true) && $me['hand']['camels'] === 0) {
            return 'camels';
        }
        if (in_array('mountains', $lands, true) && $me['hand']['donkeys'] === 0) {
            return 'donkeys';
        }
        if ($game['raiders'] === CaravanBoard::RAIDER_STEPS - 1 && $me['hand']['guards'] === 0) {
            return 'guards';
        }
        // Short of animals: camels walk the most land.
        if (array_sum($me['hand']) - $me['hand']['guards'] < 3) {
            return 'camels';
        }

        return null;
    }

    /** The nearest town without its seal (ties: the order of CITIES). */
    private function target(array $me): ?string
    {
        $dist = CaravanBoard::distances($me['city']);
        $best = null;
        foreach (CaravanBoard::CITIES as $city) {
            $id = $city['id'];
            if ($id === CaravanBoard::START || $id === $me['city'] || in_array($id, $me['seals'], true)) {
                continue;
            }
            if ($best === null || $dist[$id] < $dist[$best]) {
                $best = $id;
            }
        }

        return $best;
    }

    /** @return list<array> the first `$n` land roads on its shortest way to the target */
    private function roadsAhead(array $me, int $n): array
    {
        $target = $this->target($me);
        if ($target === null) {
            return [];
        }
        $path = self::path($me['city'], $target);
        $roads = [];
        for ($k = 1; $k < count($path) && count($roads) < $n; $k++) {
            $roads[] = CaravanBoard::roadBetween($path[$k - 1], $path[$k]);
        }

        return array_values(array_filter($roads));
    }

    /** Whether one of its next two journeys could be a boat. */
    private function boatAhead(array $me): bool
    {
        $target = $this->target($me);
        if ($target === null) {
            return false;
        }
        $path = self::path($me['city'], $target);
        for ($k = 1; $k < min(count($path), 3); $k++) {
            if (CaravanBoard::boatBetween($path[$k - 1], $path[$k]) !== null) {
                return true;
            }
        }

        return false;
    }

    /** @return list<string> the towns on a shortest way, `$from` first */
    private static function path(string $from, string $to): array
    {
        $dist = CaravanBoard::distances($to);
        $path = [$from];
        while ($from !== $to) {
            foreach (CaravanBoard::edges($from) as $edge) {
                if ($dist[$edge['to']] === $dist[$from] - 1) {
                    $from = $edge['to'];

                    break;
                }
            }
            $path[] = $from;
        }

        return $path;
    }

    private static function canTake(array $game, array $me, array $edge): bool
    {
        if ($edge['boat'] !== null) {
            return ! isset($game['boats'][$edge['boat']]);
        }
        $animal = $game['roads'][$edge['road']]['animal'] ?? null;

        return $animal !== null && $me['hand'][$animal] > 0;
    }

    /** Of the animals that walk this land, the one it holds most cards of; null when it holds none. */
    private static function bestAnimal(array $hand, string $land): ?string
    {
        $best = null;
        foreach (CaravanBoard::LAND[$land] as $animal) {
            if ($hand[$animal] > 0 && ($best === null || $hand[$animal] > $hand[$best])) {
                $best = $animal;
            }
        }

        return $best;
    }

    private static function team(array $game, string $flag): array
    {
        foreach ($game['teams'] as $team) {
            if ($team['flag'] === $flag) {
                return $team;
            }
        }
        throw new LogicException("No team {$flag}.");
    }

    private static function holds(array $hand, array $cards): bool
    {
        foreach ($cards as $kind => $n) {
            if (($hand[$kind] ?? 0) < $n) {
                return false;
            }
        }

        return true;
    }

    /** Cards it can give away: all but the kind it needs. */
    private static function spare(array $hand, ?string $need): int
    {
        return array_sum($hand) - ($need !== null ? $hand[$need] : 0);
    }

    /** The animal it holds most of (two or more), never the kind it needs. */
    private static function spareKind(array $hand, ?string $need): ?string
    {
        $best = null;
        foreach ($hand as $kind => $n) {
            if ($kind !== $need && $kind !== 'guards' && $n >= 2 && ($best === null || $n > $hand[$best])) {
                $best = $kind;
            }
        }

        return $best;
    }

    /** `$n` cards to give, from the kinds it holds most of, the needed kind last. Callers check it holds `$n`. */
    private static function cheapest(array $hand, int $n, ?string $need): array
    {
        $pay = [];
        for ($k = 0; $k < $n; $k++) {
            $kind = null;
            foreach ($hand as $c => $count) {
                if ($c !== $need && $count > 0 && ($kind === null || $count > $hand[$kind])) {
                    $kind = $c;
                }
            }
            $kind ??= $need;
            $hand[$kind]--;
            $pay[$kind] = ($pay[$kind] ?? 0) + 1;
        }

        return $pay;
    }
}
```

- [ ] **Step 3: The fuzzer**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use Closure;

/**
 * A fuzzer: random actions with random, mostly wrong input (cards that do not exist, negative counts, stale offers,
 * roads off the map, turns that are not its own), and now and then it lets the clock run out. The rules must refuse
 * all of it and never break.
 */
final class RandomBot implements CaravanBot
{
    private const ACTIONS = ['done', 'lay', 'move', 'offer', 'respond', 'confirm', 'market', 'amulet'];

    private const KINDS = [...CaravanBoard::CARDS, 'silver'];

    /** @param  Closure(int): int  $pick  a number from 0 to n - 1 */
    public function __construct(private readonly Closure $pick) {}

    public function name(): string
    {
        return 'random';
    }

    public function act(array $game, string $flag): ?array
    {
        if (($this->pick)(20) === 0) {
            return null;
        }

        return match ($this->one(self::ACTIONS)) {
            'done' => ['done', []],
            'lay' => ['lay', ['road' => $this->one([...array_column(CaravanBoard::ROADS, 'id'), 'nowhere']), 'animal' => $this->one([...CaravanBoard::ANIMALS, 'guards'])]],
            'move' => ['move', ['city' => $this->one(array_column(CaravanBoard::CITIES, 'id')), 'by' => $this->one(['road', 'boat'])]],
            'offer' => ['offer', ['give' => $this->cards(), 'want' => $this->cards()]],
            'respond' => $this->answer($game, $flag, $game['offer'] ?? ['id' => 0]),
            'confirm' => ['confirm', ['with' => $this->one(array_column($game['teams'], 'flag'))]],
            'market' => ['market', ['give' => $this->cards(), 'take' => $this->cards()]],
            'amulet' => ['amulet', ['pay' => $this->cards()]],
        };
    }

    public function answer(array $game, string $flag, array $offer): ?array
    {
        return ['respond', [
            'offer' => $this->one([$offer['id'], $offer['id'] + 1]),
            'answer' => $this->one(['accept', 'decline', 'counter', 'maybe']),
            'give' => $this->cards(),
            'want' => $this->cards(),
        ]];
    }

    private function one(array $list): mixed
    {
        return $list[($this->pick)(count($list))];
    }

    /** One to three random cards; now and then a kind that is not in the game or a negative count. */
    private function cards(): array
    {
        $cards = [];
        for ($k = ($this->pick)(3); $k >= 0; $k--) {
            $kind = $this->one(self::KINDS);
            $cards[$kind] = ($cards[$kind] ?? 0) + 1;
        }
        if (($this->pick)(10) === 0) {
            $cards[$this->one(self::KINDS)] = -2;
        }

        return $cards;
    }
}
```

- [ ] **Step 4: Bots by name**

```php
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
```

- [ ] **Step 5: Commit**

```bash
git add app/Services/Caravan/V3/Sim/CaravanBot.php app/Services/Caravan/V3/Sim/GreedyBot.php app/Services/Caravan/V3/Sim/RandomBot.php app/Services/Caravan/V3/Sim/CaravanBots.php
git commit -m "feat(caravan): v3 bots, three sensible flavours and a fuzzer"
```

---

### Task 8: The simulator and the report

**Files:**
- Create: `app/Services/Caravan/V3/Sim/CaravanSimulator.php`
- Create: `app/Services/Caravan/V3/Sim/CaravanReport.php`
- Test: `tests/Unit/Caravan/V3/SimulationTest.php`

- [ ] **Step 1: Write the failing test**

```php
<?php

declare(strict_types=1);

namespace Tests\Unit\Caravan\V3;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanReport;
use App\Services\Caravan\V3\Sim\CaravanSimulator;
use PHPUnit\Framework\TestCase;

/** Whole games played by bots (spec build order part 1): nothing breaks, sensible bots are never refused, the clocks hold. */
final class SimulationTest extends TestCase
{
    private const SENSIBLE = ['greedy', 'amulet', 'loner', 'greedy'];

    public function test_sensible_bots_play_whole_games_without_breaking_a_rule_or_being_refused(): void
    {
        $report = new CaravanReport;
        for ($seed = 1; $seed <= 30; $seed++) {
            [$result, $strategies] = CaravanSimulator::seeded($seed, self::SENSIBLE, $seed);
            $this->assertSame(['finished', CaravanBoard::ROUNDS], [$result['game']['phase'], $result['game']['round']], "seed {$seed}");
            $this->assertSame([], $result['violations'], "seed {$seed}");
            $report->add($result, $strategies);
        }
        $this->assertSame(0, $report->sensibleRefusals());
    }

    public function test_random_bots_trying_wrong_moves_break_nothing(): void
    {
        for ($seed = 1; $seed <= 30; $seed++) {
            [$result] = CaravanSimulator::seeded($seed, ['random', 'greedy', 'random', 'random', 'random'], $seed);
            $this->assertSame('finished', $result['game']['phase'], "seed {$seed}");
            $this->assertSame([], $result['violations'], "seed {$seed}");
        }
    }

    public function test_no_game_runs_past_its_turn_clocks(): void
    {
        foreach ([self::SENSIBLE, ['random', 'random', 'random', 'random', 'random']] as $bots) {
            $perTeam = CaravanBoard::SECONDS['trade'] + CaravanBoard::LAY_LAPS * CaravanBoard::SECONDS['lay'] + CaravanBoard::SECONDS['travel'];
            $limit = CaravanBoard::ROUNDS * count($bots) * $perTeam;
            for ($seed = 1; $seed <= 10; $seed++) {
                [$result] = CaravanSimulator::seeded($seed, $bots, $seed);
                $this->assertLessThanOrEqual($limit, $result['stats']['seconds'], "seed {$seed}");
            }
        }
    }

    public function test_the_same_seed_plays_the_same_game(): void
    {
        [$a] = CaravanSimulator::seeded(7, self::SENSIBLE);
        [$b] = CaravanSimulator::seeded(7, self::SENSIBLE);

        $this->assertSame($a['game'], $b['game']);
    }

    public function test_the_report_counts_wins_by_strategy_and_seat(): void
    {
        $report = new CaravanReport;
        [$result, $strategies] = CaravanSimulator::seeded(3, self::SENSIBLE);
        $report->add($result, $strategies);
        $lines = implode("\n", $report->lines());

        foreach (['Games: 1', 'Strategy greedy', 'Strategy amulet', 'Strategy loner', 'Seat 1', 'Seat 4', 'Per game: raids', 'Broken rules: 0'] as $part) {
            $this->assertStringContainsString($part, $lines);
        }
    }
}
```

- [ ] **Step 2: Run it to see it fail**

Run: `php artisan test tests/Unit/Caravan/V3/SimulationTest.php`
Expected: FAIL, `Class "App\Services\Caravan\V3\Sim\CaravanSimulator" not found`.

- [ ] **Step 3: Write the simulator**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\CaravanRefused;
use App\Services\Caravan\V3\CaravanRules;

/**
 * One table played by bots, start to end, on a simulated clock. The team on turn's bot acts; after its offer every
 * other bot answers. Each action costs THINK seconds; an action that would land past the turn's time, or a bot
 * that stays silent, lets the clock pass the turn. After every action the invariants and the card ledger are
 * checked: anything they find is a broken rule.
 */
final class CaravanSimulator
{
    private const START_AT = 1_800_000_000;

    private const MAX_ACTIONS = 5_000;

    /** Seconds a team thinks before an action: a guess at a class of 10 to 14, until a real class plays. */
    public const THINK = ['trade' => 5, 'lay' => 6, 'travel' => 4];

    /** @param  array<string, CaravanBot>  $bots  flag => bot, in seat order */
    public function __construct(private readonly CaravanRules $rules, private readonly array $bots) {}

    /**
     * One seeded game. The bots sit rotated by `$rotate` seats, so over many games every strategy plays every seat.
     *
     * @param  list<string>  $names  bot names (CaravanBots), one per team
     * @return array{0: array, 1: array<string, string>} the result, and flag => strategy
     */
    public static function seeded(int $seed, array $names, int $rotate = 0): array
    {
        mt_srand($seed);
        $pick = static fn (int $n): int => mt_rand(0, $n - 1);
        $die = static fn (int $sides): int => mt_rand(1, $sides);
        $shift = $rotate % count($names);
        $names = [...array_slice($names, $shift), ...array_slice($names, 0, $shift)];
        $bots = [];
        $strategies = [];
        foreach ($names as $k => $name) {
            $flag = 'team'.($k + 1);
            $bots[$flag] = CaravanBots::make($name, $pick);
            $strategies[$flag] = $name;
        }

        return [(new self(new CaravanRules($die), $bots))->play(), $strategies];
    }

    /** @return array{game: array, stats: array, violations: list<string>} */
    public function play(): array
    {
        $now = self::START_AT;
        $game = $this->rules->newGame();
        foreach (array_keys($this->bots) as $flag) {
            $game = $this->rules->join($game, (string) $flag, $now);
        }
        $game = $this->rules->start($game, $now);
        $ledger = new CaravanLedger;
        $stats = ['actions' => 0, 'timeouts' => 0, 'refused' => [], 'events' => []];
        $violations = [];
        $seen = 0;
        while (true) {
            $new = array_values(array_filter($game['events'], fn (array $e): bool => $e['id'] > $seen));
            if ($new !== [] && $new[0]['id'] !== $seen + 1) {
                $violations[] = 'events were lost between two actions';
            }
            $seen = $new === [] ? $seen : $new[count($new) - 1]['id'];
            $stats['events'] = [...$stats['events'], ...$new];
            $violations = [...$violations, ...CaravanInvariants::check($game), ...$ledger->follow($new, $game)];
            if ($game['phase'] === 'finished' || $stats['actions'] >= self::MAX_ACTIONS) {
                break;
            }
            [$game, $now] = $this->step($game, $now, $stats);
            $stats['actions']++;
        }
        if ($game['phase'] !== 'finished') {
            $violations[] = 'the game did not finish within '.self::MAX_ACTIONS.' actions';
        }
        $stats['seconds'] = $now - self::START_AT;

        return ['game' => $game, 'stats' => $stats, 'violations' => array_values(array_unique($violations))];
    }

    /** @return array{0: array, 1: int} the game and the clock after one action (or the clock passing a turn) */
    private function step(array $game, int $now, array &$stats): array
    {
        $flag = $game['turn']['flag'];
        $action = $this->bots[$flag]->act($game, $flag);
        $at = $now + self::THINK[$game['phase']];
        if ($action === null || $at >= $game['ends_at']) {
            $stats['timeouts']++;
            $now = max($now, $game['ends_at']);

            return [$this->rules->tick($game, $now), $now];
        }
        $game = $this->send($game, $flag, $action, $at, $stats);
        if ($action[0] === 'offer' && ($game['offer']['from'] ?? null) === $flag) {
            foreach ($this->bots as $other => $bot) {
                $answer = $other === $flag ? null : $bot->answer($game, (string) $other, $game['offer']);
                if ($answer !== null) {
                    $game = $this->send($game, (string) $other, $answer, $at, $stats);
                }
            }
        }

        return [$game, $at];
    }

    private function send(array $game, string $flag, array $action, int $now, array &$stats): array
    {
        try {
            [$game] = $this->rules->act($game, $flag, $action[0], $action[1], $now);
        } catch (CaravanRefused $e) {
            $stats['refused'][$flag][$e->error] = ($stats['refused'][$flag][$e->error] ?? 0) + 1;
        }

        return $game;
    }
}
```

- [ ] **Step 4: Write the report**

```php
<?php

declare(strict_types=1);

namespace App\Services\Caravan\V3\Sim;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\CaravanRules;

/** The balance over many bot games: length, wins by strategy and by seat, what happened per game, broken rules. */
final class CaravanReport
{
    /** @var list<array> */
    private array $games = [];

    /** @param  array<string, string>  $strategies  flag => bot name */
    public function add(array $result, array $strategies): void
    {
        $game = $result['game'];
        $events = $result['stats']['events'];
        $of = fn (string $type): array => array_values(array_filter($events, fn (array $e): bool => $e['type'] === $type));
        $far = array_column(array_filter(CaravanBoard::CITIES, fn (array $c): bool => $c['rate'] === [1, 2]), 'id');
        $teams = [];
        foreach ((new CaravanRules)->ranking($game['teams']) as $row) {
            $team = $game['teams'][array_search($row['flag'], array_column($game['teams'], 'flag'), true)];
            $teams[] = [
                'strategy' => $strategies[$row['flag']],
                'seat' => array_search($row['flag'], $game['seats'], true) + 1,
                'seals' => $row['seals'],
                'won' => $row['rank'] === 1,
                'far' => array_intersect($team['seals'], $far) !== [],
                'caffa' => in_array('caffa', $team['seals'], true),
            ];
        }
        $raids = $of('raid');
        $amulets = $of('amulet');
        $sensible = array_keys(array_filter($strategies, fn (string $s): bool => $s !== 'random'));
        $this->games[] = [
            'minutes' => $result['stats']['seconds'] / 60,
            'teams' => $teams,
            'raids' => count($raids),
            'guarded' => array_sum(array_map(fn (array $e): int => count($e['guarded']), $raids)),
            'lost' => array_sum(array_map(fn (array $e): int => array_sum($e['losses']), $raids)),
            'boats' => count($of('boat')),
            'trades' => count($of('trade')),
            'markets' => count($of('market')),
            'drawn' => count(array_filter($amulets, fn (array $e): bool => $e['drawn'] && $e['from'] !== $e['to'])),
            'bought' => count(array_filter($amulets, fn (array $e): bool => ! $e['drawn'])),
            'timeouts' => $result['stats']['timeouts'],
            'refused' => array_sum(array_map(fn (string $flag): int => array_sum($result['stats']['refused'][$flag] ?? []), $sensible)),
            'violations' => $result['violations'],
        ];
    }

    /** @return list<string> */
    public function lines(): array
    {
        $n = max(1, count($this->games));
        $avg = fn (string $key): float => array_sum(array_column($this->games, $key)) / $n;
        $minutes = array_column($this->games, 'minutes') ?: [0];
        $lines = [
            'Games: '.count($this->games),
            sprintf('Minutes per game: avg %.1f, min %.1f, max %.1f (every action counted as %s seconds: a guess until a class plays)',
                array_sum($minutes) / $n, min($minutes), max($minutes), json_encode(CaravanSimulator::THINK)),
        ];
        $teams = array_merge(...array_column($this->games, 'teams'));
        foreach (['strategy', 'seat'] as $by) {
            $groups = [];
            foreach ($teams as $team) {
                $groups[$team[$by]][] = $team;
            }
            ksort($groups);
            foreach ($groups as $key => $list) {
                $share = fn (string $field): float => 100 * count(array_filter($list, fn (array $t): bool => $t[$field])) / count($list);
                $lines[] = sprintf('%s %s: wins %.0f%%, seals %.1f, far east %.0f%%, Caffa %.0f%% (%d teams)',
                    ucfirst($by), $key, $share('won'), array_sum(array_column($list, 'seals')) / count($list), $share('far'), $share('caffa'), count($list));
            }
        }
        $lines[] = sprintf('Per game: raids %.1f, guard saves %.1f, cards lost %.1f, boats %.1f, trades %.1f, market buys %.1f, Amulet drawn away %.1f, bought %.1f',
            $avg('raids'), $avg('guarded'), $avg('lost'), $avg('boats'), $avg('trades'), $avg('markets'), $avg('drawn'), $avg('bought'));
        $lines[] = sprintf('Timeouts per game: %.1f; refusals of sensible bots: %d', $avg('timeouts'), $this->sensibleRefusals());
        $violations = array_merge(...array_column($this->games, 'violations'));
        $lines[] = 'Broken rules: '.count($violations);
        foreach (array_slice(array_values(array_unique($violations)), 0, 10) as $violation) {
            $lines[] = "  {$violation}";
        }

        return $lines;
    }

    public function sensibleRefusals(): int
    {
        return array_sum(array_column($this->games, 'refused'));
    }

    public function broken(): int
    {
        return count(array_merge(...array_column($this->games, 'violations')));
    }
}
```

- [ ] **Step 5: Run the simulation tests**

Run: `php artisan test tests/Unit/Caravan/V3/SimulationTest.php`
Expected: PASS, 5 tests.

If a test fails with a violation or a sensible refusal, that is the point of this plan: read the message, find whether the rules or the bot is wrong (use superpowers:systematic-debugging), fix it, add a unit test in the matching `*Test.php` that pins the fix, and run again. Never loosen an invariant to make a test pass.

- [ ] **Step 6: Commit**

```bash
git add app/Services/Caravan/V3/Sim/CaravanSimulator.php app/Services/Caravan/V3/Sim/CaravanReport.php tests/Unit/Caravan/V3/SimulationTest.php
git commit -m "feat(caravan): v3 bot games on a simulated clock, checked after every action, with a balance report"
```

---

### Task 9: The command

**Files:**
- Create: `app/Console/Commands/CaravanSimulate.php`
- Test: `tests/Feature/Caravan/CaravanSimulateCommandTest.php`

- [ ] **Step 1: Write the failing test**

```php
<?php

declare(strict_types=1);

namespace Tests\Feature\Caravan;

use Tests\TestCase;

final class CaravanSimulateCommandTest extends TestCase
{
    public function test_it_plays_bot_games_and_reports_the_balance(): void
    {
        $this->artisan('caravan:simulate', ['--games' => 4, '--bots' => 'greedy,amulet,loner,random'])
            ->expectsOutputToContain('Games: 4')
            ->expectsOutputToContain('Strategy random')
            ->expectsOutputToContain('Broken rules: 0')
            ->assertSuccessful();
    }

    public function test_it_wants_two_to_five_bots(): void
    {
        $this->artisan('caravan:simulate', ['--bots' => 'greedy'])->assertFailed();
        $this->artisan('caravan:simulate', ['--bots' => 'greedy,greedy,greedy,greedy,greedy,greedy'])->assertFailed();
    }
}
```

- [ ] **Step 2: Run it to see it fail**

Run: `php artisan test tests/Feature/Caravan/CaravanSimulateCommandTest.php`
Expected: FAIL, `The command "caravan:simulate" does not exist.`

- [ ] **Step 3: Write the command**

```php
<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\Caravan\V3\CaravanBoard;
use App\Services\Caravan\V3\Sim\CaravanReport;
use App\Services\Caravan\V3\Sim\CaravanSimulator;
use Illuminate\Console\Command;

/**
 * Bart, 2026-12-04: "we need to test it out first, to balance the game, with bots. This can be purely in code."
 * Plays caravan v3 tables with bots and prints the balance; fails when any rule broke.
 */
final class CaravanSimulate extends Command
{
    protected $signature = 'caravan:simulate
        {--games=200 : how many games}
        {--seed=1 : the first game\'s seed; game n plays seed + n}
        {--bots=greedy,amulet,loner,greedy : one bot per team, 2 to 5 (greedy, amulet, loner, random)}';

    protected $description = 'Play caravan v3 tables with bots, purely in code: the balance and any broken rule';

    public function handle(): int
    {
        $bots = array_values(array_filter(array_map('trim', explode(',', (string) $this->option('bots')))));
        if (count($bots) < 2 || count($bots) > CaravanBoard::MAX_TEAMS) {
            $this->error('Give 2 to '.CaravanBoard::MAX_TEAMS.' bots, for example --bots=greedy,amulet,loner,greedy');

            return self::FAILURE;
        }
        $report = new CaravanReport;
        $first = (int) $this->option('seed');
        $games = max(1, (int) $this->option('games'));
        for ($g = 0; $g < $games; $g++) {
            [$result, $strategies] = CaravanSimulator::seeded($first + $g, $bots, $g);
            $report->add($result, $strategies);
        }
        foreach ($report->lines() as $line) {
            $this->line($line);
        }

        return $report->broken() === 0 ? self::SUCCESS : self::FAILURE;
    }
}
```

- [ ] **Step 4: Run it**

Run: `php artisan test tests/Feature/Caravan/CaravanSimulateCommandTest.php`
Expected: PASS, 2 tests.

Run: `php artisan caravan:simulate --games=20`
Expected: the report, ending in `Broken rules: 0`.

- [ ] **Step 5: Format only our files, run everything caravan**

```bash
vendor/bin/pint app/Services/Caravan/CaravanRefused.php app/Services/Caravan/V3/CaravanBoard.php app/Services/Caravan/V3/CaravanRules.php app/Services/Caravan/V3/Concerns/LaysAndTravels.php app/Services/Caravan/V3/Concerns/Trades.php app/Services/Caravan/V3/Sim/CaravanBot.php app/Services/Caravan/V3/Sim/GreedyBot.php app/Services/Caravan/V3/Sim/RandomBot.php app/Services/Caravan/V3/Sim/CaravanBots.php app/Services/Caravan/V3/Sim/CaravanInvariants.php app/Services/Caravan/V3/Sim/CaravanLedger.php app/Services/Caravan/V3/Sim/CaravanSimulator.php app/Services/Caravan/V3/Sim/CaravanReport.php app/Console/Commands/CaravanSimulate.php tests/Unit/Caravan/V3/RulesCase.php tests/Unit/Caravan/V3/BoardTest.php tests/Unit/Caravan/V3/TurnsTest.php tests/Unit/Caravan/V3/LayAndTravelTest.php tests/Unit/Caravan/V3/TradeTest.php tests/Unit/Caravan/V3/SimulationTest.php tests/Feature/Caravan/CaravanSimulateCommandTest.php
php artisan test tests/Unit/Caravan tests/Feature/Caravan
```
Expected: Pint lists only these files; every caravan test passes, v2's too.

- [ ] **Step 6: Commit**

```bash
git add app/Console/Commands/CaravanSimulate.php tests/Feature/Caravan/CaravanSimulateCommandTest.php
# Pint's touch-ups on the earlier files, named one by one (never -u or a directory: other sessions' files live here).
git add app/Services/Caravan/CaravanRefused.php app/Services/Caravan/V3/CaravanBoard.php app/Services/Caravan/V3/CaravanRules.php app/Services/Caravan/V3/Concerns/LaysAndTravels.php app/Services/Caravan/V3/Concerns/Trades.php app/Services/Caravan/V3/Sim/CaravanBot.php app/Services/Caravan/V3/Sim/GreedyBot.php app/Services/Caravan/V3/Sim/RandomBot.php app/Services/Caravan/V3/Sim/CaravanBots.php app/Services/Caravan/V3/Sim/CaravanInvariants.php app/Services/Caravan/V3/Sim/CaravanLedger.php app/Services/Caravan/V3/Sim/CaravanSimulator.php app/Services/Caravan/V3/Sim/CaravanReport.php tests/Unit/Caravan/V3/RulesCase.php tests/Unit/Caravan/V3/BoardTest.php tests/Unit/Caravan/V3/TurnsTest.php tests/Unit/Caravan/V3/LayAndTravelTest.php tests/Unit/Caravan/V3/TradeTest.php tests/Unit/Caravan/V3/SimulationTest.php
git commit -m "feat(caravan): php artisan caravan:simulate plays v3 with bots and prints the balance"
```

---

### Task 10: The first balance run and the loophole hunt

**Files:**
- Create: `docs/superpowers/reports/2026-12-05-caravan-v3-balance.md`

- [ ] **Step 1: Run the mixes**

```bash
php artisan caravan:simulate --games=500 --bots=greedy,amulet,loner,greedy
php artisan caravan:simulate --games=500 --bots=greedy,greedy,greedy,greedy
php artisan caravan:simulate --games=500 --bots=amulet,amulet,greedy,greedy
php artisan caravan:simulate --games=300 --bots=greedy,amulet,loner,greedy,greedy
php artisan caravan:simulate --games=300 --bots=random,greedy,random,random,random
```
Expected: every run ends `Broken rules: 0` and exits 0.

- [ ] **Step 2: A fresh tester hunts loopholes (AI pair)**

A separate fresh agent reads the spec, the plan and the V3 code (not this conversation) and tries to break the game:
- in a scratch test file, with explicit dice
- and with new one-off bots in a scratch command

It reports each attempt with what happened. The list it must try:

1. **Endless cards:** market twice in a turn; "give 1, get 2" combined with trades; confirm a trade after the cards left the hand.
2. **Gifts:** an offer that wants nothing; a counter that gives nothing.
3. **Trading out of turn:** two teams not on turn; an answer to an old offer; confirm by a team not on turn.
4. **Boats:** one boat twice in a round; a boat back the same round; a boat in the lay step.
5. **Turns:** two lays in one turn; travel after Done; acting in another team's turn; a team that never acts (the clock must carry the game to its end).
6. **The Amulet:** buy it back and forth every round; buy it while holding it; what drawing it costs the team (one hand card).
7. **Joining:** a sixth team; a join after the end; a released team coming back during its own turn.
8. **Dead ends:** a team in Caffa with no animal on the Caffa road and the boat gone. Can it ever get back? (It can lay there itself in the next lay step.) How many rounds do teams lose there?
9. **Raids:** a raid that would take more cards than a team holds; a raid during the very journey that brings a team to a new town.

Every real hole gets a failing unit test, then the fix, then the test passes. A hole that is a taste call (for example 1-for-1 junk trades between friendly teams) goes into the report for Bart, unfixed.

- [ ] **Step 3: Write the report for Bart**

`docs/superpowers/reports/2026-12-05-caravan-v3-balance.md`, in plain words:
- the five runs' output (paste it)
- the loophole hunt (each attempt: held, or fixed with its commit)
- a table of the numbers against these draft targets:

| Number | Draft target |
|---|---|
| Minutes per game (4 sensible teams) | under 24 |
| Wins of any one strategy, 4 teams | at most 40% |
| Wins by seat | within 10 points of each other |
| Sensible teams reaching the far east | 30 to 60% |
| Raids per game | 1 to 2 |
| Amulet changing hands per game | 1 to 3 |
| Refusals of sensible bots | 0 |
| Broken rules | 0 |

- for every number off its target, one proposed change to a `CaravanBoard` constant and its rerun. Proposals only: Bart picks.

- [ ] **Step 4: Commit the report**

```bash
git add docs/superpowers/reports/2026-12-05-caravan-v3-balance.md
git commit -m "docs: Caravan v3 first balance report, bots and the loophole hunt"
```

- [ ] **Step 5: Hand the report to Bart**

Send him the report. Constants change only after his answer, in `CaravanBoard`, followed by a rerun of the five mixes. The next plan (spec part 2: tables, HTTP, v3 replacing v2's rules) starts once he is happy with the numbers.
