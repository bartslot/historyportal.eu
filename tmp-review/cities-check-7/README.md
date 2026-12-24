# Cities, check 7

Build `693baed0b` against `1c7f34395` (check 6), on the same Mac, in turn. Headless and muted, Chromium and Brave, 1672 x 941. No repo code changed.

| Question | Answer |
|---|---|
| The hitch | **Still there** in all 24 flights: 95 → 90 ms in Rome, 106 → 96 ms at the Circus. Cause found, see 1 |
| People | On time: 2 to 3 seconds *before* landing |
| Black pixels | None |
| Walls | None missing |
| Paving | None over water or on houses |
| Astra | New for Paris, Venice and the Forum. Old, by a little, for the Circus |

## 1. The hitch

Slowest frame from zoom 15.5 on, first flights, six per cell. Each flight waited until the Mac was quiet.

| | last build, ms | average | this build, ms | average |
|---|---|---|---|---|
| Rome, Chromium | 91 85 113 93 104 81 | 94 | 101 92 84 76 80 87 | 87 |
| Rome, Brave | 93 107 98 93 93 95 | 96 | 92 85 88 93 93 98 | 92 |
| Circus, Chromium | 107 116 111 110 109 110 | 110 | 97 92 86 92 90 92 | 92 |
| Circus, Brave | 98 106 98 111 95 101 | 102 | 91 95 116 132 84 85 | 100 |

A 35-minute run before this one is left out: an iOS simulator was starting on the Mac at the time.

### What is in that frame

Six recordings in Chromium on the real graphics chip, three to Rome (90, 95, 100 ms) and three to the Circus (102, 105, 110 ms). Milliseconds, lowest and highest of three.
The recorder in Brave hung, so Brave has times only.

| Work | Rome | Circus | Where |
|---|---|---|---|
| **The seated crowd is made, 1st frame it shows** | **21-23** | **22-24** | `spectators.js` `update` → `build` |
| **The Circus and palaces, a slice** | **11-14** | **23-25** | `circus.js` `show` → `build` |
| The ring of near houses | 12-14 | 12-13 | `street-scene.js` `updateNear`, of which `houseCullFor` 10-11 |
| People's bodies unpacked, just before the frame | 10-12 | 10 | `people.js` `loadBodies` → `bodyNormals` |
| Data to the graphics chip | 5-13 | 9-11 | `bufferData` |
| Reading shader results | 5-13 | 6-13 | `getProgramInfoLog`, `getShaderInfoLog` |

So it is no longer one big thing: **five jobs that each keep to about their own share meet in one frame.** Rows overlap a little and do not add up exactly.

1. **The crowd.** `if (!mesh) build();` makes every seat at once when the Circus first shows. `joins(st.spectators.holder)` links the shaders of a holder
   that is still empty, so the crowd's shader is linked in that same frame as well.
2. **The slice.** `show()` looks at the clock after a step. One step (packing a whole part, or its pen lines) takes 11 to 25 ms on its own, against a budget of 6.
3. **No shared budget.** The near houses, the Circus and the people each count for themselves.

At the Circus a **second** frame of 51 to 73 ms follows in all three recordings: `precompile` → `poll` → `warm`, 39 to 53 ms in `getProgramInfoLog` and 12 to 13 in `getShaderInfoLog`.
The browser waits there for shaders that `isReady` had let through.

### A trial

In the test browser only, I made the crowd when the town is built (`build()` before `return { holder, update }`). Five flights each, in turn, Chromium.

| Slowest frame near landing | as built | trial |
|---|---|---|
| Rome | 126 118 93 74 81, average 98 | 78 77 77 70 84, average **77** |
| Circus | 94 96 98 97 108, average 99 | 78 84 67 72 81, average **76** |

About a fifth to a quarter off, with one line. It does not get under 60 ms; for that the slice in `circus.js` has to be cut finer,
and only one of the three (near houses, Circus, people) should work in a frame.

There is also a frame of 52 to 97 ms around zoom 10 in every flight, in both builds: MapLibre linking its own shaders (`getProgramParameter`, 43 to 49 ms).
The camera is still high there and it is much less noticeable.

## 2. When the people show

| | this build |
|---|---|
| Rome, 12 flights | 2.2 to 2.8 s before landing |
| Venice, 10 flights | 2.4 to 3.2 s before landing |

Exception: the very first visit after the preview was switched, when it still had to prepare its files. Then they came 2.7 s (Rome) and 3.3 s (Venice) *after* landing;
in the last build 3.8 and 2.5 s. It says something about a slow first load, not about the two waits in `people.js`.

## 3. Faults

- **Black pixels:** 0 in all 37 views of six places, in both browsers.
- **Walls:** 18 poses a place, drawn with and without hidden walls. Chromium all six, Brave Paris, Venice and Rome. At rest no more difference than people and water make.
- **Paving:** Venice from 11 places (6 from above), Florence from 9 (6 from above). It stops at the quay everywhere, and I saw none running under a house. The blurred corners of Venice and Florence are **gone**.

**Gone since check 6:** the green field over the town at the Circus, the horse seen from the front (it reads at once now), the white tops of the platform and arch,
the cut-off tower in Venice, the blurred corners in Venice and Florence.

**Left or new** (`faults.webp`, in this order; places are percent from the left / top):

| | Where | What |
|---|---|---|
| A | Florence, looking steeply down (22 to 32 / 85 to 100 and others) | **Pen frames of roof windows and terraces without a house**, lying on the grass, at the lower edge of the picture. In the last build too |
| B | Venice, the same | The same, on the paving |
| C | Paris, 52 / 29, start view | Behind the gate a heap of small roofs at all angles. In the middle of the picture |
| D | Florence, 50 / 34, start view | New: a tree stands in the opening of the street beyond the bridge and closes it off |
| E | Venice, 89 / 81, start view | An awning sticks out from behind the pink house with a ragged edge |
| F | Florence, looking back | The same kind of tree, at the edge of the paving. It has ground of its own, so not a fault, but it takes the street's space |

Also at the Forum: the strip of bare sand at 77 / 27 is still there.

## 4. Astra, side by side

Order mixed, neutral file names.

| View | 1st time | order turned | Why |
|---|---|---|---|
| Paris | **new** | **new** | the castle in the middle, the size and density of the town |
| Venice | **new** | **new** | canal, boats, bridge and quay in one view |
| Forum | **new** | | square, statue and temples are clear at once |
| Circus | old, a little | | "almost the same view"; the old one has a stronger foreground |

Paris and Venice lost twice in check 6, so the new start views did it. About the Circus I disagree: the green field over the town is gone, and I would keep the new one.

**Three changes first, in the new picture.** The first answer about Paris and Venice arrived cut off, so I asked that order again; it then also named labels and buttons, which I left out.

| View | Astra | Mine |
|---|---|---|
| **Paris** | 1. Front roofs lighter or lower, 35-50 / 65-75 | Agreed |
| | 2. Far roofs less alike, 50 / 25 | Agreed, together with fault C |
| | 3. The river clearer, 78 / 38 | Agreed: a boat there would say "river" |
| **Venice** | 1. The cut-off boat, 5 / 95 | Agreed, and the one at 44 / 96 |
| | 2. The bridge's posts, 32-35 / 43-45 | Small |
| | 3. The people on the quay less evenly spaced, 63-76 / 55-65 | Agreed |
| **Circus** | 1. The crowd less regular, 50 / 73 | Agreed; the place is nearer 50 / 36 |
| | 2. The front wall and seats cut off, 52 / 89 | I do not see it |
| | 3. Trees loose from the pale ground, 75 / 39 | Small: a little shadow under them |
| **Forum** | 1. Horse and rider run together, 39 / 62 | Small: a line between them |
| | 2. The base and its shadow, 42 / 67 | I do not see it |
| | 3. The building cut off at the right, 84 / 48 | Matter of framing |

## 5. What I would do next

1. The crowd ahead of time, then a finer slice in `circus.js`, then one job a frame.
2. Fault A and B: leave out the pen lines of a house together with the house.
3. Paris: the heap of roofs behind the gate.
4. Florence: the tree in the street's opening.
