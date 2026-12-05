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
