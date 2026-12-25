# Cities, check 22

Build `eb158026a` against `7253d1273` (check 21), on the same Mac. Real flights from the overview, headless and muted, 1400 x 788. No repo code changed, nothing installed, no pictures made with AI.
Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| Do people still jump from pale to outlined? | **No.** The outline now grows in. What is left is small: a few change clothes at the switch |
| Loose dashes in Alexandria's far paving | They are paler and hardly come and go: 4.3 % of the pixels change per step, was 7.8 %. They still read as strokes, not stones |
| The stop around zoom 10 | MapLibre links **8 or 9 programs** there, 436 to 495 ms together. `warm-hills.js` makes none of them. List in section 1 |
| Did Rome become slower than in check 20? | **No.** The stops there add up to 460 to 491 ms, in check 20 to 474. They now more often fall in one frame |
| Paris | Clearly better: Notre-Dame, the Sainte-Chapelle and the gate's towers show. No river yet |
| Alexandria | The shore houses form a real row now. A big palm covers the left |
| Trees | None in a house. Four places where they stand behind one another or in the way (section 3) |
| Astra | Paris, Alexandria, Constantinople, Venice all 7 |
| Weakest towns now | Carthage, Isfahan, Paris |

## 1. The stop around zoom 10

Three first visits to Rome after `__primed`, every shader made unique. I timed each new program inside MapLibre's own program store (`getProgram`), so these are its real keys. Times in ms, for flights 1, 2 and 3.

| Flight to Rome | Stops above 45 ms, zoom 9 to 11.5 | Programs linked there | Together |
|---|---|---|---|
| 1 | 83, 377 | 8 | 436 |
| 2 | 164, 327 | 9 | 495 |
| 3 | 83, 383 | 8 | 444 |
| Check 20 | 82, 239, 153 | not counted | |
| Check 21 | 85, 401 and 84, 378 | not counted | |

The longest single stop depends on luck: does the terrain come on in the same frame as the rest? In flight 2 the hillshade was linked without terrain first, so the work was spread over two frames. Two more measured flights gave 346 and 282.

**Linked during the flight, in order**

| Program | First layer that asks | Terrain | ms | Zoom |
|---|---|---|---|---|
| `symbolIcon` | `chart-tufts` | no | 51, 50, 50 | 3.6 |
| `fill` (a) | `detail-sea` | no | 26, 30, 27 | 6.7 |
| `lineSDF` (b) | `detail-coast-dash` | no | -, 68, - | 8.0 |
| `line` (c) | `city-water-rome-river` or `detail-land-edge` | no | 46, 32, 45 | 8.0 to 9.8 |
| `fillOutline` (a) | `city-water-rome-area` | no | 28, 31, 28 | 9.8 |
| `hillshadePrepare` | `city-dem-rome-shade` | no | -, 76, - | 10.0 |
| `hillshade`, `NUM_ILLUMINATION_SOURCES 1` | `city-dem-rome-shade` | no | -, 81, - | 10.0 |
| **`hillshadePrepare`** | `city-dem-rome-shade` | **yes** | 59, 29, 60 | 10.2 (flight 2: 14.3) |
| **`fill`** (a) | `detail-sea` | **yes** | 43, 47, 49 | 10.2 to 10.8 |
| **`symbolIcon`** | `chart-tufts` | **yes** | **98, 92, 94** | 10.2 to 10.8 |
| **`hillshade`**, `NUM_ILLUMINATION_SOURCES 1` | `city-dem-rome-shade` | **yes** | 83, 44, 88 | 10.2 to 10.8 |
| **`fillOutline`** (a) | `city-water-rome-area` | **yes** | 48, 41, 48 | 10.2 to 10.8 |
| **`line`** (c) | `city-water-rome-river` or `detail-land-edge` | **yes** | 31, 35, 31 | 10.2 to 10.8 |
| `lineSDF` (b) | `m0-appia-kerb-ink` or `detail-coast-dash` | yes | 71, 48, 72 | 15.4 (flight 2: 10.8) |
| `fill` (d) | `m0-edge-fade-yards` | yes | 27, 5, 19 | 14 |
| `fill` (e) | `m0-fields-fill` | yes | 62, 59, 60 | 15 |
| `line` (f) | `m0-fields-line` | yes | 41, 40, 41 | 15 |

Defines. `U(x)` stands for `#define HAS_UNIFORM_u_x`; terrain adds `#define TERRAIN3D;`. What is left out of the uniforms comes from the data or from the zoom, and that makes it another program.

- (a) all of `fill-color`, `fill-opacity`, `fill-outline-color`, `fill-pattern` constant: U(color) U(opacity) U(outline_color) and the four pattern ones
- (b) and (c) all line properties constant: U(color) U(width) U(opacity) U(floorwidth) U(gapwidth) U(offset) U(blur), the dash and the pattern ones
- (d) as (a), but `fill-opacity` by zoom: without U(opacity)
- (e) `fill-color` and `fill-outline-color` from the data: only U(opacity) and the pattern ones
- (f) `line-color` from the data: as (c) without U(color)
- `symbolIcon`: U(opacity) U(fill_color) U(halo_color) U(halo_width) U(halo_blur)

**What `warm-hills.js` does make (with terrain):** `terrainDepth`, `terrain`, `sky`, `backgroundPattern`, `raster`, `clippingMask`, two `fillPattern` and two `fillOutlinePattern` (`chart-sea-grain`, `land`), `fill` and `fillOutline` with opacity from the data (`boundaries-fill`), three `line` (`chart-land-edge`, `rivers`, `boundaries-line`) and one `lineSDF` with opacity by zoom (`chart-coast-dash`).

**Why the others are missing:** their layers draw nothing yet in the overview, either because their zoom range starts later or because they have no tiles. Cordoba and Baghdad ask for the same programs, through their own layers (`city-water-<town>-area`, `-ink`, `city-dem-<town>-shade`, `m0-<town>-shadows-fill`), so **one set does for all towns**.

**Suggestion, not tried:** while the flat hills are on, add one small in-memory source with a square, a line and a point, and draw it with six layers:

1. `fill` with constant colour and opacity and the outline on: gives `fill` (a) and `fillOutline` (a)
2. `line` constant: (c). The same with a constant `line-dasharray`: (b)
3. `symbol` with the icon of `chart-tufts` and the same paint
4. `hillshade` on the flat hills source: gives both hillshade programs
5. `fill` with colour and outline from the data: (e). `fill` with opacity by zoom: (d)
6. `line` with colour from the data: (f)

One frame with terrain and one without covers the whole table. That is about 0.8 s of linking, so spread it: one layer per frame, 30 to 100 ms each.

**The rest of the flight:** near landing 47 to 65 ms in Rome, 35 in Cordoba, 63 in Baghdad. `__primed` at 5.8 to 5.9 s.

## 2. People and paving while the map moves

Eight steps of 0.01 zoom and eight of 0.15 degrees, in all three towns. See `moving.webp`: Constantinople pushing forward, Baghdad pushing forward, Alexandria turning, four steps each.

- **Constantinople:** no jump in outline any more at 49/52. Two people still change dress at the switch: a flat figure in two colours (purple above, yellow below) becomes one in a full purple robe. **Suggestion:** give the flat figure the robe's colour to the feet where the near one wears a robe.
- **Baghdad:** calm. One tan figure at 49/54 goes from a plain slab to a person with a face, but in the same colours.
- **Alexandria:** the dashes are paler and stay in place. From 39 to 47/52 to 65 the joints cross without closing into stones, which looks like scratching. **Suggestion:** leave out whole stones there rather than parts of their joints.

## 3. Faults

No black pixels.

### Trees

- Isfahan 50 to 56/38 to 100 and 63 to 75/36 to 100: the poplars stand right behind one another, as one green wall in front of the houses. Unchanged.
- Alexandria 0 to 26/17 to 100: a very large palm covers the town's left side and is cut off below.
- Babylon 38 to 43/34 to 47: two palms cross each other.
- Constantinople 78 to 95/43 to 70: a large tree with a cypress right behind its edge. Acceptable, but it hides the houses.
- Baghdad, Cordoba, Florence, Rome, Carthage: fine. No tree inside a house in any town.

### New

- Paris 45 to 52/55 to 100: dark smears along the gutter, like reflections in a wet street.
- Paris 13 to 25/20 to 30: Notre-Dame is very pale and its two towers read as one block.
- Paris 40 to 57/80 to 100: the front of the street is empty.
- Alexandria 95 to 100/89 to 100: a man and a donkey, cut off by the edge.
- Hormuz 45 to 60/55 to 72: seven people in the same dark blue cloak without a face. Cairo 36/86 and 41/78: two more.

### Still there

- Carthage 49 to 57/97: the purple rectangle. Constantinople 51/14: the rider is a brown lump. Baghdad 49/17: the rider is a stub, and there is no ring wall.
- Florence 48/40 and 54/40: the black scribbles at the end of the bridge. 40 to 60/75: the seam in the paving. 5/98: the pale blot.
- Venice 89/81: half an awning out of the wall. Rome 71/81: the flat red patch.

### Solved

- Carthage: the people in the tree. Constantinople: the man with his arms wide and the cut-off head. Hormuz: the two at the lower edge. Babylon: the red head. Cairo: the person in the awning. Alexandria: the heads above the blue awning and the bare front wall. Paris: the glassy patch. Cordoba: the person cut off.

## 4. Weakest three beside their references

1. **Carthage:** the **temple hill with its stair** is missing, and with it the picture's height. Left, behind the houses.
2. **Isfahan:** the blue mosque is tiny and pale, and the poplars fill the front. **Move the eye closer to the square, past the bath's domes,** and keep the poplars at the right edge.
3. **Paris:** the **river** is still hidden behind the roofs. Raise the eye once more, or open the view left of the gate as the reference does, and give Notre-Dame some more ink.

- Close behind: Alexandria (move the palm to the edge; columns along the street) and Florence (a larger dome).
- Strongest: Constantinople, Baghdad, Cordoba, Venice.

## 5. Astra

Same question as before, one picture per chat.

| Town | Mark | The biggest sign |
|---|---|---|
| Paris | 7 | 80/78, the blue front roof: evenly repeated tiles and parallel lines |
| Alexandria | 7 (was 7) | 52/16, the lighthouse: windows and ledges repeat too evenly |
| Constantinople | 7 | 17/65, the front roof's tiles in neat, similar rows |
| Venice | 7 | 72/45, the pink house: windows and roof details evenly spaced |

All four say the same as last round: **repetition**. Roof tiles in front are named most, now in three towns over two rounds. Bare patches in the tiles of the nearest roofs, and a few wider or slipped ones, are the change with the most effect for the mark.
