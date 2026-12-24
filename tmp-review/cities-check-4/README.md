# Cities, check 4

Build `dea98ef75`, against the build of check 3 (`4607c4264`), both served on the same Mac and measured in turn.
Headless and muted, Chromium and Brave, 1672 x 941. No repo code changed.

| Question | Answer |
|---|---|
| Faster than the last build? | Yes in all three cities. Rome most: 19 to 11 ms a frame while moving |
| Worry 1: more hitches on repeat flights to Paris? | Did not hold |
| Worry 2: more hitches on repeat flights to Venice? | Did not hold |
| Black pixels | None. 13 cities and the Circus Maximus, both browsers |
| Flights land right the first time | 30 of 30. The last build still swung on 4 of 10 in the same test |
| Astra, overall | Rome 7.5, Venice 7.2, Cairo 7, Florence 6.8, Paris 6, Isfahan 6, Circus Maximus 6 |

## 1. Speed

Old build → new build. Three rounds a build and browser; two repeat flights a round. Nothing else ran on the graphics chip.
"Hitches" are frames over 50 ms, the average per flight. "Worst" is the single slowest frame in all six repeat flights.

| City, browser | ms still | ms moving | first flight fps | first hitches | repeat fps | repeat hitches | repeat worst ms |
|---|---|---|---|---|---|---|---|
| Rome, Chromium | 16.9 → 10.5 | 19.0 → 11.2 | 61.6 → 69.2 | 20.0 → 15.0 | 75.6 → 86.8 | 4.5 → 1.2 | 90 → 116 |
| Rome, Brave | 16.9 → 10.3 | 18.6 → 11.1 | 46.6 → 48.9 | 16.0 → 12.0 | 55.9 → 60.1 | 3.7 → 0.2 | 82 → 53 |
| Paris, Chromium | 17.7 → 14.9 | 19.1 → 16.0 | 63.9 → 64.6 | 16.7 → 18.3 | 76.5 → 80.6 | 1.8 → 1.8 | 78 → 80 |
| Paris, Brave | 16.2 → 14.0 | 17.7 → 15.2 | 47.5 → 48.4 | 17.3 → 17.0 | 55.7 → 58.7 | 1.3 → 0.7 | 72 → 93 |
| Venice, Chromium | 9.7 → 8.9 | 10.6 → 9.3 | 74.5 → 75.8 | 19.3 → 19.0 | 95.1 → 99.6 | 0.5 → 0.0 | 64 → 42 |
| Venice, Brave | 9.6 → 8.4 | 10.2 → 8.9 | 49.5 → 49.8 | 12.0 → 10.0 | 60.0 → 60.1 | 0.3 → 0.2 | 56 → 51 |

- **The two worries.** They came from one run each in check 3 (Paris 2 → 11 hitches, Venice 1 → 5). Over 12 repeat flights a
  city on each build, Paris averages 1.6 → 1.3 and Venice 0.4 → 0.1. Not seen again.
- **What is left is the first flight.** 10 to 19 hitches in every city, about the same as before outside Rome. Merging the sources
  does not touch that. Paris has the most room: 1.37 million triangles, against 0.60 million in Rome.
- One first flight to Rome in Brave had a single 509 ms frame, at zoom 13.2. It did not come back in the other two rounds.
- The flight to the Circus Maximus: Chromium 73 fps, 11 and 13 hitches, worst 64 and 79 ms. Brave ran next to two other
  browsers, so its number is not used.
- Not measured: a school laptop. These are Mac numbers.

## 2. Black pixels

121 in every picture. That is the page's own text, the same count as in check 3; no black roofs, walls or ground.
13 cities x 5 views x 2 browsers, and 6 views of the Circus Maximus x 2 browsers.

## 3. Landing

- **30 of 30 land right the first time**: 13 cities in both browsers, and Isfahan four times more. One stop per flight, at 7.0 to
  7.1 s, on the planned zoom and tilt.
- Control, same script on the last build, 10 flights: Rome, Constantinople, Cairo and Florence stopped wrong and swung right
  0.5 s later (Rome 58 to 77 degrees tilt). So the test does see the fault, and the new build does not have it.
- Isfahan: right in 6 of 6. It also landed right twice on the last build this time, so its fault was never there on every flight.
- After landing the ground height still settles by up to 0.2 m. The picture moves 0 to 2 pixels. Not visible.

## 4. Astra (blind)

Same questions as check 3. One city per question, live view above the reference painting. Astra's scores move about half a point
between runs on the same picture, so read smaller changes as no change.

| View | pavement | roofs | walls | line | wash | skyline | overall | check 3 | reads as 3D (10 = surely) | check 3 |
|---|---|---|---|---|---|---|---|---|---|---|
| Rome | 7 | 8 | 7 | 8 | 8 | 8 | **7.5** | 7 | 5 | 7 |
| Venice | 7 | 7 | 7.5 | 8 | 8 | 6.5 | **7.2** | 6 | 5 | 7 |
| Cairo | 6 | 7 | 7 | 8 | 8 | 6 | **7** | 6.8 | 6 | 7 |
| Florence | 6 | 7 | 6 | 7 | 8 | 7 | **6.8** | 7 | 6 | 7 |
| Paris | 5 | 7 | 7 | 6 | 6 | 5 | **6** | 6.5 | 7 | 8 |
| Isfahan | 6 | 6 | 7 | 6 | 6 | 5 | **6** | 6 (check 2) | 8 | not asked |
| Circus Maximus | 4 | 6 | 7 | 7 | 6 | 5 | **6** | new | 8 | new |

Venice is the clear win (a point up). All five cities asked twice read less as a 3D program.
Rome and the Circus were judged against a style painting of another subject; there is no approved painting of either.

### The five changes per view

Places are percent from the left, percent from the top. "Mine" is my own look at the same picture: agreed, or why not.

**Rome**
1. Street, 43-72 / 28-98: smaller, tighter stones towards the Colosseum. +0.7. Mine: agreed.
2. Far street, 52-68 / 25-55: less detail and colour far off, deeper shadow in front. +0.5. Mine: agreed.
3. Roofs, 0-43 / 23-42 and 70-100 / 29-48: tile rows follow each roof face. +0.4. Mine: small, the rows mostly do.
4. Front walls, 0-43 and 75-100 / 35-92: brick, worn plaster, stone blocks, contact shadow. +0.3. Mine: agreed, the left wall is bare.
5. Colosseum, 54-88 / 5-27: weathering, darker arches, a firmer foot. +0.3. Mine: agreed on the arches; the foot is behind houses.

**Circus Maximus**
1. Ground left of the Circus, 5-35 / 35-78: paving, tracks, walls, people. +0.8. Mine: agreed, see "The Forum is empty" below.
2. Skyline, 0-100 / 8-32: hills and far city clearer. +0.6. Mine: agreed; there is no blue sky at all in this view.
3. Loose houses, 0-25 and 70-100 / 25-70: group them into streets. +0.5. Mine: agreed.
4. Circus and palace walls, 10-98 / 42-88: stone, openings, cast shadow. +0.4. Mine: agreed on shadow; openings are there.
5. Darker pen on Circus, palace and main roads, 12-88 / 30-90. +0.4. Mine: the Circus has it; the roads do not.

**Paris**
1. Gate and road, 55 / 63: road edges and paving do not run to one point. +0.8. Mine: agreed.
2. Skyline, 50-80 / 10-30: churches and towers apart from the roofs. +0.6. Mine: agreed.
3. Front roofs, 10-90 / 35-95: fewer collisions (25, 55, 78 from the left), simpler planes. +0.5. Mine: agreed.
4. Fortress walls, 40-70 / 35-70: one block size, deeper shadow. +0.4. Mine: agreed.
5. Whole frame: warm wash in front, clear cool shadow. +0.4. Mine: agreed.

**Venice**
1. Quay, 48-82 / 42-100: uneven stone, softer colour changes. +0.5. Mine: agreed.
2. Front houses, 62-100 / 25-90: shadow under eaves, awnings, in doors and windows. +0.4. Mine: agreed.
3. Bridge, 22-50 / 28-48: posts too evenly spaced. +0.4. Mine: small; the bridge is now one of the best things in the picture.
4. Skyline, 25-75 / 20-40: more towers, domes and roof heights. +0.3. Mine: agreed.
5. Walls and roofs at the left, 5-35 / 22-65: brick marks, stains, broken wash. +0.3. Mine: agreed.

**Florence**
1. Bridge paving, 50 / 60: the paving lines drift. +0.8. Mine: agreed.
2. River walls and bridge edges, 46-66 / 48-67: edges kink where they meet. +0.6. Mine: agreed, see the grass strip below.
3. Front roofs, 0-40 and 68-100 / 60-100: too large and flat. +0.5. Mine: agreed for the right one.
4. Windows and ridges, 15-85 / 18-55: steadier pen. +0.4. Mine: a matter of taste, the wobble is on purpose.
5. Skyline, 45-60 / 0-35: dome larger and freer; the tower at the right is cut by the frame. +0.4. Mine: agreed on the tower.

**Cairo**
1. Street, 42-60 / 42-100: carts, goods, animals, awnings, more people. +0.6. Mine: agreed.
2. Mosque, 48-67 / 3-35: a clearer Cairo outline. +0.4. Mine: needs a source check, not a taste call.
3. Wind catchers on the roofs, 70-94 / 20-52, "modern-looking". +0.3. Mine: **not agreed**, wind catchers belong in old Cairo. They may read better smaller.
4. Bare walls, 20-42 / 35-82 and 78-100 / 36-86: worn plaster, brick courses, dust. +0.25. Mine: agreed, the right wall is empty.
5. Street colour, 39-59 / 48-100: warm sand in place of cool grey. +0.2. Mine: agreed.

**Isfahan**
1. Square, 50 / 42: paving, canals, walls and trees to one point. +1.0. Mine: they do share one point; what is missing is paving and people.
2. Mosque, 53 / 25-36: sharper, blue tile, strong dome and portal. +0.8. Mine: agreed, the biggest gain here.
3. Canals and trees, 5-37 and 64-95 / 43-68: even spacing. +0.6. Mine: no fault seen from this view; close by there is one, below.
4. Front building, 28-58 / 55-99: clearer roof and dome shapes. +0.5. Mine: agreed.
5. Far city and hills, 0-100 / 12-32: more low houses, a cleaner horizon. +0.4. Mine: agreed.

Astra also calls the tall pole on the square an error. It stands for the polo and archery pole of the time; it only needs a source note.

## 5. Faults I found, in order

`faults.webp` shows them, three to a row.

1. **The Forum is empty** (row 1, left; Circus view at 14 / 36 and 15 / 45). The two big blank patches are the *Forum Romanum* and the
   *Imperial fora* in Rome's `plan.json` (`open_ground` 0 and 1). They are drawn as flat paving with nothing on it, on purpose until
   they are built. In this view it is the first thing you see after the Circus, and a history teacher will ask.
   Until the temples and basilicas are there: draw the paving stones the squares elsewhere have, the Sacred Way across, and people.
2. **The Circus stands in a sparse suburb** (row 1, middle). Boxy houses on bare sand, at angles, no streets; dense town stops
   behind the palaces. `open_ground` 6 (the streets round the Circus) is also flat paper.
3. **Isfahan's canals lose their water close by** (row 2, middle; tilt the start view down). Only short blue pieces show,
   between long dry ones. It looks as if the ground lies over the water; I did not trace it further.
4. **Isfahan's square is empty and its mosque pale.** A few dozen tiny people on a very large square; the mosque has flat blue and no pen.
5. **Florence: a strip of grass across the road** where the old bridge meets the far bank (row 1, right).
6. **Venice: a piece of quay paving lies on the water**, and the quay at the foot of the bridge has no stones (row 3, left).
7. **Paris: dark dashes on the river**, right half, and a few brown ones (row 2, right). Seen in check 3 as well.
8. **Palace garden on the Palatine: a flat pale green sheet** over half of the court (row 3, middle).
9. **Cairo: a tree comes through a house wall** at 24 / 64 (row 2, left). Seen in check 3 as well.

Good now: the Venice bridge as one roofed bridge with shops, the Paris bridge with real houses (row 3, right), the Paris gate, people
in groups, blue water in the canals from the start view.

## 6. What I would do next

1. Forum Romanum and the imperial fora, then the streets round the Circus Maximus. Biggest gap, and in the view Bart asked for.
2. Isfahan: canals, mosque in pen and tile, people on the square. Lowest score with Paris, and most like a 3D program.
3. The small faults 5 to 9 in one round.
4. Paris: gate and road, skyline. Then first-flight hitches, in Paris first.

## Files

- `rome`, `venice`, `cairo`, `florence`, `paris`, `isfahan`, `circus` (`.webp`): the start views Astra saw
- `circus-down`, `circus-side`, `isfahan-pavement`: the views with the faults
- `faults.webp`: nine close-ups
