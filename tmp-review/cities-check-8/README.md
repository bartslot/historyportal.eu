# Cities, check 8

Build `ebbb28c44` against `693baed0b` (check 7), on the same Mac, in turn. Headless and muted, Chromium and Brave, 1672 x 941. No repo code changed.

| Question | Answer |
|---|---|
| Stutter before landing | **Solved** on a computer that has the shaders: 14 of 16 flights at or under 50 ms (old: all 16 between 85 and 114) |
| A computer's very first visit | **Still stops** for up to 0.9 s, in both builds. The longest stop is the Colosseum's shaders. See 2 |
| Circus, Palatine, fora | Complete at the moment of landing, both browsers |
| Crowd | In before landing |
| Console and black pixels | No shader error, also with `&shaderlog=1`; no black pixels |
| Steep views | Loose pen frames gone, houses drawn to the lower edge; up to about 1 ms a frame more |
| Astra | Cairo: new, both times. Florence, Paris, Rome: no clear winner |

## 1. The stutter

Slowest frame from zoom 15.5 on, four flights per cell. 0 = no frame over 45 ms.

| | last build, ms | this build, ms |
|---|---|---|
| Rome, Chromium | 112 114 88 87 | 0 48 48 0 |
| Rome, Brave | 86 104 96 92 | 77 49 57 49 |
| Circus, Chromium | 98 99 102 97 | 0 47 46 0 |
| Circus, Brave | 89 95 85 91 | 50 47 0 46 |

The 77 was Brave's first flight with the new code. The 57 has no recording: the recorder hangs in Brave.
A frame of 60 to 70 ms at zoom 10 is left in both builds (MapLibre links its own shaders there).

## 2. The very first visit

A graphics chip has to translate every shader once. macOS keeps the result, so a test Mac shows this only once. I imitated a first visit by making every shader's text
unique in the test browser. **It is an imitation:** all shaders are new at once.

| Stop | Both builds | What waits |
|---|---|---|
| zoom 10 | about 0.8 s | some 20 MapLibre programs with terrain and globe, 25 to 85 ms each |
| zoom 14 | about 0.9 s (0.6 at the Circus) | **the Colosseum**: `amphitheatre` (its instanced bays, the bowl, the ink), three programs, 249 + 554 ms and one short |
| near landing or just after | 0.2 to 0.7 s | the town's own programs |

Speed over the whole flight to Rome in Chromium: 55 → 61 frames a second. At the Circus the old build landed 0.3 s late, this one on time, but with a stop of 0.2 to 0.3 s just after landing.

In the zoom 14 stop the wait is in `onFirstUse` → `getProgramParameter`, from `renderer.render`: the Colosseum is drawn before its programs are ready. `precompile(scene)` did run
at zoom 10.02 and next at 18.13, not in between. A likely reason, **not proven**: it only runs again when `scene.children.length` changes, which misses a model that joins inside an existing group or takes another's place.

To try first: hold the Colosseum back until its own programs are linked, as the town and the crowd already do (`joins`). Then warm MapLibre's zoom 10 programs during the intro.

## 3. On landing

Pictures at the moment of landing and six seconds later, both browsers, with and without `&shaderlog=1`, also with three views in one visit. The same parts are shown at both moments;
what changes is people walking. The only console line is the known 404.

## 4. Steep views

Eleven views down over Venice and Florence. No loose frames and no empty lower edge found.
Milliseconds a frame, old → new, Chromium (two runs) and Brave (one):

| | tilted 20°, zoom 18.2 | straight down, zoom 18.2 | tilted 35°, zoom 19 |
|---|---|---|---|
| Venice, Chromium | 8.0 8.2 → 8.3 7.8 | 7.0 7.0 → 7.8 7.6 | 7.3 7.2 → 7.3 7.4 |
| Venice, Brave | 7.4 → 7.7 | 8.4 → 7.4 | 7.2 → 7.2 |
| Florence, Chromium | 7.6 7.0 → 7.9 8.9 | 6.6 6.9 → 7.3 7.4 | 6.9 7.0 → 7.3 7.2 |
| Florence, Brave | 7.0 → 7.5 | 6.9 → 7.3 | 6.6 → 6.9 |

A slow pan keeps 119 to 121 frames a second in Chromium and about 60 in Brave, in both builds. Triangles: up to 29% more (Florence, straight down).

## 5. Faults seen (percent from the left / from the top, start view unless named)

New:
- Florence 46/77: the tip of a roof sticks out of a house wall into the street.
- Paris 15/73: a tree squeezed between two houses, climbing over the roof edge.
- Cairo 41/61: awnings that seem to hang without poles. Small in the picture, worth a look up close.

Still there from check 7:
- Paris 52/29: the heap of small roofs behind the gate.
- Venice 89/81: the loose red awning at the edge of the pink house.
- Forum 76/32: the sand-coloured strip.

In both builds:
- Venice and Florence, steep: at the edge of the drawn town stand pale houses without pen lines, on bare paving or sand.

Gone: the tree in the street opening in Florence.

## 6. Astra

Asked twice, with the order of each pair turned round the second time. A real preference stays with the picture.

| City | 1st time | 2nd time | |
|---|---|---|---|
| Cairo | new | new | **New.** Buildings, stalls and people vary more |
| Florence | new | old | no clear winner |
| Paris | old | new | no clear winner |
| Rome | old | new | no clear winner. Fuller street (old) against more room for pen and wash (new) |

First changes, Astra's points put together. I have not checked each one:
- **Cairo:** vary the stalls and awnings (48/52); vary windows and wall marks (18/55); the edge of the big flat roof (76/72).
- **Florence:** vary the roof tiles (12/45, 76/50); the stalls at the bridge (42/58, 51/55); people who melt into the paving (48/78).
- **Paris:** the roofs around the gate (44/58, 49/37); repeated chimneys and tiles (18/42); the towers behind the gate (71/29).
- **Rome:** people in the same pose (60/55); feet firmly on the paving (50/74, 62/69); the too regular arches of the Colosseum (84/22).
