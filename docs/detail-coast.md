# The close-up coastline (lesson map past zoom 7)

Bart, 2026-12-19: the Golden Horn was not on the map, so the chain across it could not be shown. The chart's
own coast (`public/map-chart`, Natural Earth 1:50m smoothed to ~3 km) is drawn for a continent. From zoom 7 the
lesson map hands over to OpenStreetMap's real coastline, and a teacher can zoom to 15 (a city's harbour).

- Code: `resources/js/map-detail-coast.js` (file, zooms, the pmtiles:// protocol), `detailCoastLayers` and
  `coarseHandover` in `resources/js/map-chart.js`, wired in `resources/js/lesson-map.js`.
- Data: `public/map-detail/coast.pmtiles`, one file (zoom 6-10, MapLibre overzooms past 10). OpenStreetMap
  coastline land polygons as published by Overture Maps (base theme, `type=land`, `subtype=land`), with lakes,
  lagoons and wide rivers (`type=water`, from 2 km2 close up, 20 km2 far out) cut out of the land: OSM's coastline
  runs along the Lido, so without them the Venetian lagoon is land. ODbL: the map shows the credit in a compact
  (i) whenever this source is in view.
- `public/map-chart/wash-land-full/4`: the chart's land wash with its colour carried a few km out to sea, so the
  old z4 coast does not show as a seam under the real one. Small, in git.

## Without the file

Nothing breaks: `detailCoastAvailable` reads the file's header once per page, and without it the map keeps its
old coast and its old zoom limit of 6. A fresh checkout and the test suite run like that.

## Build

```bash
# tippecanoe: git clone https://github.com/felt/tippecanoe && make -C tippecanoe
pip install pyarrow shapely numpy scipy pillow
python3 scripts/build-detail-coast.py --work /tmp/detail-coast --tippecanoe ./tippecanoe/tippecanoe all
```

`fetch` reads ~2.3 GB of parquet from Overture's public S3 bucket, `cells` takes about an hour on 3 cores (it
skips strips already done, so it can be stopped and resumed), `tiles` a few minutes. To move to a newer Overture
release, change `OVERTURE` in the script. Tuning: `LEVELS` (how much harbour detail is smoothed away per zoom).

## Deploy

The current build (2026-12-19, Overture 2026-12-16, 389 MB, sha256 `094d0910c5b71c704e7cb56c9d92eed7e099c021f36be62d3724349ddaf7c606`) is in the project's files as
`map-closeups/coast.pmtiles`. Put it at `public/map-detail/coast.pmtiles` in the deploying checkout, then:

The file is git-ignored and excluded from `scripts/deploy-prod.sh`'s rsync (so `--delete` never takes it).
Copy it on its own, from bart's Mac:

```bash
ssh -o BatchMode=yes historyportal 'mkdir -p www/historyportal.eu/app/public/map-detail'
rsync -az --progress -e ssh public/map-detail/coast.pmtiles historyportal:www/historyportal.eu/app/public/map-detail/
curl -sI -H 'Range: bytes=0-126' https://historyportal.eu/map-detail/coast.pmtiles   # expect 206
```

The server must answer range requests (Apache does for static files): PMTiles reads the file in pieces.
