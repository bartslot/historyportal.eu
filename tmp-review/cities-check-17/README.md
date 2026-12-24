# Cities, check 17

Build `13579ec96` against `bd62c79cd` (check 16), on the same Mac. Headless and muted, 1672 x 941. No repo code changed.
Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| Broken outline | **Better, reads as pen.** Keep the amount. One place loses too much: a roof corner in Baghdad |
| Flicker while turning | None seen in Venice, Cairo and Rome; the gaps stay where they are |
| Dotted | Not the broken outlines. Some paving joints still are |
| Carthage's new view | A big step: street, market and round harbour in one look |
| Alexandria | People and boats bring it to life. The nets read as wooden boards |
| Isfahan | Full of life now. Still a sand field instead of the reference's lane |
| Causeway | Solved: nobody sunk in, one paving size but for a strip along the walls |
| Constantinople's rider | Dark bronze now, but still a lump on thin legs |
| Clouds | Clear of Cairo's minaret and Constantinople's great dome |
| Flights, first visit | Longest stop Rome 0.29 to 0.41 s, Carthage 0.36 to 0.37 s |
| Venice at rest | 120 frames a second, longest 17 ms; the map draws 23 times a second |
| Astra | Rome, Venice, Cairo and Carthage 7 each |
| Weakest towns now | Isfahan, Alexandria, Cordoba |

## 1. The broken outline

`pen-check16-left-now-right.webp` shows eight pieces, each time the last build left and the new one right.

- **Good:** Cairo's flat roofs (62/44, 80/60) and parapet, Hormuz's walls, Carthage's roofs, Babylon's walls. The line thins, stops and starts again, as a hand does.
- **Too much, Baghdad 33 to 42 / 57 to 62:** both lines of the back edge and the corner go at once. Roof and wall have nearly the same colour, so the corner melts away. A rule that a corner keeps its line for the last metre or two would solve it.
- **White slivers:** where the corner line stops, a thin white strip shows that used to lie under the ink: Baghdad 39/61, Rome 48/45. Small, but it looks like a crack rather than like paper.
- **More or less?** The same amount. Rome, Venice, Cordoba, Constantinople and Paris changed little: their tiled roofs keep an almost closed outline. If anything is to go further, then the eaves there, not the flat roofs.
- **Turning:** steps of 0.15 degree in the three towns. In the frames I enlarged, over 0.75 degree, each gap stays at its place on the building (`slow-turn.webp`). Stills cannot show everything between two frames.

## 2. The views

- **Carthage** (reference above, ours below). The round harbour with its island is clear at once, and the street leads to it. Still missing: the hill with the temple, and the yellow walls; ours is one beige all over. The front right roof (78/93) is large and empty. The harbour lies flat; Astra asks for a clearer curve at 61/38.
- **Alexandria.** People stand at the boats, the paving has whole joints now.
  - 70/74 and 31/47: the nets are solid brown panels between posts, like boards. Open mesh, or a sagging edge, would make them nets.
  - 11/57: a palm trunk ends exactly on a man's head.
  - 63/65: grey stripes lie over the grass beside the boat.
  - 20 to 50 / 70 to 100: still empty, with one man standing alone.
- **Isfahan.** Stalls with buyers, camels, a donkey: this works. 73 to 96 / 73 to 81: a dark wavy line in the sand with a saw-toothed edge, over a quarter of the picture. It was there before, partly behind a stall. 52/92: the donkey's head lies over its driver.
- **Alexandria `pharos`.** Everyone stands on the ground. The big grey joints are left only as a narrow strip along both walls (35 to 58 / 50 to 83 and 0 to 5 / 68 to 85).

## 3. Paving, rider, clouds

- **Florence:** much better, but not gone: the short level joints still fall into three or four dots, 60 to 72 / 68 to 88. Up close only.
- **Alexandria's road:** mostly whole lines now, dots only far off.
- **Rider, 51/14:** the colour is right. The shape is the trouble: from here no horse can be made out.
- **Clouds:** right in both towns.

## 4. Faults

No black pixels in any town.

### New

- Rome 56/93: a man bent over deeply; from above his head seems to float beside his body.
- Venice 75/71: a man in yellow with both arms straight out, the pose Paris had last time.
- Paris 40/79: a white head pokes through the green awning.
- Cordoba 54/95: a large brown sack hides the one who carries it, with a second person right in front.

### Still there

- Rome 38/95: red and white in the doorway; 70/82: the flat red patch.
- Cordoba 62/88: the dashed white line over the roof.
- Cairo 56/42: a ragged brown bundle with a pole on a wall, not readable.
- Babylon 53/93: the grey squiggle; 65/63: the blurred band.

### Solved

- Paris's scarecrow and basket head, Venice's lone half awning, Babylon's empty street, Cordoba's heads above the roof, everyone on the causeway.

### Weakest three beside their reference

1. **Isfahan.** Lively, but the reference is a lane with a stream, poplars and a courtyard. Ours is sand.
2. **Alexandria.** The lighthouse is right; the front third is bare ground.
3. **Cordoba.** The reference has a lane leading in, the river with its bridge and a garden with oranges. Ours is mostly roofs, and the mosque is a flat strip.

Carthage left the list.

## 5. Speed

First visit, every shader made unique, Chromium, a real click after 3 s of rest, two flights each.

| Town | Longest stop | Longest in the last part | Frames a second |
|---|---|---|---|
| Rome | 405 ms z10.9; 288 ms z10.0 | 336; 228 ms | 65; 65 |
| Carthage | 372 ms z10.9; 360 ms z10.9 | 247; 226 ms | 64; 66 |

All land in 7.0 s.

## 6. Astra

One picture per chat, a mark against a professional's hand-drawn page and the one change that wins most.

| Town | Mark | The one change |
|---|---|---|
| Rome | 7 | 58/55, the full street: fewer, looser figures, larger quiet gaps, simpler stones |
| Venice | 7 | 68/43, the big pink house: loose broken lines, fewer bricks and windows, some unpainted gaps |
| Cairo | 7 | 72/48, the large pale roof and wall: simpler broken outlines, lighter washes, more paper |
| Carthage | 7 | 61/38, the straight quay: a clearly curving harbour edge, different boats, gaps between the houses |

Venice and Cairo had a 7 last time as well. So the broken outline is right to my eye, but does not move Astra's mark. In three of the four Astra now asks for **less detail and unpainted paper**, more than for the line.
