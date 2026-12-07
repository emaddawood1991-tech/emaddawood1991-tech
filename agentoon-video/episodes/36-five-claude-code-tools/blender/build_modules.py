"""EP36 (Style 2) — five 'Upgrade Cell' technology modules, Blender 5.3 (bpy, headless, Cycles CPU).
Each module has its own silhouette. Renders transparent RGBA PNG per module in two states: red (inactive) and green (active).
Run: /tmp/bpyenv/bin/python blender/build_modules.py [samples] ; output remotion-fx/public/ep36/modules/mod{1..5}_{red,green}.png and blender/ep36_modules.blend"""
import bpy, math, sys, os
from mathutils import Vector
SAMPLES=int(sys.argv[1]) if len(sys.argv)>1 else 40
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../../remotion-fx/public/ep36/modules'))
os.makedirs(OUT,exist_ok=True)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True
    sc.render.resolution_x=640; sc.render.resolution_y=900; sc.render.film_transparent=True
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0.01,0.012,0.016,1); w.node_tree.nodes['Background'].inputs[1].default_value=0.6
    return sc
def mat(name,color,metal=0.0,rough=0.4,emit=None,es=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if emit is not None: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return m
def assign(o,m): o.data.materials.append(m)
def bevel(o,w=0.03,seg=4):
    md=o.modifiers.new('b','BEVEL'); md.width=w; md.segments=seg; md.limit_method='ANGLE'
def box(loc,sz,m,bv=0.04):
    bpy.ops.mesh.primitive_cube_add(location=loc); o=bpy.context.object; o.scale=sz; bpy.ops.object.transform_apply(scale=True); assign(o,m); bevel(o,bv); return o
def cyl(loc,r,h,m,verts=48,r2=None,bv=0.02):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=h,location=loc)
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r,radius2=r2,depth=h,location=loc)
    o=bpy.context.object; assign(o,m); bevel(o,bv); return o
def build(i,state):
    sc=reset()
    LED=(1.0,0.08,0.08) if state=='red' else (0.15,1.0,0.45)
    body=mat('body',(0.035,0.04,0.05),0.9,0.28); frame=mat('frame',(0.12,0.13,0.15),1.0,0.22)
    screen=mat('screen',(0.0,0.02,0.02),0.0,0.15,emit=(0.02,0.18,0.14) if state=='green' else (0.16,0.02,0.02),es=1.4)
    led=mat('led',(0.02,0.02,0.02),0,0.2,emit=LED,es=14.0)
    claude=mat('claude',(0.85,0.36,0.18),0.2,0.35,emit=(0.85,0.36,0.18),es=0.6)
    base=box((0,0,0.06),(0.95,0.95,0.06),frame,0.03)
    if i==1:   # Playwright: browser-window cell (rounded box + dome cap)
        box((0,0,1.0),(0.78,0.62,0.9),body,0.1); box((0,-0.63,1.1),(0.60,0.02,0.52),screen,0.01)
        box((0,-0.63,1.72),(0.62,0.02,0.07),led,0.01); cyl((0,0,1.95),0.5,0.18,frame,verts=64,r2=0.34)
        for k in (-0.4,-0.27,-0.14): bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035,location=(k+0.07,-0.64,1.58)); assign(bpy.context.object,led)
    elif i==2: # OmniRoute: hexagonal prism node with side ports
        cyl((0,0,1.0),0.72,1.8,body,verts=6,bv=0.04); cyl((0,0,1.95),0.76,0.12,frame,verts=6,bv=0.03)
        for a in range(0,360,60):
            x=math.cos(math.radians(a+30))*0.75;y=math.sin(math.radians(a+30))*0.75
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07,location=(x,y,1.0+((a//60)%3-1)*0.35)); assign(bpy.context.object,led)
        box((0,-0.635,1.05),(0.40,0.02,0.58),screen,0.01)
    elif i==3: # Headroom: tall canister squeezed by two clamp rings + glowing compression slit
        cyl((0,0,1.0),0.52,1.7,body,verts=64); 
        for z in (0.62,1.38): cyl((0,0,z),0.60,0.14,frame,verts=64,bv=0.02)
        cyl((0,0,1.0),0.545,0.05,led,verts=64); box((0,-0.50,1.0),(0.30,0.03,0.22),screen,0.01)
        cyl((0,0,1.95),0.40,0.16,frame,verts=64,r2=0.22)
    elif i==4: # Humanizer: tall document slab with page-fold corner
        box((0,0,1.05),(0.62,0.22,1.0),body,0.07); box((0,-0.23,1.12),(0.50,0.015,0.72),screen,0.01)
        for k in range(4): box((0,-0.235,0.95+k*0.16),(0.38,0.012,0.012),led,0.003)
        box((0.4,-0.01,1.9),(0.18,0.2,0.04),frame,0.01)
    else:      # Marketing: funnel cell (wide top -> narrow bottom)
        cyl((0,0,0.85),0.78,1.3,body,r2=0.30); cyl((0,0,1.55),0.82,0.1,frame,verts=64)
        cyl((0,0,0.18),0.30,0.22,frame,verts=48); box((0,-0.42,1.0),(0.26,0.03,0.30),screen,0.01); cyl((0,0,1.0),0.58,0.06,led,verts=64,r2=0.55)
    # little Claude-orange accent block on every module base (supporting-character colour)
    box((0.62,-0.62,0.17),(0.12,0.12,0.1),claude,0.02)
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
    cam.location=(2.4,-4.5,2.3); tgt=Vector((0,0,1.02)); cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=50
    def light(n,loc,col,e,sz=3.0):
        d=bpy.data.lights.new(n,'AREA'); d.energy=e; d.color=col; d.size=sz; o=bpy.data.objects.new(n,d); o.location=loc; sc.collection.objects.link(o)
        o.rotation_euler=(tgt-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    light('key',(-3,-4,4),(0.7,0.85,1.0),700); light('rim',(4,3,3),(0.25,1.0,0.6) if state=='green' else (1.0,0.25,0.2),900); light('fill',(3,-3,1),(1.0,0.55,0.3),260)
    sc.render.filepath=f"{OUT}/mod{i}_{state}.png"; bpy.ops.render.render(write_still=True)
    if i==1 and state=='green': bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__),'ep36_modules_mod1_green.blend'))
for i in range(1,6):
    for s in ('red','green'): build(i,s); print('done',i,s,flush=True)
