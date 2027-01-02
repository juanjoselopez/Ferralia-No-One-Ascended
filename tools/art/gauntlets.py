"""
Dónde queda el guantelete en cada cuadro de Rook y de Bronya. El juego dibuja ahí la carga del disparo (src/entities/charge.ts).

Se mide sobre el atlas ya armado, así que al redibujar una lámina no hay nada que anotar a mano: build.py lo vuelve a correr.
Uso suelto: python3 tools/art/gauntlets.py
"""
import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / "src/assets"
# Rook: la gema del guantelete. Son dos tonos que ningún otro dibujo suyo usa juntos en un punto tan chico.
GEM = ((106, 232, 212), (48, 184, 180))
GEM_NEAR = 14
GEM_MOST = 9
# Bronya: la mano del arma es lo que más se adelanta a esta altura del cuerpo, en píxeles del cuadro.
MIDDLE, FEET = 36, 62
REACH = {"rows": (26, 54), "past": 42, "deep": 4}


def blobs(mask):
    """Manchas de píxeles vecinos."""
    left = {(int(x), int(y)) for y, x in zip(*np.nonzero(mask))}
    while left:
        start = left.pop()
        blob, queue = [start], deque([start])
        while queue:
            x, y = queue.popleft()
            for near in ((x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                if near in left:
                    left.remove(near)
                    blob.append(near)
                    queue.append(near)
        yield blob


def middle(points):
    return [round(sum(p[k] for p in points) / len(points)) for k in (0, 1)]


def gem(px):
    mask = np.zeros(px.shape[:2], bool)
    for tone in GEM:
        mask |= (abs(px[..., :3] - tone).sum(-1) < GEM_NEAR) & (px[..., 3] > 200)
    # El destello del disparo comparte color, pero es más grande.
    found = [blob for blob in blobs(mask) if 5 <= len(blob) <= GEM_MOST]
    return middle(max(found, key=len)) if found else None


def hand(px):
    top, bottom = REACH["rows"]
    solid = px[top:bottom, :, 3] > 200
    columns = np.nonzero(solid.any(0))[0]
    if not len(columns) or columns[-1] < REACH["past"]:
        return None
    tip = columns[-1]
    ys, xs = np.nonzero(solid[:, tip - REACH["deep"]:tip + 1])
    return middle([(int(x) + int(tip) - REACH["deep"], int(y) + top) for x, y in zip(xs, ys)])


def frames(sheet: str, prefix: str):
    image = np.array(Image.open(OUT / f"{sheet}.webp").convert("RGBA")).astype(int)
    for name, (x, y, w, h, *rest) in json.loads((OUT / f"{sheet}.json").read_text()).items():
        if name.startswith(prefix):
            ox, oy, full_w, full_h = rest or (0, 0, w, h)
            px = np.zeros((full_h, full_w, 4), int)
            # Algunos golpes con armas largas se salen por arriba del cuadro.
            cut = max(0, -oy)
            px[oy + cut:oy + h, ox:ox + w] = image[y + cut:y + h, x:x + w]
            yield name, px


def main():
    points = {name: at for name, px in frames("atlas", "rook/") if (at := gem(px))}
    points |= {name: at for name, px in frames("bronya", "bronya/") if (at := hand(px))}
    # Con el arma en alto la mano no es lo que más se adelanta: ahí vale la boca del arma, medida desde los pies.
    for name, (reach, rise) in json.loads((OUT / "bronya-muzzles.json").read_text()).items():
        if rise > FEET - REACH["rows"][0]:
            points[name] = [MIDDLE + reach, FEET - rise]
    (OUT / "gauntlets.json").write_text(json.dumps(points, separators=(",", ":")))
    print("guantelete en", len(points), "fotogramas")


if __name__ == "__main__":
    main()
