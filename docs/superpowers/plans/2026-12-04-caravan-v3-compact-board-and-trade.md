# Caravan v3: compact board, shopping-list bots, two trade options

> For agentic workers: one fresh builder per task, in order. TDD: failing test first, then code, then
> `php artisan test tests/Unit/Caravan tests/Feature/Caravan` green. Pint only your own files
> (`vendor/bin/pint <file> <file>`), never a directory. Commit only the files you touched, by explicit path.
> Never commit or touch `resources/icons/history-line/cdn.json`, `meta.json`, `resources/lessons/caravan-walkthrough.php`,
> `resources/icons/history-line/props/caravan/`, `output/` (another session's files). Never `git stash`.
> v2 (`App\Services\Caravan\*` outside `V3`, `tests/Feature/Caravan/CaravanApiTest.php`) is live: do not touch it.
> Questions go to the PM (your caller), never to Bart.

**Goal:** Bart's compact board in the v3 engine, bots that trade like a class would, and two trade options the bots
can compare. Bart, 2026-12-04: "it's not very important to make the map super realistic. remove Tana and Caffa ...
I want to make it more compact and more routes in between. Some routes sea and rivers are faster, you go further."
and "You can add villages in between cities." On the 0 trades: "we need to improve this. Create 2 solutions."
He approved: "Yes, build it".

**Branch:** `feat/caravan-v3`, worktree `.claude/worktrees/teacher-results`. Code: `app/Services/Caravan/V3/`,
tests: `tests/Unit/Caravan/V3/`, command test `tests/Feature/Caravan/CaravanSimulateCommandTest.php`.
Picture of the board: `docs/superpowers/specs/assets/caravan-map/compact-board-villages.webp`.

---

## Task 1: the compact board, with villages

**Files:** `app/Services/Caravan/V3/CaravanBoard.php`, `app/Services/Caravan/V3/Concerns/LaysAndTravels.php`,
`app/Services/Caravan/V3/Sim/CaravanReport.php`, `app/Services/Caravan/V3/Sim/GreedyBot.php` (two lines only),
tests `BoardTest`, `LayAndTravelTest`, `TradeTest`, `TurnsTest` (and `RulesCase` if it names towns).

1. **Data.** Replace `CITIES`, `ROADS`, `BOATS` in `CaravanBoard` with the block in
   `docs/superpowers/plans/assets/2026-12-04-compact-board-data.php.txt` (copy it exactly). Cities and villages share
   the `CITIES` list; each entry has `'village' => bool`. Positions are now board units `x`, `y` (a 1260 x 900 board),
   not `lng`/`lat`. Boats carry `water` (Caspian, Aral Sea, Syr Darya, Amu Darya). `START = 'astrakhan'`.
   Totals: 15 cities, 13 villages, 38 roads (steppe 18, desert 12, mountains 8), 8 boats.
2. **Rules of a village:** a stop on the way. It gives **no seal** and has **no market** (`rate` null, so `market`
   already refuses `no_market`). The start city gives no seal either. Everything else is unchanged: laying,
   travelling, paying, the die, boats, the Amulet (still bought anywhere).
3. **Boats** now link two cities and may cross water with no land road beside them; they skip the villages a land way
   would pass (that is what makes water faster). Free, one team a round, as before.
4. Add `CaravanBoard::isVillage(string $id): bool`. Use it in `LaysAndTravels::seal()` (no seal for START or a
   village; fix its docblock, which says Tana) and in `GreedyBot` (its `target()` skips villages; in `travel()` a
   village never counts as `$new`). Build 2 rewrites the bot; keep this change to those two lines.
5. Update the class docblock of `CaravanBoard` to describe this board (adapted, compact, Bart's two quotes above);
   remove the old Pegolotti/M4 wording about boats beside roads.
6. `CaravanReport`: drop the Caffa share (the `caffa` key and its column in the strategy and seat lines). Far east
   stays: cities whose rate is [1, 2].
7. **Tests.**
   - `BoardTest`: 15 cities + 13 villages; 38 roads, every id `a-b`, ends known, land known; land counts above;
     8 boats, each between two cities (never a village); every stop has at least two ways out (no dead end); every
     stop reachable from Astrakhan; city rates follow fewest journeys from Astrakhan, boats counted
     (0: null, 1: [3,1], 2-3: [2,1], 4: [1,1], 5+: [1,2]); every village rate null; `boatBetween('derbent','astrakhan')`
     is `astrakhan-derbent`; `roadBetween('astrakhan','derbent')` is null (by land it is via Terek ford); config
     keys unchanged.
   - Rewrite town names in `LayAndTravelTest`, `TradeTest`, `TurnsTest` so each test keeps its intent on the new map
     (a steppe road: `astrakhan-saraichuk`; a desert road: `saraichuk-ustyurt`; a mountain road: `derbent-shamakhi`;
     a boat: `astrakhan-derbent`; a market town at 1 journey: Saraichuk [3,1]; a far town [1,2]: Otrar).
   - New: reaching a village gives no seal (and no `seal` event); `market` in a village is refused `no_market`; by
     boat Astrakhan to Derbent is one journey, by land two (via `terek`).
8. `php artisan caravan:simulate --games=10` prints `Broken rules: 0`.
9. Commit: `feat(caravan): v3 compact board, villages between cities, boats city to city`.

## Task 2: bots that shop and trade

**Files:** `app/Services/Caravan/V3/Sim/GreedyBot.php`, tests in `tests/Unit/Caravan/V3/SimulationTest.php` (or a new
`BotTest.php`).

Why: in 40 games the bots made 12 offers and 1 trade. A bot "needed" a card only with zero camels before a desert or
zero donkeys before mountains; it tried the market first; it accepted only the exact kind it needed and declined
everything else, even a gift. Rewrite its trade logic around a **shopping list**:

1. **Way:** the shortest way (journeys, boats counted) to the nearest city without its seal (villages and START are
   never targets). **Shopping list:** for the first 3 land roads of that way: the animal already laid on it, else
   camels for desert, donkeys for mountains, and for an empty steppe road the animal it holds most of. Count
   duplicates (two desert roads = 2 camels). Add a guard when `raiders` is one step from a raid and it holds none.
   **Needs** = list minus hand, per kind. **Spare** = hand minus list, per kind; guards are spare unless a raid is
   one step away.
2. **Trade turn, in this order:** confirm an answer that gives it a needed card (accept or counter), naming its id;
   then one offer a turn when it has a need and a spare: give 1 of its most spare kind for 1 of the first needed
   kind (2 for 1 when it holds 3+ of that spare kind and its need would close the way otherwise); then the Amulet
   (amulet flavour, as now); then the market when worth it (as now); then Done.
3. **Answer:** accept when everything wanted is spare for it and it holds it, and the offer either gives a needed
   kind or gives more cards than it takes. Otherwise, when the offer gives a needed kind but wants a card it needs,
   **counter** with one spare kind instead (if it has one). Otherwise decline. The loner flavour never trades with
   teams (declines, never offers), as now.
4. **Lay:** on the first free road of its way whose land fits an animal on its list, that animal; else as now.
5. **Investigate and fix:** on the scratch run of this board, `LAY_LAPS` 2, 3 and 4 gave byte-identical results.
   Find out why (log it in the commit body). If the bot passes lay turns it could use, fix the bot.
6. Tests: shopping list and needs/spare for a hand and a way; it offers spare-for-need; it accepts a useful offer
   and a 2-for-1 gift; it counters when asked for a needed card; the loner declines; the old flavours still play
   a full seeded game with 0 broken rules.
7. Run `php artisan caravan:simulate --games=40 --seed=1` and paste the summary in the commit body.
8. Commit: `feat(caravan): v3 bots shop for their way and trade spare for need`.

## Task 3: two trade options, `families` and `trade_pays`

**Files:** `CaravanRules.php`, `Concerns/Trades.php`, `Sim/CaravanSimulator.php`, `Sim/CaravanLedger.php`,
`Sim/CaravanReport.php`, `Sim/GreedyBot.php`, `app/Console/Commands/CaravanSimulate.php`, tests.

1. **Options:** `new CaravanRules(?callable $roll = null, array $options = [])`; keys `families` and `trade_pays`
   (bool, default false); an unknown key throws `InvalidArgumentException`. `newGame()` stores them in the state as
   `options` (so a screen and a bot can read them); `reset` keeps them. Rules read `$game['options']`.
2. **families** (Catan's scarcity: what you have is not what your way needs). Every team breeds one animal:
   `breeds` = `ANIMALS[seat % 3]`, seat = its index in `teams` when it joined (stored on the team at join, kept by
   reset). Each round's deal: first `FAMILY_SHARE = 3` cards of its own animal taken out of the shuffled stack
   (fewer if the stack has run out of that kind), then the rest of `HAND` drawn as now (the Amulet can still be
   drawn). Same total cards per hand as now.
3. **trade_pays** (the Silk Road's reason: dealing made merchants rich). After a confirmed trade between two teams,
   each of the two teams draws one bonus card, at random weighted like `STACK` without the Amulet, when: it has not
   had a bonus this round, and the trade did not swap the same kind both ways (no kind on both sides). Event
   `bonus {flag, card}`. A team's `bonus_round` remembers its last bonus round.
4. **Ledger:** `bonus` is +1 card. Families changes nothing in the ledger (same cards per hand). Invariants stay green.
5. **Bots:** with `trade_pays` on, a trading bot that has not had its bonus this round also offers (and accepts) a
   1-for-1 swap of two different spare kinds, so the bonus is used the way a class would.
6. **Simulator and command:** `CaravanSimulator::seeded(..., array $options = [])`;
   `php artisan caravan:simulate --variant=families`, `--variant=trade-pays`, `--variant=families,trade-pays`
   (unknown name: error, exit code non-zero). The report's first line names the variant; per game it also prints
   `bonuses`.
7. Tests: options validated and stored; families deal (3 of its animal, hand size, seat to animal, kept by reset,
   stack running out); bonus on a confirmed trade, once a round, not for a same-kind swap, ledger balanced; command
   variants and the unknown-name error.
8. Commit: `feat(caravan): v3 trade options, family animals and trade pays`.
