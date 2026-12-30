# Check 56: less ink on Venice's smallest bricks

Build `685d2cfc9` against `8ec5d129a`. The only source change is one factor in `street-mesh.js`; for "before" I took that factor out in the browser. The numbers for "before" match check 55. Mac GPU, headless, muted, on mains power.

## Flicker, street stones visible

Share of pixels that change by more than 16 of 255 in one of eight frames, and the share that goes to and fro (closer to real shimmer):

| View | Changing, before | Now | To and fro, before | Now |
|---|---|---|---|---|
| zoom 17.9 | 10.6 % | 9.4 % | 6.4 % | 5.3 % |
| 100 m | 7.2 % | 6.2 % | 4.2 % | 3.1 % |
| 80 m | 8.1 % | 7.2 % | 4.4 % | 3.3 % |
| 60 m | 9.2 % | 8.9 % | 5.9 % | 5.3 % |
| 40 m | 11.8 % | 11.7 % | 8.8 % | 8.7 % |

About a quarter less shimmer at 100 and 80 m, almost nothing at 40 m. With the nearly bare square of round 54 it was 2.0 % at 100 m.

## Still brick?

Yes, at 100 and at 80 m, but paler. At 100 m the lines are faint; I would not take away more ink.

## Brave

- All 13 start views: nothing broken or missing.
- Flight Rome, Paris, Venice (first visit in that page, shaders not forced to be new): longest stop 40, 62 and 77 ms; 59, 55 and 58 frames a second; landed after 7.0 to 7.1 s.
- No page or shader errors. The usual 404 (`historical-cities.geojson`).
- Cairo logs a warning every time I ran it, in Chrome too: `lot P17: walls 0.0 m + 67.1 m under the ground cut to 0.0 + 60.0 (a bad ground height; more may follow unlogged)`. Nothing odd shows in the start view. I did not look for the lot itself.

## The sea-grain warning

Only an early request; it can stay. The map asks for the picture before it has loaded. In 1 of 5 ordinary loads the warning came; the picture arrived a tenth of a second later. With the picture held back for 3 seconds it came too. In every case the map has the picture afterwards (`hasImage` true), turning the grain off changes 11.6 % of the pixels, and the settled sea is the same to the pixel with and without the warning.

## Not tested

Frame times, Venice's square in motion by eye, first visit with new shaders, other views of the towns.
