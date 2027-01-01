"""Build the editable FearlessU city. Run with Blender 5.x in background mode."""

import math

import os

import random

import sys

from pathlib import Path



import bpy

from mathutils import Vector, noise



HERE = Path(__file__).resolve().parent

sys.path.insert(0, str(HERE))

from animate_city import animate_city

from mounted_rider import make_rider
from street_detail import add_street
from cinematic_assets import texture_material, sky_world, import_horse



random.seed(1800)

OUT = Path(os.environ.get("CITY_OUTPUT", HERE))

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "renders").mkdir(parents=True, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")

bpy.ops.object.delete(use_global=False)

for collection in list(bpy.data.collections):

    if collection.name != "Collection":

        bpy.data.collections.remove(collection)

scene = bpy.context.scene

scene.render.engine = "BLENDER_EEVEE"

scene.render.resolution_x, scene.render.resolution_y = 1920, 1080

scene.render.resolution_percentage = 100

scene.render.fps = 60

scene.frame_start, scene.frame_end = 1, 3600

scene.render.filepath = str(OUT / "renders" / "FearlessU_City")

scene.view_settings.view_transform = "AgX"

scene.view_settings.look = "AgX - Medium High Contrast"

scene.eevee.taa_render_samples = 64
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.5



def collection(name, parent=None):

    c = bpy.data.collections.new(name)

    (parent or scene.collection).children.link(c)

    return c



land = collection("01 Р Р†Р вЂљРЎС› Mediterranean landscape")

urban = collection("02 Р Р†Р вЂљРЎС› Streets and residences")

monuments = collection("03 Р Р†Р вЂљРЎС› Royal precinct and civic buildings")

sculpture = collection("04 Р Р†Р вЂљРЎС› Alexander monument")

gardens = collection("05 Р Р†Р вЂљРЎС› Gardens and water")

stage = collection("06 Р Р†Р вЂљРЎС› Lighting and cameras")

assets = collection("07 Р Р†Р вЂљРЎС› Shared architectural modules")

assets.hide_render = True

assets.hide_viewport = True



def mat(name, color, metallic=0, rough=.65, texture=0, variation=.12):

    m = bpy.data.materials.new(name)

    m.diffuse_color = (*color, 1)

    m.use_nodes = True

    n, l = m.node_tree.nodes, m.node_tree.links

    p = n.get("Principled BSDF")

    p.inputs["Base Color"].default_value = (*color, 1)

    p.inputs["Metallic"].default_value = metallic

    p.inputs["Roughness"].default_value = rough

    if texture:

        geo = n.new("ShaderNodeNewGeometry")

        tex = n.new("ShaderNodeTexNoise")

        tex.inputs["Scale"].default_value = texture

        tex.inputs["Detail"].default_value = 5

        l.new(geo.outputs["Position"], tex.inputs["Vector"])

        ramp = n.new("ShaderNodeValToRGB")

        ramp.color_ramp.elements[0].position = .28

        ramp.color_ramp.elements[0].color = (*(v * (1-variation) for v in color), 1)

        ramp.color_ramp.elements[1].position = .72

        ramp.color_ramp.elements[1].color = (*(min(1,v*(1+variation)) for v in color), 1)

        l.new(tex.outputs["Fac"], ramp.inputs[0])

        l.new(ramp.outputs["Color"], p.inputs["Base Color"])

        bump = n.new("ShaderNodeBump")

        bump.inputs["Strength"].default_value = .18

        bump.inputs["Distance"].default_value = .035 / max(1, texture*.25)

        l.new(tex.outputs["Fac"], bump.inputs["Height"])

        l.new(bump.outputs["Normal"], p.inputs["Normal"])

    return m



def tiled_surface(material, scale, mortar, amount):

    """World-space stone joints and subtle relief, continuous across modules."""

    n,l=material.node_tree.nodes,material.node_tree.links

    shader=n.get("Principled BSDF")

    geo=n.new("ShaderNodeNewGeometry")

    brick=n.new("ShaderNodeTexBrick")

    brick.offset=.5

    brick.inputs["Scale"].default_value=scale

    brick.inputs["Mortar Size"].default_value=mortar

    brick.inputs["Mortar Smooth"].default_value=.8

    brick.inputs["Brick Width"].default_value=1.0

    brick.inputs["Row Height"].default_value=.55

    color=material.diffuse_color[:3]

    brick.inputs["Color1"].default_value=(*color,1)

    brick.inputs["Color2"].default_value=(*(v*.78 for v in color),1)

    brick.inputs["Mortar"].default_value=(*(v*.50 for v in color),1)

    l.new(geo.outputs["Position"],brick.inputs["Vector"])

    l.new(brick.outputs["Color"],shader.inputs["Base Color"])

    bump=n.new("ShaderNodeBump")

    bump.inputs["Strength"].default_value=amount

    bump.inputs["Distance"].default_value=.045

    l.new(brick.outputs["Fac"],bump.inputs["Height"])

    l.new(bump.outputs["Normal"],shader.inputs["Normal"])



marble = mat("Ivory Р Р†Р вЂљРЎС› veined marble", (.80,.75,.65), rough=.34, texture=2.1, variation=.14)

trim = mat("Pale limestone", (.60,.51,.38), rough=.63, texture=3.8)

gold = mat("Hammered imperial gold", (.65,.39,.09), .78, .27, 12, .15)

dark = mat("Dark stone and recesses", (.065,.055,.045), rough=.82, texture=4)

roof = mat("Terracotta roof tiles", (.30,.105,.052), rough=.76, texture=5, variation=.25)

plaster = mat("Sun-washed plaster", (.65,.54,.38), rough=.79, texture=4)

blue = mat("Mediterranean blue mosaic", (.035,.105,.19), .18, .36, 5)

paving = mat("Warm plaza paving", (.49,.43,.33), rough=.58, texture=3, variation=.23)

soil = mat("Olive earth", (.16,.15,.073), rough=.96, texture=2, variation=.4)

leaf = mat("Olive foliage", (.075,.15,.039), rough=.91, texture=5, variation=.45)

cypress = mat("Cypress foliage", (.025,.074,.026), rough=.91, texture=7, variation=.4)

bark = mat("Olive bark", (.13,.079,.037), rough=.93, texture=8)

water = mat("Reflecting pool Р Р†Р вЂљРЎС› turquoise water", (.035,.23,.27), .38, .16, 3, .11)

mount = mat("Distant limestone mountains", (.21,.25,.19), rough=.94, texture=.22, variation=.4)

tiled_surface(paving,.75,.018,.34)

tiled_surface(roof,2.6,.024,.3)

avenue = mat("Limestone road paving", (.54,.47,.35), rough=.67, texture=2)

tiled_surface(avenue, .55, .022, .4)
for material, name, scale, tint in [
    (avenue,"stone_pavers",.23,(.92,.83,.68)),
    (paving,"stone_pavers",.32,(1,.91,.78)),
    (roof,"clay_roof_tiles",.42,(.85,.56,.39)),
    (plaster,"plastered_wall_03",.18,(1,.87,.68)),
    (marble,"marble_01",.27,(1,.96,.88)),
]:
    texture_material(material,name,scale,tint)



class Mesh:

    """Batch local geometry by material. All architectural modules share meshes."""

    def __init__(self):

        self.v, self.f, self.mi, self.mats = [], [], [], []

    def add(self, verts, faces, material):

        if material not in self.mats:

            self.mats.append(material)

        index = self.mats.index(material)

        offset = len(self.v)

        self.v.extend(verts)

        self.f.extend(tuple(offset+i for i in face) for face in faces)

        self.mi.extend([index]*len(faces))

    def box(self, pos, size, material):

        x,y,z=pos

        a,b,c=(v*.5 for v in size)

        v=[(x+sx*a,y+sy*b,z+sz*c) for sz in (-1,1) for sy in (-1,1) for sx in (-1,1)]

        self.add(v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],material)

    def rings(self, center, levels, material, sides=24, flutes=0):

        x,y,z=center

        v=[]

        for height, radius in levels:

            for i in range(sides):

                a=math.tau*i/sides

                r=radius*(1-.065*(.5+.5*math.cos(flutes*a))) if flutes else radius

                v.append((x+r*math.cos(a),y+r*math.sin(a),z+height))

        f=[tuple(reversed(range(sides)))]

        for j in range(len(levels)-1):

            for i in range(sides):

                a=j*sides+i; b=j*sides+(i+1)%sides

                f.append((a,b,b+sides,a+sides))

        f.append(tuple(range((len(levels)-1)*sides,len(levels)*sides)))

        self.add(v,f,material)

    def ellipsoid(self, center, scale, material, seg=12, rows=8):

        x,y,z=center; a,b,c=scale

        v=[]

        for j in range(rows+1):

            t=math.pi*(.001+(1-.002)*j/rows)

            for i in range(seg):

                p=math.tau*i/seg

                v.append((x+a*math.sin(t)*math.cos(p),y+b*math.sin(t)*math.sin(p),z+c*math.cos(t)))

        f=[]

        for j in range(rows):

            for i in range(seg):

                k=j*seg+i; q=j*seg+(i+1)%seg

                f.append((k,k+seg,q+seg,q))

        self.add(v,f,material)

    def roof(self, x,y,z,w,d,h,material):

        v=[(x-w/2,y-d/2,z),(x+w/2,y-d/2,z),(x+w/2,y+d/2,z),(x-w/2,y+d/2,z),

           (x-w/2,y,z+h),(x+w/2,y,z+h)]

        self.add(v,[(0,1,5,4),(4,5,2,3),(0,4,3),(1,2,5),(0,3,2,1)],material)

    def object(self, name, coll, bevel=0):

        if not self.v: return None

        data=bpy.data.meshes.new(name)

        data.from_pydata(self.v,[],self.f)

        data.update()

        for m in self.mats: data.materials.append(m)

        for p,idx in zip(data.polygons,self.mi): p.material_index=idx

        obj=bpy.data.objects.new(name,data); coll.objects.link(obj)

        if bevel:

            mod=obj.modifiers.new("Dressed stone edges","BEVEL")

            mod.width=bevel; mod.segments=2

            mod=obj.modifiers.new("Architectural normals","WEIGHTED_NORMAL")

        return obj



def column(b,x,y,z,h=10,r=.72,detail=True):

    b.box((x,y,z+.18),(r*2.7,r*2.7,.36),trim)

    b.rings((x,y,z),[(.36,r*1.25),(.52,r*1.25),(.7,r),(h-.95,r*.81),(h-.72,r)],marble,40 if detail else 12,20 if detail else 0)

    b.rings((x,y,z),[(h-.73,r),(h-.5,r*1.2),(h-.25,r*1.35)],trim,20)

    b.box((x,y,z+h-.12),(r*2.9,r*2.9,.25),marble)

    if detail:

        for i in range(8):

            a=math.tau*i/8

            b.ellipsoid((x+math.cos(a)*r,y+math.sin(a)*r,z+h-.53),(r*.26,r*.26,.48),trim,8,5)



def temple(name,x,y,w,d,h):

    b=Mesh()

    for i in range(4):

        b.box((x,y,.22+i*.38),(w+4-i*.7,d+4-i*.7,.44),marble if i%2 else trim)

    z=1.55

    b.box((x,y,z+h*.43),(w*.64,d*.64,h*.86),plaster)

    b.box((x,y-d*.325,z+h*.37),(w*.18,.16,h*.72),dark)

    b.box((x,y-d*.33,z+h*.37),(w*.12,.2,h*.67),gold)

    for side in (-1,1):

        for i in range(6):

            column(b,x-w/2+i*w/5,y+side*d/2,z,h,.62)

        for i in range(1,5):

            column(b,x+side*w/2,y-d/2+i*d/5,z,h,.62)

    b.box((x,y,z+h+.24),(w+2.3,d+2.3,.48),marble)

    b.box((x,y,z+h+.59),(w+2.7,d+2.7,.22),gold)

    b.roof(x,y,z+h+.7,w+3,d+3,h*.35,roof)

    b.object(name,monuments,.08)



# Ground and the paved ceremonial axis.

b=Mesh()

b.box((0,0,-2),(1500,1500,3),soil)

b.box((0,0,-.38),(425,390,.6),soil)

b.box((0,-20,.01),(55,345,.12),avenue)

for x in (-155,-115,-75,75,115,155):

    b.box((x,0,-.035),(4,355,.08),avenue)

for y in range(-161,172,38):

    b.box((0,y,-.025),(400,4,.09),avenue)

for x in (-27,27):

    b.box((x,-20,.095),(.30,345,.08),trim)

b.box((0,0,.10),(62,62,.17),marble)

for i in range(-15,16):

    b.box((i*2,0,.195),(.035,61,.014),trim)

    b.box((0,i*2,.196),(61,.035,.014),trim)

for x in (-29,29):

    b.box((x,0,.22),(.30,60,.04),gold)

for y in (-29,29):

    b.box((0,y,.22),(60,.30,.04),gold)

b.object("Marble square and processional avenue",land,.035)



temple("Temple of the Dawn", -52, 57, 27, 31, 10)

temple("Temple of the Horizon", 52, 62, 25, 30, 10)

temple("Academy of the Olive", -110, 24, 29, 23, 8)



# Palace with a deep central entrance, flanking wings and a stepped forecourt.

b=Mesh()

for i in range(6):

    b.box((0,130,.22+i*.35),(92-i*.9,43-i*.9,.44),marble if i%2 else trim)

b.box((0,146,12),(79,3,20),plaster)

b.box((0,138,20),(79,17,4),plaster)

for side in (-1,1):

    b.box((side*23,138,11),(32,17,18),plaster)

    b.box((side*30,129,11),(17,20,18),marble)

    b.roof(side*30,129,20,19,22,4,roof)

for x in range(-18,19,6):

    column(b,x,119,2.05,17,.95)

b.box((0,119,19.7),(43,5,1.1),marble)

b.box((0,119,20.4),(44,5.3,.3),gold)

b.roof(0,119,20.6,45,7,5.8,marble)

b.object("Royal Palace Р Р†Р вЂљРЎС› portico and wings",monuments,.10)



# Library with a sheltered colonnade and tiled roof.

b=Mesh()

b.box((-105,-26,.4),(35,24,.8),trim)

b.box((-105,-23,6),(32,17,11),plaster)

for x in range(-120,-89,4):

    column(b,x,-37,.8,10,.66)

b.box((-105,-34,11.2),(36,9,.8),marble)

b.roof(-105,-26,11.6,36,25,4.8,roof)

for x in range(-118,-91,4):

    b.box((x,-31.6,6),(1.4,.2,3.8),blue)

b.object("Great Library",monuments,.08)



# Elliptical amphitheater with concentric stepped seating and radial aisles.

b=Mesh()

cx,cy=112,0

for row in range(13):

    rx,ry=13+row*1.55,10+row*1.35

    z=.28+row*.62

    for i in range(96):

        if i%12==0: continue

        a=math.tau*i/96; q=math.tau*(i+1)/96

        v=[(cx+(rx+dr)*math.cos(t),cy+(ry+dr)*math.sin(t),zz)

           for zz in (z-.58,z) for dr,t in ((0,a),(1.7,a),(1.7,q),(0,q))]

        b.add(v,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],marble if row%3 else trim)

b.rings((cx,cy,0),[(0,10),(.12,10)],paving,64)

b.object("Amphitheater Р Р†Р вЂљРЎС› 13 tiers",monuments,.045)



# Defensive walls and gate towers with battlements.

b=Mesh()

for x in (-210,210):

    b.box((x,0,3.2),(3,388,6.4),trim)

    for y in range(-190,191,5): b.box((x,y,6.9),(3,2.5,1.1),marble)

for y in (-192,192):

    for side in (-1,1):

        b.box((side*110,y,3.2),(200,3,6.4),trim)

    for x in range(-205,206,5):

        if abs(x)>13: b.box((x,y,6.9),(2.5,3,1.1),marble)

for x in (-15,15):

    b.box((x,-192,6),(8,8,12),marble)

    b.box((x,-192,12),(9,9,1),trim)

    for dx in (-3,0,3):

        for dy in (-3,3): b.box((x+dx,-192+dy,13),(1.5,1.5,1.5),marble)

b.box((0,-192,11),(25,4,2),marble)

b.box((0,-194.1,11.8),(26,.3,.35),gold)

b.object("City walls and ceremonial gate",monuments,.1)



# Shared courtyard houses. Street-facing faР вЂњР’В§ades, balconies, tile roofs and

# interior courts vary across three modules, then repeat on a street grid.

house_meshes=[]

for variant in range(3):

    b=Mesh()

    w,d=10+variant,9+variant*.5

    b.box((0,0,.14),(w+1,d+1,.28),trim)

    b.box((0,d*.30,2.6),(w,d*.35,5),plaster)

    b.roof(0,d*.30,5.1,w+.7,d*.40,1.65,roof)

    for side in (-1,1):

        b.box((side*w*.40,-d*.10,1.65),(w*.2,d*.70,3.2),plaster)

        b.roof(side*w*.40,-d*.1,3.3,w*.24,d*.74,1,roof)

    b.box((0,-d*.42,1.25),(w*.6,.35,2.5),trim)

    b.box((0,-d*.44,1.1),(1.2,.42,2.15),dark)

    for xx in (-w*.3,0,w*.3):

        b.box((xx,d*.12,3.8),(1,.12,1.5),blue)

        b.box((xx,d*.10,4.58),(1.3,.3,.18),trim)

    # Portico beams, roof ridge and inset door surrounds catch grazing sunlight.

    b.box((0,d*.30,5.12),(w+.8,.18,.18),trim)

    for xx in (-w*.3,0,w*.3):

        b.box((xx,d*.11,3.05),(1.3,.24,.18),trim)

        for dx in (-.57,.57):

            b.box((xx+dx,d*.11,3.8),(.12,.24,1.5),trim)

    for xx in (-w*.28,w*.28):

        b.box((xx,-d*.42,2.56),(w*.25,.5,.18),marble)

    obj=b.object("Courtyard house "+str(variant+1),assets)

    house_meshes.append(obj.data)



for ix in range(-9,10):

    for iy in range(-8,9):

        x,y=ix*20,iy*19

        if abs(x)<36 or abs(y-65)<28 and abs(x)<80: continue

        if -135<x<-80 and -52<y<46: continue

        if 76<x<150 and -40<y<40: continue

        if -135<x<-85 and 0<y<48: continue

        if abs(x)>190 or abs(y)>170: continue

        if min(abs(x-r) for r in (-155,-115,-75,75,115,155))<8: continue

        obj=bpy.data.objects.new("Courtyard residence",random.choice(house_meshes))

        urban.objects.link(obj)

        obj.location=(x+random.uniform(-.8,.8),y+random.uniform(-.8,.8),-.05)

        obj.rotation_euler[2]=(math.pi if iy%2 else 0)+random.uniform(-.035,.035)



# A low circular inlay leaves the mounted Alexander visible at street level.

b=Mesh()

b.rings((0,-4,0),[(.015,7.5),(.045,7.5)],trim,96)

b.rings((0,-4,0),[(.045,7.15),(.065,7.15)],paving,96)

b.object("Central court  -  limestone inlay",monuments)

bay=mat("Horse  -  dark bay coat",(.19,.060,.025),rough=.45,texture=7,variation=.20)

mane=mat("Horse  -  dark mane and hooves",(.032,.018,.012),rough=.53,texture=9)

hide=mat("Saddle  -  worn leather",(.10,.036,.016),rough=.63,texture=8)

skin=mat("Alexander  -  warm skin",(.54,.28,.15),rough=.55,texture=12,variation=.08)

cloak=mat("Alexander  -  crimson wool",(.32,.021,.025),rough=.82,texture=18)

bronze=mat("Alexander  -  bronze cuirass",(.37,.20,.065),metallic=.72,rough=.32,texture=10)

steel=mat("Sword  -  polished steel",(.64,.69,.74),metallic=.88,rough=.21,texture=16)

b=Mesh()
make_rider(b,sculpture,(skin,mane,cloak,bronze,gold,hide,steel))
costume=b.object("Alexander - cloak, armour and sword",sculpture)
for polygon in costume.data.polygons: polygon.use_smooth=True
import_horse(sculpture,bay,dark)



# Smaller sculptural monuments line the square.

b=Mesh()

for x,y in [(-25,-18),(25,-18),(-25,18),(25,18)]:

    b.box((x,y,.55),(3.4,3.4,1),trim)

    b.box((x,y,1.8),(2.5,2.5,1.6),marble)

    b.rings((x,y,0),[(2.6,1.0),(4.4,.75),(5.3,.95)],marble,18)

    b.ellipsoid((x,y,5.9),(.57,.55,.75),marble,16,10)

b.object("Square Р Р†Р вЂљРЎС› philosopher monuments",sculpture,.04)



# Reflecting pools and fountains, with bordered basins.

b=Mesh()

for x in (-39,39):

    b.box((x,-44,.25),(13,27,.5),marble)

    b.box((x,-44,.53),(11.8,25.8,.08),water)

    b.rings((x,-44,0),[(.55,1.8),(.8,1.8),(1.0,.9),(2.8,.55),(3.1,1.7),(3.4,1.8)],marble,32)

    b.rings((x,-44,0),[(3.43,1.5),(3.48,1.5)],water,32)

b.object("Reflecting pools and fountains",gardens,.08)



tree=Mesh()

tree.rings((0,0,0),[(0,.19),(1,.15),(3,.08)],bark,10)

tree.ellipsoid((0,0,3.2),(1.5,1.35,1.7),leaf,14,10)

for i in range(5):

    a=math.tau*i/5

    tree.ellipsoid((math.cos(a)*.9,math.sin(a)*.9,3.1+random.random()),(.9,.9,1.1),leaf,10,7)

tree_mesh=tree.object("Olive tree module",assets).data

for x in (-65,-55,-45,45,55,65):

    for y in range(-100,-54,8):

        obj=bpy.data.objects.new("Olive grove",tree_mesh); gardens.objects.link(obj)

        obj.location=(x+random.uniform(-1,1),y,0)

        s=random.uniform(.8,1.35); obj.scale=(s,s,s)

        obj.rotation_euler[2]=random.random()*math.tau



# Cypress avenues and planted courtyards break up the stone street grid.

b=Mesh()

b.rings((0,0,0),[(0,.18),(2,.13),(4,.08)],bark,10)

b.ellipsoid((0,0,4.0),(.85,.85,3.0),cypress,16,12)

tree_cypress=b.object("Cypress module",assets).data

for x in (-30,30,-73,73):

    for y in range(-165,110,9):

        if -32<y<32: continue

        obj=bpy.data.objects.new("Cypress avenue",tree_cypress); gardens.objects.link(obj)

        obj.location=(x,y,0)

        s=random.uniform(.82,1.18); obj.scale=(s,s,s)



# Mountain ridges with irregular, layered silhouettes around the city.

for layer in range(3):

    b=Mesh(); verts=[]; faces=[]

    for j in range(13):

        for i in range(241):

            a=math.tau*i/240

            radius=360+layer*95+j*5

            x,y=radius*math.cos(a),radius*math.sin(a)

            n=noise.fractal(Vector((x*.012,y*.012,layer+1)),1,2,4)

            z=-5+math.sin(math.pi*j/12)*(30+layer*14+n*23+12*math.sin(a*7+layer))

            verts.append((x,y,z))

            if j and i:

                k=j*241+i; faces.append((k-242,k-241,k,k-1))

    b.add(verts,faces,mount)

    obj=b.object("Mountain range "+str(layer+1),land)

    for p in obj.data.polygons: p.use_smooth=True



add_street(Mesh,urban,gardens,(marble,trim,plaster,roof,dark,blue,gold,bark,leaf))
sky_world(scene)
sun_data=bpy.data.lights.new("Golden sunrise","SUN")

sun_data.energy=2.6; sun_data.color=(1,.78,.47); sun_data.angle=.08

sun=bpy.data.objects.new("Golden sunrise",sun_data); stage.objects.link(sun)

sun.rotation_euler=Vector((-.45,-.85,-.35)).to_track_quat("-Z","Y").to_euler()

camera_data=bpy.data.cameras.new("Cinematic camera")

camera=bpy.data.objects.new("Cinematic camera",camera_data)

stage.objects.link(camera); scene.camera=camera

animate_city(scene,camera,stage,gold,marble)

scene.frame_set(1)

scene.render.image_settings.media_type = "IMAGE"
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = "//../../artifacts/fearless-city/renders/city-"

bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0

bpy.ops.wm.save_as_mainfile(filepath=str(OUT/"FearlessU_City.blend"),compress=True)

if os.environ.get("CITY_PREVIEW"):

    scene.render.resolution_percentage=35

    scene.eevee.taa_render_samples=12
    scene.render.image_settings.file_format="PNG"

    for frame in (180,480,1000,1450,1650):

        scene.frame_set(frame)

        scene.render.filepath=str(OUT / ("shot-%04d.png" % frame))

        bpy.ops.render.render(write_still=True)
