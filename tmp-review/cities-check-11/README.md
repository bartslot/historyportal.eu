# Cities, check 11

Build `9c00c3ebc` against `cfde8dcb8` (check 10), on the same Mac. Headless and muted, 1672 x 941. No repo code changed; the marks for the timings were added in the test browser only.

| Question | Answer |
|---|---|
| The town's first picture (the stop at zoom 19) | Gone. It was 434 to 494 ms on the cities page |
| Longest stop in flight, first visit | 0.14 to 0.32 s, once 0.34 (last build: 0.3 to 1.0 s) |
| The draw into the corner pixel | One frame of **0.83 to 1.17 s** while the map stands still. One pixel changes, for one frame |
| Slow laptop | Rome's town **1.3 to 4.5 s before landing**, on the cities page 0.3 to 0.7 s after. Was 8 s after |
| Click to first movement | 0.14 to 0.15 s; first visit **0.70 to 0.76 s** |
| Ordinary flight, from zoom 15.5 | 10 of 12 without a frame over 45 ms, the other two 74 and 92, both Rome |
| But over the whole flight | Rome has become **less even**: pauses up to 108 ms between zoom 11 and 15.5, see 4 |

## 1. The first visit

Every shader made unique: an imitation, all are new at once. Chromium, 3 flights per row. "/" is the preview's own page (`#near`, `#circus`), where Rome is the town in mind. On `cities.html` several cities lie close together, so none is (`in mind: none`), and the town is not worked out ahead there.

| Leaves | Stops of 140 ms and more, in flight |
|---|---|
| Rome, after the corner draw | 233 at z10, 208 at z11, 171 at z15.6 / 186 165 142 / 155 256 (z9.5 and 10) |
| Rome, 1.5 s after the map came to rest | 177 274 181 309 200 / 167 161 162 163 147 / 161 160 259 153 |
| Circus, after the corner draw | 195 281 / 142 253 / 239, all at z9 to 10 |
| Circus, 1.5 s after | 214 204 188 200 / 141 260 146 / 205 153 151 |
| Cities page, Rome (2 flights) | 164 311 170 211 153 / 157 313 179 168 157 |
| Cities page, click at once | 321 204 275 154 / 311 271 342 184 / 323 195 193 192 158 |
| Last build, cities page, click at once (2 flights) | **993** at z10 and **494** at z19.7 / **833** 227 **434** |

- **Does the corner draw work? Yes.** After it, the town's arrival costs nothing at the Circus and 0 to 171 ms in Rome. Without it, 150 to 310 ms, in several pieces.
- **The stop at zoom 19 is gone on the cities page too**, where nothing is drawn ahead. There it is the faster worker: the town now comes in at zoom 15 to 16, in parts.
- What is left is the 0.2 to 0.3 s at zoom 10.

### What the still moment costs

From the map's first rest, a first visit: hills 0.8 to 1.1 s, the town in the worker 1.2 to 1.6 s, a first small draw of 0.19 to 0.26 s, then the big one of 0.83 to 1.16 s. **Everything is ready 4 to 5 s after the first rest.** A flight that leaves earlier just does the rest on the way; nothing breaks.
The big draw is one block (44 to 46 things at once). Handing them out over frames, say 5 at a time, would cut that stop up. People and the map's own movement stand still for it now.

### Is anything to be seen?

I compared every frame of the still moment with the one before, at normal and double sharpness. The first draw changes **exactly one pixel, bottom left, by 32 of 255, for one frame**. The big one changes nothing. No one will see it.

## 2. A slow laptop

As in check 10: the page and the workers 4 times slower, shaders not new. Two flights each, seconds from landing (minus is before).

| | Town in | People in |
|---|---|---|
| Rome, last build (check 10) | +8.2 +8.1 | +8.8 +8.7 |
| Rome, left after the still moment | **-4.5 -4.5** | -3.4 -3.5 |
| Rome, left 1 s after the map loaded | **-1.3 -1.5** | -0.05 -0.5 |
| Rome from the cities page, 1 s after | **+0.7 +0.3** | +1.3 +0.9 |
| Circus, last build (check 10) | +9.4 +9.6 | the crowd +9.5 +9.8 |
| Circus, left after the still moment | **-4.0 -3.9** | the crowd -2.5 -2.5 |
| Circus, left 1 s after | **-2.6 -1.4** | the crowd -2.5 -1.4 |

The check 10 rows were flown from the cities page (Rome) and from "/" (Circus). The still moment takes about 7 s in all on such a laptop.

## 3. From click to movement

`flyToCity('rome')` on the cities page, right after loading:

| | last build | this build |
|---|---|---|
| Ordinary visit | 95 104 ms | **152 146 137 ms** |
| First visit | 33 97 ms | **704 760 698 ms** |

The 0.7 s on a first visit replaces a stop of 0.8 to 1.0 s in the middle of the flight. A good trade, but a button could show that it was pressed.

## 4. The ordinary flight

Slowest frame from zoom 15.5 on, ms; 0 = no frame over 45. Three flights each, old and new in turn, each waiting for a quiet Mac. Between brackets the slowest of the whole flight.

| | last build | this build | frames a second |
|---|---|---|---|
| Rome, Chromium | 0 55 48 (60 55 63) | 0 0 74 (**108** 66 74) | 99 and **83** |
| Rome, Brave | 0 51 0 (57 57 58) | 92 0 0 (**92** 48 73) | 60 and 59 |
| Circus, Chromium | 51 52 0 (58 52 68) | 0 0 0 (88 47 54) | 109 and 96 |
| Circus, Brave | 48 0 62 (48 43 62) | 0 0 0 (45 46 60) | 60 and 60 |

- Close to the ground it is better: 10 of 12 flights without a frame over 45, last build 6 of 12.
- **The work has moved up, not away.** In Rome there are now pauses of 66 to 108 ms between zoom 11 and 15.5, where the last build had none over 45. The town also stands in the picture about 2 s longer, which costs frames a second.
- The town and people come in earlier: people 3.4 s before landing (was 2.3 to 2.9).

## 5. The pictures

- **Paving: better.** The pen rests in patches in Rome, Florence and Venice, and it looks drawn. Florence's square at the bottom is now almost bare. Paris still has every stone.
- **Painted windows: good.** Far and near, in the five start views and nine others, I saw none shining through a wall.
- **People: better.** Livelier streets, the three large hats are gone, Venice has colour, and the street in Paris is full.
- No black pixels in 33 views.

### Faults (percent from the left / from the top, start view)

New:
- Rome 55/23: a large brick-red patch with ragged edges on a far wall, right by the Colosseum. It looks like a stain or a hole.
- Cairo 41/50: about ten stalls in two closed rows across the street; nobody could get through.
- Cairo 44/80: three stalls so close that the awnings overlap, with people and a camel squeezed in between.
- Rome 59/56: stalls behind each other in the middle of the road, awnings overlapping.
- Florence 44/61: two awnings run into each other and stick out over the roof in front.
- Florence 55/76: a woman exactly in front of a rider and a loaded animal; it reads as one odd figure.
- Rome, Cairo, Florence, Venice: the stalls hold the same red pots or cones everywhere. The aubergines are gone, but it is not clear what is sold.

Still there:
- People right behind each other: Venice 62/75 (four, two in the same red gown) and Venice 54/62 (a cluster of about ten), Cairo 26/86.
- Florence 46/75: the small tip out of the wall, now with a red figure right behind it.
- Venice 89/81: the loose red awning, now in front of a man's legs.
- Cairo 71/42: a palm leaf through a roof.
- Console: `Image "chart-sea-grain" could not be loaded` (new build only).

### Astra, one thing an illustrator would still change

- **Rome:** the Colosseum's stonework is too clean and even: the blocks at 53/14, the same arches at 58/19 and the lower rows at 63/25. Uneven joints, a few odd stones, stains under some arches, and parts left unpainted.
  *My note:* Astra speaks of a ruin. In 210 it was in full use, so no missing stones or decay. The uneven pen and the unpainted parts do fit.
- **Paris:** the roof tiles, at 10/75, 70/70 and 90/78. Keep the black outlines, draw only scattered tile strokes, and let bare paper through.

Both say again what topped the list in check 10: too much is drawn, too evenly. The paving shows that the pen's rest works; **the roofs are next.**
