# Rome city system: build plan

Plan lead: Fable 5.2, with Astra 6.3 as co-lead. Written 2026-12-20. Nothing in the code was changed for this plan.

The goal in one sentence: when the class flies down to Rome, the flat lesson map turns into a small painted city that looks like a History Lines drawing in 3D, with streets, trees, columns, the Tiber and the hills, built from public-domain plans of the period and loading in about a second.

## 0. Decisions up front

| Question | Decision |
|---|---|
| Anchor year | **210 AD** (late in the reign of Septimius Severus). See 0.1. |
| What ships to the browser | **Data, not meshes.** A small vector archive per city (lots, streets, land use, landmark recipes); the browser generates the low-poly geometry in a worker from a building kit. Only a few hero models are glTF. |
| Ink | **A screen-space outline pass** (normal + depth + object id) is the main ink. `EdgesGeometry` stays only as the low-tier fallback. |
| Paper and wash | One full-screen pass at the end of the custom layer, over map and city together, so 2D and 3D share one paper. |
| Ground | Stays in MapLibre (fills and lines drape on the terrain for free), restyled as a painted RTS ground. Buildings, trees, water surface and columns are three.js. |
| Lots and building types | Computed **offline** in Python and stored, so every house can be reviewed and is the same on every device. |
| Time | Every feature carries `from` / `to` years. One archive serves every era of a city. |
| Rome Reborn | Mood reference only. No frames, no models, no traced layouts. |

### 0.1 Why 210 AD

- The best primary source for ordinary streets and houses, the Severan Marble Plan, was carved between 203 and 211 AD. An anchor in that window means the plan is evidence for our year, not for a century earlier or later.
- Everything in the first milestone stands and is intact in 210: the Colosseum (before the fire of 217), the Temple of Venus and Roma (135), the Ludus Magnus, the Meta Sudans, the Colossus beside the amphitheatre. The Pantheon (c. 126), Trajan's Forum (112), Hadrian's Mausoleum (139), the Septizodium and the Arch of Septimius Severus (both 203) are all there.
- What 210 lacks: the Aurelian Walls (271-275), the Baths of Caracalla (216) and of Diocletian (306), the Basilica of Maxentius (312), the Arch of Constantine (315). Because every feature is dated, a 315 AD Rome is a later, cheap addition of about a dozen features plus the wall, not a rebuild. 120 AD is cheaper still (remove a handful).
- Consequence to accept: "the whole city within the walls" in milestone 4 means within the fourteen Augustan regions at 210, with the old Servian Wall shown only where it still stood. The famous brick wall comes with the 315 era.

## 1. The look, broken into buildable parts

Reference for all of this is the approved History Lines anchors (`resources/art/style-anchors/history-lines/anchors.json`) and the lesson map's own colours. The Rome Reborn video sets the level of polish and the camera feel only.

### 1.1 Palette (one file, `city/palette.js`, the only place colours live)

| Use | Colours |
|---|---|
| Ink | `#4e3a2a` (existing `CHART.inkColor`) |
| Plaster walls | existing five: `#ecdcb8 #e6cfa4 #efe2c6 #dfc497 #e9d6b0`, plus two ochre/red-plaster accents for about one house in eight |
| Roof tile | existing four: `#c8835f #bf7756 #cf9068 #b86f4f` |
| Travertine and marble (public buildings, columns) | `#f3ead6`, shadow side `#d9cdb4` |
| Brick and concrete (baths, warehouses, aqueducts) | `#c9976f`, `#b98562` |
| Bronze and gilding (roof of the Capitoline temple, statues) | `#b9954a` |
| Streets: basalt paving | `#8f8a80` washed light, so about `#b9b3a6` on paper |
| Squares: travertine paving | `#e4d9c0` |
| Earth, yards | `#d8c39a` |
| Garden, grove | `#a9b77c`, tree crowns `#7f9a5b` (pine), `#5f7a4e` (cypress), `#9aa77a` (olive) |
| Water | `#6babbc` (existing), deep channel `#5a9aad`, bank sand `#d9c79e` |

### 1.2 Shading

- One shared `ShaderMaterial` for all city geometry ("wash material"): vertex colour as base, **three-step light ramp** (lit, half, shade) from a fixed sun in the north-west at about 40 degrees, flat normals. No specular, no real-time shadows.
- Shade is not darker grey but a cooler, slightly bluer wash (multiply by `#cfd6e0`), as a watercolourist would paint it.
- **Pigment pooling**: darker in the lowest 30 % of a wall and under eaves (already in `city-fabric.js` as two bands; move it into the shader by height attribute so it costs no triangles).
- **Baked contact shade**: the generator writes a per-vertex "nearness to ground and neighbours" value so alleys and courtyards read darker. This replaces ambient occlusion and costs nothing at run time.
- **Wash drift**: the low-frequency noise from `map-landmarks.js` (`drift`) moves to the shader in world metres, so a wash runs across a whole street front and not per house.

### 1.3 Ink: two methods compared

| | `EdgesGeometry` lines (today) | Screen-space outline pass |
|---|---|---|
| Line width | Always 1 px (WebGL ignores wider lines). Too thin near, too heavy far: a far city turns into a dark tangle. | Chosen per pixel: about 1.5 px near, fading to 0.6 px and then to silhouettes only far away. |
| Distance | Shimmers and aliases when zoomed out. | Stable; edge strength scales with depth. |
| Cost | Doubles the vertex count, one more draw call per mesh. | One extra full-screen pass; needs a second render target with normal, depth and id. |
| Silhouettes between same-facing walls | Missed unless the angle is large. | Caught by the object id channel. |
| Hand-drawn feel | None. | Line is displaced by the paper noise, and breaks where the edge is weak: reads as a pen. |

**Decision:** the outline pass. The city renders once into an offscreen target with two attachments (WebGL2, which MapLibre already uses): colour, and a guide buffer holding normal (2 channels), linear depth and a per-building id hash. A Sobel/Roberts filter on the guide buffer gives the ink; depth edges and id edges draw full strength (silhouettes), normal edges draw lighter (creases). `EdgesGeometry` at a wide angle threshold remains for the lowest quality tier.

Use `resources/js/timemap/render-target.js` for the framebuffer and for restoring MapLibre's state; it exists for exactly this. Known trap to carry over: with terrain on, MapLibre's own target is not always the default framebuffer, so save and rebind the current binding before compositing.

### 1.4 Paper and watercolour pass

Composite pass, in this order, in one fragment shader:

1. City colour over the map, with the ink multiplied in.
2. **Edge darkening**: colour is slightly denser along the inside of ink edges and at colour boundaries (the dried rim of a wash).
3. **Granulation**: a tiling paper texture (512 px, about 40 KB) modulates density, stronger in darks.
4. **Paper grain** as a faint multiply over the whole map canvas, not only the city, at an amplitude low enough that labels stay crisp. This is what makes the map and the 3D read as one sheet.
5. Slight **bleed**: the ink mask is blurred one pixel into the wash on the shade side.

Run at full resolution on tier A and B devices and at half resolution on the school-Chromebook tier (use `timemap/quality/` tiers; do not invent a second capability check).

### 1.5 The ground (the "RTS" part)

Keep it in MapLibre so it drapes on the terrain with no work, and restyle it:

- **Land-use fills** from the city archive: paved square, street surface, yard earth, garden, grove, field, river bank, sacred precinct. Each uses a small watercolour swatch as `fill-pattern` so no fill is a flat colour.
- **Streets as ribbons**: line layers with real widths in metres (main street about 6-8 m, side street 3-5 m, alley 2 m), a pale basalt wash with an ink casing that fades below zoom 15. Stepping stones and paving joints appear as a pattern above zoom 17 only.
- **Open ground between and around**: outside the built area the ground changes to fields, market gardens, tombs along the consular roads and scattered villas, so the city does not end at a tile edge (replaces the "ragged round edge" trick in the look test).
- **Block base**: under every block the generator lays a slightly raised kerb polygon (0.3 m, three.js, same wash material), so streets read as cut between blocks. This single detail is what turns "boxes on a map" into a town.
- Foundations: every building extends 3 m below its ground point so no wall floats on a slope.

### 1.6 Hills and terrain

- Raise the elevation source to about 10 m per pixel inside the city (candidate: TINITALY 10 m, to be licence-checked by the source agent; Mapzen z14 as fallback). Today's pack stops at zoom 12, which is about 28 m per pixel and makes the seven hills soft lumps.
- **Paleo-terrain corrections**, stored as dated polygons with a height delta and a source: remove modern embankments and surface-model bumps, restore the Velia ridge (cut away in 1932), lower the valley floors that have filled since antiquity where a published figure exists. Each correction has a confidence like any feature.
- Replace the plain hillshade with a painted one: a two-tone wash (warm light, cool shade) plus contour-following ink hatching on steep slopes above zoom 12, in the style the chart already uses for ridges (`map-chart.js`).
- Keep exaggeration at 2 for the map; taper to about 1.4 above zoom 16 so tall buildings and hills keep a believable relation (taste call, see section 6).

### 1.7 The Tiber

- A three.js surface from the river polygon, one flat mesh per tile: base wash, darker channel in the middle from distance-to-bank (baked), pale rim at the banks.
- Calm animation: two slow layers of thin light strokes scrolling downstream (shader only, no geometry), amplitude low; stops when the tab is hidden or the reduced-motion setting is on.
- **Ancient banks, not today's**: the stone embankments date from 1876-1926. The river polygon for 210 is redrawn from Lanciani: wider, sandy shelving banks, Tiber Island with its travertine prow, the Emporium quays, and seven bridges. Bank strips are a land-use class with reeds and a few trees.

### 1.8 Trees and small things

- Four tree models built in code, 30-80 triangles each: umbrella pine, cypress, olive, generic broadleaf. One `InstancedMesh` per species per tile, with per-instance scale, turn and tint.
- Placement is data (Poisson-disc points with a fixed seed inside garden, grove, bank and field polygons), produced offline and stored as a count plus seed per polygon, not as points.
- Small props, all instanced and only above zoom 16: awnings over shop fronts, fountains, statues on plinths, market stalls, carts, moored boats on the Tiber. No people in the first release.

### 1.9 From 2D map to 3D city

| Zoom | What the class sees |
|---|---|
| under 10 | Flat map, city icon 90 px (as today). |
| 10-13 | Hills rise, Tiber shows, the built-up area appears as a painted stain with a fine roof-hatch pattern (2D, in MapLibre), main roads as ink lines, landmark icons shrinking to true size. |
| 13-14.5 | Block masses rise out of the stain: one extruded mass per block with a simplified roofscape, growing from height 0 to full over the zoom range while the stain fades. Fade is a dither through the paper noise, not alpha, so no sorting and it looks like paint soaking in. |
| 14.5-16 | Individual buildings replace block masses tile by tile (same dither). Trees and kerbs appear. |
| 16 and closer | Columns, shop openings, awnings, props; ink at full weight. |

Pitch follows zoom on the fly-in (0 degrees at zoom 12 to 55 at 16.6, as `FLY_PITCH` already does for a click).

## 2. Data pipeline

### 2.1 Sources and what each is used for

| Source | Use | Licence note |
|---|---|---|
| Lanciani, *Forma Urbis Romae* (1893-1901), 46 sheets at 1:1000 | Base plan: streets, ancient remains, river banks, hills | Public domain. Use a scan from a library that states so; record the scan's origin per sheet. |
| Severan Marble Plan (Stanford Digital Forma Urbis project) | Evidence for house and shop types, block patterns, the located fragments | The ancient plan is public domain; the project's photographs and database have their own terms. Read and cite, do not copy images. Only about a tenth of the plan survives, so it informs the grammar more than the map. |
| OpenStreetMap / Overture | Exact position of surviving monuments (ground control), today's river and terrain features | ODbL: attribution, and keep derived data separable. |
| Pleiades, DARMC, Ancient World Mapping Center | Names, ids, positions, roads outside the city, aqueduct routes | CC BY (check each dataset; some AWMC sets are non-commercial and must be skipped). |
| OpenHistoricalMap | Cross-check; may already hold some ancient features | CC0. |
| Regionary Catalogues (4th century lists by region) | How many houses, baths, warehouses per region: calibrates density | Ancient text, public domain; use a public-domain edition. |
| Mapzen Terrarium / TINITALY | Elevation | Open; attribution. |

A licence table lives at `resources/cities/rome/SOURCES.md` and is a release gate: no feature without a source row.

### 2.2 Steps

1. **Georeference Lanciani.** Per sheet: 12 or more control points on monuments whose remains are in OSM (Colosseum, Pantheon, Trajan's Column, theatre of Marcellus, bridge piers, wall gates). `gdal_translate -gcp` then `gdalwarp -tps`. Gate: residual under 5 m on held-back check points. Output: one cloud-optimised GeoTIFF per sheet, kept outside the web bundle.
2. **Auto-vectorise.** Lanciani printed periods in different ink colours. A script (OpenCV: colour separation, threshold, thinning, line fitting) pulls candidate wall lines and street edges per sheet. This is a draft layer, never shipped.
3. **Trace by cell.** The city is cut into 500 m cells (about 90 for the 210 city). A tracer agent gets, per cell: the warped Lanciani crop, the auto-vectors, OSM archaeology footprints, and the relevant list of named places. It does not draw freehand from an image; it selects, joins, corrects and classifies the candidate vectors and writes GeoJSON. A validator script rejects anything off-schema or topologically broken.
4. **Street network.** Start from the attested skeleton (Via Sacra, Via Lata/Flaminia, Argiletum, Vicus Tuscus, Vicus Longus, Vicus Patricius, Alta Semita, Clivus Suburanus, Via Appia, Via Tiburtina, Via Labicana and the rest), with widths. Where no street is attested, a generator adds conjectural side streets that follow contours and connect to the skeleton, marked confidence D.
5. **Blocks.** Polygonise the street network (shapely), subtract known public precincts, river and gardens.
6. **Lots.** Recursive split of each block along its long axis with street frontage (the standard oriented-box split), lot sizes drawn from a per-district distribution taken from Marble Plan fragments. Deterministic seed per block.
7. **Types.** A rule table picks a type per lot from district class, lot size, frontage and slope, calibrated so that region totals approach the Regionary Catalogues.
8. **Review, then pack.** `scripts/city/build-city-data.py` writes one PMTiles vector archive per city.

### 2.3 Schema (GeoJSON master in `resources/cities/rome/`, one file per layer)

Common fields on every feature:

```
id          stable string, e.g. "rome/street/via-sacra/3"
kind        street | block | lot | landuse | water | terrain_fix | landmark | wall | aqueduct | bridge
from, to    years (negative = BC, null = open)
source      key into SOURCES.md, plus sheet or fragment number
confidence  A | B | C | D
tracer      agent run id;  reviewed_by  reviewer run id
```

Confidence scale: **A** standing or excavated remains at a surveyed position. **B** drawn on Lanciani or a located Marble Plan fragment. **C** known from texts, position or footprint approximate. **D** conjectural infill generated by rule.

Extra fields: streets `name, width_m, paving`; lots `type, floors, seed, district`; land use `class, tree_species, tree_density`; landmarks `recipe` (kit parameters) or `model` (glb path and credit), `bearing, length_m, pleiades_id`.

### 2.4 District classes and the building kit

District classes drive the grammar: monumental centre; dense tenement (Subura, Transtiberim, Velabrum); elite houses (Caelian, Aventine, Esquiline, Quirinal); gardens (*horti*: Pincian, Esquiline edge, right bank); warehouse and port (Emporium, below the Aventine); monumental Campus Martius; barracks.

Kit pieces, all parametric functions in `resources/js/timemap/city/kit/`, each returning positions, colours and the id/height attributes, with LOD variants:

| Piece | Parameters | Notes that matter for accuracy |
|---|---|---|
| Insula (tenement) | lot polygon, floors 3-5, shops, balconies, light well | Height cap 17.7 m (Trajan's limit of 60 Roman feet). Shop openings on the street. Tile roofs, some flat. |
| Domus (town house) | lot, atrium, peristyle | One to two floors, blank street walls, roof opening over the atrium, garden court with columns. |
| Shop row, warehouse (*horreum*) | length, bays, courtyard | Brick, long barrel or tile roofs. |
| Temple | podium, columns front and side, order, round or rectangular | Stairs at the front only (Roman, not Greek). |
| Colonnade / portico | path, column spacing, one or two storeys | Columns instanced: 8-sided near, 4-sided mid, a notched slab far. |
| Basilica | nave, aisles, clerestory | |
| Arcade ring | ellipse or half circle, tiers | Shared by amphitheatre, theatres, circus ends. |
| Circus / stadium | length, width, spina | Circus Maximus is about 600 m long. |
| Baths | symmetric halls, vaults, palaestra | Cross-vault roofs. |
| Rotunda and dome | diameter, oculus | Pantheon. |
| Aqueduct arcade | path, arch span, height from terrain | Follows the ground, level channel. |
| Wall and gate, bridge, honorific column, arch, fountain, statue | | |

### 2.5 Landmarks for the 210 AD Rome

Hand-placed (footprint, bearing, recipe, dates, accuracy note in `landmarks.json` style):

- **Existing model:** Colosseum (CC BY, done).
- **Kit recipes, milestone 1:** Temple of Venus and Roma, Ludus Magnus, Meta Sudans, Colossus, Arch of Titus, the Neronian aqueduct arches on the Caelian, Temple of Divus Claudius platform, Baths of Titus and of Trajan on the Oppian.
- **Milestone 2:** Forum Romanum (Curia, Rostra, basilicas Julia and Aemilia, temples of Saturn, Castor, Vesta, Divus Julius, Antoninus and Faustina, Arch of Septimius Severus), the imperial fora with Trajan's Column and Basilica Ulpia, Capitoline temple of Jupiter, Palatine palaces with the Septizodium, Circus Maximus.
- **Milestone 3-4:** Pantheon, Theatre of Marcellus, Theatre and Portico of Pompey, Stadium of Domitian, Baths of Nero and of Agrippa, Mausoleum of Augustus, Mausoleum of Hadrian with its bridge, the other Tiber bridges and the island, Emporium and warehouses, Castra Praetoria, the aqueduct lines into the city, surviving stretches and gates of the Servian Wall.

Rule for models: **kit first.** A downloaded model is considered only where the kit reads poorly at close range (sculpture, the Colossus, perhaps the Pantheon's interior coffering, which we do not need). Any download must be CC0 or CC BY, recorded in `credits.json`, repainted by the existing `paint()` path, under 300 KB after compression, and needs Bart's typed yes as before.

## 3. Runtime

### 3.1 Files per city

```
public/map-cities/rome/
  terrain.pmtiles      elevation (exists; rebuilt at higher zoom)
  city.pmtiles         vector tiles z12-z15: streets, landuse, water, blocks (z13-14), lots (z15), landmarks
  paper.webp           shared, not per city
public/timemap/assets/landmarks/*.glb    hero models only
```

Why not baked glTF tiles or 3D Tiles: our look has no textures, so geometry is fully described by a lot polygon, a type and a seed. Rome as recipes is about 1-2 MB compressed for the whole city; as baked meshes it would be tens of MB and would need re-baking for every era and every kit improvement. 3D Tiles also brings a loader and a second tiling scheme next to MapLibre's. The worker output may be cached in the browser (Cache API) keyed by tile, year and kit version.

### 3.2 Modules

```
resources/js/timemap/city/
  city-layer.js     the custom layer: tile selection, render targets, composite. Owns the frame.
  city-worker.js    fetches a tile, filters by year, runs the kit, returns transferable buffers
  kit/*.js          parametric pieces (pure functions, unit-tested with vitest)
  wash-material.js  shading   |  outline-pass.js  ink + paper   |  palette.js
  ground-style.js   the MapLibre layers for ground, streets, stain
  trees.js, water.js, props.js
```

`map-landmarks.js` keeps what it does well (icons far out, click and fly, city packs, terrain) and hands the close-up to `city-layer.js` from `FABRIC_ZOOM`. Landmarks and city geometry render into the same offscreen target in one frame so they hide each other correctly and share ink. `city-fabric.js` and `?lookTest` are removed when milestone 1 is accepted. The traps already solved stay as rules: layer on top of the style, `resetState()` after drawing, clear depth over terrain, ground sampled outside footprints.

Placement: geometry is built in metres around each tile's centre, one model matrix per tile, so precision holds anywhere on the globe.

### 3.3 Level of detail and budgets

| Zoom | Geometry | Triangles in view | Draw calls | New bytes to load |
|---|---|---|---|---|
| 10-13 | none (2D stain, icons) | landmarks only | under 5 | city.pmtiles header + low tiles, under 150 KB |
| 13-14.5 | block masses | under 150 k | under 12 | under 250 KB |
| 14.5-16 | buildings LOD1 (no openings, columns as slabs), trees | under 400 k | under 40 | under 400 KB per screen |
| 16+ | buildings LOD0, columns, props | under 600 k | under 60 | glb heroes lazy, under 300 KB each |

Further budgets: first fly-in to the Colosseum adds under 1 MB beyond terrain; first buildings on screen within 1.5 s of the fly starting on a mid-range laptop; worker build under 60 ms per zoom-15 tile; 60 fps on Bart's Mac, 30 fps on the Chromebook tier with the half-resolution pass; GPU memory under 150 MB; one merged mesh per tile per material, instancing for columns, trees and props; tiles outside the view plus one ring are disposed.

### 3.4 Thousands of cities and many eras

- A city is a folder and one entry in the catalogue; nothing in the runtime is Rome-specific. Culture-specific things are data: a **kit profile** (roof pitch, materials, house types, tree species) per culture and period, e.g. `roman-imperial`, later `medieval-north-european`, `tang-chinese`.
- Three levels of city, so thousands are affordable: **Tier 1** traced from a period plan (Rome, then a few). **Tier 2** generated from a published outline: walls, main streets, landmarks placed by hand, the rest by rule. **Tier 3** fully generated from a point, a population figure and terrain, clearly marked as a typical town of the period.
- Eras are filters on `from`/`to`. A change over time is an event on a feature (built, burnt, rebuilt, demolished), so the time slider needs no second dataset.
- The far-out icon and its click-to-fly are already per city.

## 4. The agent swarm

| Role | Model class | Does | Hands off |
|---|---|---|---|
| Leads (Astra 6.3 + Fable 5.2) | top | Own this plan, cut work into tickets with acceptance tests, decide disputes, do the final look review against the anchors, talk to Bart | tickets, gate decisions |
| Source and licence agent | mid | Finds scans and datasets, fills `SOURCES.md`, checks every licence | source table |
| Georeferencer | mid | Control points, warps, residual report per sheet | warped sheets + report |
| Tracers, one per 500 m cell | cheap (Haiku-class), many in parallel | Clean and classify auto-vectors into schema GeoJSON | cell GeoJSON |
| Schema validator | script, no model | Topology, schema, dates, source keys | pass or reject with reasons |
| Accuracy reviewer | mid, separate from tracers | Checks each cell and each landmark against the sources: does it exist in 210, is the footprint right, is the type plausible; writes the accuracy note | signed review per feature set |
| Kit builders, one per piece | mid for the piece, cheap for variants and tests | A parametric function, its LODs, unit tests (triangle count, closed mesh, deterministic), a turntable screenshot | piece + tests |
| Look and shader agent | top or mid | Wash material, outline and paper pass, ground style, water | shots at the fixed cameras |
| Lot and grammar agent | mid | Block split, type rules, calibration to the regionary counts | stats report + overlay |
| Perf checker | cheap + scripts | Runs the budget script, reports numbers | budget table per build |
| Screenshot reviewer | mid | Compares the fixed shots with the checklist below | pass or a list of defects with crops |

**Gates, in order. Nothing skips one.**

1. **Source gate:** every feature has a source row with a checked licence.
2. **Data gate:** validator passes; georeference residuals under 5 m; reviewer has signed each cell.
3. **Accuracy gate, before anything is shown to Bart:** no feature outside its years at 210; every landmark has an accuracy note; conjectural share reported per region.
4. **Look gate:** fixed camera list (`tests/playwright/city-shots.json`: zooms 12, 13.5, 15, 16.6, top-down and tilted, three places). Rendered in headless Chromium with SwiftShader in the cloud container for every change; the same list on Bart's Mac, headless with the real GPU, before a milestone is called ready.
5. **Perf gate:** budgets in 3.3 measured on the Mac run and on a throttled profile for the Chromebook tier.
6. **Bart:** sees shots and a preview link only after gates 1-5.

**Screenshot checklist** (each item yes or no, with a crop when no): ink visible and even at all four zooms, no shimmer between two frames; no flat untextured colour anywhere; streets readable as streets from zoom 14.5; no building floating or buried on a slope; no building in the river or on a street; roofs and walls from the palette only; trees present and not in rows; the Tiber has banks and no modern embankment; the 2D to 3D change shows no pop; nothing modern (no today's street grid, no Via dei Fori Imperiali, no Victor Emmanuel monument footprint); frame matches the History Lines anchors side by side.

All reviews run on Claude agents. No step depends on ChatGPT. The History Lines picture rule (two passes in ChatGPT) concerns drawn pictures and does not apply here, because the 3D look is made by shaders; if a painted swatch or paper texture is wanted from the History Lines skill, that is a separate request to Bart.

## 5. Milestones

**M0. Look bench (smallest, can be shown the same day).** A harness page (`timemap/__harness__`) with a 300 m invented block: wash material, outline pass, paper pass, kerbs, a street, one insula row, one temple front with columns, five trees, a strip of river. No real data. Deliverable: six shots and a short clip. Purpose: Bart judges the look before any tracing is spent.

**M1. One kilometre around the Colosseum, 210 AD.** Lanciani sheets for that area georeferenced; about four cells traced and reviewed; streets as ribbons, blocks, lots, insulae and domus; Temple of Venus and Roma, Ludus Magnus, Meta Sudans, Colossus, Arch of Titus, the aqueduct arches; the valley terrain fixed (Velia restored); pines and cypresses; the 2D to 3D transition; budgets met. Replaces `?lookTest`. Deliverable: the fixed shots, a preview link, the accuracy notes, the perf table.

**M2. Forum, Palatine, Capitoline, Circus Maximus.** Kit grows by basilica, circus, honorific column, arch, palace composite. The Forum is the hardest test of the temple and colonnade pieces. Deliverable as M1 for this area, plus the far view from the Aventine.

**M3. The Tiber and the Campus Martius.** Ancient river polygon with island, bridges and quays; water shader final; Pantheon, theatres, stadium, mausolea, Emporium and warehouses. Deliverable: river fly-along shots.

**M4. The whole city of 210.** All remaining cells traced and reviewed; conjectural streets filled; regional calibration report against the Regionary Catalogues; aqueducts into the city; fields, tombs and villas outside; full-city perf run. Deliverable: Rome complete, with a per-region confidence map.

**M5. Second era and second city.** Rome 315 AD (Aurelian Walls, Baths of Caracalla and Diocletian, Basilica of Maxentius, Arch of Constantine) to prove the time model; one Tier 2 city in another kit profile to prove the system is not Rome-shaped. Then the "three cities, three eras" target from the earlier strategy.

Each milestone ends with gates 1-5 and one message to Bart.

## 6. Risks and open questions

**Risks the team handles**

- *Most ordinary streets and houses of ancient Rome are unknown.* The city will be largely conjectural outside the monumental areas. We say so: confidence per feature, a per-region share, and a plain line in the lesson ("houses are a reconstruction"). The alternative, leaving gaps, would not look like a city.
- *Agents tracing from scans make things up.* Hence tracers only edit machine-extracted vectors, a script validates, and a different agent reviews against the source.
- *The outline pass on weak devices.* Half resolution and the `EdgesGeometry` fallback are in the plan from the start; the perf gate runs the Chromebook profile every milestone.
- *Post-pass inside a MapLibre custom layer.* State restore is the known failure; `render-target.js` exists for it. M0 proves it with terrain on before anything else is built.
- *Licence drift.* Stanford's images, some AWMC data and ODbL share-alike each have conditions. The source gate blocks, and OSM-derived data stays in separate layers.
- *Modern terrain under an ancient city.* Corrections are dated, sourced polygons; where no figure is published we leave today's ground and mark it.

**For Bart (taste only)**

1. **Year.** We chose 210 AD because the marble plan is from then. It means no Aurelian Wall and no Arch of Constantine in the first Rome; both come with the 315 version in M5. Fine, or do you want 315 first?
2. **How much ink far away?** Silhouettes only when zoomed out (calmer, more like a painted map), or lines on every building at all distances (busier, more like a pen drawing)?
3. **Hills.** Keep them twice life-size close up (dramatic, but buildings look small on them), or ease towards real height as you get near?
4. **Life in the streets.** Awnings, stalls, boats and statues yes. People: none, a few still figures, or later?
5. **Colour of the ground.** Warm paper with pale streets (closer to the 2D drawings) or greener and more "game board"? M0 will show both side by side.
6. **Conjecture label.** Should the class see a small note where houses are reconstructed, or only the teacher?
