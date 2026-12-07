# Caravan v4: bot test of the Caspian board (2026-12-05)

Bart approved the v4 board draft (`specs/assets/caravan-map/v4-board-draft.webp`) and asked for a bot test. Before the
rules go into PHP, a small design simulator (`specs/assets/caravan-map/v4sim.py`) plays them on that board. Its
docstring lists every rule and number. A separate reviewer checked it, and the bugs it found are fixed: bought cards
were created out of nothing, the "leader" metric was skewed by ties, and each bot always sat in the same seat. The card count holds at
44 in 500 test games.

Every row is 2,000 games: 4 greedy and careful bots (careful bots buy a guard before travelling with goods), 15 rounds,
8 coins, 7 cards, a 44-card stack (14 horse, 14 donkey, 10 camel, 6 boat), growing markets on. "Objectives" is the win
rate range across the 8 objective cards; fair is 25.

## Draft numbers the bots played

- Goods: bought for 1 coin where they are made. A walled city pays 1, 2 or 3 coins as the nearest source is under 3,
  3 to 5, or 6 and more moves away. A wagon carries 6 goods.
- Objective: 3 goods from X to Y, paid twice Y's price (18 coins). Every Y is a far market, so every card pays the same.
- Stuck: 2 coins for an animal of your choice, then move. Towns sell animals for 1 coin (a trade turn). Boats cannot be
  bought. Market swaps: road 3:1, village 2:1, city 1:1. A guard costs 2 coins in a city.
- Growing markets: each sale of a good in a city lowers its price there one step.

## What the bots found

**1. One trip fills the game.** A trip from X to Y takes about 10 turns with buying and delivering. In 12 to 15 rounds,
93% of teams deliver once, and almost nobody delivers twice. Without bandits, 93 to 98% of games end in a tie: everyone
earns the same 18 coins. The scoring does not yet separate the teams.

| | ties | coins a team | gap first to last |
|---|---|---|---|
| objective only | 98% | 26.9 | 7.8 |
| + growing markets | 93% | 20.8 | 16.8 |

**2. Bandits that take coins do almost nothing.** Teams spend their coins on goods at X and earn them at Y, in a town.
On the road they carry two or three coins, so a raid takes 0.1 to 0.8 coins a team. A guard is then a waste (careful
bots win 3%, greedy 47%). Bandits that take half the goods hurt (2 to 3 goods a team, 6 to 9 coins), and a guard is worth
its price (careful 27%, greedy 23%).

| bandits | take | strikes a game | lost a team | ties | careful / greedy win % |
|---|---|---|---|---|---|
| a 6 (1 in 6) | coins | 2.5 | 0.6 coins | 41% | 3 / 47 |
| a 6 (1 in 6) | goods | 2.6 | 1.8 goods | 48% | 25 / 25 |
| a 5 or 6 (1 in 3) | coins | 5.0 | 0.8 coins | 43% | 3 / 47 |
| **a 5 or 6 (1 in 3)** | **goods** | **5.0** | **3.1 goods** | **37%** | **27 / 23** |
| track (third 6) | coins | 0.5 | 0.1 coins | 45% | 4 / 46 |
| track (third 6) | goods | 0.5 | 0.3 goods | 76% | 19 / 31 |

The track is too rare: half a strike a game.

**3. Starting money, cards, boats, length** (bandits a 5 or 6, taking goods):

| change | ties | deliveries | objectives | note |
|---|---|---|---|---|
| 6 / 8 / 10 coins | 44 / 37 / 36% | 0.93 | 21-33 / 19-37 / 19-38 | 8 is enough |
| 5 / 7 / 9 cards | 32 / 37 / 40% | 0.93 / 0.93 / 0.87 | about the same | 9 empties the stack |
| 3 / 6 / 9 boats | 34 / 37 / 37% | 0.84 / 0.93 / 0.96 | 13-37 / 19-37 / 16-36 | 3 boats strands the sea trips |
| 12 / 15 / 20 / 25 rounds | 36 / 37 / 21 / 12% | 0.90 / 0.93 / 1.12 / 1.39 | 20-34 / 19-37 / 16-39 / 12-43 | longer: where the first trip ends decides too much |
| 3 / 5 teams | 34 / 41% | 0.96 / 0.82 | | 5 teams need a bigger stack |

Seats are fair in every row (22 to 29% with 4 teams). 16% of moves go by sea.

## Recommended defaults

- **Bandits: a 5 or 6 on the table die after each round, and they take half your goods, not your coins.** This is the
  only setting where bandits matter and a guard is worth buying. It also fits the story: raiders want the cargo.
- 8 coins, 7 cards, 6 boats in a 44-card stack, 15 rounds, growing markets on.

## Still open

The bots play one way and do not trade with each other, so real classes will tie less. The structure still gives
everyone the same single payout. Ideas to test next:

1. The first team to deliver to a city earns a bonus (a race).
2. Each team chooses between two objectives: a short, safe one or a long, rich one.
3. Teams trade with each other (Bart's playtest rule), with a simple trading bot.

Rerun: `python3 v4sim.py --games 2000 --saturate --bandits fivesix --loot goods --bots greedy,careful`
(`--line` for one line; `--rounds`, `--coins`, `--hand`, `--boats`, `--teams` to vary).

## Region bandits (tested 2026-12-05, dropped by Bart)

Bart asked for bandits that block roads, so the board got 6 regions, one for each die number (`v4board.REGIONS`). The bandits
held one region at a time. Its roads were closed, and teams caught there lost half their goods. The bots tested
four ways to move the bandits: the die every round (roam), on a 5-6 (roam56), the last-placed team on a 5-6 (rival), or on a 6 (rival6).
They also tested three outcomes for a caught team: back to its last town, flee to the nearest town, or held until the bandits move on.
Each row below is 2,000 games, 18 rounds, with the voyage rule (below):

| bandits | caught team | teams with no delivery | deliveries | caught a team | bandit moves a game |
|---|---|---|---|---|---|
| a 5 or 6 robs everyone on a road (old) | stays | 3% | 1.08 | | 6.0 |
| roam | back to last town | 17% | 0.85 | 0.81 | 15.2 |
| roam | held | 7% | 0.96 | 0.72 | 15.2 |
| rival | back to last town | 17% | 0.86 | 0.55 | 3.9 |
| rival | flees | 13% | 0.92 | 0.50 | 3.7 |
| roam56 | flees | 7% | 0.99 | 0.24 | 5.2 |

Bart decided after this: robbers do not block roads. What still holds for the next board:

1. **One boat card pays a whole crossing, port to port.** By the end of a game the stack is empty (0.1 cards left),
   and boats cannot be bought. Teams then got stuck at sea. With the rule, teams that never deliver dropped from 12% to 7% (roam, held) and from 21% to 13% (rival, flees).
2. Sending a caught team back costs too much: 17 to 25% of teams never deliver.
3. Bot fixes kept in `v4sim.py`: a bot no longer sails out without boats for the whole crossing; options `--voyage`, `--limit`
   (a hand limit of 8 changed nothing), `--escort` (small effect). A separate reviewer checked the new code. Card count,
   closed roads and pathfinding hold.
4. This board favoured some objective cards in every mode (Sultaniya to Astrakhan won 37 to 46%, Tabriz to Urgench 11 to 14%).
   The next board needs the same check.
