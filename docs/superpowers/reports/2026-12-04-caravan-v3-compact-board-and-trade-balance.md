# Caravan v3: compact board and the two trade options, bot balance (2026-12-04)

Plan: `docs/superpowers/plans/2026-12-04-caravan-v3-compact-board-and-trade.md`. Branch `feat/caravan-v3`,
fd981d80c to 00187521c. Not merged, not deployed.

## Built

- **Compact board** (Bart: "remove Tana and Caffa ... more compact and more routes in between. Some routes sea and
  rivers are faster, you go further" and "You can add villages in between cities"): 15 cities, 13 villages (a stop:
  no seal, no market), 38 roads, 8 boats city to city. Start Astrakhan. Picture:
  `docs/superpowers/specs/assets/caravan-map/compact-board-villages.webp`.
- **Bots that shop:** each works out what its next roads cost, what it lacks and what is spare, offers spare for
  need, accepts useful deals and gifts, and counters.
- **Two trade options**, off by default, side by side in `php artisan caravan:simulate --variant=...`:
  - `families`: every team breeds one animal; 3 of its 6 cards each round are that animal.
  - `trade_pays`: after a trade, each side draws one bonus card (once a round per team, not for a same-kind swap).
- 114 caravan tests green. A fresh tester ran 600 of its own games (125,000 actions) plus 800 simulator games with
  random fuzzers: 0 broken rules. It found one latent hole (a die out of range could pay the Amulet as a bonus) and
  a loose option check ("false" switched an option on); both fixed in 00187521c.

## Trades per game

Four sensible bots, 100 games each (`--bots=greedy,greedy,greedy,greedy --seed=7`):

| Option | Trades | Bonus cards | Minutes | Wins by seat 1 / 2 / 3 / 4 |
|---|---|---|---|---|
| none | 0.6 | 0 | 7.0 | 40 / 22 / 20 / 18 % |
| families | 1.4 | 0 | 7.1 | 24 / 32 / 29 / 15 % |
| trade pays | 8.1 | 15.6 | 8.3 | 34 / 26 / 20 / 20 % |
| both | 8.2 | 15.3 | 8.3 | 26 / 25 / 25 / 24 % |

Mixed bots, 40 games each (`greedy, amulet, loner, greedy`, seed 1):

| Option | Trades | Amulet bot wins | Greedy | Loner |
|---|---|---|---|---|
| none | 0.3 | 75 % | 9 % | 8 % |
| families | 1.3 | 55 % | 18 % | 10 % |
| trade pays | 4.3 | 70 % | 8 % | 15 % |
| both | 4.4 | 85 % | 5 % | 5 % |

Before today (old map, old bots): 0.0 trades.

## What the numbers say

1. **Trade pays makes the table trade** (8 a game with four bots); families alone barely does (1.4). Both together
   give the fairest seats (24 to 26 % each) for about one minute more per game.
2. **Why need alone does not drive trade:** the trade step comes before the lay step, so when teams trade, no road
   has an animal yet; only desert (camels) and mountains (donkeys) are certain. And boats are free and carry about
   13 journeys a game, so a team needs few cards. Laying first, then trading, would give every team a real shopping
   list; that is a change to Bart's round order, so it is not built (a bot test is cheap).
3. **Trade pays is a free card for a 1-for-1 swap of two different kinds**: every team can get it every round
   (+1 card, a 7-card hand). That is the point (talk and deal), but it is a reward for trading, not a hard choice.
4. **The Amulet still decides the game** (55 to 85 %). New today: the first traveller takes the Caspian boats, so
   the Amulet holder can sail Astrakhan, Derbent, Baku, Astarabad in one turn for 3 seals with no card and no die.
   The fix proposed earlier still stands: the holder starts the next round, then the Amulet goes back into the stack.
5. Far east (Otrar, Merv, Samarkand, Kashgar) is reached in 0 to 5 % of team games; bots get 4 to 5 cities in 4
   rounds. Games run 7 to 8.3 simulated minutes against a 16 to 20 minute target (bot think times are a guess).

## Decisions for Bart

1. Which trade option: families, trade pays, or both (my pick: both).
2. The Amulet fix (holder starts next round, then the Amulet goes back into the stack), now that boats make it stronger.
3. Whether to bot-test laying before trading.

## After Bart's calls (1fefeb4dc, c33906c45)

Bart: "Yes, make default". Both options are on by default (`CaravanBoard::OPTIONS`), and the Amulet fix is in: the
holder starts the next round, then the Amulet goes back into the stack (`amulet_back`); whoever draws it holds it;
it can be bought only from its holder (else `no_holder`).

Four greedy bots, 100 games, seed 7, defaults: wins by seat **25 / 25 / 25 / 25 %**, 8.1 trades, 15.2 bonus cards,
2.2 Amulet draws a game. With no options the first seat still wins 37 %.

Mixed bots, 40 games, seed 1:

| Option | Trades | Amulet bot wins | Greedy | Loner | Amulet bought |
|---|---|---|---|---|---|
| none | 0.5 | 60 % (was 75) | 11 % | 18 % | 0.7 a game |
| both (default) | 4.4 | 62 % (was 85) | 15 % | 8 % | 0.6 a game |

The fix takes the edge off (85 to 62 %), but buying the Amulet still pays: for 2 cards (`AMULET_PRICE`) the buyer
travels first and takes the free Caspian boats (13 boat journeys a game). Levers to test next, one at a time:
a higher price (3 or 4 cards), a boat costs one card of any kind, or the team that bought the Amulet this round may
not sail.

### A higher Amulet price (Bart: "Higher price")

Mixed bots (`greedy, amulet, loner, greedy`), defaults on, 100 games per seed, `AMULET_PRICE` changed for the run only:

| Price | Amulet bot wins, seed 1 | seed 2 | Bought a game |
|---|---|---|---|
| 2 (now) | 57 % | 55 % | 0.7 to 0.8 |
| 3 | 57 % | 55 % | same |
| 4 | 56 % | 51 % | same |
| 5 | 55 % | 50 % | same |

**A higher price does not work.** Every round deals a fresh stack and empties every hand, so cards left at the end
of a round are lost anyway. A team rarely needs more than 2 or 3 of its 6 or 7 cards (boats are free), so it pays
even 5 cards with cards it would have lost. The edge is the turn order on free boats, not the price. Price 2 and 3
gave byte-identical games on seed 1: the extra card was never one the buyer needed. Next lever to test: a boat costs
one card, or the buyer may not sail that round.

### Boats cost a card (Bart: "boats do need a card. you pay for transport")

Built: a boat costs `BOAT_FARE` = 1 card of the team's choice (any animal or a guard, never the Amulet), still no
die, still one team a round. A team with no card left has no boat journey, so its turn passes.

| Run, defaults on, 100 games | Before | Boats cost a card |
|---|---|---|
| 4 greedy, seats 1 / 2 / 3 / 4 (seed 7) | 25 / 25 / 25 / 25 % | 25 / 25 / 26 / 24 % |
| Amulet bot wins (seed 1 / seed 2) | 57 / 55 % | 57 / 52 % |
| Boat journeys a game (mixed) | 13.7 | 13.7 |

Control: with a plain bot in the amulet bot's seat, that seat wins 23 % (seed 1) and 15 % (seed 2). So buying the
Amulet (0.7 times a game) is worth about +35 points, and neither the price nor the fare touches it.

**The root cause is the deal, not the Amulet.** Hands are emptied every round, and a team needs 2 or 3 of its 6 or
7 cards. The rest would be lost anyway, so any price in cards (Amulet, boat, market) is paid with cards worth
nothing. Fixes that touch the root: unused cards stay in the hand for the next round (up to a limit), or a smaller
hand. A fix that touches only the Amulet: the team that bought it this round may not sail.

A fresh tester ran 600 more games (2 to 5 teams, random fuzzers, every option mix) against the new Amulet rules:
0 broken rules, ledger balanced, starter, `amulet_back` and travel order right every round. One loose input check:
a count of 1.9 or "1.0" was read as 1 card; now only whole counts are cards (a form's "1" still is). Open: a released
holder keeps the Amulet and still starts the next round (the spec does not say).

## Keep cards, sell for silver (a5ea775ad, 7dab116c1, 1b58361fe)

Bart: "yes you should keep the cards, but you can sell the cards for silver (only in cities)". Built: hands carry
over (the stack is the paper deck less what teams hold), `sell` in cities at 1 / 2 / 3 silver a card by distance,
score = 3 points a seal + silver. The market and the trade bonus hand out only cards still in the stack. The bots
now pick their way by seals and silver per journey (before: nearest city, so they never went east). A fresh tester:
2,800 games, 0 broken rules.

Seal value 3, 5 or 8 changes little: the amulet bot wins about half its games at any value (before the bots weighed
silver).

Four greedy bots, 300 games, seeds 1000 and 5000 (seeds close together share most games; use far apart seeds):

| Option | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Average score |
|---|---|---|---|---|---|
| families + trade pays (default) | 51 to 55 % | 21 to 24 % | 7 to 8 % | 17 to 18 % | 52 / 44 / 40 / 48 |
| trade pays only | 17 to 18 % | 39 % | 22 to 25 % | 18 to 22 % | 49 / 49 / 48 / 46 |

Mixed bots, trade pays only (seed 1): amulet bot 22 %, greedy 36 %, loner 5 %. **The Amulet no longer wins.**

**Families now decide the game.** The money is in the far east (3 silver a card) behind desert roads that only
camels cross. With 4 teams and 3 animals, seats 1 and 4 both breed camels and share 11 camels in a deck that no
longer resets; seat 1 is dealt first and starves seat 4; seat 3 breeds donkeys (mountains), the least useful. With
families off, average scores are within 3 to 4 points.

### Families off by default (Bart: "we should turn families off")

`CaravanBoard::OPTIONS` is now families off, trade pays on; `caravan:simulate` with no `--variant` follows it. A table
can still switch families on. 135 tests green, 0 broken rules in 1,500 games below.

| Run, 300 games, seed 1000 (5000) | Result |
|---|---|
| 4 greedy, wins by seat | 17 / 39 / 22 / 22 % (18 / 39 / 25 / 18 %), 6.8 trades, 9.2 minutes |
| 3 greedy | 29 / 50 / 21 % |
| 5 greedy | 19 / 36 / 20 / 13 / 12 % |
| Mixed bots, seed 1 | amulet bot 24 %, greedy 36 %, loner 5 %, Amulet bought 0.2 a game |

**Open: seat 2 wins too often** (36 to 50 % at every table size), though seat 1 has the higher average score (49.6
against 49.3). Not tie-breaks: the top score is tied in only 30 of 300 games, and seat 2 wins about 110 games
outright. Seat 1 ends with the most silver and the fewest seals, seat 2 with the most seals: something in the order
of turns (who travels or lays right after whom) favours the second seat. Not yet found.

## Boat cards, river paths, and why the first seat wins (1697ac22b, 10f7d46bb)

Bart chose a Boat card as the fourth kind ("a boat is also transportation"): only a Boat card pays a boat (9 in the
stack), families breed four kinds. River paths ("along a river, there's also a path, but the path takes 1 extra
round"): Syr Darya and Amu Darya get a free path with a camp halfway; entering the camp ends the travel turn. A
fresh tester: 1,500 own games plus 8 simulator runs, 2 to 5 teams, 0 broken rules. Side effect kept on purpose: a
team at a river town can always walk the free path, so its travel turn ends with Done, not by itself.

The first seat then won 51 to 56 %. Hand size 4 to 8 and Boat cards 0 to 18 do not change it (40 to 64 %).

**Root cause (diagnosis, 2,000 instrumented games):** round 1 is a race for the openings out of Astrakhan. Only one
road reaches a city in one journey (Astrakhan to Saraichuk); the boats to Derbent and Mangyshlak take one team each.
The round's starter lays that road with the animal it holds most of, after trading has closed, so it always walks
it (2,000 of 2,000 games); the others walk it only if they happen to hold that animal (37 to 43 %) and 11 to 18 %
sit in Astrakhan all round. The opening decides the game: Saraichuk openers end on 45 to 47 points, boat openers
39 to 40, stuck teams 30. It is round 1 alone: starting round 1 at seat 2 moves the edge to seat 2. Before Boat
cards the best opening was the Derbent boat, taken by the next team after the starter: the old seat-2 edge.

A second, simulator-only cause: bots answered offers in seat order and the first acceptable answer won, so seat 1
won every tie as trade partner. Fixed: answers come in a shuffled, seeded order (4 greedy: 45 / 20 / 19 / 17 %).

Measured on scratch copies (2,000 games, seed 1000): lay before trade alone 33 / 26 / 21 / 19 %; with the shuffle
26 / 26 / 25 / 23 %; 3 teams 38 / 29 / 33 (seat 1 starts rounds 1 and 4); 5 teams 25 / 21 / 19 / 17 / 18; stuck
in round 1 falls to 1 to 3 %. Lay before trade changes Bart's round order: his call.

## One journey a round, goods, the Khan's orders, defaults (629b827ca to the defaults commit)

Bart chose "every journey takes a round", trade goods (glass, silk, spices, bought with silver at the source, sold
far away), the Khan's orders (bring n silk or spices home to Astrakhan for 10 or 6 silver each) and asked for
rubber-banding. Built: one journey a round; rounds and hand as table settings; five options off by default (lay
first, last goes first, catch-up draw, raiders hunt the leader, the leader cannot buy the Amulet); goods; orders.
A fresh tester: 500 fuzzed games, 120,000 actions, 0 broken rules; five findings fixed in 252a18ee8 (the lay-first
spice drop was a bot laying toward a seal before buying: 51 to 84 %).

Silk orders were never delivered at 8 or 10 rounds (Samarkand is 5 journeys out). Defaults now (Bart: "Yes, set
defaults"): **10 rounds, one lay lap, Bukhara also sells silk.** Four greedy bots, 300 games:

| Seed | Wins by seat | Minutes | Orders delivered | Leader after round 2 wins | Final gap |
|---|---|---|---|---|---|
| 1000 | 28 / 27 / 21 / 24 % | 17.3 | 66 % (silk 45, spices 86) | 27 % | 23.6 |
| 5000 | 29 / 24 / 25 / 22 % | 17.3 | 64 % (silk 41, spices 87) | 27 % | 23.8 |

3 teams 38 / 30 / 32 % (12.9 minutes; seat 1 starts rounds 1, 4, 7 and 10), 5 teams 21 / 21 / 20 / 20 / 18 % (22.2
minutes). Mixed bots: amulet 11 %, greedy 42 %, loner 4 %. About 28 goods bought a game, and goods bring 76 of
about 120 silver per team. With goods and orders the seats are fair without a catch-up rule; the catch-up options
change the spread by a few points only (they stay off).
