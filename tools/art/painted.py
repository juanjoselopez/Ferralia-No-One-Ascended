"""Retratos pintados para el acabado nuevo y personajes sin dibujo clásico."""
from pathlib import Path

from PIL import Image, ImageFilter

from brush import SIZE

FOLDER = Path(__file__).parent / "retratos"
NEW: set[str] = {"miri_crash", "miri_fluster", "rook_crash"}  # Retratos sin dibujo clásico que se comparten entre los dos acabados: las caras del choque con Miri.
OPAQUE = {"meridian", "sentinel"}


def shrink(path: Path) -> Image.Image:
    with Image.open(path) as source:
        if source.width != source.height or source.width < 512:
            raise ValueError(f"{path.name}: se requiere un PNG cuadrado de al menos 512 px")
        small = source.convert("RGBA").convert("RGBa").resize(
            (SIZE, SIZE), Image.Resampling.BOX
        ).convert("RGBA")
    mask = small.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    if not mask.getbbox():
        raise ValueError(f"{path.name}: retrato vacío")
    if path.stem not in OPAQUE and mask.histogram()[0] < SIZE * SIZE * .04:
        raise ValueError(f"{path.name}: el fondo no es transparente")
    color = small.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=2))
    out = Image.new("RGBA", (SIZE, SIZE))
    out.paste(color, (0, 0), mask)
    return out


def painted_portraits(frames: dict, style: str) -> dict:
    result = {}
    for path in sorted(FOLDER.glob("*.png")):
        name = f"portrait/{path.stem}"
        if name not in frames and path.stem not in NEW:
            raise ValueError(f"{path.name}: retrato desconocido")
        if style == "fine" or name not in frames:
            result[name] = shrink(path)
    return result
