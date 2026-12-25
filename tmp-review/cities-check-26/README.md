# Cities, check 26

Build `d8d0c6ab1`, compared with `87dea8ea6` (check 25), on the same Mac (M3 Pro). Headless and muted, 1400 x 788. No repo code changed, nothing installed, no pictures made with AI.
Places are percent from the left / from the top of our own picture.

| Question | Answer |
|---|---|
| Baghdad's new start view | **Worse** as a whole: a finer wall, but the street to the gate is gone |
| Florence's new start view | **Better**: calmer, and the big front roof is gone. The dome is still small |
| Paris' new start view | **No gain**: Notre-Dame as small and pale as before |
| Roof patches | In Constantinople, Rome and Florence a hand that lifted the pen. In Paris the big front roof reads as an empty plane |
| Lines while moving | They stay in place, but the thin ones in the patches **break into dots** and shimmer. New in this build |
| People | Link without warnings in Chrome and Brave. Groups work; belts whole |
| The horseman's lance in 'palace' | **Shows now** |
| First flight to Rome after `__primed` | Longest stop 56 and 56 ms, no programs linked in the flight |
| Frame time | Same as check 25 |
| Astra | Hormuz 8, the other twelve 7 |
| Weakest towns | Paris, Carthage, Baghdad |

## 1. The three new start views

`<town>-old-new-reference.webp`: check 25, this build, the reference.

- **Baghdad, worse.** Won: the wall runs away aslant with its row of towers, and the moat has depth. Lost: the street that led the eye to the gate, nearly all people, and the bridge is half out of the picture. The gate stands at the right edge, 79 to 89/45 to 57. The wall still reads as straight, only seen aslant. The green dome is a pale smudge at 67/29. The top 28 percent is empty sky, without a cloud. The reference has street, bridge, gate and green dome in one line of sight. I would go back to the old spot, higher and turned a little, not along the moat.
- **Florence, better.** The front roof with all its tiles is gone and the bridge leads straight to the cathedral. Still off: the dome stands at 49 to 56/5 to 17, against 56 to 70/1 to 27 in the reference. The street behind the bridge is hardly seen. Large empty water on both sides. The bridge's shadow on the water has a stepped edge, 70 to 82/65 to 100. The town hall's tower is cut off at 84/0.
- **Paris, no gain.** Notre-Dame has moved from 13 to 25 to 9 to 21 and is no larger or darker. The empty gable at 68 to 97/40 to 90 and the chimney at 72 to 80/28 to 55 now take the most room. No river.

## 2. The roofs

`roofs-close-by.webp` (Constantinople, Paris, Florence, Rome), `details.webp` (first row: Constantinople, Paris, Rome at the start view).

- **Constantinople, Rome, Florence:** good. The tiles go on in their own tones, so no holes and no snow.
- **Paris:** the front roof at 10 to 39/76 to 98 has almost only short loose dashes. With such small tiles their own tone is too weak, so it reads as a flat orange plane with scratches. Let the small flat tiles keep more pen or more difference in tone.
- **Paving:** calm and good. In Rome, the piece I measured (50 to 61/71 to 99) went from 8.9 to 2.0 percent ink, which is close to the limit.

**While moving.** 24 steps of 0.01 zoom, on both builds. Lines and patches stay where they are on the roof: nothing crawls. But in `roof-lines-old-above-new-below.webp` (four steps after each other, enlarged three times) the thin lines, whole in the old build, are now **rows of dots**, and the dots sit elsewhere in every step. You see it at the edge of the patches in Constantinople, 81 to 99/71 to 99.

Pixels that jump forth and back between steps:

| Piece | Check 25 | This build | Dark pixels |
|---|---|---|---|
| Constantinople, right roof | 14.1 % | 11.2 % | 14.4 to 11.6 % |
| Constantinople, left roof | 13.0 | 11.3 | 14.9 to 12.9 |
| Constantinople, paving | 8.0 | 6.0 | 9.1 to 6.6 |
| Rome, left roof | 15.0 | 13.5 | 11.8 to 10.6 |

So there is no more flicker in all, mostly because there is less ink; the lines that stay are less steady.

**Likely cause:** in `roof-look.js` `hwR` is made thinner by `1.0 - 0.45 * rest` (was 0.3), which takes it under a pixel. I read this in the code and did not test a fix. **Suggestion:** do not let the half width go below about half a pixel, and make the line lighter instead of thinner there.

## 3. People, technically

| Browser | Shaders | Unzip | Rebuild (8 pieces together) |
|---|---|---|---|
| Chrome, Constantinople | 76 programs, 0 failed | 10.9 ms | 9.0 ms |
| Brave with Shields, Cairo | 76, 0 failed | 11.4 | 8.1 |

Chrome also linked all 76 in Hormuz and Cairo. The people programs have an empty log and no WebGL error, and no frame over 30 ms touches the unpacking. Not repeated this time: Safari's engine.

## 4. People, to look at

`people-10-to-25-m.webp` and `people-25-to-60-m.webp`: Hormuz top left, Cairo top right, Venice bottom left, Constantinople bottom right; places here are in those sheets.

- **Groups:** clearly better. Twos and threes with empty ground between; the streets look calmer and people have a reason to stand there.
- **Belt:** whole on both bodies. The jump in Hormuz is gone (`belt-light-to-near.webp`).
- **Feet:** now over the paving, dark enough on pale ground. No loose scraps of shadow seen.
- **The lance:** shows as a firm slanting line above the green dome, `baghdad-palace.webp`, 50/16. It leans far back; a little more upright would read better.
- **Cairo, the man from behind:** solved here. Near sheet 68/5: open coat, belt, stick, one foot forward.
- **The closed cloak:** far sheet 51/45, now with an open strip that shows the gown. Reads as a person, still a little like a post.
- **Bowed heads:** fewer, but people alone still do it: far sheet 29/68 (the woman in green in Venice), 17/33.
- **Venice, near sheet 0 to 25/63 to 77:** a band of shade in which the paving lines are thick and blurred.

Astra names people first in **2 of 13** towns (Cairo, Carthage). In check 25 it was 6.

## 5. Flights and frame time

| | Run 1 | Run 2 |
|---|---|---|
| Longest stop in the flight | 56 ms | 56 ms |
| Longest near landing | 44 | 49 |
| Programs linked in the flight | 0 | 0 |

Every shader made unique, 86 frames a second, landing 7.05 s after the click, `__primed` at 7.3 and 7.0 s.

| Start view | Check 25 | This build |
|---|---|---|
| Rome | 7.9 and 7.9 ms | 7.8 and 7.7 |
| Paris | 8.9 and 8.9 | 8.9 and 9.1 |
| Hormuz | 7.0 and 6.8 | 7.0 and 7.4 |

The check 25 figures are from that check, not measured again today. Paris' view has moved, so it is not the same picture.

## 6. Other faults

No black pixels in the 13 start views and Baghdad's two others.

- **Carthage:** no temple hill. 48 to 55/92 to 100: the flat lilac patch of shade.
- **Isfahan:** 23 to 44/23 to 50: the gate building over the left of the square. 33 to 68/52 to 100: the cypresses are alike.
- **Venice:** 88/81: half an awning out of the wall.
- **Rome:** 66 to 69/75 to 90: the flat pink patch.
- **Cairo:** 34/88 to 100: the dead straight edge between sand and street.
- **Console:** the known missing files, the known ground warnings (Cairo lot P17, 67.1 m; Constantinople far roof, 61.5 m) and the same kind in **Florence** (far roof, 65.8 m), which I had not noted before. In Venice a note that the picture `chart-sea-grain` could not be loaded.

## 7. Weakest three beside their references

1. **Paris:** Notre-Dame and the river are what makes it Paris, and we have one tiny and pale and the other not at all.
2. **Carthage:** the temple hill with its stair, 0 to 40/0 to 30.
3. **Baghdad:** the street to the gate, and the green dome behind it.

Florence is off the list, though its dome is next in line.

## 8. The one change that would win most

**Give every town its landmark at the size of the reference.** In the references the landmark is the largest thing on the horizon; ours is true to scale and therefore small. That is one fault in three towns: Notre-Dame, Florence's dome, Baghdad's green dome.

First try what stays true: a camera nearer to the landmark with a narrower view, as Florence's small step already shows. Where that is not enough, draw that one building larger in the start view. That is no longer true to scale, so it is a choice for Bart.

Cheap, and to do first: the dotted lines from part 2.

## 9. Astra

One picture per chat, the same question as in checks 23 and 25.

| Town | Mark | Check 25 | What gives it away |
|---|---|---|---|
| Alexandria | 7 | 7 | 45/57, the paving: evenly repeated tiles |
| Babylon | 7 | 7 | 83/35, the right palm: evenly repeated fronds |
| Baghdad | 7 | 7 | 65/36, the long wall: evenly repeated bricks |
| Cairo | 7 | 7 | 42/64, market people: stiff, tiny cut-outs |
| Carthage | 7 | 7 | 53/75, the small crowd: repeated, muddy figures |
| Constantinople | 7 | 8 | 78/67, the right front roof: tightly repeated tiles |
| Cordoba | 7 | 7 | 48/43, the mosque's arches and roof triangles |
| Florence | 7 | 6 | 55/68, the bridge: paving and stalls in rigid bands |
| Hormuz | **8** | 7 | 78/42, the cream building: windows alike and evenly spaced |
| Isfahan | 7 | 7 | 43/66, the cypresses: similar shapes |
| Paris | 7 | 7 | 86/58, the right roof: near-identical tiles |
| Rome | 7 | 7 | 65/16, the Colosseum's arches: too evenly spaced |
| Venice | 7 | 7 | 48/61, the water: evenly spaced, near-parallel marks |

The sum is 92, against 91 in check 25. One point is the normal swing of a single answer, so the skipped patches have not moved the mark. In 11 of 13 Astra now names **even repetition**.
