# Step 13 budget (1672x941, headless SwiftShader; renderer.info for the whole city layer)

| View | Step 12 (9a0bc090) calls / triangles | Step 13 calls / triangles |
|---|---|---|
| Hero | 45 / 515,439 | 45 / 441,901 |
| Mid  | 33 / 697,867 | 33 / 698,180 |
| Far  | 29 / 654,991 | 29 / 655,304 |

## Hero breakdown (triangles submitted)

| Part | Step 12 | Step 13 |
|---|---:|---:|
| Far house tiles | 118,024 | 92,719 |
| Near-ring houses | 39,797 | 39,356 |
| Roofs beyond the plan | 23,842 | 23,842 |
| Ink, far | 54,706 | 34,306 |
| Ink, near ring | 30,636 | 18,360 |
| Eave units | 27,664 | 27,202 (14 tris each now, was 13) |
| Cover runs (imbrex) | 9,688 | 9,674 |
| Boxes (shutters, sills, balconies) | 39,336 | 25,212 |
| Shop wares | 13,754 | 8,938 |
| Court plants (foliage, Mac) | 28,020 | 32,320 (new court C07 in view) |
| Trees (foliage, Mac) | 103,154 | 103,154 |
| Landmarks (Colosseum etc.) | ~26,800 | ~26,800 |

Triangle cuts alone, same plan: 515,439 -> 435,981; 100 of 1.57 M pixels differ by more than 40 levels (a curb line,
one eave end since kept). See perf-before-after-same-plan.jpg.

Mid and far: unchanged. There, trees are 270k (foliage, the Mac's), far tiles + back houses 215k, the merged roofs beyond
the plan 83k, ink 68k. The ring culling only works in views along the ground.
