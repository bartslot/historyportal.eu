# Reference pictures for the historic cities

One History Lines picture per city, made with the History Lines skill in ChatGPT, two fresh passes (ink 10-14 %, then
colour over exactly that ink). They are art direction for the generated 3D city, not evidence. Before drawing, ChatGPT looks
the city up online (excavation reports, old plans, museum reconstructions) and lists what it used in `<city>-sources.md`.

Same frame for all: 1672 x 941, from just above the roofs (about 35 m up, looking 15 degrees down) along a main street of
ordinary houses towards the monument, houses filling the lower two thirds, a thin band of sky. Like the Rome target
`tmp-review/rome-plan/look/rome-street-a-colour.webp` in framing only: walls, roofs and trees must be the city's own.

| id | year | Monument in the picture | Ordinary houses | Trees and ground | Must NOT appear |
|---|---|---|---|---|---|
| constantinople | 565 | Hagia Sophia (shallow main dome with a ring of windows, half domes, plain buttressed brick and stone body), Hippodrome with obelisk behind | brick with stone bands, 2-4 floors, low red tile roofs, wooden balconies; colonnaded Mese | cypress, plane; the Bosporus | minarets, Ottoman houses, crosses on every roof |
| cordoba | 1000 | Great Mosque: long parallel gabled roofs, court with trees, square minaret; Roman bridge over the Guadalquivir | whitewashed, blank street walls, 1-2 floors round patios, low clay barrel-tile roofs | orange trees, palms, cypress | the cathedral in the middle of the mosque, the baroque bell tower, the Albolafia wheel |
| paris | 1380 | Notre-Dame (two flat towers, slim flèche, flying buttresses), bridges lined with houses, the Palais with Sainte-Chapelle | timber frame and plaster, 3-5 narrow floors stepping out over the street, steep gables, tile and slate, tall chimneys | lime, oak and poplar on the banks | Haussmann streets, the Eiffel Tower, spires on Notre-Dame's towers |
| alexandria | 100 | the Pharos (square, then octagonal, then round stage, fire and statue), the Heptastadion, harbour | pale limestone, 2-3 floors, some flat roofs and some tiled, straight wide streets with colonnades | date palms, sycamore figs | domes, minarets, the fort of Qaitbay |
| cairo | 1340 | the Qalawun complex on Bayn al-Qasrayn with minarets, the Citadel on its spur behind | ochre limestone below and plaster above, 3-5 floors, wooden lattice windows (mashrabiya), flat roofs with wind catchers | date palms, sycamore figs | pencil-thin Ottoman minarets, the Muhammad Ali mosque, Sultan Hassan (1356) |
| carthage | -150 | the round war harbour with its island and ship sheds, Byrsa hill with the temple of Eshmun and its long stair | whitewashed and ochre plaster, up to 6 floors on the hill, flat roofs with cistern heads | olives, pomegranates, umbrella pine, palms | Roman baths, arenas, tiled Roman roofs, columns everywhere |
| baghdad | 800 | the Round City: double wall, domed gate, the Golden Gate palace with its green dome and horseman, the mosque beside it | baked and sun-dried brick, 1-2 floors round courts, flat roofs with parapets, arcaded market street | date palms, canals | minarets of later date, tile-covered domes, sand desert right up to the wall |
| babylon | -570 | Etemenanki (seven stages, the top one blue glazed), the blue Ishtar Gate and the Processional Way | mud brick, 1-3 floors, blank walls with saw-tooth fronts, flat roofs of palm beams | date palms, tamarisk, the Euphrates with its pier bridge | hanging gardens (no secure evidence), a spiral tower, columns |
| isfahan | 1650 | Maidan-i Shah with the Shah Mosque (blue dome, turned iwan, two pairs of minarets), Ali Qapu, Lotfollah dome | mud brick, 1-2 floors round courts, flat and small vaulted roofs, wind towers few | plane trees and poplars in rows, water channels | green lawns and modern fountain on the square |
| venice | 1500 | the wooden Rialto bridge with its lifting middle and shops, Grand Canal; San Marco and the campanile (low temporary roof) far behind | brick and pink plaster, 3-4 floors, pointed Gothic windows in white Istrian stone, low tile roofs, funnel chimneys, water doors | hardly any trees; gondolas of all colours | the stone Rialto (1591), Salute church (1687), black-only gondolas, motor boats |
| florence | 1480 | Santa Maria del Fiore: Brunelleschi's dome with lantern, Giotto's campanile; Ponte Vecchio | brown-ochre stone and plaster, 3-5 floors, deep wooden eaves, low tile roofs, a few cut-down towers | cypress and olive on the hills | the marble cathedral front (1887; it was unfinished), the Vasari corridor (1565), the Uffizi (1560) |
| hormuz | 1500 | the harbour front of the island city (Jarun), the kings' palace and the tall minaret of the congregational mosque; bare red, white and ochre salt hills behind | coral stone and mud brick, white gypsum plaster, 2-3 floors, flat roofs with parapets, wind catchers, shade mats | a few date palms only, no spring on the island; sewn dhows with lateen sails on the beach and at anchor | the red Portuguese fort (1507/1515), nailed European ships, green hills. The Polos' Hormuz (1272) was the older town on the mainland near Minab, not this one |

## Ships (bart, 2026-12-22: ships in the water at Hormuz and Venice)

From existing models only (bart's 3D folder, `~/BartsMedia/historyportal/library`, the Marco Polo Blender scenes), nothing
modelled from scratch, nothing whose licence forbids redistribution. Wanted: a dhow or other lateen boat (Hormuz, Cairo,
Alexandria), a Venetian galley, a round sailing ship or cog, a gondola, an ancient galley (Carthage, Alexandria), a small
river boat. Export per ship `docs/cities/ships/<name>.glb`: at most about 4,000 triangles, no textures, metres, length along
+X, waterline at y = 0, materials named `hull`, `deck`, `sail`, `rope`; source and licence in `docs/cities/ships/credits.json`.
A type that is missing is listed there as missing, not made.
