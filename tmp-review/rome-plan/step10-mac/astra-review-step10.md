# Step 10 — Art direction review

**Cleaner street rendering. Better settlement placement. Main composition problems unchanged.**

| Frame | Step 5 | Step 7 | Step 9 | Step 10 | Δ vs 9 |
|---|---:|---:|---:|---:|---:|
| **#2 Street** | 5.0 | 5.6 | 6.3 | **6.6** | +0.3 |
| **#3 Mid** | 3.8 | 4.1 | 4.3 | **4.8** | +0.5 |
| **#4 Far** | 2.4 | 2.6 | 3.0 | **3.6** | +0.6 |

Best improvements — removal of plaster dots, calmer ink, river exclusions, more organised outer settlement.

Biggest remaining weakness — foreground architecture still arranged differently from target. Vegetation remains conspicuously low-poly. Aerial views still expose generation boundaries.

Inspected enlarged pixel crops of plaster, balconies, roof intersections, courtyard eaves, river channels and monumental buildings. Also sampled actual pixel values across several architectural strokes.

Coordinates approximate, measured from top-left at 1672 × 941. Step 9 comparisons based on supplied written review. No previous frames available for direct comparison.

---

# 1. Resemblance scores

Category scores judge street frame, consistent with previous review.

| Category | Step 7 | Step 9 | Step 10 | Δ | Main remaining difference |
|---|---:|---:|---:|---:|---|
| Composition | 5.0 | 7.3 | **7.3** | — | Foreground block arrangement |
| Colosseum | 8.0 | 7.9 | **7.9** | — | Compressed elevation, flat arcades |
| Roofs | 5.8 | 6.3 | **6.5** | +0.2 | Hips, terminations, inconsistent tiles |
| Walls/windows | 5.5 | 5.6 | **6.1** | +0.5 | Shallow openings, missing masonry |
| Street/shops | 5.0 | 6.4 | **6.4** | — | Paving, shop depth, missing frontage |
| Trees/courtyards | 3.0 | 3.8 | **3.8** | — | Polygonal vegetation and placement |
| Ink | 4.5 | 4.8 | **6.2** | +1.4 | Stroke hierarchy, weak hatching |
| Colour | 6.0 | 6.2 | **6.4** | +0.2 | Golden plaster, digital shading |
| Distance/sky | 4.5 | 4.5 | **4.8** | +0.3 | Proxy houses, smooth landscape |
| **Overall street** | **5.6** | **6.3** | **6.6** | **+0.3** | |

Overall scores weighted by visual importance.

Mid and far judged against target's implied architectural density, urban character and illustration language. No matching aerial reference supplied.

---

# 2. Specific questions

## A. Do dots remain under eaves, in plaster cracks or on walls?

**Effectively resolved.**

Enlarged inspection shows substantial improvement.

| #2 position | Current observation | Verdict |
|---|---|---|
| `(0–155,725–920)` | Clean plaster with soft pigment variation | ✅ |
| `(0–155,725–785)` | Continuous translucent diagonal strokes beneath roof | ✅ |
| `(205–290,805–940)` | Previous dotted wandering contours absent | ✅ |
| `(0–305,195–330)` | Faint continuous diagonal shading | ✅ |
| `(1390–1550,175–230)` | Clean upper wall | ✅ |
| `(1440–1590,350–610)` | Smooth plaster with subdued variation | ✅ |

Particularly revealing area around `(255,855)` now clean.

I cannot identify convincing residual dotted crack patterns. Little actual crack drawing remains either.

**Remaining problem:** hatching too pale, broad and sparse.

At `(75–185,205–285)`, diagonal strokes resemble translucent bands. Target uses fine, closely spaced pen strokes beneath projecting architecture.

Recommended next adjustment:

- Preserve current dot removal.
- Narrow hatch strokes.
- Increase density locally beneath eaves.
- Concentrate stronger hatching inside windows, porticoes and shops.
- Introduce sparse, continuous branching plaster cracks.
- Keep illuminated wall centres mostly untouched.

Do not reintroduce thresholded procedural noise.

## B. Is ink weight right now?

**Much closer. Still slightly heavy on structural edges. Some internal details now too thin.**

Actual sampled widths from supplied PNG:

| Feature | Position | Step 10 dark core | Desired |
|---|---|---:|---:|
| Foreground left corner | `(164,850)` | 3 px | 1.5–2 px |
| Upper-left wall corner | `(307,250)` | 3–4 px | 1.5–2 px |
| Right apartment corner | `(1104,450)` | 3 px | 1.5–2 px |
| Right apartment eave | `(1170,365)` | 4 px | 1.5–2.5 px |
| Target left apartment corner | #1 `(390,535)` | 2 px | Reference |
| Target right edge of left apartment | #1 `(719,400)` | 1–2 px | Reference |

Widths measure dark pixel coverage, including adjacent shaded geometry where inseparable.

Swelling much better controlled. Previous felt-tip character substantially reduced.

However, balcony cross-bracing now exposes another problem. At `(490–620,650–790)`, some timber members have thick brown geometry while adjacent diagonals collapse into single dark lines.

**Do not apply another global 30% reduction.**

| Stroke class | Recommended change from Step 10 |
|---|---:|
| Near wall corners | −15–25% |
| Heavy eave baselines | −20–30% |
| Window outlines | Preserve |
| Thin balcony diagonals | Rebuild as actual timber |
| Tile joints | Preserve |
| Distant internal architecture | −25–40% opacity |
| Swelling amplitude | Preserve current setting |
| Directional hatching | Increase substantially |

Target contains more fine ink information than current renderer, despite having lighter primary outlines.

## C. Are tile-end ticks and ridge caps resolved?

**Partially. Both still visibly problematic.**

| #2 position | Current problem | Status |
|---|---|---|
| `(980–1672,680–692)` | Repeating peach projections with occasional dark gaps | Improved |
| `(955–982,685–940)` | Black triangular teeth along outer verge | Unresolved |
| `(1150–1672,746–760)` | Repeated dark Y-shaped terminal marks | Improved, visible |
| `(1150–1180,755–860)` | Dark triangular fragments along inner return | Unresolved |
| `(1170–1672,850–870)` | Peach tabs and thin green strip | Unresolved |
| `(1065–1085,685–880)` | Segmented ridge caps with regular scalloping | Improved |
| `(1050–1120,875–915)` | Awkward overlapping cap junction | Unresolved |
| `(70–160,530–745)` | Long cap strip with square-looking exposed end | Unresolved |

Enlarged court crop confirms remaining black marks attached to individual terminal tile edges.

Most obvious defect at `(1155,760)` continuing down towards `(1175,860)`.

Target also has individual tile-end marks. Difference lies in construction. Target shows rounded hollow ceramic ends attached to a coherent roof.

**Fix**

1. Construct continuous fascia and closed underside.
2. Clip tile courses against final verge and valley geometry.
3. Generate terminal half-cylinder profiles.
4. Suppress backside and concealed intersection ink.
5. Build dedicated ridge-to-hip junction pieces.
6. Apply projected-size filtering to individual terminal marks.

Current caps better, still resemble repeated procedural segments.

## D. Do houses still stand in river? Does outer town read as lanes?

### River

**No clearly identifiable houses standing in water now.**

| Frame | Position | Observation |
|---|---|---|
| #3 | `(150–335,75–115)` | Main channel largely clear |
| #3 | `(350–475,0–90)` | Houses occupy island and adjacent land |
| #4 | `(390–590,260–290)` | Continuous clear main channel |
| #4 | `(605–675,180–265)` | Island development separated from water |
| #4 | `(620,220)` | Previous reported water-placement failure absent |

Important distinction around island. Houses appear inside river's overall outline because island sits between channels. Enlarged inspection shows land beneath them.

**Water exclusion appears successful in supplied views.**

Remaining river defects:

- Tiny land fragment near #3 `(337,77)`.
- Corresponding fragment near #4 `(628,256)`.
- Dark enclosed sliver in secondary channel near #3 `(458,38)` and #4 `(669,224)`.
- Opposing shoreline spikes near #4 `(625,225)`.
- Angular bank geometry.

These look like channel topology or terrain-mask issues. No clear roofs on those fragments.

### Outer town

**Yes, partially. Considerable improvement.**

Visible aligned rows and neighbourhood clusters:

| Frame | Position | Observation |
|---|---|---|
| #3 | `(0–320,115–225)` | Parallel building arrangements |
| #3 | `(300–670,110–210)` | Recognisable rows and gaps |
| #3 | `(720–965,65–155)` | More coherent grouped development |
| #3 | `(1370–1672,80–210)` | Curving clusters |
| #4 | `(330–570,570–750)` | Repeated lane-like arrangements |
| #4 | `(590–890,640–815)` | Parallel neighbourhood rows |
| #4 | `(1070–1470,500–745)` | Distinct settlement clusters |

However, lanes remain mostly **negative space between houses**. Actual road surfaces and connections barely readable.

Far frame still resembles detached settlement patches around isolated detailed centre.

| Property | Step 10 assessment |
|---|---|
| River exclusion | Good |
| Building alignment | Improved |
| Local lane organisation | Recognisable |
| Continuous roads | Weak |
| Connected neighbourhoods | Weak |
| Urban density hierarchy | Weak |
| Integration with central district | Poor |

Next step — generate continuous road surfaces through these rows, connect to central streets, join selected buildings into shared-wall compounds.

## E. Do green parcels still have conspicuous straight edges?

**Yes. Less conspicuous than Step 9 description, still obvious.**

| Frame | Position | Severity |
|---|---|---|
| #3 | `(240–710,330–560)` | High |
| #3 | `(1100–1570,225–515)` | High |
| #3 | `(1180–1400,450–575)` | High |
| #3 | `(120–480,710–940)` | Medium |
| #3 | `(680–1040,750–940)` | Medium |
| #4 | `(690–825,420–515)` | Medium |
| #4 | `(915–1040,400–495)` | High |
| #4 | `(750–950,515–610)` | Medium |

Previous reported parallel green striping much less apparent. Broad parcel boundaries remain.

Especially obvious around monumental building at #3 `(1430,410)`.

Straight edges appropriate for formal gardens and walled precincts. Current boundaries lack sufficient physical explanation.

Add enclosing walls, paths, terraces, gates, planting beds and purposeful changes in ground material.

## F. Any new defects?

Several newly conspicuous issues. Cannot establish when introduced without Step 9 frames.

| Frame / position | Newly conspicuous issue | Fix |
|---|---|---|
| #2 `(485–625,640–795)` | Balcony front diagonal members appear as thin ink wires | Model complete timber cross-sections |
| #2 `(490–550,780–825)` | Isolated diagonal support appears disconnected | Connect bracket to wall socket and deck |
| #2 `(70–185,205–290)` | Broad transparent diagonal hatch bands | Narrow strokes, increase local density |
| #2 `(0–155,730–790)` | Large smooth polygonal underside shading | Model actual soffit and finer shadow hatching |
| #2 `(1380–1600,165–225)` | Pale upper wall appears to lack coherent roof coverage | Inspect roof assembly and occlusion |
| #3 `(995–1130,185–215)` | Bright triangular white ground patch inside enclosure | Validate material assignment and surface topology |
| #3 `(325–350,72–82)` | Tiny isolated land fragment | Clean river polygon topology |
| #3 `(450–465,30–45)` | Narrow outlined fragment inside side channel | Remove enclosed sliver |
| #4 `(610–640,215–230)` | Opposing angular shoreline protrusions | Smooth and validate bank boundaries |
| #4 `(275–1450,155–865)` | Large faceted terrain-colour envelope | Replace radial tint with land-use-based blending |
| #4 `(570–1300,550–850)` | Repeated aligned rows expose generation templates | Vary block depths, orientation and frontage lengths |

---

# 3. What improved, what hasn't, what got worse

| Category | Improved since Step 9 description | Still unresolved | Worse / newly exposed |
|---|---|---|---|
| Composition | Continuous street preserved | Same foreground arrangement and distant bend | No clear regression |
| Colosseum | Cleaner surrounding ink | Compressed elevation, shallow relief | No clear regression |
| Roofs | Cleaner tile edges and some cap construction | Hip seams, inconsistent slopes, exposed ends | Pale cap strips and square terminals more obvious |
| Walls/windows | Dots removed, cleaner corners | Flat openings, limited masonry | Blank plaster and shallow reveals more exposed |
| Street/shops | No clear material improvement | Paving, sidewalk notch, concealed shops | No clear regression |
| Trees/courtyards | No convincing change | Polygon crowns, cones, missing left garden | Increasingly conspicuous beside cleaner walls |
| Ink | Substantial improvement in weight and swelling | Missing hatch hierarchy, heavy structural edges | Some balcony members appear hairline-thin |
| Colour | Cleaner illuminated plaster | Excessive gold, weak paper texture | Broad translucent hatch bands |
| Distance/sky | Better grouped distant development | Primitive houses and smooth sky | Repeated rows visible |
| Mid | River clearance, reduced roof vegetation penetration, better outer rows | Broken monumental roof, oval, vacant parcels | Bright triangular ground patch |
| Far | River clearance, more ordered settlement | Isolated detailed centre, missing roads | Repetitive row templates and faceted terrain halo more apparent |

**Biggest technical improvement:** river exclusions.

**Biggest artistic improvement:** ink cleanup.

**Biggest remaining technical defect:** incomplete monumental roof.

**Biggest remaining artistic deficit:** architecture and vegetation composition.

---

# 4. Composition diagnosis

## 4.1 Colosseum

Almost identical projected placement to Step 9 measurements.

| Measurement | Target | Step 9 | Step 10 |
|---|---:|---:|---:|
| Left X | 830 | 860 | ≈860 |
| Right X | 1360 | 1383 | ≈1383 |
| Centre X | 1095 | 1122 | ≈1122 |
| Top Y | 20 | 15 | ≈15 |
| Visible base Y | 270 | 215 | ≈215 |
| Width | 530 | 523 | ≈523 |
| Visible height | 250 | 200 | ≈200 |
| Width/height | 2.12 | 2.62 | ≈2.62 |

Horizontal scale excellent. Visible elevation still **approximately 20% short**.

Upper cornice around `y=78`, target around `y=95`. Compression affects upper storeys too.

Investigate projection, model proportions and foreground roof occlusion independently.

Preserve projected width. Increase visible height roughly 50 px.

## 4.2 Street

Approximate visible carriageway boundaries.

| Y | Target X | Step 10 X | Difference |
|---:|---:|---:|---|
| 940 | 595–1040 | 640–950 | Too narrow, right edge concealed |
| 800 | 705–1015 | 715–975 | Fairly close |
| 650 | 805–1015 | 785–995 | Slightly left |
| 550 | 870–1025 | 835–1000 | Left |
| 450 | 930–1045 | 880–1010 | Too far left |
| 350 | 1000–1070 | 920–1025 | Too far left |
| 300 | 1040–1070 | 940–1020 | Street continues too high |
| 215 | — | 970–1000 | Premature landmark junction |

Target road bends right. Current road approaches landmark almost vertically.

Move distant bend approximately 60–80 screen pixels right. Bring disappearance point approximately 85–95 pixels down.

Preserve uninterrupted sightline.

## 4.3 Foreground architecture

**Single biggest composition discrepancy.**

Target's main apartment presents broad, readable elevation. Current apartment presents a long receding wall.

| Feature | Target | Step 10 |
|---|---|---|
| Left garden | `(0–390,450–735)` | Missing |
| Main apartment | `x390–720` | `x0–810`, severely foreshortened |
| Principal balcony | `(550,505)` | `(550,715)` |
| Secondary balcony | `(765,435)` | Several small overlapping examples |
| Right street frontage | `x1050–1250` | Broad frontal block `x1010–1450` |
| Right garden | `(1300–1672,380–575)` | `(950–1672,680–940)` |
| Left umbrella pine | `(255,135)` | `(390,85)` |
| Right umbrella pine | `(1430,250)` | `(1250,135)` plus cropped foreground tree |

Current right apartment occupies visual space needed for target's courtyard, lower roofs and side-facing architecture.

Further shader improvements alone cannot close this gap.

---

# 5. Ranked defect register

Repeated instances grouped by shared defect. Coordinates identify visible examples.

**P0** — fundamental resemblance or geometry failure.  
**P1** — conspicuous construction or rendering defect.  
**P2** — secondary refinement.

## 5.1 Highest-impact defects across all frames

| Rank | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|
| 1 | #2 `(0–810,260–940)` | Massive receding apartment replaces target's principal elevation | Rotate and subdivide block. Establish hero façade at `x390–720` |
| 2 | #2 `(0–390,420–740)` | Left peristyle garden missing | Reserve courtyard void, tiled walks, columns and planted interior |
| 3 | #2 `(1010–1450,265–690)` | Frontal apartment slab dominates right | Rotate long elevation parallel to street, narrow exposed end |
| 4 | #2 `(1300–1672,350–580)` | Upper-right garden replaced by walls and roof mass | Move compound deeper and expose colonnade through lower wings |
| 5 | #2 `(950–1672,680–940)` | Courtyard excessively low, cropped, conceals street frontage | Move approximately 300 px upward in projection |
| 6 | #2 `(285–490,50–160)` | Inflated polygonal pine crown | Rebuild with irregular overlapping foliage clusters |
| 7 | #2 `(1450–1672,215–680)` | Massive cropped tree and angular trunk | Reposition into garden, reduce scale and rebuild silhouette |
| 8 | #2 `(1200–1330,105–240)` | Small geometric pine interrupts Colosseum | Move towards `(1430,250)`, increase crown width |
| 9 | #2 `(860–1383,15–215)` | Colosseum visibly compressed | Correct elevation projection and foreground occlusion |
| 10 | #2 `(340–700,640–940)` | Hero balconies misplaced, cropped and tangled | Build dedicated principal balcony around `(550,505)` |
| 11 | #2 `(920–1040,210–450)` | Road aims left and reaches landmark too high | Refit distant centreline and vertical profile |
| 12 | #3 `(965–1180,310–400)` | Large roof partly disappears beneath tan surface | Diagnose roof fill, depth and terrain intersection |
| 13 | #4 `(275–1500,150–900)` | Outer settlement detached from detailed centre | Generate continuous arterial roads and shared district development |
| 14 | #3 `(0–1672,0–300)` | Outer houses organised into rows but lack actual streets | Materialise lane network and attached compounds |
| 15 | #4 `(625–1195,310–630)` | Abrupt central detail boundary | Introduce intermediate district LOD |
| 16 | #3 `(1305–1580,325–445)` | Monumental roof scale overwhelms surroundings | Separate into structural wings, courts and raised halls |
| 17 | #3 `(220–1570,230–940)` | Straight green parcel boundaries | Generate enclosed land uses and physical transitions |
| 18 | #2 entire | Smooth digital surfaces lack illustrated hatch and pigment hierarchy | Add material-specific penwork and selective transparent washes |

---

# 6. Street frame — detailed defects

## 6.1 Roofs — 6.5/10

Individual tile fields increasingly convincing. Construction at boundaries remains weak.

| # | Priority | #2 position | Defect | Fix |
|---:|---|---|---|---|
| 19 | P1 | `(0–410,100–195)` | Adjacent roof slopes alternate between tiled and smooth | Equal physical tile scale across slopes |
| 20 | P1 | `(170–425,100–175)` | Smooth salmon hip with heavy diagonal edge | Clip courses and add curved hip caps |
| 21 | P1 | `(0–310,185–198)` | Eave resembles thick dark beam | Separate fascia, tile lips and underside |
| 22 | P1 | `(300–425,165–195)` | Thin roof projects awkwardly beyond end wall | Reconcile overhang and corner join |
| 23 | P1 | `(0–590,285–425)` | Large tiled slope excessively regular | Vary overlap, dimensions and pigment |
| 24 | P1 | `(470–600,290–420)` | Pale diagonal hip loses tile definition | Clip rows to shared hip and add cap geometry |
| 25 | P1 | `(470–720,290–355)` | Triangular planes overlap visually | Resolve roof skeleton and narrow residual cells |
| 26 | P1 | `(550–820,245–310)` | Multiple skinny roof wedges | Merge adjacent volumes or establish valleys |
| 27 | P1 | `(305–425,390–540)` | Diagonal seam cuts abruptly through tiles | Continuous overlapping half-round caps |
| 28 | P1 | `(70–160,530–745)` | Cap resembles raised rectangular strip | Curved ceramic sections with overlap shade |
| 29 | P1 | `(145,736)` | Exposed square-looking cap terminal | Add rounded closed finial |
| 30 | P1 | `(0–410,525–550)` | Horizontal junction lacks readable drainage | Define ridge or valley explicitly |
| 31 | P1 | `(150–810,260–750)` | Receding verge carries small dark fragments | Clip terminal courses before edge extraction |
| 32 | P1 | `(150–430,535–750)` | Orange strip and interrupted coverage along eave | Align roof plane, fascia and tile coverage |
| 33 | P2 | `(0–205,920–940)` | Tiny unrelated foreground roof sliver | Reframe or enlarge into deliberate foreground roof |
| 34 | P1 | `(1010–1220,265–365)` | Right apartment left slope almost smooth | Correct UV orientation and projected tile LOD |
| 35 | P1 | `(1095–1450,265–365)` | Front tiled slope resembles gridded sheet | Add restrained rounded lips and variation |
| 36 | P1 | `(1095–1455,357–371)` | Heavy continuous roof baseline | Thinner fascia and separated tile shadows |
| 37 | P1 | `(1200–1455,265–365)` | Strong diagonal hip lacks convincing cap | Dedicated curved hip mesh |
| 38 | P1 | `(1015–1380,205–305)` | Roofs compressed into stacked sheets | Resolve footprint intersections and height ordering |
| 39 | P1 | `(1020–1170,210–265)` | Thin rectangular roof appears suspended over another | Verify supporting walls and vertical offsets |
| 40 | P1 | `(1380–1600,165–215)` | Wall top, vegetation and roof boundaries merge ambiguously | Inspect roof coverage and hidden-edge rejection |
| 41 | P1 | `(1450–1672,195–255)` | Flat orange plane meets tree with ambiguous support | Resolve canopy clearance and slope coverage |
| 42 | P1 | `(980–1672,680–692)` | Repeating peach tabs and dark gaps | Close crest and suppress backside contours |
| 43 | P1 | `(955–982,685–940)` | Serrated black outer court verge | Continuous edge mesh and clipped tiles |
| 44 | P1 | `(1150–1672,746–760)` | Repeated Y-shaped tile-end marks | Rounded terminal profiles with filtered ink |
| 45 | P1 | `(1150–1180,755–860)` | Dark triangular fragments along return | Shared valley and closed inner corner |
| 46 | P1 | `(1170–1672,850–870)` | Peach projections and narrow green strip | Reconcile adjacent roof and planting boundaries |
| 47 | P1 | `(1060–1120,875–915)` | Cap junction contains overlapping rectangular forms | Dedicated three-way junction |
| 48 | P2 | `(950–1672,680–940)` | Terracotta unusually uniform | Seed restrained individual washes |
| 49 | P2 | `(0–590,290–740)` | Rounded smooth tile shading resembles embossed material | Reduce normal strength and paint overlap shading |

**Best roof area:** courtyard slope around `(1300,720)`.

**Worst roof area:** left apartment junction around `(550,350)`.

Target tiles have visibly stronger curvature, irregular ink and individual pigment variation. Current tiles often resemble scales laid onto an otherwise smooth plane.

## 6.2 Walls, windows and balconies — 6.1/10

Cleaner plaster helps considerably. Physical depth now main limitation.

| # | Priority | #2 position | Defect | Fix |
|---:|---|---|---|---|
| 50 | P1 | `(0–305,195–315)` | Large blank upper-left plaster elevation | Lower mass and introduce articulated openings |
| 51 | P1 | `(70–185,205–290)` | Broad faint diagonal hatch bands | Fine closely spaced pen strokes |
| 52 | P1 | `(300–320,205–290)` | Heavy tapered corner | Clamp structural width |
| 53 | P1 | `(0–155,725–785)` | Smooth oversized soffit shading | Model underside and narrower hatch zone |
| 54 | P1 | `(155–180,780–940)` | Foreground corner still approximately 3 px | Reduce towards 1.8–2 px |
| 55 | P1 | `(215–270,715–840)` | Window resembles flat striped inset | Recess aperture, model timber boards and sill |
| 56 | P1 | `(350–410,615–730)` | Shutter resembles flat brown crossbar | Add thickness, hinges and rotated leaves |
| 57 | P1 | `(375–425,775–910)` | Balcony doorway appears unfinished | Jambs, threshold and shaded interior |
| 58 | P1 | `(425–750,350–740)` | Repeated narrow windows | Vary reveals, sill depth and shutters |
| 59 | P1 | `(420–760,350–760)` | Heavy vertical party-wall divisions | Suppress duplicate edges |
| 60 | P0 | `(345–490,800–940)` | Nearest balcony cropped by frame | Move principal balcony higher and deeper |
| 61 | P1 | `(425–480,800–940)` | Diagonals visually cross deck and rail | Rebuild rail in local coordinates and inspect occlusion |
| 62 | P1 | `(485–625,640–795)` | Outer braces collapse into thin ink wires | Model complete timber members |
| 63 | P1 | `(490–550,780–825)` | Diagonal bracket appears detached | Seat support into wall and deck |
| 64 | P1 | `(565–680,665–830)` | Multiple projecting balconies visually intersect | Enforce projection clearance and minimum bay separation |
| 65 | P1 | `(600–675,700–805)` | Rails collapse into dark crossed lines | Cull hidden edges and simplify distant geometry |
| 66 | P1 | `(785–920,290–495)` | Tiny balconies become angular ink tangles | Distance-specific timber silhouettes |
| 67 | P1 | `(1100–1430,365–620)` | Mechanical four-by-three window grid | Vary bay spacing and shutter states |
| 68 | P1 | `(1120–1410,375–600)` | Lintels resemble horizontal strokes | Model projecting stone lintels |
| 69 | P1 | `(1280–1340,375–430)` | Opening resembles modern rectangular glazing | Deep shaded recess and timber shutters |
| 70 | P1 | `(1095–1110,375–625)` | Right apartment corner still heavy | Reduce structural contour width |
| 71 | P1 | `(1090–1410,610–640)` | Competing parallel shop cornice lines | Single moulded architectural course |
| 72 | P1 | `(1430–1570,330–635)` | Broad golden wall feels empty and detached | Replace with lower courtyard wing |
| 73 | P1 | `(1550–1575,340–635)` | Dark vertical division resembles open seam | Inspect wall intersection and duplicate edges |
| 74 | P1 | `(150–800,360–940)` | Missing pale horizontal masonry bands | Projecting stringcourses beneath upper floors |
| 75 | P2 | `(0–1672,180–940)` | Few readable plaster chips, cracks or repairs | Sparse continuous crack paths and correlated wash |

### Critical balcony comparison

Target balcony at `(550,505)` has:

- Thick structural corner posts.
- Clearly legible horizontal rails.
- Separate X-shaped timber braces.
- Visible plank deck.
- Two triangular wall brackets.
- Dark ink describing every exposed timber face.

Current balcony at `(550,715)` has thick end rails, flat deck and very thin front diagonals.

Rebuild as one complete architectural asset. Current visual weakness extends beyond ink settings.

## 6.3 Street, pavement and shops — 6.4/10

Road remains usable compositionally. Surface treatment still too prominent.

| # | Priority | #2 position | Defect | Fix |
|---:|---|---|---|---|
| 76 | P1 | `(640–1015,500–940)` | Inflated cellular paving | Flatten normals and fit irregular limestone slabs |
| 77 | P1 | `(650–945,750–940)` | Thick blurry grey joints | Reduce width and contrast approximately 40–50% |
| 78 | P1 | `(790–1015,400–700)` | Uniform Voronoi distribution | Vary slab dimensions and stagger fitted edges |
| 79 | P1 | `(920–1020,230–400)` | Distant paving becomes noisy | Filter joints by screen footprint |
| 80 | P1 | `(800–870,490–535)` | Abrupt break in left sidewalk | Union sidewalk and side-street geometry |
| 81 | P1 | `(815–865,495–520)` | Angular beige infill interrupts curb | Shared elevation and explicit corner returns |
| 82 | P1 | `(955–1015,450–800)` | Right curb repeatedly kinks between segments | Increase spline sampling and smooth offsets |
| 83 | P1 | `(590–810,610–940)` | Manufactured-looking sidewalk strip | Irregular fitted curb blocks |
| 84 | P1 | `(935–995,720–940)` | Right pavement disappears beneath foreground roof | Correct court placement and roof clearance |
| 85 | P1 | `(945–1020,230–470)` | Road edge becomes wavy in distance | Inspect curve tessellation and ink displacement |
| 86 | P1 | `(855–990,570–885)` | Large angular lavender-grey shadow | Recompute caster silhouette and soften boundary |
| 87 | P1 | `(925–1015,285–480)` | Detached-looking grey shadow patches | Check caster geometry and blend small shadow details |
| 88 | P1 | `(975–1095,565–690)` | Triangular bare grey ground beside frontage | Complete sidewalk and thresholds |
| 89 | P0 | `(1400–1600,625–690)` | Large empty taupe pavement behind courtyard | Fill with attached wing, enclosed garden or circulation |
| 90 | P1 | `(1090–1410,620–690)` | Three shops concealed below counter height | Reposition courtyard to expose openings |
| 91 | P1 | `(1110–1390,645–685)` | Pottery resembles faceted cream triangles | Lathed vessel profiles, handles and dark rims |
| 92 | P1 | `(1200–1390,640–680)` | Shelves appear suspended against brown backdrop | Build interior walls, shelf supports and contact shade |
| 93 | P1 | `(510–685,740–940)` | Left shops compressed beneath balconies | Rotate frontage and increase opening width |
| 94 | P1 | `(555–610,850–925)` | White products resemble polygonal stones | Distinct ceramic silhouettes |
| 95 | P1 | `(680–810,490–740)` | Commercial openings merge into dark strips | Improve interior value separation |
| 96 | P2 | `(650–1015,300–940)` | Paving lacks occasional ochre stones | Restrained warm and cool limestone variation |
| 97 | P2 | `(500–1410,600–940)` | Weak grounding beneath shop furniture | Local contact occlusion and selective hatching |

Target road visually quieter, lighter and more irregular.

Current pavement reads as generated cellular texture. Target reads as individual worn stones drawn by hand.

---

# 7. Trees and courtyards — 3.8/10

**Weakest street category by substantial margin.**

Vegetation immediately breaks illusion of illustrated architecture.

| # | Priority | #2 position | Defect | Fix |
|---:|---|---|---|---|
| 98 | P0 | `(285–500,50–125)` | Left pine composed of inflated polygon cushions | Irregular shallow canopy with overlapping clusters |
| 99 | P1 | `(340–460,90–165)` | Straight rod branches | Curved tapering hierarchical branches |
| 100 | P1 | `(345–430,110–170)` | Lower crowns and branches disappear into roof mass | Plant in reserved courtyard |
| 101 | P1 | `(390,85)` | Left pine approximately 135 px right and 50 px high | Match target centre `(255,135)` |
| 102 | P1 | `(425–500,100–195)` | Solid geometric cypress spikes | Ragged tapered foliage and vertical shading |
| 103 | P0 | `(1200–1330,110–155)` | Right pine too small and high | Increase crown width towards 230 px, move to `(1430,250)` |
| 104 | P1 | `(1230–1300,145–240)` | Symmetrical forked trunk | Vary branch heights, curvature and taper |
| 105 | P1 | `(1165–1250,145–240)` | Cypresses obscure lower landmark arcade | Move outside arena silhouette |
| 106 | P0 | `(1450–1672,220–340)` | Large cropped polygonal discs | Replace with complete umbrella canopy |
| 107 | P1 | `(1590–1672,335–680)` | Oversized angular trunk | Reduce diameter and introduce irregular curvature |
| 108 | P1 | `(1590–1640,85–210)` | Tall spike resembles triangular wall | Replace cone proxy |
| 109 | P1 | `(0–145,65–120)` | Repeated distant tree discs | Aggregate irregular foliage masses |
| 110 | P1 | `(200–550,95–155)` | Tree clusters form horizontal shelves | Vary heights and dominant crown shapes |
| 111 | P0 | `(0–390,450–735)` | Missing left garden | Build dedicated peristyle |
| 112 | P1 | `(1160–1672,750–865)` | Columns resemble flat outlined strips | Round shafts, capitals, bases and proper spacing |
| 113 | P1 | `(1270–1385,740–865)` | Oversized faceted egg-shaped shrub | Low spreading irregular foliage |
| 114 | P1 | `(1380–1672,750–865)` | Repeated smooth spherical shrubs | Layered silhouettes and sparse branch detail |
| 115 | P1 | `(1170–1672,760–855)` | Empty flat background behind courtyard | Shaded portico wall and planted foreground |
| 116 | P2 | All vegetation | Smooth muddy olive shading | Pale yellow-green upper washes, dark broken undersides |

### Recommended hero pine construction

- Broad asymmetric crown with width-to-height ratio around 3:1.
- Several overlapping irregular foliage masses.
- Scalloped outer silhouette.
- Exposed tapering secondary branches.
- Small broken leaf marks.
- Sparse dark ink across illuminated crown.
- Concentrated dark marks along underside.
- Local yellow-green and sage pigment variation.

Use authored foliage clusters or multi-angle illustrated impostors. Existing smooth polygonal crowns unsuitable for hero distance.

---

# 8. Colosseum — 7.9/10

Still strongest individual architectural asset.

| # | Priority | Frame / position | Defect | Fix |
|---:|---|---|---|---|
| 117 | P1 | #2 `(860–1383,15–215)` | Visible elevation approximately 50 px short | Adjust projection and roof occlusion |
| 118 | P1 | #2 `(1122,15)` | Centre approximately 27 px right, top 5 px high | Refine bearing |
| 119 | P1 | #2 `(865–1370,175–220)` | Lower arcade interrupted by roofs and trees | Lower intervening roofs and move vegetation |
| 120 | P1 | #2 `(900–1350,90–210)` | Arches resemble filled dark shapes | Recess tunnels and model soffits |
| 121 | P1 | #2 `(960–1290,80–210)` | Pilasters thin and repetitive | Projecting shafts, capitals and bases |
| 122 | P1 | #2 `(900–1350,20–75)` | Attic resembles vertical cream panels | Individual masonry courses |
| 123 | P1 | #2 `(880–1375,70–90)` | Cornice reads as parallel lines | Stepped stone projections and underside shade |
| 124 | P1 | #2 `(875–1365,118–135)` | Floor divisions lack depth | Increase ledge projection and reduce repeated outlines |
| 125 | P1 | #2 `(860–925,30–205)` | Compressed vertical line pairs | Merge subpixel secondary edges |
| 126 | P1 | #2 `(1310–1380,30–200)` | Curved end susceptible to shimmering | Analytic antialiasing and spacing thresholds |
| 127 | P2 | #2 `(930–1320,35–65)` | Attic windows uniformly flat | Recess apertures and vary interior shade |
| 128 | P2 | #2 `(930–1300,20–210)` | Uniform golden limestone | Pale individual blocks and irregular staining |
| 129 | P1 | #3 `(730–945,230–395)` | Interior remains smooth bowl | Stepped seating tiers and radial circulation |
| 130 | P1 | #3 `(770–905,265–335)` | No readable stairs or access openings | Radial stairs and seating divisions |
| 131 | P1 | #3 `(800–875,307–338)` | Arena floor weakly enclosed | Podium wall and differentiated arena surface |
| 132 | P1 | #4 `(805–865,385–445)` | Landmark becomes pale disc | Dedicated simplified arena LOD |

Avoid darkening all arches further. Need differentiated illumination, masonry and interior depth.

---

# 9. Ink, sampling and rendering stability — 6.2/10

Largest improvement in street frame.

| # | Frame / position | Remaining issue | Fix |
|---:|---|---|---|
| 133 | #2 `(155–180,780–940)` | Structural stroke still heavy | Clamp near corner width |
| 134 | #2 `(300–320,205–290)` | Taper still stronger than surrounding drawing | Reduce maximum structural width |
| 135 | #2 `(1095–1450,357–371)` | Heavy eave baseline | Separate contour from fascia shadow |
| 136 | #2 `(1090–1410,610–640)` | Duplicate parallel shop strokes | Weld shared edges |
| 137 | #2 `(345–680,650–940)` | Thick external rails beside hairline internal members | Rebuild geometry and classify edges |
| 138 | #2 `(950–1672,680–940)` | High-frequency tile-end edges | Filter by projected coverage |
| 139 | #2 `(850–1390,15–220)` | Landmark line crowding | Merge secondary lines at distance |
| 140 | #2 `(500–950,120–320)` | Distant roof contours retain strong ink | Distance-based opacity attenuation |
| 141 | #2 `(70–185,205–290)` | Hatching broad and washed out | Fine wall-local strokes |
| 142 | #2 `(1100–1400,375–610)` | Window interiors largely flat brown | Directional recess hatching |
| 143 | #2 `(1170–1672,760–855)` | Court underside lacks fine dark shading | Material-local crosshatching |
| 144 | #3 `(100–1550,150–940)` | Every small building retains individual contour | Aggregate edges at block scale |
| 145 | #3 `(400–1250,550–940)` | Dense roof clusters accumulate angular noise | Simplify shared ridges and concealed boundaries |
| 146 | #4 `(625–1195,310–630)` | Subpixel structural ink dominates centre | Bake district-scale coverage |
| 147 | #4 `(275–1500,150–900)` | Thousands of tiny bright roof rectangles prone to crawling | Mipmapped neighbourhood representation |

### Recommended screen-space stroke hierarchy

At supplied resolution:

| Feature | Desired visible width |
|---|---:|
| Principal silhouette | 1.6–2.2 px |
| Structural corner | 1.3–1.9 px |
| Roof outline | 1.2–1.8 px |
| Window frame | 0.8–1.3 px |
| Timber detail | 0.8–1.4 px |
| Tile joint | 0.5–1.0 px |
| Plaster crack | 0.4–0.8 px |
| Hatch stroke | 0.35–0.7 px |
| Distant secondary edge | 0.35–0.8 px effective coverage |

Preserve current swelling setting. Remaining work concerns hierarchy and coverage.

Anchor all stroke variation in object space. Fade narrow edges progressively before their projected spacing becomes unstable.

---

# 10. Colour and watercolour — 6.4/10

Material families correct. Target remains lighter and more pigment-driven.

| # | Frame / position | Difference | Fix |
|---:|---|---|---|
| 148 | #2 `(0–420,185–350)` | Golden uniform plaster | Raise ivory base and reduce ochre coverage |
| 149 | #2 `(150–780,350–940)` | Smooth yellow façade shading | Irregular transparent wash and untouched areas |
| 150 | #2 `(1100–1570,330–630)` | Excessive warm brown wall coverage | Lighter limestone palette and local staining |
| 151 | #2 `(0–810,250–740)` | Salmon roof repetition | Mix peach, cream, apricot and burnt clay |
| 152 | #2 `(950–1672,680–940)` | Smooth embossed ceramic shading | Reduce smooth gradients and paint overlap accents |
| 153 | #2 `(640–1010,350–940)` | Grey paving joints dominate | Reduce value contrast |
| 154 | #2 `(855–1090,560–900)` | Purple-grey shadow resembles transparent polygon | Broken wash and narrow contact shadows |
| 155 | #2 `(1400–1600,625–690)` | Unexplained taupe ground | Complete physical courtyard surface |
| 156 | #2 `(285–500,50–140)` | Muddy olive foliage | Luminous yellow-green crowns and darker undersides |
| 157 | #2 entire | Limited visible paper fibre | Fine neutral output-resolution paper texture |
| 158 | #2 entire | Insufficient pigment granulation | Correlated multiscale material-local wash |
| 159 | #3 `(1100–1570,225–515)` | Uniform pale green parcels | Varied garden and soil pigments |
| 160 | #3 `(0–1672,0–300)` | Bright repeated orange houses | Reduce saturation and vary neighbourhood colour |
| 161 | #4 entire | Olive terrain and peach halo dominate | Physically motivated land-cover variation |

### Suggested starting adjustments

| Parameter | Adjustment |
|---|---:|
| Plaster brightness | +5–8% |
| Plaster yellow saturation | −15–20% |
| Roof saturation | −5–10% |
| Road joint contrast | −40–50% |
| Broad shadow opacity | −10–15% |
| Foliage upper-surface brightness | +10–15% |

Most important — preserve more unpainted paper.

Target plaster contains broad near-white regions and selective warm staining. Current renderer applies substantial pigment across almost every surface.

---

# 11. Distance and sky — 4.8/10

| # | Frame / position | Defect | Fix |
|---:|---|---|---|
| 162 | #2 `(0–860,0–75)` | Smooth grey-blue sky | Granulated pale blue wash |
| 163 | #2 `(1400–1672,0–60)` | Blurred cloud streaks | Irregular opaque white cloud masses |
| 164 | #2 `(0–860,50–120)` | Hills resemble overlapping smooth ribbons | Irregular silhouettes and sage-green wash |
| 165 | #2 `(1390–1672,65–125)` | Featureless terrain bands | Sparse woodland and broken contours |
| 166 | #2 `(480–855,105–155)` | Detached cream boxes with orange caps | Articulated simplified façades and connected roofs |
| 167 | #2 `(560–680,110–145)` | Distant houses appear suspended over pale terrain | Terrain-conforming foundations and contact shade |
| 168 | #2 `(700–850,110–145)` | Repeated proxy modules | Varied attached neighbourhoods |
| 169 | #2 `(450–860,125–170)` | Architectural ink disappears abruptly | Crossfade simplified ink coverage |
| 170 | #2 `(1390–1672,120–180)` | Detailed buildings beside primitive proxies | Consistent projected-size LOD thresholds |
| 171 | #2 entire horizon | Weak atmospheric recession | Blend distant pigment towards paper colour |

Target has recognisable architecture almost to horizon.

Current transition from outlined buildings to miniature cream boxes remains particularly damaging.

---

# 12. Mid frame — #3

## Zoom 16.5, pitch 60 — 4.8/10

Clear improvement around river and outer settlement.

Large rectangular monumental roof also substantially cleaner. Previous widespread tree penetration no longer apparent across its central surface.

Main remaining failures concern unfinished roof geometry, landscape parcels, vacant districts and inconsistent LOD.

## 12.1 Ranked mid-frame defects

| # | Priority | Position | Defect | Fix |
|---:|---|---|---|---|
| 172 | P0 | `(965–1180,315–400)` | Giant irregular roof partly disappears into tan surface | Inspect terrain penetration, depth and clipping |
| 173 | P0 | `(1010–1185,310–360)` | Ridge ink continues across apparently missing roof surface | Resolve surface coverage before extracting ink |
| 174 | P0 | `(0–1672,0–300)` | Outer settlement lacks surfaced connected streets | Generate arterial and secondary road network |
| 175 | P0 | `(1305–1580,325–445)` | Monumental roof disproportionately large and simple | Separate structural wings, courts and porticoes |
| 176 | P0 | `(220–710,330–560)` | Large straight-sided planted parcels | Generate enclosed gardens and usable paths |
| 177 | P0 | `(1080–1570,225–515)` | Hard-edged green monumental district | Replace generic parcel treatment |
| 178 | P0 | `(1250–1672,520–850)` | Vast undeveloped ochre area | Complete district or design deliberate open landscape |
| 179 | P1 | `(965–1170,310–395)` | Roof resembles clipped orange polygon with incomplete perimeter | Inspect triangulation, material IDs and terrain mask |
| 180 | P1 | `(1070–1190,350–395)` | Thin dark ridge extends over tan wedge | Generate ink from final visible mesh |
| 181 | P1 | `(1045–1065,360–380)` | Small green crown overlaps roof corner | Verify actual depth and canopy clearance |
| 182 | P1 | `(1160–1245,365–435)` | Narrow triangular complex wedged against neighbour | Reconcile footprints and minimum usable width |
| 183 | P1 | `(1310–1580,400–455)` | Tiny repeated apertures beneath enormous roof spans | Introduce bays and differentiated heights |
| 184 | P1 | `(1310–1330,340–355)` | Small crown touches or overlaps roof margin | Check projected overlap against physical intersection |
| 185 | P1 | `(1275–1630,430–530)` | Angular outer platform and heavy grey border | Model retaining edge, entrances and steps |
| 186 | P1 | `(1230–1360,430–530)` | Raised-looking green surface with abrupt boundary | Conform terrain or build deliberate terrace |
| 187 | P1 | `(935–1015,440–495)` | Isolated white oval depression remains | Complete intended structure or remove excavation |
| 188 | P1 | `(940–1015,435–460)` | Dark crescent around oval | Verify normals, depth and contact shade |
| 189 | P1 | `(700–975,295–420)` | Broad pale amphitheatre apron | Paving, entrances and street connections |
| 190 | P1 | `(730–945,230–395)` | Smooth unfinished seating bowl | Stepped cavea and radial access |
| 191 | P1 | `(695–825,185–265)` | Large simple roof behind arena | Add porticoes, subsidiary wings and frontage |
| 192 | P1 | `(990–1160,180–285)` | Empty interior enclosure | Develop secondary parcels and circulation |
| 193 | P1 | `(995–1130,185–215)` | Bright triangular white ground patch | Verify ground triangulation and material assignment |
| 194 | P1 | `(100–700,300–760)` | Buildings concentrated along perimeter ribbons | Generate connected rear compounds |
| 195 | P1 | `(175–335,300–650)` | Long thin block around vacant ground | Subdivide deep parcels |
| 196 | P1 | `(315–695,375–550)` | Woodland forms rigid rectangular carpet | Design formal garden with enclosures or organic woodland |
| 197 | P1 | `(345–660,395–530)` | Hundreds of identical tiny crowns on sticks | Aggregate canopy groups |
| 198 | P1 | `(475–625,395–465)` | Building buried in trees without visible access | Reserve entrance and paths |
| 199 | P1 | `(220–430,520–680)` | Roads diminish into narrow disconnected lines | Union carriageways across intersections |
| 200 | P1 | `(440–700,480–640)` | Road links visually disappear into development | Enforce setbacks and continuous street masks |
| 201 | P1 | `(400–675,650–940)` | Numerous overlapping-looking hips and roofs | Resolve shared boundaries before roof generation |
| 202 | P1 | `(735–1030,550–940)` | Dense angular roof carpet | Merge connected structures and simplify internal contours |
| 203 | P1 | `(990–1300,675–940)` | Thin triangular residual roofs | Enforce minimum slope area and merge residual plots |
| 204 | P1 | `(920–1150,640–940)` | Repeated rectangular courtyard stamps | Vary proportions, gardens and entrances |
| 205 | P1 | `(1500–1610,625–705)` | Isolated housing fragment | Connect street and surrounding parcels |
| 206 | P1 | `(1360–1672,540–800)` | Loose trees scattered across empty soil | Defined land use and planting groups |
| 207 | P1 | `(1200–1500,265–510)` | Tree shadows resemble disconnected grey discs | Directional canopy shadows and contact shade |
| 208 | P1 | `(0–470,0–115)` | Uniform cyan water | Muted painted water and constructed banks |
| 209 | P1 | `(315–475,0–100)` | Angular secondary channel and shoreline | Improve channel tessellation |
| 210 | P1 | `(325–350,72–82)` | Tiny isolated land fragment within water | Remove unintended river-mask sliver |
| 211 | P1 | `(450–465,30–45)` | Enclosed narrow fragment in secondary channel | Validate polygon topology |
| 212 | P1 | `(0–700,200–355)` | Empty strip between detailed district and outer houses | Connect development through intermediate LOD |
| 213 | P1 | `(0–1672,0–260)` | Mixed cream cubes and apparently buried roof caps | Inspect terrain-relative placement |
| 214 | P1 | `(30–1600,150–940)` | Heavy individual building contours persist across zoom | Reduce internal edges by projected spacing |
| 215 | P2 | `(0–675,90–220)` | Aligned rows repeat similar spacing and orientation | Vary frontage depth, density and shared walls |

## 12.2 Most concerning geometry failure

### Roof around `(1060,345)`

Still clearly broken-looking.

Enlarged crop shows:

- Broad orange roof with irregular upper and right cutoffs.
- Curved-looking boundary where roof colour disappears.
- Ridge strokes continuing across tan area.
- Incomplete upper perimeter.
- Visible supported walls along lower edge.

Possible causes, ranked for investigation:

1. Ground or terrain surface intersecting roof.
2. Fill and ink passes using different geometry or clipping.
3. Incorrect roof triangulation.
4. Material mask excluding valid faces.
5. Depth precision or render ordering.

**First diagnostic — hide terrain completely and render roof-plane IDs without ink.**

If roof becomes complete, inspect elevation and surface ordering. If missing sections persist, inspect generated triangles and material coverage.

## 12.3 Vegetation penetrating monumental roofs

Substantial improvement versus Step 9 report.

Large right roof around `(1430,380)` now mostly clear. Small triangular building around `(1200,400)` also lacks previously described widespread interior green spikes.

A few canopy overlaps remain near perimeter. Still images cannot establish whether those trees physically intersect roofs or stand in front.

Do not classify previous widespread roof penetration as continuing failure.

---

# 13. Far frame — #4

## Zoom 14.5, pitch 50 — 3.6/10

Water significantly cleaner. Outer development more organised.

Still reads as one high-detail district surrounded by disconnected miniature settlements.

| # | Priority | Position | Defect | Fix |
|---:|---|---|---|---|
| 216 | P0 | `(275–1500,150–900)` | Vast field of tiny detached peach rectangles | Generate neighbourhood-scale roof masses |
| 217 | P0 | `(625–1195,310–630)` | Detailed city abruptly isolated from primitive surroundings | Extend block network and intermediate representation |
| 218 | P0 | `(300–600,400–780)` | Visible lane-like gaps lack road surfaces | Render continuous pale streets |
| 219 | P0 | `(1100–1500,350–800)` | Settlement rows disconnected from central network | Generate arterial connections before houses |
| 220 | P0 | `(580–1270,275–700)` | Pale peach halo around detailed district | Blend terrain through physically defined land cover |
| 221 | P1 | `(730–1090,125–220)` | Isolated northern settlement patches | Follow terrain and plausible routes |
| 222 | P1 | `(275–500,390–850)` | Broad artificial curved development boundary | Replace radial dependency with land-use masks |
| 223 | P1 | `(275–1450,155–865)` | Large faceted envelope in terrain pigment | Continuous world-space blending |
| 224 | P1 | `(625–775,390–585)` | Polygonal terrain colour changes | Remove dependence on development boundary |
| 225 | P1 | `(890–1030,405–480)` | Oversized orange complex stamps | Preserve wings and separated courts |
| 226 | P1 | `(855–885,450–480)` | Unexplained white oval | Resolve source structure |
| 227 | P1 | `(795–875,375–450)` | Landmark reads as pale bowl | Dedicated simplified arena mesh |
| 228 | P1 | `(685–960,480–610)` | Southern district excessively detailed | Aggregate roofs and preserve major streets |
| 229 | P1 | `(760–950,500–580)` | Dense dark subpixel geometry | Bake filtered colour and structural coverage |
| 230 | P1 | `(710–795,435–490)` | Rectangular granular plantation | Continuous canopy and garden enclosure |
| 231 | P1 | `(930–1040,400–495)` | Pale straight-sided landscape patch | Define physical monumental precinct |
| 232 | P1 | `(1030–1195,405–480)` | Settlement ribbon terminates abruptly | Continue roads into adjacent districts |
| 233 | P1 | `(930–1120,490–550)` | Disconnected southern building strip | Fill parcels and secondary connections |
| 234 | P1 | `(625–700,405–445)` | Western spur ends without destination | Extend route to surrounding development |
| 235 | P1 | `(710–850,560–635)` | Southern road stops at artificial boundary | Continue regional network |
| 236 | P1 | `(870–960,565–625)` | Bright road endcaps protrude into outer development | Connect to meaningful roads |
| 237 | P1 | `(0–1180,0–320)` | Uniform saturated cyan river | Muted blue-green wash and bank detail |
| 238 | P1 | `(610–675,165–270)` | Angular secondary channel | Refine channel spline and topology |
| 239 | P1 | `(300–650,230–305)` | Repeated dark shoreline marks | Inspect terrain intersections and shadow sampling |
| 240 | P1 | `(610–790,20–200)` | Faceted river bends | Adaptive tessellation by curvature |
| 241 | P1 | `(665–675,218–228)` | Enclosed narrow fragment inside secondary channel | Remove unintended sliver polygons |
| 242 | P1 | `(620–635,252–262)` | Small isolated land fragment | Validate island and channel topology |
| 243 | P1 | `(610–640,215–230)` | Opposing shoreline protrusions | Smooth bank boundary and enforce minimum channel width |
| 244 | P1 | `(0–600,330–940)` | Flat olive landscape beneath houses | Roads, groves, fields and relief |
| 245 | P1 | `(1200–1672,0–330)` | Little readable regional landscape structure | Develop hills, woodland and settlement hierarchy |
| 246 | P1 | `(570–1300,550–850)` | Repeated parallel row templates | Vary block depth, orientations and frontage lengths |
| 247 | P2 | `(180–260,790–845)` | Small isolated housing patch with no visible access | Connect to road or establish deliberate rural estate |
| 248 | P2 | Entire frame | Smooth digital terrain noise | Layered illustrated soil and vegetation materials |

### Far-frame generation recommendation

Current generation has improved local order. Missing next level of geographic structure.

| Element | Recommended representation |
|---|---|
| Major streets | Continuous pale routes |
| Secondary lanes | Narrow lighter channels |
| Neighbourhoods | Connected roof masses |
| Ordinary houses | Filtered aggregate colour |
| Windows | Suppressed |
| Balconies | Suppressed |
| Individual tiles | Suppressed |
| Monumental complexes | Simplified differentiated wings |
| Colosseum | Dedicated arena LOD |
| Woodland | Continuous clustered canopy |
| Gardens | Enclosed planted shapes |
| Terrain | Illustrated land-cover regions |
| River | Continuous water with articulated banks |
| Ink | District edges, roads and landmarks |

Current far frame contains excessive individual building information and insufficient geographic information.

---

# 14. Z-fighting, holes, floating geometry and flicker

Still frames confirm visible symptoms. Actual mesh topology, depth-buffer conflicts and temporal instability require renderer inspection.

| Risk | Frame / position | Visible evidence | Investigation |
|---|---|---|---|
| **Critical** | #3 `(965–1180,315–400)` | Roof fill disappears while ridge ink continues | Flat object IDs, depth, terrain visibility |
| Very high | #3 `(995–1130,185–215)` | Bright triangular ground section | Material IDs and triangulation |
| Very high | #2 `(950–1672,680–940)` | Repeating black terminal fragments | Tile backfaces, clipped geometry and edge IDs |
| Very high | #2 `(485–680,640–830)` | Balcony braces become wires or cross decks | Geometry IDs and hidden-line rejection |
| Very high | #2 `(470–720,290–420)` | Competing roof slopes and exposed narrow sections | Roof intersection and shared-edge checks |
| High | #2 `(490–550,780–825)` | Apparently disconnected bracket | Verify beam endpoints |
| High | #2 `(1380–1600,165–215)` | Ambiguous exposed wall top and canopy | Roof coverage and tree depth |
| High | #2 `(1020–1170,210–265)` | Thin floating-looking roof panel | Supporting wall geometry and height offsets |
| High | #2 `(800–870,490–535)` | Broken pavement geometry | Inspect intersection mesh |
| High | #2 `(1170–1672,850–870)` | Narrow green slots between tile rows | Court roof closure |
| High | #2 `(860–1383,15–215)` | Dense parallel landmark strokes | Slow camera motion and supersampling |
| High | #3 `(935–1015,440–495)` | Oval resembles ground hole | Inspect intended structure and excavation |
| High | #3 `(400–1250,550–940)` | Dense competing roof boundaries | Footprint and roof overlap tests |
| High | #3 `(0–1672,0–260)` | Mixed buried-looking houses and roof caps | Terrain-relative placement |
| High | #3 `(325–465,30–82)` | Small water-channel fragments | Water polygon topology |
| Very high | #4 `(275–1500,150–900)` | Thousands of tiny bright rectangles | Temporal stability and LOD |
| Very high | #4 `(625–1195,310–630)` | Subpixel architectural detail | Compare aggregated district rendering |
| High | #4 `(610–675,215–265)` | Tiny enclosed fragments and sharp bank spikes | Water and terrain mesh intersection |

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

### Current technical verdict

| Issue | Status |
|---|---|
| Wall stippling | ✅ Visually resolved |
| Houses visibly over river | ✅ Visually resolved |
| Widespread vegetation through monumental roofs | ✅ Substantially resolved |
| Court tile-end fragments | ❌ Remain |
| Broken-looking monumental roof | ❌ Remains |
| Sidewalk discontinuity | ❌ Remains |
| Unexplained oval depression | ❌ Remains |
| River channel slivers | ❌ Remain |
| True Z-fighting | Unconfirmed |
| Detached roof meshes | Unconfirmed |
| Open mesh holes | Unconfirmed |
| Temporal flicker | Unconfirmed, several high-risk areas |

---

# 15. Historical credibility and anachronisms

No unmistakable modern vehicles, electrical infrastructure or contemporary street furniture visible.

Main concerns involve architectural vocabulary and settlement structure.

| # | Frame / position | Concern | Fix |
|---:|---|---|---|
| 249 | #2 `(1120–1410,375–600)` | Regular apartment window grid feels modern | Vary stone framing, shutters and openings |
| 250 | #2 `(350–750,350–740)` | Crossbar openings resemble modern glazing | Recessed timber shutters |
| 251 | #2 `(1100–1450,365–690)` | Freestanding apartment-block character | Attach to surrounding insula and courtyard wings |
| 252 | #2 `(590–1010,500–940)` | Manufactured curb strip | Irregular fitted limestone blocks |
| 253 | #2 `(0–810,260–740)` | Uniform rounded tiles feel generic Mediterranean | Introduce selective tegula and imbrex construction where compatible with target |
| 254 | #3 `(1305–1580,325–445)` | Enormous warehouse-like roof spans | Credible bearing walls, halls and porticoes |
| 255 | #3 `(0–1672,0–300)` | Detached suburban settlement character | Attached housing and shared-wall compounds |
| 256 | #3 `(730–945,230–395)` | Amphitheatre lacks seating organisation | Cavea, radial access and arena enclosure |
| 257 | #4 `(275–1500,150–900)` | Dispersed suburban clusters around central Rome | Continuous urban fabric and arterial roads |
| 258 | #2–4 `(1630–1665,8–70)` | Modern zoom controls | Disable in artwork capture mode |
| 259 | #2–4 `(1648,918)` | Modern information button | Export interface-free capture |

Target itself takes picturesque historical liberties. Prioritise supplied artwork when historical reconstruction and visual resemblance conflict.

---

# 16. Step 9 recommendations revisited

| Previous requirement | Step 10 result | Status |
|---|---|---|
| Preserve uninterrupted street | Preserved | ✅ |
| Colosseum approximately 530 px wide | ≈523 px | ✅ |
| Colosseum base around y270 | ≈215 px | ❌ |
| Correct distant street bend | Still aims too far left | ❌ |
| Main apartment at x390–720 | Long receding elevation | ❌ |
| Principal balcony `(550,505)` | Approximately `(550,715)` | ❌ |
| Restore left courtyard | Missing | ❌ |
| Move right courtyard upward | Still bottom-right | ❌ |
| Replace geometric pines | Unchanged appearance | ❌ |
| Recess windows and shops | Mostly shallow | ❌ |
| Reduce structural ink weight | Substantial improvement | ✅ |
| Halve swelling amplitude | Much better controlled | ✅ |
| Eliminate wall dots | Clean in inspected areas | ✅ |
| Introduce directional hatching | Present, excessively faint | 🟡 |
| Correct court tile-end ticks | Fewer but still conspicuous | 🟡 |
| Resolve ridge caps | Better segments, weak junctions | 🟡 |
| Flatten paving | Still embossed | ❌ |
| Exclude buildings from water | No clear violations visible | ✅ |
| Exclude vegetation from roofs | Major improvement | 🟢 |
| Repair disappearing monumental roof | Still visible | ❌ |
| Remove generic green parcel appearance | Reduced striping, hard boundaries remain | 🟡 |
| Organise outer settlement | Recognisable aligned rows | 🟡 |
| Connect surrounding neighbourhoods | Few readable roads | ❌ |
| Aggregate district LOD | Abrupt boundary remains | ❌ |
| Resolve oval feature | Still present | ❌ |
| Remove visible map controls | Still present | ❌ |

---

# 17. Recommended Step 11 milestone

**Stop tuning global ink for now. Concentrate development effort on physical composition.**

Current rendering clean enough to expose underlying design limitations.

## Stage A — Lock foreground composition

Match these projected landmarks using plain clay geometry first.

| Feature | Target position |
|---|---|
| Colosseum | `(830,20)–(1360,270)` |
| Road bottom | `x595–1040` |
| Road at y650 | `x805–1015` |
| Road at y450 | `x930–1045` |
| Road disappearance | `(1055,305)` |
| Main left apartment | `x390–720` |
| Principal balcony | `(550,505)` |
| Secondary balcony | `(765,435)` |
| Left courtyard | `(0–390,450–735)` |
| Right courtyard | `(1300–1672,380–575)` |
| Left pine crown | `(135–375,95–180)` |
| Right pine crown | `(1320–1550,205–285)` |

Preserve current road clearance throughout.

## Stage B — Author complete hero assets

Build four assets to target quality:

1. Apartment with shops, masonry bands and complete timber balcony.
2. Peristyle courtyard with properly terminated tiled roofs.
3. Umbrella pine with illustrated foliage and branching.
4. Cypress with irregular tapered foliage.

Reuse these across district with controlled variations.

## Stage C — Resolve aerial geometry

- Repair disappearing monumental roof.
- Resolve isolated oval.
- Clean river sliver polygons.
- Connect outer lane network.
- Replace abrupt district LOD boundary.
- Give green parcels physical enclosure.
- Verify remaining canopy overlaps.

## Stage D — Finish illustration

- Preserve current dot removal.
- Narrow selected heavy structural strokes.
- Increase fine directional hatching.
- Lighten plaster.
- Flatten paving.
- Introduce local pigment granulation.
- Replace smooth digital sky.

### Estimated resemblance potential

| Milestone | Potential street score |
|---|---:|
| Current Step 10 | **6.6** |
| Correct frontage and courtyard placement | 7.3 |
| Replace hero vegetation | 7.8 |
| Resolve roof construction, balconies and openings | 8.2 |
| Refine watercolour and directional penwork | 8.5 |
| Improve landmark, sky and distance | 8.7–9.0 |

Art-direction estimates, dependent on execution.

---

# 18. Top 5 fixes

## 1. Rebuild hero frontage and both courtyards

**Highest impact.**

Preserve continuous road. Rotate left apartment into broader elevation. Place dominant balcony around `(550,505)`. Restore left garden. Move right courtyard upward approximately 300 px. Replace broad frontal right apartment with street-parallel wing.

## 2. Replace vegetation completely

Rebuild umbrella pines, cypresses and shrubs.

Irregular scalloped crowns, tapered curved branches, fine foliage ink, layered yellow-green washes. Existing polygonal vegetation remains immediately recognisable as low-poly geometry.

## 3. Repair monumental geometry and connect city development

Fix disappearing roof around #3 `(1060,345)`. Resolve white oval and river fragments. Preserve successful water exclusions.

Turn newly aligned surrounding houses into connected neighbourhoods with visible lanes, shared walls and continuous arterial roads. Introduce aggregated district LOD.

## 4. Finish roof and balcony construction

Clip tile rows before outlining. Build continuous caps, fascia, closed undersides and rounded terminal tiles. Resolve court-return teeth.

Rebuild balcony rails and brackets as complete timber members. Add masonry bands, deeper openings and properly furnished shops.

## 5. Correct Colosseum proportions and finish illustration

Preserve landmark width. Increase visible elevation approximately 50 px. Move distant street bend right.

Keep current ink swelling and clean plaster. Reduce selected heavy structural edges another 15–25%. Add fine directional hatching, brighter paper whites, quieter paving, irregular pigment and illustrated clouds.

---

**Final verdict — Street 6.6 · Mid 4.8 · Far 3.6.**

Step 10 successfully addresses several technical defects. Wall dots gone. Ink substantially better. River clear. Outer settlement beginning to read as lanes.

Remaining resemblance gap increasingly comes from **what gets built, where it gets built, and how its silhouette reads**. Step 11 should prioritise authored foreground architecture and vegetation over further global shader adjustments.