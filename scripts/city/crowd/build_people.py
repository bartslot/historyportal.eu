#!/usr/bin/env python3
"""The people of the historic cities: a few light bodies that walk, talk, haggle and wait, for resources/js/timemap/city/people.js.

The body is MakeHuman's own (CC0), the motion is captured (CMU Graphics Lab, free for all uses). Clothes are laid round the
moving body by code, as the houses are laid on their lots: a sleeve is the arm a little wider, a skirt is the line round
both legs, let fall. Every corner's place is written for every frame, so the map needs no skeleton.

  python3 scripts/city/crowd/build_people.py [cache dir]     (downloads the sources once)
"""
import gzip, io, json, re, sys, tarfile, urllib.request
from pathlib import Path
import numpy as np
import meshoptimizer as mo
from build_beasts import BEASTS

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'public/map-cities/people'
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/people-src')
MPFB = 'https://codeload.github.com/makehumancommunity/mpfb2/tar.gz/refs/heads/master'
CMU = 'https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/%s/%s.bvh'
# three ways to walk, then ten to stand: listening, telling, haggling, calling out, waiting, stooping to pick something up (walks.py
# gives these six), and four that people.js puts in their stead now and then: a hand at the brow, pointing, holding something out, busy hands
WALKS, STANDS = ['35_01', '08_01', '07_01'], ['18_08', '19_08', '18_10', '13_27', '40_10', '115_01', '13_09', '15_08', '79_14', '62_08', '18_12', '13_04', '22_18']
# and three walks.py gives as well: on a stool and talking, on a stool with the chin in a hand, leaning on both hands. From where to where in the recording
WHEN = {'18_12': (0, 1180), '13_04': (1400, 2150), '22_18': (130, 520)}
SEATS = ('18_12', '13_04')
UP = np.radians(-3)
BOWED = [0.2, 0.2, 0.2, 0.35, 0.2, 0.8, 0.2, 0.2, 0.4, 0.4, 0.3, 0.45, 0.35]      # how much of a bent head is left (looking_up): only who stoops looks down
CALM = [0.55, 0.55, 0.55, 0.55, 1, 1, 0.9, 0.8, 1, 1, 1, 1, 1]      # how much of the arms' gestures is left
FRAMES = 16                       # per clip
PARTS = ['skin', 'hair', 'tunic', 'mantle', 'head', 'legs', 'belt', 'shoes']
P = {n: i for i, n in enumerate(PARTS)}
# the places the flat figure further off is drawn by (people.js FLAT_VERT): the middle of the head, then where the bones meet
JOINTS = ['Head', 'Neck', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot']
# what a person may put on besides the clothes every body of that kind has
SLOTS = ['always', 'hair', 'longhair', 'beard', 'turban', 'cap', 'tallcap', 'hood', 'veil', 'mantle', 'basket', 'load', 'goods', 'bolts', 'loaves', 'sack']
S = {n: i for i, n in enumerate(SLOTS)}


# ---------------------------------------------------------------- sources
def sources():
    CACHE.mkdir(parents=True, exist_ok=True)
    tgz = CACHE / 'mpfb2.tgz'
    if not tgz.exists(): urllib.request.urlretrieve(MPFB, tgz)
    want = {}
    with tarfile.open(tgz) as t:
        for m in t:
            n = m.name.split('/data/', 1)[-1]
            if n in ('3dobjs/base.obj', 'rigs/standard/rig.mixamo.json', 'rigs/standard/weights.mixamo.json') or re.match(r'targets/macrodetails/(caucasian-(fe)?male-(young|old)|universal-(fe)?male-young-averagemuscle-averageweight)\.target\.gz', n):
                want[n] = t.extractfile(m).read()
    for c in WALKS + STANDS:
        f = CACHE / f'{c}.bvh'
        if not f.exists(): urllib.request.urlretrieve(CMU % (f'{int(c.split("_")[0]):03d}', c), f)
    return want


def read_obj(raw):
    v, faces, groups, g = [], [], [], ''
    for line in io.StringIO(raw.decode()):
        if line.startswith('v '): v.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('g '): g = line.split()[1]
        elif line.startswith('f '):
            ids = [int(x.split('/')[0]) - 1 for x in line.split()[1:]]
            for k in range(1, len(ids) - 1): faces.append([ids[0], ids[k], ids[k + 1]]); groups.append(g)
    return np.array(v) * 0.1, np.array(faces), np.array(groups)   # decimetres


def morph(v, src, sex):
    for n in (f'caucasian-{sex}-young', f'universal-{sex}-young-averagemuscle-averageweight'):
        for line in gzip.decompress(src[f'targets/macrodetails/{n}.target.gz']).decode().splitlines():
            if line and line[0] != '#':
                i, x, y, z = line.split()
                v[int(i)] += np.array([float(x), float(y), float(z)]) * 0.1
    return v


# ---------------------------------------------------------------- captured motion
def euler(ch, a):
    r = np.eye(3)
    for c, d in zip(ch, a):
        s, k = np.sin(np.radians(d)), np.cos(np.radians(d))
        r = r @ {'X': np.array([[1, 0, 0], [0, k, -s], [0, s, k]]), 'Y': np.array([[k, 0, s], [0, 1, 0], [-s, 0, k]]), 'Z': np.array([[k, -s, 0], [s, k, 0], [0, 0, 1]])}[c]
    return r


def read_bvh(path):
    """World turn of every joint and the hips' place, per frame; and each joint's bone in the rest pose."""
    joints, stack, lines = [], [], path.read_text().splitlines()
    i = 0
    while not lines[i].startswith('MOTION'):
        w = lines[i].split()
        if w and w[0] in ('ROOT', 'JOINT', 'End'):
            joints.append({'name': w[1] if w[0] != 'End' else None, 'parent': stack[-1] if stack else -1, 'ch': []})
            stack.append(len(joints) - 1)
        elif w and w[0] == 'OFFSET': joints[stack[-1]]['off'] = np.array([float(x) for x in w[1:4]])
        elif w and w[0] == 'CHANNELS': joints[stack[-1]]['ch'] = w[2:]
        elif w and w[0] == '}': stack.pop()
        i += 1
    data = np.array([[float(x) for x in l.split()] for l in lines[i + 3:] if l.strip()])
    turn, hips = [], data[:, :3]
    for row in data:
        k, R = 0, {}
        for j, o in enumerate(joints):
            up = R[o['parent']] if o['parent'] >= 0 else np.eye(3)
            rot = [c[0] for c in o['ch'] if c.endswith('rotation')]
            k += len(o['ch']) - len(rot)
            R[j] = up @ euler(rot, row[k:k + len(rot)])
            k += len(rot)
        turn.append({o['name']: R[j] for j, o in enumerate(joints) if o['name']})
    rest = {o['name']: next((joints[c]['off'] for c in range(len(joints)) if joints[c]['parent'] == j and np.linalg.norm(joints[c]['off']) > 0.2), None) for j, o in enumerate(joints) if o['name']}
    return turn, hips, rest


FROM = {'Hips': 'Hips', 'Spine': 'LowerBack', 'Spine1': 'Spine', 'Spine2': 'Spine1', 'Neck': 'Neck1', 'Head': 'Head',
        **{f'{s}{b}': f'{s}{b}' for s in ('Left', 'Right') for b in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase')}}
STRAIGHT = ('Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg')   # bones whose rest direction differs between the two bodies


def slerpish(a, b, t):
    u, _, vt = np.linalg.svd(a * (1 - t) + b * t)
    return u @ vt


def heading(turn):
    f = turn['Hips'] @ np.array([0, 0, 1.0])
    return np.arctan2(f[0], f[2])


def clip(name, walk):
    """FRAMES poses of one round of the clip, facing +Z, on the spot; and how far a round goes, in hip heights."""
    turn, hips, rest = read_bvh(CACHE / f'{name}.bvh')
    if walk:
        d = np.array([(t['LeftUpLeg'] @ np.array([0, -1.0, 0]) - t['RightUpLeg'] @ np.array([0, -1.0, 0])) @ (t['Hips'] @ np.array([0, 0, 1.0])) for t in turn])
        up = [i for i in range(2, len(d)) if d[i - 1] < 0 <= d[i]]
        a, b = max(((x, y) for x, y in zip(up, up[1:])), key=lambda p: -abs(p[0] + p[1] - len(d)))
    else:
        step, best = 6, None
        near = lambda i, j: sum(np.abs(turn[i][k] - turn[j][k]).sum() for k in ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'Head', 'Hips'))
        arms = np.array([np.concatenate([t[k].ravel() for k in ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'Head')]) for t in turn])
        busy = lambda i, j: min(6.0, arms[i:j:step].std(0).sum())
        first, last = WHEN.get(name, (min(120, len(turn) // 10), len(turn) - 2))
        for i in range(first, max(first + 1, last - 300 if name in WHEN else len(turn) - 600), 24):
            for j in range(i + 300 - 60 * (name == '22_18'), min(i + 540, last), step):
                n = near(i, j) - 0.5 * busy(i, j)   # it closes, and something happens in it
                if best is None or n < best[0]: best = (n, i, j)
        _, a, b = best
    at = a + (b - a) * np.arange(FRAMES) / FRAMES
    poses = []
    yaw = np.mean([heading(turn[i]) for i in range(a, b)])
    back = euler('Y', [-np.degrees(yaw)])
    travel = np.linalg.norm((hips[b] - hips[a])[[0, 2]])
    for n, t in enumerate(at):
        i = int(t)
        pose = {k: slerpish(turn[i][k], turn[min(i + 1, len(turn) - 1)][k], t - i) for k in turn[i]}
        # the round closes: over its last quarter it leans to where it began, minus the round's own drift
        w = max(0.0, (n / FRAMES - 0.75) / 0.25)
        if w > 0:
            before = int(max(0, a - (b - t)))
            pose = {k: slerpish(pose[k], turn[before][k], w * 0.5 if walk else w * 0.8) for k in pose}
        poses.append({k: back @ r for k, r in pose.items()})
    if not walk and name not in WHEN:   # who stands, stands over their feet: the captured pair leaned towards each other, alone it looks like falling
        down = np.mean([p[f'{s}{b}'] @ np.array([0, -1.0, 0]) for p in poses for s in ('Left', 'Right') for b in ('UpLeg', 'Leg')], 0)
        upright = turn_to(down, np.array([0, -1.0, 0]))
        poses = [{k: r if 'Foot' in k or 'Toe' in k else upright @ r for k, r in p.items()} for p in poses]
    leg = np.linalg.norm(rest['LeftUpLeg']) + np.linalg.norm(rest['LeftLeg'])
    return poses, rest, travel / leg, (b - a) / 120


# ---------------------------------------------------------------- the body, posed
def turn_to(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), a @ b
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


class Body:
    def __init__(self, src, sex, height):
        v, faces, groups = read_obj(src['3dobjs/base.obj'])
        v = morph(v, src, sex)
        rig = json.loads(src['rigs/standard/rig.mixamo.json'])['bones']
        cube = {g: v[np.unique(faces[groups == g])].mean(0) for g in np.unique(groups) if g.startswith('joint-')}
        body = np.isin(groups, ['body', 'helper-l-eye', 'helper-r-eye'])
        ids = np.unique(faces[body])
        low, high = v[ids, 1].min(), v[ids, 1].max()
        k = height / (high - low)
        fit = lambda p: (p - np.array([0, low, 0])) * k
        self.v, self.height = fit(v), height
        joint = lambda j: fit(cube[j['cube_name']] if j['strategy'] == 'CUBE' else v[j['vertex_indices']].mean(0))
        self.head = {n.split(':')[1]: joint(b['head']) for n, b in rig.items() }
        self.tail = {n.split(':')[1]: joint(b['tail']) for n, b in rig.items() }
        self.parent = {n.split(':')[1]: (b['parent'] or '').split(':')[-1] for n, b in rig.items()}
        self.names = [n for n in self.head if 'Hand' not in n or n.endswith('Hand')]
        w = np.zeros((len(v), len(self.names)))
        for n, list_ in json.loads(src['rigs/standard/weights.mixamo.json'])['weights'].items():
            n = n.split(':')[1]
            n = re.sub(r'Hand(Thumb|Index|Middle|Ring|Pinky)\d$', 'Hand', n)   # no fingers at this size
            for i, x in list_: w[i, self.names.index(n)] += x
        for g in ('helper-l-eye', 'helper-r-eye'): w[np.unique(faces[groups == g])] = np.eye(len(self.names))[self.names.index('Head')]
        w[w.sum(1) == 0, self.names.index('Hips')] = 1
        self.w = w / w.sum(1, keepdims=True)
        self.faces = faces[body]
        bone = np.array(self.names)[self.w.argmax(1)]
        self.bone = bone

    def pose(self, poses, rest):
        """Every corner of the body in every pose, its lowest foot on the ground."""
        out, heads, joints = [], [], []
        order = []
        while len(order) < len(self.names): order += [n for n in self.names if n not in order and (self.parent[n] in order or self.parent[n] not in self.names)]
        for turn in poses:
            R, T = {}, {}
            for n in order:
                r = turn[FROM[n]]
                if n.endswith(STRAIGHT) and rest.get(FROM[n]) is not None: r = r @ turn_to(self.tail[n] - self.head[n], rest[FROM[n]])
                R[n] = r
                p = self.parent[n]
                T[n] = R[p] @ (self.head[n] - self.head[p]) + T[p] if p in R else self.head[n]
            m = np.stack([R[n] for n in self.names]); t = np.stack([T[n] - R[n] @ self.head[n] for n in self.names])
            posed = np.einsum('vb,vbx->vx', self.w, np.einsum('bxy,vy->vbx', m, self.v) + t[None])
            feet = posed[np.char.endswith(self.bone, 'Foot') | np.char.endswith(self.bone, 'ToeBase')]
            drop = feet[:, 1].min()
            posed[:, 1] -= drop
            spot = lambda n: T[n] - np.array([0, drop, 0])
            of = lambda n: posed[self.bone == n].mean(0)
            joints.append([of('Head')] + [of(n) if n.endswith('Hand') else spot(n) for n in JOINTS[1:]])
            out.append(posed); heads.append((R['Head'], T['Head'] - R['Head'] @ self.head['Head'] - np.array([0, drop, 0])))
        return np.array(out), heads, np.array(joints)


# ---------------------------------------------------------------- the drawing's own meshes
def simplify(v, tri, target):
    ids, t = np.unique(tri, return_inverse=True)
    t = t.reshape(-1).astype(np.uint32)
    out = np.zeros(len(t), np.uint32)
    n = mo.simplify(out, t, v[ids].astype(np.float32), target_index_count=target * 3, target_error=0.5, options=0)
    return ids[out[:n]].reshape(-1, 3)


def normals(v, tri):
    n = np.zeros_like(v)
    c = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]])
    for k in range(3): np.add.at(n, tri[:, k], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


class Person:
    """Corners in every frame, each with its part (what it is dyed with) and slot (what must be worn for it to show)."""
    def __init__(self, frames): self.pos, self.part, self.slot, self.tri, self.n, self.F = [], [], [], [], 0, frames

    def add(self, pos, tri, part, slot='always', limb=False):
        used, t = np.unique(tri, return_inverse=True)
        self.pos.append(pos[:, used]); self.tri.append(t.reshape(-1, 3) + self.n)
        self.part += [P[part]] * len(used); self.slot += [S[slot] + (16 if limb else 0)] * len(used); self.n += len(used)

    def shell(self, posed, faces, out, target, part, slot='always', limb=False):
        """Some of the body's skin, this much wider. `limb`: an arm, whose pen line shows before the body too (people.js)."""
        t = simplify(posed[0], faces, target)
        if out: posed = np.stack([p + normals(p, faces) * out for p in posed])
        self.add(posed, t, part, slot, limb)

    def loft(self, rings, part, slot='always', shut=True, cap=False):
        """rings: frames x levels x round x 3, from the top down, counter-clockwise seen from above."""
        F, K, N, _ = rings.shape
        tri = []
        for k in range(K - 1):
            for j in range(N if shut else N - 1):
                a, b, c, d = k * N + j, k * N + (j + 1) % N, (k + 1) * N + j, (k + 1) * N + (j + 1) % N
                tri += [[a, c, b], [b, c, d]]
        pos = rings.reshape(F, K * N, 3)
        if cap:
            pos = np.concatenate([pos, pos[:, :N].mean(1, keepdims=True)], 1)
            tri += [[K * N, j, (j + 1) % N] for j in range(N)]
        self.add(pos, np.array(tri), part, slot)


def around(points, centre, N, pad=0.0):
    """How far out the points stand in each of N directions (their hull), seen from above."""
    a = np.arange(N) / N * 2 * np.pi
    d = np.stack([np.sin(a), np.cos(a)], 1)
    h = ((points[:, [0, 2]] - centre) @ d.T).max(0)
    # the hull's edge along each direction, from its support in all directions
    c = np.cos(a[:, None] - a[None])
    r = np.where(c > 0.2, h[None] / np.maximum(c, 0.2), 9).min(1)
    return np.maximum(r, 0.03) + pad


def ring(centre, r, y, N):
    a = np.arange(N) / N * 2 * np.pi
    return np.stack([centre[0] + np.sin(a) * r, np.broadcast_to(y, (N,)), centre[1] + np.cos(a) * r], 1)


def smooth_round(x, k=1):
    """Along the frames of a round (first axis), twice over."""
    for _ in range(k): x = 0.25 * np.roll(x, 1, 0) + 0.5 * x + 0.25 * np.roll(x, -1, 0)
    return x


def aslant(rings, share=0.2):
    """Long cloth out to one side towards its hem, over the leg that stands free, another way in every clip: hung straight down on
    both sides it was a post."""
    F, K, N, _ = rings.shape
    a = np.arange(N) / N * 2 * np.pi
    out = rings.copy()
    for f in range(F):
        c = f // FRAMES
        if c < len(WALKS): continue
        side = (1 if c % 2 else -1) * (1.15 + 0.35 * np.sin(2.4 * c))
        wide = 1 + share * np.linspace(0, 1, K)[:, None] ** 1.3 * np.maximum(0, np.cos(a - side)) ** 1.5
        middle = rings[f].mean(1, keepdims=True)
        out[f][:, :, [0, 2]] = (middle + (rings[f] - middle) * wide[:, :, None])[:, :, [0, 2]]
    return out


LOWER = [None, 1.0]      # for every frame, how many metres lower than standing the hips are, and how high they are standing (person)


def fall(points, levels, N, pad, folds=0.0, hang=0.97, waist=None):
    """Cloth let fall round the points (frames x n x 3) from the first level down: never narrower than what it hangs from. On who sits
    the levels are as much lower as the hips, and below those closer together;
    `waist`: the points the first two levels go round there, and those of the legs: the third lies over the thighs, however high a knee is."""
    F = len(points)
    down, hip = LOWER
    at = [[y - down[f] if y > hip else y * (hip - down[f]) / hip for y in levels] for f in range(F)]
    C, R, lap = np.zeros((F, len(levels), 2)), np.zeros((F, len(levels), N)), np.zeros((F, N))
    ways = np.arange(N) / N * 2 * np.pi
    for f in range(F):
        for k, y in enumerate(at[f]):
            all_ = points[f] if waist is None or k > 1 or down[f] < 0.2 else waist[0][f]
            near = all_[np.abs(all_[:, 1] - y) < 0.07]
            if len(near) < 8: near = all_[np.argsort(np.abs(all_[:, 1] - y))[:40]]
            if waist is not None and k == 2 and down[f] >= 0.2: near = waist[1][f][waist[1][f][:, 1] > y - 0.3]
            C[f, k] = (near[:, [0, 2]].max(0) + near[:, [0, 2]].min(0)) / 2
            R[f, k] = around(near, C[f, k], N, pad[k] if np.ndim(pad) else pad)
            if waist is not None and k == 2 and down[f] >= 0.2:
                o = near[:, [0, 2]] - C[f, k]
                far = o @ np.stack([np.sin(ways), np.cos(ways)])      # how far out in each direction
                lap[f] = np.where(far > 0.55 * R[f, k], near[:, 1:2], 0).max(0) + 0.03
                lap[f] = np.maximum(y, 0.5 * lap[f] + 0.25 * (np.roll(lap[f], 1) + np.roll(lap[f], -1)))
    for c in range(F // FRAMES):
        s = slice(c * FRAMES, (c + 1) * FRAMES)
        lap[s] = smooth_round(lap[s], 2)
        C[s], R[s] = smooth_round(C[s], 2), smooth_round(R[s], 2)
    for k in range(1, len(levels)):
        C[:, k] = 0.45 * C[:, k] + 0.55 * C[:, k - 1]
        R[:, k] = np.maximum(R[:, k], R[:, k - 1] * (hang[k] if np.ndim(hang) else hang))
    a = np.arange(N) / N * 2 * np.pi
    for k in range(len(levels)): R[:, k] *= 1 + folds * (k / (len(levels) - 1)) * np.where(np.arange(N) % 2, 1, -1) * (0.7 + 0.3 * np.sin(3 * a))
    return np.stack([np.stack([ring(C[f, k], R[f, k], lap[f] if k == 2 and lap[f, 0] else at[f][k], N) for k in range(len(levels))]) for f in range(F)])


def calmer(poses, share):
    """The same gestures, smaller: with both arms straight out somebody in a street was a scarecrow."""
    out = [dict(p) for p in poses]
    for n in [f'{s}{b}' for s in ('Left', 'Right') for b in ('Shoulder', 'Arm', 'ForeArm')]:
        u, _, vt = np.linalg.svd(np.mean([p[n] for p in poses], 0))
        for p in out: p[n] = slerpish(u @ vt, p[n], share)
    return out


def looking_up(poses, share):
    """The same movement with the face up: a head bent further than UP keeps `share` of what is over, the neck goes along.
    Seen from above, as the class sees them, somebody who looks down has no face."""
    out = [dict(p) for p in poses]
    for p in out:
        for n in ('Neck1', 'Head'):
            f = p[n] @ np.array([0, 0, 1.0])
            down = np.arcsin(np.clip(-f[1], -1, 1))
            if down <= UP or np.hypot(f[0], f[2]) < 0.05: continue
            to, flat = UP + share * (down - UP), f[[0, 2]] / np.hypot(f[0], f[2])
            p[n] = turn_to(f, np.array([flat[0] * np.cos(to), -np.sin(to), flat[1] * np.cos(to)])) @ p[n]
    return out


def shorter(poses, share):
    """The same walk with smaller steps, as one takes in a long robe."""
    out = [dict(p) for p in poses]
    for n in [f'{s}{b}' for s in ('Left', 'Right') for b in ('UpLeg', 'Leg', 'Foot', 'ToeBase')]:
        u, _, vt = np.linalg.svd(np.mean([p[n] for p in poses], 0))
        for p in out: p[n] = slerpish(u @ vt, p[n], share)
    return out


def person(src, clips, kind):
    sex, height = kind['sex'], kind['height']
    b = Body(src, sex, height)
    got = [b.pose(looking_up(shorter(poses, kind['step']), 0.2) if c < len(WALKS) else looking_up(calmer(poses, CALM[c - len(WALKS)]), BOWED[c - len(WALKS)]), rest) for c, (poses, rest, _, _) in enumerate(clips)]
    posed, heads = np.concatenate([g[0] for g in got]), [h for g in got for h in g[1]]
    q = Person(len(posed))
    q.joints = np.concatenate([g[2] for g in got])
    hips, names = q.joints[:, JOINTS.index('Hips')], WALKS + STANDS
    sits = np.repeat([n in SEATS for n in names], FRAMES)
    LOWER[:] = [np.where(sits, b.head['Hips'][1] - hips[:, 1], 0), b.head['Hips'][1]]
    # what they sit on: a block of wood, folded away inside the body of whoever stands
    seat = np.where(sits, hips[:, 1] - 0.115, 0)[:, None, None]
    block = np.array([[x, y, z] for y in (0, 1) for x, z in ((-0.17, -0.15), (0.17, -0.15), (0.17, 0.15), (-0.17, 0.15))], float)[None] * np.concatenate([np.ones_like(seat), seat, np.ones_like(seat)], 2)
    block = np.where(sits[:, None, None], block + hips[:, None] * [1, 0, 1], hips[:, None])
    q.add(block, np.array([[0, 5, 1], [0, 4, 5], [1, 6, 2], [1, 5, 6], [2, 7, 3], [2, 6, 7], [3, 4, 0], [3, 7, 4], [4, 6, 5], [4, 7, 6]]), 'shoes')
    fb = b.bone[b.faces]
    is_ = lambda *n: np.all(np.isin(fb, n), 1)
    most = lambda *n: np.isin(fb, n).sum(1) >= 2
    v = b.v
    H = height
    side = lambda n: (f'Left{n}', f'Right{n}')
    head = most('Head', 'Neck')
    q.shell(posed, b.faces[head], 0, 210, 'skin')
    if kind['clothes'] != 'wrap':
        for s in ('Left', 'Right'):
            q.shell(posed, b.faces[most(f'{s}Hand')], 0, 34, 'skin', limb=True)
            q.shell(posed, b.faces[most(f'{s}Arm', f'{s}ForeArm', f'{s}Shoulder')], 0.018 * H / 1.7, 64, 'tunic', limb=True)
        q.shell(posed, b.faces[most('Spine', 'Spine1', 'Spine2', 'Hips', *side('Shoulder'))], 0.016, 130, 'tunic')
    for s in ('Left', 'Right'):
        q.shell(posed, b.faces[most(f'{s}Foot', f'{s}ToeBase')], 0.006, 30, 'shoes')
        if kind['clothes'] == 'short': q.shell(posed, b.faces[most(f'{s}Leg')], 0.006, 40, 'legs')
    trunk = np.unique(b.faces[most('Hips', 'Spine', 'Spine1', 'Spine2', *side('Shoulder'), *side('UpLeg'), *side('Leg'), *side('Foot'))])
    belt = 0.6 * H
    waist = [posed[:, np.unique(b.faces[most(*n)])] for n in (('Hips', 'Spine', 'Spine1'), (*side('UpLeg'), *side('Leg')))]
    hem = {'short': 0.24, 'long': 0.05, 'wrap': 0.035}[kind['clothes']] * H
    if kind['clothes'] != 'wrap':
        n = 5 if kind['clothes'] == 'long' else 4
        levels = [belt + 0.015, belt - 0.02] + list(np.linspace(belt - 0.12, hem, n))
        skirt = fall(posed[:, trunk], levels, 16, [0.022, 0.02] + [0.03] * n, folds=0.07, hang=1.0 if sex == 'female' else 0.985, waist=waist)
        if kind['clothes'] == 'long': skirt = aslant(skirt, 0.32)
        q.loft(skirt, 'tunic')
        q.loft(fall(posed[:, trunk], [belt + 0.022, belt - 0.022], 12, 0.03, hang=0, waist=waist), 'belt')
    # ---- on the head: the head's own skin a little wider, or a round of cloth wound about it
    hv = np.unique(b.faces[most('Head')])
    top, chin = v[hv, 1].max(), b.head['Head'][1]
    mid = np.array([(v[hv, 0].max() + v[hv, 0].min()) / 2, (v[hv, 2].max() + v[hv, 2].min()) / 2])
    size, face = top - chin, v[hv, 2].max()
    fc = v[b.faces].mean(1)
    up, fore = (fc[:, 1] - chin) / size, (fc[:, 2] - mid[1]) / (face - mid[1])
    only = most('Head')
    hairline = only & (up > np.interp(fore, [-1, -0.2, 0.35, 0.8, 1], [0.12, 0.3, 0.62, 0.86, 0.9]))
    def fixed(pts):   # what sits on the head goes where the head goes
        return np.stack([pts @ R.T + t for R, t in heads])
    R0 = np.abs(v[hv, 0] - mid[0]).max()
    def wound(profile, N=14, tilt=0.0):   # (how far out as a share of the head's half width, how high as a share of its height)
        rs = []
        for r, y in profile:
            g = ring(mid, r * R0, chin + y * size, N)
            g[:, 2] = mid[1] + (g[:, 2] - mid[1]) * 1.18
            g[:, 1] += (g[:, 2] - mid[1]) * tilt
            rs.append(g)
        return fixed(np.array(rs).reshape(-1, 3)).reshape(len(heads), len(profile), N, 3)
    if kind['clothes'] != 'wrap':
        q.shell(posed, b.faces[hairline], 0.014, 70, 'hair', 'hair')
        q.shell(posed, b.faces[only & (up > np.interp(fore, [-1, 0.0, 0.45, 0.9], [-0.1, 0.0, 0.66, 0.88]))], 0.02, 80, 'hair', 'longhair')
        q.loft(wound([(1.12, 0.42), (1.2, 0.2), (1.12, 0.0), (0.95, -0.12)], 12)[:, :, 4:9 + 1], 'hair', 'longhair', shut=False)
        q.loft(wound([(0.3, 1.2), (0.92, 1.14), (1.34, 0.97), (1.42, 0.8), (1.12, 0.64)], tilt=0.22), 'head', 'turban', cap=True)
        q.loft(wound([(0.55, 1.16), (1.02, 1.08), (1.2, 0.86), (1.14, 0.7)], 12, tilt=0.14), 'head', 'cap', cap=True)
        q.loft(wound([(0.42, 1.62), (0.8, 1.32), (1.12, 0.92), (1.1, 0.7)], 12, tilt=0.14), 'head', 'tallcap', cap=True)
        # a deep basket on the head with a bundle in light cloth in it: flat and brown it was a hat
        q.loft(wound([(0.5, 2.2), (0.95, 2.08), (1.34, 1.68)], 10), 'mantle', 'basket', cap=True)
        q.loft(wound([(1.5, 1.7), (1.42, 1.4), (1.0, 1.1)], 10), 'shoes', 'basket')
        if sex == 'male':
            q.shell(posed, b.faces[only & (fore > 0.05) & (up < 0.3) & (up > -0.05) & (fc[:, 1] < chin + 0.27 * size)], 0.02, 34, 'hair', 'beard')
        q.shell(posed, b.faces[only & (up > np.interp(fore, [-1, 0.1, 0.4, 0.9], [-0.2, -0.1, 0.62, 0.92]))], 0.026, 70, 'head', 'hood')
        q.shell(posed, b.faces[only & (up > np.interp(fore, [-1, 0.1, 0.45, 0.9], [-0.2, -0.1, 0.62, 0.9]))], 0.024, 70, 'head', 'veil')
        # hood and veil go on down over the neck to the shoulders
        chest = np.unique(b.faces[most('Spine2', 'Neck', *side('Shoulder'), *side('Arm'))])
        sh = b.head['LeftArm'][1]
        for slot, down, pad in (('hood', sh - 0.07, 0.05), ('veil', sh - 0.26, 0.035)):
            neck = wound([(1.13, 0.3), (1.12, 0.02)], 14)
            cape = fall(posed[:, np.concatenate([chest, trunk])], [sh + 0.045, sh - 0.02, down] if slot == 'hood' else [sh + 0.045, sh - 0.03, (sh + down) / 2 - 0.02, down], 14, pad, folds=0.04)
            cape[:, 0] = cape[:, 0] * 0.55 + neck[:, 1] * 0.45
            whole = np.concatenate([neck, cape], 1)
            q.loft(whole, 'head', slot) if slot == 'hood' else q.loft(whole[:, :, 2:13], 'head', slot, shut=False)
        # a full sack over one shoulder, half down the back
        blade = posed[:, np.unique(b.faces[most('LeftShoulder', 'LeftArm')])].mean(1)
        lump = np.array([[(np.sin(t) * w, y, np.cos(t) * w * 0.8) for t in np.arange(7) / 7 * 2 * np.pi] for w, y in ((0.045, 0.2), (0.1, 0.15), (0.17, -0.05), (0.18, -0.26), (0.08, -0.4))])
        q.loft(smooth_round(blade.reshape(-1, FRAMES, 3).transpose(1, 0, 2)).transpose(1, 0, 2).reshape(-1, 3)[:, None, None] + lump[None] + np.array([-0.03, 0.1, -0.2]) * H / 1.7, 'mantle', 'sack', cap=True)
        # a mantle over the shoulders and down the back
        low = 0.17 * H if kind['clothes'] == 'long' else 0.27 * H
        arms = np.unique(b.faces[most(*side('Arm'))])
        under = skirt.reshape(len(posed), -1, 3)
        filled = np.concatenate([under[:, :-16] * (1 - t) + under[:, 16:] * t for t in np.linspace(0, 1, 6)], 1)   # the robe it hangs over
        # an arm that is lifted comes out from under it: hung over both elbows the cloth was a barrel down to the knees
        held = posed[:, arms].copy()
        spine = posed[:, trunk][:, :, 0].mean(1)[:, None]
        held[:, :, 0] = spine + np.clip(held[:, :, 0] - spine, -0.27, 0.27)
        back = fall(np.concatenate([posed[:, trunk], held, filled], 1), [sh + 0.055, sh - 0.02, sh - 0.22, belt, (belt + low) / 2, low], 18, [0.02, 0.035, 0.045, 0.045, 0.045, 0.045], folds=0.03, hang=0.93)
        q.loft(back[:, :, 3:16], 'mantle', 'mantle', shut=False)
    else:
        # one great cloth over all, from the head to the feet, held shut with a hand inside it
        q.shell(posed, b.faces[only & (up > np.interp(fore, [-1, 0.1, 0.45, 0.9], [-0.2, -0.1, 0.56, 0.86]))], 0.026, 90, 'head')
        still = posed.copy()
        arms = b.w[:, [i for i, n in enumerate(b.names) if re.search('Arm|Hand|Shoulder', n)]].sum(1)[None, :, None]
        for c in range(len(clips)): still[c * FRAMES:(c + 1) * FRAMES] = 0.25 * posed[c * FRAMES:(c + 1) * FRAMES] + 0.75 * posed[c * FRAMES:(c + 1) * FRAMES].mean(0)
        still = still * arms + posed * (1 - arms)
        sh = b.head['LeftArm'][1]
        neck = wound([(1.14, 0.3), (1.14, 0.02)], 18)
        upper = np.unique(b.faces[most('Spine', 'Spine1', 'Spine2', 'Neck', 'Hips', *side('Shoulder'), *side('Arm'), *side('ForeArm'), *side('UpLeg'), *side('Leg'), *side('Foot'))])
        # over both bent arms, whose elbows push it out, and from there down it falls in again
        cloth = fall(still[:, upper], [sh + 0.05, sh - 0.03, sh - 0.2, 0.62 * H, 0.45 * H, 0.27 * H, 0.1 * H], 18, [0.03, 0.03, 0.03, 0.03, 0.035, 0.035, 0.035], folds=0.11, hang=[0, 0.97, 0.97, 0.9, 0.8, 0.95, 1.0])
        cloth = aslant(cloth, 0.45)
        cloth[:, 0] = cloth[:, 0] * 0.5 + neck[:, 1] * 0.5
        # in pieces, so that she is no pillar of one colour: what lies over the head and shoulders; the cloth below, which falls open
        # aslant from the hand down; and the gown in the opening and under the hem, with the feet
        q.loft(np.concatenate([neck, cloth[:, :2]], 1), 'head')
        def part_of(rings, spans, n):       # of each ring the stretch between two angles (0: ahead, 90: her left), in n corners
            out = []
            for k, (a, z) in enumerate(spans):
                w = np.linspace(a, z, n) / 20 % 18
                lo = w.astype(int)
                out.append(rings[:, k, lo % 18] * (1 - (w - lo))[None, :, None] + rings[:, k, (lo + 1) % 18] * (w - lo)[None, :, None])
            return np.stack(out, 1)
        low, opens = cloth[:, 3:], [(18, 24), (2, 34), (-18, 42), (-36, 50)]
        q.loft(part_of(cloth[:, 1:], [(z, a + 360) for a, z in [(20, 20), (20, 20)] + opens], 18), 'mantle', shut=False)
        within = np.array([0.95, 1, 0.95])
        gown = np.concatenate([low, low[:, -1:]], 1)
        gown[:, -1, :, 1] = 0.05 * H
        middle = gown.mean(2, keepdims=True)
        gown = middle + (gown - middle) * within
        q.loft(part_of(gown[:, :4], [(a - 6, z + 6) for a, z in opens], 5), 'tunic', shut=False)
        q.loft(gown[:, 2:], 'tunic')
        for s in ('Left', 'Right'):       # an arm that reaches out of it is in the gown's sleeve
            q.shell(posed, b.faces[most(f'{s}Hand')], 0, 34, 'skin', limb=True)
            q.shell(posed, b.faces[most(f'{s}ForeArm')], 0.016, 28, 'tunic', limb=True)
    return q


KINDS = {
    'short': {'sex': 'male', 'height': 1.68, 'clothes': 'short', 'step': 1.0},   # a man in a tunic to the knee
    'robe': {'sex': 'male', 'height': 1.69, 'clothes': 'long', 'step': 0.8},     # a man in a robe to the ankle
    'gown': {'sex': 'female', 'height': 1.57, 'clothes': 'long', 'step': 0.7},   # a woman in a long dress
    'wrap': {'sex': 'female', 'height': 1.57, 'clothes': 'wrap', 'step': 0.62},   # a woman under one great cloth
}


def simpler(v, tri, part, slot, keep=0.24, whole=()):
    """The far body: each part and slot on its own, a quarter of the triangles; the parts of `whole` as they are."""
    far = []
    for s in np.unique(slot):
        for p in np.unique(part):
            t = tri[(slot[tri[:, 0]] == s) & (part[tri[:, 0]] == p)]
            if len(t) and p in whole: far.append(t)
            elif len(t): far.append(simplify(v, t, max(6, int(len(t) * (0.42 if s > 15 else keep)))))      # an arm with less was a torn rag
    return np.concatenate(far).astype(np.uint16)


def folded(pos):
    """Places as they pack best: what changed since the frame before and from the corner before, x y z apart, the low bytes before the high."""
    a = np.round(pos / 0.0005).astype(np.int16)
    d = a.copy(); d[1:] -= a[:-1]
    d = d.transpose(0, 2, 1); e = d.copy(); e[:, :, 1:] -= d[:, :, :-1]
    return np.frombuffer(e.astype('<i2').tobytes(), np.uint8).reshape(-1, 2).T.copy()


def main():
    src = sources()
    clips = [clip(c, True) for c in WALKS] + [clip(c, False) for c in STANDS]
    blob, index = [], {'frames': FRAMES, 'walks': len(WALKS), 'clips': len(clips), 'parts': PARTS, 'slots': SLOTS, 'joints': JOINTS, 'unit_m': 0.0005, 'kinds': {},
                       'credits': 'People: bodies by MakeHuman (CC0), movement from mocap.cs.cmu.edu (CMU Graphics Lab, NSF EIA-0196217)'}
    at = 0
    def put(a):
        nonlocal at
        raw = a.tobytes(); raw += b'\0' * (-len(raw) % 4)
        blob.append(raw); here = at; at += len(raw)
        return here
    for name, kind in KINDS.items():
        q = person(src, clips, kind)
        pos, tri = np.concatenate(q.pos, 1), np.concatenate(q.tri).astype(np.uint16)
        part, slot = np.array(q.part, np.uint8), np.array(q.slot, np.uint8)
        stool = np.all(tri < 8, 1)      # the first eight corners (person)
        far = simpler(pos[0], tri[~stool], part, slot, whole=[PARTS.index('belt')])      # half a belt was two red specks
        far = np.concatenate([far, tri[stool]])
        leg = kind['height'] * 0.47
        index['kinds'][name] = {'height_m': kind['height'], 'verts': int(pos.shape[1]), 'near': int(len(tri)), 'far': int(len(far)),
                                'round_m': [round(float(c[2] * leg * kind['step']), 3) for c in clips[:len(WALKS)]], 'round_s': [round(c[3], 2) for c in clips],
                                'pos': put(folded(pos)), 'tri': put(tri), 'far_tri': put(far), 'part': put(part), 'slot': put(slot), 'joints': put(np.round(q.joints / 0.0005).astype(np.int16))}
        print(name, index['kinds'][name])
    for name, (height, build) in BEASTS.items():      # one walk and one way to stand each
        q = Person(FRAMES * 2)
        round_m, secs = build(q, FRAMES)
        pos, tri = np.concatenate(q.pos, 1), np.concatenate(q.tri).astype(np.uint16)
        part, slot = np.array(q.part, np.uint8), np.array(q.slot, np.uint8)
        far = simpler(pos[FRAMES], tri, part, slot, 0.36 if name in ('horse', 'camel') else 0.4, list(range(len(PARTS))) if name == 'stall' else ())   # a stall without its poles is a cloth that hangs in the air
        index['kinds'][name] = {'beast': True, 'height_m': height, 'verts': int(pos.shape[1]), 'near': int(len(tri)), 'far': int(len(far)),
                                'round_m': [round(round_m, 3)], 'round_s': secs,
                                'pos': put(folded(pos)), 'tri': put(tri), 'far_tri': put(far), 'part': put(part), 'slot': put(slot)}
        print(name, index['kinds'][name])
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'people.bin').write_bytes(gzip.compress(b''.join(blob), 9, mtime=0))
    (OUT / 'people.json').write_text(json.dumps(index, separators=(',', ':')) + '\n')
    print('people.bin', at, 'bytes,', (OUT / 'people.bin').stat().st_size, 'gzipped')


if __name__ == '__main__': main()
