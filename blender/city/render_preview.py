"""Render selected cinematic frames from the saved, editable city scene."""
import os
from pathlib import Path
import bpy

out=Path(os.environ.get("CITY_PREVIEW_DIR", Path.cwd() / "artifacts" / "fearless-city" / "preview"))
out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.render.image_settings.media_type="IMAGE"
scene.render.image_settings.file_format="PNG"
scene.render.resolution_percentage=int(os.environ.get("CITY_PREVIEW_PERCENT","35"))
scene.eevee.taa_render_samples=12
for frame in map(int,os.environ.get("CITY_PREVIEW_FRAMES","180,960,1950,2850,3300").split(",")):
    scene.frame_set(frame)
    scene.render.filepath=str(out / ("shot-%04d.png" % frame))
    bpy.ops.render.render(write_still=True)
