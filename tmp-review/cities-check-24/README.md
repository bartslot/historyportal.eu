# Cities, check 24

Build `b91b9fe1f`, compared with `aafd67e52` (check 23), on the same Mac. Headless and muted, 1400 x 788. No repo code changed, nothing installed, no pictures made with AI.
Places are percent from the left / from the top of our own picture.

| Question | Answer |
|---|---|
| Towns without houses | **None in 34 flights at the click moment that failed before** (was 13 of 34), none in 13 others |
| First flight to Rome after `__primed` | Longest stop 56 and 58 ms (was 61 to 70), no programs linked in the flight |
| `chart-sea-grain` warning | Harmless: the grain is there afterwards |
| People | Neighbours differ more. What is left is mostly **pose**: straight, arms hanging, cloak as one tube |
| Astra | Alexandria, Babylon and Cairo 8, the other ten 7 |
| Weakest towns | Carthage, Paris, Baghdad |

## 1. The empty town

Same clicks as in check 23, no extra logging. "Came" means `linked` is true and people are present.

| Click after the map has loaded | Town | Without its town | Check 23 |
|---|---|---|---|
| 1.5 s (2.4 to 2.7 s after opening) | Babylon | 0 of 25 | 10 of 25 |
| 1.5 s | Isfahan | 0 of 9 | 3 of 9 |
| 0 s | Babylon | 0 of 4 | 0 of 4 |
| 0.7 s | Babylon | 0 of 4 | 0 of 4 |
| 2.5 s | Babylon | 0 of 4 | 0 of 4 |
| after `__primed` | Babylon | 0 of 1 | not tested the same way |

Babylon to Rome and back to Babylon, one run: all three landed in the right place, with houses and people.

## 2. The first flight to Rome

Every shader made unique, click after `__primed`.

| | Run 1 | Run 2 |
|---|---|---|
| Longest stop in the flight | 56 ms | 58 ms |
| Longest near landing | 41 | 42 |
| Programs linked in the flight | 0 | 0 |

86 frames a second, landing 7.05 s after the click, `__primed` at 7.2 s after opening. The stops at the opening are as before (about 0.65, 0.61 and 0.32 to 0.40 s).

## 3. People

Sharp screen (device scale 2). Pictures: `people-10-to-25-m.webp`, `people-25-to-60-m.webp`, `great-cloth-far-off.webp`. In each sheet: Hormuz top left, Cairo top right, Venice bottom left, Constantinople bottom right. Places in this section are in those sheets.

**Better:** the six equal blue cloaks in Hormuz are gone, and so are the pairs in Cairo. Close by, faces, belts, hems and a load on the back can be read.

**What Astra calls stiff or alike**, asked on the enlarged people only:

| Distance | Place | What exactly |
|---|---|---|
| 10 to 25 m | Cairo, 79/14 | Pose and legs: dead straight, both arms hang parallel |
| 10 to 25 m | Hormuz, 43/21 | Outline and clothes: the cloak is one rigid tube, no elbow or shoulder |
| 10 to 25 m | Constantinople, 78/65 | Outline and arms: a flat slab from behind, hands and elbows gone |
| 10 to 25 m | Hormuz, 12/18 and 27/17 | Same upright pose, several in white |
| 25 to 60 m | Hormuz, 30/23 | Pose and arms: arms and hands are one block |
| 25 to 60 m | Constantinople, 83/78 | Two pale robes together, legs and folds nearly the same |
| 25 to 60 m | Cairo, 88/30 | Straight body with stretched arms, no step |

So: pose first, then the closed outline of cloaks, then arms. Faces are named in the whole-town answers, but Astra finds them too small to judge in the 25 to 60 m sheet.

**What I see myself:**

- **The great cloth far off:** the woman is about 16 real pixels wide and 50 tall. She reads as a woman in a cloak, but as **a post with a hard stripe**: the cloth and the gown are two flat blocks with a dead straight border (Hormuz, blue with red; Cairo, dark blue with scraps of green at the border). No arm, no feet, no fold across.
- **Hormuz** now has many white robes. True to the place, but the men in white differ only by cap and belt.
- **Hormuz, 12/12 in the near sheet:** a woman in white without feet, her outline stops above the ground and a loose scrap of shadow lies under her.
- **Venice, near sheet, 0 to 25/62 to 77:** a ladder-shaped shadow on the paving that ends in a straight cut. Only seen after zooming in.

**Suggestions:** let the border between cloth and gown run slanted, wider at the hem, and give it one dark fold. Give cloaked people one bent elbow that pushes the outline out. Put the weight on one leg for people who stand, and tilt the head and shoulders a few degrees.

## 4. New things in the pictures

See `details.webp` (rows of three: Constantinople's tiles, Florence's tiles twice; the bridge end in Florence, Baghdad's dome, Notre-Dame; Isfahan's square, Hormuz' quay, the street in Paris).

- **Isfahan:** better. Most of the square is open now, with both canals, the blue gate and the dome behind it. The gate building still covers 23 to 44/23 to 50.
- **Notre-Dame:** the tall belfry openings are there and the two towers read as two. Both the openings and the walls are very pale, so at normal size the towers still look like one light block (21 to 25/21 to 30).
- **Gone roof tiles:** still specks. Every one I can find at normal size is a dark oval: Constantinople 88/82 and 97/96, Florence 88/55 and 79/70. I could not make out a pale one.
- **The bridge in Florence:** the paving now ends cleanly on the bank. The black scribbles on the last shops are still there, 48 and 53/40.
- **Baghdad's horseman:** reads as a horse with a rider at once. The lance stands straight up behind the rider like a flagpole. Tilted and in the hand would read better.

## 5. Faults

No black pixels in any of the 13.

- **Carthage:** no temple hill. 48 to 57/94 to 100: the shade in front still has a ruled edge.
- **Paris:** no river. 49/55 to 100: the gutter is still a dark ladder.
- **Baghdad:** no ring wall and no water, the palace stands alone on a flat plain. The palm at 50 to 61/41 to 70 still stands in the edge of the street.
- **Isfahan:** 29/78: white figures without lines.
- **Hormuz:** 52 to 62/74 to 82: the patch of ground with a dotted, straight edge.
- **Florence:** 0 to 12/95 to 100: the pale blot on the front roof. The town hall's tower is cut off at the top, 78/0.
- **Venice:** 89/82: half an awning out of the wall.
- **Rome:** 70/80: the flat red patch.
- **Cairo:** the edge between the sand and the street at 34/88 to 100 is dead straight.
- **Alexandria, Babylon, Constantinople, Cordoba:** nothing that needs fixing first.
- **Console:** the known missing files (404), and the known ground warnings: Cairo lot P17 (67.1 m) and a far roof in Constantinople (61.5 m).

## 6. The sea's grain

The warning came in 5 of the 34 early flights (Babylon 4 of 25, Isfahan 1 of 9), and once after `__primed` in Cairo on the sharp screen.
After a flight with the warning the image is present, every visible tile carries the pattern, and the map at zoom 9 and at the overview is **pixel for pixel the same** as after a flight without it. So the warning only comes too early.

## 7. Weakest three beside their references

1. **Carthage:** the temple hill with its stair, upper left (0 to 40/0 to 30).
2. **Paris:** the river between the gate and the island (whole width, 27 to 37), and Notre-Dame larger and darker.
3. **Baghdad:** the round wall with its gate and the water in front (whole width, 28 to 38), where there is now an empty green plain.

Isfahan leaves this list. Strongest: Cordoba, Constantinople, Babylon, Venice.

## 8. Astra

One picture per chat.

| Town | Mark | Check 23 | What gives it away |
|---|---|---|---|
| Alexandria | **8** | 7 | 50/64, the awning: even stripes, rigid edges |
| Babylon | **8** | 7 | 55/62, the crowd: repeated stiff poses, thin or merged limbs |
| Baghdad | 7 | 7 | 48/65, people: upright poses, narrow outlines, blank faces |
| Cairo | **8** | 7 | 42/72, people: stiff upright poses, repeated outlines |
| Carthage | 7 | 7 | 48/77, the crowd: narrow bodies, similar poses |
| Constantinople | 7 | 7 | 52/68, people: upright poses, straight limbs |
| Cordoba | 7 | 8 | 52/38, the mosque's roof triangles and arches |
| Florence | 7 | 7 | 78/64, the front roof's near-identical tiles |
| Hormuz | 7 | 7 | 58/64, the quay: near-identical upright figures |
| Isfahan | 7 | 7 | 29/83, tiny people: upright, pin-thin limbs |
| Paris | 7 | 7 | 51/73, people: stiff, limbs look loose from the body |
| Rome | 7 | 7 | 58/68, people: stiff outlines, merged limbs |
| Venice | 7 | 7 | 69/68, people: upright poses, stick-like limbs |

People are named in 10 of 13 (was 6). **Do not read that as worse:** this time my question had an extra line, "if it is the people, say exactly what", and that will have steered Astra to them. One mark up or down between rounds is also within its normal swing.
