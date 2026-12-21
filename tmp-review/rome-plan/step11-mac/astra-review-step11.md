# Step 11 — Art direction review

**Street remains close to Step 10. Outer settlement joins better. Major geometry defects still open.**

| Frame | Step 7 | Step 9 | Step 10 | Step 11 | Δ |
|---|---:|---:|---:|---:|---:|
| **#2 Street** | 5.6 | 6.3 | 6.6 | **6.7** | +0.1 |
| **#3 Mid** | 4.1 | 4.3 | 4.8 | **5.0** | +0.2 |
| **#4 Far** | 2.6 | 3.0 | 3.6 | **3.9** | +0.3 |

Biggest improvement — outer housing reaches detailed district more convincingly.

Biggest disappointment — new vegetation still reads as low-poly geometry. Foreground composition remains substantially different from target.

Inspected enlarged crops of disputed roof edges, balconies, vegetation, façades, monumental buildings and river channels.

Coordinates approximate, measured from top-left at 1672 × 941. Step 10 comparisons based on written assessment. No previous frames available for direct comparison.

---

# 1. Specific questions

| Question | Verdict | Evidence |
|---|---|---|
| **A. Court roof ticks resolved?** | ❌ No | Both sloping edges retain dark triangular marks. |
| **B. Empty settlement ring gone?** | 🟢 Mostly | Outer houses reach central development along several boundaries. Visual separation persists through detail and colour differences. |
| **C. Ground free of bands?** | ❌ No | Broad peach-to-olive envelope remains. Transitions appear softer. |
| **D. Straight green parcel edges?** | ❌ Yes | Especially conspicuous around eastern monumental precinct and western plantation. |
| **E. Hall roof fixed?** | ❌ No | Orange surface still disappears beneath tan area. Ridge lines continue across it. |
| **E. Balcony support fixed?** | ❌ No | Free-looking lower end remains visible. |
| **E. White triangle fixed?** | ❌ No | Bright triangular ground patch unmistakable. |
| **F. House fronts closer?** | 🟡 Slightly | Readable shutters and clean plaster. Still shallow and mechanical. |
| **F. Pines and bushes closer?** | 🟡 Slightly | More foliage variation. Silhouettes remain geometric. |
| **G. New defects?** | Yes, newly conspicuous | Crown intersection lines, irregular shutter coverage, exposed roof junctions and inconsistent shadow grounding. |

## A. Court roof — enlarged inspection

| #2 position | Current observation |
|---|---|
| `(955–982,685–940)` | Repeating black wedges along outer slope |
| `(1150–1180,755–860)` | Smaller dark fragments between peach tile projections |
| `(980–1672,680–692)` | Regular exposed peach tabs |
| `(1150–1672,746–760)` | Repeated dark terminal marks |
| `(1170–1672,850–870)` | Green strip and projecting tile tips |
| `(1060–1120,875–915)` | Overlapping cap pieces and dark triangular gaps |

Outer verge particularly obvious around `(979,716)` and `(964,854)`.

Individual tile marks belong in target style. Current marks resemble exposed cut geometry.

**Fix:** Continuous fascia, closed underside, clipped terminal courses, rounded ceramic ends and concealed-edge suppression. Generate ink after clipping.

## B–D. Settlement and terrain

Outer houses now approach core closely around #4 `(590–780,330–425)`, `(950–1180,310–405)` and `(760–1010,570–650)`.

No continuous empty moat visible. Local gaps persist, especially east and southwest.

However, central district remains immediately identifiable through dark ink boundary, contrasting ground and abrupt building simplification.

Far terrain still shows broad salmon-coloured region around `(500–1300,260–780)`. No strong narrow concentric stripes apparent. Broad colour bands remain.

Green boundaries especially visible at #3 `(240–710,330–560)` and `(1100–1570,225–515)`.

## E. Three known geometry defects

All three remain.

- **Hall #3 `(1060,345)`** — curved cutoff through orange roof, ridge extending beyond visible fill. Strong evidence of inconsistent surface coverage.
- **Bracket #2 `(516,817)`** — diagonal timber terminates against blank plaster without convincing socket or bearing.
- **Triangle #3 `(1050,202)`** — near-white ground wedge with sharp straight boundaries inside tan enclosure.

Hall first diagnostic: hide terrain, disable ink, render roof-plane IDs and linear depth. Determine whether terrain penetration, missing triangles or mismatched rendering passes cause disappearance.

## F. Fronts and foliage

Windows read more clearly as timber shutters. Still lack target's pale projecting lintels, deep dark reveals, fine interior hatching and masonry bands.

Pines have some crown variation and visible branching. Main left crown still resembles stacked flattened domes. Bushes show increased surface variation but remain angular masses.

**Neither asset family reaches target quality yet.**

---

# 2. Resemblance scores and progress

Category scores judge street frame. Overall scores weighted by visual importance.

| Category | Step 10 | Step 11 | Improved | Still unresolved | Worse / newly exposed |
|---|---:|---:|---|---|---|
| Composition | 7.3 | **7.3** | Road remains clear | Foreground arrangement, bend | No clear regression |
| Colosseum | 7.9 | **7.9** | Strong silhouette preserved | Compression, shallow arcades | None clear |
| Roofs | 6.5 | **6.5** | Good local tile coverage | Hips, ticks, junctions | Exposed cap gaps |
| Walls/windows | 6.1 | **6.3** | Readable shutter variation | Flat reveals, missing masonry | Inconsistent shutter coverage |
| Street/shops | 6.4 | **6.4** | Continuous sightline | Cellular paving, concealed shops | None clear |
| Trees/courtyards | 3.8 | **4.1** | Foliage variation | Polygon silhouettes, placement | Crown crossing lines |
| Ink | 6.2 | **6.2** | Clean plaster preserved | Heavy edges, weak hatching | Wire-like balcony details remain |
| Colour | 6.4 | **6.5** | Some foliage modulation | Golden walls, digital shading | None clear |
| Distance/sky | 4.8 | **4.9** | Fuller distant settlement | Smooth hills, primitive houses | Repetition conspicuous |
| **Street overall** | **6.6** | **6.7** | | | |
| **Mid** | **4.8** | **5.0** | Settlement continuity | Hall, parcels, empty districts | Proxy contrast |
| **Far** | **3.6** | **3.9** | Reduced empty separation | Roads, terrain halo, LOD | Repeated templates |

Newly exposed means visible now. Introduction date unconfirmed.

---

# 3. Ranked defect register

Repeated instances grouped by shared cause. Ordered by damage to resemblance.

## P0 — Fundamental composition and construction

| Rank | Frame / position | Visible problem | Concrete fix |
|---:|---|---|---|
| 1 | #2 `(0–810,260–940)` | Huge receding apartment replaces broad principal façade | Rotate and subdivide block. Establish hero elevation at `x390–720`. |
| 2 | #2 `(0–390,450–735)` | Entire left courtyard missing | Reserve planted peristyle with tiled walks and columns. |
| 3 | #2 `(1010–1450,265–690)` | Broad frontal apartment dominates right | Rotate parallel to street, narrow exposed end wall. |
| 4 | #2 `(950–1672,680–940)` | Court too low, cropped, conceals shops | Move approximately 300 px upward in projection. |
| 5 | #2 `(1300–1672,380–575)` | Target upper-right garden occupied by buildings | Lower wings and expose colonnade. |
| 6 | #2 `(285–500,50–160)` | Inflated geometric pine | Author irregular scalloped crown and branching. |
| 7 | #2 `(1450–1672,215–680)` | Massive cropped canopy and trunk | Reduce scale, relocate into courtyard. |
| 8 | #2 `(860–1383,15–215)` | Colosseum approximately 20% short | Recover 50 px visible height while preserving width. |
| 9 | #2 `(340–700,640–940)` | Main balconies too low, tangled and cropped | Place principal balcony around `(550,505)`. |
| 10 | #2 `(920–1040,210–450)` | Street reaches landmark too high and left | Move distant bend 60–80 px right, disappearance 90 px down. |
| 11 | #3 `(975–1185,310–400)` | Monumental roof disappears into tan surface | Validate roof coverage against terrain and depth. |
| 12 | #4 `(275–1500,150–900)` | Detached miniature housing dominates region | Generate connected neighbourhood roof masses. |
| 13 | #4 `(625–1195,310–630)` | Sharp detailed-district boundary | Intermediate building LOD and filtered district coverage. |
| 14 | #3 `(0–1672,0–300)` | Outer settlement lacks surfaced roads | Generate arterial network before housing. |
| 15 | #3 `(1305–1580,325–445)` | Huge warehouse-like monumental roof | Divide into halls, courts and structural wings. |

### Composition measurements

| Feature | Target #1 | Current #2 |
|---|---|---|
| Colosseum bounds | `(830,20)–(1360,270)` | `(860,15)–(1383,215)` |
| Visible width | 530 px | 523 px |
| Visible height | 250 px | 200 px |
| Road at y450 | `930–1045` | `880–1010` |
| Road at y940 | `595–1040` | `640–950` |
| Principal balcony | `(550,505)` | `(550,715)` |
| Left pine | `(255,135)` | `(390,85)` |
| Right pine | `(1430,250)` | `(1250,135)` |

Main projection discrepancies essentially unchanged from Step 10.

## P1 — Street geometry and materials

| Rank | #2 position | Visible problem | Concrete fix |
|---:|---|---|---|
| 16 | `(470–820,245–420)` | Overlapping-looking triangular roof wedges | Resolve shared skeleton, valleys and minimum slope areas. |
| 17 | `(1020–1170,210–265)` | Thin apparently suspended roof panel | Verify supporting walls and roof elevations. |
| 18 | `(1380–1600,165–225)` | Exposed wall top merges with trees and roof | Close roof assembly, validate depth. |
| 19 | `(955–982,685–940)` | Black verge teeth | Closed fascia and clipped courses. |
| 20 | `(1150–1180,755–860)` | Inner-return ticks | Shared valley mesh and hidden-edge rejection. |
| 21 | `(1060–1120,875–915)` | Broken-looking cap intersection | Dedicated three-way junction piece. |
| 22 | `(70–190,530–745)` | Rectangular hip strip with square termination | Overlapping half-round ceramic caps. |
| 23 | `(300–450,390–545)` | Diagonal seam cuts tile field | Clip tiles beneath continuous cap. |
| 24 | `(175–425,100–190)` | Smooth hip beside detailed tiles | Consistent physical tile mapping. |
| 25 | `(1010–1455,265–370)` | Smooth side slope, gridded front slope | Correct UVs and projected-size filtering. |
| 26 | `(150–810,260–750)` | Broken orange verge and dark fragments | Align tile coverage with fascia. |
| 27 | `(0–590,290–740)` | Embossed, repetitive fish-scale tiles | Reduce normals, vary overlap and pigment. |
| 28 | `(980–1672,680–870)` | Peach tabs, green slot, terminal marks | Seal crest and court boundaries. |
| 29 | `(485–625,640–795)` | Balcony diagonals collapse into wires | Model full timber cross-sections. |
| 30 | `(490–550,780–825)` | Loose-looking diagonal bracket | Seat both ends into deck and wall. |
| 31 | `(565–690,665–830)` | Balconies overlap visually | Increase bay spacing and projection clearance. |
| 32 | `(345–490,800–940)` | Rail lines cross deck | Correct local geometry and occlusion. |
| 33 | `(785–920,290–495)` | Distant balconies become ink tangles | Simplified distance-specific assets. |
| 34 | `(1100–1430,365–620)` | Mechanical window grid and shallow brown openings | Recess windows, model jambs and stone sills. |
| 35 | `(1120–1160,565–610)` | Shutters appear to cover opening inconsistently | Derive leaf dimensions from aperture. |
| 36 | `(1280–1340,375–430)` | Flat brown opening resembles glazing | Add shaded reveal and interior hatching. |
| 37 | `(150–800,360–940)` | Missing horizontal masonry bands | Projecting pale stringcourses. |
| 38 | `(0–305,195–315)` | Oversized blank plaster wall | Lower mass and articulate openings. |
| 39 | `(1090–1410,610–640)` | Competing parallel cornice strokes | Single moulded course, weld edges. |
| 40 | `(1550–1575,340–635)` | Dark vertical seam | Check adjoining wall alignment. |

## P1 — Road, shops and vegetation

| Rank | #2 position | Visible problem | Concrete fix |
|---:|---|---|---|
| 41 | `(640–1015,500–940)` | Inflated cellular paving | Flatten normals, fit irregular limestone slabs. |
| 42 | `(650–945,750–940)` | Blurry prominent joints | Reduce joint contrast approximately 45%. |
| 43 | `(800–870,490–535)` | Broken sidewalk return | Union junction geometry and elevations. |
| 44 | `(955–1015,450–800)` | Kinked right curb | Increase spline sampling. |
| 45 | `(855–1015,285–885)` | Angular disconnected lavender shadows | Correct casters, soften and texture shadow wash. |
| 46 | `(975–1095,565–690)` | Bare triangular grey ground | Complete pavement and thresholds. |
| 47 | `(1400–1600,625–690)` | Empty taupe side yard | Add attached wing or enclosed garden. |
| 48 | `(1090–1410,620–690)` | Shops truncated, apparently floating shelves | Expose lower frontage, model interior supports. |
| 49 | `(1110–1390,645–685)` | Pottery resembles angular stones | Lathed vessels with rims and handles. |
| 50 | `(510–810,490–940)` | Left shops compressed beneath balconies | Rotate frontage and widen bays. |
| 51 | `(330–430,55–75)` | Dark horizontal line crosses pine crown | Remove internal cluster contours and intersections. |
| 52 | `(340–460,90–165)` | Rod-like branches disappear into roofs | Taper curved branches, reserve planting space. |
| 53 | `(1200–1330,105–240)` | Small geometric pine obscures landmark | Move right, widen crown towards 230 px. |
| 54 | `(425–500,100–195)` | Cypresses resemble solid spikes | Irregular tapered foliage clusters. |
| 55 | `(1590–1640,85–210)` | Giant triangular cypress | Replace cone proxy. |
| 56 | `(1270–1672,750–865)` | Faceted egg-shaped bushes | Low spreading clusters, broken leaf silhouettes. |
| 57 | `(1160–1672,750–865)` | Flat court columns and blank portico | Round shafts, capitals, bases and hatch shade. |
| 58 | `(0–550,65–155)` | Repeated horizontal foliage shelves | Vary crown heights, widths and grouping. |

## P1 — Colosseum, ink and illustration

| Rank | #2 position | Visible problem | Concrete fix |
|---:|---|---|---|
| 59 | `(900–1350,90–210)` | Arches resemble filled brown shapes | Recess tunnels, model soffits and reflected light. |
| 60 | `(960–1290,80–210)` | Thin repetitive pilasters | Projecting shafts, capitals and bases. |
| 61 | `(900–1350,20–75)` | Attic resembles cream panels | Individual masonry courses and recessed windows. |
| 62 | `(865–1370,175–220)` | Lower arcade obscured | Lower intervening roofs and relocate trees. |
| 63 | `(860–925,30–205)`, `(1310–1380,30–200)` | Crowded parallel contours | Merge subpixel secondary edges. |
| 64 | `(155–205,780–940)`, `(300–320,205–290)` | Heavy wall contours | Reduce structural width towards 1.5–2 px. |
| 65 | `(1095–1450,357–371)` | Thick dark eave beam | Separate fascia shadow and silhouette. |
| 66 | `(70–185,205–290)` | Broad translucent hatch bands | Fine dense object-space pen strokes. |
| 67 | `(1100–1400,375–610)` | Flat window interiors | Directional recess hatching. |
| 68 | `(0–155,725–785)` | Smooth polygonal soffit | Model underside and local occlusion. |
| 69 | `(0–1570,180–940)` | Excessively golden plaster | Increase ivory brightness 5–8%, reduce yellow saturation 15%. |
| 70 | `(0–1672,0–940)` | Weak paper grain and pigment granulation | Fine paper texture and correlated material washes. |
| 71 | `(0–860,0–75)` | Smooth grey-blue sky | Granulated blue wash and white cloud masses. |
| 72 | `(0–860,50–120)` | Ribbon-like hills | Broken contours, sparse woodland and sage washes. |
| 73 | `(480–855,105–155)` | Tiny cream boxes, some apparently suspended | Terrain-conforming attached houses with contact shade. |
| 74 | `(450–860,125–170)` | Abrupt loss of architectural ink | Crossfade simplified distant contours. |

---

# 4. Mid and far defects

| Rank | Frame / position | Visible problem | Concrete fix |
|---:|---|---|---|
| 75 | #3 `(995–1130,185–215)` | White triangular patch | Validate triangulation and material IDs. |
| 76 | #3 `(935–1015,440–495)` | White oval depression with dark crescent | Complete intended structure or close excavation. |
| 77 | #3 `(730–945,230–395)` | Smooth amphitheatre bowl | Stepped seating, radial stairs and podium. |
| 78 | #3 `(700–975,295–420)` | Blank pale arena apron | Paving, entrances and street connections. |
| 79 | #3 `(1160–1245,365–435)` | Narrow triangular building wedge | Reconcile footprints and minimum usable width. |
| 80 | #3 `(1045–1065,360–380)` | Crown overlaps hall perimeter | Verify physical clearance. |
| 81 | #3 `(1100–1570,225–515)` | Hard green precinct polygon | Retaining walls, paths, terraces and gates. |
| 82 | #3 `(315–695,375–550)` | Rectangular carpet of identical trees | Defined garden enclosure, paths and canopy groups. |
| 83 | #3 `(1200–1500,265–510)` | Floating-looking grey shadow discs | Directional canopy shadows and trunk contact. |
| 84 | #3 `(1250–1672,520–850)` | Vacant ochre district | Develop streets, compounds or deliberate landscape. |
| 85 | #3 `(100–700,300–760)` | Thin perimeter development around empty interiors | Subdivide rear plots and connect lanes. |
| 86 | #3 `(400–1300,550–940)` | Overlapping-looking hips, needle roofs, dense ink | Union footprints and simplify shared boundaries. |
| 87 | #3 `(920–1150,640–940)` | Repeated courtyard stamps | Vary proportions and entrances. |
| 88 | #3 `(0–1672,0–260)` | Mixed buried-looking houses and roof caps | Check terrain-relative foundation heights. |
| 89 | #3 `(337,77)`, `(458,38)` | River fragments | Clean water polygons and enclosed slivers. |
| 90 | #4 `(625,225)`, `(628,256)`, `(669,224)` | Bank spikes and channel fragments | Enforce minimum channel width and validate topology. |
| 91 | #4 `(0–1180,0–320)` | Saturated cyan river, angular banks | Adaptive tessellation and muted blue-green wash. |
| 92 | #4 `(500–1300,260–780)` | Peach terrain envelope | Blend continuous land-use masks in world space. |
| 93 | #4 `(570–1300,550–850)` | Repeated aligned housing templates | Vary frontage, depth, orientation and density. |
| 94 | #4 `(625–700,405–445)`, `(710–960,565–635)` | Roads stop abruptly | Continue arterials through outer districts. |
| 95 | #4 `(795–875,375–450)` | Landmark becomes pale disc | Dedicated simplified arena LOD. |
| 96 | #4 `(710–1040,400–495)` | Rectangular plantation, straight precinct, white oval | Preserve physical garden and monument boundaries. |
| 97 | #4 `(180–260,790–845)` | Isolated housing without access | Connect road or establish rural compound. |
| 98 | #4 `(0–600,330–940)` | Featureless olive terrain | Fields, groves, tracks and relief. |
| 99 | #2–4 `(1630–1665,8–70)`, `(1648,918)` | Modern map controls | Hide during artwork capture. |

---

# 5. Rendering stability and historical credibility

**Highest flicker risks**

- #2 `(955–1180,685–940)` — terminal tile fragments.
- #2 `(345–690,640–940)` — hairline balcony diagonals.
- #2 `(860–1383,15–215)` — compressed arcade contours.
- #3 `(400–1300,550–940)` — competing roof boundaries.
- #4 `(625–1195,310–630)` — subpixel structural ink.
- #4 `(275–1500,150–900)` — thousands of bright roof rectangles.

Use projected-size filtering, object-space stroke anchoring, hidden-edge rejection and mipmapped neighbourhood coverage. Test slow fractional-pixel camera movement against supersampled reference.

**Actual z-fighting, temporal flicker, detached meshes and open holes remain unconfirmed from still images.**

No clear houses standing in water. No widespread vegetation penetration through monumental roofs. Plaster stippling remains resolved.

No unmistakable modern objects inside city. Main historical weaknesses remain suburban detached housing, regular apartment grids, manufactured curbs and implausibly broad unsupported-looking monumental roofs.

---

# 6. Top 5 fixes

## 1. Rebuild foreground composition

Restore left peristyle. Rotate principal apartment. Place balcony at `(550,505)`. Raise right courtyard 300 px. Preserve road clearance.

## 2. Replace hero vegetation

Author umbrella pines, cypresses and bushes with scalloped silhouettes, tapering branches, broken foliage ink and luminous yellow-green washes. Eliminate visible canopy intersections.

## 3. Repair monumental geometry and connect districts

Fix disappearing hall roof, white triangle, oval and river fragments. Extend surfaced roads into outer settlement. Introduce intermediate district LOD and remove terrain halo.

## 4. Finish architectural construction

Close court verges, clip terminal tiles, rebuild hip junctions, complete timber balconies, deepen openings and expose furnished shops.

## 5. Correct landmark projection and illustration

Recover 50 px Colosseum height. Move distant road bend right. Flatten paving, lighten plaster, introduce fine directional hatching and replace smooth digital sky.

**Final verdict — Street 6.7 · Mid 5.0 · Far 3.9.**

Next milestone should prioritise foreground modelling and city structure. Further global shader tuning offers diminishing returns.