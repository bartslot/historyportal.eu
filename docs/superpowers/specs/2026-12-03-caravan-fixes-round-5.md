# Caravan game: fix round 5 (tester 4 re-test, 2026-12-03)

Round 4 meets Bart's goal: a team that re-plans in every city ends with about 2.4 times the silver of a team with one
plan (66-70 against 28, mean), still 57 against 24 when the whole class re-plans; orders on top reach 102. Nobody gets
stuck by drought or camel sickness, refusals no longer fill the log, the phone layout holds. Left: one blocker, one
misleading screen line, two small leaks. Evidence: scratchpad/tester4/ (lock2.mjs, shots/r4-*).

## Server (S)

- **S51 The family pays for the team's own animal (blocker).** S41 priced the cheapest way on including a switch of
  animal (ox-cart 2, the stable pays 3 for horses: "-1"), so a team that keeps its horses got 1 silver, still could not
  feed them, was caught, and looped (746 catches; repro `STUB=3 node scratchpad/tester4/lock2.mjs`). Now: a team whose
  own animal can go on gets exactly what it lacks for that animal's provisions (normal pace, full rations, its news);
  only a team without animals, or whose animal cannot go on (the ox-cart before the mountains), gets the cheapest animal
  here plus its provisions.
- **S52 When the family pays.** On arriving in a city (being caught included), and after a city act only while the
  team has no animals (it sold them and cannot leave). Not after buying goods or taking an order: that let a broke team
  pump a price for free (buy a good, the family adds the spread, leave short, get caught, the good is lost, the family
  refills) and have its order deposits paid.
- **S53** Event `family_money` gets `for: 'provisions' | 'animals'`.
- **S54** Drop `prices.best` (the tablet no longer shows it); keep `prices.next`.

## Device (D)

- **D51 The market points at the next city again.** "Best price ahead" sent teams to Almaliq with their goods, so a
  team that followed the screen played the one plan (35 against 70 for a team that looks one city ahead; selling and
  rebuying in every city earns 17 per bag slot, holding Tana's furs 8). One line per good: "In :city: :price" from
  `prices.next`, plus the green "+:count each" when that beats buying here; no red numbers. One line on a 390 px phone.
- **D52** The family toast by `for`: provisions "Your family sent :count silver. Buy provisions for the road.",
  animals keeps "Your family sent :count silver. Buy animals at the stable.".
- **D53** News text for `demand`: "In :city they pay 3 more for :item." (was ":item sells for 3 more in the next city
  (:city).", which read "Furs sells").

## Open for Bart (not built)

- A late team pays heavily: early teams buy up the bargains and push prices down ahead (a late bargain team ended on 10
  twice). Prices could drift back to base over time. Taste call.
