# Caravan v3: trade goods, the Khan's orders, catch-up (draft, 2026-12-04)

Extends `2026-12-04-caravan-v3-tables-turns-routes-design.md`. Numbers marked *draft* are for the bots to tune.

Bart, 2026-12-04:
- "holding on to real trade goods should give you more than for a horse. Like silk or venetian glass"; goods: glass,
  silk and spices; "Buy with silver at its source"; silk sells for more the further west you take it.
- "They should get a specific bonus objective card. They can earn extra if they reach X with amount of Y. A king has
  ordered Y and awaits your return in Astrakhan." and "So you go there, trade along the route, and come back with the
  grand prize."
- "how many cards you draw each round should also be tested."
- "I believe we need more rubberbanding: how do we do this?"

The arc of a game becomes out and back: leave Astrakhan with Venetian glass to sell on the way, buy silk or spices
far away, and bring the Khan's order home.

## One journey a round (J)

- **J1** Bart: "If you are on route, you can sell and buy, but not move. moving cost 1 round." He chose: every
  journey takes a round. In the travel step each team makes at most one journey (road, boat or river path), then
  its turn ends; it may pass. Selling, buying and trading stay in the trade step. The river camp needs no rule of its
  own any more: the path is two journeys, so two rounds, the boat one.
- **J2** Fewest journeys from Astrakhan: Saraichuk, Derbent, Mangyshlak 1; Baku 2; Tabriz, Astarabad, Urgench,
  Jend 3; Bukhara, Chach 4; Otrar, Merv, Samarkand 5; Kashgar 6 (on foot: Samarkand 6, Kashgar 7). A round trip to
  Tabriz is 6 rounds, to Samarkand 10 to 12. **Rounds and the hand become table settings** (`rounds`, `hand`),
  bot-tested 6 to 12 rounds and 2 to 6 cards. **Defaults (Bart, 2026-12-04, "Yes, set defaults"): 10 rounds, 6
  cards, one lay lap** (with one journey a round the second lap was all passes), about 17 minutes a game.
- **J3 Lay first** (`lay_first`, an option to bot-test): the round is lay, trade, travel. Diagnosis 2026-12-04:
  round 1 is a race for the one road out of Astrakhan that reaches a city in one journey; the starter lays it after
  trading has closed and always walks it. Measured on copies: seats 26 / 26 / 25 / 23 % with lay first.

## Goods (G)

- **G1 Three goods**, kept apart from the cards (they are not dealt, not in the hand, not laid, not paid for
  journeys): **Venetian glass** from the west, **silk** from the east, **spices** from the south.
- **G2 Buy** on the team's own trade turn, standing in a source city, with silver, as many as its silver and the
  supply allow. Sources: glass in Astrakhan; silk in Kashgar, Samarkand and Bukhara (Bukhara added with the defaults: 4 journeys
  out, so a silk order fits in 10 rounds; silk then sells for at most 4 in Astrakhan); spices in Tabriz and Merv. Price 2
  silver (*draft*). Supply 8 of each (*draft*; paper: tokens).
- **G3 Sell** on the team's own trade turn in any city (never a village or camp), for more the further it is from
  the good's nearest source: 0 to 2 journeys 2 silver, 3 to 4 journeys 4, 5 or more 6 (*draft*). So glass pays in
  the east, silk in the west, spices both ways. Each city tile prints its three prices.
- **G4** Silver can now go down (buying goods). Unsold goods score nothing (*draft*), except toward an order.
  Raiders do not take goods (*draft*).

## The Khan's orders (O)

- **O1** At the start of the game every team draws one secret order card: "The Khan in Astrakhan has ordered 3 silk.
  Bring them to Astrakhan." Orders ask for silk or spices (glass comes from Astrakhan itself), 2 to 4 of one good.
- **O2 Delivery:** a team standing in Astrakhan with the goods hands them in at once (on arrival, or on its trade
  turn) and takes the reward. Reward per good beats any sale: silk 10, spices 6 (*draft*), so 3 silk is 30 silver.
- **O3** A failed order costs nothing (*draft*). One order per team per game (*draft*; a second order once the first
  is delivered is a later option).
- **O4** A return trip needs time: bot-test 4, 5 and 6 rounds.

## Hand size (H)

- **H1** Bot-tested 4 to 8 cards a round (2026-12-04, 4 greedy bots, 300 games): scores rise about 7 points a card,
  the seat spread barely moves (first seat 40 to 51 % at every size). Keep 6 until goods and orders are in, then
  test again.

## Catch-up (C)

Each a rules option, bot-tested alone and together, measured by wins by seat, how often the leader after round 2
wins, and the final gap from last to first.

- **C1 Last goes first** (`catchup_order`): each round starts with the team lowest in score (a tie: the later seat),
  instead of the start moving one seat clockwise. The Amulet holder still starts when there is one. Round 1: the
  last seat starts. This also takes away any edge of sitting first.
- **C2 Catch-up draw** (`catchup_draw`): the team (or teams) lowest in score draw one extra card that round.
- **C3 Raiders hunt the leader** (`raiders_leader`): when the raiders come, they strike the team highest in score;
  a guard still saves it.
- **C4 Hidden silver** (no code, paper and screens): silver is kept face down, so the leader is less obvious; seals
  stay open.
- **C5 The leader cannot buy the Amulet** (`amulet_not_leader`), from Bart's question "the player who is already
  first can't buy the amulet, because they already posess it?". Today only the holder is refused (`already_yours`);
  the team that starts a round does not own it (the Amulet goes back into the stack each round). With C5 the team
  highest in score cannot buy it either, so buying the first turn is for the teams behind.
