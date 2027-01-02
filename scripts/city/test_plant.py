"""The start view keeps its street: what plant.py takes away before it sows."""
import math

from plant import clear_view, start_eye


def plan_of(places):
    p = dict(origin=[12.0, 42.0], view=dict(center=[12.0, 42.0], zoom=19.5, pitch=79, bearing=30, fov=45), trees=[])
    ex, ey, fx, fy, kx, ky = start_eye(p)
    for name, ahead, side in places:
        p['trees'].append(dict(id=name, height_m=13 if name == 'tall' else 6, lng=12 + (ex + fx * ahead + fy * side) / kx, lat=42 + (ey + fy * ahead - fx * side) / ky))
    return p


def test_a_tree_before_the_eye_or_behind_another_goes():
    p = plan_of([('close', 20, -8), ('tall', 28, -8), ('front', 40, 10), ('hidden', 80, 20.5), ('aside', 80, 40), ('far', 160, 40), ('back', -10, 0)])
    assert [t['id'] for t in clear_view(p, set())] == ['front', 'aside', 'far', 'back']


def test_a_tree_set_by_hand_stays():
    p = plan_of([('close', 20, -8), ('front', 40, 10), ('hidden', 80, 20.5)])
    hand = {(round(t['lng'], 5), round(t['lat'], 5)) for t in p['trees']}
    assert len(clear_view(p, hand)) == 3
    assert math.isclose(math.hypot(*start_eye(p)[2:4]), 1)
