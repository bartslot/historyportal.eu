# two pictures of each head to click the landmarks on:  python3 landmarks.py model.blend  /  mpfb.blend
# face: *-near.png (1200 px, eyes nose mouth)   head: *-far.png (496 px, outline)
import bpy,math,sys,os
from mathutils import Vector
src=sys.argv[1]
bpy.ops.wm.open_mainfile(filepath=src)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=16;S.cycles.use_denoising=False;S.view_settings.view_transform='Standard'
w=S.world or bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;(w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')).inputs[0].default_value=(.5,.5,.5,1)
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));S.collection.objects.link(l);l.data.energy=2
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c;c.data.type='ORTHO'
std='mpfb' in src
if std:
    for o in bpy.data.objects:
        if 'pony' in o.name or 'Ico' in o.name:o.hide_render=True
    l.rotation_euler=(.9,0,-.3);n='standard';shots=[((0,-3,1.647),(math.pi/2,0,0),.137,1200,450,'near'),((0,-3,1.6429),(math.pi/2,0,0),.24,496,248,'far')]
else:
    l.rotation_euler=(.7,.5,.5);n='character';shots=[((3,0,.392),(math.pi/2,0,math.pi/2),.08,1200,450,'near'),((3,0,.385),(math.pi/2,0,math.pi/2),.14,496,248,'far')]
for p,r,sc,px,cy,k in shots:
    # the point (px/2, cy) of the picture lies on the axis of the camera
    S.render.resolution_x=px;S.render.resolution_y=2*cy;c.data.ortho_scale=sc;c.location=p;c.rotation_euler=r
    S.render.filepath=os.path.abspath(f'landmarks-{n}-{k}.png');bpy.ops.render.render(write_still=True);print(S.render.filepath)
