# Check 68 of the 3D cities

Two builds: `e15463464` (points 1 to 4, and some of 5) and `9cafcae55` (looks, worn earth, Astra, Rome's stop again). Mac graphics chip, headless and muted, 1672 x 941. Pictures: `sheet.webp`.

## In short
- **Right:** one ground stack everywhere, Rome's stop about 55 ms, memory back below the older builds in Chrome, layers return to their places, the drawn territory shows, the water strokes turn softly and the map then stops drawing, Carthage's sheds stand dry, Baghdad's field is good.
- **Still wrong:** Venice has the pale band again from 200 m up, and Babylon's grass still repeats visibly from about 50 m.
- **Not covered:** frame time and the cost of the worn earth in ms (on battery throughout).

## 1. Rome's stop and stacks
1.5 MB/s, page bundled. Longest frame from just before to 1.2 s after the hills arrive.

| build | runs (ms) | middle |
|---|---|---|
| `ebf15aefb` (check 67) | 13 runs, 87 to 241 | 181 |
| `e15463464` | 71, 53, 108, 52, 38, 76, 40 | 53 |
| `9cafcae55` | 40, 38, 57, 52, 69, 73, 59, 46, 45 | 52 |

- In the frame in which the hills arrive (one counting run): 23 new 1024 pictures, 68 rounds of smaller copies, 5,349 draw calls (was 60, 150, 5,969).
- Stacks: **1 in all 13 towns** at the start view, and 1 at every zoom from 10 to 20 on flights to Rome and Paris and back.
- Three runs in a row of `e15463464` had a second, longer pause 1.3 to 1.5 s after the hills: 141, 472 and 343 ms. It did not come back in nine runs of `9cafcae55`. The Mac was swapping at the time, so I think that was the machine, but I have not proved it.

## 2. Memory, Rome to Paris (`e15463464`)
Page plus graphics process, about two samples a second, so short peaks can be missed. Three runs each, MB.

| | total peak | middle | check 67 | before that | graphics process, highest |
|---|---|---|---|---|---|
| Chrome | 3742, 4111, 3826 | **3826** | 4345 | 3988 | 1798, 1817, 1817 |
| Brave | 4010, 4039, 3920 | **4010** | 4266 | 3955 | 1667, 1742, 1674 |

The graphics process is steady and about 500 MB lower than in check 67. The page's own share swings by some 350 MB from run to run, which explains the 4111.

## 3. Layer order (`e15463464`)
- Down into Rome and up again: same order as before. Down a second time, on to Paris, back to Rome, up again: the same order each time.
- With hills on, `chart-tufts`, `chart-ridges` and `territory-ink` lie above the last flat layer, in that order; without hills they are back in place.
- After leaving, Rome's 52 ground layers stay in the style. They did not disturb the order.
- **Drawn territory** (Roman Empire, year 210): border and etching show at zoom 5.5 without hills, at zoom 11 and 13 with hills, and again at 5.5 after a visit to Rome.
- One thing to know from the code: `gather()` only looks again when the *number* of layers changes. If one layer goes and another comes between two frames, a new one in between would be missed. I did not see it happen.

## 4. Turning by 180 degrees (`e15463464`)
- Hormuz and Venice: no jump. After an instant turn the change between pictures grows and fades like a wave (0.1, 0.6, 1.4, 1.5, 0.9, 0.2 grey levels) and is over in about 1.5 s. In a steady turn it finishes within about 1.6 s of standing still.
- Halfway, the old and new strokes lie mixed in small flecks. In a still that looks grainy; it lasts well under a second.
- **It stops drawing.** At zoom 15.9 the count goes to 0 frames a second within 1.6 s in all three towns. Closer in it stays at about 25 a second, the same as before the turn: from zoom 16.8 the walking people keep the map drawing.
- **Constantinople:** the drawn water covers only part of the coast. Beyond it lies the map's own water, whose small strokes do not turn. Looking south over the sea, they run at the viewer.

## 5. Looks
**Carthage** (`e15463464`): eight views round the harbour, no water behind the sheds any more. Beside the way out, the ends of the ring wall stick out over the water.

**Baghdad** (`e15463464`): no palm shadows without palms in three views. The worn ground is good and does not repeat visibly.

**Bare streets of Babylon and Carthage** (`e15463464`): four views each, ragged ends, no holes, no wrong colours.

**Constantinople's grass edge** (`e15463464`): one clear close view: crisp, torn edge, no steps. Where the drawn shore ends, flat beige and ochre fields meet the water without any bank.

**Venice, pale band:** yes, it was a fault. The line on the horizon stood in the right place, but the map's ground stopped short of it. MapLibre draws its ground only to about 85 % of the way to the horizon (`getMercatorHorizon`, factor 0.85), and the sky's cream colour filled the gap.
- `9cafcae55`: gone at 40, 75 and 90 m, also looking west. The sea there is one flat tone, a shade paler than the lagoon.
- **At 200 m it is back**, as a grey-white band. So the new sea seems to fade out with height before the horizon leaves the view.
- Also at 200 m: the lagoon changes colour along a visible slanting line, with olive patches behind it.

**Rome, zoom 10 to 13** (`9cafcae55`): the straight edge of the hill shade is gone, and the shade comes in softly from about 12. It is faint east of Rome. Still there: a thin, straight, L-shaped line in the sea south of Ostia, at zoom 10, and in the earlier build also at 11 and 13. It looks like the edge of a coast piece.

**Worn earth** (`9cafcae55`), from 30, 100 and 300 m at the edge of town:

| | change in the picture at 30 / 100 / 300 m (grey levels) |
|---|---|
| Babylon | 3.7 / 1.9 / 2.3 |
| Carthage | 5.6 / 3.9 / 2.8 |
| Cairo | 6.1 / 3.3 / 1.8 |
| Paris | 4.2 / 3.1 / 1.7 |

- No visible repeat in these twelve pictures.
- It lies under fields, water, roads and streets, by layer order and in the pictures.
- It comes in softly: in Paris 0 at zoom 16, then 0.7, 1.3, 1.9, 2.4 and 2.9 at zoom 17. Babylon, Carthage and Cairo rise the same way, to 2.6, 4.0 and 2.1.
- Taste: round Paris the ground is now mostly brown and dry. For a northern town, more green would suit it.

**Babylon's grass** (`9cafcae55`): from 150 m no repeat to see. From 48 m, at the spot of check 67, **the same patch still repeats in clear rows**; the blots only cover a few places there and are too pale to break it.

## 6. Frame time
Not measured: on battery from start to finish. The same goes for the cost of the worn earth.

## 7. Astra (`9cafcae55`, start views, one at a time)

| | mark | most computer-made, in Astra's order |
|---|---|---|
| Baghdad | 8 | cloud at the top right (1490, 75); bridge (1090, 635); market stalls and crowd (1120, 805) |
| Hormuz | 8 | minaret, too regular brick bands (1420, 150); mosque front, equal battlements and arches (1510, 470); market figures look stamped (900, 560) |
| Venice | 7 | cloud at the top right (1580, 35); evenly spaced water strokes (520, 740); large cream house, too regular (1390, 500) |
| Babylon | 7 | right wall, bricks and bands too even (1350, 600); gate, very symmetrical, repeated animals (790, 230); hard straight shadow on the road (850, 650) |

In check 66 Venice, Hormuz and Baghdad each had an 8. Astra's marks swing by about a point, so Venice's 7 is not a clear step back. Two clouds, two sets of market figures and two straight brick surfaces return in the lists.

## The Mac's disk
Between 2.8 and 6.5 GB free during the check. I stopped once, when it went under 3 GB, and made the rest of the pictures after space came back. Memory was only measured with 5 GB free, without recordings.
