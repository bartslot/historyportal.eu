# Caravan v4: the rules from Bart's playtest (draft, 2026-12-04)

Bart played v3's ideas on a map of his own and wrote down what worked. This draft turns his notes into rules; v3
(`2026-12-04-caravan-v3-*`) is the engine to reuse. Numbers marked *draft* are for the bots to tune.

## Decided (Bart, 2026-12-04)

- **No laying.** The land decides the card: mountains a donkey, water a boat, steppe a horse, desert a camel.
- **Most coins at the end wins**, after a fixed number of rounds. Delivered goods pay out as coins.
- **Market rates go by the place, better in bigger places:** "in bigger cities it's better rates. 3:1 goods of your
  own for 1 random card. 1:1 in big cities." Give 3 of your cards for 1 random card from the stack on the road, 2
  in a village, 1 in a big city.
- **Bandits:** the bots test three strengths and Bart picks: 1 in 6 (a 6), 1 in 3 (a 5 or 6), and a bandit track
  (each 6 moves the bandits closer, the third 6 hits everyone standing on a road). A hit takes half your coins
  unless you are protected.

## From the playtest notes

### The board
- **Roads, not spaces** (Bart, 2026-12-06: "it's not fun to have to stop 4 times... Less stops, more choice, more
  playable turns"): a road between two towns is paid whole, 1 card of its land, 2 for a long road. You never stop on
  a road, so every turn ends in a town, and every town is a choice. The board shows the cost as dots in the middle of
  each road (one dot, one card); a sea lane is 1 boat.
- **Three routes from each area to the next** ("we should give 3 routes to a next area").
- **Protection:** a road gives none. A walled village protects you and sells animals. A walled city protects you,
  sells animals and protection, and buys goods. (Board art: cities walled and square, villages walled and round.)
- **Ferries** move one area downstream each round, one way only, so you cannot return at once. Rule not finished
  ("Boat mechanic").

### The start
- An **objective card**: "Go to city X. Buy silk, glass or spices at X, bring them to city Y." Y is far from X, on
  the other side of the board (a big city like Tabriz). Goods sell at Y for twice their value.
- **7 transport cards** and **6 to 10 coins**, more on a bigger map.

### A turn
- You **take 2 transport cards** (Bart, 2026-12-06, as in Ticket to Ride): 4 lie face up beside the board; take 2 open,
  2 from the stack, or 1 of each.
- You **move or trade, never both.** Moving: **travel as many roads as your cards pay** (Bart, 2026-12-06: "holding
  4 horses, you can move 4 per turn").
- **Buy goods when you arrive** in a town; it does not take your turn (Bart, 2026-12-06: "It speeds up the game").
- **Stuck:** trade with another team, or pay **2 coins for 1 transport card**.
- **Trade with other teams:** any cards, swapped or sold for coins. Other teams usually give better rates than a market.
- **Buy animal cards with coins** in walled villages and cities.
- **Boat cards are scarce** in the stack and are worth twice a normal card in a trade.

### Goods
- You get your goods in city X and deliver them to city Y. **Goods cannot be sold on the way or traded:** they must
  be delivered.
- Some cities buy silk and sell spices. **A city that a team traded silk with now has silk to trade** (markets that
  grow with play).

## Board and bot test (2026-12-05)

- Board: Bart's map redrawn on the real 1340 map (`assets/caravan-map/v4board.py`, `v4-board-draft.webp`), approved by
  Bart for testing. Five lands, three routes between neighbours (inland, coast, sea), Volga ferry downstream only.
- Bot test: `reports/2026-12-05-caravan-v4-board-bot-test.md`. Recommended: bandits strike on a 5 or 6 after each round
  and take half the goods (not coins); 8 coins, 7 cards, 6 boats, 15 rounds, growing markets. Open: one trip fills the
  game, so payouts do not yet separate the teams.

## Pace (2026-12-06, Polo board)

One far delivery (seller to a big city on the other side, median 10 cards, Venice to Hormuz 12), 7 cards to start,
buy the missing card when stuck. Turns, median (90% of games within):

| Move rule | Turns | Stops on a road |
|---|---|---|
| One space a turn, draw 1 (old) | 18 (23) | many |
| As many spaces as your cards pay, draw 1 | 7 (11) | 2.4 |
| **Whole roads, as many as your cards pay, draw 1 (chosen)** | **4 (8)** | **0** |
| Whole roads, draw 2 | 3 (6) | 0 |
| Ticket to Ride: draw 2 OR travel, per space | 11 (17) | many |

The board for whole roads (`assets/caravan-map/polo-board/`): Erzincan is a pass-through on the Sivas to Erzurum road,
not a stop; four real roads give six towns a third way out (Konya to Ayas, Hamadan to Isfahan, Yazd to Shiraz, Basra to
Shiraz). A far delivery passes 6 towns. With 15 rounds a team makes three or four deliveries, which also answers "one
trip fills the game".

## Goods and cities (Bart, 2026-12-06)

Decided:
- **Four goods only: spices, glass, silk, jade**, each with a different value (draft: by how rare it is).
- **Goods run out.** A market holds a few goods; only the town that **produces** a good restocks it each round. A town
  that received a good by delivery can sell it on, but does not restock it.

Bart's idea, to bot-test:
- **Only capitals can be owned** (Bart, 2026-12-06), one per region: Venice, Constantinople, Konya, Aleppo, Tabriz,
  Baghdad, Isfahan, Hormuz.
- **Other traders pay the owner to trade the good**: a team that buys goods in a region pays the capital's owner
  instead of the bank (draft reading: every good bought anywhere in that region).
- **Owned capitals count toward the end result**: 2 coins each (bot-tested with the limit below; 4 without it).
- **A team owns at most 2 capitals** (Bart, 2026-12-06: "there should be a limited of places players can 'own'. making
  it more meaningful to own something"). 8 capitals, 5 teams: not everyone gets two.
- Owning costs little when the capital is unclaimed (1 knight), more when it is claimed (2, fortified 3). A knight
  costs 3 coins (bot-tested; at 2 coins the han wins 31%).
- **Own a town** by building a han in it (a han, Persian caravanserai, is a walled inn on a caravan road: merchants,
  animals and goods slept safe behind its gate; the Seljuks built them a day's march apart, e.g. Sultan Han on the
  Konya road, 1229). The town turns your colour.
- Every team that passes your town pays you a tax, and is safe from the bandits there.
- A **capital** controls its region: its owner is safe from the bandits anywhere in that region.
- **Special cards** (like Catan's), bought with coins: knights (one card, also called army): take over a rival's town, or keep the bandits off you: a
  knight in hand protects you, but you lose it when the bandits target you, free passage over
  mountains, steppe or desert.
- **Taking a town** (Bart, 2026-12-06): 1 knight takes an unclaimed town, 2 knights a town another team owns. The owner
  can **fortify** it with a special card: +1, so 3 knights. "So buying knights becomes important."
- Rewards: 1 special card for your first delivery, 2 for the second, 3 for the third.
- Open: jade came from Khotan, far east of this board (al-Biruni's yashm); which board town sells it.

## Persona bot test (2026-12-06)

`reports/2026-12-06-caravan-polo-personas-bot-test.md` (simulator `assets/caravan-map/polo-board/polosim.py`): han,
traveller, eco, warlord and balanced bots on the Polo board. As the rules stand, play is too slow and teams go broke.
Recommended: take 2 cards a turn, buy goods on arrival, cities buy spare cards for 1 coin, the owner of a producing town
is paid for goods bought there, owned towns count 2 coins at the end (a capital 4), cargo must come from another town
than its goal. Then every persona wins 12 to 20% and the mixed bot 35%.

Round 2, Bart's rules (4 cards face up, take 2; buy on arrival; capitals only; buyers in a region pay its capital's
owner; at most 2 capitals a team, 2 coins each at the end; knight 3 coins): han 20%, traveller 18%, eco 13%, warlord
15%, balanced 35%. Same report, section "Round 2".

## Play against the bots (2026-12-06)

Bart: "Can I please play it against other bots? and can you deal me the cards online?" `assets/caravan-map/polo-board/
play.py` is a local page (`python3 play.py`, then http://localhost:8765) where one seat is yours and polosim's bots play
the others between your turns. It deals the cards on screen (4 face up and the stack, your hand, special cards, your
objective), rings the towns you can reach in the colour of the card each road costs, and switches between the painted
board (ChatGPT's paint-over of the flat map) and the flat one. The rules are polosim's; where a player has a choice the
bots do not take, the page lets you choose: whether to buy on arrival (buying still ends the journey), which reward card
and which of the top 3 objectives. You may buy a transport card only one you miss for a road out of your town, fortify one
capital a turn and give up an objective once a turn.

## Open (to settle before or with the bots)

1. ~~The map~~: done, see above.
2. Goods prices at X, and how "twice the value" at Y is counted.
3. Animal prices in coins, and what "buy protection" in a city buys (a guard card?).
4. Ferries: which waters, how far a ferry goes, how many teams ride it.
5. How many rounds a game lasts, and whether a team that has delivered draws a new objective.
6. Growing markets: what exactly a city gets after a team trades goods there.

## Far goals pay more (2026-12-06)

Bart, playing against the bots: "Venice is so far off and not very connected I don't want to go there ever", and
Aleppo and Damascus sell glass next to each other. An objective paid the same for a goal next door as for one across
the board. Bart chose: far goals pay more.

- A delivery pays its goods plus 1 coin for every card of reach: the cheapest way, in cards, from the nearest market of
  the farthest good to the goal city (`polosim.reach`, `--far 1`). Silk to Venice: 10 becomes 18.
- Bot test, 1500 games each: far 0 / 1 / 2 gives a winner of 46 / 62 / 77 points and Venice 3.5% / 4.6% / 5.0% of all
  deliveries. Far 2 halves what capitals are worth next to coins (warlord wins 11%); far 1 keeps the bots in balance.
- Venice is still a corner: the extra pay makes a Venice goal worth taking, not a place to visit for glass.

Also from the same playtest: a route guide (red line to the next stop, the steps written out), restock and resale
shown in the panel, coins shown by your hand, and the game saved to disk so a server restart keeps it.

## Homes (2026-12-06)

Bart: "When you start, you pick your starting city. You become the owner of that city. Other players have to pay you
taxes. A city's trade good is also what you receive immediately. Start in Venice (own Venice + glass trade to ->
Tabriz)."

- The homes are the five capitals that make a good: Venice (glass), Aleppo (glass), Tabriz (jade), Isfahan (silk),
  Hormuz (spices). Five teams, one home each. On the bot page you pick yours in the New game dialog; the bots take the
  rest at random.
- You own your home from the start (others pay you the 1 coin tax, its region's market pays you) and carry its good
  for a first trip to a city 5 to 8 cards away. About 10 coins of goods: 3 glass, 2 silk, 2 spices or 1 jade, taken
  from the home's market (`polosim --start home`, the default; `--start random` is the old rule).
- Unowned capitals show a white city piece on the board; an owned one shows the owner's colour. The All-rounder bot
  is orange now, not white.
- Bot test, 3000 games: personas win 13 to 26% (old start 13 to 32%), more deliveries (2.6 to 4.0 a team). By home:
  Tabriz 40%, Hormuz 21%, Aleppo 16%, Isfahan 13%, Venice 10%. Tabriz is the only jade market: every jade buyer pays
  its owner 3 coins a jade (22 coins a game, Venice gets 8). Tested, not applied: the market owner gets 1 coin a good,
  the rest to the bank; then Tabriz 25%, Hormuz 26%, Aleppo 20%, Isfahan 16%, Venice 13%.
