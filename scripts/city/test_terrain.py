"""The sea past a town's own box lies as low as the sea in it: python3 -m pytest scripts/city/test_terrain.py"""
import numpy as np
from terrain import seaward


def test_sea_runs_on_past_the_box_but_not_into_low_land():
    m = np.zeros((40, 40), bool)
    m[10:30, 20:30] = True                   # sea in the box's eastern half
    low = np.zeros_like(m)
    low[:, 20:] = True                       # low all the way east
    low[10:30, 10:15] = True                 # low ground inside the box, not sea in the source
    low[2:6, 2:6] = True                     # a low field apart from the sea
    got = seaward(m, low, (10, 10, 30, 30))
    assert got[20, 35] and got[2, 25] and got[20, 25]
    assert not got[20, 12] and not got[3, 3]
