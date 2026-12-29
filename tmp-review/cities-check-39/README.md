# Check 39: ground, people from above, 13 towns

Build `193bbea94`. Mac, headless, muted, 1400 x 788, Chromium on Metal; Brave where named.

## 1. Ground at Eshmun (Carthage): not solved yet, one line short

`cure39.cjs chrome carthage eshmunlow`: still 24 tiles instead of 29 after the double jump, the same five missing, streaks stay.

Cause, traced frame by frame: `settleGround` remembers the last camera (`last`). The second jump ends on exactly the same centre, zoom, pitch, bearing and elevation, so `now === last` and it asks for nothing. But the jump itself did make MapLibre pick the tiles again, with 24.

| | jump 1 (new camera) | jump 2 (same camera) | jump 3 (same camera) |
|---|---|---|---|
| as built | 24, then 29 after 3 ms | **24, stays** | **24, stays** |
| with the cure below | 24, then 29 | 24, then 29 after 7 ms | 24, then 29 after 6 ms |

Cure, tried in the browser only (`trace39c.cjs`), no code changed:

    map.on('movestart', () => { last = '' })

next to the `idle` listener, and take it off again in the stop function. A redraw gives no `movestart`, so it cannot run on by itself.
How often a visitor meets this: only when a move ends exactly where the map already stood, for example a second click on the same place.

Does the map rest? Renders in 5 s, camera still:

| | as built | with the cure |
|---|---|---|
| Carthage, eshmunlow (nobody walking in the picture) | 0 (Brave 0) | 0 |
| Carthage, start view | 121 (Brave 101) | 120 |
| Constantinople, start view | 122 | not run |
| Constantinople, column foot | 125 | not run |

All of those frames were asked for by the clock of the walking people (`walkOn`, 33 ms), none by `settleGround`. So: no endless loop.

## 2. People at 0 to 1 degree of tilt: solved

Steps of 0.25 degrees from 0 to 5, the same while the map turns 20 degrees, and 0 to 70 degrees while it turns 60. No swing, no figure that flips. At 0 degrees they already stand upright towards the foot of the picture. Looked at one group in Constantinople, clock stopped.

## 3. New pictures, Astra one at a time

| Picture | Mark | First thing to change, says Astra | My note |
|---|---|---|---|
| Ishtar Gate | 8 | larger lions, more of them in profile | near lions read as lions now (mane, tail), dragons have horn and sting; from this height the left wall shows its lions at a slant |
| Baghdad, court | 8 | palms in front a quarter smaller | door and stair are free now, good move |
| Forum of Constantine | 8 (was 7) | column taller against the wide square | whole column with the statue in view; the statue is thin, a fan on a stick |
| Saint Mark's, near | 8 | more depth and shadow under the arches | faces are calm and readable; all three figures in a bay are still alike |
| Column base | 8 | let the column rise into the picture | my crop, not the monument; faces are there |

Astra gives nearly everything an 8 in single pictures. For the towns I asked for strict marks and for a ranking.

## 4. The 13 start views (sheet.webp)

| Town | Mark | Rank | ONE thing to change, says Astra |
|---|---|---|---|
| Cairo | 8.5 | 9 | one landmark that dominates, now the domes and minarets compete |
| Florence | 8.5 | 10 | lower the nearest roof so that square and dome lead |
| Isfahan | 8.5 | 7 | smaller tents in front, they hide the square |
| Alexandria | 8 | 4 | less roof in front |
| Constantinople | 8 | 3 | more people and clutter in the street in front |
| Venice | 8 | 5 | less water bottom left |
| Babylon | 7.5 | 6 | the ziggurat is as pale as the walls, make it stand out |
| Rome | 7 | 1 | show more of the Colosseum |
| Baghdad | 7 | 11 | break up the blank foreground: stalls, shadow, groups of people |
| Cordoba | 7 | 12 | one clear street or courtyard in front as a way in |
| Carthage | 6.5 | 8 | the big empty square: denser edges, more market |
| Hormuz | 6.5 | 2 | a working quay: cargo, animals, porters |
| Paris | 6.5 | 13 | the church does not read as Notre-Dame |

Marks and ranking come from separate questions and do not agree on every town (Hormuz, Rome, Florence): take them as a rough guide.
**Low in both: Paris, Cordoba, Baghdad.**

My own order of work:
1. Paris: from here Notre-Dame shows one tower and a spire. Turn or move the view until both west towers stand free, and bring the island closer.
2. Cordoba: roofs fill the lower half, the street is a slit. Lower the eye into one street or patio with the minaret at the end.
3. Baghdad: pale roofs, pale ground, pale wall. More colour in awnings and cloth, more people by the bridge.
