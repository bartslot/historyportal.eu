# City look, check 32: flights

Build `1ba3c97a2`. MacBook M3 Pro, headless, muted, 1400x788, first visit. No repo file changed: other send sizes were swapped in on their way to the test page.

**The Mac was busy** (62-85 % idle, normally I wait for 85 %). Flight times are therefore not comparable with checks 28 and 31. The comparison of the three builds below was run alternating, so that one is fair.

| Question | Answer |
|---|---|
| Town before z16.5? | No, in none of 13 Paris flights. Shown between z17.6 and after landing |
| Stops over 80 ms? | Still there in most flights, up to 145 ms at 8 MB |
| Best send size? | No clear winner. Keep 8 MB |
| What makes Paris late? | The worker that builds the town, not the sending |
| Colours, windows, shades | Right in Paris, Venice and Florence, no black parts (`before-after.webp`, check 31 left) |

## Flights

"Built": the town's data is ready. "Shown": the town is first visible. Landing is at 7.06 s. Stops of 50 ms and more after z15.

| Flight | Built | Shown | Large buffers | Stops |
|---|---|---|---|---|
| Paris Chrome 1 | 5.3 s | 5.7 s, z18.7 | 5.3-6.0 | 73 at z17.9, 145 at 18.6, 81, 73 |
| Paris Chrome 2 | 7.3 s | 7.6 s, landed | 7.3-7.9 | 64 at z19.1 |
| Paris Chrome 3 | 5.9 s | 6.3 s, z19.0 | 5.9-6.6 | 56, 144 at z19.0, 70, 66 |
| Paris Brave 1 | 4.4 s | 4.8 s, z18.0 | 4.4-6.8 | 56, 134 at z17.8, 71, 92, 78 |
| Paris Brave 2 | 4.1 s | 4.5 s, z17.6 | 4.1-6.5 | 122 at z17.3, 58, 86, 74 |
| Florence | 6.2 s | 6.4 s, z18.7 | 4.7-6.6 | 64 at z16.0, 54, 78, 88 at 17.6, 68, 70, 53 |
| Venice | 4.9 s | 5.2 s, z18.6 | 3.5-6.5 | 107 at z17.0, 60, 118 at 18.4, 62, 57, 74 |

## Send size, Paris in Chrome, two flights each

| Size | Built to shown | Longest stop after the town is built |
|---|---|---|
| 4 MB | 0.57 and 0.47 s | 217 and 152 ms |
| 8 MB | 0.34 and 0.36 s | 85 and 84 ms (built after landing both times, so not a fair win) |
| 16 MB | 0.34 and 0.43 s | 54 (built after landing) and 160 ms |
| 32 MB | 0.36 and 0.36 s | 234 and 193 ms |

The sending takes under half a second at any size of 8 MB and up. The spread between two flights of one size is larger than between sizes, so more tuning here gains nothing.

## The real cause: building the town

The same work as in the worker (`buildStreetSceneSteps`, flat ground, no ships), in Node, builds taking turns. Milliseconds of the first run, as in a first visit.

| Build | Paris | Data |
|---|---|---|
| `c766f4b31` (check 28) | 2955, 4051 | 123 MB |
| `2f2ff7e0a` (check 31) | 2950, 3013 | 123 MB |
| `1ba3c97a2` (this one) | 3661, 4855 | 129 MB |

Later runs in the same process: 2.8-2.9 s before (one outlier of 4.6), 3.1-3.5 s now. So this build is about 10-20 % slower; the new window crosses and leaves add triangles, the packing copies more. The rest of the delay came from the busy Mac: in the flights the worker needed 4.0-5.6 s. A school laptop will look more like that than like a calm M3.

Where a profiled run of 2.8 s goes: `build` of the houses 1207 ms (of which `openWall`, the windows, 373 and `timber` 248), street data 386, street field 335, garbage collection 236, far roofs 221, side sorting 171, packing 118.

To try, in this order:
1. **Two or three workers, each some house tiles**, sending every tile when it is done, nearest to the start view first. The town then grows in instead of waiting for the last house.
2. **Plain far houses:** window crosses, leaves and small timber only for houses near the start view. Fewer triangles is also less to send.
3. Start the worker when a town is likely to be chosen (pointer on its name), not on the click.

## Views

Paris, Venice and Florence land and stand still. Window crosses and half shut leaves can be seen in Venice and Florence and look natural. Paving is calmer in all three. Florence's left tower still leans with the wide lens.
