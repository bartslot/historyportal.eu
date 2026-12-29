# Mac check 45, build 2e573cfb0

Headless and muted, on the Mac's graphics chip, Chrome and Brave. The preview copy was clean. The server on :5197 belongs to another thread and was not restarted; it already served the new files (checked for map-landmarks.js and monuments.js, not separately for the worker files).

## 1. Pictures

**Carthage**: much better. The causeway leads straight to the admiral's island. Nothing seen hanging over water, no floating goods.
- The nearest metres of the causeway have a lighter patch of ground with a hard, straight edge (faults 3).
- From the side, the plank ramps of the ship sheds stop on the bank and do not reach the water. Not visible in the start view.

**Babylon**: battlements are filled and the upper row of animals is in full view: both solved. The lions on the near right wall are still thick cut-outs with a pale edge (faults 2): **not solved**.

**Cairo**: about a dozen stalls on the square, all standing on the ground, goods on the tables. No fault found.

**Shimmer**: 16 camera steps of 0.03 degrees per town (Cairo in Brave, the others in Chrome). None seen in the crops compared. This was judged by eye; the number I computed mostly measures the movement itself.

## 2. Memory

Paris, Cairo, Venice, Rome, Paris, Babylon. Flights 2 to 6, MB.

| run | towns kept | page, mean peak | page, highest | graphics, mean peak | graphics, highest | page after landing |
|---|---|---|---|---|---|---|
| Chrome set to 8, run 1 | 1 | 2591 | 3215 | 1962 | 2021 | 1842 |
| Chrome set to 8, run 2 | 1 | 2587 | 3115 | 2001 | 2041 | 1820 |
| Brave, run 2 (reported 8) | 1 | 2782 | 3646 | 1849 | 1988 | 2060 |
| Chrome set to 16, run 1 | 2 | 2978 | 3596 | 2201 | 2227 | 2416 |
| Chrome set to 16, run 2 | 2 | 2860 | 3277 | 2145 | 2207 | 2146 |
| Brave, run 1 (reported 16) | 2 | 2943 | 3645 | 2145 | 2184 | 2250 |

- With one town the mean peak is about 270 MB (9%) lower for the page and 230 MB (10%) lower for graphics memory; after landing the page holds about 360 MB less.
- **The highest peak has hardly moved**: 3.1 to 3.6 GB, the same range as check 44. In every run it is the flight Rome to Paris, although Rome is released after 1.7 s. A likely reason is that the browser has not cleaned up yet while Paris is being built; not proven here.
- The very first flight has the highest graphics peak (2.3 to 2.4 GB), with no old town involved.
- **Brave does not always report 8.** It gave 16 in run 1 and 8 in run 2, so the one-town rule is not certain there.

**Stops** (50 ms or longer; longest per flight over the three one-town runs): first Paris 83, Cairo 71, Venice 103, Rome none, Paris 80, Babylon none. The two-town runs: 76, 67, 53, none, 58, none. The 103 ms came once, at 3.0 s. The release happens at 1.45 to 1.79 s, zoom 8.8 to 9.0; no stop was measured within 0.3 s of it. None after landing.

**Does the old town vanish in view?** No. Paris, Venice and Babylon were photographed from the exact camera of the release, with the town loaded and without: neither picture has houses, only the landmark sign (faults 4). The remaining differences are in the horizon height and the coast detail.

**Flying back and turning round** (one town): Paris to Cairo turned back at zoom 10.4, just after the release, on the way down (10.5) and close to Cairo (15). Every time Paris ended complete in the start view, with houses and people, and Cairo was released afterwards. The case "at the highest point" was missed by the test and ran as a turn after landing. A drag by hand does not stop a flight: it goes on to its goal.

### Fault: the colour under the town is lost after turning back

After turning back at zoom 10.4 or 15, two ground layers of Paris are missing (`m0-paris-paper-fill`, `m0-paris-roofwash-fill`). The start view hardly changes, but from above (zoom 13.8 and 15) the warm colour under and round the town is gone (faults 1). After one normal round trip it is back. The console says:

`Cannot add layer "m0-paris-paper-fill" before non-existing layer "city-dem-cairo-shade"`

Cause: `city/ground-style.js` line 507 looks up the first hillshade layer once, when the ground is laid. At that moment it can be the shade of the *other* town. When the washes are ready later, that town has left and its layer is gone.

Suggested fix: look it up at the moment of use, in `anchorWash`:

`map.getStyle().layers.find((l) => l.type === 'hillshade')?.id || ids.find(...) || before`

Not from this build: that file did not change, and it also happens with two towns kept (seen when turning back at zoom 10.4).

## 3. Astra, all 13 in one group, two orders

| | round 1 | round 2 |
|---|---|---|
| strongest | Babylon 9.2, Isfahan 9.0, Venice 8.8 | Isfahan 9.5, Venice 9.3, Babylon 9.2 |
| weakest | Carthage 6.4, Baghdad 6.8, Cordoba 7.2 | Hormuz 6.8, Baghdad 7.4, Paris 7.7 |

Same strongest three both times. Only **Baghdad** is weak both times. Carthage went from 6.4 to 8.8 between rounds, so one mark says little.

One thing per weak town, with my remark:
- **Baghdad**: show the Round City, with its circular walls and the mosque and palace in the middle. Useful, and right for 800.
- **Carthage**: "make the harbour clearly circular". It is already round; the start view is too low to show it. A slightly higher camera would.
- **Cordoba**: the columns and red-and-white arches of the Great Mosque. Right for 1000, but that is the inside; the arches could show at the courtyard side.
- **Hormuz**: Astra sees "a large Colosseum-like building" in the background and wants low coral-stone houses. I do not see such a building in the start view.
- **Paris**: a clearer Notre-Dame with timber houses. Both are already in the picture.
