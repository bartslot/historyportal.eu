# Check 37: does anything still jump? Build 2e4f07e7f against d4097d73d

Same camera paths, 180 steps at 30 a second, 1400x788, Chrome and Brave, headless on the Mac's GPU. Fixed build filmed with a page clock of 33 ms a step, so the 0.8 s blends run at their real speed.

| Path (Constantinople) | Old: trees that jump in one frame | New |
|---|---|---|
| Zoom 17.8 to 18.8, Chrome | 253 (235 at step 72 = zoom 18.20, 18 at step 124 = zoom 18.49) | 0 |
| Same, Brave | 239 (221 + 18) | 0 |
| Walk 60 m, Chrome | 27, all at step 72, up to 71 px | 12 shrubs of 2-3 px at 385 m (steps 94, 115, 178) |
| Walk 60 m, Brave | 28, all at step 99 | the same 12 shrubs |

Counts are of things inside the picture. A jump = the drawn share changes by more than 0.2 in one frame.

- People: none in the walk; 8 in the zoom come in whole, 5 to 12 px, 147 to 382 m off.
- Houses: no house or roof block jumps in the picture comparison. In the old zoom a small back house popped in at step 72.
- Paris walk: 0. Rome walk: 0 trees, 1 person of 15 px. Isfahan, 180 degrees in 1 s: 4 shrubs of 2-3 px; all trees stand from the first frame.
- Left over: shrubs enter with `new Switch(true)` in `fillFarShrubs` when they had no switch yet; `new Switch(false)` turned on would blend them too.

## Speed while moving (4 runs each; median / slowest 5 % / longest, ms)

| | Old | New |
|---|---|---|
| Chrome walk | 8.3 / 9.2-9.7 / 12 | 8.3 / 9.0-9.9 / 14 |
| Chrome zoom | 8.3 / 9.5-10.2 / 14 | 8.3 / 9.4-10.2 / 16 |
| Brave walk | 16.7 / 19.1-20.2 / 32 | 16.7 / 18.7-19.6 / 33 |
| Brave zoom | 16.7 / 18.8-19.8 / 38 | 16.6 / 18.1-18.8 / 40 |

New build only: Paris walk longest 31, Rome walk 12, Isfahan turn 18. No stop over 50 ms and no shader linked in any of these runs. Console: only the known 404.

## The speckle
`cypress-half-way.webp`: a cypress 44 m off at the Mac's sharpness (2 pixels a point): early in the change, half way, after. The outline turns to fine dots for under a second. Not disturbing in my view. The two drawings differ a little in outline, so the edge is where one sees it.

`zoom-old-above-new-below.webp`: steps 71 and 72, old build above, new below.

To repeat: `film37.cjs <chrome|brave> <walk|zoom|turn> <out> [city]`, `jump37.py <out> [city]`, `time37.cjs <chrome|brave> <walk|zoom|turn> [city]`.
