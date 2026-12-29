# Mac check 52, build 260c37bad, against check 51 (f6bf6faf1)

Headless and muted, on the Mac's graphics chip, Chrome and Brave. Own server on port 5347; the other servers were left alone. The preview copy was clean, nothing was missing. No Astra round this time.

## 1. Frame time

Middle value / slowest 5%, in ms, 1672 x 941.

| view | check 51, Chrome | now, Chrome | now, Brave | triangles before | now |
|---|---|---|---|---|---|
| Baghdad, start | 20.5 / 21.5 | **19.6 / 20.3** | 19.6 / 20.2 | 926,000 | 837,000 |
| Rome, high up | 15.7 / 16.1 | 15.7 / 16.5 | 15.5 / 16.0 | 550,000 | 502,000 |
| Rome, Circus | 17.3 / 17.9 | 17.1 / 17.4 | 17.1 / 17.6 | 579,000 | 532,000 |
| Rome, start | 16.3 / 17.4 | 16.2 / 17.1 | 16.2 / 17.2 | 515,000 | 519,000 |

What a frame gets shorter when the far roofs are hidden (Chrome):

| view | check 51 | now | their triangles before | now |
|---|---|---|---|---|
| Baghdad, start | 3.6 ms | 2.8 ms | 183,000 | 110,000 |
| Rome, high up | 4.1 ms | 3.9 ms | 141,000 | 94,000 |
| Circus | 1.4 ms | 1.2 ms | 112,000 | 65,000 |

A third or more of the triangles is gone, but most of the time is still there. So the triangles are not what costs most; the painting of the pixels probably is. I did not test that further.

## 2. Far roofs

**Nothing missing, nothing flashing.** I flew once round Rome and once round Baghdad, up and down between 100 and 400 m, 120 steps each. At every step the same camera was drawn with the short list and with all triangles.

- Baghdad: no pixel clearly different.
- Rome: at most 32 of 1.1 million pixels clearly different, thin specks on edges. Not something you can see.
- Below about 150 m the far roofs are drawn tile by tile, so there the short list plays no part.

**Making the list again** costs about 1 ms (median 0.7 to 1.2). It happens in about one frame out of three in a quick move.

| 300 frames, 1400 x 788 | longest frame with a new list | longest frame without |
|---|---|---|
| Rome, turning | 27.0 ms | 28.8 ms |
| Rome, zooming | **38.4 ms** | 31.9 ms |
| Baghdad, turning | 24.4 ms | 24.2 ms |
| Baghdad, zooming | 30.2 ms | 29.8 ms |

## 3. The ground while zooming

I filmed 300 m to 40 m and back in Rome, Florence, Constantinople and Venice (160 pictures each). I also stepped over every whole zoom from 14 to 19 with a still camera. The table gives the share of the picture that changes in the worst single frame after that step.

| | zoom 17, out | zoom 17, in | zoom 18, in / out | zoom 19, in / out |
|---|---|---|---|---|
| Rome, check 51 | 5.6% | 0.8% | 3.4 / 3.3% | 0.2 / 0.3% |
| Rome | **0** | **7.1%** | 3.4 / 3.3% | 0.3 / 0.4% |
| Florence, check 51 | 1.6% | 0 | 0.2 / 1.3% | 1.4 / 1.4% |
| Florence | **0** | **1.8%** | 0.2 / 1.3% | 1.4 / 1.4% |
| Constantinople | 0 | **4.1%** | 1.5 / 1.5% | 2.1 / 2.1% |
| Venice | 0 | 0.7% | 0.2 / 0.2% | 0 / 0 |

- **Zooming out over zoom 17 is cured.** Under 17 nothing changes any more.
- **Zooming in over zoom 17 now jumps** (faults.webp, 1). Constantinople's meadow changes from sand to green in one frame, about 190 m up. This is new.
- **Zoom 18 and 19 still change in one frame**, both ways, as much as in check 51.
- No tree or person jumps in any of the four films.

**Cause of the new jump:** from 17 on, `holdPattern` gives back MapLibre's own fade. Coming from below, that fade starts with the pattern at double size, but the held pattern was at normal size. I tried this in my browser only, no file was changed:

```js
if (step >= HOLD_UNDER) {
  const c = own();
  return step === HOLD_UNDER && c.fromScale === 2 ? { fromScale: 1, toScale: 1, t: 1 } : c;
}
```

With it, Rome, Florence and Constantinople change by 0 at zoom 17, in and out. Zoom 18 stays as it is.

**Paving**
- **Florence: yes, it blends now.** Map and street stones have the same colour and the same worn patches. The stones are a little warmer and have more thin lines, but the square no longer turns into another one.
- **Constantinople:** blends just as well.
- **Venice: it blends, but it does not fit** (faults.webp, 2). From high up the brick is gone: San Marco and the quays are now nearly white, and the town loses its warm floor. As far as I know San Marco was still paved with brick in 1500; I did not look that up. Give Venice the brick pattern back from high up, and a brick tint to the street stones close by.
- **Rome** has no slabs, so nothing changed: the streets still go from grey to nearly white between 150 and 100 m.

## 4. At the water

- **Baghdad's landing is back** in the start view (faults.webp, last pair). It is a plain pale shape with straight edges, and a small grey-green strip shows at the end of the bridge. Good enough from that height.
- **Paris:** the grass strip on the quay and at the Greve is gone, the paving runs to a narrow bank. Better.
- **Florence:** no grass at the end of the bridge any more. Better.
- **Hormuz and Carthage:** the pebbles are gone where the street runs, on the beach by the pier and on the causeway, so there is a smooth patch. Not odd.
- **Venice:** the edges are as they were.

Nothing bare or broken seen at the water, from the plan's own views and from 170 m.

## 5. Start views

All 13 load without errors (sheet.webp). Baghdad changes most (0.8% of the picture: landing and streets). The others change 0.4% or less, mostly people.

One difference I cannot explain: in **Constantinople** the long pale building left of the street lost the pen lines on its roof and its cornice (faults.webp, 3). Three times out of three on this build; both check 51 pictures have them. It looks calmer, but it is a simpler drawing, so please check that it is meant.

## What I would do first

1. The one-line cure for zooming in over zoom 17.
2. Venice's brick.
3. Constantinople's building: is that on purpose?
4. For speed, look at how the far roofs are painted, not at their number of triangles.
