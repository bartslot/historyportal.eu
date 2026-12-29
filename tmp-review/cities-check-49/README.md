# Mac check 49, build b7c98cb47

Headless and muted, on the Mac's graphics chip, Chrome and Brave. The preview copy was clean, nothing was missing. Own server on port 5347; the :5197 server was left alone. Rome, Hormuz and Baghdad were first shot and timed on the old build (ff9335c3f), to compare with.

## 1. Memory, Rome to Paris

**The helper workers now go home early.** Three Chrome runs, every worker asked for itself about every 0.1 s (numbers every quarter second); time after the click:

| | run 1 | run 2 | run 3 | check 48 |
|---|---|---|---|---|
| all four at work, highest | 767 MB | 785 MB | 704 MB | 715 to 810 MB |
| only one left from | 1.7 s | 1.9 s | 2.0 s | never, all four stayed |
| none left from | 2.5 s | 2.4 s | 2.8 s | 3.5 s |

Three of the four stop within about a quarter second of each other. In run 2 one was seen to go before the other two. The last holds 95 to 140 MB until the ships are worked out.

**The page's process at its highest**, read every half second:

| | before the click | peak | peak in check 48 |
|---|---|---|---|
| Chrome, four runs | 1540 to 1650 MB | **2356, 2490, 2512, 2517 MB** | 2856, 3003 MB |
| Brave, one run | 1960 MB | **3252 MB** (at 2.9 s) | 3265 MB |

- **Chrome is about 0.45 GB lower.** The peak comes at 1.9 s, close to when the helpers go.
- **Brave is not better.** Its peak comes later, when three helpers are gone already. 2.08 GB of it is array buffers. That is one run; whether those buffers are in use or only waiting to be cleared, I did not find out.
- One Chrome run broke off early and is left out.

**A town clicked while another is being built** (Chrome): Paris then Hormuz after 0.7, 1.3 and 1.7 s; Hormuz then Paris after 0.9 and 1.5 s; Rome then Paris after 1.2 s. The second town came in whole each time: as many meshes, the same ships and people as when flown to by itself, triangles within 0.3%. No errors in the console.

## 2. Hormuz, second visit

**The stop at the ships is gone.** All 56 ships are there: the same 177,120 triangles and 19,772 pen pieces as before, now in 8 meshes plus the pen, all with a ready sphere.

| | longest stop, Chrome (3 runs) | longest stop, Brave (3 runs) | ships shown before landing |
|---|---|---|---|
| second visit | 48, 47, 47 ms | 48, 48 ms, none | 5.7 to 6.1 s |
| second visit, check 47 | 132, 73, 134 ms | 55, 77, 80 ms | 5.8 to 6.0 s |
| ready page | none | none, none, 51 ms | 5.8 to 5.9 s |
| cold page | 67, 69, 66 ms | 71, 69, 69 ms | 5.6 to 5.8 s |

Only stops from 45 ms are counted. The stop on a cold page is at the click itself, as before. None after landing.

## 3. Baghdad, the new start view

**Yes, it is clear at a glance that this is a round city**: moat, two walls, ring of houses, open court with the palace in the middle.

- **Flicker:** very low. Roofs in the ring 0.03 to 0.13%, houses outside the ring 0.01 to 0.03%, near roofs 0.2%. The far roofs of the old view were 1.7 to 1.9%. Chrome and Brave the same.
- **Frame time:** 22.1 ms in Chrome, 22.3 in Brave, at 1672 x 941. That is over the 16.7 ms of a smooth 60 pictures a second. The old start view took 14.6 ms. It draws 1.25 million triangles, against 0.80 million, and is the heaviest of the views I timed. The slowest in Rome is 20 ms. On a school laptop this will be felt.
- **No stop** of 45 ms or more on the way in or after.

Faults (faults.webp):
1. **The green of the court pops in on landing.** The court is bare for the whole last part of the flight; at 7.1 to 7.2 s, as the camera stops, the green is there from one picture to the next, also between the two walls. I did not trace the cause. The green also ends in straight lines left and right, so it reads as a wedge in the round court.
2. **Two kinds of houses meet at a hard line** in the ring: the drawn quarter behind the gate is dense and white, left and right of it stand loose brown outlines on bare ground. From this height it is the first thing one notices after the circle.
3. **The horizon has a pale band with a straight lower edge**, the same kind as Carthage had. The new sea colour is only for towns by the sea.

Also: the picture is pale all over, with little contrast between the walls and the houses.

**View "moat"** (the old start view) looks as good as before, at 14.7 ms.

## 4. Carthage, Hormuz and Rome

- **Carthage:** all three faults are gone. No loose lines on the water, the piece above the stern is away, and the sea runs softly into the hills. One tiny brown tip of a ramp still sticks out of the water at the left bank.
- **Hormuz:** four views laid over the old ones. The picture is the same; the horizon out at sea is slightly darker, which you see only side by side.
- **Rome:** nine views laid over the old ones, among them the ground between the hills and the river from three heights. No visible change: from high up, at most 1% of the picture differs, and only very slightly. In the street views up to 0.6% differs.
- **Rome's frame time** is the same: from high up 17.7 ms, was 17.7; Circus Maximus 20.1, was 20.0.
- Seen in passing, and not new: from high up the Tiber is pale inside the plan and blue outside it, with a hard join.

## 5. Astra, all 13 in one group, four orders

The same four orders as in check 48, so every town's average place on the sheet is the same.

| town | mean mark | mean place | marks | places | mean in check 48 |
|---|---|---|---|---|---|
| Isfahan | 9.10 | 2.8 | 9.0, 9.1, 9.0, 9.3 | 1, 2, 6, 2 | 8.95 |
| Constantinople | 9.03 | 3.2 | 8.9, 9.3, 9.5, 8.4 | 2, 1, 2, 8 | 8.85 |
| Florence | 9.03 | 3.5 | 8.5, 9.0, 9.4, 9.2 | 5, 3, 3, 3 | 8.85 |
| Babylon | 8.93 | 4.5 | 8.3, 8.7, 9.2, 9.5 | 6, 6, 5, 1 | 9.22 |
| Venice | 8.75 | 5.2 | 8.0, 8.8, 9.3, 8.9 | 7, 5, 4, 5 | 8.95 |
| Paris | 8.65 | 6.0 | 8.7, 8.9, 8.0, 9.0 | 4, 4, 12, 4 | 8.55 |
| Rome | 8.43 | 6.2 | 8.8, 8.4, 9.6, 6.9 | 3, 8, 1, 13 | 8.78 |
| Alexandria | 8.32 | 8.0 | 7.8, 8.0, 8.9, 8.6 | 8, 10, 7, 7 | 8.78 |
| Cordoba | 8.22 | 8.2 | 7.1, 8.5, 8.6, 8.7 | 11, 7, 9, 6 | 8.55 |
| Carthage | 7.88 | 10.0 | 7.3, 7.8, 8.8, 7.6 | 10, 11, 8, 11 | 7.50 |
| Cairo | 7.70 | 10.5 | 7.4, 7.2, 8.4, 7.8 | 9, 13, 10, 10 | 7.03 |
| Hormuz | 7.62 | 11.0 | 6.5, 8.1, 7.8, 8.1 | 13, 9, 13, 9 | 7.35 |
| Baghdad | 7.50 | 11.8 | 6.8, 7.6, 8.2, 7.4 | 12, 12, 11, 12 | 6.40 |

**Baghdad went up most, by 1.1**, but is still last. Cairo's picture did not change and went up by 0.7, so a difference under about 0.7 says little.

What it asks for in the lowest four:
- **Baghdad** (all four rounds): the circle is seen now. It wants the walls, gates and palace nearer and clearer, and the roads to the centre visible. A lower and closer camera that still keeps the circle, and stronger lines on the walls, would answer that.
- **Hormuz** (two rounds): clearly an island, with a fort and more shipping. It names a Portuguese fort; that was begun in 1507 and does not belong in 1500.
- **Cairo** (three rounds): clustered domes and minarets, a denser bazaar street.
- **Carthage** (three rounds): the Byrsa hill behind the harbour, and more activity on the quays. Two rounds again ask for the round harbour that fills the picture.
