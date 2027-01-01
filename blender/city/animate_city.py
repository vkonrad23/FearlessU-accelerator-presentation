"""Continuous street-to-rider camera move and a final title reveal."""
import math

import bpy
from mathutils import Vector


def smooth_keys(owner):
    """Clamp Bézier handles to keep camera and focus curves from overshooting."""
    animation = owner.animation_data
    if not animation or not animation.action:
        return
    action = animation.action
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for key in curve.keyframe_points:
                        key.interpolation = "BEZIER"
                        key.handle_left_type = "AUTO_CLAMPED"
                        key.handle_right_type = "AUTO_CLAMPED"


def animate_city(scene, camera, stage, gold, marble):
    camera.name = "01 • Street to Alexander"
    camera.data.clip_end = 2200
    camera.data.dof.use_dof = True
    camera.data.dof.aperture_fstop = 5.6
    target = bpy.data.objects.new("Focus • street to rider", None)
    stage.objects.link(target)
    target.empty_display_type = "SPHERE"
    target.empty_display_size = .3
    camera.data.dof.focus_object = target
    track = camera.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    # One unbroken dolly move. The camera arcs around the horse's head for
    # the final three-quarter view, keeping the entire rider and sword in frame.
    route = [
        (1,    (-6,-181,3.5), (0,-108,4.5), 31),
        (540,  (-3,-143,3.7), (0,-73,5.0),   32),
        (1080, (2,-102,4.0),  (0,-38,6.0),   34),
        (1620, (9,-65,4.4),   (0,-14,3.2),   36),
        (2100, (15,-35,3.8),  (0,0,1.8),     39),
        (2520, (14,-15,3.4),  (0,0,1.9),      40),
        (2820, (9,-7,3.2),    (0,0,2.0),      41),
        (3120, (6,-5,3.1),    (0,0,2.1),      35),
    ]
    for frame, position, focus, lens in route:
        camera.location = position
        camera.keyframe_insert(data_path="location", frame=frame)
        target.location = focus
        target.keyframe_insert(data_path="location", frame=frame)
        camera.data.lens = lens
        camera.data.keyframe_insert(data_path="lens", frame=frame)
    for owner in (camera, target, camera.data):
        smooth_keys(owner)

    opening = scene.timeline_markers.new("Street approach", frame=1)
    opening.camera = camera
    scene.timeline_markers.new("Alexander reveal", frame=2520)

    # Dedicated title stage, outside the city.
    bpy.ops.object.text_add()
    title = bpy.context.object
    title.name = "FEARLESSU • gold title"
    title.data.body = "FEARLESSU"
    title.data.align_x = "CENTER"
    title.data.size = 3.1
    title.data.extrude = .07
    title.data.bevel_depth = .025
    title.data.materials.append(gold)
    title.location = (0, 0, 500)
    title.rotation_euler = (math.pi/2, 0, 0)
    bpy.ops.object.text_add()
    subtitle = bpy.context.object
    subtitle.name = "FearlessU motto"
    subtitle.data.body = "LIFE BEYOND FEAR. LIFE BEYOND LIMITS."
    subtitle.data.align_x = "CENTER"
    subtitle.data.size = .44
    subtitle.data.materials.append(marble)
    subtitle.location = (0, 0, 498.9)
    subtitle.rotation_euler = (math.pi/2, 0, 0)
    data = bpy.data.cameras.new("Title lens")
    brand = bpy.data.objects.new("02 • Brand reveal", data)
    stage.objects.link(brand)
    data.lens = 38
    for frame, position in [(3121, (0,-33,501)), (3600, (0,-31,501))]:
        brand.location = position
        brand.rotation_euler = (Vector((0,0,500))-Vector(position)).to_track_quat("-Z","Y").to_euler()
        brand.keyframe_insert(data_path="location", frame=frame)
        brand.keyframe_insert(data_path="rotation_euler", frame=frame)
    smooth_keys(brand)
    marker = scene.timeline_markers.new("Brand reveal", frame=3121)
    marker.camera = brand
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,8,500), rotation=(math.pi/2,0,0))
    backdrop = bpy.context.object
    backdrop.name = "Brand stage backdrop"
    material = bpy.data.materials.new("Midnight green")
    material.diffuse_color = (.009,.025,.018,1)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = material.diffuse_color
    shader.inputs["Roughness"].default_value = .8
    backdrop.data.materials.append(material)
    for location, power, color in [((-6,-9,506),2200,(1,.72,.35)), ((5,-5,502),1300,(.55,.75,1))]:
        light = bpy.data.lights.new("Brand softbox", "AREA")
        light.energy, light.size, light.color = power, 7, color
        obj = bpy.data.objects.new("Brand softbox", light)
        stage.objects.link(obj)
        obj.location = location
        obj.rotation_euler = (Vector((0,0,500))-Vector(location)).to_track_quat("-Z","Y").to_euler()

    tree = bpy.data.node_groups.new("Cinematic atmosphere and fade", "CompositorNodeTree")
    tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    scene.compositing_node_group = tree
    nodes, links = tree.nodes, tree.links
    layers = nodes.new("CompositorNodeRLayers")
    amount = nodes.new("ShaderNodeMath")
    amount.operation = "MULTIPLY"
    amount.inputs[1].default_value = .13
    links.new(layers.outputs["Mist"], amount.inputs[0])
    haze = nodes.new("ShaderNodeMixRGB")
    haze.blend_type = "MIX"
    haze.inputs[2].default_value = (.62,.47,.29,1)
    links.new(amount.outputs[0], haze.inputs[0])
    links.new(layers.outputs["Image"], haze.inputs[1])
    glare = nodes.new("CompositorNodeGlare")
    glare.inputs["Threshold"].default_value = 2
    links.new(haze.outputs[0], glare.inputs["Image"])
    exposure = nodes.new("CompositorNodeExposure")
    links.new(glare.outputs["Image"], exposure.inputs["Image"])
    for frame, value in [(1,-10),(48,0),(3080,0),(3120,-10),(3121,-10),(3170,0),(3520,0),(3600,-10)]:
        exposure.inputs["Exposure"].default_value = value
        exposure.inputs["Exposure"].keyframe_insert(data_path="default_value", frame=frame)
    smooth_keys(tree)
    output = nodes.new("NodeGroupOutput")
    links.new(exposure.outputs["Image"], output.inputs["Image"])
    scene.camera = camera
