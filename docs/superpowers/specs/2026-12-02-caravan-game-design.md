# Caravan game: Tana to Almaliq, 1341 (multiplayer)

Bart, 2026-12-02: "Go and develop the game. Use rounded icons. Make sure the kids see who's where; around 12 groups
(up to 15). They all pick their own flag; once a flag is picked it is fixed, just like Mario Kart. Part of merchant
families. The teacher's main screen shows the map where everyone is. Play together with 10 other sessions to see if
multiplayer works. Use industry standard game UI choices." Earlier: "every town has a square where you can buy and
sell: click the market and you see the market and a merchant; go to the stable to buy and sell animals." Choices are
made by clicking, never typing.

Round 3 (Bart, 2026-12-02, `2026-12-02-caravan-own-pace-and-city-plans.md`): no turns, every team goes at its own
pace; prices that move, city news, the leg ahead at the gate and orders to deliver, so a team plans again in every city.
This file has the rules as built; the round 3 file has the decisions and the device and board details.

The rules come from the walkthrough lesson (`resources/lessons/caravan-walkthrough.php`, the paper prototype v5).
Numbers the walkthrough does not give are placeholders in ONE data file, marked `draft`, until Bart sends his price
list and card deck.

## Shape

Same pattern as the harbour race on team devices (`HarbourRace`, `RaceController`, `RaceDeviceController`,
`race-device.js`): the class screen opens a run, a QR and a 4-letter code open the device page, devices join and act
with an HMAC token, everyone polls. The server is the only judge of the rules (pupils' devices are untrusted).

| Part | Where |
|---|---|
| Rules engine (pure, no DB) | `app/Services/Caravan/CaravanRules.php`, a team's moves `CaravanTeam.php`, prices `CaravanPrices.php`, news `CaravanNews.php`, orders `CaravanOrders.php`, cards `CaravanCards.php` + data `CaravanBoard.php` |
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
- `PATCH /caravans/{code}` `{action: start|raid|release|end|reset, land?, flag?}` -> state (round 3: no `next_turn`)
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
  "code": "K7QM", "version": 42, "phase": "lobby|playing|finished",
  "teams": [
    {
      "flag": "contarini", "joined_at": 1733150000, "seen_at": 1733150099,
      "stop": 4, "last_city": 4, "status": "city|road|caught|finished",
      "silver": 30, "health": 5, "provisions": 8,
      "transport": "none|oxcart|horses|camels|donkeys",
      "goods": {"linen": 0, "cloth": 3, "furs": 0},
      "interpreter": true, "spare_axle": false,
      "pace": "normal|fast", "rations": "full|half",
      "card": null, "card_result": null, "score": null, "log": ["4 buy linen"],
      "epoch": 0, "released": false,
      "news": {"id": "demand", "city": 4, "item": "furs"}, "bonus": null,
      "orders": [{"id": "astrakhan_furs", "from": 4, "to": 16, "item": "furs", "qty": 3, "reward": 36, "deposit": 5}],
      "capacity": 7, "load": 3,
      "leg": {"to": 5, "stops": [5], "toll": 0, "need": {"oxcart": 1, "horses": 1, "camels": 1, "donkeys": 1}},
      "prices": {"here": {"linen": {"buy": 5, "sell": 4}, "horses": {"buy": 6, "sell": 3}, "...": {}},
                 "next": {"city": 5, "sell": {"linen": 3, "cloth": 6, "furs": 10}}}
    }
  ],
  "flags_taken": ["contarini"],
  "ranking": [{"flag": "contarini", "score": null, "rank": 1}],
  "board": {"stops": "... from CaravanBoard, sent once in the device/board config, not every poll"},
  "events": [{"id": 17, "type": "raid", "land": "desert", "results": [...]}]
}
```

The game also stores `event_seq` (the last event id) and `market` (`{city: {linen, cloth, furs: units bought minus
sold}}`, plus `step`, round 4); neither is in the state. `capacity`, `load`, `leg` and `prices` are worked out per poll, never stored. A team's
log line starts with the stop it was on.

`card` (pending event): `{"id": "broken_axle", "land": "steppe", "options": ["a","b","c"]}`; the texts are front-end
translation keys (`t()`), the effects stay on the server. `card_result`: `{"id","option","roll":null|1..6,"changes":{"silver":-3}}`.

## Rules (CaravanRules)

Start (Tana, stop 0): 60 silver (fix round 4, S44; was 40), 5 health, 0 provisions, transport none, no goods, status
`city`.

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

The leg ahead (`leg`, every unfinished team): from its stop to the next city, the stops, the toll on them and per animal
the provisions it would eat there with the team's pace, rations and news (the same cost travel charges; null where it
cannot go, the mountains for the ox-cart). On the road it covers the stops still ahead.

Dials, set at the city gate for the next leg: pace `fast` = each stop costs 1 provision less and the team loses 1 health
when it leaves; rations `half` = each stop costs half (rounded up) and 1 health on leaving. Both: 2 health. A stop
always costs at least 1 provision after pace and rations (fix round 2, S14: fast and half together made every stop
free on a land that suits the animal, Tana to Almaliq on 1 provision). Then the news: a drought 1 more, good grass 1
less, still at least 1.
Leaving is refused (`too_tired`) when the hearts it costs are at least the team's health (fix round 1, S3): a caught
team (health 2) cannot leave on fast pace and half rations. A normal pace and full rations cost nothing, so that way
out is always open.

Own pace (round 3): there are no turns. A team on the road taps Travel whenever it is ready and moves one stop per
tap, nobody waits for anybody, the teacher has no Next turn. It must answer its pending card first. Moving pays the
stop's provisions; a team whose provisions are less than the stop's cost is caught (it does not move). Landing on
exactly 0 provisions is fine (fix round 1, S1). Leaving a city does not move the team; it moves from the next action on.
`travel` takes an optional `from` (the stop the device showed): when it differs from the team's stop the tap is
refused with `stale_move` "That move already happened." and nothing changes, so a double tap moves one stop. Events
get an `id` from the game's counter `event_seq`; devices tell them apart by it (it keeps counting after a reset).

Caught (a stop the team cannot pay, health at 0, or a card says so; never for provisions reaching 0 through a card or a
raid shelter, a card takes what provisions there are): back to `last_city`, lose one good (the largest stack, first in
the order linen, cloth, furs on a tie), health 2, status `city`; it keeps the provisions and silver it had: no free
food, no silver floor (fix round 4, S42, `CaravanBoard::CAUGHT = {health: 2}`). The family's money is the only net.

Nobody is ever stuck (fix round 4, S41, replaces round 2's S11 and the caught silver floor; fix round 5, S51-S53): a
team in a city (not Almaliq) that cannot go on, even after selling its goods at this city's prices, gets exactly the
shortfall from home, event `family_money {flag, amount, for: provisions|animals}`.
- Its own animals can go on: `for: provisions`, it lacks the provisions they eat on the leg to the next city at a
  normal pace and full rations with its news (`leg.need`), at the buy price here (S51: pricing a switch of animal, the
  ox-cart for 2 against horses the stable buys for 3, gave a team that kept its horses 1 silver, and it looped).
- No animals, or animals that cannot go on (an ox-cart before the mountains): `for: animals`, the cheapest way = an
  animal this stable sells it today (news included) minus what the stable pays for its own, plus that animal's
  provisions for the leg. Reading: provisions beyond a way's need count at the sell-back price (as goods do), so buying
  food it does not need and selling it back where both are 1 (Tana) is no loop of free silver.
The family sends `cost - (silver + goods worth here)` when that is above 0. When (S52): on arriving in a city (being
caught included, a raid's shelter or capture too), and after a city act only while the team has no animals (it sold
them, or left its cart at Otrar, and cannot leave). Not after buying goods or taking an order with animals: that paid
the spread of a pumped price and order deposits; such a team leaves short, is caught and is paid its food only.
Reading: a team without animals is paid after any of its acts, its deposits and the inn too, since it cannot leave to
be caught. `sell_transport` is refused (`not_here`) in a city whose stable sells no animals; selling its animals and
buying them back gains nothing (the family pays the loss, no more).

Arriving in a city: health back to 5, `last_city` = this stop, status `city`, the ox-cart left at Otrar, a demand
come due (below), the orders for this city delivered (below). Almaliq then sells everything one unit at a time at the
moving price, each unit moving it (the first family home gets the best prices), loses the orders still held,
`score` = silver, status `finished`. Any other city tells its news (before its card), then deals its card if it has
one. Running from raiders into a city is arriving there too.

Prices (`draft`, silver), base prices below. Buy at the price, sell at price minus 1 (min 1). Animals sell for half the
city's base price (rounded down). `-` = not sold there.

Prices that move (round 3, draft): per city, per good, the game keeps the units all teams bought there minus the units
they sold (`market`). A good's buy price is `base + sign(net) * intdiv(|net|, step)`, kept between `max(1, ceil(base /
2))` and `base * 2`: every `step` units the class buys raise it by 1 silver, every `step` it sells lower it by 1. The
step grows with the class (fix round 4, S43, `CaravanBoard::marketStep`): `max(3, ceil(1.5 * teams))`, 18 for 12 teams,
so the rush at Tana is no tapping race. Reading: `market.step` is set as the game starts and again whenever a team
joins a running game (a released team still counts); 3 before the start. A good sells at the price its market will have once that unit is sold (the price at `net - 1`)
minus 1, so buying one and selling it straight back never makes silver (with Urgench's +1 a step of the price
between the two was a loop of free silver). Provisions, animals and the village stalls never move. The family's money,
the End's score and `prices` use the current prices without moving them. A city where provisions are sold also buys them back at price minus 1 (min 1, no
Urgench bonus), so a team that spent everything on food can still buy animals (fix round 1, S2); villages and Almaliq
do not buy provisions.

Every city has its own bargain (fix round 4, S44): Tana furs, Astrakhan cloth, Saray linen, Saraichuk furs, Urgench
linen, Otrar cloth, so each leg has a good worth carrying on and it changes from city to city.

| | Tana | Astrakhan | Saray | Saraichuk | Urgench | Otrar | Almaliq |
|---|---|---|---|---|---|---|---|
| linen | 3 | 5 | 4 | 7 | 6 | 9 | 8 |
| cloth | 6 | 4 | 7 | 6 | 9 | 6 | 12 |
| furs | 4 | 7 | 8 | 6 | 10 | 9 | 13 |
| provisions | 1 | 1 | 1 | 2 | 2 | 2 | - |
| oxcart | 2 | 2 | 2 | 3 | 3 | - | - |
| horses | 6 | 6 | 6 | 6 | 7 | 7 | - |
| camels | - | 5 | 5 | 4 | 4 | 5 | - |
| donkeys | 3 | 3 | 3 | 3 | 3 | 3 | - |

Inn (Tana only): interpreter 4 silver, spare axle 2 silver. Villages: buy provisions for 2 each, sell any good for 3.

Prices in the state (`prices`, per team, so the device never works prices out of the config): `here` = `{item: {buy,
sell}}` for provisions, linen, cloth, furs and the four animals (animal `sell` = what the stable pays) where the team
stands: its city (moving prices, its news, its demand) or a village stall on the road; null elsewhere on the road and
for a team home in Almaliq. `next` = `{city: stopIndex, sell: {linen, cloth, furs}}`, what goods fetch in the next city
right now with the team's demand; null for a finished team. (Round 4's `best` was dropped in round 5, S54: "best
price ahead" sent teams to Almaliq with their goods.)

City news (round 3, draft, `CaravanNews`): a team hears one piece of news in every city it arrives in except Almaliq,
and Tana's when the game starts (or when it joins a running game). The die is the injected roller, one roll over the
news that can happen there: never the team's last news (the same id, whatever its good), camel sickness only where
camels are sold. A caught team keeps its news. `team.news = {id, city: stopIndex, item?}`, replaced at the next city.

| id | effect |
|---|---|
| `drought` | each stop up to the next city (the city stop included) costs 1 provision more |
| `green_grass` | each stop up to the next city costs 1 provision less (never under 1) |
| `horse_fair` | animals cost half here (rounded up); the stable still pays half the base price |
| `glut` | its good costs 2 less here, to buy and to sell (never under 1) |
| `demand` | its good sells for 3 more in the next city: on arriving there `team.bonus = {city, item, amount: 3}`, cleared on leaving; the merchants who want it also ask 3 more for it, so the bonus pays for goods carried in |
| `tax` | leaving this city costs 1 silver per good carried (what the team has); `leave` result `tax: n` |
| `camel_sickness` | no camels for sale here (`buy_transport camels` refused `not_here`) |

`glut` and `demand` draw their good with the die over linen, cloth, furs.

Orders to deliver (round 3, draft, `CaravanBoard::ORDERS`, `CaravanOrders`): every city except Almaliq offers two, the
same for every team, not exclusive; a team holds at most 2. `take_order` in the order's city pays a deposit of 5
silver (`not_here`, `orders_full`, `no_silver`; a second tap changes nothing). `drop_order` in any city: gone, the
deposit lost. Arriving in the order's city with the goods: delivered at once (before Almaliq sells the rest), the goods
go to the order's merchant (not the market), reward + deposit come back, event `delivered`. Short: the order waits
while the team is in that city, `deliver` there (refused `no_goods` while short; `not_here` in another city).
Leaving that city with it undelivered loses it (`orders_lost`); in Almaliq the ones not delivered are lost at once.
`from` and `to` are stop indexes.

| id | from | bring | to | reward |
|---|---|---|---|---|
| `tana_linen` | Tana | 3 linen | Urgench | 30 |
| `tana_furs` | Tana | 2 furs | Saray | 18 |
| `astrakhan_cloth` | Astrakhan | 2 cloth | Saraichuk | 16 |
| `astrakhan_furs` | Astrakhan | 3 furs | Otrar | 36 |
| `saray_cloth` | Saray | 3 cloth | Urgench | 30 |
| `saray_linen` | Saray | 2 linen | Otrar | 18 |
| `saraichuk_furs` | Saraichuk | 3 furs | Urgench | 40 |
| `saraichuk_linen` | Saraichuk | 4 linen | Almaliq | 36 |
| `urgench_cloth` | Urgench | 3 cloth | Otrar | 30 |
| `urgench_furs` | Urgench | 2 furs | Almaliq | 30 |
| `otrar_cloth` | Otrar | 3 cloth | Almaliq | 42 |
| `otrar_linen` | Otrar | 2 linen | Almaliq | 16 |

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

Score: silver at the end. A team still on its way when the teacher ends the game scores its silver plus its goods at
the prices where it stands: its city, on the road its last city (fix round 4, S45; Almaliq's prices let a team that
bought furs at Tana and never left score 75), its news there included, without moving them.
Ranking (fix round 1, S4), for every team: first the teams that reached Almaliq, by score, then health; then the
others by how far they got (stop index), then silver (score after the end), then health. Teams equal on the whole key
share a place (1, 1, 3). While the game runs, `score` is null for a team still on the road.

Letting a team back in (fix round 1, S7): `PATCH action=release flag=x` keeps the team's state, raises its `epoch` by
one (the token is HMAC of `caravan:{id}:{code}:{flag}:{epoch}`, so the lost tablet's token stops working) and marks it
`released`. The next join on that flag, from any tablet and in any phase, takes the team over with a new token and
`released` false. A released flag is not in `flags_taken`. Releasing an unknown flag changes nothing.

Refusals (fix round 1, S5): shop, stable, inn, dials, leave or orders on the road -> `not_in_city`; travel in a city ->
`not_on_road`; any act after the end -> `finished`; any act by a team already in Almaliq while the game still runs ->
`arrived` "Your caravan has reached Almaliq." (fix round 2, S15); `not_here` only for "That is not sold here." (a
village selling linen, an inn outside Tana, selling animals where no stable buys them, an order taken outside its city
or delivered outside its destination); `stale_move` for a travel from a stop already left; `orders_full` "You already
carry two orders.".

## Device page (a team's tablet or laptop)

Industry standard game UI (Bart: "industry standard game UI choices"):
- **Character select** (Mario Kart): a grid of the 15 flags as banners with the family and city underneath. Taken flags
  are dimmed with a lock and the taking team's ready tick; a tap selects (highlight + the banner large), a big
  **Ready** button confirms. Once confirmed it is fixed for the game (the device remembers it; a reload goes straight
  back). Two devices on the same flag: the second sees "already taken" and the grid updates.
- **Lobby**: "Waiting for the teacher to start", the team's banner, the other teams joining live.
- **HUD bar** on every screen (top): the team's flag token, silver, hearts, provisions, bag `used/capacity` (round 3:
  no turn).
  Round icons with a number beside each; numbers animate when they change.
- **Town square** (in a city): the city's square picture (Tana art; other cities reuse it with their name until their
  art exists) with four round hotspot buttons: Market, Stable, Inn (Tana) and Gate. Hotspots pulse once on first visit.
- **Market**: the market picture with the merchant. A row per good: round icon, name, owned, price to buy and to sell
  (from `team.prices.here`, an arrow when it moved, "In :city: :price" from `prices.next`), round minus/plus buttons. Provisions row. The bag meter shows capacity. Every tap is one action (server-checked); a
  refused action shakes the button and shows the reason in one toast.
- **Stable**: the stable picture with the trader; the four animals as cards (picture, carries, eats per land, price);
  your current transport with "Sell for N". Buying a different kind sells the old one first (the card says so).
- **Inn** (Tana): hire the interpreter, buy a spare axle; health is full in every city.
- **Gate**: "The road to :city" from `team.leg` (stops, toll, provisions per animal), the two dials (pace, rations) as
  segmented round toggles with their cost spelled out, and a big **Leave** button (disabled with the reason when there
  is no transport).
- **News** and **Orders** (round 3): this city's news as a card on the square; an `orders` hotspot and screen in every
  city but Almaliq. Details in the round 3 file.
- **Road**: where you are and what is next (land, stop, its provisions cost for your animals), one big **Travel on**
  button (sends `from`, disabled while its request runs), a mini route strip with all teams' tokens.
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
  status. Top bar: the code chip, **Continue the lesson**, **Raid** (choose a land), **End** (round 3: no turn counter,
  no Next turn). Event results appear as one toast and in a short log.
- **Podium** at the end: top three on steps, then the list.

## Not in v1

City art beyond Tana (reuse Tana's), the Mongol-script pass keypad, a team-to-team trade, the teacher editing prices in
the editor (the data file is the source until Bart's list), sound.

## Tests

- PHPUnit: CaravanRules (every rule above, deterministic dice through an injected roller), CaravanGame (join race: two
  joins on one flag, one wins; token checks; version), the API (403/404/409/422/throttle).
- vitest: front-end pure helpers (formatting, fan-out positions, projection).
- Playwright `tests/playwright/caravan-multiplayer.spec.ts`: a teacher context opens the game; 10 device contexts join
  and pick 10 different flags (two of them race for the same flag: one wins); all shop at Tana and leave; every device
  travels at its own pace; the board shows 10 tokens on the right stops; a raid; screenshots of board and a
  device at each phase. Silent (the suite's mute stub).
