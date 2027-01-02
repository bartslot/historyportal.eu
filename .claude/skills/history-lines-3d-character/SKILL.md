---
name: history-lines-3d-character
description: Make a 3D character in the History Lines look (thin pen lines, watercolour) that can be turned, has moving hair, good hands and real expressions. Use when bart asks for another 3D character, a change to one made this way, or its page or clip. Runs the scripts in tools/characters3d.
---

# A 3D character in the History Lines look

Worked out on Marco Polo, 25 December 2026 to 2 January 2027. Everything that differs per character is in one settings file,
`tools/characters3d/characters/<name>.json`. The scripts do the rest and are the same for everyone.

**Tried so far:** Marco, and a copy of him at another size, direction and in other colours. Not tried yet: a beard,
a hat, a cape, a long dress, a child. Those need the extra work under "Not covered yet". Say so before promising one.

## The steps

| | Step | Who | Cost |
|---|---|---|---|
| 1 | Approved character sheet | ChatGPT history-lines skill, bart approves | free |
| 2 | Input sheet for Tripo | same skill | free |
| 3 | Tripo model (`s1_tripo.py`) | the Mac | 55 credits |
| 4 | Settings file | you, by looking | free |
| 5 | `make.py` | cloud or Mac, about 4 minutes the first time, 30 s after | free |
| 6 | Compare, correct, repeat 4 and 5 | you, then ChatGPT | free |
| 7 | Check on a real graphics chip, page, clip | the Mac | free |

### 1 and 2. The drawings

Pictures only come from bart's **history-lines** skill in ChatGPT, ink pass and then colour pass, and nothing is
redrawn or recoloured afterwards. For Tripo you need four separate pictures of the whole figure (front, left, back,
right), same size and height, and they must show:

- arms out and away from the body, **fingers apart**, feet apart
- nothing over a hand and nothing hanging in front of the body. Bags, weapons and hats become separate pieces
- hair in clear, loose locks. Closed hair cannot blow in the wind
- a calm face, mouth closed

Also ask for one large head, front and side. That is what the face is measured from.
**bart sees these exact pictures before a credit is spent**, and approves a number of credits.

### 3. Tripo

    python3 s1_tripo.py <repo>/.env <folder with front/left/back/right.png> <out> check
    python3 s1_tripo.py <repo>/.env <folder> <out> model --cap <approved credits>

The key is `TRIPO` in the `.env` on the Mac: never print it. Use the one-piece model, not the parts (75 credits,
no use for this). On the Mac a paid step needs bart's own typed yes. A tapped card is not passed on.

### 4. The settings file

Copy `characters/marco-polo.json`. The model is placed in **standard units**: eyes at z 0.4155 and y ±0.0192,
facing +X. Every other number is in those units, so most of Marco's values are a good start.

1. `fit`: height and sideways distance of the eyes in Tripo's own units, and the turn that makes the face look along +X.
2. `split.rules`: which colour on Tripo's texture is cloth, skin, hair, belt, leather. First rule that fits wins.
3. `paint`: two colours per part (light wash, shadow wash), picked from the **approved sheet**, never invented.
   Hair has five: base, shadow, pale patch, darker patch, deep groove.
4. `landmarks`: run `python3 landmarks.py model.blend` in the work folder and click the listed points on the two pictures,
   in the order of `standard-head.json` (run it on `mpfb.blend` to see them there). These decide whether expressions land.
5. `sculpt`: the profile line and the jaw width at each height, **traced** on the large head drawing, not judged by eye.
   `jaw_soft` rounds the jaw without shrinking it, `face_width` and `neck_width` narrow the whole face or neck. The step
   prints how far the profile is still off.
6. `face`: eyes, brows, nose, mouth, ear curl (`ear`) and the height of the pen line under the jaw (`jaw_line`).
   `eye.radius` sizes the loose eyeball. `split.sideburn` is where the hair ends at the ear.
   `ear` with a `height` swaps Tripo's ears, which are half hair, for the MakeHuman pair: `x`, `y`, `z` is the middle, `flare`
   how far it stands out in degrees, `wide` its width from the side. Hair that runs through the shell is left out and the
   hair behind it lies in shade. `split.front_lock` lays a lock that stands off the forehead closer to it,
   `temple` flattens skin that sticks out beside the eye, `hair_fuller` adds hair at the sides and the back.
7. `compare`: squares on the sheet and matching cameras. Put the camera far away with a small `fov`, as a drawing has no
   perspective, and give the head the same size as in the drawing. A wrong scale here makes every comparison wrong.

### 5. Run it

    pip install bpy==5.3.1 numpy scipy opencv-python-headless pillow      # once
    python3 make.py characters/<name>.json <work folder> --model model.glb --body mpfb.glb --media ~/BartsMedia/historyportal

`mpfb.glb` is the MakeHuman body (CC0) in `~/Downloads` on the Mac. It gives good hands and 66 face shapes.
Each step stops with a reason when its result cannot be right. The work folder then holds `site/` (the page),
`<name>.html` (one file, opens anywhere through a web server or headless browser) and `review/` with three pictures.

What the steps do: `s2` brings the model to 160,000 triangles in standard units; `s3` pulls the face to the drawing;
`s4` cuts the mouth open and carries the face shapes over; `s5` makes the hands; `s6` splits the parts, finds the hair
locks and lays pen strokes along them. `viewer/main.js` draws it: washes, hatching, the pen, the face.
`viewer/wind.js` moves the hair with forces, never keyframes.

### 6. Judge it, in this order

Look at `review/beside-the-sheet.jpg` first, then the expressions, then wind, hand and whole figure.

- **Line thickness.** bart, 30 Dec: "the outline is crazy big". The pen is 1.25 to 3.4 screen pixels and follows the size
  of the figure. Never thicker than on `history-lines-references/approved-ship-spyglass.png`.
- **Shading.** One soft second wash, pigment in the grooves, light hatching. Blotches of noise look like a computer.
  Hair: few long strokes that follow the lock. Many even strokes look like wood.
- **No line may cut the face** (bart, 2 Jan: "it's cut"). Face and neck are one surface with one shading. Turn him in the wind
  and look at the throat and behind the ear.
- **Eyes** are open lids with a separate eyeball behind them (bart, 2 Jan), never an eye painted on the face. They have
  whites in every view, also from the side.
- **Hair lines** only run in the grooves between locks, never across a lock.
- **Jaw soft, nose, upper lip and chin with real curves**, as on the sheet.
- Measure before you change a face. ChatGPT's advice on proportions was wrong half the time (it said to narrow a jaw that
  was already too narrow); its eye for what looks odd is good. Have it look before bart does.

**The list loop** (bart's way of working, 2 Jan): send ChatGPT the picture with the drawing above and ours below, and ask for
50 to 100 exact changes, each with place, what is wrong, direction and amount, plus a score for likeness and drawn look.
Tell it what is already decided, or it will undo it. Check every item against the picture, do the right ones, send the
new picture in a fresh conversation, and repeat until the list is under 10. Marco: 66, 15, 22, 10, 11, 17, 11; of the last
two lists 3 and 0 were right. Lay the ink of the drawing over our picture to check: when nothing on the list survives that, stop. The
number goes up and down and about half the items are wrong, so measure each one and also look for what it missed.

**Stray black marks.** Paint each kind of line its own colour for one picture (the last lines of `viewer/main.js`: `inn`,
`conc`, `chin`, `drawn`) before you change anything; it shows at once which rule draws the mark. The neck line came from the
jaw rule, the mark by the eye was a gap beside the eyeball. Look close up, in wind, from both sides: the still views hide them.

### 7. Finish

Check the one-file page on the Mac, headless with the real chip (`--use-angle=metal`), never in a visible window.
Then the page, a clip on twos (12 pictures a second), and copies in `topics/<lesson>/<version>/{blender,clips,review}`.
Meshes, textures and clips stay out of this public repo.

## Not covered yet

- **Beard, moustache, hat, cape, bag:** each needs its own part in `split.rules`, `s6_build.py` and the painting code.
  A beard also has to follow the jaw.
- **Long dress or bare legs:** `s6_build.py` assumes a belt between z 0 and 0.18 and legs below 0.
- **Walking:** Tripo's rig costs 25 credits and takes at most 100,000 triangles. Then only captured motion, never hand-keyed.

## Traps

- `gl_FrontFacing` is inverted on Mac graphics chips: turn normals towards the viewer instead.
- Face shapes move points on the processor, so drawn features read the resting place (`rest`), or they slide off the face.
- Hair must only be held at the hairline. Tripo grows it onto the neck, which looks pinned in the wind (bart, 30 Dec), so
  `split.loose_below` (default z 0.385) frees everything under the ear and `s6` puts a real neck underneath.
- Tripo's hands come out as mittens. They are always replaced.
- three.js is pinned to 0.187.0.
- bart's Customizable Man model has a no-AI licence: never send it, or a picture of it, to Tripo or ChatGPT.
