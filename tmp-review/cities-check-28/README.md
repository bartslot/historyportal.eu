# City look, check 28

Build `c766f4b31` compared with check 27 (`991f788b7`). MacBook M3 Pro, headless Chrome, muted, 1400x788 (close views at double size). No repo code changed, nothing installed, no AI pictures. Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| Roof lines whole? | Yes, in all three towns. No more dots. |
| Paris start view | Much better; the square is now the weak part. |
| Baghdad start view | Clearly better. |
| Windows | Read as hand-drawn and as real houses. Three small faults, below. |
| Paris stop at z15.9 | Found: the whole town's buffers are sent in one frame, 118 MB. |
| Paris stops at z15.2 and z16.3 | Not JavaScript. Cause only partly known. |
| Astra | 92 in total for 13 towns, same as check 26. Alexandria up to 8, Hormuz down to 7. |
| Weakest | Carthage, Florence, Isfahan |

## 1. Roof lines (`roofs-push.webp`)

Four of the steps, each 0.01 zoom apart: Constantinople, Rome, Paris. 14 steps were taken in Constantinople and Rome, not 24, and 24 in Paris. The Paris steps are from the `saint-denis` view, because its start view has no roof close by. Lines are whole and move with the roof. In Constantinople a few loose short arcs stay in the pale patches; they stand still, so they read as drawn.

## 2. Start views (`s1`, `s2`, `s3`, `on-paris`, `on-baghdad`, `ref-*`)

All 13 load, no black pixels, no new page errors.

- **Paris:** market, people, houses, river and Notre-Dame. Still wrong: the square is a pale empty field over the lower half; Notre-Dame is pale against a white cloud (37-60 / 4-18) and shows one tower, because it is seen from the side; one round tree on a pole (82-97 / 27-58); two identical stalls side by side (18-33 / 62-72); the wooden bridge is not in the picture; a person is cut off bottom left.
- **Baghdad:** the gate is central with bridge, market and people. Still: the round wall looks straight, the sky's top quarter is empty, half a cloud at the right edge, no green dome in this view. The palace view (`baghdad-palace.webp`) has the dome, with the lance steep, as asked.

## 3. Windows close by (`windows.webp`, `paris-houses.webp`, `details.webp`)

In reading order: Hormuz, Venice, Rome (two), Florence, Paris. They look drawn by hand. In Paris no window seen here cuts a post. Florence stays the most regular, which suits it.

Faults:
1. **Rome:** a wall crack runs straight across a window opening. Keep cracks off openings.
2. **Rome:** the lintel's and sill's front has an ink outline, but its end block has none and looks like a loose square beside it.
3. **Venice:** two windows on the corner house stand so close that one's open shutter touches the next one's closed ones. Limit the sideways move to the shutter's width. In Rome a shutter also touches the corner line.

One person detail: in Paris a red hooded figure with a raised arm (78 / 70) looks headless, since the hood hides the face and the arm. Avoid the raised-arm pose with a hood.

## 4. The stops in the flight to Paris

Two CPU profiles (first visit, 0.5 ms sampling), one run timing every upload, then one more each for Rome and Paris.

### z15.9, 111-120 ms: found

The first frame that shows the town. JavaScript in that gap is 70-80 ms:

| What | Time |
|---|---|
| `gl.bufferData`, 36-44 ms: three.js `WebGLRenderer.render` > `projectObject` > `WebGLObjects.update` > `createBuffer`, called from `render()` in `map-landmarks.js:846` | 36-44 ms |
| `houseCull()` in `city/street-scene.js:824`, via `updateNear` > `houseCullFor` | 13-16 ms |
| `peopleOf()` in `city/people.js:503` (mostly `own` and `alike`), landing in the same gap | 19-20 ms |

At z15.9 393 buffers go up together, **118 MB**. Rome sends 41 MB at z14.4 and 20 MB at z14.7. So Paris sends about three times as much at once. Paris is also ready late: its worker answers 2.7 s into the flight and the group is built at 3.3 s; Rome's is built at 2.1 s. The rehearsal that would send buffers earlier only runs while the map stands still.

Suggestions, best first:
1. Send the buffers ahead, a few per frame, between "built" and "shown". three.js uploads all of a geometry's attributes in `projectObject`, whatever its material, so a mesh with the same geometry and one plain, already linked material, drawn into one pixel, should be enough. It links no new shader, which was the reason not to rehearse in flight. About 10 MB a frame. Not tried.
2. Or show the `houses-x,y` tiles a few per frame, nearest first.
3. Run the first `houseCull` in a separate frame, before the group becomes visible.
4. Give `peopleOf` a break (`await breath()`) every so many people.

### z15.2 (109-123 ms) and z16.3 (85-101 ms): not found

Here the main thread is **idle** for 43-56 ms and 53-74 ms of the gap, so no function of ours causes most of it. The rest is MapLibre's own tile work. A likely reason for z16.3 is the graphics chip still working through the 118 MB, plus the `streets` picture (12 MB) and `shore` picture (7 MB) sent at z16.4. That is a guess: test it by fixing z15.9 first and measuring again. z15.2 comes before the town is shown and stays unexplained.

`profile-read.py` reads such a CPU profile and lists the functions per long frame.

## 5. Astra

Same neutral question for all, one picture per chat. The mark in brackets is the previous one.

| Town | Mark | First thing to improve | Where |
|---|---|---|---|
| Alexandria | 8 (7) | street paving | 45/65 |
| Babylon | 7 (7) | palm fronds | 81/34 |
| Baghdad | 7 (7) | stiff market figures | 57/64 |
| Cairo | 7 (7) | even rooftops and parapets | 72/55 |
| Carthage | 7 (7) | people clustered, muddy | 52/75 |
| Constantinople | 7 (7) | roof tiles | 78/65 |
| Cordoba | 7 (7) | mosque roof and arcade | 55/40 |
| Florence | 7 (7) | bridge paving | 52/58 |
| Hormuz | 7 (8) | oval marks on the beach all alike | 69/70 |
| Isfahan | 7 (7) | garden trees alike | 42-68/53-96 |
| Paris | 7 (7) | loose cobble marks in front | 48/82 |
| Rome | 7 (7) | Colosseum arches | 72/42 |
| Venice | 7 (7) | windows and shutters | 78/48 |

One point up or down is within what the same picture can vary. More telling: windows are named first in one town now, against four before. Ground marks are named in four.

## 6. Three weakest, and one change

- **Carthage:** no temple hill to look at; lilac patch 48-55 / 92-100. Turn the view so the hill closes it.
- **Florence:** tower cut by the top edge (84/0), dome small. Choose a spot nearer the dome, or a narrower lens; no scaling.
- **Isfahan:** the gate stands over the square and all cypresses are alike. Vary height, lean and width.

**The one change that wins most: the ground.** Paving now breaks up into single loose strokes (`paris-square.webp`). Draw it as patches of whole stones with closed outlines, with truly empty paper between them, and drop strokes that belong to no stone. In Paris, also fill the square: carts, wood and wine barrels, different stalls, wheel tracks towards the water. This is a proposal from what is seen, not a historical check.
