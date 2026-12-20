# Step 5 — Art direction review

**Street resemblance — 5.0/10**  
**Mid resemblance — 3.8/10**  
**Far resemblance — 2.4/10**

Progress since step 3. More convincing roof textures, better landmark presence, more architectural detail, improved distant roof colour. Still substantial gap between real-time render and target illustration.

Biggest problem remains composition. Most expensive architectural details sit on façades facing away from camera. Consequently, blank walls dominate image while balconies and shops collapse into thin strips.

Second problem is construction quality. Roof junctions, pavement intersections, courtyard construction and building placement expose procedural generation.

Third problem is illustration quality. Target combines precise architectural drawing with loose watercolour. Current renderer combines geometric outlines with softly textured low-poly geometry.

---

# 1. Resemblance scores

Same scale as step 3. Scores weighted by visual importance.

| Category | Step 3 | Step 5 | Change | Main remaining difference |
|---|---:|---:|---:|---|
| Composition | 4.0 | **4.0** | — | Straight street, wrong façade orientation |
| Colosseum | 7.0 | **7.5** | +0.5 | Better presence, shallow arches |
| Roofs | 4.5 | **5.5** | +1.0 | Improved tiles, broken construction |
| Walls/windows | 4.0 | **4.5** | +0.5 | Better detailing, blank elevations |
| Street/shops | 3.0 | **3.0** | — | Narrow corridor, almost invisible shops |
| Trees/courtyards | 2.5 | **3.5** | +1.0 | Visible garden, polygonal vegetation |
| Ink | 3.5 | **4.0** | +0.5 | Stronger coverage, unstable fine lines |
| Colour | 6.0 | **6.0** | — | Excess yellow, insufficient paper whites |
| Distance/sky | 5.0 | **4.5** | −0.5 | Floating-looking distant buildings, smooth sky |
| **Overall street** | **4.6** | **5.0** | **+0.4** | |

| Frame | Step 3 | Step 5 | Change |
|---|---:|---:|---:|
| #2 Street | 4.6 | **5.0** | +0.4 |
| #3 Mid | 3.6 | **3.8** | +0.2 |
| #4 Far | 2.0 | **2.4** | +0.4 |

Mid and far judged against target's visual language. No matching aerial reference available.

Step 3 comparisons necessarily infer changes from written review. Current defects judged directly from supplied frames.

---

# 2. What improved, what didn't, what got worse

| Category | Improved | Still unresolved | Worse / newly conspicuous |
|---|---|---|---|
| Composition | Larger landmark presence | Street alignment, empty foreground, side elevations | Landmark now excessively close to top edge |
| Colosseum | Greater projected height, clearer architectural divisions | Shallow arches, thin pilasters, smooth interior | Excessive projected width |
| Roofs | Individual tiles increasingly readable, stronger terracotta character | Ridge caps, seams, corner construction, UV consistency | Several conspicuous triangular roof junctions |
| Walls/windows | More framed windows, shutter details, subtle plaster variation | Blank walls, repetitive openings, missing bands | Flat brown window rectangles particularly conspicuous |
| Street/shops | Some timber and shop geometry visible | Shops remain nearly invisible, intersection unresolved | Large horizontal pavement intrusion dominates foreground |
| Trees/courtyards | Left courtyard clearly visible, more foliage coverage | Polygonal crowns, thin columns, right courtyard hidden | Trees resemble stacked geometric discs |
| Ink | Stronger structural contours | Aliasing, mechanical lines, inconsistent coverage | Speckled wall artefacts and line congestion |
| Colour | More differentiated material families | Beige dominance, insufficient luminous white | Gold-yellow cast on large façades |
| Distance/sky | Multiple hill layers | Smooth sky, weak atmospheric integration | Distant cream blocks lose architectural identity |
| Mid | Better individual roof readability | Empty blocks, white platform, isolated development | No clear overall regression established |
| Far | Roof colour survives more consistently | Empty terrain, halo, incomplete urban extent | No clear overall regression established |

**Most meaningful improvement:** roof material.

**Most disappointing lack of progress:** camera, road geometry and hero frontage. These determine most of target resemblance.

---

# 3. Composition — highest-priority diagnosis

Approximate screen measurements, origin top-left, resolution 1672 × 941.

| Measurement | #1 Target | #2 Current | Required change |
|---|---:|---:|---|
| Street centre at bottom | x≈815 | x≈940 | Move left 125 px |
| Street centre near landmark | x≈1055 | x≈945 | Move right 110 px |
| Horizontal displacement | ≈240 px | ≈5 px | Introduce pronounced bend |
| Street disappearance | y≈305 | y≈220 | Move down 85 px |
| Road width at bottom | ≈440 px | ≈280 px | Increase ≈57% in projection |
| Road left edge at bottom | x≈595 | x≈800 | Move left ≈205 px |
| Road right edge at bottom | x≈1040 | x≈1080 | Move left ≈40 px |
| Colosseum left | x≈830 | x≈780 | Move right 50 px |
| Colosseum right | x≈1360 | x≈1365 | Nearly correct |
| Colosseum top | y≈20 | y≈6 | Move down 14 px |
| Colosseum visible base | y≈270 | y≈220 | Reveal another 50 px |
| Colosseum width | ≈530 px | ≈585 px | Reduce ≈9% |
| Colosseum visible height | ≈250 px | ≈214 px | Increase ≈17% |

## Critical observation

Target street forms sweeping diagonal through composition. Left frontage occupies substantial image area. Viewer sees shops, balconies and windows in perspective.

Current street forms near-vertical slit between buildings. Viewer sees rear and side elevations.

This single difference damages composition, walls, balconies, shops, street width, roof arrangement and sense of depth simultaneously.

### Recommended screen-space road targets

Use these as initial projected control points for camera and road fitting.

| Image Y | Target left curb X | Target right curb X | Target centre X |
|---:|---:|---:|---:|
| 940 | 595 | 1040 | 818 |
| 800 | 705 | 1015 | 860 |
| 650 | 805 | 1015 | 910 |
| 500 | 905 | 1035 | 970 |
| 400 | 955 | 1050 | 1003 |
| 310 | 1040 | 1080 | 1060 |

Approximate visual guides. Fit perspective and actual world geometry together.

---

# 4. Ranked visual defect register

**P0** — fundamental resemblance failure  
**P1** — conspicuous modelling or rendering defect  
**P2** — secondary detail and polish

Coordinates approximate. Repeated defects grouped with representative positions.

Static frames establish visible discontinuities, aliasing and suspicious overlaps. Actual z-fighting, flicker, floating geometry and LOD popping require motion or depth-buffer inspection to confirm.

## P0 — Biggest resemblance killers

### 01. Street curvature almost completely missing

**#2 — `(935,220) → (940,940)`**

Current street reads as straight avenue. Target bends gradually right towards Colosseum.

**Fix**

- Construct curved world-space centreline using spline.
- Generate pavement offsets from spline.
- Align building entrances and frontage segments with local tangents.
- Adjust camera bearing and lateral offset against projected curb coordinates.
- Preserve landmark independently during fitting.

### 02. Wrong building faces exposed

**#2 — `(55–860,165–435)`**

Huge elevations face camera directly. Most consist of blank plaster and rectangular windows.

Target shows richly articulated street-facing apartments.

**Fix**

Rebuild left hero block around curved road. Expose approximately 330–400 px of primary commercial façade. Rotate individual frontage segments progressively.

### 03. Missing dominant foreground apartment block

**#2 — `(390–810,385–940)`**

Current composition contains small building, courtyard roof, empty ground and crossing pavement.

Target contains continuous multistorey apartment building reaching bottom edge.

**Fix**

Author dedicated three-storey insula with:

- Four or five visible window bays.
- Two timber balconies.
- Deep ground-floor shops.
- Continuous masonry courses.
- Terracotta overhang.
- Irregular plaster finish.

Reserve this building from generic procedural replacement.

### 04. Large empty triangular plot

**#2 — `(495–806,650–940)`**, particularly `(710,710)` and `(745,875)`.

Bare ground interrupts foreground architecture. Exposes building termination and road-generation logic.

**Fix**

Generate residual parcel infill after building placement. Fill this particular parcel with hero frontage, enclosed garden or secondary building.

### 05. Road considerably too narrow

**#2 — `(795–1080,760–940)`**

Target road roughly 440 px wide at bottom. Current approximately 280 px.

Contributes to miniature-city appearance.

**Fix**

Increase projected street width through combination of road width, camera elevation, lateral camera position and adjacent building setbacks. Validate against matching building-storey scale.

### 06. Architectural details invisible from camera

**#2 — `(800–925,235–680)`, `(1005–1120,235–940)`**

Balconies, doors, shutters and shop geometry compressed into congested vertical strips.

**Fix**

Correct frontage orientation before adding geometry. Check readable projected width of main balconies and shop bays. Target foreground balcony approximately 100 px wide.

### 07. Commercial street essentially missing

**#2 — `(800–910,390–690)`, `(1040–1125,485–940)`**

Target shows open shops, counters, amphorae, bowls, tables and timber supports. Current shows only thin glimpses.

**Fix**

Create six hero shop modules with recessed interiors, deep shadow, shelves, pottery groups and grounded timber furniture. Ensure at least three interiors readable from fixed camera.

### 08. Incorrect foreground roof hierarchy

**#2 — `(0–735,675–940)`, `(1080–1672,455–940)`**

Large roof surfaces occupy areas where target displays architecture and street life. Right foreground particularly excessive.

**Fix**

Lower or reposition near roof volumes. Reduce right foreground roof coverage. Reveal building elevations, courtyards and shopfronts.

### 09. Vegetation remains unmistakably low-poly

**#2 — `(1475–1672,175–345)`, `(1160–1280,145–235)`, `(70–310,495–585)`**

Crowns consist of stacked polygonal shapes. Branching looks mechanical. Foliage has broad flat colour bands.

**Fix**

Use curved tapered trunks, branching splines, overlapping irregular canopy volumes, illustrated leaf-cluster masks, broken perimeter ink and dark olive underside washes.

### 10. Hand-drawn quality still missing

**#2 — entire frame**, strongest around `(200,315)`, `(700,320)`, `(1320,640)`.

Geometry remains visibly computer-generated. Straight outlines and smooth material gradients dominate.

**Fix**

Develop coordinated illustration pipeline:

1. Architectural silhouettes.
2. Secondary construction lines.
3. Material-specific interior ink.
4. Directional pen hatching.
5. Pigment washes.
6. Fine paper texture.

Keep irregularities stable in world or object space.

### 11. Mid-frame city lacks complete urban blocks

**#3 — `(105–720,270–745)`, `(1010–1540,135–380)`**

Roadside ribbons, large empty interiors and abrupt development ends remain dominant.

**Fix**

Generate complete blocks with attached buildings, secondary lanes, shared walls, courtyards and enclosed gardens.

### 12. Far frame remains isolated miniature settlement

**#4 — `(625–1195,310–630)`**

Entire visible city occupies small patch surrounded by near-empty olive terrain.

**Fix**

Extend urban mass through lower-detail neighbourhoods. Add roads, farmland, woodland, settlements and land-use boundaries with illustrated distant representation.

---

# 5. Roof geometry and construction

Roof material much improved since step 3. Individual tiles now visible. Construction errors increasingly obvious.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 13 | P1 | #2 `(0–520,700–940)` | Foreground tiles resemble soft inflated cushions | Flatten tile profile, sharpen overlap lips and darken individual joints |
| 14 | P1 | #2 `(0–480,710–750)` | Tile rows meet upper roof boundary awkwardly | Add physical ridge or capped termination |
| 15 | P1 | #2 `(470–525,735–820)` | Diagonal roof edge has jagged, disconnected-looking termination | Generate continuous fascia and clipped verge tiles |
| 16 | P1 | #2 `(280–520,680–730)` | Several roof sheets converge into confusing slivers | Resolve roof footprints and calculate shared intersections |
| 17 | P1 | #2 `(345–475,685–735)` | Small triangular roof appears wedged through adjoining surfaces | Rebuild hip junction using common vertices |
| 18 | P1 | #2 `(490–740,690–940)` | Foreground roof terminates against neighbouring roof with weak construction logic | Generate proper valley, party-wall or stepped roof junction |
| 19 | P1 | #2 `(285–520,635–670)` | Narrow roof strip has broken-looking upper contour | Ensure continuous ridge geometry and consistent depth handling |
| 20 | P1 | #2 `(0–380,575–610)` | Courtyard front roof ends in dark irregular teeth | Construct rounded tile ends and continuous underside |
| 21 | P1 | #2 `(345–530,435–610)` | Courtyard diagonal slope almost featureless orange | Correct UV direction, world-scale tile dimensions and anisotropic filtering |
| 22 | P1 | #2 `(0–140,430–520)` | Left courtyard slope loses tile definition | Use consistent roof-plane tangent basis |
| 23 | P1 | #2 `(130–510,430–465)` | Courtyard ridge lacks coherent cap row | Add half-round overlapping ridge tiles |
| 24 | P1 | #2 `(130–325,355–435)` | Triangular roof assembly appears assembled from disconnected panels | Weld roof planes and cap all hips |
| 25 | P1 | #2 `(205–235,385–430)` | Sharp triangular seam crossing small tiled roof | Recalculate hip layout and clipping |
| 26 | P1 | #2 `(405–850,365–445)` | Multiple thin overlapping roof wedges | Generate roofs from resolved shared building boundaries |
| 27 | P1 | #2 `(545–830,460–535)` | Front hip roof has abrupt texture transition between slopes | Use physical tile spacing on every slope |
| 28 | P1 | #2 `(530–870,210–275)` | Long tiled roof ends against wall with barely defined eave | Add fascia, overhang, dark underside and contact shadow |
| 29 | P1 | #2 `(765–905,205–285)` | Dense triangular roof fragments close to road | Remove intersecting roof extents and duplicate edges |
| 30 | P1 | #2 `(1020–1380,185–270)` | Right background roofs overlap into flat orange sheets | Establish visible ridges, valleys and coherent roof height hierarchy |
| 31 | P1 | #2 `(1030–1210,370–425)` | Several small roofs collide visually at same height | Resolve adjacency with party walls or common roof envelope |
| 32 | P1 | #2 `(1070–1310,455–590)` | Large featureless triangular orange wedge interrupts tiled slope | Correct hip triangulation and tile mapping |
| 33 | P1 | #2 `(1090–1300,475–580)` | Strong diagonal junction appears unfinished | Model overlapping hip-cap tiles |
| 34 | P1 | #2 `(1050–1105,495–615)` | Narrow roof strip along street edge appears disconnected | Connect roof underside to supporting wall and cap edge |
| 35 | P1 | #2 `(1090–1672,575–605)` | Long right eave reads as straight painted stripe | Add tile ends, fascia thickness, broken shadows |
| 36 | P1 | #2 `(1080–1672,705–750)` | Heavy dark horizontal seam between roof and façade | Remove doubled contours, separate roof layers physically |
| 37 | P1 | #2 `(1360–1580,720–835)` | Diagonal foreground hip lacks believable cap geometry | Generate continuous ridge-cap mesh |
| 38 | P1 | #2 `(1100–1672,790–845)` | Crossing roof layers produce ambiguous depth | Resolve structural relationship and shade lower surfaces |
| 39 | P2 | #2 `(1350–1655,310–365)` | Smooth peach roof contrasting with neighbouring tiled roofs | Preserve simplified tile texture at intermediate LOD |
| 40 | P2 | #2 `(45–435,155–225)` | Abrupt switch between textured and plain roofs | Blend material detail continuously by projected size |
| 41 | P2 | #2 `(0–1672,675–940)` | Tile colour excessively consistent across rows | Seed individual pigment variations per tile |
| 42 | P2 | #2 `(0–520,710–940)` | Tile grooves too soft relative to target | Add narrow dark overlap strokes and selective highlights |
| 43 | P2 | #2 `(1150–1672,480–585)` | Identical repeating tile rhythm | Introduce subtle per-row offsets, chipped ends and irregularity |

### Roof construction recommendation

Generate roofs from shared topology:

**Building footprint → roof skeleton → slope polygons → hips and valleys → clipped tile rows → ridge caps → fascia → ink.**

All geometry and strokes should derive from same roof boundaries.

Avoid independent line overlays attempting to conceal unresolved seams.

### Target tile appearance

| Property | Current | Target |
|---|---|---|
| Tile profile | Soft, rounded embossing | Clearly overlapping ceramic |
| Joint colour | Muted brown | Dark warm ink |
| Ridge | Thin line or bare intersection | Individual cap tiles |
| Edge | Frequently abrupt | Curved tile ends |
| Pigment | Smooth salmon | Varied peach, cream, ochre |
| Wear | Minimal | Fine marks and uneven wash |

---

# 6. Walls, windows and architectural construction

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 44 | P0 | #2 `(55–435,210–435)` | Large flat elevations dominate left composition | Reorient hero frontage and introduce architectural articulation |
| 45 | P1 | #2 `(75–405,215–370)` | Windows appear as flat brown rectangles | Recess openings, model reveals, lintels and sills |
| 46 | P1 | #2 `(215–435,210–420)` | Identical opening sizes and spacing | Vary bay widths, shutters and opening treatment |
| 47 | P1 | #2 `(430–645,165–385)` | Large uninterrupted plaster expanse | Add story courses, window frames, wear and depth |
| 48 | P1 | #2 `(540–860,260–380)` | Upper elevation contains unevenly distributed blank areas | Generate coherent opening grid or credible party-wall treatment |
| 49 | P1 | #2 `(590–810,275–365)` | Numerous isolated dark speckles | Inspect depth conflicts, procedural noise and line leakage separately |
| 50 | P1 | #2 `(445–640,175–245)` | Speckled plaster resembles raster artefacts | Replace sparse dark pixels with correlated pigment granulation |
| 51 | P1 | #2 `(555–800,525–690)` | Building ground floor entirely blank | Add entrance, service opening, masonry plinth or shopfront |
| 52 | P1 | #2 `(570–810,525–590)` | Large dark four-pane windows read as modern glazing | Replace with recessed timber openings, shutters and uneven interior shade |
| 53 | P1 | #2 `(545–810,520–535)` | Roof appears to rest directly on thin dark line | Add cornice, fascia and supporting wall thickness |
| 54 | P1 | #2 `(565,590)` | Heavy irregular building corner | Use coherent antialiased structural contour |
| 55 | P1 | #2 `(1130–1672,590–725)` | Right foreground window band excessively regular | Vary shutters, sill details, internal darkness and spacing |
| 56 | P1 | #2 `(1170–1225,600–675)` | Horizontal lintel visually separates from opening | Connect lintel geometry to wall and reveal |
| 57 | P1 | #2 `(1445–1510,610–690)` | Crossbar window resembles modern sash construction | Use timber boards, recessed frame or simple dark aperture |
| 58 | P1 | #2 `(1150–1672,600–715)` | Speckling visible on otherwise smooth plaster | Diagnose with untextured depth and ink passes |
| 59 | P1 | #2 `(1020–1270,250–420)` | Right main building exposes broad end wall | Rotate building and open street-facing side towards viewer |
| 60 | P1 | #2 `(1090–1260,265–405)` | Repeating windows and shutters lack opening depth | Add bevels, thick shutters, hinges and directional recess shading |
| 61 | P1 | #2 `(1260–1380,245–420)` | Featureless ochre wall with isolated brown openings | Add architectural hierarchy, lighter plaster and window trim |
| 62 | P1 | #2 `(1350–1650,340–480)` | Right building elevation lacks convincing construction | Add projecting floor bands, defined corners and deeper windows |
| 63 | P1 | #2 `(830–920,265–485)` | Balcony structures collapse into tangled dark lines | Increase frontage exposure and simplify distant rail geometry |
| 64 | P1 | #2 `(805–850,465–630)` | Pale projecting panels appear unsupported | Add visible timber brackets, mounting points and underside shade |
| 65 | P1 | #2 `(1020–1085,415–700)` | Repeated pale projections read as floating signs | Attach to readable supporting geometry and reduce repetition |
| 66 | P1 | #2 `(0–600,150–440)` | Missing horizontal masonry bands between floors | Generate projecting stone courses with thin highlights and shadow |
| 67 | P2 | #2 `(400–860,170–385)` | Plaster overly pristine | Add stable fine cracks, patches, limewash repairs and lower-wall weathering |
| 68 | P2 | #2 `(0–1672,130–730)` | Building corners excessively sharp | Use small physical bevels and selective edge highlights |

### Main façade specification

Target building around `(390–720,200–940)` deserves dedicated asset.

Recommended proportions, assuming approximately 3 m storeys:

| Element | Suggested world dimensions |
|---|---:|
| Ground floor | 3.5–4.0 m |
| Upper floors | 2.8–3.2 m |
| Upper window width | 0.75–1.05 m |
| Upper window height | 1.25–1.65 m |
| Window recess | 0.15–0.30 m |
| Balcony projection | 0.8–1.15 m |
| Shop opening width | 2.3–3.5 m |
| Eave projection | 0.35–0.60 m |

Use dimensional ranges as modelling starting points. Validate against target projection.

---

# 7. Street, pavement and ground

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 69 | P0 | #2 `(700–830,750–800)` | Side pavement cuts horizontally across composition | Relocate intersection outside hero view or integrate into curved street |
| 70 | P1 | #2 `(785–830,750–805)` | Curb intersection forms sharp rectangular notch | Generate explicit curved corner return and shared pavement vertices |
| 71 | P1 | #2 `(745–805,740–760)` | Detached dark marks protrude into ground | Clip joint strokes to valid pavement polygons |
| 72 | P1 | #2 `(700–815,805–940)` | Sidewalk and empty ground create unresolved triangular area | Fill parcel and regenerate sidewalk along frontage |
| 73 | P1 | #2 `(500–800,650–760)` | Large angular grey-beige ground patch | Inspect shadow caster and ground material boundaries |
| 74 | P1 | #2 `(805–1075,600–940)` | Paving resembles dense regular Voronoi polygons | Increase average stone size and introduce irregular slab clusters |
| 75 | P1 | #2 `(850–1050,470–940)` | Joints dark, blurred and bevel-like | Replace broad ambient-occlusion grooves with fine broken ink |
| 76 | P1 | #2 `(900–1015,245–465)` | Distant cobbles become noisy grey pattern | Filter procedural boundaries and reduce contrast with distance |
| 77 | P1 | #2 `(960–1070,365–940)` | Shadow reads as continuous translucent vertical band | Derive silhouette from projecting architecture and varied roof heights |
| 78 | P1 | #2 `(1000–1075,315–935)` | Right curb extremely straight | Follow curved road spline, vary individual curb slabs |
| 79 | P1 | #2 `(795–930,270–940)` | Left curb resembles mechanical ladder | Break joint spacing, add chipped stone corners and varying widths |
| 80 | P1 | #2 `(855–890,545–620)` | Thin pavement geometry visually competes with balconies | Resolve overlap through frontage setbacks |
| 81 | P2 | #2 `(815–1060,730–940)` | Road lacks warm and cool individual stone variation | Seed off-white, grey, ochre and pale pink slabs |
| 82 | P2 | #2 `(950–1040,480–900)` | Shadow boundary excessively hard and geometric | Add restrained watercolour edge breakup and filtered penumbra |

### Road material comparison

Target street stays remarkably light, even inside shadow. Current road texture contributes excessive visual noise.

Recommended:

- Increase projected average stone diameter approximately 25–40%.
- Reduce joint darkness approximately 35%.
- Introduce irregular large slabs among smaller stones.
- Reduce material relief.
- Preserve more unpainted paper colour.
- Add sparse chipped edges and incomplete internal contours.

---

# 8. Trees and courtyards

Left courtyard improvement clearly visible. Still far from illustration quality.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 83 | P0 | #2 `(1475–1672,175–260)` | Pine crowns resemble stacked polygonal discs | Replace with irregular overlapping volumetric clusters |
| 84 | P1 | #2 `(1510–1672,220–325)` | Branches form straight geometric forks | Generate curved, tapering branch splines |
| 85 | P1 | #2 `(1580–1595,260–345)` | Trunk flat and uniformly brown | Add asymmetric taper, bark strokes and shaded side |
| 86 | P1 | #2 `(1160–1280,150–195)` | Mid-distance pine resembles flat umbrella polygon | Preserve irregular canopy silhouette through intermediate LOD |
| 87 | P1 | #2 `(1200–1245,185–230)` | Branches appear disconnected against rooftops | Improve branch-to-crown attachment and contrast |
| 88 | P1 | #2 `(1130–1150,150–215)` | Cypress appears as narrow geometric spike | Use layered tapered crown with ragged perimeter |
| 89 | P1 | #2 `(0–165,90–145)` | Distant vegetation forms repeated flat shelves | Use varied species-specific impostor silhouettes |
| 90 | P1 | #2 `(70–310,495–590)` | Courtyard shrubs resemble faceted green rocks | Add branching shrubs, leaf clusters and broken outlines |
| 91 | P1 | #2 `(80–305,525–580)` | Dark horizontal bands across foliage | Remove unnecessary internal hard contours and facet shading |
| 92 | P1 | #2 `(0–460,455–570)` | Colonnade consists of thin vertical strips | Model cylindrical shafts, bases, capitals and shaded side faces |
| 93 | P1 | #2 `(130–455,455–475)` | Roof support lacks readable architrave | Add continuous stone beam and proper capital junctions |
| 94 | P1 | #2 `(255–455,465–520)` | Some column edges resemble detached parallel strokes | Weld support geometry and derive ink from visible contours |
| 95 | P1 | #2 `(300–450,515–580)` | Courtyard floor flat monochrome green | Add garden beds, stone paths, soil and cast shadows |
| 96 | P0 | #2 `(1180–1672,360–560)` | Right garden and courtyard largely concealed | Open courtyard void, lower near roof and expose supports |
| 97 | P1 | #2 `(140–470,100–230)` | Missing target's prominent left pine and cypress grouping | Place hero pine beside left block and two slim cypresses farther back |
| 98 | P2 | #2 `(1470–1672,180–270)` | Foliage colour muddy olive | Introduce yellow-green sunlit clusters and cool dark undersides |

### Important compositional difference

Target uses two dominant umbrella pines to frame landmark.

- Left pine approximately `(250,185)`.
- Right pine approximately `(1430,295)`.

Current left hero pine effectively absent. Right pine too far right, with foliage clipped by canvas.

These trees function as major compositional anchors. Treat them as hero assets.

---

# 9. Colosseum

Strongest individual asset. Better presence than step 3. Still looks like architectural model with drawn arches.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 99 | P1 | #2 `(780–1365,6–220)` | Excessively wide and vertically compressed in projection | Fit camera and model against target bounds `(830,20)–(1360,270)` |
| 100 | P1 | #2 `(850–1300,5–25)` | Upper silhouette nearly touches canvas | Increase sky margin to approximately 20 px |
| 101 | P1 | #2 `(800–1350,80–175)` | Arcades appear filled with beige panels | Cut deep arch openings and add dark recessed interior surfaces |
| 102 | P1 | #2 `(910–1260,85–175)` | Arches lack dimensional voussoirs and piers | Model arch mouldings, projecting columns and recessed bays |
| 103 | P1 | #2 `(820–1320,15–75)` | Attic resembles vertical rectangular panels | Add masonry joints, stone blocks, pilasters and local weathering |
| 104 | P1 | #2 `(790–1360,70–85)` | Cornice bands mechanically thin | Model stepped stone projections and underside shade |
| 105 | P1 | #2 `(810–1350,120–135)` | Floor divisions lack depth | Increase ledge thickness and ambient occlusion |
| 106 | P1 | #2 `(930–1240,175–220)` | Lower arcade substantially hidden | Adjust sightline and foreground roof heights |
| 107 | P1 | #2 `(790–820,25–170)` | Narrow vertical strokes merge at curved end | Simplify subpixel line pairs and preserve primary silhouette |
| 108 | P1 | #2 `(1300–1360,20–165)` | Dense edge strokes vulnerable to shimmer | Use analytic antialiasing and projected-width filtering |
| 109 | P2 | #2 `(900–1250,20–170)` | Limestone uniformly cream | Introduce cool stone variation, weathering and irregular wash |
| 110 | P1 | #3 `(730–945,230–395)` | Interior resembles smooth nested bowls | Build seating tiers, radial stairs, vomitoria and retaining walls |
| 111 | P1 | #3 `(805–865,305–340)` | Central arena lacks articulated boundary | Add podium wall and darker enclosed arena surface |
| 112 | P1 | #3 `(725–955,240–400)` | Interior and exterior contrast poorly balanced | Darken internal seating divisions and entrance cavities |
| 113 | P1 | #4 `(795–875,375–450)` | Landmark becomes pale disc with small central circle | Preserve dark arcade ring and stepped seating contrast in distant LOD |

### Highest-return landmark improvement

Darken actual aperture interiors.

Target's arches contain substantial grey-brown darkness, making supporting structure read as three-dimensional stone architecture. Current openings remain close to surrounding wall colour.

Keep exterior stone bright. Increase interior depth, occlusion and contrast.

---

# 10. Ink, aliasing and rendering stability

Current strokes stronger than described in step 3. Still inconsistent.

Target uses several distinct ink frequencies. Current renderer often gives same importance to major roof silhouette, window frame, minor roof seam and distant structure.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 114 | P1 | #2 `(55–435,160–435)` | Heavy stepped building outlines | Replace aliased lines with antialiased stroke geometry |
| 115 | P1 | #2 `(530–860,210–380)` | Roof and wall contours vary abruptly in coverage | Use shared structural edges and consistent depth testing |
| 116 | P1 | #2 `(600–820,270–375)` | Isolated black speckles | Disable ink pass temporarily and inspect depth/material origin |
| 117 | P1 | #2 `(1150–1672,610–715)` | Similar scattered dark pixels | Remove hidden-edge leakage or high-frequency noise |
| 118 | P1 | #2 `(785–925,215–680)` | Thin architectural lines merge into black masses | Simplify balcony internals by projected size |
| 119 | P1 | #2 `(975–1120,230–940)` | Right frontage contains dense overlapping edge strokes | Cull hidden lines and eliminate duplicate coplanar edge meshes |
| 120 | P1 | #2 `(780–1365,10–220)` | Landmark contains many narrow near-parallel line pairs | Merge subpixel line pairs and reduce secondary stroke opacity |
| 121 | P1 | #2 `(0–520,680–760)` | Roof edge ink intermittently broken | Generate continuous ridge geometry with stable coverage |
| 122 | P1 | #2 `(1080–1672,710–835)` | Roof boundaries alternate between excessively heavy and weak | Establish explicit contour hierarchy |
| 123 | P1 | #3 `(30–1550,300–940)` | Individual buildings retain excessive edge weight | Scale secondary ink opacity by projected building dimensions |
| 124 | P1 | #4 `(650–1190,315–625)` | Thousands of subpixel strokes compete with roof colour | Transition to aggregated block-level illustration |
| 125 | P2 | #2 entire | Mechanical ruler-straight lines | Apply subtle stable object-space stroke perturbation |
| 126 | P1 | #2 entire | Directional pen hatching largely absent | Add material-aware hatching beneath eaves, inside openings and across shaded plaster |

## Suggested stroke hierarchy

Final-resolution widths at supplied image dimensions.

| Feature | Width | Relative opacity |
|---|---:|---:|
| Foreground silhouette | 1.6–2.2 px | 90–100% |
| Major structural edge | 1.1–1.6 px | 80–95% |
| Window and shutter | 0.8–1.2 px | 70–90% |
| Tile boundary | 0.65–1.05 px | 60–85% |
| Plaster crack | 0.4–0.75 px | 35–65% |
| Hatching | 0.4–0.7 px | 25–55% |
| Distant architecture | Filtered coverage | 20–50% |

Use these as artistic starting values. Subpixel strokes require analytic coverage or supersampling.

### Critical distinction

Target contains many more drawn lines than current render, yet looks cleaner.

Reason: line hierarchy. Target reserves strongest contrast for important architectural boundaries. Current renderer spends excessive contrast on incidental geometric edges.

---

# 11. Z-fighting, floating geometry and flicker risk

Specific technical inspection list.

| Risk | Frame / position | Visible evidence | Investigation and fix |
|---|---|---|---|
| Very high | #2 `(590–820,275–370)` | Scattered wall pixels | Compare depth-only, wireframe, unlit and ink-disabled renders. Remove competing surfaces if confirmed |
| Very high | #2 `(1150–1672,600–715)` | Dark speckles on right façade | Check overlapping wall geometry and procedural fragment noise |
| Very high | #2 `(780–925,220–625)` | Dense competing architectural strokes | Remove duplicate outlines, simplify distant geometry |
| Very high | #2 `(1080–1310,455–590)` | Overlapping roof planes and triangular seams | Weld hip geometry, inspect face intersections |
| High | #2 `(285–525,635–750)` | Multiple near-coincident roof contours | Generate shared boundaries and dedicated caps |
| High | #2 `(405–860,365–445)` | Stacked thin roof wedges | Resolve footprint collisions |
| High | #2 `(780–1365,10–220)` | Dense narrow landmark strokes | Collapse secondary strokes below screen threshold |
| High | #2 `(800–835,745–805)` | Pavement overlap and sharp return | Union intersection polygons before triangulation |
| High | #2 `(805–850,465–630)` | Unsupported-looking projections | Inspect attachment points and hidden supports |
| High | #2 `(350–760,95–150)` | Buildings appear suspended in pale background | Check terrain grounding and atmospheric blending |
| Very high | #3 `(400–1300,550–940)` | Intersecting-looking roofs with repeated outlines | Inspect collision meshes and shared party walls |
| Very high | #4 `(650–1190,315–625)` | Subpixel building geometry | Replace with aggregated LOD |
| Medium | #2 `(900–1020,230–500)` | High-frequency pavement | Mipmapping and analytic pattern filtering |

### Recommended diagnostic sequence

1. Render without ink.
2. Render flat materials without textures.
3. Visualise linear depth.
4. Render object IDs and roof-plane IDs.
5. Display backfaces and wireframe.
6. Move camera slowly by fractions of a pixel.
7. Freeze LOD selection during movement.
8. Compare against supersampled reference.

If speckles disappear with ink disabled, investigate hidden-line rejection and depth bias. If speckles survive flat-material rendering, inspect geometry and depth precision.

### Renderer fixes

- Camera-relative world coordinates.
- Tight near/far clipping range.
- Reversed-Z where supported.
- Shared vertices across adjoining surfaces.
- Controlled slope-aware depth bias for strokes.
- Analytic antialiasing for line ribbons.
- Anisotropic texture filtering.
- Temporal accumulation with motion vectors where practical.
- LOD hysteresis and smooth transitions.

Avoid globally increasing polygon offset. Excessive bias can expose lines through nearby walls.

**Confirmed from stills:** aliasing, discontinuities, apparent intersections and unsupported-looking elements.

**Unconfirmed:** actual temporal flicker, z-fighting, true floating meshes and open mesh holes.

---

# 12. Colour, lighting and watercolour

Current palette reasonably close by material family. Tonal distribution considerably different.

Target has high proportion of near-white paper. Current frame covers almost every surface with relatively saturated beige, orange or olive.

| # | Priority | Frame / position | Difference | Concrete fix |
|---|---|---|---|---|
| 127 | P1 | #2 `(55–860,170–435)` | Walls too yellow and uniformly filled | Shift base toward warm ivory, concentrate ochre in stains |
| 128 | P1 | #2 `(1080–1672,585–720)` | Right façade lacks paper luminosity | Increase plaster lightness and reduce uniform saturation |
| 129 | P1 | #2 `(0–730,675–940)` | Roof colour overly consistent | Add per-tile pale peach, ochre and burnt terracotta washes |
| 130 | P1 | #2 `(1090–1672,475–940)` | Tile reflections resemble soft 3D embossing | Reduce specular response, use painted highlights |
| 131 | P1 | #2 `(540–805,525–685)` | Broad smooth plaster gradient | Layer irregular pigment blooms and fine paper grain |
| 132 | P1 | #2 `(960–1070,380–940)` | Road shadow visually flat | Introduce restrained lavender-grey wash and local occlusion |
| 133 | P1 | #2 `(0–1672,150–940)` | Missing contact shade beneath projections | Add restrained baked AO or stable GTAO |
| 134 | P1 | #2 `(0–1672,170–750)` | Weak eave shadows | Generate narrow directional shadow plus broken hatch strokes |
| 135 | P1 | #2 `(0–1672,0–940)` | Paper texture effectively absent | Layer fine neutral fibre texture and material-specific granulation |
| 136 | P2 | #2 `(0–1672,200–940)` | Similar wall tones across buildings | Seed subtle warm/cool variation by building and repair history |
| 137 | P2 | #2 `(1450–1672,175–330)` | Vegetation lacks luminous yellow-green highlights | Introduce sunlit crown wash with dark broken lower foliage |

## Suggested target palette

Approximate artistic values, visually estimated.

| Material | Light | Shadow / accent |
|---|---|---|
| Paper | `#FFF9EF` | `#EEE4D5` |
| Plaster | `#FFF2D9` | `#E8CEA5` |
| Limestone | `#F7EAD5` | `#B6A18E` |
| Terracotta | `#EFAF82` | `#BC7956` |
| Pale roof tile | `#F3C39F` | `#D99870` |
| Road | `#F8F1E8` | `#DBD0C5` |
| Cast shadow | `#CEC8CA` | `#ADA8B0` |
| Timber | `#B77C47` | `#61412B` |
| Foliage | `#D0C963` | `#73733B` |
| Cypress | `#929346` | `#444B28` |
| Ink | `#34271E` | `#594636` |
| Sky | `#DDEFF9` | `#BCDDEF` |

### Watercolour shader priorities

1. Broad irregular washes attached to surfaces.
2. Pigment gathering around selected edges.
3. Fine granulation correlated across nearby pixels.
4. Unpainted paper highlights.
5. Selective dry-brush interruptions.
6. Directional hatching in shade.

Current random dark speckles should never substitute for pigment texture.

---

# 13. Distance, skyline and sky

Weakest environmental difference in street frame.

Target background remains architectural and illustrated all way to hills. Current background turns into smooth horizontal layers and cream boxes.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 138 | P1 | #2 `(0–770,0–85)` | Sky smooth pale grey-blue gradient | Introduce pale blue watercolour grain and uneven wash |
| 139 | P1 | #2 `(1360–1672,0–85)` | Clouds resemble blurred photographic streaks | Use authored irregular white cloud silhouettes with delicate edges |
| 140 | P1 | #2 `(0–775,50–100)` | Hills resemble layered smooth ribbons | Add desaturated sage terrain, irregular contours and sparse ink |
| 141 | P1 | #2 `(1360–1672,50–115)` | Broad featureless green bands | Add terrain variation, wooded patches and broken horizon details |
| 142 | P0 | #2 `(350–770,95–150)` | Distant buildings become cream boxes with isolated orange caps | Preserve simplified windows, wall boundaries and roof silhouettes |
| 143 | P1 | #2 `(395–435,100–135)` | Pale tower-like box appears disconnected from terrain | Ground model correctly and introduce connecting development |
| 144 | P1 | #2 `(475–530,95–135)` | Another unarticulated cream block | Replace distant box LOD with illustrated façade proxy |
| 145 | P1 | #2 `(590–750,95–145)` | Abrupt disappearance of architectural ink | Fade ink progressively by projected size |
| 146 | P1 | #2 `(1370–1600,110–200)` | Buildings and ground lose separation inconsistently | Apply unified depth-based atmospheric treatment |
| 147 | P1 | #2 `(0–1672,85–180)` | Background city lacks continuous roof field | Extend lightweight settlement meshes to horizon |
| 148 | P2 | #2 `(0–1672,0–200)` | Landscape transitions mostly horizontal and smooth | Introduce overlapping irregular ridge silhouettes |

### Sky composition

Target contains large white cloud masses, clearly separated from pale blue background. Current sky contains little visual information.

Adding painted sky and distant roof silhouettes would improve resemblance significantly without expensive foreground geometry.

---

# 14. Mid frame — #3

**Zoom 16.5, pitch 60 — 3.8/10**

Main problem remains city generation. Individual assets increasingly convincing. Urban structure still exposes road graph.

## Ranked mid-frame defects

| # | Priority | Position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 149 | P0 | `(0–680,0–300)` | Vast empty territory surrounding city | Generate surrounding neighbourhoods, fields, roads and vegetation |
| 150 | P0 | `(1165–1665,295–520)` | Huge irregular white platform dominates right side | Complete intended structure or replace unfinished footprint with contextual ground |
| 151 | P0 | `(1250–1610,330–465)` | Large angular grey strips across platform | Inspect missing casters, geometry and foundation layers |
| 152 | P1 | `(1180–1230,300–385)` | Platform perimeter creates abrupt angular notches | Rebuild boundary as coherent pavement, steps or enclosure |
| 153 | P1 | `(1280–1660,470–525)` | Thick detached-looking grey perimeter | Inspect platform elevation, underside mesh and cast shadow |
| 154 | P1 | `(935–1015,440–495)` | Isolated white oval depression | Add intended structure, surrounding boundary and access path |
| 155 | P0 | `(100–720,300–750)` | Large blocks with empty interiors | Subdivide into urban parcels, lanes and attached compounds |
| 156 | P0 | `(1020–1540,150–330)` | Ribbon-like building development | Complete interior lots and connect roads |
| 157 | P0 | `(1180–1672,515–840)` | Large undeveloped ground area | Add neighbourhood continuation or intentional landscape |
| 158 | P1 | `(310–695,375–550)` | Woodland forms rigid rectangular plantation | Vary planting density, perimeter, height and species |
| 159 | P1 | `(355–660,395–530)` | Tree crowns resemble floating discs and thin stakes | Use multi-angle canopy impostors or volumetric crowns |
| 160 | P1 | `(280–360,415–525)` | Woodland edge ends abruptly against empty soil | Add enclosing wall, undergrowth and paths |
| 161 | P1 | `(700–970,300–420)` | Colosseum surrounded by empty pale apron | Articulate paving, entrances, steps and adjoining streets |
| 162 | P1 | `(730–945,235–395)` | Colosseum interior smooth and unfinished | Add stepped seating and radial segmentation |
| 163 | P1 | `(700–880,195–270)` | Empty rectangular area behind landmark | Complete intended courtyard, garden or building programme |
| 164 | P1 | `(980–1160,185–290)` | Roadside buildings enclose large unresolved gap | Add secondary circulation and enclosed plots |
| 165 | P1 | `(400–675,650–940)` | Confusing overlapping roof clusters | Resolve footprint collisions before roof generation |
| 166 | P1 | `(750–1030,550–940)` | Continuous angular roof carpet | Combine adjacent structures into coherent insulae |
| 167 | P1 | `(990–1300,675–940)` | Multiple triangular and narrow roof remnants | Enforce minimum parcel and roof-plane dimensions |
| 168 | P1 | `(30–335,560–870)` | Repetitive detached houses along curving roads | Increase variation in plot depth, height and attached building types |
| 169 | P1 | `(175–335,300–650)` | Buildings form narrow strip around empty enclosure | Add rear wings, internal houses and courtyard walls |
| 170 | P1 | `(220–430,520–680)` | Roads appear as thin pale lines | Generate carriageway width, kerbs and pedestrian surface |
| 171 | P1 | `(440–700,480–640)` | Road connections visually disappear into plots | Union road polygons and maintain consistent elevation |
| 172 | P1 | `(1260–1672,535–835)` | Isolated trees and buildings appear stranded | Add plot boundaries, paths and contextual vegetation |
| 173 | P1 | `(1500–1615,625–705)` | Small disconnected-looking residential fragment | Connect with road and adjacent parcels |
| 174 | P1 | `(1490–1672,350–420)` | Development cuts abruptly across frame edge | Extend coherent districts beyond current generated extent |
| 175 | P1 | `(0–470,0–115)` | River flat cyan ribbon | Add bank geometry, watercolour variation and vegetation |
| 176 | P1 | `(315–475,0–100)` | Angular secondary river channel | Improve spline sampling and channel triangulation |
| 177 | P0 | `(0–1672,0–940)` | Ground resembles olive modelling clay | Create illustrated soil, fields, paths and land-cover variation |
| 178 | P1 | `(1200–1650,530–900)` | Broad low-poly terrain shading | Improve terrain normals and material continuity |
| 179 | P1 | `(30–1650,150–940)` | Architectural contours remain excessively dark at distance | Introduce projected-size-based stroke reduction |
| 180 | P1 | `(400–1200,550–940)` | Roof outlines merge into dense black angular patterns | Suppress secondary edges and merge shared boundaries |
| 181 | P2 | `(210–600,350–650)` | Repetitive individual tree shadows detached-looking on open soil | Ground vegetation within coherent planting beds |

## Urban structure diagnosis

Current development reads as rows of independent houses placed beside roads.

Target implies dense urban fabric with attached buildings, shared walls, internal gardens, apartment blocks and secondary structures.

Recommended generation order:

1. Establish road network.
2. Generate road surfaces and intersections.
3. Extract enclosed urban blocks.
4. Subdivide blocks into parcels.
5. Reserve inner courtyards and passages.
6. Generate connected building masses.
7. Resolve shared walls.
8. Generate coherent roofs.
9. Add frontage details.
10. Fill residual spaces.

Current largest visual gains at mid zoom will come from steps 3–8.

---

# 15. Far frame — #4

**Zoom 14.5, pitch 50 — 2.4/10**

Roof colour preservation appears improved against step 3 description. No equally clear regional blackening visible now.

However, image still reads as small test district placed on unfinished terrain.

| # | Priority | Position | Visible defect | Concrete fix |
|---|---|---|---|---|
| 182 | P0 | `(0–1672,0–940)` | Almost entire image empty | Extend city and surrounding landscape through dedicated distant representation |
| 183 | P0 | `(625–1195,310–630)` | Settlement appears as isolated miniature island | Connect districts to larger urban extent |
| 184 | P0 | `(910–1045,405–490)` | White platform remains disproportionately prominent | Complete complex or integrate footprint into land cover |
| 185 | P1 | `(965–1020,425–475)` | Angular grey strips remain readable at district scale | Remove orphan foundation/shadow shapes |
| 186 | P1 | `(855–885,450–480)` | Small isolated white oval remains conspicuous | Complete structure and surrounding ground treatment |
| 187 | P1 | `(795–875,375–450)` | Landmark resembles pale circular bowl | Add simplified dark arcade and stepped seating rings |
| 188 | P1 | `(685–960,480–610)` | Southern neighbourhood contains excessive fine ink | Bake warm roof masses and retain major streets |
| 189 | P1 | `(760–950,500–580)` | Dense subpixel geometry vulnerable to shimmer | Aggregate buildings into block meshes |
| 190 | P1 | `(710–795,435–490)` | Woodland becomes faint granular patch | Preserve canopy area through distant vegetation texture |
| 191 | P1 | `(1030–1195,405–480)` | Road and building strips terminate in grass | Extend network or transition into rural paths |
| 192 | P1 | `(930–1120,490–550)` | Detached-looking curved development strip | Complete missing parcels and connections |
| 193 | P1 | `(625–700,405–445)` | Thin development spur ends abruptly | Add destination, connecting road or adjoining district |
| 194 | P1 | `(710–850,560–635)` | Southern road edges terminate without surrounding context | Extend roads beyond active generation boundary |
| 195 | P1 | `(0–1180,0–320)` | River overly saturated and visually uniform | Introduce muted blue-green washes and varied widths |
| 196 | P1 | `(610–675,165–270)` | Secondary river loop angular and awkward | Refine spline topology and island boundary |
| 197 | P1 | `(300–650,230–305)` | Dark repeated bank marks and rough shoreline | Inspect terrain normals, bank tessellation and shadow bias |
| 198 | P1 | `(610–790,20–200)` | River bend consists of visible straight segments | Adaptively tessellate shoreline by curvature |
| 199 | P1 | `(630–650,215–255)` | Small detached-looking water and soil fragments | Clean polygon intersections and eliminate tiny slivers |
| 200 | P1 | `(500–1300,300–700)` | Broad pale halo surrounding settlement | Blend ground masks through natural land-use boundaries |
| 201 | P0 | `(0–600,330–940)` | Monochrome yellow-green void | Add fields, roads, groves, terrain contours and scattered structures |
| 202 | P0 | `(1200–1672,100–940)` | Empty terrain without readable scale | Introduce landscape hierarchy and atmospheric variation |
| 203 | P2 | `(0–1672,0–940)` | Smooth digital terrain noise | Replace with illustrated washes, sparse contour lines and land-cover textures |

## Far-view strategy

At zoom 14.5, renderer should prioritise urban mass, street hierarchy, landmark readability and landscape.

| Element | Recommended representation |
|---|---|
| Ordinary buildings | Aggregated block geometry |
| Roofs | Baked terracotta masses |
| Windows | Suppressed |
| Balconies | Suppressed |
| Individual tiles | Suppressed |
| Major roads | Preserved pale ribbons |
| Minor roads | Filtered narrow lines |
| Landmark | Dedicated simplified architectural mesh |
| Woodland | Continuous irregular canopy patches |
| Terrain | Illustrated land-cover textures |
| Ink | District contours and landmark structure |

Far view should resemble illustrated historical atlas.

---

# 16. Historical credibility and anachronisms

No unmistakable modern vehicles, electrical infrastructure, traffic signs or contemporary street furniture visible.

Main concerns involve architectural vocabulary and presentation.

| # | Frame / position | Concern | Fix |
|---|---|---|---|
| 204 | #2 `(570–810,525–590)` | Modern-looking four-pane windows | Replace with deep timber-framed openings and shutters |
| 205 | #2 `(1150–1672,600–690)` | Repeating sash-like window treatment | Introduce simpler opening construction and irregular shutter positions |
| 206 | #2 `(55–435,210–435)` | Repetitive apartment elevations resemble generic modern blocks | Add masonry courses, deep apertures and irregular repairs |
| 207 | #2 `(795–1080,480–940)` | Pavement edges resemble modern manufactured kerbs | Use irregular fitted stone blocks |
| 208 | #2 `(0–730,680–940)` | Uniform barrel-tile construction reads as generic Mediterranean | Consider tegula and imbrex vocabulary while preserving target appearance |
| 209 | #2 `(800–860,450–640)` | Projecting boards resemble floating modern shop signs | Clarify timber supports and period-appropriate fittings |
| 210 | #3 `(400–1200,500–940)` | Excessive detached-house character | Increase attached insulae and shared courtyard compounds |
| 211 | #3 `(730–945,235–395)` | Amphitheatre interior lacks credible seating structure | Add cavea, radial access and arena enclosure |
| 212 | #2–4 `(1630–1665,8–70)` | Modern map zoom controls | Hide in presentation and capture mode |
| 213 | #2–4 `(1648,918)` | Information button interrupts artwork | Export clean render without interface |

Historical appearance judged against supplied illustration. Target itself takes liberties with picturesque balconies and roof construction. Prioritise matching target unless archaeological reconstruction becomes explicit requirement.

---

# 17. Recommended next milestone

Before further shader development, produce plain clay render with matched camera, correct road and complete foreground architecture.

Acceptance criteria:

| Check | Target |
|---|---|
| Colosseum bounds | Approximately `(830,20)–(1360,270)` |
| Street centre at bottom | x≈815 |
| Street centre near landmark | x≈1055 |
| Street width at bottom | ≈440 px |
| Left hero façade | 330–400 px visible width |
| Foreground empty plots | Zero |
| Readable foreground shops | At least three |
| Readable timber balconies | At least two |
| Visible garden courtyards | Two |
| Dominant umbrella pines | Two |
| Unresolved roof intersections | Zero |
| Detached pavement fragments | Zero |
| Visible map controls | Zero in capture mode |

Once clay render matches composition, develop one fully illustrated building, one courtyard, one pine and one roof assembly. Use those as quality references for procedural generation.

Expected potential with successful execution:

| Milestone | Estimated street resemblance |
|---|---:|
| Current | **5.0** |
| Correct camera and road | 5.8 |
| Complete hero frontage and shops | 6.6 |
| Resolve roof construction | 7.1 |
| Replace vegetation and courtyard assets | 7.6 |
| Improve ink, watercolour and lighting | 8.3 |
| Polish landmark, distance and sky | 8.7 |

Estimates indicate relative production value, not guaranteed scores.

---

# 18. Top 5 fixes

## 1. Rebuild street composition

**Highest impact.**

Curve road, widen projected foreground, shift camera and expose left street-facing architecture. Match projected control points against target.

## 2. Build dedicated foreground insula

Eliminate empty plot and crossing pavement. Add continuous three-storey frontage, readable balconies, recessed windows, masonry bands, open shops and pottery.

## 3. Fix roof construction pipeline

Resolve footprint collisions. Generate shared hips, valleys, ridge caps, fascia and clipped tile rows. Preserve improved tile material. Eliminate orange wedges, broken contours and unsupported roof fragments.

## 4. Replace digital rendering appearance

Introduce stable antialiased ink hierarchy, directional hatching, brighter plaster, pigment granulation, paper whites, darker architectural recesses and illustrated vegetation.

## 5. Complete city blocks and distant representation

Fill empty urban interiors. Resolve white platform and oval feature. Extend surrounding settlement. Introduce aggregated distant geometry, illustrated terrain, convincing riverbanks and preserved canopy coverage.

---

**Final verdict — 5.0/10.**

Step 5 improves individual assets. Overall composition remains almost unchanged from step 3's description.

Strongest asset: Colosseum.  
Biggest improvement: roof tiles.  
Biggest technical concern: competing roof geometry and unstable fine ink.  
Biggest artistic concern: blank elevations replacing target's richly detailed commercial street.

**Next iteration should prioritise camera, street and building placement.** Current renderer already contains architectural detail that correct composition would finally make visible.