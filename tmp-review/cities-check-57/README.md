# Check 57: Hormuz's crags of coloured rock

Build `2697dc705` against `685d2cfc9`. "Before" is the same build with the new lines of `horizon.js` and `styles.js` taken out in the browser, because the raw pictures of check 56 were deleted. Mac GPU, headless, muted, clock held, 1672 x 941.

## Hormuz

- **Start view:** the hills look right: a jagged ridge in red, ochre and salt white, clearly better than the flat pink line. Chrome and Brave look the same. No page or shader errors in the 13 start views (Chrome) or Hormuz's three views (Brave).
- **Town and pier:** the change hardly shows there. In the town view only a thin strip by the minaret changed (0.13 % of the picture); the big lilac mountains are the far range, which the change leaves alone. In the pier view the hills fill 0.1 % of the picture, and nothing on the skyline changed.
- **Seam:** no gap, but the join is hard. The smooth pale slope in front of the crags is the map's own ground (it stays when the painted hills are switched off). It has no line, wash or stones, so the crags look cut off by a sheet of paper. The change made this more visible, not new. Suggestion: give that slope a thin pen line along its top and a little of the crags' red and ochre.

## Steadiness while the view turns (a quarter pixel a frame, eight frames)

| Start view | Changing by more than 16 of 255 | To and fro |
|---|---|---|
| Hills before | 3.4 % | 1.6 % |
| Hills now | 14.8 % | 5.9 % |
| Houses in the middle, same frames | 4.5 % | 1.1 % |
| Pale far houses, same frames | 11.0 % | 4.2 % |

The shapes and colours stay in place; nothing crawls. The restless part is the thin ink line along the ridge and the few upright pen strokes. The hills cover 1.3 % of the picture. The town view (0.6 and 0.2 %) and the pier view are as they were.

I tried one fix in the browser: measuring the ridge line square to the slope instead of straight down. It does not help (5.6 instead of 5.9 % to and fro). A paler or slightly wider ridge line for Hormuz is the next thing to try; I did not test that.

## The other 12 start views

Eleven are the same to the pixel, horizon included. In Baghdad 0.25 % of the picture differed, all trees and bushes in the town, nothing above row 300, so not the horizon. It is not this change: a second run of the old code differs from the first old run just as much and matches the new code. Some trees there sometimes settle in another state.

## Astra (ChatGPT), one group of four, four orders

| Town | Marks | Average |
|---|---|---|
| Paris | 9.1 9.0 9.1 8.9 | 9.0 |
| Cairo | 8.2 8.3 8.4 9.1 | 8.5 |
| Hormuz | 8.6 8.5 8.0 8.6 | 8.4 |
| Carthage | 7.8 8.7 8.7 7.8 | 8.3 |

Only Paris stands apart. The other three are too close to rank: single marks move by up to 0.9 with the order.

Least hand-drawn: Hormuz, the water (flat colour, repeated ripples and highlights; three of four answers) and repeated boats. Carthage, the even water and the repeated roofs and harbour buildings. Cairo, repeated wall textures, too crisp and regular fronts and windows. Paris, the even roof tiles. Nobody named Hormuz's hills.

## Not tested

Motion by eye, Hormuz's fourth view (harbour), the crags in directions these views do not show.
