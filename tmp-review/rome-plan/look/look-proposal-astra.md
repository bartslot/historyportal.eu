# Rome, 210 AD — Look proposal

### 1. The picture

At a camera tilt of 55°, the eye finds the Colosseum first. Its pale stone catches the sun, its arcades hold the deepest shadows in the picture. Second, the eye follows a broad, light street towards the Forum, between warm roofs and little islands of green. Third, individual courtyard gardens, shop awnings and shaded alleys come into focus. Beyond them, the hills rise through increasingly pale washes of blue and ochre. As in the approved History Lines drawing, the foreground carries the pen work, the middle distance carries the colour, and the distance leaves room for the paper.

### 2. Palette

Keep the lesson map’s warm colours. Give ordinary buildings a narrower range of brightness so the monuments stand out.

| Material | Colours |
|---|---|
| Warm paper | `#f6edd9` |
| Brown ink | `#4e3a2a` |
| Lime plaster | `#ecdcb8` `#e6cfa4` `#efe2c6` `#dfc497` `#e9d6b0` |
| Ochre and red plaster | `#d4a36f` `#bd795d` |
| Fired roof tile | `#c8835f` `#bf7756` `#cf9068` `#b86f4f` |
| Travertine and marble | `#f3ead6` `#d9cdb4` |
| Exposed brick | `#c9976f` `#b98562` |
| Bronze | `#b9954a` |
| Paving and earth | `#b9b3a6` `#e4d9c0` `#d8c39a` |
| Garden, pine, cypress | `#a9b77c` `#7f9a5b` `#5f7a4e` |

Let broad washes vary brightness by ±4% over 20–40 m. Keep paper grain at roughly 2%. Reserve near-white `#fff9ec` for occasional sunlit stone edges and water reflections.

### 3. Ink weight

Use screen-space depth to find silhouettes. Have the building generator supply the important architectural lines. Combine both in brown ink.

| View | Principal contour | Interior detail |
|---|---|---|
| Near, zoom 17+ | 1.5 px | 0.8 px |
| Middle, zoom 15–16 | 1.0 px | 0.5 px |
| Far, zoom 13–14 | 0.6 px at 40% opacity | Landmark accents only |

Widths in CSS pixels. Adjust continuously for apparent size within the tilted view. Give monuments up to 20% heavier contours.

Leave adjoining plaster walls, roof triangles, individual tiles, tree facets and distant houses unlined. Allow weaker strokes to break naturally. Keep ink steady during camera movement.

### 4. Roofs

Roofs make up much of the picture. Group neighbouring roofs into families of terracotta, with small changes in warmth and age.

Start with pitches of 15–25°, eaves projecting 30–50 cm, occasional flat sections and visible courtyard openings. Vary ridge direction with the building plan. Paint a narrow darker wash beneath the ridge and a broken light stroke along selected sunlit edges. Above zoom 17, suggest tile courses with a few fine strokes.

*Exact roof forms, pitches and colours are reconstruction choices for ordinary houses.*

### 5. Walls and shop fronts

Keep plaster broad and quiet. Give roughly one house in eight an ochre or faded red finish. Deepen pigment by 6–10% across the lowest third of walls.

On shopping streets, recess openings 40–70 cm into the frontage. Paint interiors dark warm brown `#684c39`. Add faded linen awnings, timber shutters, stalls and occasional carts above zoom 16. Leave stretches of blank wall beside them. No people in the first version.

*Shop positions, painted finishes and awning distribution are conjectural unless documented.*

### 6. Streets and paving

Draw actual street polygons with resolved junctions. Start with main streets 6–8 m wide, side streets 3–5 m and alleys around 2 m.

Wash basalt pale grey-brown, with worn lighter centres and dusty ochre margins. Give public squares larger, quieter slabs of cream stone. Show intermittent paving joints above zoom 17. Add kerbs, drains, steps and stepping stones only where historically justified.

### 7. Painted shadows

Fix the sun in the north-west, azimuth 315°, elevation 40°. Shadows fall south-east. A 10 m wall casts roughly 12 m of shadow on level ground.

Use three softly separated tones per surface. Multiply shaded faces by cool `#cfd6e0`. Bake cast shadows offline from the low-poly buildings onto terrain-following masks. Start with a `#78859a` wash at 24% opacity, feathered over 30–60 cm. Deepen contact shade beneath columns, eaves and arcades.

Keep light direction identical across architecture, trees and terrain. No moving shadow maps or glossy materials.

### 8. Trees

Umbrella pines have slender exposed trunks and broad, uneven crowns, 10–16 m tall and 7–12 m across. Cypresses form narrow dark vertical strokes, 8–14 m tall and 1.5–3 m across.

Build three distinct crown shapes per species, 30–80 triangles each. Group distant trees into shared masses. Allow deliberate rows in formal gardens and looser groups elsewhere.

*Species distribution, planting and dimensions are illustrative.*

### 9. The Tiber

Choose silty turquoise `#79a8a5`, deepening to `#608f94`, with warm shallows and sandy `#d9c79e` banks. Build one continuous river profile through the city. Follow its bends with sparse, broken cream strokes. Keep water still on classroom hardware.

Show shelving banks, reeds and working quays. Exclude modern embankments. *Ancient shoreline and bridge count remain subject to verification.*

### 10. Hills

Use twice actual relief at zoom 12, easing to true height by zoom 15. Paint sunlit slopes warm ochre and shaded slopes cool sage. Add sparse contour-following hatching on steep exposed ground. Set buildings on level terraces with retaining walls where needed.

*Ancient ground levels, including the restored Velia ridge, require local evidence.*

### 11. Distance fading to paper

Across the farthest 40% of the visible city, progressively reduce saturation by 35%, soften contrast and mix in up to 45% pale blue-grey `#d9e3df`, followed by warm paper. Lose windows first, then eaves, then individual roofs. Retain the hill profile and principal monuments.

Share one stationary paper grain across map and city. Keep labels crisp above it.

### 12. First proof

Build a 300 m invented hillside street with tenements, a temple front, courtyard, five trees and a river bend. Then repeat on a real 200–300 m stretch beside the Colosseum. Show Bart six stills and one continuous flight from the lesson map.

Approve when all five checks pass.

1. Colosseum recognisable without labels at zoom 14.
2. Main street traceable through the neighbourhood at zoom 15.
3. At zoom 17, shadows give buildings weight and every wall meets the slope.
4. During flight, roofs merge quietly without flickering ink, sudden detail changes or visible seams.
5. On a real low-end Chromebook, the flight holds 30 fps and retains the same visual hierarchy.