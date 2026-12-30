"""Decorados pintados fuera del código: cada PNG de tools/art/decorados reemplaza al objeto fijo del mismo nombre.

El nombre es el del atlas sin «prop/» y con «__» en lugar de «/»: house/0 es house__0.png.
El tamaño es el del original o un múltiplo exacto (x2 a x16). El acabado clásico no cambia.
Para revisar sin rehacer la lámina: python3 tools/art/decorados.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
FOLDER = HERE / "decorados"
ATLAS = HERE.parent.parent / "src" / "assets"
MOST_COLORS = 300     # Más colores que esto ya es un degradado o una foto
MOST_CHANGE = .06     # Cuánto puede cambiar la silueta


def shrink(px: np.ndarray, k: int) -> np.ndarray:
    """De un dibujo ampliado a su tamaño real: en cada celda gana el color que más se repite."""
    h, w = px.shape[0] // k, px.shape[1] // k
    cells = px.reshape(h, k, w, k, 4).swapaxes(1, 2).reshape(h, w, k * k, 4)
    out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            colors, times = np.unique(cells[y, x], axis=0, return_counts=True)
            out[y, x] = colors[times.argmax()]
    return out


def load(path: Path, before: Image.Image) -> Image.Image:
    """Lee un decorado y se niega a seguir si rompería algo en el juego."""
    def stop(why: str):
        raise SystemExit(f"{path.name}: {why}")

    with Image.open(path) as source:
        px = np.array(source.convert("RGBA"))
    (w, h), (tall, wide) = before.size, px.shape[:2]
    k = wide // w
    if not 1 <= k <= 16 or (wide, tall) != (w * k, h * k):
        stop(f"mide {wide}x{tall} y tiene que medir {w}x{h}, o un múltiplo exacto")
    if k > 1:
        px = shrink(px, k)
    alpha = px[..., 3]
    was = np.array(before)[..., 3]
    if ((alpha > 0) & (alpha < 255)).any() and not ((was > 0) & (was < 255)).any():   # glassrib sí tiene vidrio
        stop("tiene píxeles a medio transparentar: cada uno se ve entero o no se ve")
    new, old = alpha > 0, was > 0
    if not new.any():
        stop("está vacío")
    change = (new != old).sum() / max(old.sum(), 1)
    if change > MOST_CHANGE and (new != old).sum() > 12:
        stop(f"la silueta cambió un {change:.0%} y el máximo es {MOST_CHANGE:.0%}")
    if np.flatnonzero(new.any(1))[-1] != np.flatnonzero(old.any(1))[-1]:
        stop("la base no está en la misma fila: quedaría flotando o hundido")
    px[~new] = 0
    colors = len(np.unique(px[new][:, :3], axis=0))
    if colors > MOST_COLORS:
        stop(f"usa {colors} colores y el máximo es {MOST_COLORS}")
    return Image.fromarray(px, "RGBA")


def painted_props(frames: dict, style: str) -> dict:
    """Los decorados que hay en la carpeta, listos para el atlas."""
    if style != "fine":
        return {}
    out = {}
    for path in sorted(FOLDER.glob("*.png")):
        name = "prop/" + path.stem.replace("__", "/")
        if name not in frames:
            raise SystemExit(f"{path.name}: ningún decorado del juego se llama así")
        out[name] = load(path, frames[name])
    return out


def from_atlas() -> dict:
    """Los decorados del acabado clásico, que nunca cambian: sirven de medida."""
    data = json.loads((ATLAS / "atlas.json").read_text())
    with Image.open(ATLAS / "atlas-classic.webp") as sheet:
        sheet = sheet.convert("RGBA")
    out = {}
    for name, (x, y, w, h, left, top, wide, tall) in data.items():
        if name.startswith("prop/"):
            out[name] = Image.new("RGBA", (wide, tall))
            out[name].paste(sheet.crop((x, y, x + w, y + h)), (left, top))
    return out


if __name__ == "__main__":
    print(len(painted_props(from_atlas(), "fine")), "decorados bien")
