"""Light GLB from an existing model: keep chosen parts, reduce, regroup into hull/deck/sail/rope, bow +X, waterline at 0."""
import bpy,bmesh,sys,math,json
from mathutils import Vector,Matrix
name,src,dst=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
sc=bpy.context.scene; bpy.context.view_layer.update()
O={o.name:o for o in sc.objects if o.type=='MESH'}
D=lambda n:'defaultMaterial'+('.%03d'%n if n else '')
if name=='galley-lateen':
    # source: cm, bow at -Y. (part, material, triangle budget or None)
    keep=[('Object_14','hull',900),('Object_21','deck',1100),('Object_20','sail',520),('Object_13','hull',300),('Object_23','mast',60)]
    turn,scale,water=math.radians(90),.01,None
else:
    # source: units, bow at +X
    names=[(D(n),m,b) for n,m,b in [(71,'hull',420),(67,'hull',250),(61,'hull',250),(65,'deck',240),(70,'deck',120),(69,'deck',160),(68,'deck',120),(14,'deck',0),(24,'deck',100),(58,'deck',60),(20,'hull',90),(12,'hull',110),(17,'hull',0),(15,'hull',0),(11,'hull',70),(57,'sail',130),(56,'sail',96),(62,'hull',32),(59,'hull',32),(64,'hull',28),(63,'hull',28),(9,'rope',170),(8,'rope',170),(21,'rope',36),(19,'rope',36)]]
    keep=[k for k in names if k[2]]+[(D(n),'oar',36) for n in list(range(25,54)) if n in range(25,54)]
    turn,scale,water=0,None,None
M={n:bpy.data.materials.new(n) for n in('hull','deck','sail','rope')}
for n,c in(('hull',(.36,.23,.14)),('deck',(.62,.46,.3)),('sail',(.9,.85,.74)),('rope',(.45,.36,.25))):
    b=M[n]; b.diffuse_color=(*c,1); b.use_nodes=True; p=b.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=1
out=[]
for part,m,budget in keep:
    o=O[part]; me=o.data.copy(); me.transform(o.matrix_world)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-3 if scale is None else .05)
    if m=='mast':       # the main mast is a loose piece inside the rail part: the tallest one
        seen,best=set(),None
        for v in bm.verts:
            if v in seen: continue
            st,isl=[v],[]; seen.add(v)
            while st:
                q=st.pop(); isl.append(q)
                for e in q.link_edges:
                    w=e.other_vert(q)
                    if w not in seen: seen.add(w); st.append(w)
            h=max(q.co.z for q in isl)-min(q.co.z for q in isl)
            if best is None or h>best[0]: best=(h,set(isl))
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in best[1]],context='VERTS')
    bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    n=bpy.data.objects.new(part+'_l',me); sc.collection.objects.link(n)
    me.materials.clear(); me.materials.append(M[{'mast':'hull','oar':'hull'}.get(m,m)])
    for p in me.polygons: p.material_index=0
    if len(me.polygons)>budget:
        d=n.modifiers.new('d','DECIMATE'); d.ratio=budget/len(me.polygons)
        dg=bpy.context.evaluated_depsgraph_get(); new=bpy.data.meshes.new_from_object(n.evaluated_get(dg)); n.modifiers.clear(); n.data=new
    print('KEEP',part,m,len(n.data.polygons)); out.append((n,m))
for o in O.values(): bpy.data.objects.remove(o)
rot=Matrix.Rotation(turn,4,'Z')
for n,_ in out: n.data.transform(rot)
P=[v.co for n,m in out if m!='oar' for v in n.data.vertices]
if scale is None: scale=32/(max(p.x for p in P)-min(p.x for p in P))
if name=='galley-lateen': water=-149+170          # 1.7 m draught above the keel (low, narrow galley)
else: water=min(v.co.z for n,m in out if m=='oar' for v in n.data.vertices)*.55
cx=(max(p.x for p in P)+min(p.x for p in P))/2; cy=(max(p.y for p in P)+min(p.y for p in P))/2
X=Matrix.Scale(scale,4)@Matrix.Translation((-cx,-cy,-water))
bpy.ops.object.select_all(action='DESELECT')
for n,_ in out: n.data.transform(X); n.select_set(True)
bpy.context.view_layer.objects.active=out[0][0]; bpy.ops.object.join(); s=bpy.context.object; s.name=name; s.data.name=name
while s.data.uv_layers: s.data.uv_layers.remove(s.data.uv_layers[0])
for a in list(s.data.color_attributes): s.data.color_attributes.remove(a)
bpy.ops.object.shade_flat()
lo=[min(v.co[i] for v in s.data.vertices) for i in range(3)];hi=[max(v.co[i] for v in s.data.vertices) for i in range(3)]
print('OUT',name,json.dumps({'triangles':len(s.data.polygons),'length_m':round(hi[0]-lo[0],1),'beam_m':round(hi[1]-lo[1],1),'draught_m':round(-lo[2],1),'top_m':round(hi[2],1),'materials':[m.name for m in s.data.materials]}))
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',use_selection=True,export_yup=True,export_animations=False)
