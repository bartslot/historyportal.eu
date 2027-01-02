# Art direction review

**Street view resemblance — 4.6/10**

Recognisable scene. Right architectural vocabulary, broadly right palette, convincing landmark. Still reads as a stylised low-poly city with an outline shader. Target reads as a hand-drawn architectural illustration with watercolour washes.

Biggest problem is composition. Second is missing architectural detail. Third is rendering quality, especially ink and material variation.

Mid and far frames expose additional problems with urban density, ground treatment and LOD transitions.

## 1. Resemblance scores

Scores weighted by visual importance, judged against target at supplied resolution.

| Category | Score | Main difference |
|---|---:|---|
| Composition | **4.0** | Wrong street curvature, camera alignment, foreground framing |
| Colosseum | **7.0** | Convincing silhouette, missing depth and masonry detail |
| Roofs | **4.5** | Soft tile patterns, broken edges, intersecting geometry |
| Walls/windows | **4.0** | Flat plaster, oversized windows, missing architectural relief |
| Street/shops | **3.0** | Straight road, empty plots, almost invisible shops |
| Trees/courtyards | **2.5** | Polygonal vegetation, incomplete colonnades |
| Ink | **3.5** | Pixelated, mechanically straight, inconsistent coverage |
| Colour | **6.0** | Good base palette, insufficient pigment variation |
| Distance/sky | **5.0** | Smooth digital clouds, weak atmospheric perspective |

| Frame | Overall | Assessment |
|---|---:|---|
| #6 Street | **4.6/10** | Promising foundation, major compositional differences |
| #7 Mid | **3.6/10** | Attractive landmark, unfinished urban fabric |
| #8 Far | **2.0/10** | Isolated development surrounded by empty terrain |

Mid and far scores assess consistency with target's art direction. No matching aerial reference supplied.

---

# 2. Ranked visual defect register

Coordinates in pixels, measured approximately from top-left. Frame numbers match supplied pictures. Repeated defects grouped with representative locations.

**P0** = fundamental resemblance problem  
**P1** = conspicuous rendering or modelling defect  
**P2** = secondary detail or polish

Static screenshots can reveal likely depth conflicts and aliasing. Actual z-fighting, temporal flicker and LOD popping require moving footage to confirm.

## P0 — Biggest resemblance killers

### 01. Street composition completely different

**#6 — (955, 230) to (940, 940)**

Current street almost perfectly straight. Target curves noticeably right towards Colosseum. Current composition produces a central corridor with long parallel building rows.

Target shows much more of left street-facing architecture.

| Measurement | Target | Current |
|---|---:|---:|
| Street centre at bottom | x≈815 | x≈935 |
| Street centre near landmark | x≈1055 | x≈955 |
| Horizontal displacement | ≈240 px | ≈20 px |
| Street disappears around | y≈305 | y≈220 |

**Fix**

- Introduce genuine curved street centreline.
- Orient buildings independently along local street tangents.
- Move camera laterally and adjust bearing until left shopfronts face viewer.
- Match road boundaries using projected screen-space control points.
- Preserve landmark position independently during camera tuning.

Highest-return change.

### 02. Main left façade facing wrong direction

**#6 — (200–835, 240–675)**

Huge blank side elevation dominates left half. Target's dominant building exposes its detailed commercial street façade.

Current camera looks almost directly at the building's end wall. Shopfronts and balconies compressed into narrow strip.

**Fix**

Rotate and reposition hero block. Build continuous curved frontage. Target approximately 330–400 px of visible primary shop façade, with several readable window bays.

### 03. Missing dominant foreground architecture

**#6 — (440–800, 450–940)**

Target has tall apartment block extending to bottom edge, with shops, balconies, windows and plaster detail.

Current equivalent contains low courtyard building, bare wall, open ground and cross street.

**Fix**

Replace this plot with purpose-built three-to-four-storey insula. Extend frontage to foreground. Match target silhouette before adding detail.

### 04. Huge exposed empty plot

**#6 — (565–795, 645–785)**

Bare beige triangle between buildings and road. Particularly visible around `(675,715)`.

Makes city appear unfinished. Target has continuous street frontage.

**Fix**

Fill residual parcels with buildings, enclosed gardens, masonry walls or paved courtyards. Generate parcel infill after road and building placement.

### 05. Colosseum vertically undersized

**#6 — (810–1317, 33–220)**

Landmark width close. Height visibly compressed.

| | Target | Current |
|---|---:|---:|
| Width | ≈530 px | ≈507 px |
| Visible height | ≈250 px | ≈185 px |
| Top | y≈20 | y≈33 |
| Bottom | y≈270 | y≈218 |
| Centre X | ≈1095 | ≈1063 |

Current height approximately 25% short in projection.

**Fix**

Check model proportions, base elevation, camera altitude, pitch and foreground occlusion. Aim for projected bounds around `(830,20)–(1360,270)`. Avoid blindly stretching historically correct geometry.

### 06. Entire vegetation style incompatible

**#6 — (310–600, 25–250), (1350–1555, 110–280)**

Umbrella pines look like flat polygon platforms. Straight trunks, hard foliage boundaries, disconnected-looking crown layers.

Target has branching silhouettes, irregular masses of foliage, visible leaf clusters, textured bark and deep underside shadows.

**Fix**

- Create several hand-authored stone pine variants.
- Model curved trunks and recursively tapering branches.
- Use overlapping irregular crown volumes.
- Add illustrated foliage cards or procedural leaf-cluster masks.
- Generate broken ink contours around canopy edges.
- Shade crowns with olive, yellow-green and dark green washes.

### 07. Roof tiles lack convincing ink and geometry

**#4 — entire crop**  
**#6 — (0–600, 500–940), (1150–1672, 530–940)**

Current tiles resemble a faded embossed texture. Target tiles individually drawn, with dark boundaries, overlapping lips, warm pigment variation and curved highlights.

**Fix**

Use hybrid roof material:

- Physical curved edge tiles and ridge caps.
- Procedural interior tiles with per-tile IDs.
- Distinct dark joint lines.
- Directional overlap shadows.
- Randomised tile colour and edge wear.
- Derivative-based antialiasing and distance filtering.

Target strongest ink should remain legible across near roofs.

### 08. Ink rendering fundamentally too digital

**#3 — (60,320), (680,350)**  
**#4 — (850,470)**  
**#6 — throughout**

Noticeable staircase edges, missing stroke segments, ruler-straight lines and uniform widths. Many contours dark brown rather than deep warm charcoal.

Target has expressive, slightly imperfect strokes with clear line hierarchy.

**Fix**

- Render at higher internal resolution.
- Use stable antialiased geometric edges or screen-space ribbons.
- Add subtle world-anchored stroke variation.
- Use separate silhouette, structural and material-detail passes.
- Fade fine strokes smoothly with distance.
- Avoid independent random noise per frame.

Suggested final-resolution stroke widths:

| Stroke | Width |
|---|---:|
| Major silhouette | 1.6–2.2 px |
| Architectural edge | 1.0–1.5 px |
| Tile boundary | 0.7–1.1 px |
| Hatching | 0.4–0.8 px |

### 09. Missing commercial life

**#6 — (815–935, 275–610), (1120–1250, 620–940)**

Only tiny glimpses of shop openings. Target foreground includes deep open shops with furniture, bowls, amphorae, counters and timber supports.

Empty architecture loses scale and storytelling.

**Fix**

Create modular shop bays with recessed interiors, timber lintels, counters, stools, pottery clusters, shelves and physically grounded shadows. Prioritise nearest six storefronts.

### 10. Hand-painted surface treatment largely absent

**#6 — (550–815, 300–395), (640–775, 465–645)**

Large smooth beige surfaces. Some cloudy variation exists, but lacks pigment granulation, uneven washes, plaster damage and fine pen work.

**Fix**

Layer:

1. Warm off-white plaster base.
2. Broad low-frequency pigment variation.
3. Medium-scale ochre stains.
4. Fine paper grain.
5. Local cracks, worn edges and repairs.
6. Contact shading under architectural projections.

Keep variation world-space and stable during movement.

---

# 3. Geometry and rendering bugs

## P1 — Roof construction

| # | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|
| 11 | #3 `(300–660,175–255)` | Courtyard roof ridges broken into disconnected dark fragments | Generate continuous ridge geometry with shared endpoints |
| 12 | #3 `(310,225)` | Jagged triangular opening where courtyard roof planes meet | Recalculate hip intersections and weld vertices |
| 13 | #3 `(565,225)` | Right inner corner loses tile coverage | Clip tiles consistently against roof polygon |
| 14 | #3 `(15–320,180–310)` | Left roof slope turns into indistinct peach strip | Correct UV basis and anisotropic filtering |
| 15 | #3 `(600–780,180–325)` | Right roof plane almost featureless | Match physical tile density across all plane orientations |
| 16 | #3 `(15–710,310–330)` | Uneven, stepped eave contour | Generate continuous fascia mesh and stable edge stroke |
| 17 | #4 `(1120–1205,125–210)` | Upper-right roof corner appears chipped and disconnected | Close roof corner using explicit end cap |
| 18 | #4 `(430–1180,180–920)` | Repeating white slivers along diagonal eave | Seal underside, extend fascia and remove coplanar faces |
| 19 | #4 `(400–700,30–65)` | Background roof edge shows repeated angular teeth | Model coherent curved tile ends and continuous dark underside |
| 20 | #4 `(0–1100,40–130)` | Tile pattern terminates abruptly at ridge | Add continuous curved ridge-cap row |
| 21 | #4 `(100–800,200–750)` | Tile dimensions read excessively large | Standardise world-space tile dimensions using architectural scale |
| 22 | #4 `(820,260)` | Rectangular colour patches interrupt tile pattern | Remove UV seams and discontinuous material masks |
| 23 | #5 `(0–270,0–250)` | Courtyard left slope heavily smeared, weak tile pattern | Increase anisotropy, correct tangent frame |
| 24 | #5 `(230–1164,230–320)` | Ridge has alternating dark dashes and light gaps | Replace competing line/roof surfaces with dedicated ridge mesh |
| 25 | #5 `(180–1120,95–175)` | Eave ink disappears intermittently | Fix depth bias and remove duplicate overlapping edges |
| 26 | #6 `(560–915,145–300)` | Multiple rooftops intersect in thin triangular wedges | Resolve building footprints before generating roofs |
| 27 | #6 `(1020–1470,200–375)` | Right block appears covered with overlapping roof sheets | Boolean-union adjoining footprints or generate shared party-wall roof boundaries |
| 28 | #6 `(1250–1672,665–830)` | Large diagonal roof junction lacks credible flashing or ridge | Generate physical hip caps with consistent overlap |
| 29 | #6 `(185–825,240–310)` | Long roof terminates in weak, almost invisible eave | Add dark fascia, overhang, tile-end geometry and contact shadow |
| 30 | #6 `(0–600,490–560)` | Foreground ridge resembles unfinished tooth-like cut | Add aligned half-round ridge tiles |

**Likely shared cause:** roof surfaces, linework and tile patterns generated independently without common topology. Fix generator before polishing individual assets.

## P1 — Walls, windows and architectural construction

| # | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|
| 31 | #3 `(115–215,340–455)` | Window lintel appears floating above opening | Model lintel as solid stone with supported ends |
| 32 | #3 `(320–400,345–455)` | Flat brown opening with modern-looking crossbars | Recess opening, add timber frame and dark interior |
| 33 | #3 `(100–185,35–130)` | Shutter reads as disconnected rectangle | Attach hinges, add thickness and plank seams |
| 34 | #3 `(65,340–460)` | Heavy stepped building corner | Replace aliased edge with stable antialiased contour |
| 35 | #3 `(230,0–180)` | Hard vertical colour transition across background wall | Resolve material boundary or add architectural corner definition |
| 36 | #4 `(720–890,560–920)` | Foreground shutter oversized and mechanically flat | Narrow proportions, add horizontal braces and side thickness |
| 37 | #4 `(985–1060,325–600)` | Window reveal almost entirely white, weak depth | Apply directional recess shading and sill geometry |
| 38 | #6 `(200–555,300–390)` | Repetitive identical window rhythm and shutter angle | Seed controlled variation per opening |
| 39 | #6 `(555–820,310–390)` | Large unexplained blank upper-storey wall | Generate additional window bays or credible party-wall treatment |
| 40 | #6 `(465–780,460–675)` | Courtyard building ground storey completely blank | Add entrance, service openings, plaster wear or enclosing wall |
| 41 | #6 `(125–270,75–180)` | Background building excessively clean and box-like | Add cornice, inset openings and subtle stepped masonry |
| 42 | #6 `(825–925,275–525)` | Street-facing balconies collapse into tangled thin lines | Simplify distant geometry and increase projected frontage |
| 43 | #6 `(875–905,340–410)` | Pale projecting slabs appear unsupported | Add braces, supports and underside shadow |
| 44 | #6 `(1060–1200,350–750)` | Right façade nearly edge-on, details disappear | Rotate frontage and adjust camera lateral position |
| 45 | #6 `(205–820,290–310)` | Roof-to-wall junction lacks believable thickness | Add overhanging eave geometry and ambient occlusion |

Target also contains prominent horizontal masonry bands between floors. Almost entirely missing from current main building. Add projecting stone courses with thin upper highlight and lower ink shadow.

## P1 — Street and ground

| # | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|
| 46 | #6 `(565–815,780–855)` | Abrupt side street cuts across foreground composition | Relocate intersection outside hero view or integrate organically |
| 47 | #6 `(600–790,760–790)` | Dark isolated tick marks protrude into bare ground | Clip pavement joint lines against valid sidewalk polygons |
| 48 | #6 `(600–780,845–895)` | More detached pavement marks below intersection | Rebuild intersection topology and trim UV/line masks |
| 49 | #6 `(775–820,775–860)` | Curb corner creates sharp broken junction | Generate explicit corner stones and continuous curb return |
| 50 | #6 `(800–1115,480–940)` | Cobblestones overly dense and regular | Increase average stone size and vary polygon dimensions |
| 51 | #6 `(860–1050,250–550)` | Distant paving becomes noisy grey texture | Use filtered mipmaps and progressively reduce joint contrast |
| 52 | #6 `(795–1115,650–940)` | Road edges unnaturally straight and uniform | Introduce gentle curvature and irregular curb widths |
| 53 | #6 `(1020–1130,400–940)` | Right-side shadow reads as straight translucent strip | Derive shadow from actual building silhouettes |
| 54 | #6 `(560–780,645–750)` | Large geometric shadow triangle on empty plot | Correct building/terrain contact and fill parcel |
| 55 | #6 `(1100–1180,550–900)` | Sidewalk visually merges with bare ground | Give pavement separate stone material, curb height and edge ink |

Target paving has larger, lighter, more irregular stones with thin broken joints. Current surface resembles tightly packed procedural Voronoi polygons.

---

# 4. Trees and courtyards

| # | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|
| 56 | #6 `(280–345,75–255)` | Cypress appears as giant solid green spike | Replace cone with layered irregular tapering foliage |
| 57 | #6 `(315–600,25–105)` | Pine crowns form flat horizontal shelves | Build overlapping, rounded crown clusters |
| 58 | #6 `(390–530,75–170)` | Pine branches excessively straight, thick and angular | Use tapering curved branch splines |
| 59 | #6 `(455–480,155–255)` | Trunk reads as flat brown polygon | Add bark strokes, asymmetric silhouette and lit/shaded sides |
| 60 | #6 `(1350–1550,110–180)` | Right pine repeats same geometric canopy language | Create species-specific variants and irregular crown breaks |
| 61 | #6 `(1410–1465,155–275)` | Cypress and pine merge into one green mass | Separate planting locations and improve silhouette contrast |
| 62 | #6 `(1640–1672,245–335)` | Abrupt clipped green wedge at right edge | Reposition vegetation and replace low-detail mesh |
| 63 | #5 `(440–485,150–235)` | Courtyard column resembles thin rectangular strip | Model cylindrical shaft, base, capital and shaded side |
| 64 | #5 `(675–715,155–235)` | Column-to-roof connection visually unresolved | Add continuous architrave supported by capitals |
| 65 | #5 `(875–920,160–240)` | Parallel column outlines visually detach from roof | Weld supports to entablature and correct edge depth |
| 66 | #5 `(480–585,195–235)` | Single polygonal green mound barely visible | Populate court with shrubs, branches and irregular foliage |
| 67 | #6 `(1200–1672,415–530)` | Entire courtyard reads as narrow roof slot | Enlarge atrium opening, lower near roof and expose colonnade |
| 68 | #6 `(450–820,385–465)` | Left courtyard essentially invisible | Open foreground side and reveal courtyard interior |

Target displays readable garden spaces at `(200,630)` and `(1480,480)`. Current courtyards occupy comparable architectural territory but reveal almost none of their interiors.

---

# 5. Colosseum

Strongest individual asset. Still several important differences.

| # | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|
| 69 | #6 `(810–1317,35–215)` | Compressed vertical projection | Match camera and projected landmark bounds |
| 70 | #6 `(850–1290,100–180)` | Arches appear shallow and filled with beige panels | Add deep recessed openings, piers and dark interior surfaces |
| 71 | #6 `(850–1290,45–90)` | Attic reads as flat rectangular strip panels | Add masonry joints, pilasters, cornices and varied stone washes |
| 72 | #6 `(970–1150,40–95)` | Fine vertical ink lines intermittently disappear | Use antialiased strokes and distance-aware simplification |
| 73 | #6 `(810–1317,90–100)` | Horizontal cornice bands too mechanically thin | Model stepped stone projections and underside shading |
| 74 | #6 `(940–1150,180–225)` | Lower arcade obscured by foreground roof clutter | Rebalance foreground height and landmark sightline |
| 75 | #7 `(730–945,235–395)` | Interior resembles smooth nested bowls | Add seating tiers, radial stairs, retaining walls and arena boundary |
| 76 | #7 `(810–865,310–345)` | Arena centre lacks readable structure | Define arena surface and podium wall |
| 77 | #8 `(795–875,376–450)` | Landmark becomes pale solid disc | Preserve contrasting interior and outer arcade bands in distant LOD |

Target Colosseum has much darker aperture interiors. Increasing recess contrast alone would materially improve landmark readability.

---

# 6. Colour, light and illustration style

## P1–P2 differences

| # | Frame / position | Difference | Concrete fix |
|---|---|---|---|
| 78 | #6 `(0–600,500–940)` | Roof colour overly uniform salmon | Introduce warm terracotta, pale apricot, ochre and faded peach per tile |
| 79 | #6 `(450–780,465–650)` | Walls too uniformly yellow-beige | Shift towards warm ivory with local yellow stains |
| 80 | #6 `(890–1100,500–940)` | Street shadows grey-brown | Introduce restrained cool lavender-grey wash |
| 81 | #6 `(0–1672,0–110)` | Sky smooth, digitally blurred | Add pale blue granulated watercolour and paper texture |
| 82 | #6 `(350–850,0–60)` | Clouds look like soft photographic smears | Use irregular painted cloud silhouettes with subtle pigment edges |
| 83 | #6 `(1310–1672,85–160)` | Hills too smooth and green | Add desaturated sage washes, fine terrain contours and scattered detail |
| 84 | #6 `(550–800,110–185)` | Distant houses lose architectural definition abruptly | Introduce simplified distant roof silhouettes and low-contrast ink |
| 85 | #6 `(0–1672,100–300)` | Weak atmospheric layering | Reduce saturation and stroke contrast gradually with depth |
| 86 | #6 entire frame | Missing directional pen hatching | Add sparse oriented hatching beneath eaves, inside recesses and shaded walls |
| 87 | #6 entire frame | Insufficient contact shadows | Add restrained baked AO or GTAO with temporally stable filtering |
| 88 | #6 entire frame | Too many perfectly straight, clean edges | Apply subtle world-space contour perturbation |
| 89 | #6 `(1630–1665,10–70)` | Map zoom controls break illustration illusion | Hide controls in presentation/capture mode |
| 90 | #6 `(1650,918)` | Information button visible in artwork | Separate interface from clean canvas export |

### Suggested colour direction

Approximate visual palette, not sampled colour measurements.

| Material | Base | Shade |
|---|---|---|
| Paper | `#FFF9EE` | `#EDE2CF` |
| Plaster | `#FFF0D5` | `#E6CDA8` |
| Terracotta | `#E9AA7F` | `#B87351` |
| Limestone | `#F6E7D0` | `#BAA38B` |
| Road | `#F5EEE4` | `#D7CEC8` |
| Cast shadow | `#C9C4C8` | `#AAA4AF` |
| Foliage | `#C6BE68` | `#74743E` |
| Ink | `#392B22` | `#584438` |
| Sky | `#D6EAF5` | `#BBD9EB` |

Keep paper whites prominent. Target gains much of its lightness from unpainted-looking areas.

---

# 7. Mid frame — #7

**Zoom 16.5, pitch 60**

Main problem becomes urban planning. Buildings follow roads but rarely form convincing continuous city blocks.

| # | Position | Priority | Defect and fix |
|---|---|---|---|
| 91 | `(0–680,0–300)` | P0 | Vast empty territory. Add surrounding neighbourhoods, fields, roads and terrain detail. |
| 92 | `(1160–1660,295–520)` | P0 | Huge white irregular platform dominates right side. Complete intended complex or replace temporary surface. |
| 93 | `(1250–1610,330–460)` | P0 | Large angular grey strips across white platform read as orphan shadows or unfinished foundations. Resolve missing geometry and shadow casters. |
| 94 | `(310–690,380–555)` | P1 | Forest forms artificial rectangular plantation. Vary density, canopy height, species and perimeter. |
| 95 | `(930–1020,440–495)` | P1 | Isolated white oval depression appears unfinished. Add intended structure, boundary and ground integration. |
| 96 | `(100–720,300–750)` | P0 | Large urban blocks contain expansive empty centres. Generate secondary lanes, courtyard compounds and infill. |
| 97 | `(1030–1530,180–310)` | P0 | Ribbon development with abrupt ends. Extend road network and complete parcels. |
| 98 | `(400–660,680–930)` | P1 | Roofs visibly intersect and form confusing angular clusters. Resolve footprint collisions. |
| 99 | `(990–1220,690–910)` | P1 | Buildings packed into nearly continuous roof carpet. Introduce shared party walls and coherent block geometry. |
| 100 | `(30–340,560–870)` | P1 | Repetitive small detached houses. Increase variation in plot widths, building depth and storeys. |
| 101 | `(705–970,300–420)` | P1 | Colosseum surrounded by visually empty pale ring. Add articulated paving, entrances and steps. |
| 102 | `(220–430,520–680)` | P1 | Roads resemble thin white lines disconnected from buildings. Generate variable-width carriageways and pedestrian edges. |
| 103 | `(1260–1660,530–830)` | P1 | Scattered isolated trees and buildings appear stranded on grass. Add contextual boundaries and terrain treatment. |
| 104 | `(0–470,0–115)` | P1 | River flat blue ribbon with angular banks and awkward secondary channel. Improve spline tessellation and bank blending. |
| 105 | `(0–1672,0–940)` | P0 | Ground colour resembles olive modelling clay. Add illustrated terrain washes, soil, paths and land-use variation. |
| 106 | `(30–1660,160–940)` | P1 | Buildings retain disproportionately dark thin outlines at distance. Introduce scale-based line hierarchy. |
| 107 | `(1300–1500,650–900)` | P2 | Faceted terrain and broad polygonal shading visible. Improve terrain normals and material continuity. |
| 108 | `(320–690,380–550)` | P1 | Tree crowns resemble floating discs from above. Replace with volumetric canopy geometry or multi-angle impostors. |

### Mid-frame diagnosis

Current city reads as procedural buildings placed along a road graph. Target's architectural language requires a continuous built environment.

Build at **block level**.

Generate road boundaries → urban blocks → parcels → shared walls → courtyard voids → building volumes → roofs → street detail.

Current visible result suggests too much independent building generation.

---

# 8. Far frame — #8

**Zoom 14.5, pitch 50**

Most severe technical issues apparent here.

| # | Position | Priority | Defect and fix |
|---|---|---|---|
| 109 | `(0–1672,0–941)` | P0 | Almost entire scene empty. Expand mapped city and introduce terrain context. |
| 110 | `(635–1195,310–630)` | P0 | City appears as isolated miniature island. Add continuous surrounding development or artist-directed cartographic boundaries. |
| 111 | `(975–1190,350–480)` | P0 | Buildings visibly darken and lose roof colour in distinct regions. Inspect LOD material consistency, culling and chunk boundaries. |
| 112 | `(685–960,480–610)` | P0 | Southern neighbourhood becomes dark tangled outlines. Reduce distant ink contribution and preserve roof colour. |
| 113 | `(760–950,500–580)` | P1 | Dense subpixel geometry likely to shimmer during movement. Replace with aggregated block meshes or baked district textures. |
| 114 | `(710–795,440–490)` | P1 | Woodland nearly disappears, leaving faint green marks. Preserve canopy coverage using distant impostors. |
| 115 | `(910–1045,405–490)` | P0 | White unfinished complex remains visually dominant. Complete geometry or unify with surrounding terrain. |
| 116 | `(1060–1195,410–470)` | P1 | Roads terminate abruptly in grass. Extend network or fade naturally into paths. |
| 117 | `(930–1120,490–550)` | P1 | Disconnected-looking strip of development. Complete block structure and connections. |
| 118 | `(0–1180,0–320)` | P1 | River overly saturated, constant-width cyan ribbon. Add watercolour variation, bank texture and variable widths. |
| 119 | `(610–675,165–270)` | P1 | Narrow secondary river loop with awkward angular junction. Correct channel topology and triangulation. |
| 120 | `(440–635,245–300)` | P1 | Dark repeated bank marks resemble terrain artefacts. Inspect terrain normals, shadow bias and shoreline mesh. |
| 121 | `(500–1300,300–700)` | P1 | Visible broad halo around settlement. Blend land-cover masks and terrain colours across natural boundaries. |
| 122 | Entire terrain | P0 | Monochrome yellow-green void with faint digital noise. Introduce illustrated hills, fields, woodland, tracks and settlement structure. |

### Far-frame rendering strategy

At this zoom individual roof tiles and window geometry contribute little except aliasing.

Use:

- Aggregated urban-block meshes.
- Baked warm roof colours.
- Simplified landmark geometry.
- Preserved canopy coverage.
- Fine district-level outlines.
- Illustrated terrain textures.
- Smooth transitions between representation levels.

Far view should resemble an illustrated historical atlas.

---

# 9. Flicker and z-fighting risk

Highest-risk locations identified from still frames.

| Risk | Location | Likely cause |
|---|---|---|
| Very high | #5 `(250–1150,230–315)` | Overlapping ridge strokes and roof surfaces |
| Very high | #3 `(300–665,175–255)` | Coplanar roof edges or competing line geometry |
| Very high | #8 `(685–1160,350–610)` | Subpixel architectural detail and unstable LOD |
| High | #4 `(430–1200,150–920)` | Thin eave geometry and depth discontinuities |
| High | #6 `(810–1317,35–220)` | Dense narrow Colosseum strokes |
| High | #6 `(820–930,215–530)` | Overlapping balconies, roof edges and distant façades |
| High | #7 `(400–1250,550–930)` | Dense intersecting roofs and multiple outlines |
| Medium | #6 `(850–1050,250–500)` | High-frequency paving texture |

### Rendering fixes

1. Remove duplicate coplanar surfaces.
2. Share mesh boundaries between neighbouring roof planes.
3. Use camera-relative coordinates for rendering.
4. Tighten near/far clipping range where practical.
5. Use reversed-Z or increased depth precision where supported.
6. Replace hardware one-pixel lines with antialiased stroke geometry.
7. Apply controlled depth bias to architectural ink.
8. Add mipmapped, anisotropically filtered procedural textures.
9. Use temporal antialiasing with motion vectors or high-quality supersampling.
10. Add LOD hysteresis and smooth transitions.

Avoid solving everything with larger depth offsets. That introduces outlines visible through neighbouring geometry.

---

# 10. Historical credibility and anachronisms

No unmistakable modern vehicles, electrical infrastructure or modern street furniture visible. Main concerns are architectural treatment.

| Location | Concern | Fix |
|---|---|---|
| #3 `(330,400)` | Modern-looking four-pane window treatment | Use recessed timber openings, shutters and historically appropriate glazing where justified |
| #6 `(200–550,315–365)` | Repeated suburban-looking windows | Introduce deeper irregular openings and varied timber treatments |
| #6 `(800–1120,450–940)` | Extremely uniform modern pavement edges | Use irregular stone curbs and larger paving slabs |
| #6 `(0–600,500–940)` | Generic Mediterranean barrel-tile appearance | Consider Roman tegula and imbrex construction where historical accuracy matters |
| #7 `(400–1200,500–940)` | Predominantly detached villa-like urban fabric | Increase attached insulae, shared walls and courtyard compounds |
| #7 `(730–945,235–395)` | Smooth amphitheatre interior | Add structurally credible cavea, stairs and arena boundary |
| #7–8 | Modern map interface | Remove UI from artwork exports |

Target itself takes historical liberties, especially roof construction and picturesque balconies. Decide whether matching illustration or archaeological reconstruction takes priority. For this brief, prioritise illustration.

---

# 11. Recommended production order

| Order | Work | Expected impact |
|---|---|---|
| **1** | Match camera, curved road and hero building silhouettes | Very high |
| **2** | Rebuild foreground frontage and fill empty plots | Very high |
| **3** | Fix roof topology, eaves, hips and ridge caps | Very high |
| **4** | Replace ink rendering and stabilise thin lines | Very high |
| **5** | Develop convincing illustrated tile material | High |
| **6** | Add architectural relief, shops and balconies | High |
| **7** | Replace vegetation assets and courtyard columns | High |
| **8** | Correct Colosseum projection and arcade depth | High |
| **9** | Add pigment washes, hatching and paper texture | High |
| **10** | Improve sky, shadows and atmospheric perspective | Medium |
| **11** | Fix urban infill and incomplete landmark grounds | Very high for mid |
| **12** | Build dedicated distant city and terrain representation | Very high for far |

## Art director's verdict

Current frame has enough foundation to reach **8/10** without replacing entire renderer. Biggest mistake would be spending next iteration exclusively on shaders.

**First milestone:** match target using plain untextured geometry. Road curvature, building silhouettes, façade visibility, roof hierarchy and landmark projection should already resemble target in that render.

**Second milestone:** make foreground roof, one apartment façade, one courtyard and one pine tree individually convincing at 200% magnification.

**Third milestone:** propagate that quality through procedural generation and distance-aware rendering.

Target's defining quality is architectural specificity. Every roof has construction logic. Every window has depth. Every shadow describes a physical object. Current scene needs that same treatment before final watercolour polish.