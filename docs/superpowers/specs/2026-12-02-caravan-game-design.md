# Caravan game: Tana to Almaliq, 1341 (multiplayer)

Bart, 2026-12-02: "Go and develop the game. Use rounded icons. Make sure the kids see who's where; around 12 groups
(up to 15). They all pick their own flag; once a flag is picked it is fixed, just like Mario Kart. Part of merchant
families. The teacher's main screen shows the map where everyone is. Play together with 10 other sessions to see if
multiplayer works. Use industry standard game UI choices." Earlier: "every town has a square where you can buy and
sell: click the market and you see the market and a merchant; go to the stable to buy and sell animals." Choices are
made by clicking, never typing.

The rules come from the walkthrough lesson (`resources/lessons/caravan-walkthrough.php`, the paper prototype v5).
Numbers the walkthrough does not give are placeholders in ONE data file, marked `draft`, until Bart sends his price
list and card deck.

## Shape

Same pattern as the harbour race on team devices (`HarbourRace`, `RaceController`, `RaceDeviceController`,
`race-device.js`): the class screen opens a run, a QR and a 4-letter code open the device page, devices join and act
with an HMAC token, everyone polls. The server is the only judge of the rules (pupils' devices are untrusted).

| Part | Where |
|---|---|
| Rules engine (pure, no DB) | `app/Services/Caravan/CaravanRules.php` + data `app/Services/Caravan/CaravanBoard.php` |
| Run storage and actions | `app/Services/Caravan/CaravanGame.php`, model `CaravanRun`, table `caravan_runs` (one row, state JSON, `version`) |
| Teacher API (lesson managers) | `app/Http/Controllers/Caravan/CaravanController.php` |
| Device API + page (public, throttled) | `app/Http/Controllers/Caravan/CaravanDeviceController.php`, `resources/views/caravan/device.blade.php` |
| Device front-end | `resources/js/caravan-device.js` (Vite entry) + `resources/js/caravan/device/*.js` |
| Class board (in the lesson player) | scene `kind=game`, `game_type=caravan`; `resources/js/caravan/board/*.js`; flow `caravan` in `scene/game-flow.js` |
| Shared front-end bits | `resources/js/caravan/shared/*.js` (API client with polling, flags, icons, formatting) |
| Flags | `resources/icons/flags/{id}.svg` + `flags.json` (15 merchant families, sourced); server reads `flags.json` for the list of valid ids |
| Art | `public/images/caravan/` (webp): `tana-square.webp`, `tana-market.webp`, `tana-stable.webp`, cut-outs `merchant-tana.webp`, `trader-tana.webp`, `ox-wagon.webp`, `horse.webp`, `camel.webp`, `donkey.webp` |

## Routes

Teacher (auth, `canManage($lesson)`), web routes like the race:
- `POST /lesson/{lessonCode}/caravans` `{scene_id}` -> 200 with the scene's run when it is live and not finished (a
  reload of the board resumes the same code and teams); otherwise 201 with a new run (deletes the scene's old run,
  prunes expired). Fix round 1, S6.
- `PATCH /caravans/{code}` `{action: start|next_turn|raid|release|end|reset, land?, flag?, turn?}` -> state (`turn` with
  next_turn: the turn the board showed; a stale one is refused with `stale_turn`, fix round 2, S13)
- `DELETE /caravans/{code}` -> 204 (the only explicit close)

Device (public, throttled per run + per IP like `race-*`; unknown codes count as misses like `RaceDeviceController::live`):
- `GET /caravan` -> the code page (`caravan.enter`): "Type the code from the class screen", a 4-letter input, Go ->
  `/caravan/{CODE}` (a plain GET form with `?code=`, no script needed). Fix round 1, S10.
- `GET /caravan/{code}` -> device page (locale = the lesson's language); an unknown, deleted or expired code gets the
  friendly gone page ("This game has ended, or the code is wrong." + a link to the code page), still 404 / 410, and
  unknown codes still count as misses
- `GET /caravan/{code}/state` (header `X-Caravan-Token` + `?flag=` optional: marks the team seen) -> state
- `POST /caravan/{code}/join` `{flag}` -> `{flag, token, state}`; 409 when the flag is taken (a flag is fixed once taken;
  a device that lost its token re-joins with `{flag, token}` it kept in localStorage; a flag the teacher released joins
  again without a token)
- `POST /caravan/{code}/act` header token, `{flag, action, ...payload, version?}` -> `{state, result}`; 422 with a
  readable `message` when the rules refuse

Concurrency: every write runs in `DB::transaction` with `lockForUpdate()` on the run row, so two devices picking the same
flag at the same moment: exactly one wins, the other gets 409. `version` increments on every write; the poll returns
304-like `{"unchanged":true}` when `?since=<version>` matches (keeps 15 devices x 1 poll/1.5 s cheap on SiteGround).

## State (the JSON the server returns; the board and devices render only this)

```json
{
  "code": "K7QM", "version": 42, "phase": "lobby|playing|finished", "turn": 3,
  "teams": [
    {
      "flag": "contarini", "joined_at": 1733150000, "seen_at": 1733150099,
      "stop": 4, "last_city": 4, "status": "city|road|caught|finished",
      "silver": 30, "health": 5, "provisions": 8,
      "transport": "none|oxcart|horses|camels|donkeys",
      "goods": {"linen": 0, "cloth": 3, "furs": 0},
      "interpreter": true, "spare_axle": false,
      "pace": "normal|fast", "rations": "full|half",
      "moved_turn": 3, "card": null, "card_result": null, "score": null, "log": ["..."],
      "epoch": 0, "released": false
    }
  ],
  "flags_taken": ["contarini"],
  "ranking": [{"flag": "contarini", "score": null, "rank": 1}],
  "board": {"stops": "... from CaravanBoard, sent once in the device/board config, not every poll"},
  "events": [{"turn": 3, "text_key": "raid", "land": "desert", "results": [...]}]
}
```

`card` (pending event): `{"id": "broken_axle", "land": "steppe", "options": ["a","b","c"]}`; the texts are front-end
translation keys (`t()`), the effects stay on the server. `card_result`: `{"id","option","roll":null|1..6,"changes":{"silver":-3}}`.

## Rules (CaravanRules)

Start (Tana, stop 0): 40 silver, 5 health, 0 provisions, transport none, no goods, status `city`.

Route (CaravanBoard::STOPS), 21 stops, each `{id, lng, lat, land, kind}`; `land` is the land you travel through to reach
the stop:

| # | id | land | kind |
|---|---|---|---|
| 0 | tana | steppe | city |
| 1 | q1 | steppe | event |
| 2 | village1 | steppe | village |
| 3 | volga | steppe | river (Volga card) |
| 4 | astrakhan | steppe | city |
| 5 | saray | river | city (toll card) |
| 6 | saraichuk | river | city |
| 7 | ural | desert | bridge (toll 1 silver, automatic) |
| 8 | emba | desert | stop |
| 9 | q2 | desert | event |
| 10 | dunes | desert | shelter |
| 11 | well | desert | stop |
| 12 | urgench | desert | city |
| 13 | r1 | road | event |
| 14 | r2 | road | shelter (rocks) |
| 15 | r3 | road | event |
| 16 | otrar | road | city (carts stay behind) |
| 17 | q4 | mountains | event |
| 18 | village3 | mountains | village + shelter (forest) |
| 19 | q5 | mountains | event |
| 20 | almaliq | mountains | city (end) |

Coordinates: the walkthrough's `$P`; r1 `[61.5, 42.9]`, r2 `[64.0, 43.3]`, r3 `[66.3, 43.0]`.

Transport (one kind per team): capacity in goods (provisions do not count): oxcart 7, horses 4, camels 6, donkeys 5.
Leaving a city needs a transport. An oxcart cannot enter `mountains`: at Otrar it is left behind (sold for 0, automatic).

Provisions per stop, by the land of the stop entered (`draft` where the walkthrough is silent):

| land | oxcart | horses | camels | donkeys |
|---|---|---|---|---|
| steppe | 3 | 1 | 2 | 2 |
| river (boat) | 1 | 1 | 1 | 1 |
| desert | 3 | 3 | 1 | 2 |
| road | 2 | 2 | 1 | 2 |
| mountains | - | 2 | 3 | 1 |

Dials, set at the city gate for the next leg: pace `fast` = each stop costs 1 provision less and the team loses 1 health
when it leaves; rations `half` = each stop costs half (rounded up) and 1 health on leaving. Both: 2 health. A stop
always costs at least 1 provision after pace and rations (fix round 2, S14: fast and half together made every stop
free on a land that suits the animal, Tana to Almaliq on 1 provision).
Leaving is refused (`too_tired`) when the hearts it costs are at least the team's health (fix round 1, S3): a caught
team (health 2) cannot leave on fast pace and half rations. A normal pace and full rations cost nothing, so that way
out is always open.

Turns: the class board's turn counter. A team on the road may move ONE stop per turn (`moved_turn < turn`) and must
answer its pending card first. Moving pays the stop's provisions; a team whose provisions are less than the stop's
cost is caught (it does not move, and the move is used). Landing on exactly 0 provisions is fine (fix round 1, S1).
The class moves together (fix round 2, S12): the turn advances when the teacher taps Next turn, or automatically once
every unfinished team, on the road AND in a city, has moved this turn (`moved_turn == turn`). A travel counts
(arriving in a city and being caught are travels); leaving does not, so a team in a city holds the turn until it
leaves and travels, or the teacher taps Next turn. A team in Almaliq never holds it. Leaving a city does not move the
team; it moves from the next action on. `travel` and the teacher's `next_turn` take an optional `turn` (the turn the
device or board showed when tapped); when it differs from the run's turn the tap is refused with `stale_turn` "Wait
for the next turn." and nothing changes, so a double tap across the turn change counts once (S13).

Caught (a stop the team cannot pay, health at 0, or a card says so; never for provisions reaching 0 through a card or a
raid shelter, a card takes what provisions there are): back to `last_city`, lose one good (the largest stack, first in
the order linen, cloth, furs on a tie), provisions 3, health 2, silver raised to at least 10 when below ("your family
sends money", `draft`, `CaravanBoard::CAUGHT`), status `city` (fix round 1, S1 + S2).

Nobody stranded in a city (fix round 2, S11, `draft`): a team in a city with no animals that cannot afford the cheapest
animal sold there, even after selling everything it carries here (provisions at the sell-back price, goods at this
city's sell price), gets exactly the shortfall from home: silver goes up by what it is missing, event `family_money
{flag, amount}`. Checked after every write while the game runs, so on arriving in a city (Otrar, where the ox-cart
stays behind) and after each of the team's city acts. `sell_transport` is refused (`not_here`) in a city whose stable
sells no animals, so the money cannot be gamed there.

Arriving in a city: health back to 5, `last_city` = this stop, status `city`, the city's card if it has one. Almaliq:
everything is sold at Almaliq prices; `score` = silver; status `finished`.

Prices (`draft`, silver). Buy at the price, sell at price minus 1 (min 1). Animals sell for half the city's price
(rounded down). `-` = not sold there. A city where provisions are sold also buys them back at price minus 1 (min 1, no
Urgench bonus), so a team that spent everything on food can still buy animals (fix round 1, S2); villages and Almaliq
do not buy provisions.

| | Tana | Astrakhan | Saray | Saraichuk | Urgench | Otrar | Almaliq |
|---|---|---|---|---|---|---|---|
| linen | 3 | 4 | 4 | 5 | 8 | 7 | 7 |
| cloth | 4 | 5 | 5 | 6 | 7 | 8 | 11 |
| furs | 5 | 6 | 7 | 7 | 10 | 9 | 12 |
| provisions | 1 | 1 | 1 | 2 | 2 | 2 | - |
| oxcart | 2 | 2 | 2 | 3 | 3 | - | - |
| horses | 6 | 6 | 6 | 6 | 7 | 7 | - |
| camels | - | 5 | 5 | 4 | 4 | 5 | - |
| donkeys | 3 | 3 | 3 | 3 | 3 | 3 | - |

Inn (Tana only): interpreter 4 silver, spare axle 2 silver. Villages: buy provisions for 2 each, sell any good for 3.

Cards (`draft`; walkthrough cards marked W). Options A/B/C; the server rolls the die where a card says so.
- steppe deck (q1): Broken axle W (A -2 provisions, B -3 silver, C -1 good; a spare axle cancels the card and is used
  up); Riders want a gift W (A -3 silver, or -1 with an interpreter; B -1 good; C roll: 1-3 -1 health); Lame animal
  (A -2 provisions, B -1 health, C -2 silver).
- Volga (stop 3, always) W: A ferry -2 silver; B wait for a free cargo boat -2 provisions; C swim: roll 1-2 -1 good.
- Saray (city card) W: A pay the toll -3 silver (-1 with an interpreter); B give one good; C show your pass: roll 5-6 caught.
- desert deck (q2) and road deck (r1, r3): Sandstorm (A -2 provisions, B -1 health, C -2 silver); Dry well (A -2 silver,
  B -1 health, C roll: 1-3 -1 health); Lost the track (A -2 provisions, B ask a herder: free with an interpreter, else
  -2 silver, C roll: 1-2 -2 provisions).
- mountains deck (q4, q5): Snow on the pass (donkeys: nothing happens; else A -2 provisions, B -1 health, C -3 silver);
  Rock slide (A -1 health, B -2 provisions, C -1 good); Herders with apples (A -1 silver +3 provisions, B -1 good +6
  provisions, C nothing).
- Urgench (automatic): "goods sell readily": sell price +1 during this visit.

Raid (teacher, `PATCH action=raid land=desert`): every team on the road in that land runs for shelter: horses 2 stops
forward, camels 1, donkeys 1 (roll 1: they refuse, 0), oxcart 1 (roll 1-2: too slow, 0). A shelter (city, `shelter`
kind, a village with shelter, any stop of the `river` land) within reach: move there, -1 provision (min 0, never caught
for it). None: roll 1-4 lose half the silver and half of every good (rounded down; the result says what was taken:
`lost: {silver, goods: {linen, cloth, furs}}`), 5-6 caught. Results go to `events` and every device.

Score: silver at the end (a team still on the road when the teacher ends the game sells its goods at Almaliq prices).
Ranking (fix round 1, S4), for every team: first the teams that reached Almaliq, by score, then health; then the
others by how far they got (stop index), then silver (score after the end), then health. Teams equal on the whole key
share a place (1, 1, 3). While the game runs, `score` is null for a team still on the road.

Letting a team back in (fix round 1, S7): `PATCH action=release flag=x` keeps the team's state, raises its `epoch` by
one (the token is HMAC of `caravan:{id}:{code}:{flag}:{epoch}`, so the lost tablet's token stops working) and marks it
`released`. The next join on that flag, from any tablet and in any phase, takes the team over with a new token and
`released` false. A released flag is not in `flags_taken`. Releasing an unknown flag changes nothing.

Refusals (fix round 1, S5): shop, stable, inn, dials or leave on the road -> `not_in_city`; travel in a city ->
`not_on_road`; any act after the end -> `finished`; any act by a team already in Almaliq while the game still runs ->
`arrived` "Your caravan has reached Almaliq." (fix round 2, S15); `not_here` only for "That is not sold here." (a
village selling linen, an inn outside Tana, selling animals where no stable buys them).

## Device page (a team's tablet or laptop)

Industry standard game UI (Bart: "industry standard game UI choices"):
- **Character select** (Mario Kart): a grid of the 15 flags as banners with the family and city underneath. Taken flags
  are dimmed with a lock and the taking team's ready tick; a tap selects (highlight + the banner large), a big
  **Ready** button confirms. Once confirmed it is fixed for the game (the device remembers it; a reload goes straight
  back). Two devices on the same flag: the second sees "already taken" and the grid updates.
- **Lobby**: "Waiting for the teacher to start", the team's banner, the other teams joining live.
- **HUD bar** on every screen (top): the team's flag token, silver, hearts, provisions, bag `used/capacity`, turn.
  Round icons with a number beside each; numbers animate when they change.
- **Town square** (in a city): the city's square picture (Tana art; other cities reuse it with their name until their
  art exists) with four round hotspot buttons: Market, Stable, Inn (Tana) and Gate. Hotspots pulse once on first visit.
- **Market**: the market picture with the merchant. A row per good: round icon, name, owned, price to buy and to sell,
  round minus/plus buttons. Provisions row. The bag meter shows capacity. Every tap is one action (server-checked); a
  refused action shakes the button and shows the reason in one toast.
- **Stable**: the stable picture with the trader; the four animals as cards (picture, carries, eats per land, price);
  your current transport with "Sell for N". Buying a different kind sells the old one first (the card says so).
- **Inn** (Tana): hire the interpreter, buy a spare axle; health is full in every city.
- **Gate**: the two dials (pace, rations) as segmented round toggles with their cost spelled out, and a big **Leave**
  button (disabled with the reason when there is no transport).
- **Road**: where you are and what is next (land, stop, its provisions cost for your animals), one big **Travel on**
  button (disabled until the next turn: "Wait for the next turn"), a mini route strip with all teams' tokens.
- **Event card**: a modal card (land colour, title, three option buttons A/B/C with their effect); after the choice the
  result shows on the card (die face when rolled) and the HUD numbers change.
- **Caught**, **Finished** (score, rank, the podium when all have finished).
- One toast system, controls 44 px (or 32 px), text at least 14 px, no "—" and no emoji in the UI, Heroicons outline
  where an icon is generic, theme tokens (DaisyUI) for colour. Every string through `t()`.

## Class board (teacher's screen, the lesson's game scene)

- **Lobby**: the QR and the code large, the 15 flags in a grid lighting up as teams pick them, a counter `n teams`,
  and **Start**.
- **Board**: the map of the route (SVG; coastlines of the Black Sea, Caspian and Aral simplified from
  `public/map-chart/*.geojson` into a small committed JSON), the route coloured by land, cities as round castle icons,
  event stops as round `?` icons, villages, the bridge, shelters. Every team is a round flag token on its stop; teams on
  the same stop fan out around it. A side list (scoreboard style): flag token, family, silver, hearts, provisions,
  status. Top bar: turn number, **Next turn**, **Raid** (choose a land), **End**. Event results appear as one toast and
  in a short log.
- **Podium** at the end: top three on steps, then the list.

## Not in v1

City art beyond Tana (reuse Tana's), the Mongol-script pass keypad, a team-to-team trade, the teacher editing prices in
the editor (the data file is the source until Bart's list), sound.

## Tests

- PHPUnit: CaravanRules (every rule above, deterministic dice through an injected roller), CaravanGame (join race: two
  joins on one flag, one wins; token checks; version), the API (403/404/409/422/throttle).
- vitest: front-end pure helpers (formatting, fan-out positions, projection).
- Playwright `tests/playwright/caravan-multiplayer.spec.ts`: a teacher context opens the game; 10 device contexts join
  and pick 10 different flags (two of them race for the same flag: one wins); all shop at Tana and leave; the teacher
  runs turns; every device travels; the board shows 10 tokens on the right stops; a raid; screenshots of board and a
  device at each phase. Silent (the suite's mute stub).
