# Caravan v2.1: raiders, guards and trade (2026-12-04)

**Superseded** the same day by `2026-12-04-caravan-v3-tables-turns-routes-design.md` (tables, turns, routes). Never built.

Bart, 2026-12-04, on top of v2 (`2026-12-03-silk-road-routes-game-design.md`, live as e69f9d802):

- "I want what happens during the trip a roll of the dice"
- "raiders are coming closer, everytime you hit a 6 like catan" / "if you hit 3 6's the raiders come"
- "if you don't have a guard or quick transport you will lose more"
- "You get cards from the stack. Some will get more guard cards, some less. You can trade with your partners. If
  you receive too many guards you can trade them with others. You can also trade animals with other players or
  with the village. You can only trade with other players who are in the same village."

Agreed in chat: guards come in the deal; trade is a plain Give between teams (the kids agree a swap out loud) plus a
fixed 2-for-1 swap with the village; no silver. Still KISS: every number below is a draft constant in
`CaravanBoard`, tuned by the tester.

## The rules in five lines

1. Each round every team gets **6 cards** from the stack: camels, horses, donkeys and **guards**, at random.
2. **Trade** (during Lay and Travel): give a card to a team in your city, or swap 2 cards for 1 of your choice with
   the city.
3. **Every journey** (one road, city to city) **rolls the die**. 1 to 5: a safe trip. **6: the raiders come one step
   closer** (a track of 3 on the class screen).
4. **The third 6: the raiders come**, to every team at once. A guard card keeps you safe (that guard is spent).
   Without one: horses in hand lose 2 cards, otherwise 4 (or all you have). Then the track starts again.
5. Unchanged from v2: lay one animal per round, pay one card of the road's animal to travel, a seal per new city,
   3 rounds, most seals wins, unused cards (guards too) are gone at the end of a round.

## Server (S)

- **S1 Constants.** `CARDS = ['camels', 'horses', 'donkeys', 'guards']` (the deal), `ANIMALS` stays the three
  animals (laying and paying), `HAND = 6` (was 5: a guard is not a journey), `RAIDER_STEPS = 3`,
  `RAID_LOSS = 4`, `RAID_LOSS_HORSES = 2`, `VILLAGE_SWAP = 2` (cards given for one). The board config sent to the
  page carries `cards` and these numbers.
- **S2 State.** Game: `raiders` (0..2, the 6s so far). Team: `hand` gains `guards`. Old games without `raiders`
  get 0 on read; a hand without `guards` reads as 0.
- **S3 Deal.** `deal()` draws `HAND` cards from `CARDS`, each kind equally likely (the injected `$roll`).
- **S4 The die.** `move` (unchanged checks and payment) then rolls `($this->roll)(6)`. The result returns
  `{seal, roll}` and logs an event `roll {flag, value}`. A 6 adds 1 to `raiders` and logs `raiders {step}`.
- **S5 The raid.** When `raiders` reaches `RAIDER_STEPS`, inside the same locked write: for every team, a guard
  card in hand: spend one guard, lose nothing; else horses in hand: lose `RAID_LOSS_HORSES` cards; else lose
  `RAID_LOSS`. Lost cards are picked at random from the hand (`$roll`), never more than the team holds.
  `raiders` goes back to 0. One event `raid {by: flag, losses: {flag: n}, guarded: [flag, ...]}`.
- **S6 Give.** Device action `give {to, card}` in lay or travel: one card from this team's hand to team `to`.
  Refusals (409): `wrong_phase`, `no_team` (no such team), `self`, `not_here` (not in the same city),
  `bad_card`, `no_card`. Event `give {from, to, card}` (the board does not show it; the receiving tablet does).
- **S7 Village swap.** Device action `swap {give: [card, card], take}` in lay or travel: the two cards (any
  kinds, may be the same) leave the hand, one `take` card of any kind joins it. Refusals: `wrong_phase`,
  `bad_card`, `no_card`.
- `ActCaravanRequest::ACTIONS` gains `give` and `swap` with their fields; the rate limit is the existing act limit.

## Tablet (D)

- **D1 Hand.** The top bar's hand shows four counters: camel, horse, donkey, guard (a shield icon), each with
  `[data-hand]`.
- **D2 Trade button.** On the lay and travel screens, a 44 px "Trade" button opens one sheet with two parts:
  - "Give to a team in {city}": the teams in this city (flag + name), then the card to give (only kinds the
    team holds). One tap gives; "You gave {team} 1 horse." No team here: "No other team is in {city}."
  - "Swap with {city}: 2 cards for 1": tap two of your cards, then the card you want. Hooks `[data-trade]`,
    `[data-give-to]`, `[data-give-card]`, `[data-swap-give]`, `[data-swap-take]`.
- **D3 The roll.** After Go, a small 2D die (CSS, no 3D: 15 tablets on school wifi) tumbles for about a second
  and lands on the server's number. 1-5: "Safe trip." 6: "A 6! The raiders come closer." Reduced motion: the
  number at once. `[data-roll]`.
- **D4 Raid.** When a raid event arrives: "The raiders came!" then "Your guard kept you safe." /
  "Your horses outran them: you lost 2 cards." / "You lost 4 cards." (or the real number), in the existing
  single toast.
- **D5 Gift.** A card given to this team: "{team} gave you 1 donkey." (toast).
- **D6 Rules lines** (lobby, tablet and board): add "Every journey rolls the die: at the third 6 the raiders
  come. A guard keeps you safe." and "Trade with teams in your city, or swap 2 cards for 1 with the city."

## Class screen (B)

- **B1 Raider track** in the header beside the round: three steps and a raider icon that moves one step on each
  6 (`[data-raiders]`). Rolls of 1-5 are not shown (the board stays calm).
- **B2 The raid moment.** On a raid, the track flashes and the header line reads "The raiders came!" for
  4 seconds, nothing over the map (v2 F4). Team cards show the loss for those 4 seconds: a shield for a guarded
  team, "-2" or "-4" for the others.

## Text and checks

- New strings in English plus nl/de/fr/es/it (`JsTranslations::caravan`, `lang/*.json`, `php artisan lang:audit`).
  No "—" and no emoji in UI text; controls 32 or 44 px; DaisyUI classes and theme tokens.
- Unit tests (fixed `$roll`): the deal with guards; a roll per move and a 6 moving the track; the third 6 with a
  guarded team, a team with horses, a team without, a team with fewer cards than the loss, the reset to 0; give
  and swap with every refusal. API feature test for `give` and `swap`. vitest: trade sheet, die, raid and gift
  messages, board track. The Playwright multiplayer spec gains a trade and a forced raid (fixed die in testing).
- The tester plays 3 rounds with 4 bots and with 15 teams and reports: raids per game, cards lost, how often
  teams trade, and whether the trade sheet slows a round down.

## Not in this round

Silver, offers that need the other team to accept, trading with a team in another city, guards that last between
rounds, dice on the board for rolls 1-5, a 3D die on the tablet. The how-to-play lesson (KRZVIA walkthrough) is
rewritten separately once these rules hold.
