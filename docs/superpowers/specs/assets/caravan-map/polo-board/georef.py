"""Georeference Bart's painted biome map (map.webp, 2000x1038): real lng/lat -> image pixels.
The painting is stylised, so a thin-plate spline through coastline control points read off the image
(gridded zooms, 2026-12-05) carries real coordinates onto it. Run: python3 georef.py (leave-one-out check)."""
import numpy as np
from scipy.interpolate import RBFInterpolator

# (name, lng, lat, x, y): a real feature and where the painting shows it.
CONTROL = [
    ('Bosporus, Constantinople', 28.98, 41.02, 474, 231),
    ('Sinop cape', 35.15, 42.02, 555, 209),
    ('Black Sea SE corner (Hopa)', 41.50, 41.45, 657, 228),
    ('Gulf of Iskenderun head', 36.00, 36.90, 573, 313),
    ('Cyprus, Cape Andreas', 34.59, 35.69, 549, 335),
    ('Cyprus, Cape Akamas', 32.28, 35.06, 520, 348),
    ('Med SE corner (Gaza)', 34.45, 31.50, 547, 413),
    ('Gulf of Aqaba tip', 34.95, 29.55, 555, 445),
    ('Gulf of Suez tip', 32.55, 29.97, 521, 438),
    ('Lake Tuz', 33.35, 38.75, 534.5, 273),
    ('Lake Van', 42.85, 38.65, 673, 275),
    ('Lake Urmia', 45.40, 37.70, 709, 295),
    ('Caspian SW bend (Anzali)', 49.45, 37.47, 767, 305),
    ('Caspian SE corner (Gorgan bay)', 54.00, 36.85, 832, 308),
    ('Gulf head (Shatt al-Arab)', 48.50, 29.95, 740, 427),
    ('Qatar north tip', 51.22, 26.17, 793, 508),
    ('Musandam tip', 56.38, 26.38, 868, 502),
    ('Bandar Abbas shore', 56.27, 27.18, 868, 487),
]


def model(points=CONTROL, smoothing=0.0):
    ll = np.array([(p[1], p[2]) for p in points])
    xy = np.array([(p[3], p[4]) for p in points])
    return RBFInterpolator(ll, xy, kernel='thin_plate_spline', smoothing=smoothing, degree=1)


def project(lng_lat, smoothing=0.0):
    """[(lng, lat), ...] -> [(x, y), ...] on map.webp."""
    return model(smoothing=smoothing)(np.array(lng_lat, dtype=float))


if __name__ == '__main__':
    for i, p in enumerate(CONTROL):
        rest = CONTROL[:i] + CONTROL[i + 1:]
        x, y = model(rest)(np.array([[p[1], p[2]]]))[0]
        print(f'{p[0]:32} off by {np.hypot(x - p[3], y - p[4]):5.1f} px  (predicted {x:.0f},{y:.0f} vs {p[3]},{p[4]})')
