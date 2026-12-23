# Round 7

Build `ea27c1b1d`, headless Brave on the GPU, 1920x1080, muted, one page at a time. Start views of all 12 cities and Rome are here as `<city>-brave.webp`; `side-by-side/` has the 12 pairs, ChatGPT reference left, ours right (no reference for Rome).

## Zoom test (ms): zoom 14 to the start view in 6 s, twice

| City | Median | 95th percentile, run 1 / 2 | Worst, run 1 / 2 | Frames over 34 ms, run 1 / 2 | Before: worst (round 5) | Before: frames over 34 ms, run 1 / 2 |
|---|---|---|---|---|---|---|
| Carthage | 16.7 | 33.4 / 33.3 | 83.4 / 50.1 | 2 of 314 / 1 of 317 | 116.7 | 14 / 17 |
| Paris | 16.7 | 33.3 / 33.3 | 49.9 / 33.5 | 1 of 334 / 0 of 336 | 100.1 | 28 / 30 |
| Florence | 16.7 | 16.8 / 16.7 | 50.1 / 33.2 | 2 of 355 / 0 of 361 | 66.8 | 39 / 36 |
| Venice | 16.7 | 16.8 / 16.8 | 66.7 / 50 | 3 of 345 / 1 of 351 | not measured | not measured |

Much smoother. The few slow frames that are left all fall between zoom 14.1 and 14.3, at the very start. The start view of Carthage and Venice moved, so their paths are not exactly the same as before. Panning stays at 16.7, with one 50 ms frame in Florence.

## Bugs, worst first

1. **The outer houses vanish from zoom 17 when you look down.** Below 17 the town runs on to the edge; from 17 it stops at the detailed part and the rest is bare ground. Seen in all four cities tried: [Baghdad](houses-vanish-baghdad.webp) (zoom 16.5, 17, 17.5, 18.3), and [Carthage, Paris, Isfahan](houses-vanish-carthage-paris-isfahan.webp) (left 16.5, right 17.3). In the code, `map-landmarks.js:902` shows these houses only under zoom 17, or from 17 on when the horizon is in view; a view that looks down from 17 on has neither. The start views do see the horizon, so they are fine. This rule was not changed in this build.
2. **Venice: the edge of the Rialto's deck is drawn straight across the shop houses**, so the bridge looks see-through. Its shadow on the water is a thin loose strip.
3. **Carthage: loose lines on the big white house at the front left**: roof lines that stop halfway along the wall.
4. **Red jars without an outline** at house walls (Hormuz, Baghdad, Carthage, Cordoba, Babylon) read as loose red spots.
5. Palm leaves have rough, stepped edges close by (Babylon, Baghdad).
6. Constantinople: at the front left a cypress grows through a round tree.

## Ground check

Baghdad at zoom 13, 14.5, 16 and 17.5 and turned 120 and 240 degrees; Carthage, Paris and Isfahan at 16.5 and 17.3. No missing or wrong ground, no stripes, no floating houses. No page errors. Rome logged one cancelled request for its terrain file, but the picture is complete.

## The new cameras

Isfahan and Baghdad now come clearly closer to their references. Venice shows the Rialto well, but from the water instead of over the roofs. Hormuz has the minaret in the middle instead of on the left, and one ship instead of several. Carthage still looks at the harbour from above, without the hill and temple of the reference.

## Astra's scores

Skipped for now: ChatGPT's usage limit is reached until 08:24. No credits were bought.
