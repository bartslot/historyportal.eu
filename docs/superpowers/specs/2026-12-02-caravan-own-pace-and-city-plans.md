# Caravan game: own pace, and a new plan in every city (round 3, Bart 2026-12-02)

Bart, after the bot playtests: "we don't want to wait for the whole round. Kids can go on their own pace." and "that is
not enough strategy. I believe the kids need to re strategize every city." He picked all four city levers: prices that
move, the leg ahead at the gate, city news, orders to deliver.

This file changes the design spec and the API contract (`2026-12-02-caravan-game-design.md`,
`2026-12-02-caravan-api-contract.md`); the server builder updates both. Numbers marked draft are first guesses.

## 1. Own pace (no turns)

- There are no turns. A team on the road taps Travel whenever it is ready and moves one stop per tap. Nobody waits for
  anybody; the teacher has no Next turn.
- Server: remove `turn` from the game and the state, the `next_turn` teacher action (the form request no longer accepts
  it), the team's `moved_turn`, the automatic next turn in `afterward()`, and the refusals `not_your_turn` and
  `stale_turn`.
- One stop per tap, even on a double tap: `travel` takes an optional `from` (int, the stop the device showed). When it
  is given and differs from the team's stop: refusal `stale_move` "That move already happened." (422, nothing changes;
  the device stays silent and refreshes).
- Events get an `id` (the game keeps `event_seq`, +1 per event) in place of `turn`; devices tell events apart by `id`.
- The team log starts each line with the stop index in place of the turn.

## 2. Prices that move (draft numbers)

- The game keeps `market`: per city, per good (linen, cloth, furs), the units bought minus the units sold there by all
  teams. Provisions, animals and the village stalls never move.
- A good's buy price in a city: `base + drift`, kept between `max(1, ceil(base / 2))` and `base * 2`, where
  `drift = sign(net) * intdiv(|net|, 3)`: every 3 units the class buys raise the price by 1 silver; every 3 it sells lower
  it by 1 (`MARKET_STEP = 3`).
- Sell price: `max(1, buy - 1)`, goods +1 at Urgench (as now), from the moving price.
- Almaliq: arriving sells everything one unit at a time at the moving price, each unit moving it (the first family home
  gets the best prices). The teacher's End scores what a team carries at the current prices without moving them.
- `worth()`, the family's money (stranded) and the score use the current prices.

## 3. City news (draft deck)

- A team draws one piece of news in every city it arrives in, except Almaliq, and Tana's news when the game starts (or
  when it joins a running game). The die is the injected roller; never the same news twice in a row; a news that cannot
  happen in that city is drawn again.
- `team.news = {id, city: stopIndex, item?: good}`, replaced at the next city. A `demand` news becomes `team.bonus =
  {city: nextCityIndex, item, amount: 3}` on arriving in the next city, cleared when the team leaves that city.

| id | title (device) | effect |
|---|---|---|
| `drought` | Dry wells on the road ahead. | Each stop up to the next city costs 1 provision more. |
| `green_grass` | Good grass on the road ahead. | Each stop up to the next city costs 1 provision less (never under 1). |
| `horse_fair` | A horse fair in town. | Animals cost half here (rounded up). |
| `glut` | Too much :item in town. | :item costs 2 less here, to buy and to sell (never under 1). |
| `demand` | Merchants in :city want :item. | :item sells for 3 more in the next city (:city). |
| `tax` | The khan's tax collectors are at the gate. | Leaving this city costs 1 silver per good you carry (what you have). |
| `camel_sickness` | Sickness among the camels. | No camels for sale here (only where camels are sold). |

`glut` and `demand` draw their good with the die over linen, cloth, furs.

## 4. The leg ahead

Every unfinished team gets `leg` in the state: from its stop to the next city.
`leg = {to: cityStopIndex, stops: [stopIndex, ...], toll: n, need: {oxcart: n|null, horses: n|null, camels: n|null,
donkeys: n|null}}`: the provisions each kind of animal would use on those stops with this team's pace, rations and news
(the same cost function travel uses; null where that animal cannot go, the mountains for the ox-cart). On the road it
covers the stops still ahead. The device never recomputes it.

## 5. Orders to deliver (draft list)

- Every city except Almaliq offers two orders, the same for every team, not exclusive. A team holds at most 2.
- `take_order {order}` in the order's city: pays a deposit of 5 silver. Refusals: `not_here`, `orders_full` "You already
  carry two orders.", `no_silver`; a double tap on an order already held changes nothing.
- `drop_order {order}` in any city: the order goes, the deposit is lost.
- Arriving in the order's destination with enough of the good: delivered at once (before Almaliq sells the rest): the
  goods go, reward + deposit come back. Result `delivered: [{order, reward}]`, event `delivered {flag, order, stop,
  reward}`.
- Short of goods on arrival: the order waits while the team is in that city; `deliver {order}` there (refused
  `no_goods` while short) delivers it. Leaving that city with it undelivered loses it (result `orders_lost: [order]`).
- `team.orders = [{id, from, to, item, qty, reward, deposit}]`; the list of offers is in the board config as
  `orders` (ids below).

| id | from | bring | to | reward |
|---|---|---|---|---|
| `tana_linen` | Tana | 3 linen | Urgench | 30 |
| `tana_furs` | Tana | 2 furs | Saray | 18 |
| `astrakhan_cloth` | Astrakhan | 2 cloth | Saraichuk | 16 |
| `astrakhan_furs` | Astrakhan | 3 furs | Otrar | 36 |
| `saray_cloth` | Saray | 3 cloth | Urgench | 30 |
| `saray_linen` | Saray | 2 linen | Otrar | 18 |
| `saraichuk_furs` | Saraichuk | 3 furs | Urgench | 40 |
| `saraichuk_linen` | Saraichuk | 4 linen | Almaliq | 36 |
| `urgench_cloth` | Urgench | 3 cloth | Otrar | 30 |
| `urgench_furs` | Urgench | 2 furs | Almaliq | 30 |
| `otrar_cloth` | Otrar | 3 cloth | Almaliq | 42 |
| `otrar_linen` | Otrar | 2 linen | Almaliq | 16 |

## 6. Prices in the state

The device stops working prices out of the config. Per team in the state:
- `prices.here`: `{item: {buy: n|null, sell: n|null}}` for provisions, linen, cloth, furs, and the four animals (animal
  `sell` = what the stable pays, half its base price) where the team stands: its city (moving prices, its news, its
  bonus), or a village stall on the road (provisions buy 2, goods sell 3); null elsewhere on the road.
- `prices.next`: `{city: stopIndex, sell: {linen, cloth, furs}}`: what goods fetch in the next city right now, with this
  team's `demand`; null for a finished team.

## Device (tablet)

- **Own pace:** the turn badge leaves the HUD; the "other teams are waiting for you" line and "Wait for the next turn"
  go. Travel sends `from: team.stop`, is disabled while its request runs and comes back when the state shows the move;
  `stale_move` is silent.
- **Market:** prices from `team.prices.here`. A price that changed since the last poll shows a small up or down arrow
  for a few seconds. Each good's row also shows "In :city: :price" (from `prices.next`) and the difference per unit
  against buying here ("+3" / "-1"), so a team sees the trade.
- **News:** the square shows this city's news as a card under the picture: round icon, the title, one line of effect.
  On arrival it also shows once as the toast. Texts in `resources/js/caravan/shared/news.js` (like `cards.js`), through
  `t()` with `:item` and `:city`.
- **Gate, "The road to :city":** the leg's stops as a strip of land icons with names, the toll, which stops are
  shelters; the four animals with the provisions each needs for the leg (the team's own highlighted, "Cannot go" for
  null); then "You carry :have provisions. With :animals this road needs :need." in the error colour when short. It
  follows the dials (the state's `leg` is recomputed after `set_dials`).
- **Orders:** a new hotspot `orders` on the square of every city except Almaliq, screen `[data-screen="orders"]`: this
  city's two offers (good icon, qty, destination, reward, deposit, `[data-order-take="{id}"]`), the team's own orders
  (`[data-order-drop="{id}"]`, and `[data-order-deliver="{id}"]` in the destination). The road screen and the square
  show held orders as small chips ("3 linen to Urgench"). The gate warns when leaving loses an order. Toasts: delivered
  ("Order delivered: :count silver."), lost ("Your order for :count :item is lost.").
- Follow the existing device patterns (ui.js, round icons, 32 or 44 px controls, DaisyUI, no "—" and no emoji in the
  interface, text at least 12 px). New icons (news, orders) are Heroicons outline paths in `shared/icons.js`.

## Board (class screen)

- No turn counter, no "Waiting for :count teams", no check badges on tokens, no Next turn. The top bar keeps the code
  chip, Continue the lesson, Raid and End.
- Toast for `delivered` events: "The :family family delivered :count :item to :city."
- Playwright (`tests/playwright/caravan-multiplayer.spec.ts`): no Next turn; teams travel at their own pace; one tablet
  takes `tana_linen` at Tana; after one team buys 3 linen at Tana another tablet sees Tana's linen price 1 higher.

## Tests

Unit tests for every rule above (moving prices up and down and their caps, Almaliq's moving sale, each news effect and
the no-repeat draw, the leg's need per animal with dials and news, every order path: take, full, drop, delivered on
arrival, delivered by `deliver`, lost on leaving, delivered before Almaliq sells), `stale_move`, and feature tests for
the new actions and the state fields.
