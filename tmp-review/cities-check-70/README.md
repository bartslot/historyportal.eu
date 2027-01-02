# Check 70, Baghdad first (65a92878c)

Mac with M3 Pro, on its charger, headless and muted, window 1672 x 941. In Brave: Chrome is no longer on this Mac. Pictures: `sheet-baghdad.webp`.

## Right
- The round city reads at once. The caliph's court has a ring of palaces and houses round it with gardens, domes and courtyards, no two next to each other alike. From 35 m up they hold.
- The gates stand open. From in front you look through both, with the iron leaves swung inward.
- The battlements are round and have thickness. Palms on the horizon are small now.
- The flight from Far and back goes through the clouds without a jump. I compared every picture the window showed (701 in, 456 out): no odd step except where the page itself stopped, below.
- Turning round: nothing over 50 ms. Longest 37 ms (f718e0256: 35 ms).
- Flying out: longest 19 to 26 ms. Flying in a second time: 20 to 26 ms.

## Wrong
1. **Baghdad draws more slowly.** Middle frame (p95) in ms, three runs each, alternating:

| view | f718e0256 | 65a92878c |
|---|---|---|
| hero | 16.6 (18) | 19.8 (23) |
| high | 18.4 (21.4) | 23.6 (26.3) |

   The new code with the old plan gives the old times, so it is the plan. Tried in the browser only:
   - Without round battlements (`merlon: "big"` for all 40): high 20.1, hero 19.2. They are 83,000 of the 104,000 extra far triangles, and everything is drawn twice. In "high" that is most of the loss. Far away, give them the old four-point shape without thickness.
   - With all the old landmarks: high 19.5, hero 18.0. So about half of hero's loss is not in the landmarks. Not found yet. The plan also has half as many bytes of trees again and more street quarters.
   - Without the princes' houses, or with the old gates: no difference.
2. **A gap between the great wall and the gate, on its left.** In the start view at (835, 360) you look through it to the houses behind. `Main wall Kufa Gate` ends a few metres short of the gate block. On the right it joins.
3. **The fields come late on the way in.** At 5.0 s (zoom 15.4), out of the clouds, the town lies in bare sand. The green fields and the ground of the court fade in from about 5.3 s. On the way out they are there at the same zoom. Ask for them while the clouds still cover everything.

## Could be better
- The first flight in stops once for 163 to 181 ms, at zoom 13 to 14 (f718e0256: 202 and 212). It falls inside the clouds, which then jump on. A little before, at 1.1 to 1.3 s, 75 to 90 ms, when the clouds come up.
- In "high" and while flying, a sector of pale houses lies between brown ones, with straight edges. It is the border between the near houses and the far ones.
- The court itself is empty, and its brown patches are strong and hard-edged from 35 to 260 m.
- Between the town and the green horizon lies a pale empty strip. The palms seem to float above it (hero, y 95 to 110).
- From about 70 m the round battlements turn into six-sided ones, with a hard angle.

## Astra on the hero view alone: 7 out of ten
1. (1180, 365) battlements: same shape, same distance.
2. (760, 760) roofs in front: the same openings and parallel edges.
3. (420, 610) palms along the river: evenly spaced, alike.

Best: the composition from the air, the warm restrained colours, the line work of wall and water.

## Uncertain
- The named view `court` still ends up inside a wall when I set it from the plan's numbers. It may be my way of setting it.
- Numbers before this check were from Chrome; these are from Brave.

# Check 70, the rest (65a92878c)

Brave, on the charger, headless and muted. Pictures: `sheet-rest.webp`.

## Right
- **Venice's colour:** the sea is one colour at 200 and 400 m, in four directions, and the same by all three routes (far map, Florence, Venice to Rome and back). The layer colours are identical too.
- **The line in the sea at Constantinople is gone.** None in Carthage, Alexandria, Hormuz or Venice either, from 300 m. Shores, ships and houses stand right on the rebuilt ground.
- **Babylon's court from 30 m:** the washes are round now.
- **Baghdad's towers:** the mats read as cloth on posts now, not as tables.
- **Walls and towers** in Constantinople, Carthage, Cairo, Cordoba and Babylon, 36 usable pictures of 40: no floating tower, no gap, no loose battlement. (Baghdad has one gap, see above.)
- **All 13 towns:** nothing missing in the start views, one stack each, no page errors. Chrome could not be checked: it is no longer on this Mac.
- **Rome over a slow line:** longest stop 43 to 45 ms in four runs. The second pause did not come, so there is no trace of it. It came on battery before.

## Wrong
1. **Babylon's start view, the right wall:** the pen lines of the battlements run down into the wall below them, and the wall's top edge has no line (1180 to 1672, 185 to 370).
2. **A needle on Carthage's horizon,** seen from the harbour wall looking west: one steep smooth spike. It is not a mountain shape.
3. **Cairo's citadel:** the stones in the walls are higher than wide, as if the pattern were turned a quarter. The ground there is a smooth wash without any pen.

## Could be better
- **Fields from 30 m** (Baghdad, Cordoba, Carthage, Babylon): one flat colour with almost no pen, and the houses between them are blocks without doors. From 90 and 200 m they work and I saw no repeat.
- **Venice from 400 m, west and east:** the land turns from cream to yellow along a straight line, where the town's box ends.
- **From 300 m the painted hills float:** between the ground and the hills lies a plain band with two hard edges, in all five towns with rebuilt terrain.
- **Cairo:** a lone tree in the fields is bigger than the houses next to it.
- Three towns log "a bad ground height", cut to 60 m: Constantinople, Cairo, Florence. I saw nothing wrong in the pictures.

## Frame time at the start view (ms, middle / p95, Brave)
rome 14.0/16.0, paris 14.0/14.3, venice 12.8/13.3, alexandria 11.9/14.6, babylon 12.1/12.5, **baghdad 17.3/18.0**, cairo 12.8/13.5, carthage 12.4/14.6, constantinople 14.7/15.7, cordoba 13.8/16.2, florence 13.5/13.7, hormuz 12.7/13.1, isfahan 13.8/14.1.
Check 65 was Chrome, mostly 1 to 2 ms lower, so do not compare them directly. Baghdad stands out by 2.6 ms.

## Memory (MB, all processes that count; Brave)
| flight | at rest | highest | after |
|---|---|---|---|
| Rome to Paris | 3156, 2841, 3234 | 4743, 4232, 4666 | 3919, 3025, 3497 |
| Rome to Baghdad | 2871 | 4521 | 3104 |

Middle 4666, against one Brave run of 4010 in check 68. That may be the newer Brave or the freshly started Mac; I have not compared with the old build.

## Astra, one picture at a time (start views)
| town | mark | three places that look most computer-made |
|---|---|---|
| Cairo | 8 | (814, 391) the mosque's arches and battlements too even; (1125, 616) wooden windows all alike; (790, 773) camel and figures look pasted in |
| Constantinople | 7 | (1430, 720) roof tiles; (930, 650) paving too regular; (1190, 300) cypresses alike |
| Venice | 7 | (1325, 430) windows and shutters; (575, 375) the bridge's railings; (1200, 690) paving and figures |
| Babylon | 6 | (1270, 520) brick courses of the right wall; (780, 300) gate too symmetrical; (1030, 700) stall and figures |
| Carthage | 6 | (780, 330) the roofs in a band, all alike; (1120, 620) the water's streaks; (850, 120) clouds too smooth |

Her marks move by about a point between runs.

## Uncertain
- Four wall pictures came out from 1.7 km up. At those spots I jumped before the ground height had loaded. I take it as a fault of my way of jumping, and left them out.

---

## Check 70 of the 3D cities: first part

**Not finished.** The Mac went to sleep on battery (12 %) around half past midnight on 31 December and since then wakes only for moments. I stopped there, because nothing measured in that state can be trusted. What is below was done before that, except Babylon's court (see 3).

Builds: `9b0f3e7ac` (points 1, 2, 4) and `bf0d2a7c7` (Baghdad, Babylon's court). New coast file in place (5.7 MB; the old one, 2.2 MB, was the same as `coast-italy.pmtiles` in git). Mac graphics chip, headless and muted, 1672 x 941. Pictures: `sheet.webp`.

## 1. Constantinople (`9b0f3e7ac`)
- **The green on the sea is gone.** There is a strait and an Asian shore from zoom 14 to 16 and from 200 to 400 m.
- Left over: a faint straight line in the sea where the town's own water ends (zoom 14 and 16, 300 and 400 m). The Asian coast is angular from close by, with an ink line that the town's own shore does not have.
- **The waves turn now,** also on ground already drawn. After a turn of 90 degrees three small steps of about 0.35 grey levels each, no visible jump. Making all ground pictures anew afterwards changes nothing (0), so nothing old is left behind.
- After 180 degrees nothing needs to change over: the strokes lie along the same line.
- The open ground inside the sea wall: not judged on `bf0d2a7c7`.

**Longest frame while turning**, four turns each (90, 180, 90, 180 degrees in 2.5 s), ms:

| | during the turn | in the 1.7 s after it, when the waves change over |
|---|---|---|
| Constantinople | 65, 35, 35, 34 | 35, 35, 35, 35 |
| Venice | 35, 35, 35, 36 | 35, 35, 35, 36 |
| Rome | 35, 34, 35, 35 | 34, 35, 35, 35 |

No frame over 100 ms. The browser gave about 30 pictures a second throughout, so 34 to 35 ms is its own rhythm here, not the cost of a frame. Afterwards the map stops drawing in Constantinople (0 to 1 a second); in Venice and Rome it stays at about 24 a second at zoom 17.2.

## 2. Venice from 200 and 400 m, four directions (`9b0f3e7ac`)
- **The colour step is still there in every direction,** with a straight edge between lagoon and sea, and the olive shoals behind it. At 400 m the pale strip under the sky still has a hard edge.
- **Cause: Venice's own colour is not on the map.** While in Venice, `detail-sea`, `detail-water` and `detail-land-wash` still have the chart's own values. In Constantinople and Babylon they do have the town's colours.
- Likely reason, from the code, not yet proven: on the way in, neighbouring towns are put on the map as well. `tintRound` remembers only the last one. When that neighbour (Florence, for instance) is taken off again, `untint` puts the chart's colours back, and Venice is not coloured a second time. Remedy: after `leave()`, colour again for the town that is in view. Alexandria and Cairo may have the same trouble.
- Flying out from Venice shows the chart's normal sea, but that says little, as it never changed. After Constantinople, at zoom 6, the layers still carry the town's rule, but it only starts at zoom 12.5, so the sea looks normal. In Rome the chart's own values are back.

## 3. Open ground
- **Babylon's court, 30 m** (`bf0d2a7c7`, one picture, taken in a moment when the Mac was awake): the stones and strokes are there and it no longer looks smooth. But the washes now have **straight, angular edges**, like cut paper. Their outlines went from 56 points to 26 to 56, by size. More points close by, or a rounded line, would help.
- Not done: Babylon at 50 m, Constantinople, Carthage, Cairo, Cordoba, and Baghdad from 30 to 200 m.

## 4. Rome's stop (`9b0f3e7ac`)
Longest frame near the hills, ms:

| | runs |
|---|---|
| six runs with a CPU profile | 55, 192, 65, 135, 85, 135 |
| without a profile, same batch | 89, 86 |
| later, taking turns: `1f38fa053` | 67, 99, 54 |
| later, taking turns: `9b0f3e7ac` | 47, 47, 47 |
| with a trace of the graphics process | 55, 66, 109 |

Beside the older build it is no slower. The first batch was slower as a whole; the Mac was short of memory (12 GB swapped out).

**The second pause, about 7.5 to 7.9 s, is mostly waiting.** It came in runs 1, 2 and 4 with a profile (497, 192, and 151 plus 91 ms) and as 97 and 82 ms in one run without.
- In the 497 ms pause the page's main thread did nothing for 382 ms. In the 192 ms one, 104 ms.
- The work that is there: messages from the helper threads, `getProgramParameter` (asking whether a shader is ready), and in one run 33 ms of memory clean-up.
- So the page waits for something outside its own thread, probably the graphics process. I traced that process in three runs, but the second pause did not come in any of them. That part stays open.

## 5. Baghdad (`bf0d2a7c7`)
- **Bridge:** piers, arches and a trodden road can be seen; from the start view it still reads as a clean, regular shape.
- **Towers:** clearly differ in width, height and colour. In these three views none floats and there is no gap in the wall.
- **Mats on posts:** on some towers. From afar they look like dark tables, because the posts and the edge are heavier than the mat.
- **Market:** no two stalls alike in these views, in several colours. Much better.
- **Round court:** no rows any more from the start view.
- Not done: towers and market from close by. The named view `court` ended inside a wall when I set it by hand; that may be my way of setting it.

**Astra, start view: 8** (7 in check 69). Most computer-made: cloud (1515, 75), bridge (1080, 625), river surface with even wave marks (820, 640). It no longer names the market or the towers.

## Still to do
- Open ground outside the five towns; walls and towers in Babylon, Cairo, Carthage, Constantinople and Cordoba.
- All 13 towns in Chrome and Brave: anything missing, ground stacks, errors. Stacks were 1 in every run in Rome.
- Memory Rome to Paris; Baghdad's stop and memory.
- Proof of Venice's colour.
- Astra on Constantinople, Venice, Babylon, Carthage and Cairo.
- Frame time: on battery throughout.

## The Mac's disk
One batch, the nine runs beside the older build and with the trace, ran with about 4.2 GB free, under the limit of 5 GB: my waiting script gave up after four minutes and went on. I corrected it; after that every run started above 5 GB. It never went under 3 GB.
