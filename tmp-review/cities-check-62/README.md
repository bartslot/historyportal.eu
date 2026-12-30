# Check 62: Rome on a slow line, Paris's tiles, market stalls

Build `ff81e39dc` against `c9e693884`. Before and now were served side by side (old `map-landmarks.js`, `roof-look.js`, `people.js`, `dress.js` and Rome's old hills on a second port). Mac GPU, headless Chromium, muted, 1672 x 941.

## 1. Rome on a slow line

Only `terrain.pmtiles` was slowed, through one queue of fixed speed; everything else ran at full speed. Seconds after the click on the town.

| Hills at | Town stands | Camera right | Before (check 61) |
|---|---|---|---|
| 400 kB/s | between 13 and 17 s | 22 s | town at about 28 s, right at 37 s |
| 150 kB/s | 20 s | 37 s | camera fell to 0 m at 40 s, town in the sky |
| blocked | 5 s | **never** | camera and town both at 0 m, almost normal |
| Florence, 150 kB/s | 8 s | 10 s | not measured |

- **The camera never fell to 0 m while the town stood on its hills.** That fault is gone.
- **New fault with the hills blocked:** the camera now stays at 40.8 m while the ground and the town are at 0 m, so the start view hangs 41 m too high, for the whole 45 s. From the code, not tested: `blind` asks for `!st.dem`, but when every tile fails the sampler still comes back, empty (`tileOf` in `dem-sampler.js` turns a failed tile into null). In my run `st.dem` was there. Asking whether `st.dem` gives a height at the town's centre would catch it.
- Still there, small: for 4 s (400 kB/s) and 8 s (150 kB/s) the camera uses the coarse hills and sits 0.4 m too low, then moves up. The limit of 3 m in `holdLevel` allows it.
- At 400 kB/s the Colosseum goes up to its height a few seconds before the ground does, so it hangs over a flat plain in the picture at 13 s. Until the town stands you see a flat green plain.
- **Drag and wheel while it holds (150 kB/s, at 11 and 15 s):** the view follows the hand normally, the camera stays at 40.8 m, the town comes at 20 s and the view settles at 29 s with a step of 0.5 m. No jump.

### What a first visit weighs

Bytes the preview server really sent, background workers included, program code left out. The preview server does not compress; the last column is what gzip would make of it.

| | File | Sent | With gzip |
|---|---|---|---|
| 1 | `map-cities/rome/terrain.pmtiles` | 3.4 MB | same |
| 2 | `map-cities/rome/plan.json` | 2.9 MB | 0.6 MB |
| 3 | `map-cities/people/people.bin` | 2.5 MB | same |
| 4 | `cliopatria-tiles/3/4/2.pbf` | 2.4 MB | 0.4 MB |
| 5 | `cliopatria-tiles/4/8/5.pbf` | 1.7 MB | 0.3 MB |
| 6 | `cliopatria-tiles/3/4/3.pbf` | 1.5 MB | not measured |
| 7 | `map-chart/coast.geojson` | 1.4 MB | 0.4 MB |
| 8 | `map-chart/land.geojson` | 1.1 MB | 0.3 MB |
| 9 | `cliopatria-tiles/3/5/3.pbf` | 1.1 MB | not measured |
| 10 | `cliopatria-tiles/4/9/6.pbf` | 1.0 MB | not measured |

- Together 14.5 MB for the far map and 12.6 MB more for Rome.
- **The border tiles (`cliopatria-tiles`) are the largest group: 14 files, 12.3 MB**, and the two I tried shrink to about a sixth with gzip. Worth checking that the real server compresses `.pbf`; I could not reach the live site from here.
- The page asks for the same pieces of `terrain.pmtiles` up to three times (263 requests, 132 different). Here the browser's cache answered part of that.

## 2. Rome at normal speed

- Same picture to the eye in 16 views (start, Via Appia, Circus, Forum, hills, zoom 10 to 13 from above and tilted). The start view shifts by a hair, because the ground under the camera is 3 cm lower (40.84 instead of 40.87 m).
- **Terraces: none.** At zoom 10 to 13 at most 0.02 % of the pixels change by more than 2 of 255 steps. With the contrast raised five times, zoom 12 and 13 look the same before and now.
- **Sunk or floating: none found.** At 1286 house corners round the start view the town's height and the drawn ground agree to 0.00 m. The heights moved by at most 6 cm. On the Via Appia I compared 4 points of the road and looked at tombs and trees in three views.

## 3. Paris

| Flicker, share of pixels going to and fro | Before | Now |
|---|---|---|
| Paris, sliding | 50.5 % | **45.6 %** |
| Paris, turning | 41.6 % | 37.5 % |
| Rome, sliding | 17.2 % | 17.3 % |
| Rome, turning | 8.6 % | 8.7 % |

- A step, not a cure: Paris is still far above the other towns.
- Tiles on every roof slope I saw, from 3 zoom levels out to 0.6 closer than the start view (49 steps, 12 looked at). The roofs are calmer and the colours show better. The moss is grey-green now, no mustard.
- Frame time, median before and now: Paris 12.5 and 12.3 ms, Cairo 11.4 and 11.3 ms. Slowest 5 %: Paris 14.8 and 14.3, Cairo 13.5 and 13.6 ms.

## 4. Stalls

Cairo, Cordoba, Isfahan, Paris, Florence, Constantinople: up to eight stalls each from close by (some were hidden behind a house), and the squares from further off.

- **Nothing broken:** no stretched cloth, no holes, goods on the table, poles reach the cloth. All four kinds seen: sloping, slack, ridge and no cloth.
- One stall in Isfahan followed over 25 steps from far to near: same shape and colour all the way. In Florence a house stood in the way for the first 16 steps; the last 8 are steady.
- **Brave:** Cairo, Isfahan and Paris, the same stalls, the same picture.
- They do make the squares livelier: neighbours clearly differ in cloth, width and lean.

## 5. Astra (ChatGPT): each picture alone, asked once

| Town | Mark | Three places, worst first |
|---|---|---|
| Paris | 6 (was 6) | Street, lower centre: stones and roof edges repeat; vary shapes, break lines, let forms overlap. Notre-Dame, upper centre: too symmetrical, evenly outlined; uneven stones and shading. Timber gable, lower right: beams and stains look like a pattern; vary beam thickness, fewer stains in chosen places |
| Cairo | 7 | White house, lower right: same windows, rigid edges, even diagonal hatching; vary angles, line weight, cracks. Striped house, lower left: parallel bands and same shutters; wobble the stripes, leave out hidden detail. Stalls and people, centre: look like repeated cut-outs, evenly spread, weak contact shadows; overlap them, vary poses, dust at the feet |

- Paris's roof tiles were its first point in check 61 and are not named now.
- The marks are one answer each; a point means little.

## Not tested

The whole site on a slow line, other towns with the hills blocked, the live server, stalls in the other seven towns, the motion by eye.
