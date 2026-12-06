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
- **Spaces, not lines:** a space is a road (steppe, desert, water or mountains), a village or a city. Each road space
  costs one card of its land; towns cost nothing.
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
- You get **1 transport card**.
- You **move or trade, never both.** Moving: **play as many cards as you hold, one per space** (Bart, 2026-12-06:
  "holding 4 horses, you can move 4 per turn"). One space a turn made a long delivery take 18 turns.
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

| Move rule | Turns |
|---|---|
| One space a turn, draw 1 (old) | 18 (23) |
| **As many cards as you hold, draw 1 (chosen)** | **7 (12)** |
| As many cards as you hold, draw 2 | 6 (9) |
| Ticket to Ride: draw 2 OR travel | 11 (17) |

With 15 rounds a team can now make about two deliveries, which also answers "one trip fills the game".

## Open (to settle before or with the bots)

1. ~~The map~~: done, see above.
2. Goods prices at X, and how "twice the value" at Y is counted.
3. Animal prices in coins, and what "buy protection" in a city buys (a guard card?).
4. Ferries: which waters, how far a ferry goes, how many teams ride it.
5. How many rounds a game lasts, and whether a team that has delivered draws a new objective.
6. Growing markets: what exactly a city gets after a team trades goods there.
