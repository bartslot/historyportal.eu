# Check 66 of the 3D cities

Build `8889c1ebf`, compared with `3e631bf32` (check 65) and `dabe7e530`. Mac graphics chip, headless and muted, 1672 x 941. Pictures: `sheet.webp`.

## In short
- **Horizon: fixed while turning.** Hills and trees now move with the town. One new fault: exactly at due south the drawing on the horizon jumps to a different piece.
- **Ships: crews mostly stand well.** Two models need work: the dromon (Constantinople) and the lateen galley (Venice).
- **Rome's stop is not new** and is not our own code calculating. The map makes about 100 to 120 large ground pictures in one frame when the hills arrive, and the graphics chip then holds everything up.
- **Frame time: not measured.** The Mac was on battery the whole time.

## 1. Horizon
Turning from 5 degrees left to 5 degrees right of the start view, in half-degree steps, each step compared with the middle picture. Numbers are pixels moved over the first and last 5 degrees.

| town | horizon | far end of the town |
|---|---|---|
| Paris | 79 / 70 | 71 / 71 |
| Baghdad | 72 / 74 | 74 / 73 |
| Hormuz | 85 / 81 | 87 / 83 |
| Florence | 90 / 85 | 81 / 80 |

- Sliding is now at most 2 to 4 px over 10 degrees in Baghdad and Hormuz. Paris shows 8 px at one end and 1 at the other; the match there is weak (0.79). Florence keeps about 14 px over 10 degrees; that was about 10 in check 65.
- Hills, palms and clouds look right in the pictures. I saw no seam. Shimmer: nothing seen in the stills; I did not film it.
- Phone window (390 x 844): Paris, Baghdad, Hormuz, Florence and Carthage look right, also 4 degrees further on.
- **New: a jump at due south.** Between bearing 179.95 and 180.05 the drawing changes at once: Hormuz gets other mountain tops, Isfahan and Cairo other shrubs and lines, Constantinople a slightly different ridge. Normal turning over 0.15 degrees leaves a difference of 0.4 to 2.2 grey levels after lining up; the step over south leaves 4.6 to 15.9.
  - Cause, from reading the code: the bearing goes from +180 to -180 there, and `az / uWide` turns that full circle into something that is no longer a whole circle.
  - Suggestion: feed the horizon a bearing that keeps counting (180.05 instead of -179.95). I have not tried this.
  - Babylon (starts at 176) and Isfahan (163) are close to south. In Babylon walls hide it in the start view.

## 2. Ships
Every crew place was looked at from close by on one or more ships, from two or three sides where the camera had room.

| model | place (m to bow, m to starboard) | what I see |
|---|---|---|
| **dromon** | whole ship | **A light plank-coloured sheet lies on the water under the oars, much wider than the hull.** The dark water follows that same wide shape, with hard corners. Probably the hull outline at the waterline picks up the oars |
| **dromon** | (-12.6, 1.1) | **Stands in the wall of the stern cabin**: from port only a piece of robe shows through it |
| **dromon** | (9.6, -0.9) | Very close to the front cabin; in one picture the back touches its wall |
| **galley-lateen** | (-7.8, 1.4) and (-8.6, 0.1) | **Both stand in the rowing benches.** One is sunk to the waist seen from port, the other has a bench through the shins. Between the stern cabin and the benches is a flat deck that is free |
| galley-lateen | bow | Light tip sticks out in front of the bow at the waterline |
| galley-square-sail | (-10.6, -1.7), sitting | Sits partly under the pointed tower near the stern; from starboard it is seen between its legs. Does not cut through |
| galley-square-sail | other six | Good: feet on deck, shadow right, clear of the mast |
| galley-square-sail | stern and bow | Small light tip at the waterline |
| dhow | all four | Good. Those at (0.6, 1.2) and (2.8, -1.0) stand right behind the sail but not in it |
| river-barge-sail | (-5.0, 0.9) | Stands against the white sack; the lower legs are hidden in it from the bank |
| river-barge-sail | (4.4, -0.9) | Good |
| river-boat, gondola | all | Good |

Nobody stands beside a hull and nobody floats. Dark water follows the hull on the dhow, barge and gondola. It has visible corners at the ends on the square-sail galley and the river boat; on the river boat the patch is also bluer than green river water.

## 3. Carthage and the shore strips
- Island grass: now a soft patch, the blocky edge is gone.
- End of the strip on the near side: fades, no gap.
- Grey patch behind the right-hand stern: now reads as the ship's dark water, but with a sharp corner at about (1455, 690).
- **Causeway: the straight colour seam is still there**, along its length at about x = 1025, y = 600 to 860. Left is darker sand with marks, right is lighter.
- **The far half of the round island and of the harbour ring has no drawn shore**: plain sand against plain water. Not visible in the start view, clear when flying round.
- Far ends in Paris, Baghdad, Florence (and Carthage): 22 places looked at. The strip fades out, no gap. In Paris two small steps in the waterline are left where strip and map meet.
- **Rome has no shore strip at all.** The drawn area ends before the Tiber, so there is no edge to judge; the river there is a plain flat colour.
- Florence, seen in passing: a bare beige field with a hard green triangle on the town side of the easternmost bridge.

## 4. Rome's stop
Slow line, 1.5 MB/s, page bundled. Three runs each without recording, longest frame just after the hills arrive:

| build | runs (ms) |
|---|---|
| `8889c1ebf` | 194, 233, 273 |
| `dabe7e530` | 162, 178, 192 |

So the stop is **not new**. The new build looks somewhat longer, but three runs that overlap are too few to call it. Both are shorter than the 330 to 400 ms of check 65; that was measured from film, so the two cannot be compared directly.

What the recordings show (one per build):
- **One long wait in the graphics process, 178 ms now and 169 ms then.** All but 2 ms of it is `IOSurfaceImageBacking::WaitForCommandsToBeScheduled`: the browser waits until the graphics chip has taken the work.
- The page's own thread is mostly idle meanwhile. Its longest piece is 73 ms, of which 67 ms is `Blob` in a function of the map library (new build only).
- **What was handed over just before**, counted in a separate run: one frame with 120 new pictures of 1024 x 1024 (about 500 MB before the smaller copies), 6,100 draw calls and 300 rounds of smaller copies. An ordinary frame has none, about 290 and 4. A second run gave 98 pictures and 5,750 draw calls.
- They come from the map library's `acquireRTT`: when the hills arrive, it repaints the flat map onto every piece of ground at once.

Suggestions, none tried: get the hills for the end point before the camera is close, so the repaint happens high up; or let the map repaint a few pieces per frame. Speeding up the town's own code would not help here.

## 5. Frame time
Skipped: lid open, but on battery from start to finish (100 to 92 %). The numbers of check 65 still stand.

## 6. Astra
| town | mark | looks most computer-made | biggest gain |
|---|---|---|---|
| Carthage | 8 | tower (1010, 360), shed roofs (850, 430), water (1200, 700) | vary sheds, roofs and water marks |
| Hormuz | 8 | minaret (1425, 120), fortress wall (1490, 430), water (500, 760) | uneven ink on the large walls |
| Venice | 8 | cloud (925, 190), cloud (1580, 30), windows (1450, 520) | vary windows, tiles, clouds, water |
| Baghdad | 8 | bridge (1090, 650), market (1050, 800), wall towers (580, 465) | make the round shape visible |

Baghdad was 7 in check 65, Carthage 8; a point up or down is within Astra's usual swing. Astra calls Baghdad's straight front an error. The plan is round, but from this start view it does not read that way: a higher or more sideways view would show it.

## What I would do first
1. Dromon: keep the oars out of the hull outline; move the figure at (-12.6, 1.1) out of the cabin.
2. Venetian galley: move both figures to the flat deck.
3. Horizon: a bearing that keeps counting through south.
4. Carthage: the seam on the causeway, then the shore strip all the way round.
5. Rome's stop: earlier hills.
