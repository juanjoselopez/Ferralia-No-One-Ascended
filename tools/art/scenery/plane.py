"""Un plano del fondo: formas con luz, textura y borde, pintadas en pocos escalones de tono."""
import numpy as np
from PIL import Image, ImageDraw

from .noise import H, W, fbm

YS, XS = np.mgrid[0:H, 0:W].astype(np.float32)


def hexa(value):
    if isinstance(value, str):
        value = value.lstrip("#")
        return np.array([int(value[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
    return np.asarray(value, np.float32)


def mix(a, b, t):
    a, b = hexa(a), hexa(b)
    return a + (b - a) * t


class Shape:
    """Polígonos, óvalos y trazos que se dibujan juntos."""

    def __init__(self, *items):
        self.items = items
        xs, ys = [], []
        for kind, pts, r in items:
            xs += [p[0] - r for p in pts] + [p[0] + r for p in pts]
            ys += [p[1] - r for p in pts] + [p[1] + r for p in pts]
        self.box = (min(xs), min(ys), max(xs), max(ys))

    def __add__(self, other):
        return Shape(*self.items, *other.items)

    def raster(self, x0, y0, w, h, dx):
        image = Image.new("L", (w, h))
        d = ImageDraw.Draw(image)
        for kind, pts, r in self.items:
            pts = [(x + dx - x0, y - y0) for x, y in pts]
            if kind == "poly":
                d.polygon(pts, fill=1)
            elif kind == "oval":
                d.ellipse([*pts[0], *pts[1]], fill=1)
            else:
                d.line(pts, fill=1, width=max(1, round(r * 2)), joint="curve")
                if r >= 2:
                    for x, y in (pts[0], pts[-1]):
                        d.ellipse([x - r + .5, y - r + .5, x + r - .5, y + r - .5], fill=1)
        return np.asarray(image, bool)


def poly(*pts):
    return Shape(("poly", pts, 0))


def rect(x, y, w, h):
    return poly((x, y), (x + w - 1, y), (x + w - 1, y + h - 1), (x, y + h - 1))


def oval(cx, cy, rx, ry=None):
    ry = rx if ry is None else ry
    return Shape(("oval", ((cx - rx, cy - ry), (cx + rx, cy + ry)), 0))


def line(pts, r=.5):
    return Shape(("line", tuple(pts), r))


def under(profile, bottom=H):
    """Todo lo que queda debajo de una línea de horizonte (una altura por columna)."""
    return np.arange(H)[:, None] >= np.asarray(profile)[None, :]


class Plane:
    """`light` y `dark` tiñen luces y sombras: así todo lo que hay en un lugar comparte el mismo aire."""

    def __init__(self, light="#FFE0B0", dark="#1A1030", side=1, steps=7):
        self.rgb, self.a = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
        self.light, self.dark, self.side, self.steps = hexa(light), hexa(dark), side, steps

    def tone(self, color, t):
        """Un color bajo una luz `t`: de -1, sombra plena, a 1, luz plena."""
        t = np.round(np.clip(np.asarray(t, np.float32), -1, 1) * self.steps) / self.steps
        color = hexa(color)
        up, down = np.clip(t, 0, 1)[..., None], np.clip(-t, 0, 1)[..., None]
        return color * (1 - up - down) + self.light * up + self.dark * down

    def part(self, shape, color, light=0, tex=None, rim=0, foot=0, alpha=1, clip=None):
        """Pinta una forma. `light` es un número o una función de (u, v) dentro de la forma; `rim` aclara el borde
        que mira a la luz y `foot` oscurece el de abajo."""
        x0, y0, x1, y1 = shape.box
        for dx in (-W, 0, W):
            left, right = int(max(0, np.floor(x0 + dx))), int(min(W, np.ceil(x1 + dx) + 1))
            top, bottom = int(max(0, np.floor(y0))), int(min(H, np.ceil(y1) + 1))
            if left >= right or top >= bottom:
                continue
            m = shape.raster(left, top, right - left, bottom - top, dx)
            area = (slice(top, bottom), slice(left, right))
            if clip is not None:
                m = m & clip[area]
            if not m.any():
                continue
            u = (XS[area] - x0 - dx) / max(1, x1 - x0)
            v = (YS[area] - y0) / max(1, y1 - y0)
            t = light(u, v) if callable(light) else np.full(m.shape, light, np.float32)
            if tex is not None:
                t = t + tex[area]
            if rim:
                lit = m.copy()
                lit[1:, :] &= ~m[:-1, :]
                edge = m.copy()
                if self.side > 0:
                    edge[:, :-1] &= ~m[:, 1:]
                else:
                    edge[:, 1:] &= ~m[:, :-1]
                t = t + rim * (lit | edge)
            if foot:
                low = m.copy()
                low[:-1, :] &= ~m[1:, :]
                t = t - foot * low
            self._put(area, m, self.tone(color, t), alpha)

    def _put(self, area, m, color, alpha):
        a = m * alpha
        old = self.a[area]
        keep = np.maximum(a, old)
        w = np.where(m, a, 0)[..., None]
        self.rgb[area] = np.where((old == 0)[..., None] & m[..., None], color, self.rgb[area] * (1 - w) + color * w)
        self.a[area] = np.where(m, np.maximum(keep, a + old * (1 - a)), old)

    def fill(self, mask, color, light=0, tex=None, alpha=1):
        """Pinta una máscara del tamaño del cuadro: laderas, agua, paredes enteras."""
        t = np.broadcast_to(np.asarray(light, np.float32), (H, W)).copy()
        if tex is not None:
            t += tex
        self._put((slice(0, H), slice(0, W)), mask, self.tone(color, t), alpha)

    def glow(self, x, y, r, color, power=.6, squash=1, solid=False):
        """Luz que se derrama sobre lo ya pintado. Con `solid` también alumbra el aire vacío."""
        color = hexa(color)
        for dx in (-W, 0, W):
            d = np.hypot(XS - x - dx, (YS - y) * squash) / r
            t = np.clip(1 - d, 0, 1) ** 2 * power
            if not t.any():
                continue
            if solid:
                bare = self.a == 0
                self.rgb[bare] = color
                self.a = np.maximum(self.a, np.where(self.a >= 1, 1, t))
            self.rgb += (color - self.rgb) * (t * (self.a > 0))[..., None]

    def veil(self, color, amount):
        """Aire entre este plano y quien mira: un número, o una altura por fila."""
        amount = np.asarray(amount, np.float32)
        if amount.ndim == 1:
            amount = amount[:, None]
        self.rgb += (hexa(color) - self.rgb) * np.broadcast_to(amount, (H, W))[..., None]

    def mist(self, color, top, bottom, power=.7, seed=5, cols=5):
        """Bruma baja en jirones: separa un plano del que viene detrás."""
        t = np.clip((YS - top) / (bottom - top), 0, 1)
        t = np.clip(t * 1.5 - fbm(seed, cols, 3.5) * .6, 0, 1) * power
        t = np.round(t * 14) / 14
        color = hexa(color)
        bare = (self.a == 0)[..., None]
        self.rgb = np.where(bare, color, self.rgb + (color - self.rgb) * t[..., None])
        self.a = np.maximum(self.a, t)

    def image(self, colors=72):
        rgb = np.clip(self.rgb * 255, 0, 255).astype(np.uint8)
        solid = self.a > 0
        if solid.any():
            picked = Image.fromarray(rgb[solid][None])
            few = picked.quantize(colors, Image.Quantize.MEDIANCUT, kmeans=1, dither=Image.Dither.NONE).convert("RGB")
            rgb[solid] = np.asarray(few)[0]
        rgb[~solid] = 0
        return np.dstack([rgb, np.round(self.a * 51) * 5]).astype(np.uint8)
