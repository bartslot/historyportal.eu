# Cities, check 6

Build `1c7f34395` against the build of check 5 (`4b363a091`), served on the same Mac and measured in turn.
Headless and muted, Chromium and Brave, 1672 x 941. No repo code changed.

| Question | Answer |
|---|---|
| The freeze | **Gone.** 26 drags in 7 places, two browsers, and 5 in a real lesson page |
| Faster? | Paris draws 24% quicker. The rest is about equal; Rome and the Circus gained one hitch of about 0.1 s near landing |
| Walls missing | None |
| Black pixels | None. 13 cities, the Circus and the Forum, both browsers |
| Faults of check 5 | 8 of 10 gone, 1 half, 1 still there |
| Astra, old against new | New: Isfahan, Circus, Forum. Old, both times asked: **Paris, Venice**. No clear answer: Rome, Florence, Cairo |

## 1. The freeze

| Drag with the right button | Chromium | Brave |
|---|---|---|
| Slow, 7 places (Rome, Paris, Venice, Florence, Cairo, Isfahan, Forum) | 7 of 7 fine | 7 of 7 fine |
| Quick | 7 of 7 fine | 5 of 5 fine (not run: Venice, Florence) |
| Last build, Rome, as a control | hangs at 70.5 | |

**In a lesson.** I opened the published lesson "The Colosseum" in the real player, with this build's own files in place of the old ones,
and all writing to the server blocked.

| Lesson page | Result |
|---|---|
| This build: Rome, Paris, Venice (Chromium), Rome, Cairo (Brave) | fine |
| Last build: Rome | hangs at 70.5, so the test does catch it |
| This build without `?lookTest=street`, as a class gets it today | fine; the map stops at zoom 17 and tilt 60 and never gets near the angle |

That last line also means **a class does not see the street view yet**: it is still behind `?lookTest=street`.
Not tested: two fingers on a real tablet.

## 2. Speed

Last build → this build. Three rounds, two repeat flights a round, nothing else on the graphics chip.
"Hitches" are frames over 50 ms, average per flight; "worst" is the slowest frame of all rounds.

| View, browser | ms moving | first fps | first hitches | first worst ms | repeat fps | repeat hitches | repeat worst ms |
|---|---|---|---|---|---|---|---|
| Rome, Chromium | 10.2 → 9.9 | 84.6 → 96.6 | 3.3 → 5.0 | 67 → 103 | 92.4 → 93.0 | 0.2 → 0.0 | 73 → 42 |
| Rome, Brave | 9.8 → 9.7 | 59.0 → 58.7 | 2.3 → 4.0 | 62 → 90 | 60.1 → 60.1 | 0.0 → 0.0 | 32 → 46 |
| Paris, Chromium | 14.7 → 11.1 | 78.5 → 83.6 | 9.3 → 11.3 | 129 → 89 | 83.8 → 88.8 | 1.2 → 2.8 | 92 → 65 |
| Paris, Brave | 13.4 → 10.4 | 56.5 → 56.5 | 8.0 → 8.0 | 83 → 110 | 58.7 → 59.2 | 1.0 → 1.0 | 65 → 60 |
| Venice, Chromium | 8.5 → 8.3 | 93.9 → 93.4 | 5.0 → 6.0 | 73 → 73 | 102.1 → 102.9 | 0.3 → 1.0 | 56 → 56 |
| Venice, Brave | 8.5 → 7.9 | 59.0 → 58.4 | 2.0 → 4.0 | 95 → 149 | 60.1 → 60.1 | 0.0 → 0.0 | 29 → 30 |
| Cairo, Chromium | 10.2 → 9.6 | 90.0 → 91.1 | 3.0 → 3.3 | 64 → 65 | 94.3 → 95.5 | 0.8 → 1.2 | 53 → 60 |
| Cairo, Brave | 9.8 → 9.3 | 59.6 → 59.7 | 2.0 → 2.0 | 64 → 62 | 60.1 → 60.2 | 0.0 → 0.0 | 32 → 34 |
| Isfahan, Chromium | 10.2 → 9.9 | 94.3 → 93.2 | 2.3 → 1.7 | 57 → 54 | 98.3 → 96.7 | 0.0 → 0.0 | 26 → 46 |
| Isfahan, Brave | 9.9 → 9.6 | 59.7 → 59.8 | 1.0 → 1.0 | 68 → 63 | 60.1 → 60.2 | 0.0 → 0.0 | 27 → 28 |
| Circus, Chromium | 11.4 → 11.6 | 99.0 → 106.8 | 2.0 → 2.0 | 68 → 107 | 103.7 → 102.3 | 0.0 → 0.0 | 21 → 20 |
| Circus, Brave | 10.9 → 10.9 | 59.4 → 59.0 | 2.0 → 3.3 | 73 → 92 | 60.1 → 60.1 | 0.0 → 0.0 | 25 → 28 |
| Forum, Chromium | 7.3 → 7.5 | 111.5 → 113.0 | 2.3 → 2.7 | 65 → 76 | 115.0 → 113.3 | 0.0 → 0.7 | 36 → 60 |
| Forum, Brave | 7.3 → 7.6 | 59.2 → 59.2 | 3.0 → 2.7 | 83 → 77 | 60.1 → 59.9 | 0.0 → 0.7 | 41 → 52 |

- **Paris:** 1.42 million triangles → 0.91. Leaving out hidden walls works. The start view moved as well, so part of the gain may be the view.
  At zoom 16.3 the slowest frame is now 68 to 78 ms; the 226 to 239 ms of check 5 did not come back in either build.
- **Rome, new:** one frame of 84 to 103 ms at zoom 17.3 to 17.9, in all six first flights. The last build did not have it there. The Circus has one of
  89 to 107 ms in all six too (last build 65 to 73). My guess is the new quarter of houses round the Circus; I did not trace it.

**A slow laptop, imitated** (processor four times slower, small extra load on the graphics chip, 1366 x 768; two runs each, fps). The comparison counts, not the number.

| City | first flight | frames over 100 ms | standing still | repeat flight | over 100 ms |
|---|---|---|---|---|---|
| Rome | 37 → 43 | 11 → 5 | 119 → 120 | 62 → 57 | 0 → 2 to 3 |
| Paris | 47 → 47 | 4 → 5 or 6 | 87 → 117 | 76 → 76 | 0 → 0 |

## 3. Walls left out

I drew 18 poses per place twice: with the hidden walls left out, and with every wall kept. All round in steps of 30 degrees, closer, further and
from above, after a turn of 150 degrees in one jump, which is harsher than any drag. Chromium: six cities, Circus and Forum. Brave: Rome, Paris, Cairo.

- **At rest:** the pictures differ no more than two pictures of the same view do (people, water).
- **In the first frame after the jump:** the same houses stand in the pairs I looked at (Rome and Paris). What differs is fine detail near by, which arrives a moment later.

## 4. Black pixels

**121 in every picture**, the page's own text: 13 cities x 5 views, 6 views each of the Circus and the Forum, both browsers.

## 5. Astra, side by side

Order mixed. I asked five pairs a second time with the order turned round and fresh pictures.

| View | first time | second time | so |
|---|---|---|---|
| Isfahan | new | | **new**: blue tiles, market, canals |
| Circus | new | | **new**: sky, mountains, town round it |
| Forum | new | | **new**: a city behind it, nothing floats |
| Paris | old | old | **old**: castle, river and town could be seen; now roofs hide them |
| Venice | old | old | **old**: more people, stalls and house fronts near by |
| Rome | new, but the old picture had the page's buttons in it | old | no answer |
| Florence | old | new | no answer |
| Cairo | old | new | no answer |

**Drawn or 3D?** Do not use these numbers. For the same pictures Florence got 7 and then 9, Venice 3 and then 7, Cairo 4 and then 7 (10 = surely 3D).
What Astra names each time is the same: repeated windows and roofs, people alike, even spacing.

### Three changes per view

Places are percent from the left, percent from the top, in the new picture. "Mine" is my own look.

| View | Change | Mine |
|---|---|---|
| **Paris** | 1. Front roofs smaller, more street, 52 / 78 | Agreed, the biggest one |
| | 2. Gate and towers larger and clearer, 52 / 37 | Agreed. A camera a little higher or further on does 1 and 2 together |
| | 3. Carts and stalls in the street, 50 / 62 | Agreed |
| **Venice** | 1. Tower cut off by the frame, 88 / 8 | Agreed, third round in a row |
| | 2. Fill the lower right corner, 78 / 70 | Agreed: the old view had shops there. See new fault D |
| | 3. Bridge: deck, roof and posts clearer, 36 / 34 | Small |
| **Rome** | 1. Street life: sellers, animals, a cart, 52 / 70 | Agreed |
| | 2. More poses and dress in the crowd, 57 / 49 | Agreed |
| | 3. (Astra named the map buttons) | Mine instead: the far left wall fills a quarter of the picture |
| **Florence** | 1. Far houses less alike, 55 / 28 | Agreed |
| | 2. Shops on the bridge less even, 51 / 58 | Agreed |
| | 3. People: more poses and dress, 52 / 70 | Agreed |
| **Cairo** | 1. A fort or palms on the horizon, 12 / 20 | Good, but only with a source |
| | 2. More market in the street, 42 / 58 | Agreed |
| | 3. Large bare roofs in front, 75 / 68 | Agreed, and the first one to do: the right half is mostly blank |
| **Isfahan** | 1. Buildings at the far side, 50 / 17: more of their own shape | Small, the mosque is good now |
| | 2. Tents and stalls less alike, 47 / 56 | Agreed |
| | 3. Trees and canal less even, 77 / 54 | Trees yes. The canal was straight |
| **Circus** | 1. Far roofs less alike, 35 / 42 | Agreed |
| | 2. More wash and contrast in the middle, 53 / 40 | Agreed |
| | 3. Front houses calmer, 70 / 72 | Agreed |
| **Forum** | 1. Far town and hills clearer, 63 / 19 | Agreed, it is very pale |
| | 2. People: more poses, spacing, 20-65 / 48-82 | Agreed |
| | 3. (Astra named the map buttons) | Mine instead: the statue, fault B |

## 6. Faults

### Of check 5 (`old-faults.webp`: left the last build, right this one)

| Fault | Now |
|---|---|
| Florence: grass across the road at the bridge | **Gone** |
| Isfahan: canals lose their water close by | **Gone** |
| Paris: dark dashes on the river | **Gone**, only faint strokes |
| Venice: loose paving on the water | **Gone**, and the quay runs straight to the bridge |
| Palatine: flat green gardens | **Gone**, beds and paths. The row in the picture shows another spot, because the view moved; see `circus.webp` |
| Circus: loose houses, no streets, no blue sky | **Gone** |
| Isfahan: pale mosque | **Gone** |
| Forum: floating chariot | **Gone**, it stands on the temple's front |
| Forum: statues of blocks | **Half.** Good from the side (`forum-side.webp`). In the start view the horse is seen from the front and is a lump, 39 / 64 |
| Forum: white tops on the platform and the arch | **Still there** |

The desert behind the Forum is filled with houses; a strip of bare sand is left at 80 / 27.

### New (`new-faults.webp`, in this order)

- **A. Circus, 40-54 / 28-35:** a pale green field lies over a piece of the town. The roofs' pen lines show through it, without colour.
- **B. Forum, 39 / 64:** the horse from the front, see above. It is the middle of the picture. Turning it a quarter would solve it.
- **C. Florence, 27-45 / 92-100:** a blurred patch of ground with one large stone, in front of the house.
- **D. Venice, 78-100 / 85-100:** very large, blurred paving in the corner next to the sharp small paving. The last build has a small strip of it.
- **E. Forum, 80 / 27:** the bare sand.
- **F. Cairo, 6 / 96 and 35 / 96:** people as white shapes without a face or fold. They were there before too.

## 7. What I would do next

1. Paris and Venice: move the start views, or put the old ones back. The build is better there, the picture is not.
2. A, B and D: three small ones that everyone will see.
3. Cairo: the bare roofs in front.
4. The hitch near landing in Rome and at the Circus.
5. People: more poses. Astra names it in Rome, Florence and the Forum.
