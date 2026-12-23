# All cities with Rome: check of 23c39bf89 (2026-12-23)

Mac M3 Pro, headless and muted, 1672 x 941, Chromium and Brave. Each `*-sheet.webp`: start view, approved reference
(Rome: the style sample), close on the street, over the roofs.

## What to change, ranked
1. **Pavement and sidewalk** (Bart). Rome's footway is a flat fill 1 m wide; its kerb is a line (`ground-style.js`, `sidewalk`,
   `carriageway`, `kerb-joints`). Towns with `earth` or `slabs` have no footway at all. Wanted: a raised kerb with a dark broken
   contact line and a shadow, a darker damp strip along it, larger uneven stones with some joints left out, worn pale tracks,
   dirt where walls meet the ground, thresholds at doors.
   Sources, Pompeii only: kerbs over 30 cm on average (Poehler, world-archaeology.com, "Driving the streets of Pompeii"),
   about 0.5 m (Rocchio, UCLA dissertation 0dg2c4ww); sidewalks 2.5 to 4 m on average (Rocchio, 3.B.i).
   Not for Rome: crossing stones. Pompeii has about 20 times more than any other Roman city (Poehler).
   Paving of Florence, Venice, Cordoba, Paris: no good source found yet. Look it up before drawing.
2. **Roof tiles, the horizontal rows** (Bart). Near: keep the rows, let them waver, vary in weight and break. Middle: fewer,
   lighter lines, some rows merged. Far: a few pale broken strokes, not an even grid. Eave and ridge heavier than the field.
   (`wash-material.js`, the roof field: `inkSee`, `seeV`.)
3. **People in Rome.** The other 12 towns have them, Rome has no `walks.json`.
4. **Yards.** The flat grey-beige hatched ground between houses reads as unfinished, clearest in Rome.
5. **Shadows on water** end in hard straight steps (Venice left bank, Florence bridge).
6. **Venice** opens on wide empty water; the reference has shops, moored boats and an unbroken row of shops on the Rialto.
7. **Cairo** misses the wooden oriel windows and awnings that carry its reference. **Hormuz** needs roof shades, jars.
8. **Palms** have jagged, pixel-like edges (Cairo, Baghdad, Babylon).

## Bug: a flight from town to town can end on the wrong view
Preview buttons: 8 of 20 flights missed. Landmark flight as lessons use it (`lm.landmarks.flyTo`): 1 of 10 (Florence to Isfahan, Brave).
Always the same wrong values: Isfahan z15.89 pitch 8.63 (wanted 18.61 / 79.5), Florence pitch 67.8 (77.5), Baghdad 73.4 (78.5),
Rome 58.0 (77). Setting the same view again after landing gave the right view each time it was tried. Likely, not proven: the
ground height changes as the terrain comes in at arrival, and the camera is pushed out of the ground (Isfahan lies about 1,570 m up).
Suggested: in `landed`, compare with the view and set it again when it is off; `cities.html` should use the same flight.

## Measured
| Rome | old 1eba9ab6 | 23c39bf89 |
|---|---|---|
| Chromium first / repeat, fps | 59 / 67 | 67 / 80 |
| Chromium longest hitch, first flight | 151-175 ms | 78-92 ms |
| Brave first / repeat, fps | 48 / 56 | 53 / 59 |
| Brave longest hitch, first flight | 131-152 ms | 65, 79, 163 ms |

Rome: 44-45 calls, 436-460k triangles; first click lands on the start view; 681 tombs and 361 trees, 0 floating, 0 sunk.
Via Appia 25 calls, 80,780 triangles.

Start views of the others (calls / million triangles): Constantinople 42 / 1.1, Cordoba 52 / 1.4, Paris 51 / 2.5,
Alexandria 41 / 1.1, Cairo 52 / 1.4, Carthage 41 / 1.5, Baghdad 75 / 1.2, Babylon 58 / 1.6, Isfahan 46 / 2.0, Hormuz 36 / 1.3,
Venice 44 / 1.6, Florence 56 / 2.1. Rome's own budget is about 0.45. Brave still flew 50-58 fps on this Mac; a school laptop is
not tested. Constantinople has one hitch of 420-493 ms near z17 in both browsers.
Only the near town's sources are on the map. Warnings: bad ground heights in Constantinople, Cordoba, Cairo (lot P17), Florence.

## Astra
Overall 6/10 for Rome (pavement score cut off in the reply, roof 5, skyline 7, line 6, wash 6, street life 2); Cordoba, Paris,
Florence, Cairo, Carthage, Venice 6; Isfahan 6.5; Hormuz 5.5; Babylon's score was cut off. Via Appia 8 (was 6.5).
Constantinople, Alexandria and Baghdad got 8 in a second question, but that answer asked for a column and a lighthouse that are
already there, so do not count it.
