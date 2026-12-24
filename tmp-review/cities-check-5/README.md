# Cities, check 5

Build `4b363a091`, against the build of check 4 (`dea98ef75`), both served on the same Mac and measured in turn.
Headless and muted, Chromium and Brave, 1672 x 941. No repo code changed.

| Question | Answer |
|---|---|
| **New, and first to fix** | **Tilting the map down with the mouse freezes the page for good.** Every place tried; the last build does it too |
| Faster than the last build? | Yes. First flights stutter 2 to 8 times in place of 13 to 18 |
| Slow laptop (imitated) | Rome first flight 19 → 38 fps, Paris 23 → 52 |
| Workers start? | Chromium, Brave with Shields on, and Safari's engine: all, no errors |
| Black pixels | None. 13 cities, the Circus and the Forum, both browsers |
| Ground over streets or water after landing | Not seen. On a very slow line there is 1 to 2 s of bare ground without houses |
| Astra, old against new side by side | New better in 4 of 4 (Paris, Cairo, Venice, Florence) |
| The nine faults of check 4 | 2 gone, 4 better, 3 unchanged |

## 1. The freeze (fix first)

**What happens.** Hold the right mouse button and tilt the view down. At one exact tilt the page stops answering; after a while the
browser kills the tab. No message, and a reload is the only way out.

**Where.** With a slow drag: Forum, Rome, Paris, Venice, Florence, Cairo and Isfahan, 7 of 7 places (Chromium; the Forum in Brave
too). With a quick drag: 3 of 6. The last build freezes at Rome's start view in the same way, so this is not new.

**Why.** MapLibre's `getVisibleUnwrappedCoordinates` loops without end when the top edge of the screen lies exactly on the horizon:
pitch + fov / 2 = 90. Dragging moves the pitch in half degrees, and every city view has a whole number for its fov, so the exact
value is on the way down:

| View | fov | froze at tilt | last tilt that answered |
|---|---|---|---|
| Rome | 40 | 70 | 70.5 |
| Forum | 44 | 68 | 68.5 |
| Paris, Cairo | 46 | 67 | 67.5 |
| Venice | 52 | 64 | 64.5 |
| Florence | 42 | 69 | 69.5 |
| Isfahan | 35 | 72.5 | 73.0 |

**Cure, tested.** A fov that is not on the half-degree grid: 40.3, 46.3 and 44.3 tilt all the way down without a stop in Rome, Paris
and the Forum. One place to do it for all: where `map-landmarks.js` sets `view.fov`. Zoom buttons and scroll wheel do not cause it.
Not tested: two-finger tilt on a tablet, and the map inside a real lesson, which goes through the same `map-landmarks.js`.

Quickest way to see it: `views.forum`, then `map.jumpTo({ zoom: 20.25, pitch: 68 })`.

## 2. Speed

Old build → new build. Three rounds a build and browser, two repeat flights a round, nothing else on the graphics chip.
"Hitches" are frames over 50 ms, the average per flight. "Worst" is the slowest single frame of all rounds.

| City, browser | ms moving | first fps | first hitches | first worst ms | repeat fps | repeat hitches | repeat worst ms |
|---|---|---|---|---|---|---|---|
| Rome, Chromium | 11.2 → 10.2 | 69.6 → 85.1 | 15.0 → 3.3 | 96 → 67 | 88.6 → 92.5 | 0.7 → 0.0 | 77 → 42 |
| Rome, Brave | 11.5 → 9.8 | 50.4 → 59.2 | 12.7 → 1.7 | 89 → 93 | 59.9 → 60.2 | 0.2 → 0.0 | 57 → 32 |
| Paris, Chromium | 15.8 → 14.5 | 64.3 → 78.8 | 18.3 → 8.0 | 134 → 239 | 81.3 → 83.9 | 1.8 → 1.3 | 90 → 79 |
| Paris, Brave | 14.8 → 13.2 | 47.9 → 56.4 | 17.7 → 8.3 | 91 → 226 | 59.1 → 58.9 | 0.8 → 0.3 | 82 → 63 |
| Venice, Chromium | 9.3 → 8.5 | 75.8 → 94.0 | 19.0 → 4.3 | 121 → 84 | 101.6 → 102.4 | 0.0 → 0.2 | 41 → 52 |
| Venice, Brave | 8.9 → 8.2 | 49.4 → 58.7 | 12.0 → 3.0 | 100 → 95 | 60.1 → 60.1 | 0.2 → 0.0 | 50 → 29 |
| Circus, Chromium | 12.2 → 11.4 | 73.5 → 98.9 | 13.0 → 2.0 | 69 → 72 | 96.9 → 103.8 | 0.3 → 0.0 | 61 → 35 |
| Circus, Brave | 11.7 → 10.9 | 52.4 → 59.4 | 8.3 → 2.0 | 86 → 70 | 59.9 → 60.1 | 0.3 → 0.0 | 50 → 24 |
| Forum, Chromium | 7.2 | 111.9 | 2.7 | 83 | 115.3 | 0.0 | 30 |
| Forum, Brave | 7.3 | 59.2 | 2.3 | 85 | 60.1 | 0.0 | 36 |

- The crowd in the Circus costs nothing you can measure: the view is faster than before it had one.
- **Paris is the one left.** The slowest frame was 226 to 239 ms in the first round and about 80 ms in the other two, always at zoom 16.3.
  It still has 1.44 million triangles, a little more than the last build (1.37); Rome has 0.60.

**A slow laptop, imitated**: processor four times slower, a small steady extra load on the graphics chip, 1366 x 768. Two runs each,
in fps. This is still this Mac's graphics chip, so a real school laptop will be slower; the comparison is what counts.

| City | first flight | frames over 100 ms | standing still | repeat flight |
|---|---|---|---|---|
| Rome | 19 → 38 | 15 → 10 | 30 → 119 | 32 → 64 |
| Paris | 23 → 52 | 12 → 4 | 25 → 87 | 42 → 76 |

**Workers**

| Browser | Town worker | Errors |
|---|---|---|
| Chromium | starts, town and near houses answered | none |
| Brave, Shields on | the same | none |
| Safari's engine (WebKit of macOS 26.5.1, hidden window) | the same | none |

Shields were really on: Brave gave another picture fingerprint and another number of processor cores in each session.
The Safari test used the system's own engine, not the Safari app, and gives no usable speed number.

## 3. Black pixels and the ground after landing

- **121 in every picture**, the page's own text. 13 cities x 5 views and 6 views each of the Circus and the Forum, in both browsers.
- **Ground over streets or water: not seen.** Pictures at 0.3, 1, 2, 4 and 10 s after landing, in Venice, Cairo, Florence, Rome, Paris
  and Isfahan with a quick line, and in Venice, Cairo and Florence with every request for hills held back 1.5 and 3 s.
- **What a slow line does show** (`slow-line-venice.webp`): the class lands on bare ground, with only the big buildings, until the hills are in.
  At 1.5 s a request that is 1 to 2 s in Florence and up to 1 s in Venice; at 3 s, up to 4 s. At 0.4 s it does not happen.
  In a run on its own the new build has its houses about 2 s earlier than the last one (Rome 2.7 s against 4.5 s after take-off).
  If it is worth a fix: hold the last bit of the flight until the town is in, or fade the houses in.

## 4. Astra (blind)

**Side by side.** Old and new view of the same city, order mixed, with the reference painting next to them:

| City | last build | new build | better | why |
|---|---|---|---|---|
| Paris | 5 | 6 | new | people in the street |
| Cairo | 7 | 8 | new | busier street, window in the bare wall |
| Venice | 7 | 7.5 | new | people on the quay |
| Florence | 8 | 8 | new, slightly | people on the bridge |

**One view at a time**, same questions as check 4:

| View | pavement | roofs | walls | line | wash | skyline | overall | check 4 | reads as 3D (10 = surely) | check 4 |
|---|---|---|---|---|---|---|---|---|---|---|
| Rome | 7 | 8 | 7 | 8 | 8 | 7 | **7.5** | 7.5 | 7 | 5 |
| Venice | 7 | 8 | 7 | 6 | 6 | 6 | **6.6** | 7.2 | 7 | 5 |
| Paris | 6 | 7 | 6 | 7 | 7 | 7 | **6.5** | 6 | 8 | 7 |
| Isfahan | 6 | 6 | 7 | 6 | 7 | 7 | **6.5** | 6 | 8 | 8 |
| Forum | 7 | 6 | 7 | 7 | 8 | 5 | **6.5** | new | 7 | new |
| Cairo | 5 | 6 | 7 | 8 | 7 | 6 | **6** | 7 | 6 | 6 |
| Circus Maximus | 5 | 6 | 7 | 7 | 6 | 5 | **6** | 6 | 9 | 8 |
| Florence | 6 | 6 | 5 | 5 | 6 | 5 | **5.5** | 6.8 | 7 | 6 |

**Trust the first table.** Alone, Florence and Cairo lost a point or more; next to their old picture they came out equal or better.
So these single scores move by more than a point by chance, more than the half point I gave in check 4. That also means Venice's
"clear win" of check 4 was less sure than I wrote. From now on I would only compare old and new side by side.
The 3D numbers have the same problem. What holds in both rounds: the Circus, Isfahan and Paris look most like a 3D program.

### The five changes per view

Places are percent from the left, percent from the top. "Mine" is my own look at the same picture.

**Rome**
1. Street, 48 / 72: both edges run to one point. +0.6. Mine: the uneven kerb is on purpose; smaller stones far off would do it.
2. Far street, 60-68 / 36-57: simpler, tiny people run together. +0.4. Mine: agreed.
3. Colosseum, 54-88 / 5-29: rim and arches. +0.4. Mine: the size is right, leave it; darker arches would help.
4. Roofs, 0-43 / 17-41: tile rows follow each roof. +0.3. Mine: small.
5. Cooler, lighter far walls, 45-75 / 32-64. +0.3. Mine: agreed.

**Circus Maximus**
1. Roads, shadow and paving round it, 10-90 / 55-75. +1.0. Mine: agreed.
2. Skyline and horizon, 0-100 / 15-35. +0.6. Mine: agreed, this view still has no blue sky.
3. Cast shadows, 20-80 / 25-65. +0.5. Mine: agreed.
4. Roof angles and colours, 0-45 / 25-55. +0.4. Mine: agreed.
5. Seats, sand and front wall, 5-98 / 65-88. +0.4. Mine: the crowd helps a lot; the front wall is one long repeat.

**Forum**
1. Skyline, 70 / 15: hills, trees, city. +0.8. Mine: agreed, and see fault A.
2. Front roofs too large, 18 / 62 and 78 / 70. +0.6. Mine: agreed, a camera a little to the left shows more square.
3. Main buildings, 48 / 25: darker openings, clearer columns. +0.6. Mine: agreed.
4. Paving, 48 / 55: larger groups, dirt, wear. +0.5. Mine: agreed.
5. More statues, columns and steps, 58 / 42. +0.5. Mine: statues yes; **not the broken columns and fragments** Astra asks for, the Forum was whole in 210.

**Paris**
1. Street below the gate, 55 / 82: one vanishing point. +1.0. Mine: agreed.
2. Gatehouse, 56 / 62: straight courses, sharper arch. +0.8. Mine: agreed.
3. Blue roof, 25 / 62: too heavy. +0.7. Mine: agreed.
4. Roof layers, 0-100 / 45-75: fewer dark lines where roofs meet. +0.6. Mine: agreed.
5. Far skyline, 50-95 / 20-42. +0.4. Mine: agreed.

**Venice**
1. Bridge, 27-52 / 28-48: rails and posts. +0.7. Mine: small, it reads well.
2. Darker pen in front, 55-100 / 35-90. +0.5. Mine: agreed.
3. Water, 0-48 / 40-100: reflections, more blue-green. +0.4. Mine: agreed; the new straight white strokes look stiff.
4. Tower cut off by the frame, 86-100 / 0-22. +0.3. Mine: agreed.
5. Contact shadows, 40-78 / 50-100. +0.3. Mine: agreed.

**Florence**
1. Bridge and street, 45-75 / 38-100: paving to one point. +0.8. Mine: agreed.
2. Skyline, 45-88 / 0-25: cathedral, bell tower and right tower as in the reference. +0.6. Mine: agreed.
3. Windows, doors, arches, 0-100 / 15-75. +0.5. Mine: agreed for the far bank.
4. Front roofs, 0-35 and 70-100 / 58-100. +0.4. Mine: agreed for the right one.
5. Pen and wash, 0-100 / 25-75. +0.4. Mine: agreed.

**Cairo**
1. Street, 43-48 / 48-100: both edges to one point. +1.0. Mine: agreed.
2. Roofs, 0-100 / 28-55: smaller and closer together. +0.6. Mine: agreed.
3. Mosque, 42-68 / 2-32: taller and clearer. +0.5. Mine: needs a source check first.
4. Bare house in the middle, 17-41 / 32-86. +0.5. Mine: agreed.
5. Warm shadow under balconies and awnings, 0-100 / 35-100. +0.4. Mine: agreed.

**Isfahan**
1. Remove the "lamp post", 50 / 31. +0.7. Mine: **no**, it is the tall mast of the square and belongs there. Two rounds in a row it is
   taken for something modern, so a class will do that too: give it its target on top, or a name.
2. Paving as one level surface, 45-70 / 35-65. +0.5. Mine: **no**, the source note in `isfahan.py` says bare sand. The new marks are a bit busy.
3. Front roofs, 35-65 / 65-100. +0.5. Mine: agreed.
4. Trees less even, 10-35 and 65-90 / 35-65. +0.4. Mine: the rows were planted, but sizes may vary.
5. Mosque, 48-61 / 18-34: larger, sharper. +0.4. Mine: sharper yes, still the biggest gain here.

## 5. The nine faults of check 4

`faults.webp`: the first eight pictures are the same places as `faults.webp` of check 4.

| Fault | Now |
|---|---|
| 1. The Forum is empty | **Gone.** Forum, imperial fora and temple of Jupiter stand |
| 2. The Circus in a sparse suburb | Better: other houses, some with courts. Still loose, on bare sand, without streets |
| 3. Isfahan's canals lose their water close by | **Still there** |
| 4. Isfahan's square empty, mosque pale | Better: more people, bluer. The mosque still has no pen |
| 5. Florence: grass across the road at the bridge | **Still there** |
| 6. Venice: paving on the water | Better: stones now reach the foot of the bridge. The loose piece on the water is still there |
| 7. Paris: dark dashes on the river | Better: far fewer, the brown ones are gone. A patch is left at the right |
| 8. Palatine: flat pale green in the garden | **Still there**, also in the long garden court |
| 9. Cairo: a tree through a house wall | **Gone** |

On 3: `isfahan.py` lays the water as a flat strip at 0.8 m between kerbs of 0.95 m. Far off it shows in full, close by only in short pieces.
The map itself has only the paving there, so the fault is in how that strip is drawn close by. I did not get to the exact cause.

### New faults

- **A. The Forum has a desert behind it**, 50-85 / 20-33: bare sand between the temples and the far town.
- **B. A chariot floats over the temple of Jupiter**, 7 / 8 in the Forum view (last picture in `faults.webp`). `rome_forum.py` puts it at 38 m, above the roof.
- **C. The bronze statues are stacks of blocks**: the emperor on his horse, 39 / 64, and the six horses on the arch, 51 / 29. The rider is in the middle of the picture.
- **D. White tops**: the speakers' platform and the top of the arch are bare white when seen from the side (`forum-side.webp`).

## 6. What I would do next

1. The freeze. One line, and it stops a lesson dead.
2. The Forum: B and C, then the desert behind it. It is a new view and the first thing a teacher will try.
3. Isfahan's canals and mosque.
4. The small ones that are left: 5, 6, 7, 8.
5. Streets round the Circus Maximus, and a blue sky in that view.
6. Paris: the slow frame at zoom 16.3.
