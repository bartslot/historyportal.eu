# Check 54: one noise table, Rome's ridges, Venice's brick

Build `5632e7331` (round 54) against `bfe8fa5c6` (round 53). Mac GPU, headless and muted, 1672x941 unless noted. No Astra round.

## In short

- The noise table is a little faster in Chrome: 0.3 to 0.9 ms a frame in Rome, 0.5 to 0.7 in Baghdad's start view. Venice's square is not faster. In Brave there is no gain, and some views came out slower.
- Far roofs themselves hardly got cheaper: 1.9 -> 1.8 ms in Rome from high up.
- Rome's pop at rest is down from 2.0-2.7 % to 0.33 %. Ridges and pen lines hold.
- Venice has brick from 85 m down now. Around 105 to 95 m the square is still nearly bare.
- Venice's flicker is down by about half.
- 13 start views: nothing broken, missing, blotchy or repeating.
- First visit: no new stop.

## A. Frame times

**A correction to check 53.** Its method also waited for the frame the map draws by itself, so its milliseconds were too high, and the cost it gave per group roughly double. Far roofs in Rome cost about 1.9 ms, not 3.9. That pixels and not corners make the cost still stands.

This time both builds ran side by side, one drawing at a time, measured in turn (6 rounds, 216 frames each). Median ms:

| Chrome | Old | New |
|---|---|---|
| Rome start | 12.7 / 13.5 | 12.2 / 12.6 |
| Rome high | 11.7 / 12.2 | 11.0 / 11.3 |
| Circus | 12.1 | 11.8 |
| Baghdad start | 15.6 / 14.3 | 14.9 / 13.8 |
| Baghdad high | 14.3 | 14.5 (fastest tenth 11.9 -> 11.4) |
| Venice start | 13.8 | 12.0 (fastest tenth 10.3 -> 10.1, so the gain is more likely 0.2) |
| Venice square | 15.7 | 15.9 (fastest tenth 12.6 -> 12.3) |

(Two numbers: two runs.)

| Brave | Old | New |
|---|---|---|
| Rome start, 3 runs | 15.2 / 15.4 / 14.8 | 16.6 / 16.1 / 15.4 |
| Rome high, 3 runs | 15.3 / 16.1 / 16.2 | 16.6 / 16.1 / 16.1 |
| Venice start, 2 runs | 16.0 / 16.0 | 16.4 / 15.9 |
| Venice square, 2 runs | 17.2 / 17.0 | 18.1 / 17.9 |

Said plainly: in Brave, Rome's start (0.6 to 1.4 ms) and Venice's square (0.9 ms) were slower with the table in every run. The fastest tenths are equal within 0.4 ms, except in the first run, where the new build was the quicker one. The Mac was not quiet, so I cannot say for sure that the table is the cause.

With the old method of check 53, one run on each build, not in turn: Rome start 17.6 -> 17.4, Rome high 16.8 -> 16.1, Circus 18.5 -> 17.9, Baghdad start 22.8 -> 21.0, Baghdad high 15.4 -> 16.6, Venice start 14.3 -> 14.6, Venice square 16.6 -> 17.3.

What a group costs (normal minus hidden, ms, two runs, clean method):

| | Rome high, old | Rome high, new | Baghdad start, old | Baghdad start, new |
|---|---|---|---|---|
| Far roofs | 1.9 / 1.9 | 1.9 / 1.8 | 1.7 / 2.1 | 1.5 / 1.5 |
| Houses | 0.5 / 1.4 | 1.3 / 1.1 | 2.0 / 2.2 | 1.7 / 1.7 |
| Trees | 1.4 / 0.9 | 0.9 / 1.0 | 1.9 / 1.7 | 1.9 / 2.6 |
| Map ground | 1.4 / 2.8 | 3.2 / 3.2 | 2.7 / 3.1 | 3.2 / 3.1 |

Read these as good to about half a millisecond. In one flat colour the new far roofs still cost next to nothing (0.2 ms, once 0.5), so most of their cost is still the fragment shader, and the noise was not the largest part of it.

## B. Rome at rest, and a walk

- Largest change in one frame at the refill, four arrivals: 0.33 to 0.34 %. (Was 2.0 to 2.7.) What is left lies on the walls low in the picture. Ridge tiles stay; the eave tiles and lines come in over about a second.
- Walk: 45 m down the street in 100 steps, then 3 s of rest, filmed on both builds. Pixels that are there or gone for one picture only: median 3.4 % (old 3.3), highest 4.2 % (old 4.2): the walk itself, no blink on top. At rest at most 0.23 % a picture.
- Nothing stays behind: the end of the walk against the same spot reached afresh differs by 0.53 % (old 0.47), mostly in the street, where people walk. I saw no doubled lines in the pictures I looked at, about 20 of the 130.

## C. Venice, 170 m to 30 m

| Height | Paving on the square |
|---|---|
| 170 to 115 m | the map's brick, in rows |
| 105 m | hardly any left |
| 95 m | the street's brick begins, in front only |
| 85 to 30 m | herringbone brick; it was bare at 85 and 60 m |

- No jump in the film of the descent. The tone shifts slowly: the square gets about 10 of 255 lighter from 125 to 95 m, a little less than before (11).
- The pattern does change from rows to herringbone, but the nearly bare stretch hides the change.
- To close the gap: let the street's brick start about 15 m higher, or keep the map's until 90 m. Not tested.
- Flicker (view sliding a quarter of a pixel a frame, ground alone): zoom 17.4 3.7 -> 2.1 %, zoom 17.9 4.2 -> 1.8 %. Rome is unchanged at 2.8 and 3.1 %.

## D. Start views, Brave, errors

- All 13 beside round 53: nothing broken, missing or blotchy. Washes and stains lie in other places, as expected. Mean brightness moves by 3 of 255 at most.
- Repeats: straight down on Isfahan, Hormuz, Venice and Carthage at zoom 17.6, 18.6 and 19.6, strongest repeat in the picture measured on both builds. The same within 0.02. None seen by eye either.
- Brave: Rome (start, high) and Venice (start, square) ran without errors.
- No shader or page errors. One new warning, once, in Baghdad on the new build: `Image "chart-sea-grain" could not be loaded`. It did not come back in one more timing run and two first visits there, so probably a matter of timing. The usual 404 is there on both.

## E. First visit

Shaders made new each time (salted), so nothing comes from a cache. Longest stop, and all frames over 45 ms added up:

| Chrome | Old | New |
|---|---|---|
| Rome, 3 visits | 290, 339, 284 ms (sum 1293 to 1427) | 279, 277, 317 ms (sum 1212 to 1345) |
| Venice, 3 visits | 325, 322, 751 ms (sum 1390 to 1406) | 314, 318, 261 ms (sum 1211 to 1345) |
| Baghdad, 2 visits | 324, 279 ms (sum 1030, 1102) | 311, 485 ms (sum 1080, 1324) |

No new stop. The 485 in Baghdad and the 751 in Venice each came once.

## Not tested

- First visit in Brave; group costs in Brave.
- Circus in Brave, Baghdad in Brave.
- The refill at rest in towns other than Rome.
- A real slower machine; memory.
- The zoom steps of check 53 were not run again.

`sheet.webp`: 13 start views, Rome from high up, Venice's square in Brave. `faults.webp`: Venice at 105 and 95 m, with Rome at rest and Venice at 60 m as what is mended.
