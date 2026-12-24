# Cities, check 16

Build `bd62c79cd` against `143acee52` (check 15), on the same Mac. Headless and muted, 1672 x 941. No repo code changed.

| Question | Answer |
|---|---|
| Florence, Old Market | The best new view: dome and bell tower stand large and clear |
| Isfahan, tents to the mosque | Better: the eye goes straight to the blue gate. Still mostly sand |
| Alexandria, on the island | The lighthouse is the main thing at last. The front half is empty |
| Causeway | **Two sizes of paving still, and now people sink into the ground there** |
| Paler walls, looser pen | Slightly better, but hardly to be seen; no harm done |
| Dotted lines | Yes, in one place: the paving of Florence's market |
| Clouds | Clear of all four buildings |
| Constantinople's rider | **Not changed at all: the new bronze is not in the town's `plan.json`** |
| Flights, first visit | Longest stop 0.28 to 0.35 s |
| Astra | Florence 7, Cairo 7, Venice 7, Alexandria 6 |
| Weakest towns now | Carthage, Isfahan, Alexandria |

## 1. The new start views

Pictures: reference above, ours below. Places are percent from the left / from the top.

- **Florence.** Dome, bell tower, a leaning old tower and a real square: this one could be a page in a book. The dome is 8 % of the width against 14 % in the reference. The middle of the square (55/62) is empty; that is where Astra would put a sale going on. All people stand along the lower edge, some cut off by it.
- **Isfahan.** The gate stands in the middle at the end of the tents, the palace with its porch at the right is clear and large.
  - 24/82: a green stall stands right against a green tent; the two become one shape. Another colour, or two metres aside.
  - The front 40 % is sand with five stalls and four people. The reference has walls, a stream and trees there.
- **Alexandria.** Lighthouse 23 % of the height (was 10), against a clean sky, with boats on the beach and a street of small houses. It is quiet: about eight people, all at the far left.
  - 55/75: the grass and sand in front are one large empty patch, over a third of the picture. A net drying, a fisherman or a family by the boats would help.
  - 41/51: a palm stands exactly in a boat.

### The other views

- **Alexandria `street`:** good and lively. The lighthouse is small here (38/17), which is fine now.
- **Alexandria `pharos` (the causeway):** the knot is gone, people stand in small groups.
  - **30 to 85 / 50 to 99: the right-hand half still has the big stones with thick grey joints**, along the same ragged edge as in check 15.
  - **On exactly that half everything is sunk into the ground:** at 50/68 only heads and shoulders of four people show, at 34/48 and 37/52 one head each, at 39/57 a stall up to its table top. So the ground drawn there seems to lie higher than the ground the people stand on. I think the big stones are another, higher surface lying over the paving; I did not prove that.
- **Florence `bridge`:** fine; two large plain walls fill the front.
- **Isfahan `channel`:** fine; 15/98: a broad person in dark red at the lower edge again.

## 2. Paler walls and a looser pen

Same camera, same crops in both builds:

| Wall | Red, green, blue before | Now |
|---|---|---|
| Baghdad 45/35 | 226 199 169 | 228 204 176 |
| Babylon 78/80 | 223 195 162 | 225 199 169 |
| Venice 79/66 | 209 170 150 | 212 172 152 |
| Paris 39/28 | 225 207 184 | 227 210 188 |
| Constantinople 65/35 | 203 174 145 | 204 176 148 |

- The walls are 1 to 7 steps of 255 lighter, most in the blue. Side by side one sees it, without the other picture one does not. **A little better, and safe to go on: twice as much would still be fine.**
- The pen lets go more often, but only on long strokes (over 70 pixels) in the light. In Cairo, Cordoba, Baghdad and Venice only 0.1 to 0.25 % of the upper half of the picture changed clearly. So Astra's "too evenly finished" is not answered yet. The strong outlines round roofs and houses are what looks even; those hardly changed.
- **Dotted:** the paving of Florence's Old Market (38 to 60 / 60 to 85). Its long joints run almost level and break up into fine dots. Fewer joints, or whole pieces of 3 to 5 stones with nothing between, would read as pen. No dotted walls or roofs anywhere.

## 3. The four spots

- **Carthage's cart:** solved, stands free beside the tree (59/57).
- **Isfahan's people at the stalls:** right size in the start view. One broad one is left in `channel` (15/98).
- **Hormuz's oars:** solved, they lie in the boats.
- **Constantinople's rider, 51/14:** pixel for pixel the same as in check 15. `cities/constantinople.py` has the new bronze `#94713c`; the page reads `public/map-cities/constantinople/plan.json`, and horse and rider still have `#c9a36b` there. Building that plan again should do it.

## 4. The other towns and Rome

No black pixels.

### New

- Rome 38/95: something red and white in the doorway again, cut off by the wall.
- Rome: the street is much emptier now, and the stall in front is gone. Calmer, but less alive than check 15.
- Paris 58/87: a man with both arms straight out, like a scarecrow, one step in front of a woman; 60/94: a head with a flat grey block on it behind the awning.
- Cordoba 78/75: three heads above the roof edge at the right. They stand in a yard behind it, but it looks as if they sit on the roof.
- Babylon: no stalls any more, only people and a donkey. Quiet, and a bit bare. 70/87: a small red spot behind the wall.

### Still there

- Venice 89/82: half an awning out of the wall, now standing alone.
- Rome 70/82: the flat red patch on the wall.
- Babylon 65/63: the smooth blurred band; 53/93: the grey squiggle.
- Cordoba 62/88: the dashed white line over the roof.
- Cairo 49/5: a cloud right behind the tall minaret. Not on your list, but the same trouble: white on white. Constantinople's great dome (36/12) as well.

### Solved

- Baghdad's cloud, Babylon's stall behind the wall, Cairo's knot of people and its touching awnings.

### Weakest three beside their reference

1. **Carthage.** The reference is a street going down to the round harbour, with a temple hill, yellow walls and olive trees. Ours is a wide market field with the same table and roof nine times; the harbour is a flat strip behind it.
2. **Isfahan.** Much better, but sand where the reference has a lane, a stream and poplars.
3. **Alexandria.** The lighthouse is right now, the front of the picture is not yet.

Florence left the list.

## 5. Speed

First visit, every shader made unique, Chromium, a real click after 3 s of rest.

| Town | Longest stops in flight (ms) | Frames a second in flight |
|---|---|---|
| Florence | 283 z10.7, 254 z15.0 | 68 |
| Isfahan | 354 z10.7, 155 z18.7 | 67 |
| Alexandria | 284 z10.5, 204 z14.4 | 66 |

At rest in the town, shaders known: the page runs at 120 frames a second in all three, longest frame 10, 10 and 17 ms. The map itself draws 22 to 23 times a second then, for the people.

## 6. Astra

One picture per chat, a mark against a professional's hand-drawn page and the one change that wins most.

| Town | Mark | The one change |
|---|---|---|
| Florence | 7 | 54/63, the empty paving: a clear sale, seller handing something to a buyer, with loose unfinished lines round it |
| Cairo | 7 | 77/57, the large pale roof with its dark edge: a looser, broken outline and more bare paper |
| Venice | 7 | 77/55, the big pink house: broken, uneven lines, lighter washes, paper gaps |
| Alexandria | 6 | 58/73, the wide sand with stones: a few faint figures and baskets, blank sand round them |

The reasons are the same as in check 15: good composition, too polished and too evenly filled. **What Astra keeps asking for is a broken outline on the big shapes in front.**
