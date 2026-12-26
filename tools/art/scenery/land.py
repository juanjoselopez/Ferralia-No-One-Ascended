"""Tierra, agua y plantas: lomas, montañas, árboles, pasto y rocas."""
from math import cos, pi, sin

import numpy as np

from .matter import grain, rough
from .noise import H, W, fbm, ridge
from .plane import XS, YS, line, oval, poly, under


def hills(p, seed, top, height, color, cols=4, light=.1, tex=None, rim=.35, fall=.5, octaves=4):
    """Una loma con luz en el filo y sombra hacia abajo."""
    profile = top + height * (1 - ridge(seed, cols, octaves))
    mask = under(profile)
    depth = np.clip((YS - profile[None, :]) / 90, 0, 1)
    slope = np.gradient(np.convolve(np.r_[profile[-4:], profile, profile[:4]], np.ones(9) / 9, "valid"))
    t = light + np.clip(-slope * p.side * .5, -.25, .25)[None, :] * np.clip(1 - depth * 1.6, 0, 1) - depth * fall
    t = t + (tex if tex is not None else rough(seed, 18, .12))
    edge = mask & (YS - profile[None, :] < 1.6)
    p.fill(mask, color, t + edge * rim)
    return profile


def peaks(p, seed, top, height, color, cols=5, snow=None, fall=.35):
    """Montañas: la arista parte cada ladera en una cara con luz y otra en sombra."""
    base = ridge(seed, cols, 5, .46) ** 1.2
    profile = top + height * (1 - base)
    mask = under(profile)
    warp = (fbm(seed + 3, 10, .8) - .5) * 46
    facing = np.interp(np.clip(XS + warp, 0, W - 1), np.arange(W), -np.gradient(np.convolve(np.r_[profile[-6:], profile, profile[:6]], np.ones(13) / 13, "valid")))
    depth = np.clip((YS - profile[None, :]) / max(60, height), 0, 1.4)
    t = np.clip(facing * p.side * -1.1, -.42, .42) + rough(seed + 5, 16, .16) - depth * fall
    p.fill(mask, color, t)
    if snow:
        cap = mask & (YS < top + height * .36 + (fbm(seed + 8, 30, 1) - .5) * 40)
        p.fill(cap, snow, np.clip(facing * p.side * -1.2, -.5, .3))
    return profile


def ground(p, y, color, tex=None, light=.1, fall=.6, rim=.3):
    mask = YS >= y
    p.fill(mask, color, light - (YS - y) / max(1, H - y) * fall + (tex if tex is not None else rough(31, 26, .1)) + (YS < y + 1) * rim)


def tuft(p, x, y, n, tall, color, rng, light=.1, lean=0):
    """Una mata: hojas que se abren desde el mismo punto."""
    for _ in range(n):
        a, h = rng.uniform(-.55, .55) + lean, tall * rng.uniform(.5, 1)
        p.part(line([(x + a * 4, y), (x + a * h * .5, y - h * .6), (x + a * h * 1.1, y - h)], .6), color, light + rng.uniform(-.15, .25))


def reeds(p, seed, y, tall, color, n=120, light=0, lean=.1):
    rng = np.random.default_rng(seed)
    for x in np.sort(rng.uniform(0, W, n)):
        h, a = tall * rng.uniform(.35, 1), rng.uniform(-.2, .2) + lean
        p.part(line([(x, y), (x + a * h * .4, y - h * .6), (x + a * h, y - h)], .5 + (h > tall * .7) * .4), color, light + rng.uniform(-.18, .2))


def foliage(p, cx, cy, rx, ry, color, rng, clumps=26, size=None, light=.12):
    """Copa hecha de racimos: los de abajo en sombra, los de arriba con luz."""
    size = size or max(4, min(rx, ry) * .42)
    spots = []
    for _ in range(clumps):
        a, r = rng.uniform(0, 2 * pi), rng.random() ** .6
        spots.append((cx + cos(a) * r * rx, cy + sin(a) * r * ry, size * rng.uniform(.6, 1.15)))
    for x, y, r in sorted(spots, key=lambda s: -s[1]):
        t = light + (cy - y) / max(1, ry) * .34 + (x - cx) / max(1, rx) * .14 * p.side
        p.part(oval(x, y, r, r * .82), color, lambda u, v, t=t: t + .24 - .62 * np.hypot(u - .5 - .16 * p.side, v - .3), leaves(int(cx) % 7))
        for _ in range(4):
            a = rng.uniform(0, 2 * pi)
            p.part(oval(x + cos(a) * r, y + sin(a) * r * .8, 1.6, 1.2), color, t + (.12 if sin(a) < 0 else -.22))


def leaves(seed):
    return grain(60 + seed, 110, .2)


def trunk(p, x, base, top, w, color, rng, light=0, branches=3, lean=0, roots=True):
    """Tronco con corteza, ramas y raíces."""
    from .matter import planks
    bark = planks(5, .12, 13, True, 47)
    xt = x + lean
    p.part(poly((x - w * .62, base), (x - w * .4, base - (base - top) * .3), (xt - w * .3, top), (xt + w * .3, top), (x + w * .42, base - (base - top) * .3), (x + w * .66, base)), color,
           lambda u, v: light + (.24 - .95 * np.abs(u - (.5 + .2 * p.side))), bark, rim=.08)
    if roots:
        for s in (-1, 1):
            p.part(poly((x + s * w * .3, base - w * .8), (x + s * w * 1.25, base + 3), (x + s * w * .1, base + 3)), color, light - .06, bark)
    for k in range(branches):
        s, y = (-1) ** k, top + (base - top) * rng.uniform(.04, .4)
        ln = w * rng.uniform(1.6, 3)
        p.part(line([(xt, y), (xt + s * ln * .6, y - ln * .5), (xt + s * ln, y - ln * .95)], max(1, w * .12)), color, light - .05, bark)


def pine(p, x, base, tall, color, rng, light=0):
    p.part(line([(x, base), (x, base - tall)], max(.8, tall * .02)), color, light - .3)
    n = max(5, int(tall / 9))
    for k in range(n):
        y, w = base - tall * (.12 + .86 * k / n), tall * .24 * (1 - k / n) + 2
        s = tall / n
        p.part(poly((x, y - s * 1.2), (x + w, y + s * .4), (x + w * .5, y + s * .2), (x, y + s * .5), (x - w * .5, y + s * .2), (x - w, y + s * .4)), color, lambda u, v: light + .16 * p.side * (u - .5) * 2 - v * .3, leaves(1))


def dead_tree(p, x, base, tall, color, rng, light=0):
    def grow(x, y, a, length, r):
        x2, y2 = x + cos(a) * length, y - sin(a) * length
        p.part(line([(x, y), (x2, y2)], r), color, light + rng.uniform(-.08, .1))
        if length > 7:
            for s in (-1, 1):
                if rng.random() < .82:
                    grow(x2, y2, a + s * rng.uniform(.25, .75), length * rng.uniform(.58, .76), r * .66)
    grow(x, base, pi / 2 + rng.uniform(-.1, .1), tall * .36, max(1, tall * .03))


def stump(p, x, base, w, h, color, wood, light=0):
    from .matter import planks
    p.part(poly((x - w * .62, base), (x - w * .5, base - h), (x + w * .5, base - h), (x + w * .66, base)), color, lambda u, v: light + .16 - .7 * np.abs(u - (.5 + .2 * p.side)), planks(5, .12, 13, True, 47))
    p.part(oval(x, base - h, w * .5, w * .16), wood, light + .2)
    p.part(oval(x, base - h, w * .28, w * .08), wood, light - .02)


def boulder(p, x, base, w, h, color, seed=1, light=0):
    p.part(poly((x - w * .5, base), (x - w * .42, base - h * .6), (x - w * .1, base - h), (x + w * .28, base - h * .86), (x + w * .5, base - h * .3), (x + w * .54, base)), color, lambda u, v: light + .2 + .2 * p.side * (u - .5) * 2 - v * .55, rough(seed + 70, 20, .3), rim=.12)


def crystal(p, x, base, tall, w, tilt, color, light=0):
    """Prisma de tres caras; con `tall` negativo cuelga del techo."""
    tx, ty = x + tilt, base - tall
    s = 1 if tall > 0 else -1
    neck = ty + s * w * .9
    p.part(poly((x - w * .5, base), (tx - w * .5, neck), (tx, ty), (tx - w * .1, neck), (x - w * .1, base)), color, light + (.28 if p.side < 0 else -.2), grain(5, 20, .06))
    p.part(poly((x - w * .1, base), (tx - w * .1, neck), (tx, ty), (tx + w * .24, neck), (x + w * .24, base)), color, lambda u, v: light + .2 - .2 * v, grain(6, 20, .06))
    p.part(poly((x + w * .24, base), (tx + w * .24, neck), (tx, ty), (tx + w * .5, neck), (x + w * .5, base)), color, light + (-.26 if p.side < 0 else .34), grain(7, 20, .06))
    p.part(line([(x - w * .1, base), (tx - w * .1, neck), (tx, ty)], .5), color, light + .6)


def water(p, y, bottom, color, sky=None, light=0, seed=41, glint="#FFFFFF", glints=90, path=None):
    """Agua con ondas que se abren hacia quien mira. `path` es la columna donde se quiebra la luz."""
    depth = np.clip((YS - y) / (bottom - y), 0, 1)
    waves = np.sin((np.log1p(depth * 24) * 9) + (fbm(seed, 14, 5) - .5) * 9)
    t = light + waves * .1 * (.3 + depth) - depth * .2
    mask = (YS >= y) & (YS < bottom)
    p.fill(mask, color, t)
    if sky is not None:
        rows = np.clip(2 * y - YS + (waves * 5 * (.2 + depth)), 0, H - 1).astype(int)
        cols = (XS + waves * 3).astype(int) % W
        mirror = sky[rows, cols]
        k = (mask * (.62 - .42 * depth))[..., None]
        p.rgb += (mirror - p.rgb) * k
    rng = np.random.default_rng(seed)
    for _ in range(glints):
        d = rng.random() ** 1.6
        gy = y + 2 + d * (bottom - y - 4)
        gx = path + rng.normal() * (12 + d * 46) if path is not None else rng.uniform(0, W)
        p.part(line([(gx, gy), (gx + 2 + d * 12, gy)], .5), glint, 0, alpha=.35 + .45 * rng.random(), clip=mask)


def rubble(p, seed, y, tall, color, extra=(), light=0, n=70):
    """Montón de chatarra: placas, vigas, ruedas y tubos con sentido de pila."""
    rng = np.random.default_rng(seed)
    profile = y + tall * (1 - ridge(seed, 4, 3))
    p.fill(under(profile), color, light - .3 - np.clip((YS - profile[None, :]) / 120, 0, .5) + rough(seed, 30, .3))
    colors = [color, *extra]
    for _ in range(n):
        x = rng.uniform(0, W)
        top = profile[int(x) % W]
        yy = top + rng.random() ** 1.7 * (H - top) * .8 - 2
        c, s, kind = colors[rng.integers(0, len(colors))], rng.uniform(5, 17), rng.integers(0, 5)
        t = light + rng.uniform(-.2, .14) - (yy - top) / 260
        a = rng.uniform(0, pi)
        if kind == 0:
            w, h = s * 1.3, s * .8
            pts = [(x + cos(a) * dx * w - sin(a) * dy * h, yy + sin(a) * dx * w + cos(a) * dy * h) for dx, dy in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]
            p.part(poly(*pts), c, t, rough(3, 40, .2), rim=.22, foot=.2)
        elif kind == 1:
            p.part(line([(x - cos(a) * s, yy - sin(a) * s * .6), (x + cos(a) * s, yy + sin(a) * s * .6)], 1.6), c, t, rim=.25)
        elif kind == 2:
            p.part(oval(x, yy, s * .6), c, t, rim=.25)
            p.part(oval(x, yy, s * .36), c, t - .4)
            p.part(oval(x, yy, s * .12), c, t + .1)
        elif kind == 3:
            p.part(line([(x, yy), (x + rng.uniform(-6, 6), yy - s * 1.6)], 1.1), c, t, rim=.25)
        else:
            p.part(poly((x - s * .6, yy + s * .4), (x - s * .4, yy - s * .4), (x + s * .5, yy - s * .3), (x + s * .6, yy + s * .4)), c, t, rough(5, 40, .22), rim=.24, foot=.2)
    return profile


def rocks_above(p, seed, bottom, height, color, light=0, cols=9):
    """Techo de roca con colgajos."""
    profile = bottom - height * (1 - ridge(seed, cols, 4, .6)) ** 1.6
    mask = YS <= profile[None, :]
    t = light - np.clip((profile[None, :] - YS) / 120, 0, .6) + rough(seed, 16, .26) - (np.abs(YS - profile[None, :]) < 1.2) * .2
    p.fill(mask, color, t)
    return profile
