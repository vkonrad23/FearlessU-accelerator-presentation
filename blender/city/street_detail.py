"""Human-scale arcades and street furniture along the processional avenue."""
import math
import random
import bpy


def add_street(Mesh, urban, gardens, materials):
    marble, trim, plaster, roof, dark, blue, gold, bark, leaf = materials
    rng = random.Random(145)
    linen = bpy.data.materials.new("Woven ochre linen")
    linen.diffuse_color = (.48,.25,.10,1)
    linen.use_nodes = True
    linen.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = linen.diffuse_color
    linen.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = .9

    def arch(b, cx, y, spring, radius, width, depth):
        # An extruded stone arch with a recessed inner edge.
        for i in range(15):
            a = math.pi*i/15 + .006
            q = math.pi*(i+1)/15 - .006
            verts = [(cx+r*math.cos(t), yy, spring+r*math.sin(t))
                     for yy in (y-depth/2,y+depth/2)
                     for r,t in ((radius,a),(radius+width,a),(radius+width,q),(radius,q))]
            b.add(verts,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),
                         (2,6,7,3),(3,7,4,0)],marble if i==7 else trim)

    modules=[]
    for variant in range(3):
        b=Mesh()
        b.box((0,0,.13),(11.8,8.2,.26),trim)
        b.box((0,.8,2.1),(11.2,4.2,4),plaster)
        b.box((0,0,5.4),(11.5,6.7,2.7),plaster)
        b.box((0,0,4.05),(11.9,7.7,.3),marble)
        b.box((0,0,6.83),(12,7.3,.26),trim)
        b.roof(0,0,7,12.3,7.8,1.55,roof)
        for x in (-5.25,-1.75,1.75,5.25):
            b.box((x,-3.35,.40),(.75,.75,.30),marble)
            b.rings((x,-3.35,0),[(.55,.27),(.72,.23),(2.42,.19),(2.55,.29)],marble,20)
            b.box((x,-3.35,2.57),(.67,.67,.18),trim)
        for x in (-3.5,0,3.5):
            arch(b,x,-3.35,2.57,1.42,.22,.55)
            b.box((x,-1.35,1.55),(1.28,.16,2.55),dark)
            for dx in (-.73,.73):
                b.box((x+dx,-1.48,1.58),(.16,.26,2.7),trim)
            b.box((x,-1.49,2.95),(1.65,.27,.19),marble)
            b.box((x,-3.39,5.52),(1.25,.15,1.62),blue)
            for dx in (-.73,.73):
                b.box((x+dx,-3.49,5.5),(.17,.23,1.9),trim)
            for z in (4.59,6.41):
                b.box((x,-3.48,z),(1.65,.25,.17),marble)
            if variant != 1:
                b.box((x,-3.75,4.48),(1.9,.7,.16),trim)
                b.box((x,-3.64,5.5),(.065,.1,1.65),gold)
        if variant == 1:
            # A sloping textile shade inside the colonnade.
            b.add([(-1.3,-1.5,3.5),(1.3,-1.5,3.5),(1.3,-3.05,3.05),(-1.3,-3.05,3.05)],
                  [(0,1,2,3)],linen)
        obj=b.object("Arcade module "+str(variant+1),urban,.035)
        modules.append(obj.data)
        bpy.data.objects.remove(obj,do_unlink=True)

    for side in (-1,1):
        b=Mesh()
        b.box((side*15.9,-127,.12),(13,111,.24),trim)
        b.box((side*9.45,-127,.22),(.30,111,.26),marble)
        b.object("Avenue • raised limestone sidewalk",urban,.04)
        for index, y in enumerate(range(-174,-77,12)):
            obj=bpy.data.objects.new("Shaded street arcade",modules[(index+(side==1))%3])
            urban.objects.link(obj)
            obj.location=(side*17,y,.24)
            obj.rotation_euler[2]=-side*math.pi/2
        b=Mesh()
        for y in range(-172,-72,12):
            x=side*10.6
            b.rings((x,y,0),[(.25,.38),(.45,.36),(.6,.17),(3.2,.10),(3.38,.23)],gold,16)
            b.ellipsoid((x,y,3.65),(.26,.26,.38),marble,16,10)
            b.rings((x,y,0),[(3.98,.31),(4.06,.09)],gold,16)
        b.object("Bronze avenue lanterns",gardens,.015)
        b=Mesh()
        for y in range(-166,-74,24):
            x=side*11.3
            b.rings((x,y,0),[(.24,.48),(.4,.49),(1.0,.73),(1.10,.76)],trim,24)
            b.rings((x,y,0),[(1.08,.64),(1.10,.64)],bark,24)
            b.rings((x,y,0),[(1.1,.14),(2.25,.10),(2.9,.07)],bark,12)
            for i in range(7):
                a=math.tau*i/7
                b.ellipsoid((x+.48*math.cos(a),y+.48*math.sin(a),2.95+rng.random()*.3),
                            (.59,.59,.75),leaf,14,9)
        b.object("Planted limestone vessels",gardens,.02)
