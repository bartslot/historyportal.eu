# Round 4

Preview at `c8e196b66`, headless Brave, 1920x1080, muted, one page at a time. Times in ms. Pan: about 40 m sideways in 5 s. Zoom: from z14 to the start view in 6 s. Still frames ran for at least 7 s before each picture. From Cordoba on, up to two Astra reviews ran in the background while measuring.

| City | Astra | Pan median / worst | Zoom median / worst | Zoom frames over 34 ms | Triangles | Console |
|---|---|---|---|---|---|---|
| Venice | 6 | 16.7 / 16.8 | 16.7 / 50.1 | 8 of 317 | 936,754 | none |
| Florence | 6 | 16.7 / 33.3 | 16.7 / 83.4 | 30 of 231 | 739,839 | warning: [dem-sampler] 1 impossible heights dropped in tile 12/2175/1493 (and any more below); warning: [city] far roof: walls 1.0 m + 63.5 m under the ground cut to 1.0 + 60.0 (a bad ground height; more may follow unlogged) |
| Paris | 6 | 16.7 / 33.4 | 16.7 / 83.3 | 21 of 254 | 1,462,725 | error: Error |
| Hormuz | 6 | 16.7 / 33.3 | 16.7 / 50.1 | 6 of 310 | 214,008 | none |
| Constantinople | 6 | 16.7 / 33.4 | 16.7 / 50 | 7 of 315 | 357,164 | warning: [city] far roof: walls 0.2 m + 61.2 m under the ground cut to 0.2 + 60.0 (a bad ground height; more may follow unlogged) |
| Cordoba | 6 | 16.7 / 33.3 | 16.7 / 66.7 | 18 of 247 | 396,246 | warning: [dem-sampler] 1 impossible heights dropped in tile 11/996/790 (and any more below) |
| Alexandria | 6 | 16.7 / 16.8 | 16.7 / 50 | 4 of 321 | 231,000 | none |
| Cairo | 6 | 16.7 / 33.4 | 16.7 / 50.1 | 10 of 287 | 628,603 | warning: [city] lot P17: walls 0.0 m + 67.1 m under the ground cut to 0.0 + 60.0 (a bad ground height; more may follow unlogged) |
| Carthage | 6 | 16.7 / 16.8 | 16.7 / 100 | 16 of 270 | 334,805 | none |
| Baghdad | 6 | 16.7 / 16.8 | 16.7 / 83.3 | 8 of 300 | 428,068 | FAILED http://localhost:5201/map-chart/peaks/5/19/12.pbf?v=b3b668582d net::ERR_ABORTED |
| Babylon | 7 | 16.7 / 16.8 | 16.7 / 50.1 | 3 of 322 | 642,614 | none |
| Isfahan | 7 | 16.7 / 33.3 | 16.7 / 83.5 | 21 of 246 | 523,872 | none |

## Bugs seen by eye, worst first

1. **Venice: the gondolas have no floor.** Sea water shows through the middle of the boats (start view and San Marco).
2. **Isfahan: the canals run dry in places.** On both sides of the square the water sinks under the sand for part of each canal section, between its ink lines.
3. **Florence: the Ponte Vecchio deck is blank white**, with no paving, and joins the paved streets with a hard edge at both ends.
4. **Paris: a round tower stands across the end of rue Saint-Denis**, so the street runs into a blank wall. The wall beside it has one thick loose vertical line.
5. **Córdoba: straight stripes instead of tiles.** On some roof slopes (large roof lower left, right edge, the roof right of centre) the tile courses are missing and only long lines are left.
6. **Street edge lines stop in the open.** Paris (a dark wedge in the foreground), Cairo, Carthage, Baghdad and Byrsa: the kerb line ends mid-street or draws an empty box on the sand.
7. **Shadows without a tree.** Paris Petit-Pont (large oval on the left bank) and Florence (one lies across the river).
8. **Cairo: a roof awning goes through a wind catcher** (lower left).
9. **Baghdad: a dot pattern on the shaded wall** at lower left where hatching should be.
10. **Venice: the left half of the Rialto stands on the quay**, not in the water. The Molo edge at San Marco is saw-toothed.
11. **Alexandria: the big tree touches the portico roof**, and a pale band crosses the sea behind the Pharos.
12. **Carthage: the causeway stops in the water before the island**, and green hills stand on the sea horizon with a hard edge.
13. **Isfahan: the start view is half filled by the blank back of the north gate.** The `square` view is much stronger.
14. **Rome** (seen in the one-page check): one roof left of the street has an untiled strip. The Colosseum is not in its start view.
15. **Far map:** Baghdad's sign hides Babylon's.

No floating houses, no holes through roofs and no ships on land in these views. A still camera turned by 0.02 degrees showed no flicker; flicker during a flight was not checked.

## Three towns in one page, at `aec2d2122`

Paris, Venice, Rome, then Paris again: Venice and Rome keep round barrel tiles, Paris keeps flat ones (`paris-venice-rome-one-page.webp`).
