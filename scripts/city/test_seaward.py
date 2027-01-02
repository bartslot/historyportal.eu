"""The sea beyond a town's box (seaward.py)."""
import os
import sys

from shapely.geometry import Point, box, mapping

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import seaward  # noqa: E402

BBOX = (28.95, 40.99, 29.0, 41.03)


def water(*shapes):
    return {'features': [{'properties': {'kind': 'area'}, 'geometry': mapping(g)} for g in shapes]}


def test_open_water_at_the_edge_runs_on():
    g = seaward.seaward(water(box(28.95, 40.99, 29.0, 41.0)), BBOX)
    assert g.contains(Point(28.97, 40.93)) and g.contains(Point(29.05, 40.95))     # south, and round the corner
    assert not g.intersects(box(28.951, 40.991, 28.999, 41.029)) and not g.contains(Point(28.97, 41.05))


def test_a_river_or_a_pool_does_not():
    assert seaward.seaward(water(box(28.97, 40.99, 28.972, 41.0)), BBOX) is None
    assert seaward.seaward(water(box(28.96, 41.0, 28.98, 41.01)), BBOX) is None
    assert seaward.seaward(water(), BBOX) is None
