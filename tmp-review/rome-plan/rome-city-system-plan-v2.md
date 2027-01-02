# Rome city system: build plan v2

Leads: Fable 5.2 and Astra 6.3. Written 2026-12-20. Replaces `rome-city-system-plan.md` (v1). Astra's review is `astra-review.md`; every one of its 50 edits is answered in Appendix A. No repo code was changed for this plan.

**Goal.** When the class flies down to Rome, the flat lesson map turns into a small painted city that reads as a History Lines drawing in 3D: streets, trees, columns, the Tiber, the hills. Rome is shown "around AD 210, reconstructed from archaeological evidence, historical plans and clearly marked conjecture" (Astra's wording, adopted).

**What v2 changes in one paragraph.** We stop treating the renderer, the sources and the costs as settled. M0 is no longer an invented block on a bench; it is one real street on a real slope with the Colosseum behind it, reached in one flight from the lesson map. Tracing the city and building the full kit wait until M0 and a small evidence pilot pass.

Words used below: **verified** means I checked it in the repo or by arithmetic today. **Unverified** means it comes from memory or from Astra's review and nobody on the team has checked the source yet. Section 8 lists every unverified claim.

---

## 1. Decisions

| Topic | v2 decision | Status |
|---|---|---|
| Anchor year | 210 AD. A later or earlier Rome is a separate reviewed job, not "a dozen cheap additions". | decided |
| Promise | "Rome around 210", with conjecture marked. Not an exact snapshot. | decided |
| Ink | **Drawn edges that the kit generates on purpose** (eave, ridge, corner, podium, column), with a weight per edge class. A screen-space outline pass is a later option, built only if M0's ink fails the look review. | decided for M0 |
| Render path | **Path A first:** draw straight into MapLibre's frame with its shared depth, no offscreen target. Path B (own colour + guide + depth targets) is prototyped only if Path A cannot give the look. | M0 proves it |
| Shadows | Painted, baked, fixed sun. Ground shadows are polygons draped by MapLibre; walls in shadow are darkened in the vertex colours. No shadow map. | decided |
| Attention order | 1 landmark, 2 streets and squares, 3 houses as neighbourhood masses, 4 distance fades to paper. | decided |
| Watercolour | Three scales only (section 2.3). Quiet, clean areas are wanted. Bleed and ink wobble are not built. | decided |
| Ground | Stays in MapLibre (drapes for free). Streets are real polygons, not map lines. | decided |
| Hills | 2x life-size far out, real height (1x) before houses appear. | decided, Bart may object |
| Delivery | Recipes for ordinary houses, shared instances for repeated parts, baked meshes where a recipe is dearer. Measured on the Colosseum district before choosing a format. | M1 decides |
| Time model | Features have versions with `valid_from`, `valid_to`, `replaces`. Snapshots per era are built and checked offline. | decided |
| Agents | Scripts find shapes. Cheap agents only accept, reject, join or flag numbered candidates. Three pilot areas are measured before any scale-up. | decided |
| Memory | Extra GPU memory for the city: 64 / 24 / 8 MiB on the high / standard / minimal tier, to be confirmed by measurement. | target |
| Classroom proof | One real low-end Chromebook before anyone says "runs in class". | decided |
| Rome Reborn | Mood reference only. No frames, models or traced layouts. | decided |

---

## 2. The look

Reference: the approved anchors in `resources/art/style-anchors/history-lines/anchors.json` and the lesson map's colours. The palette table of v1 section 1.1 stands and moves to one file, `resources/js/timemap/city/palette.js`.

### 2.1 Hierarchy of attention

| Priority | What | Ink | Colour | Detail |
|---|---|---|---|---|
| 1 | Landmark (Colosseum) | Strongest silhouette, creases at the arches | Richest material split, a few clean highlights | Full |
| 2 | Streets and squares | One continuous edge where paving meets buildings | Pale, quiet, with painted shadows | Clear empty space |
| 3 | Ordinary houses | Eaves and block corners only; **no line between two houses that share a wall** | One wash running across a street front | Roofs vary, walls calm |
| 4 | Distance | Group silhouette, then nothing | Fades to paper colour | Roof marks only |

**Distance fade.** From about 1.3 to 3 times the camera-to-centre distance, colour, contrast and ink opacity move towards the paper colour. Both leads expect this to do more for the History Lines look than any filter.

### 2.2 Ink

What the look test does today (verified in `city-fabric.js` and `map-landmarks.js`): one merged mesh for all houses and one `EdgesGeometry` over it at a 30 degree threshold, one opacity for every edge, always 1 px wide. That is two draw calls, so Astra's worry about thousands of edge objects does not apply. Its artistic point does: every box is outlined equally, so a street reads as a row of cardboard boxes.

| Edge class | Weight | Drawn |
|---|---|---|
| Landmark silhouette and main creases | 1.4 | always |
| Eave and roof perimeter facing a street | 1.0 | near and middle |
| Block corner, podium, cornice, column | 0.6 | near |
| Ridge, hip | 0.4 | near only |
| Wall between adjoining houses, roof triangulation, tree facets | 0 | never |

Each kit piece returns its edges with a class. They are drawn as camera-facing quads (width in pixels, set in the vertex shader), depth tested, with a small bias towards the camera. Width and opacity shrink with distance. Nothing is animated, so nothing crawls.

If a screen-space pass is built later (Path B), it follows Astra's spec: RGBA8 colour, RGBA8 guide (octahedral normal, ink class, boundary group), a real depth texture, nearest sampling for class channels, and a stated anti-aliasing method.

### 2.3 Wash: three scales, and quiet areas

| Scale | Effect | Space | Where it lives |
|---|---|---|---|
| Neighbourhood | Slow warm/cool drift across a whole street front | world metres | wash shader (the `drift` function from `map-landmarks.js`) |
| Building | Plaster variation, pooling at the wall foot and under eaves, roof weathering | per house | vertex colour and a height attribute |
| Paper | Fine static grain, low amplitude | screen | one overlay over the whole map |

Rules: light is computed in linear colour and converted to sRGB once at the end. Three light steps (lit, half, shade) with soft joins. Shade is cooler, not browner. Clean plaster, clean paving and bare paper are kept on purpose. The v1 checklist line "no flat untextured colour anywhere" is deleted. Edge darkening, granulation, bleed and ink displacement from v1 section 1.4 are dropped until someone shows the picture needs them.

### 2.4 Painted shadows

One sun for everything: azimuth 315 degrees (north-west, the map's existing hillshade direction), altitude 50 degrees. It is a drawn-map convention, not the real sky. It lives in `palette.js` and is read by the wash shader, the shadow script and the hillshade.

| Shadow | How | Cost at run time |
|---|---|---|
| On paving and ground | Offline: each footprint swept along the sun by height / tan(altitude), all unioned, footprints cut out. Shipped as polygons, drawn as a MapLibre fill (cool violet-grey, about 28 % opacity) with a blurred line for a soft edge. Drapes on the terrain for free. | one fill layer |
| On a wall or roof that stands in another building's shadow | Offline: test each wall midpoint against the shadow polygons, store a shade value, the kit cools and darkens that wall. | none |
| Under porticoes, arcades, eaves | Darker band in the vertex colours. | none |
| Trees | One soft ellipse each, in the same fill layer. | none |

Known limit: a shadow does not bend up a wall. Accepted for this style.

### 2.5 Ground and streets

- **Street surfaces are polygons** built offline from the street network: widths, junctions, squares and steps resolved before any lot is cut. The same polygons are used for drawing, for keeping buildings and trees off the street, and for placing shadows. Line layers remain only for the far view. (MapLibre line widths are in pixels, which is why v1's "ribbons with widths in metres" could not work as written.)
- **No kerb around every block, no stepping stones everywhere, no 3 m foundation under every house.** Kerbs, raised footways, steps and platforms appear only where the place supports them. Houses get a 1 to 1.5 m skirt against small gaps; steep ground gets terraces and steps.
- Signs of use, all in the ground layers: earth gathering along wall feet, a paler worn band down the middle of a busy street, uneven joins between earth and stone, a shaded strip under projecting roofs, deliberate paving around monuments.
- Outside the built area the ground turns to fields, gardens, tombs and villas, so the city does not stop at a tile edge.

### 2.6 Hills and terrain

Verified in the repo: the elevation pack stops at zoom 12 (about 28 m per pixel at Rome), exaggeration is fixed at 2, and the elevation data is a surface model, so the Colosseum itself is in it as a 30 m bump. To cope, `map-landmarks.js` samples the street around a footprint and clears the depth buffer before drawing buildings. Consequence: today a building behind a hill would show through it.

| Rule | Detail |
|---|---|
| One height for everything | Map terrain, houses, streets, water, bridges, trees and shadows read the same surface. For M0 that surface is MapLibre's own terrain mesh (what is actually drawn). From M1 an offline "urban surface" adds monument platforms, terraced lots, street profiles, retaining walls and bank lines on top of the elevation data, with soft joins. |
| Bare ground | The elevation data must not contain buildings. Then the depth clear goes and hills hide what is behind them. |
| Exaggeration | 2 up to zoom 12, falling to 1 by zoom 13.3, finished before houses appear at 13.5. Houses are built only after it reaches 1, because their heights are baked at build time. |
| Resolution | About 10 m per pixel in the city. Candidate: TINITALY 10 m (licence and "bare ground" both unverified). Fallback: Mapzen zoom 14. |
| Painted relief | Two-tone wash (warm light, cool shade). Hatching on steep slopes is optional and off until judged. |

### 2.7 Trees, water, small things

- **Trees:** four species, about three crown shapes each, sharing trunks. Final positions, species, size and shape are stored (no seed-and-count). Rows are allowed in formal gardens. Far away, crowns merge into canopy masses.
- **Tiber (M3):** one continuous river model (centreline, both banks, distance along the channel, distance to bank, one water level profile), cut into tiles afterwards. Strokes follow the bends. Static or slow animation only. Colour tested apart from the sea colour. The list and dates of bridges in 210 is a research task, not a given.
- **Props:** awnings, stalls, carts, boats, statues, fountains, from zoom 16. No people in the first release.

### 2.8 From map to city

| Zoom | What the class sees |
|---|---|
| under 10 | Flat map, city icon (as today). |
| 10 to 13.3 | Hills rise and then settle to real height, Tiber shows, built-up area as a painted stain, main roads as ink lines. |
| 13.5 to 14.5 | The stain gains depth as the camera tilts: block masses, landmark clear. No "growing from the ground" by default (Astra's calmer option; the growing version can be shown beside it). |
| 14.5 to 16 | Houses replace block masses; trees, shadows. The outgoing version stays until the incoming one is uploaded. |
| 16 and closer | Columns, shop openings, awnings, props; ink at full weight. |

Detail is chosen by zoom band plus size on screen, with hysteresis so nothing flickers at a threshold.

---

## 3. Data and history

### 3.1 Sources (all licence statements unverified until the source agent signs them)

| Source | Use | What must be recorded before use |
|---|---|---|
| Lanciani, *Forma Urbis Romae* (1893-1901) | Candidate lines for streets, remains, banks | Scan origin per sheet; public-domain statement of the holding library |
| Severan Marble Plan | Evidence for house and shop forms | Read and cite only. Stanford's terms are reported to restrict copying, storing and forwarding their images and models, so no Stanford image goes to an agent or into a pipeline until that is cleared. |
| OpenStreetMap / Overture | Position of surviving monuments; stand-in street line for M0 | ODbL. Putting OSM-derived data in a separate file does not by itself settle the share-alike duty. Overture terms vary by theme. |
| Pleiades, DARMC, AWMC | Names, ids, roads outside the city | Licence per dataset |
| OpenHistoricalMap | Cross-check | "CC0 except where marked" |
| Regionary Catalogues | Broad plausibility only | Not a calibration target: fourth-century lists, and what they count as an *insula* is debated |
| TINITALY / Mapzen | Elevation | Licence, citation text, whether bare ground |

`resources/cities/rome/SOURCES.md` holds, per source: licence, version, checksum, allowed changes, attribution text, redistribution terms, and whether machine processing is allowed. The shipped credits are generated from it (the map already shows model credits through a source attribution; verified in `map-landmarks.js`).

### 3.2 Lanciani is evidence, not a picture of 210

Lanciani is reported to print ancient remains in black, early modern Rome in red and his own day in blue (unverified). Even if so, **black means "ancient", not "standing in 210"**: it mixes Republican, Severan and late imperial work and his own restorations. Colour separation gives candidates; dating is separate research.

So every landmark gets a **phase note** before it is modelled: position, plan, height, roof, decoration, and what is uncertain, for the state around 210. Example to check first: the Temple of Venus and Roma was reportedly rebuilt by Maxentius after a fire in 307, so what survives may show the wrong phase (unverified).

### 3.3 Pipeline

1. **Georeference in stages.** Metric working grid (for example ETRS89 / UTM 33N). Sheet index and neighbours. Independent control points. Similarity or affine fit first; look at the residuals; local bending only where justified. Report median, 95th percentile, maximum and seam error per sheet, and keep the transform. A 5 m error is wider than many streets, so position accuracy is stored per feature and limits what a sheet may be used for.
2. **Candidates by script.** Colour separation, thinning, line fitting. Every candidate gets a stable number. Never shipped.
3. **Decisions by cheap agents.** They see a numbered overlay and return operations only: `accept 184 as ancient wall`, `reject 185 as annotation`, `join 216 and 219`, `flag 247 for dating`. Code turns operations into geometry. No agent writes coordinate lists. "Not sure" is a valid and welcome answer.
4. **One city, not ninety cells.** The 500 m cells are work parcels only. A street or block crossing four cells stays one feature with one owner. Build order, done centrally: evidence, dated street graph, street surfaces and squares, urban surface, blocks, footprints and courts, architecture, trees and props, tiles. Checked as a whole before tiling.
5. **Streets.** Attested skeleton first; conjectural side streets follow the ground and are marked as generated.
6. **Blocks and buildings, by district grammar.** Frontage first, interior second. Space that cannot be solved stays open as a yard.

| Urban condition | Method |
|---|---|
| Commercial street | Shop bays on the front, deeper buildings behind |
| Tenement district | Perimeter masses, shared walls, inner courts |
| Elite houses | Atrium and peristyle compounds |
| Hillside | Terraces, steps, retaining walls |
| Warehouses | Repeated deep bays, service courts |
| Monument precinct | Authored platform and approaches |
| Leftover land | Yards, passages, workshops, open ground |

Checks: street access, minimum width, court clearance, slope. Density is judged against block shape, coverage, frontage, court sizes and excavated examples, in more than one plausible scenario.

7. **Marble Plan evidence catalogue** (starts small, in the pilot): fragment id, placement status, scale and orientation, preserved extent, reading (shops, courts, stairs), measured frontages and bays, sample quality, permitted use. Built from published literature and our own notes until image terms are cleared. No per-district statistics from tiny samples.

### 3.4 Schema changes from v1

Common fields: `feature_id`, `version_id`, `kind`, `valid_from`, `valid_to`, `date_uncertainty`, `replaces[]`, `source_refs[]`, `tracer`, `reviewed_by`. Year convention: astronomical years (1 BC = 0), `valid_from` inclusive, `valid_to` exclusive.

Evidence fields instead of one A-D letter:

| Field | Landmarks | Generated houses |
|---|---|---|
| `identity_confidence`, `footprint_confidence`, `date_confidence`, `height_confidence`, `appearance_confidence` | each filled | inherited from the block |
| `position_accuracy_m` | filled | from the block |
| `reconstruction_method` | surveyed / traced / interpreted | `generated`, with rule set, generator version and seed |

A-D remains only as the simple label the class sees, derived from these. A generated house can never look as certain as a surveyed monument. Seeds come from the feature id, never from a tile.

### 3.5 Kit

One owner first fixes the contract; only then are pieces handed out. Contract: units and axes, winding, attribute layout, materials, roof and edge generation, LOD meaning, instancing, seeded randomness. Each piece returns: triangles, **edges with class**, material regions, footprint and ground contact, entrances and frontage, a shadow shape, bounds, LODs. The v1 piece list (section 2.4) stands as the eventual set. Roman conventions are defaults with exceptions, not laws. Aqueducts follow a continuous water gradient, neither the terrain nor a level line.

Priorities for the eye: varied roof outlines, deep portico and arcade shade, shared walls without doubled faces, visible courts, podiums and steps, sparing facade detail.

---

## 4. Runtime

### 4.1 Render order

Verified trap in `map-landmarks.js`: a custom 3D layer in the middle of the style split MapLibre's terrain drape and the hills lost their shading, so the layer sits on top and can cover labels. Astra wants labels and lesson markers above the city. Both are met only if a position is found that keeps the drape whole.

| Step | M0 answer |
|---|---|
| Ground, streets, shadows | MapLibre fills, below the city layer |
| City (houses, landmark, trees, ink) | One custom 3D layer, shared depth, no offscreen target |
| Paper grain | One static overlay above the canvas |
| Labels and markers | Test: city layer placed just below the first symbol layer. If the hillshade stays correct, keep it there. If not, stay on top and re-check which labels matter. |

Path B (offscreen colour, guide, depth; composite; a copy of the map colour) is specified in Astra's review sections 1.2 and 2.1 and is built only if needed. `render-target.js` today offers one byte colour target and saves only framebuffer and viewport (verified); Path B would have to extend it.

### 4.2 Tiles and loading

- **Two tile products.** Map tiles: clipped streets, land use, stains, shadows, for MapLibre. Building tiles: whole recipes, each owned by one tile, with bounds and stable ids, so no house is cut in half. Big objects (Circus Maximus) are owned on their own.
- **Chunks of 100 to 250 m** for building and culling, even if several arrive in one request. A zoom-15 tile is about 910 m wide at Rome (verified by arithmetic), which is most of the Colosseum district.
- **Scheduler (M1):** destination and near chunks first, bounded workers, cancel what is no longer needed, drop stale answers after a year or city change, cap uploads per frame, keep the parent until children are ready, a byte-bounded cache, explicit disposal, context-loss handling. Cache keys: data hash, generator version, profile, format, era.
- Prefetch starts at the click, not when the camera arrives.

### 4.3 Budgets (targets until measured)

| Tier (`timemap/quality/tiers.js`) | Whole-map GPU budget today (verified) | City's extra share | City rendering |
|---|---:|---:|---|
| high | 256 MiB | 64 MiB | full ink classes, capped render resolution |
| standard | 96 MiB | 24 MiB | fewer ink classes, fewer props |
| minimal | 32 MiB | 8 MiB | masses, landmark, eave ink only |
| video | 0 | none | no live city |

Path A needs no screen-sized buffers, which is the main reason it comes first: at 1920 x 1080, colour + guide + depth alone cost about 24 MiB (Astra's table, arithmetic verified).

| Loading step, cold, from the fly click | Target |
|---|---:|
| Painted city footprint | 0.3 s |
| Landmark and block masses | 1.0 s |
| Useful street detail | 1.5 s |
| The rest | progressive |

Every figure is reported with device, viewport, bandwidth, latency and cache state, and counts terrain and shader compile. Also measured: draw calls (real, not assumed), CPU submit time, GPU frame time, main-thread stalls, upload time, peak memory, frame-time percentiles. The v1 figures (150 MB, 1-2 MB for all Rome, 60 ms per tile, draw-call table) are withdrawn as unproven.

### 4.4 Other cities

The three levels of city from v1 (traced, outlined, generated) remain the idea. The claim that this makes thousands affordable is withdrawn until Rome's real cost per square kilometre is known and one small district in another culture's profile has been built (M1C).

---

## 5. Agents

| Work | Done by |
|---|---|
| Downloads, checksums, sheet index, crops, colour separation, candidates, spatial joins, conflicts, topology, screenshots | Script |
| Accept / reject / join / flag on numbered overlays | Cheap agent with vision |
| Unclear dating or reading | Strong research reviewer, who sees the evidence before the tracer's reasons |
| Landmark phase notes and reconstruction | Strong agent, evidence reviewed |
| Kit contract, render pipeline and framebuffer lifecycle | One owner each |
| Kit variants, fixtures, tests | Cheap or mid agent |
| Sorting visual defects | Mid agent with vision |
| Art direction and acceptance | Leads, then Bart |

Every task has: a frozen input package, versioned instructions, stable candidate numbers, a list of allowed edits, an output schema, a cost cap, a retry limit, an "abstain" state, and an independent review record.

**Pilot before scale (M0-E).** Three areas: monumental and well documented; dense ordinary housing; unclear remains. A hand-checked reference for each. Measured: precision and recall of candidates, wrong-period accepts, false street joins, misses, disagreements at parcel edges, reviewer minutes, cost per accepted feature, cost per accepted square kilometre. The decision to scale uses total cost including corrections.

**Gates.** Look tests on invented or stand-in data go to Bart as soon as they are technically sound, labelled as look tests. The source, data and accuracy gates of v1 section 4 apply to anything presented as history. Performance is certified only on real hardware; SwiftShader in the cloud is for function, and a throttled Mac does not stand in for a Chromebook.

---

## 6. M0: one street, one slope, one monument, one flight

**What Bart sees.** He clicks the Rome icon on the lesson map. One unbroken flight takes him down to a paved street that climbs a real slope near the Colosseum. Houses step up the hill with varied tile roofs, their shadows lie across the paving, the ink is strong on the Colosseum and quiet on the houses, and the far end of the view fades to paper.

**What M0 is not.** Not history yet. The street line is today's street on an ancient corridor, used as a stand-in; lots and houses are invented by rule. It is labelled "look test" and lives only behind `?lookTest=street`. The existing `?lookTest` stays untouched for comparison.

**Street.** Chosen in task 1 by measured slope, from these candidates (positions approximate and from memory, unverified):

| | Street | Why | Doubt |
|---|---|---|---|
| A | Today's Via Claudia corridor, coming down the Caelian from the south to the Colosseum square (about 12.4935, 41.8857 to 12.4925, 41.8886) | Looks downhill at the Colosseum; the great terrace of the Temple of Claudius on one side | Whether houses stood on the other side in 210 |
| B | Today's Via di San Giovanni in Laterano corridor, east of the Colosseum (about 12.4945, 41.8897 to 12.4985, 41.8890) | The Colosseum closes the view; Ludus Magnus and the San Clemente remains lie on it | Gentle slope |
| C | Clivus Scauri on the Caelian | Steep, a surviving ancient street with excavated houses | Colosseum is to the side, not behind |

### M0 task list

**Data (offline, Python, `scripts/city/`)**

1. **Pick the street.** `scripts/city/m0_profile.py`: sample elevation every 10 m along candidates A, B, C from the existing `public/map-cities/rome/terrain.pmtiles`; print length, rise, grade. Take the first candidate with at least 4 % grade over 200 m and a clear line of sight to the Colosseum (12.492346, 41.890267). Snap its centreline to the OSM way; record the way id and ODbL credit.
2. **Better hills for the patch.** Extend `scripts/build-city-pack.py` with `--close-bbox` and `--close-maxzoom 14` to add zoom 13-14 elevation for about 2 km around the Colosseum. Source: TINITALY 10 m if the licence check (task 16) passes, else Mapzen zoom 14. Flatten the elevation inside the Colosseum footprint to its surrounding street level so the bump is gone. Unverified: whether MapLibre falls back to the zoom-12 parent where a zoom-14 tile is absent; test it, and if it does not, write zoom 13-14 for the whole bbox.
3. **Build the scene file.** `scripts/city/m0_street.py` writes `public/map-cities/rome/m0-street.json` (target under 150 KB) with:
   - `street`: polygon from the centreline (shapely buffer, 5 to 6 m wide, flat caps), one side alley, and the paved apron around the Colosseum;
   - `worn`, `dirt`: a centre band polygon and wall-foot strips;
   - `lots`: 40 to 70 lots, frontage first: walk each street side, frontage 6 to 14 m, depth 12 to 25 m, shared side walls, about one in seven left open as a yard; each lot has `id`, polygon, `floors` 2 to 5, `roof` (gable, hip or lean-to), `shops` (true on the street side), `seed` from the id, `front` (door point on the street);
   - `shadows`: every footprint swept along sun azimuth 315, altitude 50 (offset on the ground = height x 0.84, towards the south-east), unioned, footprints cut out; the Colosseum as an ellipse 188 x 156 m, bearing 115.7, 48 m high; one ellipse per tree;
   - `wall_shade`: per lot wall, 0 to 1, from testing the wall midpoint against the shadows;
   - `trees`: 8 to 14 stored positions with species (umbrella pine, cypress), size and crown variant;
   - `view`: the end camera (centre on the street, zoom 18, pitch 62, bearing along the street towards the Colosseum).

**Code (new files under `resources/js/timemap/city/`; small hooks in two existing files)**

4. `palette.js`: all colours from v1 section 1.1, the paper colour, `SUN = { azimuth: 315, altitude: 50 }`, ink weights per edge class.
5. `house-kit.js`: `buildHouse(lot, groundY, wallShade)` returns `{ positions, colors, heights, edges }`. Walls from the lot polygon with **no wall on a side shared with a neighbour**; roof by type with 0.4 m overhang; shop openings as dark inset rectangles painted on the street wall (no extra geometry); pooling as a `height` attribute, not extra bands. `edges` is a list of `[ax, ay, az, bx, by, bz, class]`: eave on street sides 1.0, block corner 0.6, ridge 0.4, shared walls none. Pure function, vitest: closed footprint, deterministic for a seed, triangle count under 120 per house.
6. `wash-material.js`: one `THREE.ShaderMaterial`. Vertex: pass colour, flat normal (`dFdx`/`dFdy` of position in the fragment shader), `height`, and `gl_Position.w`. Fragment, in linear colour: three light steps from `SUN` with soft joins; shade multiplied by a cool tint; pooling from `height`; neighbourhood drift from world x,z (port `drift` from `map-landmarks.js`); then mix towards paper by `smoothstep(1.3, 3.0, w / uCenterW)`; end with `#include <colorspace_fragment>`. Opaque, depth write on. Fade-in between zoom 13.5 and 14.3 by discarding against a fixed screen hash (no alpha, no sorting).
7. `ink-lines.js`: one instanced mesh, one instance per edge (`start`, `end`, `weight`). The vertex shader projects both ends, offsets the quad sideways in screen space by `weight x uPx x clamp(uCenterW / w, 0.35, 1.0)` pixels, pulls it slightly towards the camera, and passes a distance fade; fragment is ink colour with that opacity. One draw call for all houses, one for the landmark if its edges are converted.
8. `trees.js`: two species x three crown variants built in code (30 to 80 triangles), two `InstancedMesh`es, same wash material, no ink.
9. `ground-style.js`: `addStreetGround(map, data, beforeId)` adds GeoJSON sources and fill layers below the city layer: street paving, worn band, dirt strips (blurred line), then `shadows` (fill, cool violet-grey, opacity about 0.28, plus a 2 px blurred line at the edge). All drape on the terrain.
10. `street-scene.js`: `buildStreetScene(data, origin, groundAt)` calls the kit per lot, merges all houses into one mesh, builds ink and trees, returns one `THREE.Group` with `userData.uniforms` (`uCenterW`, `uPx`). Each house stands at the elevation of its `front` point, with a 1.5 m skirt, so roofs step up the slope.
11. **Hook in `map-landmarks.js`** (smallest possible change): when the address has `lookTest=street` and the city entry has `street_m0`, fetch that file, call `addStreetGround`, and use `buildStreetScene` where `buildFabric` is used now. Each frame set `uCenterW` (the w of the map centre on the ground: element 15 of main matrix x `modelMatrix(center, elevation)`) and `uPx`. Add `street_m0` and its `view` to the Rome entry in `landmarks.json`.
12. **Terrain in the same file:** exaggeration by zoom, 2 at zoom 12 or less down to 1 at 13.3, applied in steps of 0.25 on `zoom` events (measure the cost of `setTerrain`; if it stutters, step only at `moveend` during user moves and on a timer during a flight). Build the street scene only when exaggeration is 1 and `queryTerrainElevation` answers at the origin. With the Colosseum bump flattened (task 2), **remove `clearDepth()` on this path** and check that the hill hides houses behind it.
13. **Flight and zoom:** in `lesson-map.js` raise `LANDMARK_MAX_ZOOM` from 17 to 18.5 when `lookTest=street` (at zoom 17 a 5 m street is only about 11 px wide; verified by arithmetic). In the landmark click handler, when a `view` exists, fly to it in one `flyTo` (about 7 s, pitch and bearing included) and start fetching `m0-street.json` at the click.
14. **Layer position test:** try adding the city layer just below the first symbol layer; compare the hillshade with the top-of-style position (the harness method: read pixels inside a render pass). Keep whichever leaves the hills correct; note the result in the file's header comment.
15. **Paper overlay:** one static paper texture (512 px, tiling) as a CSS layer over the map canvas with multiply blending at low opacity, off with `?paper=0`. If it costs frames on the Chromebook it goes.

**Checks**

16. **Sources:** read and record the real terms for TINITALY and the OSM way; write the first rows of `resources/cities/rome/SOURCES.md`. Until done, the patch uses Mapzen.
17. **Numbers** (Bart's Mac, and the Chromebook when there is one): frame time during the flight (median and 95th percentile), draw calls added (target 6 or fewer), triangles (target under 40 k), extra GPU memory (target under 8 MiB), bytes loaded after the click, time from click to first house.
18. **Recorded moves,** Playwright, headless: the full flight; a slow sideways pan over the roofs; a zoom from 13 to 18 and back; a half turn around the Colosseum. Reviewed for shimmer, popping, floating or buried houses, and anything seen through a hill.

### M0 acceptance pictures

All at 1600 x 900, saved to `/mnt/project-files/map-landmarks/m0/`.

| # | Shot | Passes when |
|---|---|---|
| 1 | Zoom 12, flat: where the flight starts | Map unchanged; hills at 2x; no houses |
| 2 | Zoom 14, pitch 35, mid-flight | Colosseum is the first thing seen; houses are one calm mass; hills at real height; no pop in the clip around this point |
| 3 | **Hero:** end of flight, looking along the street to the Colosseum | The eye goes Colosseum, then street, then roofs; shadows lie on the paving; no line between adjoining houses; clean areas of paving and plaster exist; far end fades to paper |
| 4 | Same place, from the side, pitch 45 | Roofs step with the slope; no house floats or is buried; the skirt does not show |
| 5 | Straight down, zoom 17.5 | Street is a shape with width, not a line; shadows all point the same way; no kerb outline around the block |
| 6 | Looking back uphill, a hill behind houses | Nothing shows through the hill |
| 7 | Hero beside the approved History Lines anchor | Leads agree it belongs to the same hand |
| 8 | Hero beside today's `?lookTest` at the same camera | Clearly better |
| clip | The whole flight from the click, 10 to 12 s | One continuous move, no stall longer than 100 ms, no visible loading step |

M0 is done when the eight pictures and the clip pass the leads' review, the numbers in task 17 are reported for the Mac, and the picture set has gone to Bart. The Chromebook numbers may follow, but nothing is called classroom-ready without them.

---

## 7. Milestones after M0

| Milestone | Scope | Done when |
|---|---|---|
| **M0** | Section 6 | Look, slope, shadows and flight approved |
| **M0-E** evidence pilot (runs beside M0) | Three Lanciani sample areas georeferenced in stages; a small fragment catalogue; the agent cost measurement of section 5 | The method and its cost per square kilometre are known |
| **M1A** | The M0 street redone on the Lanciani line with phase notes for what stands beside it | First piece shown as history; source, data and accuracy gates pass |
| **M1B** Colosseum district | One fixed square kilometre: streaming, transition, building tiles, recipes measured against baked meshes | Look, history and budgets pass on real hardware |
| **M1C** stress test | One block with a dated replacement; one small invented district in a second culture's profile | Time model and profiles proven |
| **M2A** Forum | Forum Romanum and imperial fora | Dense public architecture works |
| **M2B** Hills | Palatine, Capitoline, Circus Maximus | Platforms, terraces, very large objects work |
| **M3** River | Tiber, island, bridges, Campus Martius | Continuous water and banks work |
| **M4** City | Remaining districts and the outskirts; per-region evidence report; list of what is unresolved | Rome complete |
| **M5** Expansion | A second era of Rome; a second city | Reuse cost shown with real numbers |

Later acceptance adds: recorded camera paths through every threshold; failure cases (missing archive, late tile, worker crash, context loss, memory pressure, offline revisit); long sessions and repeated entry; and one plain question: can someone who has never seen the renderer name the Colosseum, the Forum and the Circus Maximus from the wide view without labels?

---

## 8. Unverified claims carried in this plan

| Claim | From | To be checked by |
|---|---|---|
| Lanciani prints ancient in black, early modern in red, his own day in blue | Astra | Source agent, on the scans |
| Lanciani: 46 sheets at 1:1000, public domain | v1 | Source agent |
| Marble Plan carved 203-211; 10-15 % survives | Astra, v1 | Reviewer |
| Stanford restricts copying, storing and forwarding fragment images and models | Astra | Source agent |
| TINITALY 10 m is CC BY 4.0; whether it is bare ground | Astra / me | Source agent (task 16) |
| OHM is CC0 except where marked; Pleiades CC BY 3.0; Overture varies by theme; OSMF guidance on separate layers | Astra | Source agent |
| Temple of Venus and Roma rebuilt by Maxentius after a fire in 307 | Astra | Phase note |
| What stood in 210: dates of every monument listed in v1 sections 0.1 and 2.5, the fire of 217, the Colossus beside the amphitheatre | v1 | Phase notes |
| Velia cut away in 1932; Tiber embankments 1876-1926 | v1 (the second is also in the repo's own note) | Reviewer |
| Insula height cap of 60 Roman feet under Trajan | v1 | Reviewer |
| "Seven bridges" in 210 | v1 | Research task (M3) |
| The three M0 street candidates: positions, what stood on them, slopes | me, from memory | Task 1 and M1A |
| MapLibre shares terrain depth with a 3D custom layer well enough to drop the depth clear | implied by a comment in `map-landmarks.js`, not tested | Task 12 |
| MapLibre uses the parent tile where a higher elevation tile is missing | me | Task 2 |
| A custom layer below the symbol layers keeps the terrain drape whole | me | Task 14 |
| Changing terrain exaggeration during a flight is cheap enough | me | Task 12 |
| City extra memory of 64 / 24 / 8 MiB fits beside the map | Astra | Task 17 |

Verified today: the contents and behaviour of `map-landmarks.js`, `city-fabric.js`, `render-target.js`, `quality/tiers.js` and `landmarks.json` as described; the tier budgets; zoom-12 elevation at about 28 m per pixel; a zoom-15 tile at about 910 m; the framebuffer sizes in Astra's table; the look-test file holds 2,921 boxes in 122 KB.

---

## 9. For Bart (taste only)

Both leads already agree on: hills at real height close up; awnings, stalls, carts, boats and statues in the streets; warm paper ground with pale streets. These are shown in M0 and need no answer unless you dislike them.

1. **Year.** 210 AD means no Aurelian Wall and no Arch of Constantine in the first Rome. Fine?
2. **Ink far away.** We propose outlines on the landmark and the street edge, and only a soft group outline on distant houses. Fine, or do you want every house drawn?
3. **Shadows.** Soft and pale (a wash), or darker and crisp (more like a game)? M0 can show both.
4. **People.** None now. Later: still none, or a few tiny still figures?
5. **Conjecture.** May the class see a small "reconstruction" note, or only the teacher?
6. **Chromebook.** Which model do your schools use, and can one be lent for the test?

---

## Appendix A. Astra's 50 edits

Tally: 39 accepted, 11 adapted, 0 rejected whole. The parts turned down inside "adapt" rows are named.

| # | Edit | Decision | Why |
|---|---|---|---|
| 1 | Hybrid semantic + screen-space ink, pending benchmark | Accept | M0 goes further: drawn edges only; the screen pass is built only if they fail. |
| 2 | Recipes, shared instances, optional baked geometry | Accept | "Data, not meshes" was a rule where a measurement belongs. |
| 3 | Keep 210; drop "cheap" 120 and 315 | Accept | New baths replace streets; each era needs review. |
| 4 | Visual hierarchy and fade with distance | Accept | The largest gap in v1. |
| 5 | Baked directional shadows, recess shade | Accept | Done as draped polygons plus baked wall shade. |
| 6 | Depth texture and documented guide buffer | Adapt | Right, but only needed for Path B; M0 uses no guide buffer. Spec kept in 2.2. |
| 7 | No ink between adjoining houses or on triangulation | Accept | The look test inks every box edge alike (verified); this is its main fault. |
| 8 | Separate map capture, city composite, paper, label order | Adapt | No capture in Path A. Label order is limited by a verified trap (mid-style layer broke the terrain drape); task 14 tests the one position that might satisfy both. |
| 9 | Linear lighting, sRGB at the end, premultiplied alpha | Accept | In the wash shader spec. |
| 10 | Street polygons and resolved junctions offline | Accept | Map lines are in pixels; polygons also serve lots and shadows. |
| 11 | No universal kerbs, stepping stones, 3 m foundations | Accept | Local only; 1 to 1.5 m skirt. |
| 12 | One elevation contract, platforms, blended corrections | Adapt | Accepted as the rule. For M0 the contract is MapLibre's own terrain mesh, since that is what is drawn; the offline urban surface starts at M1. |
| 13 | Finish the exaggeration change before houses appear | Accept | Also required by the code: house heights are baked at build time. |
| 14 | Machine-processing, derivative and redistribution terms per source | Accept | In SOURCES.md. |
| 15 | Staged georeferencing with checkpoints and seam checks | Accept | Replaces "12 points and a spline". |
| 16 | Marble Plan fragment evidence pipeline | Adapt | Catalogue accepted, started small in the pilot and built from literature; no Stanford images in the pipeline until terms are cleared. |
| 17 | No numeric calibration to the Regionary Catalogues | Accept | Plausibility check only. |
| 18 | Split confidence into separate fields | Adapt | Full set on landmarks; generated houses inherit from their block rather than carry eight fields each. |
| 19 | Versions, replacements, uncertain dates, checked snapshots | Adapt | Accepted, with `replaces` only (`supersedes` says the same thing) and `scenario` added when a second scenario exists. |
| 20 | Map tiles apart from whole building recipes | Accept | Stops houses being cut at tile edges. |
| 21 | Prove terrain occlusion before offscreen rendering | Accept | M0 task 12, shot 6. |
| 22 | No unconditional depth clear, no fixed topmost layer | Adapt | The clear is not blanket today: it runs only with terrain on, because the elevation data contains the Colosseum as a bump (verified). It goes once the ground is bare. Topmost stays until task 14 passes. |
| 23 | Tiered extra-memory budgets instead of 150 MB | Accept | 64 / 24 / 8 MiB, to be measured. |
| 24 | Measure tracer accuracy and cost before all cells | Accept | Pilot M0-E. |
| 25 | Split M0 into art, renderer, evidence | Adapt | Renderer proof and first real street are merged into M0, as Astra's closing request asks; evidence pilot runs beside it. The invented-block bench is turned down: `?lookTest` already serves as the "before" picture. |
| 26 | World wash, local variation, restrained paper | Accept | The three scales in 2.3. |
| 27 | Bleed and ink displacement optional | Accept | Not built at all for now. |
| 28 | Continuous river system | Accept | M3. |
| 29 | Store final tree positions and variants | Accept | Removes the seed-and-count contradiction. |
| 30 | Several district grammars | Accept | M0 builds frontage-first only. |
| 31 | Validate access, frontage, courts, slope, open space | Accept | In 3.3. |
| 32 | Kit contract: edges, shadows, bounds, ground contact | Accept | One owner first. |
| 33 | Phase review for every landmark | Accept | Phase note before modelling. |
| 34 | Cross-cell ownership, whole-city topology check | Accept | Cells are work parcels only. |
| 35 | Smaller cullable chunks | Accept | 100 to 250 m, tuned in M1B. |
| 36 | Screen-space LOD, hysteresis, late children | Adapt | Zoom band plus size on screen with hysteresis; a full screen-space-error system is more than three levels need. |
| 37 | Worker cancel, stale rejection, bounded queues, upload caps | Accept | M1B. |
| 38 | Cold and warm load measured apart, incl. terrain and shaders | Accept | In 4.3. |
| 39 | Recorded motion tests and a real low-end device | Accept | Needs a Chromebook from Bart. |
| 40 | Keep `?lookTest` until the replacement is proven | Accept | M0 uses `?lookTest=street`. |
| 41 | Prove a replacement event inside a block | Accept | Moved forward to M1C. |
| 42 | Test another culture's kit before finishing the Roman one | Adapt | A small invented district with a changed profile, not a second full kit. |
| 43 | Credits generated from source metadata | Accept | Extends what the map already does. |
| 44 | Evidence overlay: attested, interpreted, generated | Adapt | Built for teachers; whether the class sees it is Bart's question 5. |
| 45 | Cost and review-time budgets per square kilometre | Accept | From the pilot. |
| 46 | Citywide seam, density and consistency reports | Accept | M4. |
| 47 | Profile recipes against baked meshes on real data | Accept | M1B. |
| 48 | Long-session and repeated-entry memory tests | Accept | From M1B. |
| 49 | Document what stays unresolved per release | Accept | M4 deliverable. |
| 50 | Evidence before projecting costs to thousands of cities | Accept | Claim withdrawn in 4.4. |

Points in the review that the two files Astra could not see change:

- "Thousands of `EdgesGeometry` objects": not the case. The look test merges all houses and builds one. The fault is equal weight, not count.
- "`clearDepth()` as a blanket rule": it is conditional and has a cause (bump in the elevation data). The fix is bare ground, then removal.
- "Custom layer on top covers labels": true, and chosen on purpose after the mid-style position broke the hill shading. Hence a test, not a simple reorder.
- Sun: the existing light is already from the north-west, matching the hillshade at 315 degrees, so one shared sun is a small step.
- Year filter and credits: `standsIn(lm, year)` and a credit line through a map source already exist and are reused.
