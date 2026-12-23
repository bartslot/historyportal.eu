# Round 5

Headless Brave, 1920x1080, muted, one page at a time. All views were shot at `6ddd54dea`; Venice, Florence, Paris and Constantinople again at `1208b931a`. Venice San Marco and Paris Petit-Pont are also from `1208b931a`; Byrsa, Rome and the far map from `6ddd54dea`. Hormuz has no extra view in its plan, only its start view.

| City | Astra round 4 | Astra round 5 | Build | Picture | Reference left, ours right |
|---|---|---|---|---|---|
| Venice | 6 | 6 | `1208b931a` | [picture](venice-brave.webp) | [side by side](side-by-side/venice.webp) |
| Florence | 6 | 6 | `1208b931a` | [picture](florence-brave.webp) | [side by side](side-by-side/florence.webp) |
| Paris | 6 | 6 | `1208b931a` | [picture](paris-brave.webp) | [side by side](side-by-side/paris.webp) |
| Constantinople | 6 | 6 | `1208b931a` | [picture](constantinople-brave.webp) | [side by side](side-by-side/constantinople.webp) |
| Hormuz | 6 | 6 | `6ddd54dea` | [picture](hormuz-brave.webp) | [side by side](side-by-side/hormuz.webp) |
| Cordoba | 6 | 7 | `6ddd54dea` | [picture](cordoba-brave.webp) | [side by side](side-by-side/cordoba.webp) |
| Alexandria | 6 | 7 | `6ddd54dea` | [picture](alexandria-brave.webp) | [side by side](side-by-side/alexandria.webp) |
| Cairo | 6 | 6 | `6ddd54dea` | [picture](cairo-brave.webp) | [side by side](side-by-side/cairo.webp) |
| Carthage | 6 | 6 | `6ddd54dea` | [picture](carthage-brave.webp) | [side by side](side-by-side/carthage.webp) |
| Baghdad | 6 | 6 | `6ddd54dea` | [picture](baghdad-brave.webp) | [side by side](side-by-side/baghdad.webp) |
| Babylon | 7 | 7 | `6ddd54dea` | [picture](babylon-brave.webp) | [side by side](side-by-side/babylon.webp) |
| Isfahan | 7 | not scored, 7 in [round 7](../round7/report.md) | `6ddd54dea` | [picture](isfahan-brave.webp) | [side by side](side-by-side/isfahan.webp) |

There are 12 side-by-sides, because there are 12 references (none for Rome). The button bar is cropped off our half.

## Bugs, worst first

1. **New. Venice San Marco: a pink house stands in the Piazzetta**, on top of the right-hand column, in front of the Doge's Palace.
2. **New at `1208b931a`. Florence: the rafters are loose.** On the tall house at the right they hang in a row well below the roof edge; under the middle gable single blocks stick out of the wall; at the bridge they poke into the neighbouring shop.
3. **Still there. Florence: the Ponte Vecchio deck has no paving.** It is light grey now instead of white, still one plain area with a hard edge at both ends.
4. **Still there. Carthage: the causeway stops in the water before the island**, and the hills have a hard edge on the sea.
5. **Still there. Alexandria: the pale band across the sea** and the tree touching the portico roof.
6. **Better. Paris: the street now ends at a gate**, but the arch is closed, with brick marks drawn over the opening.
7. **Better. Loose street lines.** Gone in Paris. Short loose strokes remain in Cairo (right-hand lane), Carthage (left of the street), Baghdad (beside the small house) and on Venice's quay, lower left.
8. **Still there. Venice: the quay edge at San Marco is saw-toothed.**
9. **Still there. Florence: a tree shadow on the river without a tree.**
10. **Still there. Baghdad: the dot pattern on the wall**, lower left.
11. **Still there. Far map: Baghdad's sign hides Babylon's.**
12. **Better. Venice: the Rialto stands almost entirely in the water**; only the left foot is on the quay.
13. **New, small. Venice: the new gondola floor sticks out under the stern** of the nearest boat.
14. **New, small. The hill trees read as grey specks**, most of all in Constantinople and Paris.

## Round 4 bugs that are gone

Gondolas without a floor, Isfahan's dry canals, Isfahan's blank gate in the start view, Córdoba's striped roofs, Paris's tower across the street, the tree shadow at Petit-Pont, Cairo's awning through the wind catcher, and Rome's start view without the Colosseum (its top edge is just cut off). Rome's untiled roof strip is out of view now, so it was not checked.

No floating houses or holes in roofs seen.

## Frame times (ms), nothing else running

Pan about 40 m in 5 s; zoom from z14 to the start view in 6 s, twice.

| City | Build | Pan median / worst | Zoom 1 | Zoom 2 | Frames over 34 ms | Round 4: worst, frames over 34 ms |
|---|---|---|---|---|---|---|
| Carthage | `6ddd54dea` | 16.7 / 33.4 | 16.7 / 116.7 | 16.7 / 100 | 14 of 270, 17 of 266 | 100, 16 of 270 |
| Florence | `1208b931a` | 16.7 / 33.3 | 16.7 / 66.8 | 16.7 / 66.8 | 39 of 220, 36 of 218 | 83.4, 30 of 231 |
| Paris | `1208b931a` | 16.7 / 33.4 | 16.7 / 83.3 | 16.7 / 100.1 | 28 of 246, 30 of 240 | 83.3, 21 of 254 |

The hitches come back on the second zoom, so they are not first-time loading.

## Astra, city by city

### Venice

Score: 6/10 — Flared chimneys, tile roofs and coloured gondolas suggest Venice, but the Rialto lacks a clear lifting span and the canal has fewer inked ripples than the reference.

Two worst visible points

1. At centre, closely spaced piles crowd the crossing beneath a continuous-looking deck. Leave a clear navigation channel, raise two opposing timber leaves over it and line both edges of each fixed ramp with roofed shop stalls.
2. Broad paved strips separate houses from the canal on both banks. Extend selected canal houses to the water, add arched unloading doors at water level and narrow the remaining quays near the bridge.

### Florence

Score: 6/10
Low terracotta roofs, ochre plaster and the ribbed dome suggest Renaissance Florence, but Ponte Vecchio barely reads as a river crossing and the façades lack the reference’s strong ink detail.

Two worst visible points

1. A tall blank wall hides the Arno right of the bridge, leaving only a turquoise wedge on the left. Lower the right riverfront block and widen the midspan gap in both shop rows to expose water on both sides.
2. Foreground houses have flat tan bases, dark rectangular windows and thin roof edges. Draw staggered sandstone joints across ground floors, frame windows with inked stone lintels and sills, and extend tiled eaves over exposed dark timber brackets.

### Paris

Score: 6/10 — Flat twin towers, timber framing and red tile roofs suggest medieval Paris, but broad house fronts and faint, sparse stonework lose much of the reference’s ink detail.

Two worst visible points

1. The five-window-wide house at lower right has a blank ground floor and one long roof. Split it into two narrow timber-framed houses of different heights, with street-facing gables, shop openings and one projecting upper floor.
2. The central Châtelet gate has a nearly blank face and a brown arch recess. Cut a passage through the wall, add a raised portcullis and outline individual arch stones and narrow arrow slits in dark ink.

### Constantinople

Score: 6/10 — The higher dome left of the Mese, paired porticoes and red tile roofs fit 565, but the civic centre is hard to read and the street lacks the reference’s fine ink detail.

Two worst visible points

1. Beyond the central arch, roofs crowd the base of a column topped by a brown crossbar. Clear space south of Hagia Sophia for the paved, colonnaded Augustaion and crown the column with Justinian on horseback.
2. Along both sides of the Mese, pale shafts merge into blank walls beneath the tiled roofs. Recess the shopfronts, open shaded walks behind the columns and outline each base, capital and shop doorway in fine dark ink.

### Hormuz

Score: 6/10 — Flat white roofs, wind catchers and lateen dhows fit Jarun, but the royal waterfront is hard to distinguish and the minaret lacks the reference’s fine ink detail.

Two worst visible points

1. At centre-right, two square towers flank a low waterfront arcade that blends into adjoining houses. Build a distinct royal enclosure here with thick pale walls, nine projecting towers around several courts and an 80–100 m east face.
2. At left, the tall minaret has a smooth peach shaft, two thin ledges and a plain blue band. Draw broken ink lines for brick courses, widen both galleries on stepped brackets and add a glazed diamond pattern to the band.

### Cordoba

Score: 7/10 — Parallel mosque gables, square minaret, arched bridge and low whitewashed houses identify caliphal Córdoba, but the bare court and uniform peach roof planes lose much of the illustration’s texture.

Two worst visible points

1. The mosque court right of the prayer hall is almost entirely bare. Scatter a few palms and broad-canopied trees inside the enclosure, leaving most ground open and avoiding formal rows.
2. Foreground house roofs have straight dark eaves and faint tile grids. Model rounded barrel-tile ends along the eaves, alternate raised covers with recessed channels, and vary terracotta washes across individual tiles.

### Alexandria

Score: 7/10 — Pale limestone houses, mixed roofs, broad avenue and stepped Pharos fit Alexandria, but smooth bands of harbour colour and barely visible palms weaken the illustrated coastal setting.

Two worst visible points

1. Across the harbour, a wide cream band separates the horizon from smooth teal water beneath the ships. Replace the band with turquoise water and add short, broken horizontal ripple strokes that thin towards the horizon.
2. Only small palm crowns peek above distant roofs on the left. Plant two tall date palms in a nearer left courtyard, with ringed trunks rising above the parapet and long, arching fronds spreading clear of the roofs.

### Cairo

Score: 6/10
Flat terraces, wind scoops and stepped minarets suggest Mamluk Cairo, but plain façades and jagged roof outlines miss the reference’s fine inkwork.

Two worst visible points

1. Beneath the large dome at centre right, Qalawun’s façade reads as a plain wall with identical dark arches. Recess tall pointed bays, add slender engaged columns and gridded windows, and run a carved inscription band above the arches.
2. On the foreground street corners, small flush brown windows dominate. Replace selected upper windows facing the market street with projecting timber mashrabiya bays. Model fine lattice fronts and sides, shallow timber caps and diagonal support brackets.

### Carthage

Score: 6/10
The circular harbour, island sheds and pale flat roofs identify Punic Carthage, but the broad sandy clearing and smooth, lightly shaded walls lose the reference’s dense streets and pen-and-wash texture.

Two worst visible points

1. The central street widens into a bare expanse several house widths across. Extend adjoining courtyard houses inward from both sides, leaving a roughly seven-metre packed-earth street with narrow side lanes.
2. Foreground house walls look smooth, with small isolated patches of exposed masonry. Break plaster away along lower corners to reveal stone uprights and rubble infill, add fine diagonal ink hatching inside recessed openings, and stipple the whitewash and ochre.

### Baghdad

Score: 6/10 — Low courtyard houses, flat parapets and domed gate fit Abbasid Baghdad, but sparse greenery, barely visible water and thin, angular linework fall short of the reference.

Two worst visible points

1. Only narrow strips of turquoise show beside the gate bridge. Widen the water-filled ditch along the outer wall, edge it with baked brick and run a canal between housing blocks on the right, with date palms clustered along both banks.
2. Shops along the approach have individual pointed doors and small awnings. On both sides just before the bridge, build short three-bay brick arcades with deep shaded openings, square piers and cloth awnings over recessed stalls.

### Babylon

Score: 7/10 — Blue-topped Etemenanki, low mud-brick courtyard houses and the Euphrates place this in Babylon, but stray roof lines and sparse palms weaken the ink-and-watercolour look.

Two worst visible points

1. Across foreground roofs, dark lines overshoot corners and hang down blank façades. Clip ink strokes at wall junctions, hide occluded edges and use short, fine hatching on shaded walls.
2. Along the near riverbank, thin palms with tiny crowns stand in a loose row. Group date palms at uneven intervals, widen crowns with long arching fronds and add low, branching tamarisk clumps between groups.

### Isfahan

Pending: the ChatGPT usage limit was reached; it resets at 08:24.
