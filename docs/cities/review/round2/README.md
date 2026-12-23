# Historic cities, review round 2

`claude/project-thread-xd74nq` at `273d7c372`, 23 December 2026, Brave, 1920 x 1080, Apple M3 Pro, headless with real GPU.
Frame times in ms, median / worst; flight = its last 3 seconds. Triangles from `window.__cityStats`. Cities are listed worst first.

| city | flight | still | triangles | what still looks wrong |
|---|---|---|---|---|
| paris | 16.7 / 16.8 | 16.7 / 16.8 | 815,318 | Good view now, best bridge of all. Notre-Dame's towers are cut off by the top edge. The near house on the right fills a quarter of the picture. |
| florence | 16.7 / 49.9 | 16.7 / 16.8 | 965,611 | The dome and both big towers are cut off at the top. A tower on the near bank still hides Ponte Vecchio's right row of shops. |
| hormuz | 16.7 / 16.8 | 16.7 / 16.8 | 251,628 | The minaret runs out of the picture; the mosque has left the view on the left. The nearest dhow is cut off by the bottom edge. One corner of the customs arcade still overhangs the shore. |
| baghdad | 16.7 / 16.8 | 16.7 / 16.8 | 415,472 | Wall closed, palms in: good. The gate's huge dome hides the green palace dome, which only peeps out on the left. The gate dome is cut by the button bar. |
| babylon | 16.7 / 16.8 | 16.7 / 16.8 | 546,935 | Palms good. The blue shrine is cut by the bar. The bridge deck is a flat orange plank. Ishtar Gate still not in view. |
| cairo | 16.7 / 33.5 | 16.7 / 16.8 | 618,248 | The tall minaret's top is cut off. The Citadel is there but faint. No palms in view near the camera. |
| venice | 16.7 / 16.8 | 16.7 / 16.8 | 1,068,188 | The left quay is still a jagged zigzag of straight edges, with a square bite out of it. Rialto's piers are still bare brown slabs. The campanile is cut off. The front gondola runs out of the picture. |
| isfahan | 16.7 / 16.8 | 16.7 / 16.8 | 414,537 | The blank box is gone. More than half of the picture is now empty sand; the water channels are missing. |
| constantinople | 16.7 / 16.8 | 16.7 / 16.8 | 317,610 | Gate open, slabs good. Justinian is still a few brown blocks. The Hippodrome is not recognisable. |
| alexandria | 16.7 / 33.3 | 16.7 / 16.8 | 209,571 | Pharos readable now, but its top sits behind the bar. Ships along the quay are still cut off by the houses. |
| cordoba | 16.7 / 33.2 | 16.7 / 16.8 | 379,284 | Spike gone, palms and orange trees in. White cracks along several ridges remain. The river still looks broken into islands. |
| carthage | 16.7 / 33.4 | 16.7 / 16.8 | 358,225 | Green edge on the right helps. No sky and no Byrsa hill in view, so the town reads as a pattern. |

Chromium: Florence 16.7 / 58.4 in flight, 8.2 / 12.3 still; Venice 16.4 / 28 in flight, 8.2 / 10.3 still.

## In general, worst first

1. **The start views are too tight.** At 1920 x 1080 every view arrives 0.58 zoom closer than in round 1 (`viewZoom`), so the tops of the main monuments fall off or behind the button bar in Paris, Florence, Hormuz, Baghdad, Babylon, Cairo and Venice. About 0.3 zoom back, or a few degrees more pitch, would show them.
2. **The far map shows only two signs**, Rome and Alexandria. The page opens in the year 210 and each city shows only in its own years. For one map with all the signs the preview needs a way to switch the year filter off.
3. **Around the plan the land is empty.** The walk pictures show it: north-east of Venice there are bare cream fields with ditches instead of town and lagoon, and Paris and Florence end in bare ground on one side.
4. **Water does not move** while the camera stands still (two shots 0.4 s apart are identical). The drawn waves themselves look good.
5. **Paris roofs:** seen from above, some large roofs still have white gable walls sticking out through them (paris-walk, upper middle and right).

## Fixed since round 1

Umbrella pines everywhere, the Paris camera, Baghdad's wall gaps, Constantinople's closed gate, the roof spike in Cordoba, the faded Pharos, the blank box in Isfahan. The free walk pictures of Venice, Paris and Florence hold up well from the second side.

## Horse and rider

Nothing added. On this Mac there is only a walking horse without a rider. The closest find on GitHub is `assets/landmarks/trafalgar/george_iv_equestrian.glb` (181 KB) in https://github.com/TuononenP/planet-render-360: a bare-headed rider in a robe, made by the repository's own script, licence MIT. That is not CC0 or CC BY, so it was not downloaded; its triangle count is not checked.
