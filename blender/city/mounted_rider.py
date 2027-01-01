"""Pose a CC0 MakeHuman figure and build Alexander's costume and sword."""
import math
import random
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector
from equestrian import tube


def make_rider(batch, collection, materials):
    skin, hair, cloth, bronze, gold, leather, steel = materials
    before = set(bpy.data.objects)
    source = Path(__file__).resolve().parent / "assets/man.glb"
    bpy.ops.import_scene.gltf(filepath=str(source), import_pack_images=True)
    imported = set(bpy.data.objects) - before
    rig = next(o for o in imported if o.type == "ARMATURE")
    body = next(o for o in imported if o.type == "MESH" and len(o.data.vertices) > 1000)
    for obj in imported:
        for coll in list(obj.users_collection):
            coll.objects.unlink(obj)
        collection.objects.link(obj)
        if obj.type == "MESH" and obj != body:
            # glTF armature bone display geometry must never appear in the render.
            obj.hide_render = True
            obj.hide_set(True)
    rig.animation_data_clear()
    for bone in rig.pose.bones:
        bone.matrix_basis.identity()
    bpy.context.view_layer.update()

    def aim(name, direction):
        bone = rig.pose.bones[name]
        rotation = (bone.tail-bone.head).normalized().rotation_difference(Vector(direction).normalized())
        matrix = rotation.to_matrix().to_4x4() @ bone.matrix
        matrix.translation = bone.head
        bone.matrix = matrix
        bpy.context.view_layer.update()

    # The hips stay centered over the saddle. The knees turn out around the barrel.
    for side, sign in (("l", 1), ("r", -1)):
        aim("thigh_"+side, (sign*.55,-.65,-.45))
        aim("calf_"+side, (sign*.03,.13,-1))
        aim("foot_"+side, (sign*.02,-1,-.2))
    aim("upperarm_r", (-.25,-.55,-.6))
    aim("lowerarm_r", (.05,-1,.18))
    aim("upperarm_l", (.55,-.20,.55))
    aim("lowerarm_l", (-.08,-.35,1))
    # Preserve the imported MakeHuman skin texture on the face and hands.
    # The imported GLB carries a UV-mapped diffuse texture; clearing this slot
    # made the rider's face render as a flat procedural color.
    skin_surface = body.data.materials[0].copy() if body.data.materials else skin
    skin_surface.name = "Alexander • textured skin"
    if skin_surface.use_nodes:
        shader = next((node for node in skin_surface.node_tree.nodes if node.type == "BSDF_PRINCIPLED"), None)
        if shader:
            shader.inputs["Roughness"].default_value = .58
    body.data.materials.clear()
    for material in (skin_surface, bronze, cloth, leather):
        body.data.materials.append(material)
    groups = {g.index:g.name for g in body.vertex_groups}
    def material_region(vertex):
        weights = [0.0]*4
        for group in vertex.groups:
            name = groups.get(group.group, "")
            if name.startswith(("spine_01", "spine_02", "spine_03", "clavicle")):
                region = 1
            elif name.startswith(("pelvis", "thigh")):
                region = 2
            elif name.startswith(("calf", "foot", "ball")):
                region = 3
            else:
                region = 0
            weights[region] += group.weight
        return max(range(4), key=weights.__getitem__)
    regions = [material_region(v) for v in body.data.vertices]
    for face in body.data.polygons:
        votes = [0]*4
        for i in face.vertices:
            votes[regions[i]] += 1
        face.material_index = max(range(4), key=votes.__getitem__)
        face.use_smooth = True

    root = bpy.data.objects.new("Alexander • mounted pose", None)
    collection.objects.link(root)
    for obj in imported:
        if obj.parent not in imported:
            obj.parent = root
    root.location = (0,.22,.32)
    root.scale = (.9,.9,.9)
    bpy.context.view_layer.update()
    def world(co):
        return root.matrix_world @ Vector(co)
    def oval(co, size, mat):
        batch.ellipsoid(world(co), tuple(v*.9 for v in size), mat, 16, 10)
    def form(points, radii, mat, sides=16):
        tube(batch, [world(p) for p in points],
             [tuple(.9*v for v in r) if isinstance(r,tuple) else .9*r for r in radii],mat,sides)

    # Curled hair and laurel follow the head in the rest pose.
    rng = random.Random(47)
    oval((0,-.042,1.925),(.112,.118,.065),hair)
    oval((0,.031,1.88),(.098,.075,.10),hair)
    for row in range(4):
        for i in range(24):
            a=math.tau*(i+row*.47)/24
            if math.sin(a)<-.45 and row<2: continue
            r=.098-row*.012
            oval((r*math.cos(a),-.037+r*math.sin(a),1.88+row*.021+rng.uniform(-.007,.007)),
                 (.022,.024,.029),hair)
    for i in range(26):
        a=math.tau*i/26
        oval((.104*math.cos(a),-.037+.103*math.sin(a),1.882),
             (.013,.021,.013),gold)

    # Bronze breastplate, shoulder guards and a woven crimson mantle.
    for s in (-1,1):
        oval((s*.15,-.02,1.58),(.075,.10,.075),bronze)
    # Continuous armour and leather surfaces avoid jagged per-face boundaries.
    form([(0,.015,1.17),(0,.008,1.38),(0,.012,1.58)],
         [(.17,.20),(.20,.25),(.17,.26)],bronze,32)
    form([(0,.015,1.15),(0,.015,1.19)],[(.135,.175),(.135,.175)],gold,32)
    form([(0,.015,.94),(0,.015,1.16)],[(.20,.24),(.13,.17)],cloth,32)
    for side in ("l","r"):
        calf = rig.pose.bones["calf_"+side]
        a = rig.matrix_world @ calf.head
        b = rig.matrix_world @ calf.tail
        tube(batch, [a.lerp(b,.16),a.lerp(b,.50),a.lerp(b,.92)],
             [.095,.082,.060],leather,20)
    form([(-.16,-.12,1.57),(0,-.15,1.49),(.16,-.12,1.57)],[.012,.012,.012],gold)
    for s in (-1,1):
        for i in range(5):
            x=s*(.025+i*.022)
            form([(x,-.145,1.50),(x*.86,-.15,1.40),(x*.77,-.13,1.28)],
                 [.005,.006,.003],gold,8)
    vertices=[]; faces=[]
    for j in range(25):
        t=j/24
        for i in range(41):
            u=i/20-1
            co=(u*(.18+.14*t), .065+.19*t+.023*math.cos(u*23)*t,
                1.60-.78*t+.035*u*u*t)
            vertices.append(tuple(world(co)))
            if i and j:
                k=j*41+i; faces.append((k-42,k-41,k,k-1))
    batch.add(vertices,faces,cloth)

    # The sword is a visual prop aligned with the posed right hand.
    hand = rig.pose.bones["hand_l"]
    grip = rig.matrix_world @ (hand.head.lerp(hand.tail, .65))
    # Root transform is already included in the armature's world matrix.
    direction = Vector((-.10,-.06,1)).normalized()
    cross = Vector((1,0,.1)).normalized()
    tube(batch,[grip-direction*.17,grip+direction*.15],[.035,.035],leather,12)
    guard=grip+direction*.15
    tube(batch,[guard-cross*.20,guard,guard+cross*.20],[.023,.036,.023],gold,12)
    tube(batch,[guard,guard+direction*.12,guard+direction*.67,guard+direction*.76],
         [(.018,.065),(.018,.062),(.009,.033),(.002,.002)],steel,8)
    return root
