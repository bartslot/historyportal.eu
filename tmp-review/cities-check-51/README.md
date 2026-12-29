# Mac check 51, build f6bf6faf1, against check 50 (fbed26340)

Headless and muted, on the Mac's graphics chip, Chrome and Brave, 1672 x 941. Own server on port 5347; the other servers were left alone. The preview copy was clean, nothing was missing.

## 1. Frame time

Middle value / slowest 5%, in ms. The camera turns slightly while timing.

| view | check 50, Chrome | now, Chrome | now, Brave | triangles before | now |
|---|---|---|---|---|---|
| Baghdad, start | 22.6 / 23.5 | **20.5 / 21.5** | 20.4 / 21.0 | 1,132,000 | 926,000 |
| Baghdad, high | 16.6 / 17.3 | 15.2 / 15.8 | 15.0 / 15.2 | 808,000 | 710,000 |
| Baghdad, moat | 15.2 / 15.9 | 15.0 / 15.6 | 14.9 / 15.6 | 734,000 | 596,000 |
| Rome, high up | 17.8 / 18.2 | **15.7 / 16.1** | 15.8 / 16.3 | 594,000 | 550,000 |
| Rome, Circus | 20.1 / 20.8 | **17.3 / 17.9** | 17.3 / 17.8 | 655,000 | 579,000 |
| Rome, Tiber | 15.4 | 14.0 / 14.6 | 13.9 / 14.1 | | 557,000 |
| Rome, start | 16.3 | 16.3 / 17.4 | 16.2 / 17.0 | | 515,000 |

So 2 to 3 ms faster in the three heavy views. Rome's start view did not change. Baghdad's start view and the Circus are still over the 16.7 ms of 60 pictures a second.

What a frame gets shorter when one group is hidden (Chrome, check 50 -> now). Under about 0.5 ms means nothing, and the parts do not add up exactly.

| hidden | Baghdad, start | Rome, high up | Circus |
|---|---|---|---|
| trees | 4.6 -> about 3 | 3.6 -> 1.9 | 5.4 -> 3.3 |
| far roofs | 4.2 -> 3.6 | 4.1 -> 4.1 | 1.3 -> 1.4 |
| the map's own ground | 4.1 -> 3 to 3.7 | 3.6 -> 3.3 | 1.4 -> 1.0 |
| houses | 2.6 -> 3.8 | 2.6 -> 2.5 | 1.4 -> 2.5 |
| streets and banks | 2.6 -> 1.5 | not drawn | 0.4 -> not drawn |
| pen lines | 1.6 -> 1.1 to 1.4 | 1.5 -> 1.2 | 0.9 -> 1.0 |
| monuments | nothing | 1.3 -> 1.2 | 2.5 -> 2.6 |
| the whole town | 15.4 -> 13.5 | 11.3 -> 9.6 | 13.7 -> 11.0 |
| a quarter of the pixels, frame time | 17.8 -> 14.5 | 12.4 -> 10.9 | 16.5 -> 12.1 |

Baghdad was measured twice. In the first run the far roofs gave an impossible value (hiding them made it slower), so that cell is from the second run. The trees gave most of the gain. The far roofs lost few triangles and hardly any time: high above Rome they are now the biggest group. The houses saved more when hidden than last time in Baghdad and at the Circus; I did not find out why.

## 2. Slow zoom, 300 m to 40 m and back

160 pictures each in Rome, Baghdad and Florence.

- **Trees or people that jump in one frame: none** in any of the three.
- **Trees changing to the lighter drawing: I could not see it happen** in the films. Beside each other as stills, Rome's pine grove is a little flatter and darker with the light drawing (1.5% of the picture changes clearly, Baghdad 0.2%, Florence 0.3%).
- **Street stones between 150 and 100 m: they fade in evenly, without a jump, but in Florence you can see it.** The square changes from big grey slabs to pale worn stone, because the map's own paving below has another pattern and colour (faults.webp, 2). In Rome the streets get paler with a darker edge; in Baghdad there is little to see.
- **One real jump: Rome's meadows while zooming out.** At about 225 m the ground changes in one frame to another drawing: other tufts, paler green (faults.webp, 1). Zooming in, the same change is a soft fade. I have no film of this on check 50, so I cannot say it is new.
- The counter found other blocks that change quickly (Rome 61, Baghdad 144, Florence 22). The ones I enlarged, apart from the meadow, were ordinary movement of the picture. I did not enlarge all of them.

## 3. Water

**No cracks or dots seen.** I drew the water alone over bright magenta in Baghdad, Venice, Rome, Paris and Florence, from low and from high, six small camera steps each, on both builds. Any gap would show magenta. No pixel turned towards magenta compared with check 50; at most 10 pixels in a picture changed clearly at all (Venice, low).

Rome's Tiber proves nothing here: it has no water cells of its own, it is the flat water of the map.

The shore and water mesh went from 166,000 to 45,000 triangles in Baghdad's start view and from 17,800 to 13,000 in Venice.

## 4. Memory, Rome to Paris

| | check 49 / 50 | now |
|---|---|---|
| Chrome, peak of the page | 2356 to 2517 MB | 2409, 2453, 2563 MB |
| Brave, peak of the page | 2948 to 3252 MB | 2662, 2804 MB |

Chrome is the same as before. Brave is 150 to 600 MB lower. A fourth Chrome run gave only two readings and is left out.

Buffers, all page and helper threads, before -> after a forced clean-up:

| | 2 s after the click | 7 s after |
|---|---|---|
| Chrome | 998 -> 666 MB | 963 -> 634 MB |
| Brave | 1379 -> 549 MB | 621 -> 470 MB |

In Brave more than half of the buffers at 2 s is waste waiting to be cleaned up, most of it in the page (895 -> 370) and the map's helper (378 -> 151).

## 5. Start views and Astra

All 13 load without errors (sheet.webp). One thing is missing against check 50: **the paved landing at Baghdad's bridge** (faults.webp, 3). It belongs to the street mesh, which is no longer drawn from that height, and the map has nothing there, so the bridge now ends in grass. It comes back when you zoom in. In the other towns 0.2% of the picture or less changed clearly; the four I enlarged (Cairo, Carthage, Paris, Venice) had nothing broken.

Astra, four sheets in different orders, mean mark:

| town | mean | mean place | marks | places | check 50 |
|---|---|---|---|---|---|
| Babylon | 9.47 | 1.2 | 9.6, 9.5, 9.5, 9.3 | 1, 1, 2, 1 | 9.32 |
| Isfahan | 9.22 | 2.8 | 8.7, 9.3, 9.7, 9.2 | 6, 2, 1, 2 | 9.22 |
| Alexandria | 8.82 | 5.2 | 9.1, 8.7, 9.1, 8.4 | 3, 5, 4, 9 | 8.60 |
| Constantinople | 8.80 | 5.0 | 8.5, 8.3, 9.3, 9.1 | 7, 7, 3, 3 | 8.65 |
| Florence | 8.75 | 5.5 | 9.0, 8.5, 8.7, 8.8 | 4, 6, 6, 6 | 8.77 |
| Rome | 8.68 | 6.0 | 8.8, 8.9, 8.5, 8.5 | 5, 4, 7, 8 | 8.10 |
| Venice | 8.35 | 7.0 | 8.1, 9.1, 7.2, 9.0 | 9, 3, 12, 4 | 8.78 |
| Baghdad | 8.35 | 6.5 | 9.3, 7.2, 8.0, 8.9 | 2, 10, 9, 5 | 7.40 |
| Paris | 8.12 | 8.5 | 8.3, 8.0, 7.5, 8.7 | 8, 8, 11, 7 | 8.53 |
| Cordoba | 7.98 | 9.0 | 7.4, 7.7, 8.9, 7.9 | 11, 9, 5, 11 | 8.20 |
| Cairo | 7.40 | 11.2 | 7.0, 7.0, 7.8, 7.8 | 12, 11, 10, 12 | 7.72 |
| Hormuz | 7.30 | 11.2 | 7.6, 6.8, 6.8, 8.0 | 10, 12, 13, 10 | 7.12 |
| Carthage | 7.20 | 11.8 | 6.7, 6.4, 8.2, 7.5 | 13, 13, 8, 13 | 7.93 |

Single marks for the same picture differ by up to 2.1, so small moves mean nothing. Baghdad went up most (7.40 -> 8.35), Carthage down most (7.93 -> 7.20), while Carthage's picture hardly changed.

Her most useful change for the three lowest:
- **Carthage:** show the round war harbour (named in three of four answers), with Byrsa hill behind it.
- **Hormuz:** show that it is a bare island, with its barren hills. She also asks for a Portuguese fort: **leave that out**, the Portuguese came in 1507 and the picture is 1500.
- **Cairo:** put the Citadel on the skyline (three of four answers), with clearly Mamluk domes and minarets.

## What I would do first

1. Fade Rome's meadow when zooming out, as it already does when zooming in.
2. Give the map's own paving the colour and pattern of the street stones, Florence first, and draw Baghdad's bridge landing in the map too.
3. For speed: far roofs from high up, then Baghdad's houses.
