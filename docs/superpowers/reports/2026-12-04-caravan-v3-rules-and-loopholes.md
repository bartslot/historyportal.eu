# Caravan v3: rules engine, bots and the loophole hunt (2026-12-04)

Plan: `docs/superpowers/plans/2026-12-04-caravan-v3-rules-and-bots.md` (part 1, bots first, no screens).
Spec: `docs/superpowers/specs/2026-12-04-caravan-v3-tables-turns-routes-design.md`.
Branch `feat/caravan-v3`, 08d96497b (plan) to 9dd1a4288. Not merged, not deployed: nothing here is live.

## What was built

- `App\Services\Caravan\V3`: the board data (`CaravanBoard`), the pure rules engine (`CaravanRules` with
  `Concerns\LaysAndTravels` and `Concerns\Trades`). State arrays in, copies out, the die injected.
- `V3\Sim`: a seeded simulator, three bot strategies (greedy, amulet, loner), a random fuzzer, invariants and a
  card ledger that recounts every card from the event log.
- `php artisan caravan:simulate --games=40 --seed=1 --bots=greedy,amulet,loner,greedy`.
- 86 caravan tests, 980 assertions, all green. v2 (live) untouched.

Each task had a fresh Sonnet builder; every batch was diffed line by line against the plan. One quality review
after the rules tasks, then a separate fresh tester who only tried to break it.

## Fixed after review and the hunt

- **Confirm names the answer it confirms** (0ee8c57ea). Before: a team could accept, the proposer confirm, and in
  between the responder switch to a counter, so the proposer confirmed a deal it never saw. Now every answer has
  an id and `confirm` refuses `stale_offer` on a mismatch.
- **Reset keeps the epoch** (0ee8c57ea), so a released tablet stays released after "same match again".
  Live v2 has the same edge case; not patched there, v3 replaces v2 in part 2.
- **Reset keeps turn and offer ids counting** (9dd1a4288), so a stale tap from before the reset matches nothing.

## Loophole hunt: no holes

740 bot games, up to 5 teams, 2 random fuzzers per table: 0 broken rules, the ledger balanced every time. The
tester could not make cards appear, vanish, or move between two teams off turn.

Held (tried and refused correctly): buying twice, wrong market rate, wrong Amulet price, the Amulet or an unknown
kind as a trade card, negative and fractional counts, trading or confirming out of turn, answering your own offer,
old offer ids, confirming after a decline or after the cards left the hand, boats in the wrong phase or on a line
that does not exist, a second lay, wrong land, a guard laid as an animal, moving after Done, a sixth team, joining
after the end, old turn numbers from the teacher's Next, everything after the end, garbage input. Raids at 0 and
1 card and three 6s in one turn behaved. An idle table finishes on the clock.

## Design calls (as specified, but worth a decision)

1. **The Amulet snowballs.** Nothing takes it away except a purchase or the draw, and the holder goes first in
   every later round. One amulet bot against three greedy bots wins 70% (fair: 25%). Proposed fix to test with
   the bots: the holder starts the next round, then the Amulet goes back into the stack for that round's draw.
   This also settles a spec ambiguity: today the starter is picked before the draw, so a team that draws the
   Amulet starts travel but not trade and lay.
2. **Laying needs no card**, so a team can block a road with an animal it does not own. With Caffa's single road
   and single boat, a team in Caffa can be locked out of a round (4 of 48 team-rounds in 40 games, without anyone
   griefing on purpose). Options: lay needs one card of that animal in hand (not spent), or no dead ends on the map.
3. **Friends can pool hands**: unlimited trades per turn, any ratio (6 cards for 1). Catan allows it too.
4. Smaller: the raider track carries over between rounds; a boat runs even when the road beside it is taken; a team
   may ride back and forth on one road for a card and a die each time; the far-east markets give 2 for 1 by design.

## Balance on today's map (provisional)

40 games, bots greedy, amulet, loner, greedy:

- 3.5 to 8.3 simulated minutes per game (spec: 16 to 20). The bots' think times are a guess; humans are slower.
- About 5 seals out of 14 for the winner. The far east is reached in 0% of games; Caffa in 100%.
- Trades between teams: 0.0 per game. The cause is the bot (it only offers when it needs a guard, and only accepts
  the exact kind it needs), not a rule: a scripted offer, counter and confirm swaps the right cards.

The map is being redrawn (Bart: "The real map is not particularly fun"), so the balance runs wait for the new
board. The map is data in `CaravanBoard`; swapping it touches that file and town names in a few tests.

## Next

- Bart: map direction, the Amulet fix, the lay rule.
- New board in `CaravanBoard`, then the balance mixes (plan Task 10) and a balance report.
- Then part 2 (server: tables, HTTP, v3 replaces v2), part 3 (laptop screen, board art), part 4 (class screen).
