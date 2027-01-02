# Historic cities, review round 1

Preview of `claude/project-thread-xd74nq` at `8a672ad9c`, 23 December 2026, 1920 x 1080, Apple M3 Pro, real GPU (ANGLE Metal), headless.
"Chrome" is Playwright's Chromium: Google Chrome is not installed on this Mac. Brave is the installed app.

Frame times in milliseconds, median / worst: last 3 seconds of the flight, and 3 seconds standing still.
Brave is held to 60 frames a second (16.7 ms); Chromium ran up to 120. One run each, with two other preview servers running.

| city | Chromium flight | Chromium still | Brave flight | Brave still | what looks wrong |
|---|---|---|---|---|---|
| venice | 15.8 / 25.5 | 8.2 / 10.3 | 16.7 / 16.8 | 16.7 / 16.8 | Left quay edge is a jagged saw-tooth. Rialto piers are bare brown slabs without ink lines. Sails stand up between the roofs behind San Marco; check those ships are in the lagoon. One large umbrella pine in front, though the brief says hardly any trees. |
| hormuz | 15.9 / 33.4 | 8.1 / 10.3 | 16.7 / 16.8 | 16.7 / 16.8 | Umbrella pines on the shore; the brief allows a few date palms only. The customs arcade stands with one corner over the waterline. Pale empty band between the last houses and the hills, with grey sea-like haze behind the town. Ships sit well in the water. |
| florence | 23.1 / 58.4 | 8.3 / 10.4 | 16.7 / 66.7 | 16.7 / 16.8 | Slowest flight. The cathedral, Palazzo Vecchio tower and lantern run into the button bar: tilt up a little. A tower on the near bank hides half of Ponte Vecchio. Ponte Vecchio's shops are a row of equal little sheds. Two roofs end in tall spikes (bottom right). A boat is half hidden behind the near houses. |
| paris | 16.7 / 49.9 | 8.2 / 10.2 | 16.7 / 33.4 | 16.7 / 16.8 | BROKEN VIEW: the camera ends inside a chimney and a roof. The city is fine: see paris-alt.webp (same centre, zoom 18.3, pitch 74). In that view some big roofs twist or gape (left bank), and Notre-Dame shows no rose window or fleche. |
| constantinople | 16.3 / 33.4 | 8.2 / 10.3 | 16.7 / 16.8 | 16.7 / 16.8 | The street gate is walled up: the arch is drawn on a solid wall, so the street stops there. Justinian on his column is a few brown blocks. The Hippodrome cannot be recognised from here. Pavement edges wobble. Umbrella pines in the street gardens. |
| cordoba | 16.6 / 29.6 | 8.1 / 10.8 | 16.7 / 33.3 | 16.7 / 16.8 | One roof shoots up into a tall spike with a white gash (right of centre), and several roofs have white cracks along the ridge. River looks broken up into islands. Far bank is packed with identical houses. No palms or orange trees, all umbrella pines. |
| alexandria | 8.3 / 24.9 | 8.2 / 10.9 | 16.7 / 16.8 | 16.7 / 16.8 | The Pharos is so faded that it nearly disappears, and it is the city's main landmark. Ships along the quay are cut off by the houses, so only sails and stern posts show. Street colonnade columns read as thin bare strips. Umbrella pines instead of palms. |
| cairo | 8.4 / 25.1 | 8.2 / 10.8 | 16.7 / 16.8 | 16.7 / 16.8 | The mosque in the foreground is a large blank white roof, with nothing drawn in its courtyard. The Citadel is almost invisible in the haze. Wind catchers are single tilted boards. Umbrella pines instead of palms. One ground height is 67 m off (lot P17, cut to 60 by the guard). |
| carthage | 8.4 / 33.3 | 8.2 / 13.8 | 16.7 / 33.4 | 16.7 / 16.8 | The town ends in a straight line on the right with bare sand behind it. The camera looks away from Byrsa hill, so the temple and its stair are not in view. The harbour sheds stand on thin legs. No sky. Umbrella pines everywhere. |
| baghdad | 8.4 / 41.6 | 8.3 / 10.6 | 16.7 / 33.3 | 16.7 / 16.8 | The round wall stops short on both sides of the gate: open gaps where one looks straight into the city. The gate dome is much larger than the palace dome with the green top, which is tiny and faded. No date palms or canals, only umbrella pines. |
| babylon | 8.4 / 33.4 | 8.1 / 11.9 | 16.7 / 33.3 | 16.7 / 16.8 | The river bank is lined with umbrella pines; it needs date palms and tamarisk. The bridge is a plain red-brown plank with stepped blocks. The Ishtar Gate is not in view. The two lowest tower stages are far taller than the rest. |
| isfahan | 16.6 / 42 | 8.3 / 10.7 | 16.7 / 33.4 | 16.7 / 16.8 | A blank box fills the bottom centre (back of the bazaar gate). The square is empty sand without water channels. The Shah Mosque is small and far away. Umbrella pines instead of planes and poplars. Lotfollah's dome is good. |
| rome | 16.6 / 33.3 | 8.2 / 11 | 16.7 / 33.3 | 16.7 / 16.8 | Looks right; used as the yardstick. The top of the Colosseum runs behind the button bar. |

## In every city

- **Trees:** nearly every tree is Rome's umbrella pine, with a few cypresses. Date palms are missing from all the cities that need them. This is the biggest single thing that makes them look like Rome.
- **Haze:** the farthest houses fade into a pale empty band under the hills, and landmarks inside that band almost disappear (Pharos, Citadel, Baghdad's palace).
- **Roof spikes:** irregular plots with a pitched roof can shoot up into a spike or crack at the ridge (Cordoba, Florence, Paris).

## Checked and fine

- No flicker standing still: two shots 0.4 s apart are identical in every city. That also means water and ships do not move.
- Chromium and Brave draw the same picture (at most 0.1 % of pixels differ clearly; Rome 1.2 %).
- No floating houses seen from these viewpoints. Only the arrival view of each city was checked.

## Messages in the console

- Paris: `map-chart/peaks/5/16/10.pbf` does not exist, so the preview server answers with a web page and MapLibre reports "Unimplemented type: 4". Harmless here; check that production answers 404.
- Bad ground heights caught by the guard: Florence (63.5 m), Constantinople (61.2 m), Cairo (67.1 m); one impossible height dropped in Cordoba and in Florence.
- My test script hung twice after moving the Paris camera. Three later tries (two in Paris, one in Venice) were fine, so I could not reproduce it.
