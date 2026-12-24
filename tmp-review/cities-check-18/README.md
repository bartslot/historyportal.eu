# Cities, check 18

Build `7157ef1a1` against `13579ec96` (check 17), on the same Mac. Real flights from the overview, headless and muted, 1400 x 788. No repo code changed, no pictures made with AI.
Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| Bare paper on tiled roofs | **Good up close: reads as unpainted paper.** Too much of it on Cordoba's middle distance, where roofs look worn |
| Does it crawl or flicker? | No, the patches stay on their tiles in Cordoba, Rome and Venice |
| In the distance | Fades calmly, no speckle |
| Cordoba | The biggest gain of this round; Astra 8, the highest mark so far |
| Isfahan | Now built up like the reference, but the blue mosque is small and the trees are one green wall |
| Alexandria | The nets are nets. The ground in front is still bare |
| Baghdad's and Rome's corners | Roof corner solved, Rome's sliver gone. Baghdad keeps one white strip, 87/72 to 98 |
| Isfahan's `market` | The saw-toothed line is gone, the sand is calm |
| Longest stop in flight | 0.3 to 0.9 s, differs from flight to flight; **not caused by the new drawing code** |
| Opening the page | Two stops, 0.8 and 0.9 s |
| Brave | Same picture; 45 instead of 60 to 70 frames a second in flight |
| Astra | Cordoba 8, Isfahan 7, Alexandria 7, Rome 7 |
| Weakest towns now | Alexandria, Isfahan, Carthage |

## 1. Bare paper on the roofs

- **Up close** (Constantinople 17/76 and 30/62, Venice 73/46, Rome 20/24): a crisp dried edge, the pen's tiles run on over it. This is what a hand does.
- **Paris 8 to 33 / 47 to 57:** one patch takes nearly the whole roof. It still works, but it is at the limit; half the size would be better.
- **Cordoba, middle distance** (25 to 40 / 58 to 66, 55 to 75 / 50 to 60): nearly every roof has patches of about the same size. Together they read as weathered, a little as melting snow. Fewer roofs with a patch, and some roofs with none, would solve it.
- **The colour** is pale pink rather than paper. Beside the walls, which are nearly white, that is right for me.
- **Moving:** eight steps of 0.15 degree and, in Cordoba and Rome, eight small steps forward, 0.25 s apart (`roofs-moving-*.webp`). The patches do not move over the tiles. Four steps back up to 1.6 zoom levels: they fade out, no speckle. Stills cannot show everything between two frames.

## 2. The three new views beside their references

- **Cordoba.** Court with trees, saw-tooth roofs and tower together at last. Missing: the river with the bridge, and the oranges. The lower half is roofs without a clear way in; the lane (62/85) could be wider or lie further forward.
- **Isfahan.** The bazaar's vaults lead to the gate and the square, as in the reference.
  - The blue mosque is only 5 % wide (49/21), the palace at 65/20 is a pale block. In the reference they are three times as large. Lower and closer would help most.
  - 72 to 100 / 35 to 90: some twenty trees with the same outline and green, one wall. The reference has five slim poplars with garden between them.
  - 32 to 82 / 87 to 100: a large empty roof in front.
- **Alexandria.** Net, boat and donkey are good.
  - 62/98: the donkey is cut off by the lower edge; what is left is a dark triangle.
  - 10 to 40 / 75 to 100: still bare ground.
  - 63/64: the grey stripes over the grass by the boat are still there.

## 3. Faults

No black pixels.

### New

- Paris 38/93: a man's head pokes through the red awning (last time a white one through the green).
- Hormuz 69/90: someone in blue bends straight through the boat's side.
- Rome 41/97: a brown lump at the wall, a cut-off person or stump.
- Baghdad 87/72 to 98: the white strip along the wall corner was there before; in this view it stands out most.

### People

- Venice: calm, natural groups, nobody with straight arms any more. 89/82: the half awning out of the wall is back.
- Rome: good spread, no floating head. Paris: fine but for that one head. Alexandria: good at the boats and at the stall.

### Still there

- Rome 70/82: the flat red patch, paler now. Babylon 65/63: the blurred band. Cairo 56/43: the ragged brown bundle. Constantinople 51/14: a rider without a readable horse.

### Solved

- Baghdad's roof corner (30/75), Rome's white sliver, Isfahan's toothed line, Alexandria's boards, Rome's rag in the doorway, Venice's and Paris's stiff arms, Cordoba's dashed line and big sack.

## 4. Weakest three, and the one change for each

1. **Alexandria:** the reference is a street with columns running to the lighthouse, ours is a beach. **Fill the front left with a low wall, a courtyard or a roof edge**, so the eye starts from something.
2. **Isfahan:** **bring the mosque and palace nearer**, and thin the trees to five or six poplars.
3. **Carthage:** all one beige. **Give a third of the houses the reference's yellow walls**; the temple hill comes after that.

## 5. Speed

First visit, every shader made unique, a click 3 s after the page is ready. The Mac was busy with other programs tonight.

| Flight | Longest stop, each flight (ms) | Frames a second |
|---|---|---|
| Rome | 778; 462 | 62; 64 |
| Isfahan | 761; 328 | 63; 68 |
| Carthage | 734; 446 | 66; 72 |
| Cordoba | 885; 1517 on a very busy Mac; else 332 to 782 | 59 to 72 |
| Cordoba, Brave | 424 | 45 |
| Isfahan, Brave | 343 | 45 |

- The first four flights all had a stop of 734 to 885 ms shortly before landing; in check 17 that was 226 to 336 ms. So I flew Cordoba in turn with the new code and with last round's `ink-lines.js`, `roof-look.js`, `street-mesh.js` and `wash-look.js`.

| Cordoba, longest stop in the last part (ms) | |
|---|---|
| New code | 479, 734, 782, 496, 317, 333, 455 |
| Last round's code | 464, 322, 313, 722, 313, 736, 440 |

- **Both have the long stop now and then.** The same work sometimes comes in two pieces of about 250 and 300 ms, and sometimes in one of 700 to 800. Keeping it from landing in one frame is worth more than a lighter roof.
- **Opening the page:** 810 and 896 ms in Chromium, 790 and 979 ms in Brave; ready after 3.7 s.
- **Brave's pictures** of Cordoba and Isfahan differ from Chromium's in under 1 % of the pixels.

## 6. Astra

One picture per chat: a mark, and the one biggest sign that a computer made it.

| Town | Mark | The biggest sign |
|---|---|---|
| Cordoba | **8** | 63/68, roof tiles repeat evenly; a hand would vary, skip or simplify them |
| Isfahan | 7 | 82/58, the trees: the same round blobs and outlines |
| Alexandria | 7 | 58/55, the group by the boat: stiff, merged bodies, repeated poses |
| Rome | 7 | 60/65, the street crowd: many alike, stiff poses |

So the next step for Astra is **people and trees that differ**, no longer the line. The question was asked a little differently than last time (a sign instead of a change), so compare the marks with care.

## 7. The preview

Around midnight the page stopped loading: macOS's own clean-up removes files in `/tmp` that were not touched for three days, and took 875 files out of the preview worktree. I put them back from git, at the same commit. It will happen again: the preview would be safer outside `/tmp`.
