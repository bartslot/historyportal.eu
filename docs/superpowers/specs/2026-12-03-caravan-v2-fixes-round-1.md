# Caravan v2: fix round 1 (tester 5, 2026-12-03)

Tester 5 played v2 with HTTP bots (4, 8, 15 teams), browsers at 1920x1080, 1280x720, 390x844 and 768x1024, and 1000
simulated games per class size. The rules match the spec and every suite is green. Two blockers, then readability.
Evidence: scratchpad/tester5/. Still KISS: no new rules except the tie-break.

## Blockers

- **F1 Next skips a phase.** A Next tapped as the countdown hits 0 (or while the board's state is up to 1.5 s old)
  lands on the phase the clock already started: round 3 travel was skipped in a live 15-team game. The board sends
  `from: "{round}:{phase}"` with Next; the server applies Next only when `from` matches the state after the clock tick,
  else answers 200 with the state unchanged. Three Nexts at once give one advance.
- **F2 The lay screen says where you are.** Top line "You are in {city}." Then "Roads from {city}" (those roads first,
  highlighted), then "Other roads". A child laid on the first free row, far from its own city.

## Should fix

- **F3 Board map readable at 1280x720 and 1920x1080.** The map gets more of the screen (team cards more compact:
  15 cards still fit), crops to the route, city labels at least 24 px, and no label or animal badge overlaps another
  label, badge or city icon (today 9 overlaps at 720; Bukhara's label under Samarkand; the three short roads around
  Tana, Saray and Astrakhan unreadable). Cities stay at their real coordinates; allowed: a label side per city and a
  badge offset per road in `CaravanBoard`.
- **F4 No board toast.** It covered the map 75% of travel time. Seals show on the team cards (the count), nothing over
  the map.
- **F5 Tie-break.** Equal seals: the team that reached that number first ranks higher (the server's event order).
  Only a true tie (never both reached it) shares a place. The podium shows "seals" after the number.
- **F6 Last round text.** Round 3 travel with no move left: "No moves left. The game ends after this round." (not
  "Wait for the next round").
- **F7 Join limit.** `caravan-join` 60/min per IP gave 429 on a second game from one school address: 300/min per IP.
- **F8 Steady rows on the phone.** Lay rows keep one height: a long team name is cut with an ellipsis, no wrapping, so
  rows never move under a tap.

## Small, also in this round

- **F9 Three lines of rules** on the tablet lobby and the board lobby: "Lay an animal on a road from your city.",
  "In Travel, pay 1 card of that animal to go along that road.", "Every new city gives a seal."
- **F10 Shorter waits.** `PHASE_SECONDS`: lay 45, travel 60 (teams sat idle 46-57 s of 90 in travel and finished laying
  30-50 s early).
- **F11** A travel row to a city the team has no seal for shows "New seal".
- **F12 Dutch:** End button "Stoppen"; "Wacht tot het reizen begint"; use "je leerkracht" everywhere (not "je leraar").
- **F13** The name buttons on the board's team cards are 42 px at 720: 44 px.

## Open for Bart after he plays (not built)

- Small classes do little: 4 teams fill 4 of 12 roads (about 1 move per round). Option: 2 animals per team at 6 teams
  or fewer.
- Large classes: 3 of 15 teams cannot lay each round (the slowest readers). Option: a hand of 4 cards at 12+ teams.
