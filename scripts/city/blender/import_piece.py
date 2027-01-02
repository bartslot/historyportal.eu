"""Turn a free 3D model into a low-poly kit piece with three levels of detail (LODs), headless.

  Blender -b --factory-startup -P scripts/city/blender/import_piece.py -- pieces.json SRC_DIR OUT_DIR [piece ...]

SRC_DIR/<piece>/src.glb is the downloaded original. Writes OUT_DIR/<piece>.glb with one mesh per LOD, named
<piece>_LOD0..2, and OUT_DIR/<piece>.json with the numbers. Pieces are in metres, stand on the origin (centre of the
footprint) and face +Z in the glTF (-Y in Blender). Textures go; colours come from resources/js/timemap/city/palette.js.
No normals are written on purpose: three.js then shades flat, which is the look we want, and corners stay shared.

pieces.json, per piece:
  height_m   final height            turn    degrees [x, y, z] applied first (Blender axes)
  drop       materials or objects to leave out
  cut_below, cut_above, cut_back  where to cut, as a share of the height or depth (broken foot, leftovers, a stub)
  slim       width factor          detail  [share, strength]: above this height, spend more triangles
  skin       cells along the longest side for a closed skin round a holed scan (leave out for clean models)
  follow     false: keep the skin's own soft shape; close: cells; narrower gaps in deep carving fill up
  fill_below share of the height under which a jar is solid     dome  cells over which a cut top is rounded off
  crown      material of the leaves, or crown_above: share of the height where the crown starts; cell_m sets the clumps
  colour     palette name, or {"base": .., "inside": .., "crown": [light, dark]}
  base_m     [width, depth, height] of a plain plinth put under it
  tris       triangles for LOD0, 1, 2; a try may use up to 1.3 times as many
"""
import json, math, os, re, sys
import bmesh, bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
PALETTE = os.path.join(HERE, '../../../resources/js/timemap/city/palette.js')
MIN_OVERLAP = (0.92, 0.85, 0.70)   # silhouette against the original, worst of three views
MIN_PART = 36                      # a trunk keeps at least this many triangles
SIL = 120                          # silhouette grid


def palette():
    out = {}
    for name, value in re.findall(r"export const (\w+)\s*=\s*(\[[^\]]*\]|'#\w{6}')", open(PALETTE).read()):
        hexes = re.findall(r'#(\w{6})', value)
        for i, h in enumerate(hexes):
            out[name if len(hexes) == 1 else f'{name}.{i}'] = h
    return out


def linear(hex6):
    c = [int(hex6[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1.0]


def modify(ob, kind, **settings):
    m = ob.modifiers.new(kind, kind)
    for k, v in settings.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)


def tris(me):
    return sum(len(p.vertices) - 2 for p in me.polygons)


def collapse(ob, n, detail=None):
    """detail: [share of the height, strength]; above it the collapse holds back (handles, a face)."""
    if tris(ob.data) <= n:
        return
    extra = {}
    if detail:
        z = [v.co.z for v in ob.data.vertices]
        at = min(z) + detail[0] * (max(z) - min(z))
        g = ob.vertex_groups.new(name='plain')
        g.add([v.index for v in ob.data.vertices if v.co.z < at], 1, 'REPLACE')
        g.add([v.index for v in ob.data.vertices if v.co.z >= at], 0.05, 'REPLACE')
        extra = {'vertex_group': 'plain', 'vertex_group_factor': detail[1]}
    for _ in range(3):   # weights make the collapse stop early; go on until it is there
        if tris(ob.data) > n * 1.02:
            modify(ob, 'DECIMATE', ratio=n / tris(ob.data), use_collapse_triangulate=True, **extra)


def new_object(name, me):
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def load(path, spec):
    """-> [(object, is_crown)] in world space, materials already split off."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    turn = Euler([math.radians(a) for a in spec.get('turn', [0, 0, 0])]).to_matrix().to_4x4()
    groups = {False: [], True: []}
    for ob in [o for o in bpy.data.objects if o.type == 'MESH']:
        mat = ob.data.materials[0].name if ob.data.materials else ''
        if mat in spec.get('drop', []) or ob.name in spec.get('drop', []):
            continue
        ob.data.transform(turn @ ob.matrix_world)
        groups[mat == spec.get('crown')].append(ob.data)
    out = []
    for crown, meshes in groups.items():
        if not meshes:
            continue
        bm = bmesh.new()
        for me in meshes:
            bm.from_mesh(me)
        me = bpy.data.meshes.new('part')
        bm.to_mesh(me)
        bm.free()
        out.append((me, crown))
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    return [(new_object('part', me), crown) for me, crown in out]


def weld(ob, size):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=size * 1e-4)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=size * 1e-5)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.to_mesh(ob.data)
    bm.free()


def drop_crumbs(ob, share=0.004):
    """Loose bits of a scan smaller than `share` of the faces."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    left, gone = set(bm.faces), []
    total = len(left)
    while left:
        stack, island = [left.pop()], []
        while stack:
            f = stack.pop()
            island.append(f)
            for e in f.edges:
                for g in e.link_faces:
                    if g in left:
                        left.remove(g)
                        stack.append(g)
        if len(island) < total * share:
            gone += island
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    bm.to_mesh(ob.data)
    bm.free()


def sphere_dirs(n):
    i = np.arange(n) + 0.5
    z, a = 1 - 2 * i / n, math.pi * (1 + 5 ** 0.5) * i
    r = np.sqrt(1 - z * z)
    return [Vector(v) for v in np.stack([np.cos(a) * r, np.sin(a) * r, z], 1)]


def drop_hidden(ob, size, dirs=sphere_dirs(64)):
    """Faces nobody outside can see: from neither side does any of 64 directions get away."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    tree, eps = BVHTree.FromBMesh(bm), size * 1e-4
    gone = []
    for f in bm.faces:
        c, n = f.calc_center_median(), f.normal
        for d in dirs:
            side = n if d.dot(n) > 0 else -n
            if tree.ray_cast(c + side * eps, d)[0] is None:
                break
        else:
            gone.append(f)
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    bm.to_mesh(ob.data)
    bm.free()
    return len(gone)


def surface_points(me, n):
    me.calc_loop_triangles()
    co = np.array([v.co for v in me.vertices])
    t = co[np.array([x.vertices for x in me.loop_triangles])]
    area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1)
    rng = np.random.default_rng(7)
    pick = rng.choice(len(t), n, p=area / area.sum())
    return np.einsum('nj,njc->nc', rng.dirichlet((1, 1, 1), n), t[pick])


def flood(empty, seed):
    """Cells of `empty` that `seed` reaches, face to face."""
    while True:
        grown = seed.copy()
        for ax in range(empty.ndim):
            a = [slice(None)] * empty.ndim
            b = [slice(None)] * empty.ndim
            a[ax], b[ax] = slice(1, None), slice(None, -1)
            grown[tuple(a)] |= seed[tuple(b)]
            grown[tuple(b)] |= seed[tuple(a)]
        grown &= empty
        if (grown == seed).all():
            return seed
        seed = grown


def grow(cells):
    """One cell thicker on every side (the grid has an empty rim, so nothing wraps round)."""
    out = cells.copy()
    for ax in range(3):
        out |= np.roll(cells, 1, ax) | np.roll(cells, -1, ax)
    return out


def skin(ob, cell, smooth, follow, shut_top=False, shut_back=False, close=0, fill_below=0, dome=0):
    """One closed skin round a holed scan or a heap of leaf cards: what the outside cannot reach is solid."""
    old = ob.data
    pts = surface_points(old, 1_500_000)
    lo = pts.min(0) - 5 * cell
    at = np.floor((pts - lo) / cell).astype(int)
    full = np.zeros(at.max(0) + 6, bool)
    full[tuple(at.T)] = True
    for _ in range(close):
        full = grow(full)
    # cut faces count as closed: the foot always, the top and the back when they were cut
    for layer in [full[:, :, 5]] + ([full[:, :, -6]] if shut_top else []) + ([full[:, -6, :]] if shut_back else []):
        edge = np.zeros(layer.shape, bool)
        edge[0, :] = edge[-1, :] = edge[:, 0] = edge[:, -1] = True
        layer |= ~flood(~layer, edge)
    top = full.shape[2] - 6
    for z in range(5, 5 + round(fill_below * (top - 5))):   # a jar is hollow only near its mouth; nobody sees deeper
        edge = np.zeros(full.shape[:2], bool)
        edge[0, 0] = True
        full[:, :, z] |= ~flood(~full[:, :, z], edge)
    corner = np.zeros_like(full)
    corner[0, 0, 0] = True
    solid = ~flood(~full, corner)
    for _ in range(close):             # close: gaps narrower than this fill up (deep carving)
        solid = ~grow(~solid)
    for i in range(dome):              # round off a top that was cut flat
        keep = solid[:, :, top - i].copy()
        for _ in range(round(dome - math.sqrt(dome ** 2 - (dome - i) ** 2))):
            keep &= np.roll(keep, 1, 0) & np.roll(keep, -1, 0) & np.roll(keep, 1, 1) & np.roll(keep, -1, 1)
        solid[:, :, top - i] = keep
    ring = [(0, 0), (1, 0), (1, 1), (0, 1)]
    quads = []
    for ax in range(3):
        u, v = (ax + 1) % 3, (ax + 2) % 3
        for side in (1, -1):
            c = np.argwhere(solid & ~np.roll(solid, -side, ax))
            q = np.repeat(c[:, None], 4, 1)
            for k, (du, dv) in enumerate(ring if side == 1 else ring[::-1]):
                q[:, k, u] += du
                q[:, k, v] += dv
            q[:, :, ax] += side == 1
            quads.append(q)
    q = np.concatenate(quads)
    co, idx = np.unique(q.reshape(-1, 3), axis=0, return_inverse=True)
    me = bpy.data.meshes.new('skin')
    me.from_pydata(co * cell + lo, [], idx.reshape(-1, 4).tolist())
    ob.data = me
    modify(ob, 'SMOOTH', factor=0.5, iterations=smooth)
    modify(ob, 'REMESH', mode='VOXEL', voxel_size=cell)   # cells that touch at a corner leave knots the collapse cannot pass
    if follow:
        target = new_object('target', old)
        modify(ob, 'SHRINKWRAP', target=target, wrap_method='NEAREST_SURFACEPOINT')
        bpy.data.objects.remove(target)
        modify(ob, 'REMESH', mode='VOXEL', voxel_size=cell)
        modify(ob, 'SMOOTH', factor=0.3, iterations=2)
    drop_crumbs(ob, 0.03)


def silhouettes(me):
    """Three pictures (front, side, three-quarter from above) as rays on one shared frame."""
    tree = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices for p in me.polygons])
    out = []
    for yaw, pitch in ((0, 0), (90, 0), (35, 35)):
        m = Euler((math.radians(-pitch), 0, math.radians(yaw))).to_matrix()
        out.append((tree, m))
    return out


def overlap(a, b):
    """Worst intersection over union of the two outlines over three views."""
    pts = np.array([v.co for v in a.vertices])
    lo, hi = pts.min(0), pts.max(0)
    mid, r = Vector((lo + hi) / 2), float(np.linalg.norm(hi - lo)) / 2
    worst = 1.0
    for (ta, m), (tb, _) in zip(silhouettes(a), silhouettes(b)):
        d = m @ Vector((0, 1, 0))
        loc = [m.transposed() @ (Vector(p) - mid) for p in pts[:: max(1, len(pts) // 4000)]]
        xs, zs = [p.x for p in loc], [p.z for p in loc]
        both = either = 0
        for x in np.linspace(min(xs), max(xs), SIL):
            for z in np.linspace(min(zs), max(zs), SIL):
                o = mid + m @ Vector((x, -2 * r, z))
                ha, hb = ta.ray_cast(o, d)[0] is not None, tb.ray_cast(o, d)[0] is not None
                both += ha and hb
                either += ha or hb
        worst = min(worst, both / max(1, either))
    return worst


def simplify(ob, n, flat, detail):
    t = new_object('try', ob.data.copy())
    if flat:
        modify(t, 'DECIMATE', decimate_type='DISSOLVE', angle_limit=math.radians(flat))
        modify(t, 'TRIANGULATE')
    collapse(t, n, detail)
    return t


def join(meshes, name):
    bm = bmesh.new()
    for me in meshes:
        bm.from_mesh(me)
    out = bpy.data.meshes.new(name)
    bm.to_mesh(out)
    bm.free()
    return out


def lod(parts, n, need, original, share, detail):
    """Up to three tries: straight; flat areas joined first; a third more triangles. The first that keeps the outline wins."""
    best = None
    for flat, more in ((0, 1.0), (6, 1.0), (0, 1.3)):
        made = [(simplify(o, max(MIN_PART, round(n * more * (1 if len(parts) == 1 else share if crown else 1 - share))), flat, detail), crown) for o, crown in parts]
        s = overlap(original, join([o.data for o, _ in made], 'sum'))
        if best is None or s > best[1]:
            best = (made, s)
        if s >= need:
            break
    return best


def paint(me, spec, crown, colours, height):
    look = spec['colour'] if isinstance(spec['colour'], dict) else {'base': spec['colour']}
    layer = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    tree = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices for p in me.polygons])
    top = max(v.co.z for v in me.vertices)
    mouth = 0.85 * max(math.hypot(v.co.x, v.co.y) for v in me.vertices if v.co.z > top - 0.03 * height)
    for p in me.polygons:
        name = look['base']
        c = p.center
        if crown:
            light, dark = look['crown']
            name = light if p.normal.z > 0.15 else dark
        elif 'inside' in look and c.z > look.get('inside_above', 0.5) * height:
            # the hollow: the face looks at the opposite wall, or it is the floor just under the rim
            hit = tree.ray_cast(c + p.normal * height * 1e-3, p.normal)[0]
            across = hit is not None and Vector((hit.x - c.x, hit.y - c.y)).length > 0.02 * height
            if across or (p.normal.z > 0.8 and c.z < top - 0.01 * height and math.hypot(c.x, c.y) < mouth):
                name = look['inside']
        for i in p.loop_indices:
            layer.data[i].color = linear(colours[name])


def trim(parts, spec):
    """Cut a scan's broken foot, leftovers above it or a stub behind it."""
    for key, axis, outer in (('cut_below', 2, False), ('cut_above', 2, True), ('cut_back', 1, True)):
        if key not in spec:
            continue
        c = np.concatenate([[v.co[axis] for v in o.data.vertices] for o, _ in parts])
        at, way = Vector((0, 0, 0)), Vector((0, 0, 0))
        at[axis], way[axis] = c.min() + spec[key] * np.ptp(c), 1
        for o, _ in parts:
            bm = bmesh.new()
            bm.from_mesh(o.data)
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=at, plane_no=way,
                                   clear_inner=not outer, clear_outer=outer)
            bm.to_mesh(o.data)
            bm.free()


def split_crown(parts, share):
    """A tree in one material: everything above `share` of the height is crown, the rest trunk."""
    ob = parts[0][0]
    z = [v.co.z for v in ob.data.vertices]
    at = min(z) + share * (max(z) - min(z))
    out = []
    for crown in (False, True):
        at += 0 if crown else 0.06 * (max(z) - min(z))   # the trunk reaches into the crown
        o = new_object('part', ob.data.copy())
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, at), plane_no=(0, 0, 1),
                               clear_inner=crown, clear_outer=not crown)
        bm.to_mesh(o.data)
        bm.free()
        out.append((o, crown))
        at = min(z) + share * (max(z) - min(z))
    return out


def build(name, spec, src, out, colours):
    parts = load(os.path.join(src, name, 'src.glb'), spec)
    before = sum(tris(o.data) for o, _ in parts)
    trim(parts, spec)
    pts = np.concatenate([np.array([v.co for v in o.data.vertices]) for o, _ in parts])
    lo, hi = pts.min(0), pts.max(0)
    foot = pts[pts[:, 2] < lo[2] + spec.get('foot', 1) * (hi[2] - lo[2])]   # a tree stands on its trunk, not under its crown
    mid = (foot.min(0) + foot.max(0)) / 2
    size = spec['height_m']
    slim = spec.get('slim', 1)
    move = Matrix.Diagonal((slim, slim, 1, 1)) @ Matrix.Scale(size / (hi[2] - lo[2]), 4) @ Matrix.Translation((-mid[0], -mid[1], -lo[2]))
    hidden = 0
    for o, _ in parts:
        o.data.transform(move)
        if not spec.get('skin'):      # the skin reads the raw scan; thinning it first tears it
            weld(o, size)
            drop_crumbs(o, spec.get('crumbs', 0.004))
    original = join([o.data for o, _ in parts], 'original')
    if 'cell_m' in spec:              # a tree's outline is its envelope, not the gaps between single leaves
        o = new_object('envelope', original)
        skin(o, spec['cell_m'] / 2, 1, follow=False)
        original = o.data
    if 'crown_above' in spec:
        parts = [(o, crown) for o, crown in split_crown(parts, spec['crown_above']) if o.data.polygons and (crown or spec['crown_above'])]
    for o, crown in parts:
        if crown:
            skin(o, spec['cell_m'], spec.get('smooth', 5), follow=False)
        elif 'cell_m' in spec:
            skin(o, spec['cell_m'] / 5, 2, follow=False, shut_top=True)      # the trunk
        elif spec.get('skin'):
            skin(o, max(o.dimensions) / spec['skin'], 3, follow=spec.get('follow', True), shut_top='cut_above' in spec,
                 shut_back='cut_back' in spec, close=spec.get('close', 0),
                 fill_below=spec.get('fill_below', 0), dome=spec.get('dome', 0))
        else:
            hidden += drop_hidden(o, size)
    made, report = [], []
    for i, n in enumerate(spec['tris']):
        best, s = lod(parts, n, MIN_OVERLAP[i], original, spec.get('crown_share', 0.75), spec.get('detail') if i == 0 else None)
        z = [v.co.z for t, _ in best for v in t.data.vertices]      # every LOD stands on the ground and ends at the same height
        for t, _ in best:
            t.data.transform(Matrix.Scale(size / (max(z) - min(z)), 4, (0, 0, 1)) @ Matrix.Translation((0, 0, -min(z))))
        if spec.get('base_m'):
            w, d, h = spec['base_m']
            b = bmesh.new()
            bmesh.ops.create_cube(b, size=1, matrix=Matrix.Translation((0, 0, -h / 2)) @ Matrix.Diagonal((w, d, h, 1)))
            bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.z < -0.5], context='FACES')
            bmesh.ops.triangulate(b, faces=b.faces)
            me = bpy.data.meshes.new('base')
            b.to_mesh(me)
            b.free()
            best = best + [(new_object('base', me), False)]
        for t, crown in best:
            paint(t.data, spec, crown, colours, size)
        me = join([t.data for t, _ in best], f'{name}_LOD{i}')
        me.validate()
        me.color_attributes.active_color_index = me.color_attributes.render_color_index = 0
        me.transform(Matrix.Translation((0, 0, spec.get('base_m', [0, 0, 0])[2])))
        made.append(new_object(f'{name}_LOD{i}', me))
        report.append({'tris': tris(me), 'overlap': round(s, 3), 'ok': s >= MIN_OVERLAP[i]})
    bpy.ops.object.select_all(action='DESELECT')
    for o in made:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, f'{name}.glb'), use_selection=True, export_normals=False,
                              export_texcoords=False, export_materials='NONE', export_yup=True, export_animations=False,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
    dims = [round(x, 3) for x in made[0].dimensions]
    info = {'piece': name, 'source_tris': before, 'hidden_removed': hidden, 'size_m': dims, 'lods': report}
    json.dump(info, open(os.path.join(out, f'{name}.json'), 'w'), indent=1)
    print('PIECE', json.dumps(info))


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    specs = json.load(open(args[0]))
    os.makedirs(args[2], exist_ok=True)
    colours = palette()
    for name in args[3:] or specs:
        build(name, specs[name], args[1], args[2], colours)


main()
