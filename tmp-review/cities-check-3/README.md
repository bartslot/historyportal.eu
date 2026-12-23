# Cities, check 3: build `4607c4264` (round 3 of the look)

Mac, Metal GPU, 1672 x 941, headless and muted, Chromium and Brave. Compared with `23c39bf89` (round 1) and `2e3589e8f` (round 2).

## The one thing to do first: put the city's ground shapes in one map source

The flat map under Rome costs more than Rome's houses. It has 72 visible layers in about 36 sources, and MapLibre works out the
hill coordinates again for every source, on every frame. I moved the city's 18 GeoJSON sources (`m0-*`, `city-water-*`) into one,
with a property and a filter per layer, in the test browser only (`merge.cjs`, no repo code changed):

| Start view | Before, ms per frame (moving) | One source | Pixels changed |
|---|---|---|---|
| Rome, Chromium | 19.5 | **12.0** | 0 |
| Rome, Brave | 19.1 | **11.9** | 0 |
| Paris, Chromium | 18.8 | 17.2 | 386 |
| Venice, Chromium | 10.5 | 9.0 | 322 |

- Repeat flight to Rome: Chromium 69.8 to 75.9 fps, Brave 54.4 to 56.3 (people hidden, one run each).
- Not all gain: with one source the repeat flights to Paris and Venice kept their speed but had more hitches (over 50 ms: Paris 2 to 11,
  Venice 1 to 5). One run each. I do not know the cause; check it when building this.
- The Via Appia sources and the world map's own sources were not merged.
- Places: `ground-style.js` 352, 450, 494, 501, 526, 593, 612; the `city-water-*` source is made elsewhere. Shapes that are filled in
  later (fields, shadows, edge fade) need `updateData` or a small second source.
- Next step after that: hide the world map's 26 layers under `m0-paper-fill` once in the city. Another 2.5 ms (Rome), 4.5 (Paris),
  2.9 (Venice), but it changes 5,088, 21,654 and 39,459 pixels, so look at the edges first.

## 1. Black roofs: gone

Chromium and Brave, all 13 cities, five views each: 121 black pixels everywhere, which is the page's own text (last check: up to 51,691).

## 2. Rome's speed

Flight of 7 s to the start view, three builds in turn, three runs, mean fps (runs in brackets):

| | round 1 `23c39bf89` | round 2 `2e3589e8f` | round 3 `4607c4264` |
|---|---|---|---|
| Chromium, first | 67.9 (68, 66.9, 68.8) | 56.7 (56.3, 56.2, 57.5) | 54.5 (54.3, 54.6, 54.6) |
| Chromium, repeat | 79.2 | 71.2 | 70.2 |
| Brave, first | 52.8 (52.2, 53.4, 52.9) | 47.5 (47.8, 46.6, 48.2) | 44.9 (41.6, 46.6, 46.6) |
| Brave, repeat | 58.4 | 55.7 | 54.6 |
| Longest hitch on the first flight, ms, Chromium / Brave | 73-101 / 67-81 | 94-111 / 78-98 | 108-125 / 96-109, once 450 |
| Hitches over 50 ms on the first flight, Chromium / Brave | 4-7 / 2-3 | 20 / 13-16 | 24-27 / 16-19 |
| Draw calls, triangles | 45, 450k | 61, 1.18M | 52, 602k |

Halving the triangles did not bring the speed back.

**First flight: work done while flying** (CPU profile, one run per build, ms over the whole flight; a row can contain another):

| | round 1 | round 2 | round 3 |
|---|---|---|---|
| Building the town in slices (`sliceBuild`) | 699 | 1026 | 1048 |
| the street stones (`streetMeshSteps`) | 0 | 173 | 188 |
| the far roofs (`buildFarRoofsSteps`) | 354 | 437 | 432 |
| the ground jobs (`ground-style.js` `run`) | 166 | 276 | 321 |
| `yard-marks.js` | 0 | 116 | 136 |
| `people.js` | 0 | 68 | 91 |

Advice: compute the street field, the yard marks and the far roofs before the flight or in a worker.

**Repeat flight:** near houses are built again (29 / 136 / 123 ms) and pictures are sent to the GPU again (`texSubImage2D` 66 / 151 / 183 ms). Keep them.

**Each part switched off in the start view**, ms per frame, from four on/off pairs. At normal size most are near the noise (about 1 ms), so also at double resolution:

| Part | normal | double | double, 4 zoom steps out |
|---|---|---|---|
| whole frame | 17.6 | 28.5 | 33-41 |
| everything 3D together | 4.7 | 14.7 | 19.6 |
| people | 0.8 | 0.6 | 1.4 |
| street stones | 0.5 | 2.0 | 0.8 |
| hills, clouds, sky | 0.4 | 1.6 | 2.0 |
| pen lines | 0.1 | 0.6 | 1.9 |
| near houses | 0.2 | 3.9 | not shown |
| wash block | 0.2 | 0.0 | 5.4 |
| wall block | 1.2 | **4.3** | 3.6 |
| piece block | 0.5 | 0.7 | unclear |
| roof drawing | 0.5 | 0.8 | 1.3 |
| the four blocks together | 2.4 | 6.4 | 6.2 |

Rome has no shore mesh. The last column is noisy (the whole frame drifted from 33 to 41 ms). Yard marks: see the building time above, not measured per frame.

**School laptop stand-in:** CPU 4x slower, about 2 ms extra GPU work a frame, 1366 x 768, Chromium. A real school laptop has a much weaker GPU than this Mac, so this is the best case.

| | First flight fps | Longest hitch | Repeat fps |
|---|---|---|---|
| Rome (7 runs first, 5 repeat) | 15.4-19.0 | 263-362 ms | 18.3-18.9 |
| Paris (1 run) | 21.9 | 234 ms | 34.8 |
| Venice (1 run) | 18.1 | 237 ms | 37.3 |
| Rome with one source (2 runs) | not measured | | **28.1-29.6** |

Standing still in Rome on the second visit: 27.8 fps now (1 run), **76.5-76.8** with one source (2 runs).

## 3. Astra (blind)

| | pavement | roofs | walls | line | wash | skyline | overall | last check | 3D program? (0 hand, 10 program) |
|---|---|---|---|---|---|---|---|---|---|
| Rome | 7 | 8 | 7 | 7 | 6 | 8 | 7 | 6 | 7 |
| Florence | 7 | 8 | 7 | 6 | 7 | 7 | 7 | 6 | 7 |
| Cairo | 6 | 6 | 7 | 7 | 8 | 7 | 6.8 | 6 | 7 |
| Paris | 6 | 7 | 6 | 7 | 6 | 7 | 6.5 | 6 | 8 |
| Venice | 7 | 6 | 6 | 7 | 5 | 6 | 6 | 6 | 7 |

Rome was scored next to a ship painting (style only), the others next to a painting of the city itself. Each city was asked once.

Places that give the program away, percent from the left, percent from the top:
- Rome: Colosseum's top windows 58,16; arches and columns not in line 61,31; people overlapping 55,56; balconies against walls 43,48.
- Venice: stilts of the bridge houses 31,48; boat and its shadow 43,54; inside of the big boat 38,69; tower cut by the frame 86,27.
- Paris: gate towers without depth 53,45; roofs colliding 71,35; flat church tower 18,29; road edges 56,67.
- Florence: dome and tower 54,17; bridge houses 46,55; river bank 70,46; people pasted on 54,73.
- Cairo: minaret balconies 50,17; dome on roof 69,26; bay windows 67,48; people merging 43,57.

Looks drawn: Rome's pines, Venice's ripples, Paris's blue tiles, Florence's cypresses, Cairo's big tree.

Five changes each, in Astra's order:
- Rome: more wash (walls, sky, street) +0.7; paving lines +0.5; calmer front roofs +0.4; wall stains +0.3; softer Colosseum edge +0.3.
- Venice: softer wash +1.0; detail on the big right-hand wall +0.7; roof and chimney sizes +0.6; paler, larger stones +0.5; boats and people +0.4.
- Paris: cobbles, road edges, foot shadows +0.8; stone courses on gate and towers +0.6; calmer front tiles +0.6; paler distance +0.5; heavier front lines +0.4.
- Florence: bridge paving +0.7; smaller front-right roof +0.5; clearer dome and towers +0.5; one river wall +0.4; line weights +0.4.
- Cairo: street perspective +0.8; life on the roofs +0.6; older walls +0.5; mosques set in the town +0.5; groups in the street +0.4.

I would leave out "straighter streets": it makes the picture look more like a program.

## 4. Faults I saw (`faults.webp`, left to right, top to bottom)

1. Córdoba: no fault, checked (the palm stands in front of the roof).
2. Cairo start view: a tree sticks through the corner of a house.
3. Alexandria start view: palms stand against the portico roofs and seem to grow through them.
4. Paris, looking down: grey broken specks on the river where shadows fall on the water.
5. Babylon: small black bushes alone at the foot of the far wall.
6. Isfahan start view: the blue mosque is pale, with hardly any pen; the square is nearly empty with fewer people.
7. Isfahan, looking down: the canals are empty; they have water in the start view.
8. Córdoba, looking down: the orange on top of the long wall stops halfway.
9. Baghdad, looking down: the same specks on the river as Paris.

Also: Florence logs impossible ground heights, and several cities log a bare "error Error".
Fixed since check 2: Baghdad's water over the bridge, Venice's floating terrace.
