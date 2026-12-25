# City look, check 31

Build `2f2ff7e0a` (rounds 29-31) compared with check 28 (`c766f4b31`). MacBook M3 Pro, headless, muted, 1400x788, first visit. No repo code changed, no AI pictures. Places are percent from the left / from the top.

| Question | Answer |
|---|---|
| Start views | All 13 land and stand still, no black pixels, no new errors |
| Lines (`lines.webp`) | Clearly thinner in Paris (trunk 88/49, corners, eaves) and on Rome's front corners; outlines still hold |
| Paris stop at z15.9 | Gone in Chrome |
| New in Paris | A stop of 134-146 ms at z17.4-17.8, and the town shows 1.5 s later |
| Florence, Isfahan | Longest stop 69 and 80 ms, not repeatable |
| Astra | 95 for 13 towns, was 92 |

## Views (`s1`, `s2`, `s3`, `c-constantinople`)

`s1` Florence, Isfahan, Carthage, Paris. `s2` Baghdad, Cairo, Cordoba, Rome. `s3` Venice, Hormuz, Babylon, Alexandria.

- **Florence:** a big win: dome, bell tower and market in one view. The wide lens makes the tower at the left lean (8/5-50); a slightly narrower lens would calm it.
- **Isfahan:** full of life now, tents big in front. The tree rows are alike.
- **Carthage:** harbour and market in one picture. The straight pale band on the sea horizon (0-35 / 26-28 of its own picture) looks ruled.
- **Paris:** paving in patches is calmer. The middle front is still empty, Notre-Dame shows one tower, a person is cut off bottom left (1/95).

## Flights

| Flight | Stops of 50 ms and more |
|---|---|
| Paris, Chrome 1 | 140 at z17.4, 53 at 17.5, 74 at 17.7, 100 at 18.6 |
| Paris, Chrome 2 | 52 at z16.1, 134 at 17.4, 72 at 17.5, 74 at 17.8, 67 at 18.2, 55 at 18.6 |
| Paris, Chrome 3 | 67 at z3.6, 71 at 16.5, 146 at 17.8, 55 at 17.9, 64 at 18.2, 50 at 18.7 |
| Paris, Brave 1 | 126 at z16.2, 54 at 16.5, 64 at 17.1 |
| Florence | 59 at z3.6, 51 at 16.6; second run 69 at 15.4, 53 at 16.7 |
| Isfahan | none; second run 80 at z10.7 |

**The sending in parts works, but it is slow and costs its own frames.** Large buffers went up from 4.3 to 6.3 s of the flight. The first house was drawn at **5.1 s, z18.3**; in check 28 at 3.6 s, z15.9. So the town now appears just before landing.

Part of that delay is before the sending: the worker answered at 3.6-3.8 s, in check 28 at 2.7 s; the group was built at 4.1-4.3 s, was 3.2-3.3 s. Whether the build or the Mac's load caused that is not known.

**The stop at z17.4-17.8** (two profiles read): 37-44 ms idle, 42-54 ms in MapLibre's `render`, 23-26 ms in `_updateSources`. Our own `render()` in `map-landmarks.js` takes only 11-22 ms, of which `send` in `rehearse.js` 6-10 ms. It falls where the sending starts. Likely the graphics chip falls behind on 8 MB a frame; not proven. At z17.7 `addShips` (`ships.js:235`) adds 22 ms and `packHouses` (`street-scene.js:169`) 11 ms.

To try, in this order:
1. Start sending as soon as each house tile is ready, instead of waiting for the whole group.
2. 3-4 MB a frame, and wait for the last part to be done (`chipGate` exists) before the next.
3. Show the tiles that are already sent, nearest first, so the town grows in from z16.
4. Halve the bytes: 118 MB is the root. Positions as 16-bit, normals and colours as bytes.
5. Move `addShips` until after landing.

## Astra

Same neutral question, one picture per chat, nothing told about changes. Florence's line named the market instead of the street, because the view changed.

| Town | Mark (was) | First thing to improve | Where |
|---|---|---|---|
| Alexandria | 7 (8) | street paving too tidy | 57/53 |
| Babylon | 7 (7) | brick lines of the tower (her place is off: the tower is at 43/15-30) | 61/48 |
| Baghdad | 7 (7) | figures at the bridge alike and stiff | 58/61 |
| Cairo | 7 (7) | roof, parapet and awning edges too even | 76/64 |
| Carthage | 8 (7) | harbour sheds alike | 70/35 |
| Constantinople | 8 (7) | roof tiles | 18/63 |
| Cordoba | 7 (7) | mosque arches and roof points | 53/42 |
| Florence | 8 (7) | square paving, too many alike | 72/64 |
| Hormuz | 7 (7) | shore figures alike | 58/55 |
| Isfahan | 7 (7) | tree rows | 10-85/28-40 |
| Paris | 7 (7) | timber house windows | 75/28 |
| Rome | 7 (7) | roof tiles in front | 5-40/22-45 |
| Venice | 8 (7) | windows of the pink house | 78/45 |

One point is within what the same picture can vary. The word is now everywhere the same: **repeats**. Roofs and paving are named in four towns, people in two, windows in two. Most to win: leave out about a third of the marks on front roofs and paving, in whole patches.

## Old folders in /private/tmp (looked at only, nothing deleted)

No branch checked out there has unpushed commits. All but newton-blender are linked copies of the main clone, so they go with `git worktree remove`. No folder has "deleted" lines from macOS. The stash list is shared by all copies and belongs to the main clone; it stays.

| Folder | Size | Last change | Verdict |
|---|---|---|---|
| historic-cities | 1.3 GB | 23 Dec | Safe. Clean, pushed, not in use |
| historic-cities-wt | 0.7 GB | 23 Dec | Safe. Clean, pushed, not in use |
| hp-series | 3.2 GB | 24 Dec | Safe. Clean, pushed, not in use |
| newton-blender | 0.4 GB | 21 Dec | Safe. Clean copy of a public project; its installed tools can be made again |
| hp-review-166 | 3.2 GB | 24 Dec | Not yet: a web server on port 8010 runs from it. Otherwise clean and pushed |
| hp-figures | 2.7 GB | 22 Dec | Not yet: 20 loose items (scripts, `final-lists`, a hidden-items JSON, 3 pictures) and logs were never saved in git. Copy those first |
| rome-market-wt | 1.2 GB | 22 Dec | Not yet: preview on 5199 runs from it. `walk.fbx` was found nowhere else in BartsMedia or Downloads |
| rome-city-preview | 1.1 GB | 23 Dec | Not yet: preview on 5198 runs from it, and 8 changed lines in `tmp-review/colosseum/index.html` are not saved |

The three hp folders hold a copy of `.env`, the same as the main one. Ports 5197 (this check's preview), 5198 and 5199 run; nothing runs on 5201.

ChatGPT reference pictures: 24 webp files, ink and colour for 12 towns, are on `claude/historic-cities-refs` in `docs/cities/reference`. Ink and colour PNG files for the same 12 towns are in BartsMedia `historic-cities/v1/sheets`. Compared by name, not by picture.
