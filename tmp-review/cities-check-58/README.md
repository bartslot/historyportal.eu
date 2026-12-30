# Check 58: the drawn water, and the ridge line of Hormuz's crags

Build `fc59fd466` against `2697dc705`. "Before" is the same build with the changed lines of `shore-mesh.js` and `horizon.js` put back in the browser. Mac GPU, headless Chromium, muted, clock held, 1672 x 941.

## The water in the start views

| Town | Picture changed | What I see |
|---|---|---|
| Hormuz | 1.3 % | A little better: strokes differ in length, some dabs of deeper blue. The front stays rather empty |
| Carthage | 2.3 % | Mixed: a real still stretch in the middle, but the white strokes break into short dashes in bunches (left of the middle), which looks busier |
| Venice | 1.5 % | Better: the long white bars became shorter, uneven strokes. Calm, not empty |
| Alexandria | 0.9 % | A little calmer, fine |
| Baghdad | 0.3 % (some of it trees) | Hardly any difference, fine |
| Paris | 0.1 % | Only a strip of the Seine shows; fine |
| Florence, Constantinople | under 0.1 % | No water worth judging in the start view |
| Cairo, Babylon, Isfahan, Rome | 0 | No change |

No repeating rows found. The change is small everywhere: at normal size you have to look for it.

## Strokes cut off straight

Yes, both before and now, in two ways:

1. **The upper line of each double pen stroke always ends blunt on the right.** It is drawn where `abs(s + 0.2) < 0.7`, so up to s = 0.5, but takes its thickness from `press = 1 - s*s`, which is still 0.75 there. Suggestion: its own press, `max(0.0, 1.0 - pow((s + 0.2) / 0.7, 2.0))`.
2. **Some strokes run past their cell and are chopped.** The middle may lie 0.2 cell off centre and the half length is now up to 0.42 cell, together 0.62, where 0.5 fits. Worked out from the formulas: 6 to 8 % of the strokes are cut, as before, but the share cut while still more than a fifth of full width went from about 2 to about 3 %, and the widest cut from 38 to 49 %. Suggestion: `L = min(L, (0.5 - abs(offset)) * cell.x)`, with offset = `0.4 * (h2(i + 5.0).x - 0.5)`.

I did not test either suggestion.

## Flicker (a quarter pixel a frame, eight frames)

Share of the pixels changing by more than 16 of 255, then the share going to and fro:

| | Before | Now |
|---|---|---|
| Hormuz water, sliding | 4.4 / 1.5 % | 4.5 / 1.5 % |
| Carthage water, sliding | 3.5 / 1.4 % | 3.7 / 1.4 % |
| Venice water, sliding | 2.6 / 0.8 % | 2.7 / 0.8 % |
| Hormuz's crags, turning | 14.8 / 5.9 % | 10.0 / 4.5 % |

The water is as steady as it was. The crags are about a quarter calmer, now close to the pale far houses beside them (4.2 % in check 57), and the line still looks like a pen line.

## Frame time, Chromium, old and new in turn

| Start view | Median before | Now | Slowest 5 % before | Now |
|---|---|---|---|---|
| Carthage | 10.9 ms | 10.9 ms | 12.9 ms | 12.9 ms |
| Venice | 10.9 ms | 10.7 ms | 12.7 ms | 12.5 ms |

No difference.

## Astra (ChatGPT), old beside new, both orders

No verdict: in all four answers it chose the left picture, "a little", whichever version stood there. So it sees no real difference. What still gives the water away, in every answer: repeated, near-parallel horizontal strokes, evenly spaced. Twice also: smooth, too even colour patches.

## Found by the way: Cordoba's far slope comes and goes

In 3 of 12 loads the pale slope on the horizon left of the minaret is missing (2 of 6 with the old code, 1 of 6 with the new), so it is not this change. The map's own ground height there differs too: 204 instead of 143 m at the left edge. Probably a height tile that arrives late or not at all; I did not look for the cause. See the last row of the sheet.

## Errors

A quiet run through Hormuz, Carthage, Venice and Cordoba gave only the usual 404. With two browsers loading at once, both versions logged many "could not be loaded" lines for map chart pictures (`chart-...`). None came in the quiet run.

## Not tested

Brave, other views of these towns, the motion by eye.
