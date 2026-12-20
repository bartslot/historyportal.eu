# Adding a city to the town view

A city goes through three steps: a **reference picture** laid on the map, a **2D top-down plan** drawn over it, and
**3D houses** that rise from that plan, with paving on the streets. Everything is behind `?lookTest=street`.

## Add a city in 5 steps

1. **Reference picture.** Put an old plan, blueprint or drawing in `public/map-cities/<city>/reference.webp` and write
   `public/map-cities/<city>/reference.json`:
   ```json
   {"image": "/map-cities/<city>/reference.webp",
    "corners": [[lng,lat], [lng,lat], [lng,lat], [lng,lat]],
    "source": "where it came from", "licence": "its licence", "credit": "who to credit"}
   ```
   `corners` are top-left, top-right, bottom-right, bottom-left, where those corners really lie on the map. The file is optional.
2. **Draw `public/map-cities/<city>/plan-src.geojson`** in any GeoJSON editor (geojson.io, QGIS), over the reference
   picture. A FeatureCollection in lng/lat; `properties.kind` decides what each feature is:

   | Geometry | kind | extra properties | Effect |
   |---|---|---|---|
   | LineString | `main`, `street`, `alley` | `width_m` (7 / 4.5 / 2.5) | street; `main` also gets a worn band and taller houses |
   | Polygon | `square` | `name` | paved open space, no houses |
   | Polygon | `garden` | `name` | green wash, no houses, trees |
   | Polygon | `keep_out` | | nothing is built (river, hill, ruins) |
   | Polygon | `landmark` | `name`, `height_m` | a monument, no houses, throws a shadow |
   | Polygon | `block` | `floors_min`, `floors_max`, `shops`, `type` | overrides the houses whose centre falls inside (`type`: insula, domus, shop or warehouse) |
   | Polygon | `extent` | | optional: fill only inside it (default: 60 m around the streets) |
   | Point | `view` | `bearing`, `zoom`, `pitch`, `look_at` | the camera (default: middle of the first main street, towards the first landmark) |

   Optional members on the collection: `lat0` (projection latitude), `seed`, `credits`, `source`.
3. **Build the plan:** `python3 scripts/city/build_plan.py <city> [--seed N]`. It writes `plan.json` next to the source
   and a check picture `/tmp/<city>-plan.png` (open it and look before going on). Needs `shapely`, `numpy`, `matplotlib`.
   The result is deterministic for a seed; change `--seed` for another set of invented houses.
4. **Register it** in `resources/js/timemap/landmarks.json`, on the city entry:
   `"plan": "/map-cities/<city>/plan.json"` and `"reference": "/map-cities/<city>/reference.json"`
   (the entry also needs `terrain`, as Rome has).
5. **Check** at `http://localhost:5197/?lookTest=street&ref=1`. `ref=1` shows the reference picture at 60 % opacity
   under the plan, so you can see whether the streets sit on the drawing. Without `ref=1` the picture is hidden.

## Notes

- Houses, lots, floors and trees are invented by rule; only what you draw is a claim. Put the truth of your streets in `credits`/`source`.
- Rome's source is traced over Lanciani's Forma Urbis Romae in pixels of `reference.webp`: `python3 scripts/city/rome_lanciani_trace.py --overlay /tmp/lanciani/overlay.png`
  writes `plan-src.geojson` and a check picture (traced streets red, our own blue). Correct a street in that script, not in the GeoJSON.
  Each street carries `trace` (`paving`, `line` or `conjectural`); the collection's `source` says what is traced and what is not.
  `m0_street.py` still writes the old one-street `m0-street.json`; the shared house, shadow and tree code is in `scripts/city/citygen.py`.
- Sun is fixed (azimuth 315, altitude 50); shadows and wall shading are baked into `plan.json`.
