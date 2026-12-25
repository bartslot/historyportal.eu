# Cities, check 25

Build `87dea8ea6`, compared with `b91b9fe1f` (check 24), on the same Mac (M3 Pro). Headless and muted, 1400 x 788. No repo code changed, nothing installed, no pictures made with AI.
Places are percent from the left / from the top of our own picture.

| Question | Answer |
|---|---|
| New people | Link without warnings in Chrome, Brave and Safari's engine. Clearly livelier, the biggest gain of this round |
| Unpacking `people.bin` | 11 to 12 ms, then 10 ms of rebuilding spread over 8 pieces. No frame stopped by it |
| First flight to Rome after `__primed` | Longest stop 55 and 53 ms, no programs linked in the flight |
| Babylon 1.5 s after load | 0 of 10 without its town |
| Baghdad's new start view | **Better** than check 24's |
| Dark specks on the roofs | Gone in Florence, Constantinople and Rome |
| The horseman's lance in 'palace' | **Does not show** |
| Astra | Constantinople 8, Florence 6, the other eleven 7 |
| Frame time | Same in Rome and Paris, a little better in Hormuz |
| Weakest towns | Carthage, Paris, Florence |

## 1. People, technically

| Browser | Shaders | People | Unzip | Rebuild (8 pieces together) |
|---|---|---|---|---|
| Chrome, Constantinople | 76 programs, 0 failed | yes | 12.2 ms | 9.9 ms |
| Chrome, Hormuz | 76, 0 failed | yes | 11.4 | 8.5 |
| Brave, Constantinople | 76, 0 failed | yes | 11.0 | 8.1 |
| Brave, Cairo | 76, 0 failed | yes | 10.8 | 7.9 |
| Safari's engine, Constantinople | 76, 0 failed | yes | 8 | 13 (whole ms only) |

- The three people programs (light and near with `uLimb`, flat with `JOINTS`, and their third) have an empty info log, and no WebGL error.
- **No frame over 30 ms touches the unpacking or the rebuilding** in any browser. The longest single piece is 3.7 ms.
- **Brave:** a fresh profile with its standard Shields. They were at work: Brave gave a different number of processor cores each time (11, then 6), which is its shield against recognition.
- **Safari:** I tested its engine (WebKit) headless, not the Safari app itself, because that would take the focus. `brave-left-safari-engine-right.webp`: the two pictures look the same.
- **From flat to light to near:** 26 steps of 0.05 zoom in Constantinople and Hormuz (`push-forward-*.webp`). Pose, colour and size stay. **One small jump:** a belt that is only two red specks on the light body becomes a full red belt on the near one (`belt-light-to-near.webp`, the man in white in Hormuz).

## 2. People, to look at

Sharp screen. In each sheet Hormuz top left, Cairo top right, Venice bottom left, Constantinople bottom right; places here are in those sheets.

**Much better:** people bow over a stall, shade their eyes, hold something out, turn to each other. The great cloth now reads as cloth: open aslant, over a bent arm, with the gown under it (far sheet 37/25 and 42/38, near sheet 43/6).

**Still off:**

- **Too many bowed heads.** People who stand alone look at the ground, so the face disappears: near sheet 26/21, far sheet 5/75 and 32/77.
- **The posts that are left:** near sheet 80/17, Cairo, a man from behind, legs together, coat hanging straight on both sides. Near sheet 51/39, a woman in a closed cloak.
- **White feet on pale ground** vanish, with the shadow left hanging below: far sheet 11/85 and 31/38. Two cloaked women in Hormuz still end above the ground with a loose scrap of shadow (`belt-light-to-near.webp`, at the left).

**Astra, with check 23's neutral question:** people are the first fault in **6 of 13 (check 23: also 6)**. The words did change. Then: blurred faces, merging and muddled limbs. Now: alike shapes and **even spacing**. So the drawing of a single person is no longer the main thing, but how they stand together is.

## 3. Flights

| | Run 1 | Run 2 |
|---|---|---|
| Longest stop in the flight | 55 ms | 53 ms |
| Longest near landing | 41 | 43 |
| Programs linked in the flight | 0 | 0 |

Every shader made unique. 87 and 88 frames a second, landing 7.05 s after the click, `__primed` at 7.2 s. Babylon: clicks 2.42 to 2.52 s after opening, 0 of 10 empty.

## 4. What is new in the pictures

See `details.webp` (rows of three: roofs in Constantinople, Florence, Rome; Baghdad's dome in 'palace', Notre-Dame, the street in Paris; Hormuz' beach, the bridge end in Florence, Carthage's front).

- **Baghdad** (`baghdad-old-new-palace-gate.webp`: check 24, the new start, 'palace', 'gate'). Better: wall, water, bridge and gate tell what the round city was, and it now matches its reference. Astra, shown both, also chose the new one. Two things to win:
  - The wall reads as **straight**. A little higher or turned, so that it bends away on one side, as in the reference.
  - The green dome is a tiny pale smudge at 43/25. Without it you miss the heart of the city.
- **The lance:** nothing to be seen of it, not even enlarged five times. The thin line falls away at this distance. The horse and rider read well without it.
- **Roofs:** the specks are gone. The rows of tiles are now quite even, and that is what Astra names in Florence and Paris.
- **Notre-Dame:** a tone deeper, and the towers read a little better, but it is still small and pale.
- **Paris, the street:** better. The dark ladder is now a soft band, 49/68 to 100.
- **Hormuz:** the dotted line is gone. The pale strip still turns a square corner at 57/74 and ends straight at 53/78.

## 5. Faults

No black pixels in the 13 start views and Baghdad's two others.

- **Carthage:** no temple hill. 48 to 57/92 to 100: the flat lilac patch of shade.
- **Paris:** no river. Notre-Dame at 13 to 25/20 to 29.
- **Florence:** 62 to 100/52 to 73: the big front roof, every tile drawn. 48 and 53/40: black scribbles on the last shops of the bridge. 50 to 55/9 to 18: the cathedral's dome small and pale. 78/0: the town hall's tower cut off. 2 to 12/95 to 100: the pale blot.
- **Isfahan:** 23 to 44/23 to 50: the gate building over the left of the square. 47 to 63/57 to 100: the cypresses are alike.
- **Venice:** 89/82: half an awning out of the wall.
- **Rome:** 70/80: the flat red patch.
- **Cairo:** 34/88 to 100: the dead straight edge between sand and street.
- **Alexandria:** 40 to 50/62 to 90: paving lines very regular.
- **Babylon, Constantinople, Cordoba:** nothing that needs fixing first.
- **Console:** only the known missing files and the two known ground warnings (Cairo lot P17, a far roof in Constantinople).

## 6. Weakest three beside their references

1. **Carthage:** the temple hill with its stair, 0 to 40/0 to 30.
2. **Paris:** the river between the gate and the island, whole width at 27 to 37, and Notre-Dame larger.
3. **Florence:** the dome should be the goal of the street. In the reference it stands at 56 to 70/1 to 27, ours at 50 to 55/9 to 18.

Isfahan and Baghdad are off the list.

## 7. The one change that would win most

**Let the pen skip whole patches.** In nearly every answer Astra says the same thing in other words: all is drawn equally clear, a hand would leave gaps. You can see it in `details.webp`, first picture: where the wash on the roof turns pale, **every tile line still runs through it**.

One shared mask of large soft patches (say 3 to 8 m, fixed to the building), used by roof tiles, wall stones, paving and arches alike: inside a patch only about one line in five stays, and contours always stay. The pale wash patches on the roofs can be that mask already. It touches all 13 towns, and roofs, stones and paving at the same time.

Second, and cheap: put people in groups of two to five with empty ground between, instead of evenly over the street.

## 8. Astra

One picture per chat, the same question as in check 23.

| Town | Mark | Check 24 | What gives it away |
|---|---|---|---|
| Alexandria | 7 | 8 | 45/70, the paving: evenly repeated, tidy lines |
| Babylon | 7 | 8 | 55/64, the crowd: similar stiff shapes and spacing |
| Baghdad | 7 | 7 | 74/78, market people: interchangeable, smudged poses |
| Cairo | 7 | 8 | 42/64, the crowd: similar people and stalls |
| Carthage | 7 | 7 | 64/55, trees with nearly the same round crowns |
| Constantinople | **8** | 7 | 50/68, market people: mannequin-like bodies, even spacing |
| Cordoba | 7 | 7 | 60/43, the mosque's roof line and arches |
| Florence | 6 | 7 | 70/65, the front roof: near-identical tiles |
| Hormuz | 7 | 7 | 57/58, many small people and marks, all equally clear |
| Isfahan | 7 | 7 | 58/68, the cypresses: near-matching shapes |
| Paris | 7 | 7 | 78/42, the big orange roof: even tile marks |
| Rome | 7 | 7 | 60/58, people: small, stiff, alike |
| Venice | 7 | 7 | 75/45, windows and chimneys alike and evenly spaced |

Three towns fell from 8 to 7 while their pictures hardly changed except for better people. One point is the normal swing of a single answer, so I would not steer by it.

## 9. Frame time at the start view

Whole frame drawn and waited for, middle of 80, two runs, measured on both builds this morning.

| | Check 24's build | This build |
|---|---|---|
| Rome | 7.9 and 7.9 ms | 7.9 and 7.9 |
| Paris | 8.9 and 8.9 | 8.9 and 8.9 |
| Hormuz | 7.3 and 7.8 | 7.0 and 6.8 |
