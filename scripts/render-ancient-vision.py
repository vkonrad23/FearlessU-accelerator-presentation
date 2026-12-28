"""Render an original, silent Macedonian-inspired landscape for the website.

Run with Blender in background mode. Set PREVIEW=1 for a single test frame.
"""
import math
import os
import random
from pathlib import Path

import bpy
from mathutils import Vector, noise

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = Path(os.environ.get("RENDER_DIR", ROOT / "artifacts" / "ancient-frames"))
OUTPUT.mkdir(parents=True, exist_ok=True)
random.seed(81)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.frame_start = 1
scene.frame_end = 48
scene.frame_step = 3

def material(name, dark, light, scale=3, rough=.85, bump=.14):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*light, 1)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = rough
    tex = nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = scale * .45
    tex.inputs["Detail"].default_value = 4
    coords = nodes.new("ShaderNodeNewGeometry")
    links.new(coords.outputs["Position"], tex.inputs["Vector"])
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = .24
    ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].position = .78
    ramp.color_ramp.elements[1].color = (*light, 1)
    links.new(tex.outputs["Fac"], ramp.inputs[0])
    links.new(ramp.outputs["Color"], shader.inputs["Base Color"])
    normal = nodes.new("ShaderNodeBump")
    normal.inputs["Strength"].default_value = bump
    normal.inputs["Distance"].default_value = .12
    links.new(tex.outputs["Fac"], normal.inputs["Height"])
    links.new(normal.outputs["Normal"], shader.inputs["Normal"])
    return mat

stone = material("Weathered limestone", (.12,.11,.065), (.55,.46,.27), 4)
edge = material("Carved limestone", (.22,.18,.09), (.68,.57,.33), 5)
ground = material("Moss and earth", (.025,.045,.012), (.19,.24,.065), 14, .96, .35)
rock = material("Lichen rock", (.045,.058,.034), (.23,.25,.14), 5)
leaves = material("Cypress foliage", (.012,.035,.009), (.075,.16,.035), 15)
cloth = material("Emerald woven mantle", (.013,.068,.035), (.045,.25,.12), 18)
skin = material("Warm skin", (.25,.12,.06), (.48,.27,.14), 6)
hair = material("Dark hair", (.018,.012,.008), (.06,.032,.014), 8)

def finish(obj, mat, smooth=False):
    obj.data.materials.append(mat)
    if smooth and obj.type == "MESH":
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj

def box(loc, size, mat, bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finish(obj, mat)
    if bevel:
        mod = obj.modifiers.new("Worn edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        obj.modifiers.new("Corner normals", "WEIGHTED_NORMAL")
    return obj

def ellipsoid(loc, size, mat, smooth=True):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=loc)
    obj = bpy.context.object
    obj.scale = size
    return finish(obj, mat, smooth)

def terrain_height(x, y):
    n = noise.fractal(Vector((x*.075, y*.075, 2.8)), 1.0, 2.0, 4)
    return -.55 + n*.43 - 2.4 * min(1, max(0, (y-7)/19))

verts, faces = [], []
nx, ny = 120, 115
for j in range(ny+1):
    y = -19 + j*85/ny
    for i in range(nx+1):
        x = -48 + i*96/nx
        verts.append((x, y, terrain_height(x, y)))
        if i and j:
            a = j*(nx+1)+i
            faces.append((a-nx-2, a-nx-1, a, a-1))
mesh = bpy.data.meshes.new("Undulating valley")
mesh.from_pydata(verts, [], faces)
mesh.update()
obj = bpy.data.objects.new("Mossy valley floor", mesh)
bpy.context.collection.objects.link(obj)
finish(obj, ground, True)

# Layered mountain ridges, with irregular silhouettes and sunlit slopes.
for layer in range(3):
    verts, faces = [], []
    y0 = 29 + layer*16
    for j in range(17):
        for i in range(161):
            x = -100 + i*1.25
            y = y0+j*.65
            ridge = .60 * (7 + layer*2.5 + 5*math.sin(x*.14+layer) + 3*math.sin(x*.31+1.8*layer))
            detail = noise.fractal(Vector((x*.12, y*.12, layer+1)), 1, 2, 4)
            z = -4 + max(0, math.sin(j/16*math.pi)) * (ridge+detail*2.0)
            verts.append((x,y,z))
            if i and j:
                a=j*161+i
                faces.append((a-162,a-161,a,a-1))
    mesh=bpy.data.meshes.new("Ridge")
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new("Distant ridge",mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj, material("Mountain stone "+str(layer), (.045+layer*.012,.068+layer*.012,.038+layer*.018), (.16+layer*.025,.21+layer*.02,.12+layer*.025), 7), True)

# A weathered, fluted colonnade. The open center preserves the valley view.
def column(x, y, height=5.5):
    base = terrain_height(x,y)
    box((x,y,base+.13),(1.22,1.22,.28),stone)
    box((x,y,base+.34),(1.02,1.02,.16),edge)
    verts, faces = [], []
    sides, levels = 80, 10
    for j in range(levels+1):
        t=j/levels
        for i in range(sides):
            a=2*math.pi*i/sides
            r=(.43-.085*t+.035*math.sin(t*math.pi))*(1-.075*(.5+.5*math.cos(20*a)))
            verts.append((x+r*math.cos(a),y+r*math.sin(a),base+.44+t*(height-.9)))
    for j in range(levels):
        for i in range(sides):
            a=j*sides+i
            b=j*sides+(i+1)%sides
            faces.append((a,b,b+sides,a+sides))
    mesh=bpy.data.meshes.new("Fluted shaft")
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new("Doric column",mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj,stone,True)
    box((x,y,base+height-.38),(.88,.88,.22),edge)
    box((x,y,base+height-.13),(1.08,1.08,.27),stone)
    return base+height

tops=[]
for y in [-5,-2,1,4,7,10]:
    tops.append(column(6.7,y))
for i in range(len(tops)-1):
    box((6.7,-3.5+i*3,(tops[i]+tops[i+1])/2+.18),(1.12,3.05,.39),stone)
    box((6.7,-3.5+i*3,(tops[i]+tops[i+1])/2+.43),(1.29,3.07,.16),edge)
    for offset in [-.95,0,.95]:
        box((6.10,-3.5+i*3+offset,(tops[i]+tops[i+1])/2+.16),
            (.12,.24,.32),edge,.025)
for x in [-10,-7.1]:
    column(x,7,4.5)
box((-8.55,7,terrain_height(-8.55,7)+4.62),(4.15,1.0,.42),stone)
for step in range(3):
    box((6.7,2.5,-.67-step*.13),(2.3+step*.6,19+step*.5,.22),stone)

# Reuse meshes for the vegetation and scattered stones.
prototype=ellipsoid((0,0,-50),(1,1,1),rock)
rock_mesh=prototype.data
bpy.data.objects.remove(prototype,do_unlink=True)
for _ in range(230):
    x=random.uniform(-22,23)
    y=random.uniform(-12,27)
    if abs(x-2)<2 and -8<y<11:
        continue
    obj=bpy.data.objects.new("Limestone outcrop",rock_mesh)
    bpy.context.collection.objects.link(obj)
    s=random.uniform(.07,.45)
    obj.location=(x,y,terrain_height(x,y)+s*.25)
    obj.scale=(s*random.uniform(.8,1.8),s,s*random.uniform(.4,1.2))
    obj.rotation_euler=(random.random()*.3,random.random()*.3,random.random()*6)

prototype=ellipsoid((0,0,-50),(1,1,1),leaves)
leaf_mesh=prototype.data
bpy.data.objects.remove(prototype,do_unlink=True)
for _ in range(100):
    x=random.uniform(-35,32)
    y=random.uniform(10,30)
    if abs(x-1)<3:
        continue
    h=random.uniform(.8,2.6)
    obj=bpy.data.objects.new("Cypress",leaf_mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=(x,y,terrain_height(x,y)+h*.62)
    obj.scale=(h*.19,h*.19,h*.64)
    obj.rotation_euler[2]=random.random()*math.tau
    # Smaller crowns break up the silhouette of each cypress.
    for j in range(3):
        crown=bpy.data.objects.new("Cypress branch",leaf_mesh)
        bpy.context.collection.objects.link(crown)
        a=random.random()*math.tau
        crown.location=(x+math.cos(a)*h*.11,y+math.sin(a)*h*.11,
                        terrain_height(x,y)+h*(.42+j*.13))
        crown.scale=(h*.10,h*.10,h*.23)

# Fine blades in clustered patches give the foreground a natural scale.
grass = material("Sunlit grasses", (.026,.052,.012), (.21,.28,.065), 7, .95, .12)
verts, faces = [], []
for _ in range(9500):
    x, y = random.uniform(-17,17), random.uniform(-12,18)
    if 5.5 < x < 8 or abs(x-1.1) < .5 and abs(y-1.5) < 1:
        continue
    z = terrain_height(x,y)-.035
    density = noise.noise(Vector((x*.35,y*.35,1.2)))
    if density < -.18:
        continue
    for blade in range(5):
        a=random.random()*math.tau
        dx,dy=math.cos(a)*.025, math.sin(a)*.025
        h=random.uniform(.07,.30) * (1+max(0,density)*.6)
        k=len(verts)
        verts.extend([(x-dx,y-dy,z),(x+dx,y+dy,z),
                      (x+dx*2+.055,y+dy*2,z+h)])
        faces.append((k,k+1,k+2))
mesh=bpy.data.meshes.new("Grass blades")
mesh.from_pydata(verts,[],faces)
mesh.update()
obj=bpy.data.objects.new("Valley grasses",mesh)
bpy.context.collection.objects.link(obj)
finish(obj,grass)

# Irregular limestone paving follows the valley floor toward the colonnade.
for row in range(26):
    y=-10+row*.72
    center=1.0+max(0,y-3)*.25
    for col in range(3):
        if random.random() < .14:
            continue
        x=center+(col-1)*.66+random.uniform(-.09,.09)
        yy=y+random.uniform(-.10,.10)
        z=terrain_height(x,yy)
        slab=box((x,yy,z+.025),
                 (random.uniform(.49,.64),random.uniform(.52,.70),random.uniform(.07,.12)),
                 stone,.065)
        slab.rotation_euler[2]=random.uniform(-.12,.12)

# A distant traveler in a draped green mantle, viewed from behind.
fx, fy = 1.1, 1.5
fz=terrain_height(fx,fy)+.08
ellipsoid((fx,fy,fz+1.59),(.15,.14,.19),skin)
ellipsoid((fx,fy-.015,fz+1.69),(.16,.15,.13),hair)
ellipsoid((fx,fy,fz+1.18),(.25,.15,.36),cloth)
ellipsoid((fx,fy,fz+.89),(.23,.14,.13),hair)
ellipsoid((fx,fy-.12,fz+1.43),(.075,.045,.06),edge)
for side in [-1,1]:
    ellipsoid((fx+side*.12,fy,fz+.52),(.09,.11,.46),cloth)
    ellipsoid((fx+side*.12,fy+.07,fz+.09),(.09,.17,.09),hair)
    ellipsoid((fx+side*.27,fy,fz+1.15),(.075,.09,.29),cloth)
    ellipsoid((fx+side*.29,fy,fz+.91),(.066,.068,.10),skin)
    ellipsoid((fx+side*.12,fy+.01,fz+.33),(.095,.12,.24),hair)
verts, faces=[],[]
for j in range(19):
    t=j/18
    for i in range(25):
        u=i/24*2-1
        verts.append((fx+u*(.24+.30*t)-.30*t,fy-.15-.16*t+.035*math.cos(u*16)*t,fz+1.43-1.10*t+.04*math.sin(u*8)*t))
        if i and j:
            a=j*25+i
            faces.append((a-26,a-25,a,a-1))
mesh=bpy.data.meshes.new("Mantle folds")
mesh.from_pydata(verts,[],faces)
mesh.update()
obj=bpy.data.objects.new("Traveler mantle",mesh)
bpy.context.collection.objects.link(obj)
finish(obj,cloth,True)
# Only the free hem moves. The shoulder attachment and traveler remain fixed.
obj.shape_key_add(name="Rest")
wind=obj.shape_key_add(name="Wind in mantle")
for index, point in enumerate(wind.data):
    t=(index//25)/18
    u=(index%25)/24
    point.co.x -= .19*t*t
    point.co.y -= .12*t*t*math.sin(u*11+1)
    point.co.z += .07*t*t*math.sin(u*8)
for frame, value in [(1,0),(13,1),(25,0),(37,.7),(49,0)]:
    wind.value=value
    wind.keyframe_insert(data_path="value",frame=frame)

world=bpy.data.worlds.new("Late afternoon sky")
scene.world=world
world.use_nodes=True
nodes,links=world.node_tree.nodes,world.node_tree.links
sky=nodes.new("ShaderNodeTexSky")
sky.sky_type="MULTIPLE_SCATTERING"
sky.sun_elevation=math.radians(18)
sky.sun_rotation=math.radians(75)
sky.sun_disc=True
sky.altitude=.4
links.new(sky.outputs["Color"],nodes.get("Background").inputs["Color"])
nodes.get("Background").inputs["Strength"].default_value=.32
# A directional cloud layer for the visible sky, with the physical sky lighting the scene.
direction=nodes.new("ShaderNodeTexCoord")
cloud=nodes.new("ShaderNodeTexNoise")
cloud.inputs["Scale"].default_value=5.5
cloud.inputs["Detail"].default_value=5
cloud.inputs["Roughness"].default_value=.68
links.new(direction.outputs["Normal"],cloud.inputs["Vector"])
cloud_ramp=nodes.new("ShaderNodeValToRGB")
cloud_ramp.color_ramp.elements[0].position=.40
cloud_ramp.color_ramp.elements[0].color=(.19,.34,.35,1)
cloud_ramp.color_ramp.elements[1].position=.67
cloud_ramp.color_ramp.elements[1].color=(.85,.70,.43,1)
links.new(cloud.outputs["Fac"],cloud_ramp.inputs[0])
dot=nodes.new("ShaderNodeVectorMath")
dot.operation="DOT_PRODUCT"
links.new(direction.outputs["Normal"],dot.inputs[0])
dot.inputs[1].default_value=Vector((-.18,-1,-.20)).normalized()
glow=nodes.new("ShaderNodeMapRange")
glow.clamp=True
glow.inputs["From Min"].default_value=.97
glow.inputs["From Max"].default_value=1
links.new(dot.outputs["Value"],glow.inputs["Value"])
sunmix=nodes.new("ShaderNodeMixRGB")
sunmix.blend_type="ADD"
links.new(glow.outputs["Result"],sunmix.inputs[0])
links.new(cloud_ramp.outputs["Color"],sunmix.inputs[1])
sunmix.inputs[2].default_value=(2.8,1.65,.52,1)
visible_sky=nodes.new("ShaderNodeBackground")
links.new(sunmix.outputs[0],visible_sky.inputs["Color"])
visible_sky.inputs["Strength"].default_value=.85
ray=nodes.new("ShaderNodeLightPath")
mix=nodes.new("ShaderNodeMixShader")
links.new(ray.outputs["Is Camera Ray"],mix.inputs[0])
links.new(nodes.get("Background").outputs[0],mix.inputs[1])
links.new(visible_sky.outputs[0],mix.inputs[2])
links.new(mix.outputs[0],nodes.get("World Output").inputs["Surface"])
bpy.ops.object.light_add(type="SUN")
sun=bpy.context.object
sun.rotation_euler=Vector((-.25,-.9,-.55)).to_track_quat("-Z","Y").to_euler()
sun.data.energy=3.2
sun.data.color=(1,.81,.51)
sun.data.angle=.09

bpy.ops.object.camera_add()
camera=bpy.context.object
scene.camera=camera
camera.data.lens=35
camera.data.clip_end=250
for frame, location, target in [(1,(-2.8,-11,2.05),(-.8,4,1.4)),(25,(-2.1,-9.4,1.95),(-.5,4,1.4)),(49,(-2.8,-11,2.05),(-.8,4,1.4))]:
    camera.location=location
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat("-Z","Y").to_euler()
    camera.keyframe_insert(data_path="location",frame=frame)
    camera.keyframe_insert(data_path="rotation_euler",frame=frame)
scene.frame_set(1)
if os.environ.get("PREVIEW"):
    scene.render.resolution_percentage=65
    scene.render.filepath=str(OUTPUT/"preview.png")
    bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath=str(OUTPUT/"frame-")
    bpy.ops.render.render(animation=True)
