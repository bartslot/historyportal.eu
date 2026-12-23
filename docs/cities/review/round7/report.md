# Round 7

## Update 2: build `9e0145970`

Paris, Florence, Venice, Cordoba and Constantinople were retaken on `9e0145970`; the other start views are from `63ad3459a`. Side-by-sides are remade to match. The bugs named as open in the update below are from before this build.

- **Fixed: the open gables in Paris.** No tiles behind the timber any more. No open gables in the start views of the other four either.
- **Fixed: the Ponte Vecchio joins the street**, without the beige strip. The tree with the loose shadow on the river is gone from the start view too.
- **Still open in Paris: a few chimneys stand in front of the wall** and end in mid-air below the eaves, most clearly on the house left of the gate.
- Small, Florence: a white chip sticks up at the left corner of the bridge's near end.

## Update: build `63ad3459a`

All 13 start views, the extra views and the 12 side-by-sides in this folder now show build `63ad3459a`, so Astra's scores use one version for every city. The zoom test and the older bug list further down are from `ea27c1b1d`.

- **Fixed: the outer houses stay when you look down.** Paris, Rome and Baghdad at zoom 16.5 (left) and 17.3 (right): [picture](houses-stay-paris-rome-baghdad.webp).
- **Fixed: the Rialto's deck edge** no longer runs across the shop houses. Its shadow on the water is still a thin loose strip.
- **Better: the pots** are dark now instead of bright red.
- **Paris and Florence have new cameras** and come much closer to their references: the gate with its towers, the bridge and the river in Paris; the Ponte Vecchio with the Arno on both sides in Florence. The top of the Palazzo Vecchio's tower is cut off in Florence.
- **New in Paris: red tiles show through some of the new timber gables**, most clearly on the house just left of the gate and on one near the river at the left.
- Still open in Florence: the river tree's shadow lies well away from its trunk, half on the water (the "shadow without a tree" of round 5), and the beige strip at the near end of the bridge.

Every city opens without page errors. Rome still logs one cancelled terrain request, and Paris one console line, "error: Error"; both pictures are complete.

## First pass: build `ea27c1b1d`

Build `ea27c1b1d`, headless Brave on the GPU, 1920x1080, muted, one page at a time. Start views of all 12 cities and Rome are here as `<city>-brave.webp`; `side-by-side/` has the 12 pairs, ChatGPT reference left, ours right (no reference for Rome).

## Zoom test (ms): zoom 14 to the start view in 6 s, twice

| City | Median | 95th percentile, run 1 / 2 | Worst, run 1 / 2 | Frames over 34 ms, run 1 / 2 | Before: worst (round 5) | Before: frames over 34 ms, run 1 / 2 |
|---|---|---|---|---|---|---|
| Carthage | 16.7 | 33.4 / 33.3 | 83.4 / 50.1 | 2 of 314 / 1 of 317 | 116.7 | 14 / 17 |
| Paris | 16.7 | 33.3 / 33.3 | 49.9 / 33.5 | 1 of 334 / 0 of 336 | 100.1 | 28 / 30 |
| Florence | 16.7 | 16.8 / 16.7 | 50.1 / 33.2 | 2 of 355 / 0 of 361 | 66.8 | 39 / 36 |
| Venice | 16.7 | 16.8 / 16.8 | 66.7 / 50 | 3 of 345 / 1 of 351 | not measured | not measured |

Much smoother. The few slow frames that are left all fall between zoom 14.1 and 14.3, at the very start. The start view of Carthage and Venice moved, so their paths are not exactly the same as before. Panning stays at 16.7, with one 50 ms frame in Florence.

## Bugs, worst first

1. **The outer houses vanish from zoom 17 when you look down.** Below 17 the town runs on to the edge; from 17 it stops at the detailed part and the rest is bare ground. Seen in all four cities tried: [Baghdad](houses-vanish-baghdad.webp) (zoom 16.5, 17, 17.5, 18.3), and [Carthage, Paris, Isfahan](houses-vanish-carthage-paris-isfahan.webp) (left 16.5, right 17.3). In the code, `map-landmarks.js:902` shows these houses only under zoom 17, or from 17 on when the horizon is in view; a view that looks down from 17 on has neither. The start views do see the horizon, so they are fine. This rule was not changed in this build.
2. **Venice: the edge of the Rialto's deck is drawn straight across the shop houses**, so the bridge looks see-through. Its shadow on the water is a thin loose strip.
3. **Carthage: loose lines on the big white house at the front left**: roof lines that stop halfway along the wall.
4. **Red jars without an outline** at house walls (Hormuz, Baghdad, Carthage, Cordoba, Babylon) read as loose red spots.
5. Palm leaves have rough, stepped edges close by (Babylon, Baghdad).
6. Constantinople: at the front left a cypress grows through a round tree.

## Ground check

Baghdad at zoom 13, 14.5, 16 and 17.5 and turned 120 and 240 degrees; Carthage, Paris and Isfahan at 16.5 and 17.3. No missing or wrong ground, no stripes, no floating houses. No page errors. Rome logged one cancelled request for its terrain file, but the picture is complete.

## The new cameras

Isfahan and Baghdad now come clearly closer to their references. Venice shows the Rialto well, but from the water instead of over the roofs. Hormuz has the minaret in the middle instead of on the left, and one ship instead of several. Carthage still looks at the harbour from above, without the hill and temple of the reference.

## Astra's scores

Asked on 23 December after 08:26, each city's start view against its History Lines reference. No credits were bought. The fixes are Astra's advice as given; their history is not checked against sources yet.

| City | Round 5 | Round 7 | Build | Picture |
|---|---|---|---|---|
| Florence | 6 | 7 | `9e0145970` | [side by side](side-by-side/florence.webp) |
| Paris | 6 | 7 | `9e0145970` | [side by side](side-by-side/paris.webp) |
| Baghdad | 6 | 7 | `63ad3459a` | [side by side](side-by-side/baghdad.webp) |
| Isfahan | 7 (round 4) | 7 | `63ad3459a` | [side by side](side-by-side/isfahan.webp) |
| Alexandria | 7 | 7 | `63ad3459a` | [side by side](side-by-side/alexandria.webp) |
| Babylon | 7 | 7 | `63ad3459a` | [side by side](side-by-side/babylon.webp) |
| Cordoba | 7 | 7 | `9e0145970` | [side by side](side-by-side/cordoba.webp) |
| Venice | 6 | 6 | `9e0145970` | [side by side](side-by-side/venice.webp) |
| Hormuz | 6 | 6 | `63ad3459a` | [side by side](side-by-side/hormuz.webp) |
| Carthage | 6 | 6 | `63ad3459a` | [side by side](side-by-side/carthage.webp) |
| Constantinople | 6 | 6 | `9e0145970` | [side by side](side-by-side/constantinople.webp) |
| Cairo | 6 | 6 | `63ad3459a` | [side by side](side-by-side/cairo.webp) |

### Florence

Score: 7/10 - The ribbed dome, separate campanile, bridge shops and terracotta roofs establish Renaissance Florence, but bare riverbanks and repetitive façades lack the reference’s ink-and-wash detail.

Top 3 fixes:

1. Broad sand-coloured strips separate the Arno from both bridge approaches. Replace exposed strips beside the bridge with stone paving continuous with the deck, and face the far bank with a low retaining wall of staggered sandstone blocks.
2. Foreground houses have thin roof edges and broad, smooth plaster walls. Extend tile roofs over exposed dark timber brackets, add brown sandstone courses around ground-floor arches and draw irregular ink joints that fade with distance.
3. Above centre, the dome looks smooth, with hairline ribs and a tiny gold cap. Map burnt-orange tile rows onto eight facets, thicken the white marble ribs and crown the lantern with a gilded ball and cross.

### Paris

Score: 7/10 - Flat-topped Notre-Dame towers, the house-lined crossing and dense timber houses place the scene in medieval Paris, but blank stone walls and faint ink lines lose much of the reference’s detail.

Top 3 fixes:

1. At centre, the Châtelet has broad blank walls and a dark, solid-looking arch. Recess the passage, suspend a raised iron grille inside it, and add narrow arrow slits, projecting stone corbels and sparse inked masonry joints.
2. On Notre-Dame at upper left, short diagonal strokes barely distinguish the buttresses from the nave windows. Build separate outer piers and sweep single open arches up to the high nave wall. Outline each arch in dark ink.
3. Broad continuous tile roofs dominate the lower foreground. Split long street frontages into narrower plots, turn several steep gables toward the street, stagger ridge heights and project an occasional upper floor on exposed timber brackets.

### Baghdad

Score: 7/10
Twin ramparts, domed gate, distant green dome and flat courtyard roofs establish Abbasid Baghdad, but scattered shop arches, uniform palm crowns and blurry washes weaken the illustrated street scene.

Top 3 fixes:

1. Along the broad road to the bridge, isolated shop arches and awnings leave long gaps. Generate short rows of adjoining baked-brick arches on both sides in Karkh, with recessed stalls, shared piers and cloth shades.
2. Left of the bridge, similar-sized palms form a loose row along the water. Cluster date palms at uneven intervals on the bank and inside selected foreground courtyards. Vary trunk height, lean and frond spread.
3. Blurry colour patches cover the ramparts and foreground roofs, while repeated hash marks dot house walls. Use finer paper grain, broken horizontal brick courses near corners and parapets, and tapered ink hatching under arches and at wall bases.

### Isfahan

Score: 7/10 - The sandy Maidan, flanking landmarks and tree-lined channels place the scene in Safavid Isfahan, but plain mosque surfaces, angular domes and repetitive tree crowns weaken the illustrated style.

Top 3 fixes:

1. At the far end, the Shah Mosque’s pale turquoise entrance and four minarets lack tile detail. Add cobalt patterned borders around the pointed opening, darken the recessed arch and wrap the shafts in blue bands beneath projecting balconies.
2. The blue Shah dome, cream Lotfollah dome and foreground bazaar vaults show visible facets and radial lines. Increase mesh subdivisions, suppress interior mesh edges and use fine curved ink hatching on shaded sides.
3. Along both watercourses, the trees form nearly continuous rows of similar round crowns. Keep the rows, vary crown width and height, and expose taller branching trunks beneath broad, irregular plane-tree canopies with olive washes and fine ink outlines.

### Alexandria

Score: 7/10 - Pale low-rise houses, mixed roofs and a broad avenue fit Roman Alexandria, but the Pharos fades into the harbour haze, palms barely clear the roofs and the paving overwhelms the inkwork.

Top 3 fixes:

1. Left of centre, a pale horizontal band washes out the Pharos base. Reduce waterline haze, add short turquoise ripple strokes and darken the tower’s silhouette so its square, octagonal and round stages remain distinct at distance.
2. Only small palm crowns peek above the middle roofs. Place two tall date palms in an open foreground court on the left, with ringed trunks and arching, ink-outlined fronds extending well above the parapets.
3. The foreground avenue has a dense diagonal paving grid. Align broad limestone slabs with the street, stagger the cross joints, lighten the seams and taper their contrast toward the harbour.

### Babylon

Score: 7/10 - Stepped tower with blue shrine, riverside walls and flat-roofed courtyard houses read as Babylon, but faint monument outlines, repetitive roofs and sparse palm crowns lose much of the reference’s ink detail.

Top 3 fixes:

1. Across the river, Etemenanki’s lower stages blend into the wall and its upper setbacks look faint. Draw continuous dark ink contours along each terrace lip and shrine corner, with finer broken brick courses and diagonal hatching on shaded faces.
2. Foreground houses repeat thin, ruler-straight roof rims and evenly spaced wall marks. Vary earthen parapet thickness, chip edges, expose short round beam ends on occasional roofs and step blank street fronts in small offsets along oblique lanes.
3. Along the near bank, palms form a loose row of thin trunks with small, spiky crowns. Cluster them unevenly, thicken trunks with overlapping leaf scars, widen crowns with long arching feathered fronds and add low tamarisk clumps between groups.

### Cordoba

Score: 7/10 - Parallel mosque roofs, square minaret, arched bridge and low patio houses read as caliphal Córdoba, but repetitive blocks, sparse greenery and pale, uniform roof washes weaken the illustrated look.

Top 3 fixes:

1. Across the foreground, wide slab-paved gaps separate repeated rectangular houses. Join neighbouring street walls into continuous blocks, vary patio plans from two to four wings and cut 2–3 m gravel lanes with short dead ends.
2. Foreground patios look bare, while palms and rounded crowns cluster near the minaret. Plant broad orange trees with scattered golden fruit inside larger domestic patios. Keep occasional cypresses behind house walls and leave the mosque court open.
3. Across the middle distance, clay roofs fade into pale pink grids. Vary terracotta washes by roof plane, draw dark scalloped tile ends at eaves and retain alternating light covers and shadowed channels as roof detail simplifies with distance.

### Venice

Score: 6/10 - Flared chimneys, tiled roofs and grouped Gothic windows suggest Venice around 1500, but isolated bridge huts, broad paved banks and sparse ink detail weaken the match.

Top 3 fixes:

1. On both Rialto ramps, boxy huts sit apart on thin posts. Join them into continuous shop rows along both edges, open stalls toward the walkway, add diagonal timber braces between piles and keep both lifting leaves clear.
2. Wide paved strips separate canal-facing doors from water on both banks. Extend selected building fronts to the canal, set arched unloading doors at water level and break up remaining quays with narrow lanes lined with open shops.
3. Across the foreground canal, long pale streaks and hard-edged shadow patches flatten the turquoise water. Replace streaks with clusters of short ink ripples and break building, pile and boat reflections into uneven horizontal bands of darker teal.

### Hormuz

Score: 6/10
Flat terraces, wind catchers and the round minaret fit Jarun, but the palace blends into the roofs, one dhow occupies the visible harbour and smooth washes lack the reference’s ink detail.

Top 3 fixes:

1. Behind the minaret to the right, the waterfront enclosure barely rises above neighbouring roofs. Raise the palace’s nine broad square towers above its thick walls, step adjoining houses down and keep the sea-facing gateway clear.
2. One dhow floats at far right, with no boats visible on the exposed beach beyond. Anchor several larger dhows offshore opposite the palace, lower some lateen yards and beach smaller high-prowed boats along the sand.
3. The minaret has a smooth peach shaft, blank turquoise band and two thin ledges. Draw broken brick courses around the taper, add a diamond pattern to the glazed band and hatch projecting brackets beneath both galleries.

### Carthage

Score: 6/10
The circular harbour, island and flat whitewashed roofs identify Punic Carthage, but the sparse greenery, pale shed fronts and thin, angular outlines lack the reference’s depth and ink texture.

Top 3 fixes:

1. Darken the pale, closed-looking shed fronts around the basin and island. Recess each bay behind paired Ionic columns, add a storey for storage above and slope timber slipways into the water from both shores.
2. One small tree stands against the harbour wall beyond the square. Plant olive and pomegranate trees in gaps between foreground houses, with irregular branching crowns rising above parapets.
3. On foreground houses, replace doubled roof outlines and small crosshatched wall patches with tapered ink edges, fine diagonal hatching under parapets and irregular areas of chipped plaster exposing individual stone blocks at corners and bases.

### Constantinople

Score: 6/10
Paired porticoes, terracotta roofs and ink outlines fit the reference, but Hagia Sophia’s sparse windows, the column’s tiny finial and washed-out porticoes weaken the sixth-century setting.

Top 3 fixes:

1. On Hagia Sophia at upper left, widely spaced dark slots ring the main dome. Keep the higher 562 dome, distribute 40 arched windows evenly around its base and add fine ink outlines to the narrow intervening piers.
2. Beyond the central arch, a tall pale shaft ends in a small angular finial. Replace the finial with Justinian on horseback atop a broad capital and give the shaft a stepped stone base in the Augustaion.
3. Along both sides of the Mese, pale column shafts blend into blank walls. Add outlined bases and capitals, recess shop doorways behind the columns and shade the covered walks with a light ochre wash.

### Cairo

Score: 6/10
Flat terraces, wind scoops and stepped minarets suggest Mamluk Cairo, but plain façades, sparse woodwork and hard-edged shadows miss much of the reference’s ink-and-watercolour detail.

Top 3 fixes:

1. Qalawun’s centre-right façade has two rows of isolated dark arches. Group windows inside tall recessed pointed arches, add a carved inscription band above them and cut a deep entrance passage between tomb and school.
2. Foreground houses on both sides have mostly flat brown shutters and smooth ochre bases. Add projecting timber bays on diagonal brackets to selected upper windows, draw fine latticework across their faces and ink staggered stone joints into the bases.
3. No tree crowns break the foreground roofline. Plant two date palms in an enclosed plot on the left and one broad sycamore fig in a courtyard on the right, with crowns rising above the parapets.
