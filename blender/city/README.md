# FearlessU cinematic

Open `FearlessU_City.blend` in Blender 5.1. The scene is set to 1920 × 1080, 60 fps, frames 1–3600 (60 seconds). The street-to-Alexander move uses one tracked camera through frame 3120. The title reveal follows at frame 3121.

The scene is editable. The camera, focus target, lighting, city collections, mounted figure and title stage are separate objects. The horse and rider are posed models. The camera provides the motion through the city.

## Render the full resolution sequence

From the repository root in PowerShell, adjust the Blender path if needed.

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b blender/city/FearlessU_City.blend -o "//../../artifacts/fearless-city/renders/city-" -a
```

This renders 3,600 PNG frames. Encode them with FFmpeg after rendering.

```powershell
ffmpeg -framerate 60 -i artifacts/fearless-city/renders/city-%04d.png -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart artifacts/fearless-city/FearlessU_1080p60.mp4
```

## Rebuild

```powershell
py -3 blender/city/fetch_assets.py
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python-exit-code 1 --python blender/city/generate_city.py
```

The saved scene packs its textures. Rebuilding requires the files in `assets`. See `ASSET_CREDITS.md` for sources.

## Motion preview

The playable preview is an upscaled, optically interpolated 1080p60 review copy. It uses sampled 40% resolution Blender renders. For final image quality, render all 3,600 frames using the full-resolution settings above.
