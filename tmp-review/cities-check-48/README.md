# Mac check 48, build ff9335c3f

Headless and muted, on the Mac's graphics chip, Chrome and Brave. The preview copy was clean. Own server on port 5347; the :5197 server was left alone.

## 1. Carthage, the new start view

The round harbour, the island and the ring of sheds are clear at a glance now. Much better than the causeway view.

- **Ships:** seen from straight above, none touches another ship, the causeway or a quay. In the start view two on the left overlap for the eye only.
- **Flicker of the shed roofs** (same measurement as Baghdad): sheds far left 1.3%, far right 1.1%, near roofs 0.5%, island and the sheds behind it 0.1 to 0.2%. Chrome and Brave the same. Calmer than Baghdad's far roofs in check 47 (1.7 to 1.9%).
- **Stops**, three runs per browser, only those from 45 ms counted: Chrome none on a cold or ready page, up to 56 ms on a second visit; Brave up to 55 ms. All in the first 1.2 seconds after the click. **None at or after the landing.** The ships are in 4.9 to 5.7 s before it.

Faults (faults.webp):
1. Loose pen lines lie on the water at the left bank, running out from the ramps. Probably the outline of the ramp's part under water, which shows through. The same lines stick out round the island from above.
2. On the red-sailed ship a dark piece above the stern hangs in the air, joined to nothing.
3. A pale band with hard edges runs along the whole horizon between the sea and the hills.

## 2. The stop on a second visit to Hormuz

**Cause: the upload to the graphics chip.** The fleet is one mesh, and it goes up whole in one frame.

Two profiles in Chrome. With the profiler on, the stop at the ships was 60 and 68 ms, shorter than the 132, 73 and 134 ms of check 47. So the 134 ms itself was not caught; the split below is of the shorter stops.

| part of the stop | run 1 (60 ms) | run 2 (68 ms) |
|---|---|---|
| upload (`bufferData`) | 25 ms | 34 ms |
| three.js working out the bounding sphere | 7 ms | 7 ms |
| clearing up memory (garbage collection) | 7 ms | 7 ms |
| `postMessage` | 6 ms | 5 ms |
| receiving the fleet and making its geometry | under 1 ms | under 1 ms |
| shaders | about 3 ms (`useProgram`, from MapLibre) | not in the top |

Almost all of the upload time sits in one 2.1 MB buffer: 21.7 and 27.6 ms, where the others of that size take 0.3 to 0.6 ms. That looks like the browser waiting for the graphics process, not like the copying itself.

**Size:** 177,120 triangles (531,360 corners, no index), 14.9 MB; the pen lines 19,772 pieces, 0.55 MB.

**Where:**
- `resources/js/timemap/city/rehearse.js` lines 3 and 110 to 117: `send` spreads things over frames by 8 MB (`SEND_BYTES`), but always sends at least one mesh. A mesh of 14.9 MB therefore goes in one frame.
- `resources/js/timemap/map-landmarks.js` line 996: where the fleet is sent, in the flight.
- `resources/js/timemap/city/ships.js`, `shipsWork`: `packHouses(built)` makes all 56 ships one mesh.
- Bounding sphere: three.js works it out for sorting, although `frustumCulled` is off. `geometryFrom` (`city/town-data.js` line 21) takes a ready one, but the fleet does not seem to bring it.

## 3. The memory peak, Rome to Paris

The page's process, in MB:

| | before the click | at the peak | five seconds after the click |
|---|---|---|---|
| Chrome, run 1 | 1655 | **2856** (at 2.0 s) | 2460 |
| Chrome, run 2 | not noted | **3003** (at 2.4 s) | not noted |
| Brave | not noted | **3265** (at 2.9 s) | not noted |

It was read every half second, so the true top can be a little higher. It comes while Paris is being made, 2 to 3 seconds after the click.

**The three biggest holders at the peak** (three further Chrome runs, each worker asked for itself every 0.1 s):

| holder | before | at the peak | after |
|---|---|---|---|
| 1. The page itself | about 630: 436 buffers + 195 heap | **970 to 1115**: 773 to 914 buffers + about 200 heap | about 830 |
| 2. The four helper workers that build the town (`town-worker.js`) | 0 | **715 to 810**: 405 to 455 heap + 305 to 360 buffers | 0, they are stopped |
| 3. MapLibre's one worker | 416 | **605 to 670**: 390 to 490 buffers + 180 to 225 heap | 160 to 320 |

Then the town's two standing workers, 265 to 285 together (190 to 205 before, about 330 after).

- **All buffers together** are the largest kind: about 1.24 GB at the peak in Chrome run 1, against 0.69 GB before. Worker heaps: 857 MB, against 414.
- **The meshes are not the problem.** After landing the page holds 155 MB of mesh data for Paris and 100 MB for Rome, which is kept. Height tiles 26 MB, MapLibre's own tiles on the page under 10 MB.
- **About 300 MB of buffers on the page I could not name.** They are neither the two towns nor MapLibre's tiles, and were there before the click.
- **MapLibre's worker** swings by 200 to 300 MB within a quarter of a second, so much of it is waste waiting to be cleared. It cuts tiles for some 20 sources during the flight: over 400 tiles each for several of them, even nearly empty ones such as `lesson-labels`, `lesson-region`, `lesson-route`, `landmarks-credit` and `focus-src`. I did not measure how much each source costs.
- **The helper workers** are not stopped until a second after the ships are in (`map-landmarks.js`, `sliceBuild`). They stay at full size from about 1.5 to 3.3 s, long after most have handed in their work.
- **Graphics memory is in another process** and not in these numbers: that process was 1.76 GB before and 1.35 GB at the peak, of which buffers and textures 0.84 and 0.40 GB. The browser does not split those two here.

## 4. Astra, all 13 in one group, four orders

The orders are chosen so that every town's average place on the sheet is the same.

| town | mean mark | mean place | marks | places |
|---|---|---|---|---|
| Babylon | 9.22 | 2.8 | 8.6, 9.5, 9.4, 9.4 | 6, 1, 2, 2 |
| Isfahan | 8.95 | 3.8 | 8.9, 9.3, 8.1, 9.5 | 3, 2, 9, 1 |
| Venice | 8.95 | 5.0 | 8.7, 9.0, 9.2, 8.9 | 5, 5, 3, 7 |
| Florence | 8.85 | 5.5 | 8.4, 8.9, 9.0, 9.1 | 7, 6, 4, 5 |
| Constantinople | 8.85 | 5.5 | 8.3, 9.1, 8.8, 9.2 | 8, 4, 6, 4 |
| Rome | 8.78 | 4.2 | 9.2, 7.1, 9.5, 9.3 | 1, 12, 1, 3 |
| Alexandria | 8.78 | 5.8 | 9.0, 8.4, 8.9, 8.8 | 2, 8, 5, 8 |
| Paris | 8.55 | 6.8 | 8.8, 8.5, 7.9, 9.0 | 4, 7, 10, 6 |
| Cordoba | 8.55 | 7.0 | 7.8, 9.2, 8.6, 8.6 | 9, 3, 7, 9 |
| Carthage | 7.50 | 10.0 | 7.4, 7.7, 8.4, 6.5 | 10, 10, 8, 12 |
| Hormuz | 7.35 | 10.8 | 6.5, 7.9, 6.8, 8.2 | 13, 9, 11, 10 |
| Cairo | 7.03 | 11.2 | 7.1, 7.5, 6.5, 7.0 | 11, 11, 12, 11 |
| Baghdad | 6.40 | 12.8 | 6.8, 6.6, 6.1, 6.1 | 12, 13, 13, 13 |

There is a clear gap: nine towns from 8.5 up, four from 7.5 down. The last two are weak in every order.

- **Baghdad** (named in all four): show the Round City as a circle, with its walls inside each other. The same step that helped Carthage: a higher camera.
- **Cairo** (named in all four): the Citadel on its ridge above the market. Right for 1340. Astra also names the Sultan Hasan mosque, but that was begun in 1356, so it does not belong in this picture.
- **Hormuz** (named twice): barren mountains and a fort, so that it is clearly an island in the Gulf.

Carthage is no longer last: 7.50 now, against 6.8 and 6.2 in check 47. One of the four rounds still asked for "the circular military harbour", which fills the picture. It also asked for the Byrsa hill, which is not in view.
