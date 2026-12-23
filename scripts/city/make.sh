#!/bin/bash
# Build historic cities from their sources: scripts/city/make.sh venice florence   (none: all of them)
# source (cities/<city>.py) -> plan-src.geojson, water.geojson -> plan.json -> terrain.pmtiles -> landmarks.json
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ $# -eq 0 ]; then set -- $(ls scripts/city/cities/*.py | xargs -n1 basename | sed 's/\.py$//' | grep -v '^common$'); fi
one() {
  (cd scripts/city/cities && python3 "$1.py")
  python3 scripts/city/build_plan.py "$1" 2>/dev/null | tail -n 1
  python3 scripts/city/plant.py "$1"
  python3 scripts/city/terrain.py "$1"
}
for city in "$@"; do one "$city"; done
python3 scripts/city/register.py
