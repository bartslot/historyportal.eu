# Check 42: life on the flat roofs, new Paris and Cairo

Build `f77ce01d1`. Mac, headless, muted, Metal; "Chrome" is Playwright's Chromium, Brave the installed app. sheet.webp: all 13 start views, 10 s after landing from a real flight. faults.webp: the faults and the tried cure.

## 1. Faults

1. **Rugs that are bleached** (Babylon, Baghdad, Cairo). Light blue, ochre and straw turn almost white; red stays. Cause: the rugs are `MAT.plaster` facing up, and `wash-look.js:215` pulls every light flat plaster up to 82% towards the paper (`flatTop`, `pale`). **Cure, tried in the browser:** in `terrace()`, `flat()`: `MAT.cloth, clothUv(Math.abs(s1 - s0), 1, 0, 2)` in place of `MAT.plaster`. The blue and the straw came back.
2. **Rugs the roof comes through** (one in Cairo, one in the start view of Baghdad): only a corner has colour, the rest is an outline. The rug lies one flat piece 6 cm over a roof that is evidently not flat to 6 cm (I take it to be the sag from `hand.js`; not proven). **Cure, tried:** `y = top + 0.26` in place of `0.06` shows both whole. 20 cm more was my first and only try and sits a little high; a smaller step, or laying the rug in pieces that follow the roof, is probably nicer.
3. **Jars** have no pen line and no shadow: pale drops on the roof (Baghdad start view).
4. **Cairo, start view:** the right fifth of the picture is one large bare wall close to the eye. Turn a few degrees left or step forward past it.

Not found:
- nothing floating (poles, washing and mats stand on the roof), nothing sticking through a parapet in the views I took;
- **no flicker**: 8 tiny camera steps over the half rug in Cairo gave the same shape each time, and a slow turn of 36 degrees in Cairo (Chrome) and Babylon (Brave) had no jump;
- **no popping**: pulling away in Babylon, rugs and washing dissolve in dots over about 24 pictures (0.8 s at 30 a second);
- Paris: nobody and no stall in the water. Two stalls and three people stand close to the edge of the bank, on land.

Looked at: start views of all 13; two to four views from above in Babylon, Baghdad, Cairo, Cordoba, Isfahan, Hormuz, Carthage, Alexandria. In the views of Isfahan and Cordoba hardly a flat roof with goods came into the picture, so those two are barely tested.

## 2. Triangles in the start view

| | `9daa40166` | `f77ce01d1` | |
|---|---|---|---|
| Babylon | 673,331 | 695,159 | +3.2% |
| Cairo | 755,187 | 760,410 | +0.7% (new camera) |
| Paris | 771,738 | 783,812 | +1.6% (new camera) |

Draw calls 32, 36, 35 (were 32, 36, 34).

## 3. Flights: all 13 towns after each other, one page, no reload

| | Chrome | Brave |
|---|---|---|
| longest stop, all 13 | **110 ms** (to Cordoba) | **79 ms** (to Venice) |
| Paris (first) | 76 | 60 |
| Cairo | none of 50 or more | 57 |
| Babylon | none | none |
| Rome | none | none |
| Baghdad | 94 | 77 |
| Isfahan | none | 72 |
| Hormuz | 72 | 59 |
| Venice | 62 | 79 |

The other flights had no stop of 50 ms or more, and none had one after landing. Towns stand 3.1 to 4.1 s before landing. These are flights from town to town, with the town before still in memory: not to be compared with the single flights of check 40 (longest 56 ms).

Memory after all 13 (macOS footprint, swapped memory included):

| | start | after 13 | highest on the way |
|---|---|---|---|
| Chrome, page | 654 MB | 2,066 MB | 3,631 MB |
| Chrome, graphics | 582 MB | 1,888 MB | 2,117 MB |
| Brave, page | 629 MB | 3,424 MB | 4,032 MB |
| Brave, graphics | 543 MB | 1,892 MB | 2,193 MB |

At most two towns stay loaded; graphics memory does not climb. The page's memory moves between 1.8 and 2.7 GB five seconds after most landings and is highest at the last town, Venice (3.0 and 3.5 GB). One run each, so I cannot say whether that is Venice or slow growth.

One message in both browsers: `lot P17: walls 0.0 m + 67.1 m under the ground cut to 0.0 + 60.0 (a bad ground height)`. I did not look up which town.

## 4. Astra

All 13 on one sheet: Constantinople, Rome, Venice, Alexandria, Florence, Isfahan, Babylon, Baghdad, Hormuz, Cairo, Cordoba, Carthage, Paris.

In groups: Venice 9.4, Rome 8.9, Cordoba 8.3, Cairo 7.7, **Paris 7.1** / Florence 9, Hormuz 8, Baghdad 7, **Babylon 6** / Isfahan 9, Constantinople 8, Alexandria 7, **Carthage 6**.

Weakest three on the full sheet, one change each:
1. **Paris:** Notre-Dame more prominent and recognisable.
2. **Carthage:** a clear Punic focal point; in the group: the temple on the Byrsa or a walled acropolis over the scene.
3. **Cordoba:** the red and white arches of the mosque in front.

Still most like a computer: (1) repeated, clean building blocks and flat roofs: Baghdad, Babylon, Paris, in the groups also Rome and Constantinople; (2) small people and stalls like tokens: Cairo, Cordoba, Isfahan; (3) smooth water and regular paving: Alexandria, Carthage, Venice, Rome, Florence.

Read with care: the order moves a lot between checks with unchanged pictures (Rome 12th in check 41, 2nd now), and for Paris Astra asked in the group for the Eiffel Tower. Steady: Paris last on the full sheet and in its group, in check 41 and now; Carthage last in its group both times.

My own view: Paris is clearly better than last time. What people know of Notre-Dame is the west front with two towers and the rose window; from the choir side it stays "a church". A start view from the west, over the square, may settle it.
