# Check 65: detailed houses under wide lenses

Build `3e631bf32` against `b3c278f38`. Mac GPU, headless Chromium (called Chrome) and Brave, muted, 1672 x 941. "Before" is the old map-landmarks.js, street-scene.js, landmarks.json and Carthage plan served beside the new build.

## 1. All 13 start views

Milliseconds per frame while turning a little, middle / slowest 5 %, and thousands of triangles. Old and new measured in turns, 200 frames each.

| Chrome | ms before | ms now | Triangles before | now |
|---|---|---|---|---|
| Rome | 12.9 / 14.3 | 12.6 / 13.9 | 555 | 536 |
| Paris | 11.8 / 12.6 | 12.4 / 14.1 | 676 | 649 |
| Venice | 10.4 / 12.1 | 10.2 / 11.6 | 564 | 577 |
| Alexandria | 10.2 / 12.9 | 10.7 / 13.0 | 377 | 393 |
| Babylon | 10.5 / 11.9 | 10.3 / 13.1 | 527 | 562 |
| **Baghdad** | 12.3 / 14.4 | **13.5** / 14.7 | 869 | 795 |
| Cairo | 11.4 / 12.8 | 11.5 / 13.0 | 755 | 797 |
| Carthage (new view) | 10.8 / 12.9 | 10.0 / 11.7 | 452 | 295 |
| Constantinople | 12.7 / 14.2 | 13.3 / 15.5 | 470 | 484 |
| Cordoba | 13.1 / 15.3 | 12.8 / 14.6 | 446 | 453 |
| Florence | 12.0 / 14.0 | 12.6 / 14.8 | 553 | 576 |
| Hormuz | 11.0 / 12.8 | 11.0 / 12.7 | 437 | 469 |
| Isfahan | 12.5 / 14.8 | 13.2 / 15.5 | 386 | 407 |

| Brave | ms before | ms now |
|---|---|---|
| Baghdad | 12.7 / 15.5 | 12.8 / 13.9 |
| Paris | 14.0 / 16.0 | 13.2 / 14.7 |
| Rome | 12.1 / 16.7 | 13.2 / 15.0 |
| Carthage | 12.0 / 14.0 | 11.4 / 14.4 |

- **No view got clearly slower.** Baghdad costs most, 1.2 ms more in Chrome; elsewhere the difference is 0.7 ms or less there.
- **Baghdad gained most:** courtyards with arcades, roof edges and stairs instead of bare boxes. Cairo's houses have more detail too. In Paris and Rome the houses look the same.

**The way in** (one tour through all 13 on a warm page, one run each): every flight lands after 7.0 to 7.1 s. Longest single frame before the landing:

| ms | Before | Now |
|---|---|---|
| Rome | 45 | 72 |
| Paris | 57 | 66 |
| Venice | 69 | 85 |
| Alexandria | 77 | 25 |
| Babylon | 35 | 40 |
| Baghdad | 48 | 46 |
| Cairo | 50 | 54 |
| Carthage | 43 | 39 |
| Constantinople | 140 | 32 |
| Cordoba | 48 | 60 |
| Florence | 39 | 54 |
| Hormuz | 66 | 137 |
| Isfahan | 33 | 40 |

One long frame moves about between runs, so I read no trend in it. Brave now: Rome 52, Paris 58, Baghdad 51, Carthage 54. Paris is the least smooth: about 20 frames over 33 ms on the way in, the same as before.

**Memory peak on the flight** (page + graphics process, Chrome, one run each): Rome 3.84 GB before, 3.79 now; Paris 4.53 before, 4.31 now. The page alone: Rome 2.13 and 2.13, Paris 2.49 and 2.57. No growth.

**Zooming slowly past 17.5** (17.1 to 18.7 and back, 10 s each way; Baghdad, Paris, Cairo; frames compared at twelve zooms): **no popping and no flicker seen.** Arcades, rugs and roof edges come in faintly and get stronger between 17.52 and 17.7. On the way out they are still there at 17.48 and gone or nearly gone at 17.4. Longest frame: Baghdad 25 ms, Cairo 49, Paris 80.

## 2. People

- **Better than before.** In Cairo and Florence many people were pale, flat figures without a pen line; they are now full figures with colour and outline, at the same size. More people show in Cairo. Nobody I could see before is missing there or in Florence. In Rome the same crowd is there; some have walked on.
- On a warm page they are switched on 1.4 to 3.3 s after the click, well before the landing.
- On a first visit to Rome at 1.5 MB/s they fade in 2.8 to 3.2 s after the landing, in three flights.

## 3. The Colosseum's hop

**Gone in all three films at 1.5 MB/s.** Colosseum and ground come up together, 6.2 to 6.4 s after the click; no frame shows it floating. I filmed about every 0.06 s this time.

What is left: right after the hills arrive the picture **stands still for 0.33 to 0.40 s**, and then the ground is suddenly 40 m closer. Filming adds some load. I have no such measurement of the old build, so I can't say whether the stop is new.

## 4. Hills against the town

**Yes, they slide, and clearly.** Turning about the eye's own place, measured in the pictures over 2 and 4 degrees:

| Pixels per 10 degrees | Town | Horizon | Slide |
|---|---|---|---|
| Paris (62) | about 140 | about 210 to 250 | about 70 to 110 |
| Baghdad (60) | about 145 | about 250 | about 105 |
| Hormuz (54) | about 170 | about 250 | about 80 |

By calculation it is 111, 105 and 86. In Florence the hills kept pace with the town to within about 10 pixels.

**A cure that worked in the browser:** give the horizon the real lens sideways only, and leave the height as it was tuned:

`hu.uTanHalf.value.set(0.5 * w / eyeW, tanHalf)`

Over 4 degrees Baghdad's horizon then moves 58 pixels and the town 58; in Hormuz 65 and 68. The hills keep their height and get steeper and narrower; the clouds get narrower and stand elsewhere. I looked at eight towns and like it. With the real lens in both directions Hormuz's mountains almost vanish behind the sand, so not that one.

## 5. Carthage's new start view

A strong picture, and lighter than the old one: Chrome 10.0 ms, Brave 11.4. Faults, in pixels of 1672 x 941:

1. **Nobody on the ships**, and with two of them this large it shows: bare decks at (430, 800) and (1600, 780).
2. Grass on the island has a blocky, stair-stepped edge, about (840, 490).
3. The paving on the causeway changes colour along a dead straight line, about (1030, 700).
4. A loose grey patch, probably a shadow, sticks out behind the stern on the right, about (1440, 625).
5. The front sail on the left is a big plain surface, cut off by the edge.

## 6. Astra, one picture at a time

| | Mark | Most computer-made, in pixels |
|---|---|---|
| Baghdad | 7 | wall (760, 410): even blocks; river (900, 620): repeated strokes; market (1110, 790): evenly scattered |
| Carthage | 8 | sheds (850, 390): copies of each other; clouds (790, 80): smooth, symmetrical; water (1150, 750): broad repeated marks |
| Cairo | 8 | mosque (800, 360): too symmetrical; right-hand house (1370, 620): large blank wall; left-hand houses (190, 540): windows too regular |
| Paris | 8 | Notre-Dame (835, 220): too perfect; trees at the right (1500, 500): same round shapes; street (825, 650): small people look pasted in |

For all four it asks the same: less regular lines, windows, stones and water. No historical errors it was sure of; I did not check the history myself. Baghdad had an 8 last time for a poorer picture, so one point says little.

## What I would do first

1. The one line for the horizon.
2. Sailors on Carthage's two large ships.
3. The short stop when the hills arrive on a slow line.
4. Baghdad's outer wall: a few uneven patches, repairs and plaster.
