# Check 64: the dip, loading order, Baghdad's new view

Build `b3c278f38` against `dabe7e530`. Mac GPU, headless Chromium (called Chrome) and Brave, muted, 1672 x 941. For parts 1 and 2 the preview page was bundled into my own folder and served compressed with one speed limit for everything, as in check 63.

## 1. The dip

| Flight | Biggest drop in tilt between frames | Biggest rise of the camera close to the ground | Frames with the camera under the ground |
|---|---|---|---|
| Rome, 1.5 MB/s, three times | none | none | 0 |
| Rome, full speed | none | none | 0 |
| Isfahan, 1.5 MB/s | none | none | 0 |
| Rome, 400 kB/s | none | 9 m at 520 m up | 0 |

Read from the camera on every drawn frame until landing. **The dip is gone**, and I saw no hole and no brown screen.

**What is left in its place: a hop.** When the hills arrive (6.2 to 6.4 s after the click at 1.5 MB/s), the Colosseum jumps up to its height first and hangs in the air above its own ring; within half a second the ground follows, and the picture jumps because the ground comes 40 m closer. Caught in two of the three films at 1.5 MB/s. In the full-speed film the ground jumps too, at 5.6 s, but no frame shows the Colosseum floating. Raising both in the same frame would remove the odd part.

Isfahan: at 2.6 and 2.7 s the height the flight aims for steps by 220 and 256 m, with the camera still 7 to 9 km up. Nothing seen in the film at two pictures a second.

## 2. Loading order

Rome, seconds after the click unless it says otherwise:

| | 400 kB/s before | 400 kB/s now | 1.5 MB/s now | Full speed now |
|---|---|---|---|---|
| Land visible, since opening | 8.7 | 8.7 | 2.5 | not looked at |
| Hills asked for | about 1 | 2 | 0.4 | 0.2 |
| Hills all in | about 17 | 13 | 7.9 | 6.6 |
| `people.bin` asked for | about 0 | 13 | 7.9 | 6.9 |
| Town stands | 16 | 14 | 7.9 to 8.4 | 7.2 |
| First people fade in | not measured | 20.7 | 10.2 | 7.7 |

- The order works: `people.bin` starts right after the last hills. At 400 kB/s the town stands 2 s sooner, in one run each.
- **On a fast line people fade in half a second after landing**, not before. At 400 kB/s the street is empty for almost 7 s, at 1.5 MB/s for about 2 s.
- **Land does not show sooner.** `people.bin` was never asked for before the click in check 63 either, so it did not hold up the land. What shares the line there is the town code (473 kB). At 400 kB/s there is still a blue wash until 8.7 s, and plain green between 5 and 7.5 s after the click.

## 3. Baghdad's new start view

Much better than the old one: a market, a bridge with people, the gate, two walls, and the round town behind. The same picture in Chrome and Brave (0.1 % of the pixels differ clearly).

| ms per frame while turning, middle / slowest 5 % | New view | `high` |
|---|---|---|
| Chrome | 18.8 / 23 to 26 | 20.6 / 26 to 30 |
| Brave | 21 / 77 | 22 / 61 |

An earlier Brave run gave 53 and 36 ms in the middle; it was not repeated by the next run, so Brave's numbers are shaky.

- **Main fault: the houses in front are the simple ones.** From 50 to 58 m up, the near houses lose their courtyard arcades, carpets and roof edges. At 64 m, the opening picture, every house in front is a bare box with a hole. Below 48 m they are lovely. Keeping the full houses for the first two rows up to about 70 m would lift this picture most.
- No stalls in walls or water.
- Ring of houses left and right: there at 64 m. Climbing, it fades in between 45 and 50 m in about a second, as a fine speckle; descending it is still there at 43 m and gone at 40 m. No popping. Between 40 and 45 m there is bare sand on both sides behind the wall.

### Rome near the Circus

- **Clear gain:** looking south-east from 70 and 89 m, a large bare brown plain behind the Circus is now full of houses.
- The switch does not happen at 45 m there but at about 63 m above the ground under the camera. So from 45 to 63 m the bare plain is still in view. Probably the height is counted from another ground level than that of the valley; not looked into.
- They fade in between 63 and 68 m and out between about 60 and 55 m; no popping.

| ms per frame, middle | 40 m | 50 m | 70 m | 89 m |
|---|---|---|---|---|
| South-east, before | 13.2 | 14.0 | 14.4 | 14.5 |
| South-east, now | 14.0 | 14.3 | **16.9** | **16.7** |
| North-west, before | 13.4 | 13.8 | 14.1 | 14.1 |
| North-west, now | 14.1 | 14.3 | 13.7 | 13.7 |

About 2.4 ms more where the houses came back. Climbing and descending never gave a gap over 36 ms, before or now.

## 4. Astra, one picture at a time

**Baghdad, new view: 8.** The eye goes to the bridge. Most computer-made, in pixels of 1672 x 941:

1. Market, about (1020, 800): stalls and tiny people repeat and look pasted on.
2. Wall, about (760, 455): stones and towers too even.
3. River, about (1300, 620): white strokes in regular lines.

Its one change: a market with more variety and clearer activity.

**Carthage, present view: 8.** Astra's one change: camera down to 2 or 3 m above the water, with a mooring post, ropes or amphorae in front. I tried the idea in the browser at 10 m, as low as the map let me go there: **the round harbour is already lost**, it becomes a flat strip, and lower would be worse. What does work is the camera over the causeway, looking along it to the island:

`eye 10.32634, 36.84675, 30 m up, bearing -173.7, pitch 74, fov 60`

The causeway leads to the tower, the island is clearly round, the ring of sheds closes behind it, and two ships stand large in front. At 14 m the people and jars on the causeway become readable but the ring is nearly gone. Its decks and the causeway are still rather empty. Astra has not seen these try-outs.

No historical errors it was sure of in either picture. I did not check the history myself.

## What I would do first

1. Full houses in front in Baghdad's opening view.
2. Carthage's camera over the causeway.
3. Colosseum and ground up in the same frame.
4. The height for the Circus counted from the valley floor.
