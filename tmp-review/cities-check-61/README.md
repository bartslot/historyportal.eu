# Check 61: roofs of different ages, stones that melt, uneven plane rows

Build `c9e693884` against `a71c8b0bc`. Before and now were served side by side: the old `hand.js`, `piece-look.js`, `roof-look.js` and Isfahan's old plan and walks on a second port. Mac GPU, headless Chromium, muted, 1672 x 941, a fresh page for each town.

## Start views

| Town | Pixels changed | Verdict |
|---|---|---|
| Paris | 8.4 % | better: brown, orange and red roofs now stand apart |
| Isfahan | 8.8 % | better: gaps and different sizes in the plane rows. Other stalls and people too, because the walks were rebuilt |
| Rome | 4.9 % | slightly better: the brown house on the right stands out more |
| Florence | 4.2 % | slightly better |
| Constantinople | 3.9 % | slightly better; the long porch roofs still look alike |
| Venice | 1.9 % | slightly better |
| Babylon, Cordoba, Carthage, Cairo | 0.2 to 0.9 % | no change to the eye |

None is worse. **Dirty or out of tune:** no roof looks dirty. The one I would watch is Rome's big roof, near left: the moss glaze turns orange tiles mustard yellow there, more ochre than moss. A little more green or grey in it would help.

Messages: the same known ones before and now (Cairo's lot P17, "far roof" in Constantinople and Florence).

**One house near and far:** flown up to over 3 zoom levels in 48 steps, in Rome and Paris. Rome's brown house stays the same brown from far to near, and I saw no roof in either town that changes colour when the near version takes over.

## Zooming

- **Isfahan's palace wall:** the jump is gone in the real build. The same 80 steps as in check 60; the large stones melt into the small ones.
- **Red brick, Hormuz's minaret:** over 60 steps the bricks go gradually too, no jump.
- **Seen in passing, Hormuz:** the battlements on the palace walls come in within two or three steps (21 to 24 of 60, 0.035 zoom levels each). Before that the wall tops are flat with a dashed line. That is the sudden kind of change Bart complained about. I did not check whether the old build does it too; nothing in this diff touches battlements.

## Rome: does the camera always stand at the same height?

**At normal speed: yes.** Six fresh loads and three flights (from Paris, Cairo and Constantinople): ground under the middle 40.87 m, camera 55.86 m, zoom 20.1062, pitch 77 every time. The pictures match to 0.01 %.

**With the hills loading slowly: no.** `terrain.pmtiles` was sent through a queue of fixed speed; everything else ran at full speed.

| Hills at | What happens |
|---|---|
| 400 kB/s | no town until about 28 s: a flat green plain with the Colosseum. Then the town, with the camera **0.5 m too low** (40.4 m, from the coarse hills). At about 37 s it goes to 40.87 m |
| 150 kB/s | flat plain until 39 s, then the camera falls to **0 m** while the town stands on its real height: **the town hangs in the sky**. Still so after 59 s, when I stopped |
| 60 and 25 kB/s | flat plain for the whole 59 s, camera steady |
| 15 s delay for each request | camera at 0 m on the flat plain from 9 s, right at 28 s |
| 1.5 s and 5 s delay for each request | right by 6 and 9 s |
| blocked | camera at 0 m and the town built flat: the picture is almost normal |

So what you saw can happen: the camera first takes the coarse hills. On this Mac at full speed it does not show.

Causes, read from the code and not tested:

1. `holdLevel` lets go when the map's own ground is within 3 m of the known height, and coarse hills pass that test. It also lets go when `map.areTilesLoaded()` is true or 30 s after the flight, even if the map still says 0 m; then `setCenterClampedToGround(true)` drops the camera to 0. Suggestion: while the map's ground is far off the known height, keep holding, without a time limit; or move the camera to `st.dem`'s height, which the houses use too.
2. **Rome's `terrain.pmtiles` is 10.0 MB; the other twelve are 28 to 420 kB.** The page fetched about all of it (150 to 163 requests, 10.3 to 11.4 MB). That is the reason Rome is slow. A pack built like the others would make this rare, whatever the camera does.

## Flicker while sliding (a quarter pixel a step, share of pixels going to and fro)

| | Before | Now |
|---|---|---|
| Paris, roofs (lower half) | 50.4 % | 50.5 % |
| Paris, turning | 41.5 % | 41.6 % |
| Rome, roofs (upper middle) | 17.2 % | 17.2 % |
| Rome, turning | 8.6 % | 8.6 % |

This build adds nothing. But Paris is by far the highest number I have measured (Cordoba's square was 14 % before it was calmed). Its small, dark, close tile lines are the likely cause.

## Frame time, start views, in turn

| | Median before, now | Slowest 5 % before, now |
|---|---|---|
| Paris | 12.2, 12.0 ms | 14.1, 14.8 ms |
| Constantinople | 12.3, 12.1 ms | 13.9, 13.6 ms |

## Astra (ChatGPT): each picture alone, asked once

| Town | Mark | Three places, worst first |
|---|---|---|
| Rome | 7 | Colosseum, upper right: arches and stones too even, curve too perfect; vary spacing, break edges, hide parts in haze. Roofs, lower left: cloned tiles; vary size and overlap, chips, crooked ridge. Paving, centre: one size of stone; group slabs, lose lines in shadow, pale washes far off |
| Paris | 6 | Large roof, lower right: identical rows; vary tiles, breaks, stains. Street, centre: even pattern; simplify clusters, let stones disappear. Cathedral front, upper centre: near-perfect symmetry; small differences, leave parts out |
| Constantinople | 6 | Roofs, lower right: rows repeat; vary size, damage, irregular edges. Main street, centre: clean, even bands; distort stones, let shadow and dust interrupt. Hagia Sophia, upper centre: too symmetrical; vary blocks, line weight, dome outline |
| Isfahan | 6 | Trees, right edge: still "identical rounded canopies, evenly spaced"; vary outline, gaps, branches, shadows. Striped tent, lower right: perfect stripes; wobble widths, bend the shape. Palace, upper right: windows and bricks too regular; vary, darken a few openings |

- Roof colour helped my eye, but Astra still names the roofs in Rome, Paris and Constantinople: it is the **shape and spacing of the tiles**, not the colour.
- Isfahan's trees are still its first point. The gaps are there; the **crowns are still one shape**.
- The marks are a first measurement from one answer each, so a point up or down means little.

## Not tested

Brave, other views, slow hills in the other towns, the whole site on a slow line, the motion by eye.
