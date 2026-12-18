"""Towns, roads, sea lanes and the river for the Constantinople to Hormuz board, as in Marco Polo's time
(out 1271 by Acre, Ayas, Anatolia, Tabriz, Persia to Hormuz; home 1295 by Tabriz, Trebizond, Constantinople).
Coordinates are the real places (lng, lat).

Accuracy pass (2026-12-05):
- Hormuz is Old Hormuz on the mainland by Minab, where Polo found it; the town moved to the island about 1300.
- Sultaniya is left out: founded after 1302. Tabriz is the Ilkhan capital and the big market of the age.
- Goods follow Polo and the trade of the 1200s: carpets of Turcomania (Konya), Syrian glass (Aleppo, Damascus),
  silk cloth of Tabriz and Yazd ("yasdi"), Indian spices landed at Hormuz, Gulf pearls through Kish (Qais).
- Roads are the Seljuk caravan road across Anatolia, the Trebizond road, the Great Khorasan Road (Baghdad to
  Hamadan), the desert road by Palmyra, and Polo's way south: Yazd, Kerman, Camadi (Jiroft), down to Hormuz.
- Four goods only (Bart, 2026-12-06): glass (Venice, Aleppo, Damascus), silk (Yazd, Isfahan), spices (Hormuz),
  jade (Tabriz: Khotan jade sold in the Ilkhan capital; Khotan itself is off the board). Carpets and pearls are out.
- Ferry: the Tigris carried goods downstream from Mosul to Baghdad and Basra; upstream went by land.
- Venice (added 2026-12-05): the Polos sailed from Venice to Acre in 1271 and came home in 1295 by Trebizond,
  Constantinople and Negroponte. Venice sells glass: the glassmakers' guild statute (Capitulare de fiolaris) is
  dated 1271; the furnaces moved to Murano in 1291.
- The Venetian sea road: down the Adriatic to Durazzo, on to Modon (Venetian since 1207, "the eyes of the
  Republic"), then by Negroponte (a Venetian bailo) to Constantinople, or past Crete to Acre.
- The land road is the Via Egnatia: Durazzo, Ohrid, Thessalonica (the St Demetrius fair), Philippi, Rhaidestos,
  Constantinople.
- Ragusa (Dubrovnik), a walled port city under Venice from 1205 to 1358, is the extra stop on the land way round the
  Adriatic (Bart, 2026-12-05: Venice needs a land route). The road follows the old Roman coast road of the Tabula
  Peutingeriana (Aquileia, Tarsatica, Senia, Iader, Salona, Narona, Epidaurum, Scodra, Dyrrachium); by 1290 a slow
  mountain track, so its spaces read as mountains. Drawn as a city, not a port: on this board a port means a boat.
- Sinope was the Seljuk port of the Black Sea (taken 1214 for its trade), tied to Sivas by the caravan road past the
  Duragan Han (1266), Amasya and Tokat.

Fewer stops, more choice (Bart, 2026-12-06: "Less stops, more choice"): a road is paid whole and never stopped on, so
every town is a choice. Erzincan (Polo's Arzinga) is a pass-through on the Sivas to Erzurum road, not a stop. Four real
roads give the towns with two ways out a third:
- Konya to Ayas over the Cilician Gates (Eregli, the Gates, Tarsus, Adana), the Via Tauri into Armenian Cilicia.
- Hamadan to Isfahan by Karaj of Abu Dulaf and Golpayegan, a road of the Arab geographers (Ibn Khurradadhbih).
- Yazd to Shiraz by Abarkuh and Dehbid.
- Basra to Shiraz by Ahvaz, Arrajan and the Kazerun passes, the old road from Iraq into Fars.
Kashan is folded into Isfahan (Bart, 2026-12-07: "too close", small towns crowded before a big city): Isfahan takes
the road from Saveh by Qom and Kashan, and the road to Yazd by Nain.
Then every close pair (Bart, 2026-12-07: "combine all close proximity places"), the stop kept, the other a waypoint:
- Saveh into Hamadan: Hamadan keeps the Great Khorasan Road; Tabriz comes down by Zanjan; Isfahan by Golpayegan.
- Sivas into Kayseri: Kayseri takes the Sinope road (by Tokat and Sivas) and the Trebizond road (Sivas, Erzincan).
- Erzurum into Trebizond: the Trebizond to Tabriz road, Polo's way home in 1295, runs whole by Erzurum.
- Durazzo into Ragusa: Ragusa takes the Venetian sea road and the Via Egnatia by Scutari and Durazzo."""

# key: (name, lng, lat, kind, sells)   kind: city (walled, big market) | village | port (village on the water)
TOWNS = {
    'constantinople': ('Constantinople', 28.98, 41.01, 'city', None),
    'konya': ('Konya', 32.48, 37.87, 'city', None),
    'trebizond': ('Trebizond', 39.72, 41.00, 'city', None),
    'aleppo': ('Aleppo', 37.16, 36.20, 'city', None),     # Bart 12-07: a normal city, Ayas folded in; glass is Damascus's
    'damascus': ('Damascus', 36.29, 33.51, 'city', 'glass'),  # Bart 12-07: Acre folded in
    'tabriz': ('Tabriz', 46.29, 38.08, 'city', 'jade'),
    'baghdad': ('Baghdad', 44.36, 33.31, 'city', None),
    'isfahan': ('Isfahan', 51.67, 32.65, 'city', 'silk'),
    'hormuz': ('Hormuz', 56.95, 27.12, 'city', 'spices'),
    'sinope': ('Sinope', 35.15, 42.02, 'port', None),
    'kayseri': ('Kayseri', 35.49, 38.72, 'village', None),
    'mosul': ('Mosul', 43.13, 36.34, 'village', None),
    'basra': ('Basra', 47.81, 30.51, 'port', None),
    'kish': ('Kish', 53.98, 26.53, 'port', None),
    'hamadan': ('Hamadan', 48.51, 34.80, 'village', None),
    'yazd': ('Yazd', 54.37, 31.90, 'village', 'silk'),
    'kerman': ('Kerman', 57.08, 30.28, 'village', None),
    'shiraz': ('Shiraz', 52.54, 29.61, 'village', None),
    'venice': ('Venice', 12.34, 45.44, 'city', 'glass'),
    'thessalonica': ('Thessalonica', 22.94, 40.64, 'city', None),
    'modon': ('Modon', 21.70, 36.82, 'port', None),
    'negroponte': ('Negroponte', 23.60, 38.46, 'port', None),
    'ragusa': ('Ragusa', 18.09, 42.65, 'city', None),
}

# Land roads: (from, to, [real waypoints (lng, lat) the road passed through]).
ROADS = [
    ('constantinople', 'konya', [(29.72, 40.43), (30.52, 39.78), (31.42, 38.36)]),   # Nicaea, Dorylaeum, Philomelion
    ('konya', 'kayseri', [(34.03, 38.37)]),                                          # Aksaray (Seljuk caravan road)
    ('kayseri', 'trebizond', [(37.02, 39.75), (39.49, 39.75), (40.23, 40.26)]),      # Sivas, Erzincan, Bayburt
    ('trebizond', 'tabriz', [(40.23, 40.26), (41.27, 39.90), (44.08, 39.55), (44.95, 38.55)]),  # Bayburt, Erzurum,
    #   Bayazid, Khoy
    ('aleppo', 'kayseri', [(36.39, 36.38), (35.82, 37.45)]),                         # Baghras, Sis (Ayas folded into Aleppo)
    ('aleppo', 'damascus', [(36.75, 35.13), (36.71, 34.73)]),                        # Hama, Homs
    ('aleppo', 'mosul', [(37.98, 36.97), (39.03, 36.86), (41.22, 37.07)]),           # al-Bira, Harran, Nisibis
    ('mosul', 'tabriz', [(44.01, 36.19), (46.24, 37.39)]),                           # Arbil, Maragheh
    ('mosul', 'baghdad', [(44.39, 35.47), (44.45, 35.14)]),                          # Kirkuk, Daquq (east of the river)
    ('baghdad', 'basra', [(44.42, 32.48), (44.40, 32.03)]),                          # Hilla, Kufa (Euphrates side)
    ('damascus', 'baghdad', [(38.27, 34.55), (42.83, 33.64)]),                       # Palmyra, Hit (desert crossing)
    ('baghdad', 'hamadan', [(47.07, 34.31)]),                                        # Kermanshah (Great Khorasan Road)
    ('tabriz', 'hamadan', [(47.70, 37.42), (48.48, 36.67)]),                         # Miyaneh, Zanjan
    ('isfahan', 'yazd', [(53.09, 32.86)]),                                           # Nain
    ('isfahan', 'shiraz', [(52.65, 31.16)]),                                         # Abadeh
    ('yazd', 'kerman', [(55.27, 30.87)]),                                            # Anar
    ('kerman', 'hormuz', [(57.74, 28.67)]),                                          # Jiroft (Polo's Camadi)
    ('shiraz', 'hormuz', [(54.34, 27.68)]),                                          # Lar
    ('ragusa', 'thessalonica', [(18.80, 42.43), (19.51, 42.07), (19.45, 41.32), (20.08, 41.11), (20.80, 41.12),
                                (21.33, 41.03), (22.05, 40.80)]),  # Cattaro, Scutari, Durazzo, then the Via Egnatia:
    #   Elbasan, Ohrid, Heraclea, Edessa
    ('thessalonica', 'constantinople', [(23.85, 40.82), (24.29, 41.01), (25.40, 41.12), (26.38, 40.92),
                                        (27.51, 40.98), (28.25, 41.08)]),  # Amphipolis, Philippi, Mosynopolis,
    #   Kypsela, Rhaidestos, Selymbria
    ('sinope', 'kayseri', [(35.06, 41.42), (35.83, 40.65), (36.55, 40.31), (37.02, 39.75)]),  # Duragan Han, Amasya,
    #   Tokat, Sivas
    ('venice', 'ragusa', [(12.75, 45.70), (13.37, 45.80), (14.05, 45.62), (14.50, 45.33), (15.08, 44.95),
                          (15.42, 44.10), (16.52, 43.56), (17.62, 43.07)]),  # Altinum, Aquileia, Karst, Tarsatica,
    #   Senia, Iader, Salona, Narona (nudged inland where the painted coast bulges)
    ('konya', 'aleppo', [(34.05, 37.51), (34.79, 37.28), (34.89, 36.92), (35.32, 37.00), (36.39, 36.38)]),
    #   Eregli, Cilician Gates, Tarsus, Adana, Baghras (Ayas folded into Aleppo, Bart 12-07)
    ('hamadan', 'isfahan', [(49.70, 34.05), (50.29, 33.45)]),                         # Karaj, Golpayegan
    ('yazd', 'shiraz', [(53.28, 31.13), (53.23, 30.35)]),                             # Abarkuh, Dehbid
    ('basra', 'shiraz', [(48.67, 31.32), (50.24, 30.60), (51.65, 29.62)]),            # Ahvaz, Arrajan, Kazerun
]

# Sea lanes (a boat card pays the whole crossing). Waypoints are PIXELS on map.webp, read off the painting's own
# water: its coasts are stylised, so real sea coordinates can land on painted land.
SEA = [
    ('constantinople', 'sinope', [(494, 221), (525, 206)]),
    ('sinope', 'trebizond', [(584, 216)]),
    ('constantinople', 'negroponte', [(464, 237), (448, 241), (436, 243), (422, 262), (410, 276), (398, 286)]),
    ('negroponte', 'aleppo', [(398, 286), (416, 293), (436, 310), (460, 326), (492, 333), (522, 330), (550, 323)]),
    ('venice', 'ragusa', [(237, 152), (248, 166), (262, 182), (276, 198), (296, 207)]),  # open sea
    ('ragusa', 'modon', [(306, 213), (318, 223), (324, 240), (322, 252), (330, 268), (344, 290), (355, 304)]),  # by Durazzo
    ('modon', 'negroponte', [(366, 323), (380, 326), (392, 322), (398, 308), (403, 296), (399, 287)]),
    ('modon', 'damascus', [(358, 318), (372, 336), (395, 352), (432, 354), (470, 360), (505, 368), (535, 378)]),
    ('basra', 'kish', [(752, 440), (775, 462), (805, 485)]),
    ('kish', 'hormuz', [(855, 500)]),
]

# River ferry, downstream only: the Tigris.
RIVER = [
    ('mosul', 'baghdad', [(43.25, 35.5), (43.68, 34.6), (43.87, 34.2), (44.2, 33.6)]),
    ('baghdad', 'basra', [(45.3, 32.6), (46.3, 32.18), (47.2, 31.0)]),
]

# Where the painting misleads the land reader (build.land_at): (from, to) -> the land of each space in order.
LAND_FIX = {
    ('kayseri', 'trebizond'): ['mountains'] * 3,        # the upper Euphrates gorges by Erzincan, the Pontic pass
    ('damascus', 'baghdad'): ['desert'] * 4,            # the Syrian desert by Palmyra, painted half green
    ('konya', 'aleppo'): ['mountains', 'mountains'],    # the Cilician Gates over the Taurus, then the Amanus by Baghras
    ('basra', 'shiraz'): ['steppe', 'mountains', 'mountains'],   # Khuzistan plain, then the Kazerun passes
    # Accuracy pass for the terrain boards (2026-12-06): the painting's colours put these roads in the wrong land.
    ('constantinople', 'konya'): ['steppe'] * 2,        # Nicaea, Dorylaeum, Philomelion: the Anatolian plateau steppe
    ('trebizond', 'tabriz'): ['mountains'] * 3,         # the Pontic pass, the Armenian highland past Ararat (Polo's Noah's mountain)
    ('aleppo', 'kayseri'): ['mountains', 'mountains'],  # by Baghras and Sis over the Taurus and Anti-Taurus
    ('isfahan', 'yazd'): ['desert'],                    # Nain and the edge of the great salt desert
    ('yazd', 'kerman'): ['desert'],                     # Polo's seven days from Yazd, desert and scrub
    ('kerman', 'hormuz'): ['mountains'] * 2,            # Polo's long descent from Kerman by Camadi to the Hormuz plain
    ('shiraz', 'hormuz'): ['mountains'] * 3,            # across the southern Zagros by Lar
    ('ragusa', 'thessalonica'): ['mountains'] * 3,      # the coast track to Durazzo, the Via Egnatia over the Candavian mountains
    ('thessalonica', 'constantinople'): ['steppe'] * 3, # the Via Egnatia across the Thracian plain
}

GOODS = {'glass': '#1f6f9a', 'silk': '#6b3fa0', 'spices': '#b5401f', 'jade': '#1f6b3a'}   # Bart 12-17: silk purple, jade dark green
