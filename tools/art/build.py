"""Genera todo el arte del juego en src/assets. Uso: npm run art, o `npm run art -- fondos`, `-- baldosas` y `-- dibujos` para rehacer solo eso."""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

import atelier
from arsenal import arsenal_frames
from cache import cached
from creatures import creature_frames
from emotes import emote_frames
from faces import portrait_frames
from font import build_font
from forge import forge_frames
from glass import glass_frames
from grove import grove_frames
from harbor import harbor_frames
from hull_props import hull_frames
from interface import interface_frames
from ledger_props import ledger_frames
from mirrors import mirror_frames
from people import people_frames
from pixel import Canvas
from quarry_props import quarry_frames
from refinery_props import refinery_frames
from scenery import ORDER, backdrops, tone
from stations import station_frames
from sunken_props import sunken_frames
from tide import tide_frames
from timber import timber_frames
from verdin_props import verdin_frames
from volt_props import voltage_frames
from undercity import undercity_frames
from world import prop_frames, tileset

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "src" / "assets"
ATLAS = 4096
DRAWN = (people_frames, creature_frames, emote_frames, undercity_frames, station_frames, glass_frames, mirror_frames, forge_frames, tide_frames, harbor_frames, prop_frames, portrait_frames,
         interface_frames, timber_frames, grove_frames, refinery_frames, quarry_frames, verdin_frames, voltage_frames, hull_frames, ledger_frames, sunken_frames, arsenal_frames)


def all_frames(style: str) -> dict:
    """Todos los dibujos en un acabado."""
    Canvas.style = style
    frames = {}
    for draw in DRAWN:
        frames |= cached(draw, style)
    if style == "fine":
        atelier.finish(frames)
    return frames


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
        if y + image.height > ATLAS:
            raise ValueError(f"Desbordamiento del atlas en {name}")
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


def scenery():
    """Los fondos, y el tono medio de cada uno: con eso el juego sabe cuánto tiene que acostumbrarse el ojo al cambiar de lugar."""
    folder = OUT / "bg"
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.iterdir():
        old.unlink()
    layers = backdrops()
    for key, px in layers.items():
        Image.fromarray(px, "RGBA").save(folder / f"{key}.webp", lossless=True, quality=90, method=4)
    names = sorted({key.rsplit("-", 1)[0] for key in layers})
    tones = {name: tone([layers[f"{name}-{part}"] for part in ORDER if f"{name}-{part}" in layers]) for name in names if f"{name}-sky" in layers}
    (OUT / "tones.json").write_text(json.dumps(tones, separators=(",", ":")))
    print("fondos", len(names), "lugares,", len(layers), "capas,", sum(f.stat().st_size for f in folder.iterdir()) // 1024, "KB")


def main():
    if "baldosas" in sys.argv:
        return save(tileset(), "tiles.png")
    if "dibujos" not in sys.argv:
        scenery()
    if "fondos" in sys.argv:
        return
    (sheet, classic), data = pack([all_frames("fine"), all_frames("classic")])
    # La pasada de materiales lee las mismas cajas que Phaser. El clásico queda intacto.
    (OUT / "atlas.json").write_text(json.dumps(data, separators=(",", ":")))
    ink = subprocess.run(["node", str(HERE / "engrave.cjs"), str(OUT / "atlas.json"), str(sheet.width)],
                         input=sheet.tobytes(), stdout=subprocess.PIPE, check=True)
    sheet = Image.frombytes("RGBA", sheet.size, ink.stdout)
    save(sheet, "atlas.webp")
    save(classic, "atlas-classic.webp")
    save(tileset(), "tiles.png")
    image, metrics = build_font(HERE / "jersey-10.ttf")
    save(image, "font.png")
    (OUT / "font.json").write_text(json.dumps(metrics, separators=(",", ":")))
    print("atlas", sheet.size, len(data), "fotogramas")


if __name__ == "__main__":
    main()
