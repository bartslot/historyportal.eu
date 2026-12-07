# Caravan v3: tables, turns, routes (2026-12-04)

Replaces `2026-12-04-caravan-raiders-and-trade-design.md` (v2.1, never built) and builds on v2
(`2026-12-03-silk-road-routes-game-design.md`, live as e69f9d802). Bart, 2026-12-04:

- "I want what happens during the trip a roll of the dice" / "raiders are coming closer, everytime you hit a 6 like
  catan" / "if you hit 3 6's the raiders come" / "if you don't have a guard or quick transport you will lose more"
- "You get cards from the stack. Some will get more guard cards, some less. You can trade with your partners. [...]
  You can only trade with other players who are in the same village."
- "we need different routes to go to places [...] I split the class into 3 groups, where every team is of 2
  children" (chose: 3 groups of 4 teams, taking turns)
- "there's also boats on rivers/sea of azov. only 1 team can take a ferry, otherwise it's gone. It's travel is very
  quick and gives a good boost to a team [...] Trade in towns that are closer must be worse in terms of cost. Trade
  in towns that are further away should reward."
- "Use the same map as Elfenland" (agreed: our own Silk Road map built the Elfenland way, not their board)
- "Should fit around 20 minutes of gameplay."
- "We can switch the maps, fullscreen maps. The observer (teacher screen can switch between games played). The kids
  are on laptops. [...] the camera is focused on the player [...] The kids can zoom out to see the full map"
- "dump the tablet or phone screen idea. they will see a map like Catan online"
- Confirmed: "Laying stays as in v2: it costs no card, but only an animal that fits the land can go on a road."
- "So there are 3 turns per round. Draw (automatically), Trading/buying, Laying (strategy step). Then the players
  will go on their route. Use online catan's timers how long players can trade. Only the player who's turn it is can
  trade with others and others can do counter trades but not trade among non active players" (chose: trade with the
  whole table, not only the same town)
- "Seat order. When a new round Starts, the first team in the order will start, always clockwise: like poker. A
  player or team can buy the Amulet. Pay for the Amulet and you bring a gift to the lord of the region. This will
  grant you an Amulet making your team start next round. With the amulet you also are first on the ferry. So if
  another team wants to take a ferry instead of the first team, they can buy the Amulet too, and it will change
  ownership."
- "The Amulet can be bought in towns, but also gets drawn from the stack."
- "we need to test it out first, to balance the game, with bots. This can be purely in code. so I want to make sure
  the game doesn't break and there are loopholes."

Still KISS: every number is a constant in `CaravanBoard`, tuned by the tester.

## The game in short

1. A class of 24 plays in **teams of 2 on laptops**, at **3 tables of 4 teams**. Each table is its own game.
2. **10 rounds** (was 4; one journey a round, see the goods, orders and catch-up spec, J) of four steps, the teams taking turns clockwise: **draw, trade, lay, travel**.
3. **Draw** (automatic): every team gets **6 cards** from a shuffled stack of camels, horses, donkeys, guards and
   the one **Amulet** card. **Teams keep their unused cards** from round to round, all of them (Bart, 2026-12-04:
   "yes you should keep the cards"); the stack is the paper deck less what the teams hold.
4. **Trade:** on its turn a team makes offers to the whole table; the others accept, decline or counter. Teams not
   on turn never trade with each other. On its turn a team may also buy once from its city's market (a poor rate near
   Astrakhan, a good one far east; villages have none) and may buy the **Amulet**.
5. **Lay** (the strategy step): once around the table (was twice; Bart, 2026-12-04, "Yes, set defaults"), one animal per turn on a free road whose land suits it. No
   card is spent.
6. **Travel:** one turn each. A journey costs one card of the animal on that road. A **boat** costs one card of the
   team's choice (any animal or a guard; Bart: "boats do need a card. you pay for transport") and takes the first
   team that uses it this round. Every land journey **rolls the die**: each 6 brings the raiders a step closer;
   on the third 6 they hit every team at the table (a guard keeps you safe; horses in hand lose 2 cards; others 4).
7. **The Amulet:** its holder travels first (so first on the boats) and starts the next round. At the start of
   every round it goes back into the stack (nobody holds it); a team gets it by drawing the Amulet card, or by
   buying it on its trade turn from the team that holds it. While nobody holds it, the start moves one seat
   clockwise each round, like the dealer in poker.
8. **Trade options** (`CaravanBoard::OPTIONS`; a table can switch either one): **trade pays**, on by default (after a
   trade between two teams, each draws one bonus card, once a round per team, not when the same animal goes both
   ways), and **families**, off by default (every team breeds one animal; 3 of its 6 cards each round are that
   animal). Both were on (Bart: "Yes, make default"); families went off once cards were kept (Bart: "we should turn
   families off"): with 4 teams two breed camels, the first one dealt drains the 11 camels, and only camels cross the
   desert to the far east (seat 1 won 51 to 55 % of bot games, the donkey family 7 to 8 %).
9. **Silver:** on its trade turn a team may sell cards for silver in a city, never in a village (Bart: "you can sell
   the cards for silver (only in cities)"): "close to home 1 card for 1 silver. 1 card for 2 silver.. Far east 1
   for 3". As often as it likes.
10. Every new town gives a **seal**. **Score = 3 points a seal + silver** (`SEAL_POINTS`, a draft); highest score
   after 4 rounds wins.
11. The class screen shows **one table full screen**; the teacher switches between tables.

## Map (M)

**Changed 2026-12-04, the same day** (Bart: "it's not very important to make the map super realistic. remove Tana
and Caffa. there are not enough routes there.. it's an adaption. Now everything is very wide spread. I want to make
it more compact and more routes in between. Some routes sea and rivers are faster, you go further." and "You can add
villages in between cities."). The first map (Pegolotti's route, start Tana, 15 towns, 22 roads, 3 boats) is
replaced by a compact board around the Caspian and the Aral, built the Elfenland way: many ways to each city, every
road has a kind of land, and boats on water. Picture: `assets/caravan-map/compact-board-villages.webp`; data:
`CaravanBoard` (from `assets/caravan-map/compact.py`).

- **M1 Cities (15).** Astrakhan (start), Saraichuk, Derbent, Baku, Tabriz, Mangyshlak, Astarabad, Urgench, Jend,
  Otrar, Merv, Bukhara, Samarkand, Chach, Kashgar. A city gives its seal the first time a team arrives (not the
  start) and has a market. Positions are board units (x, y on a 1260 x 900 board), not longitude and latitude.
- **M1b Villages (13).** Stops between cities: Terek ford, Shamakhi, Gilan, Emba well, Ustyurt, Irgiz, Kyzylkum
  well, Sauran, Dehistan, Amul, Jizzakh, Osh, Naryn. No seal, no market. Several sit where three or four roads meet,
  so there are more routes in between. Going city to city by land is mostly two journeys.
- **M2 Land.** Three kinds; each animal walks some of them:

  | Land | Camel | Horse | Donkey |
  |---|---|---|---|
  | Steppe | yes | yes | yes |
  | Desert | yes | | |
  | Mountains | | | yes |

- **M3 Roads (38).** Steppe 18, desert 12 (Ustyurt, Kyzylkum, Karakum), mountains 8 (Caucasus, Elburz, Tian Shan).
  Each road is one journey and costs one card of the animal laid on it. No dead ends: every stop has two ways out.
- **M4 Boats (8), city to city.** Caspian: Astrakhan–Derbent and Derbent–Baku (Bart's), Astrakhan–Mangyshlak,
  Baku–Mangyshlak, Baku–Astarabad. Aral Sea: Urgench–Jend. Syr Darya: Jend–Chach (past Sauran and Otrar). Amu
  Darya: Urgench–Bukhara. A boat skips the villages a land way passes, so water goes further in one journey
  (Astrakhan to Mangyshlak: 1 journey by boat, 3 by land). One card of the team's choice, one team a round.
- **M5 Markets.** Each city's rate by its fewest journeys from Astrakhan, boats counted: 1: give 3, get 1
  (Saraichuk, Derbent, Mangyshlak). 2 or 3: give 2, get 1 (Baku, Tabriz, Astarabad, Urgench, Jend). 4: give 1, get 1
  (Bukhara, Chach). 5 or more: give 1, get 2 (Otrar, Merv, Samarkand, Kashgar). Checked by a test against the graph.
- **M6 Silver.** Each city's `silver` per card sold, by the same journeys: 0 to 2: 1 (Astrakhan, Saraichuk, Derbent,
  Mangyshlak, Baku); 3 to 4: 2 (Tabriz, Astarabad, Urgench, Jend, Bukhara, Chach); 5 or more: 3 (Otrar, Merv,
  Samarkand, Kashgar). Villages null. Checked by a test against the graph.
- **M6 Names** are real places of the region (a village may be a well, a ford or a small town), placed for play,
  not for geography.

## Tables and turns (T)

- **T1 Tables.** Opening the caravan board creates **3 games** (`caravan_runs` gains `table` 1..4, unique per
  scene), each with its own short code. The lobby has a "Tables" stepper (1 to 4, default 3) that adds or removes
  empty tables before Start. `MAX_TEAMS = 5` per table (a class of 28 makes 14 teams). One Start starts every table;
  Next, End and Reset act on all tables. Everything else in this spec happens inside one table's game, so
  `CaravanRules` never knows about the others.
- **T2 Order.** Join order is the seat order, clockwise. The round's **starting team** is the Amulet holder at the end of
  the last round (the Amulet then goes back into the stack, event `amulet_back`); while
  nobody holds the Amulet, it is the first seat in round 1 and moves one seat clockwise each round (the poker
  button). Trade and lay go clockwise from the starting team; travel goes clockwise from the Amulet holder at the
  moment travel begins (a team that bought the Amulet this round travels first), else from the starting team.
  State: `seats` (flags), `button` (seat index), `amulet` (flag or null), `turn = {step, flag, lap, ends_at}`.
- **T3 Round.** 1. **Draw:** the round's stack is the paper deck less every card the teams keep (kept cards are
  out of it; spent and sold cards are back in; the Amulet is always in it), shuffled with the injected die; a stack
  that runs out deals nothing more; the `round` event carries `dealt`. The deck: `STACK = ['camels' => 11,
  'horses' => 11, 'donkeys' => 9, 'guards' => 8, 'amulet' => 1]` (40 cards; 4 teams draw 24, so the Amulet comes out
  in about 6 rounds in 10). Every team gets `HAND = 6` cards, dealt one at a time around the table. The Amulet card
  counts as one of the six: the team takes the Amulet at once (from the holder, or from the lord) and keeps five
  cards to play; drawing it while already holding it changes nothing. A table of 5 draws 30 of the 40. 2. **Trade:** one turn each (R4 to R6), ended by
  Done. 3. **Lay:** `LAY_LAPS = 2` times around; a turn lays one animal (refused: `not_your_turn`, `no_road`,
  `road_taken`, `bad_animal`, `wrong_land`) or passes. 4. **Travel:** one turn each; the team moves as often as its
  cards allow; Done ends the turn, and it ends by itself when no journey the team can pay for is left. Round end:
  roads clear, boats come back, teams keep their unused cards (guards too).
- **T4 Timers.** `TRADE_SECONDS = 30` (online Catan's "Very Fast" turn at colonist.io; its 60 s default,
  https://colonist.io/patch-notes, would make a 28-minute game), `LAY_SECONDS = 15`, `TRAVEL_SECONDS = 30`. Time
  up passes the turn (the existing tick on every read and write). The teacher's Next ends the current turn. At most
  4 x 30 + 8 x 15 + 4 x 30 = 360 s a round, 24 minutes a game; usually 16 to 20, as turns end early (a table of 5:
  at most 30 minutes).
- **T5 A team that left.** A team not seen for 30 s has its turns passed at once; it plays again when it is back.
  `ROUNDS = 4`.

## Travel, die, raiders, trade (R)

- **R1 Move** `move {city, by, pay}` (`by`: road or boat, where a town has both) on the team's own travel turn: along a land road with an animal on it, paying one card
  of that animal; or along a boat no team took this round, paying `BOAT_FARE` = 1 card of its choice in `pay` (the travel order decides who reaches a
  boat first, so the Amulet holder is first on the boats). Refused: `not_your_turn`, `no_road`,
  `no_animal`, `no_card`, `boat_gone`, `bad_fare`, `bad_card`. Event `boat {flag, boat, paid}`. A new town gives its seal (v2).
- **R2 Die.** Every land journey rolls `($this->roll)(6)` on the server; a boat rolls nothing. The answer carries
  `roll`; event `roll {flag, value}`. A 6 adds 1 to `raiders` (0..2) and logs `raiders {step}`.
- **R3 Raid.** The third 6 (`RAIDER_STEPS = 3`), in the same locked write: every team at the table with a guard
  card spends one and loses nothing; else with a horse card loses `RAID_LOSS_HORSES = 2`; else loses
  `RAID_LOSS = 4`; cards picked at random, never more than it holds. `raiders` back to 0. Event
  `raid {by, losses: {flag: n}, guarded: [flag]}`.
- **R4 Trade offers** (Catan), only on the active team's trade turn, with any team at the table (no same-town rule):
  - `offer {give: {kind: n}, want: {kind: n}}` by the active team: one open offer to every other team; a new offer
    replaces it. Refused: `not_your_turn`, `empty`, `bad_card`, `no_card` (it must hold what it gives).
  - `respond {offer, answer, give?, want?}` by another team: `accept`, `decline`, or `counter` with its own give and
    want. Refused: `no_offer`, `stale_offer` (the offer was replaced), `own_offer`, `bad_answer`, `no_card`.
  - `confirm {with, answer}` by the active team: one team that accepted or countered; the cards swap if both still hold
    them, and the offer closes. The confirm names the answer it saw (every answer has an id), so an answer changed in the
    meantime is refused (`stale_offer`). Refused: `no_answer`, `stale_offer`, `no_card`. Any number of trades per turn.
  - Two teams not on turn cannot trade: no action allows it. Event `trade {from, to, gave, got}`.
- **R5 Market** `market {give: {kind: n}, take: {kind: n}}` on the team's own trade turn, once (`bought` flag per
  turn), at the market of the town it stands in: the counts must match the town's rate exactly (e.g. 3 cards for 1,
  or 1 card for 2); any kinds, but only cards still in the paper stack (the cards handed in go back first).
  Refused: `not_your_turn`, `no_market`, `already_bought`, `bad_rate`, `bad_card`, `no_card`, `none_left`.
  The trade bonus (option `trade_pays`) also draws only from the cards still in the stack; none left, no bonus.
- **R6 The Amulet** `amulet {pay: {kind: n}}` on the team's own trade turn, at any stop (the start and villages too, the lord of the
  region holds court everywhere): `AMULET_PRICE = 2` cards of its choice, a gift to the lord; the team takes the
  Amulet from the team that holds it (nobody holds it: refused `no_holder`; it is in the stack, only the draw brings
  it out). Separate from the market buy (R5). Or drawn: see T3. Refused: `not_your_turn`, `no_holder`,
  `already_yours`, `bad_price`, `no_card`. Event `amulet {from, to}`. Drawn as a paiza, the metal pass Mongol khans
  gave travellers for first right at the relay stations; called the Amulet on screen.
- **R7 Sell** `sell {cards: {kind: n}}` on the team's own trade turn, in a city (`silver` not null; the start city
  too), any cards it holds except the Amulet, as often as it likes; separate from the market buy. The team's
  `silver` grows by cards x the city's `silver`. Refused: `not_your_turn`, `wrong_phase`, `no_market` (a village),
  `empty`, `no_card`, `bad_card`. Event `sell {flag, cards, silver}`. Ranking: score (seals x `SEAL_POINTS` +
  silver), then seals, then who reached that seal count first.
- `ActCaravanRequest::ACTIONS` gains `done` (Pass in lay, Done in trade and travel), `offer`, `respond`, `confirm`,
  `market`, `amulet`.

## The laptop screen (L)

Laptops only: the tablet and phone layouts go. Below 1024 px wide the page says "Open the game on a laptop."
Joining stays: historyportal.eu/caravan, type the table's code, pick a family's flag, name the team, lobby.

- **L1 Layout**, an online board game: the map fills the middle; a right column (about 300 px) holds the
  four teams (flag, name, seals, cards in hand, a ring on whose turn it is, the Amulet by its holder), the raider
  track and a short log (rolls, boats, raids, trades); a bottom bar holds this team's hand (camel, horse, donkey,
  guard with counts), the step's buttons and the die. Top left: round, step (trade, lay, travel), seconds left. Our own look: the brand kit and
  the v2 board's paper map, nothing taken from another game's art.
- **L2 Map and camera.** The v2 board map (`board/map.js`, SVG from `coastlines.json`) moves to
  `caravan/shared/map.js` and gains a camera (SVG viewBox). It starts on this team's caravan; when a token travels
  the view glides along so the next towns come into sight. Zoom with pinch, scroll or the minus and plus buttons;
  "Whole map" and "My caravan" buttons (44 px). The map draws land colours under the roads, boat lines in blue,
  each town's market rate under its name.
- **L3 My turn.** Trade: an offer panel over the bottom bar (what we give, what we want, a stepper per card),
  "Offer to the table"; each team's answer shows by its row in the right column (accepted, declined, or its
  counter); click a team to trade with it. "Market" (the town's rate, once) and "Buy the Amulet" (2 cards) beside
  it; Done. Lay (as v2, no card spent): free roads light up; click one, then an animal that suits its land (the
  others greyed); Pass. Travel: towns one journey away that this team can pay for light up; click to go; the die
  tumbles (CSS, about 1 s, reduced motion: the number at once) and lands on the server's roll; Done.
- **L4 Not my turn.** The same map, live: other tokens glide as they travel. During another team's trade turn its
  open offer shows as a card above the bottom bar: Accept, Decline, Counter (the same panel, filled in reverse).
  Otherwise "Bears are trading" / "laying" / "travelling" in the top bar.
- **L6 Board art** (Bart, 2026-12-04, sharing an illustrated Silk Road board: "something like this board"). We
  take its feel, not its art or its made-up coast: the land painted so a road's land reads at a glance (steppe,
  desert, mountains, water), towns as small drawn cities, roads as winding paths with a round stop at their middle
  (where the laid animal stands), boat routes as dashed lines across the water with a ship, a frame with a legend.
  The real geography of 1340 stays (Black Sea, Sea of Azov, Caspian, Aral, the Don, Volga, Amu Darya, Syr Darya).
  One painted picture made with the history-lines skill (ink pass, then colour), with the SVG roads, stops and tokens
  on top; the camera pans and zooms over it. Its own plan, with the laptop screen.
- **L5 Messages** (the existing single toast): "A 6! The raiders come closer.", "The raiders came!" then "Your guard
  kept you safe." / "Your horses outran them: you lost 2 cards." / "You lost 4 cards.", "You traded with {team}.",
  "{team} bought the Amulet.", "{team} took the boat."

## The class screen (B)

- **B1** One table full screen: the same map module showing the whole map, the right column as on the laptops
  (with the open offer and its answers during a trade turn).
- **B2** Tabs "Table 1 / 2 / 3" across the top, each with whose turn it is there; the teacher clicks to switch. A raid
  at another table flashes its tab.
- **B3** Lobby: each table's code large, the teams arriving per table, the Tables stepper, Start.
- **B4** End: each table's podium on its tab.

## Text and checks

- New strings in English plus nl/de/fr/es/it (`JsTranslations::caravan`, `lang/*.json`, `php artisan lang:audit`).
  No "—" and no emoji in UI text; controls 32 or 44 px; DaisyUI classes and theme tokens; readable text 12 px or more.
- Unit tests (fixed `$roll`): seat order, the button moving clockwise, the Amulet holder starting and travelling
  first (also when bought or drawn this round), the stack (counts, the Amulet card taking a hand slot), the four
  steps, two lay laps, passing on time and on absence, a travel turn
  ending by itself, wrong land, boats (one card, one team, back next round), rolls and the raider track, every raid case,
  offer, respond, confirm and their refusals (no trade between teams not on turn), market at every rate, the
  Amulet changing hands, the rates against the road graph. API feature tests for the new actions and for 3 tables.
  vitest: camera (follow, zoom limits, whole map), what lights up on a turn, trade sheet, die, tabs.
  Playwright: 4 bots at one table play 4 rounds; a forced raid; the teacher switches tables.
- The tester plays a full game with 4 bots and reports: minutes per game (target 20), seals per team, raids per game,
  boats used, trades and market buys per turn, how often the Amulet changes hands.
- Builder plus a separate fresh tester (AI pair); deploy on green after Bart's go.

## Build order

1. **Rules and bots, purely in code:** map data (M), turns (T2 to T5), travel, die, raids, trade (R) as pure PHP
   beside v2 (`App\Services\Caravan\V3`), and a bot simulator (`php artisan caravan:simulate`) that plays whole
   games, checks every card and every rule after each action, and reports the balance. Tuned until Bart is happy
   with the numbers. Live v2 is untouched.
2. **Server:** tables (T1), the HTTP actions, v3 replaces v2's rules.
3. **Laptop screen** (L) with the shared map and camera.
4. **Class screen** (B).

Each part gets its own plan and lands on its own; the game is switched to v3 only when parts 2 to 4 are green.

## Not in this round

Tablet and phone layouts, upstream and downstream on rivers, silver, trades between teams not on turn, a rising
Amulet price, guards that last between rounds, more than 4 tables, a 3D die. The how-to-play lesson (KRZVIA walkthrough) is rewritten once
these rules hold.
