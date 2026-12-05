# Caravan game: fix round 2 (second fresh tester, 2026-12-02)

Round 1 holds: 15 of 17 checks pass against the live app. Evidence and scripts:
/private/tmp/claude-501/-Users-bartslot-BartsAutomation-BartsDev-apps-historyportal-eu/d37835db-f3db-40d8-ba1d-ce7cff75621a/scratchpad/tester2/
(screenshots in `shots/`). The design spec and API contract still hold except where this file changes them (server
agent updates both).

## Server (S)

- **S11 Nobody stranded in a city.** A team in a city with no animals that cannot afford the cheapest animal sold
  there, even after selling everything it carries here (provisions at the sell-back price, goods at this city's sell
  price), gets the shortfall from home: silver goes up by exactly what it is missing. Event `family_money`
  `{flag, amount}`. Checked on arriving in a city (Otrar after the ox-cart stays behind) and after each of that team's
  city acts. `sell_transport` is refused (`not_here`) in a city that sells no animals, so this cannot be gamed into a
  city without a stable. Repro: tester2 `shots/t3-V-otrar-gate-stuck.png`.
- **S12 The class moves together.** The turn advances by itself only when every unfinished team, on the road AND in
  a city, has moved this turn (`moved_turn == turn`; travel counts, arriving counts, leaving does not). A team in a
  city holds the turn until it leaves and travels, or the teacher presses Next turn. Repro: one team out of Tana
  tapped Travel 4 times and went 4 stops while the others shopped.
- **S13 One move per turn, even on a double tap.** `travel` and teacher `next_turn` accept an optional `turn`; when it
  is given and differs from the run's turn, refuse with `stale_turn` "Wait for the next turn." and change nothing.
- **S14 A stop always costs at least 1 provision**, after pace and rations. Fast pace + half rations on a land that
  suits the animal cost 0 at every stop (Tana to Almaliq on 1 provision).
- **S15 Right message for a team already home:** any act by a team that reached Almaliq while the game still runs:
  `arrived` "Your caravan has reached Almaliq." (not `finished`).
- Tests for every rule.

## Device (D)

- **D11 Sell provisions:** the market's provisions row gets a Sell control (`data-sell="provisions"`, max(1, price - 1),
  the same plus/minus pattern as the goods), and the provisions row comes FIRST in the market list so phones see it
  without scrolling. Blocker: without it a team that bought only food is stuck (`shots/t2-phone-market-top.png`).
- **D12** Event `family_money` for my team: "Your family sent :count silver. Buy animals at the stable."
- **D13** Travel sends `turn` (the turn shown when tapped). A `stale_turn` refusal is silent: no shake, no toast, just a
  refresh. The Travel button disables right after the tap until the state shows the move.
- **D14 Release is final for the old tablet:** when a poll shows my saved team `released: true` (or my token is
  refused with 403), show "Your teacher moved your team to another tablet." and remember the flag per code in
  storage; on this tablet's select screen that flag stays locked with the line "This team plays on another tablet
  now." Other free flags stay pickable.
- **D15** Raid loss wording with plural forms: "Raiders took :silver silver and :count good.|Raiders took :silver silver
  and :count goods." (tn on the goods count).
- **D16** On the square and the gate, when this team has not moved this turn and every other unfinished team has:
  "The other teams are waiting for you. Leave when you are ready."

## Board (B)

- **B11 Code during play:** the top bar shows the game code as a chip; tapping it opens a modal with the QR, the code
  and the "Or go to :url and type the code" line; Escape and a Close button close it. A late group or a released
  team's new tablet must be able to join without ending the game.
- **B12** Next turn sends `turn` and is disabled while its request is in flight; `stale_turn` is ignored silently.
  (Two taps 350 ms apart gave two turns.)
- **B13** "Waiting for :count teams" and the check badges follow S12: every unfinished team counts, city teams too;
  a check on every token whose team moved this turn.
- **B14** A token always sits nearer its own stop than any other stop: Astrakhan and Volga tokens were pushed next
  to Saray (`shots/t4-board-spread-720-zoom.png`).
- **B15** The top bar gets "Continue the lesson" while the game runs (the game keeps going, the scene resumes it
  when the teacher comes back): the player's controls sit under the board, so End was the only way out.
- Playwright spec: with S12, a caught team holds the turn until it leaves; wait at most 5 s for the turn to advance
  before pressing Next turn.

New user-facing strings: list them in your report (no lang/*.json edits).
