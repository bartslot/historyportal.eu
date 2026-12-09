# Merchants & Bandits on an iPhone held sideways: plan

Bart, 2026-12-09: "I need an optimized version for iphones landscape. how to achieve this?" then "then write plan".

**Goal:** the same game page plays well on an iPhone held sideways: iPhone SE 667x375, iPhone 15 844x390,
Pro Max 932x430. Same file, same game, no separate app. Desktop and laptop (1024 and up) look exactly as today.

**How it switches on:** `@media (orientation: landscape) and (max-height: 500px) and (pointer: coarse)`, mirrored in
JS with `matchMedia` as `body.phone` for the few things CSS can't do (tap instead of hover).

**Files:** only `public/merchants/index.html` (CSS block, a little JS), plus a web app manifest and icon in
`public/merchants/`. Engine untouched.

## Phase 1: layout (CSS)

The screen is 375-430 px tall, so every band shrinks and the map gets the height.

| Part | Today (desktop) | Phone landscape |
|---|---|---|
| Header | 56 px: three steps, Trade, End turn, 4 icon buttons | 44 px: the current step with its one-line prompt, End turn; help, sound, leave in one menu button |
| Round track | 64 px gutter left | 44 px gutter, smaller tokens |
| Other players | a row of seat cards above the map | one row of small chips (avatar, coins), 28 px |
| Map | fills what is left | fills the full height between header and bottom bar |
| City and market panel (aside, 340 px) | always open on the right | a drawer from the right, 300 px. A tab on the right edge shows the city name; it opens by itself when you arrive in a city on your turn; swipe or X closes it |
| Footer (152 px) | you, objective card, hand, special cards | a 64 px bottom bar: your coins, a small objective card, your cards as count chips (horse 1, donkey 4...). Tap the bar and the full footer slides up as a sheet with full-size cards |
| Draw step | open cards panel bottom-left of the map | the same panel, centred, cards bigger (it is the only thing you do then) |
| Travel card, reward, trade windows | sized for desktop | sized by screen height so they fit in 375 px |

The rule "nothing covers the map" (12-08) stays: the drawer and the bottom sheet only cover it while you have them
open.

## Phase 2: touch

- Phones have no hover: tapping the objective card shows the goods icons on the cities, tapping again hides them.
  Card zoom goes on long-press instead of hover.
- Bigger finger targets: road hit lines and town hit circles sized in screen pixels (like the goods icons), at
  least 44 px.
- No double-tap zoom or text selection on the board (`touch-action: manipulation`, `user-select: none`).
- Text stays at 12 px or more at 667 px wide (check every label, the city names on the map included).

## Phase 3: full screen, notch, upright phone

- `viewport-fit=cover` and padding by `env(safe-area-inset-left/right)`, so nothing hides behind the notch or the
  Dynamic Island in landscape.
- Height in `dvh`, so Safari's bars don't cut the bottom bar off.
- iPhone Safari cannot put a web page in full screen. What works is "Add to Home Screen": a web app manifest
  (`display: fullscreen`, landscape) and `apple-mobile-web-app-capable`, so the game opens from its icon without
  browser bars. A one-time tip on the start screen explains it; the full screen button hides on iPhone.
- Holding the phone upright shows "Turn your phone sideways" over the game.

## Phase 4: test

- iOS Simulator, landscape, iPhone SE, iPhone 15 and Pro Max: a full turn with bots (draw, travel, buy, deliver,
  reward, special card, Saboteur, trade, end turn) and the walkthrough. Silent.
- Desktop 1024 and 1366: screenshots before and after must match.
- A separate fresh tester goes through it on the simulator, then I fix what they find.
- Deploy on green.

## Not in this plan

Portrait layout, a native app, iPad-specific changes.

**Size:** about a day.
