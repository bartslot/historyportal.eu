# Cities, check 10

Build `cfde8dcb8` against `cbd822798` (check 9), on the same Mac. Headless and muted, 1672 x 941. No repo code changed; the trials ran in the test browser only.

| Question | Answer |
|---|---|
| First visit | The longest stop in flight went from 0.8-1.0 s to **0.42-0.46 s** in Rome and **0.2-0.33 s** at the Circus |
| The stop in the still moment | **0.66 to 0.79 s**, one frame. The map does not visibly change |
| Does the still moment always come? | **No.** Fly off before the map's first idle and the hills are not warmed at all: 0.8 to 0.9 s at zoom 10 again |
| The Circus on landing | In 0.6 to 1.3 s before landing, in all 12 flights. What it waits for is **the worker: 3.4 s** |
| A slow laptop | **Town 8 to 9.6 s after landing.** Check 9 was wrong here, see 3 |
| Ordinary flight | 11 of 16 at or under 50 ms, the slowest 69 |

## 1. The first visit

Every shader's text made unique, as in check 9: **an imitation**, all shaders are new at once. Chromium, ms.

| | last build | this build |
|---|---|---|
| Rome, zoom 10 | 910 787 787 | 292 302 387 388 |
| Rome, the Colosseum | 805 810 811 | gone |
| Rome, zoom 19.2 (the town's first picture) | 494 438 431 | **461 444 420 427** |
| Circus, zoom 10 | 1015 876 873 | 208 202 202 201 |
| Circus, the Colosseum | 688 617 624 | gone |
| Circus, the town's first picture | 313 304 303 | 302 194 307 321 |

Four more flights to Rome and eight to the Circus with the new build gave the same picture (longest 422 to 442, and 203 to 334).

### The still moment

- The warm hills cost **one frame of 655 to 789 ms**, 1 s after they are switched on. They are on for 0.7 to 1.1 s and go off again at the next idle; the 4 s limit was not reached.
- Before that the page has its own start-up stop of 0.9 to 1.4 s, in both builds. So the start as a whole now stops for longer, before anything moves.
- **The picture:** during the flat hills 1.2 % (Rome's page) and 4 % (the cities page) of the pixels differ a little, at most 46 and 77 of 255: lines are drawn a touch softer. Straight after, the picture is exactly the one from before, 0 pixels different. See `still-before-during-after.webp`. By eye I see no change.

### Flying off soon after loading (two flights each)

| Flight starts | Rome, zoom 10 | Circus, zoom 10 |
|---|---|---|
| as soon as the map can fly | 797 788 | 877 861 |
| 0.5 s later | not flown | 878 214 |
| once the map has loaded | 284 384 | 206 202 |

In the first case `map.once('idle')` comes only after landing. The hills are then on, so `free()` says no, and the warming never happens on that page. Starting it at the first `load` or `render` instead of `idle` would catch more; so would letting the flight wait for it.
**Not looked at:** a real lesson page. The player flies the hidden map ahead to fetch its tiles, so the first idle can fall differently there.

## 2. The Circus: what the town waits for

Seconds from landing (minus is before), a typical first visit with this build:

| Step | From | To | Takes |
|---|---|---|---|
| Flight starts | -8.0 | | |
| Nothing: Rome is not "in view" until zoom 10 | -8.0 | -5.8 | **2.2** |
| Plan in, then the ground heights | -5.8 | -5.0 | 0.8 |
| Drawn plants, meanwhile | | -4.8 | 0.2 more |
| **The worker works the town out** | -4.8 | -1.5 | **3.4** |
| Set up on the page, in slices | | | 0.02 to 0.03 |
| Shaders linked | -1.4 | -1.2 | 0.25 |
| First draw | | | 0.2 to 0.3 |

So not the slices, the plants, the link or the draw. In the last build the hills' stop pushed all of this about 1 s later: town at +0.39, -0.34 and -0.02 s.
The +2 s of check 9 I did not see again in either build; the Mac was slower then.

### Inside the worker

A recording: `townWork` 3.67 s, of which `buildFarRoofsSteps` 2.79 s. **1.58 s of it is one small function: `inside` in `street-scene.js:294`** (does a point lie in the water?). For every point it walks all edges of every ring whose box holds the point.

### Two cures tried

| | Town in, Circus | Town in, Rome |
|---|---|---|
| As built | -0.6 to -1.3 | -2.2 to -2.6 |
| **Both** | **-4.0 -4.0** | **-3.8 -3.8** |

1. The edges in bands of 8 m from north to south, and only the point's own band looked at. Same rule, so it should give the same answers (I did not compare the towns). The worker then takes 2.0 s in place of 3.4.
2. `streetFor(rome)` called when the flight starts, not at zoom 10: 2.2 s gained at the Circus. In Rome it gains nothing, there it is called at once already.

Not tried, and probably worth more: starting it in the still moment, for the city the lesson is about. That is free time now.

With both cures Rome's longest stop also fell to 0.3 s, as the town's first draw moved away from the other work.

## 3. A slow laptop: a correction to check 9

In check 9 I said the people are in before landing with the processor 4 times slower. **That was wrong.** The browser's slowdown only slows the page, not its workers, and the town is made in a worker. Now I made the workers wait 4 times as long too. Shaders not new here, two flights each, seconds after landing:

| | Town in | People in |
|---|---|---|
| Rome | **+8.2 +8.1** | +8.8 +8.7 |
| Circus | **+9.4 +9.6** | the crowd +9.5 +9.8 |
| Rome, both cures | +2.3 +2.3 | +2.8 +2.9 |
| Circus, both cures | +0.7 +0.8 | +0.8 +0.8 |

Still an imitation of a slow computer, but a fairer one. Until then the class looks at the bare plan.

## 4. The ordinary flight

Slowest frame from zoom 15.5 on, ms; 0 = no frame over 45. Four flights each, old and new in turn, each waiting for a quiet Mac.

| | last build | this build | frames a second |
|---|---|---|---|
| Rome, Chromium | 50 59 48 47 | 48 49 45 50 | 97 and 99 |
| Rome, Brave | 57 58 56 54 | 69 53 0 53 | 59 and 60 |
| Circus, Chromium | 49 0 56 51 | 0 49 0 0 | 109 and 109 |
| Circus, Brave | 0 51 49 52 | 0 62 50 55 | 60 and 60 |

11 of 16 at or under 50 (last build 7 of 16). Chromium is there; Brave is not. The stop of 63 to 73 ms at zoom 10 is gone from the ordinary flights as well.

## 5. Astra: what gives it away as computer made

One picture per chat, five separate chats.

| | Place (left/top, percent) | What Astra sees |
|---|---|---|
| **Rome** | 68/10 | rows of nearly identical arches and panels on the Colosseum |
| | 16/29 | every roof tile drawn, evenly spaced |
| | 56/65 | figures with the same poses, proportions and blank faces |
| | 79/45 | windows and wall marks equally spaced and equally sharp |
| | 57/18 | far buildings as pale blurred shapes in place of a few open lines |
| **Cairo** | 46/59 | figures alike and stiff |
| | 25/43 | windows and ledges in nearly the same distance and sharpness |
| | 48/18 | brick lines spread evenly over the whole tower |
| | 75/62 | long unbroken perspective lines of roof and walls |
| | 66/12 | clouds with even scalloped edges |
| **Florence** | 40/43 | the same tile marks and dark edges over the whole city |
| | 50/59 | the bridge dead centre and symmetrical |
| | 51/55 | many people as small upright strokes |
| | 78/31 | the tower's stones as a regular grid |
| | 63/49 | evenly spaced horizontal lines in the water |
| **Paris** | 55/55 | the castle's stones and battlements all alike |
| | 18/58 | the same tile pattern and crisp edges on the near roofs |
| | 78/48 | windows, chimneys and timber too neat |
| | 51/83 | every paving stone outlined |
| | 52/90 | small stiff people without a gesture |
| **Venice** | 64/65 | people on the quay as alike dark shapes |
| | 46/72 | boat too sharp inside, with a flat blue shadow around it |
| | 87/61 | windows, shutters and brick patches repeated |
| | 53/35 | far roofs and windows so dense that they run together |
| | 55/20 | the cloud's cut-out edge |

**What comes back, most often first:**
1. **Everything is drawn, everywhere.** Tiles, stones and paving cover each surface to its edge. An illustrator draws a few by the edge or in the shade and leaves the rest to the wash.
2. **People are alike** (all five cities). Fewer, with clearer gestures.
3. **Windows and wall marks at even distances, all equally sharp** (Rome, Cairo, Paris, Venice).
4. **Outlines without a break** on roofs and walls.
5. **Clouds with a cut-out edge** (Cairo, Venice).

I agree with 1 to 3 when I look at the pictures. 1 also touches what bart asked for: pen gaps, "leave gaps for the imagination".

## 6. Faults (percent from the left / from the top, start view)

New:
- **People right behind each other, so that two bodies read as one:** Florence 49/91 (a red man with a white-hooded woman against his legs), Florence 52/78 (a stack of three or four), Cairo 33/88 (one man with two heads and three arms), Rome 60/93 (a row on the kerb).
- Rome 44/87: three men in one group with the same very large brown hat, two of them in the same tunic.
- Rome 50/75, Cairo 41/64: the goods on some stalls look like aubergines and red peppers. Aubergines were not known in Roman Italy, and peppers came from America after 1492. Grapes, figs or pomegranates would do.
- Venice 58/76 to 74/96: nearly everybody in black.
- Paris 54/90: two people wear the same dress in the same pose; most people walk half hidden under the left roofs while the street itself is empty.

Still there:
- Florence 46/77: the roof tip out of the wall, now very small.
- Paris 53/29: the heap of small roofs behind the gate.
- Venice 89/81: the loose red awning.
- Cairo 37/40: the palm over the bay windows.
- Console: `Image "chart-sea-grain" could not be loaded` (new build only, also in check 9).

Better: the arms hang naturally, the stall poles are thin and light, more people stand in full near the eye, and the squeezed sand at the Forum is nearly gone. No black pixels in 38 views of six places.
