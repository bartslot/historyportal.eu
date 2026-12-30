# Check 67 of the 3D cities

Build `ebf15aefb`, compared with `8889c1ebf`. Mac graphics chip, headless and muted, 1672 x 941. Pictures: `sheet.webp`.

## In short
- **Rome's stop is shorter, but one layer still doubles the work.** Every town has **two** stacks, not one. The layer in between is **`territory-ink`** (custom layer, `resources/js/map/territory-ink.js`), between `boundaries-fill` and `lesson-route`.
- **Flying from town to town got heavier.** The signs are now back below zoom 14.2, so between Rome and Paris there are four stacks where the old build had two. Peak memory went up by about 310 to 360 MB.
- **Both go away together** when I take `territory-ink` out and put the two sign layers above the flat layers, in the browser only: one stack all the way, the stop is about 50 ms, and the memory peak is lower than in either build.
- Due south, ships and Carthage's shore: fixed.

## 1. Rome's stop
1.5 MB/s, page bundled. Longest frame from just before to 1.2 s after the hills arrive.

| build | runs (ms) | middle |
|---|---|---|
| `8889c1ebf` | 221, 250, 229, 376, 245, 289, 279 | 250 |
| `ebf15aefb` | 87, 241, 135, 181, 219, 147, 205, 161, 198, 184, 145, 147, 181 | 181 |
| `ebf15aefb`, `territory-ink` hidden (try-out) | 50, 41, 77, 73, 43, 45 | 48 |

The first seven runs of the two builds alternated; the last six of the new build alternated with the try-out. The 241 came 1.2 s after the hills; at the hills themselves that run had 159.

In the frame in which the hills arrive (separate counting runs):

| | new 1024 pictures | draw calls | rounds of smaller copies |
|---|---|---|---|
| `8889c1ebf` | 120 (another run 92, then 12) | 6,124 | 300 |
| `ebf15aefb` | 60, both runs | 5,969 | 150 |
| `territory-ink` hidden | 24 | 5,894 | 75 |

Stacks at the start view: **2 in all 13 towns**. The first holds 16 layers, `bg` to `boundaries-fill`; the second `lesson-route` to the town's street ink. Everything else that is not flat comes after the last flat layer and does no harm.

In Rome's start view, hiding `territory-ink` changed nothing but the walking people. In a lesson with a drawn territory it does matter, so it cannot simply go.

Suggestions:
- Add `territory-ink` only while there is a territory to draw, or set its visibility to `none` when nothing is drawn or above zoom 14.2. It must be `none`: a layer that draws nothing still splits the stack.
- Move `chart-ridges` and `chart-tufts` above the last flat layer (I put them before `lesson-labels`).

## 2. Memory, Rome to Paris
Page plus graphics process, about two samples a second from the system, so short peaks can be missed. Three runs each, MB.

| | total peak | middle | graphics process, highest |
|---|---|---|---|
| Chrome, `8889c1ebf` | 4034, 3988, 3961 | 3988 | 1929, 1998, 2000 |
| Chrome, `ebf15aefb` | 4244, 4345, 4541 | **4345** | 2324, 2324, 2316 |
| Brave, `8889c1ebf` | 4067, 3955, 3863 | 3955 | 1897, 1853, 1789 |
| Brave, `ebf15aefb` | 4542, 4266, 4223 | **4266** | 2190, 2173, 2182 |
| Chrome, try-out with both changes | 3849, 3785, 3914 | 3849 | 1844, 1806, 1807 |

At rest in Rome the two builds are equal, about 1.6 GB in the graphics process; the try-out has 1.4 GB.

Stacks counted during the flight: old build 2 at every zoom from 10 up. New build **4 from zoom 10 to 14.2**, then 2. The old build hid the signs on landing and only asked again at the end of the next flight, so they stayed away between towns.

## 3. Frame time
Skipped: on battery from start to finish.

## 4. The chart from zoom 10 to 15
- One mountain and one tuft in Italy, followed at zoom 10, 12, 13, 13.5, 13.8, 14, 14.15 and 14.3. Both are full up to 13.5, half at 13.8, barely visible at 14 and gone at 14.15. No jump between these steps.
- After a visit to Rome the mountain is back at zoom 10, looking the same. I did not get to the tuft on the way back up.
- Nothing seen missing at zoom 9.5 to 13. East of Rome a hill-shaded square ends in a straight edge at zoom 10 and 11. I did not compare that with the old build.

## 5. Due south
Hormuz, Isfahan, Cairo and Constantinople, from 179.8 to 180.2 and back: **no jump left**. The step over south now differs as little as any other step (0.3 to 1.8 grey levels, it was 4.6 to 15.9).

After a full circle the drawing on the hills is different from the start, as expected. In Hormuz you can see it side by side: other mountain tops. In Isfahan and Cairo only shrubs and lines change; in Constantinople hardly anything. While turning, nothing jumps.

## 6. Ships
- **Dromon:** the sheet of planks is gone and the water shows between the oars. All four places stand free on deck.
- **Venetian galley:** both figures stand on the flat deck, clear of the mast and the cabin. The one at (-14.3, -0.9) is close to the cabin wall but does not touch it.
- **Square-sail galley, (-8.0, -1.8):** sits free of the tower, on a box, with the shadow in the right place.
- **Paris barge, (-6.0, 0.9):** legs free of the sack now.
- **Dark water:** smooth round every model, no corners. In Venice, Paris and Hormuz it now has the colour of the water around it. No light tips left at bow or stern.

## 7. Shores and streets
- **Carthage:** the shore strip now runs all the way round the harbour and the island, 14 places looked at. **New to see: behind some sheds, between shed and town wall, lies a sliver of blue water** with its own shore. Probably the harbour outline runs a little under the ring there. I did not check whether it was there before.
- **Grass edges:** Florence and Baghdad end crisp and dried, without steps. In Paris I had one clear close view, also good. In Constantinople my four places fell at or outside the end of the strip, so I cannot judge the edge there; the strip does fade out without a gap.
- **Bare-earth streets:** Baghdad, Hormuz, Isfahan and Cairo end raggedly; no holes and no wrong colours in four views per town. My views of Babylon and Carthage showed hardly any street, so those two are **not checked**.

Seen in passing, not compared with the old build:
- Paris: the wooden bridge near the start view stops at a stone pier in the river, well short of the bank.
- Baghdad: between the two city walls there are palm shadows without palms, on a flat, undrawn field.
- Babylon: from above, the green ground is one patch that repeats visibly.

## The Mac's disk
The disk ran full during this check. I had a memory recording and other test browsers running at the same time. Most of the space went to the memory the Mac itself parks on disk (16 GB at that moment, 13 GB a little later), the rest to my recordings. I deleted only my own files from this check and measured memory without recordings, one browser at a time, after that. About 4.4 GB is free now.
