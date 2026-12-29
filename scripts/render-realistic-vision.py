"""Animate the supplied photographic artwork while keeping the traveler rigid.

Requires Python, OpenCV, NumPy and ffmpeg. No external assets are downloaded.
"""
import math
import subprocess
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "fearlessu-civilian-cape.webp"
OUTPUT = ROOT / "public" / "media"
image = cv2.imread(str(SOURCE), cv2.IMREAD_COLOR)
if image is None or image.shape[:2] != (1086, 1448):
    raise ValueError("Expected the 1448 × 1086 civilian cape artwork.")

# A restrained cinematic grade cools the shadows toward forest green while
# retaining warm sunlight, natural skin tones and the red fabric.
lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB).astype(np.float32)
luma = lab[..., 0] / 255
shadow = np.clip((.72 - luma) / .72, 0, 1)
lab[..., 1] -= 3.5 * shadow
lab[..., 2] += 1.5 * shadow
image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)

# Work only in the free end of the scarf. The shoulder, head, arms and legs
# remain untouched. A feathered boundary keeps the surrounding sky continuous.
x0, y0, x1, y1 = 525, 225, 704, 377
region = image[y0:y1, x0:x1].copy()
h, w = region.shape[:2]
outline = np.array([
    (543,300), (573,295), (607,282), (635,270), (666,250),
    (698,235), (703,248), (678,269), (654,294), (640,317),
    (629,342), (609,365), (591,370), (578,348), (552,338)
], dtype=np.int32) - np.array([x0, y0], dtype=np.int32)
bounds = np.zeros((h, w), np.uint8)
cv2.fillPoly(bounds, [outline], 255)
blue, green, red = cv2.split(region.astype(np.float32))
pigment = np.minimum(red - green, red - blue)
mask = np.clip((pigment - 5) / 18, 0, 1) * (bounds / 255)
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
mask = cv2.GaussianBlur(mask, (0, 0), .7)
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
world_x, world_y = xx + x0, yy + y0
tail = np.clip((666 - world_x) / 105, 0, 1)
tail = tail * tail * (3 - 2 * tail)
weight = tail
# Reconstruct the sky immediately behind the moving fabric. Use premultiplied
# color when resampling so the edges do not drag pixels from the sky or jacket.
moving = mask * np.clip(tail * 4, 0, 1)
removal = cv2.dilate((moving > .12).astype(np.uint8) * 255,
                     np.ones((3, 3), np.uint8))
background = cv2.inpaint(region, removal, 4, cv2.INPAINT_TELEA).astype(np.float32)
foreground = region.astype(np.float32) * moving[..., None]
# The scarf is anchored on the right. Two traveling waves create unequal
# movement across its free folds, with a seamless six-second loop.
frames, fps = 144, 24
height, width = image.shape[:2]
destination = OUTPUT / "ancient-vision.mp4"
command = [
    "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
    "-f", "rawvideo", "-pixel_format", "bgr24",
    "-video_size", f"{width}x{height}", "-framerate", str(fps), "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(destination)
]
OUTPUT.mkdir(parents=True, exist_ok=True)
encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
try:
    for frame in range(frames):
        phase = math.tau * frame / frames
        wave = np.sin(phase * 2 + world_x * .047 + world_y * .019)
        fold = np.sin(phase * 3 + world_x * .074 - world_y * .044)
        dx = weight * (2.0 * wave + .7 * fold)
        dy = weight * (6.0 * wave + 2.0 * fold)
        map_x, map_y = xx + dx, yy + dy
        alpha = cv2.remap(moving, map_x, map_y, cv2.INTER_LINEAR)
        fabric = cv2.remap(foreground, map_x, map_y, cv2.INTER_LINEAR)
        warped = np.clip(fabric + background * (1 - alpha[..., None]), 0, 255).astype(np.uint8)
        # Preserve the stationary shoulder and all pixels outside the moving hem.
        blend = cv2.GaussianBlur((moving > .015).astype(np.float32), (0, 0), 8)
        blend = np.clip(blend * 2.5, 0, 1)[..., None]
        warped = (warped * blend + region * (1 - blend)).astype(np.uint8)
        result = image.copy()
        result[y0:y1, x0:x1] = warped
        encoder.stdin.write(result.tobytes())
finally:
    encoder.stdin.close()
    status = encoder.wait()
if status:
    raise RuntimeError(f"ffmpeg exited with status {status}")
cv2.imwrite(str(OUTPUT / "ancient-vision.webp"), image,
            [cv2.IMWRITE_WEBP_QUALITY, 92])
