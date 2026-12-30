"""Retratos pintados que sustituyen dibujos solo en el acabado nuevo."""
from pathlib import Path

from PIL import Image, ImageFilter

from brush import SIZE

FOLDER = Path(__file__).parent / "retratos"


def shrink(path: Path) -> Image.Image:
    with Image.open(path) as source:
        if source.width != source.height or source.width < 512:
            raise ValueError(f"{path.name}: se requiere un PNG cuadrado de al menos 512 px")
        small = source.convert("RGBA").convert("RGBa").resize(
            (SIZE, SIZE), Image.Resampling.BOX
        ).convert("RGBA")
    mask = small.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    if mask.histogram()[0] < SIZE * SIZE * .04:
        raise ValueError(f"{path.name}: el fondo no es transparente")
    color = small.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=2))
    out = Image.new("RGBA", (SIZE, SIZE))
    out.paste(color, (0, 0), mask)
    return out


def painted_portraits(frames: dict, style: str) -> dict:
    if style != "fine":
        return {}
    result = {}
    for path in sorted(FOLDER.glob("*.png")):
        name = f"portrait/{path.stem}"
        if name not in frames:
            raise ValueError(f"{path.name}: retrato desconocido")
        result[name] = shrink(path)
    return result
