# Step 7 — Art direction review

| Frame | Step 5 | Step 7 | Change |
|---|---:|---:|---:|
| **#2 Street** | 5.0 | **5.6** | +0.6 |
| **#3 Mid** | 3.8 | **4.1** | +0.3 |
| **#4 Far** | 2.4 | **2.6** | +0.2 |

**Meaningful progress. Still substantial composition problem.**

Street now has considerably better direction, readable commercial frontage, visible pottery, convincing landmark placement horizontally and stronger building detail.

Biggest new problem is impossible to ignore. **Large building stands directly across visual continuation of street.** Three foreground roofs obstruct remaining road and shops. Target's strongest compositional feature disappears halfway through current image.

Mid and far benefit from replacement of previously reported white platform with actual architecture. New buildings look disproportionately large and simplistic.

Rendering still feels like textured 3D architectural model with outlines. Target feels like architectural pen drawing finished with transparent watercolour.

---

# 1. Resemblance scores

Same scale as previous review. Category scores primarily judge street frame. Overall scores weighted by visual importance.

| Category | Step 3 | Step 5 | Step 7 | Δ vs 5 | Main remaining difference |
|---|---:|---:|---:|---:|---|
| Composition | 4.0 | 4.0 | **5.0** | +1.0 | Street obstructed, foreground incorrectly distributed |
| Colosseum | 7.0 | 7.5 | **8.0** | +0.5 | Compressed height, shallow architectural relief |
| Roofs | 4.5 | 5.5 | **5.8** | +0.3 | Broken hips, exposed tile terminations, inconsistent mapping |
| Walls/windows | 4.0 | 4.5 | **5.5** | +1.0 | Flat openings, repetition, oversized blank elevations |
| Street/shops | 3.0 | 3.0 | **5.0** | +2.0 | Obstruction, paving material, shallow shop interiors |
| Trees/courtyards | 2.5 | 3.5 | **3.0** | −0.5 | Both hero courtyards missing, polygonal vegetation |
| Ink | 3.5 | 4.0 | **4.5** | +0.5 | Mechanical weight, speckling, missing hatching |
| Colour | 6.0 | 6.0 | **6.0** | — | Excess gold, insufficient paper whites |
| Distance/sky | 5.0 | 4.5 | **4.5** | — | Cream boxes, smooth hills, weak illustrated sky |
| **Overall street** | **4.6** | **5.0** | **5.6** | **+0.6** | |

Mid and far judged against target's implied visual language and urban density. No matching aerial reference available.

Previous-version comparisons inferred from supplied written review. No access to step 5 frames. Regression claims therefore limited to differences supported by that review.

---

# 2. What improved, what hasn't, what got worse

| Category | Improved | Still unresolved | Worse / newly conspicuous |
|---|---|---|---|
| Composition | Strong diagonal street, substantially more exposed commercial frontage | Incorrect road position and curvature | Large central obstruction, foreground roofs conceal road |
| Colosseum | Width and top margin much closer, darker arches | Shallow relief, compressed height, simple masonry | No clear regression |
| Roofs | More readable foreground tile rows, stronger individual courses | Caps, valleys, mapping, jagged terminations | Several major foreground hips visibly disintegrate |
| Walls/windows | More openings, shutters, shopfronts and articulated façades | Flat brown windows, limited masonry, speckles | Giant ochre right-hand elevations |
| Street/shops | Shops, pottery, furniture and awnings finally readable | Paving joints, shallow interiors, insufficient depth | Street disappears behind foreground architecture |
| Trees/courtyards | Prominent left pine now present | Faceted crowns, geometric branches | Previously visible left courtyard gone, both gardens concealed |
| Ink | Better readability of some individual architectural components | Heavy outlines, speckling, missing hatch hierarchy | Some roof edges resemble saw blades |
| Colour | More differentiated individual façades | Yellow dominance, smooth digital shading | Large right-hand golden wall especially conspicuous |
| Distance/sky | No clear improvement established | Smooth sky, cream distant blocks, layered hills | No clear regression |
| Mid | Previously reported white platform substantially covered by architecture | Empty plots, road ribbons, isolated oval, smooth arena | Oversized simplistic roof complexes |
| Far | More architectural coverage in eastern district | Empty terrain, halo, incomplete development | Large orange geometric footprints now prominent |

**Best improvement:** visibility of street-facing commercial architecture.

**Biggest regression:** loss of courtyard composition.

**Biggest missed opportunity:** street direction improved considerably, but camera and building placement still prevent clean view through it.

---

# 3. Composition diagnosis

Approximate coordinates. Origin top-left. Resolution 1672 × 941.

## 3.1 Landmark measurements

| Measurement | #1 Target | #2 Step 7 | Required change |
|---|---:|---:|---|
| Colosseum left | 830 | 862 | −32 px |
| Colosseum right | 1360 | 1390 | −30 px |
| Centre X | 1095 | 1126 | −31 px |
| Top | 20 | 19 | Essentially correct |
| Visible base | 270 | 220 | +50 px |
| Width | 530 | 528 | Essentially correct |
| Visible height | 250 | 201 | +49 px |
| Width/visible height | 2.12 | 2.63 | Increase visible vertical extent |

**Preserve current projected width.** Step 5's excessive width appears resolved.

Remaining problem is vertical exposure. Foreground roofs conceal lower arcade. Upper tiers also feel vertically compressed.

Investigate occlusion, camera elevation, pitch and model proportions separately before changing model scale.

## 3.2 Street measurements

| Image Y | Target road extent X | Current visible road extent X | Diagnosis |
|---:|---:|---:|---|
| 940 | 595–1040 | ≈215–435, then obstructed | Road exits excessively far left |
| 800 | 705–1015 | ≈345–455, then obstructed | Foreground roof blocks street |
| 650 | 805–1015 | ≈500–600, then obstructed | Roof and central building intrude |
| 550 | 870–1025 | ≈605–810 | Road substantially too far left |
| 450 | 930–1045 | ≈720–805 | Central elevation occupies right side |
| 350 | 1000–1070 | Largely concealed | No continuous sightline |
| 250 | Above target street | ≈930–970 | Street reaches landmark too high |

Current road extents describe **visible paving**, including occlusion effects. Actual underlying road width cannot be recovered reliably from this frame.

## 3.3 Critical compositional difference

Target at approximately `y=650`:

```text
0               390          720   805      1015        1250       1672
│ Courtyard      │ Hero façade │Walk│ STREET │ Right façade │ Roof │
```

Current at approximately `y=650`:

```text
0                     500    600          810      1130           1672
│ Left buildings       │Road │ Near roof   │ Block  │ Wall / roof  │
```

Target street leads eye continuously towards landmark.

Current street leads eye into combination of roof and building wall.

Moving camera alone might improve this, although coherent parcel and frontage changes will probably be necessary.

---

# 4. Ranked visual defect register

**P0** — fundamental resemblance failure  
**P1** — conspicuous construction or rendering defect  
**P2** — secondary difference or polish

Coordinates approximate. Repeated defects grouped with representative pixel locations.

Still images establish visible symptoms. Actual z-fighting, temporal flicker, floating meshes and open mesh holes require additional inspection.

## P0 — Highest-impact problems

| Rank | Frame / position | Visible problem | Concrete fix |
|---:|---|---|---|
| 1 | #2 `(805–1150,265–700)` | Large frontal building blocks street sightline. Dominates centre and resembles road termination | Relocate footprint to right side of projected street. Establish continuous road clearance volume before building generation |
| 2 | #2 `(435–1450,590–940)` | Foreground roof cluster covers much of intended street, shops and right frontage | Lower, remove or move near buildings outside hero-view corridor |
| 3 | #2 `(220,940) → (950,225)` | Street diagonal overshoots left dramatically towards foreground | Refit curved centreline and camera together using target curb positions |
| 4 | #2 `(0–620,245–940)` | Left commercial façade begins too far left, leaving no room for target's foreground garden and enclosing architecture | Shift primary street frontage towards x≈390–720. Reserve left foreground for courtyard compound |
| 5 | #2 `(1150–1672,200–650)` | Huge blank right-hand plaster masses replace picturesque roofscape, garden and trees | Subdivide volumes, lower selected buildings, construct courtyard and street-facing wing |
| 6 | #2 `(0–390,420–740)` | Left colonnaded garden completely absent | Build open courtyard with tiled perimeter roof, stone columns, wall and shrubs |
| 7 | #2 `(1300–1672,345–575)` | Right colonnaded garden absent | Reserve actual courtyard void and expose interior through controlled roof heights |
| 8 | #2 `(495–800,275–525)` | Timber balconies compressed into distance. Missing dominant foreground balcony | Place dedicated projecting balcony around target `(550,510)`, approximately 100 px wide |
| 9 | #2 `(190–400,50–195)`, `(1140–1260,110–260)` | Polygonal vegetation immediately breaks illustrated appearance | Replace disc crowns with irregular umbrella-pine assets and tapered branching |
| 10 | #2 entire | Smooth shaded geometry and thick outlines dominate over architectural drawing | Introduce coordinated ink hierarchy, directional hatching and watercolour materials |
| 11 | #3 `(100–720,290–780)`, `(975–1650,145–550)` | Incomplete city blocks expose road-driven placement | Generate connected urban compounds, shared walls, courtyards and secondary passages |
| 12 | #4 `(625–1195,310–630)` | City remains isolated development island | Extend low-detail neighbourhoods, road network and landscape beyond detailed district |
| 13 | #3 `(970–1605,280–445)` | Enormous unarticulated hip roofs distort architectural scale | Split complexes into structurally plausible wings, courtyards, halls and roof spans |
| 14 | #2 `(450–850,95–150)` | Distant settlement loses architectural identity and terrain connection | Preserve illustrated roof silhouettes, simplified openings, walls and grounding at distance |

---

# 5. Roofs — construction and material

**5.8/10**

Individual tiles increasingly convincing. Roof assemblies remain one of largest technical weaknesses.

Target contains overlapping curved ceramic tiles with clear caps, dark joints, thin eaves and coherent supporting construction.

Current roof planes frequently meet as disconnected textured sheets.

## 5.1 Foreground defects

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 15 | P1 | #2 `(440–910,590–870)` | Large foreground roof projects into central composition | Remove from hero clearance corridor or lower substantially |
| 16 | P1 | #2 `(440–650,595–820)` | Left diagonal verge has repeated dark triangular teeth | Clip individual tiles to roof polygon and add continuous verge |
| 17 | P1 | #2 `(635–735,585–640)` | Upper roof boundary contains disconnected-looking tile fragments | Generate closed top course beneath physical ridge |
| 18 | P1 | #2 `(650–910,590–670)` | Broad orange plane lacks equivalent tile definition | Correct slope-specific UV basis and texture filtering |
| 19 | P1 | #2 `(695–745,630–705)` | Hip junction appears split into unrelated panels | Derive shared vertex and hip path from roof skeleton |
| 20 | P1 | #2 `(700–860,690–865)` | Narrow irregular fragments along diagonal hip | Clip rows against common hip, cover with curved caps |
| 21 | P1 | #2 `(735–915,625–660)` | Ridge resembles detached dark rail | Model overlapping cap tiles with actual thickness |
| 22 | P1 | #2 `(440–865,810–875)` | Exposed bottom eave terminates unevenly, with dark protrusions | Build fascia, rounded tile ends and continuous shaded underside |
| 23 | P1 | #2 `(850–920,650–865)` | Roof edge descends through thin jagged strips | Resolve verge topology and remove edge duplication |
| 24 | P1 | #2 `(490–815,900–940)` | Additional cropped roof fragment adds clutter at bottom | Simplify foreground masses and resolve visible junction |
| 25 | P1 | #2 `(890–950,685–940)` | Narrow pale gap between foreground roofs reads as unresolved slot | Inspect adjoining footprints. Build proper alley, party wall or flashed valley |
| 26 | P1 | #2 `(900–1300,680–720)` | Rear roof termination produces line of black teeth | Replace unclipped row ends with capped ridge |
| 27 | P1 | #2 `(1160–1230,700–805)` | Diagonal hip appears broken into exposed overlapping rectangular pieces | Generate continuous overlapping cap course |
| 28 | P1 | #2 `(1000–1210,785–940)` | Strong diagonal seam between roof faces lacks cap geometry | Construct raised half-round hip tiles |
| 29 | P1 | #2 `(1200–1400,780–940)` | Crossing tile boundaries create ambiguous depth | Resolve adjoining slopes and use shared valley geometry |
| 30 | P1 | #2 `(1280–1460,685–925)` | Long narrow triangular roof plane appears squeezed into neighbouring volumes | Enforce minimum slope width and merge residual polygons |
| 31 | P1 | #2 `(1300–1672,495–710)` | Upper-right foreground roof has inconsistent construction between faces | Rebuild hip skeleton and map each plane at equal physical tile scale |
| 32 | P1 | #2 `(1300–1600,490–515)` | Upper edge visibly serrated, with repeated black spikes | Cull exposed tile backs and add ridge cap |
| 33 | P1 | #2 `(1590–1672,490–545)` | Orange triangular section abruptly interrupts tile field | Clip and tile terminal hip consistently |
| 34 | P1 | #2 `(1560–1672,680–720)` | Eave ends in irregular dark ridgeline | Join slope, fascia and wall using common boundary |
| 35 | P2 | #2 `(950–1400,760–940)` | Tile profiles resemble inflated cushions | Flatten faces, sharpen overlap lips and reduce rounded shading |
| 36 | P2 | #2 `(450–1450,590–940)` | Repeating peach pigmentation across hundreds of tiles | Seed restrained per-tile wash, wear and pale highlights |

## 5.2 Middle and background roofs

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 37 | P1 | #2 `(795–1165,255–365)` | Central roof has large smooth left slope and strongly tiled front slope | Use uniform world-space material density |
| 38 | P1 | #2 `(795–970,255–355)` | Bare orange triangular wedge | Correct mapping and projected-size transition |
| 39 | P1 | #2 `(950–1160,255–355)` | Heavy diagonal hip crosses tile field without curved caps | Add proper hip construction |
| 40 | P1 | #2 `(795–1160,345–370)` | Central eave reads as thick dark straight bar | Add overhang, supporting boards and broken tile shadows |
| 41 | P1 | #2 `(960–1375,205–325)` | Several roof sheets converge into narrow orange wedges | Resolve overlapping footprint offsets before roof generation |
| 42 | P1 | #2 `(1050–1190,260–310)` | Thin triangular roof remnants complicate silhouette | Merge tiny roof cells and generate explicit valleys |
| 43 | P1 | #2 `(1250–1672,190–290)` | Enormous upper-right roof has almost completely smooth front plane | Preserve simplified tile courses through intermediate LOD |
| 44 | P1 | #2 `(1470–1672,205–285)` | Sudden transition from smooth salmon to visible diagonal tile grid | Match physical tile dimensions and LOD filtering across planes |
| 45 | P1 | #2 `(0–230,100–180)` | Upper-left roof surface unusually blank | Add reduced-frequency tile strokes |
| 46 | P1 | #2 `(0–390,270–410)` | Multiple slopes meet in heavy overlapping contours | Generate coherent continuous hip assembly |
| 47 | P1 | #2 `(115–175,275–405)` | Narrow diagonal boundary crosses adjoining tile courses awkwardly | Clip tiles at hip and add cap row |
| 48 | P1 | #2 `(175–495,275–405)` | Tile tips resemble evenly spaced black triangles | Model rounded ends and filter silhouette coverage |
| 49 | P1 | #2 `(320–625,240–310)` | Thin competing roof wedges along left apartment strip | Resolve party walls and merge adjoining roof extents |
| 50 | P1 | #2 `(500–905,145–255)` | Middle-distance roofs become flat sheets with strong outline | Retain painted course texture and reduce outline contrast |
| 51 | P2 | #2 `(0–1672,120–410)` | Roof edges mostly ruler-straight and uniformly dark | Apply restrained object-space irregularity and varied ink hierarchy |

### Roof construction recommendation

Generate every roof component from common topology:

```text
Resolved building footprints
    ↓
Shared walls and eave boundaries
    ↓
Roof skeleton
    ↓
Slope polygons
    ↓
Shared hips, ridges and valleys
    ↓
Clipped tile courses
    ↓
Overlapping caps
    ↓
Fascia and underside
    ↓
Visible structural ink
```

Most important change: **clip tile geometry before producing outlines.**

Current black teeth suggest numerous small tile-end or boundary contours surviving at edges where target has continuous construction.

---

# 6. Walls, windows and balconies

**5.5/10**

Left building strip substantially improved. Windows, shutters and open ground floors finally contribute to composition.

Current architecture still lacks target's physical depth, masonry detail and irregular individuality.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 52 | P0 | #2 `(810–1145,350–695)` | Large central elevation resembles freestanding apartment slab | Relocate building and orient frontage along street |
| 53 | P1 | #2 `(830–1125,365–610)` | Twelve similar window openings form mechanical grid | Introduce bay variation, different shutter states and irregular repair history |
| 54 | P1 | #2 `(835–880,370–420)` | Dark four-pane opening resembles modern glazing | Replace with deep shaded opening and timber treatment |
| 55 | P1 | #2 `(915–955,370–420)` | Brown rectangular window lacks reveal depth | Recess opening 15–30 cm and model stone sill |
| 56 | P1 | #2 `(995–1050,365–425)` | Shutters appear as flat brown extensions | Add thickness, board joints, hinges and angled projection |
| 57 | P1 | #2 `(835–1130,455–610)` | Repetitive lintels resemble disconnected black bars | Connect stone lintels to reveals and vary edge weight |
| 58 | P1 | #2 `(810–1140,355–610)` | Large wall contains granular dark speckling | Separate material noise, depth and ink passes during debugging |
| 59 | P1 | #2 `(810–1135,610–635)` | Shop cornice consists of several competing parallel lines | Build single projecting masonry band with defined underside |
| 60 | P1 | #2 `(1140–1360,315–630)` | Oversized flat yellow elevation with widely isolated windows | Subdivide mass and introduce floor divisions, plaster repair and deeper openings |
| 61 | P0 | #2 `(1370–1672,265–510)` | Huge golden wall dominates right background | Replace with lower courtyard wing and layered roofscape |
| 62 | P1 | #2 `(1450–1485,285–505)` | Heavy near-vertical corner line dominates otherwise blank wall | Bevel corner, reduce contour weight and vary plaster |
| 63 | P1 | #2 `(1490–1535,385–445)` | Single small window appears stranded on large elevation | Establish credible bay layout or articulate party wall |
| 64 | P1 | #2 `(1300–1672,510–940)` | Right foreground building feels cropped and disconnected from street | Reorient street-side elevation and lower roof obstruction |
| 65 | P1 | #2 `(1310–1520,560–830)` | Dark wall speckles increase towards vertical edges | Inspect slope-dependent depth conflict and procedural edge masks |
| 66 | P1 | #2 `(1530–1570,700–940)` | Excessively heavy building corner | Use antialiased structural silhouette with controlled width |
| 67 | P1 | #2 `(0–220,175–280)` | Upper-left blank building end remains conspicuous | Lower or eliminate exposed end wall, add credible construction details |
| 68 | P1 | #2 `(0–180,465–890)` | Nearest window pattern repeats crossbar treatment | Use slim recessed apertures with varied timber shutters |
| 69 | P1 | #2 `(180–395,360–760)` | Golden wall lacks target's limewashed luminosity | Lighten base plaster and confine ochre to irregular staining |
| 70 | P1 | #2 `(0–500,300–800)` | Few projecting floor courses relative to target | Add continuous pale masonry bands and thin underside shadows |
| 71 | P1 | #2 `(450–525,295–605)` | Narrow intensely outlined corner strips resemble gaps | Inspect adjoining building joins and remove duplicate boundary edges |
| 72 | P1 | #2 `(620–675,295–475)` | Small exposed end wall covered in conspicuous speckles | Debug ink, depth and wall material separately |
| 73 | P1 | #2 `(630–650,370–405)` | Single dark window looks pasted onto speckled wall | Add recess, sill, lintel and local shadow |
| 74 | P1 | #2 `(675–780,330–430)` | Balconies collapse into tangled dark geometry | Move nearest balcony into foreground and simplify distant crossed rails |
| 75 | P1 | #2 `(685–760,350–415)` | Repeated adjacent balcony projections visually intersect | Enforce minimum spacing and individual support clearance |
| 76 | P1 | #2 `(0–625,260–900)` | Missing target's fine plaster cracks, chips and repairs | Use seeded surface-space crack paths and irregular wash masks |
| 77 | P2 | #2 `(0–1672,150–900)` | Building corners unnaturally sharp and uniformly outlined | Add small bevels, selective highlights and edge wear |

## Dedicated hero apartment

Target's principal apartment around `(390–720,230–940)` deserves dedicated asset.

Recommended initial dimensions:

| Element | Modelling starting point |
|---|---:|
| Ground floor | 3.5–4.0 m |
| Upper floors | 2.8–3.2 m |
| Upper storeys | 3 |
| Window width | 0.75–1.05 m |
| Window height | 1.25–1.65 m |
| Window recess | 0.15–0.30 m |
| Balcony projection | 0.8–1.15 m |
| Balcony width | 2.4–3.2 m |
| Shop opening | 2.3–3.5 m |
| Eave overhang | 0.35–0.60 m |

Use projected screen measurements as final authority.

Target balcony at `(550,505)` is particularly important. Its timber diagonals, platform, supports and warm colour provide focal detail between roofs and shops.

Current nearest equivalent around `(720,380)` is approximately one-third of useful target size.

---

# 7. Street, pavement and shops

**5.0/10 — biggest improvement.**

Commercial architecture finally readable. Several shop openings, pottery groups, counters and timber elements visible.

Most important remaining problem is uninterrupted visibility of road.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 78 | P0 | #2 `(430–810,590–940)` | Foreground roofs occupy intended roadway view | Reserve camera-visible street corridor during parcel generation |
| 79 | P0 | #2 `(805–1150,350–700)` | Frontal building creates apparent dead end | Move footprint or rebuild road alignment around it with clear sightline |
| 80 | P1 | #2 `(650–810,365–510)` | Road narrows into indistinct slot | Widen projected clearance and align both frontages |
| 81 | P1 | #2 `(600–700,460–525)` | Angular pavement junction interrupts otherwise continuous street | Union road and sidewalk polygons before triangulation |
| 82 | P1 | #2 `(620–690,465–495)` | Beige triangular ground fragment beside apartment | Integrate into continuous sidewalk or complete parcel |
| 83 | P1 | #2 `(630–660,485–525)` | Curb changes direction through abrupt notch | Construct explicit corner return with shared vertices |
| 84 | P1 | #2 `(200–805,370–940)` | Cobblestones resemble inflated Voronoi polygons | Flatten surface response and introduce irregular fitted slabs |
| 85 | P1 | #2 `(235–455,760–940)` | Broad blurred grey joints dominate road texture | Reduce groove darkness and width. Replace with thin discontinuous ink |
| 86 | P1 | #2 `(485–760,475–700)` | Dense paving pattern competes with architecture | Increase mean stone size and filter smaller cells by projected area |
| 87 | P1 | #2 `(740–805,375–475)` | Distant cobbles collapse into busy grey texture | Use derivative-based filtering and progressively simplify |
| 88 | P1 | #2 `(150–630,500–940)` | Continuous manufactured-looking curb and sidewalk | Model individually fitted limestone blocks with restrained irregularity |
| 89 | P1 | #2 `(715–805,410–615)` | Purple shadow fragments appear sharply geometric | Derive shadows from corrected building volumes and soften penumbra |
| 90 | P1 | #2 `(400–545,835–940)` | Large triangular shadow disappears beneath roof | Recalculate after moving occluding buildings |
| 91 | P1 | #2 `(0–340,700–940)` | Commercial openings heavily cropped at left edge | Reframe shops towards central-left portion |
| 92 | P1 | #2 `(105–240,765–860)` | Awning resembles projecting rectangular board | Model timber brackets, attachment joints and shaded underside |
| 93 | P1 | #2 `(230–340,685–775)` | Second awning repeats identical geometry | Vary depth, support configuration and material |
| 94 | P1 | #2 `(495–640,445–565)` | Repeating small awnings obscure internal merchandise | Remove selected awnings and deepen shop recesses |
| 95 | P1 | #2 `(145–220,830–910)` | Pottery looks like faceted orange blocks | Use lathed profiles, distinct necks, handles, rims and interior shade |
| 96 | P1 | #2 `(255–315,745–825)` | Furniture and products visually merge into brown shapes | Separate silhouettes, increase lightness range and add grounding |
| 97 | P1 | #2 `(425–495,590–685)` | Shop interior lacks readable rear space | Build actual recessed room with ceiling, side reveals and rear wall |
| 98 | P1 | #2 `(810–1130,620–700)` | Three frontal shops largely concealed by roof | Reposition commercial frontage along visible street |
| 99 | P1 | #2 `(930–1110,650–700)` | Repeated amphora groups nearly identical | Seed product sets and orientation per shop |
| 100 | P2 | #2 `(220–800,400–940)` | Road colour too uniformly grey-white | Add restrained warm limestone, cool grey, rose and ochre variations |
| 101 | P2 | #2 `(0–800,370–940)` | Weak contact shade beneath counters, pots and thresholds | Bake local contact occlusion and selective hatch strokes |

### Road material targets

| Property | Step 7 | Target direction |
|---|---|---|
| Stone appearance | Rounded cellular paving | Broad irregular fitted slabs |
| Joint width | Thick, blurry | Fine, broken |
| Joint contrast | High | Approximately 35–50% lower |
| Relief | Visibly embossed | Almost flat |
| Stone variation | Limited | Pale cream, warm grey, occasional ochre |
| Shadow | Geometric purple-grey | Broken lavender-grey watercolour |

Increase average apparent slab diameter approximately 25–40% after correcting camera.

---

# 8. Trees and courtyards

**3.0/10 — regression against reported step 5.**

Left pine now exists. Both principal courtyard compositions absent.

Target uses vegetation to break repetitive architecture, frame landmark and establish vertical scale. Current vegetation mostly appears above rooftops as geometric props.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 102 | P0 | #2 `(195–405,50–190)` | Left pine consists of stacked polygonal cushions | Build irregular flattened canopy with overlapping leaf clusters |
| 103 | P1 | #2 `(230–355,85–185)` | Branches resemble straight crossed rods | Use curved tapered splines with hierarchical branching |
| 104 | P1 | #2 `(270–330,125–190)` | Trunk and branches disappear confusingly into roofs | Position trunk inside readable garden space |
| 105 | P1 | #2 `(180–325,120–200)` | Lower foliage blobs visually collide with upper roofs | Resolve planting clearance and canopy placement |
| 106 | P1 | #2 `(195–405,50–130)` | Crown sits approximately 45 px too high and slightly too far right | Fit silhouette to target around `(135–375,95–180)` |
| 107 | P0 | #2 `(1140–1260,110–255)` | Right pine too small and approximately 220 px too far left | Place hero pine around target crown `(1430,250)` |
| 108 | P1 | #2 `(1150–1255,110–155)` | Four near-identical crown discs | Replace with unified irregular umbrella canopy |
| 109 | P1 | #2 `(1170–1230,145–245)` | Branch fork unnaturally symmetrical | Vary branching height, taper and curvature |
| 110 | P1 | #2 `(1100–1160,150–245)` | Cypresses resemble solid pointed cones | Build layered ragged foliage silhouette with vertical hatch texture |
| 111 | P1 | #2 `(1550–1672,245–350)` | Large cropped green polygon enters right edge | Reposition tree or reveal complete crown and trunk |
| 112 | P1 | #2 `(1335–1460,160–210)` | Background vegetation forms overlapping green discs | Use multi-angle illustrated foliage impostors |
| 113 | P1 | #2 `(0–125,65–125)` | Distant trees repeat identical canopy and thin stalk | Vary species, scale and silhouette |
| 114 | P1 | #2 `(355–565,115–170)` | Tree line resembles repeated geometric shelves | Aggregate distant foliage into irregular masses |
| 115 | P0 | #2 `(0–390,445–735)` | Missing left garden, enclosing wall and colonnade | Author dedicated peristyle courtyard |
| 116 | P0 | #2 `(1290–1672,370–575)` | Missing right garden and supported roof walk | Reserve open interior and construct L-shaped colonnade |
| 117 | P1 | #2 `(415–480,95–215)` | Missing prominent left cypress pair beside apartment | Place two tapered cypresses behind left roof |
| 118 | P1 | #2 `(1550–1630,230–430)` | Missing tall right cypress grouping | Place two differently sized cypresses behind garden |
| 119 | P2 | #2 `(200–400,50–175)` | Olive foliage lacks luminous yellow-green breakup | Add pale upper wash, dark olive undersides and selective leaf ink |

### Hero pine specification

Target pine is architectural in silhouette.

- Broad crown approximately 230–245 px wide.
- Shallow irregular upper dome.
- Visibly scalloped perimeter.
- Multiple exposed curving limbs.
- Fine secondary branches.
- Dark ink concentrated beneath canopy.
- Pale yellow-green top.
- Narrow tapering trunk.
- No smooth spherical gradient.

Recommended asset hierarchy:

```text
Trunk
 ├─ 4–7 structural branches
 │   └─ 3–6 secondary branches each
 └─ 12–25 overlapping irregular foliage clusters
      ├─ broken perimeter ink
      ├─ leaf-group wash
      └─ sparse internal hatching
```

Preserve coherent overall silhouette through every LOD.

---

# 9. Colosseum

**8.0/10 — strongest asset.**

Horizontal scale now remarkably close. Top margin correct. Darker arch apertures provide better separation.

Remaining difference primarily architectural depth, projected height and finish.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 120 | P1 | #2 `(862–1390,19–220)` | Visible height approximately 50 px short | Lower intervening roof silhouettes and inspect vertical projection |
| 121 | P1 | #2 `(1126,20)` | Projected centre approximately 31 px right | Adjust bearing or lateral camera offset |
| 122 | P1 | #2 `(900–1350,175–225)` | Ground arcade substantially obscured | Preserve sightline to lower tier |
| 123 | P1 | #2 `(895–1350,90–220)` | Arches resemble dark filled cutouts | Add arch tunnels, recessed soffits, secondary piers and interior light falloff |
| 124 | P1 | #2 `(970–1265,95–175)` | Columns and pilasters too thin and flat | Add projecting shafts, capitals, bases and plane separation |
| 125 | P1 | #2 `(920–1330,25–80)` | Attic resembles vertical cream panels | Add masonry joints, stone subdivisions and irregular block variation |
| 126 | P1 | #2 `(865–1385,75–90)` | Cornice consists of thin parallel lines | Build stepped projecting stone ledges with underside shade |
| 127 | P1 | #2 `(870–1380,125–145)` | Floor divisions lack weight and relief | Increase moulding projection and selective occlusion |
| 128 | P1 | #2 `(860–915,30–205)` | Narrow compressed line pairs at curved end | Collapse subpixel detailing progressively |
| 129 | P1 | #2 `(1320–1390,30–200)` | Dense vertical edge strokes prone to shimmer | Use analytic coverage and suppress hidden edges |
| 130 | P2 | #2 `(915–1320,25–215)` | Limestone too uniformly cream | Introduce warm/cool limestone blocks and subtle staining |
| 131 | P2 | #2 `(980–1280,35–80)` | Attic openings resemble identical punched squares | Add reveal thickness and varied interior shade |
| 132 | P1 | #3 `(730–945,230–395)` | Interior remains smooth nested bowls | Build stepped cavea, radial access stairs and seating divisions |
| 133 | P1 | #3 `(800–875,307–338)` | Arena floor lacks convincing enclosure | Add podium wall, arena perimeter and differentiated ground |
| 134 | P1 | #3 `(755–925,250–330)` | Interior nearly uniform cream | Introduce seating-tier shadows, entrances and radial tonal variation |
| 135 | P1 | #4 `(805–865,385–445)` | Landmark becomes pale disc with small central circle | Preserve dark façade band and simplified stepped interior rings |

### Important correction to previous priority

Step 5 recommended darkening arches. Current apertures already substantially darker.

Next improvement should come from **architectural relief and depth variation**. Further uniform darkening risks turning them into black graphic stamps.

---

# 10. Ink, aliasing and rendering stability

**4.5/10**

Target has considerably more line information, yet feels cleaner.

Current renderer spends excessive contrast on geometric boundaries and insufficient contrast on characteristic construction detail.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 136 | P1 | #2 `(620–675,295–475)` | Strong wall speckling | Isolate depth, material noise and hidden-line rejection |
| 137 | P1 | #2 `(815–1140,355–615)` | Dark scattered façade pixels | Replace uncorrelated noise or resolve depth leakage |
| 138 | P1 | #2 `(1300–1530,550–870)` | Right wall speckling | Check overlapping wall faces and slope-dependent ink bias |
| 139 | P1 | #2 `(1220–1400,160–225)` | Sparse black pixels on upper-right end wall | Inspect same shader path at intermediate distance |
| 140 | P1 | #2 `(440–910,590–870)` | Roof edges alternate between heavy black and disappearing lines | Generate structural outline from resolved visible boundary |
| 141 | P1 | #2 `(900–1300,680–715)` | Repeating black subpixel spikes | Remove tile-back contours and filter high-frequency edges |
| 142 | P1 | #2 `(1300–1600,490–520)` | Sawtooth upper roof silhouette | Clip geometry and use stable antialiasing |
| 143 | P1 | #2 `(680–780,335–420)` | Balcony rail ink merges into dark tangle | Simplify crossed rails below minimum projected separation |
| 144 | P1 | #2 `(855–1390,20–220)` | Landmark contains dense parallel subpixel strokes | Merge secondary lines according to projected spacing |
| 145 | P1 | #2 `(0–500,260–880)` | Vertical building corners excessively heavy | Differentiate silhouette from internal construction joints |
| 146 | P1 | #2 `(810–1135,610–640)` | Several horizontally stacked contours | Eliminate duplicate edges, model actual cornice |
| 147 | P1 | #2 `(500–850,150–300)` | Distant roof lines compete with foreground detail | Fade secondary ink by projected size and contrast |
| 148 | P1 | #2 `(200–800,375–940)` | Paving boundaries blurred while architecture jagged | Separate pavement stroke filtering from structural outlines |
| 149 | P1 | #2 entire | Directional architectural hatching largely missing | Apply object-space hatch fields beneath eaves, inside openings and across shaded plaster |
| 150 | P1 | #2 entire | Ruler-straight linework | Introduce subtle stable stroke displacement and taper |
| 151 | P1 | #3 `(200–1450,300–940)` | Individual house outlines overwhelm roof masses | Reduce interior edge opacity and retain block silhouettes |
| 152 | P1 | #3 `(450–1250,600–940)` | Roof junctions accumulate into angular black clusters | Merge shared contours and simplify roof skeleton LOD |
| 153 | P1 | #4 `(650–1190,315–625)` | Thousands of fine edges compete at district scale | Replace individual-building ink with aggregated block texture |

## Recommended ink hierarchy

Final-resolution starting values at 1672 × 941.

| Feature | Width | Relative opacity |
|---|---:|---:|
| Primary foreground silhouette | 1.5–2.0 px | 90–100% |
| Structural edge | 1.0–1.5 px | 75–95% |
| Window frame and shutter | 0.8–1.1 px | 65–90% |
| Tile overlap | 0.6–1.0 px | 55–85% |
| Plaster crack | 0.4–0.7 px | 35–60% |
| Directional hatching | 0.35–0.65 px | 25–55% |
| Distant interior detail | Filtered coverage | 15–45% |

Use analytic stroke coverage or supersampling for subpixel marks.

Critical detail: **internal plaster stains and hatching should never compete with building silhouettes.**

---

# 11. Z-fighting, floating roofs, holes and flicker risks

## Technical inspection register

These are suspected causes of visible symptoms. Still frames cannot establish temporal instability or exact mesh topology.

| Risk | Frame / position | Evidence | Investigation and fix |
|---|---|---|---|
| Very high | #2 `(620–675,295–475)` | Dense isolated façade pixels | Disable ink and material noise independently. Check coplanar faces |
| Very high | #2 `(1300–1530,550–870)` | Speckling across right wall | Inspect wall IDs, depth discontinuities and edge masks |
| High | #2 `(815–1140,355–615)` | Scattered wall pixels | Compare flat, unlit and depth-only views |
| Very high | #2 `(640–910,590–670)` | Competing foreground roof boundaries | Inspect roof-plane IDs and intersecting polygons |
| Very high | #2 `(695–860,690–865)` | Exposed triangular hip fragments | Rebuild clipped tile geometry and shared hip |
| Very high | #2 `(1160–1230,700–805)` | Discontinuous diagonal roof seam | Check overlapping tile and cap faces |
| High | #2 `(890–950,685–940)` | Pale slot between adjoining roofs | Verify supporting walls, actual alley width and missing faces |
| High | #2 `(960–1190,205–325)` | Thin competing roof wedges | Resolve offsets and remove residual roof polygons |
| High | #2 `(320–625,240–310)` | Overlapping-looking roof sheets | Check shared walls and duplicated eaves |
| High | #2 `(1300–1600,490–520)` | Repeated black triangular remnants | Inspect tile backs and clipping planes |
| High | #2 `(105–240,765–860)` | Unsupported-looking awning | Verify physical wall attachment and visible brackets |
| High | #2 `(500–640,445–565)` | Projecting boards with weak support readability | Model short brackets and contact shade |
| High | #2 `(600–700,460–525)` | Angular road junction and ground fragments | Union surface polygons and share elevations |
| High | #2 `(450–850,95–150)` | Distant boxes appear suspended in pale ground | Check terrain sampling and façade grounding |
| High | #2 `(680–780,335–420)` | Closely competing balcony strokes | Simplify geometry and cull hidden lines |
| High | #2 `(860–1390,20–220)` | Dense thin landmark contours | Filter repeated projected edges |
| Very high | #3 `(400–1250,550–940)` | Apparently intersecting roofs and accumulated outlines | Run footprint and roof intersection checks |
| High | #3 `(935–1015,440–495)` | White oval appears to cut into ground | Inspect excavation mesh, ground mask and intended asset |
| High | #3 `(1200–1600,300–525)` | Angular foundation strips and ground discontinuities | Inspect foundation boundaries, shadow casters and elevation |
| High | #4 `(610–675,165–270)` | Small shoreline fragments and angular water junctions | Clean water polygons and shoreline intersections |
| Very high | #4 `(650–1190,315–625)` | Subpixel house and roof geometry | Replace with aggregated distant representation |

### Recommended diagnostic sequence

1. Disable ink.
2. Disable all material texture and procedural noise.
3. Render flat object colours.
4. Render linear depth.
5. Render unique building, wall and roof-plane IDs.
6. Render wireframe with backfaces identified.
7. Freeze LOD selection.
8. Move camera slowly by fractions of a pixel.
9. Compare with 4× supersampled stationary reference.
10. Re-enable passes individually.

### Interpretation

| Result | Likely source |
|---|---|
| Speckles disappear without ink | Hidden-line leakage, edge extraction or depth bias |
| Speckles disappear without materials | Procedural noise or texture filtering |
| Speckles remain with flat materials | Overlapping geometry or depth precision |
| Artefacts change sharply with camera movement | Depth competition or insufficient sampling |
| Artefacts appear only during zoom | LOD substitution or transition issue |
| Dark teeth survive supersampling | Actual geometry or edge-generation defect |

### Renderer-level fixes

- Camera-relative coordinates for city-scale geometry.
- Tight near/far clipping range.
- Reversed-Z where supported.
- Shared vertices at adjoining surfaces.
- Slope-aware controlled line depth bias.
- Antialiased stroke geometry.
- Anisotropic roof texture filtering.
- Analytic procedural pattern filtering.
- LOD hysteresis and gradual transitions.
- Temporal accumulation with motion vectors where practical.

Avoid global polygon-offset increases. Excessive bias can expose lines through nearby geometry.

**No definitive open mesh hole or true floating building proven from supplied stills.** Several visible slots, discontinuities and unsupported-looking elements warrant inspection.

---

# 12. Colour, lighting and watercolour

**6.0/10 — essentially unchanged.**

Material families broadly correct. Tonal balance remains significantly different.

Target contains extensive near-white paper with selective pigment. Current renderer fills almost every available surface with beige, gold, orange, brown or olive.

| # | Priority | Frame / position | Difference | Concrete fix |
|---:|---|---|---|---|
| 154 | P1 | #2 `(1150–1672,260–635)` | Excessively golden façades | Shift base towards ivory and reduce ochre coverage |
| 155 | P1 | #2 `(180–395,360–760)` | Left wall too uniformly yellow | Use pale limewash with irregular warm patches |
| 156 | P1 | #2 `(815–1140,350–615)` | Central plaster uniformly tan | Increase paper-white exposure and add correlated pigment blooms |
| 157 | P1 | #2 `(440–1450,590–940)` | Roofs excessively consistent salmon | Mix pale apricot, ochre, cream and burnt terracotta |
| 158 | P1 | #2 `(900–1400,700–940)` | Tile shading resembles smooth 3D embossing | Reduce specular and normal strength. Paint overlap highlights |
| 159 | P1 | #2 `(200–800,380–940)` | Road dominated by grey outlines | Brighten joints and reduce relief |
| 160 | P1 | #2 `(700–805,420–600)` | Shadows appear as coloured transparent polygons | Add soft irregular lavender-grey wash and narrow contact darkening |
| 161 | P1 | #2 `(0–620,250–900)` | Eave shade appears as broad uniform strip | Add directional hatch strokes and varying underside shadows |
| 162 | P1 | #2 `(0–1130,450–940)` | Weak grounding beneath products and architectural projections | Add restrained baked AO or stable screen-space contact shading |
| 163 | P1 | #2 `(190–405,50–190)` | Vegetation muddy olive with smooth gradients | Use luminous yellow-green wash and darker broken leaf undersides |
| 164 | P1 | #2 entire | Paper fibre and transparent pigment character largely absent | Introduce fine neutral paper grain and material-bound granulation |
| 165 | P2 | #2 entire | Very clean uniform material boundaries | Add restrained dry-brush interruptions and pigment accumulation |
| 166 | P1 | #3 `(0–700,0–300)` | Surrounding terrain uniformly yellow-green | Develop illustrated land-cover palette |
| 167 | P1 | #4 entire | Olive ground dominates almost all colour relationships | Introduce pale fields, woodland, exposed soil, stone roads and cooler hills |

## Suggested target palette

Visually estimated starting values. Validate through colour-managed render comparisons.

| Material | Light | Shadow / accent |
|---|---|---|
| Paper | `#FFF9F0` | `#EEE4D6` |
| Plaster | `#FFF3DC` | `#E9D1A9` |
| Limestone | `#F8EBD6` | `#B6A392` |
| Terracotta | `#EFB084` | `#BD7957` |
| Pale roof tile | `#F4C5A3` | `#D89873` |
| Road | `#F8F2E9` | `#DAD0C6` |
| Cast shadow | `#D0CBCD` | `#AEAAB1` |
| Timber | `#BC824C` | `#674633` |
| Foliage | `#D1CA69` | `#77753B` |
| Cypress | `#929549` | `#454D2C` |
| Ink | `#32261E` | `#594637` |
| Sky | `#DEEFF9` | `#BEDDEF` |

## Watercolour shader priorities

1. Preserve bright unpainted paper.
2. Introduce broad irregular translucent washes.
3. Add finer pigment accumulation near selected edges.
4. Apply correlated granulation.
5. Introduce directional dry-brush hatching.
6. Vary pigment locally according to construction and exposure.

Keep wash patterns stable in object space. Apply final paper fibre subtly at output resolution.

Random isolated black pixels unsuitable for pigment simulation.

---

# 13. Distance, skyline and sky

**4.5/10**

Target maintains architectural continuity through entire background. Step 7 background still transitions abruptly from outlined buildings to pale geometric boxes.

| # | Priority | Frame / position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 168 | P1 | #2 `(0–860,0–75)` | Smooth grey-blue sky | Add pale blue granulated watercolour wash |
| 169 | P1 | #2 `(1390–1672,0–80)` | Clouds resemble soft digital streaks | Use authored irregular white cloud masses with restrained contour |
| 170 | P1 | #2 `(0–855,60–120)` | Hills resemble overlapping smooth ribbons | Add uneven terrain silhouettes, sage washes and sparse contours |
| 171 | P1 | #2 `(1390–1672,65–125)` | Featureless green horizontal bands | Introduce subtle wooded patches and broken ridge lines |
| 172 | P0 | #2 `(450–850,105–150)` | Cream boxes with orange caps lose architectural identity | Preserve simplified windows, façade divisions and thin roof edges |
| 173 | P1 | #2 `(550–630,115–145)` | Houses appear detached from surrounding development | Ground footprints and add connecting roof field |
| 174 | P1 | #2 `(650–725,115–145)` | Abrupt loss of building ink and wall articulation | Blend proxy detail continuously by projected size |
| 175 | P1 | #2 `(740–850,110–155)` | Repeated roof-and-box modules | Vary simplified massing and roof heights |
| 176 | P1 | #2 `(1390–1630,115–185)` | Dense far outlines compete with nearer smooth walls | Apply consistent atmosphere and edge attenuation |
| 177 | P1 | #2 `(0–1672,90–180)` | Background settlement insufficiently continuous | Extend lightweight urban development to hills |
| 178 | P2 | #2 `(0–1672,0–180)` | Weak atmospheric separation between terrain layers | Introduce subtle depth-based desaturation and paper-colour blending |

Painted sky and distant roof proxies offer comparatively inexpensive gains.

---

# 14. Mid frame — #3

**Zoom 16.5, pitch 60 — 4.1/10**

Previous white platform problem partly resolved. New large architectural complexes introduce fresh scale and construction problems.

Biggest persistent weakness remains urban structure.

## Ranked mid-frame defects

| # | Priority | Position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 179 | P0 | `(0–690,0–300)` | Vast empty territory | Add surrounding districts and coherent land use |
| 180 | P0 | `(1300–1605,310–445)` | Huge rectangular complex with uninterrupted hip roof | Subdivide into structurally credible halls, wings and internal courts |
| 181 | P0 | `(970–1210,285–400)` | Giant irregular orange roof dominates immediately beside landmark | Resolve complex into smaller connected roof volumes |
| 182 | P1 | `(1080–1215,290–385)` | Roof skeleton converges through oversized triangular planes | Establish structural spans, internal bearing walls and separate ridges |
| 183 | P1 | `(1160–1245,350–435)` | Smaller triangular building appears wedged against neighbouring complex | Resolve footprint and roof clearance |
| 184 | P1 | `(1300–1600,400–465)` | Large building has tiny repetitive apertures beneath enormous roof | Reconcile storey scale, façade bays and projected roof height |
| 185 | P1 | `(1220–1650,435–530)` | Angular grey perimeter remains visible around complex | Integrate foundation, retaining walls and surrounding circulation |
| 186 | P1 | `(1230–1370,445–530)` | Exposed stepped ground boundary | Build formal enclosure, steps or terrain transition |
| 187 | P1 | `(935–1015,440–495)` | Isolated pale oval depression remains | Complete intended structure, enclosure and access or remove excavation |
| 188 | P1 | `(940–1015,430–460)` | Thick dark rear crescent around oval | Check excavation depth, wall normals and shadow |
| 189 | P0 | `(125–695,300–750)` | Development concentrated along roads with empty interior blocks | Generate rear wings, internal parcels and attached housing |
| 190 | P0 | `(1000–1550,145–320)` | Long housing ribbons surrounding vacant land | Subdivide blocks and establish secondary circulation |
| 191 | P0 | `(1180–1672,520–840)` | Large undeveloped pale terrain | Extend street network or create intentional gardens and fields |
| 192 | P1 | `(1500–1610,625–705)` | Isolated housing fragment | Connect to coherent street and neighbouring parcels |
| 193 | P1 | `(1360–1672,540–800)` | Loose trees scattered across empty soil | Add paths, planting beds, enclosure and land-use boundaries |
| 194 | P1 | `(1450–1672,300–405)` | Development abruptly thins into disconnected strips | Extend generation beyond active block boundary |
| 195 | P1 | `(315–695,375–550)` | Woodland forms unnaturally rigid rectangular plantation | Introduce irregular planting groups or formal garden architecture |
| 196 | P1 | `(345–660,395–530)` | Hundreds of small disc crowns on thin stakes | Aggregate crowns and introduce species-specific impostors |
| 197 | P1 | `(475–625,395–465)` | Building buried in dense canopy with little readable access | Clear entrance route and surrounding court |
| 198 | P1 | `(280–370,415–530)` | Woodland ends sharply against vacant land | Add boundary wall, hedge, understory and paths |
| 199 | P1 | `(700–975,295–420)` | Colosseum surrounded by broad pale apron | Articulate stone paving, entrances and adjoining streets |
| 200 | P1 | `(730–945,230–395)` | Arena interior visibly unfinished | Build seating and radial access geometry |
| 201 | P1 | `(700–830,185–265)` | Large simple roof behind landmark lacks surrounding programme | Develop complex with entrance, courtyard and subsidiary buildings |
| 202 | P1 | `(990–1160,180–285)` | Unresolved vacant enclosure | Complete internal block development |
| 203 | P1 | `(400–675,650–940)` | Confusing overlapping-looking roof clusters | Resolve building footprints and shared roof boundaries |
| 204 | P1 | `(735–1030,550–940)` | Angular continuous roof carpet | Merge connected buildings into coherent insulae |
| 205 | P1 | `(990–1300,675–940)` | Numerous thin triangular roof residuals | Enforce minimum roof-plane area and parcel dimensions |
| 206 | P1 | `(30–335,560–870)` | Repeated detached building modules | Introduce attached compounds and varied plot depth |
| 207 | P1 | `(175–335,300–650)` | Single strip of buildings around oversized enclosure | Add rear wings, internal houses and courtyard walls |
| 208 | P1 | `(220–430,520–680)` | Road surfaces become thin pale lines | Preserve continuous carriageway width and curb definition |
| 209 | P1 | `(440–700,480–640)` | Road links visually disappear into plots | Union network surfaces and ensure building setbacks |
| 210 | P1 | `(920–1150,640–940)` | Repeated rectilinear courtyard assets feel stamped | Vary internal proportions, planting, paving and entrance placement |
| 211 | P1 | `(0–470,0–115)` | River remains uniform cyan ribbon | Build bank geometry and muted watercolour surface |
| 212 | P1 | `(315–475,0–100)` | Secondary channel visibly angular and fragmented | Refine spline sampling and polygon topology |
| 213 | P1 | `(0–700,200–770)` | Large pale terrain transition with broad bands | Improve terrain mask blending and land-cover boundaries |
| 214 | P1 | `(1200–1672,530–940)` | Broad flat terrain shading | Improve terrain normals and illustrated surface variation |
| 215 | P1 | `(30–1600,150–940)` | Heavy individual building contours persist at distance | Introduce projected-size-based edge simplification |
| 216 | P2 | `(210–600,350–650)` | Repetitive circular tree shadows appear detached | Vary shadow shapes and ground vegetation within planting groups |

## Architectural scale problem

Largest right-hand roof spans approximately **300 projected pixels**, compared with Colosseum's approximately **215 px**.

Perspective and location affect direct size comparisons, but visual result remains problematic. Single orange plane appears monumental while façade reads as ordinary low building.

Large ancient complexes can absolutely exceed amphitheatre footprint. Their scale needs architectural explanation.

Use:

- Internal courts.
- Multiple parallel roof ridges.
- Raised central halls.
- Lower side aisles.
- Porticoes.
- Distinct entrances.
- Articulated external walls.
- Visible subsidiary structures.

Current giant roofs resemble simplified warehouse shells.

## Preferred city-generation order

1. Establish road network.
2. Generate physical road and intersection surfaces.
3. Extract enclosed blocks.
4. Subdivide blocks into credible parcels.
5. Reserve courtyards, paths and gardens.
6. Generate connected building masses.
7. Resolve shared walls.
8. Generate coherent roof topology.
9. Place road-facing commercial architecture.
10. Fill residual plots.
11. Generate progressively simplified district representations.

Largest gains at mid zoom will come from block generation and structural roof subdivision.

---

# 15. Far frame — #4

**Zoom 14.5, pitch 50 — 2.6/10**

Individual roof colours survive reasonably well. Colosseum identifiable. Surroundings remain almost completely undeveloped.

Reads as demonstration district placed on oversized terrain surface.

| # | Priority | Position | Visible defect | Concrete fix |
|---:|---|---|---|---|
| 217 | P0 | `(0–1672,0–940)` | Almost entire image empty | Generate illustrated regional land cover and surrounding development |
| 218 | P0 | `(625–1195,310–630)` | Isolated miniature settlement | Extend urban mass beyond detailed generation area |
| 219 | P0 | `(0–600,330–940)` | Uninterrupted olive terrain | Add fields, roads, groves, farms and terrain contours |
| 220 | P0 | `(1200–1672,100–940)` | No readable scale or landscape hierarchy | Add settlements, routes, vegetation and topographic variation |
| 221 | P1 | `(890–1030,405–480)` | Oversized orange roof complexes stand out disproportionately | Break into multiple coherent roof masses |
| 222 | P1 | `(965–1020,425–475)` | Large square roof becomes conspicuous orange stamp | Preserve internal courtyard and structural subdivisions at distant LOD |
| 223 | P1 | `(855–885,450–480)` | Isolated pale oval remains visible | Complete structure and surrounding ground treatment |
| 224 | P1 | `(795–875,375–450)` | Amphitheatre reads as pale bowl | Retain darker arcade ring and stepped seating contrast |
| 225 | P1 | `(685–960,480–610)` | Southern neighbourhood contains excessive fine geometry | Aggregate roofs and preserve major roads |
| 226 | P1 | `(760–950,500–580)` | Subpixel contours prone to shimmer | Bake district-scale colour and coverage |
| 227 | P1 | `(710–795,435–490)` | Woodland becomes rectangular granular patch | Use irregular continuous canopy coverage |
| 228 | P1 | `(1030–1195,405–480)` | Development strips terminate abruptly | Extend roads into neighbouring districts |
| 229 | P1 | `(930–1120,490–550)` | Sparse disconnected-looking southern strip | Fill parcels and provide connecting routes |
| 230 | P1 | `(625–700,405–445)` | Narrow western spur ends without destination | Extend district or construct meaningful terminus |
| 231 | P1 | `(710–850,560–635)` | Southern road and surface edges end abruptly | Continue roads beyond urban boundary |
| 232 | P1 | `(870–960,565–625)` | Pale radial road ends resemble protruding lines | Connect to regional network and reduce exposed endcaps |
| 233 | P1 | `(0–1180,0–320)` | River overly saturated and visually uniform | Use muted blue-green pigment variation with bank definition |
| 234 | P1 | `(610–675,165–270)` | Angular secondary river loop | Refine channel spline and island topology |
| 235 | P1 | `(300–650,230–305)` | Repeated dark shoreline marks | Inspect terrain tessellation, normals and shadow bias |
| 236 | P1 | `(610–790,20–200)` | River bend consists of visible straight segments | Adaptively tessellate shoreline by curvature |
| 237 | P1 | `(630–655,215–255)` | Tiny detached-looking soil and water fragments | Remove sliver polygons and resolve intersections |
| 238 | P1 | `(600–1150,300–680)` | Broad pale halo surrounding settlement | Blend masks through actual roads, fields and vegetation |
| 239 | P1 | `(625–775,390–585)` | Stepped rectangular-looking terrain transition | Increase mask quality and remove development-boundary dependence |
| 240 | P2 | `(0–1672,0–940)` | Smooth digital terrain noise | Replace with layered illustrated soil and vegetation washes |

## Far-view representation

At zoom 14.5, visual priority should shift towards city structure, landmarks, connectivity and landscape.

| Element | Recommended representation |
|---|---|
| Ordinary buildings | Aggregated urban blocks |
| Roofs | Baked terracotta masses with selected major ridges |
| Windows | Suppressed |
| Balconies | Suppressed |
| Individual tiles | Suppressed |
| Major roads | Continuous pale ribbons |
| Minor roads | Filtered narrow lines |
| Colosseum | Dedicated simplified architectural mesh |
| Monumental complexes | Distinct wings and interior courts |
| Woodland | Continuous irregular canopy masses |
| Terrain | Illustrated land-cover textures |
| River | Smoothed watercourse with painted banks |
| Ink | Landmark and district silhouettes |

Far frame should resemble historical illustrated atlas.

---

# 16. Historical credibility and anachronisms

No unmistakable modern vehicles, electric infrastructure, traffic signs or contemporary street furniture visible.

Main concerns involve architectural vocabulary, urban morphology and presentation. Historical assessment here concerns visual credibility relative to supplied target.

| # | Frame / position | Concern | Fix |
|---:|---|---|---|
| 241 | #2 `(835–955,370–420)` | Modern-looking four-pane windows | Replace with deep apertures and shuttered timber frames |
| 242 | #2 `(0–390,390–860)` | Repetitive sash-like window vocabulary | Introduce varied unglazed-looking openings and board shutters |
| 243 | #2 `(810–1145,350–695)` | Regular freestanding apartment-block appearance | Introduce masonry bands, irregular openings and connected frontage |
| 244 | #2 `(150–630,500–940)` | Manufactured curb appearance | Use individually shaped fitted stone blocks |
| 245 | #2 `(105–340,685–860)` | Awnings resemble modern projecting shop boards | Add visible timber framing, brackets and appropriate surface detail |
| 246 | #2 `(440–1450,590–940)` | Uniform barrel-tile construction reads as generic Mediterranean | Consider tegula and imbrex details where compatible with target |
| 247 | #3 `(1300–1605,310–445)` | Huge uninterrupted warehouse-like roof | Introduce credible structural spans and compound organisation |
| 248 | #3 `(400–1200,500–940)` | Excessive detached-house character | Increase attached insulae, shared walls and enclosed compounds |
| 249 | #3 `(730–945,235–395)` | Amphitheatre lacks credible seating organisation | Build cavea, radial stairs, entrances and arena enclosure |
| 250 | #4 `(625–1195,310–630)` | Major landmark surrounded by isolated small development | Extend wider urban and regional setting |
| 251 | #2–4 `(1630–1665,8–70)` | Modern map zoom controls | Disable UI in artwork capture mode |
| 252 | #2–4 `(1648,918)` | Information button interrupts illustration | Export clean render without interface |

Target itself uses picturesque architectural liberties. Preserve target appearance unless archaeological reconstruction becomes explicit requirement.

---

# 17. Step 5 acceptance criteria revisited

| Previous requirement | Step 7 result | Status |
|---|---|---|
| Colosseum approximately 530 px wide | ≈528 px | ✅ Achieved |
| Colosseum top around y=20 | ≈19 px | ✅ Achieved |
| Colosseum left around x=830 | ≈862 px | 🟡 Close |
| Colosseum base around y=270 | ≈220 px | ❌ |
| Street centre at bottom x≈815 | Visible road far left, obstructed | ❌ |
| Street centre near landmark x≈1055 | ≈950 px | ❌ |
| Street width at bottom ≈440 px | Concealed by foreground roofs | ❌ |
| Strong diagonal street | Clearly present | ✅ Achieved |
| Primary apartment frontage visible | Considerably improved | 🟡 Partial |
| Zero foreground empty plots | Previous obvious empty plot no longer visible | ✅ Visually |
| At least three readable shops | Several visible | ✅ Achieved |
| At least two readable timber balconies | Small distant examples | 🟡 Partial |
| Two visible garden courtyards | Neither visible | ❌ |
| Two dominant umbrella pines | Two present, wrong placement and shape | 🟡 Partial |
| No unresolved roof intersections | Multiple suspicious junctions | ❌ |
| No detached pavement fragments | Smaller unresolved junction remains | 🟡 Partial |
| White platform resolved | Architecture now occupies much of area | 🟡 Partial |
| Oval feature resolved | Still visible | ❌ |
| No visible map controls | Still present | ❌ |

---

# 18. Recommended step 8 milestone

**Lock composition before adding more detail.**

Step 7 confirms existing renderer can produce usable architectural vocabulary. Increasing detail density now risks spending effort on assets that should move or disappear.

## Stage A — Clay composition

Disable textures, ink, detailed tiles and decorative assets.

Fit these projected targets:

| Feature | Required screen position |
|---|---|
| Colosseum bounds | `(830,20)–(1360,270)` |
| Street bottom | `x≈595–1040` |
| Street at y=800 | `x≈705–1015` |
| Street at y=650 | `x≈805–1015` |
| Street at y=500 | `x≈905–1035` |
| Street disappearance | `(1055,305)` |
| Main left apartment | `x≈390–720` |
| Principal balcony | `(550,505)` |
| Secondary balcony | `(765,435)` |
| Left courtyard | `(0–390,450–735)` |
| Right courtyard | `(1300–1672,380–575)` |
| Left pine crown | `(135–375,95–180)` |
| Right pine crown | `(1320–1550,205–285)` |

Treat curb coordinates as approximate artistic control points.

### Mandatory visual checks

- Continuous visible road from bottom edge to landmark.
- No building terminating street sightline.
- No foreground roof crossing central road corridor.
- Both street-facing elevations readable.
- Two visible courtyard interiors.
- Landmark lower arcade exposed.
- Three clearly readable shops.
- Two recognisable projecting balconies.

## Stage B — Complete one architectural assembly

Build one fully resolved apartment with:

- Shared roof topology.
- Proper ridge caps.
- Finished eaves.
- Three articulated upper storeys.
- Deep windows.
- Timber shutters.
- Masonry courses.
- Projecting balcony.
- Recessed shops.
- Pottery and counters.
- Illustrated plaster.

Use this as reference asset for procedural generation.

## Stage C — Establish illustration quality

Develop material and line treatment on that single assembly before applying citywide.

Priority order:

1. Ink quality.
2. Plaster luminosity.
3. Directional hatch shading.
4. Roof pigmentation.
5. Paper and pigment texture.
6. Vegetation.
7. Distant atmosphere.

## Stage D — Complete aerial structure

Resolve urban gaps, giant roofs, isolated oval and district boundary. Introduce dedicated mid and distant representations.

### Estimated resemblance potential

| Milestone | Potential street score |
|---|---:|
| Current Step 7 | **5.6** |
| Correct foreground obstruction and road projection | 6.4 |
| Complete hero apartment and courtyards | 7.1 |
| Resolve roof construction | 7.5 |
| Replace vegetation and improve ink | 8.0 |
| Improve watercolour, landmark and distance | 8.5–8.8 |

Art-direction estimates. No guaranteed scores.

---

# 19. Top 5 fixes

## 1. Clear and realign street composition

**Highest impact.**

Move central building at `(805–1150,265–700)` out of sightline. Remove obstructing foreground roof cluster. Refit camera and curved road against target curb coordinates.

Preserve current Colosseum width and top margin.

## 2. Rebuild hero frontage and both courtyards

Move principal apartment towards x≈390–720. Add large readable timber balcony, recessed shops, masonry bands and deep windows.

Restore left and right peristyle gardens. Position two prominent umbrella pines and cypress groups.

## 3. Fix roof generation and structural scale

Resolve footprints before generating slopes. Clip tile rows. Add continuous physical ridge caps, hips, valleys, fascia and shaded undersides.

Subdivide enormous mid-frame roof complexes into convincing architectural wings.

## 4. Replace digital shading with illustrated materials

Eliminate wall speckling and sawtooth contours. Establish antialiased ink hierarchy, directional hatching, luminous plaster, transparent pigment washes, paper texture and irregular foliage.

## 5. Complete city blocks and distant landscape

Fill vacant block interiors. Resolve isolated oval. Extend development and roads. Introduce aggregated district LOD, illustrated terrain, convincing riverbanks and continuous canopy coverage.

---

**Final verdict — Street 5.6 · Mid 4.1 · Far 2.6.**

Strongest asset: Colosseum.  
Biggest improvement: commercial frontage.  
Biggest regression: courtyard visibility.  
Biggest technical concern: roof construction and façade speckling.  
Biggest artistic concern: obstructed street composition.

**Step 8 should prioritise placement over additional detail.** Current renderer already contains substantially more useful architecture than current camera composition allows viewers to appreciate.