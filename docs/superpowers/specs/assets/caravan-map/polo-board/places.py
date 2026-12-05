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
- Ferry: the Tigris carried goods downstream from Mosul to Baghdad and Basra; upstream went by land."""

# key: (name, lng, lat, kind, sells)   kind: city (walled, big market) | village | port (village on the water)
TOWNS = {
    'constantinople': ('Constantinople', 28.98, 41.01, 'city', None),
    'konya': ('Konya', 32.48, 37.87, 'city', 'carpets'),
    'trebizond': ('Trebizond', 39.72, 41.00, 'city', None),
    'aleppo': ('Aleppo', 37.16, 36.20, 'city', 'glass'),
    'damascus': ('Damascus', 36.29, 33.51, 'city', 'glass'),
    'tabriz': ('Tabriz', 46.29, 38.08, 'city', 'silk'),
    'baghdad': ('Baghdad', 44.36, 33.31, 'city', None),
    'isfahan': ('Isfahan', 51.67, 32.65, 'city', None),
    'hormuz': ('Hormuz', 56.95, 27.12, 'city', 'spices'),
    'sinope': ('Sinope', 35.15, 42.02, 'port', None),
    'kayseri': ('Kayseri', 35.49, 38.72, 'village', None),
    'sivas': ('Sivas', 37.02, 39.75, 'village', None),
    'erzincan': ('Erzincan', 39.49, 39.75, 'village', None),
    'erzurum': ('Erzurum', 41.27, 39.90, 'village', None),
    'ayas': ('Ayas', 35.79, 36.77, 'port', None),
    'acre': ('Acre', 35.08, 32.93, 'port', None),
    'mosul': ('Mosul', 43.13, 36.34, 'village', None),
    'basra': ('Basra', 47.81, 30.51, 'port', None),
    'kish': ('Kish', 53.98, 26.53, 'port', 'pearls'),
    'hamadan': ('Hamadan', 48.51, 34.80, 'village', None),
    'saveh': ('Saveh', 50.36, 35.02, 'village', None),
    'kashan': ('Kashan', 51.43, 33.98, 'village', None),
    'yazd': ('Yazd', 54.37, 31.90, 'village', 'silk'),
    'kerman': ('Kerman', 57.08, 30.28, 'village', None),
    'shiraz': ('Shiraz', 52.54, 29.61, 'village', None),
}

# Land roads: (from, to, [real waypoints (lng, lat) the road passed through]).
ROADS = [
    ('constantinople', 'konya', [(29.72, 40.43), (30.52, 39.78), (31.42, 38.36)]),   # Nicaea, Dorylaeum, Philomelion
    ('konya', 'kayseri', [(34.03, 38.37)]),                                          # Aksaray (Seljuk caravan road)
    ('kayseri', 'sivas', []),
    ('sivas', 'erzincan', []),
    ('erzincan', 'erzurum', []),
    ('erzurum', 'trebizond', [(40.23, 40.26)]),                                      # Bayburt
    ('erzurum', 'tabriz', [(44.08, 39.55), (44.95, 38.55)]),                         # Bayazid, Khoy
    ('ayas', 'kayseri', [(35.82, 37.45)]),                                           # Sis, Armenian capital
    ('ayas', 'aleppo', [(36.39, 36.38)]),                                            # Baghras
    ('aleppo', 'damascus', [(36.75, 35.13), (36.71, 34.73)]),                        # Hama, Homs
    ('damascus', 'acre', []),
    ('aleppo', 'mosul', [(37.98, 36.97), (39.03, 36.86), (41.22, 37.07)]),           # al-Bira, Harran, Nisibis
    ('mosul', 'tabriz', [(44.01, 36.19), (46.24, 37.39)]),                           # Arbil, Maragheh
    ('mosul', 'baghdad', [(44.39, 35.47), (44.45, 35.14)]),                          # Kirkuk, Daquq (east of the river)
    ('baghdad', 'basra', [(44.42, 32.48), (44.40, 32.03)]),                          # Hilla, Kufa (Euphrates side)
    ('damascus', 'baghdad', [(38.27, 34.55), (42.83, 33.64)]),                       # Palmyra, Hit (desert crossing)
    ('baghdad', 'hamadan', [(47.07, 34.31)]),                                        # Kermanshah (Great Khorasan Road)
    ('hamadan', 'saveh', []),
    ('tabriz', 'saveh', [(48.48, 36.67), (50.00, 36.27)]),                           # Zanjan, Qazvin
    ('saveh', 'kashan', [(50.88, 34.64)]),                                           # Qom
    ('kashan', 'isfahan', []),
    ('kashan', 'yazd', [(52.37, 33.38), (53.09, 32.86)]),                            # Ardestan, Nain
    ('isfahan', 'shiraz', [(52.65, 31.16)]),                                         # Abadeh
    ('yazd', 'kerman', [(55.27, 30.87)]),                                            # Anar
    ('kerman', 'hormuz', [(57.74, 28.67)]),                                          # Jiroft (Polo's Camadi)
    ('shiraz', 'hormuz', [(54.34, 27.68)]),                                          # Lar
]

# Sea lanes (a boat card pays the whole crossing). Waypoints are PIXELS on map.webp, read off the painting's own
# water: its coasts are stylised, so real sea coordinates can land on painted land.
SEA = [
    ('constantinople', 'sinope', [(494, 221), (525, 206)]),
    ('sinope', 'trebizond', [(584, 216)]),
    ('constantinople', 'ayas', [(464, 237), (448, 241), (436, 243), (422, 262), (420, 290), (436, 310), (460, 326),
                                (492, 333), (522, 330), (550, 323)]),
    ('ayas', 'acre', [(559, 333), (550, 361)]),
    ('basra', 'kish', [(752, 440), (775, 462), (805, 485)]),
    ('kish', 'hormuz', [(855, 500)]),
]

# River ferry, downstream only: the Tigris.
RIVER = [
    ('mosul', 'baghdad', [(43.25, 35.5), (43.68, 34.6), (43.87, 34.2), (44.2, 33.6)]),
    ('baghdad', 'basra', [(45.3, 32.6), (46.3, 32.18), (47.2, 31.0)]),
]

# Where the painting misleads the land reader (build.land_at): (from, to) -> the land of each space in order.
LAND_FIX = {('erzurum', 'trebizond'): ['mountains']}   # the Pontic pass reads orange-brown on the painting

GOODS = {'silk': '#b02a6b', 'spices': '#b5401f', 'glass': '#1f6f9a', 'carpets': '#8a5a14', 'pearls': '#4d6b75'}
