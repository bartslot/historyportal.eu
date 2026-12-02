# Caravan game: API + front-end contract (shared by the three builders)

Read with `2026-12-02-caravan-game-design.md` (the rules). This file fixes the names so server, device page and class
board can be built at the same time.

## Routes (names)

Teacher, web middleware + auth, `canManage($lesson)` (copy `RaceController`):
- `POST /lesson/{lessonCode}/caravans` name `caravan.store`, body `{scene_id}` -> 201 `{state, board, device_url}`
- `PATCH /caravans/{code}` name `caravan.update`, body `{action: start|next_turn|raid|end|reset, land?}` -> `{state}`
- `DELETE /caravans/{code}` name `caravan.destroy` -> 204

Device, public (copy `RaceDeviceController`, misses on unknown codes):
- `GET /caravan/{code}` name `caravan.device` -> view `caravan.device` with `$config` (below)
- `GET /caravan/{code}/state?since={version}` name `caravan.state` -> `{state}` or `{unchanged: true}` when
  `since == version`. Optional header `X-Caravan-Token` + `?flag=` marks that team `seen_at` (no version bump).
- `POST /caravan/{code}/join` name `caravan.join`, body `{flag}` (or `{flag, token}` to rejoin) ->
  `{flag, token, state}`; 409 `{error: 'flag_taken', message}`; 422 unknown flag; 410 when the run is finished/expired.
- `POST /caravan/{code}/act` name `caravan.act`, header `X-Caravan-Token`, body `{flag, action, ...}` ->
  `{state, result}`; 403 bad token; 422 `{error, message}` (message is plain English; the device shows `t(message)`).

Throttles (school NAT: all 15 devices share ONE IP): `caravan-read` 1200/min per run and 1500/min per IP;
`caravan-act` 600/min per run; `caravan-join` 60/min per IP.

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
start: {silver: 40, health: 5, provisions: 0}, max_health: 5, max_teams: 15}`.
Flags are served as files: the SVGs in `resources/icons/flags/` are copied to `public/images/caravan/flags/{id}.svg`
(integration step; front-ends use `{flag_url}/{id}.svg`).

## Actions (`POST act`)

| action | payload | where |
|---|---|---|
| `buy` | `{item: linen|cloth|furs|provisions}` (one unit) | city (price) or village (provisions only, 2) |
| `sell` | `{item: linen|cloth|furs}` (one unit) | city (price - 1, Urgench +1) or village (3) |
| `buy_transport` | `{kind: oxcart|horses|camels|donkeys}` | city stable; sells the old kind first (half price) |
| `sell_transport` | `{}` | city stable |
| `hire` | `{item: interpreter|spare_axle}` | Tana inn |
| `set_dials` | `{pace: normal|fast, rations: full|half}` | city gate |
| `leave` | `{}` | city; needs transport and not too heavy -> status `road` (stays on the same stop) |
| `travel` | `{}` | road; one stop per turn; pays provisions; may set `card` |
| `choose` | `{option: a|b|c}` | when `card` is pending |

Refusal errors (`error` code -> English `message`): `not_your_turn` "Wait for the next turn.", `no_silver`
"Not enough silver.", `bag_full` "Your animals cannot carry more.", `no_transport` "Buy animals at the stable first.",
`not_here` "That is not sold here.", `card_pending` "Choose what to do first.", `not_playing` "The game has not
started yet.", `no_goods` "You have none of that.", `mountains_oxcart` "An ox-cart cannot climb into the mountains.".

`result` for `travel`/`choose`: `{moved_to?, paid?, card?: {id, land, options}, roll?: 1..6, changes?: {silver?,
health?, provisions?, goods?: {item: n}}, caught?: bool, arrived?: cityId}`.

## State

As in the design spec. Per team also `capacity` (current transport's) and `load` (goods count), so front-ends never
recompute rules. `events`: last 20 `{turn, type: raid|caught|arrived|finished|turn, land?, flag?, stop?,
results?: [{flag, outcome: shelter|robbed|caught|safe, to_stop}]}`.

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
`[data-action="start|next-turn|raid|end|continue"]`; raid land picker `[data-raid-land="{land}"]`; turn
`[data-turn]`; scoreboard rows `[data-score-row="{flag}"]`; podium `[data-podium]`.

## Player wiring

`resources/views/lesson/player.blade.php` payload gets `'caravan' => canManage ? ['store_url' => route('caravan.store',
...), 'run_url' => url('/caravans'), 'device_url' => url('/caravan'), 'state_url' => url('/caravan'), 'poll_ms' =>
1500] : null`. Scene: `kind=game`, `game_type=caravan`, `config.caravan = {title?}`. `gameFlowFor` returns
`{flow: 'caravan'}` for it; the player skips it when `lesson.caravan` is null (pupils, guests).
