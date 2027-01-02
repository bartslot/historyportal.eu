# Step 9 — Art direction review

**Big improvement in street composition. Serious new problems in aerial views.**

| Frame | Step 5 | Step 7 | Step 9 | Δ vs 7 |
|---|---:|---:|---:|---:|
| **#2 Street** | 5.0 | 5.6 | **6.3** | +0.7 |
| **#3 Mid** | 3.8 | 4.1 | **4.3** | +0.2 |
| **#4 Far** | 2.4 | 2.6 | **3.0** | +0.4 |

Street finally reaches Colosseum uninterrupted. Biggest problem from Step 7 solved.

Remaining gap comes primarily from **architectural composition, vegetation, oversized ink and illustration technique**.

Mid and far have considerably more surrounding development. Unfortunately, scattered houses expose procedural generation more clearly. Some actually stand in river.

Inspected enlarged pixel crops of walls, balconies, roofs, courtyard, pavement, monumental complexes and river. Coordinates below approximate, measured from top-left at 1672 × 941.

Step 7 comparisons based on supplied written review. No access to previous frames. Temporal flicker and actual depth-buffer conflicts require moving-camera verification.

---

# 1. Resemblance scores

Category scores primarily judge street frame, consistent with previous review.

| Category | Step 5 | Step 7 | Step 9 | Δ | Main remaining difference |
|---|---:|---:|---:|---:|---|
| Composition | 4.0 | 5.0 | **7.3** | +2.3 | Foreground architecture, curvature |
| Colosseum | 7.5 | 8.0 | **7.9** | −0.1 | Compressed elevation, shallow relief |
| Roofs | 5.5 | 5.8 | **6.3** | +0.5 | Hip seams, inconsistent tile detail |
| Walls/windows | 4.5 | 5.5 | **5.6** | +0.1 | Heavy edges, shallow openings |
| Street/shops | 3.0 | 5.0 | **6.4** | +1.4 | Paving, shop depth, missing frontage |
| Trees/courtyards | 3.5 | 3.0 | **3.8** | +0.8 | Polygonal vegetation, garden placement |
| Ink | 4.0 | 4.5 | **4.8** | +0.3 | Excessive swelling, missing hatch hierarchy |
| Colour | 6.0 | 6.0 | **6.2** | +0.2 | Golden plaster, insufficient paper whites |
| Distance/sky | 4.5 | 4.5 | **4.5** | — | Proxy houses, smooth landscape |
| **Overall street** | **5.0** | **5.6** | **6.3** | **+0.7** | |

Overall scores weighted by visual importance.

Mid and far judged against target's implied architectural density and illustration language. No matching aerial target supplied.

---

# 2. Specific questions

## A. Do hatching dots remain on walls?

**Yes. Absolutely. Fainter, still visible.**

Confirmed through pixel enlargement.

| Frame | Position | Observation |
|---|---|---|
| #2 | `(0–155,725–920)` | Fine scattered dots across entire foreground end wall |
| #2 | `(0–155,725–785)` | Particularly dense dots beneath roof |
| #2 | `(205–290,805–940)` | Dotted wandering lines and irregular loops |
| #2 | `(0–305,195–330)` | Fine granular stippling across upper-left plaster |
| #2 | `(1390–1550,175–230)` | Scattered darker pixels on distant end wall |
| #2 | `(1440–1590,350–610)` | Subtle residual plaster stippling |

Most revealing example around **`(255,855)`**. Marks resemble discontinuous contour lines around procedural noise regions.

Target uses deliberate diagonal pen strokes, especially under roofs, inside windows and beneath projecting architecture.

Current dots resemble sampling artefacts.

**Fix**

- Inspect hatch shader independently.
- Replace thresholded noise with continuous directional strokes.
- Use derivative-based antialiasing.
- Anchor strokes in wall-local coordinates.
- Suppress hatch marks on illuminated plaster.
- Concentrate hatching beneath eaves and inside recesses.

Pattern suggests shader or material sampling issue. Z-fighting remains possible, unconfirmed.

## B. Is ink weight right now?

**No. Better character, excessive weight.**

Swelling and wandering visible. Good direction. Currently exaggerated.

Target uses delicate, highly controlled architectural penmanship. Step 9 frequently resembles broad felt-tip outlines.

| Feature | Current estimated | Recommended |
|---|---:|---:|
| Foreground building corners | 3–6 px | 1.5–2.0 px |
| Roof boundaries | 3–5 px | 1.3–2.0 px |
| Window outlines | 2–4 px | 0.8–1.3 px |
| Balcony structure | 2–5 px | 1.0–1.6 px |
| Tile joints | 0.5–1.5 px | 0.6–1.0 px |
| Distant structural edges | 1–3 px | 0.4–0.9 px |

Most excessive examples:

- #2 `(155,780)–(180,940)` — foreground corner.
- #2 `(1105,375)–(1090,680)` — right apartment corner.
- #2 `(1095–1450,365)` — heavy roof baseline.
- #2 `(335–675,650–940)` — balcony rails.
- #2 `(150–810,260–750)` — continuous diagonal eave.

**Reduce structural stroke width approximately 30–40%. Reduce swelling amplitude approximately 50%. Keep gentle wandering.**

Target's richness comes from many carefully differentiated fine marks.

## C. Tile-end ticks along inner courtyard eaves

**Still visible. Improved construction overall, unresolved terminal geometry.**

| #2 Position | Problem |
|---|---|
| `(980–1650,680–692)` | Repeating detached-looking dark ticks along upper roof edge |
| `(955–982,685–940)` | Black triangular teeth along left boundary |
| `(1150–1650,746–760)` | Repeated rectangular tile-end marks beneath inner eave |
| `(1150–1180,755–860)` | Dark triangular collection along inner return |
| `(1170–1650,850–865)` | Alternating peach projections, gaps and green slivers |
| `(1065–1100,685–910)` | Ridge cap visibly segmented, exposed junction |

Target also contains individual tile-end marks. Important distinction.

Target marks describe rounded hollow ceramic ends attached to continuous supporting construction. Current marks frequently resemble exposed mesh fragments.

**Keep individual ends. Rebuild termination.**

Generate continuous fascia, closed underside, clipped terminal courses and rounded half-cylinder ends. Extract ink only from visible outer edges.

## D. Straight-edged pale green patches

**Very conspicuous. Major aerial problem.**

| Frame | Position |
|---|---|
| #3 | `(240–710,330–560)` |
| #3 | `(1100–1570,225–515)` |
| #3 | `(1180–1400,450–575)` |
| #3 | `(120–480,710–940)` |
| #3 | `(680–1040,750–940)` |
| #4 | `(690–825,420–515)` |
| #4 | `(915–1040,400–495)` |
| #4 | `(750–950,515–610)` |

Look like exposed parcel masks, planning overlays or agricultural texture grids.

Problems:

- Hard polygon boundaries.
- Repeating parallel stripes.
- Identical mint-green pigment.
- Little correspondence with architectural use.
- Abrupt transitions into bare ochre terrain.
- Weak enclosure and access.

Formal Roman gardens can absolutely have straight edges. Current rendering lacks physical explanation for those edges.

**Fix:** classify each polygon as garden, courtyard, orchard, field, woodland or unfinished parcel. Generate appropriate walls, planting beds, paths, entrances and surface treatment. Remove generic green polygon fallback from developed districts.

## E. Scattered roofs around town

**Biggest aerial regression in visual credibility.**

More geographic coverage. Weak urban structure.

Mid frame shows detached cream boxes with orange caps. Far frame shows thousands of peach rectangles scattered across terrain.

Especially serious:

**Buildings visibly occupy river.**

Confirmed through enlarged crops.

| Frame | Position | Problem |
|---|---|---|
| #3 | `(160–335,75–115)` | Multiple houses directly over blue water |
| #3 | `(290–460,0–95)` | Houses interrupt both channels |
| #4 | `(390–590,260–290)` | Numerous roofs inside main river |
| #4 | `(605–670,180–265)` | Roofs across river junction and island |
| #4 | `(620,220)` | Particularly clear roof over water |

Generation needs hard spatial exclusions.

```text
Water polygons
+ bank setback
+ road clearance
+ monumental footprints
+ existing development
+ excessive terrain slope
        ↓
Valid buildable parcels
        ↓
Connected neighbourhood generation
```

Test entire building footprint, including roof overhang. Testing only building centre insufficient.

---

# 3. What improved, what hasn't, what got worse

| Category | Improved | Still unresolved | Worse / newly conspicuous |
|---|---|---|---|
| Composition | Continuous street, much better bottom placement | Foreground layout, road curvature | Left façade severely foreshortened |
| Colosseum | Horizontal placement marginally closer | Insufficient height, flat arcade relief | Slightly smaller, lower arcade still heavily interrupted |
| Roofs | Better foreground courses, visible caps, fewer catastrophic broken assemblies | Hips, valleys, mapping, exposed terminations | Dense regular eave ticks |
| Walls/windows | Some cleaner plaster, more readable left architecture | Shallow apertures, repetitive shutters | Swollen corner and lintel strokes |
| Street/shops | Entire road visible, better perspective | Embossed paving, weak commercial depth | Large empty pavement area on right |
| Trees/courtyards | One courtyard clearly visible again | Left garden missing, geometric vegetation | Oversized cropped tree at right dominates |
| Ink | More organic stroke shape | Missing directional hatch hierarchy | Excessively bold internal edges |
| Colour | Slightly lighter plaster in places | Golden dominance, smooth shading | Broad muddy grey shadow areas |
| Distance/sky | More surrounding development | Smooth sky, smooth hills, primitive houses | Proxy transition more obvious |
| Mid | Surrounding territory populated | Vacant blocks, oversized roofs, oval | Houses in river, green grids, trees through roofs |
| Far | Wider settlement footprint | Isolated detailed centre, terrain halo | Vast rectangular scatter field, houses in water |

**Best improvement:** uninterrupted street.

**Biggest remaining artistic weakness:** architectural arrangement and foliage.

**Biggest new technical concern:** placement system ignores water and building exclusions.

---

# 4. Composition diagnosis

## 4.1 Colosseum measurements

| Measurement | Target | Step 7 | Step 9 |
|---|---:|---:|---:|
| Left X | 830 | 862 | 860 |
| Right X | 1360 | 1390 | 1383 |
| Centre X | 1095 | 1126 | 1122 |
| Top Y | 20 | 19 | 15 |
| Visible base Y | 270 | 220 | 215 |
| Width | 530 | 528 | 523 |
| Visible height | 250 | 201 | 200 |
| Width/height | 2.12 | 2.63 | 2.62 |

Horizontal scale excellent.

Vertical projection remains approximately **20% too short**.

More concerning, target upper cornice sits around `y=95`. Current around `y=78`. Compression affects whole building, beyond foreground occlusion.

Preserve projected width. Investigate camera projection and model height together.

## 4.2 Street measurements

Approximate carriageway boundaries, excluding sidewalks where distinguishable.

| Y | Target X | Step 9 X | Diagnosis |
|---:|---:|---:|---|
| 940 | 595–1040 | 640–950 | Too narrow, right side concealed |
| 800 | 705–1015 | 715–975 | Fairly close |
| 650 | 805–1015 | 785–995 | Close |
| 550 | 870–1025 | 835–1000 | Slightly left |
| 450 | 930–1045 | 880–1010 | Too far left |
| 350 | 1000–1070 | 920–1025 | Too far left |
| 300 | 1040–1070 | 940–1020 | Street continues too high |
| 215 | — | 970–1000 | Premature landmark junction |

**Massive improvement versus Step 7.**

Current road converges almost vertically through upper half. Target bends gracefully right towards arena.

Correct final 150–250 m of street alignment. Move distant bend approximately 60–80 screen pixels right, bring disappearance point approximately 85–95 pixels down.

## 4.3 Biggest composition problem now

Target's left hero apartment presents broad, nearly frontal elevation.

Current left apartment presents long receding wall.

```text
TARGET

 Garden    Main apartment    Street   Side façade   Garden
 0–390        390–720       805–1015   1050–1250   1300–1672


STEP 9

 Long receding apartment     Street    Frontal apartment
 0–770                      785–995      1010–1440
```

Current right building resembles apartment that previously obstructed road, now shifted sideways.

Road clearance fixed. Building orientation remains wrong.

Need purpose-built foreground block arrangement.

---

# 5. Ranked defect register — highest impact

P0 = fundamental resemblance failure.  
P1 = conspicuous construction or rendering defect.  
P2 = secondary refinement.

Repeated defects grouped by location.

| Rank | Frame / position | Visible problem | Concrete fix |
|---:|---|---|---|
| 1 | #2 `(0–810,260–940)` | Massive receding left frontage replaces target's principal apartment and courtyard | Rotate and subdivide block. Establish hero apartment at x390–720 |
| 2 | #2 `(0–390,420–740)` | Entire left peristyle garden missing | Reserve actual courtyard void, tiled walks, columns and planted interior |
| 3 | #2 `(1010–1450,265–690)` | Frontal apartment slab dominates right side | Orient long elevation parallel to road, reduce exposed end wall |
| 4 | #2 `(1300–1672,350–580)` | Target's upper-right garden replaced by walls and roof mass | Move courtyard uphill and expose colonnade through lower wings |
| 5 | #2 `(950–1672,680–940)` | Courtyard placed excessively low and cropped | Move compound deeper into scene, preserve foreground tiled framing |
| 6 | #2 `(285–490,50–160)`, `(1200–1330,105–240)` | Geometric pine crowns immediately break illustrated appearance | Replace vegetation assets and branch construction |
| 7 | #2 `(1450–1672,215–680)` | Enormous cropped angular tree and trunk | Reposition into courtyard, reduce scale, rebuild silhouette |
| 8 | #2 entire | Excessively bold architectural ink | Separate silhouette, structure, detail and hatch stroke classes |
| 9 | #2 `(860–1383,15–215)` | Landmark vertically compressed | Correct projection and intervening roof heights |
| 10 | #2 `(340–700,640–940)` | Hero balconies misplaced, cropped and visually tangled | Build dedicated balcony around target `(550,505)` |
| 11 | #2 `(920–1040,210–450)` | Road aims too far left and reaches landmark too high | Refit distant centreline and vertical profile |
| 12 | #3 `(0–1672,0–300)` | Scattered detached development lacks streets and neighbourhood structure | Generate connected districts from parcels |
| 13 | #4 `(140–1672,125–940)` | Vast peach scatter field with artificial boundary | Replace individual scatter with coherent urban block LOD |
| 14 | #3 `(150–460,0–115)`, #4 `(390–670,180–290)` | Buildings inside river | Apply buffered water exclusion to complete footprints |
| 15 | #3 `(970–1580,290–460)` | Oversized monumental roofs, incomplete silhouettes, vegetation penetration | Rebuild complex topology and enforce exclusions |
| 16 | #3 `(220–1570,230–940)` | Pale green geometric parcel overlays | Generate physically defined land use |
| 17 | #4 `(625–1195,310–630)` | Detailed centre still isolated from surroundings | Extend arterial network and blend district representations |

---

# 6. Street frame — detailed defects

## 6.1 Roof construction

**6.3/10**

Foreground tiled surfaces improving. Individual courses increasingly convincing. Construction at boundaries remains weak.

| # | Priority | #2 Position | Defect | Fix |
|---|---|---|---|---|
| 18 | P1 | `(0–410,100–195)` | Upper-left roof alternates between tiled and smooth planes | Equal physical tile scale across slopes |
| 19 | P1 | `(170–425,100–175)` | Smooth salmon hip with heavy diagonal border | Add clipped courses and curved hip caps |
| 20 | P1 | `(0–310,185–198)` | Thick dark eave resembles continuous beam | Separate fascia, tile lips and underside |
| 21 | P1 | `(300–425,165–195)` | Thin roof edge projects awkwardly beyond end wall | Resolve eave offset and corner join |
| 22 | P1 | `(0–590,285–425)` | Large tiled slope excessively regular | Vary individual dimensions, colour and overlap |
| 23 | P1 | `(470–600,290–420)` | Pale diagonal hip loses definition, exposed tile strips | Clip rows against shared hip, add cap geometry |
| 24 | P1 | `(470–720,290–355)` | Triangular planes overlap visually | Resolve roof skeleton and narrow residual cells |
| 25 | P1 | `(550–820,245–310)` | Multiple competing skinny roof wedges | Merge adjacent roof volumes or establish proper valleys |
| 26 | P1 | `(305–425,390–540)` | Diagonal seam cuts abruptly through tiles | Continuous overlapping half-round caps |
| 27 | P1 | `(70–160,530–745)` | Foreground cap course resembles rectangular raised strip | Model curved ceramic pieces with shaded overlap |
| 28 | P1 | `(0–410,525–550)` | Long horizontal junction lacks readable drainage or ridge construction | Define ridge or valley explicitly |
| 29 | P1 | `(150–810,260–750)` | Receding verge carries repeated dark fragments | Clip terminal courses before edge generation |
| 30 | P1 | `(150–430,535–750)` | Narrow exposed orange strip parallel to eave | Align roof plane, fascia and tile coverage |
| 31 | P1 | `(0–205,920–940)` | Tiny unrelated foreground sliver | Reframe or enlarge into intentional foreground roof |
| 32 | P1 | `(1010–1220,265–365)` | Right apartment left slope almost completely smooth | Correct slope UV orientation and LOD |
| 33 | P1 | `(1095–1450,265–365)` | Tiled front slope resembles flat gridded sheet | Add restrained rounded lips and ceramic variation |
| 34 | P1 | `(1095–1455,357–371)` | Thick dark baseline | Model thin overhang with separated tile shadows |
| 35 | P1 | `(1200–1455,265–365)` | Strong diagonal hip without convincing cap course | Use dedicated curved hip mesh |
| 36 | P1 | `(1015–1380,205–305)` | Multiple roofs appear compressed into stacked sheets | Resolve footprint intersections and height ordering |
| 37 | P1 | `(1020–1170,210–265)` | Thin roof above broad roof resembles floating panel | Verify supporting wall geometry and vertical offsets |
| 38 | P1 | `(1380–1600,165–215)` | Irregular green and beige pieces interrupt roofline | Check roof coverage, canopy clearance and hidden-edge rejection |
| 39 | P1 | `(1450–1672,195–255)` | Flat orange plane meets tree with ambiguous support | Resolve tree/building overlap and add tile courses |
| 40 | P1 | `(980–1672,680–692)` | Detached-looking black ticks | Suppress terminal backside contours |
| 41 | P1 | `(955–982,685–940)` | Serrated left courtyard edge | Clip tiles, construct continuous verge |
| 42 | P1 | `(1150–1672,746–760)` | Regular dark ticks along inner eave | Rounded end caps and antialiased underside |
| 43 | P1 | `(1150–1180,755–860)` | Triangular exposed fragments along court return | Shared valley and closed inner corner |
| 44 | P1 | `(1170–1672,850–870)` | Peach tabs and narrow green gaps | Reconcile adjacent roof and planting boundaries |
| 45 | P1 | `(1060–1120,875–915)` | Cap terminates in overlapping rectangular fragments | Build explicit three-way junction |
| 46 | P2 | `(950–1672,680–940)` | Terracotta colour unusually uniform | Seed restrained individual washes |
| 47 | P2 | `(0–590,290–740)` | Rounded smooth tile shading resembles embossed material | Reduce normal strength, use painted overlap shading |

**Best roof area:** courtyard slope around `(1250,720)`.

**Worst roof area:** left apartment junction around `(550,350)`.

Roof generation should derive architectural edges from resolved topology. Outlining every individual mesh boundary produces most current clutter.

---

## 6.2 Walls, windows and balconies

**5.6/10**

Target's biggest advantage here comes from physical depth and readable masonry construction.

| # | Priority | #2 Position | Defect | Fix |
|---|---|---|---|---|
| 48 | P1 | `(0–305,195–315)` | Large blank upper-left plaster elevation | Lower mass, introduce articulated wall and credible openings |
| 49 | P1 | `(300–320,205–290)` | Corner ink swells into thick taper | Reduce stroke amplitude and maximum width |
| 50 | P1 | `(0–155,725–920)` | Residual wall stippling | Correct procedural hatch filtering |
| 51 | P1 | `(205–290,805–940)` | Dotted looping stain boundaries | Replace thresholded noise with smooth pigment masks |
| 52 | P1 | `(155–180,780–940)` | Extremely heavy foreground corner | Reduce to approximately 1.8 px |
| 53 | P1 | `(215–270,715–840)` | Window looks like brown striped inset | Recess aperture, model timber boards and sill |
| 54 | P1 | `(350–410,615–730)` | Shutter resembles flat brown crossbar | Add thickness, hinges and rotated leaves |
| 55 | P1 | `(375–425,775–910)` | Balcony doorway appears unfinished | Model jambs, internal shadow and threshold |
| 56 | P1 | `(425–750,350–740)` | Repeated narrow windows and dark lintel strokes | Introduce varied sill, shutter and reveal configurations |
| 57 | P1 | `(420–760,350–760)` | Heavy vertical party-wall divisions | Suppress duplicate edges, differentiate structural boundaries |
| 58 | P0 | `(345–490,800–940)` | Principal balcony cropped at bottom | Move higher and deeper, present broader elevation |
| 59 | P1 | `(425–480,800–940)` | Long diagonals visually cross deck and rail | Rebuild front rail in balcony-local coordinates, inspect occlusion |
| 60 | P1 | `(565–680,665–830)` | Multiple projecting balconies visually intersect | Enforce projection clearance and minimum bay separation |
| 61 | P1 | `(600–675,700–805)` | Rails collapse into dark crossed lines | Cull hidden edges, simplify distant rail geometry |
| 62 | P1 | `(785–920,290–495)` | Tiny balconies become angular ink tangles | Replace with simplified timber silhouettes at distance |
| 63 | P1 | `(1100–1430,365–620)` | Twelve openings form mechanical four-by-three grid | Vary bay spacing, shutter state and masonry |
| 64 | P1 | `(1120–1410,375–600)` | Window lintels resemble horizontal brush bars | Construct actual stone lintels with fine edge separation |
| 65 | P1 | `(1280–1340,375–430)` | Opening resembles modern rectangular glazing | Deep shaded recess and timber shutter treatment |
| 66 | P1 | `(1095–1110,375–625)` | Right apartment corner substantially too bold | Separate structural contour from silhouette |
| 67 | P1 | `(1090–1410,610–640)` | Competing parallel shop cornice lines | Replace overlapping contours with single moulded course |
| 68 | P1 | `(1430–1570,330–635)` | Broad golden wall feels empty and detached | Rebuild as lower courtyard wing |
| 69 | P1 | `(1550–1575,340–635)` | Dark vertical division resembles open gap | Inspect wall intersection and eliminate doubled line |
| 70 | P1 | `(1595–1672,380–680)` | Heavy trunk competes with wall edges | Move trunk into planting space |
| 71 | P1 | `(150–800,360–940)` | Missing pale horizontal masonry bands | Add projecting stringcourses beneath upper floors |
| 72 | P2 | `(0–1672,180–940)` | Few readable plaster chips, cracks and repairs | Add sparse seeded crack paths and correlated wash |

### Critical modelling change

Build dedicated left hero apartment.

Target composition requires:

| Feature | Target screen location |
|---|---|
| Main façade | `(390–720,280–940)` |
| Principal balcony | `(495–605,455–590)` |
| Secondary balcony | `(735–800,395–475)` |
| First shop | `(430–565,750–915)` |
| Second shop | `(600–705,625–820)` |
| Visible masonry bands | Across full façade |

Current procedural buildings contain most individual ingredients. Assembly and orientation prevent them reading properly.

---

## 6.3 Street, pavement and shops

**6.4/10**

Road now strongest compositional improvement.

Material still substantially different from target.

| # | Priority | #2 Position | Defect | Fix |
|---|---|---|---|---|
| 73 | P1 | `(640–1015,500–940)` | Inflated cellular paving | Flatten normals and use fitted irregular limestone slabs |
| 74 | P1 | `(650–945,750–940)` | Thick blurry grey joints | Reduce width and contrast approximately 45% |
| 75 | P1 | `(790–1015,400–700)` | Uniform Voronoi distribution | Introduce varied slab dimensions and staggered fitted edges |
| 76 | P1 | `(920–1020,230–400)` | Distant paving becomes noisy | Filter smaller joints by screen footprint |
| 77 | P1 | `(800–870,490–535)` | Abrupt break and notch in left sidewalk | Union sidewalk and side-street geometry |
| 78 | P1 | `(815–865,495–520)` | Beige angular infill interrupts curb | Rebuild junction with shared elevation and explicit corner returns |
| 79 | P1 | `(955–1015,450–800)` | Right curb repeatedly kinks between straight segments | Increase spline sampling and smooth offset curve |
| 80 | P1 | `(590–810,610–940)` | Left sidewalk resembles manufactured tiled strip | Model irregular individual curb and paving blocks |
| 81 | P1 | `(935–995,720–940)` | Right pavement lines lose continuity beneath foreground roof | Resolve foreground placement and terminal geometry |
| 82 | P1 | `(945–1020,230–470)` | Road edge appears strongly wavy near distance | Inspect curve tessellation and stroke displacement |
| 83 | P1 | `(855–990,570–885)` | Large angular lavender-grey shadow | Recompute cast shadow from corrected buildings, soften boundary |
| 84 | P1 | `(925–1015,285–480)` | Detached-looking grey shadow patches | Check caster geometry and blend fine shadow details |
| 85 | P1 | `(975–1095,565–690)` | Triangular bare grey ground beside frontage | Complete sidewalk, thresholds and parcel surface |
| 86 | P0 | `(1400–1600,625–690)` | Large empty flat grey pavement behind courtyard | Fill with attached wing, enclosed garden or credible circulation |
| 87 | P1 | `(1090–1410,620–690)` | Three shops concealed below counter height | Reposition foreground court and expose complete openings |
| 88 | P1 | `(1110–1390,645–685)` | Pottery resembles small faceted cream triangles | Lathed vessel profiles, handles, rims and contact shade |
| 89 | P1 | `(1200–1390,640–680)` | Shop shelves and products appear suspended against brown backdrop | Build interior walls, shelving supports and depth cues |
| 90 | P1 | `(510–685,740–940)` | Left shops compressed beneath balconies | Rotate frontage and increase visible opening width |
| 91 | P1 | `(555–610,850–925)` | White products resemble polygonal stones | Distinct ceramic silhouettes and thin dark rim ink |
| 92 | P1 | `(680–810,490–740)` | Commercial openings merge into dark vertical strips | Improve interior value separation and simplify occluding strokes |
| 93 | P2 | `(650–1015,300–940)` | Road colour lacks target's occasional ochre stones | Introduce restrained warm and cool limestone variation |
| 94 | P2 | `(500–1410,600–940)` | Weak grounding beneath shop furniture | Local contact occlusion and selective directional hatching |

Target road is much quieter visually.

Current paving competes directly with architectural detail. Reduce contrast before increasing geometry complexity.

---

# 7. Trees and courtyards

**3.8/10 — weakest street category.**

One courtyard restored. Vegetation remains dramatically below surrounding architectural quality.

| # | Priority | #2 Position | Defect | Fix |
|---|---|---|---|---|
| 95 | P0 | `(285–500,50–125)` | Left pine composed of inflated polygon cushions | Irregular broad canopy with overlapping foliage clusters |
| 96 | P1 | `(340–460,90–165)` | Straight rod branches | Curved tapering hierarchical branches |
| 97 | P1 | `(345–430,110–170)` | Lower crowns and branches disappear into roofs | Plant within reserved courtyard footprint |
| 98 | P1 | `(390,85)` | Left pine approximately 135 px too far right, 50 px too high | Match target centre `(255,135)` |
| 99 | P1 | `(425–500,100–195)` | Solid geometric cypress spikes | Ragged tapered foliage, vertical internal shading |
| 100 | P0 | `(1200–1330,110–155)` | Right pine too small and high | Increase crown width towards 230 px, move to `(1430,250)` |
| 101 | P1 | `(1230–1300,145–240)` | Symmetrical forked trunk | Vary branching heights, curvature and taper |
| 102 | P1 | `(1165–1250,145–240)` | Cypresses overlap landmark | Move outside arena silhouette |
| 103 | P0 | `(1450–1672,220–340)` | Large cropped polygonal discs | Replace with complete illustrated umbrella canopy |
| 104 | P1 | `(1590–1672,335–680)` | Oversized angular trunk | Reduce diameter, introduce irregular curvature |
| 105 | P1 | `(1590–1640,85–210)` | Tall distant spike resembles triangular wall | Replace cone proxy |
| 106 | P1 | `(0–145,65–120)` | Repetitive distant tree discs | Aggregate irregular foliage masses |
| 107 | P1 | `(200–550,95–155)` | Background tree clusters form horizontal shelves | Vary trunk heights and dominant canopy shapes |
| 108 | P0 | `(0–390,450–735)` | Missing left garden | Build dedicated peristyle |
| 109 | P1 | `(1160–1672,750–865)` | Right courtyard columns look like flat outlined strips | Model round shafts, capitals, bases and proper spacing |
| 110 | P1 | `(1270–1385,740–865)` | Oversized faceted egg-shaped shrub | Replace with low spreading irregular foliage |
| 111 | P1 | `(1380–1672,750–865)` | Repeated smooth spherical shrubs | Use layered foliage silhouettes and sparse branch detail |
| 112 | P1 | `(1170–1672,760–855)` | Empty flat background behind courtyard | Add shaded recessed portico wall and planted foreground |
| 113 | P2 | All vegetation | Smooth olive shading | Pale yellow-green upper wash, dark broken undersides |

### Target pine silhouette

Target uses:

- Broad, shallow, asymmetric crown.
- Scalloped outer contour.
- Clearly exposed branching.
- Numerous small secondary limbs.
- Fine irregular leaf marks.
- Light yellow-green upper surface.
- Dark ink concentrated underneath.

Strong improvement possible with authored foliage cards or multi-angle illustrated impostors. Existing smooth low-poly crowns unsuitable for hero distance.

---

# 8. Colosseum

**7.9/10 — still strongest asset.**

Excellent overall identity and width. Remaining architectural difference increasingly visible beside improved street composition.

| # | Priority | Frame / position | Defect | Fix |
|---|---|---|---|---|
| 114 | P1 | #2 `(860–1383,15–215)` | Visible elevation approximately 50 px short | Adjust vertical projection and roof occlusion |
| 115 | P1 | #2 `(1122,15)` | Centre approximately 27 px right, top 5 px high | Refine camera bearing |
| 116 | P1 | #2 `(865–1370,175–220)` | Lower arcade interrupted by roofs and trees | Lower intervening roofline and move vegetation |
| 117 | P1 | #2 `(900–1350,90–210)` | Arch openings resemble filled dark shapes | Recess tunnels, model soffits and inner piers |
| 118 | P1 | #2 `(960–1290,80–210)` | Pilasters thin, shallow and repetitive | Add projecting shafts, capitals and bases |
| 119 | P1 | #2 `(900–1350,20–75)` | Attic resembles vertical cream panels | Add horizontal and vertical masonry courses |
| 120 | P1 | #2 `(880–1375,70–90)` | Cornice reads as parallel ink lines | Model stepped stone projections and underside shade |
| 121 | P1 | #2 `(875–1365,118–135)` | Floor divisions lack architectural depth | Increase ledge projection and reduce repeated outlines |
| 122 | P1 | #2 `(860–925,30–205)` | Compressed vertical line pairs | Merge subpixel secondary edges |
| 123 | P1 | #2 `(1310–1380,30–200)` | Curved end susceptible to shimmering | Analytic antialiasing and projected spacing thresholds |
| 124 | P2 | #2 `(930–1320,35–65)` | Attic windows uniformly flat | Recess apertures and vary interior shade |
| 125 | P2 | #2 `(930–1300,20–210)` | Uniform golden limestone | Introduce pale individual blocks and irregular staining |
| 126 | P1 | #3 `(730–945,230–395)` | Interior remains smooth bowl | Add stepped seating tiers and radial circulation |
| 127 | P1 | #3 `(770–905,265–335)` | No readable stairs or access openings | Model radial stairs, entrances and seating divisions |
| 128 | P1 | #3 `(800–875,307–338)` | Arena floor weakly enclosed | Add podium wall and differentiated arena surface |
| 129 | P1 | #4 `(805–865,385–445)` | Landmark becomes pale disc | Preserve contrasting arcade and simplified stepped rings |

Avoid further uniform darkening of arches. Need relief, differentiated illumination and masonry detail.

---

# 9. Ink, sampling and rendering stability

**4.8/10**

Pen modification successful in principle. Current implementation over-applied.

| # | Priority | Frame / position | Defect | Fix |
|---|---|---|---|---|
| 130 | P1 | #2 `(0–155,725–920)` | Residual stippling | Filter procedural strokes |
| 131 | P1 | #2 `(205–290,805–940)` | Dotted noise contours | Replace discontinuous threshold masks |
| 132 | P1 | #2 `(155–180,780–940)` | Swollen vertical stroke | Clamp width by edge category |
| 133 | P1 | #2 `(300–320,205–290)` | Taper resembles ink blob | Reduce endpoint swelling |
| 134 | P1 | #2 `(1100–1440,370–620)` | Window ink too dominant | Reduce internal edge opacity and width |
| 135 | P1 | #2 `(1090–1410,610–640)` | Duplicate parallel strokes | Weld shared edges and suppress hidden lines |
| 136 | P1 | #2 `(345–680,650–940)` | Balcony strokes merge | Depth-test rails and simplify crossed diagonals |
| 137 | P1 | #2 `(950–1672,680–940)` | High-frequency tile-end edges | Filter by projected coverage |
| 138 | P1 | #2 `(850–1390,15–220)` | Landmark line crowding | Merge secondary lines at distance |
| 139 | P1 | #2 `(500–950,120–320)` | Distant building contours remain excessively dark | Distance-based opacity attenuation |
| 140 | P1 | #2 entire | Directional hatch shading largely absent | Introduce object-space architectural hatch fields |
| 141 | P1 | #2 entire | Pen wandering applied across different construction types too equally | Vary stroke profile by material and structural importance |
| 142 | P1 | #3 `(100–1550,150–940)` | Every small building retains strong individual contour | Aggregate edges at block scale |
| 143 | P1 | #3 `(400–1250,550–940)` | Dense roof clusters accumulate black angular noise | Simplify shared ridges and remove concealed boundaries |
| 144 | P1 | #4 `(625–1195,310–630)` | Subpixel structural ink dominates centre | Bake district-scale coverage |
| 145 | P1 | #4 `(140–1672,125–940)` | Thousands of small bright roof rectangles prone to crawling | Mipmapped neighbourhood representation |

### Recommended stroke behaviour

| Property | Starting adjustment |
|---|---|
| Structural width | −30–40% |
| Swelling amplitude | −50% |
| Wandering amplitude | −25–40% |
| Internal window ink | −35% |
| Distant internal ink | −50–75% |
| Tile silhouette | Preserve selectively |
| Directional hatch coverage | Increase substantially |

Keep deformation stable in object space. Random variation per frame would cause severe crawling.

Use separate stroke profiles for plaster cracks, timber, stone, tile edges, vegetation and silhouettes.

---

# 10. Colour and watercolour

**6.2/10**

Correct broad material families. Target remains lighter, airier and more pigment-driven.

| # | Frame / position | Difference | Fix |
|---|---|---|---|
| 146 | #2 `(0–420,185–350)` | Golden uniform plaster | Raise ivory base and reduce ochre coverage |
| 147 | #2 `(150–780,350–940)` | Smooth yellow façade shading | Introduce irregular translucent wash and pale untouched areas |
| 148 | #2 `(1100–1570,330–630)` | Excessive warm brown wall coverage | Lighter limestone palette, localized staining |
| 149 | #2 `(0–810,250–740)` | Salmon roof repetition | Mix peach, cream, apricot and burnt clay |
| 150 | #2 `(950–1672,680–940)` | Smooth embossed ceramic shading | Reduce smooth gradients and introduce painted overlap accents |
| 151 | #2 `(640–1010,350–940)` | Grey paving joints dominate | Reduce value contrast |
| 152 | #2 `(855–1090,560–900)` | Purple-grey shadow resembles transparent polygon | Introduce broken soft wash and narrow contact shadows |
| 153 | #2 `(1400–1600,625–690)` | Unexplained taupe ground | Complete physical courtyard surface and surrounding geometry |
| 154 | #2 `(285–500,50–140)` | Muddy olive foliage | Luminous yellow-green crowns and darker undersides |
| 155 | #2 entire | Limited visible paper fibre | Fine neutral output-resolution paper texture |
| 156 | #2 entire | Insufficient pigment granulation | Correlated multiscale material-local wash |
| 157 | #3 `(1100–1570,225–515)` | Mint-green geometric boundaries | Muted varied garden and soil pigments |
| 158 | #3 `(0–1672,0–300)` | Bright repeated distant orange houses | Reduce saturation, soften contrast and vary neighbourhood colour |
| 159 | #4 entire | Olive terrain and peach halo dominate | Introduce physically motivated land-cover variation |

### Most important colour adjustment

Preserve more unpainted paper.

Target's plaster contains broad near-white regions with selective warm staining. Current renderer applies substantial pigment across almost every surface.

Starting adjustments:

- Plaster brightness approximately +6–10%.
- Plaster yellow saturation approximately −20%.
- Roof saturation approximately −10%.
- Shadow opacity approximately −15%.
- Greater warm/cool variation within limestone.

Validate after geometry changes.

---

# 11. Distance, skyline and sky

**4.5/10 — essentially unchanged.**

| # | Frame / position | Defect | Fix |
|---|---|---|---|
| 160 | #2 `(0–860,0–75)` | Smooth grey-blue sky | Granulated pale blue wash |
| 161 | #2 `(1400–1672,0–60)` | Blurred cloud streaks | Authored irregular white cloud masses |
| 162 | #2 `(0–860,50–120)` | Hills resemble overlapping smooth ribbons | Irregular silhouettes and sage-green wash |
| 163 | #2 `(1390–1672,65–125)` | Featureless terrain bands | Sparse woodland and broken contours |
| 164 | #2 `(480–855,105–155)` | Detached cream boxes with orange caps | Simplified articulated façades and connected roof masses |
| 165 | #2 `(560–680,110–145)` | Distant houses appear suspended over pale terrain | Terrain-conforming foundations and contact shade |
| 166 | #2 `(700–850,110–145)` | Repeated proxy modules | Generate varied attached neighbourhoods |
| 167 | #2 `(450–860,125–170)` | Abrupt disappearance of architectural ink | Crossfade simplified ink coverage |
| 168 | #2 `(1390–1672,120–180)` | Dark detailed buildings beside primitive proxies | Consistent projected-size LOD thresholds |
| 169 | #2 entire horizon | Weak atmospheric recession | Blend distant pigment towards paper colour |

Target keeps architectural identity almost to horizon.

Current transition from outlined buildings to miniature cream boxes especially damaging.

---

# 12. Mid frame — #3

**Zoom 16.5, pitch 60 — 4.3/10**

More populated surroundings improve first impression. Enlarged inspection reveals multiple serious placement and geometry failures.

## 12.1 Ranked mid-frame defects

| # | Priority | Position | Defect | Fix |
|---|---|---|---|---|
| 170 | P0 | `(0–1672,0–300)` | Detached houses scattered across terrain | Generate connected streets, blocks and compounds |
| 171 | P0 | `(150–460,0–115)` | Houses visibly standing inside river | Buffered water exclusion |
| 172 | P0 | `(965–1180,315–400)` | Giant irregular roof partly disappears into tan surface | Inspect terrain penetration, clipping and depth ordering |
| 173 | P0 | `(1010–1185,310–360)` | Roof ridge ink continues across apparently missing roof surface | Resolve surface coverage before generating edges |
| 174 | P0 | `(1305–1580,325–445)` | Monumental roof complex disproportionately large | Separate into credible structural wings and courts |
| 175 | P0 | `(1320–1560,330–435)` | Numerous green tree tips visibly penetrate tiled roofs | Apply footprint and canopy collision exclusions |
| 176 | P0 | `(1160–1245,365–435)` | Trees appear through smaller triangular roof | Remove interior planting intersecting buildings |
| 177 | P0 | `(220–710,330–560)` | Large rectangular green overlays | Generate enclosed planted parcels |
| 178 | P0 | `(1080–1570,225–515)` | Hard-edged green grid extends through monumental district | Replace generic parcel texture |
| 179 | P0 | `(1250–1672,520–850)` | Vast undeveloped ochre area | Complete district or deliberately design open landscape |
| 180 | P1 | `(965–1170,310–395)` | Roof resembles clipped orange polygon with incomplete perimeter | Inspect triangulation, material IDs and terrain mask |
| 181 | P1 | `(1070–1190,350–395)` | Thin dark ridge extends over tan wedge | Generate ink from final visible mesh |
| 182 | P1 | `(1160–1245,365–435)` | Narrow triangular complex wedged against neighbouring building | Reconcile footprints and minimum usable width |
| 183 | P1 | `(1310–1580,400–455)` | Tiny repeated apertures beneath enormous roof spans | Introduce bays, porticoes and differentiated heights |
| 184 | P1 | `(1275–1630,430–530)` | Angular outer platform and heavy grey border | Model retaining edge, entrances, steps and ground transition |
| 185 | P1 | `(1230–1360,430–530)` | Raised-looking green surface with abrupt boundary | Conform terrain or explicitly build terrace |
| 186 | P1 | `(935–1015,440–495)` | Isolated white oval depression remains | Complete intended structure or remove excavation |
| 187 | P1 | `(940–1015,435–460)` | Dark crescent around oval | Verify normals, excavation depth and contact shade |
| 188 | P1 | `(700–975,295–420)` | Broad pale amphitheatre apron | Add paving, entrances and street connections |
| 189 | P1 | `(730–945,230–395)` | Smooth unfinished seating bowl | Stepped cavea and radial access |
| 190 | P1 | `(695–825,185–265)` | Large simple roof behind arena lacks supporting urban programme | Add porticoes, subsidiary wings and frontage |
| 191 | P1 | `(990–1160,180–285)` | Empty interior enclosure | Develop secondary parcels and circulation |
| 192 | P1 | `(100–700,300–760)` | Buildings concentrated along perimeter ribbons | Generate connected rear compounds |
| 193 | P1 | `(175–335,300–650)` | Long thin block around vacant ground | Subdivide deep parcels |
| 194 | P1 | `(315–695,375–550)` | Woodland forms rigid rectangular carpet | Design formal garden with enclosures or organic woodland |
| 195 | P1 | `(345–660,395–530)` | Hundreds of identical tiny crowns on sticks | Aggregate canopy groups |
| 196 | P1 | `(475–625,395–465)` | Building buried in trees without visible access | Reserve entrance and paths |
| 197 | P1 | `(220–430,520–680)` | Roads diminish into narrow disconnected lines | Union carriageway geometry across intersections |
| 198 | P1 | `(440–700,480–640)` | Road links visually disappear into development | Enforce setbacks and continuous street masks |
| 199 | P1 | `(400–675,650–940)` | Numerous overlapping-looking hips and roofs | Resolve shared building boundaries before roof generation |
| 200 | P1 | `(735–1030,550–940)` | Dense angular roof carpet | Merge connected structures and simplify internal contours |
| 201 | P1 | `(990–1300,675–940)` | Thin triangular residual roofs | Enforce minimum slope area and merge residual plots |
| 202 | P1 | `(920–1150,640–940)` | Repeated rectangular courtyard stamps | Vary court proportions, gardens and entrances |
| 203 | P1 | `(1500–1610,625–705)` | Isolated housing fragment | Connect to street and surrounding parcels |
| 204 | P1 | `(1360–1672,540–800)` | Loose trees scattered across empty soil | Add defined land use and planting groups |
| 205 | P1 | `(1200–1500,265–510)` | Tree shadows resemble disconnected grey discs | Directional canopy shadows and contact shade |
| 206 | P1 | `(0–470,0–115)` | Uniform cyan water | Muted painted water and constructed banks |
| 207 | P1 | `(315–475,0–100)` | Angular secondary channel and interrupted shoreline | Improve channel tessellation and land exclusions |
| 208 | P1 | `(0–700,200–355)` | Clear empty strip between detailed district and scattered houses | Blend connected development through intermediate LOD |
| 209 | P1 | `(0–1672,0–260)` | Houses vary between complete cubes and apparently buried roof caps | Inspect terrain sampling across each footprint |
| 210 | P1 | `(30–1600,150–940)` | Heavy individual building contours persist across zoom | Reduce internal edges by projected spacing |

## 12.2 Particularly concerning roof failure

Around **`(1060,345)`**, orange roof mass has irregular missing-looking upper and right sections.

Dark ridge lines extend beyond orange material into tan surface.

Possible causes:

- Terrain or ground polygons intersect roof.
- Incorrect depth ordering.
- Incomplete roof triangulation.
- Clipping mask affects roof material independently from ink.
- Mismatched geometry between fill and outline passes.

High-priority diagnostic location. Distinct from ordinary stylistic disagreement.

## 12.3 Monumental building scale

Right complex approximately 275 projected pixels wide. Colosseum approximately 215 px.

Large ancient complexes can exceed amphitheatre dimensions. Current construction lacks convincing explanation for scale.

Need:

- Structural bays.
- Separate roof ridges.
- Raised central halls.
- Lower side aisles.
- Open inner courts.
- Entrance axes.
- Porticoes.
- Enclosing walls.
- Visible circulation.

Remove trees intersecting roofs before further detailing.

---

# 13. Far frame — #4

**Zoom 14.5, pitch 50 — 3.0/10**

More geographic coverage. Still reads as detailed demonstration district surrounded by generated scatter.

## Ranked far-frame defects

| # | Priority | Position | Defect | Fix |
|---|---|---|---|---|
| 211 | P0 | `(140–1672,125–940)` | Vast distributed field of tiny peach rectangles | Generate neighbourhood-scale roof masses |
| 212 | P0 | `(625–1195,310–630)` | Detailed city abruptly isolated from primitive surroundings | Extend block network and intermediate representation |
| 213 | P0 | `(390–590,260–290)` | Roofs directly over main river | Exclude buffered water polygons |
| 214 | P0 | `(605–675,180–265)` | Roofs interrupt both channels at river split | Correct island and channel masks |
| 215 | P0 | `(140–470,300–940)` | Settlement appears randomly distributed, no roads | Generate arterial network before structures |
| 216 | P0 | `(1100–1672,250–940)` | Uniform scatter density lacks urban hierarchy | Use road accessibility and parcel density |
| 217 | P1 | `(730–1090,125–180)` | Hard northern edge to scattered development | Follow plausible urban boundaries and terrain |
| 218 | P1 | `(140–300,390–900)` | Artificial curved outer cutoff | Replace radius-based density with land-use masks |
| 219 | P1 | `(580–1270,275–700)` | Pale peach halo around detailed district | Blend terrain through physically defined land cover |
| 220 | P1 | `(625–775,390–585)` | Polygonal terrain colour changes | Remove development-boundary dependence |
| 221 | P1 | `(890–1030,405–480)` | Oversized orange complex stamps | Preserve wings and separated courts |
| 222 | P1 | `(965–1020,425–475)` | Green points visible on large roof | Remove intersecting vegetation |
| 223 | P1 | `(855–885,450–480)` | Unexplained white oval | Resolve source structure |
| 224 | P1 | `(795–875,375–450)` | Landmark reads as pale bowl | Dedicated simplified arena mesh |
| 225 | P1 | `(685–960,480–610)` | Southern district excessively detailed | Aggregate roofs, preserve major streets |
| 226 | P1 | `(760–950,500–580)` | Dense dark subpixel geometry | Bake filtered colour and structural coverage |
| 227 | P1 | `(710–795,435–490)` | Rectangular granular plantation | Continuous canopy and readable garden enclosure |
| 228 | P1 | `(930–1040,400–495)` | Pale straight-sided landscape patch | Define physical monumental precinct |
| 229 | P1 | `(1030–1195,405–480)` | Settlement ribbon terminates abruptly | Continue roads into adjacent districts |
| 230 | P1 | `(930–1120,490–550)` | Disconnected southern building strip | Fill parcels and secondary connections |
| 231 | P1 | `(625–700,405–445)` | Western spur ends without destination | Extend route to surrounding development |
| 232 | P1 | `(710–850,560–635)` | Southern road stops at artificial boundary | Continue regional network |
| 233 | P1 | `(870–960,565–625)` | Bright road endcaps protrude into scatter | Connect to meaningful roads |
| 234 | P1 | `(0–1180,0–320)` | Uniform saturated cyan river | Muted blue-green wash and bank detail |
| 235 | P1 | `(610–675,165–270)` | Angular secondary channel | Refine channel spline and topology |
| 236 | P1 | `(300–650,230–305)` | Repeated dark shoreline marks | Inspect terrain intersections and shadow sampling |
| 237 | P1 | `(610–790,20–200)` | Faceted river bends | Adaptive tessellation by curvature |
| 238 | P1 | `(660–680,215–235)` | Small dark fragment inside secondary channel | Remove sliver polygons or submerged geometry |
| 239 | P1 | `(0–600,330–940)` | Flat olive landscape beneath scattered roofs | Add roads, groves, fields and relief |
| 240 | P1 | `(1200–1672,0–330)` | No readable regional landscape structure | Develop hills, woodland and settlement hierarchy |
| 241 | P2 | Entire frame | Smooth digital terrain noise | Layered illustrated soil and vegetation materials |

### Far-frame generation recommendation

Stop placing isolated house proxies across terrain.

At this zoom, generate **city structure first**.

| Element | Recommended representation |
|---|---|
| Major streets | Continuous pale routes |
| Neighbourhoods | Connected roof masses |
| Ordinary houses | Filtered aggregate colour |
| Individual windows | Suppressed |
| Balconies | Suppressed |
| Individual tiles | Suppressed |
| Monumental complexes | Simplified differentiated wings |
| Colosseum | Dedicated arena LOD |
| Woodland | Continuous clustered canopy |
| Gardens | Enclosed planted shapes |
| Terrain | Illustrated land-cover regions |
| River | Continuous water with banks and exclusions |
| Ink | Major district boundaries and landmarks |

Current far frame contains excessive individual building information and insufficient geographic information.

---

# 14. Z-fighting, holes, floating geometry and flicker

## Technical inspection priorities

Still frames show symptoms. Actual mesh topology and temporal instability remain unverified.

| Risk | Frame / position | Visible evidence | Investigation |
|---|---|---|---|
| **Critical** | #3 `(965–1180,315–400)` | Roof surface disappears beneath tan regions while ink continues | Flat object IDs, depth, terrain visibility |
| **Critical** | #3 `(1305–1580,325–445)` | Green vegetation protrudes through roofs | Building and vegetation collision tests |
| **Critical** | #3 `(150–460,0–115)` | Houses occupy river | Water-mask debugging |
| **Critical** | #4 `(390–675,180–290)` | Numerous roofs over water | Check exclusion across every LOD |
| Very high | #2 `(950–1672,680–940)` | Repeated black tile fragments | Visualize tile backs, clipped geometry and edge IDs |
| Very high | #2 `(565–680,665–830)` | Balcony rails visually overlap | Inspect object IDs and hidden-line rejection |
| Very high | #2 `(470–720,290–420)` | Competing roof slopes and thin exposed sections | Roof intersection and shared-edge checks |
| High | #2 `(0–155,725–920)` | Isolated wall dots | Disable hatch, noise and ink separately |
| High | #2 `(205–290,805–940)` | Discontinuous looping marks | Inspect procedural threshold and derivatives |
| High | #2 `(1380–1600,165–215)` | Green and tan interruptions along roof | Check terrain, roof and tree intersections |
| High | #2 `(1020–1170,210–265)` | Thin floating-looking roof panel | Verify wall support and height offsets |
| High | #2 `(800–870,490–535)` | Broken pavement geometry | Inspect intersection mesh |
| High | #2 `(1170–1672,850–870)` | Narrow green slots between tile rows | Inspect inner court roof closure |
| High | #2 `(860–1383,15–215)` | Dense parallel fine landmark strokes | Slow camera motion and supersampling |
| High | #3 `(935–1015,440–495)` | Oval resembles ground hole | Inspect excavation and intended object |
| High | #3 `(400–1250,550–940)` | Dense competing roof boundaries | Footprint and roof overlap tests |
| High | #3 `(0–1672,0–260)` | Mixed buried-looking houses and roof caps | Inspect terrain-relative placement |
| Very high | #4 `(140–1672,125–940)` | Thousands of tiny disconnected bright rectangles | Inspect temporal stability and LOD |
| Very high | #4 `(625–1195,310–630)` | Subpixel architectural detail | Compare aggregated district rendering |

### Recommended diagnostic sequence

1. Disable ink.
2. Disable hatching and pigment noise.
3. Render flat building IDs.
4. Render separate roof-plane IDs.
5. Render linear depth.
6. Hide terrain.
7. Display backfaces and intersecting polygons.
8. Freeze LOD.
9. Move camera slowly through fractional-pixel increments.
10. Compare against 4× supersampled stationary reference.

Especially useful test for mid-frame giant roof: hide terrain completely. If orange roof reappears intact, investigate elevation and depth interaction immediately.

**Confirmed visible placement failures:** buildings over water and vegetation protruding through roofs.

**Unconfirmed:** true Z-fighting, detached roof meshes, open mesh holes and temporal flicker.

---

# 15. Historical credibility and anachronisms

No unmistakable modern vehicles, electrical infrastructure or contemporary street furniture visible.

Main concerns involve architectural vocabulary and settlement structure.

| # | Frame / position | Concern | Fix |
|---|---|---|---|
| 242 | #2 `(1120–1410,375–600)` | Regular apartment window grid feels modern | Vary stone framing, shutters and openings |
| 243 | #2 `(350–750,350–740)` | Crossbar windows resemble modern glazing | Recessed timber-shutter vocabulary |
| 244 | #2 `(1100–1450,365–690)` | Freestanding apartment-block character | Attach to surrounding insula and courtyard wings |
| 245 | #2 `(590–1010,500–940)` | Manufactured curb strip | Irregular fitted limestone blocks |
| 246 | #2 `(0–810,260–740)` | Completely uniform rounded tiles feel generic Mediterranean | Introduce selective tegula and imbrex construction where compatible with target |
| 247 | #3 `(1305–1580,325–445)` | Enormous warehouse-like roof spans | Credible bearing walls, halls and porticoes |
| 248 | #3 `(0–1672,0–300)` | Detached suburban settlement character | Attached housing and shared-wall compounds |
| 249 | #3 `(730–945,230–395)` | Amphitheatre lacks seating organisation | Cavea, radial access and arena enclosure |
| 250 | #4 `(140–1672,125–940)` | Dispersed suburban scatter around central Rome | Continuous urban fabric and arterial roads |
| 251 | #2–4 `(1630–1665,8–70)` | Modern zoom controls | Disable in artwork capture mode |
| 252 | #2–4 `(1648,918)` | Modern information button | Export interface-free capture |

Target itself takes picturesque historical liberties. Match supplied artwork before pursuing archaeological accuracy.

---

# 16. Step 7 acceptance criteria revisited

| Previous requirement | Step 9 result | Status |
|---|---|---|
| Colosseum approximately 530 px wide | ≈523 px | ✅ |
| Top around y20 | ≈15 px | ✅ |
| Left around x830 | ≈860 px | 🟡 |
| Base around y270 | ≈215 px | ❌ |
| Continuous visible street | Achieved | ✅ |
| No central building obstruction | Achieved | ✅ |
| Street centre at bottom x815 | ≈795 px visible carriageway | ✅ |
| Street centre near landmark x1055 | ≈985 px | 🟡 |
| Bottom width approximately 440 px | ≈310 px visible | 🟡 |
| Main apartment x390–720 | Long receding elevation | ❌ |
| Principal balcony `(550,505)` | Nearest examples much lower | ❌ |
| Secondary balcony `(765,435)` | Small distant examples | 🟡 |
| Three readable shops | Several visible, partially concealed | 🟡 |
| Left courtyard | Missing | ❌ |
| Right courtyard | Visible at bottom | 🟡 |
| Two convincing umbrella pines | Geometric crowns remain | ❌ |
| No unresolved roof intersections | Several suspicious junctions | ❌ |
| No detached pavement fragments | Sidewalk notch remains | 🟡 |
| No wall dots | Faint residual dots remain | ❌ |
| Organic pen character | Clearly introduced | ✅ |
| Correct ink hierarchy | Excessive weight | ❌ |
| Oval feature resolved | Still present | ❌ |
| Surrounding settlement populated | Extensive scattered proxies | 🟡 |
| No visible map controls | Still present | ❌ |

---

# 17. Recommended Step 10 milestone

**Preserve current road clearance. Rebuild foreground composition around it.**

Avoid another wholesale camera redesign. Current road provides usable foundation.

## Stage A — Foreground composition

Lock these projected landmarks:

| Feature | Required position |
|---|---|
| Colosseum | `(830,20)–(1360,270)` |
| Road bottom | `x595–1040` |
| Road at y650 | `x805–1015` |
| Road at y450 | `x930–1045` |
| Road disappearance | `(1055,305)` |
| Main left apartment | `x390–720` |
| Principal balcony | `(550,505)` |
| Left courtyard | `(0–390,450–735)` |
| Right courtyard | `(1300–1672,380–575)` |
| Left pine crown | `(135–375,95–180)` |
| Right pine crown | `(1320–1550,205–285)` |

Use plain clay geometry until composition matches.

## Stage B — Complete hero assets

Author one apartment, one courtyard assembly, one umbrella pine and one cypress to target quality.

Resolve:

- Roof skeleton and caps.
- Closed eaves.
- Horizontal masonry courses.
- Deep window openings.
- Timber balconies.
- Recessed shops.
- Ceramic products.
- Round courtyard columns.
- Irregular vegetation.

## Stage C — Illustration quality

1. Reduce structural ink weight.
2. Reduce swelling amplitude.
3. Eliminate dotted hatching.
4. Introduce directional hatch strokes.
5. Lighten plaster.
6. Flatten paving relief.
7. Add irregular pigment washes.
8. Replace smooth digital sky.

## Stage D — Aerial correctness

1. Hard water exclusions.
2. Hard building/vegetation exclusions.
3. Repair disappearing monumental roof surfaces.
4. Remove generic green parcel overlays.
5. Generate connected surrounding neighbourhoods.
6. Introduce aggregated district LOD.

### Estimated resemblance potential

| Milestone | Potential street score |
|---|---:|
| Current Step 9 | **6.3** |
| Correct frontage and courtyard placement | 7.1 |
| Replace hero vegetation | 7.5 |
| Resolve roof construction and openings | 7.9 |
| Refine ink and watercolour | 8.3 |
| Improve landmark, sky and distance | 8.5–8.8 |

Art-direction estimates.

---

# 18. Top 5 fixes

## 1. Rebuild hero frontage and both courtyards

**Highest impact.**

Preserve continuous road. Rotate left apartment into broader elevation. Place dominant balcony around `(550,505)`. Restore left garden. Move right courtyard upward approximately 300 px. Replace large frontal right apartment with street-parallel wing.

## 2. Fix city generation and placement exclusions

Eliminate every building inside river and every tree penetrating roof. Repair incomplete monumental roof around #3 `(1060,345)`.

Replace random surrounding houses with connected neighbourhoods. Give green parcels actual architectural and landscape functions.

## 3. Replace vegetation

Complete redesign of umbrella pines, cypresses and shrubs.

Irregular scalloped crowns, tapered curved branches, fine foliage ink, layered yellow-green washes. Existing polygonal vegetation remains immediately recognisable as low-poly geometry.

## 4. Correct ink hierarchy and watercolour materials

Reduce structural ink approximately 30–40%. Halve swelling amplitude. Preserve subtle wandering. Eliminate residual dots. Introduce genuine directional hatching, brighter plaster, quieter paving, paper grain and transparent pigment.

## 5. Resolve roof construction and landmark proportions

Clip tile rows before outlining. Build continuous caps, fascia, closed undersides and rounded terminal tiles. Remove black eave ticks and exposed corner fragments.

Preserve Colosseum width. Increase visible height approximately 50 px. Move distant street bend right and expose lower arcade.

---

**Final verdict — Street 6.3 · Mid 4.3 · Far 3.0.**

Strongest asset: Colosseum.  
Biggest improvement: uninterrupted street.  
Biggest remaining composition problem: foreground building orientation.  
Biggest illustration problem: vegetation and excessive ink.  
Biggest technical problem: spatial placement and exclusion failures.

**Step 9 finally has usable street composition. Step 10 needs authored foreground architecture, disciplined penwork and coherent city generation.**