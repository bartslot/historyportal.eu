"""Light GLB of a small boat from an existing model: same rules as export_ships.py (bow +X, waterline 0, four materials)."""
import bpy,bmesh,sys,math,json
from mathutils import Vector,Matrix
S='/Users/bartslot/BartsAutomation/BartsDev/apps/historyportal.eu/lesson_assets/_sketchfab/'
# part text -> (material, triangle budget); 'wood' = hull with its upward faces as deck. turn = degrees that bring the bow to +X
SHIPS={
'dhow':dict(uid='f25b4552dce24d379833160dd217db84',turn=None,flip=True,length=18,draught=.30,parts={'badan':('hull',300),'lantai':('deck',50),'worn':('hull',300),'layar':('sail',800),'rope':('rope',300)}),
'gondola':dict(uid='96b119c7b37643f0ab198b50e22ae906',turn=-90,length=11,draught=.12,parts={'Object_4':('wood',3200),'Object_5':('hull',300)}),
'galley-square-sail':dict(uid='2bb1af64f1384bcda66f8626d7121b76',turn=180,length=40,oarwater=True,parts={'Cube_Material.010':('hull',420),'Cube_Material.011':('hull',360),'Cube_Material.009':('deck',160),'Cube_Material.001':('hull',90),'Cube.001_Material.012':('hull',150),'Cube.001_Material.010':('hull',180),'Cube.006':('hull',90),'Cube.003':('hull',120),'Cube.009':('hull',90),'Cube.004':('hull',40),'Cube.005':('hull',30),'Cylinder_Material_0':('hull',50),'Cylinder.001_Material_0':('hull',40),'Plane_Material.003':('sail',220),'Plane.001':('sail',60),'zierCurve_Material':('rope',160),'zierCurve.001':('rope',300),'zierCurve.002':('rope',200),**{f'Cube.0{n:02d}_Material_0':('hull',44) for n in range(10,36)}}),
'river-boat':dict(uid='8de538d6746d4c41abb3b7821576d587',turn=90,length=7,draught=.10,parts={'Boat_':('wood',1844),'R_Row':('hull',60),'L_Row':('hull',60)}),
'river-barge-sail':dict(uid='2dc4f3fb8e884b74af4d3674895a35fe',turn=-90,length=14,draught=.09,parts={'Object_2':('sail',500),'Object_6':('wood',780),'Object_5':('deck',300),'Object_7':('rope',400),'Object_3':('deck',400),'Object_9':('sail',300)}),
}
name,dst=sys.argv[sys.argv.index('--')+1:]; C=SHIPS[name]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=S+C['uid']+'/scene.gltf')
sc=bpy.context.scene; bpy.context.view_layer.update(); src=[o for o in sc.objects if o.type=='MESH']
M={}
for n,c in (('hull',(.36,.23,.14)),('deck',(.62,.46,.3)),('sail',(.9,.85,.74)),('rope',(.45,.36,.25))):
    b=M[n]=bpy.data.materials.new('x_'+n); b.diffuse_color=(*c,1); b.use_nodes=True; p=b.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=1
out=[]
for key,(m,budget) in C['parts'].items():
    hit=[o for o in src if key in o.name]; assert len(hit)==1,(key,[o.name for o in hit]); o=hit[0]
    me=o.data.copy(); me.transform(o.matrix_world); size=max((Vector(v.co)-Vector(me.vertices[0].co)).length for v in me.vertices)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=size*1e-5); bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    n=bpy.data.objects.new('l_'+key,me); sc.collection.objects.link(n)
    if len(me.polygons)>budget:
        d=n.modifiers.new('d','DECIMATE'); d.ratio=budget/len(me.polygons)
        new=bpy.data.meshes.new_from_object(n.evaluated_get(bpy.context.evaluated_depsgraph_get())); n.modifiers.clear(); n.data=new
    n.data.materials.clear(); n.data.materials.append(M['hull' if m=='wood' else m])
    if m=='wood': n.data.materials.append(M['deck'])
    for p in n.data.polygons: p.material_index=1 if m=='wood' and p.normal.z>.6 else 0
    print('KEEP',o.name.encode('ascii','replace').decode(),len(me.polygons),'->',len(n.data.polygons)); out.append((n,key))
for o in src: bpy.data.objects.remove(o)
wood=[v.co.copy() for n,k in out if not k.startswith('Cube.0') or k in('Cube.001_Material.012','Cube.009') for v in n.data.vertices]
if C['turn'] is None:     # a hull that lies askew: turn its long axis to X
    h=[v.co.xy for n,k in out if k=='badan' for v in n.data.vertices]; c=sum(h,Vector((0,0)))/len(h)
    a=.5*math.atan2(2*sum((p-c).x*(p-c).y for p in h),sum((p-c).x**2-(p-c).y**2 for p in h)); turn=-a+(math.pi if C.get('flip') else 0)
else: turn=math.radians(C['turn'])
for n,_ in out: n.data.transform(Matrix.Rotation(turn,4,'Z'))
hull=[n for n,k in out if k in('badan','Object_4','Cube_Material.010','Boat_','Object_6')][0]
def box(objs): 
    P=[v.co for n in objs for v in n.data.vertices]; return [min(p[i] for p in P) for i in range(3)],[max(p[i] for p in P) for i in range(3)]
lo,hi=box([hull]); s=C['length']/(hi[0]-lo[0])
if C.get('oarwater'): water=lo[2]+(hi[2]-lo[2])*.22
else: water=lo[2]+C['draught']*(hi[2]-lo[2]) if name not in('river-barge-sail',) else lo[2]+.35/s
X=Matrix.Scale(s,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-water))
bpy.ops.object.select_all(action='DESELECT')
for n,_ in out: n.data.transform(X); n.select_set(True)
bpy.context.view_layer.objects.active=out[0][0]; bpy.ops.object.join(); o=bpy.context.object; o.name=o.data.name=name
while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
for m in list(bpy.data.materials):
    if not m.name.startswith('x_'): bpy.data.materials.remove(m)
for n,m in M.items(): m.name=n
bpy.ops.object.shade_flat(); lo,hi=box([o])
print('OUT',name,json.dumps({'triangles':len(o.data.polygons),'length_m':round(hi[0]-lo[0],1),'width_m':round(hi[1]-lo[1],1),'draught_m':round(-lo[2],2),'top_m':round(hi[2],1),'materials':[m.name for m in o.data.materials]}))
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',use_selection=True,export_yup=True,export_animations=False)
