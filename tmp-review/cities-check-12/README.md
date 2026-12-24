# Cities, check 12

Build `675e3ffd1` against `9c00c3ebc` (check 11), on the same Mac. Headless and muted, 1672 x 941. No repo code changed; timing marks and the one trial were added in the test browser only.

| Question | Answer |
|---|---|
| The pauses of 66 to 108 ms over Rome | **Smaller, not gone:** 61 to 69 ms in 7 of 8 flights. Once 463, see 1 |
| The Circus, whole flight | No frame over 45 ms from zoom 11 on; before that 47 to 62 ms at zoom 6 to 7 |
| The stop while the map stands still | From one block of 0.83 to 1.17 s to at most **0.51 to 0.54 s** |
| First visit, in flight | After the still moment good (0.17 to 0.25 s). **Leaving earlier it got worse: 0.5 to 0.75 s**, was 0.16 to 0.31 |
| The cause of that | The one-thing-a-frame draw **in the flight**. Without it: 0.16 to 0.39 s |
| Slow laptop, mouse on Rome's sign first | Town **4.1 s before landing**, people 2.8 to 2.9 s before |
| Weakest towns | Hormuz, Carthage, Baghdad |

**My advice: draw ahead only while the map stands still.** The draw in the flight does more harm than good.

## 1. The ordinary flight, whole length

Slowest frame, ms, with its zoom; `-` = none over 45. Four flights each, old and new in turn, each waiting for a quiet Mac.

| | last build | this build | frames a second |
|---|---|---|---|
| Rome, Chromium | 68 z3.6, 64 z17.4, 60 z3.6, 76 z15.1 | 66 z14.7, 66 z3.6, 67 z12.5, 65 z14.9 | 85 and 83 |
| Rome, Brave | 61 59 58 59, all z3.6 | **463 z13.7**, 61 z11.2, 63 z11.3, 69 z11.3 | 59 and 59 |
| Circus, Chromium | - - - - | 48 z7.1, 47 z6.6, 49 z6.5, 59 z6.5 | 99 and 97 |
| Circus, Brave | 49 47 46 50, all z14.2 | 56 z7.3, 62 z6.6, 55 z6.4, 58 z7.3 | 60 and 60 |

Only between zoom 11 and 15.5, Rome:

| | last build | this build |
|---|---|---|
| Chromium | 68 60 0 76 | 66 64 67 65 |
| Brave | 51 54 50 53 | 463 61 63 69 |

- From zoom 15.5 on: Rome 0 0 46 55 (Chromium) and 45 45 0 0 (Brave), the Circus nothing in 8 flights. Close to the ground it is good.
- The last build did better today than in check 11 (then 66 to 108). So most of the gain I expected here is not the new build's.
- **The 463 ms** came in the very first Brave flight with this build, and not in the next three. Most likely this Mac had to make new shaders then: a real first visit, not an imitated one. It fits section 2.
- The new pauses at zoom 6 to 7 at the Circus are the draw in the flight: it starts there now.

## 2. The first visit

Every shader made unique, Chromium, three flights per row. Stops of 140 ms and more in flight.

| Leaves | last build (check 11) | this build | this build, no draw in the flight |
|---|---|---|---|
| Rome on "/", after the still moment | 233 208 171 / 186 165 142 / 155 256 | **147 237 / 166 165 / 142 246** | |
| Rome on "/", 1.5 s after the first rest | 177 274 181 309 200 / 167 161 162 163 147 / 161 160 259 153 | **605** 162 / **598** 150 / **591** 152 141 | 156 151 160 / 146 215 155 150 / 148 245 269 150 |
| Rome on the cities page | 164 311 170 211 153 / 157 313 179 168 157 | 389 **745** 199 / 317 **512** 212 202 158 270 / 293 **505** 306 141 186 | 385 141 143 / 154 366 190 147 / 241 169 187 142 |

- **Standing still:** the town is drawn ahead in 20 frames; the longest single draw takes 513 to 538 ms (was 827 to 1163). One of the things in it is a big shader by itself, so fewer things per frame will not cut it further.
- **In the flight:** one thing a frame sounds small, but the browser hands the work to the graphics chip, which piles it up. It then stops once for 0.6 s at zoom 9.6 ("/") or 0.5 to 0.75 s at zoom 14 to 15.6 (cities page). All six flights had it; none of the six without the draw did.
- The town is not later without it: 4.3 to 4.6 s before landing.

## 3. The slow laptop, mouse on the sign

Cities page, page and workers 4 times slower, shaders not new. The mouse goes to Rome's sign 1 s after loading, rests there for 3 s, then clicks.

| | Town in | People in |
|---|---|---|
| Check 11, no mouse | +0.7 +0.3 | +1.3 +0.9 |
| **This build, mouse rested 3 s** | **-4.1 -4.1** | -2.9 -2.8 |

One trial flight beforehand gave -4.0 and -2.9. The hover starts the work after 0.2 s, and the town is worked out 5.4 s later on such a laptop. So a rest of 3 s is more than enough; after a quick click the rest happens during the flight, and the town is still in time by my reckoning (not measured).

## 4. The thirteen towns

All start views taken once in both builds. No black pixels in 26 views.

### Weakest beside their reference picture

1. **Hormuz.** The reference stands in a street, between wind towers, courtyards and mat roofs. Ours looks from the sea: nearly half the picture is empty water, and the town is a far strip of alike pale boxes. The wind towers are hardly to be seen, and people are dots. The minaret is good.
2. **Carthage.** The reference has a yellow and white street, a temple on a hill and the round harbour close by. Ours has blank beige roofs over the whole front, no street and no temple hill, and the harbour, the best thing about it, is pale and far. The ships are flat grey shapes without a line.
3. **Baghdad.** The reference is about the round city: a high gate and the green dome. In ours the green dome is a dot on the horizon (46/24), the wall is one flat band, and empty roofs fill the left front.

Close behind: **Babylon** (empty roofs in front, a pale tower without its stairs, no blue gate) and **Isfahan** (the square is mostly bare sand, and the trees are round balls on sticks).
Strongest: Rome, Florence, Constantinople, Cairo.

What the three share: the camera stands too high and too far back, so roofs or water take the front. In the references a street leads into the picture with people at 10 to 20 % of its height. **A lower start view between the houses would win more than more detail.**

### Astra, one thing an illustrator would change

- **Hormuz:** the rigging, at 4/59, 44/63 and 94/62. Masts and ropes too straight, too large or loose from the boat. A clear mast foot in the hull and a few thin, slightly bent ropes.
- **Carthage:** the rows of sheds round the harbour, at 8/34, 52/30 and 86/33: too alike and too neat. *My note:* the war harbour really was a ring of equal ship sheds, so keep the rows. Do break the pen lines and leave parts open; not the "varied quays" Astra suggests.
- **Baghdad:** the flat roofs, at 12/70, 48/57 and 86/63: edges run at angles that don't agree, and some parapets seem to float. Clear roofs with a short wall under the edge, and small gaps between houses.

### New faults (percent from the left / from the top)

- Isfahan 64/96: a dark brown egg shape; a horse seen from straight behind, without legs or head.
- Constantinople 41/84: a brown horse from behind, stretched tall, with five men packed around it. The one at 57/88 has the same shape.
- Isfahan 24/92: a man with both arms out, right behind another; it reads as one figure with four arms.
- Rome 48/98: a loaded animal from behind reads as a heap of blue and brown stones.
- Rome 48/75 to 48/92: three stalls in a row still touch each other's awnings in the picture. They no longer cover the goods.
- Florence 42/97: a woman in purple under the awning is taller than its opening; the people beside her come to her waist.
- Florence 48/65: four awnings close together at the foot of the bridge.
- Cairo 35/57: awnings of stalls and shops in one tangle on the left side of the street.

### Still there

- Rome 55/23: the patch by the Colosseum is a soft wash now, much better, but its ragged edge still draws the eye.
- Constantinople 51/12: the rider on the column is a stack of blocks. The reference has a real horse and rider here.
- Cordoba 74/86: a grey smudge with a white centre on the ground.
- Venice 88/85: the red awning has a pole now, but still comes out of the wall's edge.
- Florence 46/75: the small roof tip out of the wall.
- People right behind each other: Venice 86/96, Constantinople 37/94, Babylon 87/88.

### Better

- Goods are clear now: bread, cloth and fruit. The mystery cones are nearly gone; Baghdad, Babylon and Venice still have some.
- Cairo's street is open again, and the awnings no longer cover each other in most towns.
- Paris's roofs are calmer, with real rests. That works, and could go further on the near roofs.
