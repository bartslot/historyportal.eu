# Check 60: detail in drifts

Build `a71c8b0bc` against `c927e120e`. "Before" is the same build with the old lines of the three files put back in the browser. Mac GPU, headless Chromium, muted, 1672 x 941, a fresh page for each town.

## Start views

| Town | Pixels changed | Verdict |
|---|---|---|
| Cordoba | 5.1 % | clearly better: the square has quiet ground in front and drifts of pebbles further back |
| Isfahan | 2.3 % | better: the palace wall is calmer and its stain shows |
| Babylon | 5.1 % | better on the left; the upper right wall is now bare over a wide stretch |
| Hormuz | 1.2 % | slightly better: the beach is no longer evenly dotted |
| Florence, Alexandria | 1.2 % | slightly calmer |
| Baghdad | 1.6 % | no change to the eye |
| Constantinople, Carthage, Cairo, Paris, Venice, Rome | 0.05 to 0.9 % | no change to the eye |

None is worse as a whole. Trees are there in all 26 pictures. Messages are the same before and now (Cairo's lot P17, "far roof" in Constantinople and Florence).

**Too bare?** Babylon's upper right wall is the only one I would change: from the corner to the picture's edge there is hardly a joint. Cairo's tall minaret has a nearly bare shaft, but it had that before too, and it now has a few courses at the top. Isfahan's palace, the Colosseum and the Pharos are fine.

**Stones cut off at a drift's edge: yes.** Clearest in Isfahan's palace and Babylon's wall: courses run on half a stone past the last upright joint and stop. Cause: `at` takes its centre from `floor(bx)`, but the upright joints lie at `fract(bx) = 0.5`, so the cell that is switched is half a stone off from the stone that is drawn (`id` does use `floor(bx + 0.5)`).

**Water:** I found no stroke that stops dead in the start views of Venice and Hormuz. The one in Venice from check 59 is gone.

## Flicker while the view slides (a quarter pixel a step, share of pixels going to and fro)

| | Before | Now |
|---|---|---|
| Cordoba, front of the square | 14.3 % | 8.8 % |
| Cordoba, turning | 9.9 % | 5.8 % |
| Isfahan, palace wall | 5.2 % | 5.1 % |
| Isfahan, turning | 6.8 % | 6.5 % |
| Cairo, minaret | 3.3 % | 3.3 % |

Cordoba's square is much calmer, but 8.8 % is still the highest of these.

## Slow zoom towards Isfahan's palace (80 steps, 1.45 zoom levels)

The drifts stay where they are; no drift switches on or off. But **all upright joints vanish within about four steps**, sweeping down the wall, leave only level lines, and come back about ten steps later at half the size. The old code did the same, over more of the wall. It is a sudden change of the kind Bart complained about.

Cause, in `pkAshlar`: towards the end of a level (`lf` near 1) the upright joints have faded out, and at the start of the next level (`lf` = 0) they stand there in full at twice the size. Nothing fades them in between.

## A try-out that solves both

`pkAshlar-tryout.glsl` replaces the function. I only ran it in the browser; no source was changed. It draws the courses at this size and at twice the size and melts one into the other, and it decides per drawn stone, with a joint shown if either neighbour is in a drift.

- Zoom: the sweep is gone in the same frames; the stones melt from one size into the next.
- Edges: the courses now end at an upright joint nearly everywhere.
- Flicker: Isfahan 5.1 %, Cairo 3.5 %, Cordoba 8.8 %, about the same as now.
- Frame time against `a71c8b0bc`: Cordoba 12.5 and 12.3 ms, Isfahan 13.1 and 13.0 ms.
- Looked at: Isfahan (zoom and start view) and Babylon. Not looked at closely: the other towns, red brick walls.

## Frame time, start views, in turn

| | Median before, now | Slowest 5 % before, now |
|---|---|---|
| Cordoba | 11.6, 11.8 ms | 13.4, 13.4 ms |
| Isfahan | 12.8, 12.8 ms | 14.9, 14.9 ms |

## Astra (ChatGPT): what most looks computer-made

Each new start view alone, asked twice in separate chats. "Twice" means that both answers named it.

**Cordoba**
1. Long wall with arches, left (twice): arches, merlons and tiles at machine-even spacing. Vary the widths and gaps, break edges, simplify in the distance, let something stand in front.
2. Paving of the square, centre right (twice): marks still spread evenly. Larger bare patches; marks only on walked routes, at stalls and at walls.
3. Market stalls, lower centre (once): pasted, repeated, weak contact shadows. Different shapes, people half behind goods.
4. Orange trees, lower right (once): round blobs with evenly placed dots. Lopsided leaf masses, broken edges, fruit in a few places.

**Isfahan**
1. Row of trees, right (twice; first both times): same crown, trunk, gap and shadow. Vary shape, size and spacing, leave gaps, let branches overlap.
2. Blue mosque, upper centre (once): tile pattern too symmetrical. Broken motifs, loose groups of tiles.
3. Striped tents, lower corners (once): stripes and hems too regular. Uneven stripes, sagging cloth, crooked poles.
4. Palace front, upper right (once): brick and arches on an exact grid.
5. Canal, right (once): banks too straight. Uneven stones, a changing width, partly hidden by trees.

**Cairo**
1. Market stalls, lower centre (twice): same stall, evenly spaced. Different sizes, tilted awnings, overlap, clear shadows.
2. Large plain building, lower right (twice): stamped windows, too clean perspective. Vary openings and shutters, something in front of the cut-off edge.
3. Mosque and minarets, upper centre (twice): windows and bands too regular. Uneven courses, a few darker openings, changing pen pressure.

**Rome**
1. Roofs, lower left (twice): same tile, spacing and shade. Vary size and overlap, broken edges, a few missing tiles.
2. Paving of the street, centre (twice): stones of one size, drawn everywhere. Group them, break outlines, far less in the distance.
3. Colosseum, upper right (twice): identical arches on a perfect curve. Vary widths and darkness, break the outline, soften.

**Paris**
1. Roofs, lower centre left (twice; first both times): tile rows with one spacing and angle over large planes. Vary tiles and gaps, darken only some overlaps.
2. Trees, right (twice): the same round crown. Uneven clumps, visible branches, softer edges.
3. Street, centre (once): stones equally clear everywhere. Drop most, keep a few clusters.
4. Notre-Dame, upper centre (once): stamped symmetry. Small differences between the towers, uneven window outlines.

**Constantinople**
1. Roofs, lower left (twice; first both times): same tile in locked rows. Vary sizes, break rows, missing tiles.
2. Long roofs, right (once): one texture stamped over several planes. Treat each roof apart: repairs, stains, bent ridges.
3. Colonnade, left (once): columns and shadows too even.
4. Large church, upper centre (once; Astra called it a mosque): too clean and symmetrical.
5. Domes, far right (once): perfect half spheres. Slightly lopsided, uneven panels.

What comes back over towns: **roof tiles in even rows** (Rome, Paris, Constantinople, both times), **rows of the same tree** (Isfahan, Paris, both times), **the same stall at even distances** (Cairo both times, Cordoba once), **paving drawn equally everywhere** (Cordoba and Rome both times, Paris once). I would take the roofs first: they fill most of three start views. Astra exaggerates now and then; the stalls in Cordoba, for one, are not all alike.

## Not tested

Other views of the towns, Brave, red brick walls while zooming, the motion by eye.
