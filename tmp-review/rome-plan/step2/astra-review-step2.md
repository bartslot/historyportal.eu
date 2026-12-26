# Art direction review — Ancient Rome, step 2

**Overall resemblance: 4.5/10.**

Recognizably same scene. Good foundation. Colosseum placement, terracotta palette and street direction already working.

Biggest gap: target feels like hand-inked architectural illustration with transparent watercolour washes. Current frame feels like low-poly city rendered with flat materials and edge detection.

Three things dominate that difference.

- Wrong foreground building composition and scale.
- Missing illustrated surface detail and line quality.
- Broken roof geometry and primitive vegetation.

All coordinates below refer to the 1672 × 941 hero frame. Static screenshots establish visible defects. Actual flicker, z-fighting and floating geometry require camera-motion or depth-buffer inspection to confirm.

# 1. Ranked issues and fixes

## P0 — Biggest resemblance killers

### 01. Foreground composition fundamentally different

**Impact: 10/10**

Target has two strong architectural walls framing an open, inviting street. Our foreground dominated by broad roof planes, blank gables and buildings facing away from camera.

| Landmark | Target | Current |
|---|---:|---:|
| Main left façade starts | x390 | x650 |
| Main left roofline | y280 | y520 |
| Street disappears | y310 | y240 |
| Street width at bottom | ~440px | ~230px |
| Colosseum top | y20 | y50 |
| Colosseum bottom | y270 | y240 |

Main left building especially important. Target shows broad, detailed street-facing elevation. Current shows enormous blank end wall and narrow oblique elevation.

**Fix**

- Manually author hero blocks along first 80–120 metres of street.
- Rotate left frontage toward camera.
- Move nearest left street corner approximately 250px left in projection.
- Increase main left building height until eaves reach y280–320.
- Reposition right foreground block to expose more street-facing elevation.
- Fit geometry against target screen-space landmarks.
- Lock Colosseum alignment while adjusting foreground.

Camera adjustment alone unlikely to solve this.

### 02. Street too narrow, straight and deep

**Impact: 10/10**

Target street sweeps gently right toward Colosseum. Current resembles narrow drainage channel running through city.

Target has clear foreground, middle distance and destination. Current perspective compresses most street life into thin central strip.

**Fix**

- Replace straight road segments with continuous spline.
- Widen visible foreground carriageway approximately 70–90%.
- Introduce broad, gentle S-curve.
- Shift middle-distance street centre right by approximately 80–100px.
- Generate building setbacks from same spline.
- Adjust camera bearing and pitch after road shape established.
- Preserve uninterrupted sightline toward arena.

### 03. Broken, overlapping foreground roofs

**Impact: 10/10**

Most obvious geometry failure in hero.

Visible around lower-left quadrant:

- Large triangular cream gap beneath roof around `(310,755)`.
- Multiple roof planes crossing around `(150–550,580–850)`.
- Ridge running diagonally through unrelated roof.
- Roof terminating halfway across another roof.
- Large peach surfaces obscuring tiled surfaces.
- Disconnected eaves and inconsistent roof heights.
- Roof edges apparently suspended above adjacent structures.

Similar problems across middle-left block around `(450,380)`.

**Fix**

- Generate roofs from actual building footprints.
- Union connected footprints before generating shared roofs.
- Use straight-skeleton roof generation for complex polygons.
- Generate explicit ridge, hip, valley and eave geometry.
- Clip intersecting roof polygons.
- Add gable infill extending precisely to roof underside.
- Give roof slabs physical thickness.
- Validate roof meshes for intersections, open boundaries and duplicate faces.
- Manually model nearest 10–15 roofs.

No shader can rescue broken roof topology.

### 04. Missing hand-drawn ink language

**Impact: 10/10**

Target ink defines almost everything. Current ink mostly outlines selected mesh edges.

Target has:

- Uneven line weight.
- Slight hand movement.
- Dark exterior silhouettes.
- Fine internal construction lines.
- Broken secondary strokes.
- Tapered line endings.
- Local dark accents.
- Fine hatching beneath overhangs.
- Reduced contrast with distance.

Current has:

- Rigid mechanical lines.
- Stair-stepped diagonals.
- Missing edges.
- Dotted edges.
- Abrupt line termination.
- Similar treatment of important and unimportant edges.

**Fix**

Build dedicated illustration renderer with three line layers.

| Line type | Width at 1672px | Treatment |
|---|---:|---|
| Primary silhouettes | 1.6–2.2px | Dark warm brown |
| Structural edges | 0.9–1.4px | Slight variation |
| Surface detail | 0.4–0.9px | Broken, softer |

Use depth/normal edges combined with authored architectural strokes. Apply deterministic world-space stroke variation, subtle pressure changes and distance attenuation.

Render at higher internal resolution before downsampling.

### 05. Roof tiles look like repeated grids

**Impact: 9.8/10**

Target roofs consist of individual overlapping convex terracotta tiles. Each tile catches light differently.

Current roofs resemble flat surfaces with translucent rectangular grid texture.

Missing:

- Rounded tile profiles.
- Overlapping courses.
- Dark curved tile ends.
- Deep seams.
- Individual tile silhouettes.
- Ridge caps.
- Irregular spacing.
- Chipped edges.
- Local colour variation.
- Shadows underneath tile rows.

**Fix**

Three roof LODs.

- **Near:** Instanced curved tile geometry with visible thickness and open ends.
- **Medium:** Custom tile shader with height, cavity, normal and ink masks.
- **Far:** Filtered watercolour roof texture with simplified ridge and eave lines.

Use approximately 18–25cm visible tile width and 30–40cm exposed length as starting art-direction dimensions. Match projected tile density to target.

Add rounded ridge caps and individual dark semicircles along eaves.

### 06. Trees look like temporary geometry

**Impact: 9.8/10**

Left umbrella pine around `(410,195)` looks like angular green canopy on forked brown stick.

Cypress around `(295,300)` looks like extruded polygon.

Right pine almost entirely buried behind roofs.

Target trees provide major stylistic identity.

**Fix**

Build dedicated Mediterranean vegetation assets.

**Umbrella pine**

- Curved, tapering trunk.
- Multiple visible branching levels.
- Wide flattened canopy.
- Several overlapping foliage clusters.
- Irregular scalloped silhouette.
- Dark ink around branch intersections.
- Fine leaf marks concentrated near canopy edges.
- Warm yellow-green upper foliage.
- Desaturated olive underside.

**Cypress**

- Narrow tapered silhouette.
- Uneven vertical lobes.
- Broken outer contour.
- Dark central strokes.
- Fine upward foliage marks.

Use illustrated foliage cards or clustered meshes with authored ink masks.

### 07. Walls lack watercolour character

**Impact: 9.5/10**

Current walls read as uniform cream polygons. Target walls have luminous plaster, exposed paper, mineral staining and delicate wear.

Missing:

- Uneven pigment.
- Subtle cracks.
- Plaster chips.
- Warm ochre patches.
- Pale edges.
- Local discolouration.
- Fine grain.
- Dirt near architectural joints.

**Fix**

Layer procedural and authored textures.

1. Off-white plaster base.
2. Large-scale transparent ochre washes.
3. Medium-scale pigment blooms.
4. Fine paper granulation.
5. Sparse crack and chip decals.
6. Cavity staining around openings and beneath roofs.

Anchor architectural detail in object space. Add extremely subtle screen-space paper texture as final pass.

Avoid uniform noise across entire image.

### 08. Missing foreground architectural richness

**Impact: 9.5/10**

Target main building contains most visual storytelling. Current equivalent largely empty.

Target includes:

- Multiple distinct storeys.
- Projecting horizontal mouldings.
- Stone window surrounds.
- Shutters.
- Deep shop openings.
- Wooden balconies.
- Braces.
- Furniture.
- Pots.
- Roof overhang shadows.
- Weathered plaster.

Current foreground buildings largely boxes with windows.

**Fix**

Create modular architectural kit with actual depth:

- Cornices and string courses.
- Stone lintels.
- Projecting sills.
- Recessed windows.
- Timber shutters.
- Timber balcony assemblies.
- Ground-floor shop modules.
- Eave assemblies.
- Doorway surrounds.

Prioritize nearest façades. Detail density should fall naturally with distance.

### 09. Colosseum vertically compressed

**Impact: 9/10**

Horizontal placement surprisingly close. Width nearly correct.

| Measurement | Target | Current |
|---|---:|---:|
| Width | ~530px | ~518px |
| Height | ~250px | ~190px |
| Width/height | 2.12 | 2.73 |
| Centre X | ~1095px | ~1100px |

Current arena feels squat. Bottom arcade largely hidden.

**Fix**

- Preserve horizontal placement.
- Increase projected visible height approximately 25–30%.
- Raise upper silhouette approximately 30px.
- Reveal lower arcade through foreground roof adjustments.
- Check actual model proportions, ground elevation and camera perspective before scaling geometry.
- Match target ellipse curvature.

### 10. Lighting too flat and uniformly warm

**Impact: 9/10**

Target has clear directional sunlight and cool, transparent shadows. Current buildings mostly receive similar warm illumination.

Target shadow on right side of street creates strong depth cue. Current shadow appears grey, fragmented and geometrically arbitrary.

**Fix**

- Establish consistent sun direction matching target.
- Use warm ivory direct light.
- Use cool lavender-grey ambient shadows.
- Add baked or screen-space contact occlusion.
- Strengthen shadows beneath eaves, balconies and shutters.
- Add directional hatching to selected shaded surfaces.
- Preserve bright paper-white highlights.
- Remove excessive yellow ambient fill.

---

## P1 — Major architectural and rendering differences

| # | Impact | Visible issue | Concrete fix |
|---|---:|---|---|
| 11 | 8.9 | Large blank right façade around `(1250,560)` dominates scene. | Rotate and subdivide building. Expose side elevation, windows, courtyard and shop frontage. |
| 12 | 8.9 | Windows resemble brown rectangles pasted onto walls. | Recess openings 15–25cm. Add reveals, dark interiors, sills and lintels. |
| 13 | 8.8 | Colosseum arches too shallow and repetitive. | Model deep arch tunnels, intrados, piers and recessed shadow surfaces. |
| 14 | 8.8 | Shops barely visible from camera. | Widen ground-floor openings and realign shopfronts toward visible street. |
| 15 | 8.7 | Roof texture disappears across large peach patches. | Inspect per-face UVs, material assignment, tangent orientation and overlapping roof meshes. |
| 16 | 8.7 | Street paving resembles modern Voronoi procedural texture. | Use irregular hand-drawn paving atlas with flatter stones, finer joints and selective colour variation. |
| 17 | 8.6 | Balconies appear tangled, tiny and visually detached. | Model complete assemblies with deck thickness, wall anchors, posts, braces and consistent perspective. |
| 18 | 8.6 | Courtyards largely missing from intended composition. | Author two visible peristyle courtyards in foreground blocks. |
| 19 | 8.5 | Roof silhouettes unnaturally straight and razor thin. | Add fascia, tile thickness, rounded ridge caps and slight construction irregularities. |
| 20 | 8.5 | Brown window interiors lack target's fine diagonal shading. | Use directional hatch shader inside recessed openings. |
| 21 | 8.4 | Nearly every building shares same cream colour. | Introduce controlled plaster palette varying ivory, pale sand, chalk and weathered ochre. |
| 22 | 8.4 | Street-level scale difficult to read. | Establish common dimensions for doors, storey heights, shutters, furniture and masonry. |
| 23 | 8.3 | Roof courses inconsistent in scale between buildings. | Use metric UV projection aligned to each roof slope. |
| 24 | 8.3 | Distant buildings fade into featureless yellow blocks. | Retain simplified roof outlines, window marks and light atmospheric washes. |
| 25 | 8.2 | Foreground roof occludes most left street façade. | Lower or move nearest roof out of composition. |
| 26 | 8.2 | Missing continuous stone curb and sidewalk construction. | Generate segmented curb stones along road spline with bevels, joints and occasional chips. |
| 27 | 8.1 | Colosseum attic resembles repetitive panel fence. | Add pilasters, masonry joints, cornices, recessed panels and varied watercolour wash. |
| 28 | 8.1 | Trees clip into buildings or disappear behind roofs. | Validate canopy clearance and place trees inside authored courtyard footprints. |
| 29 | 8.0 | Building forms too regular and suburban. | Generate connected urban blocks with shared party walls and varied frontage widths. |
| 30 | 8.0 | Little visual distinction between structural stone, plaster, wood and clay. | Give each material separate pigment, edge, grain and hatching treatment. |

## P2 — Geometry defects and technical artifacts

These particularly hurt perceived production quality.

| # | Impact | Location / defect | Fix |
|---|---:|---|---|
| 31 | 8.0 | Lower-left roof cuts diagonally through adjacent roof. | Boolean clip or regenerate shared roof structure. |
| 32 | 7.9 | Cream triangular opening below lower-left ridge. | Generate correct gable closure and roof underside. |
| 33 | 7.9 | Dotted black roof boundaries around `(650,530)` and `(1000,470)`. | Remove duplicate coplanar faces. Inspect line depth bias and MSAA coverage. |
| 34 | 7.8 | Thin peach strips floating along roof edges. | Weld roof junctions and generate continuous fascia. |
| 35 | 7.8 | Middle-left roof appears partially double-covered. | Inspect overlapping roof primitives and depth attachment precision. |
| 36 | 7.7 | Roof surfaces change texture direction abruptly at hips. | Calculate UV basis independently per slope, aligned from ridge to eave. |
| 37 | 7.7 | Windows and shutters intersect façade edges. | Apply minimum opening-to-corner and opening-to-roof clearances. |
| 38 | 7.6 | Balcony around `(735,620)` overlaps nearby awning and shutter geometry. | Use façade occupancy masks and collision checks. |
| 39 | 7.6 | Right balcony around `(960,650)` appears partially embedded in wall. | Anchor balcony to correct façade normal and recess dimensions. |
| 40 | 7.5 | Multiple façades show missing vertical outline sections. | Repair normals and silhouette extraction. Add explicit corner strokes. |
| 41 | 7.5 | Small triangular artifacts along roof eaves. | Validate triangulation, winding and shared vertices. |
| 42 | 7.4 | Dark pixel fragments above and below thin roof planes. | Inspect depth precision, polygon offset and intersecting outline shells. |
| 43 | 7.4 | Apparent gaps between adjacent buildings. | Snap shared walls and eliminate unintended narrow spaces. |
| 44 | 7.3 | Thin diagonal road geometry crosses street around `(850,420)`. | Union road intersection polygons and rebuild curb junctions. |
| 45 | 7.3 | Sidewalk intersects or disappears beneath structures. | Derive road, pavement and building boundaries from shared source geometry. |
| 46 | 7.2 | Lower-right courtyard roof joins have visibly inconsistent seams. | Generate continuous ring roof with proper mitred corners. |
| 47 | 7.2 | Roof planes terminate without supporting walls. | Validate vertical projection of every roof boundary against building envelope. |
| 48 | 7.1 | Mid-distance architecture shows unusually dark, dense pixel patterns. | Reduce subpixel geometry and use distance-aware ink LOD. |
| 49 | 7.0 | Colosseum fine vertical lines already breaking into segments. | Simplify secondary lines at distance and improve antialiasing. |
| 50 | 7.0 | Screen-edge aliasing on tree outlines, roofs and windows. | Improve internal render resolution, MSAA and final spatial downsampling. |

### Flicker-prone areas

Highest-risk locations during zoom and camera movement:

- Colosseum attic pilasters.
- Repeated arch outlines.
- Foreground roof intersections.
- Thin balcony rails.
- Shutters against wall planes.
- Roof tile seams.
- Distant window grids.
- Road and pavement boundaries.
- Dense buildings in far view.

**Rendering fixes**

- Use camera-relative coordinates or floating origin.
- Tighten near/far clipping range.
- Use reverse-Z where supported.
- Eliminate coplanar geometry.
- Avoid duplicate edge rendering.
- Use mipmapped procedural detail.
- Apply anisotropic filtering to roof and road textures.
- Fade secondary ink before it reaches subpixel widths.
- Crossfade LOD transitions.
- Stabilize procedural noise in world space.

# 2. Colosseum-specific review

**Strongest existing asset. Still substantial work needed.**

| Feature | Target | Current | Fix |
|---|---|---|---|
| Silhouette | Tall, imposing | Flattened | Correct projected height |
| Upper rim | Rounded layered stone | Thin dark strip | Model multiple cornices |
| Attic | Rich masonry detail | Repetitive rectangles | Add block joints and relief |
| Arches | Deep, dark recesses | Flat brown fillings | Real tunnels and shadow depth |
| Columns | Rounded and articulated | Thin vertical divisions | Add shafts, bases and capitals |
| Horizontal bands | Strong layered projection | Narrow parallel lines | Extrude cornices |
| Stone | Pale, irregular limestone | Uniform beige | Travertine wash and block variation |
| Ink | Varied, architectural | Mechanical | Hierarchical stroke weights |
| Lower level | Clearly visible | Mostly obscured | Lower intervening roofs |
| Interior, mid view | Expected seating and arena | Smooth empty bowl | Build seating tiers and radial circulation |

Mid frame exposes major weakness. Arena interior currently resembles empty ceramic bowl.

Add:

- Elliptical arena floor.
- Podium wall.
- Stepped seating.
- Radial stairs.
- Entrance tunnels.
- Concentric circulation routes.
- Outer wall thickness.
- Upper internal gallery.
- Selective structural shadows.

Use simplified continuous stepped rings for medium LOD. Avoid individual seats at this distance.

# 3. Roofs — dedicated priority pass

Current roof problems fall into four separate categories.

### Geometry

- Interpenetration.
- Missing gables.
- Unresolved hips.
- Inconsistent pitch.
- Floating-looking edges.
- Thin surfaces.
- Missing ridge caps.
- Unfinished inner courtyard corners.

### Texture

- Grid appearance.
- Excessively regular courses.
- Repeated identical tile shapes.
- Stretched UVs.
- Washed-out seams.
- Incorrect slope alignment.
- Large untextured areas.

### Colour

- Too uniformly salmon.
- Too little burnt sienna.
- Insufficient pale worn tiles.
- Missing darker grooves.
- Missing warm edge highlights.

### Ink

- Missing individual curved tile ends.
- Insufficient seam contrast.
- Missing irregular tile outlines.
- Overly straight ridge lines.
- Missing broken strokes beneath overhangs.

**Recommended solution:** Build one excellent reference roof manually. Match target at full hero resolution. Derive procedural roof system and LOD materials from that asset.

# 4. Walls, windows and historical character

Target itself stylized. Historical accuracy and matching illustration occasionally pull in different directions.

Potential anachronisms and stylistic mismatches:

| Issue | Severity | Fix |
|---|---|---|
| Repeated four-pane brown windows resemble modern glazed sash windows. | High | Replace with dark openings, timber shutters, sparse grilles and limited glazing. |
| Uniform tiled suburban houses. | High | Introduce connected insulae, inward courtyards and varied shopfronts. |
| Regular detached blocks with large gaps. | High | Create continuous street walls and shared party walls. |
| Decorative crossed timber balconies repeated everywhere. | Medium | Reduce frequency. Vary timber galleries and simple projecting platforms. Preserve target examples. |
| Uniform modern-looking pavement strips. | Medium | Use irregular raised stone sidewalks and hand-cut curb blocks. |
| Repeated triangular shop awnings. | Medium | Vary timber supports, fabric shape and attachment points. |
| Perfectly uniform roof tile grids. | Medium | Introduce individual clay variation and overlapping courses. |
| Modern map controls visible over illustration. | Low | Hide during cinematic capture. |

Additional architectural detail needed:

- Timber beam ends.
- Plaster around masonry openings.
- Stone threshold blocks.
- Deep shop interiors.
- Uneven shutter positions.
- Simple wooden doors.
- Timber lintels.
- Amphorae with handles.
- Pottery bowls and vessels.
- Merchants' tables.
- Baskets and storage containers.

Keep street empty of people for this exact target. Target's quiet atmosphere matters.

# 5. Colour and material direction

Current frame too yellow, too evenly saturated and too digitally smooth.

Approximate target palette, visually estimated.

| Material | Suggested colour | Direction |
|---|---|---|
| Paper | `#FCF8F0` | Warm white |
| Sunlit plaster | `#FFF3DC` | Light ivory |
| Plaster wash | `#EDCF9E` | Transparent ochre |
| Limestone | `#EBDCC5` | Pale warm grey |
| Terracotta light | `#F6C39B` | Peach clay |
| Terracotta mid | `#E7A47D` | Muted orange |
| Terracotta dark | `#B96F4E` | Burnt sienna |
| Primary ink | `#38291F` | Dark warm brown |
| Secondary ink | `#715744` | Sepia |
| Street stone | `#F5EEE4` | Pale neutral |
| Street shadow | `#C9C4C8` | Cool lavender grey |
| Pine foliage | `#B9B65E` | Yellow olive |
| Cypress | `#747C37` | Dark olive |
| Sky | `#D5EAF7` | Pale watercolour blue |
| Distant hills | `#C9D0AD` | Muted sage |

### Rendering changes

- Raise plaster brightness.
- Reduce global yellow cast.
- Increase local material variation.
- Cool shadows.
- Strengthen dark ink accents.
- Preserve near-white highlights.
- Add subtle pigment accumulation along selected edges.
- Use atmospheric desaturation toward horizon.

Avoid heavy cinematic tone mapping. Target has compressed watercolour contrast with selectively dark ink.

# 6. Distance, sky and atmosphere

### Hero frame

**Current issues**

- Sky too smooth and grey.
- Clouds look blurred and digitally composited.
- Hills resemble layered polygon strips.
- Horizon contains broad empty yellow areas.
- Distant roofs disappear too abruptly.
- Trees form angular green masses.
- Distant city lacks continuous density.
- Colosseum feels isolated from surrounding urban fabric.

**Fix**

- Use illustrated panoramic sky with translucent blue washes.
- Add softly edged cumulus clouds with visible paper grain.
- Generate three to five overlapping hill layers.
- Apply thin broken contour lines to nearby hills.
- Populate horizon with simplified roof and vegetation silhouettes.
- Fade detail progressively with distance.
- Preserve distant roof colour and silhouettes longer.

Target has atmospheric perspective, yet remains richly populated.

# 7. Mid frame — zoom 16.5

**Current quality: 3.5/10**

Mid frame exposes city-generation problems hidden by hero composition.

| Rank | Visible issue | Fix |
|---:|---|---|
| 1 | Huge empty white polygon right of Colosseum. | Inspect source feature classification and triangulation. Replace placeholder with intended architecture, paving or terrain. |
| 2 | City consists largely of buildings following roads, leaving empty interiors. | Generate complete urban blocks with interior plots, courtyards and secondary lanes. |
| 3 | Colosseum interior looks like smooth bowl. | Add stepped seating, arena floor and structural detail. |
| 4 | Large rectangular plantation left of arena. | Verify intended land use. Break rigid grid where appropriate. Add garden paths, enclosure walls and varied vegetation. |
| 5 | Roads vanish beneath buildings. | Enforce footprint setbacks and road exclusion polygons. |
| 6 | Buildings merge into dense irregular clusters. | Detect intersecting footprints and regenerate invalid parcels. |
| 7 | Broad featureless olive ground. | Add terrain washes, paths, vegetation variation and land-use detail. |
| 8 | Unexplained white oval beside arena. | Identify source geometry and model intended feature. |
| 9 | Large flat angular grey shadows. | Inspect shadow geometry and depth bias. Improve contact and directional shadows. |
| 10 | Abrupt transition between dense housing and completely empty land. | Add transitional urban fringe and background building LOD. |
| 11 | Repeated building heights and roof shapes. | Introduce controlled district-based variation. |
| 12 | Vegetation resembles scattered pins. | Use illustrated canopy impostors at medium distance. |
| 13 | Heavy black outlines visually merge smaller buildings. | Reduce interior edge density with projected size. |
| 14 | Roads lack clear visual hierarchy. | Differentiate major routes, minor streets, alleys and plazas. |
| 15 | Light circular area surrounding Colosseum looks like artificial spotlight. | Check terrain blending, lighting radius and layer boundaries. Replace radial falloff with geographic material transitions. |
| 16 | River appears disconnected from surrounding terrain. | Add banks, embankments, vegetation and terrain blending. |

Biggest mid-frame requirement: **complete city blocks instead of ribbons of roadside buildings.**

# 8. Far frame — zoom 14.5

**Current quality: 2/10**

Far frame currently reads as small development prototype sitting on empty terrain.

| Rank | Visible issue | Fix |
|---:|---|---|
| 1 | City appears as tiny isolated settlement. | Extend urban coverage with inexpensive district-scale geometry and illustrated atlas. |
| 2 | Enormous empty olive terrain. | Add fields, hills, roads, settlements, vegetation and land-use washes. |
| 3 | Hard boundary where generated city ends. | Add progressive density falloff and background districts. |
| 4 | White landmark polygon remains highly visible. | Resolve missing asset or feature classification. |
| 5 | Buildings become dark pixel clusters. | Switch to aggregated roof-colour blocks and simplified contour lines. |
| 6 | Artificial bright halo around central city. | Remove camera- or radius-dependent terrain colouring. |
| 7 | River resembles flat blue ribbon. | Add irregular banks, muted blue-green variation and illustrated shorelines. |
| 8 | Riverbank shows jagged dark terrain artifacts. | Check terrain mesh normals, sampling resolution, water intersection and shadow bias. |
| 9 | Roads end abruptly in empty landscape. | Continue routes into regional road network. |
| 10 | Colosseum loses architectural identity. | Use dedicated landmark LOD with stronger ellipse, inner arena and simplified arcade bands. |
| 11 | Ground texture shows broad diagonal banding. | Inspect terrain interpolation, normal maps, noise frequency and colour precision. |
| 12 | Vegetation almost completely disappears. | Replace individual trees with aggregated illustrated canopy patches. |

Far zoom needs dedicated illustrated cartographic rendering.

Trying to preserve every window and roof tile at this scale produces visual noise and unnecessary GPU cost.

# 9. Recommended LOD strategy

| Feature | Hero | Mid | Far |
|---|---|---|---|
| Buildings | Full architectural meshes | Simplified shells | Aggregated urban blocks |
| Roofs | Curved tile geometry | Tiled material | Painted roof shapes |
| Windows | Recessed geometry | Ink decals | Hidden |
| Balconies | Full geometry | Simplified silhouettes | Hidden |
| Trees | Detailed illustrated meshes | Canopy impostors | Vegetation washes |
| Streets | Individual stones | Paving texture | Drawn routes |
| Colosseum | Full architectural detail | Simplified structural rings | Dedicated landmark illustration |
| Ink | Multi-weight detailed | Structural edges | Major contours only |
| Terrain | Local materials | District variation | Illustrated regional map |
| Shadows | Detailed directional | Simplified baked | Painted relief |

Drive LOD from projected screen size. Zoom alone insufficient because pitch and perspective significantly change apparent size.

# 10. Resemblance scores

Scored against target hero illustration. Mid and far have no equivalent target images, so their separate scores assess visual consistency and completeness.

| Category | Score | Main deduction |
|---|---:|---|
| Composition | **5.5/10** | Foreground orientation, narrow street, wrong building heights |
| Colosseum | **6.5/10** | Good placement, compressed proportions, shallow arcades |
| Roofs | **3.5/10** | Intersections, grid texture, missing tile geometry |
| Walls/windows | **4/10** | Flat materials, repetitive openings, missing architectural relief |
| Street/shops | **4/10** | Narrow road, procedural paving, hidden shop interiors |
| Trees/courtyards | **2.5/10** | Primitive vegetation, missing courtyard composition |
| Ink | **3.5/10** | Mechanical outlines, aliasing, missing internal strokes |
| Colour | **6/10** | Correct palette family, excessive yellow, insufficient variation |
| Distance/sky | **4.5/10** | Digital clouds, empty horizon, simplified hills |
| **Overall hero** | **4.5/10** | |
| **Mid frame** | **3.5/10** | |
| **Far frame** | **2/10** | |

# 11. Recommended production order

| Pass | Work | Expected visual impact |
|---|---|---|
| 1 | Match street spline, foreground masses and camera projection | Very high |
| 2 | Repair roof generation and intersections | Very high |
| 3 | Build illustrated ink renderer and antialiasing | Very high |
| 4 | Implement curved terracotta tiles and eaves | Very high |
| 5 | Replace trees and author foreground courtyards | Very high |
| 6 | Build detailed façade and shop modules | High |
| 7 | Improve Colosseum proportions and arcade depth | High |
| 8 | Add watercolour materials, shadows and hatching | High |
| 9 | Improve sky, hills and distant urban density | Medium-high |
| 10 | Complete mid-distance urban fabric and landmark assets | High |
| 11 | Implement dedicated far-distance cartographic LOD | High |

**Art director's call:** Concentrate next iteration on first five passes. Freeze hero camera and compare against target after each pass. Main goal for step 3 should be convincing foreground architecture, clean roof topology and unmistakably illustrated rendering. Those changes offer biggest jump toward target.