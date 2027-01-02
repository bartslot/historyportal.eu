# Rome city system — co-lead review

**Verdict: approve the direction. Approve M0. Hold production tracing and full kit development until M0 proves the renderer, terrain integration and data pipeline.**

Fable has the right broad architecture. Deterministic reconstruction, procedural architecture, a dated geographic database and a shared visual language with the lesson map are strong decisions.

Three things worry me most.

- **The proposed renderer assumes too much about MapLibre's framebuffer and depth buffer.**
- **The reconstruction pipeline risks producing historically convincing misinformation at industrial scale.**
- **The performance budgets describe the desired result without accounting for the actual cost of getting there.**

Biggest artistic concern: following this plan literally could produce a beautiful miniature architectural model with a watercolour filter. The approved History Lines reference has considerably more sophisticated visual hierarchy.

I inspected the available `historyportal.eu` checkout, including the approved colour anchor, `render-target.js` and quality tiers. The proposed `map-landmarks.js` and `city-fabric.js` were absent from that checkout, so their existing behaviour remains unverified.

---

# 1. Technical art direction

## 1.1 What makes this History Lines

The approved ship illustration has several characteristics worth translating directly into engine rules.

| Reference characteristic | Engine consequence |
|---|---|
| Strong foreground contours | Selective architectural ink |
| Fine, interrupted distant contours | Distance-dependent edge suppression |
| Large quiet areas of colour | Restraint in procedural texture |
| Irregularities inside material surfaces | Material-specific wash variation |
| Cool, pale distant landscape | Atmospheric perspective |
| Dark recesses and overlapping forms | Contact shade and directional shadows |
| Very selective white highlights | Reserved highlights on stone, water and roofs |

The current plan describes colours and rendering techniques well. It barely describes **composition, hierarchy and distance**.

Those determine whether Rome reads as an illustration.

At the intended camera height, the eye should find the Colosseum immediately, follow the streets towards the Forum, recognise the hills and then discover individual rooftops. Thousands of equally articulated roofs will destroy that hierarchy.

### My decision

Establish four visual priorities.

1. **Landmarks** receive strongest silhouettes, richest material separation and controlled highlights.
2. **Street networks and public spaces** receive clear negative space and continuous readable edges.
3. **Ordinary buildings** form coherent neighbourhood masses.
4. **Distant development** dissolves into painted colour and sparse roof marks.

Add atmospheric perspective from M0. Fade distant contrast, ink opacity and saturation towards the paper colour using camera-space distance.

This will probably contribute more to the History Lines resemblance than the proposed bleed shader.

## 1.2 Ink — change the decision

Screen-space outlines are a good candidate. Making them the sole primary ink system before testing is premature.

The comparison table contains several inaccuracies.

- Screen-space outlines can shimmer badly during movement.
- Object ID boundaries do not necessarily represent silhouettes.
- A depth discontinuity can be tiny along a roofline and enormous where two unrelated surfaces overlap.
- Normal discontinuities expose triangulation and low-poly facets.
- `EdgesGeometry` does not universally double vertex count.
- Wide-angle edge extraction remains expensive when applied independently to thousands of buildings.

The biggest artistic mistake would be drawing every building ID transition at full strength. A continuous row of tenements would look like ten individually outlined cardboard boxes.

### Use a hybrid ink system

| Edge | Technique | Weight |
|---|---|---|
| Outer skyline | Depth discontinuity | Strong |
| Monument silhouette | Depth plus architectural priority | Strong |
| Roof perimeter and eaves | Generated semantic edges | Medium |
| Major architectural corners | Normal discontinuity with angle threshold | Medium |
| Adjoining houses | Selective boundary | Weak |
| Roof triangulation | Suppressed | None |
| Individual tree facets | Suppressed | None |
| Distant ordinary houses | Group silhouette | Very weak |

Give the kit an explicit architectural edge vocabulary. It already knows where the ridge, eave, podium, cornice and column are.

Use that knowledge.

Generated edge strips or batched line segments will deliver more intentional drawing than asking a Sobel filter to rediscover architectural meaning.

### Change the guide buffer

The proposed normal XY, linear depth and ID layout is underspecified.

With RGBA8, a single channel of linear depth over 1,000 metres gives roughly four metres of precision. Useless for most architectural edges.

Start with:

- RGBA8 colour.
- RGBA8 guide containing octahedral normals, ink class and local boundary group.
- Sampleable depth texture, preferably 24-bit where supported.
- Nearest sampling for categorical guide channels.
- Relative depth thresholds adjusted for camera projection.

Keep actual feature IDs separate from the visual edge classification.

Require an explicit anti-aliasing strategy. Test lightweight edge-aware anti-aliasing, analytic coverage and reduced ink opacity before introducing temporal accumulation.

**Low tier:** simplified semantic edges, baked architectural accents and landmark silhouettes. Avoid generating thousands of `EdgesGeometry` objects as an emergency fallback.

## 1.3 Watercolour — simplify

The approved reference has remarkably quiet paper. Its character comes from drawing, washes, pigment variation and carefully controlled contrast.

The current proposal stacks too many effects:

- light ramp
- pooling
- contact shade
- drift
- edge darkening
- granulation
- paper grain
- bleed
- displaced ink
- ground swatches
- hatching

Together these could become visually dirty.

I would establish three distinct spatial scales.

| Scale | Effect | Coordinate system |
|---|---|---|
| Neighbourhood | Broad warm/cool wash variation | World metres |
| Building | Plaster variation, roof weathering, dampness | Local geometry |
| Paper | Fine, restrained grain | Screen space |

Never animate the paper or ink noise. Avoid screen-space displacement that crawls across architecture during camera movement.

Additional changes:

- Perform lighting calculations in linear colour space.
- Define explicit sRGB conversion at composition.
- Preserve warm highlights instead of multiplying everything towards brown.
- Use subtle transitions around the three light bands.
- Reserve genuinely clean areas of plaster, paving and paper.
- Make bleed optional, initially disabled.

Delete the checklist requirement **“no flat untextured colour anywhere.”** Quiet surfaces are essential to this style.

## 1.4 Shadows — missing a major ingredient

I disagree with eliminating directional shadows entirely.

Contact darkening anchors buildings. It cannot describe the height of the Colosseum, the depth of a portico or the shape of an aqueduct across a valley.

Without cast shadows, even well-modelled cities can look like floating architectural diagrams.

Use a fixed sun and generate inexpensive **baked directional shadow shapes**.

- Offline projected shadow masks for ordinary buildings.
- Soft painted shadow decals or terrain-aligned masks.
- Stronger contact shade beneath colonnades and arcades.
- Simple elliptical tree shadows.
- Optional higher-quality landmark shadows on capable devices.

No requirement for a continuously updated conventional shadow map.

The sun direction in the buildings, terrain wash, contact shadows and generated shadow masks must agree.

## 1.5 Ground and roads — highest artistic priority after buildings

The proposed ground is currently too dependent on cartographic styling.

A good city-builder ground surface communicates age, traffic, ownership and use. Rome should feel inhabited even with no visible people.

I would add:

- Dirt accumulating along building edges.
- Worn paving through frequently travelled areas.
- Irregular transitions from earth to stone.
- Courtyard surfaces with controlled colour variation.
- Small shaded strips beneath projecting roofs.
- Monument precincts with deliberate paving patterns.
- Street drains, steps and retaining walls where justified.

### Roads must be polygons

MapLibre's ordinary `line-width` is expressed in pixels. Real-width roads therefore require conversion or actual geographic geometry. [MapLibre style specification](https://maplibre.org/maplibre-style-spec/layers/)

Generate road surface polygons offline from the network.

Resolve intersections, widths, public squares, stairs and transitions before generating lots.

Use those same polygons for:

- Ground rendering.
- Building exclusion.
- Street frontage.
- Trees and props exclusion.
- Future pedestrian movement.
- Shadow placement.
- Historical inspection.

Keep line layers for the distant representation.

**Remove the universal 0.3 m raised block kerb.** It risks turning Rome into a modern pavement network. Use local kerbs, raised footways, steps and platforms where the urban form supports them.

Also remove universal stepping stones. They are a recognisable detail associated with particular surviving Roman streets, and should require local justification.

## 1.6 Trees — avoid the miniature railway look

Four species are enough for M1. Four silhouettes are insufficient.

Create approximately three crown variants per species, sharing trunks and material families.

- Uneven crown heights.
- Asymmetric branches.
- Sparse and full variants.
- Grouped canopy masses.
- Slightly different sun-facing and shaded foliage.
- Carefully controlled dark silhouettes.

At distance, replace individual crowns with clustered canopy representations.

Prevent visual repetition through changes in shape, not just rotation and scale.

The current placement plan also contradicts itself. Offline Poisson-disc points stored as a count and seed require regeneration at runtime.

Choose one.

**My preference:** store quantised final positions, species, size and variant. Cheap, inspectable, deterministic and easy to exclude from roads, monuments and archaeological spaces.

Allow formal rows where appropriate. Gardens and ceremonial spaces should sometimes have intentional geometry.

## 1.7 Water — art-directed river, continuous surface

One independent flat mesh per tile will produce problems with elevation, UV continuity, shoreline gaps and visible seams.

Build a river system comprising:

- Continuous centreline.
- Distance along channel.
- Left and right bank boundaries.
- Shared water elevation profile.
- Local flow direction.
- Distance-to-bank attribute.
- Authored bridge and quay connections.

Generate tiled geometry from that continuous representation.

Water strokes must follow the actual meanders. At bridges, add restrained broken highlights and shadow beneath the deck.

The Tiber palette should be tested separately from the open-sea colour. A slightly muted green-blue or silty turquoise with warm shallows could sit better within the ochres.

Avoid permanent 60 fps animation just to move river strokes. Reduced animation cadence or a static painted surface is sufficient on classroom hardware.

Treat the proposed seven bridges as a research question until individually identified, dated and classified.

---

# 2. Terrain and MapLibre integration

## 2.1 The framebuffer assumption is the largest technical risk

The available `render-target.js` creates a single unsigned-byte colour texture. It does not currently implement:

- Multiple render targets.
- A sampleable depth attachment.
- Scene depth sharing.
- Complete GL state restoration.
- Multisample resolution.
- A general map-and-city composition pipeline.

Its actual state capture stores framebuffer and viewport. Restore also imposes selected blending and depth defaults.

That is a useful starting point. The plan describes substantially greater capabilities than it currently provides.

MapLibre distinguishes custom layers using shared 3D depth from offscreen rendering through `prerender`. [CustomLayerInterface documentation](https://maplibre.org/maplibre-gl-js/docs/API/interfaces/CustomLayerInterface/)

Three separate problems need proof.

### A. Terrain occlusion

Rendering city geometry into its own depth buffer loses terrain occlusion unless the terrain depth is available or reproduced.

A building behind the Palatine could become visible through the hill.

### B. Map composition

A shader cannot safely sample colour from the same framebuffer attachment it is currently writing into.

The full-map post-pass requires a scene copy, separate target or another supported composition strategy.

### C. Labels and other layers

Putting the custom layer on top of everything can wash, obscure or incorrectly cover lesson labels, interaction markers and icons.

### Recommended rendering order

```text
Map ground and terrain
    ↓
Terrain-compatible depth representation
    ↓
City opaque geometry, landmarks, trees and water
    ↓
City ink and wash composite
    ↓
Subtle shared paper treatment
    ↓
Lesson labels, markers and interaction overlays
```

Prototype two paths.

**Path A:** shared MapLibre 3D depth with direct city rendering and restrained geometric ink.

**Path B:** separate city colour, guide and depth targets with matching terrain depth and composition.

Choose based on measured visual quality, compatibility and cost.

Never make `clearDepth()` a blanket rule for the city. That can erase precisely the information needed for terrain occlusion.

## 2.2 Terrain needs a shared geometric contract

Changing elevation resolution alone cannot solve building placement.

The engine needs one agreed elevation function used by:

- Map terrain.
- Buildings.
- Roads.
- Foundations.
- Water.
- Bridges.
- Trees.
- Generated shadows.

TINITALY 1.1 is a reasonable source candidate. Its 10 m data is explicitly available under CC BY 4.0 with required citations. [INGV TINITALY](https://tinitaly.pi.ingv.it/Download_Area1_1.html)

However, ten-metre samples cannot resolve a two-metre alley or the platform of a small temple.

Use the DEM as macro-topography. Add an engineered urban surface offline.

- Monument platforms with controlled elevations.
- Terraced lots.
- Street longitudinal profiles.
- Retaining walls.
- Authored stair connections.
- Bank and quay breaklines.
- Smooth transitions between corrected and untouched terrain.

Hard-edged height-delta polygons will otherwise produce artificial cliffs.

**Delete the universal three-metre foundation extension as a placement solution.** Keep small foundation skirts for numerical gaps. Steep slopes require actual architectural adaptation.

### Exaggeration

My choice:

- Distant map: 2×.
- Approach: progressively decrease.
- Detailed city: 1×.

Complete the transition before detailed buildings appear. Otherwise the ground moves beneath architecture during zoom.

---

# 3. Historical reconstruction and data pipeline

## 3.1 Keep 210 AD

Good decision. The Severan Marble Plan's dating supports it. Stanford places its creation between 203 and 211 CE, with approximately 10–15% surviving. [Stanford Severan Marble Plan](https://formaurbis.stanford.edu/docs/FURmap.html)

But change the promise from exact historical reconstruction to:

> Rome around AD 210, reconstructed from archaeological evidence, historical plans and clearly identified conjecture.

A map dated within that interval cannot establish the exact state of every building in 210.

## 3.2 Lanciani is evidence, not a city snapshot

Lanciani's plans combine ancient remains with later historical layers. Black represents ancient monuments, red early modern Rome and blue the city around publication. [Lanciani sheet description](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~308690~90078589%3ASheet-30--Forma-Urbis-Romae-)

Crucially, **ancient black ink does not mean AD 210**.

It can include:

- Republican construction.
- Severan buildings.
- Late imperial additions.
- Structures reconstructed by the cartographer.
- Remains belonging to different building phases.

Colour separation is useful for candidate extraction. Chronological interpretation remains a separate research task.

This matters even in M1. The Temple of Venus and Roma was restored by Maxentius following fire damage in 307. Copying later surviving architecture into the 210 model risks showing the wrong phase. [Temple of Venus and Rome](https://penelope.uchicago.edu/~grout/Encyclopaedia_romana/romanurbs/venusrome.html)

Every landmark needs a **phase-specific reconstruction note** covering position, plan, elevation, roof, decoration and uncertainty.

## 3.3 Georeferencing — change the workflow

Twelve ground-control points per sheet plus thin-plate-spline warping is too prescriptive.

Some sheets will lack enough reliable control points. Flexible warping can produce excellent local residuals while distorting intervening geometry.

Use this sequence:

1. Establish a projected metric working CRS, such as ETRS89 / UTM zone 33N with appropriate source transformations.
2. Assemble the sheet index and adjacent-sheet relationships.
3. Identify independent surveyed control wherever available.
4. Fit a similarity or affine transform first.
5. Inspect residual vectors and systematic errors.
6. Apply local nonlinear correction only where justified.
7. Validate against independent checkpoints and adjacent sheets.
8. Store transformation parameters and uncertainty.

Require median error, 95th-percentile error, maximum error and seam disagreement.

A five-metre error is larger than many proposed streets. A sheet passing that threshold cannot automatically support exact lot placement.

Classify spatial accuracy separately from historical confidence.

## 3.4 The Marble Plan needs a real pipeline

This is currently the weakest research section.

The plan mentions fragment distributions without defining how they will be measured or licensed.

Create a separate fragment evidence catalogue.

| Field | Purpose |
|---|---|
| Fragment identifier | Auditable reference |
| Placement status | Secure, proposed, disputed, unknown |
| Orientation and scale | Geometric interpretation |
| Preserved extent | Avoid treating broken edges as boundaries |
| Architectural interpretation | Shops, courts, stairs, walls, passages |
| Measured characteristics | Frontages, bays, courtyard proportions |
| Sample quality | Completeness and ambiguity |
| Permitted use | Research, derivation, reuse restrictions |

Use securely located fragments to inform corresponding areas. Use unlocated fragments for broader typological evidence where appropriate.

Do not infer district-specific probability distributions from tiny or biased samples.

Stanford explicitly restricts copying, storage, forwarding and reproduction of fragment imagery and models beyond specified uses without permission. This directly affects automated tracing and supplying imagery to external agents. [Stanford database usage conditions](https://formaurbis.stanford.edu/docs/FURdb.html)

Research access, machine processing and redistribution need separate licence decisions.

## 3.5 Regionary Catalogues — remove numerical calibration

These are fourth-century sources. The meaning of the recorded *insulae* is itself debated, making direct conversion into building counts unreliable. [Discussion of the Regionary Catalogues and insulae](https://deepblue.lib.umich.edu/bitstream/handle/2027.42/129810/9624712.pdf?isAllowed=y&sequence=2#page=167)

Use them as broad plausibility checks.

Calibrate generated neighbourhoods primarily against:

- Preserved block morphology.
- Building coverage ratios.
- Street frontage.
- Courtyard proportions.
- Estimated floor area.
- Height distributions.
- Archaeologically documented examples.
- Multiple plausible density scenarios.

Do not force a 210 reconstruction to match fourth-century totals.

## 3.6 Replace the confidence model

A single A–D field collapses several independent uncertainties.

A building can have a securely excavated footprint, uncertain function, speculative roof and unknown height.

Use separate evidence fields.

```text
identity_confidence
position_accuracy_m
footprint_confidence
date_confidence
height_confidence
appearance_confidence
reconstruction_method
source_refs[]
```

Retain A–D as a simplified classroom display classification derived from those fields.

Generated features inherit their block evidence, generator version, rule set and seed. Never assign them the apparent authority of a directly surveyed monument.

## 3.7 The time model is underdesigned

`from` and `to` are necessary. They are insufficient.

An earlier or later Rome changes:

- Building phases.
- Road alignments.
- Lot ownership and subdivision.
- Demolition and rebuilding.
- Ground levels.
- River engineering.
- Monument appearance.
- Neighbourhood density.

A new bath complex can replace a considerable area of existing fabric. Simply adding the baths creates overlapping structures.

Use persistent identities with dated versions and replacement relationships.

```text
feature_id
version_id
valid_from
valid_to
date_uncertainty
replaces[]
supersedes[]
scenario
source_refs[]
```

Define inclusive/exclusive boundaries and the BC/AD year-zero convention.

Generate validated snapshots or phase bundles offline. Share unchanged geometry across eras.

**Remove the claim that 315 is a dozen cheap additions and 120 is cheaper still.** Both require historical review and local regeneration.

## 3.8 Licensing corrections

The proposed source gate is good. Strengthen it.

- OpenHistoricalMap is CC0 except where otherwise indicated. [OHM copyright](https://www.openhistoricalmap.org/copyright)
- Overture licensing varies by theme and source. [Overture attribution](https://docs.overturemaps.org/attribution/)
- Pleiades publishes reusable data under CC BY 3.0. [Pleiades licensing](https://pleiades.stoa.org/help)
- Separating OSM-derived data into another file does not automatically resolve derivative-database obligations. Functional independence matters. [OSMF horizontal layers guidance](https://osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ/Community_Guidelines/Horizontal_Map_Layers_-_Guideline)

Record licence, upstream version, checksum, permitted transformations, attribution text, redistribution conditions and machine-processing permissions.

Automate generation of shipped credits from this manifest.

---

# 4. Urban generation and architectural kit

## 4.1 The block generator is too generic

Recursive oriented-box splitting produces believable subdivisions in certain urban patterns. Used everywhere, it risks producing a modern procedural city wearing Roman roofs.

Rome needs multiple generation grammars.

| Urban condition | Generation method |
|---|---|
| Dense commercial street | Frontage-first shop bays with deeper connected buildings |
| Tenement district | Perimeter masses with shared walls and internal courts |
| Elite residential area | Atrium and peristyle compounds |
| Difficult hillside | Terraces, stairs and retaining structures |
| Warehouse district | Repeated deep bays and service courts |
| Monument precinct | Authored platforms and circulation |
| Irregular leftover land | Yards, passages, small workshops or open ground |

Generate street frontage first. Then solve the interior.

Enforce access, minimum usable width, courtyard clearances and slope constraints.

Allow unsolved space to remain open. Every polygon does not need a building.

## 4.2 Geographic topology must precede tiles

Remove cell boundaries from the actual reconstruction logic.

Use the 500 m cells as work assignments only.

A street, monument or block crossing four cells must remain one canonical feature. Adjacent tracers should edit overlapping contexts with explicit ownership.

Build the sequence centrally:

```text
Evidence
→ Dated street graph
→ Street surfaces and public spaces
→ Terrain engineering
→ Blocks
→ Building footprints and courts
→ Architecture
→ Vegetation and props
→ Render tiles
```

Validate globally before generating delivery tiles.

## 4.3 Give the kit architectural semantics

Each piece should expose more than a triangle buffer.

Required outputs:

- Footprint and ground contact.
- Entrances and street frontage.
- Roof ridges, valleys and eaves.
- Semantic edge classification.
- Material regions.
- Shadow proxy.
- Bounding volumes.
- LOD variants.
- Placement constraints.
- Deterministic variation seed.

Architectural details I would prioritise:

1. Roof silhouette variation.
2. Deep portico and arcade recesses.
3. Shared walls without duplicated faces.
4. Visible roof openings and internal courts.
5. Podiums, terraces and stairs.
6. Selective facade articulation.
7. Irregular but coherent roof heights.

Do not make generic Roman design conventions universal historical rules. Temple arrangements, building heights and architectural restrictions require exceptions.

Aqueducts especially need a continuous hydraulic grade. Their channels cannot simply follow terrain or remain universally level.

---

# 5. Runtime, tiling and budgets

## 5.1 Keep procedural recipes, allow mixed delivery

I support procedural building generation for ordinary city fabric.

I would remove **“data, not meshes”** as an absolute rule.

Use three delivery forms:

| Content | Delivery |
|---|---|
| Ordinary city fabric | Compact procedural recipes |
| Repeated elements | Shared meshes and instance transforms |
| Complex geometry and expensive landmarks | Precomputed compressed geometry where beneficial |

Temples with straightforward parameterisation are ideal recipes. Complex intersecting roofs, historical terrain patches and unusually shaped monuments may be cheaper and safer to bake.

Benchmark both for the M1 district.

## 5.2 PMTiles does not solve geometry ownership

PMTiles is suitable for indexed, range-request-based delivery. [PMTiles documentation](https://docs.protomaps.com/pmtiles/)

The problem is standard vector-tile clipping.

A building crossing a tile boundary could be clipped into two polygons, generating:

- Duplicate walls.
- Broken roof ridges.
- Floating halves.
- Duplicate trees.
- Cracks in landmarks.
- Inconsistent random variation.

Define two distinct tile products.

**Cartographic tiles:** clipped streets, land use, stains and other MapLibre surfaces.

**Construction tiles:** complete building recipes owned by one canonical tile, with bounds, overlap references and stable identities.

Large objects such as the Circus Maximus need independent ownership and visibility handling.

Use feature IDs for deduplication. Never seed architecture from tile coordinates.

## 5.3 Zoom-15 tiles are larger than the plan implies

At Rome's latitude, a standard geographic z15 tile spans approximately 910 metres.

A dense z15 tile can therefore contain much of M1.

A 60 ms worker target for that tile includes potentially thousands of operations:

- Decoding.
- Filtering.
- Polygon triangulation.
- Roof construction.
- Attribute generation.
- Instance creation.
- Buffer packing.

Move expensive geometric decisions offline.

Consider smaller internal construction chunks around 100–250 metres, independently streamable and cullable, even if they arrive together in larger archive tiles.

## 5.4 The framebuffer memory budget already conflicts with existing tiers

The available quality configuration defines:

| Existing tier | Total VRAM budget | Target |
|---|---:|---:|
| High | 256 MiB | 60 fps |
| Standard | 96 MiB | 60 fps |
| Minimal | 32 MiB | 30 fps |
| Video | 0 MiB for this rendering path | 30 fps |

The proposed 150 MB city allocation cannot be a universal budget.

Estimated framebuffer costs alone:

| Resolution | Colour + guide + depth | With additional map colour copy |
|---|---:|---:|
| 1280 × 720 | 10.5 MiB | 14.1 MiB |
| 1920 × 1080 | 23.7 MiB | 31.6 MiB |
| 2560 × 1440 | 42.2 MiB | 56.3 MiB |
| 3840 × 2160 | 94.9 MiB | 126.6 MiB |

Assumes four bytes per attachment per pixel. Excludes multisampling, geometry, textures, MapLibre resources and transient allocations.

A Retina display makes this especially relevant.

### Proposed initial incremental city budgets

These are engineering targets pending measurement of actual remaining headroom.

| Tier | Incremental GPU target | Rendering approach |
|---|---:|---|
| High | 64 MiB | Hybrid ink, capped render resolution |
| Standard | 24 MiB | Reduced guide resolution, selective details |
| Minimal | 8 MiB | Simplified masses, geometric accents, no mandatory MRT |
| Video | Existing fallback | No live city requirement |

The city must negotiate with existing map allocations. Shared memory ownership belongs in the quality system.

## 5.5 Draw-call budgets do not match the proposed architecture

Consider nine visible tiles, each containing:

- One building batch.
- Four tree species.
- Columns.
- Water.
- Three prop categories.

Already 90 potential submissions before additional monuments, ink and shadow work.

Minimise material variants. Use shared instance pools, geometry atlases and spatial batching where useful.

Measure actual draw calls instead of assuming instancing automatically solves them.

Add budgets for:

- CPU submission time.
- GPU frame time.
- Main-thread blocking.
- Worker queue length.
- Geometry upload time.
- Resident and peak memory.
- Shader compilation.
- Decode time.
- Frame-time percentiles.

Triangle count remains useful, but a full-screen Sobel pass with multiple samples may dominate a scene containing relatively little geometry.

## 5.6 Loading in one second needs a defined experience

The opening promise and runtime budget currently conflict.

Define separate milestones for visible progress.

| Milestone | Proposed cold-load target |
|---|---:|
| Painted city footprint visible | 300 ms |
| Recognisable principal landmark and block masses | 1.0 s |
| Useful neighbourhood detail | 1.5 s |
| Remaining detailed architecture | Progressive |

Measure from the actual fly command. Specify device, viewport, bandwidth, round-trip latency and cache state.

Count terrain and all required dependencies in the user-facing result.

At 5 Mbps, transferring 1 MB alone takes approximately 1.6 seconds under ideal conditions.

Use the flight duration intelligently. Start destination prefetch immediately after selection, before reaching the relevant zoom.

## 5.7 Worker and cache architecture

Add a proper streaming scheduler.

- Prioritise destination, visible landmarks and near-camera chunks.
- Maintain bounded worker concurrency.
- Cancel superseded work.
- Reject stale responses after year or city changes.
- Limit geometry uploads per frame.
- Keep parent LOD visible until children are ready.
- Use an LRU constrained by bytes, not just a one-tile ring.
- Dispose GPU resources explicitly.
- Handle context loss and restoration.

Cache keys need source-data hash, generator version, profile version, geometry format and historical phase.

Avoid caching the same unchanged tile separately for every individual year.

The 1–2 MB whole-city prediction should remain a hypothesis until a representative square kilometre has been encoded and measured. Test quantised binary recipes against MVT before deciding the shipping format.

## 5.8 LOD transitions need redesign

Zoom alone is insufficient at 55 degrees pitch. The foreground and horizon demand different detail levels.

Drive detail primarily from projected screen size or screen-space error.

Use zoom to constrain which representations are available.

For transitions:

- Preserve silhouettes between successive LODs.
- Use shared deterministic geometry seeds.
- Apply hysteresis to avoid repeated switching.
- Keep outgoing geometry until incoming geometry is uploaded.
- Use complementary masks when dithering.
- Avoid depth conflicts between simultaneous representations.

Growing every building from zero height may feel theatrical. Test it against a calmer transition where the roof stain gains depth while the camera tilts.

I favour the latter for a history lesson.

---

# 6. Low-cost agent swarm

**Good division of responsibilities. Wrong unit of automation.**

One cheap agent per cell is likely to produce inconsistent classifications and expensive downstream reconciliation.

The expensive part is ambiguity. Cheap agents should handle repetitive, bounded decisions with objective outputs.

## 6.1 Revised assignment

| Work | Preferred executor |
|---|---|
| Download manifest and checksums | Script |
| Sheet indexing and crop extraction | Script |
| Colour separation and candidate geometry | Script |
| Spatial joins and conflict detection | Script |
| Candidate classification | Cheap vision-capable agent |
| Candidate selection from numbered overlays | Cheap agent |
| Ambiguous historical interpretation | Strong research reviewer |
| Landmark reconstruction | Strong agent with evidence review |
| Shared kit architecture | One engine owner |
| Kit variants and fixtures | Cheap or mid agent |
| Topology and geometric validation | Script |
| Deterministic screenshot generation | Script |
| Visual defect triage | Mid vision agent |
| Art direction and acceptance | Leads and Bart |

The cheap agent should usually return structured operations such as:

```text
accept candidate 184 as ancient wall
reject candidate 185 as annotation
join candidates 216 and 219
flag candidate 247 for chronology review
```

Have deterministic code generate geometry from those operations.

Avoid asking language models to reproduce large coordinate arrays.

## 6.2 Pilot the swarm before scaling

Select three contrasting test areas:

1. Monumental and well documented.
2. Dense ordinary housing.
3. Ambiguous or poorly preserved archaeological area.

Produce a manually reviewed reference sample.

Measure:

- Candidate precision and recall.
- Wrong-period acceptance.
- False street connections.
- Missed structures.
- Boundary disagreements.
- Reviewer correction time.
- Cost per accepted feature.
- Cost per accepted square kilometre.

Set the scale-up decision against the total cost of accepted work, including corrections.

A cheap agent needing extensive expert repair is expensive.

## 6.3 Add operational controls

Every task needs:

- Immutable input package.
- Versioned instructions.
- Stable candidate IDs.
- Explicit permitted edits.
- Structured output schema.
- Maximum cost.
- Retry limit.
- Failure and abstention states.
- Independent review record.

Agents should be rewarded for identifying uncertainty.

The separate accuracy reviewer should inspect original permitted evidence before seeing the tracer's justification wherever practical. Otherwise the second agent can simply inherit the first agent's assumptions.

## 6.4 Avoid parallel architectural divergence

“One kit builder per piece” is dangerous before the geometric conventions mature.

One owner first establishes:

- Units and axes.
- Winding conventions.
- Material contracts.
- Attribute layouts.
- Roof generation.
- Edge generation.
- LOD semantics.
- Instancing interfaces.
- Deterministic random generation.

Only then distribute independent pieces.

The same applies to the renderer. Shader implementation can be divided, but one owner must control the rendering pipeline and framebuffer lifecycle.

---

# 7. Testing and acceptance

The proposed screenshot gate is useful. Its current criteria are too subjective and too static.

Two frames cannot establish freedom from shimmer during a flight.

Add recorded camera paths:

- Slow lateral movement over dense roofs.
- Continuous zoom through every LOD threshold.
- Rotation around the Colosseum.
- Approach behind a hill.
- Flight under changing terrain exaggeration.
- Bridge and river crossing.
- Fast reversal during loading.
- Era change while workers are active.
- Repeated entry and exit.
- Resize and high-DPR change.

Test failure paths:

- Missing archive.
- Delayed tile.
- Corrupt geometry.
- Unsupported framebuffer.
- Worker crash.
- WebGL context loss.
- Memory-pressure downgrade.
- Offline cached revisit.

SwiftShader is suitable for deterministic functional regression. It cannot certify hardware performance.

A throttled Mac is also a poor representation of Chromebook GPU bandwidth, drivers and shared memory pressure.

**Require one real low-end Chromebook before declaring classroom performance achieved.**

### Replace the visual checklist with measurable expectations

| Existing criterion | Replacement |
|---|---|
| Ink visible everywhere | Principal forms remain legible at each viewing scale |
| No flat colour | Controlled variation with deliberate quiet areas |
| No shimmer between two frames | Recorded movement review and temporal difference checks |
| No building buried | Ground-contact geometry validation plus selected slope inspections |
| Trees never in rows | Planting appropriate to land use |
| Roof colours from palette only | Approved material inputs and controlled output range |
| Every road visible | Principal circulation readable at intended zoom |
| Nothing modern | Explicit dated exclusion fixtures |
| No pop | Recorded LOD and delayed-loading tests |

Add landmark recognition as an acceptance question. At the wide view, can someone unfamiliar with the renderer identify the Colosseum, Forum and Circus Maximus without labels?

---

# 8. Revised milestones

The current M1 combines too many unresolved technical and historical problems. M2 is enormous. M5 discovers architectural weaknesses far too late.

I would restructure.

| Milestone | Scope | Exit condition |
|---|---|---|
| **M0A — Art bench** | Invented block, ground, directional shade, trees, water, three ink variants | Approved visual hierarchy |
| **M0B — Renderer proof** | Actual lesson map, terrain, occlusion, labels, shared GL state, weak-device fallback | Stable continuous flight |
| **M0C — Evidence pilot** | Three Lanciani samples, fragment catalogue sample, agent cost benchmark | Validated reconstruction method |
| **M1A — First real street** | 200–300 m Colosseum surroundings, actual slope, one road, insulae, monument edge | Ground and architecture integrate convincingly |
| **M1B — Colosseum district** | One defined 1 km² area, full streaming and transition | Visual, historical and runtime budgets pass |
| **M1C — Architecture stress test** | One changed historical block and one synthetic second-culture district | Temporal and cultural abstractions proven |
| **M2A — Forum** | Forum Romanum, dense public architecture | Complex monument kit proven |
| **M2B — Hills** | Palatine, Capitoline, Circus Maximus | Platforms, terraces and large-object streaming proven |
| **M3 — River** | Tiber, island, bridges, Campus Martius | Continuous water and bank system proven |
| **M4 — Citywide Rome** | Remaining districts and outskirts | Complete city and evidence report |
| **M5 — Expansion** | Full second era and independent second city | Reuse economics demonstrated |

M0A could plausibly produce useful images quickly. Calling the complete M0 a same-day deliverable creates unnecessary pressure to conceal unresolved engine problems.

Also resolve the gate contradiction. Synthetic art tests should reach Bart immediately after technical sanity checks. Historical source gates apply to historical representations.

Keep `?lookTest` available as a comparison and rollback tool until the replacement passes regression tests.

---

# 9. My decisions on Bart's six questions

| Question | My recommendation |
|---|---|
| Year | **210 AD.** Strongest starting point. |
| Distant ink | **Grouped silhouettes only.** Preserve occasional landmark detail. |
| Hills | **2× distant, 1× close.** |
| Street life | **Awnings, stalls, carts, boats, statues.** Add tiny still figures as a later controlled experiment. |
| Ground | **Warm parchment, pale stone streets, restrained greens.** Let gardens provide colour relief. |
| Conjecture | **Visible to the class.** Small reconstruction disclosure with optional evidence overlay and richer teacher notes. |

I would not ask Bart to make technical decisions that M0 can settle. Show the meaningful artistic alternatives side by side.

---

# 10. Concrete edits to Fable's plan

Priority indicates when each edit must be resolved.

## P0 — Before production implementation

1. **Section 0:** change the renderer decision to a hybrid semantic and screen-space ink system pending benchmark.
2. **Section 0:** replace the exclusively procedural delivery requirement with recipes, shared instances and optional precomputed geometry.
3. **Section 0.1:** retain 210 AD, remove claims of cheap conversion to 120 and 315.
4. **Section 1:** add explicit visual hierarchy and atmospheric perspective.
5. **Section 1.2:** add baked directional shadows and architectural recess shading.
6. **Section 1.3:** replace single-channel linear depth with a sampleable depth attachment and documented guide encoding.
7. **Section 1.3:** suppress ordinary adjoining-house boundaries and unwanted triangle edges.
8. **Section 1.4:** separate map capture, city composition, paper treatment and label ordering.
9. **Section 1.4:** specify linear lighting, output colour conversion and premultiplied-alpha handling.
10. **Section 1.5:** generate canonical road polygons and resolved intersections offline.
11. **Section 1.5:** remove universal kerbs, stepping stones and three-metre foundation assumptions.
12. **Section 1.6:** define a common elevation contract, engineered platforms and correction blending.
13. **Section 1.6:** complete terrain exaggeration transition before detailed city placement.
14. **Section 2.1:** add source-specific machine processing, derivative work and redistribution permissions.
15. **Section 2.2:** introduce staged georeferencing with independent checkpoint and neighbouring-sheet validation.
16. **Section 2.2:** add a dedicated Marble Plan fragment evidence pipeline.
17. **Section 2.2:** remove direct numerical calibration to fourth-century Regionary Catalogues.
18. **Section 2.3:** split historical, positional and appearance confidence.
19. **Section 2.3:** add feature versions, replacement relationships, uncertain dates and validated historical snapshots.
20. **Section 3.1:** separate cartographic vector tiles from complete construction recipes.
21. **Section 3.2:** prove terrain occlusion before adopting independent offscreen rendering.
22. **Section 3.2:** remove unconditional depth clearing and topmost-layer assumptions.
23. **Section 3.3:** replace the universal 150 MB budget with incremental allocations within existing quality tiers.
24. **Section 4:** benchmark tracer accuracy, correction workload and cost before commissioning all cells.
25. **Section 5:** divide M0 into art, renderer and historical evidence proofs.

## P1 — Before accepting the Colosseum district

26. Add world-space wash variation, local material variation and restrained screen-space paper.
27. Make bleed and ink displacement optional quality features.
28. Add a continuous river coordinate system and terrain-compatible shoreline geometry.
29. Store final quantised vegetation positions and variant IDs.
30. Introduce multiple district-specific urban generation grammars.
31. Validate street access, frontage, court dimensions, slope and generated open spaces.
32. Define architectural kit contracts covering semantic edges, shadows, bounds and ground contact.
33. Add explicit historical-phase review for every landmark.
34. Establish canonical cross-cell ownership and global topology validation.
35. Define smaller independently cullable construction chunks.
36. Add screen-space LOD selection, hysteresis and delayed-child loading behaviour.
37. Add worker cancellation, stale-response rejection, bounded queues and per-frame upload limits.
38. Measure cold and warm loading separately, including terrain and shader compilation.
39. Add recorded temporal regression tests and genuine low-end hardware testing.
40. Keep the existing look-test route until replacement and rollback are proven.

## P2 — Before scaling to the whole city

41. Prove an archaeological replacement event within an existing block.
42. Test one alternative cultural kit before completing all Roman kit pieces.
43. Generate delivered credits automatically from source metadata.
44. Add an evidence overlay distinguishing attested, interpreted and generated architecture.
45. Establish cost-per-square-kilometre and review-time budgets.
46. Introduce citywide seam, density and historical consistency reports.
47. Profile compressed recipes against precomputed meshes using representative production data.
48. Add long-session memory and repeated-city-entry tests.
49. Document which historical features remain unresolved at each release.
50. Require explicit evidence before projecting Rome's production costs onto thousands of other cities.

---

# Final recommendation to Fable

Keep the ambition. Reduce the number of assumptions being treated as settled decisions.

**The first thing I want to see is one beautiful Roman street on a real slope, with a recognisable monument behind it, painted shadows across the paving, restrained architectural ink and a continuous flight from the existing lesson map.**

If that works on classroom hardware, with defensible historical evidence and a credible production cost, we have the foundation of an exceptional city system.

Until then, tracing ninety cells and developing the complete architectural kit would be premature.