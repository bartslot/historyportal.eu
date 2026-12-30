# Check 55: Venice's street brick starts higher up

Build `8ec5d129a` (round 55) against `5632e7331` (round 54). The only source change is in `street-mesh.js`. Mac GPU, headless and muted. Frame times and flicker on mains power; the film was made on battery.

## In short

- Brick is there all the way from 170 to 30 m. The bare stretch around 100 m is gone.
- No jump in size or tone.
- The stones flicker more than before when the view moves slowly: from 100 m 3.9 -> 7.2 %. That is still less than close to the ground (9 to 12 %).
- No measurable cost in frame time.
- The start views of Venice and Rome are fine.

## Film, 170 to 30 m (90 steps, San Marco)

- Map brick in rows down to about 115 m, then the street's herringbone, clear from about 110 m. Round 54 was nearly bare from 110 to 75 m.
- Largest step that stands out from its neighbours: 0.4 % of the picture at 55 m (round 54: 2.3 % at 97 m).
- Tone: the stone is at most about 3 of 255 darker than in round 54, and changes slowly.

## Flicker: a correction

The flicker test of the earlier checks hid the street stones along with the houses, so it only saw the map's own ground. The Venice numbers in check 54 (2.1 and 1.8 %) are therefore about the map's brick alone; the same goes for Rome's numbers. For the map's ground nothing changed in this round (2.11 and 1.83 %, and 0.83 % from 100 m).

Measured again with the street stones visible, houses and people hidden. The view slides a quarter of a pixel a frame; share of pixels that change by more than 16 of 255 in one of eight frames:

| View | Round 54 | Round 55 |
|---|---|---|
| zoom 17.4 | 2.9 % | 3.0 % |
| zoom 17.9 | 7.7 % | 10.6 % |
| 120 m | 2.3 % | 3.6 % |
| 100 m | 3.9 % | 7.2 % |
| 85 m | 4.3 % | 7.7 % |
| 60 m | 7.2 % | 9.2 % |
| 40 m | 11.3 % | 11.8 % |

Part of this is simply lines that move along with the view, so more lines give a higher number. Pixels that go to and fro, which is closer to real shimmer, went from 2.0 to 4.2 % at 100 m, and from 8.4 to 8.8 % at 40 m. I did not judge by eye, in motion, whether it bothers.

If it does: a little less ink between 120 and 80 m, or fading the lines out slightly earlier. Not tested.

## Frame times, Venice's square, old and new in turn (median ms, two runs)

| | Round 54 | Round 55 |
|---|---|---|
| Chrome | 11.0 / 10.8 | 11.0 / 10.7 |
| Brave | 12.5 / 12.7 | 12.7 / 13.1 |

Brave's 0.2 to 0.4 ms is within the spread seen in earlier runs (about half a millisecond).

## Faults

- Venice's and Rome's start views, once each in Chrome: nothing broken or missing.
- No page or shader errors. The warning `Image "chart-sea-grain" could not be loaded` came back twice on the new build. Check 54 saw it once too, so it is not from this change; it looks like a matter of timing while loading.

## Not tested

Other towns, the start views in Brave, other brick towns' squares, a slower machine, first visit.

`sheet.webp`: the square at 111, 100, 84 and 61 m in both rounds, and the two start views.
