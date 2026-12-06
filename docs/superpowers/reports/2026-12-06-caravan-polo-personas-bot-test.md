# Caravan v4: persona bot test on the Polo board (2026-12-06)

Bart: "do the bot test. use different persona's. the Han bot, the traveller, the eco oriented one". The simulator is
`specs/assets/caravan-map/polo-board/polosim.py`; its docstring lists every rule and number. It plays the v4 spec as it
stands today: whole roads, 1 card from 5 face up, four goods that run out, hans, knights (1 / 2 / 3 to take a town),
fortify, free passage cards, rewards 1, 2, 3, bandits.

Every row is 1,000 games: 5 teams (one of each persona, seats and start towns shuffled each game), 15 rounds, 10 coins,
7 cards. A fair win rate is 20%.

## The personas

| Bot | Plays |
|---|---|
| traveller | delivers; shortest routes and objectives; buys nothing but goods |
| eco | coins per turn: most profitable objectives, routes round other teams' towns, a knight as guard for a rich cargo, free passage cards |
| han | owns towns: up to 3 knights, claims busy towns and capitals near it, fortifies its capitals, delivers in between |
| warlord | takes other teams' towns with up to 4 knights, the leader's and capitals first |
| balanced | delivers, holds 1 knight, claims the city it stands in when it can |

## Draft numbers the bots played

- Goods, bought / paid on delivery: glass 1 / 3, silk 2 / 5, spices 2 / 6, jade 3 / 8. Producers restock: glass in
  Venice, Aleppo, Damascus (3 each, +1 a round); silk in Yazd and Isfahan (3, +1); spices in Hormuz (4, +2); jade in
  Tabriz (2, +1; my pick, jade came from Khotan and was sold in the Ilkhan capital).
- Objectives: 2 or 3 goods to a city. The first team picks from the top 3, the rest blind; after a delivery, top 3.
- Special cards cost 3 coins in a city, from 3 face up: 15 knights, 6 fortify, 3 free passage each for mountains,
  steppe, desert.
- Tax 1 coin for every town you enter that another team owns.
- Bandits strike one region a round, shown a round ahead. 8 regions, each with a capital: Venice, Constantinople, Konya,
  Aleppo, Tabriz, Baghdad, Isfahan, Hormuz.
- 80 transport cards. With 60 the stack ran dry and teams sat waiting for a camel.

## What the bots found

**1. The rules as they stand are too slow, and teams go broke.** One card a turn and a whole turn to buy goods: a team
delivers 1.4 times in 15 rounds. Teams spend their coins on knights, taxes and bought cards, cannot pay their cargo any
more, and give up 2 to 4 objectives a game. A broke team has no way back.

**2. Three small rules fix the pace:** take 2 cards a turn, buy goods when you arrive (no extra turn), and a city buys
spare cards for 1 coin (Bart's v3 rule) so a broke team gets going again. Deliveries go to 3.2 a game, given-up
objectives to under 0.5.

**3. Then owning towns does not pay.** A han spends about 10 coins on knights and earns 6 in taxes. Han and warlord win
3%.

**4. Two levers make towns pay:**
- **The owner of a producing town is paid for the goods others buy there** (own Tabriz, and every jade buyer pays you):
  the han earns 9 coins a game from it.
- **Every town you own counts at the end.** 3 coins a town overshoots (han 25%, eco 10%); **2 a town, 4 a capital** gives
  the most even table: han 17%, traveller 20%, eco 16%, warlord 12%. A second seed lands within 3 points.

**5. A bit of everything wins.** The balanced bot (delivers, and claims the city it stands in with one knight) wins 30 to
40% in every setting. No single plan wins; mixing does, which is what we want children to find out. One knight to claim a
town on your way is the best buy in the game.

**6. Taking towns from others is rare: 0.6 times a game for the warlord** (0.9 with knights at 2 coins). Two knights cost
6 coins for one town. Most of the pressure on other teams comes from taxes (a traveller pays 4 coins a game), the market
owner, the race for goods that run out, and taking the card someone needs.

**7. The 1, 2, 3 rewards snowball a little.** The team ahead at half time wins 49% of games (fair 20%); with every reward
at 1 card, 42%. Win rates per persona hardly change.

**8. Bandits shown a round ahead are mild.** A team loses about half a good and half a knight a game. They still matter
for the owners: without bandits the han drops from 17% to 14% (its towns are safe stops) and the balanced bot climbs to 40%.

**9. Loophole: buying your cargo in its own goal city.** A delivered good stays on sale in that city, so a team could buy
silk in Venice and deliver it to Venice for profit. The bots are barred; the rule needs a line: "cargo must come from
another town".

## Win rates, every setting

| Setting | han | traveller | eco | warlord | balanced | leader at half time wins |
|---|---|---|---|---|---|---|
| Rules as they stand (1 card, a turn to buy) | 10.1 | 31.8 | 22.5 | 10.1 | 25.4 | 49% |
| + 2 cards, buy on arrival, sell cards | 2.8 | 33.1 | 29.0 | 3.3 | 31.8 | 49% |
| + market owner paid, towns count 3 | 24.9 | 13.9 | 10.5 | 17.9 | 32.8 | 52% |
| **+ market owner paid, towns count 2 (recommended)** | **17.4** | **20.2** | **15.8** | **11.8** | **34.8** | **49%** |
| recommended, second seed | 20.1 | 17.6 | 14.8 | 11.1 | 36.4 | 51% |
| recommended, at most 3 towns a team | 21.9 | 14.0 | 12.8 | 14.4 | 36.8 | 47% |
| recommended, rewards 1 each | 18.8 | 16.9 | 14.3 | 12.9 | 37.0 | 42% |
| recommended, no bandits | 14.0 | 19.4 | 16.9 | 9.8 | 39.9 | 48% |
| recommended, knights 2 coins | 25.4 | 13.1 | 13.9 | 17.9 | 29.7 | 50% |
| recommended, tax 2 | 29.6 | 10.8 | 10.6 | 16.4 | 32.8 | 47% |
| recommended, 4 teams, no balanced bot | 22.9 | 32.0 | 28.4 | 16.6 | | 46% (fair 25%) |

## Recommended for the next round

1. Take 2 transport cards a turn (from the 5 face up or blind).
2. Buy goods when you arrive in a town; it does not take your turn.
3. A city buys spare transport cards for 1 coin.
4. The owner of a producing town is paid for the goods other teams buy there.
5. Every town you own counts 2 coins at the end, a capital 4.
6. Cargo must come from another town than its goal.

## The simulator was checked

A separate reviewer read the code and found six bugs, all fixed before the runs above: a broke team could wait forever
for goods it could not pay, a han could stall in a city with no knight on offer, a team already in its goal city never
delivered, bandit safety in a rival's town did not check that tax was paid, the half-time leader ignored town points,
and buying on arrival stopped a team even when it bought nothing. Coins, transport cards and special cards are counted
after every round and never appear or vanish.

## Limits of the bots

The bots do not trade with each other, do not dodge the bandits' region, and four of the five play one plan to the
extreme; children will mix more, as the balanced bot does. Bot results settle numbers and spot broken rules; whether it
is fun needs a class.
