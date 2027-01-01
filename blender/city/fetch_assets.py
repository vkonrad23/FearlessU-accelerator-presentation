"""Download the open assets used by the city scene."""
import hashlib
import json
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent / "assets"
ROOT.mkdir(exist_ok=True)
ASSETS = ("qwantani_sunrise_puresky", "stone_pavers",
          "clay_roof_tiles", "plastered_wall_03", "marble_01")


def read_url(url):
    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(request, timeout=90) as response:
        return response.read()


def save(entry, target):
    if target.exists() and hashlib.md5(target.read_bytes()).hexdigest() == entry["md5"]:
        return
    data = read_url(entry["url"])
    if hashlib.md5(data).hexdigest() != entry["md5"]:
        raise ValueError("Checksum mismatch for " + str(target))
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


def main():
    for name in ASSETS:
        files = json.loads(read_url("https://api.polyhaven.com/files/" + name))
        if name == "qwantani_sunrise_puresky":
            save(files["hdri"]["1k"]["exr"], ROOT / (name + ".exr"))
            continue
        for channel in ("Diffuse", "nor_gl", "Rough"):
            if channel in files:
                save(files[channel]["1k"]["jpg"], ROOT / (name + "_" + channel + ".jpg"))
    for filename, url in (
        ("man.glb", "https://raw.githubusercontent.com/kunalkushwaha/vsim/main/packages/assets/library/man.glb"),
        ("galloping-horse.glb", "https://mint.gg/free-3d-models/download/galloping-horse.glb"),
    ):
        target = ROOT / filename
        if not target.exists():
            data = read_url(url)
            if data[:4] != b"glTF":
                raise ValueError("Expected a binary glTF file: " + url)
            target.write_bytes(data)


if __name__ == "__main__":
    main()
