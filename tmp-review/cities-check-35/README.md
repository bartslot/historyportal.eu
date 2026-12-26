# City look, check 35

Build `81164dda8`. MacBook M3 Pro (12 cores, 18 GB), headless, muted, real graphics chip. No repo file changed. The dev server on 5197 is another thread's; I did not restart it.

| Question | Answer |
|---|---|
| Does memory still climb? | No. Only two towns stay, and it levels off from the third town on: about 1.9-2.7 GB five seconds after landing (once 3.0), peaks of 2.6-3.3 GB while a new town is built |
| The build before | Kept all five towns and stood at 3.2 GB after the fifth, still rising |
| Does every town come up complete? | Yes, 16 landings of 16, also Paris, Rome and Isfahan the second time |
| Stop when an old town is thrown away? | None. No stop of 50 ms or more in the 5 s after any of the 16 landings; the old town goes 1.50 s after landing |
| Paris on a fresh page | About ten stops of 50 ms and more after the town shows, but the build before does the same now. That is the Mac tonight, not the build |
| Fault spots of check 34 | All seven gone |
| Astra | 81 for 13 towns, was 81 |

## Memory

One page, never reloaded. GB, as macOS counts it (swapped memory included), looked at about every half second. "Towns": what the map really holds (`streets` in map-landmarks.js, read through a changed copy in the test browser; there is no `window.__m0` in this build). "Workers" counts MapLibre's own four; the town workers were gone at every reading.

### New build

| | Town | Peak | 5 s after landing | Graphics process | Towns | Workers | Longest stop in flight, ms |
|---|---|---|---|---|---|---|---|
| 1 | Paris | 2.3 | 1.9 | 1.7 | 1 | 4 | 86 |
| 2 | Rome | 2.4 | 2.0 | 1.6 | 2 | 4 | none |
| 3 | Venice | 2.9 | 2.4 | 1.5 | 2 | 4 | 92 |
| 4 | Florence | 2.7 | 2.4 | 1.9 | 2 | 4 | 100 |
| 5 | Constantinople | 2.9 | 2.3 | 1.9 | 2 | 4 | none |
| 6 | Alexandria | 2.6 | 2.4 | 1.9 | 2 | 4 | none |
| 7 | Babylon | 2.8 | 1.9 | 1.7 | 2 | 4 | none |
| 8 | Baghdad | 3.0 | 2.3 | 1.8 | 2 | 4 | 61 |
| 9 | Cairo | 3.1 | 2.3 | 2.0 | 2 | 4 | 62 |
| 10 | Carthage | 3.3 | 2.6 | 1.8 | 2 | 4 | 76 |
| 11 | Cordoba | 2.7 | 2.1 | 1.7 | 2 | 4 | none |
| 12 | Hormuz | 2.8 | 2.4 | 1.7 | 2 | 4 | 152 |
| 13 | Isfahan | 2.8 | 2.2 | 1.8 | 2 | 4 | none |
| 14 | Paris | 3.3 | 3.0 | 2.0 | 2 | 4 | 65 |
| 15 | Isfahan | 2.9 | 2.2 | 1.9 | 2 | 4 | 132 |
| 16 | Rome | 3.1 | 2.7 | 1.9 | 2 | 4 | 66 |

### Build before, `95b20522d`

| | Town | Peak | 5 s after landing | Graphics process | Towns | Workers | Longest stop in flight, ms |
|---|---|---|---|---|---|---|---|
| 1 | Paris | 2.3 | 2.3 | 1.7 | 1 | 8 | 71 |
| 2 | Rome | 2.6 | 2.3 | 1.9 | 2 | 8 | none |
| 3 | Venice | 3.2 | 2.1 | 1.9 | 3 | 8 | 141 |
| 4 | Florence | 3.0 | 2.6 | 2.2 | 4 | 8 | 66 |
| 5 | Constantinople | 3.3 | 3.2 | 2.2 | 5 | 8 | 51 |

### Does anything stay behind?

Rome stood at 2.0 GB the first time and 2.7 the second, so I flew Paris, Rome, Venice three times round and made Chrome clear its rubbish before each reading.

| | Town | Page, GB | JavaScript, MB |
|---|---|---|---|
| 1 | Paris | 1.40 | 461 |
| 2 | Rome | 1.49 | 623 |
| 3 | Venice | 1.79 | 577 |
| 4 | Paris | 1.97 | 671 |
| 5 | Rome | 2.02 | 621 |
| 6 | Venice | 1.72 | 568 |
| 7 | Paris | 1.90 | 667 |
| 8 | Rome | 1.95 | 623 |
| 9 | Venice | 1.56 | 567 |

The third round is no higher than the second, so **no leak found** over nine flights. The differences in the long tour are rubbish Chrome had not cleared yet. What is left to win:

- **The peak.** While a third town is built, the two others are still there. Letting the oldest go at the click instead of 1.5 s after landing should save about one town at the worst moment (not tested).
- 1.6-2.0 GB after clearing is still a lot for a laptop with 4 GB. The graphics process adds 1.6-2.1 GB.

## Flights to Paris

Fresh page each time, clicked 10 s or more after it was ready. Old and new took turns in the last four.

| Flight | Idle | Heights | Built | Visible | People | Stops of 50+ after it shows | Longest |
|---|---|---|---|---|---|---|---|
| New, Chrome 1 | 83 % | 1.62 | 4.98 | 5.61 | 5.86 | 7 | 169 |
| New, Brave 1 | 73 % | 0.86 | 2.96 | 3.33 | 3.96 | 8 | 74 |
| New, Chrome 2 | 86 % | 0.95 | 3.50 | 4.18 | 4.26 | 13 | 131 |
| New, Brave 2 | 84 % | 1.11 | 3.40 | 4.17 | 4.19 | 11 | 139 |
| New, Chrome 3 | 86 % | 1.02 | 3.47 | 3.92 | 4.04 | 10 | 136 |
| **Old**, turn 1 | 89 % | 1.05 | 3.38 | 3.87 | 3.99 | 7 | 146 |
| New, turn 2 | 55 % | 0.93 | 3.37 | 3.85 | 4.09 | 10 | 111 |
| **Old**, turn 3 | 81 % | 1.04 | 3.85 | 4.39 | 4.50 | 10 | 117 |
| New, turn 4 | 78 % | 0.90 | 3.15 | 4.33 | 4.45 | 23 | 178 |

Landing at 7.05-7.10 in all. During Chrome 1 the network dropped for a moment (`ERR_NETWORK_CHANGED`), so leave that one out. In check 34 the old build had at most one or two such stops, so tonight's numbers say nothing about a change between builds. Turn 4 is the worst of all; with two against two I cannot say whether that is chance.

## Fault spots of check 34

| Spot | Now |
|---|---|
| Paris 0/64 and 99/69, cut people | Gone, both edges free |
| Paris 12/44, sunken horse and cart | Gone, it stands whole on the square |
| Isfahan 99/70, cut stall | Gone |
| Baghdad 58/59, man in the waterline | Gone |
| Constantinople 3-35/17-24, roof lines | Calm and pale again |
| Alexandria's empty street | Two people in front, small groups all the way down |

## New or still open

| Where | What |
|---|---|
| Isfahan 11/62, Paris 28/53 | **Children far too small**: they reach the knee of the grown-up beside them. A child of eight comes to the chest |
| Paris, window of 1900x850 | Wider than 16:9 still cuts: a man in red at 0/95 and a stall at 0/50 |
| Hormuz 67/87 | A man's robe hangs over the edge of the boat; he seems to stand in it |
| Paris 82/81 | Two people stand in one another |
| Paris 19/74 | The bent woman in blue looks like a child without a face |
| Venice, lower edge | Two boats cut off, three before |
| Isfahan 98/98, Carthage 97/99 | The corner of a tent and of a stand cut off, as before |

Nothing missing: ships in Carthage, Hormuz, Venice and Paris, people in all 13, no holes, no black parts.

## Astra

Same three-fault question, one picture per chat, nothing told about changes.

| Town | Mark (was) | Three things, biggest first (percent from the left / top) |
|---|---|---|
| Alexandria | 6 (6) | lighthouse too clean and even 50/28; roofs and walls alike 78/55; people 80/60 |
| Babylon | 6 (6) | tower's blocks 43/31; stiff people 58/72; roof edges confusing 80/52 |
| Baghdad | 6 (6) | outlines and brick marks 0-100/25-70; bridge arches 48/45; people 52/68 |
| Cairo | 6 (6) | roofs meet at odd angles 70/65; windows alike 20/55; people and stalls 41/63 |
| Carthage | 7 (6) | harbour roofs 55/34; trees alike 78/61; people, carts, animals 86/82 |
| Constantinople | 7 (6) | roof tiles 15/70; people and stalls 60/55; windows and arches 78/35 |
| Cordoba | 6 (7) | mosque roof and arches 35/40; tower blocks 72/47; roof tiles 68/64 |
| Florence | 6 (6) | tower's stone marks 44/42; paving 76/70; stalls and people 61/82 |
| Hormuz | 6 (6) | windows and roof lines 70/35; sails and rigging tangled 18/40; people 62/70 |
| Isfahan | 6 (6) | trees and tents alike 65/35; arched wall 55/28; people and stalls 52/61 |
| Paris | 6 (7) | cobbles in similar patches 70/72; people 84/62; roof tiles, windows, beams 87/28 |
| Rome | 7 (6) | roof tiles 5-43/22-39; Colosseum arches 52-84/7-32; people and paving 55-67/40-87 |
| Venice | 6 (7) | chimneys, windows, roofs 72/36; white water strokes 35/65; people 57/67 |

Three up, three down: chance. People are named in 12 of 13 towns, nearly always for **stiff, alike poses**, not for being too many. Repetition is the first point in nearly every town. More variety in the poses is the one thing not tried yet.
