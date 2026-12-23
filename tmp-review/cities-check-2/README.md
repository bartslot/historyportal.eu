# Cities check 2: build `2e3589e8f` on a real graphics chip

23 December 2026, M3 Pro, Chromium and Brave, 1672 x 941, headless, no sound. Pages: `/cities.html?lookTest=street`.
Each `<city>.webp`: start view, approved reference, street from close by, roofs from higher up.

| Check | Result |
|---|---|
| Flights end in the right place | PASS, 30 of 30 (20 buttons, 10 lesson flights) |
| Flights land right the first time | FAIL, 13 of 30 land wrong and swing right about 0.5 s later |
| No black roofs | **FAIL**, new in this build, 7 cities, cause proven |
| Long hitch at Constantinople (was 420-493 ms) | PASS, now 91 ms at most |
| Rome no slower than the build before | FAIL, first flight about 16 % slower in Chromium, about 11 % in Brave |
| Rome within 45 calls / 450k triangles | FAIL, 60 calls / 1.18M triangles |

## 1. Black roofs (fix first)

Far flat roofs turn solid black as soon as you look down or zoom out: Isfahan, Hormuz, Carthage, Baghdad, Alexandria, Cairo, Babylon.
Rome has none in the same test. The start views hide it, because there you see those roofs edge-on. Picture: `black-roofs-before-after.webp`.

Cause: `resources/js/timemap/city/wash-look.js` line 97, `float ang = atan(N.z, N.x);`. On a flat roof the normal points straight up, so this is
`atan(0, 0)`, which GLSL leaves undefined. On this Mac it spoils the colour and the roof goes black. A software renderer can return 0 there, so a cloud
check can miss it.

Fix, tested in both browsers by changing the line only inside the test browser (the build itself is untouched):
`float ang = atan(N.z, N.x + 1e-5);`

Pure black pixels, zoomed out 1.5 steps and looking down (121 is the text of the page itself):

| City | Before | After |
|---|---|---|
| Isfahan | 51,691 | 121 |
| Carthage | 30,730 | 121 |
| Hormuz | 28,564 | 121 |
| Alexandria | 17,903 | 121 |
| Baghdad | 13,227 | 121 |
| Cairo | 10,128 | 121 |
| Babylon | 2,064 | 121 |
| Rome | 121 | 121 |

Isfahan and Hormuz were counted in both browsers with the same numbers; the others in one browser each. The line is not in `2ba28c5d2`, and it is still in
`xd74nq` `28baf4a80`.

## 2. Other faults seen (`faults.webp`, left to right, top to bottom)

1. Baghdad: a strip of water runs across the bridge deck by the far bank.
2. Hormuz: building shadows on the sand are hard grey rectangles; the pier has a grey slab at its foot.
3. Cordoba: the orange on top of the long wall by the mosque stops halfway.
4. Isfahan: the canals round the square have no water from close by; they are blue in the start view.
5. Venice: the roof terrace seems to float on two thin lines. Small teal slivers remain on the quay edge.
6. Cairo: wind catchers are plain brown wedges, bay windows plain brown boxes.
7. Carthage: one loose far house stands on the naval island, among the ship sheds.

Numbers 8 and 9 (Paris, Florence bridges) are there for comparison; no fault.
Roof tiles: in Rome one roof slope goes to tiles twice as large in one step while its neighbour keeps the small ones (`rome-tile-jump.webp`, bottom middle).
`roof-look.js` picks one size per slope and changes it at once. The whole picture does not jump. No moire seen in the still pictures.
Console: ground height warnings remain in Constantinople, Cordoba, Cairo (lot P17) and Florence.

## 3. Speed

Rome, three runs, average frames per second:

| | Build before, first / repeat | This build, first / repeat | Longest hitch, first flight |
|---|---|---|---|
| Chromium | 72 / 88 | 60.5 / 80 | 93-109 ms (was 74-87) |
| Brave | 54 / 60 | 48 / 57 | 75-83 ms (was 74-78) |

Four cities, one run each:

| City | Chromium first / repeat | Worst hitch | Brave first / repeat | Worst hitch | Calls / k triangles, with people | Without |
|---|---|---|---|---|---|---|
| Rome | 65 / 78 | 93 ms at z17.3 | 47 / 57 | 82 ms at z16.3 | 60 / 1177 | 47 / 487 |
| Constantinople | 86 / 100 | 91 ms at z14.7 | 54 / 60 | 75 ms at z14.2 | 43 / 749 | 30 / 367 |
| Paris | 69 / 85 | 73 ms at z17.8 | 51 / 59 | 66 ms at z15.4 | 45 / 1713 | 38 / 1388 |
| Venice | 80 / 100 | 115 ms at z15.6 | 52 / 60 | 80 ms at z15.1 | 47 / 1244 | 34 / 692 |

Standing still in Chromium: 8.8 ms a frame in Rome with people, 8.5 without; Paris 11.2 / 11.0; Venice and Constantinople 8.3 either way.
Brave holds 60 everywhere. Both browsers cap the frame rate, so the real cost of the people can be hidden here. A slow school laptop is not tested.

## 4. Flights

Examples of the swing on landing: Isfahan lands at zoom 15.9 / tilt 8.6 and then goes to 18.6 / 79.5; Florence 67.8 to 77.5 tilt; Baghdad 73.4 to 78.5.
The landing check in `map-landmarks.js` corrects it afterwards. Better: have the ground height of the target before the flight starts.

## 5. Astra, blind (start view above its reference, not told what changed)

| City | Pavement | Roofs | Walls | Line | Wash | Skyline | Overall |
|---|---|---|---|---|---|---|---|
| Constantinople | 7 | 6 | 7 | 6 | 7 | 7 | 6.5 |
| Alexandria | 7 | 6 | 7 | 6 | 7 | 7 | 6.5 |
| Cordoba | 6 | 6 | 7 | 6 | 6 | 7 | 6.2 |
| Rome | 6 | 6 | 7 | 5 | 6 | 7 | 6 |
| Venice | 6 | 7 | 6 | 6 | 6 | 7 | 6 |
| Paris | 5 | 7 | 6 | 6 | 6 | 6 | 6 |
| Cairo | 6 | 6 | 7 | 6 | 5 | 7 | 6 |
| Carthage | 6 | 6 | 7 | 7 | 7 | 8 | 6 |
| Baghdad | 6 | 6 | 7 | 7 | 7 | 6 | 6 |
| Babylon | 6 | 6 | 7 | 7 | 6 | 8 | 6 |
| Isfahan | 6 | 6 | 7 | 5 | 7 | 7 | 6 |
| Florence | 6 | 6 | 7 | 5 | 7 | 8 | 6 |
| Hormuz | 5 | 5 | 6 | 4 | 7 | 7 | 5 |

The first four were asked one city at a time, the other nine three at a time, so small differences between them mean little.
Astra still sees a 3D model program in all 13. The same reasons return: the same roof, window and tile repeated; ruler-straight clean edges; one line weight
everywhere; people and trees evenly spaced.

What would raise the score most, over all cities:

1. Break the repetition: roof heights and pitches, tile rows, windows, parapets, courtyards. In nearly every city's list, usually first.
2. Pen lines that vary: heavy and uneven in front, thin or missing far off (Rome, Hormuz, Isfahan, Florence).
3. Street ground: stains, ruts, worn and broken edges (Paris, Hormuz, Carthage, Baghdad, Babylon).
4. People and trees in groups, with different poses and sizes.
5. Walls with stains and uneven wash; softer colour far away.

Per city: Hormuz first needs different boats, now one hull and sail repeated. Alexandria's stoa roofs all have one angle. Baghdad's palms stand at one distance.
Isfahan's trees along the canals repeat,
and its blue mosque is pale and almost without ink, while in the reference it is the strongest colour in the picture.

Not taken over from Astra: "Justinian's Column appears clearly in the lower reference" (it is in both), the pole in Isfahan's square as an error (it is the
tall mast from Chardin's description, see `scripts/city/cities/isfahan.py`), and the general remarks about streets that are too straight in Alexandria and Constantinople, which were straight.

## 6. Missing in Rome: the Circus Maximus (Bart, 23 December)

It was never built. The detailed plan stops at the street west of the Temple of Claudius, about 200 m short of the Circus, and the far town
puts loose generic houses on its site. `rome-circus-maximus-missing.webp` shows where it belongs: a stadium about 600 m long in the valley south-west of the
Palatine (outline drawn by hand from its known position, not a survey). The plan in `tmp-review/rome-plan/` has it in milestone 2.
The Forum, the Palatine palaces and the Capitoline temple are missing from the plan too; generic houses stand there as well.

In Rome's start view the Circus lies to the left, low and behind the big house in front, so even once built it would hardly show there. It needs its own view.

## 7. Is Rome's historical plan correct? (Bart, 23 December)

The plan shows Rome around 210. The part that is built is well founded; the rest of the city is not Rome yet.

Positions against OpenStreetMap's outlines of the ruins (centre to centre):

| Building | Off by |
|---|---|
| Arch of Titus | 3 m |
| Base of the Colossus | 5 m |
| Sette Sale | 6 m |
| Temple of Venus and Roma | 9 m |
| Colosseum | 9 m |
| Ludus Magnus | 21 m (only part of it is dug out, so its centre today is not the centre of the whole building) |

- Streets inside the plan: 17.1 km traced from Lanciani's Forma Urbis (6.6 km of it on paving he drew), 3.2 km (16 %) added by us. The start view's street
  is one of those on old paving, under today's Via di San Giovanni in Laterano.
- Houses, plots and trees: all invented by rule. The plan says so itself.
- Correctly left out for 210: Arch of Constantine, Basilica of Maxentius, Aurelian Walls. The Baths of Caracalla stand half built.
- Wrong: the statue of the Colossus is missing. Only its 3 m base is drawn; `statue_height_m: 31` is in `rome_lanciani_trace.py` line 212 but no code reads
  it. The statue was restored after Commodus and last mentioned in 354 (https://wikipedia.com/wiki/Colossus_of_Nero).
- Wrong: beyond the plan the town is made up. Circus Maximus, Forum, Palatine palaces and Capitoline are missing, and there is open green between the houses
  down to the Tiber where the crowded middle of the city was.
- Uncertain: Baths of Titus, whose outline follows Palladio's drawing; Lanciani's map is from 1893-1901, so later digs are not in it.
- Building shapes, heights and the insides of the plots were not checked one by one. The other twelve cities were not checked for this.

## 8. Paris: the bridge of houses (Bart, 23 December: "that bridge looks awful, maybe we need Tripo3D")

`paris-grand-pont.webp`: the bridge from four sides in `2e3589e8f`. The arches and the shape of the whole are fine; the houses are the problem.
`bridge()` in `scripts/city/cities/paris.py` (line 90) puts one house in a row on both sides: always 5 m wide, 8.6 m high, the same gable and the same
windows. No timber frame, no chimneys, no shops on the street side, and a roof colour (`#b87763`) that no other house in the start view has, so from the start view it
reads as a dark red comb. The town's own houses beside it have all of this already.

Advice: build the bridge's houses with the town's own house rules, with differing widths, heights, roof turns and some gaps, plus frames, chimneys and the
town's roof colours. No generated model for this one: it would be one mesh with its own surface, while our pen lines, roof tiles and washes are drawn from
the parts of a building. A generated model suits single shapes that rules cannot make, such as the statue of the Colossus in Rome. The map can already load
glb files (`ships.js`, `kit.js`).

Check first: whether the bridge of 1380 was stone or timber. Sources disagree: rebuilt in stone after the flood of 1296
(https://www.cometoparis.com/fre/decouvrir-paris/petites-histoires/ponts-de-paris-s1066) or replaced by a wooden one
(https://en.wikipedia.org/wiki/Pont_Notre-Dame). Also: the Pont Saint-Michel already stands full of houses in our plan, while our own source says it was
finished in 1387.
