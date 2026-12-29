# Check 44: Notre-Dame's doors, Babylon's gate, one town in memory

Build `e39a01afc`. Mac (18 GB), headless, muted, Metal; "Chrome" is Playwright's Chromium 148, Brave the installed app. sheet.webp: all 13 start views, 10 s after landing, plus Paris `doors` and Babylon `bridge`. faults.webp: what is solved and what is still off.

## 1. What is new

| | |
|---|---|
| Notre-Dame's doors | **Solved.** Pointed arches, Christ with figures above the doors, saints beside them, iron on the planks. From 20 m they are now the best part of the front. |
| The kings | **Solved.** Different outlines, crowns, staffs. I did not count them. |
| Stones and fountain | **Solved.** Round stones instead of the empty tables; the fountain has a basin with water. |
| Babylon | **Solved, with three small faults** (section 3). |
| Trees in Venice's water | **Solved.** 0 of 272, tested against the water areas (was 11). |

## 2. Do the thin figures shimmer or sink?

No. At 40, 110 (Chrome) and 200 m (Brave) I took 24 pictures, each a fiftieth of a degree further round the front. The doors and kings change *less* from picture to picture than the houses and trees around them. Pulling back from 28 to 504 m (Chrome) and sliding past at 34 m (Brave), 120 pictures each: no jump on the front that I could find. Nothing sinks into the wall. From 200 m the pen lines thin out and the figures become pale shapes, gradually. In the start view from the Rue Neuve only the middle door shows; it reads well.

## 3. Babylon

The strongest new start view. Still off:
1. Some battlements on the right, near the gate, are **only white outlines without a filling**, clear against the cloud.
2. On both gate towers a **row of animals is half hidden** behind the lower battlements; only pale backs stick out. Leave that row out or move it up.
3. The lions on the near right wall look like **thick cut-outs** stuck on it. Seen this close and from the side, about a third of the depth would do.

## 4. One town in memory

Ten towns, one page: Venice, Rome, Venice, Cairo, Paris, Babylon, Paris, Cordoba, Florence, Cairo. MB, macOS footprint, landings 2 to 10, 5 s after landing:

| | browser says | towns kept | page, mean | graphics, mean | page, highest | graphics, highest |
|---|---|---|---|---|---|---|
| Chrome as it is | 16 | 2 | 2,127 | 2,057 | 3,615 | 2,248 |
| Chrome, set to 16 (a repeat) | 16 | 2 | 2,173 | 2,035 | 3,208 | 2,238 |
| Chrome, set to 4 | 4 | 1 | 2,061 | 1,877 | 3,256 | 2,122 |
| Brave as it is | **8** | **1** | 2,148 | 1,929 | 3,211 | 2,085 |
| Brave, set to 4 | 4 | 1 | 2,029 | 1,901 | 3,098 | 2,066 |

Eight towns in Chrome with a forced clean-up after each landing, landings 2 to 8:

| | page | of which JavaScript | graphics |
|---|---|---|---|
| two towns | 1,800 | 659 | 2,076 |
| one town | 1,592 | 527 | 1,971 |

- **It works, but saves little:** about 0.2 GB of page and 0.1 to 0.2 GB of graphics.
- **The peak hardly changes.** It comes during the flight, when the old town is still there and the new one is being built; `letGo` only runs 1.5 s after landing. Two equal runs already differ by 0.4 GB, so I would not call 3.6 against 3.3 a gain.
- **To lower the peak:** on small computers let the old town go at the top of the flight, when it is out of sight, before the new one goes to the graphics chip. Not tried.
- **Flying back** arrives with all houses standing, with one town as with two. Venice shows after 3.51 s (one) and 3.54 s (two), landing at 7.0 s; in the pictures taken 0.0 s after landing in Venice and Paris I see no difference. On this Mac the second town buys nothing I can measure; a slow laptop may differ.
- **Brave says 8 on this 18 GB Mac**, so it gets one town here, whatever the computer has. No harm, given the point above.

## 5. Flights

Single flights from a fresh page, two each, longest stop in ms:

| | Chrome | Brave |
|---|---|---|
| Paris | 69, 52 | 71, 77 |
| Babylon | 69, 60 | 90, 64 |

None after landing. The 90 comes at the very start, before the map has moved.

## 6. Astra, twice, in two orders

| | first | second |
|---|---|---|
| Venice | 8.8 | 8.8 |
| Babylon | 9.0 | 8.5 |
| Isfahan | 7.6 | 9.0 |
| Cordoba | 8.6 | 7.9 |
| Constantinople | 8.0 | 8.4 |
| Rome | 8.3 | 8.1 |
| Florence | 8.5 | 7.7 |
| Baghdad | 7.4 | 8.6 |
| Alexandria | 7.2 | 7.5 |
| Paris | 7.8 | 6.8 |
| Hormuz | 6.2 | 7.8 |
| Carthage | 6.5 | 6.4 |
| Cairo | 5.8 | 7.0 |

The same town moves by up to 1.6 between two askings, so differences under about 1.5 mean nothing. Venice and Babylon are strong both times, Carthage and Cairo weak both times. The third weakest was Hormuz once and Paris once.

One change each:
- **Carthage** (both times): the round harbour as the main thing, with Punic ships and quays. Now it lies behind an empty square. Going closer to the harbour, or higher, may be enough.
- **Cairo** (both times): the Nile, with boats. I doubt it: in 1340 the river lay well west of this street. A fuller street, with more people and colour close by, fits this spot better.
- **Hormuz** (first): the Portuguese fort. **Wrong for our year:** we show 1500, the fort was begun in 1507. The rugged, coloured hills of the island are a good idea.
- **Paris** (second): more of the Seine and the island.
