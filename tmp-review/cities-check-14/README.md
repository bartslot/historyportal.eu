# Cities, check 14

Build `e2150957e` against `c1f0ff777` (check 13), on the same Mac. Headless and muted, 1672 x 941. No repo code changed; timing marks and the one trial were added in the test browser only.

| Question | Answer |
|---|---|
| Baghdad's bridge | **Yes, one can step onto it.** Only a low step or two is left, and people walk there |
| Hormuz's boats on the sand | Good drawings, but they seem to float: no shadow, not sunk in, and the oars stand upright |
| Cordoba's square with the well | The square is a big gain. The well reads as a white disc on the ground |
| White robes, camels, Florence | All three solved |
| First visit, mouse 3 s on Rome's sign | Longest stop in flight **0.22 to 0.37 s** (without the mouse: 0.29 to 0.40) |
| First stop while the page starts, 1.1 s | **0.9 s of it is the Colosseum's little icon on the world map.** Without it that stop is gone |
| Second stop, 0.65 s | Our own warming-up of the hills: MapLibre makes all its shaders a second time |
| Weakest towns now | Isfahan, Alexandria, Paris |

## 1. The four start views

Pictures: reference above, ours below. Places are percent from the left / from the top.

- **Babylon: a very big step.** Street, bridge, river and tower make one picture, close to the reference. Still different: the tower is pale, its temple a plain blue box (44/14); no courtyard with people at work; no blue gate. Small things: a stall behind the wall shows only its cloth (89/89), and there is a blurred light band against the house at 66/75.
- **Cordoba: a big step.** The square with stalls, tree and people gives the picture a middle. The well (54/82) needs a stone ring with some height, a dark inside and a bucket; now it is a white disc under a heavy black frame. The frame's beam also hides the man behind it. People in plain sand colour at 35/86 have no face or folds. A dashed white line runs over the roof at 59/93.
- **Hormuz: a big step.** The view along the beach shows town, wind towers, minaret and ships together. The reference's courtyards and reed roofs are still not there, and the front is rather empty.
  - The two near boats on the sand (77/69 and 69/90): give them a shadow, sink the keel a little, lay them over on one side, and put the oars inside. I can find only two for certain; the third one must be small or hidden in this view.
  - The horse at 55/73 has no saddle, rope or load, and looks like a cut-out next to the others.
- **Baghdad: finished as a composition.** The bridge works. The palace's green dome is still not in view. A cloud lies exactly behind the gate's dome, which makes the dome harder to read.

## 2. Close-ups

`details-A.webp`, `details-B.webp`, `cairo-camel.webp`.

- **White robes from behind (Isfahan):** grey fold strokes now; they read as cloth. Cairo's are good as well. Only the plain sand-coloured ones in Cordoba miss them.
- **Camels:** no camel stands in Cairo's start view now, so I looked at one further down the street, from behind: hump, two bags, neck and legs are clear. The one in front in Isfahan (49/95) is a good camel, but its load hangs at the neck, in front of the hump.
- **Florence, foot of the bridge:** the stalls are gone and one looks straight onto the bridge.

## 3. The other towns

No black pixels, nothing floating free.

### New

- **Paris 59/87: a person comes through an awning.** Head and body show on top of the cloth.
- **Florence 50/88: four people exactly behind each other**; they read as one tall totem pole.
- Rome 39/95: something red and white sticks out of the doorway, cut off by the wall; I can't tell what it is.
- Constantinople 33/93: one awning covers the front half of the next stall.
- Alexandria 70/93 and Cairo 48/95: two awnings against each other.
- Isfahan 52/40: the last camel of the row walks into the tent.

### Still there

- Constantinople 51/14: the rider is a stack of blocks.
- Florence 46/76: the roof tip out of the wall.
- Venice 89/81: half an awning from behind the wall, now touching a stall as well.
- Rome 70/82: the flat red patch on the wall.

### Better

- Rome's patch by the Colosseum is gone, and there is one stall at the left kerb instead of two.
- Isfahan's stalls are clear groups now. Alexandria's street is open, without knots of people.
- Carthage's market has more variety. Venice's quay is lively.

### Weakest three beside their reference

1. **Isfahan.** The reference leads you along a lane with a stream and tall poplars to the square. Ours starts on the square itself: bare sand over half the picture, and a row of round trees all alike.
2. **Alexandria.** The reference is about the great lighthouse at the end of the street. Ours is tiny and pale (37/21), and not in line with the street. Flat roofs fill the left half.
3. **Paris.** The reference has a wide street with people, a cart and stalls, and the river with Notre-Dame. In ours the street is a dark slit of 8 % of the width, and the river is hardly to be seen.

Close behind: **Florence**, whose dome is small and pale where the reference makes it the main thing.

### Astra, what a good illustrator would change first

| Town | First | Then |
|---|---|---|
| Isfahan | The square, 5 to 85 / 28 to 92: fewer, clearer groups with open paper between | lighter mosque (55 to 70 / 5 to 28); fewer trees, looser canal lines (72 to 100 / 25 to 90) |
| Alexandria | The street, 55/62: fewer outlines, softer washes, open paper | **the lighthouse, 37/23, a stronger shape**; front roofs, 18/70, only the key edges |
| Paris | The roofs, 50/45: fewer and looser lines, broad pale washes | lighter pen on the castle, 52/43; front houses, 18/70, partly unfinished |

Once more: leave more out. For Alexandria I would do the lighthouse first.

## 4. First visit, the mouse resting on Rome's sign

Cities page, every shader made unique, mouse on the sign for 3 s, then a real click.

| | Longest stops in flight (ms) | Longest stop before the click |
|---|---|---|
| Chromium | 365 z10.1 | 547 |
| Chromium | 369 z10.1 | 528 |
| Chromium | 219 z10.1, 153 z11.3 | 525 |
| Brave | 323 z10.7, 145 z10.0 | 549 |

- Check 13 without the mouse: 291 to 400, and a second stop of 141 to 275 ms at zoom 14.4 to 15.2. **That second stop is gone.**
- 76 frames a second instead of 66 to 68 (Chromium), 54 instead of 49 (Brave).
- The town is drawn ahead in 20 steps, over about 1.1 s; the longest single one takes 0.51 to 0.54 s.
- Town in 4.4 s before landing, people 3.4 s; the same as without the mouse.

## 5. The two stops while the page starts

### The first: 1.09 to 1.17 s

One frame. Measured in that frame, on a visit with new shaders (ms from the start of the page):

| At | Takes | What |
|---|---|---|
| 1010 | 137 | MapLibre's fill layers |
| **1152** | **249** | **the city shader: 106,898 characters, linked at `WebGLUniforms` / `onFirstUse`** |
| **1403** | **547** | **waiting for the graphics chip, right after that shader's first draw** |
| 1950 | 109 | two pen shaders of the same drawing |

- They are called from `render` in `map-landmarks.js`. At this zoom that draws the **Colosseum's far icon** (`farFor` → `buildAmphitheatreFar`): a sign of a few dozen pixels, with the full shader of the cities.
- **Trial, test browser only:** the far icon not added to the scene, two runs each, in turn:

| | Two longest stops of the start |
|---|---|
| As built | **1090** and 657 / **1173** and 639 |
| Without the far icon | 659 and 300 / 635 and 300 |

- **Suggestion:** draw the icon with a small shader of its own, or as a picture. Or let it appear only once its shader is ready: `precompile` already does that for the town. In that last case part of the wait for the first draw may remain; I did not measure that.

### The second: 0.64 to 0.66 s

- This is `warm-hills.js`, on purpose: as soon as the map rests it switches flat hills on, and MapLibre then makes the shader of every layer again, now for a map with hills. I count 17 programs in one frame, mostly about 25 ms each, two of 65.
- All of it is in `getProgram` → `BA` (MapLibre's own program class) → `getProgramParameter`, so in waiting for each shader in turn. No own code of ours is slow there.
- It does its job: without it the stop would come in the flight, at zoom 10.
- **Suggestion:** spread it, a few layers a frame, if MapLibre lets us. Or wait until the reader has done nothing for a moment: now it comes right when they first want to click.

### With the shaders known

The same start has no stop over 110 ms. So this touches only a computer's first visit, or the first after an update of the browser or of our shaders.

*Method:* every WebGL call timed, plus a profile with the function names. The test's own change to the shaders asks one extra question per shader; the 547 ms appear at that question, but the wait itself belongs to the draw before it.
