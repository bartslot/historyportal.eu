# Caravan game: a Kahoot-style class screen and team names (2026-12-03)

Bart, playing his first live game on prod (lesson KRZVIA, code A2FD) with 4 bots: "My laptop is the screen connected
to the screen in the front. It shows what each player is choosing. Let me show the players active. Make use of a
Kahoot like screen." and "they should make their name". Mockup shown in the session: lobby tiles that pop in, then one
live card per team, ranked, with where it is and what it just did.

The class screen today: lobby = QR + code + all fifteen flags (lit when taken); playing = the route map + a scoreboard
of rows (flag, family, place, silver, hearts, provisions, key). It cannot say what a team is doing: the server knows
status/stop/card, not which screen a tablet is on, and keeps no "last action".

## Server (S)

- **S61 Team names.** `join` takes an optional `name`. Clean it: trim, strip control and zero-width characters,
  collapse whitespace, at most 16 characters (mb). Empty after cleaning = no name (the family's label is shown).
  Unique per game, case-insensitive (refusal `name_taken`, "Another team already has that name."). A team let in
  again with its key keeps its name. Stored as `team.name` (null = none).
- **S62 Teacher resets a name.** `PATCH /caravans/{code}` action `reset_name {flag}` sets `team.name` to null (the
  teacher's answer to a rude name). Any phase but finished.
- **S63 Which screen a team is on.** *Dropped by the owner while it was built: the city screens are to be
  simplified first. A team in a city shows "In {city}" (or "Caught, back in {city}" right after a catch).* Device action `look {screen}`, screen in square | market | stable | inn | gate |
  orders. Stored as `team.screen`; only in a city (on the road or finished it is a 200 no-op). Arriving in a city
  (caught included) sets `square`. It bumps the version like any act (the board must see it). Not a move: no stale
  checks, no family money, no events.
- **S64** *Dropped by the owner while it was built: the caravan rules are to be replaced by a new game on the
  same platform, so only what carries over stays (names, reset name, name step, lobby, cards, names on the board).*
  `team.last = {action, item, count, at}` after: buy, sell, buy_transport,
  sell_transport, hire, take_order, drop_order, deliver (also the automatic delivery on arrival), choose (with the
  card's result), caught, arrived, family_money. The same action + item again in the same city adds to `count`
  ("bought 3 linen"), anything else replaces it. `item` is the good, animal kind, inn item or order id.
- Old running games have no `name`: every reader defaults it to null.
- Tests for every rule (unit + the API feature test); update the API contract doc.

## Device (D)

- **D61 Name your team.** After Ready on the flag select: "Name your team" with one text input (maxlength 16,
  placeholder the family's label, autocomplete off) and "Go" (44 px). Go with an empty field joins without a name.
  `name_taken` shows its message under the field and keeps the flag. The lobby screen and the HUD show the name, the
  family under it in small.
- **D62** *Dropped with S63.* Send `look` when the tablet's screen changes in a city (not on re-renders, not twice for the same screen).
  A failed `look` is ignored silently (it is cosmetic).
- Hooks: `[data-team-name]` (the input), `[data-action="name-go"]`, `[data-name-error]`.

## Board (B)

- **B61 Lobby, Kahoot style.** Top bar: "Join at historyportal.eu/caravan", the code very large, the QR beside it.
  Below: only the teams that joined, as tiles (flag + name, family small), each popping in (scale 0.6 to 1, about
  200 ms, motion skipped under prefers-reduced-motion). The count ("5 teams"), Skip the game, Start. Tapping a tile
  offers "Reset name" (S62). Hooks: `[data-tile="{flag}"]`, `[data-action="reset-name"]`.
- **B62 Playing: team cards.** The route map stays as the top band (shorter: it shows where everyone is). The
  scoreboard rows become cards in ranking order (the existing order and its keep-and-move-with-a-slide logic): rank,
  flag, name (largest), family (small), a status line with an icon, silver, hearts, and the key
  (let in again) as now. Fifteen cards fit a 16:9 screen (5 x 3) and read from the back of the class at 720 and 1080.
  Hooks: `[data-card="{flag}"]`, `[data-card-status]`.
  - Status line: finished "Home in Almaliq"; a card "{card title}: choosing"; road "Road to {city}, {n} of {m}";
    city "In {city}" (the `screen` variants were dropped with S63, "Caught, back in {city}" with S64); a team
    without a tablet (released) "Waiting for a tablet".
  - *Dropped with S64.* Last-action line: "bought 3 linen", "sold 2 furs", "bought horses", "sold the ox-cart", "hired an interpreter",
    "packed a spare axle", "took an order", "dropped an order", "delivered 3 furs (+40)", "chose A" plus the card's
    result in a few words, "was caught", "reached Almaliq", "family sent 5 silver". Coloured by mood (gain success,
    loss error, card warning), fading to muted after 15 s.
- **B63** The team's name everywhere a family name stands on the board today: tokens' labels, toasts ("The :team
  team delivered ..."), podium. The family stays as the second line where there is room.
- Every new string in English plus nl/de/fr/es/it (JsTranslations::caravan + lang/*.json, `php artisan lang:audit`);
  no "—" and no emoji in UI text; controls 32 or 44 px; DaisyUI classes and theme tokens, no raw Tailwind colours.

## Not in this round

- A name filter for rude words: the teacher's Reset name covers it.
- A map/cards toggle: the shorter map band keeps the positions on screen.
