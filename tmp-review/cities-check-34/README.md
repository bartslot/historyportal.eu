# City look, check 34

Build `95b20522d`. MacBook M3 Pro (12 cores), headless, muted, 1400x788, real graphics chip, first visit: a fresh page for every flight, clicked about 10 s or more after it was ready. No repo file changed. The dev server on 5197 is another thread's, so I did not restart it; every flight used the new workers.

| Question | Answer |
|---|---|
| Stops | Much better. After the town is built, the longest was 72 ms in Chrome and 108 ms in Brave; in check 33 it was 174 ms at worst (and 228 ms while the workers worked) |
| Flights without any stop of 50 ms | 3 of 11: Hormuz twice (one was my trial run), Florence once |
| Town visible | 2.8-5.1 s after the click, 2.0-4.3 s before landing |
| Ships and people | Before landing in every flight |
| Page errors | None. Only the known "far roof" note in Florence and one 404 |
| Astra | 81 for 13 towns, was 80: no real change |

**Caveat:** the Mac was quieter than in check 33 (85-96 % idle against 38-83 %). Only the old and new Paris flights, which took turns, compare fairly, and there are just two old ones.

## Flights

Seconds after the click. "Work": from the heights until every share is back. Memory: highest page process, looked at every 0.7 s.

| Flight | Idle | Heights | Work | Built | Visible | Ships | People | Landing | Memory |
|---|---|---|---|---|---|---|---|---|---|
| Paris Chrome 1 | 87 % | 1.14 | 1.90 | 3.60 | 3.82, z16.5 | 3.87 | 4.03 | 7.09 | 1.9 GB |
| Paris Chrome 2 | 87 % | 1.35 | 2.53 | 4.77 | 5.08, z18.2 | 5.28 | 5.29 | 7.12 | 1.4 GB |
| Paris Chrome 3 | 96 % | 0.79 | 1.24 | 2.59 | 2.89, z14.2 | 2.89 | 3.97 | 7.04 | 2.6 GB |
| Paris Brave 1 | 96 % | 0.95 | 1.24 | 2.66 | 3.02, z14.6 | 3.05 | 3.98 | 7.06 | 2.6 GB |
| Paris Brave 2 | 91 % | 0.81 | 1.22 | 2.49 | 2.89, z14.2 | 2.89 | 3.97 | 7.05 | 2.1 GB |
| Florence 1 | 88 % | 1.04 | 1.82 | 3.47 | 3.75, z16.1 | 3.76 | 4.21 | 7.06 | 2.0 GB |
| Florence 2 | 95 % | 0.80 | 1.50 | 2.85 | 3.02, z14.4 | 3.02 | 4.22 | 7.06 | 2.4 GB |
| Venice 1 | 86 % | 1.04 | 1.25 | 2.76 | 3.01, z14.6 | 3.49 | 3.94 | 7.09 | 1.9 GB |
| Venice 2 | 95 % | 0.76 | 0.95 | 2.12 | 2.85, z14.2 | 2.85 | 3.94 | 7.07 | 2.5 GB |
| Hormuz | 96 % | 0.72 | 0.41 | 1.15 | 2.78, z14.2 | 2.78 | 3.89 | 7.05 | 1.9 GB |
| Hormuz, trial | 90 % | 0.80 | 0.46 | 1.27 | 2.76, z14.2 | 2.76 | 3.88 | 7.03 | 1.5 GB |
| **Old** Paris 1 | 92 % | 3.75 | 2.78 | 7.98 | 8.37, after landing | 8.37 | 8.52 | 7.13 | 1.5 GB |
| **Old** Paris 2 | 74 % | 0.81 | 1.31 | 2.66 | 3.00, z14.4 | 3.00 | 3.96 | 7.06 | 2.5 GB |

Old Paris 1 waited 3.75 s for its height tiles, so it is a bad comparison for time. Memory goes up to **2.6 GB** when all goes fast; the old build does that too (2.5). Too much for a school laptop with 4 or 8 GB, worth a look.

### Stops of 50 ms and more, by moment

| Flight | Before the work | During the work | Building the group | After it is built |
|---|---|---|---|---|
| Paris Chrome 1 | 89 | 62 | | 71 (z16.7) |
| Paris Chrome 2 | 131 | | | none; one of 67 a second after landing |
| Paris Chrome 3 | 50 | | | |
| Paris Brave 1 | 60 | | | 108 (z17.5), 53 |
| Paris Brave 2 | 51 | 55 | | 102 (z15.9) |
| Florence 1 | 81 | | 50 | 51 (z16.7) |
| Florence 2 | | | | |
| Venice 1 | 75 | 52 | | 67 (z15.0), 72 (z15.8) |
| Venice 2 | 52 | 50 | | 50 (z12.7) |
| Hormuz, both | | | | |
| Old Paris 1 | 141, 54, 56, 71 | 78 | | landed; then 174 and 64 |
| Old Paris 2 | 70 | | | 134 (z14.2), 176 (z16.3), 53 |

The stop "before the work" is nearly always the click itself, at z3.6.

## What fills the longest stop

Two extra flights with a trace, frames matched to within 0.1 ms.

**Paris** (stops of 64, 61 and 57 ms)

| Stop | What fills it |
|---|---|
| 64 ms, at the click | Our own start: `headFor` / `streetFor` → `layStreet` → `addStreetGround` 14-15 ms, `buildAmphitheatre` 5, MapLibre's `addLayer` and style checks 8 |
| 61 ms, 2.60 s, town not built yet | **MapLibre.** `_render` 36 (of which `_updateSources` 20) and its worker's answer 14, in which `_getShouldReloadTileOptions` turns the style's filters around, 13 |
| 57 ms, 2.50 s | **MapLibre.** `_render` 48: `_updateSources` 16, drawing layers 21. Our `getTileBoundingVolume` in `terrain-coords.js` 7 |

No garbage collection worth naming, and the graphics chip was not the brake.

**Venice** (stops of 92, 70 and 60 ms)

| Stop | What fills it |
|---|---|
| 92 ms, at the click | Our own start: `headFor` 27, `addCityPack` 19, `layStreet` 14 with `slabPattern` 8; garbage collection 6 |
| 70 ms, 3.30 s, z15.7 | **The graphics chip.** The page does nothing. One GPU task waits 67 ms in `SwapBuffers`, in `WaitForCommandsToBeScheduled`. It starts just after the ships first show (3.21 s), so their first drawing is the likely cause |
| 60 ms, 1.51 s | MapLibre's `_sendWorkerUpdate` 21, garbage collection 15, `addCityPack` 10 |

To try:
1. The click: lay `addCityPack` and `layStreet` in two or three later frames. The amphitheatre is built for Paris too; skip it outside Rome.
2. Venice: let the ships appear a few at a time, or wait with `chipGate` until the chip has finished the town.
3. MapLibre: change layers, filters and terrain once, together; every change makes it send and check the whole style again.

## Astra

Same three-fault question as check 33, one picture per chat, nothing told about changes.

| Town | Mark (was) | Three things, biggest first (percent from the left / top) |
|---|---|---|
| Alexandria | 6 (6) | lighthouse windows 51/25; straight roof and wall lines 18/52; beach figures 87/67 |
| Babylon | 6 (6) | palms alike 80/35; outlines too steady 55/48; people and stall as blobs 58/62 |
| Baghdad | 6 (7) | wall brick lines 10-75/25-45; bridge arches 48-72/45-65; people, animals, stalls 53-67/62-84 |
| Cairo | 6 (6) | street people blurry 35/55; roofs and windows even 70/35; cloud too smooth 15/12 |
| Carthage | 6 (6) | harbour roofs 45-88/28-48; people, carts, animals 43-89/57-92; round trees alike 30-97/48-78 |
| Constantinople | 6 (7) | roof tiles 8-82/28-75; people and stalls 42-63/48-83; trees and domes alike 3-98/18-45 |
| Cordoba | 7 (6) | mosque arches 35-62/35-45; roof tiles 5-70/55-92; people and animals 56-67/78-91 |
| Florence | 6 (6) | stalls and people 51/78; paving grid 84/80; windows, tiles, masonry 44/30 |
| Hormuz | 6 (6) | windows and roofs 65-98/25-65; water strokes 5-60/45-90; people and pebbles 48-76/50-82 |
| Isfahan | 6 (6) | palace windows 90/28; tree rows 15/30; tent stripes 58/50 |
| Paris | 7 (6) | timber house too neat 72/42; cathedral outlines clean 46/28; people and stalls 48/59 |
| Rome | 6 (6) | roof tiles 5-35/25-45; people and paving smeared 48-68/25-75; Colosseum arches 52-84/5-22 |
| Venice | 7 (6) | bell tower bricks and windows 72/38; water ripples 43/48; windows right 82/48 |

Three towns went up one and two went down one: that is chance. **People are still named in 11 of 13 towns**, so fewer people alone did not settle it. The clearest win left is repetition: roofs, windows, arches and masonry are named in 12 towns.

## Fault spots of check 33

| Spot | Now |
|---|---|
| Alexandria 19/97, stall cut off | Gone |
| Isfahan 21/58, people on the tent | Gone |
| Baghdad 76/87, sliver of a person | Gone |
| Florence 11/93, woman like a post | Gone |
| Constantinople 37/85, clump | Gone, the street is calm |
| Carthage's empty stands | Better: four left in view, still with brown rings |
| Paris 0/81, cut person | **Still**: a half person at the left edge, now 0/64 |

## New or still open

| Where | What |
|---|---|
| Paris 99/69 | Another half person, at the right edge |
| Isfahan 99/70 | A stall cut by the right edge |
| Paris 12/44 | Horse and cart sink behind the edge of the bank; only the upper half shows |
| Baghdad 58/59 | A man at the foot of the bridge is cut at the knees by the waterline |
| Constantinople 3-35/17-24 | The long pale roofs are now full of dark lines; they were plain in check 33 and calmer |
| Venice, lower edge | Three boats cut off at the bottom, two before |
| Alexandria | The front of the street is empty now; most people stand on the beach |

Nothing missing: ships in Carthage, Hormuz, Venice and Paris, people in all 13, no holes in roofs at the edges, no black parts.
