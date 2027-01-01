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

The website-ready 1080p60 version uses sampled full-resolution Blender renders with optical-flow interpolation between them. For the highest fidelity without synthesized in-between frames, render all 3,600 frames using the full-resolution settings above.

## High-resolution web export

For a sharper 1080p60 web version without rendering every timeline frame, render full-resolution frames at 16 Eevee samples every 15 frames, then interpolate the in-between motion. Run from the repository root in PowerShell:

```powershell
$env:CITY_MOTION_DIR = "artifacts/fearless-city/full-resolution"
$env:CITY_MOTION_PERCENT = "100"
$env:CITY_MOTION_SAMPLES = "16"
$env:CITY_MOTION_STEP = "15"
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b blender/city/FearlessU_City.blend --python blender/city/render_motion_preview.py
py -3 blender/city/encode_motion_preview.py artifacts/fearless-city/full-resolution artifacts/fearless-city/FearlessU_1080p60.mp4 --step 15 --preset slow --crf 19
```
