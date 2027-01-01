"""Packed CC0 textures, sky and horse for the cinematic scene."""
from pathlib import Path
import math
import bpy
from mathutils import Vector

ASSETS = Path(__file__).resolve().parent / "assets"


def texture_material(material, name, scale, tint=(1,1,1), strength=.25):
    """World-space box projection keeps the shared architecture seamless."""
    nodes, links = material.node_tree.nodes, material.node_tree.links
    shader = nodes.get("Principled BSDF")
    position = nodes.new("ShaderNodeNewGeometry")
    mapping = nodes.new("ShaderNodeVectorMath")
    mapping.operation = "SCALE"
    mapping.inputs["Scale"].default_value = scale
    links.new(position.outputs["Position"], mapping.inputs[0])
    maps = {}
    for channel in ("Diffuse", "nor_gl", "Rough"):
        image = bpy.data.images.load(str(ASSETS / (name + "_" + channel + ".jpg")), check_existing=True)
        if channel != "Diffuse":
            image.colorspace_settings.name = "Non-Color"
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = image
        tex.projection = "BOX"
        tex.projection_blend = .22
        links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        maps[channel] = tex
    color = nodes.new("ShaderNodeMixRGB")
    color.blend_type = "MULTIPLY"
    color.inputs[0].default_value = 1
    color.inputs[2].default_value = (*tint, 1)
    links.new(maps["Diffuse"].outputs["Color"], color.inputs[1])
    links.new(color.outputs[0], shader.inputs["Base Color"])
    links.new(maps["Rough"].outputs["Color"], shader.inputs["Roughness"])
    normal = nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = strength
    links.new(maps["nor_gl"].outputs["Color"], normal.inputs["Color"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = .065 / max(scale, .1)
    links.new(maps["Diffuse"].outputs["Color"], bump.inputs["Height"])
    links.new(normal.outputs["Normal"], bump.inputs["Normal"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])


def sky_world(scene):
    world = bpy.data.worlds.new("Qwantani sunrise • HDR lighting")
    scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value[2] = math.radians(115)
    links.new(coord.outputs["Normal"], mapping.inputs["Vector"])
    env = nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(ASSETS / "qwantani_sunrise_puresky.exr"), check_existing=True)
    links.new(mapping.outputs["Vector"], env.inputs["Vector"])
    background = nodes.get("Background")
    links.new(env.outputs["Color"], background.inputs["Color"])
    background.inputs["Strength"].default_value = .42
    world.mist_settings.start = 65
    world.mist_settings.depth = 650
    world.mist_settings.falloff = "QUADRATIC"
    scene.view_layers[0].use_pass_mist = True


def import_horse(collection, coat, base_material):
    """Import the CC0 bay horse, facing the rider's forward direction (-Y)."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / "galloping-horse.glb"), import_pack_images=True)
    imported = set(bpy.data.objects) - before
    meshes = [obj for obj in imported if obj.type == "MESH"]
    if len(meshes) != 1:
        raise RuntimeError("Expected one horse mesh")
    horse = meshes[0]
    for obj in imported:
        for coll in list(obj.users_collection):
            coll.objects.unlink(obj)
        collection.objects.link(obj)
    horse.name = "Bucephalus • bay horse"
    for face in horse.data.polygons:
        face.use_smooth = True
    horse.scale = (1.25,1.25,1.25)
    horse.location = (0,0,.87)
    return horse
