"""Genera todo el arte del juego en src/assets. Uso: npm run art"""
import json
from pathlib import Path

from PIL import Image

from arsenal import arsenal_frames
from creatures import creature_frames
from emotes import emote_frames
from faces import portrait_frames
from font import build_font
from forge import forge_frames
from glass import glass_frames
from grove import grove_frames
from harbor import harbor_frames
from hull_props import hull_frames
from hullland import hull_backdrops
from interface import interface_frames
from ledger_props import ledger_frames
from ledgerland import ledger_backdrops
from mirrors import mirror_frames
from oilland import oil_backdrops
from people import people_frames
from pixel import Canvas
from quarry_props import quarry_frames
from quarryland import quarry_backdrops
from refinery_props import refinery_frames
from stations import station_frames
from tide import tide_frames
from timber import timber_frames
from verdin_props import verdin_frames
from verdinland import verdin_backdrops
from volt_props import voltage_frames
from voltland import voltage_backdrops
from undercity import undercity_frames
from waterland import water_backdrops
from woodland import wood_backdrops
from world import backdrops, prop_frames, tileset

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "assets"
ATLAS = 3072


def all_frames(style: str) -> dict:
    """Todos los dibujos en un acabado."""
    Canvas.style = style
    return {**people_frames(), **creature_frames(), **emote_frames(), **undercity_frames(), **station_frames(), **glass_frames(),
            **mirror_frames(), **forge_frames(), **tide_frames(), **harbor_frames(), **prop_frames(), **portrait_frames(),
            **interface_frames(), **timber_frames(), **grove_frames(), **refinery_frames(), **quarry_frames(), **verdin_frames(), **voltage_frames(), **hull_frames(), **ledger_frames(), **arsenal_frames()}


def union(a: tuple, b: tuple) -> tuple:
    return min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])


def pack(styles: list):
    """
    Empaqueta por estantes. Recorta los bordes vacíos y guarda su desplazamiento.
    Todos los acabados comparten el mismo lugar en la hoja, y así el juego los cambia sin tocar nada más.
    """
    trimmed = []
    for name, image in styles[0].items():
        box = image.getbbox() or (0, 0, 1, 1)
        for other in styles[1:]:
            assert other[name].size == image.size, name
            box = union(box, other[name].getbbox() or box)
        trimmed.append((name, [frames[name].crop(box) for frames in styles], box, image.size))
    trimmed.sort(key=lambda item: -item[1][0].height)
    sheets = [Image.new("RGBA", (ATLAS, 4096)) for _ in styles]
    x = y = shelf = 0
    data = {}
    for name, images, box, size in trimmed:
        image = images[0]
        if x + image.width + 2 > ATLAS:
            x, y, shelf = 0, y + shelf + 2, 0
        for sheet, drawing in zip(sheets, images):
            sheet.paste(drawing, (x, y))
        data[name] = [x, y, image.width, image.height, box[0], box[1], *size]
        x += image.width + 2
        shelf = max(shelf, image.height)
    return [sheet.crop((0, 0, ATLAS, y + shelf)) for sheet in sheets], dict(sorted(data.items()))


def save(image: Image.Image, name: str, colors=0):
    if colors:
        image = image.quantize(colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    if name.endswith(".webp"):   # Sin pérdida: cada pixel queda como se dibujó.
        image.save(OUT / name, lossless=True, quality=80, method=4)
    else:
        image.save(OUT / name, optimize=True)


def main():
    (OUT / "bg").mkdir(parents=True, exist_ok=True)
    (sheet, classic), data = pack([all_frames("fine"), all_frames("classic")])
    save(sheet, "atlas.webp")
    save(classic, "atlas-classic.webp")
    (OUT / "atlas.json").write_text(json.dumps(data, separators=(",", ":")))
    save(tileset(), "tiles.png")
    for name, px in {**backdrops(), **water_backdrops(), **wood_backdrops(), **oil_backdrops(), **quarry_backdrops(), **verdin_backdrops(), **voltage_backdrops(), **hull_backdrops(), **ledger_backdrops()}.items():
        save(Image.fromarray(px, "RGBA"), f"bg/{name.replace('/', '-')}.png", 64)
    image, metrics = build_font(HERE / "jersey-10.ttf")
    save(image, "font.png")
    (OUT / "font.json").write_text(json.dumps(metrics, separators=(",", ":")))
    print("atlas", sheet.size, len(data), "fotogramas")


if __name__ == "__main__":
    main()
