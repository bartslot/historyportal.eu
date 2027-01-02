# Historic cities, one system

Rome 210 was the first town (its own chapter below). Twelve more stand on the same engine, each a short source of its own:
Alexandria 100, Babylon 570 BC, Baghdad 800, Cairo 1340, Carthage 150 BC, Constantinople 565, Cordoba 1000, Florence 1480,
Hormuz 1500, Isfahan 1650, Paris 1380 and Venice 1500. They show with `?lookTest=street`, each only on a map of its own years.

## Add a historic city

1. **Fetch the open map data** once: `python3 scripts/city/fetch_open_data.py <city> west south east north` (streets, waters and
   building outlines of today, from Overture and OpenStreetMap).
2. **Write `scripts/city/cities/<city>.py`**, starting from the one that is most like it. It says in its first lines what is certain
   and what is invented. `common.py` gives the tools:
   - `C.find('name')` places a monument on the outline it still has; `C.mark(...)` builds it from parts (`box`, `poly`, `cyl`,
     `dome`, `cone`, `arcade`, `cols`, `wall`, `bridge`, `stairs`, `iwan` ...), with helpers for a church, a court palace, a minaret,
     a temple, a portico and a city wall;
   - `C.osm_streets(...)` keeps today's streets that still lie on the old ones, `C.grid`, `C.quarters` and `C.street` lay the others;
   - `C.sea` and `C.river` are the water of its year, `C.bridges` and `C.span` cross it, `C.ships` float on it (each is moved until
     its whole length lies free of banks, bridges and other ships);
   - `C.eye(at, height, bearing, pitch, fov, name='hero')` puts the start view where a person would stand: an eye so many metres over a
     point of a street. Choose it to match the reference picture; `C.view` does the same from a map centre
   - `C.view(..., name='hero')` is the review loop's camera (its shots read `views.hero`) and where a click lands; a
     `name='start'` view, if there is one, is where a click lands instead (`street-scene.js` `startView`), `C.sign(...)` the drawn marker on the far map, `C.stands` the years the plan
     is right for.
3. **Give it people**: a list in `resources/js/timemap/city/dress.js` and `python3 scripts/city/walks.py <city>` ([cities/people.md](cities/people.md)); again after every change of the plan.
4. **Give it a style** in `resources/js/timemap/city/styles.js`: walls, roof, windows, doors, shops, courtyards, ground (`earth: true`
   where streets were not paved), the hills on its horizon, its trees, and how full the town round the plan is (`far.dense`).
5. **Build and look:** `scripts/city/make.sh <city>`, then `tmp-review/colosseum/quick.html?city=<city>&view=hero` (seconds, flat
   ground) and `cities.html?lookTest=street&city=<city>` (the real map).
6. **Check:** `python3 -m pytest scripts/city/test_no_overlap.py` (no building in another, no tree in a house, houses dry, ships
   afloat) and `npx vitest run resources/js/timemap/city/__tests__/historic-cities.test.js`. Both take every city by themselves.

The ships are existing CC BY models (`public/timemap/assets/ships/credits.json`); the map names their makers where they lie.

## The streets close by, and what each rests on

From zoom 16.3 to 17 the streets drawn by `resources/js/timemap/city/street-mesh.js` fade in over the map's own paving
(`ground-style.js`, which carries on further out). It is one merged mesh, one draw call: quads of 8 m on the houses' own
heights, and a texture of distances (to the kerb, the street's edge, a wall, a painted shadow) from which the shader draws
stones, joints, worn tracks, dirt and the shadow's edge, so every edge is crisp at any zoom. It lies 5 cm over those heights and its
depth is taken 0.3 m and 0.8 % of the way nearer the eye, as the map drapes its hills from coarser cells (`people.js` does the same, or
the paving hid the feet). Where a coarser hill still covers it, the map's own paving shows, so the two must keep
the same colours. Rome has a second sheet 0.32 m higher: the raised walks. The kerb's face is no geometry: the shader draws it
on what the eye sees of the lower sheet under the upper one's edge. People step up onto it (`stepUp`). `ground.kind` in
`styles.js` picks the paving.

| Town | Drawn as | Source | What is a guess |
|---|---|---|---|
| Rome | polygonal basalt; walks raised 0.32 m, 2.1 m wide to the wall on main streets, 1.45 m on others; carriageway 3.8 m | Pompeii only: kerbs over 30 cm on average (Poehler, world-archaeology.com, "Driving the streets of Pompeii"), about 0.5 m, walks 2.5 to 4 m on average (Rocchio, UCLA dissertation 0dg2c4ww); both as found in the check of 2026-12-23, not read again here | that Rome's were like them; ours are narrower because the traced streets have no more room. No crossing stones: mostly a Pompeii thing |
| Cordoba | trodden gravel, level | [Huerta de San Pedro](https://www.juntadeandalucia.es/cultura/tabula/bitstream/20.500.11947/8012/1/AAA_2003_039_cordobadelallave_cordoba.pdf): compacted gravel, small stones, potsherds; [Camacho Cruz and Valera Perez, Antiqvitas 32 (2020), 129-130](https://dialnet.unirioja.es/descarga/articulo/7788568.pdf): the same in the western suburbs, streets of 4.9 to 5.8 m with a covered drain | that streets inside the medina were the same; the drain is not drawn |
| Venice | brick on edge, herringbone, pale | [V. Foramitti, "La pavimentazione nella storia di Venezia"](https://www.insula.it/images/pdf/resource/quadernipdf/Q01-03.pdf): brick first, "in cortello" or flat, San Marco in herringbone in 1267; trachyte in quantity only from the 16th century | the pattern in an ordinary street; the reference picture shows pale slabs |
| Paris | small sandstone setts, level | [Ville de Paris](https://www.paris.fr/pages/le-pave-parisien-a-l-epreuve-du-temps-7511): main streets paved from 1186, sandstone of Fontainebleau; [Paris ZigZag](https://www.pariszigzag.fr/?p=259033): paved streets without footways, hollowed to a gutter down the middle | size and pattern; whether these side streets were paved; the width of the gutter and the strips the wheels wore beside it |
| Florence | plain slabs, level | [The Materials of the Town](https://www.yourwaytoflorence.com/db/brunell/material.htm): streets and squares paved in stone, no more | size, shape and pattern: **no good source yet**, so kept modest |
| Constantinople, Alexandria | large slabs in rows, level | none found for the surface | the slabs (kept from the first build) |
| Carthage | trodden earth | [Tunisie, une histoire vivante](https://tunisianhistory.com/fr/3d/punic-carthage/): a Byrsa street 7 m wide "en terre battue plutot que pavee", with steps where steep | the steps are not drawn |
| Cairo | trodden earth | `cities/reference/cairo-sources.md`: lanes of excavated Fustat often unpaved | the main street |
| Babylon, Baghdad, Hormuz, Isfahan | trodden earth | none for ordinary streets (Babylon's Processional Way was paved) | the surface |

## The water, its banks and the green, and what each rests on

`resources/js/timemap/city/shore-mesh.js` draws a town's water and banks close by, over the map's own: a sheet whose shader lays
the washes, ripples, glints and the houses' reflections, and up the open banks shingle, grass and a path; where the bank is
walled (`styles.js` `banks`) a ribbon with the wall's face, its stone edge and mooring poles. One draw call, two where it is
walled. The sheet is drawn before the houses and leaves no depth, or it would cut into the ships.
The teal slivers in Venice's quay were the map's coarser terrain standing over the paving at the quay's foot, not a fault in
`water-shade.js`: `street-mesh.js` `hollow()` finds such spots and takes the paving's depth nearer there, and the paving now stops at the water.

| Town | Banks drawn | Source | What is a guess |
|---|---|---|---|
| Florence | right bank walled, left bank shingle and grass | [Frati, "Danni, cause e rimedi nell'alluvione del 1333"](https://flore.unifi.it/bitstream/2158/1357065/1/frati.pdf), 52-53: the Commune built lungarni and walls to hold the banks, with some success on the right bank and not on the left; the first lungarno was founded in 1172 on "muri di argine". [Salvestrini](https://flore.unifi.it/retrieve/e398c378-b36b-179a-e053-3705fe0a4cff/Salvestrini.pdf), 142: a wide dry gravel bed at a bridge head in July 1273 | how high the wall was, its stone, exactly how far it ran; the grass |
| Paris | walls at the quai de la Megisserie and the quai des Grands Augustins, open banks elsewhere | [Centre des monuments nationaux](https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/4f1aa51e33b91525a58bf9371cee42b4.pdf): Augustins 1312, Megisserie 1369 | that they were of stone (it does not say), their length; the open banks |
| Venice | stone edge everywhere, mooring poles | quaysides and their widening: [Agazzi, Medieval Rialto, ch. 2](https://edizionicafoscari.unive.it/media/pdf/books/978-88-6969-670-1/978-88-6969-670-1-ch-02_pS2mLAY.pdf) | **no source found for the edge of about 1500**: the pale stone and the poles follow the approved reference picture |
| Isfahan | stone edge | none | all of it |
| The others | sand or shingle, some grass; Hormuz bare | none | all of it |

Trees: `scripts/city/plant.py` (run by `make.sh` after `build_plan.py`) sows more of a town's own species on its open ground,
its open banks and the country round it, marked `sown: 1`. Where each stands is invented; none stands in a building, a street or the
water. The fields round a town (`country.js`, `ground.fields`) are invented too.

---

## The Circus Maximus and the Palatine, and what each rests on

Bart, 2026-12-23: "in the screenshot of rome. I cant see the circus maximus". `scripts/city/rome_circus.py` holds every figure and
adds the features to Rome's `plan-src.geojson` (through `rome_lanciani_trace.py`; then `build_plan.py rome`);
`resources/js/timemap/city/circus.js` builds them: the Circus from plan.json `circus`, the palaces from `palaces` (lists of parts, as
the other towns' monuments). State shown: about AD 210, the Circus as Trajan rebuilt it (finished by 103). Sure: **A** measured or
traced on remains, **B** given by a source, **C** our reconstruction.

Sources: [PA] Platner and Ashby 1929, as quoted by [ancientromelive.org](https://ancientromelive.org/circus-maximus/); [Z] the panels on
the site, [Zetema / Roma Capitale](https://www.zetema.it/wp-content/uploads/2016/11/4.-CIRCO-MASSIMO-PANNELLI.pdf); [L] Lanciani's
Forma Urbis (`reference.webp`); [OSM] today's ruins, OpenStreetMap through Overture 2026-12-16.0 (ODbL); [UC]
[Encyclopaedia Romana](https://penelope.uchicago.edu/encyclopaedia_romana/circusmaximus/circusmaximus.html) (Dionysius; Trajan's coin);
[FU] [Stanford Forma Urbis, fragment 8](https://formaurbis.stanford.edu/fragment_8bde.html).

| The Circus | Drawn as | Source | Sure |
|---|---|---|---|
| place, axis | bearing 128.2 degrees; the curve's centre at pixel 728.8, 2810.7 | [L]; the outer edge of the curve's ruins [OSM] lies 0.6 to 3.8 m from ours, 1.6 m on average | A |
| length, width | 600 m; 152 m | 600 m [PA] [Z]; 151 m between the two streets on [L]; [Z] and [FU] say about 140 m, Wikipedia 118 (arena and seats) to 150 | A at the curve, B at the gates (nothing of them is seen today) |
| arena | 75 m wide at the gates, 84 at the start of the barrier, 87 at the curve | [PA] | B |
| barrier | 344 m long, 9 m wide, 7 m to the Aventine side of the axis; water basins in it | length [PA]; place, width [L]; basins (euripus) [UC] | B, its width C |
| obelisk | Augustus's alone, 23.7 m, where [L] marks it. Constantius's second came in 357 and is left out | [Flaminio obelisk](https://en.wikipedia.org/wiki/Flaminio_Obelisk), now on the Piazza del Popolo | B |
| turning posts | three gilt cones on a half-round base at each end | [UC] | B, size C |
| lap counters | seven eggs, seven dolphins, each on a beam on four columns | [Z], mosaics and reliefs; the form is ours | B, place C |
| other things on the barrier | Cybele on her lion, three small shrines, four columns with a Victory | on coins and mosaics; which stood where is ours | C |
| starting gates | twelve, six each side of a wider middle way, on a slanting curve, a tower at each end | twelve on a slightly oblique line [Z] [PA]; height 8.6 m, the towers 31 m, the tiled roof: ours | B, heights C |
| arch | Titus's (81), in the curve: 17 m wide, 21 m high, three ways through, four columns a side, bronze chariot | 17 m, over 20 m, columns about 10 m [Z] | A for its place, B for the form, the depth of 15 m C |
| seats | three tiers with walks between, a colonnade on top; 28 m high | three zones and portico [Z]; 28 m [PA] | B, the rows (31) and the wedges C |
| outside | arches on the street, over them two storeys of wall with small windows, thin pilasters; a pier every 4.95 m | [Z]; the pier's step off [L] | B, storey heights C |
| emperor's box | a temple front in the seats on the Palatine side | [Z] (Augustus's *pulvinar*) | B, place and size C |
| temple of the Sun | in the seats on the Aventine side, with the judges' stand | [Z] | B, place and size C |
| the arena's slope | one plane along the axis, laid just clear of the terrain (it is that of today; the ancient floor lies metres under it) | `terrain.pmtiles` | C |

| The Palatine | Drawn as | Source | Sure |
|---|---|---|---|
| Domus Flavia, Domus Augustana, stadium | outlines of the rooms and courts off [L]; the stadium 160 x 48 m, two storeys of portico, the exedra | [L]; [Palace of Domitian](https://en.wikipedia.org/wiki/Palace_of_Domitian) | A for the plan (5-10 m), heights C but the throne hall: about 30 m [Flavian Palace](https://en.wikipedia.org/wiki/Flavian_Palace) |
| Severan wing | baths and a palace on brick arches, up to the hill's level | [L]; [Domus Severiana](https://en.wikipedia.org/wiki/Domus_Severiana); no source gives figures | plan A, the rest C |
| Septizodium (203) | 93 m long, 30 m high, 21 m deep and 34 m with the basin before it; three storeys of columns round three half-round hollows, facing who comes up the Via Appia. (Until 2026-12-24 it was 14 m deep: too thin) | 93-95 m, about 34.1 m with the basin, 29.87 m high: Iacopi and Tedone, as cited in [this paper](https://www.academia.edu/167681); place and the 21 m [L]; [FU] has its inscription. [Thomas](https://durham-repository.worktribe.com/OutputFile/1667123) argues for about 150 m and seven hollows | size B, disputed; the storeys' heights C |
| south-east side: baths by the stadium, rooms along the terrace, arches of the Aqua Claudia, stores under the hill | four plain ranges where [L] draws walls | [L] | plan A (5-10 m), what they were and their heights C |
| temple of Apollo | 38.8 x 22.4 m, podium 4.7 m, columns 14 m, six across the front, facing the Circus | [Temple of Apollo Palatinus](https://en.wikipedia.org/wiki/Temple_of_Apollo_Palatinus); its facing is disputed | B |
| Domus Tiberiana, temple of the Great Mother, terrace of the Vigna Barberini | the outline off [L]; blocks and porticoes inside it | [L] | plan A, the rest C |
| shops by the Circus | a row of houses where [L] draws walls | [L] | C |
| trees, the gardens between | by rule | none | C |

### The streets round the Circus

`scripts/city/rome_quarter.py` lays the lanes (plan.json `quarter`), `far-roofs.js` `insulaRows` sets the insulae along both sides.

| What | Drawn as | Source | Sure |
|---|---|---|---|
| the two paved streets along the Circus, the one to the Septizodium, the line to the Porta Capena, the Via Appia | on their lines, as before | [L] | A (5-10 m) |
| Vicus Tuscus, Clivus Victoriae | 6 m wide, bending as he draws them; west of his sheet's edge the Tuscus runs on by our guess | [L], sheet 29 | A on the sheet, C beyond it |
| every other lane: on the Aventine's side, in the Velabrum, by the Porta Capena, on the north slope of the Capitol | by rule: long bending lanes some 40 m apart, short ones across, a broader one every 105 to 165 m | none: **invented** | C |
| every house there | insulae of two to five floors, shops at the foot, shoulder to shoulder | that Rome was full of such houses, with shops below and Trajan's limit of 60 feet (17.75 m): [Insula](https://en.wikipedia.org/wiki/Insula_(building)). One still stands on the Capitol's west slope, second century, four floors kept of at least five: [Insula dell'Ara Coeli](https://en.wikipedia.org/wiki/Insula_dell%27Ara_Coeli). Which stood where is **invented** | C |
| four teams before the starting gates, in white, red, blue and green | standing | the four colours are known from memory, not looked up; their place is ours | C |
| fields between the town and the hills | painted in the sky's layer, at no place | none | C |

Lanciani's other sheets could not be opened here: he may draw more streets on the Aventine than we use. The real temples of the
Aventine and by the Tiber (Hercules, Portunus) are still not built. In a lesson say so.

**Kept open:** the ground round the Forum, the imperial fora and the Capitoline temple (plan.json `open_ground`, `site: true`: paved,
no invented house on it; what stands on it is the next chapter), and the Forum Boarium and Forum Holitorium, where nothing is built yet.
Between the hills and the river the town is close now (`dense`), as it was, but every house of it is invented; the theatres, porticoes
and temples of the Campus Martius, the bridges and the Tiber's quays are not built. In a lesson say so.

**The bronzes** (horses, riders, drivers, Victories, the cars; `monuments.js` part `model`) are cut down by script from free models
(`scripts/city/statues/build_statues.py`; `docs/credits.md`). They show that a statue stood there, not what it looked like: every pose is ours.

**What it costs.** Each of the three (the Circus, the palaces, the fora) is one wash and one pen mesh, in a far and a near version, built in slices
of 6 ms once the eye comes near (`circus.js` `SHOW_M`, `SHOW_UP`, `NEAR_M`). From the Colosseum's side the palaces and
the fora are one plain mesh on the skyline (about 2,000 triangles). `views.circus` looks over the Aventine across the whole Circus, tilted 75.5 degrees so that the hills and the sky stand over it
("Fly to the Circus Maximus" in `tmp-review/colosseum/index.html`). In views from high up the trees over 620 m off thin to one in two,
the back houses go where the eye sees them flat, and only the ring tiles in view are sent (`street-scene.js` `HIGH_THIN`, `BACK_FLAT`).

**Never give a view a pitch and a field of view with pitch + fov / 2 = 90** (70 and 40): the top of the picture then lies exactly on the
horizon, and MapLibre (`getVisibleUnwrappedCoordinates`) counts copies of the world until the tab dies. Found here on 2026-12-24.

Checks: `python3 -m pytest scripts/city/test_rome_circus.py` (size, the ruins, empty sites, no palace in another) and
`npx vitest run resources/js/timemap/city/__tests__/circus.test.js` (size, ground, the town's cost, empty sites).

---

## The Forum, the imperial fora and the Capitoline

`scripts/city/rome_forum.py` holds every figure; `rome_circus.py` adds its buildings to its own (plan.json `palaces`, `part: 'fora'`),
and `circus.js` builds them from the same parts, as a far and a near chunk of their own. Shown: about AD 210. The arch of Septimius
Severus (203) stands; left out because they came later: the Basilica of Maxentius and the round "temple of Romulus" (about 307-312),
the columns on the rostra (303), the column of Phocas (608). **A** measured or traced on remains, **B** given by a source, **C** our
reconstruction. **Everything not named in "Source" is C**: colours, roofs, windows, the height of most porticoes, all statues' forms.

Place: Lanciani's map [L] with today's ruins [OSM] laid over it. Where a ruin stands the building follows it: the middle of Trajan's
column, the arch of Severus and the Golden Milestone lie within 1 m of today's, the Curia, the Carcer and the hall of the markets
within 3, the Tabularium within 4 (`test_rome_forum.py`). The imperial fora share one direction, 139.2 degrees, read off the standing columns.

| The imperial fora | Drawn as | Source | Sure |
|---|---|---|---|
| Forum of Trajan | a square of about 90 x 85 m between porticoes, half-round courts behind them, an arch to the south-east, the emperor on his horse where [OSM] marks the statue's place | [ancientromelive](https://ancientromelive.org/forum-traiani-forum-of-trajan/), [Wikipedia](https://en.wikipedia.org/wiki/Forum_Traiani) (they give 116 x 95 and 120 x 91), [Encyclopaedia Romana](https://penelope.uchicago.edu/encyclopaedia_romana/imperialfora/trajan/square.html), which calls the arch presumed | plan B, arch C, heights C |
| Basilica Ulpia | 124 x 55 m, nave 25 m, an apse at each end, gilded roof, three porches with bronze chariots | [Encyclopaedia Romana](https://penelope.uchicago.edu/encyclopaedia_romana/imperialfora/trajan/basilica.html) (gilded bronze tiles, the chariots); nave and length ancientromelive | plan B, heights C |
| Column of Trajan | 38 m, shaft 3.7 m thick, his gilt statue on top, a drawn band for the carving; a library on each side | ancientromelive | A, the libraries' heights C |
| Temple of the deified Trajan | eight columns of 17.7 m across the front, 43 x 40 m, behind the column | [Veleia](https://ojs.ehu.eus/index.php/Veleia/article/download/19540/18192). **Whether it stood here at all is disputed** (Meneghini) | C |
| Markets of Trajan | a half circle of shops in two steps up the hill, the great hall above | [Grande Emiciclo](https://www.cervantesvirtual.com/bib/portal/simulacraromae/roma/mtraiano/mt_def/Grande_Emiciclo.htm), [Grande Aula](https://www.cervantesvirtual.com/bib/portal/simulacraromae/roma/mtraiano/mt_def/Grande_Aula.htm) (32 x 8 m, three storeys) | A, simplified: the real one has three storeys and many more rooms |
| Forum of Caesar | porticoes round a long square, the temple of Venus Genetrix with eight columns, shops to the south-west | [Wikipedia](https://en.wikipedia.org/wiki/Forum_of_Caesar) (160 x 75 m), [its temple](https://en.wikipedia.org/wiki/Temple_of_Venus_Genetrix); **ours is about 109 x 61 m, the part [L] draws** | B, heights C |
| Forum of Augustus | 125 x 90 m and its two half rounds, the temple of Mars with eight columns of 17.8 m, the fire wall 33 m high behind it | [ancientromelive](https://ancientromelive.org/?p=192) (wall nearly 36 m, elsewhere 30) | A for the plan, wall B |
| Forum of Nerva | 118 x 39 m, the walls' columns standing free, the temple of Minerva with six | [Wikipedia](https://en.wikipedia.org/wiki/Forum_of_Nerva) (131 x 45 m with its walls) | B |
| Temple of Peace | a garden with long water channels, porticoes, the hall of the goddess in the middle of the far side | [ancientromelive](https://ancientromelive.org/?p=194), [Fogagnolo 2010](https://iris.uniroma1.it/retrieve/e3835325-e28b-15e8-e053-a505fe0a3de9/Fogagnolo_Templus-pacis_2010.pdf) (square 110 x 105 m; ours 95 x 120) | place B, number of channels and all heights C |

| The Forum Romanum | Drawn as | Source | Sure |
|---|---|---|---|
| Basilica Julia | 101 x 49 m, nave 82 x 17, two storeys of arches | [ancientromelive](https://ancientromelive.org/basilica-iulia-basilica-julia/) | A, heights C |
| Basilica Aemilia | 92 x 27 m, before it the shops and a two-storeyed portico | [Wikipedia](https://en.wikipedia.org/wiki/Basilica_Aemilia) (nearly 100 x 30) | A, heights C |
| Curia | 28.5 x 25 m, 20.5 m to the eaves. The standing one is of about 300 on the same plan; in 210 it was Domitian's | [Wikipedia](https://en.wikipedia.org/wiki/Curia_Julia); its walls [OSM] | place A, look B |
| Arch of Septimius Severus | 23 m wide, 20.9 m high, three ways through, a chariot with six horses | [Wikipedia](https://en.wikipedia.org/wiki/Arch_of_Septimius_Severus) (23 m high, 25 wide) | A |
| Clivus Argentarius | a paved street from the houses under the hill to the fora, along them the fora, between the Capitoline and Caesar's forum, to the Porta Fontinalis | [Platner and Ashby 1929](https://digi.ub.uni-heidelberg.de/diglit/platner1929/0163), [ancientromelive](https://ancientromelive.org/clivus-argentarius/) | place B, line and width C |
| Temple of Saturn | 40 x 22.5 m, six columns of 11 m, facing north-east | [ancientromelive](https://ancientromelive.org/temple-of-saturn-saturnus-aedes/) | A |
| Temple of Castor | 8 x 11 columns, podium 6.6 m; 32 x 49.5 m with its steps | [Wikipedia](https://en.wikipedia.org/wiki/Temple_of_Castor_and_Pollux) | A |
| Temple of the deified Julius | 27 x 25 m on a podium of 5.5 m, the speakers' platform with ships' beaks before it | [Wikipedia](https://en.wikipedia.org/wiki/Temple_of_Caesar) | plan A, front B |
| Temple of Antoninus and Faustina | six columns of 17 m across the front | [Wikipedia](https://en.wikipedia.org/wiki/Temple_of_Antoninus_and_Faustina) | A |
| Temple of Concord; of Vespasian; Portico of the Harmonious Gods | 45 x 24 m hall with a narrower porch; 22 x 33 m, six columns; twelve gods' portico as a plain one | [Concord](https://en.wikipedia.org/wiki/Temple_of_Concord), [Vespasian](https://en.wikipedia.org/wiki/Temple_of_Vespasian_and_Titus); [L] | A, heights C |
| Tabularium | 72 x 44 m, a blind wall, an arcade over it, a colonnade on top | [Wikipedia](https://en.wikipedia.org/wiki/Tabularium); its walls under the Palazzo Senatorio [OSM] | place A; **the top storey is C** (disputed) |
| Temple of Vesta, House of the Vestals, Regia | a round temple of 15 m with 18 columns (the source has 20), gilt roof; ranges round a long court with three pools | [Vesta](https://en.wikipedia.org/wiki/Temple_of_Vesta), [House](https://en.wikipedia.org/wiki/House_of_the_Vestals), [L] | plan A, heights and gilding C |
| Rostra, Golden Milestone, Carcer | platform with bronze beaks; a gilt column; a plain stone house | [L], [OSM] | place A, form C |
| Arch of Augustus | three ways through, 11.6 m wide, between the temples of the deified Julius and of Castor | no measure found; [OSM] marks a piece of it 30 m further east | C |
| Horse of Septimius Severus | a gilt rider on a base in the middle of the square | that he had one in the Forum is told by Herodian (from memory, not looked up); its spot is ours | C |
| Hall of Domitian | 32 x 32 m, 27 m high, a porch to the north | [BTU Cottbus](https://www.b-tu.de/en/dfg-graduiertenkolleg-1913/research/research-projects/west-hall-domitian) (24 x 32 m for the hall) | place A, height C |
| Stores of pepper and of Vespasian on the Sacred Way | long brick halls | [Van Deman 1923](https://penelope.uchicago.edu/Thayer/E/Journals/AJA/27/4/Neronian_Sacra_Via*.html); [L] shows the later basilica on the first | place B, form C |

| The Capitoline | Drawn as | Source | Sure |
|---|---|---|---|
| Temple of Jupiter Optimus Maximus | Domitian's: a platform of about 59 x 64 m, on it a temple with six columns of up to 21 m, gilt roof, chariot on the gable, facing south-south-east | [DAI, Roemische Mitteilungen](https://publications.dainst.org/journals/rm/article/view/3668/7359), [Wikipedia](https://en.wikipedia.org/wiki/Area_Capitolina), [Musei Capitolini](https://www.museicapitolini.org/sites/default/files/f_file/Il%20Muro%20Romano%20e%20il%20podio%20di%20fondazione%20del%20Tempio%20di%20Giove%20MODIFICATO_2021_bis.pdf) | size B, place B (about 15 m either way: Lanciani's sheet does not reach it), heights C |

**Not built:** the temples of Juno Moneta and Veiovis and the rest of the Capitoline, the temple of the deified Augustus, the
small shrines, statues and columns round the Forum, the arch of Tiberius. In a lesson say so.

**The ground is today's.** The excavated Forum lies metres under the streets round it, and that step is in `terrain.pmtiles`. The
floor of each open square is laid over nearly all the ground in it (`court` in `rome_forum.py`), so some outer walls stand on a foot
several metres high, and here and there the slope still comes up inside a portico.

**People** walk in the Forum (`walks.py` `PARTS`, `OPEN`): it has no streets of the plan, so they go to and fro over its paved ground,
round what stands on it. `views.forum` looks from 36 m over the temple of the deified Julius up the square ("Fly to the Forum").

Checks: `python3 -m pytest scripts/city/test_rome_forum.py` and `circus.test.js`. After a change: `rome_lanciani_trace.py`,
`build_plan.py rome`, `walks.py rome`.

---

## Houses on a bridge, and what each rests on

`City.bridge_houses` (common.py) deals out lots along a bridge part; `C.mark(..., houses=...)` stores them on the landmark and
the town's own house rules (`vernacular.js`) build them, so they have the roofs, frames, chimneys and shops of the street.
The bridge part's `kerb` is the width they take on each side: `walks.py` keeps people off it.

| bridge | what we draw | known | a guess |
|---|---|---|---|
| Paris, Pont au Change 1380 | stone, two rows of houses with shops, two to four storeys, a few gaps | stone, houses, money changers | each house, heights, gaps |
| Paris, Petit-Pont 1380 | stone, houses | stone, standing between the floods of 1376 and 1393 | that it had houses again by 1380 |
| Paris, Pont Saint-Michel 1380 | a building site, no houses | built 1379-1387 | how far the work had got |
| Florence, Ponte Vecchio 1480 | one-storey shops in four blocks, an open square, battlements to the river | all of these | roofs, widths, colours |
| Venice, Rialto 1500 | timber, two long shop roofs, a lifting part in the middle | all of these | one line or steps in the roof, tiles, stalls |

Sources: the bridge sections of `docs/cities/reference/{paris,florence,venice}-sources.md`.

# Adding a city to the town view

A city goes through three steps: a **reference picture** laid on the map, a **2D top-down plan** drawn over it, and
**3D houses** that rise from that plan, with paving on the streets. Everything is behind `?lookTest=street`.

## Add a city in 5 steps

1. **Reference picture.** Put an old plan, blueprint or drawing in `public/map-cities/<city>/reference.webp` and write
   `public/map-cities/<city>/reference.json`:
   ```json
   {"image": "/map-cities/<city>/reference.webp",
    "corners": [[lng,lat], [lng,lat], [lng,lat], [lng,lat]],
    "source": "where it came from", "licence": "its licence", "credit": "who to credit"}
   ```
   `corners` are top-left, top-right, bottom-right, bottom-left, where those corners really lie on the map. The file is optional.
2. **Draw `public/map-cities/<city>/plan-src.geojson`** in any GeoJSON editor (geojson.io, QGIS), over the reference
   picture. A FeatureCollection in lng/lat; `properties.kind` decides what each feature is:

   | Geometry | kind | extra properties | Effect |
   |---|---|---|---|
   | LineString | `main`, `street`, `alley` | `width_m` (7 / 4.5 / 2.5) | street; `main` also gets a worn band and taller houses |
   | Polygon | `square` | `name`, `look` | paved open space, no houses; `look: 'garden'` paints and plants it as a garden instead (the lots still front on it as on a square) |
   | Polygon | `garden` | `name` | green wash, no houses, trees |
   | Polygon | `keep_out` | | nothing is built (river, hill, ruins) |
   | Polygon | `landmark` | `name`, `height_m`, `build` | a monument, no houses, throws a shadow; `build: 'hall'` raises the footprint as a public building (stone-faced walls with arched windows under a tiled roof, on the lowest ground of its corners) for baths, temple halls and the like |
   | Polygon | `block` | `floors_min`, `floors_max`, `shops`, `type`, `court`, `merge`, `balcony` | overrides the houses whose centre falls inside (`type`: insula, domus, shop or warehouse; `court: 'peristyle'` gives a domus a garden court with columns; `merge: true` makes the lots inside one domus round a court; `balcony: 'big'` gives an insula one big timber balcony across its middle bays instead of the drawn ones. A block with none of the floors or shops keys is a tag: it takes no draws, and must come before the floor blocks that hold the same lots) |
   | Point | `tree` | `species` (`pine`, `cypress`), `height_m`, `court` | a tree set by hand (always stands); moved to open ground if it lands on a house; `court: true` stands it in the middle of the garden court of the court house it falls in |
   | Polygon | `extent` | | optional: fill only inside it (default: 60 m around the streets) |
   | Point | `view` | `bearing`, `zoom`, `pitch`, `look_at` | the camera (default: middle of the first main street, towards the first landmark) |

   Optional members on the collection: `lat0` (projection latitude), `seed`, `credits`, `source`.
3. **Build the plan:** `python3 scripts/city/build_plan.py <city> [--seed N]`. It writes `plan.json` next to the source
   and a check picture `/tmp/<city>-plan.png` (open it and look before going on). Needs `shapely`, `numpy`, `matplotlib`.
   The result is deterministic for a seed; change `--seed` for another set of invented houses.
4. **Register it** in `resources/js/timemap/landmarks.json`, on the city entry:
   `"plan": "/map-cities/<city>/plan.json"` and `"reference": "/map-cities/<city>/reference.json"`
   (the entry also needs `terrain`, as Rome has).
5. **Check** at `http://localhost:5197/?lookTest=street&ref=1`. `ref=1` shows the reference picture at 60 % opacity
   under the plan, so you can see whether the streets sit on the drawing. Without `ref=1` the picture is hidden.

## Notes

- Houses, lots, floors and trees are invented by rule; only what you draw is a claim. Put the truth of your streets in `credits`/`source`.
- Rome's source is traced over Lanciani's Forma Urbis Romae in pixels of `reference.webp`: `python3 scripts/city/rome_lanciani_trace.py --overlay /tmp/lanciani/overlay.png`
  writes `plan-src.geojson` and a check picture (traced streets red, our own blue). Correct a street in that script, not in the GeoJSON.
  Each street carries `trace` (`paving`, `line` or `conjectural`); the collection's `source` says what is traced and what is not.
  `m0_street.py` still writes the old one-street `m0-street.json`; the shared house, shadow and tree code is in `scripts/city/citygen.py`.
- The Via Appia (plan.json `appia` and `tombs`, `scripts/city/appia.py`) is on open data from the Porta Capena out to Casal
  Rotondo at the sixth mile; only its first point, where the street between the Palatine and the Caelian leaves Lanciani's plan,
  is traced. `python3 scripts/city/rome_appia_data.py` reads Overture Maps (release 2026-12-16.0, anonymous S3, pyarrow; streets
  and building footprints from OpenStreetMap, ODbL; places from Meta and BrightQuery, CDLA Permissive 2.0) and writes
  `scripts/city/rome_appia_data.json`: the road's line (the middle of the Viale delle Terme di Caracalla, then the Via di Porta
  San Sebastiano and the Via Appia Antica, 26 segments merged in order, simplified to 1 m) and each named monument with its
  record, footprint, centroid and distance from the road. `rome_lanciani_trace.py` reads that file; run both, then `build_plan.py rome`.
  What is still not from the data, stated in plan.json `source.appia` and in each tomb's `note`: the Tomb of the Scipios, the
  Columbarium of Pomponius Hylas (no record by that name: placed on the Meta point "Columbarium of the Scipios") and the Tumuli of
  the Horatii and Curiatii (a BrightQuery point) stand on place points with sizes of ours; the Villa of the Quintilii's residence is
  a block of our size at the middle of its grounds; Caecilia Metella's square base (the footprint has only the drum); the small
  fourth- and fifth-mile tombs grown back from their surviving fronts to 3 x 2.5 m; every height; and all unnamed tombs and trees.
  The monuments never move for the road: where one reaches into it the footway gives way (`kerb_m`, the road's edge pulled in that
  far), and where one would reach the carriageway the line is pushed off it over 30 m each side (`shift_m`; none needs it now).
  Its ground: Rome's `terrain.pmtiles` carries zoom 13-14 over the whole road (close box 12.4795 41.805 12.578 41.9083, 3.7 MB after slim_terrain.py;
  `scripts/build-city-pack.py`), and where zoom 14 has no tile the street's heights come from the next coarser zoom
  (`dem-sampler.js` `coarser`), never from the origin's. A named tomb's facing in AD 210 is `face`/`frieze` in plan.json
  (travertine, marble, brick, peperino; set in `rome_lanciani_trace.py`); the rest draw theirs at random. The map builds a
  chunk of tombs only once the eye is within 1.2 km of it (`tombs.js` `BUILD_AHEAD_M`), one chunk a frame.
  The road's ground (its sources and layers, `appia-ground.js` `addAppiaGroundNear`) is on the map only while the view is
  near the road: from zoom 12.3 with the road within 400 m of the view's middle, or within the ground the view shows round
  it (its half diagonal in metres, more the more it is tilted); off again under zoom 11.9 or 25 % and 100 m further off.
  The town's views (hero, start) are without it. Its pictures, like the town ground's patterns and washes, are made in
  tasks of their own after the ground goes up (`ground-style.js`), not in the task that lays it (12-23: that task was
  480-570 ms on the headless profile at zoom 10.6, the hitch on the way into Rome).
- The Via Appia's look (12-23, Astra 6.5): the tombs are washed and hatched as the town's walls (`MAT.tomb`, and
  `MAT.tombRound` for a drum, shaded round with the pen down its silhouette, `wash-material.js`), their shade sides
  cross-hatched in patches; their pen is firmer and looser (`tombs.js` `TOMB_PEN`: each stroke its own weight, some broken,
  some gone over twice). Each tomb takes its proportions and marks from a stream of its own (plinths, steps, a second
  storey, pilasters, courses, garlands, a door) and most an inscription panel in pen towards the road. Caecilia Metella's
  drum stands set back on its square podium, which has its own plinth and a cornice; the frieze carries garlands between
  ox skulls, and her inscription faces the road. The road and the fields along it carry an uneven wash (`washPattern`,
  over the road and over three bands laid along it, `appiaBands`); the kerbs a broken, swelling pen.
- Rome's start view (12-23): a click on Rome lands on `views.start`, the hero's eye (19.6 m up, same bearing) lifted from
  pitch 74.4 to 77 (zoom 19.98 to 19.72, the centre moved on along the view so the eye stays put): the start street is still
  the subject and the Colosseum is whole in frame. `views.hero` is untouched, because the review loop shoots it. Both cost the
  same: 45 draw calls and about 446,000 triangles at 1672 x 941. At 1920 x 1080 (the eye stands further back at the same zoom)
  the start view shows one more tile of the roofs beyond the plan: 46 calls, 455,210 triangles (the hero there: 42, 437,562). Set in `rome_lanciani_trace.py` (`START`); `?view=hero` in
  `tmp-review/colosseum/index.html` flies to the hero itself.
- Roofs (12-23): a slope's tile rows are laid from its longest piece of eave (`house-kit.js` `slopeBase`), never from an edge
  shorter than `SAME_CORNER` (1 mm). `roofFaces` drops a corner that stands twice in a slope's ring (`dedupeRing`), and
  `roofOn` the same in the lot's ring (`dedupeCorners`): such an edge gave tile rows up to 46 degrees off the eave. A lot with
  a reflex corner is roofed in two convex parts cut along that corner's bisector (`splitConvex(ring, { valley: true })`), so
  the two slopes meet in a valley; the old cut, the arriving edge carried on, left a trough and an untiled step (lot B1232,
  the strip left of the start street). `vernacular.js` keeps the old cut. Checks: `city/__tests__/roof-fit.test.js`.
- Sun is fixed (azimuth 315, altitude 50); shadows and wall shading are baked into `plan.json`.
- Step 11: street-front lots step and bow a little (`citygen.jog_fronts` records 0-0.45 m outward moves per front corner
  from its own hash stream, `apply_jogs` makes them after yards, back houses and trees, so nothing else moves). At run
  time `resources/js/timemap/city/plan-field.js` gives the distance from the plan (not its hull): the town beyond the
  plan (`far-roofs.js`) and the ground washes (`ground-style.js`, one image each) follow it.
- Step 14 (houses in mid air): every house's walls reach the lowest ground along its outline (`lot.podium`), and, where
  the terrain is drawn in depth with the houses (zoom 16.2 and over), on to the lowest ground the map may drape there from
  coarser tiles (`lot.deep`; `dem-sampler.js` `low()` reads zooms 6-14, MapLibre drapes the far ground of a view along the
  street from tiles as coarse as zoom 6). The roofs beyond the plan the same (`far-roofs.js`). Check: `city/__tests__/grounding.test.js`.
- Step 15 (Brave towers, zoom lag): `dem-sampler.js` decodes the Terrarium webp tiles with libwebp in WebAssembly
  (`terrarium-decode.js`, `@jsquash/webp`, in `dem-worker.js`), never through a canvas: Brave's fingerprint protection
  nudged read-back pixels 256 m. `node scripts/city/check-dem-decode.mjs [--record]` proves the decode equals Chromium's
  canvas tile by tile (fixture `city/__tests__/fixtures/rome-terrain-canvas.json`). Impossible spikes are dropped as missing,
  walls never reach more than `PODIUM_MAX` / `DEEP_MAX` under a house (`house-kit.js clampFeet`), and the deep feet show only
  with the terrain drawn at zoom 16.2 and over. The town is built ahead in steps (`buildStreetSceneSteps`) as soon as its
  heights are in, its plants grown in `plant-worker.js`, its shaders linked before it rises: check with `build-steps.test.js`.
- No building inside another (Bart 12-22). One rule for every source, `scripts/city/no_overlap.py` in the plan build and
  `resources/js/timemap/city/no-overlap.js` in the map (same names and numbers):
  - a footprint is a building's outline on the ground (walls, not roof); two overlap when one reaches more than
    `TOL` = 5 cm into the other, so houses on a shared party wall touch and do not overlap; containment is an overlap;
  - who gives way is fixed: landmarks > halls > lots > courts > back houses > the town beyond the plan > trees. A later,
    lower candidate is cut back (the plan's lots: its largest part clear, dropped under 12 m2) or shrunk to a variant that
    fits (a far block: shallower, then narrower, front kept on its lane) or not built. What stands never moves, so lot ids stay;
  - roofs are tested apart: over a neighbour at most `PARTY_OVER` (0.25 m; its diagonal at a corner of two party walls);
  - a balcony or an awning hangs only where it reaches into no building below that building's top (`wallClearance`,
    `hangCheck`, read by `house-kit.js` as `lot.clear` / `lot.hang`); a tree's trunk stands in no building (a walled ground
    such as a precinct, a terrace or an arena is no building for a tree; a court's garden neither).
  Where it hooks in: `build_plan.py` runs `no.enforce` over the finished layout (after the late courts and splits), drops the
  trees in buildings, and stops if `no.check` still finds an overlap. `street-scene.js` builds `cityIndex(plan, {monuments})`
  (the Colosseum from `landmarks.json` via `amphitheatreFootprint`, passed by `map-landmarks.js`) and hands it to
  `far-roofs.js` (`opts.index`), to the trees and to the walls' fittings. A scene laid in the town checks its own footprints
  with `assertNoOverlap(footprints, cityIndex(plan, {monuments}), {origin})` (throws, naming each) or `findOverlaps`.
  Checks: `city/__tests__/no-overlap.test.js` (the real Rome plan, the far town, roofs, balconies, trees, the market's stalls)
  and `python3 -m pytest scripts/city/test_no_overlap.py`.

## The great monuments (round 36, December 2026)

Asked of each: is it really a nice monument? A shaft is one smooth body (`turned`), never a stack of bricks; a column has a base, garlands or drums
and a proper head (`capital`); bronze is cast in one piece. Known from sources, and what we filled in ourselves:

| Monument | Known | Our guess |
|---|---|---|
| Column of Constantine, 565 | [The Byzantine Legacy](https://www.thebyzantinelegacy.com/constantine-column): seven porphyry drums 2.9 m thick with laurel wreaths over the joints, five steps, a marble pedestal with Victories (Lorck 1561); a bronze emperor with a crown of rays and a globe, facing east. The spear fell in 557, the arches round the pedestal are later: both left out | his cloak and stance; the form of the head |
| Forum of Constantine | A. Kaldellis, "The Forum of Constantine in Constantinople", GRBS 56 (2016): round, colonnades of two storeys, two marble arches on the Mese, the Senate house to the north with four porphyry columns, a bronze Athena (as Niketas Choniates tells her: thirty feet, robe to the feet, crested helmet, right hand held out), many old statues | 140 m across; which statues, and where; the Senate house after the fire of 465 |
| Justinian's column | [The Byzantine Legacy](https://www.thebyzantinelegacy.com/justinian-column), Procopius, Buildings 1.2: brick cased in bronze plates and garlands, the rider with a plumed helmet, globe in the left hand, the right stretched to the east; three kings before him | heights; the kings' size and pose |
| Temple of Eshmun, Carthage | Appian: sixty steps up to it | everything else, after Punic shrines |
| Palace of the Golden Gate, Baghdad | [height 48 m, a domed room, before it an arched hall 9 m wide and 14 high, the horseman](https://en.wikipedia.org/wiki/Palace_of_the_Golden_Gate) | four halls in a cross (Creswell's reading), courts, arcades, the garden in the court with its pools |
| Serapeum, Alexandria | [a platform on the one hill, a walled court with colonnades, a hundred steps from the east, a pool](https://www.roger-pearse.com/weblog/2015/11/09/what-did-the-serapeum-in-alexandria-actually-look-like/) | sizes, number of columns, the gate, the obelisks, the square before it and every house of the quarter round it |
| Pharos | [three storeys, white stone, Tritons on the first, a god on top, a high door](https://ostia-antica.org/portus/lighthouse-alexandria.htm) | the court round its foot, the boulders; king and queen before the door |
| Ishtar Gate | [Koldewey](https://donsmaps.com/ishtar.html): rows of bulls and dragons by turns, white and yellow on blue | beasts drawn half as large again, fewer to a row |
| Saint Mark's, 1500 | [five porches, marble columns in two rows, gilded crests with statues, the bronze horses, the great window](https://en.wikipedia.org/wiki/St_Mark%27s_Basilica); Gentile Bellini 1496 | who stands in the mosaics; the lion and Saint Theodore on the two columns are true, their shapes simple |

## What the start views stand on (round 40)

| View | Known | Our guess |
|---|---|---|
| Paris, left bank below the Tournelle | the bank was open here (see the quays above) | the width of the strand, its setts, the market, boats, casks and bales on it |
| Cordoba, square before the mosque | the mosque as it stood after its last widening (987) | that there was an open square with a market here (no source found), its size, trees and stalls |
| Cordoba, square with a well | narrow lanes of trodden gravel | the square, its well, the stalls |
| Carthage, square before the harbour | Appian, Punica 127: the forum lay near the harbour | its size, the goods in heaps |
| Hormuz, beach | see the piers above | where each heap of cargo lay |

`scripts/city/sky.py` draws any camera over a plan as plain boxes in two seconds. Try a view there first, before anything is rebuilt.

Round 42:

| View | Known | Our guess |
|---|---|---|
| Paris, behind the choir of Notre-Dame | [the Motte-aux-Papelards](https://www.pariszigzag.fr/sortir-paris/tendances-culture/square-ile-de-france/), an open heap of the cathedral's building waste, 13th century | its outline, that grass and a few trees grew on it by 1380 |
| Paris, the bishop's palace | [finished about 1170, joined to the cathedral by a gallery](https://www.notredamedeparis.fr/en/?p=3417) | its form, its garden, its place on the river side |
| Cairo, before Qalawun's complex | [Bayn al-Qasrayn](https://en.wikipedia.org/wiki/Bayn_al-Qasrayn): a parade ground of the Fatimids that shrank under the Mamluks to a stretch of the main street | how wide it still was about 1340, the market on it |
| Flat roofs | | washing, rugs, drying fruit and jars on them |

Round 43:

| View | Known | Our guess |
|---|---|---|
| Paris, the square before Notre-Dame | [35 m a side, set off from the cathedral by a row of stones and a fountain; stalls on it from early on](https://francearchives.gouv.fr/article/213604643); [about 1,000 square metres](https://en.wikipedia.org/wiki/Parvis_Notre-Dame_%E2%80%93_Place_Jean-Paul_II) | where the fountain stood, its form |
| Paris, the Rue Neuve Notre-Dame | [straight, 6 m wide, cut by Maurice de Sully while the cathedral was built, ending on the square](https://francearchives.gouv.fr/article/213604643) | its single houses |
| Paris, the Hotel-Dieu | [along the south side of the square, by the river](https://www.notredamedeparis.fr/en/?p=3417) | its form: one hall and a chapel |
| Paris, the west front | the building itself, measured by eye: three doors, 28 kings, the rose, the open gallery, two openings a side in each tower | the painting it had in the Middle Ages is left out |
| Cordoba, the doors of the Great Mosque | [arch stones of two kinds by turns, on the San Esteban door too](https://www.ucm.es/bdiconografiamedieval/arco-dovelas-alternas); brick red against pale stone is recorded there for the first naves | the same red and white on every door |

Round 44: Babylon opens on the Processional Way before the Ishtar Gate (the old view over the bridge is `bridge`). Notre-Dame's doors follow the front that stands today: pointed arches, a judge over each door with a row of small figures below, saints in the jambs. The figures are our own simple outlines, not copies of single statues, and three alike doors stand for the three different ones.

Round 45: Carthage opens at the head of the causeway to the admiral's island (the old view over the harbour street is `street`).

| View | Known | Our guess |
|---|---|---|
| Carthage, the causeway | [12 m wide, on the island's north side, from the quay to the island](https://scholars.wlu.ca/cgi/viewcontent.cgi?article=2609&context=etd&httpsredir=1) | that it already lay like this in 150 BC: the source draws the island of the 2nd century AD and gives the causeway no date; the bales and jars on it |
| Carthage, the war harbour | sheds round the ring and on the island (see above) | no market stalls here: a walled harbour of the fleet was no place for them; where the galleys lie |

Cairo has more stalls in its first view; how many stood there is a guess.

Round 46: Baghdad opens on the bank of the moat, where the double wall bends away with the water (the old view over the bridge street is `bridge`).

| View | Known | Our guess |
|---|---|---|
| Baghdad, the moat and the double wall | a round town with a moat, two rings of wall and four gates (Le Strange, see above) | the width of the moat, the palms along it, the boats on it |
| Carthage, the causeway | see round 45 | the cart way on one side and goods along the other |

Round 47:

| View | Known | Our guess |
|---|---|---|
| Hormuz, the ships | [Varthema, early sixteenth century: three hundred ships of various types](https://www.kazima.org/en/pages/topics/alhyah-fy-hrmz-fy-alaswr-alwsta-6257.php) | where each lay; we draw some fifty |
| Hormuz, the market on the beach | [a busy market town](https://iranicaonline.org/articles/hormuz-ii); linen shades over the merchants (Barbosa, 1518, same source as the ships) | that a market stood on this beach, and its form |
| Baghdad, the walls | towers along the outer wall (Le Strange) | a tower at every bend; the boats |
| Carthage, the slips | ship sheds with slips down to the water (Hurst, see the head of carthage.py) | their slope and their boards |

Round 48: Carthage opens over the roofs of the ship sheds, so that the war harbour shows as the ring it was (the view along the causeway is `causeway`). The ring, the island and the causeway are known (see above); how many galleys lay on the water is a guess.

Round 49: Baghdad opens from 200 m up before the Kufa Gate, so that its two round walls show as a circle (the view along the moat is `moat`). The ring between the walls was built over all round; round the palace the ground lay open (Le Strange), so no fields there any more. The place of each house is invented.

Round 50: the view on Baghdad stands closer (170 m up, over the last houses before the moat). Left and right of the planned houses the ring has rows of houses along invented lanes (`quarter`), further round looser ones (`dense`). The ground round the palace and between the walls is bare earth (`trodden`): that it lay open is known (Le Strange), how it looked is a guess.

Hormuz's hills: their heights are the measured ones (skyline.js). That they are bare rock and salt in red, orange and yellow is known ([NASA Earth Observatory, Iran's Rainbow Island](https://science.nasa.gov/earth/earth-observatory/irans-rainbow-island-147428/)); where each crag and band of colour lies is ours.

Round 63: Baghdad opens lower, 64 m up over the shop street, on a market at the bridge before the Kufa Gate (the view from high up is still there as `high`). That al-Mansur moved the markets out of the Round City to al-Karkh, to the south-west, in 773 is known (Bosworth, Historic Cities of the Islamic World, p. 32); that one lay right before this bridge is a guess.

Round 64: Carthage opens 30 m up over the causeway to the admiral's island (the view over the sheds is still there as `ring`).

Round 65: the ships on the water have a crew (`aboard` in walks.py), a gondolier on most of Venice's gondolas. How many were on deck, and where, is a guess.

Round 66: the shore of the war harbour of Carthage is drawn all the way round (`beyond` in styles.js); how it looked there is a guess.

Round 67: the open ground between Baghdad's walls is worn earth with stones; how it looked is a guess. The water behind the ship sheds of Carthage ends under the sheds.

Round 68: round the towns the open ground is worn earth with stones (`wear` in ground-style.js), in Babylon the grass lies on it in patches (`patches`); how it looked is a guess.

Round 69: in Babylon the open ground is bare earth in washes, the grass on it in patches (`patches` in styles.js), none in the palace courts; a guess, like the green round Paris. Off Constantinople, Carthage and Hormuz no fields lie on the sea past the edge of our map (seaward.py: open water at that edge is taken to run on).

Round 70: the worn earth in and round every town lies in washes that never repeat (`patchesSteps` in yard-marks.js); how it looked is a guess. Close up, the map's own sea takes the town's water colour.

Round 71: Baghdad's bridge has piers with cutwaters and a trodden road (after the later brick bridge at Harba, 1228), some towers a mat on posts for the watch; both a guess. Everywhere the towers of a wall differ a little in width, height and colour, and its teeth are uneven.

Round 72: close up the map's own sea has the colour of the town in view (`tintRound` in city-pack.js), and the shade along the banks follows the shore lines alone.

Round 73 (bart on Baghdad: an empty desert, huge trees on the horizon, a shut gate, no battlements). Round the caliph's open court stood the palaces of his younger children, the treasury, the armoury and other offices, and further out the houses; near the palace nothing else (al-Ya'qubi, in [Le Strange, Baghdad during the Abbasid Caliphate, 1900](https://ocrdigitalfile.nvli.in/dlirepository/1388/Baghdad-During-The-Abbasid-Caliphate-ocr.pdf) and [Di Cesare 2018](https://iris.uniroma1.it/retrieve/e383531d-7bb8-15e8-e053-a505fe0a3de9/Di%20Cesare_reconstructive%20hypothesis_2018.pdf)). The number of the 24 compounds, the place and look of each, and the lanes between the houses are a guess. The gates had iron leaves and were high enough for a horseman with his lance; they stand open (`gateway`). The battlements were "circular" (Le Strange): large blocks with a rounded head (`round`); their size is a guess. The land is flat there, but it was watered farmland with palms ("among palms and near water", al-Muqaddasi), not desert: the horizon is green, its palms a third of their old size.

Round 74 (Mac check 70): fields lie round every town as far as one sees (they were left out of far ground, so bare sand showed behind Baghdad). In Baghdad the battlements on the far side are drawn simply from afar, the princes' gardens are small beds; both a guess, like the rest of those houses. Babylon's street walls are 8.5 m high (their height is not known). A single high reading in the measured skyline is smoothed away (Carthage, Venice): no mountain is that narrow.
