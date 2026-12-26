"""Cielos: degradados, sol, estrellas, nubes y rayos de luz."""
from functools import lru_cache

import numpy as np

from .noise import H, W, fbm, smooth
from .plane import XS, YS, Plane, hexa


def gradient(stops, warp=7, seed=3):
    """`stops` son pares (altura, color). Los escalones ondulan un poco: parecen pinceladas y no renglones."""
    y = YS + (fbm(seed, 6, 6, 4) - .5) * warp * 2
    heights = [s[0] for s in stops]
    colors = np.array([hexa(s[1]) for s in stops])
    return np.dstack([np.interp(y, heights, colors[:, k]) for k in range(3)]).astype(np.float32)


class Sky:
    def __init__(self, stops, seed=3, warp=7):
        self.rgb, self.seed = gradient(stops, warp, seed), seed

    def sun(self, x, y, r, core, halo, spread=4.2, power=.75, rays=0):
        d = np.hypot(XS - x, YS - y)
        glow = np.exp(-(d / (r * spread)) ** 1.2) * power
        wide = np.exp(-(d / (r * spread * 2.6)) ** 1.4) * power * .5
        if rays:
            angle = np.arctan2(YS - y, XS - x)
            beams = .5 + .5 * np.sin(angle * 17 + 1.4 * np.sin(angle * 5 + self.seed)) * np.sin(angle * 7 + .7)
            wide = wide * (1 + rays * (smooth(np.clip(beams, 0, 1)) - .4))
        self.rgb += (hexa(halo) - self.rgb) * np.clip(np.maximum(glow, wide), 0, 1)[..., None]
        self.rgb += (hexa(core) - self.rgb) * np.clip((r + .5 - d), 0, 1)[..., None]
        return self

    def moon(self, x, y, r, color="#F2EDE0", halo="#8A94C8"):
        self.sun(x, y, r, color, halo, 3.4, .5)
        craters = fbm(77, 40, 1, 3)
        d = np.hypot(XS - x, YS - y)
        self.rgb += (hexa(halo) - self.rgb) * (((d < r) & (craters > .62)) * .28 + ((d < r) & (np.hypot(XS - x + r * .5, YS - y + r * .3) > r * 1.1)) * .22)[..., None]
        return self

    def stars(self, n, bottom, color="#E8ECFF", seed=9):
        rng = np.random.default_rng(seed)
        for _ in range(n):
            x, y, k = int(rng.integers(1, W - 1)), int(rng.random() ** 1.3 * bottom), rng.random()
            self.rgb[y, x] += (hexa(color) - self.rgb[y, x]) * (.35 + .65 * k)
            if k > .93:
                for ax, ay in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    self.rgb[(y + ay) % H, x + ax] += (hexa(color) - self.rgb[(y + ay) % H, x + ax]) * .4
        return self

    def band(self, angle=.5, y=120, thick=60, color="#8A90D8", power=.35, seed=21):
        """La franja de polvo de una noche muy limpia."""
        d = (YS - y - (XS - W / 2) * angle) / thick
        t = np.exp(-d ** 2) * fbm(seed, 10, 1.4) ** 1.6 * power
        self.rgb += (hexa(color) - self.rgb) * t[..., None]
        return self

    def clouds(self, top, bottom, light, mid, dark, amount=.5, cols=6, squash=2.8, seed=11, lean=(6, -5), soft=.16, alpha=1):
        self.rgb = cloud_bank(self.rgb, np.ones((H, W), np.float32), top, bottom, light, mid, dark, amount, cols, squash, seed, lean, soft, alpha)[0]
        return self

    def plane(self):
        out = Plane()
        out.rgb, out.a = np.clip(self.rgb, 0, 1), np.ones((H, W), np.float32)
        return out


@lru_cache(maxsize=32)
def drifted(seed, cols, squash):
    """Ruido torcido por otro ruido: sin esto las nubes salen cuadradas."""
    d = fbm(seed, cols, squash, 6, .52)
    dx, dy = (fbm(seed + 200, cols * 2, squash * .7, 4) - .5) * 110, (fbm(seed + 300, cols * 2, squash * .7, 4) - .5) * 46
    return d[np.clip(YS + dy, 0, H - 1).astype(int), (XS + dx).astype(int) % W]


def cloud_bank(rgb, a, top, bottom, light, mid, dark, amount=.5, cols=6, squash=2.8, seed=11, lean=(6, -5), soft=.16, alpha=1):
    """Nubes con volumen: claras donde les da la luz, oscuras del otro lado."""
    d = drifted(seed, cols, squash)
    middle = (top + bottom) / 2
    height = np.clip(1 - np.abs((YS - middle) / max(1, (bottom - top) / 2)) ** 2.4, 0, 1)
    body = d * (.35 + .65 * height) - (1 - amount) * .78
    cover = np.clip(body / soft, 0, 1) * alpha * (height > 0)
    toward = np.roll(np.roll(d, -lean[0], 1), -lean[1], 0)
    lit = np.clip((d - toward) * 4.2 + .45 + (middle - YS) / max(1, bottom - top) * .5, 0, 1)
    lit = np.round(lit * 6) / 6
    light, mid, dark = hexa(light), hexa(mid), hexa(dark)
    t = lit[..., None]
    color = np.where(t < .5, dark + (mid - dark) * t * 2, mid + (light - mid) * (t - .5) * 2)
    cover = np.round(cover * 6) / 6
    out = np.where((a == 0)[..., None], color, rgb + (color - rgb) * cover[..., None])
    return out.astype(np.float32), np.maximum(a, cover).astype(np.float32)
