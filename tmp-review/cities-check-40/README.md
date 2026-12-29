# Check 40: all 13 towns, ground, flights

Build `c3169a50f`. Mac, headless, muted, Metal; "Chrome" is Playwright's Chromium, Brave is the installed app. Pictures 1672 x 941, taken 10 s after landing from a real flight (sheet.webp).

## 1. The 13 start views

Mark: one picture per question, "looks like a hand-drawn picture-book illustration and shows its town", strict scale. Rank: all 13 on one sheet, as in check 39.

| Town | Mark (39) | Rank (39) | ONE thing to change, says Astra |
|---|---|---|---|
| Cordoba | 8.5 (7) | 12 (12) | make the Great Mosque recognisable |
| Carthage | 8.5 (6.5) | 3 (8) | the square in front is still too empty |
| Hormuz | 8.5 (6.5) | 7 (2) | clearer streets behind the beach |
| Cairo | 8.5 (8.5) | 11 (9) | busier lane: stalls, carts, animals |
| Constantinople | 8.5 (8) | 2 (3) | Hagia Sophia heavier, with buttresses |
| Isfahan | 8.5 (8.5) | 5 (7) | smaller tents in front |
| Paris | 8 (6.5) | 13 (13) | make Notre-Dame recognisable (see below) |
| Baghdad | 8 (7) | 9 (11) | more of the round city or the palace |
| Alexandria | 8 (8) | 4 (4) | houses in front more Alexandrian: columns, stone fronts |
| Babylon | 8 (7.5) | 1 (6) | big empty roofs in front |
| Florence | 8 (8.5) | 10 (10) | dome and campanile more recognisable |
| Rome | 8 (7) | 6 (1) | taller insulae with shops |
| Venice | 8 (8) | 8 (5) | Rialto as a crowded wooden bridge with shops |

How far to trust this: asked one at a time Astra gives only 8 or 8.5, and in check 39 the towns were asked in groups of 4 or 5, so the marks of 39 and 40 are not on one scale. The ranking moves too (Rome 1 to 6, Babylon 6 to 1 with an unchanged view). Some remarks are wrong: Paris does show both towers of Notre-Dame now, and Florence does have the dome and the campanile. Steady in both checks: Cordoba and Paris at the bottom of the ranking.

My own look:
- Paris: by far the biggest step. Both towers, spire, river, quay with goods. I do not share rank 13.
- Cordoba: nicer square, but the mosque is now only a tower behind a blank house wall. That large white wall in the middle is the weak spot.
- Baghdad, Carthage, Hormuz: livelier; Carthage's square is still wide.

## 2. Plainly wrong in the five changed towns (faults.webp)

1. **Paris, red boat bottom right of the start view:** lies partly in the quay. The paving covers its near side, two people stand against or in its hull. Move it a boat's width into the water.
2. **Heaps of goods, Hormuz and Carthage:** one shadow for the whole heap, lying behind it as a loose patch; single pots stand without a shadow of their own, so they seem to hover. Give each piece its shadow, or put the patch under the heap.
3. **Heaps, Hormuz:** only the tops and rims have an ink line. White bales have no line down their sides and dissolve into the sand. Paris' baskets do have lines and read well.
4. **Cordoba, small:** a green grass strip against the house behind the well, with a hard edge to the paving.

Nothing seen in the air, in walls or half in the ground in Baghdad. I looked at the start views and at Carthage market, Hormuz pier, town and harbour, not at every street.

## 3. Ground at Eshmun, Carthage: solved

Jump to the camera where the map already stands, 6 times, 4 s wait, tiles before and after a forced redraw (`ground40.cjs`):

| | tiles | missing | jumps with a hole |
|---|---|---|---|
| Chrome | 29, 29 after redraw | 0 | **0 of 6** |
| Brave | 29, 29 after redraw | 0 | **0 of 6** |

## 4. Flights, shaders cold, 3 each

| | longest stop Chrome | longest stop Brave | town stands | people in |
|---|---|---|---|---|
| Paris | 52 ms | 56 ms | 4.2 s before landing | 3.1 s before |
| Cordoba | 50 ms | 50 ms | 4.3 s before | 3.3 s before |
| Carthage | 54 ms | 51 ms | 4.2 s before | 3.0 s before |

Landing after 7.0 s everywhere. 9 of 18 flights had no stop of 50 ms or more, no stop after landing, no messages in the console. The first Chrome flight to Paris ran while the Mac was busier (51% idle, others 61 to 80%).
