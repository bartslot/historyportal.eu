# Caravan game: fix round 1 (fresh tester, 2026-12-02)

Tester screenshots: /private/tmp/claude-501/-Users-bartslot-BartsAutomation-BartsDev-apps-historyportal-eu/d37835db-f3db-40d8-ba1d-ce7cff75621a/scratchpad/tester/shots/
(file names below start with the scenario, e.g. `s3-...`). The design spec and API contract still hold except where this
file changes them; update both spec files where a rule changes (server agent: design spec; nobody else edits them).

## Server (S)

- **S1 Caught only when you cannot pay.** Travel: if provisions < cost of the stop, the team is caught (does not move,
  the move is used). Landing on exactly 0 provisions is fine. Provisions reaching 0 through a card is fine (a card that
  asks more provisions than the team has takes what there is). Health reaching 0 is still caught.
- **S2 No caught loop.** When caught: back to last_city, lose the largest stack of goods, provisions 3, health 2, and
  silver raised to at least 10 if it is below ("your family sends money"; mark `draft`). A team in a city may sell
  provisions back at max(1, city price - 1) (`sell` with item provisions), so a team that spent everything on food can
  still buy animals.
- **S3 Leave refused when it would exhaust the caravan:** if the hearts lost on leaving (fast pace + half rations)
  are >= current health, refuse with `too_tired` "Your caravan is too tired for that. Choose a normal pace and full
  rations.".
- **S4 Ranking that rewards the road.** Order: teams that reached Almaliq first (by score, then health); then the
  others by how far they got (stop index), then silver (or score after the end), then health. Teams equal on the
  whole key share a place (1, 1, 3). `ranking()` returns all teams with `rank` (score may be null for teams still on
  the road while the game runs).
- **S5 Right refusal messages.** `not_in_city` "You can only do that in a city." (shop, stable, inn, dials, leave on the
  road); `not_on_road` "Leave the city through the gate first." (travel in a city); `finished` "This game has ended."
  for any act after the end. `not_here` stays only for "That is not sold here.".
- **S6 Reopening resumes.** `POST /lesson/{code}/caravans` returns the scene's existing run when it is live and not
  finished (200, same code, same teams); only a finished or expired run is replaced (201). DELETE stays the explicit
  close.
- **S7 Teacher lets a team back in.** `PATCH /caravans/{code}` `{action: 'release', flag}`: the team keeps its state, its
  `epoch` goes up by one (the token is now HMAC of `caravan:{id}:{code}:{flag}:{epoch}`, so the old tablet's token stops
  working) and it is marked `released: true`. A join on a released flag succeeds (new token, `released` false). Released
  flags are not in `flags_taken`.
- **S8 Results say what happened.** travel result: `toll` (silver paid at the bridge) when a toll was paid, `cart_left`
  (already there). card_result: `cancelled_by` (already there). Raid result per team: `lost: {silver: n, goods: {item:
  n}}` for robbed (zero values allowed).
- **S9 Throttles:** caravan-act 2400/min per run; caravan-read 2400/min per run (15 tablets tapping and polling at once).
- **S10 Code entry and gone pages.** `GET /caravan` (name `caravan.enter`): a small page (new blade
  `resources/views/caravan/enter.blade.php`, DaisyUI, `__()` strings) with "Type the code from the class screen", a
  4-letter input (uppercase, the race alphabet), Go -> `/caravan/{CODE}`. `GET /caravan/{code}` for an unknown, deleted
  or expired code: a friendly page (new blade `resources/views/caravan/gone.blade.php`: "This game has ended, or the code
  is wrong." + a link to the code page), still 404/410 and still counting misses for unknown codes.
- Tests for every rule above.

## Device (D)

- **D1 Toasts:** a successful act clears an error toast that is still up. The turn toast only for a team on the road. When
  the game has ended, the finished screen wins over the caught screen.
- **D2 Say what happened:** `cart_left` -> "Your ox-cart stays behind in Otrar. You need new animals for the mountains.";
  `toll` -> "You paid :count silver at the bridge."; card `cancelled_by: spare_axle` -> on the card "Your spare axle fixed
  it. It is used up now."; `cancelled_by: donkeys` (read the server for the exact value) -> "Your donkeys know the snow.
  Nothing happens."; raid robbed -> from `lost`: "Raiders took :silver silver and :goods goods." or "Raiders found
  nothing to take.".
- **D3 Gate and inn:** Leave disabled with the reason when the hearts it costs are >= health (same rule as S3). The inn's
  "hearts are full again" line only when health is full; otherwise "Your caravan was caught: it has :count hearts.
  Arrive in the next city to rest.". The road/gate "not enough provisions" warning stays `cost > provisions` (now the
  server's rule too).
- **D4 Select screen:** all 15 flags taken and this tablet has none -> "This game is full. Ask your teacher." A released flag
  shows as free.
- **D5 Ranking:** `rankTeams`/`places` in shared/format.js follow S4 exactly (board uses them too).
- **D6 Phone (390x844):** after a flag tap, scroll Ready into view; market/stable picture at most ~35vh on narrow screens so
  the rows show; route strip on narrow screens labels only Tana, Almaliq and your own stop; the toast sits below the
  HUD.
- **D7 Connection:** after 2 failed polls a small "Reconnecting..." pill (use the three-dot character "…" not "...")
  until a poll succeeds; act 429 -> "Too many taps at once. Wait a moment."; network error -> "No connection. Try again.".
- **D8** No land chip next to a stop name that equals the land's name ("Next stop: Steppe [Steppe]").
- **D9** Device podium: equal step heights for an equal place.
- **D10** Provisions icon: a sack that does not read as money (and silver stays the coins); the board will import the same
  icon from shared/icons.js, so export it.

## Board (B)

- **B1 End asks first:** End opens a small confirm "End the game for every team?" with Cancel and "End the game"
  (`data-action="end-confirm"`); Escape/Cancel closes it.
- **B2 No lost games:** closing the board (scene change, chapter jump, reload) never DELETEs; only "Skip the game" in the
  lobby does. Reopening gets the live run back from the server (S6) and renders its phase.
- **B3 Who is where:** a thin leader line from each token to its stop (so a token pushed aside by the crowd still points
  home); enough map padding that no token is clipped at the edge; token at least 34 px at 1280x720; tokens of a stop
  never sit on another stop's icon or label (Volga next to Saray).
- **B4 Who still has to move:** a small check badge on the token of each road team that has moved this turn
  (`moved_turn == turn`), and in the top bar "Waiting for :count teams" (road teams that have not moved).
- **B5 Standings:** "On the road" becomes the stop's name (e.g. "Volga").
- **B6 Toasts:** no identical lines twice; no "reached Almaliq" line when the same team's "finished" line is in the same
  batch.
- **B7 Podium fits 1280x720** (steps scale with the height).
- **B8 Let a team back in:** each standings row has a 32 px round key button (`data-action="release"`,
  `data-flag`, aria-label "Let this team join again on another tablet") -> PATCH release (S7) -> toast ":family can join
  again on a new tablet.".
- **B9 Lobby join line:** under the code, large (>= 28 px): "Or go to :url and type the code" with the host + `/caravan`
  (the enter page, S10).
- **B10** Provisions icon from shared/icons.js (D10), the same as the devices.

New user-facing strings: list them in your report (no lang/*.json edits).
