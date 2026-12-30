"""Dibuja a Rook y Miri y arma sus hojas: python3 hacer.py CARPETA   (normalmente, tools/art/hojas)

Escribe rook, chained, spear, maul, miri y gowned, y los gestos de espera en NOMBRE__afk.png."""
import sys
from pathlib import Path
from PIL import Image
import miri, rook
from kit import W, H

def hojas(frames, out):
    who = {}
    for name, (image, knot) in frames.items():
        cast, action, i = name.split("/")
        image = image.copy()
        if knot: image.putpixel(knot, (255, 0, 255, 255))   # dónde se atan las cintas de la bufanda
        who.setdefault(cast, {}).setdefault(action, []).append(image)
    for cast, rows in who.items():
        sheets = {f"{cast}__afk": [rows.pop("afk")]} if "afk" in rows else {}
        sheets[cast] = [rows[a] for a in sorted(rows)]
        for name, lines in sheets.items():
            sheet = Image.new("RGBA", (max(map(len, lines)) * W, len(lines) * H))
            for y, line in enumerate(lines):
                for x, image in enumerate(line): sheet.paste(image, (x * W, y * H))
            sheet.save(Path(out) / f"{name}.png", optimize=True)
            print(f"{name}.png", sheet.size)

if __name__ == "__main__":
    hojas(rook.frames() | miri.frames() | miri.frames(gown=True), sys.argv[1])
