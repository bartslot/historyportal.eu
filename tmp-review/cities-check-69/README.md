# Check 69 of the 3D cities

Build `42611e95e`. The market stalls, Astra's start views of Baghdad and Hormuz and the cause of the waves were done on `1f38fa053` (only two walks.json differ). Mac graphics chip, headless and muted, 1672 x 941. Pictures: `sheet.webp`.

## In short
- **Right:** Babylon's ground no longer repeats, Paris is green, Venice's sea closes up to 100 m, one ground stack, Rome's stop and memory unchanged, the stalls stand well.
- **Wrong:** the waves do not turn on ground that was already drawn; green lies on the sea beyond Constantinople's own water; Venice has a pale strip with a hard edge from 200 m.
- **Not covered:** frame time (on battery throughout).

## 1. Babylon
- No repeat seen from 30, 50, 100 or 200 m, nor straight down.
- From 100 and 200 m, with grass in view, it looks painted. In the palace court from 30 and 50 m it does not yet: smooth, see-through blobs of 10 to 30 m lie over each other, and they cover most of the small stones and strokes. Astra on that court from 100 m: 8, but "more like camouflage or marble"; its one wish is fine soil and gravel over the whole ground.
- Suggestion: draw the marks (`m0-bare-marks`) once more above the washes, or make the washes smaller and more ragged close by.
- Softly in, difference with the patches hidden, grey levels: zoom 16: 0, 16.2: 2.2, 16.4: 4.5, 16.6: 6.6, 16.8: 8.7, 17: 9.8.

## 2. The sea to the horizon
**Venice**, over the sea and inland:

| height | what is there |
|---|---|
| 40, 100 m | closed, no band that disturbs |
| 200 m | pale grey-green strip, y 84 to 135, soft edge to a darker blue |
| 400 m | the same strip, y 10 to 113, with a **hard straight edge** to the blue |

The cream band is gone; its place is now sea-coloured, but much paler than the map's own sea beside it. Also from 200 m: the lagoon's own water ends in a straight-sided corner against the darker blue.

**Constantinople:** no pale band, but from 200 and 400 m, looking south-east, **olive green land lies where the Sea of Marmara should be**, with straight edges.
- Zoom 14 to 16: there is land on the Asian side, but it begins at the straight edge of the town's own water (28.9985 E) and covers the strait too. No coast is to be seen.
- Cause, tested at 29.004 E, 41.006 N by hiding layers one at a time: the raster `detail-land-wash` paints over `detail-sea`. Without it the spot is blue. `detail-sea` also covers a point I took for the Asian side (29.03 E, 41.005 N), so hiding the wash alone would probably take that land away too: this place needs a finer coast. I did not check whether older builds had this; the layer itself is older.
- One thing in passing: the open ground inside the sea wall (40 m view) still shows a clear repeat, as Babylon did.

## 3. Constantinople, turning over the sea
**The waves do not turn properly.**
- After 90 degrees: the difference between pictures over 1.9 s is 0. Six seconds later all strokes still run at the viewer, although the layers' settings have changed over.
- After 180 degrees: a mix. Level strokes left and right, old strokes in the middle.
- Cause: with terrain on, MapLibre keeps a finished picture of each piece of ground and only makes it anew when the zoom, the tiles or the set of visible layers change (`render_to_texture.ts`, `RTTFingerprint`). A changed opacity is not among those.
- Tested in the browser: releasing those pictures once (`tile.releaseRTT(map.painter)` on 15 or 16 tiles) put every stroke level at once.
- Ways out: release them in a few steps during the fade, which redraws the ground each time; or release them once, at the end of the turn, which is cheap but a jump.
- The map does stop drawing: 0 frames a second after each turn, at zoom 16.6 and 17.2.

## 4. Paris
Green enough from 30, 100 and 300 m, with some bare earth left in it. No visible repeat. I would leave it like this.

## 5. Has anything slipped?
- Ground stacks: 1 in Babylon, Constantinople, Paris and Rome.
- Rome's stop: 63, 55, 52, 57, 45, 63 ms (check 68: about 53). The first run also had a pause of 589 ms, 1.5 s after the hills; the five after it did not. Same kind as the three in check 68; cause still not found.
- Memory Rome to Paris in Chrome, one run: peak 3,986 MB, graphics process 1,822 at most. Check 68 had 3,742 to 4,111 and 1,798 to 1,817.

## 6. Frame time
Not measured: the Mac was on battery.

## 7. Astra, one picture at a time

| | mark | most computer-made, in Astra's order |
|---|---|---|
| Babylon, 100 m, with grass | 7 | roofs top right, too exact (1370, 130); grass with stamped stones (1050, 540); palms along the road (1430, 300) |
| Paris, 100 m | 7 | far houses, evenly spaced (910, 75); loose houses, all alike (1320, 360); road too smooth and even in width (1090, 320) |
| Venice, start | 8 | cloud top right (1530, 190); pink building in front, flat (1600, 700); people on the quay look stamped (890, 500) |
| Baghdad, start | 7 | bridge (1100, 620); front wall and equal towers (600, 460); market, repeated stalls and figures (1130, 800) |
| Hormuz, start | 8 | minaret (1420, 125); large mosque wall (1360, 390); boat in front, planks too even (1515, 720) |

**The market:** in Hormuz Astra no longer names it. In Baghdad it still does, in third place. Marks swing by about a point.

**The stalls from another view:** from two sides and from above in both towns. None stands in a wall, in the water or on a street's edge. In Baghdad's row the awnings of neighbours touch or just overlap (centres 2.7 to 3 m apart), which looks natural for a market.

## The Mac's disk
3.1 to 6.1 GB free. I waited for 5 GB before each new browser run after the first ones. No recordings.
