# Cities, check 27

Build `991f788b7`, compared with `d8d0c6ab1` (check 26), on the same Mac (M3 Pro). Headless and muted, 1400 x 788. No repo code changed, nothing installed, no pictures made with AI.
Places are percent from the left / from the top of our own picture.

| Question | Answer |
|---|---|
| Dots in the thin roof lines | **Still there.** The cause I gave in check 26 was wrong. The real one is found, and a fix tried in the test browser works (part 1) |
| Roof lines elsewhere softer or greyer | No |
| Paris' new start view | **Much better**: river, bridge and a Notre-Dame almost twice as wide |
| Baghdad's new start view | **Better** than check 26: street and whole bridge are back. 'gate' is still the stronger picture |
| Florence, Constantinople, Rome, Cordoba, Venice | Nothing got worse |
| First flight to Rome | Longest stop 57 ms |
| First flight to Paris | Stops of 91 to 98 ms, three times. The old build does it too (88 and 103) |
| Paris' frame time | 9.0 to 7.5 ms, a lighter view |
| Astra | All five towns 7 |
| Weakest towns | Carthage, Baghdad, Florence |

## 1. The dotted roof lines

`roof-lines-old-new-constantinople-rome.webp`: Constantinople check 26 and now, Rome check 26 and now. Four steps after each other, enlarged three times. The dots are the same in both builds.

**I was wrong in check 26.** The width of the line is not the cause, so `rfLine` could not cure it. It does no harm and may stay.

**The cause:** `rest` is drawn by lot for each tile, `hash(id + 81.0)`. Two neighbours share one line and each paints its own half. If one of them rests and the other does not, only one half is painted: less than a pixel wide, so it falls into dots. Check 26 made `rest` count far more in `keepR` and `keepJ`, and that is when it began to show.

**The cure, tried:** draw the lot for the line instead of the tile. I changed the shader only inside my own test browser, on its way in; no file was touched.

```glsl
// after `below`
float restR = smoothstep(0.42, 0.58, calm + 0.42 * (hash(vec2(floor(t.x + 0.5), below) + 81.0) - 0.5));
// after `side2`
float restJ = smoothstep(0.42, 0.58, calm + 0.42 * (hash(vec2(side2, floor(t.y)) + 181.0) - 0.5));
```

Then `restR` in `keepR`, in `hwR` and in `(1.0 - 0.35 * rest) * arc`, and `restJ` in `keepJ`. The tones keep `rest`.

`roof-lines-now-above-tried-fix-below.webp`: above as it is now, below with the change. The lines are whole, and some stop halfway as a pen does. The dark share stays the same (11.6 and 11.5 percent on the right roof). Tried in Constantinople and Rome, not in Paris with its flat tiles.

My count of jumping pixels does not see this fault: 11.2 percent with the dots, 11.4 without. Judge it by eye.

**Not softer elsewhere:** the far roofs in Constantinople have 12.0 percent dark pixels, 11.9 before. In Paris 'saint-denis' the flat tiles keep more pen now, and the empty orange plane is gone (`details.webp`, last picture).

## 2. Paris

`paris-old-new-reference.webp`. **Much better.** You see at once: a river, a bridge, an island town, Notre-Dame. The cathedral is 21 percent of the width, at 31 to 52/8 to 26; it was 12.

Faults:

- **0 to 100/52 to 100: water** fills nearly half the picture. The near bank is missing, so you float. A strip of bank with a few people or a boat being unloaded at the bottom left would give a place to stand.
- **50 to 68/65 to 100: the bridge** has brick marks on its wooden supports, which read as solid walls. It should be posts and beams, with planks across the deck; now the deck is bare, with two or three dotted lines.
- **Notre-Dame is still pale**, paler than the houses in front of it.
- **83 to 98/36 to 52: the wide house** with rows of the same windows. Astra names it too.
- **0 to 10/92 to 100:** a cut-off roof corner.

**Look at 'petit-pont'** (`paris-saint-denis-petit-pont-baghdad-gate-palace.webp`, top right): bank, people, stall, boats, a stone bridge with houses, and the towers above it. It has the foreground that the start view lacks. Its water strokes at 40/60 fly apart like rays, though.

## 3. Baghdad

`baghdad-old-new-reference.webp`. **Better than check 26:** street, market and the whole bridge lead to the gate again. Next to check 25 it is about even.

- **The gate stands off centre**, 70 to 74/46 to 55, and small. The street only begins at 70/75, so roofs fill the lower left, 0 to 70/60 to 100.
- **The wall** still looks straight.
- **The green dome** is a speck at 55/27.
- **0 to 100/0 to 26:** empty sky, no cloud.

**'gate' does it better** (same sheet, bottom left): you stand above the market, the bridge goes to the gate, the wall fills the width. I would make that the start view. The green dome is then for 'palace'.

## 4. The five other towns

`five-towns-old-left-new-right.webp`. Same views, nothing worse, hardly any difference to see. Faults known from check 26 are still there: Florence's tower cut at 84/0 and the stepped shadow at 70 to 82/65 to 100, Venice's half awning at 88/81, Rome's flat pink patch at 66 to 69/75 to 90.

No black pixels in the eight towns I took, nor in the extra views of Paris and Baghdad. Alexandria, Babylon, Cairo, Hormuz and Isfahan were not taken this time.

## 5. Flights and frame time

Every shader made unique, click after `__primed`, 0 programs linked in the flights where I counted them.

| Flight | Build | Frames a second | Longest stops |
|---|---|---|---|
| Rome | this | 87 | 57 ms, 48 |
| Paris | this | 92 | 98, 96, 68 |
| Paris | this | 93 | 91, 91, 86 |
| Paris | this | 91 | 97, 94, 71 |
| Paris | check 26 | 86 | 88, 85, 70 |
| Paris | check 26 | 85 | 103, 102, 88 |

So the stops in Paris are not new; I had not flown there before. They come at zoom 14.5 to 16.3, where Rome has one of 48. What does it is not found yet. No shader is linked there, so I would look at building the town's meshes or loading them into the graphics card first.

Paris' start view: 9.0 and 9.0 ms before, 7.5 and 7.4 now.

## 6. Even repetition: what matters most

Buildings at their true size. In order of how much they matter in the picture:

| Order | What | How much | Vary first |
|---|---|---|---|
| 1 | **Windows** | **Most.** On every house in every town, at eye height, in even rows. Named in Paris, Florence, Hormuz and Venice | Where they sit: shift each a little up, down and aside, leave out one in six. Then size. Then draw: full frame and shutters on one in four, the others only a dark stroke |
| 2 | **Trees** | Much. Few but large, and dark against pale ground. Named in Baghdad, Babylon, Isfahan | Height and lean, then the outline. Three palm crowns and three cypresses, one of them thin or ragged, and stand them in uneven groups |
| 3 | **Roof tiles** | Fair, only on roofs close by. The skipped patches already help | Nothing before the dots are cured. Then the height of the rows |
| 4 | **Paving** | Little since check 26 | Leave it |
| 5 | **Arches** | Little, and mostly true: the Colosseum and Cordoba's mosque **are** even. Bent arches would be wrong | Only the pen: thick and thin, a few left open, less detail to the far side |

## 7. Weakest three beside their references

1. **Carthage:** the temple hill with its stair, 0 to 40/0 to 30.
2. **Baghdad:** gate small and off centre. 'gate' as the start view solves most of it.
3. **Florence:** the dome at 49 to 56/5 to 17. At true size only a nearer view helps: from this side of the river it stays small. Try from a roof on the north bank.

Paris is off the list.

## 8. The one change that would win most

**The windows** (part 6): shared by all houses, so one change touches all 13 towns, and it is what Astra now names first in Paris and Florence.

Cheap and first: the roof line fix from part 1, and Baghdad's 'gate' as the start view.

## 9. Astra

One picture per chat, the same neutral question.

| Town | Mark | Check 26 | What gives it away |
|---|---|---|---|
| Paris | 7 | 7 | 78/42, the long waterfront house: near-identical windows and timbers |
| Baghdad | 7 | 7 | 72/57, the palms on the bank: the same trunks and crowns |
| Florence | 7 | 7 | 73/28, the large house on the right: near-identical windows |
| Carthage | 7 | 7 | 52/61, tiny people in the square: blurry coloured shapes |
| Constantinople | 7 | 7 | 72/43, the right roof: evenly spaced tiles |

The mark does not see that Paris is much better, so I would not steer by it. What it names is useful.
