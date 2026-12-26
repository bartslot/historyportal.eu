# City Builder
## History Lines · Rome around AD 210 · Build plan v3

**Goal** — Turn a reference picture and a 2D town plan into a convincing, illustrated 3D city. Build each architectural piece once. Let code assemble thousands of variations.

Rome is the first city. The system must also support a medieval town, an Egyptian settlement or a nineteenth-century industrial city without replacing the renderer.

The target is **a History Lines illustration that the camera can move through**.

The existing system is a good starting point. Keep its map integration, plan format, procedural generation, painted shadows and ink renderer. Put most development effort into the architectural kit and its assembler.

All dimensions, triangle budgets, performance budgets and placement probabilities below are proposed engineering defaults. Historical dimensions and placements require separate evidence.

---

# 1. What separates today's render from the target

I compared both supplied pictures and inspected the current implementation.

The current Rome plan contains:

| Existing content | Count |
|---|---:|
| Insulae | 307 |
| Domus | 95 |
| Shops | 60 |
| Warehouses | 12 |
| Trees | 64 |
| Total buildings | 474 |

The kit already generates recessed entrances, shutters, balconies, courtyards, roof variations and painted shadows. Much of that work disappears at the current camera distance.

## 1.1 The ten biggest differences

Ordered by expected visual impact.

| Rank | Difference | What to change |
|---:|---|---|
| 1 | **Camera and composition.** Today's picture shows an entire development. The target places us amongst the roofs. | Bring the camera much closer. Let buildings frame both sides. Give the street a continuous path towards the Colosseum. Keep the whole monument inside the frame. |
| 2 | **Roofs are flat sheets.** The target has hundreds of curved tiles, overlapping courses, ridge caps and dark eaves. | Generate reusable tile strips. Give nearby eaves actual geometry. Draw the remaining courses in roof-local coordinates. |
| 3 | **Everything is too brown and dark.** The target has luminous cream walls, pale peach roofs and almost white paving. | Recalibrate `palette.js` and the lighting response against sampled target colours. Preserve bright surfaces in shade. |
| 4 | **Buildings read as boxes.** The target has projecting cornices, recessed windows, thick lintels, wooden rails and supported balconies. | Assemble facades from architectural bays. Add physical depth selectively. |
| 5 | **The Colosseum lacks depth and architectural hierarchy.** Its openings look drawn onto a drum. | Rebuild its visible facade from repeating arcade modules. Recess openings. Add columns, cornices and deep shadow. |
| 6 | **Ink is thin, uneven and sometimes broken.** The target has confident contours and fine internal strokes. | Improve edge antialiasing. Establish three clear stroke weights. Add selected internal edges to every piece. |
| 7 | **The street lacks material detail.** The target has irregular paving stones, continuous kerbs and a broad painted shadow. | Generate paving patterns and kerb runs from street polygons. Preserve quiet areas. |
| 8 | **The city ends abruptly.** The target continues across the frame into hills and distant roofs. | Generate a cheap background district. Fade distant roofs, ink and terrain towards paper. Remove visible rectangular ground boundaries. |
| 9 | **Trees look like polygon objects.** The target has branching trunks, broken crowns and light olive foliage. | Replace single crowns with grouped lobes. Add branching silhouettes and limited foliage strokes. |
| 10 | **Watercolour is too uniform.** The target has pigment variation, pooling, local hatching and paper texture. | Add a controlled wash atlas, local pigment masks and sparse hand-drawn marks. Keep movement completely stable. |

## 1.2 Target colour calibration

I sampled five rectangular areas from the supplied target WebP. These are median image colours, including the illustration's lighting and texture.

| Surface | Target sample | Current palette example |
|---|---|---|
| Sunlit roof | `#F3B585` | `#C8835F` |
| Sunlit plaster | `#FCF0DD` | `#ECDCB8` |
| Street paving | `#FAEFE6` | `#CBC2B0` |
| Street shadow | `#D5CECD` | Current painted shadow over paving |
| Colosseum stone | `#F9E7CE` | `#ECDCB8` |

The difference is substantial.

Use the samples as rendered-output targets. Do not copy them directly into every material. Lighting, colour conversion and pigment variation affect the final pixels.

Proposed starting palette:

```js
PLASTER = [
  '#fff5e3', '#fdf0d8', '#f8e9cf',
  '#fff3df', '#f6e5c8'
]

ROOF = [
  '#f2b184', '#efaa7d', '#edb48c',
  '#e9a47b', '#f4bc93'
]

STONE       = '#faebd3'
PAVING      = '#f6eee3'
PAVING_WORN = '#fff8ef'
INK         = '#463426'
TIMBER      = '#ae794a'
CROWN_LIGHT = '#c4c56f'
CROWN_MID   = '#999e50'
CROWN_DARK  = '#717a40'
```

Tune the final render using the same camera and exposure each time.

## 1.3 Keep, change, delete

| Existing file or system | Decision |
|---|---|
| `scripts/city/build_plan.py` | **Keep.** Extend its source schema, validation and output. |
| `scripts/city/citygen.py` | **Keep.** Extend block filling, shared walls, streets and shadow generation. |
| `plan-src.geojson` | **Keep.** Remains the editable town plan. |
| `plan.json` | **Keep.** Becomes a versioned plan and, eventually, a chunk manifest. |
| `reference.json` and `reference.webp` | **Keep.** Add evidence and accuracy records. |
| `house-kit.js` | **Refactor.** Keep `buildHouse()` as the entry point. Move piece geometry into reusable modules. |
| `street-scene.js` | **Refactor.** Add visibility selection, batches and instance pools. |
| `ink-lines.js` | **Keep and improve.** Existing instanced edge quads are the right foundation. |
| `wash-material.js` | **Keep and improve.** Add material slots, roof UVs and wash masks. |
| `palette.js` | **Keep.** Split shared History Lines colours from period-specific material choices. |
| `trees.js` | **Keep interface.** Replace crown construction and variant handling. |
| `ground-style.js` | **Keep.** Add paving, selective kerbs and a proper city boundary. |
| `map-landmarks.js` | **Keep.** Continue using one shared three.js custom layer. |
| `lesson-map.js` | **Keep.** Extend close camera limits and flight settings. |
| `m0_street.py` and `m0-street.json` | **Retire** once the normal plan pipeline passes comparison tests. |
| Old `city-fabric.js` look-test path | **Retire** after saving regression pictures and proving replacement. |
| Bounding-rectangle roofs on irregular lots | **Delete.** Cause gaps, overhangs and intersecting roofs. |
| World-height roof course shader | **Delete** after roof-local patterns replace it. |
| Whole-city geometry with culling disabled | **Replace** with bounded chunks and visible instance pools. |
| Duplicate sun settings | **Replace** with one shared configuration read by Python and JavaScript. |

Keep `?lookTest=street` throughout development. No parallel city renderer.

---

# 2. The piece library

## 2.1 Architecture

The library has four kinds of pieces.

| Kind | Purpose | Examples |
|---|---|---|
| Surface | Covers an area | Roof tiles, paving, plaster |
| Run | Follows a line | Eaves, ridges, kerbs, cornices |
| Bay | Occupies a measured architectural opening | Windows, shop fronts, arches |
| Object | Stands at a point or socket | Column, statue, tree, fountain |

Every piece has:

- Stable ID and version.
- Dimensions in metres.
- Local anchor and orientation.
- Placement and repetition rules.
- Three levels of detail.
- Named colour slots.
- Intentional ink edges.
- Bounds and clearance.
- Construction method.
- Source and rights record.
- Historical review status.

A building consists of surfaces, runs, bays and objects.

A city consists of buildings, infrastructure and landscape assembled from its town plan.

## 2.2 Coordinate and geometry contract

Keep the current three.js convention.

- X points east.
- Y points up.
- Z points south.
- One unit equals one metre.
- Ground contact is local `y = 0`.
- Facades face local `+Z`.
- Runs extend along local `+X`.
- Roof surface coordinates use `u` along the eave and `v` uphill.
- Vertices use consistent outward winding.
- Imported assets have applied transforms.
- Opaque materials by default.
- All colours use linear values inside shaders.

### Anchors

| Code | Anchor |
|---|---|
| `B` | Bottom centre |
| `L` | Left end of run, at its lower contact |
| `F` | Bottom centre on facade plane |
| `H` | Upper attachment point on facade |
| `R` | Lower-left corner on roof surface |
| `C` | Centre of ground footprint |
| `P` | Centre of planting point |

### Detail levels

| LOD | Appearance |
|---|---|
| L0 | Close view. Physical depth and selected fine ink. |
| L1 | Middle distance. Simplified shape and painted detail. |
| L2 | Far view. Silhouette, colour patch or omission. |

Triangle counts below are **maximum budgets for our finished pieces**, excluding ink quads. They are design targets. No outside model counts are assumed.

A zero means the detail disappears or is absorbed into the parent surface.

### Ink classes

| Code | Rule | Starting width at focus |
|---|---|---:|
| `A` | Landmark contour | 1.65 px |
| `B` | Strong architectural contour | 1.25 px |
| `C` | Structural detail | 0.85 px |
| `D` | Fine internal stroke | 0.55 px |
| `S` | Shader-generated mark | Coverage filtered |
| `–` | No ink | 0 |

Widths are CSS pixels. Apply device resolution once.

### Colour slots

| Slot | Material |
|---|---|
| `PL` | Plaster |
| `CL` | Terracotta or clay |
| `ST` | Stone |
| `BR` | Brick |
| `WO` | Wood |
| `DK` | Recess and deep shadow |
| `LI` | Linen |
| `ME` | Metal |
| `PA` | Paving |
| `WA` | Water |
| `FO` | Foliage |
| `BA` | Bark |
| `AC` | Controlled accent colour |

## 2.3 Roof pieces

**Highest priority in the library.**

Historical check — Roman roof construction, local dimensions, ridge profiles and decorative eaves need comparison with excavated examples. Start with Ostia Antica, Pompeii excavation publications and Roman building-material catalogues. Treat these dimensions as adjustable visual defaults.

| Piece | Size in m | Repeat or stretch | Anchor | L0/1/2 | Ink | Slots | Construction |
|---|---|---|---|---:|---|---|---|
| `roof.surface` | Variable | Clip to roof polygon | R | 2/2/2 per quad | B perimeter | CL | Procedural planes |
| `roof.pantile.course` | 1.80 × 0.40 | Six tiles across, repeat uphill | R | 72/0/0 | S, D lip | CL, DK | Curved profile strip |
| `roof.tegula.strip` | 2.00 × 0.52 | Four flat units across | R | 48/0/0 | S | CL | Folded profile strip |
| `roof.imbrex.strip` | 2.00 × 0.52 | Four curved covers at joints | R | 64/0/0 | D leading edge | CL, DK | Extruded half-rounds |
| `roof.tile.field` | 2.00 × 2.08 | Four courses, repeat both axes | R | 0/0/0 | S | CL, DK | Generated material pattern |
| `roof.ridge.cap` | 0.45 × 0.30 × 0.16 | Repeat along ridge | L | 16/4/0 | B upper edge | CL, DK | Extruded curved section |
| `roof.hip.cap` | 0.45 × 0.28 × 0.15 | Follow diagonal roof seam | L | 16/4/0 | C | CL | Same generator |
| `roof.eave` | 2.00 × 0.32 × 0.14 | Repeat and trim ends | L | 32/6/0 | B lower edge | CL, WO, DK | Scalloped fascia |
| `roof.antefix` | 0.22 × 0.30 × 0.12 | At selected cover ends | B | 40/4/0 | C silhouette | CL, AC | Profile extrusion or cleaned model |
| `roof.terrace` | Variable | Clip to polygon | R | 2/2/2 per quad | C exposed rim | PL, ST | Procedural |
| `roof.parapet` | 2.00 × 0.70 × 0.18 | Stretch along exposed end | L | 12/4/0 | B top | PL, ST | Extrusion |

### Roman tile versus pantile

The target drawing suggests rounded tile courses.

For Rome, start with a flat tegula field and curved imbrex covers. Check archaeological evidence before settling the exact profile.

Keep an S-shaped pantile generator available for other periods. Disable it in the Roman profile unless evidence supports its use.

### How roof tiles actually work

Generate a small number of reusable geometry strips.

```text
RIDGE
══════════════════════════  ridge caps

 ∩____∩____∩____∩____∩
 ∩____∩____∩____∩____∩    painted upper courses
 ∩____∩____∩____∩____∩

 ∩____∩____∩____∩____∩    physical leading course
 ╰────╰────╰────╰────╰    physical eave

STREET
```

For the nearest roofs:

1. Build the actual roof polygon.
2. Establish roof-local coordinates.
3. Calculate tile spacing from the city profile.
4. Fit whole strips across the eave.
5. Generate shortened end strips.
6. Place physical curved covers along the leading edge.
7. Add a second physical course only when large enough on screen.
8. Paint the rest through the roof shader.
9. Add ridge and hip caps.
10. Darken under the eave.

A 12 × 6 m roof slope can suggest several hundred individual tiles while using only a few hundred additional triangles.

Never instantiate every tile across the entire city.

## 2.4 Structural and monumental pieces

Dimensions are nominal starting modules. Column height, diameter, spacing and order come from the building profile or authored landmark data.

Historical check — compare Vitruvius, measured architectural drawings, archaeological publications and the relevant monument's phase record. Vitruvius alone cannot establish the appearance of a specific Roman building.

| Piece | Size in m | Repeat or stretch | Anchor | L0/1/2 | Ink | Slots | Construction |
|---|---|---|---|---:|---|---|---|
| `wall.panel` | Variable × 3.20 | Stretch between corners | L | 2/2/2 | B exposed corners | PL, BR | Procedural |
| `wall.gable` | Variable | Match roof section | L | 1/1/1 | C exposed slope | PL | Procedural |
| `column.tuscan` | Ø0.55 × 4.0 | Repeat by bay | B | 96/24/8 | C silhouette | ST | Lathed profile |
| `column.doric` | Ø0.65 × 4.5 | Repeat by bay | B | 128/32/8 | C base and capital | ST | Lathed profile |
| `column.ionic` | Ø0.60 × 5.0 | Repeat by bay | B | 192/40/8 | C, D volutes | ST | Shaft plus capital |
| `column.corinthian` | Ø0.65 × 6.0 | Repeat by bay | B | 280/48/8 | C, selected D | ST, AC | Shaft plus leaf crown |
| `column.composite` | Ø0.70 × 6.5 | Repeat by bay | B | 320/48/8 | C, selected D | ST, AC | Shared shaft and capital parts |
| `pier.square` | 0.70 × 4.0 × 0.70 | Height scalable | B | 20/8/4 | C outer corners | ST, BR | Extruded section |
| `arch.round` | 3.0 × 1.5 × 0.60 | Span controls radius | L at springing | 64/24/6 | B inner curve | ST, BR, DK | Segmented arch ring |
| `arch.segmental` | 3.0 × 0.65 × 0.50 | Span and rise parameters | L at springing | 48/16/4 | C inner curve | ST, BR | Procedural arc |
| `arcade.bay` | 4.0 × 5.0 × 0.80 | Repeat between support axes | L | 160/48/8 | B opening | ST, BR, DK | Composite arch and pier |
| `cornice` | 2.0 × 0.32 × 0.30 | Extrude along facade | L | 20/6/0 | B lower lip | ST, PL | Profile sweep |
| `string.course` | 2.0 × 0.18 × 0.10 | Stretch along floor line | L | 8/2/0 | C lower edge | ST, PL | Profile sweep |
| `entablature` | 3.0 × 0.90 × 0.60 | Repeat above columns | L | 32/8/2 | B lower edge | ST, AC | Profile sweep |
| `pediment` | 8.0 × 1.8 × 0.70 | Scale to building front | B | 36/12/2 | B perimeter | ST, AC | Triangular extrusion |
| `stairs.flight` | 3.0 × 1.50 × 3.00 | Compute number of steps | B at first riser | 48/12/2 | C leading steps | ST | Procedural staircase |
| `plinth` | 2.0 × 0.60 × 2.0 | Fit footprint | B | 24/8/4 | B upper rim | ST | Profile extrusion |
| `podium` | Variable | Match authored polygon | B | 8/4/2 per edge | B exposed rim | ST, BR | Polygon extrusion |
| `vault.barrel` | 4.0 × 2.0 × 6.0 | Stretch along hall | L | 48/16/4 | C ends | ST, BR | Arc sweep |
| `dome` | Ø8.0 × 4.0 | Radius parameter | B | 192/48/12 | B silhouette | ST, CL | Lathed profile |

Arcade and column budgets are alternatives where the arcade contains its own supports. Do not count or draw the same pier twice.

## 2.5 Facade and shop pieces

| Piece | Size in m | Repeat or stretch | Anchor | L0/1/2 | Ink | Slots | Construction |
|---|---|---|---|---:|---|---|---|
| `taberna.front` | 2.80 × 2.75 × 0.65 | One per shop bay | F | 40/10/2 | B lintel, C jamb | PL, ST, DK | Cut opening and reveals |
| `taberna.counter` | 1.80 × 0.85 × 0.55 | Fit inside opening | B | 32/8/0 | C top | WO, ST | Timber or masonry module |
| `taberna.shelf` | 1.40 × 0.12 × 0.35 | Stack up to three | L | 12/2/0 | D front | WO | Extrusion |
| `pot.amphora` | Ø0.35 × 0.90 | Individual or cluster | B | 64/12/0 | C silhouette | CL, PL | Lathed vessel |
| `pot.bowl` | Ø0.30 × 0.12 | Cluster of 2–5 | B | 24/6/0 | D rim | CL, ST | Lathed bowl |
| `balcony.timber` | 2.80 × 1.10 × 0.95 | Fit one or two bays | F at deck | 120/24/0 | B rail, C braces | WO, DK | Deck and beams |
| `balcony.bracket` | 0.12 × 0.85 × 0.80 | Pair below deck | H | 12/4/0 | C diagonal | WO | Beam extrusion |
| `window.small` | 0.72 × 1.15 × 0.16 | Repeat by facade bay | F | 24/2/0 | C reveal | ST, DK | Recess or panel |
| `window.slit` | 0.28 × 0.85 × 0.10 | Repeat by bay | F | 10/2/0 | D side | DK, ST | Recess |
| `window.sill` | 0.95 × 0.10 × 0.20 | Fit opening | L | 8/2/0 | C lower lip | ST | Extrusion |
| `shutter` | 0.36 × 1.15 × 0.05 | Pair, hinge rotation | F at hinge | 16/2/0 | C outside, D slats | WO, DK | Panel and battens |
| `door.single` | 1.10 × 2.30 × 0.12 | One per entrance | F | 24/4/0 | C border | WO, ME | Recessed panel |
| `door.double` | 2.40 × 2.80 × 0.16 | Fit gate | F | 40/6/0 | C frame and centre | WO, ME | Paired panel |
| `lintel` | 1.50 × 0.22 × 0.24 | Fit opening plus ends | L | 12/2/0 | C underside | ST, WO | Extrusion |
| `awning` | 2.80 × 0.55 × 1.25 | Fit shop bay | H | 24/4/0 | C edge | LI, WO | Sagging cloth strip |
| `awning.support` | 0.06 × 0.06 × 1.35 | Pair at sides | H | 8/0/0 | D | WO | Beam |
| `plaster.patch` | 0.30–1.80 | Sparse seeded placement | F | 0/0/0 | S | PL, BR | Material mask |

Historical check — shutters, balconies, ground-floor shops, textile coverings and interior fittings need comparison with Ostia, Pompeii and Herculaneum. Their frequency in the target district of Rome remains conjectural.

## 2.6 Streets, objects and vegetation

| Piece | Size in m | Repeat or stretch | Anchor | L0/1/2 | Ink | Slots | Construction |
|---|---|---|---|---:|---|---|---|
| `paving.irregular` | 6 × 6 pattern | Continuous world mapping | C | 0/0/0 | S joints | PA | Generated seamless pattern |
| `paving.slab` | 0.80 × 0.50 × 0.10 | Staggered rows | L | 10/0/0 | D selected seams | PA | Clipped polygon |
| `kerb` | 1.00 × 0.18 × 0.32 | Follow street edge | L | 10/2/0 | B upper edge | ST | Section sweep |
| `footway` | 1.30 × 0.15 × 2.00 | Follow selected frontage | L | 8/2/0 | C outside | PA, ST | Offset strip |
| `stepping.stone` | 0.65 × 0.18 × 0.45 | Authored crossing | B | 20/6/0 | C top | ST | Rough bevelled extrusion |
| `retaining.wall` | 2.00 × variable × 0.40 | Follow terrace edge | L | 12/4/2 | B top | ST, BR | Terrain-aware sweep |
| `statue.standing` | 0.80 × 2.20 × 0.70 | Authored placement | B | 900/180/12 | A silhouette | ST, ME | Cleaned source model |
| `statue.equestrian` | 3.00 × 3.50 × 1.10 | Authored placement | B | 1800/320/24 | A silhouette | ME, ST | Cleaned source model |
| `fountain.basin` | 2.40 × 0.85 × 1.50 | Authored placement | B | 140/32/6 | C rim | ST, WA | Profile extrusion |
| `fountain.spout` | 0.35 × 0.40 × 0.30 | Attach to basin or wall | F | 80/12/0 | C silhouette | ST, ME | Model or profile |
| `tree.pine` | Ø8 × 14 | Scale 0.75–1.25 | P | 180/54/12 | C selected crown | FO, BA | Branch and crown generator |
| `tree.cypress` | Ø1.80 × 13 | Scale 0.75–1.25 | P | 90/30/8 | C silhouette | FO, BA | Irregular ring generator |
| `tree.broadleaf` | Ø6 × 8 | Scale 0.70–1.30 | P | 160/48/12 | C selected crown | FO, BA | Cluster generator |
| `shrub` | Ø1.40 × 1.20 | Scatter in gardens | P | 40/12/0 | D selected | FO | Crown generator |

Kerbs, raised footways, stepping stones and tree species require location-specific checks. The target illustration establishes an aesthetic. It cannot establish the archaeological layout.

## 2.7 Library files

Extend the existing folder.

```text
resources/js/timemap/city/
  house-kit.js
  street-scene.js
  ground-style.js
  wash-material.js
  ink-lines.js
  palette.js
  trees.js

  pieces/
    registry.js
    geometry.js
    roofs.js
    facades.js
    columns.js
    arcades.js
    monuments.js
    street.js
    props.js

  assembly/
    footprint.js
    frontage.js
    roof-layout.js
    placement.js
    recipes.js

  rendering/
    batches.js
    lod.js
    chunks.js
    statistics.js

resources/cities/
  library/
    pieces.json
    pieces.schema.json
    SOURCES.md
  profiles/
    roman-imperial.json
  rome/
    SOURCES.md
    phases/
    evidence/

public/map-cities/
  shared/
    pieces/
    materials/
  rome/
    reference.webp
    reference.json
    plan-src.geojson
    plan.json
    terrain.pmtiles
```

The shared library describes available pieces. A profile decides which pieces a city may use.

## 2.8 JSON format

Example library entry:

```json
{
  "schemaVersion": 1,
  "units": "m",
  "axes": {
    "up": "+Y",
    "forward": "+Z",
    "run": "+X"
  },
  "pieces": [
    {
      "id": "roof.imbrex.strip",
      "version": 1,
      "kind": "surface",
      "generator": "roofImbrexStrip",
      "size": [2.0, 0.14, 0.52],
      "anchor": {
        "type": "roofLowerLeft",
        "position": [0, 0, 0]
      },
      "repeat": {
        "axis": "u",
        "pitch": 0.5,
        "count": 4,
        "trim": "end",
        "maxStretch": 0.05
      },
      "slots": ["CL", "DK"],
      "ink": [
        {
          "edge": "leadingLip",
          "class": "D",
          "minPixels": 5
        }
      ],
      "lod": [
        {
          "level": 0,
          "maxTriangles": 64,
          "mode": "geometry"
        },
        {
          "level": 1,
          "maxTriangles": 0,
          "mode": "material"
        },
        {
          "level": 2,
          "maxTriangles": 0,
          "mode": "omit"
        }
      ],
      "clearance": [0, 0.14, 0],
      "source": {
        "method": "procedural",
        "record": "internal-roof-001"
      },
      "historical": {
        "status": "check",
        "notes": "Check profile and dimensions against excavated tiles."
      }
    }
  ]
}
```

Imported pieces use a `mesh` field instead of `generator`.

```json
{
  "id": "statue.standing.01",
  "kind": "object",
  "mesh": {
    "lod0": "pieces/statue-standing-01-l0.glb",
    "lod1": "pieces/statue-standing-01-l1.glb",
    "lod2": "pieces/statue-standing-01-l2.glb"
  },
  "source": {
    "method": "open-model",
    "record": "asset-0042"
  }
}
```

The second example shows only the fields that change. Validate completed entries against the same schema.

Each generator returns:

```js
{
  positions,
  normals,
  indices,
  surfaceUV,
  materialSlots,
  pigment,
  edges,
  sockets,
  bounds,
  groundContact,
  shadowFootprint
}
```

Sockets are named attachment points.

Examples:

- `window.shutter.left`
- `window.shutter.right`
- `balcony.bracket.left`
- `column.capital`
- `taberna.counter`
- `roof.ridge`
- `roof.eave`

This lets code replace a piece without rewriting its parent building.

---

# 3. The assembler

## 3.1 One continuous pipeline

```text
Reference picture
       ↓
Editable 2D town plan
       ↓
Dated streets and public spaces
       ↓
Terrain and building platforms
       ↓
Blocks and individual lots
       ↓
Building recipes
       ↓
Wall, roof and courtyard surfaces
       ↓
Repeating architectural pieces
       ↓
Batches, instances and ink
       ↓
MapLibre lesson map
```

Keep geographic decisions offline.

Let the browser assemble visible architectural detail from compact recipes and shared pieces.

## 3.2 Extend the current plan

Today's lot already contains most basic inputs.

```json
{
  "id": "rome-b17-l04",
  "polygon": [],
  "type": "insula",
  "floors": 4,
  "roof": "gable",
  "shops": true,
  "seed": 274192,
  "front": [12.4944, 41.8876],
  "shared": [1, 3]
}
```

Extend it without breaking existing plans.

```json
{
  "id": "rome-b17-l04",
  "version_id": "rome-b17-l04-v1",
  "block_id": "rome-b17",
  "profile": "roman-imperial",
  "type": "insula",
  "floors": 4,
  "floor_heights": [3.6, 3.2, 3.2, 3.0],
  "roof": "gable",
  "roof_pitch": 18,
  "shops": true,
  "seed": 274192,
  "frontage": [
    {
      "edge": 0,
      "from": 0,
      "to": 12.4,
      "street_id": "street-018",
      "role": "main",
      "shops": true
    }
  ],
  "neighbours": [
    {
      "edge": 1,
      "from": 0,
      "to": 8.3,
      "lot_id": "rome-b17-l05",
      "height": 9.6
    }
  ],
  "platform": {
    "mode": "level",
    "elevation_m": 28.4
  },
  "courts": [],
  "appearance": {
    "roof_set": "roman-clay",
    "wall_set": "cream",
    "timber_set": "warm"
  },
  "evidence_id": "generated-b17",
  "reconstruction_method": "generated"
}
```

The extended example omits unchanged polygon and entrance coordinates.

Keep geographic polygons in longitude and latitude. Use local metres during assembly.

## 3.3 City profile

A profile controls the architectural rules.

```json
{
  "id": "roman-imperial",
  "version": 1,
  "floorHeight": 3.2,
  "roof": {
    "types": ["gable", "hip", "lean", "terrace"],
    "surface": "roof.tegula.strip",
    "cover": "roof.imbrex.strip",
    "pitchDegrees": [15, 22],
    "overhang": [0.25, 0.45]
  },
  "facade": {
    "window": "window.small",
    "shutter": "shutter",
    "shop": "taberna.front",
    "bayWidth": [2.8, 3.8]
  },
  "variation": {
    "balcony": 0.18,
    "shutter": 0.45,
    "awning": 0.12,
    "rarePlaster": 0.07
  },
  "vegetation": [
    "tree.pine",
    "tree.cypress",
    "tree.broadleaf"
  ]
}
```

All probabilities are artistic starting values. They become district-specific after evidence review.

## 3.4 Assembly order

Every building follows the same sequence.

1. Validate footprint.
2. Resolve street-facing edges.
3. Resolve neighbouring buildings.
4. Determine platform and floor levels.
5. Allocate courtyard and open areas.
6. Construct wall surfaces.
7. Divide exposed facades into bays.
8. Reserve doors and major entrances.
9. Reserve balconies, shop openings and arcades.
10. Add remaining windows.
11. Generate roof polygons.
12. Place roof strips, eaves and ridges.
13. Add cornices and string courses.
14. Populate eligible sockets.
15. Generate intentional edges.
16. Calculate bounds and detail costs.
17. Emit batches and instances.

Reserve occupied space before placing decoration.

A balcony door must replace a window. An awning must avoid a balcony bracket. A shop entrance must remain accessible.

## 3.5 Deterministic variation

The current `seeded()` function can stay.

Change how seeds are assigned.

```js
const buildingSeed = hash32(
  citySeed,
  stableBuildingId
)

const roofSeed = hash32(buildingSeed, 'roof')

const facadeSeed = hash32(
  buildingSeed,
  'facade',
  stableEdgeId
)

const shutterSeed = hash32(
  facadeSeed,
  floor,
  bay,
  'shutter'
)
```

Define one deterministic hash algorithm and test equivalent Python and JavaScript outputs.

Important rules:

- Never derive seeds from array position.
- Never derive seeds from render chunks.
- Store stable IDs for generated lots.
- Give unrelated decisions separate seed streams.
- Preserve appearance through LOD changes.
- Preserve unchanged buildings through year changes.
- Change a seed deliberately when a replacement building is created.

Adding a flowerpot must never change the roof type.

### Three scales of variation

| Scale | Controls |
|---|---|
| District | Dominant materials, building heights, roof family, vegetation |
| Building | Plaster colour, age, shop layout, roof pitch |
| Piece | Shutter angle, tile tint, vessel grouping, minor wear |

Limit variation within each district. The target has a coherent palette and repeated proportions.

## 3.6 Building recipes

### A. Insula

Current implementation provides the starting point.

Proposed defaults:

- Three to five floors.
- Ground floor 3.4–3.8 m.
- Upper floors 2.9–3.3 m.
- Facade bays 2.8–3.8 m.
- Shop openings 2.0–3.0 m.
- Occasional timber balcony.
- One string course above ground floor.
- Larger lots may enclose a courtyard.

Assembly:

```text
lot
 ├─ level platform
 ├─ ground-floor bays
 │   ├─ residential entrance
 │   ├─ taberna
 │   └─ taberna
 ├─ string course
 ├─ upper-floor windows
 │   ├─ shutter
 │   └─ occasional balcony
 ├─ cornice or eave
 └─ tiled roof
```

Keep most facades quiet. Spend detail on the street-facing side.

Historical check — apartment heights, density, upper-storey construction and shop distribution. Check Ostia's insula excavations, the Severan Marble Plan and published studies of Roman housing.

### B. Domus

- One or two principal levels.
- Restrained street frontage.
- Entrance aligned with an internal open space where practical.
- Atrium on a suitable lot.
- Peristyle on a larger lot.
- Tiled roofs around real courtyard holes.
- Columns and planting around the walk.

Keep current `atrium()`, `peristyle()` and `ring()` behaviour as regression fixtures. Replace rectangular assumptions with footprint-aware wings.

Starting thresholds:

| Available footprint | Recipe |
|---|---|
| Narrower than 7.5 m | Compact house |
| At least 8.5 × 11 m | Single court candidate |
| At least 9 × 18 m | Atrium and rear court candidate |

Require adequate room around every opening. If the court fails, simplify the recipe.

Historical check — compare individual houses and phases in Rome, Ostia, Pompeii and Herculaneum. Avoid applying one textbook domus to every affluent neighbourhood.

### C. Shop

- One or two levels.
- One or two broad shop openings.
- Dark interior.
- Counter, table or shelves.
- Two to five small goods in a few visible shops.
- Optional linen awning.
- Small room above or behind.

At L1, replace goods with a painted counter and one warm highlight.

### D. Warehouse

- Large footprint.
- One or two storeys by default.
- Repeating storage bays.
- Wide doors.
- Sparse high windows.
- Service courtyard when space permits.
- Long repeated roof spans.

For deep buildings, divide the roof into parallel spans. Avoid one enormous pitched roof.

Historical check — use excavated horrea at Ostia and published plans of Rome's storage complexes.

### E. Temple

Requires an authored footprint and phase record.

Assembly:

1. Place platform.
2. Construct podium.
3. Generate front stairs.
4. Define cella.
5. Place column axes.
6. Assemble columns by order.
7. Add entablature.
8. Generate pediment.
9. Build ridge and tiled roof.
10. Attach reviewed sculptural detail.

```js
{
  type: 'temple',
  order: 'corinthian',
  frontColumns: 6,
  sideColumns: 10,
  columnDiameter: 0.9,
  columnHeight: 8.4,
  podiumHeight: 2.2,
  entranceEdge: 0
}
```

Example parameters only. Use measured values for identified temples.

### F. Basilica

- Authored overall footprint.
- Principal hall.
- Repeated side aisles.
- Interior or exterior column lines.
- Higher central volume.
- Clerestory opening rhythm.
- Separate lower roofs.
- Apse only where supported.

Avoid a generic church silhouette.

Historical check — verify each basilica's plan and state in the chosen year. Later examples must never become automatic templates for earlier Rome.

### G. Baths

Build as an authored compound.

- Entrance courts.
- Open exercise areas where supported.
- Large halls.
- Smaller service wings.
- Barrel vaults and domes where supported.
- Connected roof masses.
- Pools and enclosed gardens where supported.

Use a composition of reusable volumes.

```js
{
  type: 'baths',
  volumes: [
    { type: 'hall', roof: 'vault.barrel' },
    { type: 'court', roof: 'open' },
    { type: 'wing', roof: 'gable' }
  ]
}
```

Historical check — individual dates matter greatly. Verify the construction phase of every bath complex around AD 210 through excavation reports and published chronologies.

### H. Portico

A path-based recipe.

Inputs:

- Centreline or reference edge.
- Width.
- Column spacing.
- Column order.
- Roof type.
- End treatment.
- Ground elevations.

Process:

1. Divide the path into bays.
2. Balance spacing across each straight run.
3. Share corner supports.
4. Place columns.
5. Add beams or arches.
6. Build roof strips.
7. Paint shade beneath.
8. Add access steps where required.

Curved porticoes use tangent-aligned modules.

The same placement logic also supports the Colosseum's curved arcade.

## 3.7 Odd lots and difficult ground

### Irregular footprints

Today's rectangular roof frame is a major defect on irregular plots.

Replace it with:

1. Clean polygon.
2. Remove insignificant vertices.
3. Identify principal frontage.
4. Split complex footprints into buildable wings.
5. Fit roof planes to the actual polygon.
6. Clip overhangs against neighbours.
7. Generate valleys where wings meet.

Use a validated straight-skeleton implementation offline where suitable. Keep a simpler fallback using clipped gables and lean-to wings.

If both fail, emit a flat roof with parapet and flag the lot.

Never leave an intersecting roof.

### Corners

A corner building can have two active facades.

- Choose primary entrance street.
- Continue ground-floor treatment around the corner.
- Share the corner pier.
- Keep a minimum corner clearance of 0.45 m.
- Reserve a hipped roof when appropriate.
- Prevent crossing awnings and balconies.

### Party walls

Current code builds entire shared walls without ink. Replace this with interval-aware adjacency.

For each shared section:

```text
Neighbour height = 9.6 m
Our height       = 12.8 m

Visible party wall = 3.2 m
Hidden party wall  = 9.6 m
```

Rules:

- Remove fully hidden faces.
- Keep exposed upper sections.
- Handle partial-length neighbours.
- Remove internal eaves.
- Remove shared-wall ink.
- Preserve closing geometry when adjacent chunks have different LODs.

### Slopes

Current sampling at the entrance and 1.5 m skirt is useful for gentle ground.

Extend it.

| Height difference across footprint | Treatment |
|---|---|
| Under 0.30 m | Level entrance platform |
| 0.30–1.20 m | Level platform and fitted skirt |
| 1.20–3.00 m | Stepped platform, stairs or retaining wall |
| Above 3.00 m | Split footprint or require authored terrace |

These are engineering thresholds.

Sample terrain at every footprint vertex and entrance. Verify the visible ground around the building.

### Small and unusable lots

If a usable frontage falls below 2.4 m:

1. Try merging with a neighbour.
2. Try a service entrance or passage.
3. Leave a yard.
4. Mark unresolved lots for review.

Avoid miniature full-size temples, houses and shop fronts.

## 3.8 Assembler pseudocode

```js
function buildHouse(lot, ground, shade, profile, lod) {
  const shape = resolveFootprint(lot)
  const platform = resolvePlatform(shape, ground)
  const recipe = selectRecipe(lot, profile)

  const building = createAssembly(lot.id)

  recipe.layout(building, shape, platform)

  for (const wall of building.exposedWalls) {
    const bays = divideFrontage(wall, profile)

    reserveEntrances(bays, lot)
    reserveShops(bays, lot)
    reserveBalconies(bays, lot)
    placeWindows(bays, lot)

    emitWallAndOpenings(wall, bays, lod)
    attachFacadePieces(wall, bays, lod)
  }

  for (const roof of solveRoof(building)) {
    emitRoofSurface(roof)
    attachEaves(roof, lod)
    attachTileStrips(roof, lod)
    attachRidgeCaps(roof, lod)
  }

  removeHiddenFaces(building)
  deduplicateEdges(building)

  return building.finish()
}
```

Keep a testable, deterministic function. No MapLibre calls inside the architectural kit.

---

# 4. Rendering and performance

## 4.1 Keep one MapLibre custom layer

The city remains part of the lesson map.

```text
MapLibre terrain and land
MapLibre streets and gardens
MapLibre paving and painted shadows
MapLibre flat town plan
three.js opaque architecture
three.js instanced pieces
three.js selected ink
Lesson labels and controls
Subtle paper treatment
```

Keep the existing shared WebGL context.

Avoid full-screen post-processing in the first release. Its memory and rendering costs would compete directly with city detail.

## 4.2 Three rendering strategies

| Content | Rendering method |
|---|---|
| Unique walls, roofs, platforms and irregular geometry | Merged indexed geometry per visible chunk |
| Repeated columns, tile strips, windows and props | Instanced geometry grouped by piece and LOD |
| Ink segments | Instanced line quads using the existing renderer |

A building never owns a separate three.js scene graph.

A tile never owns a separate draw call.

## 4.3 Batching

The current `street-scene.js` merges everything into one geometry and disables culling.

That works for a small test. It will waste work for a whole city.

Divide the town into approximately 128 × 128 m chunks.

Each chunk stores:

```js
{
  id,
  bounds,
  elevationRange,
  buildingIds,
  parentMass,
  surfaceBuffers,
  instanceRanges,
  edgeRanges,
  memoryBytes
}
```

Rules:

- One building has one owning chunk.
- Include its full bounds in culling.
- Large monuments have independent ownership.
- Merge visible low-detail chunks into larger regional batches where beneficial.
- Collect nearby repeated pieces into shared instance pools.
- Rebuild pool contents only when visibility or LOD changes materially.
- Keep opaque materials in a small shared set.
- Use indexed geometry and packed attributes.

### Proposed draw-call budgets

Additional three.js city calls at the main street camera.

| Category | Standard target |
|---|---:|
| Visible building surfaces | 6 |
| Distant district masses | 2 |
| Roof detail | 3 |
| Facade detail | 4 |
| Columns and arcades | 2 |
| Trees | 3 |
| Props | 2 |
| Ink | 3 |
| Colosseum | 5 |
| **Total** | **30** |

These are acceptance targets. Measure actual WebGL submissions, including extra passes generated by materials.

Report additional MapLibre ground calls separately and include them in frame-time tests.

## 4.4 LOD and distance

Distance thresholds are starting points. Projected screen size makes the final decision.

| Level | Approximate distance | Content |
|---|---:|---|
| L0+ | 0–35 m | Physical leading tiles, shutters, timber rails, shop goods, paving joints |
| L0 | 35–80 m | Roof lips, openings, lintels, balconies, cornices |
| L1 | 80–220 m | Simplified buildings, painted tile patterns, window panels |
| L2 | 220–600 m | Roof masses, main silhouettes, pale walls |
| District | 600–1,500 m | Grouped roofs, land washes, landmark silhouettes |
| Beyond | Over 1,500 m | Map, terrain and atmosphere |

### Minimum projected sizes

| Detail | Enable when |
|---|---:|
| Individual curved tile | At least 5 px wide |
| Tile course pattern | At least 2.5 px between courses |
| Window reveal | At least 8 px across opening |
| Shutter slats | At least 12 px across shutter |
| Balcony bracing | At least 20 px across balcony |
| Pottery | At least 6 px high |
| Column capital | At least 12 px across |
| Fine paving lines | At least 4 px between joints |

Use 15–20% hysteresis.

For example, enable tile geometry above 5 px and remove below 4 px.

Switch from a physical strip to the matching painted pattern. Maintain the same spacing and colour.

### Map zoom behaviour

Preserve the current 2D-to-3D transition.

| Zoom | Appearance |
|---|---|
| Below 12 | Normal lesson map |
| 12–13.5 | City footprint and streets |
| 13.5–14.2 | Illustrated 2D plan |
| 14.2–15.9 | Buildings rise from their plan |
| 16–18 | Roofs, courtyards, greenery, structural facades |
| 18–20.5 | Architectural detail |
| 20.5–21.5 | Close illustration view, if camera and terrain tests pass |

The current `lesson-map.js` look test stops at 18.5. Raise the test limit progressively.

Avoid exaggerating the building height to compensate for a distant camera.

### Fix the rising animation

Current implementation scales the entire street group vertically.

That also scales ground-elevation differences and can move buildings away from the terrain.

Give each vertex a local base elevation.

```glsl
p.y = baseY + (p.y - baseY) * rise;
```

Apply the identical transformation to ink endpoints, instances and architecture.

Keep building foundations fixed to their individual platforms.

Bring small props in after the building has reached most of its height.

## 4.5 Stable ink

The existing ink renderer already uses instanced screen-space quads and distance-based depth bias.

Keep that architecture.

### Improve edge quality

1. Store edges once in piece-local coordinates.
2. Transform them using the same placement matrix as the piece.
3. Collect visible edges into shared class buffers.
4. Remove duplicate adjoining edges.
5. Apply near-plane clipping before screen expansion.
6. Expand the quad slightly beyond the stroke.
7. Calculate smooth pixel coverage in the fragment shader.
8. Fade using projected size and distance.
9. Depth-test against opaque architecture.
10. Disable depth writes for ink.

For the first implementation, transform edge endpoints into chunk coordinates when assembling instances. This reuses the current `buildInkGeometry()` and avoids complicated nested instancing.

For dense repeats, put fine marks in the material pattern.

### Coverage

The existing shader produces hard-edged quads.

Use a signed distance to the centre line.

```glsl
float distancePx = abs(vAcrossPx);
float aa = max(fwidth(distancePx), 0.75);

float coverage = 1.0 - smoothstep(
  halfWidth - aa,
  halfWidth + aa,
  distancePx
);

float alpha = coverage * opacity * fade;
```

Handle line caps with the same coverage logic.

Keep a minimum raster width while reducing opacity for subpixel lines.

### Prevent shimmer

- No animated screen noise.
- No per-frame random edge perturbation.
- No automatic edges on triangulation.
- No physical strokes for distant tile seams.
- Use mipmapped material patterns.
- Fade small detail before it becomes subpixel.
- Keep ink depth bias as small as possible.
- Clamp bias to prevent rear edges showing through roofs.
- Use the actual drawing-buffer to CSS-pixel ratio.
- Avoid multiplying device pixel ratio twice.

The current ink material is transparent and double-sided. Verify actual submissions and use a single-pass configuration where supported.

### Where ink belongs

| Surface | Draw |
|---|---|
| Roof | Eave, ridge, hip, visible tile lips |
| Plaster | Exposed building corners, selected cracks |
| Window | Recess edge, lintel and sill |
| Balcony | Rail, supports and diagonals |
| Column | Silhouette, base and capital |
| Arcade | Inner opening and major horizontal lines |
| Tree | Broken outer crown and trunk |
| Paving | Sparse joints with varied opacity |

Never outline every polygon.

## 4.6 Building the watercolour look

The existing shader has a useful base:

- Three soft light steps.
- World-space drift.
- Shadow tint.
- Pigment pooling.
- Distance fade.

Keep all five.

Add controlled texture at four scales.

| Scale | Implementation |
|---|---|
| Neighbourhood | Existing drift over 20–100 m |
| Building | Palette variation, plaster marks, eave and foot pooling |
| Material | Repeating clay, stone, timber and foliage marks |
| Paper | Subtle screen-fixed grain over the lesson map |

### Shared material atlas

Generate one 1024 × 1024 RGBA atlas initially.

Suggested channels:

| Channel | Meaning |
|---|---|
| R | Pigment variation |
| G | Fine ink coverage |
| B | Material highlight |
| A | Local wear or pooling |

Build seamless panels for:

- Roman roof courses.
- Pantile courses.
- Irregular paving.
- Timber grain.
- Plaster.
- Foliage marks.
- Sparse diagonal hatching.

Give each panel padded borders and correct mipmaps.

Store pigment information independently from colour. This permits the same roof pattern to use different clay palettes.

### Roof shader correction

Current code calculates roof courses using world height.

```glsl
fract(vWorld.y / 0.42)
```

This changes spacing with roof pitch. It also lacks curved covers and longitudinal lines.

Replace with:

```glsl
vec2 tileUV = vec2(
  roofU / tileWidth,
  roofV / courseLength
);

float footprint = max(
  fwidth(tileUV.x),
  fwidth(tileUV.y)
);

float detail = 1.0 - smoothstep(
  0.25,
  0.55,
  footprint
);
```

Sample a seamless pattern using continuous roof coordinates and correct gradients.

Only apply this to surfaces marked as roofs.

Fix the course origin at the eave so it never slides on slopes.

### Paint treatment

Proposed starting values:

- Plaster drift ±4%.
- Roof variation ±6%.
- Foot pooling 4–9%.
- Eave pooling 8–15%.
- Paper grain 1–3%.
- Hatching restricted to deep recesses and underside shade.
- Material weathering sparse and seeded.

Use pale highlights on the upper side of curved tiles.

Use a single dark stroke beneath the overlapping lip.

That small contrast creates much of the illustrated effect.

## 4.7 Painted shadows

Keep the fixed sun already defined in `palette.js`.

```json
{
  "azimuth": 315,
  "altitude": 50
}
```

Move this to one shared settings file.

The sun is an illustration convention.

### Offline shadows

Keep the current footprint sweep and union system.

Improve it with:

- Actual building heights from the final recipe.
- Separate roof and wall height where useful.
- Tree crown shadows.
- Overhang shade.
- Portico and arcade shade.
- Terrain-aware projection on steeper ground.
- More than one wall sample for long facades.

For a flat surface:

```text
shadow length = building height / tan(50°)
```

Recalculate shadows when roofs, floors or platforms change.

### Ground treatment

Use MapLibre fills for broad shadows.

Start with:

- Cool muted grey-violet.
- Opacity 18–25%.
- Soft outer wash.
- Slightly stronger wall contact.

The target's right-hand street shadow is a decisive compositional shape. Keep it broad and legible.

No real-time shadow maps for ordinary houses.

## 4.8 Map depth and terrain

The current street path already avoids clearing depth after the terrain correction under the Colosseum. Preserve that improvement.

Required rules:

- One terrain surface for the map and buildings.
- Exaggeration returns to 1 before city detail appears.
- Store a consistent elevation origin per chunk.
- Sample the same terrain used by the map.
- Fit entrances and foundations to that surface.
- Never clear depth between city buildings and their landmark.
- Reset three.js renderer state around custom-layer rendering.
- Restore all GL state changed directly.
- Verify hill occlusion in motion.

Current code still includes depth-clearing fallbacks in other rendering branches. Remove those from the city path after the relevant terrain tests.

Test layer insertion below lesson symbols. Keep terrain shading intact.

If insertion breaks draping, retain the working layer position and place essential lesson markers in a separate UI overlay.

## 4.9 Atmosphere and distant city

The current scene exposes open terrain beyond the test neighbourhood.

Build three concentric visual zones.

| Zone | Content |
|---|---|
| 0–250 m | Full architectural kit |
| 250–700 m | Simplified roof-and-wall masses |
| 700–1,500 m | Low-contrast grouped silhouettes and painted districts |

Maintain continuous ground material across zone boundaries.

Replace the visible test-paper footprint with a terrain-aware wash based on the actual district boundary and feathered distance.

At the close camera, test a pale sky and distant hill treatment through the map's supported sky or background path. Keep it consistent with the map projection.

Never place a static target illustration behind the geometry.

## 4.10 Memory and download budgets

These are proposed gates. They require measurements.

### GPU budget added by city

| Allocation | Minimal | Standard | High |
|---|---:|---:|---:|
| Building surfaces | 2 MiB | 7 MiB | 20 MiB |
| Instances and piece geometry | 1 MiB | 4 MiB | 12 MiB |
| Ink | 1 MiB | 3 MiB | 8 MiB |
| Material patterns | 1 MiB | 6 MiB | 12 MiB |
| Landmark | 2 MiB | 3 MiB | 8 MiB |
| Temporary upload reserve | 1 MiB | 1 MiB | 4 MiB |
| **Total** | **8 MiB** | **24 MiB** | **64 MiB** |

A 1024² RGBA8 texture with mipmaps uses about 5.33 MiB. Minimal mode needs a smaller atlas or fewer patterns.

Track GPU allocations explicitly. Include temporary replacement buffers and mipmaps.

### Geometry and submission gates

| Metric | Minimal | Standard | High |
|---|---:|---:|---:|
| Visible submitted triangles, including ink | 60k | 180k | 400k |
| Added three.js draw calls | 14 | 30 | 50 |
| Detailed buildings visible | 8–15 | 25–45 | 50–90 |
| Active workers | 1 | 2 | 2–4 |
| Main-thread upload budget per frame | 1 MiB | 2 MiB | 4 MiB |

Count submitted triangles, including discarded variants.

Current `trees.js` packs three crown variants into one geometry and hides unwanted variants in the shader. Its statistics count one variant per instance. Measure all submitted geometry. Change to separately batched variants if the benchmark favours it.

### Network budgets

Compressed transfer targets:

| Product | Target |
|---|---:|
| City manifest and main roads | 40 KB |
| Initial district recipes | 100 KB |
| Shared procedural kit, incremental code | 100 KB |
| Initial material patterns | 150 KB |
| Landmark first LOD | 150 KB |
| Terrain needed for first view | 250 KB |
| **Initial useful view** | **790 KB** |
| Additional detail for destination | Under 1.5 MB |
| Whole district, progressive | Under 4 MB |

The current Rome `plan.json` is approximately 227 KB on disk. The reference picture is approximately 1.6 MB.

Never fetch `reference.webp` during a normal lesson.

Keep it behind `?ref=1`.

### Loading targets

Test at 10 Mbps and 80 ms latency with a cold cache.

| Event | Target after click |
|---|---:|
| Painted footprint | 0.3 s |
| Landmark and district mass | 1.0 s |
| Useful street | 1.5 s |
| Close architectural detail | 3.0 s |
| End of flight | 7.0 s |

Start prefetching at the lesson-map click.

The existing seven-second flight provides time to prepare the destination.

## 4.11 Streaming and disposal

Extend `plan.json` into a manifest when a single district exceeds budget.

```json
{
  "schemaVersion": 3,
  "city": "rome",
  "era": "ad210",
  "profile": "roman-imperial",
  "origin": [12.4923, 41.8902],
  "chunks": [
    {
      "id": "17-04",
      "bounds": [0, 0, 128, 128],
      "url": "chunks/17-04.json",
      "parent": "district-01",
      "bytes": 38120
    }
  ]
}
```

Retain support for existing inline `lots` plans.

Scheduler requirements:

- Prioritise camera destination.
- Cancel stale fetches.
- Drop stale worker results after year or city changes.
- Maintain a byte-bounded cache.
- Keep parent geometry until children are ready.
- Dispose unused resources.
- Reference-count shared materials and geometry.
- Recover from context loss.
- Avoid replacing every chunk during small camera movements.

Benchmark compact JSON against binary recipes before introducing a second delivery format.

## 4.12 Weak-hardware tests

Use three actual devices where possible.

1. Entry-level school Chromebook with integrated graphics and 4 GB RAM.
2. Ordinary Windows education laptop with integrated graphics.
3. Existing Apple M3 Pro as development reference.

Measure at 1366 × 768 and 1600 × 900.

| Test | Pass condition |
|---|---|
| 30-second street pan | Median frame time ≤33 ms |
| Sustained movement | 95th percentile ≤50 ms |
| Flight | No repeated stalls over 100 ms |
| Stationary view | No continuous geometry reconstruction |
| Ten entries and exits | Memory returns near initial level |
| Twenty-minute lesson | No progressive memory growth |
| Rapid zoom reversal | No missing buildings or stale detail |
| Missing chunk | Parent representation stays visible |
| Network interruption | Existing scene remains usable |
| WebGL context loss | Map recovers or enters controlled fallback |

Record CPU submission time, GPU time when available, JS heap, transferred bytes, active buffers, draw calls and triangle counts.

All automated browser testing runs silent.

A throttled M3 Pro is useful for debugging. Classroom performance remains unproven until real low-end hardware passes.

---

# 5. How the pieces get made

## 5.1 Acquisition policy

Use this order for every new piece.

1. Search for a suitable free and openly reusable model.
2. Check exact asset terms and provenance.
3. Compare cleanup effort with procedural construction.
4. Use procedural geometry for repeatable measured components.
5. Reserve Tripo3D for exceptional sculptural pieces.

No outside model receives automatic approval.

Record licence, price, triangle count and usage permissions as **check** until inspected.

Candidate catalogues:

- [Kenney](https://kenney.nl/assets)
- [Quaternius](https://quaternius.com/)
- [Poly Haven](https://polyhaven.com/models)
- [Sketchfab](https://sketchfab.com/), filtered for suitable CC0 or CC BY candidates
- Public museum collections offering downloadable models, with terms checked individually.

## 5.2 Production table

Route codes:

- **P** — Procedural construction.
- **O** — Search open assets first.
- **H** — Tripo3D candidate after other routes fail.
- **M** — Generated material pattern.

| Piece | Route | Why | Preparation |
|---|---|---|---|
| Pantile course | P + M | Exact repeat and continuous joints | Draw section, extrude, bake matching pattern |
| Tegula strip | P + M | Flat units and flanges need controlled dimensions | Generate folded section, repeat, trim |
| Imbrex strip | P + M | Curved covers share one profile | Extrude arc, instance, bake matching marks |
| Ridge and hip caps | P | Follows measured roof lines | Sweep profile and cut ends |
| Eaves | P | Must fit every roof | Generate fascia and visible tile lips |
| Antefix | O → P → H | Decorative profile may justify a model | Simplify to silhouette, retain frontal relief |
| Walls and gables | P | Unique footprint | Triangulate and colour by slot |
| Tuscan and Doric columns | P | Simple repeatable profiles | Lathe shaft, base and capital |
| Ionic columns | O → P | Volutes benefit from a reusable profile | Separate capital from shaft |
| Corinthian and Composite columns | O → P → H | Leaf structures need controlled detail | Simplify leaf groups, bake distant marks |
| Piers | P | Exact bay fit | Extrude profile |
| Round and segmental arches | P | Span and curvature must adapt | Generate ring and reveals |
| Arcades | P | Repeat on straight and curved paths | Compose piers, arches and cornices |
| Taberna fronts | P | Openings modify facade | Cut wall, add reveal and lintel |
| Shop counters, tables and shelves | O → P | Simple reusable objects | Remove unnecessary underside detail |
| Amphorae and bowls | O → P | Lathed profile is cheap | Normalize vessel sizes and rim edges |
| Balconies and brackets | P | Must fit width and door | Build beam assembly |
| Shutters | P | Hinges and states need control | Panel, battens, pivot |
| Doors | O → P | Reusable panel designs | Normalize opening dimensions and anchors |
| Windows, sills and lintels | P | Exact opening alignment | Generate frame and recess |
| Cornices and string courses | P | Continuous architectural profiles | Sweep along exposed walls |
| Entablatures and pediments | P | Building-specific span | Generate profile and triangular front |
| Awnings | P | Controlled sag and width | Generate cloth mesh and poles |
| Stairs and plinths | P | Ground elevation determines shape | Generate steps and supporting sides |
| Vaults and domes | P | Radius and span must adapt | Sweep or lathe profiles |
| Paving | P + M | Large areas need cheap detail | Generate irregular stone field and seams |
| Kerbs and footways | P | Must follow actual street | Sweep and split at corners |
| Stepping stones | P | Simple irregular shape | Generate bevelled polygon |
| Retaining walls | P | Terrain-dependent | Vertical extrusion from sampled ground |
| Standing statues | O → H | Sculptural silhouette matters | Retopology, decimation, selected contours |
| Equestrian statues | O → H | Complex animal and rider | Clean legs, contact points and silhouette |
| Fountain basins | O → P | Standard architectural forms | Extract profile or rebuild |
| Fountain spouts | O → P → H | Small sculptural detail | Simplify to readable silhouette |
| Umbrella pines | O → P | Open assets supply shape references | Replace foliage cards with clustered geometry |
| Cypresses | O → P | Simple silhouette | Generate irregular tapered crown |
| Broadleaf trees and shrubs | O → P | Reusable crown shapes | Cluster solid foliage, remove alpha cards |

For ordinary measured architectural pieces, a good procedural generator usually offers the strongest reuse. Source-model searches should be short and recorded.

## 5.3 Standard import process

Create:

```text
scripts/city/import_piece.py
scripts/city/validate_piece.py
resources/cities/library/sources.json
```

Import through Blender in a repeatable offline process.

### Step 1 — Record source

```json
{
  "id": "asset-0042",
  "title": "Standing figure",
  "author": "check",
  "source_url": "check",
  "download_date": "check",
  "licence": "check",
  "licence_url": "check",
  "commercial_use": "check",
  "modification": "check",
  "redistribution": "check",
  "attribution": "check",
  "original_triangles": "check",
  "checksum": "check",
  "status": "blocked"
}
```

Reject pieces whose rights cannot be established.

Generate the lesson credits from approved records.

### Step 2 — Clean geometry

- Remove lights and cameras.
- Remove invisible interiors.
- Remove duplicate faces.
- Merge coincident vertices.
- Repair normals.
- Remove floating fragments.
- Apply transforms.
- Correct axis orientation.
- Keep useful silhouette detail.

### Step 3 — Reduce geometry

Produce three LODs.

Preserve:

- Outer silhouette.
- Contact points.
- Attachment sockets.
- Architectural proportions.
- Important negative spaces.

Review manually after automatic decimation.

### Step 4 — Normalize

- Convert to metres.
- Set required anchor.
- Align forward direction.
- Store bounds.
- Store attachment sockets.
- Test against neighbouring pieces.

### Step 5 — Recolour

Strip original photographic textures.

Replace material groups with History Lines slots.

A statue should share the same stone or metal lighting response as the rest of the city.

Bake subtle pigment masks only where they materially improve the result.

### Step 6 — Generate ink

Author contour groups.

Remove automatic mesh triangulation lines.

Keep only meaningful lines at each distance.

### Step 7 — Export and validate

Export geometry as GLB or the shared procedural format.

Check:

- Triangle budget.
- Bounds.
- Anchor.
- Missing material slots.
- Degenerate triangles.
- Excessive material count.
- Missing source record.
- Performance at every LOD.

## 5.4 Tripo3D hero list

Maximum eight candidates. Start with **zero required purchases**.

Use it only after finding a need that open assets and procedural construction cannot meet.

| Priority | Candidate | Input picture must show |
|---:|---|---|
| 1 | Corinthian capital master | Isolated capital, clear leaf tiers, volutes, side depth and underside |
| 2 | Imperial standing statue | Full figure, feet, clothing folds, arm position and clear silhouette |
| 3 | Equestrian monument | Entire horse and rider, legs, saddle and plinth contact |
| 4 | Colossal standing figure | Reviewed reconstruction, silhouette, attributes and proportions |
| 5 | Pediment sculpture group | Frontal arrangement, figures separated clearly, shallow depth |
| 6 | Fountain mask | Front and three-quarter views, clear mouth and mounting surface |
| 7 | Decorative antefix | Frontal relief, side thickness and flat mounting base |
| 8 | Exceptional ornamental relief | Straight-on carved panel with visible depth and boundary |

Each input picture must have cleared rights.

Historical check — subject, pose, material, location and date must be reviewed before a named monument appears in Rome.

Never send a complete street, ordinary roof, whole Colosseum, generic house or entire temple through Tripo3D.

The repeated architectural logic is more valuable than a unique generated mesh.

---

# 6. Tracing the real streets of Rome

## 6.1 What we have today

`public/map-cities/rome/reference.json` records a joined Lanciani reference built from sheets:

```text
22  23
29  30
35  36
```

The existing georeference records:

| Measurement | Recorded value |
|---|---:|
| Control points | 11 |
| Affine RMS | 3.2 m |
| Leave-one-out RMS | 4.3 m |
| Colosseum residual | 6.5 m |
| Colosseum leave-one-out error | 7.2 m |

These are existing metadata values.

The present `plan-src.geojson` identifies the main street as a contemporary Via Claudia stand-in. Side streets, houses, lots and trees are invented.

The current scene is a look test.

## 6.2 Read Lanciani correctly

The source distinguishes historical periods through different inks.

[Mapping Rome's Lanciani project](https://mappingrome.com/nfur/) describes a finer separation than the [David Rumsey collection entry](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~308649~90078199%3ATitle--Forma-Urbis-Romae-).

Use the following working interpretation, checked against each original sheet and its legend.

| Ink | Working interpretation | AD 210 treatment |
|---|---|---|
| Maroon | Royal and Republican phases | Check survival into AD 210 |
| Black | Imperial and late antique phases | Check individual dates |
| Red | Medieval and early modern phases | Exclude unless independent earlier evidence exists |
| Blue | Contemporary city when Lanciani published | Registration and comparison only |
| Unclear or mixed | Overprint, fading, annotation, ambiguity | Manual review |

Black ink alone cannot prove a building stood in AD 210.

A modern route may preserve an ancient alignment. It requires separate evidence.

## 6.3 Source files

Add:

```text
resources/cities/rome/
  SOURCES.md

  evidence/
    sheets.json
    control-points.geojson
    sheet-transforms.json
    candidate-lines.geojson
    reviewed-lines.geojson
    street-evidence.geojson
    unresolved.geojson
    accuracy.json

  phases/
    colosseum.json
    via-claudia-corridor.json
    ludus-magnus.json
    temple-venus-roma.json
```

Keep working evidence separate from the small public lesson download.

## 6.4 Step-by-step tracing

### Step 1 — Freeze the reference

- Preserve the original joined image.
- Record its checksum and dimensions.
- Record original sheet locations.
- Record scan sources, revisions and credits.
- Check original rights and derivative-use terms.
- Check any modern control data separately.

Retain the current overlay for visual comparison.

### Step 2 — Obtain the individual source sheets

Use the original scans where terms permit.

Example starting sources:

- [Lanciani Tavola 29 on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rodolfo_Lanciani_-_Forma_Urbis_Romae_-_Tavola_29.jpg)
- [David Rumsey sheet 30](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~308690~90078589%3ASheet-30--Forma-Urbis-Romae-)

Check corresponding records for remaining sheets.

The compressed joined WebP is convenient for editing. Original scans are preferable for ambiguous ink and tight street geometry.

### Step 3 — Establish a metric working grid

Use ETRS89 / UTM zone 33N as the proposed working projection for Rome.

Record the exact coordinate transform.

Export final plan geometry back to WGS84 longitude and latitude.

Keep the map's existing local-metre rendering convention.

### Step 4 — Improve registration

For each sheet:

1. Identify surviving fixed control points.
2. Prefer identifiable corners and structural axes.
3. Seek at least six well-distributed controls where possible.
4. Reserve independent check points.
5. Fit a similarity transform first.
6. Fit affine when justified.
7. Compare residuals.
8. Record seam mismatches between sheets.
9. Apply local correction only where validation improves.
10. Preserve every transformation.

A late monument may be useful for registering the historical scan. Its appearance on the AD 210 map remains a separate decision.

### Step 5 — Separate ink layers

Create `scripts/city/trace_lanciani.py`.

Process:

1. Estimate paper colour locally.
2. Convert colour samples to Lab.
3. Mark representative patches manually for each ink.
4. Build per-sheet colour distributions.
5. Produce probability masks.
6. Preserve an uncertainty mask.
7. Identify crossed strokes and overprints.
8. Export inspection overlays.

Suggested outputs:

```text
sheet-29-black.png
sheet-29-maroon.png
sheet-29-red.png
sheet-29-blue.png
sheet-29-uncertain.png
```

Never erase the underlying scan.

Never classify deeply faded brown ink automatically as ancient.

### Step 6 — Extract candidate geometry

- Remove likely text and isolated annotation marks from the candidate mask.
- Preserve a mask showing what was removed.
- Thin connected linework.
- Fit short segments.
- Join near-collinear candidates cautiously.
- Assign stable IDs.
- Retain original image coordinates.
- Record colour classification confidence.

Example candidate:

```json
{
  "candidate_id": "L29-01847",
  "sheet": 29,
  "ink": "black",
  "ink_probability": 0.91,
  "interpretation": "unknown",
  "review": "pending"
}
```

A candidate line might be a wall, a street edge, a reconstruction, an annotation or a drain.

Keep these categories separate.

### Step 7 — Identify streets

Look for:

- Two coherent parallel boundaries.
- Repeated building fronts.
- Junctions with other streets.
- Documented paving.
- Entrances facing the route.
- Continuity through adjacent sheets.
- Archaeological confirmation.

For supported pairs of edges:

1. Trace both boundaries.
2. Sample width approximately every 5 m.
3. Derive a centreline.
4. Preserve width changes.
5. Mark individual narrow points.
6. Record missing sections separately.
7. Compare with terrain.

A single wall does not establish a street.

If only one edge is known, store the opposite edge as interpreted.

### Step 8 — Date every accepted feature

Use a source hierarchy.

| Source | Check |
|---|---|
| Lanciani | Drawn geometry, period colour, original annotation |
| [Stanford Digital Forma Urbis Romae Project](https://formaurbis.stanford.edu/) | Relevant Marble Plan fragments, placement confidence and published readings |
| Archaeological excavation reports | Street surfaces, walls, repairs and dating |
| *Lexicon Topographicum Urbis Romae* | Identification and phase bibliography |
| *Atlante di Roma antica* | Topographic comparison and reconstruction arguments |
| Parco archeologico del Colosseo | Monument-specific excavation and reconstruction records |
| Sovrintendenza Capitolina and archaeological GIS records | Surviving remains and spatial checks |
| Modern mapping | Registration and surviving monument positions |

Check reproduction and machine-processing terms before downloading or tracing third-party reconstructions.

### Step 9 — Store evidence at feature level

Example record:

```json
{
  "feature_id": "rome-road-018",
  "version_id": "rome-road-018-v1",
  "kind": "street",
  "width_m": 5.8,
  "width_method": "interpreted",
  "valid_from": null,
  "valid_to": null,
  "date_uncertainty": "pending",
  "source_refs": [
    "lanciani-29"
  ],
  "candidate_refs": [
    "L29-01847",
    "L29-01852"
  ],
  "identity_confidence": "medium",
  "footprint_confidence": "medium",
  "date_confidence": "unknown",
  "appearance_confidence": "low",
  "position_accuracy_m": 5.0,
  "reconstruction_method": "interpreted",
  "review_status": "pending"
}
```

Example only. The coordinates and width must come from actual tracing.

Unknown dates do not automatically include a feature in AD 210.

### Step 10 — Derive classroom confidence

| Grade | Meaning |
|---|---|
| A | Strong spatial evidence and reviewed period evidence |
| B | Supported location with some reconstructed geometry |
| C | Plausible interpretation with significant uncertainty |
| D | Generated neighbourhood detail |

The overall grade must reflect critical uncertainties.

A generated building remains generated even when it stands on an attested street.

Provide an optional evidence overlay:

- Solid line for attested.
- Dashed line for interpreted.
- Light dotted line for generated.
- Grey unresolved layer for editors.

### Step 11 — Rebuild the street graph

Before generating buildings:

- Snap endpoints within the local error tolerance.
- Resolve real intersections.
- Preserve crossings at different heights where supported.
- Remove duplicate sections.
- Validate continuity across sheets.
- Prevent accidental connections through monuments.
- Resolve squares before cutting lots.
- Build a single graph across the district.

Use confidence and source quality when resolving conflicts. Never average conflicting lines automatically.

### Step 12 — Generate town blocks

Use the existing `build_plan.py` flow:

```text
street centreline
→ street polygon
→ squares and exclusions
→ remaining buildable land
→ blocks
→ frontage lots
→ courtyards
→ building recipes
→ shadows and trees
```

Extend it with authored footprints and district profiles.

Run:

```bash
python3 scripts/city/build_plan.py rome
```

Inspect the generated `/tmp/rome-plan.png`.

Compare the resulting plan with the source overlay at:

```text
?lookTest=street&ref=1
```

### Step 13 — Pilot before scaling

Select three 150 × 150 m areas:

1. Monumental and well documented.
2. Dense ordinary housing.
3. Ambiguous or poorly preserved.

Measure:

- Candidate-line precision.
- Candidate-line recall.
- Wrong-period acceptance.
- False street connections.
- Missing street sections.
- Registration error.
- Reviewer minutes per accepted feature.
- Cost per square kilometre.
- Share of reconstructed geometry.

Proposed release gates:

- Zero known later-period features presented as attested in AD 210.
- Every accepted street linked to an evidence record.
- Every invented continuation marked.
- Independent review of all A-grade streets.
- Positional uncertainty visible where it approaches street width.

## 6.5 Rome-specific checks before publication

| Subject | What needs checking | Source to consult |
|---|---|---|
| Colosseum | Exterior appearance, openings, decorative elements and repair phases | Parco archeologico del Colosseo and measured surveys |
| Colossal statue | Location, form, attributes and surrounding structures | LTUR, archaeological publications |
| Arch of Constantine | Date relative to AD 210 | Monument chronology and excavation records |
| Basilica of Maxentius | Construction date and previous land use | LTUR and Forum excavation reports |
| Temple of Venus and Roma | Earlier building phase versus surviving reconstruction | Monument-specific architectural studies |
| Baths of Caracalla | Construction progress around AD 210 | Archaeological chronology |
| Ludus Magnus | Layout, entrances, height and AD 210 phase | Excavation reports |
| Via Claudia corridor | Ancient alignment and adjacent buildings | Lanciani, excavation reports and archaeological GIS |
| Insula heights | Legal limits, surviving evidence and typical variation | Roman housing research and primary-source scholarship |
| Trees | Species, distribution and garden planting | Archaeobotanical evidence and garden studies |
| Stepping stones | Frequency and location in Rome | Street excavation reports |
| Hills | Ancient ground levels and later interventions | Published palaeotopographic studies |

The source picture is an art reference. The archaeological sources decide the historical content.

---

# 7. Adding a second city

The test of this architecture is whether another city can be created through data and a small set of new pieces.

## 7.1 Files a person creates

Example city ID `town02`.

```text
public/map-cities/town02/
  reference.webp
  reference.json
  plan-src.geojson
  terrain.pmtiles

resources/cities/town02/
  SOURCES.md
  evidence/
    street-evidence.geojson
  phases/
    main-landmark.json
  city.json

resources/cities/profiles/
  medieval-northwest.json
```

Reuse an existing profile when suitable.

For a new architectural family, add only the required generators or approved models to the shared library.

### Reference file

```json
{
  "image": "/map-cities/town02/reference.webp",
  "corners": [
    [4.880, 52.380],
    [4.900, 52.380],
    [4.900, 52.365],
    [4.880, 52.365]
  ],
  "source": "check",
  "licence": "check",
  "credit": "check"
}
```

Illustrative coordinates only.

A perspective painting can inform architecture and colour. It needs a separately registered plan or matching geographic controls before it can establish street geometry.

### City configuration

```json
{
  "id": "town02",
  "profile": "medieval-northwest",
  "era": "example-era",
  "seed": 27,
  "reference": "/map-cities/town02/reference.json",
  "plan": "/map-cities/town02/plan.json",
  "terrain": "/map-cities/town02/terrain.pmtiles"
}
```

### Plan source

Continue supporting the existing kinds:

- `main`
- `street`
- `alley`
- `square`
- `garden`
- `keep_out`
- `landmark`
- `block`
- `extent`
- `view`

Add:

| Kind | Geometry | Purpose |
|---|---|---|
| `building` | Polygon | Authored footprint and recipe |
| `courtyard` | Polygon | Preserved open space |
| `portico` | LineString | Repeating structural run |
| `terrace` | Polygon | Platform elevation |
| `retaining_wall` | LineString | Ground transition |
| `footway` | LineString | Selective pedestrian edge |
| `crossing` | Point or line | Authored road treatment |
| `prop` | Point | Statue, fountain or exceptional object |
| `tree` | Point | Fixed tree |
| `district` | Polygon | Local architectural overrides |

## 7.2 Generated files

Run:

```bash
python3 scripts/city/build_plan.py town02
```

Generated outputs:

```text
public/map-cities/town02/
  plan.json
  chunks/
  ground/
  credits.json

/tmp/town02-plan.png
```

Small cities can remain inline in `plan.json`.

Register the city in:

```text
resources/js/timemap/landmarks.json
```

Retain the existing `plan`, `reference` and terrain fields.

## 7.3 What gets reused

Example comparison with a medieval northern European town. All historical choices require local sources.

| Component | Rome | Second city |
|---|---|---|
| Town plan builder | Shared | Reuse |
| Street graph | Shared | Reuse |
| Terrain sampling | Shared | Reuse |
| Building foundations | Shared | Reuse |
| Wall panels | Cream plaster, brick | Plaster, timber, brick |
| Roof solver | Shallow tiled roofs | Steeper gables |
| Roof surface | Tegula and imbrex | Period-appropriate tile, slate or thatch |
| Ridge caps | Roman profile | Regional profile |
| Facade bays | Taberna and small windows | Workshops, larger openings |
| Shutters | Plain timber | Different panel pattern |
| Doors | Roman set | Regional set |
| Columns | Classical orders | Post or pier profiles |
| Arches | Round and segmental | Add pointed arch where supported |
| Paving | Large irregular stone | Local cobble, earth or stone |
| Trees | Pine, cypress, broadleaf | Locally reviewed species |
| Landmark | Amphitheatre | Authored regional landmark |
| Ink | Shared | Reuse |
| Watercolour | Shared | Reuse |
| Streaming | Shared | Reuse |
| Evidence system | Shared | Reuse |

Acceptance gate for the second city:

- No changes to `map-landmarks.js`.
- No changes to the common ink renderer.
- No changes to the common wash renderer for ordinary material swaps.
- No hard-coded city-name conditions in `house-kit.js`.
- New building types registered through the recipe registry.
- Same 2D-to-3D transition.

---

# 8. Gates for matching the target picture

## 8.1 Fixed camera set

Use a 1600 × 900 viewport.

Lock:

- Pixel ratio.
- Render quality.
- Year.
- City seed.
- Sun direction.
- Projection.
- Terrain exaggeration.
- Landmark model version.
- Material version.

Save camera definitions in:

```text
tmp-review/rome-plan/cameras.json
```

The current generated view is:

```json
{
  "center": [12.494422, 41.887642],
  "zoom": 18,
  "pitch": 62,
  "bearing": 329.3
}
```

Preserve it as a regression camera.

Build an additional close composition.

| Camera | Zoom | Pitch | Direction | Purpose |
|---|---:|---:|---|---|
| C00 | 12 | 0° | North | Lesson map before entry |
| C01 | 14.5 | 35° | Towards monument | Plan transition |
| C02 | 17.5 | 0° | North | Street layout and intersections |
| C03 | 18 | 62° | 329.3° | Existing screenshot comparison |
| C04 | 19.5 | 68° | Along street | District approach |
| C05 | 20.5–21.5 | 72–78° | Along street | Target composition |
| C06 | 21 | 65° | Across frontage | Windows, balconies and shops |
| C07 | 21 | 45° | Across roof | Tile construction |
| C08 | 19 | 55° | Reverse slope | Foundations and occlusion |
| C09 | 19.5 | 60° | Monument diagonal | Arcade depth |
| C10 | 17 | 55° | Across city boundary | Distance treatment |

C04–C10 are proposed starting settings.

Find the closest achievable C05 composition through a camera search along the traced street. Record and freeze its exact centre, pitch, bearing and zoom after selection.

Check the map's supported pitch limits first.

### Composition targets for C05

Derived approximately from the supplied reference picture.

| Element | Target |
|---|---|
| Colosseum width | 28–36% of frame width |
| Colosseum upper edge | 2–8% below top |
| Main street near bottom | 23–35% of frame width |
| Foreground buildings | Cropped by both side edges |
| Distant roof line | Continuous across frame |
| Sky and hills | Roughly upper 10–18%, where achievable |
| Street vanishing area | Right of centre |
| Dominant foreground material | Roofs and light plaster |

The painting may use perspective adjustments that a single physically consistent camera cannot reproduce.

Keep architectural scale accurate. Match the visual hierarchy and composition as closely as possible.

## 8.2 Material gates

Capture labelled areas using object IDs or separate diagnostic masks.

Compare rendered colours with the target samples.

| Metric | Proposed pass |
|---|---|
| Sunlit plaster median | ΔE00 ≤8 from selected anchor |
| Sunlit roof median | ΔE00 ≤10 |
| Paving median | ΔE00 ≤8 |
| Painted shadow median | ΔE00 ≤10 |
| Roof colour variation | Clearly visible without large dark patches |
| Foreground ink | Three distinguishable visual weights |
| Plaster | Mostly quiet surface with restrained variation |
| Paving | Readable joints near camera, quiet at distance |

Use matching material masks. Avoid whole-image pixel comparisons between scenes with different geometry.

## 8.3 Architectural gates

The close camera must show:

- Distinct curved roof-tile ends.
- Overlapping courses.
- Continuous ridge caps.
- Dark undersides to eaves.
- Real-looking window depth.
- At least one convincing timber balcony where appropriate.
- Supported balcony rails and brackets.
- Shop mouths with depth.
- Selective tables or goods.
- Readable paving.
- A continuous street edge.
- Branching tree silhouettes.
- A recognisable Colosseum arcade structure.

No visible:

- Floating buildings.
- Buried entrances.
- Roofs extending through neighbours.
- Missing wall sections.
- Black cracks along party walls.
- Duplicate contour strokes.
- Accidental roof patterns on trees.
- Terrain clipping through streets.
- Sudden rectangular city boundaries.

## 8.4 Motion gates

Record the same silent clips after every major visual change.

| Clip | Duration |
|---|---:|
| Lesson-map flight | 10 s |
| Slow lateral roof pan | 8 s |
| Close facade pan | 8 s |
| Zoom through all LODs | 12 s |
| Half-orbit of Colosseum | 12 s |
| Reverse hill approach | 8 s |

Pass when:

- No visible crawling tile patterns.
- No repeated detail switching near thresholds.
- No strokes appearing through foreground walls.
- No buildings moving independently of terrain.
- No obvious texture movement relative to surfaces.
- No large gaps during chunk switching.
- No obvious popping between physical and painted tiles.

Use repeated captures of the same stationary camera to detect unstable pixels.

## 8.5 Blind side-by-side review

Prepare three versions:

- Current render at matched camera.
- Proposed render.
- Approved target picture.

Show the reference above two randomised candidate images.

Hide version names and dates.

Ask five reviewers to score:

| Question | Weight |
|---|---:|
| Which looks closest to the History Lines illustration? | 30% |
| Which roofs feel most convincing? | 20% |
| Which has the strongest architectural depth? | 15% |
| Which has the best ink and colour balance? | 15% |
| Which directs your eye along the street? | 10% |
| Which remains clear in motion? | 10% |

Gate:

- At least four of five prefer the new version.
- Average resemblance score at least 4/5.
- No category below 3.5/5.
- Owner approves the hero composition.
- Performance gates pass independently.

The review must include a matched-camera comparison. Otherwise camera improvement can conceal weaknesses in the building kit.

---

# 9. Ordered milestones

Each milestone targets one focused development session. Larger research work repeats in small geographic sections.

The first milestone should change what the owner sees immediately.

## Phase A — Make the existing street look illustrated

### M01 — Camera, colour and tiled roofs

**Largest immediate visible jump.**

Build:

- Close camera preset along the existing street.
- Higher zoom limit behind the test flag.
- New bright plaster and terracotta palette.
- Roof-local UV coordinates.
- Generated curved tile pattern.
- Physical leading tile strip on nearest roofs.
- Stronger eave edge.
- Softer distant colour.

Files:

```text
resources/js/lesson-map.js
resources/js/timemap/map-landmarks.js
resources/js/timemap/city/palette.js
resources/js/timemap/city/house-kit.js
resources/js/timemap/city/wash-material.js
resources/js/timemap/city/pieces/roofs.js
```

**Gate**

- Close shot reads as a street.
- Roof courses visible.
- Bright cream plaster.
- Entire Colosseum inside frame where achievable.
- No per-tile draw calls.

**Show owner**

1. Existing screenshot.
2. New render at existing camera.
3. New close camera.
4. Target alongside new close camera.
5. Eight-second roof pan.

Do this before expanding Rome.

### M02 — Piece contract

Build registry, metadata schema, anchors, generator interface and validation.

Files:

```text
city/pieces/registry.js
city/pieces/geometry.js
resources/cities/library/pieces.json
resources/cities/library/pieces.schema.json
```

**Gate** — Rebuild M01 roof strips through the registry with identical appearance.

**Show owner** — A labelled sheet of roof components and assembled roof.

### M03 — Finished roof kit

Build tegula and imbrex strips, ridge caps, hip caps, clipped ends and eave profiles.

Files:

```text
city/pieces/roofs.js
city/assembly/roof-layout.js
city/wash-material.js
```

**Gate** — Five roof sizes, both ridge axes, no visible seam or repeating geometry errors.

**Show owner** — Close roof comparison and moving tile-detail transition.

### M04 — Ink stability

Improve edge coverage, line caps, depth bias and projected-size filtering.

Files:

```text
city/ink-lines.js
city/palette.js
timemap/map-landmarks.js
```

**Gate** — Slow pan without broken eaves, distracting shimmer or visible rear strokes.

**Show owner** — Current versus improved ink at equal magnification.

### M05 — Recessed windows and shutters

Build window frame, sill, lintel, shutter pair and seeded open states.

Files:

```text
city/pieces/facades.js
city/assembly/frontage.js
city/house-kit.js
```

**Gate** — Three floors of varied windows, no overlap, stable arrangement through LOD.

**Show owner** — One complete residential elevation.

### M06 — Timber balconies

Build open rails, X-braces, support brackets and matching doors.

Files:

```text
city/pieces/facades.js
city/assembly/placement.js
city/house-kit.js
```

**Gate** — Balcony visible from three directions with convincing supports.

**Show owner** — Target balcony crop beside rendered balcony.

### M07 — Tabernae

Build counters, tables, amphorae, bowls, awnings and deep interiors.

Files:

```text
city/pieces/props.js
city/pieces/facades.js
city/assembly/placement.js
```

**Gate** — Three shop variations, clear entrance, no intersecting goods, cheap L1.

**Show owner** — Street-level shop row.

### M08 — Street paving and kerbs

Build irregular paving material, selected kerb runs and a refined worn band.

Files:

```text
scripts/city/build_plan.py
scripts/city/citygen.py
city/ground-style.js
city/pieces/street.js
```

**Gate** — Curved street joints remain stable, kerbs follow edges, intersections stay open.

**Show owner** — Target road crop beside new street.

### M09 — Trees and gardens

Build branching pines, irregular cypresses, grouped broadleaf crowns and garden shrubs.

Files:

```text
city/trees.js
city/palette.js
city/ink-lines.js
```

**Gate** — Trees hold a recognisable silhouette at close and middle distance.

**Show owner** — Pine and cypress alongside reference crops.

### M10 — Watercolour finish

Build shared wash atlas, restrained plaster variation, recess hatching and subtle paper.

Files:

```text
city/wash-material.js
city/palette.js
public/map-cities/shared/materials/
```

**Gate** — Material-colour tests pass. No screen-space crawling.

**Show owner** — Full composition, wash enabled and disabled.

---

## Phase B — Build the architectural system

### M11 — Footprint repair

Replace bounding-rectangle roofs on irregular lots. Add clipped gable fallback.

Files:

```text
city/assembly/footprint.js
city/assembly/roof-layout.js
city/house-kit.js
```

**Gate** — Rectangle, trapezoid, narrow wedge and L-shaped fixtures all close correctly.

**Show owner** — Overhead before-and-after of difficult lots.

### M12 — Frontage and party walls

Generate frontage intervals, neighbouring heights, partial party walls and corner bays.

Files:

```text
scripts/city/citygen.py
scripts/city/build_plan.py
city/assembly/frontage.js
city/house-kit.js
```

**Gate** — No duplicate walls, hidden windows or roof intersections in a test block.

**Show owner** — Continuous street facade and corner orbit.

### M13 — Platforms and rising animation

Build elevation-aware bases, steps, fitted skirts and local-height growth.

Files:

```text
city/street-scene.js
city/wash-material.js
city/ink-lines.js
city/dem-sampler.js
timemap/map-landmarks.js
```

**Gate** — Buildings rise without lifting off their individual ground levels.

**Show owner** — One continuous 2D-plan-to-3D flight.

### M14 — Residential recipes

Extract insula, domus, shop and warehouse construction into common recipe functions.

Files:

```text
city/house-kit.js
city/assembly/recipes.js
resources/cities/profiles/roman-imperial.json
```

**Gate** — Existing four types survive deterministic rebuild and layout tests.

**Show owner** — Four building types from equal camera angles.

### M15 — Classical orders

Build shared shafts, bases and simplified capitals for the five orders.

Files:

```text
city/pieces/columns.js
resources/cities/library/pieces.json
```

**Gate** — Each order is recognisable at foreground scale and obeys budget.

**Show owner** — Five columns on one illustrated comparison sheet.

### M16 — Arch and arcade generator

Build straight and curved arcades, depth, supports and cornices.

Files:

```text
city/pieces/arcades.js
city/assembly/placement.js
```

**Gate** — Ten repeating bays and a curved test section share supports cleanly.

**Show owner** — Arcade close-up and orbit.

### M17 — Colosseum facade prototype

Replace one visible facade sector with the new arcade kit. Keep existing landmark placement.

Files:

```text
city/pieces/monuments.js
city/pieces/arcades.js
timemap/map-landmarks.js
resources/cities/rome/phases/colosseum.json
```

**Gate** — Recessed openings, clear structural rhythm and strong horizontal layering.

**Show owner** — Existing facade beside new sector at equal scale.

### M18 — Complete Colosseum exterior

Extend approved sector around the reviewed footprint. Add LOD and upper-storey treatment.

Files:

```text
city/pieces/monuments.js
city/pieces/arcades.js
city/rendering/lod.js
```

**Gate** — No obvious gaps or stacking errors. Monument stays legible at the wide camera.

**Show owner** — Full hero view and half-orbit.

### M19 — Temple and portico recipes

Build podium, stairs, colonnade, entablature, pediment and linear portico.

Files:

```text
city/assembly/recipes.js
city/pieces/monuments.js
city/pieces/columns.js
```

**Gate** — Two differently proportioned test temples and a curved portico.

**Show owner** — Small illustrated public square.

### M20 — Basilica and baths recipes

Build connected public volumes, clerestory, vaults, domes and courts.

Files:

```text
city/assembly/recipes.js
city/pieces/monuments.js
```

**Gate** — Both compound types assemble from authored footprints.

**Show owner** — Exploded volumes and completed compounds.

---

## Phase C — Establish evidence

### M21 — Registration report

Reconstruct the existing Lanciani fit and calculate local residuals.

Files:

```text
scripts/city/register_lanciani.py
resources/cities/rome/evidence/
resources/cities/rome/SOURCES.md
```

**Gate** — Repeatable transform, control-point report and seam overlay.

**Show owner** — Historical map aligned with surviving monuments.

### M22 — Ink separation

Build colour sampling and probability masks for one sheet.

Files:

```text
scripts/city/trace_lanciani.py
resources/cities/rome/evidence/
```

**Gate** — Independent masks for ancient, later and uncertain ink.

**Show owner** — Original sheet and separated ink layers.

### M23 — Street evidence pilot

Trace one 150 × 150 m area. Repeat this milestone for the other two pilot conditions.

Files:

```text
resources/cities/rome/evidence/
scripts/city/review_streets.py
```

**Gate** — Every accepted edge has a source, confidence and review state.

**Show owner** — Attested streets, inferred sections and unresolved gaps.

### M24 — First reviewed Rome street

Replace the existing contemporary stand-in where evidence supports a better reconstruction.

Files:

```text
public/map-cities/rome/plan-src.geojson
resources/cities/rome/phases/
scripts/city/build_plan.py
```

**Gate** — Reviewed period geometry, uncertainty records, no silent timeline assumptions.

**Show owner** — Reference picture → traced plan → rising buildings.

---

## Phase D — Make it run in classrooms

### M25 — Instrumentation and baseline

Record complete city costs.

Files:

```text
city/rendering/statistics.js
city/street-scene.js
timemap/map-landmarks.js
```

**Gate** — Accurate draw calls, submitted triangles, buffer bytes and fetch timing.

**Show owner** — Visual quality beside actual performance numbers.

### M26 — Chunking and visibility

Implement bounded chunks, whole-building ownership and culling.

Files:

```text
scripts/city/build_plan.py
city/rendering/chunks.js
city/street-scene.js
```

**Gate** — Buildings outside the visible region stop consuming rendering work.

**Show owner** — Camera flight with optional chunk debug overlay.

### M27 — Instance pools and LOD

Batch repeated pieces and implement projected-size thresholds.

Files:

```text
city/rendering/batches.js
city/rendering/lod.js
city/trees.js
city/street-scene.js
```

**Gate** — Standard profile meets geometry and draw-call budgets.

**Show owner** — Same street at minimal, standard and high quality.

### M28 — Loading and recovery

Add bounded worker queues, cancellation, disposal and fallback.

Files:

```text
city/rendering/chunks.js
city/street-scene.js
timemap/map-landmarks.js
```

**Gate** — Ten city entries, network interruption, stale year requests and context-loss test.

**Show owner** — Cold flight with transfer and frame-time report.

### M29 — Background districts

Add cheap distant neighbourhoods, feathered ground and hill atmosphere.

Files:

```text
scripts/city/build_plan.py
city/ground-style.js
city/rendering/lod.js
city/wash-material.js
```

**Gate** — No abrupt city boundary in C05 or C10.

**Show owner** — Wide comparison against the current screenshot.

### M30 — School laptop gate

Test real supported classroom hardware.

Files:

```text
tests/city/
tmp-review/rome-plan/performance/
```

**Gate** — Frame-time, memory, load and motion tests pass.

**Show owner** — Actual school-laptop recording and results.

---

## Phase E — Prove reuse and expand Rome

### M31 — One square kilometre

Build the Colosseum district progressively in reviewed sections.

**Gate** — One continuous district passes visual, evidence, streaming and performance tests.

**Show owner** — Free camera movement across the district.

### M32 — Second-period replacement

Create one reviewed building replacement in the same block.

**Gate** — Changing year updates affected geometry, shadows and street occupation without changing unrelated houses.

**Show owner** — Same camera across two dates.

### M33 — Second city

Build a small district using a different architectural profile.

**Gate** — Shared renderer unchanged. New city assembled from its own reference and plan.

**Show owner** — Rome and second city side-by-side, plus shared piece inventory.

### M34 — Production migration

Remove superseded look-test loading paths and update documentation.

Files:

```text
docs/city-plans.md
resources/js/timemap/map-landmarks.js
resources/js/timemap/landmarks.json
scripts/city/build_plan.py
```

**Gate** — Normal lesson entry works without experimental query parameters. Old saved comparison fixtures remain available.

**Show owner** — Complete production lesson flow.

### M35 onward — Geographic expansion

Repeat reviewed district packages for:

1. Forum and surrounding public spaces.
2. Palatine and Capitoline.
3. Circus Maximus district.
4. Tiber and island.
5. Campus Martius.
6. Remaining residential districts.
7. Outskirts and approaches.

Each package needs its own historical scope, uncertainty report and performance check.

No credible whole-Rome delivery estimate until the first square kilometre establishes actual production cost.

---

# 10. Risks and owner decisions

## 10.1 Main risks

| Risk | Severity | Response |
|---|---|---|
| Target perspective exceeds the map camera's practical limits | High | Solve camera composition in M01. Validate before producing hundreds of detailed pieces. |
| Tiles create excessive geometry | High | Physical leading courses only. Painted field elsewhere. |
| Fine strokes shimmer | High | Coverage filtering, mipmaps, projected-size cutoffs and motion gates. |
| Palette remains muddy | High | Compare rendered output against sampled target materials. |
| Historical street evidence is sparse | High | Separate attested, interpreted and generated features. |
| Lanciani includes later phases | High | Date features individually. Preserve ink classification separately. |
| Registration error exceeds street width | High | Local validation and uncertainty corridors. Avoid false precision. |
| Building intersections on irregular lots | High | Footprint-aware roofs and interval-based party walls. |
| Terrain clips through architecture | High | Shared elevation contract and sampled platforms. |
| Weak devices struggle | High | Enforce actual memory, geometry and frame-time budgets. |
| Open assets carry incompatible terms | High | Asset-level approval record before import. |
| Large models download too slowly | Medium | Procedural kit, reduced first LOD and progressive loading. |
| Buildings become repetitive | Medium | District, building and piece-level seeds. |
| Detail overwhelms the illustration | Medium | Restrict detail to selected foreground surfaces. |
| Tripo3D becomes a production dependency | Medium | Zero mandatory generated assets. Eight optional hero candidates. |
| A second city needs a renderer rewrite | High | Test a second cultural profile before completing Rome. |

## 10.2 Decisions already settled

These can proceed without further owner approval.

- Rome around AD 210.
- Existing History Lines palette family, calibrated towards the supplied target.
- Keep the 2D town plan and rising buildings.
- One MapLibre custom layer.
- Existing three.js architecture.
- Procedural repeating roof pieces.
- Open assets first.
- Restrained painted shadows.
- No people in the first release.
- Teacher-accessible historical evidence.
- Classroom performance as a release gate.
- No dependence on Tripo3D.

## 10.3 Questions only the owner can answer

Only two decisions remain useful.

**1. Which classroom laptop should define minimum supported performance?**

Default assumption — entry-level 4 GB Chromebook with integrated graphics.

**2. Should pupils see a small reconstruction notice during the lesson, or should the detailed evidence controls remain teacher-only?**

Recommendation — pupils see a short notice. Teachers can inspect the evidence overlay.

Suggested wording:

> Rome around AD 210. Reconstructed from archaeological evidence, historical plans and estimated neighbourhoods.

Neither question blocks the first visual milestones.

---

# Final recommendation

**Start with one beautiful street.**

The current system already knows how to populate a town plan. Its weakest point is the visual quality of the individual architectural surfaces and their presentation.

The first development session should deliver:

- Much closer street composition.
- Bright cream plaster.
- Pale terracotta roofs.
- Repeating curved tile courses.
- Physical tile ends.
- Strong illustrated eaves.
- A complete Colosseum in the distance.

Then build the remaining reusable pieces around that approved image.

The most important deliverable is the library itself. Once the roof, facade, street, column, arcade and vegetation generators work together, every new town plan benefits from them automatically.

That is the City Builder.