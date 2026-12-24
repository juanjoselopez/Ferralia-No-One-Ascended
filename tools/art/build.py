"""Genera todo el arte del juego en src/assets. Uso: npm run art"""
import json
from pathlib import Path

from PIL import Image

from creatures import creature_frames
from emotes import emote_frames
from font import build_font
from forge import forge_frames
from glass import glass_frames
from mirrors import mirror_frames
from people import people_frames
from portraits import portrait_frames
from stations import station_frames
from undercity import undercity_frames
from world import backdrops, prop_frames, tileset

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "assets"
ATLAS = 1024


def pack(frames: dict):
    """Empaqueta por estantes. Recorta los bordes vacíos y guarda su desplazamiento."""
    trimmed = []
    for name, image in frames.items():
        box = image.getbbox() or (0, 0, 1, 1)
        trimmed.append((name, image.crop(box), box, image.size))
    trimmed.sort(key=lambda item: -item[1].height)
    sheet = Image.new("RGBA", (ATLAS, 4096))
    x = y = shelf = 0
    data = {}
    for name, image, box, size in trimmed:
        if x + image.width + 2 > ATLAS:
            x, y, shelf = 0, y + shelf + 2, 0
        sheet.paste(image, (x, y))
        data[name] = [x, y, image.width, image.height, box[0], box[1], *size]
        x += image.width + 2
        shelf = max(shelf, image.height)
    return sheet.crop((0, 0, ATLAS, y + shelf)), dict(sorted(data.items()))


def save(image: Image.Image, name: str, colors=0):
    if colors:
        image = image.quantize(colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    image.save(OUT / name, optimize=True)


def main():
    (OUT / "bg").mkdir(parents=True, exist_ok=True)
    sheet, data = pack({**people_frames(), **creature_frames(), **emote_frames(), **undercity_frames(), **station_frames(), **glass_frames(), **mirror_frames(), **forge_frames(), **prop_frames(), **portrait_frames()})
    save(sheet, "atlas.png")
    (OUT / "atlas.json").write_text(json.dumps(data, separators=(",", ":")))
    save(tileset(), "tiles.png")
    for name, px in backdrops().items():
        save(Image.fromarray(px, "RGBA"), f"bg/{name.replace('/', '-')}.png", 64)
    image, metrics = build_font(HERE / "jersey-10.ttf")
    save(image, "font.png")
    (OUT / "font.json").write_text(json.dumps(metrics, separators=(",", ":")))
    print("atlas", sheet.size, len(data), "fotogramas")


if __name__ == "__main__":
    main()
