# Check 53: ground patterns, Venice's brick, near houses at rest

Build `bfe8fa5c6` against check 52 (`260c37bad`). Mac GPU, Chrome, headless and muted, 1672x941 unless noted. No Astra round.

## In short

- The zoom steps are cured: at zoom 16, 17 and 18 no ground jump is left in any of the four towns.
- Constantinople's pale building has its roof lines in all three arrivals.
- New fault: in Rome the refill at rest is a visible pop. Ridge tiles vanish in one frame and fade back in about a second.
- Venice has its brick from high up, but the square and the quay are almost bare from about 95 m down to at least 58 m; at 30 m there is paving again.
- Far roofs cost pixels, not corners.
- All 13 start views: nothing broken or missing.

## 1. Zoom steps

Share of the picture that changes by more than 16 in the worst single frame after the step, in / out, in %:

| Zoom | Rome | Florence | Constantinople | Venice |
|---|---|---|---|---|
| 16 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| 17 | 0 / 0 (was 7.1 / 0) | 0 / 0 (was 1.8 / 0) | 0 / 0 (was 4.1 / 0) | 0 / 0 (was 0.7 / 0) |
| 18 | 0.04 / 0 (was 3.4 / 3.3) | 0 / 0 (was 0.2 / 1.3) | 0 / 0 (was 1.5 / 1.5) | 0 / 0 (was 0.2 / 0.2) |
| 19 | 0.3 / 0.3 (was 0.3 / 0.4) | 1.4 / 1.4 (same) | 2.1 / 2.1 (same) | 0 / 0 (same) |

Shimmer: the ground alone, town hidden, clock frozen, view sliding a quarter of a pixel a frame for 8 frames, 1400x788, pitch 60. Share of the lower three quarters of the picture where some frame jumps by more than 16, old -> new, in %:

| Zoom | Rome | Venice | Constantinople | Florence |
|---|---|---|---|---|
| 16.4 | 0.2 -> 0.2 | 2.3 -> 2.2 | 1.2 -> 1.2 | 0.1 -> 0.1 |
| 16.9 | 2.0 -> 1.8 | 1.3 -> 1.4 | 2.6 -> 2.4 | 1.8 -> 1.4 |
| 17.4 | 0.4 -> 2.8 | 0.4 -> 3.7 | 0.5 -> 2.6 | 0.1 -> 2.2 |
| 17.9 | 1.2 -> 3.1 | 0.5 -> 4.2 | 0.9 -> 2.5 | 0.5 -> 1.6 |

So yes, it flickers more between 17 and 18. In Florence and Constantinople it is about what zoom 16.9 already had, Rome is a little over it. Venice is the highest: its brick joints are thin and dark. In still pictures the smaller pattern looks fine in all four towns. This was measured on the ground without houses; I did not judge it by eye in motion. If it bothers, paler joints in `slabPattern` (0.34 now) for the map's copy is the first thing to try. Not tested.

## 2. The refill at rest

Roof lines of the pale building in Constantinople: present 3 of 3 (from the world map, from Rome, from close by).

| | Largest change in one frame at the refill | Slowest frame 0.5 to 1.3 s after the stop, world map / close by |
|---|---|---|
| Constantinople | 0.02 to 0.09 % | 10.8 / 10.4 ms |
| Paris | 0.01 % | 16.1 / 14.1 ms |
| Rome | 2.0 to 2.7 % | 15.7 / 11.2 ms |

(Change = pixels that differ by more than 40. The refill came 0.36 to 0.58 s after the map's own stop, so some fell before that window; no frame outside the landing frame itself was over 28 ms. The landing frame is 29 to 45 ms.)

Rome's pop: when a near house gains its eave tiles, its ridge tiles, already on the roof, disappear at once and fade in again with the new ones. The cause is in `street-scene.js`: `imbrex` is in `EAVE_POOLS`, so ridge tiles follow the switch of the eave tiles, which starts at zero.

Tried in the browser only: `EAVE_POOLS = new Set(['eave', 'antefix'])`. The ridges stay and the end picture is the same (0.15 % differs). The pop goes from 2.65 to 1.76 %. What is left is the pen: lines under the eaves, round windows and on corners are swapped in one frame. That needs a fade of its own.

## 3. Venice from 170 m to the quay

- 170 to 125 m: brick on square and quay, same pattern at the same size on both.
- 125 to 95 m: the brick pales gradually under the street stones. No jump in the film, no step in colour (square's mean 223 200 183 at 125 m, 226 205 188 at 110 m, 224 203 188 at 95 m).
- From about 95 m to at least 58 m (nothing looked at between that and 30 m): hardly any paving to see. The square is a bare wash.
- 30 m: fine herringbone brick on both, again the same size, but much smaller than the brick seen from above.

So the blend is smooth, but it goes from brick to nothing to a finer brick. Suggestion: let the street stones show their joints from about 90 m, or keep some of the map's brick until they do.

## 4. Where the time goes

Median frame in ms. "Flat" = the group drawn in one flat colour; "corners" = every triangle moved out of the picture, so only its corners are worked out.

| | Normal | Hidden | Flat | Corners | A quarter of the pixels: normal / hidden |
|---|---|---|---|---|---|
| Rome high, far roofs (94k triangles) | 15.5 | 11.6 | 11.7 | 11.7 | 10.5 / 8.8 |
| Rome high, houses (182k) | 15.4 | 13.0 | 13.2 | 13.3 | 10.4 / 9.0 |
| Rome high, trees (42k) | 15.4 | 13.4 | 13.5 | 13.5 | 10.4 / 9.0 |
| Rome high, map ground | 15.3 | 12.0 | - | - | 10.4 / 8.3 |
| Baghdad start, far roofs (110k) | 19.6 | 16.9 | 17.0 | 17.0 | 14.6 / 13.7 |
| Baghdad start, houses (236k) | 19.6 | 15.7 | 14.6 | 16.2 | 14.3 / 14.6 |
| Baghdad start, trees (253k) | 19.6 | 16.3 | 16.6 | 16.5 | 14.3 / 9.2 |
| Baghdad start, map ground | 19.6 | 16.3 | - | - | 14.3 / 11.9 |

- Far roofs: pixels. In one flat colour they cost about 0.1 ms, against 3.9 (Rome) and 2.7 ms (Baghdad). Fewer triangles will not help; a simpler fragment shader for far roofs will.
- Houses: the same, 2.2 of Rome's 2.4 ms is the fragment shader, and nearly all of it in Baghdad. (There flat is quicker than hidden, because a hidden house uncovers other things that must be drawn.)
- Drawing a group last, behind everything already there, saves nothing (within 0.4 ms), so pixels drawn twice are not the problem.
- Map ground: 3.3 ms in both. Its patterns cost nothing measurable. I did not test it in a flat colour.
- Baghdad's small-picture numbers for houses and trees do not add up neatly; do not build on those.

## 5. Start views

All 13 looked at beside check 52: nothing broken or missing. Better: Cordoba has battlements on the mosque's wall, Rome has its tile ends along the front roof.

`sheet.webp`: the 13 start views and Venice's square from 140 and 95 m. `faults.webp`: Rome's pop, Venice's bare square, Venice's brick at zoom 17.4.
