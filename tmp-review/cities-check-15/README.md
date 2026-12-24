# Cities, check 15

Build `143acee52` against `e2150957e` (check 14), on the same Mac. Headless and muted, 1672 x 941. No repo code changed; timing marks and the one trial were added in the test browser only.

| Question | Answer |
|---|---|
| Opening the map, first visit | The 1.1 s stop is now **0.50 to 0.59 s**. What is left is the icon's **first draw**, not its linking |
| The hills right after it | Unchanged: **0.62 to 0.73 s** |
| Click on Rome right after opening | Flies well: longest stop in flight **0.25 to 0.36 s** |
| Alexandria's lighthouse | Not clear enough yet: 10 % of the picture's height, 30 % in the reference |
| Cordoba's well | Solved |
| Hormuz's boats | Lie on the sand now. Only the oars are odd |
| Constantinople's rider | A real horse and rider from the side; from the start view still a brown lump |
| Astra's marks | 7 out of 10 for all four |
| Weakest towns now | Isfahan, Alexandria, Florence. **Paris left the list** |

## 1. First visit: opening the page

Every shader made unique. Longest stops in ms.

| Page | Browser | Before the map stands | Right after the icon appears | Hills (`warm-hills.js`) |
|---|---|---|---|---|
| cities.html | Chromium, 4 runs | 242, 293, 303, 294 | **587, 578, 585, 588** | 731, 619, 623, 624 |
| / | Chromium, 2 runs | 332, 327 | **555, 499** | 628, 626 |
| cities.html | Brave | 220 | **526** | 672 |
| / | Brave | 167 | **531** | 666 |

- Check 14, cities.html: 1090 to 1173 for the first stop. **So that one is halved.**
- The icon appears 1.1 to 1.7 s after the start. The stop starts within 25 ms of its first draw.
- **Trial, cities.html, two runs each, in turn:** the icon linked as built but never drawn. The 0.58 s stop is gone; the longest are 632 and 625 (the hills), then 189 and 331. So linking beside the page works, and the rest is the graphics chip getting the big shader ready at its first use. Linking ahead does not do that part.
- **Suggestion:** as in check 14, a small shader of its own for the icon, or a picture. Then the town's big shader still needs its first draw at some moment: the rehearsal while the mouse rests on a sign is the natural place for that.
- Not measured: whether the town's flight gets slower if the icon no longer warms that shader up. Worth a check when it changes.

### Then a click on Rome

| When | Browser | Longest stops in flight (ms) | Frames a second |
|---|---|---|---|
| map just at rest | Chromium | 291 z15.1, 287 z10.5 | 68 |
| map just at rest | Chromium | 283 z10.7, 207 z14.3 | 68 |
| about 0.7 s earlier | Chromium | 281 z10.7, 235 z9.4 | 62 |
| about 0.7 s earlier | Chromium | 355 z10.7, 153 z9.9 | 62 |
| map just at rest | Brave | 275 z10.9, 186 z14.4 | 50 |
| home page, its own button | Chromium | 253 z10.1, 182 z14.3 | 68 |
| home page, its own button | Chromium | 254 z10.1, 141 z9.5 and z16.7 | 68 |

- Clicked that early, the map waits 0.66 s before it moves: it does the hills first. A sign on Rome ("on its way") in that moment would help.
- The town always stands before landing.

## 2. Alexandria, Isfahan, Paris

Pictures: reference above, ours below. Places are percent from the left / from the top.

- **Paris: the big step of this build.** A wide street with people leads to the gate and its two towers. The river and Notre-Dame are out of view now, and two bare roofs fill the front corners (left 15/75, right 85/60).
- **Isfahan: small steps.** The camel is right: its load sits on the hump. The canal leads the eye to the mosque. Still the bare square, though: no lane, no houses, no tall poplars, and all trees the same round ball.
  - 28/85: the person in dark red at the stall is as broad as three others.
- **Alexandria: better, not there yet.** The street runs open to the sea, with ships.
  - The lighthouse (38/16) is pale and thin, and stands off the street's line, above the roofs at the left. Its white top disappears in a white cloud. Moving the cloud, a darker pen on it and twice the size would each help.
  - 82/92: the seller's head sticks out above the awning.

### The causeway view (`pharos`)

A lovely quiet picture, and a good second stop. It does not make the lighthouse big either: 15 % of the height, at 78/20.

- 42 to 75 / 62 to 99: the paving jumps from small thin stones to big ones with thick grey joints, along a ragged edge. This is the thing to fix.
- 37/67: ten people in one knot, while the rest of the road is open.

## 3. Close-ups

`details.webp`, `constantinople-column.webp`.

- **Cordoba, the well:** a stone ring with height, dark inside, a wooden frame. Reads at once. A bucket on a rope would finish it.
- **Hormuz, the boats:** they lean and cast a shadow; they lie there. The black boat's oar hangs beside it with the blade above the sand (86/74), the brown one's goes straight up through its side (75/92). Lay the oars in the boat.
- **Constantinople, the column:** from the side and from behind the square it is clearly a rider on a horse. From the start view (51/14) one looks along the horse: a brown lump, and the legs are so pale that it seems to float above the column. Turning the horse a quarter, or darker legs, solves it.

## 4. The other towns and Rome

No black pixels.

### New

- Carthage 45/62: a cart and its horse stand halfway inside a table with a purple roof.
- Cairo 43/93: a man walks exactly in front of the laden donkey, four others right behind it; 47/93: two red awnings touch.

### Still there

- Rome 70/82: the flat red patch on the wall.
- Venice 89/81: half an awning out of the wall, touching the stall.
- Florence 46/76: the roof tip out of the wall.
- Babylon 65/63: a smooth blurred band beside the house; 89/88: the stall behind the wall; 53/93: a grey hatched squiggle on the ground.
- Cordoba 62/88: the dashed white line over the roof.
- Baghdad 53/17: the cloud exactly behind the dome.

### Solved

- Paris: the person in the awning. Florence: the four people in one line. Rome: the red and white rag in the doorway.
- Constantinople: no more awnings over each other.

### Weakest three beside their reference

1. **Isfahan.** The reference is a walk through a lane with a stream to the square. Ours is a field with tents.
2. **Alexandria.** The reference is about one thing, the lighthouse. In ours one has to look for it.
3. **Florence.** The reference has a great red dome above the bridge street. Ours is about a third as wide, pale, and half hidden behind its own church front; the palace tower at the right draws more attention.

Hormuz looks quite unlike its reference (a lane between courtyards) but is a good picture of its own, so I leave it out.

## 5. Astra

One picture per chat, asked for a mark against a professional's hand-drawn page and the one change that wins most.

| Town | Mark | The one change |
|---|---|---|
| Paris | 7 | 20/65, the big orange roof: a nearer, larger stall or person there instead |
| Isfahan | 7 | 39/57, the striped tent: broken outlines, lighter colour, a few empty spaces |
| Hormuz | 7 | 72/43, the big house front: looser broken lines, fewer windows, larger unpainted gaps |
| Rome | 7 | 68/17, the Colosseum: broken, uneven masonry and patchy washes instead of even arches |

All four say the same in the reason: strong composition, but too clean and too evenly finished. Four equal marks say little about which town is best.

I would not follow the Colosseum advice as it stands: around the year of our Rome it was not a ruin. Uneven pen and wash, yes; broken masonry, no.
