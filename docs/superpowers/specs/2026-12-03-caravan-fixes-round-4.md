# Caravan game: fix round 4 (fresh tester 4, 2026-12-03)

Round 3 (own pace, moving prices, news, the leg ahead, orders) works mechanically: a 12-tablet class played it through,
double taps hold, no free silver from trading. But the tester's strategy check says Bart's goal is not met yet: a team
that re-plans in every city does not beat one that does not (about 60 bot games). Why: 40 silver barely pays the trip,
the market only shows the next city (the money is in longer hauls), the same goods are cheap everywhere, and being
caught costs nothing (silver back to 10, free food). One blocker too. Evidence: scratchpad/tester4/ (shots/,
sim-results.jsonl, lock.mjs). Numbers stay draft.

## Server (S)

- **S41 Nobody is ever stuck (blocker).** Replaces the old `stranded` rule and the caught silver floor. A team in a city
  (not Almaliq) gets its family's money when it cannot pay the cheapest way on, even after selling the goods it carries
  at this city's prices: for each animal it could go with (its own, or one this stable sells today: news included),
  `switch cost + max(0, need - provisions) * provisions price here`, where `switch cost` = 0 for its own animal, else the
  buy price minus what the stable pays for its own; `need` = that animal's provisions for the leg at normal pace and full
  rations with the team's news (null = cannot go). The family sends exactly `min(those) - (silver + goods worth here)`
  when that is above 0. Event `family_money {flag, amount}`. Checked on arrival, after being caught, and after each of
  that team's city acts (as now). Repro of the lock: `node scratchpad/tester4/lock.mjs` (drought or camel sickness at
  Saraichuk, caught 4 times, never more than 8 food).
- **S42 Being caught costs something.** Caught: back to the last city, the largest stack loses one good, health 2.
  No more free provisions and no silver floor (`CAUGHT = ['health' => 2]`). S41 is the only safety net. (Kills both
  exploits: farming 10 silver by getting caught, and pumping a price with goods that get lost when caught.)
- **S43 The Tana rush is not a tapping race.** `MARKET_STEP` scales with the class: `max(3, ceil(1.5 * teams))` units per
  silver (12 teams: 18 units per silver; Tana's linen no longer hits its cap within 5 seconds).
- **S44 Every city has its own bargain** (new base prices; provisions and animals unchanged; sell = buy - 1, goods +1 at
  Urgench):

  | city | linen | cloth | furs | its bargain |
  |---|---|---|---|---|
  | Tana | 3 | 6 | 4 | furs |
  | Astrakhan | 5 | 4 | 7 | cloth |
  | Saray | 4 | 7 | 8 | linen |
  | Saraichuk | 7 | 6 | 6 | furs |
  | Urgench | 6 | 9 | 10 | linen |
  | Otrar | 9 | 6 | 9 | cloth |
  | Almaliq | 8 | 12 | 13 | (sells) |

  Each leg now has a good that pays to carry on, and it changes from city to city, so a team sells what it carries and
  buys the new bargain. Start silver 60 (was 40), so there is money to trade after food and animals.
- **S45 End scores where the team stands.** The teacher's End: silver + goods at the prices of the city the team is in
  (on the road: its last city), without moving them; not Almaliq's prices. (A team that bought furs at Tana and never
  left scored 75.)
- **S46 Refusals are not errors.** `CaravanRefused` is a normal answer (422), not an incident: it must not be reported to
  the log (1429 stack traces, 30 MB in one test session; on SiteGround that fills the disk). Use the exception's own
  `report()` returning false or `dontReport` in `bootstrap/app.php`; a test proves a refusal writes nothing to the log.
- **S47 The best place to sell.** Per team `prices.best = {linen: {city: stopIndex, sell: n}, cloth: ..., furs: ...}`:
  the highest current sell price among the cities after the team's stop (its `demand` bonus where it applies). Keep
  `prices.next`.
- Tests for every rule; update the design spec and the API contract.

## Device (D)

- **D41 Market:** replace "In :city: :price" and the red/green difference with one line per good: "Best price ahead:
  :city, :price" (from `prices.best`), plus a green "+:count each" only when that beats buying here. No red numbers (a red
  "-3" on goods a team holds read as "you lose 3").
- **D42 Gate:** when the leg needs more provisions than the team carries, Leave opens a confirm (a DaisyUI modal): "Not
  enough provisions for this road. Leave anyway?" with "Buy provisions" (to the market) and "Leave anyway". Most catches
  came from leaving short with only a red line as warning.
- **D43 Phone (390 px):** the toast sits at the bottom of the screen, never over the city name; the HUD fits on one row;
  a sticky HUD never covers a screen's title.
- **D44 Simpler news texts** (a 12-year-old reads them): drought "Each stop to the next city costs 1 more provision.",
  good grass "Each stop to the next city costs 1 less provision.", glut ":item costs 2 less here.", tax "Leaving costs
  1 silver for every good you carry.", camel sickness "No camels for sale here.". List the changed keys.

## Not in this round

- Saraichuk and the other cities show Tana's square picture: needs city art (History Lines), a separate job.
- A buy double tap buys two: one unit per tap is the market's design.
