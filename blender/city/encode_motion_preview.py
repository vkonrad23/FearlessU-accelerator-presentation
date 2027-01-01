"""Encode a 1080p60 preview from sampled Blender frames using optical flow.

Requires OpenCV, NumPy and ffmpeg on PATH. This is a preview, not a full render.
"""
import argparse
import subprocess
from pathlib import Path

import cv2
import numpy as np


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("frames", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--step", type=int, default=30)
    parser.add_argument("--preset", default="ultrafast")
    parser.add_argument("--crf", type=int, default=22)
    args = parser.parse_args()
    files = sorted(args.frames.glob("frame-*.png"))
    if len(files) != (3600 + args.step - 1) // args.step:
        raise ValueError("Expected a complete set of sampled frames")
    first = cv2.imread(str(files[0]))
    h, w = first.shape[:2]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    command = [
        "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24",
        "-s", f"{w}x{h}", "-r", "60", "-i", "-", "-vf", "scale=1920:1080:flags=lanczos",
        "-an", "-c:v", "libx264", "-preset", args.preset, "-crf", str(args.crf),
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(args.output),
    ]
    proc = subprocess.Popen(command, stdin=subprocess.PIPE)
    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    x, y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    try:
        for i, path in enumerate(files):
            a = cv2.imread(str(path))
            if i == len(files)-1:
                for _ in range(min(args.step, 3600-i*args.step)):
                    proc.stdin.write(a.tobytes())
                break
            b = cv2.imread(str(files[i+1]))
            gray_a = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
            gray_b = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)
            forward = flow.calc(gray_a, gray_b, None)
            backward = flow.calc(gray_b, gray_a, None)
            for j in range(args.step):
                t = j / args.step
                left = cv2.remap(a, x-t*forward[:,:,0], y-t*forward[:,:,1], cv2.INTER_LINEAR,
                                 borderMode=cv2.BORDER_REFLECT)
                right = cv2.remap(b, x-(1-t)*backward[:,:,0], y-(1-t)*backward[:,:,1],
                                  cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
                frame = cv2.addWeighted(left, 1-t, right, t, 0)
                proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("ffmpeg failed")


if __name__ == "__main__":
    main()
