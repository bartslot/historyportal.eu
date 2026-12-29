#!/usr/bin/env python3
"""
The bronze horses, riders, drivers and statues of the monuments (monuments.js part 'model'), from free models, cut down to a few hundred
triangles each and written as whole centimetres to resources/js/timemap/city/statues.json.

    python3 scripts/city/statues/build_statues.py <folder with the repository>   (needs numpy)

The folder holds a shallow clone of
  github.com/tilakpatell/tilakverse-assets  quaternius/farm-animals (Horse.obj, Cow.obj) and quaternius/universal-animation-library (UAL1.glb): CC0 1.0, by Quaternius
Frame: x the way it looks, y up from its foot, z to its right. Our own: the crowns, globes and plumes, the emperor's seat (the library has no rider: a sitting figure whose
thighs are opened), the skirts of the tunics, the wings and the car of the chariot.
"""
import heapq
import json
import math
import os
import struct
import sys

import numpy as np

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'resources', 'js', 'timemap', 'city', 'statues.json')


def glb(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n]), b[28 + n:]


def accessor(j, binary, i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    step = v.get('byteStride') or k * dt().nbytes
    raw = np.frombuffer(binary, np.uint8)[off:off + step * (a['count'] - 1) + k * dt().nbytes]
    idx = np.arange(a['count'])[:, None] * step + np.arange(k * dt().nbytes)[None]
    out = raw[idx].copy().view(dt).reshape(a['count'], k)
    return out / np.iinfo(dt).max if a.get('normalized') else out


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


class Figure:
    """The library's plain figure in one of its poses."""

    def __init__(self, path):
        self.j, self.b = glb(path)
        self.names = {n.get('name'): i for i, n in enumerate(self.j['nodes'])}
        self.parent = {c: i for i, n in enumerate(self.j['nodes']) for c in n.get('children', [])}

    def pose(self, clip, at=0.0, turn=None):
        """Vertices and faces; turn: {bone: a world rotation laid on it after the clip}."""
        j, b = self.j, self.b
        loc = {i: [np.array(n.get('translation', (0, 0, 0)), float), quat(n.get('rotation', (0, 0, 0, 1))), np.array(n.get('scale', (1, 1, 1)), float)] for i, n in enumerate(j['nodes'])}
        an = next(a for a in j['animations'] if a['name'] == clip)
        for ch in an['channels']:
            s = an['samplers'][ch['sampler']]
            t, v = accessor(j, b, s['input'])[:, 0], accessor(j, b, s['output'])
            k = min(len(t) - 1, int(np.searchsorted(t, at)))
            i, p = ch['target']['node'], ch['target']['path']
            if p == 'rotation':
                loc[i][1] = quat(v[k])
            elif p in ('translation', 'scale'):
                loc[i][0 if p == 'translation' else 2] = v[k].astype(float)
        world = {}

        def wm(i):
            if i not in world:
                m = np.eye(4)
                m[:3, :3] = loc[i][1] * loc[i][2]
                m[:3, 3] = loc[i][0]
                world[i] = wm(self.parent[i]) @ m if i in self.parent else m
                r = (turn or {}).get(j['nodes'][i].get('name'))
                if r is not None:
                    world[i] = world[i].copy()
                    world[i][:3, :3] = r @ world[i][:3, :3]
            return world[i]

        self.at = {n.get('name'): wm(i)[:3, 3] for i, n in enumerate(j['nodes'])}   # where the bones came to lie
        node = next(n for n in j['nodes'] if 'mesh' in n and 'skin' in n)
        skin = j['skins'][node['skin']]
        inv = accessor(j, b, skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
        M = np.stack([wm(i) @ inv[k] for k, i in enumerate(skin['joints'])])
        V, F, n = [], [], 0
        for p in j['meshes'][node['mesh']]['primitives']:
            at_ = p['attributes']
            x = accessor(j, b, at_['POSITION']).astype(float)
            jo, w = accessor(j, b, at_['JOINTS_0']).astype(int), accessor(j, b, at_['WEIGHTS_0']).astype(float)
            h = np.c_[x, np.ones(len(x))]
            V.append(np.einsum('vk,vkij,vj->vi', w, M[jo], h)[:, :3])
            F.append(accessor(j, b, p['indices']).reshape(-1, 3).astype(int) + n)
            n += len(x)
        return np.vstack(V), np.vstack(F)


def rot(axis, deg):
    a, t = np.array(axis, float) / np.linalg.norm(axis), math.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K


def weld(V, F, d):
    """One vertex to every cell of d metres: the seams of the models' textures and normals closed."""
    _, first, inv = np.unique(np.round(np.asarray(V) / d).astype(int), axis=0, return_index=True, return_inverse=True)
    F = np.asarray(inv).reshape(-1)[np.asarray(F)]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    _, one = np.unique(np.sort(F, axis=1), axis=0, return_index=True)
    return np.asarray(V)[first], F[np.sort(one)]


def cut(V, F, n):
    """Edge collapse by quadric error (Garland and Heckbert 1997), every edge in turn, the cheapest first: thin limbs stay."""
    size = np.ptp(np.asarray(V)[:, 1])
    v, f = weld(V, F, 0.004 * size)
    v, f = v.astype(float).tolist(), [list(map(int, t)) for t in f]
    at = [set() for _ in v]
    Q = np.zeros((len(v), 4, 4))
    for i, t in enumerate(f):
        p = np.array([v[k] for k in t])
        m = np.cross(p[1] - p[0], p[2] - p[0])
        area = np.linalg.norm(m)
        m = m / (area or 1)
        h = np.append(m, -m @ p[0])
        for k in t:
            Q[k] += np.outer(h, h) * area
            at[k].add(i)
    alive, stamp, count = [True] * len(f), [0] * len(v), len(f)

    def cost(i, j):
        q, best = Q[i] + Q[j], None
        a, b = np.array(v[i]), np.array(v[j])
        for t in (0.0, 0.5, 1.0):
            x = np.append(a + (b - a) * t, 1)
            c = float(x @ q @ x) + 1e-7 * size * float((a - b) @ (a - b))
            if best is None or c < best[0]:
                best = (c, x[:3].tolist())
        return best

    heap = []
    for i, j in {(min(p, q), max(p, q)) for t in f for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))}:
        c, x = cost(i, j)
        heap.append((c, i, j, 0, 0, x))
    heapq.heapify(heap)
    while count > n and heap:
        c, i, j, si, sj, x = heapq.heappop(heap)
        if stamp[i] != si or stamp[j] != sj or not at[i] or not at[j]:
            continue
        # no face may turn over
        bad = False
        for k in (at[i] | at[j]) - (at[i] & at[j]):
            p = np.array([v[q] for q in f[k]])
            r = np.array([x if q in (i, j) else v[q] for q in f[k]])
            m0, m1 = np.cross(p[1] - p[0], p[2] - p[0]), np.cross(r[1] - r[0], r[2] - r[0])
            if m0 @ m1 < 0.1 * np.linalg.norm(m0) * np.linalg.norm(m1):
                bad = True
                break
        if bad:
            continue
        for k in list(at[i] & at[j]):
            alive[k] = False
            count -= 1
            for q in f[k]:
                at[q].discard(k)
        for k in at[j]:
            f[k] = [i if q == j else q for q in f[k]]
        at[i] |= at[j]
        at[j] = set()
        v[i] = x
        Q[i] += Q[j]
        stamp[i] += 1
        stamp[j] += 1
        for q in {q for k in at[i] for q in f[k]} - {i}:
            c, y = cost(min(i, q), max(i, q))
            heapq.heappush(heap, (c, min(i, q), max(i, q), stamp[min(i, q)], stamp[max(i, q)], y))
    f = np.array([t for t, on in zip(f, alive) if on])
    used, inv = np.unique(f, return_inverse=True)
    return np.array(v)[used], inv.reshape(-1, 3)


def facing(V):
    """The figures look along +z with x to their left: to ours, x ahead, z to the right."""
    return np.c_[V[:, 2], V[:, 1], -V[:, 0]]


def join(*parts):
    V, F, n = [], [], 0
    for v, f in parts:
        V.append(np.asarray(v, float))
        F.append(np.asarray(f, int) + n)
        n += len(v)
    return np.vstack(V), np.vstack(F)


def skirt(y0, y1, r0, r1, n=9, x=0.0, sx=1.0):
    """A tunic's skirt: a cone frustum in folds, y0 its hem."""
    a = np.arange(n) * 2 * math.pi / n
    k = 1 + 0.07 * (np.arange(n) % 2)
    lo, hi = np.c_[x + np.cos(a) * r0 * k * sx, np.full(n, y0), np.sin(a) * r0 * k], np.c_[x + np.cos(a) * r1 * sx, np.full(n, y1), np.sin(a) * r1]
    F = []
    for i in range(n):
        j = (i + 1) % n
        F += [(i, i + n, j), (j, i + n, j + n)]
    return np.vstack([lo, hi]), np.array(F)


def robe(rings, n, x=0.0, folds=0.12, lean=0.0):
    """A long dress in deep folds: rings of (height, radius, how deep the folds are there), from its hem up; the folds sway a little on their way down."""
    V, F, m = [], [], n * 2
    for k, (y, r, deep) in enumerate(rings):
        for i in range(m):
            t = 2 * math.pi * (i + 0.35 * math.sin(k * 1.3 + i * 0.7) * (deep > 0.3)) / m
            q = r * (1 + folds * deep * (1 if i % 2 else -1) * (0.75 + 0.5 * ((i * 7) % 5) / 4))
            V.append((x + math.cos(t) * q * 0.88 + lean * (1.2 - y), y + 0.015 * deep * (i % 3), math.sin(t) * q))
    for k in range(len(rings) - 1):
        for i in range(m):
            j = (i + 1) % m
            F += [(k * m + i, (k + 1) * m + i, k * m + j), (k * m + j, (k + 1) * m + i, (k + 1) * m + j)]
    return np.array(V), np.array(F)


def helmet(at, r, d=1):
    """An Attic helmet: a round cap down to the brow, its guard over the neck, a peak turned up, and along the top from brow to shoulders a horsehair crest on its ridge."""
    n, m = (16, 5) if d else (8, 3)
    V, F = [], []
    for k in range(m + 1):
        for i in range(n):
            t, e = 2 * math.pi * i / n, math.pi / 2 * (1 - k / m)
            back = max(0.0, -math.cos(t)) if k == m else 0
            V.append(at + np.array([math.cos(t) * math.cos(e) * r * (1.18 + 0.2 * back), math.sin(e) * r * 1.12 - back * r * 1.1, math.sin(t) * math.cos(e) * r * (1 + 0.1 * back)]))
    for k in range(m):
        for i in range(n):
            j = (i + 1) % n
            F += [(k * n + i, k * n + j, (k + 1) * n + i), (k * n + j, (k + 1) * n + j, (k + 1) * n + i)]
    F += [(a, c, b) for a, b, c in F[-2 * n:]]
    parts = [(np.array(V), np.array(F))]
    q = len(V)
    # the peak over the brow
    W = [at + np.array([math.cos(t) * r * g, y * r, math.sin(t) * r * g]) for g, y in ((1.2, 0.02), (1.5, 0.42)) for t in (-0.8, -0.3, 0.3, 0.8)]
    G = [f for i in range(3) for f in ((i, i + 4, i + 1), (i + 1, i + 4, i + 5))]
    parts.append((np.array(W), np.array(G + [(a, c, b) for a, b, c in G])))
    # the crest: a thick curved comb, high over the brow, falling to the shoulders
    c = 11 if d else 5
    C, H = [], []
    for i in range(c):
        t = math.radians(38 + 190 * i / (c - 1))
        lo, hi = 1.12, 1.12 + 0.95 * math.sin(math.pi * min(1, 0.22 + 0.7 * i / (c - 1))) ** 0.7
        for g, w in ((lo, 0.16), (hi, 0.24), (hi, -0.24), (lo, -0.16)):
            C.append(at + np.array([math.cos(t) * r * 1.12 * g, math.sin(t) * r * 1.1 * g + (0.0 if t < math.pi else -0.25 * r), w * r]))
    for i in range(c - 1):
        for u in range(4):
            a, b = i * 4 + u, i * 4 + (u + 1) % 4
            H += [(a, a + 4, b), (b, a + 4, b + 4)]
    H += [(0, 1, 2), (0, 2, 3), (4 * c - 4, 4 * c - 2, 4 * c - 3), (4 * c - 4, 4 * c - 1, 4 * c - 2)]
    parts.append((np.array(C), np.array(H)))
    return join(*parts)


def cloak(y0, y1, w0, w1, x0, x1):
    """A cloak down the back: a sheet of four gores, both sides."""
    top = [(x1, y1, z * w1) for z in (-0.5, -0.25, 0, 0.25, 0.5)]
    low = [(x0 - 0.08 * (i % 2), y0, z * w0) for i, z in enumerate((-0.5, -0.25, 0, 0.25, 0.5))]
    V = np.array(top + low)
    F = [f for i in range(4) for f in ((i, i + 5, i + 1), (i + 1, i + 5, i + 6))]
    return V, np.array(F + [(a, c, b) for a, b, c in F])


def wings():
    out = []
    for s in (-1, 1):
        V = np.array([(-0.12, 1.42, s * 0.1), (-0.3, 1.95, s * 0.55), (-0.42, 1.75, s * 0.85), (-0.42, 1.05, s * 0.72), (-0.3, 0.75, s * 0.42), (-0.12, 1.1, s * 0.1)])
        F = [(0, i, i + 1) for i in range(1, 5)]
        out.append((V, np.array(F + [(a, c, b) for a, b, c in F])))
    return join(*out)


def spikes(at, r, long, n, spread, x=0.0, wide=0.05):
    """Rays or plumes from a head: n narrow leaves in a fan over it, `spread` degrees to either side of straight up, both sides."""
    V, F = [], []
    for i in range(n):
        t = math.radians(-spread + 2 * spread * i / (n - 1))
        u, w = np.array([x, math.cos(t), math.sin(t)]), np.array([0, -math.sin(t), math.cos(t)])
        k = len(V)
        V += [at + u * r - w * wide, at + u * r + w * wide, at + u * (r + long * 0.7) + w * wide * 1.3, at + u * (r + long), at + u * (r + long * 0.7) - w * wide * 1.3]
        F += [(k, k + 1, k + 2), (k, k + 2, k + 4), (k + 4, k + 2, k + 3)]
    return np.array(V), np.array(F + [(a, c, b) for a, b, c in F])


def ball(at, r, n=8, cross=0.0):
    """A globe in a hand, with a cross on it for a Christian emperor."""
    m = max(3, n // 2)
    V = [at + r * np.array([math.sin(math.pi * i / m) * math.cos(2 * math.pi * k / n), math.cos(math.pi * i / m), math.sin(math.pi * i / m) * math.sin(2 * math.pi * k / n)]) for i in range(m + 1) for k in range(n)]
    F = [f for i in range(m) for k in range(n) for f in ((i * n + k, i * n + (k + 1) % n, (i + 1) * n + k), (i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))]
    parts = [(np.array(V), np.array(F))]
    if cross:
        for u, w in (((0, 1, 0), (0, 0, 1)), ((0, 0, 1), (0, 1, 0))):
            u, w = np.array(u, float), np.array(w, float)
            c = at + np.array([0, r + cross * 0.6, 0])
            q = [c - u * cross * 0.6 - w * 0.03, c - u * cross * 0.6 + w * 0.03, c + u * cross * 0.6 + w * 0.03, c + u * cross * 0.6 - w * 0.03]
            parts.append((np.array(q), np.array([(0, 1, 2), (0, 2, 3), (0, 2, 1), (0, 3, 2)])))
    return join(*parts)


def car(d=1):
    """The triumphal car: a rounded front as high as the driver's hip, a floor and two wheels with spokes (far: one skin and two rims)."""
    n = 6 if d else 4
    a = -math.pi / 2 + math.pi * np.arange(n + 1) / n
    V, F = [], []
    ring = lambda k, y: np.c_[0.15 + np.cos(a) * 0.62 * k, np.full(n + 1, y), np.sin(a) * 0.62 * k]  # noqa: E731
    for v in (ring(1.0, 0.55), ring(1.12, 1.45), ring(1.0, 1.45), ring(0.9, 0.6)):
        V.append(v)
    V = np.vstack(V + [np.array([(-0.75, 0.55, -0.62), (-0.75, 0.55, 0.62), (-0.75, 1.0, -0.66), (-0.75, 1.0, 0.66)])])
    m = n + 1
    for i in range(n):
        for lo, hi in ((0, 1), (1, 2), (2, 3)) if d else ((0, 1),):
            F += [(lo * m + i, hi * m + i, lo * m + i + 1), (lo * m + i + 1, hi * m + i, hi * m + i + 1)]
    F += [(4 * m, 0, 4 * m + 2), (0, m, 4 * m + 2), (n, 4 * m + 1, 4 * m + 3), (n, 4 * m + 3, m + n)]
    F += [(4 * m, 4 * m + 1, i) for i in range(1)] + [(4 * m + 1, i, i + 1) for i in range(n)]
    F += [(p, r, q) for p, q, r in F]
    parts = [(V, np.array(F))]
    for s in (-1, 1):
        k, W, G = 10 if d else 7, [], []
        for r in (0.62, 0.5, 0.1):
            for i in range(k):
                t = 2 * math.pi * i / k
                W.append((-0.1 + math.cos(t) * r, 0.62 + math.sin(t) * r, s * 0.82))
        for i in range(k):
            j = (i + 1) % k
            G += [(i, j, k + i), (j, k + j, k + i)]
            if d and i % 2 == 0:
                G += [(k + i, 2 * k + i, 2 * k + j)]
        G += [(2 * k + i, 2 * k + (i + 1) % k, 2 * k) for i in range(1, k - 1)] if d else []
        parts.append((np.array(W), np.array(G + [(a_, c_, b_) for a_, b_, c_ in G])))
    return join(*parts)


def creases(V, F, deg, most):
    """The folds a pen would set down: edges where two faces turn by over `deg`, the longest first."""
    _, one = np.unique(np.sort(F, axis=1), axis=0, return_index=True)
    F = F[np.sort(one)]   # (a sheet has two sides: one of them)
    e = {}
    N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    for i, f in enumerate(F):
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])):
            e.setdefault((min(a, b), max(a, b)), []).append(i)
    out = []
    for (a, b), fs in e.items():
        turn = 180 if len(fs) == 1 else math.degrees(math.acos(max(-1, min(1, float(N[fs[0]] @ N[fs[1]])))))
        if turn > deg:
            out.append((-float(np.linalg.norm(V[a] - V[b])) * min(turn, 120), int(a), int(b)))
    return [c for _, a, b in sorted(out)[:most] for c in (a, b)]


def pack(V, F, deg=42, most=70):
    q = np.round(np.asarray(V) * 100).astype(int)
    _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    q, F = q[first], np.asarray(inv).reshape(-1)[np.asarray(F)]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    F = F[np.linalg.norm(np.cross(q[F[:, 1]] - q[F[:, 0]], q[F[:, 2]] - q[F[:, 0]]), axis=1) > 1]
    return dict(p=q.reshape(-1).tolist(), f=F.reshape(-1).tolist(), e=creases(q.astype(float), F, deg, most))


def main(folder):
    q = os.path.join(folder, 'tilakverse-assets', 'quaternius')
    fig = Figure(os.path.join(q, 'universal-animation-library', 'Unreal-Godot', 'UAL1.glb'))
    if '--bones' in sys.argv:
        print(sorted(k for k in fig.names if k))
    # the horse: its longest side along x, its head ahead, 2.3 m to the ears
    V, F = [], []
    for ln in open(os.path.join(q, 'farm-animals', 'OBJ', 'Horse.obj')):
        s = ln.split()
        if s[:1] == ['v']:
            V.append([float(c) for c in s[1:4]])
        elif s[:1] == ['f']:
            ix = [int(c.split('/')[0]) - 1 for c in s[1:]]
            F += [(ix[0], ix[i], ix[i + 1]) for i in range(1, len(ix) - 1)]
    H = facing(np.array(V))
    H = (H - [0, H[:, 1].min(), 0]) * 2.3 / np.ptp(H[:, 1])
    H[:, 0] -= (H[:, 0].min() + H[:, 0].max()) / 2
    print('horse', H.min(0), H.max(0), len(F))
    out = {'about': 'Bronzes for the monuments (scripts/city/statues/build_statues.py). p: whole centimetres, x ahead, y up, z right; f: triangles; e: pen lines; far: the same, coarser.', 'models': {}}

    def add(name, make):
        out['models'][name] = dict(pack(*make(1), most=150 if name == 'athena' else 70), far=pack(*make(0), deg=60, most=14))
        print(name, len(out['models'][name]['f']) // 3, len(out['models'][name]['far']['f']) // 3)

    add('horse', lambda d: cut(H, np.array(F), 380 if d else 104))
    C, G = [], []
    for ln in open(os.path.join(q, 'farm-animals', 'OBJ', 'Cow.obj')):
        t = ln.split()
        if t[:1] == ['v']:
            C.append([float(c) for c in t[1:4]])
        elif t[:1] == ['f']:
            ix = [int(c.split('/')[0]) - 1 for c in t[1:]]
            G += [(ix[0], ix[i], ix[i + 1]) for i in range(1, len(ix) - 1)]
    C = facing(np.array(C))
    C = (C - [(C[:, 0].min() + C[:, 0].max()) / 2, C[:, 1].min(), 0]) / np.ptp(C[:, 0])   # one metre long: the bull of the Ishtar Gate's reliefs
    add('bull', lambda d: cut(C, np.array(G), 150 if d else 60))
    man = lambda clip, at, n, turn=None: (lambda v, f: (facing(v), f))(*cut(*fig.pose(clip, at, turn), n))  # noqa: E731
    add('driver', lambda d: join(man('Idle_Torch_Loop', 0.4, 270 if d else 84), skirt(0.55, 1.08, 0.3, 0.17, 9 if d else 5), cloak(0.35, 1.5, 0.75, 0.42, -0.35, -0.13)))
    open_ = {'thigh_l': rot((0, 0, 1), 38) @ rot((1, 0, 0), 38), 'thigh_r': rot((0, 0, 1), -38) @ rot((1, 0, 0), 38), 'calf_l': rot((1, 0, 0), 24), 'calf_r': rot((1, 0, 0), 24)}
    names = {k.lower(): k for k in fig.names if k}
    turn = {names[k] if k in names else k: v for k, v in open_.items()}

    def rider(d):
        v, f = man('Sitting_Talking_Loop', 0.9, 280 if d else 110, turn)
        hips = v[:, 1].max() - 0.86
        return join((v - [0, hips, 0], f), (lambda s: (s[0], s[1]))(skirt(-0.18, 0.2, 0.36, 0.17, 9 if d else 5, 0.05, 1.1)), (lambda c: (c[0], c[1]))(cloak(-0.1, 0.62, 0.8, 0.42, -0.55, -0.14)))

    add('rider', rider)
    add('victory', lambda d: join(man('Idle_Torch_Loop', 0.4, 210 if d else 80), skirt(0.02, 1.1, 0.34, 0.16, 9 if d else 5), wings()))
    add('car', lambda d: car(d))
    # Constantine as the sun god on his column: a crown of rays, a globe in his left hand (Kaldellis 2016; his cloak and stance are our guess)
    ours = lambda p: np.array([p[2], p[1], -p[0]])  # noqa: E731

    def sun(d):
        body = man('Idle_Loop', 0.2, 280 if d else 90, {'upperarm_l': rot((1, 0, 0), -14), 'lowerarm_l': rot((1, 0, 0), -74), 'upperarm_r': rot((0, 0, 1), -46) @ rot((1, 0, 0), -30), 'lowerarm_r': rot((1, 0, 0), -34)})
        head, hand = ours(fig.at['Head']), ours(fig.at['hand_l'])
        return join(body, skirt(0.62, 1.08, 0.27, 0.17, 9 if d else 5), cloak(0.12, 1.52, 0.95, 0.44, -0.4, -0.13), ball(hand + [0.1, 0.17, 0], 0.14, 8 if d else 5), spikes(head + [0, 0.1, 0], 0.15, 0.42, 7 if d else 5, 78, 0.04, 0.035))

    add('sun', sun)
    # a goddess in a long robe with a crested helmet: the bronze Athena before the Senate house
    add('goddess', lambda d: (lambda b: join(b, skirt(0.02, 1.16, 0.32, 0.17, 11 if d else 6), cloak(0.3, 1.5, 0.7, 0.42, -0.34, -0.13), spikes(ours(fig.at['Head']) + [-0.05, 0.1, 0], 0.1, 0.24, 5 if d else 3, 26, -0.25, 0.06)))(
        man('Idle_Loop', 0.2, 250 if d else 90, {'upperarm_r': rot((1, 0, 0), -60), 'lowerarm_r': rot((1, 0, 0), -20)})))

    # the great bronze Athena before the Senate house, as Niketas Choniates saw her (thirty feet, a robe to the feet, a helmet with a crest of horsehair, the left hand
    # gathering up the folds of her dress, the right held out): close to the start view, so of many more faces than the rest
    def athena(d):
        b = man('Idle_Loop', 0.2, 620 if d else 130, {'upperarm_r': rot((1, 0, 0), -62) @ rot((0, 0, 1), -8), 'lowerarm_r': rot((1, 0, 0), -14), 'upperarm_l': rot((0, 0, 1), 10), 'lowerarm_l': rot((1, 0, 0), -42)})
        head = ours(fig.at['Head'])
        low = robe([(0.02, 0.36, 1), (0.3, 0.33, 1), (0.62, 0.285, 0.9), (0.92, 0.25, 0.6), (1.14, 0.185, 0.25)] if d else [(0.02, 0.36, 1), (1.14, 0.185, 0.2)], 15 if d else 5)
        over = robe([(0.86, 0.285, 1), (1.02, 0.262, 0.8), (1.17, 0.2, 0.3), (1.32, 0.215, 0.15), (1.44, 0.17, 0.1)] if d else [(0.86, 0.285, 1), (1.17, 0.2, 0.3), (1.44, 0.17, 0.1)], 13 if d else 4)
        return join(b, low, over, helmet(head + [0.02, 0.13, 0], 0.125, d))

    add('athena', athena)

    def emperor(d):
        # Justinian (Procopius, Buildings 1.2): a breastplate, a helmet of swaying plumes, the globe with its cross in his left hand, his right hand held out to the east
        v, f = man('Sitting_Talking_Loop', 0.9, 280 if d else 110, dict(turn, upperarm_l=rot((1, 0, 0), -20), lowerarm_l=rot((1, 0, 0), -30), upperarm_r=rot((1, 0, 0), -58), lowerarm_r=rot((1, 0, 0), -30)))
        low = np.array([0, v[:, 1].max() - 0.86, 0])
        head, hand = ours(fig.at['Head']) - low, ours(fig.at['hand_l']) - low
        return join((v - low, f), skirt(-0.18, 0.2, 0.36, 0.17, 9 if d else 5, 0.05, 1.1), cloak(-0.1, 0.62, 0.8, 0.42, -0.55, -0.14), ball(hand + [0.08, 0.16, 0], 0.13, 8 if d else 5, 0.2), spikes(head + [0, 0.08, 0], 0.12, 0.34, 7 if d else 5, 42, -0.1, 0.045))

    add('emperor', emperor)
    # a king of the barbarians on his knee, holding out his tribute
    add('king', lambda d: man('Fixing_Kneeling', 0.6, 230 if d else 80))
    out['credits'] = 'Bronzes: horse and figures by Quaternius (CC0 1.0)'
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print(os.path.getsize(OUT))


if __name__ == '__main__':
    main(sys.argv[1])
