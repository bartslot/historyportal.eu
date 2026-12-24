# Cities, check 9

Build `cbd822798` against `ebbb28c44` (check 8), on the same Mac. Headless and muted, Chromium and Brave, 1672 x 941. No repo code changed; the trials below ran in the test browser only.

| Question | Answer |
|---|---|
| First visit | **Still stops** for about a second, twice. The Colosseum's shaders are linked ahead now, but their *first draw* still blocks |
| Cause and cure | One line that differs between two shaders, and the hills that switch on in flight. With both tried out: longest stop 0.2 to 0.45 s. See 2 and 3 |
| Missing on landing | Rome: nothing. **The Circus: on a first visit the class can land on an empty plan**, for up to 2 s. The old build did this too |
| Ordinary flight | 9 of 16 at or under 50 ms, the slowest 68 |
| People | In before landing, also with the processor 4 times slower |
| Astra | No preference: each time the picture that came first won |

## 1. The first visit

Every shader's text made unique, so the graphics chip has never seen any of them. **An imitation:** all shaders are new at once. Three flights per cell, in turn, Chromium. Milliseconds.

| Stop | | last build | this build |
|---|---|---|---|
| Hills switch on, zoom 10 | Rome | 1010 1219 884 | 966 840 1238 |
| | Circus | 1253 1233 1216 | 1213 1250 1191 |
| The Colosseum | Rome | 1192 1197 1263 | 1063 876 1380 |
| | Circus | 1191 1145 1152 | 865 878 859 |
| The town's first picture | Rome | 701 680 615 | 559 591 614 |

The Mac was slower in this set than later: five more flights with this build gave 860 to 890 at zoom 10 and 620 to 710 for the Colosseum.

### What is missing on landing

Seconds from landing; minus is before.

| | last build | this build |
|---|---|---|
| Rome, town | -0.7 -0.8 +0.2 | -1.1 -1.3 -0.6 |
| Rome, people | -0.7 -0.8 +0.9 | -0.5 -0.7 0.0 |
| Circus: town, Circus, palaces, crowd | **+2.2 +2.1 +2.4** | **+2.1 +2.0 +2.1**, in four later flights +0.1 -0.3 +0.1 +0.2 |

The Colosseum is always there, about 4 seconds before landing. Its shaders were linked in 0.8 s, so the limit of 10 s was not reached.
See `circus-first-visit.webp`: the two lower pictures are the moment of landing, a bare plan with the Colosseum alone on it.
In the flight I looked into, linking the town took under 0.3 s. So the wait for shaders is the small part: the town itself is ready late, after the stops before it.

## 2. Why the Colosseum still stops the picture

A recording shows the graphics process busy for 0.9 to 1.1 s in one go, while no shader compiler is running any more. I then timed the first draw of every program by itself:

| First draw | ms |
|---|---|
| The town's wash shader, `far-icon-fade` (the far sign, before the flight) | 760 to 790 |
| **The town's wash shader (the Colosseum itself)** | **740 to 750** |
| The same with instances | 20 |
| The same with `HIDE_NEAR` | 20 |

So Metal builds a big fragment shader at its first *draw*, not when it is linked. `isReady` cannot see that. And the first two differ in **one line**:

```glsl
if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;   // invertFade, amphitheatre.js:272
if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;        // wash-material.js:213
```

**Trial:** the same line in both. The Colosseum's first draw is then no longer in the list of slow draws (over 15 ms): the far sign has already paid for it before the flight.
In the real code this could be one line with a uniform for the direction, without `invertFade`'s own program. The trial did not keep the crossfade right; that is what the uniform is for.

## 3. MapLibre at zoom 10

When the hills switch on (`map.setTerrain`), MapLibre makes **every** program of the visible layers again with `TERRAIN3D`: 15 to 21 in one frame. The slowest:

| Program | Layer type | ms |
|---|---|---|
| `symbolIcon` | symbol, its icons | 111 to 113 |
| `terrainDepth` | none: the depth picture of the hills | 90 to 96 |
| `terrain` | none: the hills themselves | 89 to 91 |
| `hillshade`, `hillshadePrepare` | hillshade | 35 to 91 |
| all others: line, lineSDF, fill, fillPattern, fillOutline, raster, background, sky, clipping mask | | 31 to 41 each |

### Can it be done earlier?

**Yes, through the public API.** Trial: while the map stood still before the flight, I added a flat `raster-dem` source (one drawn tile of height 0), called `setTerrain` with it, removed both after 3 s, and then flew.
In a second version a nearly invisible hillshade layer and line layer were on for those 3 s as well.

Frames over 100 ms in the flight:

| | Rome | Circus |
|---|---|---|
| As built | 899, 220, 726, 436, 114 | 133, 867, 780, 317 |
| Flat hills for a moment | 237, 188, 708, 128, 431, 121 | 142, 207, 648, 115, 176, 167 |
| ... with hillshade and a line | 228, 798, 441, 110 | 144, 620, 124, 304 |
| **... and the one line of 2** | **234, 113, 426, 120** and 227, 300, 120, 433, 115 | **183, 321** and 116, 192, 117, 136, 220, 170 |

(Rome's and the Circus's small stop at the start is left out where it was the page's own.)

- **When:** the lesson's intro, or when the map has loaded and stands still. The stop does not vanish, it moves there. I did not measure its length; 16 to 20 programs at about 40 ms would be half a second or more.
- **Not looked at:** whether the picture changes for a moment while the flat hills are on. That needs a check before it is used.
- Next in line after these two: Rome's last 0.43 s at zoom 19.4, when the town's plants, ground and horizon are drawn for the first time (150, 134, 92 and 91 ms).

## 4. The ordinary flight

Slowest frame from zoom 15.5 on, ms. 0 = no frame over 45. Each flight waited for a quiet Mac. The last build flew along twice as a yardstick.

| | last build | this build |
|---|---|---|
| Rome, Chromium | 0 0 | 48 0 51 54 |
| Rome, Brave | 50 48 | 58 49 55 68 |
| Circus, Chromium | 48 50 | 47 0 0 45 |
| Circus, Brave | 51 57 | 58 50 0 58 |

9 of 16 at or under 50. Rome looks a little worse than the last build, but two flights are few to compare with. A first set without the wait for a quiet Mac is left out.

## 5. The people

Seconds before (-) or after landing, two flights each, Chromium.

| | last build | this build |
|---|---|---|
| Rome | -1.9 -2.0 | -2.3 -2.4 |
| **Rome, processor 4 x slower** | **+0.4 +0.2** | **-0.3 -0.4** |
| Cairo | -3.3 -3.2 | -3.3 -3.3 |
| Cairo, 4 x slower | -1.5 -1.6 | -1.3 -2.0 |

Slowed down, Rome's town is in 1.5 s before landing (was 0.2 to 0.4 s after). The price: 30 frames a second in place of 35 in Rome, 28 and 35 in place of 39 and 41 in Cairo.

## 6. Faults (percent from the left / from the top, start view)

New:
- Florence 50/93, 52/80 and Venice: the new small figures hold both arms out in nearly the same way, like gingerbread men.
- Rome 59/91: a figure with both arms raised stands right in front of another.
- Cairo 37/40: a palm's crown lies over the wooden bay windows.
- Cairo 41/61, Forum 50/57: the stalls have poles again, but thick and dark. From afar they weigh more than the houses.
- Console, once in this build: `Image "chart-sea-grain" could not be loaded`.

Still there:
- Florence 46/77: the roof tip out of the wall, smaller now.
- Paris 53/29: the heap of small roofs behind the gate.
- Venice 89/81: the loose red awning.
- Forum 77/26: a small rest of the sand strip.

Gone: the squeezed tree in Paris (15/73), the awnings without poles in Cairo, most of the sand at the Forum. No black pixels.

## 7. Astra

Asked twice, with the order in each pair turned round. **All eight times the first picture of the pair won**, so this says nothing about old or new.
(Check 8 is different for Cairo only: there the new one won from both places.)
For a real answer the next check should show one picture at a time, or ask about one named difference.

What Astra would change first, put together. I have not checked each point:
- **Paris:** the roofs and towers around the gate that run into each other (47/48, 68/43); figures that repeat and do not stand on the street (51/75, 54/78); the alike tower roofs (86/27).
- **Florence:** people, stalls and railings tangled on the bridge (51/57, 50/53); repeated red and blue figures (48/76); the large repeated roof tiles (88/68, 78/62).
- **Forum:** the horse statue, which should stand firmly on its base (38/64); small figures in one pose (55/55, 76/57); steps, columns and roofs that merge at the temples (50/38, 39/40).
- **Cairo:** people and stalls that overlap (42/48, 40/55); palms that look pasted in (36/40, 48/34); repeated windows and awnings (73/60).
