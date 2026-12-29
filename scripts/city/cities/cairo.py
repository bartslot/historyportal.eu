"""Cairo about 1340, under al-Nasir Muhammad: Bayn al-Qasrayn with Qalawun's complex, the Citadel on its spur behind.

The main street and many of the lanes of the Fatimid town are still there (OpenStreetMap), and so are the monuments, which stand
on their own footprints: Qalawun (1285), al-Nasir's madrasa (1303), al-Salih (1243), al-Aqmar (1125), al-Hakim (1013), al-Azhar
(970), the three gates (1087-1092), al-Nasir's mosque in the Citadel (1335). Heights after K. A. C. Creswell, The Muslim
Architecture of Egypt. Not there yet: Barquq's complex (1386), the minarets on Bab Zuwayla (1415), Sultan Hasan (1356), every
Ottoman pencil minaret. Single houses are invented by rule."""
import math

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

from common import City, court_palace, minaret, polys, rect, shifted

C = City('cairo', 'Cairo', 1340, (31.2606, 30.0440), pad=(0.0165, 0.0185), seed=43)
C.terrain = dict(smooth_m=85)
C.credits = 'Monuments on their footprints, heights after K. A. C. Creswell; streets © OpenStreetMap contributors, Overture Maps. Ground: Mapzen Terrain Tiles.'
C.source = dict(basis='standing buildings', certain='main street, monuments, gates', invented='the single houses, part of the lanes')
STONE, PALE, WARM, GREEN = '#f0d5a6', '#f9ead0', '#e7c48e', '#a4bfa0'
WP = dict(w=1.5, h=4.4, step=4.6, y=[3, 10], shape='pointed')
way = LineString([C.m(*p) for p in ((31.25776, 30.04300), (31.25860, 30.04470), (31.25985, 30.04650), (31.26085, 30.04790), (31.26128, 30.04905), (31.26155, 30.05020), (31.26180, 30.05160), (31.26260, 30.05330), (31.26345, 30.05530))])
C.street(way, 'main', 9)
# Bayn al-Qasrayn, "between the two palaces": the Fatimid parade ground, by now built up to a wide stretch of the main street. How wide it still was is a guess
C.square(LineString([C.m(31.26148, 30.05047), C.m(31.26142, 30.0502), C.m(31.26133, 30.0498)]).buffer(11), 'Bayn al-Qasrayn')
sb = 22.0

# ---- Qalawun and its neighbours along the west side
(qx, qy), QL, QW, QB = C.find('^مجموعة السلطان قلاوون|Qalawun|قلاوون')
QB = sb
A = 66
qal = [dict(t='box', a=0, b=24, la=A, lb=18, y0=0, y1=20, merlon='step', pilasters=dict(step=6.6, w=1.6, d=0.8), win=[dict(w=1.6, h=3, step=6.6, y=2.4, shape='rect'), dict(w=3.4, h=9.6, step=6.6, y=7.4, shape='pointed', c='#8d7657', frame=PALE, fw=0.45)]),
       dict(t='box', a=19, b=0, la=28, lb=30, y0=0, y1=19, merlon='step', win=dict(w=1.5, h=4, step=5, y=10, shape='pointed')), dict(t='cyl', a=19, r=10.5, n=8, y0=19, y1=26, c=PALE, win=dict(w=1.6, h=3.6, step=9, y=20.6, shape='pointed')), dict(t='dome', a=19, r=10.2, y0=26, h=12, n=16, m=6, shape='pointed', ribs=8, c=PALE, finial=2.4),
       dict(t='box', a=-18, b=-6, la=30, lb=14, y0=0, y1=15, merlon='step'), dict(t='box', a=-3, b=-22, la=60, lb=12, y0=0, y1=13, merlon='step', win=dict(w=1.4, h=3, step=6, y=6, shape='pointed')), dict(t='iwan', a=-4, b=33.3, la=6, lb=1.4, y0=0, y1=15, w=3.4, h=9.5, face=[2, 0], frame='#fbf3e2', fw=0.7)]
qal += [dict(t='box', a=0, b=b, la=A + 0.5 if b == 24 else 28.5, lb=18.5 if b == 24 else 30.5, y0=17.5, y1=18.5, c='#d9b98a') for b in (24,)]   # the band of writing along the street front
qal += minaret(57, 8.4, PALE, 28, 22, 'square', 0)[:1] + [dict(t='box', a=28, b=22, la=7, lb=7, y0=41, y1=48, c=PALE, win=dict(w=1.1, h=3, step=3, y=43, shape='horseshoe'), merlon='step'), dict(t='cyl', a=28, b=22, r=2.8, n=10, y0=48, y1=54.5, c=PALE), dict(t='dome', a=28, b=22, r=2.8, y0=54.5, h=3.6, n=8, m=3, shape='bulb', ribs=4, c=PALE, finial=1.8)]
C.mark("Sultan Qalawun's complex", (qx, qy), QB, qal, 58, c=STONE, on='low')
nx, ny = qx + math.sin(math.radians(sb)) * 49, qy + math.cos(math.radians(sb)) * 49
nas = [dict(t='box', la=26, lb=66, y0=0, y1=16, merlon='step', win=WP), dict(t='iwan', b=33.4, la=8, lb=1.2, y0=0, y1=14, w=3, h=8, face=[2, 0], frame=PALE, fw=0.7), dict(t='cyl', a=6, b=20, r=5, n=8, y0=16, y1=20, c=PALE)] + minaret(43, 6.6, PALE, -4, 28)
C.mark("al-Nasir Muhammad's madrasa", (nx, ny), sb, nas, 43, c=WARM, on='low')
(ax, ay), AL, AW, AB = C.find('الصالح نجم|الصالحية|Salih Nagm')
C.mark('Madrasa of al-Salih', (ax + 6, ay), sb, court_palace(60, 44, 14, 2, 1, 9, STONE, 'step', dict(w=1.5, h=4, step=5, y=7, shape='pointed')) + minaret(37, 7, PALE, 0, -20, 'square') + [dict(t='box', a=36, b=-16, la=12, lb=12, y0=0, y1=13), dict(t='dome', a=36, b=-16, r=5.6, y0=13, h=8, n=12, m=5, shape='pointed', ribs=6, c=PALE, finial=1.5)], 37, c=STONE, on='low')

# ---- the great courts
def mosque(name, find, h, mins, L=None, W=None, b=None, c=STONE, dome=None, at=None):
    # at: lng, lat of a building the open data has without a name
    try:
        (x, y), l0, w0, b0 = (C.m(*at), L, W, b) if at else C.find(find)
    except SystemExit as e:
        print(e)
        return None
    L, W, b = L or l0, W or w0, b0 if b is None else b
    t = L * 0.26
    parts = [dict(t='box', a=L / 2 - t / 2, la=t, lb=W, y0=0, y1=h, merlon='step', win=dict(w=1.6, h=4, step=6, y=h * 0.45, shape='pointed')), dict(t='box', a=-L / 2 + 6, la=12, lb=W, y0=0, y1=h, merlon='step'),
             dict(t='box', a=-t / 2 + 6, b=W / 2 - 7, la=L - t - 12, lb=14, y0=0, y1=h, merlon='step', win=dict(w=1.6, h=4, step=6, y=h * 0.45, shape='pointed')), dict(t='box', a=-t / 2 + 6, b=-W / 2 + 7, la=L - t - 12, lb=14, y0=0, y1=h, merlon='step', win=dict(w=1.6, h=4, step=6, y=h * 0.45, shape='pointed')),
             dict(t='arcade', a0=L / 2 - t - 0.6, b0=-W / 2 + 14, a1=L / 2 - t - 0.6, b1=W / 2 - 14, y0=0, y1=h * 0.96, bays=11, d=1.2, shape='pointed', c=PALE), dict(t='arcade', a0=-L / 2 + 12.6, b0=-W / 2 + 14, a1=-L / 2 + 12.6, b1=W / 2 - 14, y0=0, y1=h * 0.96, bays=11, d=1.2, shape='pointed', c=PALE)]
    for m in mins(L, W):
        parts += m
    if dome:
        parts += [dict(t='cyl', a=L / 2 - 8, r=dome[0], n=8, y0=h, y1=h + 4, c=PALE), dict(t='dome', a=L / 2 - 8, r=dome[0], y0=h + 4, h=dome[0] * 1.1, n=14, m=5, shape='pointed', ribs=7, c=dome[1], finial=1.6)]
    C.mark(name, (x, y), b, parts, h + 30, c=c, on='low')
    return x, y


hak = lambda L, W: [[dict(t='box', a=-L / 2 + 2, b=s * (W / 2 - 4), la=16, lb=16, y0=0, y1=22, c=STONE, merlon='step')] + shifted(minaret(22, 7, PALE), -L / 2 + 2, s * (W / 2 - 4), 22) for s in (-1, 1)]
mosque('Mosque of al-Hakim', '^(جامع|مسجد) الحاكم|Hakim', 12, hak, b=131, dome=(5, PALE))
mosque('al-Azhar', '^الجامع الأزهر|^(جامع|مسجد) الأزهر|Al-Azhar Mosque', 10, lambda L, W: [minaret(34, 6, PALE, -L / 2 + 8, 16)], L=88, W=74, b=125, dome=(5, PALE))
mosque('al-Aqmar', 'الأقمر|Aqmar', 10, lambda L, W: [minaret(20, 4, PALE, -L / 2 + 4, -W / 2 + 5, 'square')], L=38, W=26, b=sb + 90, c=PALE)

# ---- the gates of Badr al-Jamali
def gate(name, find, brg, round_):
    try:
        (x, y), *_ = C.find(find)
    except SystemExit as e:
        print(e)
        return
    tw = [dict(t='cyl', a=5, b=s * 9.5, r=5.6, n=14, y0=0, y1=21, c=STONE, merlon='square') if round_ else dict(t='box', a=4, b=s * 9.5, la=11, lb=10, y0=0, y1=21, c=STONE, merlon='square') for s in (-1, 1)]
    C.mark(name, (x, y), brg, tw + [dict(t='iwan', la=17, lb=12, y0=0, y1=20, w=4.8, h=8, shape='round', face=[1, 3], frame=PALE, fw=0.7, merlon='square')], 22, c=STONE, on='low')


gate('Bab Zuwayla', '^باب زويلة|Bab Zuwayla|Zuweila', 200, True)
gate('Bab al-Futuh', '^باب الفتوح|Bab al-Futuh', 22, True)
gate('Bab al-Nasr', '^باب النصر|Bab al-Nasr', 40, False)
f, n = C.m(31.26338, 30.05550), C.m(31.26499, 30.05425)
C.wall_line('North wall', LineString([(f[0] - 330, f[1] - 60), (f[0] - 15, f[1])]), 11, 5, dict(every=48, size=10, h=14), 'square', seg=170, c=STONE)
C.wall_line('North wall east', LineString([(f[0] + 16, f[1] - 4), (n[0] - 13, n[1] + 8)]), 11, 5, dict(every=48, size=10, h=14), 'square', seg=170, c=STONE)

# ---- the Citadel
cx, cy = C.m(31.26120, 30.02980)
ring = [(-190, -60), (-150, 90), (-60, 150), (70, 175), (190, 120), (235, 20), (170, -90), (40, -130), (-90, -150)]
for k, (p, q) in enumerate(zip(ring, ring[1:] + ring[:1])):
    C.wall_line(f'Citadel wall {k + 1}', LineString([(cx + p[0], cy + p[1]), (cx + q[0], cy + q[1])]), 13, 6, dict(every=52, size=15, h=19, round=True, n=10), 'square', seg=260, c=STONE)
mosque('Mosque of al-Nasir in the Citadel', 'مسجد الناصر محمد|Nasir Mu?hammad.*(Mosque|Citadel)|الناصر محمد بن قلاوون بالقلعة', 11, lambda L, W: [minaret(34, 6, PALE, -L / 2 + 4, 4), minaret(33, 6, PALE, L / 2 - 6, W / 2 - 4)], L=63, W=57, b=131, dome=(7.5, GREEN), at=(31.26071, 30.02933))
C.mark('Great Iwan of the Citadel', (cx - 60, cy - 15), 20, [dict(t='arcade', a0=-18, b0=17, a1=18, b1=17, y0=0, y1=17, bays=5, d=2, shape='pointed'), dict(t='box', la=36, lb=32, y0=0, y1=17, merlon='step', win=dict(w=2.4, h=7, step=7, y=3, shape='pointed')), dict(t='cyl', r=12.4, n=16, y0=17, y1=22, c=PALE, win=dict(w=1.4, h=2.8, step=9, y=18)), dict(t='dome', r=12.6, y0=22, h=14, n=18, m=6, shape='pointed', ribs=9, c=GREEN, finial=3)], 36, c=STONE, on='low')
C.mark('Striped palace', (cx - 120, cy - 60), 20, [dict(t='box', la=50, lb=34, y0=0, y1=20, bands=dict(step=2.4, h=1.1, c='#d9a883'), merlon='step', win=dict(w=2, h=4, step=6, y=[5, 12], shape='pointed'))], 21, c=PALE, on='low')

# ---- lanes
town = way.buffer(285).intersection(box(*C.m(31.2540, 30.0443), *C.m(31.2668, 30.0549)))
K = dict(residential=('street', 3.8), pedestrian=('street', 3.8), living_street=('street', 3.8), unclassified=('street', 4))
C.osm_streets(town.difference(way.buffer(9)), K, min_len=26, gap=9)
C.quarters(town, 2700, w=3.0, tilt=11, dead_ends=0.4)
C.add(town, kind='extent')
C.block(LineString([C.m(31.261543, 30.051234), C.m(31.261554, 30.051130)]).buffer(3), floors_min=2, floors_max=2, shops=True)     # by the start view's eye: over a low roof, not along a bare wall
C.block(way.buffer(30), floors_min=3, floors_max=4, shops=True)
C.block(town, floors_min=2, floors_max=4, shops=False)
C.lot_scale = [1.0, 1.0, 0.5]
C.trees = dict(palm=7, sycamore=3)
C.keep(LineString([C.m(31.261376, 30.049981), C.m(31.261421, 30.050075)]).buffer(4))   # the fork stays open, so the street shows Qalawun's front
h0 = way.interpolate(way.project(way.interpolate(way.project(Point(*C.m(31.26158, 30.05035))))) + 62)
for f, l in ((62, 44), (70, -40), (96, 52), (118, -44), (150, 56)):          # walled gardens between the houses: date palms and a sycamore fig
    gx, gy = h0.x + math.sin(math.radians(197)) * f - math.cos(math.radians(197)) * l, h0.y + math.cos(math.radians(197)) * f + math.sin(math.radians(197)) * l
    plot = rect(gx, gy, 17, 15, 197)
    if any(plot.intersects(g) for g in C.taken) or way.buffer(8).intersects(plot):
        continue
    C.keep(plot)
    for a, b, sp, hh in ((-4.5, -3.5, 'palm', 13), (4, 3.5, 'palm', 11), (4.5, -4, 'palm', 12), (-3.5, 3.5, 'sycamore', 7)):
        C.tree(gx + a, gy + b, sp, hh)
h = way.interpolate(way.project(Point(*C.m(31.26158, 30.05035))))
e = way.interpolate(way.project(h) + 62)
C.eye(C.m(31.26153, 30.05058), 16, 201, pitch=80, fov=64, name='hero')   # over the open stretch between the two palaces: its market, Qalawun's front, dome and minaret
C.eye((e.x + 33 * math.sin(math.radians(17)) - 3 * math.cos(math.radians(17)), e.y + 33 * math.cos(math.radians(17)) + 3 * math.sin(math.radians(17))), 18, 199, pitch=80, fov=46, name='street')   # low over the street of the two palaces, past its wooden bay windows
C.view((40, 520), None, bearing=195, zoom=16.4, pitch=62)
C.sign('cairo-qalawun', "Sultan Qalawun's minaret", (qx, qy), QB, qal, 68, 1285, None, c=STONE, tall=1.1)
C.stands = (1326, 1420)
C.write()
