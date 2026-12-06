# Dice roll in the player (design)

Bart, 2026-12-02: "we need a way of rolling a dice". Option A chosen: a Dice button in the deck, next to
Draw. First piece of the caravan game on the board; the town square (market + stable) and the team purse
come after, and will call the same roller.

## What the teacher sees

- A **Dice** button in the player's deck, beside Draw. It shows wherever Draw shows.
- Tap it: one six-sided die is thrown onto the stage and tumbles to a stop (about 2 seconds).
- The number it lands on appears large beside the die and is announced (`aria-live`).
- Tap the button again to throw again. Tap the stage, press Esc, or wait 8 seconds and the die clears.
- Narration and playback are untouched: rolling never pauses or resumes the lesson.

One die only. More dice, or rolls built into a scene (the raid card's "1 to 4 / 5 or 6"), come when a
game needs them (YAGNI).

## Approaches considered

1. **`@planarally/dice`** (chosen). MIT, Babylon 9 + Havok physics, updated 2026-11-19. Babylon and Havok
   are peer dependencies, so the app keeps one copy of Babylon. It throws the die and reads the face that
   ends on top.
2. Own roller on Babylon + Havok. Same result, but we would write settle detection and face reading that
   the library already has.
3. CSS 3D die (no physics). Light, but the motion is faked and looks it.

## How it works

- `resources/js/scene/dice-roll.js`: one small module. It creates a transparent canvas over the stage
  (above the picture, under the deck), a Babylon scene with a top-down camera, light, and an invisible
  floor and four walls at the stage edges so the die stays in view. It exports `rollDie()` and
  `clearDie()`.
- Everything loads on the **first tap only** (dynamic import): the module, Babylon's pieces, Havok's
  wasm, and the die mesh. A lesson that never rolls downloads nothing extra.
- The die mesh is the library's `d6` from its example set (`examples/meshes/dnd.babylon`, 88 KB, MIT),
  served from `public/dice/`. Colour: bone white with dark pips (medieval bone dice). Flat light, no
  shadow (UI rule: flat).
- **Fallback:** no WebGL, Havok fails to load, or `prefers-reduced-motion`: the number appears on its own
  (the library's plain `DX` roll, `Math.random`), no tumble. The button always gives a number.
- Player state: `diceOpen` and `diceValue` on the Alpine object in `lesson-player.js`; the overlay and
  button live in `player.blade.php`.
- Interface words through `__()` / `t()`: "Roll the die", "You rolled :number". Registered in
  `JsTranslations` and the five `lang/*.json` files.

## Dependencies

- `@planarally/dice` (new).
- `@babylonjs/havok` 1.3.14 (new, peer). Its wasm (about 2 MB) is fetched on the first roll only.
- `@babylonjs/core` 9.28.0 → 9.38.1 (the library needs 9.37 or newer). This is a minor update for every 3D
  feature in the app (stage 2.5D, studio, splat reveal), so those get a smoke check after the bump.

## Testing

- vitest: the fallback path (no WebGL gives a number 1-6), the clear timer, and that a second tap
  re-throws instead of stacking dice (thrower injected, no real Babylon).
- Real browser, muted: roll several times on a narrated scene and a map scene, check the die stays inside
  the stage, the number matches the top face, and the deck and subtitles stay usable.
- After the Babylon bump: open one stage 2.5D scene and the studio and check they still render.

## Not in this piece

Scene-linked rolls with outcome lines, several dice, dice sounds, team colours on the die. The town square
and team purse are the next design.
