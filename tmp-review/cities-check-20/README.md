# Cities, check 20

Build `f3a4485e9` against `14c17a210` (check 19), on the same Mac. Real flights from the overview, headless and muted, 1400 x 788. No repo code changed, no pictures made with AI.
Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| The stop before landing | **Gone once the warm-up is done:** at most 117 ms in eight flights, also with a slow worker |
| Clicking before the warm-up is done | As before: 202 and 217 ms; with a slow worker 514 and 333 ms |
| Warm-up ready | 6.2 to 6.4 s after opening |
| New stop just after opening | 454 to 489 ms, the warm-up's first drawing. **It can very likely go: the wrong blending is on** (section 1) |
| Stop over 200 ms left | Around zoom 10, 188 to 298 ms: MapLibre's own shaders |
| Florence | Biggest gain of this round: a street, the bridge, the river and the dome |
| Alexandria | A real street view now, but the front is weak; Astra 6 |
| Carthage | The market is lively, the dark tables are gone; Astra 7, was 6 |
| Isfahan | Trees slimmer, the rill's edges lighter. Still cypresses rather than poplars |
| People | Differ clearly more in dress, colour and pose |
| Astra | Alexandria 6, Florence 7, Carthage 7, Rome 7 |
| Weakest towns now | Alexandria, Baghdad, Carthage |

## 1. Speed

First visit, every shader made unique. "Near" is from zoom 15.5 to the landing. All in ms.

**After waiting for `__primed`**

| Flight | Near | Longest anywhere | Near, worker 2.5 times slower | Longest anywhere |
|---|---|---|---|---|
| Cordoba | **38** | 188 | **37** | 234 |
| Rome | **52** | 239 | **71** | 298 |
| Florence | **117** | 256 | **101** | 254 |
| Carthage | **63** | 255 | **88** | 232 |

For comparison, Cordoba in check 19: 222 to 232 near, 528 to 561 with the slow worker, 732 in the worst recorded flight. Frames a second: 74 to 104.

With the slow worker Florence is first drawn at zoom 19.5, 0.8 s before landing. No stop, but the class sees the town late.

**Clicking at once** (2.8 s after opening, two flights each): Cordoba 202 and 217 near, with the slow worker 514 and 333. The warm-up does not work during a flight, so whoever clicks in the first six seconds gets the old behaviour.

**Opening the page:** stops of 636 to 662 ms at 2.7 to 2.9 s, 546 to 620 at 1.7 to 2.2 s, 454 to 470 at 4.5 to 4.7 s, and 194 to 366 at about 1 s.

| Stop at | What it is |
|---|---|
| 1 s | MapLibre links its first shaders |
| 1.7 to 2.2 s | The graphics process alone, right after the first sign is drawn: the big wash shader |
| 2.7 to 2.9 s | MapLibre links its hill shaders (`warm-hills.js` has just switched the hills on): 686 of 704 ms waiting in `getProgramParameter` |
| **4.5 to 4.7 s** | **New: the warm-up's first drawing, `houses`** |

**The new stop is wasted work.** Drawing `houses<primer` takes 465 ms; everything after it 8 to 126 ms. The reason is the drawing state at that moment:

| Drawing | Blending |
|---|---|
| The signs, at opening | off |
| `houses` and `far-roofs` in the warm-up | **on** (1, 771), as MapLibre leaves it for a custom layer |
| `houses` in the real town | off |

Metal builds its pipeline per blending, so the 108,000-character wash shader is compiled a second time in a form the town never uses. In check 19, without a warm-up, the town's houses took only 13 ms, because the signs had already made the right one. **Suggestion:** `renderer.resetState()` directly *before* `rehearse(...)`, not only after it. I have not tried it. The older `rehearse` call for a town in memory probably needs the same.

**The stop around zoom 10** is MapLibre asking whether its programs are linked (`LINK_STATUS`), which waits. In a timed flight to Rome: text and icons 88 ms, hill shading 65 (at zoom 12.9), dashed lines 53, fill outlines 36, and lines and fills of 26 to 29 each. They are variants with terrain on. A cure would be to let these layers draw once with terrain on, before the flight, as `warm-hills.js` does for the hills.

## 2. Faults

No black pixels.

### New

- Alexandria 0 to 32/88 to 100: a large empty roof in front. 78/97: a donkey cut off by the lower edge, beside loose white stones. 40/98 and 44/96: two heads cut off.
- Alexandria 47/78 and 55/88: the baskets beside the stalls are angular lumps on top of each other.
- Florence 9/66 and 29/66: a flat brown square beside each awning.
- Florence 76/75: half a man in red, the rest behind the corner. 40/99: a head cut off.
- Florence 35/72: a green patch with a hard edge in the paving.
- Florence 0 to 33 and 77 to 100: two bare walls take half the picture; the dome (52/10) is small, pale and half behind the church.
- Hormuz 69 to 72/98: two people cut off at the lower edge.
- Cairo 50/92: someone in blue half inside an awning.

### Still there

- **Cordoba 86/45 to 58: the palm still stands on top of a cypress.** The round's note says no tree stands inside another any more; this one does.
- Paris 87/58: the glassy patch on slate. Rome 71/81: the flat red patch. Baghdad 87/68 to 98: the thin pale edge.
- Venice 88/81: half an awning out of the wall. Constantinople 51/14: the rider is a brown lump. Babylon 70/87: a red head above the wall.

### Solved

- Paris: the head through the awning. Hormuz: the man through the boat. Rome: the brown stump at the doorway. Carthage: the dark tables. Alexandria: the green blot and the grey slab. Florence: the row of equal stalls.

## 3. Weakest three beside their references

1. **Alexandria:** the right half is still open beach, where the reference has houses and columns on both sides. **A row of houses or a colonnade along the right of the street**, and the eye a little higher, so that the bare roof goes out of view.
2. **Baghdad:** one long wall closes the picture. The reference looks over it, to the **green dome with the rider**, palms and the river's bend. **Raise the eye and give the great dome its green.**
3. **Carthage:** the market works, but the **temple hill with its stair** is still missing, and with it the picture's height.

- Close behind: Paris (no river, no Notre-Dame) and Florence (raise the eye a floor: more roofs, more dome, less wall).
- Strongest: Constantinople, Cordoba, Isfahan. Rome has no reference picture.

## 4. Astra

Same question as in checks 18 and 19, one picture per chat.

| Town | Mark | The biggest sign |
|---|---|---|
| Alexandria | 6 (was 7) | 55/58, all the small people and paving stones equally clear; a hand leaves wider gaps |
| Florence | 7 | 52/43, the distant street: figures and paving marks repeat with the same clarity |
| Carthage | 7 (was 6) | 53/68, small people evenly spaced and alike |
| Rome | 7 (was 7) | 68/16, the Colosseum's arches almost identical |

Up close the people are better. What Astra now names three times is the **middle distance**: too much, and equally sharp. Fewer lines in the paving and simpler figures from some 60 m away would help all towns at once.
