# Caravan game: API + front-end contract (shared by the three builders)

Read with `2026-12-02-caravan-game-design.md` (the rules). This file fixes the names so server, device page and class
board can be built at the same time. Round 3 (`2026-12-02-caravan-own-pace-and-city-plans.md`): no turns, prices that
move, city news, the leg ahead, orders to deliver. Fix round 4 (`2026-12-03-caravan-fixes-round-4.md`, server
S41-S47): the family's money for the cheapest way on, caught costs something, a step that grows with the class, new
goods prices and 60 start silver, the End where the team stands, refusals kept out of the log. Fix round 5
(`2026-12-03-caravan-fixes-round-5.md`, S51-S54): the family pays for the team's own animals, only on arrival or while
it has no animals, `family_money.for`; `prices.best` dropped. Class screen round
(`2026-12-03-caravan-class-screen-and-team-names.md`, S61-S64): team names, the teacher's `reset_name`, the
device's `look`, `team.name` / `team.screen` / `team.last`.

## Routes (names)

Teacher, web middleware + auth, `canManage($lesson)` (copy `RaceController`):
- `POST /lesson/{lessonCode}/caravans` name `caravan.store`, body `{scene_id}` -> `{state, board, device_url}`: 200 with
  the scene's live, unfinished run (same code, same teams: the board resumes it), 201 with a new run when there is none
  or it is finished or expired.
- `PATCH /caravans/{code}` name `caravan.update`, body `{action: start|raid|release|reset_name|end|reset, land?, flag?}`
  -> `{state}`. `land` is required for `raid`; `flag` is required for `release` (lets that team join again on another
  tablet: same state, `epoch` + 1 so the old token stops working, `released: true`) and `reset_name` (the team's
  `name` back to null, the teacher's answer to a rude name; any phase but finished, after the end 422 `finished`). `start` gives every team Tana's
  news. There is no `next_turn` (round 3; the form request refuses it).
- `DELETE /caravans/{code}` name `caravan.destroy` -> 204

Device, public (copy `RaceDeviceController`, misses on unknown codes):
- `GET /caravan` name `caravan.enter` -> view `caravan.enter`: "Type the code from the class screen", a 4-letter input,
  Go. The form is a GET with `?code=`; a code of the right shape redirects to `/caravan/{CODE}`.
- `GET /caravan/{code}` name `caravan.device` -> view `caravan.device` with `$config` (below); unknown, deleted or
  expired code -> view `caravan.gone` ("This game has ended, or the code is wrong." + a link to `caravan.enter`) with
  status 404 / 410 (unknown codes count as misses).
- `GET /caravan/{code}/state?since={version}` name `caravan.state` -> `{state}` or `{unchanged: true}` when
  `since == version`. Optional header `X-Caravan-Token` + `?flag=` marks that team `seen_at` (no version bump).
- `POST /caravan/{code}/join` name `caravan.join`, body `{flag, name?}` (or `{flag, token}` to rejoin) ->
  `{flag, token, state}`; 409 `{error: 'flag_taken', message}`, `{error: 'game_full', message}` or
  `{error: 'name_taken', message}`; 422 unknown flag or a `name` over 64 characters;
  410 `{error: 'finished', message}` when the run is finished (a plain 410 when it expired). A released flag joins
  without a token (in any phase) and gets a new token. `name` (S61): trimmed, control and zero-width characters
  taken out, white space collapsed, at most 16 characters; empty after that = no name (the family's label shows);
  unique per game, case-insensitive. A team let in again (its token, or a released flag) keeps its name and
  ignores the one sent.
- `POST /caravan/{code}/act` name `caravan.act`, header `X-Caravan-Token`, body `{flag, action, ...}` ->
  `{state, result}`; 403 bad token (also the old token of a released team; `{error: 'not_joined'}` for a signed flag
  that never joined); 422 `{error, message}` (message is plain English; the device shows `t(message)`).

Token: `hash_hmac('sha256', "caravan:{id}:{code}:{flag}:{epoch}", app.key)`, `epoch` = the team's (0 until released).

Throttles (school NAT: all 15 devices share ONE IP): `caravan-read` 2400/min per run and 3000/min per IP;
`caravan-act` 2400/min per run; `caravan-join` 60/min per IP; `caravan-enter` (the code page) 300/min per IP.

## `$config` for the device page (`window.CARAVAN_DEVICE`)

```json
{ "code": "K7QM", "locale": "nl", "poll_ms": 1500,
  "urls": {"state": ".../caravan/K7QM/state", "join": ".../join", "act": ".../act"},
  "board": { ...CaravanBoard::config() },
  "flags": [ ...resources/icons/flags/flags.json ],
  "flag_url": "/images/caravan/flags", "image_url": "/images/caravan" }
```

`CaravanBoard::config()` = `{stops: [{i, id, lng, lat, land, kind, name, shelter: bool, card: deck|null, toll: n|null}],
lands: ['steppe','river','desert','road','mountains'], prices: {cityId: {item: n|null}}, capacity: {kind: n},
eats: {land: {kind: n|null}}, inn: {interpreter: 4, spare_axle: 2}, village: {provisions: 2, sell: 3},
caught: {health: 2}, start: {silver: 60, health: 5, provisions: 0}, max_health: 5,
max_teams: 15, orders: [{id, from, to, item, qty, reward, deposit}]}` (`prices` are the base prices; devices show
`team.prices` from the state; order `from`/`to` are stop indexes).
Flags are served as files: the SVGs in `resources/icons/flags/` are copied to `public/images/caravan/flags/{id}.svg`
(integration step; front-ends use `{flag_url}/{id}.svg`).

## Actions (`POST act`)

| action | payload | where |
|---|---|---|
| `buy` | `{item: linen|cloth|furs|provisions}` (one unit) | city (price) or village (provisions only, 2) |
| `sell` | `{item: linen|cloth|furs|provisions}` (one unit) | city (price - 1, min 1; Urgench +1 on goods) or village (goods only, 3); provisions only where the city sells them |
| `buy_transport` | `{kind: oxcart|horses|camels|donkeys}` | city stable; sells the old kind first (half price) |
| `sell_transport` | `{}` | city stable |
| `hire` | `{item: interpreter|spare_axle}` | Tana inn |
| `set_dials` | `{pace: normal|fast, rations: full|half}` | city gate |
| `leave` | `{}` | city; needs transport, not too heavy, and the dials' hearts (fast + half) below health -> status `road` (stays on the same stop); pays the khan's `tax` (news), loses this city's undelivered orders, ends the `bonus` |
| `travel` | `{from?}` | road; one stop per tap, at the team's own pace; pays provisions, at least 1 per stop, news included (provisions < cost: caught); may set `card`. `from` = the stop the device showed; a different one -> `stale_move`, nothing changes |
| `choose` | `{option: a|b|c}` | when `card` is pending |
| `take_order` | `{order}` | the order's city; deposit 5; at most 2 held; a second tap on a held order changes nothing |
| `drop_order` | `{order}` | any city; the deposit is lost; not held: nothing changes |
| `deliver` | `{order}` | the order's destination city with enough goods (`no_goods` while short, `not_here` elsewhere); not held: nothing changes |
| `look` | `{screen: square|market|stable|inn|gate|orders}` | the city place the tablet shows (S63), stored as `team.screen`; a new screen bumps the version (the board sees it). Not a move: no stale or card checks, no log, no events, no family money. In the lobby, on the road, home in Almaliq or after the end: a 200 that changes nothing |

On the road every city action (buy, sell, buy_transport, sell_transport, hire, set_dials, leave, take_order,
drop_order, deliver) is refused with `not_in_city`; `travel` in a city with `not_on_road`; any act after the end with `finished`; any act by a team already
in Almaliq while the game runs with `arrived`. `sell_transport` where the stable sells no animals: `not_here`.

Own pace: no turns. A team travels whenever it taps, one stop per tap; `from` keeps a double tap to one stop.

Refusal errors (`error` code -> English `message`): `stale_move` "That move already happened." (a travel from a stop
the team has already left; devices refresh silently), `orders_full` "You already carry two orders.", `no_silver`
"Not enough silver.", `bag_full` "Your animals cannot carry more.", `no_transport` "Buy animals at the stable first.",
`not_here` "That is not sold here.", `card_pending` "Choose what to do first.", `not_playing` "The game has not
started yet.", `no_goods` "You have none of that.", `mountains_oxcart` "An ox-cart cannot climb into the mountains.",
`not_in_city` "You can only do that in a city.", `not_on_road` "Leave the city through the gate first.", `too_tired`
"Your caravan is too tired for that. Choose a normal pace and full rations.", `finished` "This game has ended.",
`arrived` "Your caravan has reached Almaliq.". A refusal is a normal 422 answer, never reported to the log
(`CaravanRefused implements ShouldntReport`, round 4 S46).
Join and token errors: `flag_taken` "That flag is already taken." (409), `game_full` "The game is full." (409),
`name_taken` "Another team already has that name." (409), `not_joined` "Pick your flag first." (403).

`result` for `travel`/`choose`: `{moved_to?, paid?, toll?: n, cart_left?: true, card?: {id, land, options}, roll?: 1..6,
changes?: {silver?, health?, provisions?, goods?: {item: n}}, caught?: bool, arrived?: cityId, news?: {id, city, item?},
delivered?: [{order, reward}], orders_lost?: [orderId], finished?: true, score?: n}`. `toll` is the silver
actually paid at the bridge and is present only when something was paid (a team with 0 silver crosses free). `news`:
the city's news on arriving (not Almaliq). `orders_lost` on arriving in Almaliq (orders not delivered there).
`result` for `leave`: `{tax?: n, orders_lost?: [orderId]}` (each only when there is something to say). `result` for
`deliver`: `{delivered: [{order, reward}]}`.
`card_result` may carry `cancelled_by: 'spare_axle'|'donkeys'` (the card did nothing).

## State

As in the design spec; no `turn` (game or team). Per team also, so front-ends never recompute rules: `capacity`
(current transport's), `load` (goods count), `epoch` (int) + `released` (bool), and round 3:
- `news`: `{id: drought|green_grass|horse_fair|glut|demand|tax|camel_sickness, city: stopIndex, item?: linen|cloth|furs}`
  or null (in the lobby); `bonus`: `{city: stopIndex, item, amount: 3}` or null; `orders`: `[{id, from, to, item, qty,
  reward, deposit}]`.
- `leg`: `{to: cityStopIndex, stops: [stopIndex, ...], toll: n, need: {oxcart: n|null, horses: n|null, camels: n|null,
  donkeys: n|null}}`, null for a team home in Almaliq.
- Class screen round (S61-S64; a game started before it answers all three null):
  - `name`: the typed team name or null.
  - `screen`: `square|market|stable|inn|gate|orders` or null; set by `look` in a city, `square` on arriving in a
    city (caught included). Only meaningful while `status` is `city`.
  - `last`: what the team just did, or null: `{action, item, count, at, stop}`, `at` a unix timestamp, `stop` where.
    `action` / `item`: `buy`|`sell` + good or provisions, `buy_transport` + kind, `sell_transport` + the kind sold,
    `hire` + interpreter|spare_axle, `take_order`|`drop_order`|`deliver` + order id (also the automatic delivery
    on arrival), `choose` + option (adds `card`: card id, `changes`: the card's changes), `caught` + the city id it
    is back in, `arrived` + city id, `family_money` + `provisions|animals` (`count` = the silver). The same action
    and item again at the same stop adds to `count`; anything else replaces it. On arriving, the city first, its
    deliveries after; a catch or the family's money after that.
- `prices`: `{here: {provisions|linen|cloth|furs|oxcart|horses|camels|donkeys: {buy: n|null, sell: n|null}} | null,
  next: {city: stopIndex, sell: {linen, cloth, furs}} | null}` (no `best` since round 5). `flags_taken` leaves out released flags. `ranking`: every
team, `[{flag, score: n|null, rank}]` in order (Almaliq first by score then health, then the rest by stop, silver or
score after the end, health; equal keys share a rank: 1, 1, 3). `events`: last 20 `{id, type:
raid|caught|arrived|finished|family_money|delivered, land?, flag?, stop?, amount?, for?, order?, reward?, score?, results?:
[{flag, outcome: shelter|robbed|caught|safe, to_stop, rolls, lost?: {silver: n, goods: {linen: n, cloth: n, furs:
n}}}]}` (`lost` on robbed only, zeros allowed). `id` counts up per event and never repeats in a run (devices tell events
apart by it). `delivered` `{flag, order, stop, reward}`: a team handed in an order (also when it ran from raiders into
the order's city). `family_money` `{flag, amount, for: provisions|animals}`: a team in a city that could not go
on, after selling its goods here, got exactly the silver it was missing: `provisions` = the food its own animals eat on
the leg (normal pace, full rations, its news); `animals` = it has none (or they cannot go on): the cheapest animal here
plus its food. Paid on arriving in a city (caught included) and after a city act only while the team has no animals
(round 5, S51-S53).

## Card texts (front-end only)

`resources/js/caravan/shared/cards.js` exports `CARDS = {id: {title, options: {a, b, c}}}` in plain English (passed
through `t()`), ids from the spec: `broken_axle, riders_gift, lame_animal, volga, saray_toll, sandstorm, dry_well,
lost_track, snow_pass, rock_slide, herders_apples`.

## Test hooks (Playwright relies on these exact attributes)

Device: `[data-screen="select|lobby|square|market|stable|inn|gate|road|card|caught|finished"]` on the visible screen root;
`[data-flag="{id}"]` tiles (with `data-taken` when taken); `[data-action="ready"]`; `[data-hotspot="market|stable|inn|gate"]`;
`[data-action="back"]`; `[data-buy="{item}"]`, `[data-sell="{item}"]`; `[data-transport="{kind}"]` (buy button);
`[data-hire="{item}"]`; `[data-dial="pace"][data-value="fast"]` etc.; `[data-action="leave"]`; `[data-action="travel"]`;
`[data-option="a|b|c"]`; `[data-action="card-ok"]` (close the result); HUD `[data-hud="silver|health|provisions|load"]`
whose text is the number; one toast `[data-toast]`. Round 3: `[data-hotspot="orders"]`, `[data-screen="orders"]`,
`[data-order-take="{id}"]`, `[data-order-drop="{id}"]`, `[data-order-deliver="{id}"]`. Class screen round: after Ready
`[data-screen="name"]` with the input `[data-team-name]`, `[data-action="name-go"]` and `[data-name-error]`.

Board: root `[data-caravan-board]` with `data-phase`; `[data-code]` (the code text); lobby tiles (class screen round:
only the teams that joined) `[data-tile="{flag}"]`, also `[data-lobby-flag="{id}"]` with `data-taken`, tapping one
offers `[data-action="reset-name"]`; tokens `[data-token="{flag}"][data-stop="{n}"]`; buttons
`[data-action="start|raid|end|end-confirm|end-cancel|release|show-code|close-code|leave"]` during play
(`leave` = Continue the lesson while the game runs; `release` rows carry `data-flag`), `[data-action="continue"]` on
the podium; raid land picker `[data-raid-land="{land}"]` (round 3: no `[data-turn]`, no next-turn); team cards (class screen round, in place of the scoreboard rows) `[data-card="{flag}"]`, also
`[data-score-row="{flag}"]`, with `[data-card-status]` and `[data-card-last]`; podium `[data-podium]`.

## Player wiring

`resources/views/lesson/player.blade.php` payload gets `'caravan' => canManage ? ['store_url' => route('caravan.store',
...), 'run_url' => url('/caravans'), 'device_url' => url('/caravan'), 'state_url' => url('/caravan'), 'poll_ms' =>
1500] : null`. Scene: `kind=game`, `game_type=caravan`, `config.caravan = {title?}`. `gameFlowFor` returns
`{flow: 'caravan'}` for it; the player skips it when `lesson.caravan` is null (pupils, guests).
