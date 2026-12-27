"""Compara el atlas empaquetado con el de una revisión anterior de Git."""
import io
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops

ASSETS = Path("src/assets")
CAST = """rook miri eco barnaby lia pip nela aldric varro ines brakk tallyman olmo neighbor
worker traveler tula moss bruno celia tilo candida vera timo auditor rattigan sera pilgrim
dunia nadia ossia fermin amparo ramona tobias mateo gully corwen rufina pico hackett cardo
rootmother mabel varga grit basalto remedios fango lucanne nine salas volta kade switcher
thunder remache harrow marga yara ostrich gorilla toucan crab ofelia nemesio girl tinta
agua grano aire diver hound argus sentinel choir0 garm beto soldier yema gaspar tita rocco
nico sloth volunteer casimiro abel dominga nilo marine baltasar scout""".split()


def read(name, ref=None):
    if ref:
        return subprocess.check_output(["git", "show", f"{ref}:src/assets/{name}"])
    return (ASSETS / name).read_bytes()


def unpack(sheet, box):
    x, y, w, h, dx, dy, width, height = box
    assert x >= 0 and y >= 0 and x + w <= sheet.width and y + h <= sheet.height
    image = Image.new("RGBA", (width, height))
    image.paste(sheet.crop((x, y, x+w, y+h)), (dx, dy))
    return image


def check(ref):
    old = json.loads(read("atlas.json", ref))
    new = json.loads(read("atlas.json"))
    assert old.keys() <= new.keys(), old.keys() - new.keys()
    for name in ("atlas.webp", "atlas-classic.webp"):
        original = Image.open(io.BytesIO(read(name, ref))).convert("RGBA")
        current = Image.open(io.BytesIO(read(name))).convert("RGBA")
        assert max(current.size) <= 4096
        changed = set()
        for key, box in new.items():
            tile = unpack(current, box)
            if key not in old:
                assert tile.getbbox(), key
                continue
            before = unpack(original, old[key])
            assert before.size == tile.size, key
            if any(channel.getbbox() for channel in ImageChops.difference(before, tile).split()):
                changed.add(key)
        print(name, len(changed), "cuadros modificados de", len(old), "originales")
        if name == "atlas-classic.webp":
            assert not changed, sorted(changed)[:10]
        else:
            missing = set(CAST) - {key.split("/")[0] for key in changed}
            portraits = {key for key in old if key.startswith("portrait/")} - changed
            assert not missing and not portraits, (missing, portraits)
    print(len(CAST), "grupos de sprites y", sum(k.startswith("portrait/") for k in new), "retratos")


if __name__ == "__main__":
    check(sys.argv[1])
