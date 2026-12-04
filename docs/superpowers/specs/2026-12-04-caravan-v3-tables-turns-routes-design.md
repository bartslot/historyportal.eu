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

Still KISS: every number is a constant in `CaravanBoard`, tuned by the tester.

## The game in eight lines

1. A class of 24 plays in **teams of 2 on laptops**, at **3 tables of 4 teams**. Each table is its own game.
2. **4 rounds.** Each round every team gets **6 cards**: camels, horses, donkeys and guards, at random.
3. **Lay:** teams take turns, twice around the table. A turn lays one animal on a free road whose land suits it.
4. **Travel:** each team takes one turn. A journey costs one card of the animal on that road. A **boat** is free,
   takes one team per round and then is gone until the next round.
5. **Every land journey rolls the die.** Each 6 brings the raiders one step closer. On the third 6 they hit every
   team at the table: a guard keeps a team safe; horses in hand lose 2 cards; anyone else loses 4.
6. **Trade:** give cards to a team in your town at any time; trade with the town's market once per travel turn.
   The market's rate is poor near Tana and good far east.
7. Every new town gives a **seal**. Most seals after 4 rounds wins.
8. The class screen shows **one table full screen**; the teacher switches between tables.

## Map (M)

Our own map of the 1340 route in Pegolotti's *Pratica della mercatura*
(https://depts.washington.edu/silkroad/texts/pegol.html), built the Elfenland way: many ways to each town,
every road has a kind of land, and boats on water.

- **M1 Towns (15).** Pegolotti's: Tana (start), Astrakhan, Saray, Saraichuk, Urgench, Otrar, Almaliq. Kept from v2:
  Bukhara, Samarkand, Kashgar. New: Caffa (35.38, 45.03), Merv (61.84, 37.66), Chach (Tashkent; 69.28, 41.31),
  Taraz (71.37, 42.90), Aksu (80.26, 41.17). Longitude, latitude; v2 towns keep their coordinates.
- **M2 Land.** Three kinds; each animal walks some of them:

  | Land | Camel | Horse | Donkey |
  |---|---|---|---|
  | Steppe | yes | yes | yes |
  | Desert | yes | | |
  | Mountains | | | yes |

- **M3 Roads (22).** Steppe: Caffa–Tana, Tana–Astrakhan, Tana–Saray, Astrakhan–Saray, Saray–Saraichuk,
  Astrakhan–Saraichuk, Saraichuk–Otrar (Pegolotti's direct way), Bukhara–Samarkand, Samarkand–Chach, Chach–Otrar,
  Otrar–Taraz, Chach–Taraz. Desert: Saraichuk–Urgench and Urgench–Otrar (Pegolotti: camel wagons), Urgench–Bukhara,
  Urgench–Merv, Merv–Bukhara, Kashgar–Aksu. Mountains: Taraz–Almaliq (Pegolotti: pack donkeys), Samarkand–Kashgar,
  Chach–Kashgar, Aksu–Almaliq. Caffa is a side trip west (one neighbour). The far east needs donkeys or camels.
  v2's Otrar–Almaliq, Samarkand–Otrar and Kashgar–Almaliq go (towns now sit between).
- **M4 Boats (3).** Caffa–Tana (Sea of Azov, the Genoese ships), Astrakhan–Saray (the Volga; Pegolotti: "a day by
  river"), Saray–Saraichuk (Pegolotti: "by land or by water; but by water [...] less cost"). A boat line is drawn
  beside its land road.
- **M5 Markets.** Each town's rate, by its fewest roads from Tana: 1 road: give 3, get 1 (Caffa, Astrakhan, Saray).
  2 or 3: give 2, get 1 (Saraichuk, Urgench, Otrar). 4: give 1, get 1 (Merv, Bukhara, Chach, Taraz). 5 or more:
  give 1, get 2 (Samarkand, Almaliq, Kashgar, Aksu). Tana has no market (everyone starts there). Each town shows
  its rate on the map. `CaravanBoard::CITIES` gets a `rate` [give, take]; computed once by hand, checked by a test
  against the road graph.
- **M6 Accuracy pass** before the map is drawn: the tester checks each new town, the land of each road and the boats
  against a second source and notes it in the plan. A road that fails is changed in this spec first.

## Tables and turns (T)

- **T1 Tables.** Opening the caravan board creates **3 games** (`caravan_runs` gains `table` 1..4, unique per
  scene), each with its own short code. The lobby has a "Tables" stepper (1 to 4, default 3) that adds or removes
  empty tables before Start. `MAX_TEAMS = 5` per table (a class of 28 makes 14 teams). One Start starts every table;
  Next, End and Reset act on all tables. Everything else in this spec happens inside one table's game, so
  `CaravanRules` never knows about the others.
- **T2 Order.** Join order is the seat order. Round 1 starts with the first team; each round the first seat moves on
  by one. `state.turn = {flag, ends_at, lap}`; `state.order` holds the flags in seat order for this round.
- **T3 Round.** Deal (6 cards each, `HAND = 6`), then **lay**: seats in order, `LAY_LAPS = 2` times around; a turn
  lays one animal (refused: `not_your_turn`, `no_road`, `road_taken`, `bad_animal`, `wrong_land`) or passes. Then
  **travel**: seats in order, one turn each; the team moves as often as its cards allow and ends with Done. Then
  the round ends: roads clear, boats come back, unused cards (guards too) are gone.
- **T4 Timers.** A lay turn has `LAY_SECONDS = 15`, a travel turn `TRAVEL_SECONDS = 45`. Time up passes the turn
  (the existing tick on every read and write). The teacher's Next ends the current turn. At most
  8 x 15 + 4 x 45 = 300 s a round, 20 minutes a game (a table of 5: 375 s, 25 minutes).
- **T5 A team that left.** A team not seen for 30 s has its turns passed at once; it plays again when it is back.
  `ROUNDS = 4`.

## Travel, die, raiders, trade (R)

- **R1 Move** `move {city}` on the team's own travel turn: along a land road with an animal on it, paying one card
  of that animal; or along a boat no team took this round, paying nothing. Refused: `not_your_turn`, `no_road`,
  `no_animal`, `no_card`, `boat_gone`. A new town gives its seal (v2).
- **R2 Die.** Every land journey rolls `($this->roll)(6)` on the server; a boat rolls nothing. The answer carries
  `roll`; event `roll {flag, value}`. A 6 adds 1 to `raiders` (0..2) and logs `raiders {step}`.
- **R3 Raid.** The third 6 (`RAIDER_STEPS = 3`), in the same locked write: every team at the table with a guard
  card spends one and loses nothing; else with a horse card loses `RAID_LOSS_HORSES = 2`; else loses
  `RAID_LOSS = 4`; cards picked at random, never more than it holds. `raiders` back to 0. Event
  `raid {by, losses: {flag: n}, guarded: [flag]}`.
- **R4 Give** `give {to, card}` at any time in a round (anyone's turn): one card to a team in the same town.
  Refused: `wrong_phase`, `no_team`, `self`, `not_here`, `bad_card`, `no_card`. Event `give {from, to, card}`.
- **R5 Market** `market {give: [cards], take: [cards]}` on the team's own travel turn, once (`traded` flag per
  turn): the counts must match the town's rate exactly (e.g. 3 cards for 1, or 1 card for 2); any kinds.
  Refused: `not_your_turn`, `no_market`, `already_traded`, `bad_rate`, `bad_card`, `no_card`.
- `ActCaravanRequest::ACTIONS` gains `pass`, `done`, `give`, `market` with their fields.

## The laptop screen (L)

Laptops only: the tablet and phone layouts go. Below 1024 px wide the page says "Open the game on a laptop."
Joining stays: historyportal.eu/caravan, type the table's code, pick a family's flag, name the team, lobby.

- **L1 Layout**, an online board game: the map fills the middle; a right column (about 300 px) holds the
  four teams (flag, name, seals, cards in hand, a ring on whose turn it is), the raider track and a short log
  (rolls, boats, raids, gifts); a bottom bar holds this team's hand (camel, horse, donkey, guard with counts),
  Trade, Pass or Done, and the die. Top left: round, lay or travel, seconds left. Our own look: the brand kit and
  the v2 board's paper map, nothing taken from another game's art.
- **L2 Map and camera.** The v2 board map (`board/map.js`, SVG from `coastlines.json`) moves to
  `caravan/shared/map.js` and gains a camera (SVG viewBox). It starts on this team's caravan; when a token travels
  the view glides along so the next towns come into sight. Zoom with pinch, scroll or the minus and plus buttons;
  "Whole map" and "My caravan" buttons (44 px). The map draws land colours under the roads, boat lines in blue,
  each town's market rate under its name.
- **L3 My turn.** Lay (as v2, no card spent): free roads light up; click one, then an animal that suits its land
  (the others greyed). Travel: towns one
  journey away that this team can pay for light up; click to go; the die tumbles (CSS, about 1 s, reduced motion:
  the number at once) and lands on the server's roll. Market: in Trade, pick cards to give and take at the town's
  rate.
- **L4 Not my turn.** The same map, live: other tokens glide as they travel. Trade's Give works; everything else
  waits. "Bears are laying" / "Bears are travelling" in the top bar.
- **L5 Messages** (the existing single toast): "A 6! The raiders come closer.", "The raiders came!" then "Your guard
  kept you safe." / "Your horses outran them: you lost 2 cards." / "You lost 4 cards.", "{team} gave you 1
  donkey.", "{team} took the boat."

## The class screen (B)

- **B1** One table full screen: the same map module showing the whole map, the right column as on the laptops.
- **B2** Tabs "Table 1 / 2 / 3" across the top, each with whose turn it is there; the teacher clicks to switch. A raid
  at another table flashes its tab.
- **B3** Lobby: each table's code large, the teams arriving per table, the Tables stepper, Start.
- **B4** End: each table's podium on its tab.

## Text and checks

- New strings in English plus nl/de/fr/es/it (`JsTranslations::caravan`, `lang/*.json`, `php artisan lang:audit`).
  No "—" and no emoji in UI text; controls 32 or 44 px; DaisyUI classes and theme tokens; readable text 12 px or more.
- Unit tests (fixed `$roll`): seat order and rotation, two lay laps, passing on time and on absence, wrong land,
  boats (free, one team, back next round), rolls and the raider track, every raid case, give and market with every
  refusal and every rate, the rates against the road graph. API feature tests for the new actions and for 3 tables.
  vitest: camera (follow, zoom limits, whole map), what lights up on a turn, trade sheet, die, tabs.
  Playwright: 4 bots at one table play 4 rounds; a forced raid; the teacher switches tables.
- The tester plays a full game with 4 bots and reports: minutes per game (target 20), seals per team, raids per game,
  boats used, market trades.
- Builder plus a separate fresh tester (AI pair); deploy on green after Bart's go.

## Build order

1. **Server:** map data (M), tables (T1), turns (T2 to T5), travel, die, raids, trade (R). Tests.
2. **Laptop screen** (L) with the shared map and camera.
3. **Class screen** (B).

Each part gets its own plan and lands on its own; the game is switched to v3 only when all three are green.

## Not in this round

Tablet and phone layouts, upstream and downstream on rivers, silver, offers the other team must accept, guards that
last between rounds, more than 4 tables, a 3D die. The how-to-play lesson (KRZVIA walkthrough) is rewritten once
these rules hold.
