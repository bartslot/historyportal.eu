# Cities, check 23

Build `aafd67e52` against `eb158026a` (check 22), on the same Mac. Headless and muted, 1400 x 788. No repo code changed, nothing installed, no pictures made with AI.
Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| The stop at zoom 9 to 11.5 | **Gone.** Longest stop in the flight now 61 to 70 ms in Rome (was 282 to 383), 49 to 50 in Cordoba (was 178) |
| Programs MapLibre still links in the flight | **None**, in four flights |
| `__primed` | 7.0 to 7.1 s after opening on a first visit, was 5.8 to 5.9 |
| **New problem to fix first** | **A click about 2.5 s after opening can land in a town without houses, streets or people, and it stays that way.** Section 2, with the cause |
| Far people from joints | Links on Metal, 15 varyings, no warnings. No jump |
| Astra | Cordoba 8, the other twelve 7 |
| Frame time | Unchanged: Rome 8.0 ms, Paris 8.9 ms |
| Weakest towns | Carthage, Paris, Isfahan |

## 1. The first flight

First visits (every shader made unique), click after `__primed`.

| Flight | Longest stop | Longest near landing | Programs linked in flight |
|---|---|---|---|
| Rome 1 | 70 ms | 39 | 0 |
| Rome 2 | 61 | 61 | 0 |
| Cordoba 1 | 49 | 37 | 0 |
| Cordoba 2 | 50 | 37 | 0 |

- **Does the page stop while the layers are drawn?** Only briefly: single frames of 45 to 160 ms between 3.2 and 4.8 s. The long stops at the opening (about 0.55 to 0.65 s, twice) come before that and are the same as in check 22.
- **Can the test layers be seen?** No. I compared every frame of the resting map with the last one: adding or removing a layer changes no pixel. The flat hills themselves do change the picture a little (about 7 % of the values, by more than 2 of 255), and they now stay on until 4.2 s.
- **Early clicks**, first visit:

| Click | Town | Leaves after | Lands after | Left on the map |
|---|---|---|---|---|
| 1.1 s | Rome | 666 ms | 7.7 s | nothing |
| 3 s | Rome | 20 ms | 7.0 s | nothing |
| 5 s | Rome | 26 ms | 7.0 s | nothing |
| 3 s | Isfahan | 36 ms | 7.1 s | nothing |
| 5 s | Isfahan | 47 ms | 7.1 s | nothing |

The delay at 1.1 s is the page's own opening stop. An early flight has more stops, as expected: up to 651 ms at 1 s, 240 at 3 s, 177 at 5 s.

## 2. A town without houses

See `babylon-without-its-town.webp`. The ground plan and the landmark's far sign show, the rest never comes. Waiting does not help, nor does moving the map.

| Click 1.5 s after the map has loaded (about 2.5 s after opening) | Without its town |
|---|---|
| Babylon, this build | 10 of 25 |
| Isfahan, this build | 3 of 9 |
| Rome, Paris, Cairo, this build | 0 of 4 each |
| Babylon and Isfahan, check 22's build | 0 of 6 each |
| Babylon at 0, 0.7 and 2.5 s after loading | 0 of 4 each |

After `__primed` I did not see it in 11 flights.

**Cause**, caught in one failing flight with logging added in the test browser only. In `map-landmarks.js`, `compiledFor` remembers just the **number** of things in the scene:

1. Click. The primer is already in the scene (17 things).
2. The town is built and added (18 things), while `coming` is still empty for that frame.
3. The primer's branch (`if (primer && !primed && !coming && compiledFor !== scene.children.length)`) sees a new number, compiles **only the primer** and sets `compiledFor = 18`.
4. Now `coming` is the town, but the number is already 18. The town is never compiled, `linked` stays false, and it is never shown.

Adding any one thing to the scene afterwards made the town appear at once, which fits. `map-landmarks.js` itself did not change, so the fault was already there. This build's longer warm-up moves the primer into the moment where it can happen.

**A fix I tried in the test browser:** let the first branch also run when something in the scene has `linked === false` and has not been asked for yet, and mark what has been asked. Result: 0 of 16 without a town. The logging shifts the timing too (unfixed with logging: 1 of 59), so this does not prove it. The cause does point at this line. A test for it: primer in, town added while `coming` is empty, then `coming` set; the town must be compiled.

## 3. People and paving while the map moves

- **Shader:** `JOINTS` links in Constantinople and Cairo, `getProgramInfoLog` empty, no WebGL error, 15 varyings.
- **Between about 30 and 150 m** the figures are there, with arms, a load on the head and feet that step. See `moving.webp`: Constantinople in four steps of 0.02 zoom, Cairo in four steps of 0.06.
- **The change to the near bodies** does not jump. Dress and pose stay the same, only the outline and face grow in. The two-coloured figures of check 22 are gone.
- One thing left in Constantinople, 47/50 to 53: a red figure right behind a purple one reads as one tall body with a pointed top.
- **Alexandria's far paving:** fewer crossing dashes, and whole stones here and there. From 40 to 48/50 to 62 it still reads as strokes. By numbers it is not calmer: 5.9 % of the pixels change per step, was 4.3 %. More people walk through that patch now.

## 4. New things in the pictures

- **Slid and missing roof tiles** (`tiles.webp`): close by they read as tiles. The missing ones are all the same dark oval, so at normal size they look like specks: Constantinople 87/81 and 97/96, Florence 79/57 and 79/70. **Suggestion:** let half of them show the pale bed instead of the dark one, and make some two tiles wide.
- **Isfahan:** closer, the poplars stand on the right and no longer form a wall. But the gate building with its dome (23 to 48/16 to 52) now covers the left half of the square.
- **Alexandria:** the palm is gone, and with it the donkey and the man at the edge. The view is open and much better.
- **Paris:** the wall feet are paler and the smears beside the gutter are gone. The gutter itself is still a dark ladder at 49/72 to 100.

## 5. Faults

No black pixels.

- **Carthage:** the temple hill is still missing. 48 to 57/94 to 100: the shade in front has a straight, ruled edge.
- **Paris:** no river. 13 to 25/20 to 30: Notre-Dame pale, its two towers one block. 43 to 57/88 to 100: the street's front is empty.
- **Isfahan:** 40/63: a white figure without lines.
- **Hormuz:** 45 to 58/54 to 72: six people in the same blue cloak without a face. 53 to 62/72 to 81: the patch of ground with a dotted edge.
- **Cairo:** 36/87 and 41/78: two of the same cloaks. 51/87: the hanging awning.
- **Baghdad:** no ring wall. The palm at 50 to 61/41 to 70 stands in the edge of the street and hides the houses behind.
- **Florence:** 48 and 53/39: the black scribbles at the end of the bridge. 2 to 12/95 to 100: the pale blot on the roof. The tower is cut off at the top.
- **Venice:** 89/82: half an awning out of the wall.
- **Rome:** 70/80: the flat red patch, now with some hatching over it.
- **Babylon:** 64 to 66/60 to 78: a straight pale edge in the ground. The two crossing palms are solved.
- **Constantinople, Cordoba:** nothing worth a fix now.
- **Console:** a new warning on some early clicks, and once after `__primed`: `Image "chart-sea-grain" could not be loaded`. Not once in check 22's build in 16 flights. The missing files (404) are the known ones. Constantinople and Cairo also warn about a wall 60 m or more under the ground, cut to 60; I did not check whether those are new.

## 6. Weakest three beside their references

1. **Carthage:** the temple hill with its stair, left behind the houses.
2. **Paris:** the river between the gate and the island, and Notre-Dame a bit larger and darker.
3. **Isfahan:** move the eye right of the gate, or lower that building, so the whole square shows with the blue mosque behind it.

Strongest: Cordoba, Constantinople, Babylon, Venice.

## 7. Astra

One picture per chat, same question.

| Town | Mark | What gives it away |
|---|---|---|
| Alexandria | 7 | 78/43, the sea: evenly spaced, parallel streaks |
| Babylon | 7 | 54/59, people with blurred faces and merging limbs |
| Baghdad | 7 | 78/58, the roofs on the right: even edges and spacing |
| Cairo | 7 | 42/68, people and goods run together into blobs |
| Carthage | 7 | 52/76, the crowd: small repeated bodies, muddled limbs |
| Constantinople | 7 | 52/65, the crowd: stiff, similar shapes and spacing |
| Cordoba | **8** | 50/40, the mosque's row of roof triangles and arches |
| Florence | 7 | 76/61, the front roof's tiles |
| Hormuz | 7 | 72/42, windows and roof lines evenly spaced |
| Isfahan | 7 | 55 to 82/38 to 48, the row of pointed arches |
| Paris | 7 | 72/72, the blue-grey front roof's tiles |
| Rome | 7 | 58/57, people in stiff, repeated poses |
| Venice | 7 | 72/75, the market's people: stiff outlines |

**People** are now named most (6 of 13), then repeated arches and windows (3), then roof tiles (2). Astra scored the failed Babylon picture 6 before I noticed it; the 7 is for the right one.

## 8. Frame time at the start view

Whole frame drawn and waited for, middle of 80, two runs.

| | Check 22's build | This build |
|---|---|---|
| Rome | 7.8 and 8.0 ms | 8.1 and 7.9 |
| Paris | 8.9 and 8.9 ms | 8.9 and 8.9 |
