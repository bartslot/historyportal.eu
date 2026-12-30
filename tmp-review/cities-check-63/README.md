# Check 63: hills blocked, Paris's flicker, the whole page on a slow line, all 13 towns

Build `dabe7e530` against `ff81e39dc`. Mac GPU, headless Chromium (called Chrome below) and Brave, muted, 1672 x 941.

## 1. Hills

| | Result |
|---|---|
| Rome, hills blocked | camera at 40.8 m during the flight, at 0 m with the town at 7.1 s, on landing |
| Florence, hills blocked | the same, down at 7.4 s |
| Rome, hills at 150 kB/s | town stands at 25 s (20 s in check 62, one run each), camera right at 36 s, never at 0 m |

Seconds after the click. The step down (41 m in Rome, 64 m in Florence) falls in the landing. The fault of check 62 is gone and nothing went back.

## 2. Paris's flicker

**Correction: my flicker number mostly measures movement, not shimmer.** Sliding turns the view round its centre, so near roofs pass by several pixels per step, and Paris has many near roofs. So 50, 46 and 42 % were a poor reason to calm the tiles further.

Shimmer alone: camera turning on the spot, picture shifted back by one pixel, share of pixels that still differ by more than 16 of 255.

| Paris before | Paris now | Rome | Cairo | Cordoba |
|---|---|---|---|---|
| 0.44 % | 0.43 % | 0.24 % | 0.49 % | 0.43 % |

Paris does not shimmer more than Cairo or Cordoba, and the slower tiles made no measurable difference. In Paris now: roofs 0.2 % of their own area, walls 0.6 %, timber 1.7 %.

The old number split by surface, as asked (Paris 41.7 %, was 45.6; Rome 17.3 %):

| Surface | Paris: area | flickers inside | share of all | Rome: area | flickers inside | share of all |
|---|---|---|---|---|---|---|
| Roofs | 44 % | 46 % | 48 % | 26 % | 14 % | 20 % |
| Plaster walls, ridges, awnings | 25 % | 35 % | 21 % | 53 % | 17 % | 51 % |
| Stone (in Paris mainly chimneys) | 6 % | 50 % | 8 % | 3 % | 1 % | 0 % |
| Timber | 6 % | 54 % | 8 % | 4 % | 44 % | 9 % |
| Windows | 1 % | 82 % | 2 % | 2 % | 64 % | 6 % |
| Ink lines | 1 % | 57 % | 2 % | 2 % | 32 % | 4 % |
| Trees | 2 % | 24 % | 1 % | 1 % | 11 % | 1 % |
| People | 1 % | 37 % | 0 % | 1 % | 28 % | 2 % |
| Paving, water, bank, mixed edges | 14 % | 31 % | 10 % | 9 % | 15 % | 8 % |

Paving could not be separated from water and mixed edges.

**One roof from far to near:** 24 neighbouring steps of 0.045 zoom levels side by side: colour patches first, then finer tiles. No jump seen. Small thing: at steps 53 to 55 the window frames and thin braces in the wall come in as a speckled pattern.

## 3. The whole page on a slow line

The page was bundled into my own folder and served compressed, as the live site should after the fix, with one speed limit for everything, background workers included, and 50 ms delay per request. It is the preview page, not the lesson player. Rome was clicked 1 s after the far map was complete. Seconds since opening:

| | 1.5 MB/s | 400 kB/s |
|---|---|---|
| Sea wash only, no land | 1.0 | 1.4 to 1.8 |
| Land and coasts visible | 2.5 | 8.7 |
| Far map complete | 4.1 | 10.8 |
| Click on Rome | 5.1 | 11.8 |
| Rome stands | 12.9 | 27.7 |
| Rome stands, after the click | 7.8 | 16 |

About 12 to 13 MB in all: far map 3.2, borders 1.3, code 1.5, people 2.5, Rome's hills 2.2 to 2.5, Rome's plan and the rest 0.7.

Moments that look broken:

1. **1.5 MB/s, 11.4 to 12.6 s: the Colosseum leaves the picture and comes back.** When the hills arrive during the last part of the flight, the tilt drops from 76 to 63 degrees in one step, then to 60, and the camera rises from 63 to 83 m. The class looks down at an empty road until the tilt returns. Seen in all three runs at this speed, not at 400 kB/s. My guess, not tested: MapLibre pushes the camera out of the ground that has just risen under it by 41 m.
2. **400 kB/s, 1.8 to 8.7 s: a blurry blue wash without land**, just before the land with a loose Colosseum on it. `land.geojson` (346 kB) and `coast.geojson` (418 kB) share the line with 473 kB of town code. Loading land first would help most.
3. **400 kB/s, about 14 to 19 s: plain green on the way in**, for a moment with nothing else in it.
4. **400 kB/s, 21 to 27 s: the Colosseum alone on an empty plain.** `people.bin` (2.5 MB) travels together with the hills. Asking for it after the hills should bring the town sooner; from the timing, not tested.

The console also gives about 100 warnings that a `chart-...` picture is not there yet. The pictures come later and are drawn.

## 4. All 13 start views

- All 13 stand in Chrome and Brave, no page errors, no holes; the two browsers look the same at sheet size.
- One console message in both: lot P17, "67.1 m under the ground cut to 60.0".
- Longest frame during a flight: 131 ms in Chrome (to Hormuz), 230 ms in Brave (to Cairo). Both browsers ran at the same time, so these are on the high side.

Memory peak of the page during one flight, measured as before:

| Flight to | Chrome | Brave |
|---|---|---|
| Rome (from Venice) | 2.0 GB | 2.75 GB |
| Paris (from Rome) | 2.5 and 2.65 GB | 3.0 GB |
| Venice (from Paris) | 2.65 GB | 2.8 GB |

Before: 2.4 to 2.5 GB and 3.25 GB. So about the same; one run each, except Paris in Chrome. Three Chrome runs in which the measuring stopped early are left out. On a tour of all 13 towns, measured with macOS, the peak was 3.1 GB in Chrome and 2.9 GB in Brave.

## 5. Astra: six towns

Two orders contradicted each other: whichever town stood first on the sheet won with a 9. I added two mixed orders and asked for strong and weak points before the marks.

| | Marks | Average |
|---|---|---|
| Venice | 8, 8.5, 8, 9 | 8.4 |
| Rome | 9, 6.5, 9, 8 | 8.1 |
| Hormuz | 7.5, 8.5, 8.5, 7.5 | 8.0 |
| Paris | 8.5, 7.5, 7, 7 | 7.5 |
| Carthage | 6, 9, 6.5, 8.5 | 7.5 |
| Baghdad | 6.5, 8, 7.5, 6 | 7.0 |

Only Baghdad's place at the bottom is fairly steady; the differences above it are smaller than the spread. These marks do not compare with those of checks 61 and 62 (other question, one town at a time).

- **Baghdad:** too far away, pale sand on sand, no people to be seen, cropped roofs in front. Advice: come down to a busy gate or riverside with the round city behind it.
- **Carthage:** the town on the shore is faint and far, ships lie scattered, no clear thing to look at, nobody at work on the quays. Advice: lower, beside a busy quay, with one large ship leading to the harbour entrance.
- **Paris** (last but one three times): roofs fill the picture and hide the street; little happens.
- No historical errors it was sure of. I did not check the history myself.

## What I would do first

1. The dip at 1.5 MB/s: the only fault here that an ordinary school line may show.
2. Land before town code, people after the hills.
3. Baghdad's start view lower and closer.
4. Leave Paris's tiles as they are.
