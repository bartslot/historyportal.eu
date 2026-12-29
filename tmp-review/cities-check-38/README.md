# Check 38: monuments of round 38, ground tiles, people

Builds: `269be09d5` (monuments, ground, speed), `084ddb30b` (jumps, people from above, flights, timing).
Mac, headless, muted, 1400 x 788, Chromium on Metal; Brave where named. Preview on :5197.

## 1. Monuments (sheet.webp), marks by Astra

| View | Mark | First thing to change, says Astra | My note |
|---|---|---|---|
| Alexandria, serapeum | 8 (was 5) | make entrance and columns stand out | sits in its quarter now |
| Serapeum, near | 7 | more temple: columns, statues, people | long bare wall, people very small on a big square |
| Pharos from the causeway | 8 (was 8) | more detail in the tiers and the fire | small and pale at this distance |
| Baghdad, court | 8 (palace was 5) | palms in front hide the palace | agreed: the front palm covers part of the door; move the view a few metres right |
| Babylon, Processional Way | 8 | animals read as horses or camels, must be striding lions | agreed: mane and tail are missing, see faults.webp |
| Ishtar Gate, near | 8 (was 7) | bulls and dragons must be unmistakable | bulls are good, dragons read as dogs |
| Forum of Constantine | 7 (was 8) | top of the column with the statue is outside the picture | view matter, not the monument |
| Base of the column | 8 | reliefs look invented | heads have hair but no face |
| Bronze Athena | 8 (old statue: senate view 7) | pose and outline more distinct | helmet reads, no beak; from far she merges with the wall |
| Molo from the air | 9 | less water in front | |
| Saint Mark's front | 8 (was 8) | saint panels and spires look invented | mosaic faces are two dots and very alike |
| Lion column | 9 | camera slightly higher | reads as a winged lion from the side, as a post from the front |

Astra's pictures were not identical to those of check 36, so read a difference of 1 as equal.

## 2. The hole in the ground: cause narrowed down

Baghdad's hole did not come back: same path as in check 36 (`palace`, `palacelow`, `dome`), and 32 more cameras round the palace, no missing tiles.
The streaks at Eshmun in Carthage DO come back, every time, and they are the same kind of thing: **ground tiles missing from the list while the map says it is finished**. What you see are the skirts of the neighbouring tiles.

Camera (jumpTo from `eshmun`, twice, 5 s between):
center 10.32335, 36.8533, zoom 19.373514718934757, pitch 80, bearing -14.307540994282363, fov 46,
transform elevation 47.93607 (camera at 62.78 m, 10.3235839, 36.8525663), min elevation for the tile 0, exaggeration 1.

| | tiles in getRenderableTiles() |
|---|---|
| after 5 s, `map.loaded()` and `areTilesLoaded()` both true | 24 |
| 8 s longer waiting | 24, streaks stay |
| one `map.triggerRepaint()` | 29, gone |
| 1 cm sideways | 29, gone |

Missing: 21/1108713/817348, 21/1108714/817347, 21/1108715/817347, 21/1108716/817346, 21/1108716/817347.
Listed at that moment:
19/277177/204336, 18/138589/102167, 18/138589/102166, 18/138588/102167, 18/138588/102166, 17/69295/51083, 17/69295/51082, 17/69294/51082, 16/34647/25540, 16/34646/25541, 16/34646/25540, 15/17324/12770, 15/17322/12770, 14/8662/6384, 14/8661/6384, 14/8660/6384, 12/2164/1596, 11/1082/797, 20/554356/408672, 20/554356/408673, 20/554357/408672, 20/554358/408672, 21/1108714/817346, 21/1108715/817346.

Likely, not proven: MapLibre 6.14 `TerrainTileManager.update` picks tiles with `coveringTiles(..., terrain)`, which uses the heights known at that moment. Finer heights arrive after it, the ground rises, and no new frame is asked for. That fits a hill (0 to 48 m here) and also why flat Baghdad hardly shows it.
Suggestion: on `idle`, ask for one more frame, once per resting camera (remember the camera, or it never rests).
In the 32 cameras round Eshmun with one jump each it did not happen, so test with the double jump: `cure38.cjs chrome carthage eshmunlow`.

Baghdad, for reference, `dome`: center 44.335, 33.3475, zoom 19.525100972968726, pitch 80, bearing -120.16715152330033, fov 46, elevation 38.25, 28 tiles before and after a redraw.

## 3. Sudden jumps (`084ddb30b`)

| Path | trees | shrubs | people |
|---|---|---|---|
| Constantinople, zoom | 0 | 0 | 0 (was 8) |
| Constantinople, walk | 0 | 0 | 0 |
| Isfahan, walk | 0 | 0 | 0 |
| Rome, walk | 0 | 0 | 0 (was 1) |

## 4. People from above (faults.webp)

- Straight above, at a distance: before only shadows, now small whole figures. At 20, 40 and 60 degrees they stand well.
- Tilting 0 to 70 degrees: no visible tipping over, no flicker seen in 60 frames of tilt and 60 of zoom.
- One fault: at exactly 0 degrees the direction to the eye has no meaning near the middle of the picture. Between 0 and 1 degree of tilt figures there swing round by up to about 60 degrees in one frame, and then stay. Suggestion: near the point under the camera use the camera's own "up in the picture" for `here`, blended in over the first metres.
- Close by they are full bodies; seen from straight above that is a head and shoulders, which is right.

## 5. Speed

Six views, camera swaying 6 s, Chromium: 8.3 ms in the middle everywhere, 95% under 10.2 ms, longest 16 ms.
Walk and zoom on `084ddb30b`: Chromium 8.3 ms, longest 16; Brave zoom 16.7 ms, longest 33. No shader linked on the way.
First flights, shaders cold, 3 each: Alexandria no stop of 50 ms or more; Constantinople none in two, 54, 73 and 66 ms in the third; Brave once 51 ms. People in 3.2 to 3.3 s before landing.
Shaders linked in flight: NOT zero. On first opening 48 programs, of which 13 (Alexandria) and 14 (Constantinople) while the camera already moved; on a second flight to the same city from zoom 4 another 3 and 2 (`links38.cjs`). One run each, and I did not run the older build beside it. `084ddb30b` only changes lines inside the existing people shader, so it should add none itself. The flights stay smooth all the same.
Console: only the known 404, and in Constantinople the known line about one far roof with a bad ground height.
