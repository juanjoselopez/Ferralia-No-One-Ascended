"""Lienzo de pixel art: formas nítidas con luz, sombra y contorno automáticos."""
import numpy as np
from PIL import Image, ImageDraw

SUPERSAMPLE = 8
OUTLINE = (26, 18, 40)


def rgb(value: str) -> tuple:
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def mix(a: tuple, b: tuple, t: float) -> tuple:
    return tuple(int(round(x + (y - x) * t)) for x, y in zip(a, b))


def tones(color: str) -> tuple:
    """Devuelve (base, sombra, luz). La sombra vira a violeta y la luz a crema."""
    base = rgb(color)
    return base, mix(base, (40, 16, 62), 0.38), mix(base, (255, 232, 190), 0.30)


def shift(mask: np.ndarray, dx: int, dy: int) -> np.ndarray:
    out = np.zeros_like(mask)
    h, w = mask.shape
    out[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = \
        mask[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return out


def ring(mask: np.ndarray) -> np.ndarray:
    grown = shift(mask, 1, 0) | shift(mask, -1, 0) | shift(mask, 0, 1) | shift(mask, 0, -1)
    return grown & ~mask


# Primitivas: cada una es una tupla que Canvas.mask sabe dibujar.
def poly(*points):
    return ("poly", points)


def ell(cx, cy, rx, ry=None):
    return ("ell", cx, cy, rx, ry or rx)


def cap(x1, y1, x2, y2, r1, r2=None):
    """Cápsula de grosor variable; sirve para brazos, piernas y colas."""
    return ("cap", x1, y1, x2, y2, r1, r1 if r2 is None else r2)


class Canvas:
    def __init__(self, width: int, height: int, k: float = 1):
        # `k` agranda las formas sin perder nitidez: el lienzo se da ya en su tamaño final.
        self.w, self.h, self.k = width, height, k
        self.px = np.zeros((height, width, 4), np.uint8)

    def mask(self, shapes) -> np.ndarray:
        image = Image.new("L", (self.w * SUPERSAMPLE, self.h * SUPERSAMPLE))
        s = SUPERSAMPLE * self.k
        draw = ImageDraw.Draw(image)
        for shape in shapes:
            kind = shape[0]
            if kind == "poly":
                draw.polygon([(x * s, y * s) for x, y in shape[1]], fill=255)
            elif kind == "ell":
                _, cx, cy, rx, ry = shape
                draw.ellipse([(cx - rx) * s, (cy - ry) * s, (cx + rx) * s, (cy + ry) * s], fill=255)
            else:
                _, x1, y1, x2, y2, r1, r2 = shape
                steps = int(max(abs(x2 - x1), abs(y2 - y1)) * 2) + 2
                for i in range(steps + 1):
                    t = i / steps
                    x, y, r = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r1 + (r2 - r1) * t
                    draw.ellipse([(x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s], fill=255)
        return np.asarray(image.resize((self.w, self.h), Image.BOX)) >= 128

    def paint(self, mask: np.ndarray, color: tuple):
        self.px[mask] = (*color, 255)

    def part(self, shapes, color: str, shade=2, light=1, line=0.72, clip=None) -> np.ndarray:
        """Dibuja una pieza con volumen. `line` oscurece su borde contra lo ya dibujado."""
        mask = self.mask(shapes)
        if clip is not None:
            mask &= clip
        base, dark, bright = tones(color)
        if line:
            edge = ring(mask) & (self.px[..., 3] > 0)
            self.paint(edge, mix(dark, OUTLINE, line))
        self.paint(mask, base)
        if shade:
            self.paint(mask & (~shift(mask, 0, -shade) | ~shift(mask, max(shade - 1, 1), 0)), dark)
        if light:
            self.paint(mask & ~shift(mask, 0, light) & shift(mask, 0, -1), bright)
        return mask

    def flat(self, shapes, color, clip=None):
        mask = self.mask(shapes)
        if clip is not None:
            mask &= clip
        self.paint(mask, rgb(color) if isinstance(color, str) else color)
        return mask

    def dot(self, x, y, color, w=1, h=1):
        x, y, w, h = (int(round(v * self.k)) for v in (x, y, w, h))
        self.px[max(y, 0):y + h, max(x, 0):x + w] = (*(rgb(color) if isinstance(color, str) else color), 255)

    def outline(self, color=OUTLINE):
        self.paint(ring(self.px[..., 3] > 0), color)
        return self

    def image(self) -> Image.Image:
        return Image.fromarray(self.px, "RGBA")
