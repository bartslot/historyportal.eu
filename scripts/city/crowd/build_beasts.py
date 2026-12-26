"""The pack animals, carts and market stalls among the people (build_people.py calls this; they lie in the same file).

The horse and the camel are the walking ones the voyages already use (public/timemap/assets), brought down to the drawing's few
corners. A cart and a stall are laid out by code, plank by plank, as the houses are on their lots. All face +Z, in metres."""
import json, struct
from pathlib import Path
import numpy as np

ASSETS = Path(__file__).resolve().parents[3] / 'public/timemap/assets'
KIND = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Glb:
    def __init__(self, path):
        raw = path.read_bytes()
        n = struct.unpack('<I', raw[12:16])[0]
        self.j, self.b = json.loads(raw[20:20 + n]), raw[28 + n:]
        self.up = {c: i for i, o in enumerate(self.j['nodes']) for c in o.get('children', [])}

    def read(self, i):
        a = self.j['accessors'][i]
        v, t, w = self.j['bufferViews'][a['bufferView']], np.dtype(KIND[a['componentType']]), WIDE[a['type']]
        at, step = v.get('byteOffset', 0) + a.get('byteOffset', 0), v.get('byteStride') or t.itemsize * w
        rows = np.lib.stride_tricks.as_strided(np.frombuffer(self.b, 'u1', step * (a['count'] - 1) + t.itemsize * w, at), (a['count'], t.itemsize * w), (step, 1))
        return np.frombuffer(rows.tobytes(), t).reshape(a['count'], w)

    def worlds(self, clip, t):
        """Every node's place at t seconds of a clip."""
        own = {i: {k: np.array(o[k], float) for k in ('translation', 'rotation', 'scale') if k in o} for i, o in enumerate(self.j['nodes'])}
        for c in clip['channels']:
            s = clip['samplers'][c['sampler']]
            if s['input'] not in clip.setdefault('_', {}): clip['_'][s['input']] = self.read(s['input'])[:, 0]
            if s['output'] not in clip['_']: clip['_'][s['output']] = self.read(s['output']).astype(float)
            x, y = clip['_'][s['input']], clip['_'][s['output']]
            k = int(np.clip(np.searchsorted(x, t, 'right') - 1, 0, len(x) - 1)); n = min(k + 1, len(x) - 1)
            f = 0 if s.get('interpolation') == 'STEP' or n == k else np.clip((t - x[k]) / (x[n] - x[k]), 0, 1)
            a, b = y[k], y[n]
            if c['target']['path'] == 'rotation': b = -b if a @ b < 0 else b
            v = a * (1 - f) + b * f
            own[c['target']['node']][c['target']['path']] = v / np.linalg.norm(v) if c['target']['path'] == 'rotation' else v
        out = {}
        def world(i):
            if i in out: return out[i]
            o, node = own[i], self.j['nodes'][i]
            if 'matrix' in node: m = np.array(node['matrix'], float).reshape(4, 4).T
            else:
                x, y, z, w = o.get('rotation', np.array([0, 0, 0, 1.0]))
                m = np.eye(4)
                m[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * o.get('scale', np.ones(3))
                m[:3, 3] = o.get('translation', np.zeros(3))
            out[i] = world(self.up[i]) @ m if i in self.up else m
            return out[i]
        for i in own: world(i)
        return out

    def posed(self, clip, times):
        """The corners (frames x n x 3), the triangles, and which mesh each triangle is of."""
        parts = []
        for k, node in enumerate(o for o in self.j['nodes'] if 'mesh' in o):
            for p in self.j['meshes'][node['mesh']]['primitives']:
                g, w = p['attributes'], self.read(p['attributes']['WEIGHTS_0']).astype(float)
                skin = self.j['skins'][node['skin']]
                parts.append((k, self.read(g['POSITION']).astype(float), self.read(g['JOINTS_0']).astype(int), w / w.sum(1, keepdims=True), self.read(p['indices']).reshape(-1, 3).astype(int), skin['joints'], self.read(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)))
        frames = []
        for t in times:
            W = self.worlds(clip, t)
            frames.append(np.concatenate([np.einsum('vk,vkxy,vy->vx', w, np.stack([W[j] for j in joints])[jo] @ inv[jo], np.concatenate([v, np.ones((len(v), 1))], 1))[:, :3] for _, v, jo, w, _, joints, inv in parts]))
        tri, of, n = [], [], 0
        for k, v, *_, t, _, _ in parts: tri.append(t + n); of += [k] * len(t); n += len(v)
        return np.array(frames), np.concatenate(tri), np.array(of)


def box(x, y, z, turn=None):
    """A plank: its corners between two planes each way, and its sides, facing out."""
    v = np.array([[a, b, c] for a in x for b in y for c in z], float)
    if turn is not None: v = turn(v)
    return v, np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]])


def lump(centre, size, N=8, levels=((0.55, -1), (1, -0.45), (0.95, 0.35), (0.45, 1)), cap=True):
    """A sack, a basket, a heap: rings from the ground up, (how wide, how high) as shares of its half size."""
    a = np.arange(N) / N * 2 * np.pi
    v = np.array([[centre[0] + np.sin(t) * size[0] * w, centre[1] + size[1] * h, centre[2] + np.cos(t) * size[2] * w] for w, h in levels for t in a] + [[centre[0], centre[1] + size[1] * levels[-1][1] * 1.02, centre[2]]])
    tri = [q for k in range(len(levels) - 1) for j in range(N) for a_, b_, c_, d_ in [(k * N + j, k * N + (j + 1) % N, (k + 1) * N + j, (k + 1) * N + (j + 1) % N)] for q in ((a_, b_, d_), (a_, d_, c_))]
    if cap: tri += [(len(v) - 1, (len(levels) - 1) * N + j, (len(levels) - 1) * N + (j + 1) % N) for j in range(N)]
    return v, np.array(tri)


def still(q, frames, shape, part, slot='always'):
    v, tri = shape
    q.add(np.repeat(v[None], frames, 0), tri, part, slot)


def animal(q, name, frames, height, coat, hair, slots):
    """One of the walking animals: a round of its walk, then a round of standing."""
    g = Glb(ASSETS / f'{name}-walk.glb')
    clips = {('walk' if 'alk' in c['name'] else 'idle'): c for c in g.j['animations']}
    long = {k: max(g.read(s['input']).max() for s in c['samplers']) for k, c in clips.items()}
    # one step cycle of the walk: where the pose comes back soonest
    t = np.linspace(0, long['walk'], 80, endpoint=False)
    P, tri, of = g.posed(clips['walk'], t)
    P0 = P - P.mean(1, keepdims=True)
    gap = np.array([np.abs(P0[k] - P0[0]).mean() for k in range(80)])
    low = [k for k in range(12, 79) if gap[k] <= gap[k - 1] and gap[k] <= gap[k + 1] and gap[k] < 0.25 * gap.max()]
    cycle = t[low[0]] if low else long['walk']
    walk, _, _ = g.posed(clips['walk'], np.arange(frames) / frames * cycle)
    idle, _, _ = g.posed(clips['idle'], np.arange(frames) / frames * long['idle'])
    pos = np.concatenate([walk, idle])
    # which way it looks: the head is the high end
    span = np.ptp(pos[0], 0)
    main = 2 if span[2] > span[0] else 0
    if main == 0: pos = pos[..., [2, 1, 0]] * [-1, 1, 1]
    z, y = pos[frames][:, 2], pos[frames][:, 1]
    mid = (z.max() + z.min()) / 2
    if y[z > z.max() - 0.12 * np.ptp(z)].mean() < y[z < z.min() + 0.12 * np.ptp(z)].mean(): pos = pos * [-1, 1, -1]
    k = height / np.ptp(y)
    foot = pos[:, :, 1].min(1)
    c = (pos[frames].max(0) + pos[frames].min(0)) / 2
    pos = (pos - np.stack([np.full(len(pos), c[0]), foot, np.full(len(pos), c[2])], 1)[:, None]) * k
    body = np.isin(of, coat)
    q.shell(pos, tri[body], 0, slots['body'], 'skin')
    if (~body).any(): q.shell(pos, tri[~body], 0, slots['hair'], 'hair')
    # how far it goes in a round: a hoof on the ground slides back under it, some three fifths of the time
    low_ = np.unique(tri[body]); low_ = low_[pos[0][low_, 1] < 0.05 * height]
    round_m = float(np.ptp(pos[:frames, low_, 2], 0).mean() / 0.62)
    return pos, tri[body], round_m, [round(float(cycle), 2), round(float(long['idle']), 2)]


def horse(q, frames):
    pos, tri, round_m, secs = animal(q, 'horse', frames, 1.9, [0], [1], {'body': 620, 'hair': 190})
    load(q, pos, tri, frames, z=(-0.32, 0.28), sack=(0.2, 0.3, 0.36), out=0.17)
    return round_m, secs


def camel(q, frames):
    pos, tri, round_m, secs = animal(q, 'camel', frames, 2.2, [0, 1], [2], {'body': 760, 'hair': 150})
    load(q, pos, tri, frames, z=(-0.42, 0.42), sack=(0.2, 0.3, 0.42), out=0.14)      # small enough that the legs and the neck show from behind
    return round_m, secs


def load(q, pos, tri, frames, z, sack, out, ahead=0.0):
    """A cloth over the back (goods: every one has it) and a bale on either side of it (load), going up and down with the back."""
    p0 = pos[frames]
    # over the legs, not the middle of the whole animal: with the neck counted in, the bales hung at the throat
    feet = p0[p0[:, 1] < 0.08 * p0[:, 1].max(), 2]
    z = (z[0] + (feet.min() + feet.max()) / 2 + ahead, z[1] + (feet.min() + feet.max()) / 2 + ahead)
    c = p0[tri].mean(1)
    top = p0[tri][(c[:, 2] > z[0]) & (c[:, 2] < z[1])][..., 1].max()
    leg = top * 0.62
    cloth = tri[(c[:, 2] > z[0]) & (c[:, 2] < z[1]) & (c[:, 1] > leg)]
    ids = np.unique(cloth)
    q.shell(pos, cloth, 0.03, 90, 'tunic', 'goods')
    wide = np.abs(p0[ids, 0] - p0[ids, 0].mean()).max()
    go = pos[:, ids].mean(1) - p0[ids].mean(0)
    for s in (-1, 1):
        v, t = lump((s * (wide + out * 0.6), top - sack[1] * 1.05, (z[0] + z[1]) / 2), sack)
        q.add(v[None] + go[:, None], t, 'mantle', 'load')


def cart(q, frames):
    F, R, spokes = frames * 2, 0.56, 6
    for x in ((-0.56, -0.5), (0.5, 0.56)): still(q, F, box(x, (0.72, 1.18), (-1.05, 1.0)), 'belt')
    still(q, F, box((-0.52, 0.52), (0.66, 0.73), (-1.05, 1.0)), 'belt')
    for z in ((-1.07, -1.01), (0.96, 1.02)): still(q, F, box((-0.52, 0.52), (0.72, 1.08), z), 'belt')
    for s in (-1, 1): still(q, F, box((s * 0.42 - 0.035, s * 0.42 + 0.035), (0.74, 0.81), (1.0, 3.1)), 'belt')   # the shafts, the horse between them
    still(q, F, box((-0.72, 0.72), (R - 0.04, R + 0.04), (-0.04, 0.04)), 'belt')
    for s in (-1, 1):
        a = np.arange(12) / 12 * 2 * np.pi
        rim = np.array([[s * 0.66 + dx, np.cos(t) * r, np.sin(t) * r] for dx in (-0.035, 0.035) for r in (R, R - 0.09) for t in a])
        i = lambda d, r, k: d * 24 + r * 12 + k % 12
        tri = [q_ for k in range(12) for a_, b_, c_, d_ in [(i(0, 0, k), i(0, 0, k + 1), i(1, 0, k), i(1, 0, k + 1)), (i(1, 1, k), i(1, 1, k + 1), i(0, 1, k), i(0, 1, k + 1)), (i(1, 0, k), i(1, 0, k + 1), i(1, 1, k), i(1, 1, k + 1)), (i(0, 1, k), i(0, 1, k + 1), i(0, 0, k), i(0, 0, k + 1))] for q_ in ((a_, b_, d_), (a_, d_, c_))]
        shapes = [(rim, np.array(tri))]
        for k in range(spokes // 2):
            t = k * 2 * np.pi / spokes
            shapes.append(box((s * 0.66 - 0.02, s * 0.66 + 0.02), (-R + 0.05, R - 0.05), (-0.035, 0.035), lambda v, t=t: np.stack([v[:, 0], v[:, 1] * np.cos(t) - v[:, 2] * np.sin(t), v[:, 1] * np.sin(t) + v[:, 2] * np.cos(t)], 1)))
        for v, t in shapes:
            out = []
            for f in range(F):
                w = (f / frames if f < frames else 0) * 2 * np.pi
                out.append(np.stack([v[:, 0], v[:, 1] * np.cos(w) - v[:, 2] * np.sin(w) + R, v[:, 1] * np.sin(w) + v[:, 2] * np.cos(w)], 1))
            q.add(np.array(out), t, 'belt')
    # sacks and a barrel, or a heap of hay
    for x, z, h in ((-0.25, -0.62, 0.3), (0.26, -0.55, 0.26), (-0.05, 0.0, 0.32), (0.22, 0.55, 0.26)): still(q, F, lump((x, 0.74 + h, z), (0.27, h, 0.3)), 'mantle', 'load')
    still(q, F, lump((0, 1.2, -0.05), (0.62, 0.5, 1.1), 10, ((0.75, -1), (0.98, -0.1), (0.85, 0.5), (0.4, 1))), 'tunic', 'goods')
    return 2 * np.pi * R, [1, 1]


def stall(q, frames):
    """A table under a cloth on four poles; who sells stands at -Z, who buys at +Z. Four sorts of goods, one or two of them laid
    out (dress.js): crates (load), pots (goods), rolls of cloth (bolts), bread (loaves). So few corners that afar it stays whole:
    thinned out, every heap became the same cone."""
    F = frames * 2
    still(q, F, box((-0.95, 0.95), (0.74, 0.82), (-0.36, 0.42)), 'belt')
    for x in (-0.88, 0.88):
        still(q, F, box((x - 0.04, x + 0.04), (0, 0.76), (-0.3, 0.36)), 'belt')
        for z, h in ((-0.62, 2.35), (0.78, 2.02)):      # a pole: three sides
            t = np.arange(3) / 3 * 2 * np.pi
            v = np.array([[x * 1.12 + np.sin(k) * 0.04, y, z + np.cos(k) * 0.04] for y in (0, h) for k in t])
            still(q, F, (v, np.array([c for j in range(3) for c in ((j, (j + 1) % 3, 3 + (j + 1) % 3), (j, 3 + (j + 1) % 3, 3 + j))])), 'hair')      # a colour of their own, lighter than the table
    # the cloth, sagging between its poles, its front edge hanging
    n, m = 5, [(-0.72, 2.4, 0), (0.0, 2.17, 0.06), (0.86, 2.04, 0), (0.9, 1.82, 0)]
    xs = np.linspace(-1.08, 1.08, n)
    top = np.array([[x, y - sag - 0.09 * (1 - abs(2 * abs((x / 1.08 + 1) / 2) - 1)), z] for z, y, sag in m for x in xs])
    v = np.concatenate([top, top - [0, 0.02, 0.0]])
    cells = [(k * n + j, k * n + j + 1, (k + 1) * n + j, (k + 1) * n + j + 1) for k in range(len(m) - 1) for j in range(n - 1)]
    tri = [q_ for a, b, c, d in cells for q_ in ((a, c, d), (a, d, b))] + [tuple(x + len(top) for x in q_) for a, b, c, d in cells for q_ in ((a, d, c), (a, b, d))]
    still(q, F, (v, np.array(tri)), 'head')
    # crates of fruit side by side, tipped to the front: their tops are drawn full of small things (people.js)
    def tipped(v): return np.stack([v[:, 0], v[:, 1] + (0.3 - v[:, 2]) * 0.34, v[:, 2]], 1)
    for k, part in enumerate(('legs', 'tunic', 'legs', 'mantle', 'tunic', 'legs')): still(q, F, box((-0.92 + k * 0.31, -0.65 + k * 0.31), (0.82, 0.94), (-0.26, 0.38), tipped), part, 'load')
    pot = ((0.45, -1), (1, -0.1), (0.78, 0.45), (0.36, 0.68), (0.52, 1))      # a belly, a neck and a lip: with two rings they were cones
    for x, z, r, h in ((-0.6, 0.1, 0.17, 0.24), (0.02, 0.14, 0.14, 0.17), (0.56, 0.08, 0.17, 0.27)): still(q, F, lump((x, 0.82 + h, z), (r, h, r), 5, pot), 'skin', 'goods')
    for x, y, part in ((-0.66, 0, 'tunic'), (-0.36, 0, 'legs'), (-0.5, 1, 'mantle'), (0.2, 0, 'legs'), (0.5, 0, 'tunic')): still(q, F, box((x - 0.13, x + 0.13), (0.83 + y * 0.2, 1.02 + y * 0.2), (-0.3, 0.4)), part, 'bolts')
    for x, z in ((-0.68, 0.18), (-0.28, 0.02), (0.14, 0.2), (0.6, 0.06)): still(q, F, lump((x, 0.9, z), (0.18, 0.08, 0.18), 5, ((1, -1), (0.75, 0.9))), 'shoes', 'loaves')
    for x, z in ((-0.5, 0.74), (0.45, 0.76)):       # two round baskets before it, heaped with the same
        still(q, F, lump((x, 0.17, z), (0.23, 0.17, 0.23), 9, ((0.72, -1), (1, 1)), cap=False), 'shoes')
        still(q, F, (np.array([[x + np.sin(t) * 0.225, 0.325, z + np.cos(t) * 0.225] for t in np.arange(9) / 9 * 2 * np.pi] + [[x, 0.44, z]]), np.array([(9, j, (j + 1) % 9) for j in range(9)])), 'legs')
    return 1.0, [1, 1]


BEASTS = {'horse': (1.9, horse), 'camel': (2.2, camel), 'cart': (1.2, cart), 'stall': (2.4, stall)}
