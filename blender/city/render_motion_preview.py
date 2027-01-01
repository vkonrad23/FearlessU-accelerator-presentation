"""Render sampled frames for a lightweight motion preview of the full timeline."""
import os
from pathlib import Path
import bpy

scene = bpy.context.scene
out = Path(os.environ.get("CITY_MOTION_DIR", Path.cwd() / "artifacts/fearless-city/motion"))
out.mkdir(parents=True, exist_ok=True)
scene.render.image_settings.media_type = "IMAGE"
scene.render.image_settings.file_format = "PNG"
scene.render.resolution_percentage = int(os.environ.get("CITY_MOTION_PERCENT", "50"))
scene.eevee.taa_render_samples = int(os.environ.get("CITY_MOTION_SAMPLES", "12"))
step = int(os.environ.get("CITY_MOTION_STEP", "15"))
if step < 1:
    raise ValueError("CITY_MOTION_STEP must be positive")
for index, frame in enumerate(range(1, scene.frame_end + 1, step)):
    if frame < int(os.environ.get("CITY_MOTION_START", "1")):
        continue
    destination = out / ("frame-%04d.png" % index)
    if destination.exists():
        continue
    scene.frame_set(frame)
    scene.render.filepath = str(destination)
    bpy.ops.render.render(write_still=True)
