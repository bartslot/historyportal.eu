# Check 59: water strokes in bending rows, far slopes that stay

Build `c927e120e` against `fc59fd466`. "Before" is the same build with the changed lines of `shore-mesh.js` and `city-pack.js` put back in the browser. Mac GPU, headless Chromium unless said otherwise, muted, 1672 x 941.

## Cordoba's far slope

There in all 12 loads (6 direct, 5 by way of Hormuz, 1 by way of three towns), with the same ground heights (143, 144, 147 m at the left; in check 58 it was sometimes 204, 195, 166). It was missing in 3 of 12 before. If nothing had changed, 12 good loads in a row would happen about 3 times in 100, so the fix very likely works. Rome, Cordoba, Florence, Cordoba: the same slope on both visits. The old code also got that trip right this time.

## The 13 start views

No step, cliff, hole or wall of ground, and no horizon that changed. Outside the water only small things differ: some trees in Baghdad (as in checks 57 and 58) and a few pixels in Constantinople and Isfahan.

Messages: nothing new against the old code. Both give the usual 404, Cairo's lot P17, and `far roof: walls 0.2 m + 61.6 m under the ground cut to 0.2 + 60.0` in Constantinople; a similar one (65.8 m) came on the trip Rome, Cordoba, Florence.

Correction: in my long run of all towns, trees were missing in Isfahan and Rome, before and now. That was my test: I hold the page's clock at 200 seconds for each picture, and by then the page was older than that, so trees that were still to fade in stayed hidden. Taken again in a fresh page all trees are there, and old and new match. The same order was used in check 58, so its pictures of Isfahan and Rome had this fault too; no conclusion hung on it.

## Longest stop in flight (first visit in a fresh page)

| | Rome | Paris | Venice | Cordoba |
|---|---|---|---|---|
| Chrome before, two runs | 40, 46 ms | 76, 93 ms | 70, 73 ms | 40, 36 ms |
| Chrome now, two runs | 44, 47 ms | 81, 63 ms | 68, 66 ms | 38, 42 ms |
| Brave now, one run | 30 ms | 62 ms | 58 ms | 34 ms |

No longer than before; Paris varies between runs. No errors in Brave.

## The water

- **Look:** a small step forward. In Hormuz and Carthage the strokes no longer lie dead level, and bunches differ. In Venice it hardly shows.
- **Double pen strokes** now end thin. Strokes chopped at the edge of their cell are gone.
- **One cause of chopped strokes is left.** Example: Venice, close up, the pen line lying on the long blue dab, lower left of the middle. `busy` is worked out for each pixel (`fbm(q * ...)`), and `step(0.37, busy)` and `step(who, ... many)` switch a stroke on or off with it. Where that border crosses a stroke, the stroke stops dead. Suggestion: work `busy` out once per stroke, from its cell (`(i + 0.5) * cell` in place of `q`). Read from the code and not tested.

| To and fro, sliding | Before | Now |
|---|---|---|
| Hormuz | 1.5 % | 1.5 % |
| Carthage | 1.4 % | 1.4 % |
| Venice | 0.8 % | 0.8 % |

Frame time, Venice's start view, Chromium, in turn: median 11.2 ms before and now, slowest 5 % 13.9 and 14.0 ms.

## Astra (ChatGPT), Hormuz and Venice, both orders

No verdict on the water: it chose the left picture, "a little", in all four answers, whichever version stood there, though it was told that the place means nothing. This side-by-side question does not work for small changes.

Biggest giveaway for the whole picture, the same in all four: repeated, mechanically even detail and line work. It did not say where.

## Not tested

Start views in Brave, other views of the towns, the motion by eye.
