# Thickest lines at half width

Bart, 2026-12-25: tree trunks have very big lines; the biggest lines should shrink, 50%, so slightly thinner.

Tried on build `c766f4b31` by changing the shader text on its way to one headless test page. No file in the repo was changed.

- `paris.webp`: now, 50 %, 67 %.
- `baghdad-rome.webp`: now on the left, 50 % on the right.

50 % works: trunks and houses still have a clear outline, and it stays heavier than windows and cracks. The small lines do not change.

| File | Now | Half |
|---|---|---|
| `city/leaf-material.js`, before `float push = 0.0;` | nothing | `if (kind > 3.5 && kind < 4.5 && !(sty > 4.5 && sty < 5.5)) pen *= 0.5;` (trunks and limbs, not palm fronds) |
| `city/ink-hand.js`, `sil` (eaves, outer roof edges) | `mix(0.82, 1.3, frontK)` | `mix(0.82, 0.65, frontK)` |
| `city/ink-hand.js`, `corner` | `landmark ? 1.05 : 1.5` | `landmark ? 1.05 : 0.75` |

Only the front of the picture gets thinner; far lines stay as they are, since they were thin already. Seen in three start views only (Paris, Baghdad, Rome), not in motion. Trees may differ in shape between the pictures: another version of the tree was loaded, not the pen.
