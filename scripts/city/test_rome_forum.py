"""
The Forum, the imperial fora and the Capitoline as rome_forum.py puts them in the plan: their size against the sources, their place
against what stands of them today, nothing of a later century, and floors clear of the ground.

    python3 -m pytest scripts/city/test_rome_forum.py
"""
import json
import math
import os
import sys

import pytest
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rome_forum as rf  # noqa: E402
import rome_lanciani_trace as rl  # noqa: E402
from rome_circus import at  # noqa: E402

PLAN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities', 'rome', 'plan.json')))
M = rl.PROJ.to_m
MON = {m['name']: m for m in rf.monuments(rl.ll)}


def sides(name):
    x0, y0, x1, y1 = Polygon(MON[name]['outline']).bounds
    return x1 - x0, y1 - y0


def top(name):
    return max(p.get('y1', p['y0'] + p.get('h', 0)) + p.get('rise', 0) for p in MON[name]['parts'] if 'y0' in p)


def test_the_plan_holds_them_all():
    fora = {q['name'] for q in PLAN['palaces'] if q.get('part') == 'fora'}
    assert fora == set(MON) and len(fora) == 35


@pytest.mark.parametrize('name, long, wide, slack', [
    ('Basilica Julia', 101, 49, 6),                     # ancientromelive: 101 x 49 m (and its steps)
    ('Basilica Aemilia', 95, 50, 5),                    # nearly 100 x 30 m, and the shops and portico before it
    ('Temple of Castor and Pollux', 49.5, 32, 6),       # with its steps
    ('Temple of Saturn', 40, 22.5, 2),
    ('Temple of Vespasian and Titus', 33, 22, 3),
    ('Temple of the deified Julius', 30, 27, 5),
    ('Arch of Septimius Severus', 25, 11, 3),
    ('Forum of Augustus', 125, 118, 16),                # 90 m wide, and its two half rounds past that (their depth off Lanciani)
    ('Forum of Nerva', 131, 45, 6),
])
def test_the_size_the_sources_give(name, long, wide, slack):
    a, b = sorted(sides(name), reverse=True)
    assert abs(a - long) <= slack and abs(b - wide) <= slack, (a, b)


def test_trajans_column_is_38_m_with_its_statue_over_it():
    y = [p['y1'] for p in MON['Column and libraries of Trajan']['parts'] if p['t'] == 'cyl']
    assert max(y) == pytest.approx(38, abs=1.0)
    assert top('Arch of Septimius Severus') >= 20.9


# The middle of what stands today (OpenStreetMap through Overture, release 2026-12-16.0, ODbL), and how far off ours may lie, metres.
RUINS = {
    'Column and libraries of Trajan': (12.484273, 41.895809, 1),    # Colonna di Traiano
    'Arch of Septimius Severus': (12.484739, 41.892834, 1),
    'Golden Milestone': (12.484383, 41.892579, 1),
    'Curia': (12.485397, 41.892960, 3),
    'Carcer': (12.484586, 41.893142, 3),
    'Tabularium': (12.483588, 41.892948, 4),                        # Palazzo Senatorio, on its walls
    'Great hall of the Markets': (12.486383, 41.895639, 3),
}


def test_they_stand_on_their_ruins():
    for name, (lng, lat, near) in RUINS.items():
        m = MON[name]
        g = Polygon([M(rl.ll(*at(m['o'], m['bearing'], a, b))[:2]) for a, b in m['outline']])
        assert g.centroid.distance(Point(M((lng, lat)))) < near, name


def test_nothing_of_a_later_century():
    for late in ('Maxentius', 'Phocas', 'Constantine', 'Romulus', 'Constantius'):
        assert not [n for n in MON if late in n]


def test_the_squares_lie_clear_of_the_ground():
    """The floor of each open square over most of the ground in it: today's slope does not come up through the paving."""
    for name, (a0, a1, b0, b1) in {'Forum of Trajan': (84, 165, -40, 40), 'Forum of Augustus': (50, 125, -28, 28), 'Forum of Nerva': (30, 130, -15, 15), 'Temple of Peace': (366, 455, -42, 68)}.items():
        m = MON[name]
        floor = rf.ground(*rl.ll(*at(m['o'], m['bearing'], *m['stand']))[:2]) + 0.5
        spots = [rf.ground(*rl.ll(*at(m['o'], m['bearing'], a, b))[:2]) for a in range(a0, a1, 5) for b in range(b0, b1, 5)]
        assert sum(h > floor for h in spots) < 0.08 * len(spots), name


def test_no_house_and_no_street_in_them():
    town = unary_union([Polygon([M(p) for p in l['polygon']]).buffer(0) for l in PLAN['lots']])
    for q in PLAN['palaces']:
        if q.get('part') == 'fora':
            assert Polygon([M(p) for p in q['polygon']]).buffer(-0.3).intersection(town).area < 0.5, q['name']


def test_the_forums_people_walk_round_what_stands():
    walks = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'map-cities', 'rome', 'walks.json')))
    lng0, lat0 = PLAN['origin']
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110574
    solid = unary_union([Polygon([((p[0] - lng0) * kx, -(p[1] - lat0) * ky) for p in q['polygon']]).buffer(0) for q in PLAN['palaces']])
    here = [(w['p'][i] / 10, w['p'][i + 1] / 10) for w in walks['walks'] for i in range(0, len(w['p']), 2)]
    here = [p for p in here if p[0] < -640 and p[1] < 0]
    assert len(here) > 200
    assert not [p for p in here if solid.contains(Point(p))]
