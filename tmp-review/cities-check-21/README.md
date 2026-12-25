# Cities, check 21

Build `7253d1273` against `f3a4485e9` (check 20), on the same Mac. Real flights from the overview, headless and muted, 1400 x 788. No repo code changed, no pictures made with AI.
Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| New stop of 454 to 489 ms after opening | **Gone.** The houses' first drawing takes 14 ms instead of 465 |
| Warm-up ready | 5.8 to 6.0 s after opening, was 6.2 to 6.4 |
| Near landing | 30 to 95 ms in nine flights |
| Stop left | Around zoom 10: 191 to 401 ms, **longer than in check 20** for Rome |
| Far paving while moving | Calmer than before in Rome. In Alexandria it breaks up into short dashes |
| Far people | Read as people. Their change to the detailed figure is visible as a jump |
| Baghdad | Biggest gain of this round: road, palms, green dome |
| Florence | Much better; the dome is still small and pale |
| Alexandria | Better; the shore side is still mostly open |
| Cordoba | The palm on the cypress is gone |
| Astra | Alexandria 7 (was 6), Baghdad 7, Florence 7, Rome 7 |
| Weakest towns now | Carthage, Paris, Alexandria |

**Packages:** `extendable-media-recorder` and `extendable-media-recorder-wav-encoder` came in with the base branch and are not installed in the preview. Only `resources/js/booth/capture.js` uses them. The cities page works without them; I installed nothing.

## 1. Speed

First visit, every shader made unique. "Near" is from zoom 15.5 to the landing. All in ms, after waiting for `__primed`.

| Flight | Near | Longest anywhere | Check 20: near | Check 20: longest |
|---|---|---|---|---|
| Cordoba, two flights | 30, 35 | 345, 243 | 38 | 188 |
| Baghdad, two flights | 59, 55 | 255, 244 | not measured | |
| Rome, two flights | 54, 95 | 378, 401 | 52 | 239 |
| Cordoba, worker 2.5 times slower | 37 | 236 | 37 | 234 |
| Baghdad, worker 2.5 times slower | 50 | 191 | not measured | |
| Rome, worker 2.5 times slower | 65 | 266 | 71 | 298 |

**Opening the page:** 639 to 737 ms at 2.8 s, 573 to 615 at about 2 s, 194 to 366 at about 1 s. These three are as before. Nothing over 200 ms after that. `houses<primer` is now drawn with blending off, the same state as in the real town.

**Around zoom 10:** all the longest stops of the normal flights are here, at zoom 10.0 to 10.6. Check 20 traced this place to MapLibre waiting for its own terrain variants; I did not trace it again. The rise in Rome (378 and 401, was 239) and in one Cordoba flight comes from few flights, so I can't say whether the merged base branch causes it. It is now the longest stop in a flight.

## 2. Further away: people and paving

Eight steps of 0.15 degrees turning and eight steps of 0.01 zoom, in Constantinople, Rome and Baghdad. Alexandria: the turn only, my run hit its time limit there. See `far.webp`: above, four steps of the push forward in Constantinople; below, Rome before (check 18) and now.

- **Rome, far street:** 9.5 % of the pixels change clearly from step to step, after lining the pictures up; it was 14.4 % in check 18. That includes people walking, so it is a rough measure. The old crackle of small lines is mostly gone.
- **Baghdad and Constantinople:** 3.8 % and 6.3 % in the far street. No shimmer to see.
- **Alexandria, far street:** 7.8 %. The joints in the shade (37 to 45/58 to 65) are loose dashes that come and go. This is the one place where the paving reads as strokes, not stones.
- **People:** good far off, as dabs of colour with a head and legs.
- **The change to the near figure is a jump.** In Constantinople three people at 49/52 go within one small step from plain, pale dabs to dark-outlined figures in another pose. **Suggestion:** keep the pose, and let the outline of the near figure start as light as the far one and grow over some 10 m.

## 3. Faults

No black pixels.

### New

- Baghdad 64 to 100/75 to 100: a large empty roof in front.
- Baghdad 0 to 100/27 to 36: the palace stands in open fields. No ring wall round the city, so it does not read as the round city.
- Baghdad 49/16: the rider on the dome is only a stub.
- Alexandria 38/95 and 44/97: two heads cut off above a blue awning at the lower edge.
- Alexandria 0 to 30/75 to 100: an empty wall in front, with a grey door that looks like a screen.
- Alexandria 60 to 75/30 to 85: the shore houses stand loose in the grass, turned away from the street.
- Florence 48/40 and 54/40: black scribbles at the far end of the bridge, lines piled up on each other.
- Florence 38 to 60/74: a straight seam where the bridge's large slabs meet the street's small stones.
- Florence 5/98: a pale blot on the front roof. 78/0: the palace tower is cut off by the upper edge.
- Cordoba 68/97: someone cut off at the lower edge.

### Still there

- Carthage 59/73: two people behind the tree, their legs beside its trunk. 49 to 57/94: the purple rectangle.
- Constantinople 38/92: the man with his arms wide, someone right in front of him. 51/14: the rider is a brown lump. 49/98: a head cut off.
- Hormuz 69 to 72/98: two people cut off. Babylon 70/87: a red head above the wall. Cairo 50/92: someone half inside an awning.
- Venice 89/81: half an awning out of the wall. Paris 87/58: the glassy patch on slate. Rome 71/81: the flat red patch.
- Florence logs the same bad ground height (walls 65.8 m under the ground).

### Solved

- Cordoba: the palm on the cypress. Baghdad: the thin pale edge. Alexandria: the donkey cut off by the edge. Florence: the two bare walls, the green patch, the half man in red.

## 4. Weakest three beside their references

1. **Carthage:** the **temple hill with its stair** is still missing, and with it the picture's height. Put it on the left, behind the houses.
2. **Paris:** a good street, but the **river and Notre-Dame** are missing. Raise the eye until both show behind the gate.
3. **Alexandria:** the reference has houses and porches close along both sides. **Move the shore houses up to the paving and join them into one row**, with a few columns.

- Close behind: Baghdad (the ring wall and the river) and Florence (the dome twice as tall in the picture, clear of the church).
- Strongest: Constantinople, Cordoba, Venice, Baghdad.

## 5. Astra

Same question as before, one picture per chat.

| Town | Mark | The biggest sign |
|---|---|---|
| Alexandria | 7 (was 6) | 43/67, people at the stall: hands, faces and clothes run into tangled marks |
| Baghdad | 7 | 55 to 85/30 to 65, roofs repeat the same flat shapes and spacing |
| Florence | 7 (was 7) | 78/61, the front roof's rows of nearly identical tiles |
| Rome | 7 (was 7) | 64/17, the Colosseum's upper arches almost identical |

Astra does not name the distance any more; last round it did three times. What is left is **repetition**: tiles, arches, roofs. Leaving out some lines and varying the width of a few would help all three.
