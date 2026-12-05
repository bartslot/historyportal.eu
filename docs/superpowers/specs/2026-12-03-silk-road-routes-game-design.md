# Caravan game v2: lay animals, travel, collect seals (2026-12-03)

Bart, after his first live game (prod, lesson KRZVIA, code A2FD): "the game is very hard to play. it's too difficult
to follow. too many different things to buy in too many different screens. for a 15 minute first time game it's too
hard". New direction: Elfenland's mechanics (lay transport on roads, pay matching cards to travel, collect towns) on our
own Silk Road map, art, name and rule text. Never Elfenland's board, towns, transports, art or name. Then: "please let's
start to make it as simple as possible. we use KISS principle now, if we need to make it more advanced we will".

So this is the smallest game that plays. Every number is a draft constant in `CaravanBoard`, tuned by the tester.

## The game in five lines

1. Every team starts in Tana. Each round every team gets **5 animal cards** (camels, horses, donkeys, at random).
2. **Lay (60 s):** every team lays **one animal** (its choice of the three) on **one free road**. One animal per road,
   first come first served, no moving it.
3. **Travel (90 s):** go to a city next to yours: the road needs an animal, and you pay **one card of that animal**.
   Any team may use any team's animal. As many moves as your cards allow.
4. Each city you reach for the first time gives you its **seal**. End of round: animals off the roads, unused cards gone.
5. **3 rounds.** Most seals wins; equal seals share the place.

Not in v1 (add only if play shows the need): land types and costs per land, boats, rivers and sea, a guide (any cards
for any road), sandstorms or bandits, keeping cards between rounds, a map on the tablet, teacher settings for rounds
and timers, finishing a phase early when every team is done (the teacher's Next does that).

## Map: 10 cities, 12 roads (Bukhara, Samarkand, Kashgar added to Pegolotti's 7)

Coordinates `[lng, lat]`. The seven Pegolotti cities keep the ones in `CaravanBoard::STOPS` (the walkthrough's).

| City | lng, lat | Source |
| --- | --- | --- |
| Tana | 39.42, 47.11 | Pegolotti, *Pratica della mercatura* (c. 1340): the route starts at Tana |
| Astrakhan | 48.03, 46.35 | Pegolotti "Gintarchan" |
| Saray | 47.40, 47.15 | Pegolotti "Sara" |
| Saraichuk | 51.73, 47.47 | Pegolotti "Saracanco" |
| Urgench | 59.16, 42.33 | Pegolotti "Organci" |
| Otrar | 68.30, 42.85 | Pegolotti "Oltrarre" |
| Almaliq | 80.85, 44.05 | Pegolotti "Armalecco"; Chagatai seat near the Ili |
| Bukhara | 64.42, 39.77 | Ibn Battuta, 1333: Khwarazm to Bukhara, 18 days through sand |
| Samarkand | 66.98, 39.67 | Ibn Battuta, after Bukhara and Nakhshab (old city, Afrasiab) |
| Kashgar | 75.99, 39.47 | the road south of the Tian Shan |

Roads (undirected): Tana–Astrakhan, Tana–Saray (Don–Volga portage), Astrakhan–Saray (Volga), Saray–Saraichuk,
Saraichuk–Urgench, Urgench–Otrar, Otrar–Almaliq (all Pegolotti); Urgench–Bukhara, Bukhara–Samarkand (Ibn Battuta);
Samarkand–Otrar (by Chach); Samarkand–Kashgar (Fergana); Kashgar–Almaliq (over the Tian Shan). The coastline window
(lng 26–94, lat 26–62) already covers lat 39.

Sources: Pegolotti in Yule, *Cathay and the Way Thither* III; Ibn Battuta, *Rihla* (Gibb), Book 5
(https://rolfgross.dreamhosters.com/Battuta-Web/Rihla-5/Rihla-5.html); Almaliq
(https://en.wikipedia.org/wiki/Almaliq,_Xinjiang).

## Server (S)

- **S1 Board.** `CaravanBoard` becomes pure data for v2: `CITIES` (id, name, lng, lat), `ROADS` (id `a-b`, a, b),
  `ANIMALS = ['camels', 'horses', 'donkeys']`, `START = 'tana'`, `HAND = 5`, `ROUNDS = 3`,
  `PHASE_SECONDS = ['lay' => 60, 'travel' => 90]`, `MAX_TEAMS = 15`. The device page's board config sends cities,
  roads and animals.
- **S2 State.** `{phase: lobby|lay|travel|finished, round, ends_at (unix s, null in lobby/finished), roads: {roadId:
  {animal, flag}}, teams: [{flag, name, released, seen_at, city, hand: {camels, horses, donkeys}, laid (bool),
  seals: [cityId, ...]}], events}`. Old games without `round` are replaced on open, as `open()` does today for games
  without `market`.
- **S3 Start.** Teacher Start: round 1, phase lay, every team dealt `HAND` random cards, `ends_at = now + 60`.
- **S4 Lay.** Device action `lay {road, animal}`. Refusals (409 via `CaravanRefused`): `wrong_phase`, `no_road`,
  `bad_animal`, `already_laid`, `road_taken`.
- **S5 Travel.** Device action `move {city}`. Needs a road between the team's city and `city` with an animal on it,
  and at least one card of that animal: the card is spent, the team moves, the city's seal is added if new (Tana gives
  none). Refusals: `wrong_phase`, `no_road`, `no_animal`, `no_card`.
- **S6 Clock.** Any read or write past `ends_at` advances the phase inside the locked write: lay -> travel
  (`ends_at = now + 90`); travel -> next round's lay (roads cleared, hands replaced by fresh `HAND` cards, `laid`
  false) or, after round `ROUNDS`, finished. The class board polls every 1.5 s, so a phase ends within about 2 s.
  Teacher PATCH `next` ends the current phase now; `finish` ends the game (exists).
- **S7 Late join.** A team that joins after Start stands in Tana with a fresh hand for the current round; it may lay
  if the phase is lay.
- **S8 Ranking.** By number of seals; equal seals share the place (podium and cards).
- **Kept as is:** runs, codes, QR, join with flag and name (`CaravanNames`), tokens, reconnect, release, `reset_name`,
  rate limits, polling, `seen`.
- **Deleted:** prices, market, stable, inn, gate, orders, news, event cards, provisions, hearts, catches, family money,
  pace and rations, villages, shelters, tolls, the stops between cities. Delete the code the new game does not use
  (`CaravanPrices`, `CaravanOrders`, `CaravanNews`, `CaravanCards`, most of `CaravanTeam`), grep before deleting.

## Tablet (D): one screen per phase, no map (the class screen has the map)

- Every screen: a top bar with the team (flag, name), round "Round 2 of 3", the phase, the seconds left (from
  `ends_at`, ticking locally), and the hand as three counters (camel 2, horse 1, donkey 2).
- **D1 Lay.** "Lay one animal on a road." A list of the 12 roads ("Tana – Saray"), each row with three animal buttons
  (44 px); a taken road shows the animal and the team that laid it, greyed. After laying: "Your horses are on Tana –
  Saray. Wait for the travel." If every road is taken: "All roads are taken. Travel comes next."
- **D2 Travel.** "You are in Saray." One row per road from here: "To Astrakhan" with its animal; enabled when the
  team holds that card ("Go, 1 horse card"), else greyed with why ("No animal on this road", "You have no camels").
  Below: the seals as chips. When no row is enabled: "You cannot move now. Wait for the next round."
- **D3** Lobby, name step, finished (place and seals) stay as they are.
- Hooks: `[data-road="{id}"]`, `[data-lay="{animal}"]`, `[data-move="{city}"]`, `[data-hand="{animal}"]`,
  `[data-phase]`, `[data-seconds]`.

## Class screen (B)

- **B1 Header:** "Round 2 of 3", the phase ("Lay your animals" / "Travel"), a big countdown, the Next and End buttons.
- **B2 Map:** the existing map (coastlines, projection, flag tokens fanned around their city) with 10 cities and 12
  straight roads. A road with an animal shows the animal's round icon at its middle; empty roads thin and grey.
- **B3 Team cards** (existing `cards.js`): flag, name, city, seal count; in the lay phase a check when the team has laid.
- Lobby and podium stay; the podium ranks by seals.

## Text and checks

- New strings in English plus nl/de/fr/es/it (`JsTranslations::caravan`, `lang/*.json`, `php artisan lang:audit`),
  city names included (Buchara, Samarcande, Kaschgar, ...). No "—" and no emoji in UI text; controls 32 or 44 px;
  DaisyUI classes and theme tokens.
- Tests: rules unit tests for S3–S8 (a fixed random source, as `CaravanRules` takes `$roll` today), the API feature
  test, vitest for the two tablet screens and the board header/map, the Playwright multiplayer spec rewritten for
  lay + travel with 10 tablets.
- The tester plays 3 rounds with 4 bots and with 15 teams and reports the real length and whether teams get stuck.

## Later, not this round

- The how-to-play lesson (caravan walkthrough, lesson KRZVIA) teaches the old rules: rewrite it for v2 as its own job.
