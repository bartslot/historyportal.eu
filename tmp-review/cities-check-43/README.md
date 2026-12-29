# Check 43: Notre-Dame's west front, and the five points of check 42

Build `87550c9a2`. Mac, headless, muted, Metal; "Chrome" is Playwright's Chromium, Brave the installed app. sheet.webp: all 13 start views, 10 s after landing, plus Paris `river`. faults.webp: what is still wrong, and two things solved.

## 1. The five points

| | |
|---|---|
| Rugs | **Solved.** Full colour in the start views of Baghdad and Babylon and from above in Cairo; none half gone in those views. |
| Jars | **Solved** at normal distance: rings and shadow. Enlarged, the body still has no outline, only the two rings. |
| Cairo, bare wall | **Mostly solved.** Square, minarets and dome are open. A house still fills the right edge, about an eighth of the width, now with windows. |
| Paris, west front | **Solved.** Unmistakably Notre-Dame. |
| Cordoba, doors | **Solved.** Red and pale stones read well from the start view. |

## 2. Notre-Dame from near and far

Pictures from 20, 22, 40, 45, 62, 110, 200 and 450 m and both sides; films of 120 pictures each: pulling back from 28 to 504 m (Chrome) and sliding past the front at 34 m (Brave).

- No flicker, nothing sinking into the wall, and no jump between near and far detail in the pictures I looked through.
- **No house in the square.** A clothes stall stands in the middle of the Rue Neuve, just before the square, and takes about a quarter of its width.
- **From 20 m the doors hold up only partly.** They read as doors, but they are the plainest thing in the picture:
  1. The arches are round; Notre-Dame's are pointed. This matters most, it makes the front Romanesque.
  2. Two thin loose lines cross each arch, running over the rings.
  3. The doors are flat brown squares and the field above them is blank. Hinges, planks and a band of simple figures would do.
  4. The kings are one bottle shape repeated. Three or four different outlines would be enough.
- A row of small empty tables stands along the front. They look unfinished; I do not know what they are meant to be.

ChatGPT, asked separately about the close views, also put the blank, round doors first and the kings third. It also finds the arches too heavy and the stonework too regular, like brick.

## 3. Trees in water

Every tree in the 13 plans tested against the water areas of its town (Cairo has none; Rome's narrow streams are lines and were not tested):
- Paris 0 (was 0), Florence 0 (was 8), Baghdad 0 (was 46).
- **Venice 11, unchanged.** Up to about 2 m from the bank in the six I measured. One stands clearly in a side canal by the Grand Canal: 12.332891, 45.436035. Same filter as Florence and Baghdad should do it.
- The other towns 0.

## 4. Flights

Single flights from a fresh page, two each, longest stop in ms (from 50 up):

| | Chrome | Brave |
|---|---|---|
| Paris | none, 86 | 68, 77 |
| Cairo | 81, 69 | 52, 75 |
| Cordoba | 67, 64 | 54, 54 |
| Venice | 62, 51 | 66, 64 |

None after landing. Many of these (in Brave most) come at the very start, before the map has moved. Town visible 2.8 to 4.0 s after the start, landing after 7.05 s.

## 5. Memory: Venice or slow growth? Neither

One page, no reload: Venice, Rome, Cairo, Venice, Paris, Babylon, Venice, Cordoba, ... Page memory in MB, 5 s after landing:

| | Venice 1 | Venice 2 | Venice 3 | Venice 4 |
|---|---|---|---|---|
| Chrome | 1,660 | 2,067 | 2,255 | |
| Brave | 1,852 | 2,453 | 1,574 | |
| Chrome, second run | 1,899 | 2,276 | 2,076 | 2,202 |
| the same, after a forced clean-up | 1,508 | 2,058 | 1,751 | 2,036 |

- Venice is not heavier than the others: Cairo and Paris land in the same range.
- The first visit is lower because no other town is loaded yet. From then on two towns are, and after a clean-up the page stays between 1.3 and 2.1 GB without climbing over ten flights.
- What looked like growth is mostly waste the browser had not cleared yet. Highest peak 3.2 GB in Chrome, 3.5 GB in Brave (Cairo). Graphics 1.6 to 2.2 GB, level.
- Ten flights say nothing about an hour of use, and the peak is still a lot for a school laptop with 8 GB.

## 6. Astra

**Strong:** Isfahan 9, Constantinople 8.8, Florence 8.7, Venice 8.5, Alexandria 8.3.
**Good:** Cordoba 8.0, Cairo 7.8, Baghdad 7.7, **Paris 7.6**, Hormuz 7.4.
**Weak:** Rome 6.8, Babylon 6.6, Carthage 6.2.

This is the second asking. In the first, Astra took the empty corner of my sheet for part of Venice's picture; there Paris got 8.6 (5th), Rome 8.4 (6th), Babylon 8.2 (7th), Carthage 6.3 (12th). So Rome and Babylon are uncertain; Carthage is weak in both, and Paris is no longer last.

One change each:
1. **Carthage:** the view built around the two harbours and the Byrsa hill, with a temple. (The round harbour is there, but low and far off.)
2. **Babylon:** the blue Ishtar Gate and the Processional Way. The gate would have to come into view where it really stood, not be moved.
3. **Rome:** a forum with temples and columns near the Colosseum. Its remark that tiled roofs are medieval is wrong; Roman houses had them.

Most like a computer: (1) small, spotless, same-looking people: Cairo, Baghdad, Hormuz; (2) houses like interchangeable blocks: Carthage, Babylon; (3) streets and roofs too tidy: Rome, Paris.
