# Cities, check 13

Build `c1f0ff777` against `675e3ffd1` (check 12), on the same Mac. Headless and muted, 1672 x 941. No repo code changed; the timing marks were added in the test browser only.

| Question | Answer |
|---|---|
| White cloth | **Isfahan: white.** Rome: robes light, slightly grey; no white awning in the start view now |
| First visit to Rome | The stop of 0.5 to 0.75 s is **gone**. Longest now 0.29 to 0.40 s, at zoom 10.2 to 11.1 |
| Waiting 10 s first | Makes no difference on the cities page |
| Hormuz, Carthage, Baghdad | All three much better. Baghdad the most, Hormuz the least |
| Frame time there | Turning 8.3 ms (Chromium) and 16.7 ms (Brave): the most the screen can show |
| Worst new fault | Baghdad's bridge ends in a brick face; nobody can step onto it (62/58) |
| Weakest towns now | Babylon, Cordoba, Hormuz |

## 1. White cloth

`white-cloth.webp`: left the last build, right this one; Rome above, Isfahan below.

| | last build | this build |
|---|---|---|
| Isfahan, robe (red, green, blue) | 177 165 157 | 238 231 216 and 246 240 225 |
| Rome, near the stalls | 182 171 162 (white awning) | 213 204 199 (man in white) |

- The striped awnings have real white stripes too, in Isfahan and Carthage (241 233 219).
- Rome's white awning of check 12 is no longer in the start view: the stalls there are now tan and blue. So the Rome row compares an awning with a robe.
- **A side effect:** the women fully in white, seen from behind, now read as blank paper cut-outs (Isfahan 15/89 and 17/86, Cairo 38/82, Baghdad 63/77). They need two or three fold lines and a hint of the head's edge.

## 2. The first visit to Rome

Cities page, a real click on Rome's sign, a new browser profile each time. The Mac keeps shaders outside the profile, so for a true first visit every shader was made unique ("new"). "At once" is about 1 s after the page is ready.

Longest stops in flight, ms with zoom:

| | at once | after 10 s standing still |
|---|---|---|
| Chromium, new | 300 z10.5 / 400 z10.2 / 291 z10.6 | 309 z10.7 / 302 z10.6 / 371 z10.7 |
| Brave, new | 301 z11.1 | 296 z11.0 |
| Chromium, shaders known | 88 z4.2 | 101 z15.4 |
| Brave, shaders known | 172 z18.1 | not measured |

- The second longest stop is 141 to 275 ms, mostly at zoom 14.4 to 15.2.
- Town in 4.3 to 4.4 s before landing, people 3.4 s, in all eleven flights.
- **Why 10 s of waiting doesn't help:** on the cities page several towns lie close together, so no town is prepared until the mouse rests on a sign or it is clicked. With a rest of the mouse on the sign it should help; that was not measured here.
- While the page itself is starting there are two stops, 0.9 to 1.3 s and 0.65 to 0.75 s, before anything can be clicked. They were there in check 12 too. That is now the longest wait of a first visit.

## 3. Hormuz, Carthage, Baghdad

Reached by the real flight. Pictures: reference above, ours below.

**Baghdad: the best step of the three.** The gate, the bridge and the square now make one clear picture. Still different from the reference: the big green palace dome is not in view at all, and the wall is one flat band without the round city's curve.

**Carthage: good.** The round harbour, the ships and the market lead the eye. The reference's temple hill with its stair and the yellow house fronts are missing, and the square looks very wide and evenly sprinkled.

**Hormuz: better, but still from the sea.** The boats and the jetty are good to look at. More than half of the picture is water, though, and the town is a strip. The wind towers are tiny, and the reference's courtyards and reed roofs are not in view.

### Astra: what most gives it away as a computer picture

| Town | Place | What | An illustrator would |
|---|---|---|---|
| Hormuz | 42/15 | Minaret: balconies and brick marks repeat perfectly | vary the lines, leave stone blank |
| | 40/68 | Mast and ropes of the nearest boat cross stiffly | use fewer, looser lines |
| | 76/87 | People on the jetty: pale, all alike | draw a few quick, uneven shapes |
| Carthage | 55/34 | Harbour: rows of the same roofs | simplify, leave gaps |
| | 57/72 | Market: many small people, same pose and spacing | draw fewer and more different people, more open sand |
| | 82/78 | Stalls and awnings in a tangle of equal slats | make clear shapes, leave details out |
| Baghdad | 55/70 | Stiff poses, small heads, unclear hands | vary the stance |
| | 58/50 | Bridge edges and arches don't share one perspective | build it from one viewpoint |
| | 70/30 | Wall: the same small bricks everywhere | scatter marks, leave quiet areas |

What they share: **too much is repeated evenly.** Fewer people in uneven groups, and brick marks only in patches, would help all three. My note on Carthage: the equal ship sheds are historically right; loosen the lines, keep the rows.

## 4. All thirteen start views

No black pixels, nothing floating free. Places are percent from the left / from the top.

### Broken or odd

- **Baghdad 62/58: the bridge ends in a brick face** about half a person high, over its whole width. People stand on it and in front of it, but there is no way up. It needs a ramp or steps.
- Baghdad 57/59: a horse stands at the water's edge against the bridge, partly behind two men.
- **Hormuz 35/70: the nearest boat is an empty box.** The masts end on a bare deck without a foot, and one rope is a thick white stripe.
- Hormuz 19/50: the orange sail is so narrow that it reads as a board.
- **Florence 47 to 50 / 66 to 69: four yellow awnings still crowd at the foot of the bridge**, with people packed between them.
- Alexandria 62/54: a rider, a laden animal and four people in one knot.
- Alexandria 70/95: people right behind each other.
- Constantinople 48/79: the pack horse from behind is recognisable now, but it stands on what looks like one leg.
- Cairo 43/95: the camel from behind reads as a sack on two legs.
- Rome 56/66: a woman stands exactly behind a man; together they look like one tall figure.
- Rome 50/67 and 50/78: two stalls close behind each other at the left kerb (there were three).
- Rome 70/84: a flat red patch across the wall, with the wall's lines showing through it.
- Carthage 86/80: a blue stall is wedged between two market roofs.

### Still there

- Constantinople 51/14: the rider on the column is a stack of blocks.
- Cordoba 75/88: grey smudges with white centres on the ground.
- Florence 46/76: a roof tip comes out of the wall.
- Venice 88/82: half an awning comes out from behind the wall's edge.
- Rome 55/23: the ragged patch by the Colosseum, pale now.

### Better

- Isfahan's horse in front (49/96) is a proper horse. The crowd around the horse in Constantinople is gone.
- Sails no longer carry stonework.

### Weakest three beside their reference now

1. **Babylon.** The reference has a street in the middle, an open courtyard with people at work, and a strong bridge and tower. Ours has flat roofs over the whole front and middle, the street pushed to the right, and a pale tower with a plain blue box on top. No blue gate.
2. **Cordoba.** The reference stands just above a white lane with a well, orange trees and people. Ours hangs high above a field of brown roofs; the lanes are slits and hardly anybody is to be seen. The mosque itself is good.
3. **Hormuz.** See section 3: water in front, town far.

Close behind: **Isfahan**. The reference looks along a lane with a stream and tall poplars to the square; ours is a wide sand field with the same tents and round trees.

For Babylon and Cordoba the remedy that worked for Baghdad fits: lower, and looking down a street.

## 5. Frame time at the start view

Six seconds standing, then two full turns of 8 s. Milliseconds a frame: usual / slowest 1 % / slowest.

| | Standing* | First turn | Second turn |
|---|---|---|---|
| Hormuz, Chromium | 43.5 / 52 / 52 | 8.3 / 10 / 14 | 8.3 / 10 / 11 |
| Carthage, Chromium | 43.7 / 52 / 53 | 8.3 / 12 / 13 | 8.3 / 12 / 12 |
| Baghdad, Chromium | 42.3 / 50 / 51 | 8.3 / 11 / 13 | 8.3 / 11 / 12 |
| Rome, Chromium (to compare) | 44.6 / 54 / 55 | 9.0 / 15 / 24 | 10.3 / 16 / 20 |
| Hormuz, Brave | 50 / 53 / 55 | 16.7 / 27 / 32 | 16.6 / 19 / 20 |
| Carthage, Brave | 50 / 53 / 54 | 16.8 / 27 / 73 | 16.7 / 22 / 23 |
| Baghdad, Brave | 50 / 54 / 55 | 16.9 / 31 / 65 | 16.6 / 22 / 23 |

\* Standing, the map draws only about 20 to 23 times a second, for the walking people and the water. The page itself kept running at the screen's full speed (8.4 and 16.7 ms), so this is a chosen rhythm and not a load.

All three are lighter than Rome. The single slow frames of 65 and 73 ms came once each in Brave, in the first turn only.
