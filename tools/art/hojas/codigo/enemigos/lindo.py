"""Acabado nuevo: las mismas órdenes que pixel.Canvas, con planos de color limpios, sombras frías y luces tibias, como Rook y Miri."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from functools import lru_cache
from math import sin, cos, pi, atan2, hypot
import cv2
import numpy as np
from PIL import Image
import pixel
from pixel import cap, ell, poly, rgb, shift, ring, mix

INK = (26, 18, 40)


def to_lab(c):
    v = np.array(c) / 255; v = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
    l = np.cbrt(np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]) @ v)
    return np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]]) @ l


def to_rgb(lab):
    l = (np.array([[1, .3963377774, .2158037573], [1, -.1055613458, -.0638541728], [1, -.0894841775, -1.2914855480]]) @ lab) ** 3
    v = np.array([[4.0767416621, -3.3077115913, .2309699292], [-1.2684380046, 2.6097574011, -.3413193965], [-.0041960863, -.7034186147, 1.7076147010]]) @ l
    v = np.clip(v, 0, 1); v = np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)
    return tuple(int(x) for x in np.round(v * 255))


def turn(h, to, by):
    d = (to - h + pi) % (2 * pi) - pi
    return h + max(-by, min(by, d))


@lru_cache(None)
def ramp(color):
    """Seis tonos: línea, sombra profunda, sombra, base, luz, brillo. La sombra gira a violeta y la luz a crema."""
    L, a, b = to_lab(rgb(color) if isinstance(color, str) else color)
    C, h = hypot(a, b), atan2(b, a)
    C = C * 1.06 + .003
    warm = max(0, cos(h - 1.5)) if C > .06 else 0   # ocres y verdes: la sombra no se enciende
    out = []
    for dl, k, to, by, plus in ((.40, .75, -.95, .55, .022), (.60, .95, -.95, .40, .02), (.80, 1.05, -.95, .22, .012), (1, 1, 0, 0, 0), (None, .98, 1.45, .16, .012), (None, .70, 1.5, .3, .02)):
        if dl: l = L * dl + (.02 if dl < .5 else 0)
        else: l = L + (1 - L) * (.30 if k > .8 else .62) * (1 if L > .45 else .62)
        c, hh = C * k * (1 - (.16 * warm + .22 * max(0, cos(h - 2.4)) * (C > .06)) * (dl is not None and dl < 1)) + (plus if C < .06 else 0), turn(h, to, by) if C > .02 else to if by else h
        out.append(to_rgb(np.array([l, c * cos(hh), c * sin(hh)])))
    return out


LIGHT = np.array((.22, -.80, .56)); LIGHT = LIGHT / np.linalg.norm(LIGHT)


def clean(level, mask):
    """Quita motas: cada plano queda de una pieza."""
    for v in np.unique(level[mask]):
        n, lab, st, _ = cv2.connectedComponentsWithStats(((level == v) & mask).astype(np.uint8), connectivity=4)
        for i in range(1, n):
            if st[i, 4] < 4:
                m = lab == i; around = level[ring(m) & mask]
                if len(around): level[m] = np.bincount(around).argmax()
    return level


def relief(mask, depth, round_):
    ys, xs = np.flatnonzero(mask.any(1)), np.flatnonzero(mask.any(0))
    out = np.full(mask.shape, 3)
    if not len(ys): return out
    p = 8
    box = np.s_[max(ys[0] - p, 0):ys[-1] + p + 1, max(xs[0] - p, 0):xs[-1] + p + 1]
    inside = cv2.distanceTransform(np.pad(mask[box], 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]
    most = float(inside.max())
    r = max(1.4, most * .95 if round_ else min(most, depth))
    h = r * np.sqrt(np.clip(1 - (1 - np.clip(inside / r, 0, 1)) ** 2, 0, 1))
    h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), max(.8, r * .28))
    gy, gx = np.gradient(h)
    lit = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / np.sqrt(gx ** 2 + gy ** 2 + 1)
    lit = cv2.GaussianBlur(lit.astype(np.float32), (0, 0), .7)
    out[box] = np.digitize(lit, (.02, .38, .86, .985)) + 1
    return out


class Canvas(pixel.Canvas):
    style = "fine"

    def _model(self, mask, color, shade, light, line, round_):
        tone = ramp(color)
        below = self.px[..., 3] > 0
        if line:
            cast = shift(mask, -1, 1) & ~mask & ~ring(mask) & below
            if shade: self.px[cast, :3] = (self.px[cast, :3] * .78 + np.array((44, 18, 70)) * .22).astype(np.uint8)
            self.paint(ring(mask) & below, tone[0])
        if not shade and not light:
            self.paint(mask, tone[3]); return mask
        n = mask.sum()
        level = relief(mask, 1.6 + shade * 1.8 * self.k, round_ and shade)
        level = np.clip(level, 1 if shade and n > 60 else 2 if shade else 3, (5 if n > 90 else 4) if light else 3)
        level = clean(level, mask)
        for i in range(1, 6): self.paint(mask & (level == i), tone[i])
        return mask

    def crease(self, shapes, color, light=0, clip=None):
        mask = self.mask(shapes) & (self.px[..., 3] > 0)
        if clip is not None: mask &= clip
        self.paint(mask, ramp(color)[4 if light else 1]); return mask

    def rivets(self, points, color):
        t = ramp(color)
        for x, y in points: self.dot(x, y + 1, t[1], 2, 1); self.dot(x, y, t[5], 1, 1); self.dot(x + 1, y, t[4], 1, 1)

    def on(self, color, i, clip, *shapes):
        """Un plano de luz o sombra (0 a 5) dentro de una pieza."""
        m = self.mask(shapes) & clip; self.paint(m, ramp(color)[i]); return m

    def outline(self, color=INK):
        solid = self.px[..., 3] > 0
        if tuple(color) == INK:
            self.paint(ring(solid), INK)
        else: self.paint(ring(solid), color)
        return self


def cur(pts, n=8):
    """Curva suave con grosor variable, por los puntos (x, y, radio). Devuelve cápsulas."""
    p = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p[i - 1], p[i], p[i + 1], p[i + 2])))
    out.append(tuple(pts[-1]))
    return [cap(a[0], a[1], b[0], b[1], max(.1, a[2]), max(.1, b[2])) for a, b in zip(out, out[1:])]


def loop(*pts, n=6):
    """Contorno cerrado y suave que pasa por los puntos."""
    k = len(pts); out = []
    for i in range(k):
        a, b, c, d = pts[i - 1], pts[i], pts[(i + 1) % k], pts[(i + 2) % k]
        for j in range(n):
            t = j / n
            out.append(tuple(.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3) for p, q, r, s in zip(a, b, c, d)))
    return poly(*out)


def eye(c, x, y, iris="#F0A030", w=4, h=4, lid="#1A1228", shut=False, white="#FFF6E4"):
    """Ojo de perfil, mirando a la derecha: párpado marcado, blanco atrás, iris y brillo."""
    x, y = round(x), round(y)
    if shut: c.dot(x, y + h // 2 + 1, INK, w + 1, 1); return
    c.dot(x, y - 1, lid, w, 1); c.dot(x - 1, y, lid, 1, h - 1)
    c.dot(x, y, white, w, h)
    c.dot(x + w - 3 if w > 3 else x + w - 2, y, iris, 3 if w > 3 else 2, h)
    c.dot(x + w - 2, y, INK, 1 if w < 5 else 2, h - 1)
    c.dot(x + w - 3 if w > 3 else x, y, "#FFFFFF")
    c.dot(x + w, y, lid, 1, h)


def lamp(c, x, y, color, w=4, h=3, hot="#FFF6D0"):
    """Luz de máquina: hueco oscuro, color y un centro casi blanco."""
    x, y = round(x), round(y)
    c.dot(x - 1, y - 1, INK, w + 2, h + 2); c.dot(x, y, color, w, h); c.dot(x + (w > 2), y, hot, max(1, w - 3), max(1, h - 2))


def lens(c, x, y, r, color, rim="#3A3E54", dead=False):
    """Lente redonda: aro, vidrio oscuro, iris con dos planos y brillo."""
    c.part([ell(x, y, r)], rim, shade=2)
    c.flat([ell(x, y, r - 1.6)], INK)
    t = ramp("#5A5068" if dead else color)
    c.flat([ell(x + .4, y, r * .56)], t[2]); c.flat([ell(x + .4, y - r * .12, r * .42)], t[3]); c.flat([ell(x + .4, y - r * .1, r * .2)], t[5] if not dead else t[2])
    if r > 3.4: c.dot(x - r * .4, y - r * .5, "#FFFFFF", 1 + (r > 6), 1 + (r > 8))
