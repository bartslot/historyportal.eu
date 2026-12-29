# Mac check 50, build fbed26340

Headless and muted, on the Mac's graphics chip, Chrome and Brave, 1672 x 941. The preview copy was clean, nothing was missing. Own server on port 5347; the :5197 server was left alone.

## 1. Baghdad, the closer start view

**All three faults of check 49 are gone or nearly gone.**

- **Green popping in: gone.** The court is bare earth from the first picture to the last. After the camera stops, 0.01% of the picture changes, then nothing. No stop of 45 ms or more in the flight.
- **Pale band on the horizon: gone.** The haze now runs softly into the land.
- **Hard line in the ring: much softer.** The rows of far houses fill the ring. The quarter behind the gate still stands out as a lighter patch with black pen, against tan houses with brown pen (faults.webp, 1). Making the far houses a little lighter and their lines darker near that border would close it.
- **Flicker:** 0.04 to 0.05% in the new rows of the ring, 0.2% in the front quarter, 0.34% on the near roofs. Chrome and Brave the same.
- **Views "moat", "palace", "bridge", "roofs", "court":** no hole seen in any of them where the 800 houses were taken out.

Smaller things, not new faults of the start view:
- The shade right of the gate, between the walls, ends in straight steps (faults.webp, 2). It was there in check 49 too.
- From far above (my own camera, not one of the plan's views) the back of the ring is much thinner than the front (faults.webp, 3).

## 2. What costs frame time

The start view takes **22.6 ms in Chrome and in Brave** (was 22.1 and 22.3), so it did not get lighter. "moat" takes 15.2 ms, "bridge" 13.3.

Each group was hidden by itself and the view timed again (Chrome, middle value of 40 frames, camera turning slightly). "Saves" is what the frame gets shorter. The parts do not add up exactly. Hiding something empty also "saved" 0.2 to 0.4 ms in Baghdad, so anything under 0.5 there means nothing.

**Baghdad, start view, 22.7 ms, 1.12 million triangles**

| hidden | saves | triangles |
|---|---|---|
| trees: palms and bushes 3.5, planes 1.1 | **4.6 ms** | 273,000 |
| far roofs (the ring and beyond) | **4.2 ms** | 209,000 |
| the map's own ground, 79 layers | **4.1 ms** | |
| houses | 2.6 ms | 236,000 |
| streets, banks, quays | 2.6 ms | 182,000 |
| pen lines on the houses | 1.6 ms | 159,000 |
| ships and boats | 0.5 ms | 25,000 |
| monuments, back houses | under 0.5 ms | 38,000 |
| people | none drawn at this height | |
| the whole town | 15.4 ms | |
| the whole town and the map's ground | 18.8 ms, 3.9 ms is left | |

**Rome from high up, 17.5 ms, 594,000 triangles**

| hidden | saves | triangles |
|---|---|---|
| far roofs | **4.1 ms** | 141,000 |
| trees: pines 2.5, cypresses 1.1 | **3.6 ms** | 86,000 |
| the map's own ground, 84 layers | **3.6 ms** | |
| houses | 2.6 ms | 182,000 |
| monuments | 1.3 ms | 85,000 |
| pen lines: houses 0.8, monuments 0.7 | 1.5 ms | 98,000 |
| the whole town | 11.3 ms | |

**Rome, the Circus, 20.0 ms, 653,000 triangles**

| hidden | saves | triangles |
|---|---|---|
| trees: pines 3.8, cypresses 1.6 | **5.4 ms** | 121,000 |
| monuments | 2.5 ms | 85,000 |
| houses | 1.4 ms | 182,000 |
| the map's own ground, 82 layers | 1.4 ms | |
| far roofs | 1.3 ms | 112,000 |
| pen lines: houses 0.4, monuments 0.5 | 0.9 ms | 95,000 |
| sky and horizon | 0.5 ms | |
| streets | 0.4 ms | 13,000 |
| people | 0.1 ms | 44,000 |
| the whole town | 13.7 ms | |

What I read in it:
- **Trees are the first thing to cut.** They are the dearest group in Baghdad and at the Circus. In Rome they cost two to three times as much per triangle as the houses from high up, and about six times at the Circus. I did not look into why. A simpler tree for those that stand far away is worth trying.
- **It is the amount of drawing, more than the size of the picture.** With a quarter of the pixels Baghdad still takes 17.8 ms, Rome from high up 12.4 and the Circus 16.5. A lower resolution on weak laptops helps less than fewer triangles.
- **The processor is not the brake:** about 2 of the 22 ms.
- To get Baghdad under 16.7 ms, 6 ms has to go. Far trees and far roofs together are 8.8 ms, so halving both still leaves it at about 18. The map's ground or the streets would have to give something too.

## 3. Brave's memory, Rome to Paris

**About 60% of the buffers at the peak are not in use, only waiting to be cleared.** Garbage was collected in the page and in every worker, and the buffers counted just before and just after. One run each way.

| array buffers | before | after collecting |
|---|---|---|
| Rome, at rest | 988 MB | 443 MB |
| 2.4 s after the click (near the peak) | 1532 MB | **609 MB** |
| five seconds later | 1222 MB | 618 MB |
| other run, left alone at 2.4 s | 1369 MB | |
| other run, five seconds later | 1444 MB | **639 MB** |

- **The map library's own worker** is the largest single part: 530 MB before and 107 MB after at 2.4 s; in the other run 631 MB before and 42 MB after at 7.4 s.
- **The page:** 887 MB before, 452 after at 2.4 s; 751 before, 547 after at 7.4 s.
- **The page's process, in runs where only the page was collected:** 2.63 GB at the highest with a collection at 2.8 s, against 3.16 and 2.95 GB when left alone. At eight seconds 2.03 GB after collecting. Left alone, one run cleared itself at 7.5 s (2.19 GB), the other still held 2.80 GB at 10 s.

So the lasting need is about 620 to 640 MB of buffers with two towns in memory. The rest depends on when Brave cleans up.

**Who holds what is in use** (heap snapshot of the page, both towns in, 512 MB of array buffers in all):

| holder | MB |
|---|---|
| meshes of the two towns | about 225 |
| of which positions 77, roof patterns (ruv) 25, height 25, normals 25, colour 22, house numbers (hid) 16 | |
| the map's drawn patterns (map library) | 84 |
| other parts of the map library | 38 |
| heights of the land (dem parts of the towns) | 27 |
| picture sheets of the map tiles, kept ones too | 25 |
| **streets and shore as the helper sent them, still held after the meshes are made** (made.streets 18, made.shore 8) | **26** |
| people: walking tables | 16 |

The easy one is the 26 MB of `made.streets` and `made.shore`: they are held through `stats` and `updateNear` in street-scene.js. The big one would be to let go of a mesh's arrays once they are on the graphics chip, up to 225 MB, if nothing reads them later. I did not check that.

## 4. Rome from high up, the bushes

**The new limit does not show and does not pop.** I zoomed in over the Circus from zoom 16.3 to 18 in 25 steps, once as it is and once with the old limit of 620 m put back in the page. The most that differs in a step is 178 pixels of 1.4 million, about one small bush.

It also saves next to nothing: from high up Rome draws the same 593,756 triangles and takes 17.8 ms, was 17.7. The bushes were at most some 3,500 triangles.

## 5. Astra, all 13 in one group, the same four orders

| town | mean mark | mean place | marks | places | mean in check 49 |
|---|---|---|---|---|---|
| Babylon | 9.32 | 1.5 | 9.3, 9.7, 9.3, 9.0 | 1, 1, 1, 3 | 8.93 |
| Isfahan | 9.22 | 2.0 | 8.9, 9.5, 9.2, 9.3 | 3, 2, 2, 1 | 9.10 |
| Venice | 8.78 | 5.5 | 8.5, 9.3, 8.7, 8.6 | 5, 3, 7, 7 | 8.75 |
| Florence | 8.77 | 5.5 | 8.7, 9.1, 8.6, 8.7 | 4, 4, 8, 6 | 9.03 |
| Constantinople | 8.65 | 5.2 | 8.0, 8.6, 8.9, 9.1 | 8, 6, 5, 2 | 9.03 |
| Alexandria | 8.60 | 6.0 | 9.0, 8.2, 8.8, 8.4 | 2, 7, 6, 9 | 8.32 |
| Paris | 8.53 | 6.8 | 8.2, 8.8, 8.3, 8.8 | 7, 5, 10, 5 | 8.65 |
| Cordoba | 8.20 | 7.0 | 7.2, 7.7, 9.0, 8.9 | 11, 9, 4, 4 | 8.22 |
| Rome | 8.10 | 7.8 | 8.4, 6.8, 9.1, 8.1 | 6, 12, 3, 10 | 8.43 |
| Carthage | 7.93 | 9.2 | 6.9, 7.9, 8.4, 8.5 | 12, 8, 9, 8 | 7.88 |
| Cairo | 7.72 | 10.8 | 7.9, 7.4, 7.8, 7.8 | 9, 10, 12, 12 | 7.70 |
| Baghdad | 7.40 | 11.2 | 7.5, 6.1, 8.0, 8.0 | 10, 13, 11, 11 | 7.50 |
| Hormuz | 7.12 | 12.5 | 6.6, 7.0, 7.6, 7.3 | 13, 11, 13, 13 | 7.62 |

Only Baghdad's picture was changed on purpose. Hormuz went down by 0.5 and Constantinople by 0.4 with nothing done to them, so differences of that size say little. Baghdad's 0.1 is no change.

What it asks for in the lowest four:
- **Hormuz** (all four rounds): a fort that holds the picture together, enlarged and nearer the centre, and a denser port. It again names the Portuguese fort, which was begun in 1507 and does not belong in 1500.
- **Baghdad** (all four rounds): the round plan, walls, gates and palace clearer. Two notes do not fit the picture: in one round it saw "a Babylon-like blue gate", which is not there, and that was its lowest mark, 6.1. Without that round Baghdad is at 7.8.
- **Cairo** (three rounds): one Mamluk building you recognise at once, such as the Citadel. The Sultan Hassan mosque it also names was begun in 1356, too late for 1340.
- **Carthage** (one round): clearer Punic harbour buildings.
- Rome was in the lowest four twice: it reads the narrow street as medieval, and wants a forum or temples in sight.
