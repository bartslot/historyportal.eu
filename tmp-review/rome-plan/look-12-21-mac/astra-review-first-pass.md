## 1. Change review

| Change | Verdict | Visual evidence | Gap to target |
|---|---|---|---|
| **a. Streets** | **Partly** | New street bends around `(660,490)` and narrows toward `(790,390)`. Mid-distance streets around `(950,570)` feel more organic. | Still angular transitions, long straight stretches and abrupt setbacks. Target has a continuous, graceful curve with subtly varying width. |
| **b. Ink** | **Yes** | Stronger silhouettes around `(435,410)`, roof edges at `(1190,290)` and windows at `(310,350)`. More legible at middle distance. | Slightly overshot. Thick, uniform brown outlines feel mechanical. Target combines fine, irregular pen strokes with selective heavier accents. |
| **c. Roofs** | **Partly** | Foreground roof `(970,760)` shows better individual tile shading. Roof at `(1330,575)` has stronger relief. | Tiles still repeat too perfectly. Missing individual colour variation, rounded tile lips, irregular edges and fine contact shadows. |
| **d. Plaster** | **Partly** | Lighter cream walls at `(1080,360)` and `(350,520)`. Visible mottling beneath eaves at `(950,310)`. | Closer palette, but texture reads as digital noise and diagonal scratches. Target has translucent, softly bleeding ochre patches over warm white paper. |

## 2. Scores against target

| Area | Previous | New | Change |
|---|---:|---:|---:|
| Street view overall | 6.3 | **6.1** | −0.2 |
| Middle distance overall | 6.5 | **6.7** | +0.2 |
| Streets | 5.0 | **6.2** | +1.2 |
| Ink | 6.3 | **6.6** | +0.3 |
| Roofs | 5.8 | **6.3** | +0.5 |
| Plaster | 5.5 | **6.2** | +0.7 |

## 3. What got worse

- **Street composition.** New central building `(990,395)` blocks much of the approach to the Colosseum. Target's open sightline is its strongest compositional feature.
- **Street continuity.** Bare triangular ground at `(675,450)` and `(650,850)` makes building placement feel unfinished.
- **Ink hierarchy.** Some roof seams and building corners now dominate architectural details.
- **Texture artifacts.** Dark stippling beneath eaves `(1010,305)` looks dirty rather than watercoloured.

First two likely consequences of regenerated building placement.

## 4. Five highest-value next fixes

1. **Generate continuous curved street corridors.** Use Catmull–Rom splines, lateral displacement of 2–5% of street width, smooth width variation of ±8%. Offset façades along spline normals. Enforce clear road and sidewalk corridors through bends.

2. **Introduce ink line-weight hierarchy.** At 1672px width, aim for 1.5–2px silhouettes, 0.8–1.2px architectural edges, 0.4–0.7px tile seams. Add subtle stroke-width noise and occasional broken fine lines.

3. **Give each roof tile individual character.** Hash tile coordinates for ±8% brightness, ±4% hue variation, slight positional jitter and variable overlap. Add curved normal profiles, pale upper highlights and narrow underside contact shadows.

4. **Replace plaster speckle with layered watercolour washes.** Combine low-frequency domain-warped noise at roughly 0.4m, 1.5m and 4m scales. Blend warm ochre at 5–15% opacity over ivory. Add faint pigment accumulation around wash boundaries.

5. **Soften paving and irregularise curbs.** Reduce stone-joint contrast by 50–65%, vary stone size and tint, perturb curb segments slightly. Current dark Voronoi pattern `(440,790)` competes with buildings. Target paving almost disappears into paper.

**Art direction verdict:** Material improvements worthwhile. Keep them. Prioritise street composition and ink hierarchy next. Still reads more like an outlined 3D model than an illustrated history book.