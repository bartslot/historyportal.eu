# Caravan game: API + front-end contract (shared by the three builders)

Read with `2026-12-02-caravan-game-design.md` (the rules). This file fixes the names so server, device page and class
board can be built at the same time.

## Routes (names)

Teacher, web middleware + auth, `canManage($lesson)` (copy `RaceController`):
- `POST /lesson/{lessonCode}/caravans` name `caravan.store`, body `{scene_id}` -> `{state, board, device_url}`: 200 with
  the scene's live, unfinished run (same code, same teams: the board resumes it), 201 with a new run when there is none
  or it is finished or expired.
- `PATCH /caravans/{code}` name `caravan.update`, body `{action: start|next_turn|raid|release|end|reset, land?, flag?,
  turn?}` -> `{state}`. `land` is required for `raid`; `flag` is required for `release` (lets that team join again on
  another tablet: same state, `epoch` + 1 so the old token stops working, `released: true`). `turn` (optional, integer)
  with `next_turn`: the turn the board showed; a different one -> 422 `{error: 'stale_turn', message}` and nothing
  changes (a double tap gives one turn).
- `DELETE /caravans/{code}` name `caravan.destroy` -> 204

Device, public (copy `RaceDeviceController`, misses on unknown codes):
- `GET /caravan` name `caravan.enter` -> view `caravan.enter`: "Type the code from the class screen", a 4-letter input,
  Go. The form is a GET with `?code=`; a code of the right shape redirects to `/caravan/{CODE}`.
- `GET /caravan/{code}` name `caravan.device` -> view `caravan.device` with `$config` (below); unknown, deleted or
  expired code -> view `caravan.gone` ("This game has ended, or the code is wrong." + a link to `caravan.enter`) with
  status 404 / 410 (unknown codes count as misses).
- `GET /caravan/{code}/state?since={version}` name `caravan.state` -> `{state}` or `{unchanged: true}` when
  `since == version`. Optional header `X-Caravan-Token` + `?flag=` marks that team `seen_at` (no version bump).
- `POST /caravan/{code}/join` name `caravan.join`, body `{flag}` (or `{flag, token}` to rejoin) ->
  `{flag, token, state}`; 409 `{error: 'flag_taken', message}` or `{error: 'game_full', message}`; 422 unknown flag;
  410 `{error: 'finished', message}` when the run is finished (a plain 410 when it expired). A released flag joins
  without a token (in any phase) and gets a new token.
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
caught: {provisions: 3, health: 2, silver_min: 10}, start: {silver: 40, health: 5, provisions: 0}, max_health: 5,
max_teams: 15}`.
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
| `leave` | `{}` | city; needs transport, not too heavy, and the dials' hearts (fast + half) below health -> status `road` (stays on the same stop) |
| `travel` | `{turn?}` | road; one stop per turn; pays provisions, at least 1 per stop (provisions < cost: caught, the move is used); may set `card`. `turn` = the turn the device showed; a different one -> `stale_turn`, nothing changes |
| `choose` | `{option: a|b|c}` | when `card` is pending |

On the road every city action (buy, sell, buy_transport, sell_transport, hire, set_dials, leave) is refused with
`not_in_city`; `travel` in a city with `not_on_road`; any act after the end with `finished`; any act by a team already
in Almaliq while the game runs with `arrived`. `sell_transport` where the stable sells no animals: `not_here`.

Turns: the turn advances by itself once every unfinished team (road and city) has `moved_turn == turn`; travelling
(arriving and being caught included) counts, leaving does not. A team in a city holds the turn until it leaves and
travels or the teacher sends `next_turn`.

Refusal errors (`error` code -> English `message`): `not_your_turn` "Wait for the next turn.", `no_silver`
"Not enough silver.", `bag_full` "Your animals cannot carry more.", `no_transport` "Buy animals at the stable first.",
`not_here` "That is not sold here.", `card_pending` "Choose what to do first.", `not_playing` "The game has not
started yet.", `no_goods` "You have none of that.", `mountains_oxcart` "An ox-cart cannot climb into the mountains.",
`not_in_city` "You can only do that in a city.", `not_on_road` "Leave the city through the gate first.", `too_tired`
"Your caravan is too tired for that. Choose a normal pace and full rations.", `finished` "This game has ended.",
`arrived` "Your caravan has reached Almaliq.", `stale_turn` "Wait for the next turn." (a tap for a turn that is over;
devices refresh silently).
Join and token errors: `flag_taken` "That flag is already taken." (409), `game_full` "The game is full." (409),
`not_joined` "Pick your flag first." (403).

`result` for `travel`/`choose`: `{moved_to?, paid?, toll?: n, cart_left?: true, card?: {id, land, options}, roll?: 1..6,
changes?: {silver?, health?, provisions?, goods?: {item: n}}, caught?: bool, arrived?: cityId}`. `toll` is the silver
actually paid at the bridge and is present only when something was paid (a team with 0 silver crosses free).
`card_result` may carry `cancelled_by: 'spare_axle'|'donkeys'` (the card did nothing).

## State

As in the design spec. Per team also `capacity` (current transport's) and `load` (goods count), so front-ends never
recompute rules, and `epoch` (int) + `released` (bool). `flags_taken` leaves out released flags. `ranking`: every
team, `[{flag, score: n|null, rank}]` in order (Almaliq first by score then health, then the rest by stop, silver or
score after the end, health; equal keys share a rank: 1, 1, 3). `events`: last 20 `{turn, type:
raid|caught|arrived|finished|turn|family_money, land?, flag?, stop?, amount?, results?: [{flag, outcome:
shelter|robbed|caught|safe, to_stop, rolls, lost?: {silver: n, goods: {linen: n, cloth: n, furs: n}}}]}` (`lost` on
robbed only, zeros allowed). `family_money` `{flag, amount}`: a team stuck in a city without animals got the silver it
was missing for the cheapest animal there (after selling what it carries).

## Card texts (front-end only)

`resources/js/caravan/shared/cards.js` exports `CARDS = {id: {title, options: {a, b, c}}}` in plain English (passed
through `t()`), ids from the spec: `broken_axle, riders_gift, lame_animal, volga, saray_toll, sandstorm, dry_well,
lost_track, snow_pass, rock_slide, herders_apples`.

## Test hooks (Playwright relies on these exact attributes)

Device: `[data-screen="select|lobby|square|market|stable|inn|gate|road|card|caught|finished"]` on the visible screen root;
`[data-flag="{id}"]` tiles (with `data-taken` when taken); `[data-action="ready"]`; `[data-hotspot="market|stable|inn|gate"]`;
`[data-action="back"]`; `[data-buy="{item}"]`, `[data-sell="{item}"]`; `[data-transport="{kind}"]` (buy button);
`[data-hire="{item}"]`; `[data-dial="pace"][data-value="fast"]` etc.; `[data-action="leave"]`; `[data-action="travel"]`;
`[data-option="a|b|c"]`; `[data-action="card-ok"]` (close the result); HUD `[data-hud="silver|health|provisions|load|turn"]`
whose text is the number; one toast `[data-toast]`.

Board: root `[data-caravan-board]` with `data-phase`; `[data-code]` (the code text); lobby tiles
`[data-lobby-flag="{id}"]` with `data-taken`; tokens `[data-token="{flag}"][data-stop="{n}"]`; buttons
`[data-action="start|next-turn|raid|end|end-confirm|end-cancel|release|show-code|close-code|leave"]` during play
(`leave` = Continue the lesson while the game runs; `release` rows carry `data-flag`), `[data-action="continue"]` on
the podium; raid land picker `[data-raid-land="{land}"]`; turn
`[data-turn]`; scoreboard rows `[data-score-row="{flag}"]`; podium `[data-podium]`.

## Player wiring

`resources/views/lesson/player.blade.php` payload gets `'caravan' => canManage ? ['store_url' => route('caravan.store',
...), 'run_url' => url('/caravans'), 'device_url' => url('/caravan'), 'state_url' => url('/caravan'), 'poll_ms' =>
1500] : null`. Scene: `kind=game`, `game_type=caravan`, `config.caravan = {title?}`. `gameFlowFor` returns
`{flow: 'caravan'}` for it; the player skips it when `lesson.caravan` is null (pupils, guests).
