"""
Lienzo de pixel art: formas nítidas con luz, sombra y contorno automáticos.

Hay dos acabados con las mismas formas. «classic» es el original: tres tonos y contorno único.
«fine» da volumen con cinco tonos, contorno del color de cada pieza y sombra entre piezas.
Los dos se generan siempre, para poder elegir en Opciones y volver atrás sin perder nada.
"""
import cv2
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


def ramp(color: str) -> list:
    """Cinco tonos, de sombra profunda a brillo. La sombra se enfría y la luz se entibia."""
    base = rgb(color)
    # En los colores claros la sombra es más suave: si no, un pelaje blanco parece sucio.
    pale = max(0.0, (sum(base) / 765 - .62) / .38)
    deep, soft = .60 - .16 * pale, .33 - .11 * pale
    return [mix(base, (34 + 40 * pale, 12 + 26 * pale, 62), deep), mix(base, (48 + 60 * pale, 18 + 42 * pale, 74), soft), base, mix(base, (255, 226, 176), .30), mix(base, (255, 246, 220), .60)]


# Luz desde arriba y algo a la izquierda, como el sol bajo de los fondos.
LIGHT = np.array((-.42, -.74, .52))
# Cortes de la luz entre los cinco tonos. Una cara plana queda en el tono base.
CUTS = (-.02, .33, .80, .955)


def relief(mask: np.ndarray, depth: float, fill: float = 0) -> np.ndarray:
    """Tono (0 a 4) de cada pixel como si la pieza tuviera volumen de `depth` pixeles de borde."""
    ys, xs = np.flatnonzero(mask.any(1)), np.flatnonzero(mask.any(0))
    out = np.full(mask.shape, 2)
    if not len(ys):
        return out
    box = np.s_[max(ys[0] - 3, 0):ys[-1] + 4, max(xs[0] - 3, 0):xs[-1] + 4]
    inside = cv2.distanceTransform(np.pad(mask[box], 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]
    most = float(inside.max())
    r = max(1.5, min(most, max(depth, most * fill)))
    height = r * np.sqrt(np.clip(1 - (1 - np.clip(inside / r, 0, 1)) ** 2, 0, 1))
    height = cv2.GaussianBlur(height.astype(np.float32), (0, 0), .8)
    gy, gx = np.gradient(height)
    size = np.sqrt(gx ** 2 + gy ** 2 + 1)
    out[box] = np.digitize((-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / size, CUTS)
    return out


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


# Desde cuántos pixeles una plancha muestra desgaste.
WORN_AREA = 420


def worn(mask: np.ndarray, level: np.ndarray) -> np.ndarray:
    """Rayas y motas de uso en las superficies grandes. Se anclan a la pieza para que no tiemblen al animarla."""
    ys, xs = np.nonzero(mask)
    top, left = ys.min(), xs.min()
    h, w = ys.max() - top + 1, xs.max() - left + 1
    rng = np.random.default_rng(h * 1000 + w)
    out = level.copy()
    for _ in range(int(mask.sum() / 130)):
        y, x, long = top + rng.integers(2, max(3, h - 2)), left + rng.integers(2, max(3, w - 4)), rng.integers(1, 5)
        run = slice(x, x + long)
        flat = mask[y, run] & (level[y, run] == 2)
        out[y, run][flat] = 1 if rng.random() < .62 else 3
    return out


class Canvas:
    style = "fine"

    def __init__(self, width: int, height: int, k: float = 1):
        # `k` agranda las formas sin perder nitidez: el lienzo se da ya en su tamaño final.
        self.w, self.h, self.k = width, height, k
        self.px = np.zeros((height, width, 4), np.uint8)

    @property
    def fine(self) -> bool:
        return self.style == "fine"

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
        if self.style == "fine":
            round_ = shapes[0][0] == "ell"
            return self._model(mask, color, shade, light, line, round_)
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

    def _model(self, mask, color, shade, light, line, round_) -> np.ndarray:
        """Acabado «fine» de `part`."""
        tone = ramp(color)
        below = self.px[..., 3] > 0
        if line:
            # Sombra que la pieza deja sobre lo que tiene debajo.
            cast = shift(mask, 1, 2) & ~mask & ~ring(mask) & below
            if shade:
                self.px[cast, :3] = (self.px[cast, :3] * .80 + np.array((40, 16, 62)) * .20).astype(np.uint8)
            self.paint(ring(mask) & below, mix(tone[0], OUTLINE, line * .72))
        if not shade and not light:
            self.paint(mask, tone[2])
            return mask
        # Un cuerpo redondo se modela entero; una plancha, solo en el canto.
        level = relief(mask, 1.6 + shade * 1.7 * self.k, .8 if round_ and shade else 0)
        level = np.clip(level, 2 if not shade else 0, 2 if not light else 4)
        # Las piezas menudas no llevan brillo máximo: se volverían ruido.
        if mask.sum() < 40 * self.k ** 2:
            level = np.clip(level, 1 if shade else 2, 3)
        elif not round_ and shade and mask.sum() > WORN_AREA:
            level = worn(mask, level)
        for i, value in enumerate(tone):
            self.paint(mask & (level == i), value)
        return mask

    def flat(self, shapes, color, clip=None):
        mask = self.mask(shapes)
        if clip is not None:
            mask &= clip
        self.paint(mask, rgb(color) if isinstance(color, str) else color)
        return mask

    def crease(self, shapes, color: str, light: float = 0, clip=None):
        """Pliegue o costura: una línea fina, más oscura que la tela o, con `light` de 0 a 1, más clara. Solo sobre lo ya pintado."""
        mask = self.mask(shapes) & (self.px[..., 3] > 0)
        if clip is not None:
            mask &= clip
        tone = ramp(color)
        self.paint(mask, mix(tone[2], tone[3], float(light)) if light else tone[1])
        return mask

    def rivets(self, points, color: str):
        """Remaches con su sombra. Solo en el acabado «fine»."""
        if not self.fine:
            return
        tone = ramp(color)
        for x, y in points:
            self.dot(x, y + 1, tone[0], 2, 1)
            self.dot(x, y, tone[4], 1, 1)
            self.dot(x + 1, y, tone[3], 1, 1)

    def dot(self, x, y, color, w=1, h=1):
        x, y, w, h = (int(round(v * self.k)) for v in (x, y, w, h))
        if x + w <= 0 or y + h <= 0:    # fuera del lienzo: con un fin negativo, numpy pintaría la fila entera
            return
        self.px[max(y, 0):y + h, max(x, 0):x + w] = (*(rgb(color) if isinstance(color, str) else color), 255)

    def outline(self, color=OUTLINE):
        solid = self.px[..., 3] > 0
        edge = ring(solid)
        if self.style != "fine" or color != OUTLINE:
            self.paint(edge, color)
            return self
        # Contorno teñido por la pieza que toca, más claro donde da la luz.
        for dx, dy, keep in ((0, -1, .62), (-1, 0, .70), (1, 0, .80), (0, 1, .84)):
            near = np.roll(self.px, (dy, dx), (0, 1))
            spot = edge & shift(solid, dx, dy) & (self.px[..., 3] == 0)
            self.px[spot, :3] = (near[spot, :3] * (1 - keep) * .62 + np.array(OUTLINE) * (.38 + keep * .62)).clip(0, 255).astype(np.uint8)
            self.px[spot, 3] = 255
        return self

    def image(self) -> Image.Image:
        return Image.fromarray(self.px, "RGBA")
