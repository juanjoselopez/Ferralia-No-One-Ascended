"""Interiores: paredes con luz, columnas, arcos que se alejan, vigas, lámparas, cadenas y estantes."""
from math import cos, pi, sin

import numpy as np

from .matter import grain, planks, round_, streaks
from .noise import H, W
from .plane import XS, YS, line, oval, poly, rect


def wall(p, color, tex, light=0, top=-.25, bottom=-.45, seed=7):
    """Pared entera: oscura arriba y abajo, con la luz a media altura."""
    y = YS / H
    p.fill(np.ones((H, W), bool), color, light + top * np.clip(1 - y / .45, 0, 1) ** 1.5 + bottom * np.clip((y - .45) / .55, 0, 1) ** 1.4, tex + streaks(seed, .07))


def pool(p, x, y, r, color, power=.5, cone=None):
    """Mancha de luz en la pared y, si hace falta, el cono que baja de la lámpara."""
    p.glow(x, y, r, color, power)
    if cone:
        w, bottom = cone
        t = np.clip((YS - y) / (bottom - y), 0, 1)
        for dx in (-W, 0, W):
            half = 4 + w * t
            inside = np.clip((half - np.abs(XS - x - dx)) / (6 + 12 * t), 0, 1) * (YS > y) * (YS < bottom) * (1 - t) ** .8 * power * .7
            p.rgb += (np.asarray(p.tone(color, 0)) - p.rgb) * (inside * (p.a > 0))[..., None]


def column(p, x, w, color, light=0, top=0, bottom=H, tex=None, cap_h=10):
    p.part(rect(x - w / 2, top, w, bottom - top), color, lambda u, v: light + round_(u if p.side < 0 else 1 - u, v) * .9, tex)
    if cap_h:
        for y in (top, bottom - cap_h):
            p.part(rect(x - w * .68, y, w * 1.36, cap_h), color, lambda u, v: light + .08 + round_(u if p.side < 0 else 1 - u, v) * .8, tex, rim=.18, foot=.2)


def beam(p, y, h, color, light=0, tex=None):
    p.part(rect(-2, y, W + 4, h), color, lambda u, v: light + .16 - .5 * v, tex, rim=.16, foot=.24)


def brace(p, x, y, w, h, color, light=0):
    """Escuadra entre una columna y su viga."""
    for s in (-1, 1):
        p.part(poly((x + s * 2, y), (x + s * w, y), (x + s * 2, y + h)), color, light - .08 + s * p.side * .1)


def arch(p, x, base, w, h, color, thick=8, light=0, tex=None):
    """Arco de medio punto con dovelas."""
    r = w / 2
    pts = [(x - r, base)] + [(x + cos(pi - k * pi / 18) * r, base - h + r - sin(k * pi / 18) * r) for k in range(19)] + [(x + r, base)]
    out = [(x - r - thick, base)] + [(x + cos(pi - k * pi / 18) * (r + thick), base - h + r - sin(k * pi / 18) * (r + thick)) for k in range(19)] + [(x + r + thick, base)]
    p.part(poly(*out, *reversed(pts)), color, lambda u, v: light + .14 * p.side * (u - .5) * 2 + .1 - .2 * v, tex, rim=.16)
    for k in range(1, 18, 2):
        a = pi - k * pi / 18
        p.part(line([(x + cos(a) * r, base - h + r - sin(a) * r), (x + cos(a) * (r + thick), base - h + r - sin(a) * (r + thick))], .5), color, light - .36)


def opening(x, base, w, h):
    """El hueco de un arco, para pintar lo que se ve a través."""
    r = w / 2
    return poly((x - r, base), *[(x + cos(pi - k * pi / 18) * r, base - h + r - sin(k * pi / 18) * r) for k in range(19)], (x + r, base))


def chain(p, x, y1, y2, color, light=0, big=False):
    s = 2 if big else 1
    p.part(line([(x, y1), (x, y2)], .5 * s), color, light - .15)
    for y in np.arange(y1, y2, 6 * s):
        p.part(oval(x, y + 2 * s, 1.4 * s, 2.4 * s), color, light + .16)
        p.part(line([(x, y + 1 * s), (x, y + 3 * s)], .5), color, light - .5)


def hook(p, x, y, color, light=0, size=9):
    p.part(rect(x - size * .5, y, size, size * .7), color, light, rim=.25)
    pts = [(x, y + size * .7)] + [(x + sin(k * pi / 8) * size * .6 - 0, y + size * 1.7 - cos(k * pi / 8) * size * .6) for k in range(0, 13)]
    p.part(line(pts, max(1, size * .13)), color, light + .12)


def lamp(p, x, y, color, glow, light=0, drop=None, power=.55, r=70, shade=True):
    """Lámpara colgada de su cable, con pantalla y luz propia."""
    if drop is not None:
        p.part(line([(x, drop), (x, y)], .5), color, light - .3)
    if shade:
        p.part(poly((x - 3, y - 6), (x + 3, y - 6), (x + 9, y), (x - 9, y)), color, light, rim=.3)
    p.part(rect(x - 3, y, 6, 4), glow, .5)
    pool(p, x, y + 6, r, glow, power)


def shelf(p, x, y, w, color, rng, goods, light=0, deep=5, tall=15):
    """Un estante con sus cosas."""
    a = x + 3
    while a < x + w - 6:
        s = rng.uniform(4, 11)
        h, c, t = rng.uniform(.35, 1) * tall, goods[rng.integers(0, len(goods))], light + rng.uniform(-.2, .12)
        kind = rng.integers(0, 4)
        if kind == 0:
            p.part(rect(a, y - h, s, h), c, lambda u, v: t + .1 - .3 * v, rim=.2)
        elif kind == 1:
            p.part(oval(a + s / 2, y - h * .5, s / 2, h * .5), c, lambda u, v: t + .3 - .9 * np.hypot(u - .36, v - .3), rim=.1)
        elif kind == 2:
            p.part(poly((a, y), (a + s * .2, y - h * .7), (a + s * .35, y - h), (a + s * .65, y - h), (a + s * .8, y - h * .7), (a + s, y)), c, lambda u, v: t + round_(u, v) * .7, rim=.14)
        else:
            for k in range(int(s // 3)):
                p.part(rect(a + k * 3, y - h + (k % 2) * 2, 2, h - (k % 2) * 2), goods[(k + kind) % len(goods)], t, rim=.2)
        a += s + rng.uniform(1, 5)
    p.part(rect(x, y, w, deep), color, light + .1, planks(5, .1, 7), rim=.24, foot=.3)


def porthole(p, x, y, r, metal, glass, light=0, bolts=8):
    p.part(oval(x, y, r * 1.28), metal, lambda u, v: light + .2 - .5 * v, rim=.2)
    for k in range(bolts):
        a = k * 2 * pi / bolts
        p.part(oval(x + cos(a) * r * 1.14, y + sin(a) * r * 1.14, .9), metal, light + .45)
    p.part(oval(x, y, r), metal, light - .5)
    p.part(oval(x, y, r - 1.5), glass, lambda u, v: .2 - .4 * v)
    p.part(poly((x - r * .5, y - r * .1), (x - r * .1, y - r * .6), (x + r * .12, y - r * .6), (x - r * .36, y + r * .1)), glass, .55)


def cloth(p, x, y, w, h, color, light=0, folds=3, seed=1, wave=2):
    """Tela colgada, con pliegues."""
    pts = [(x, y), (x + w, y)] + [(x + w - k * w / 10, y + h + sin(k * 1.3 + seed) * wave) for k in range(11)]
    p.part(poly(*pts), color, lambda u, v: light + .2 * np.sin(u * folds * 2 * pi + seed) - .16 * v, grain(9, 60, .05), rim=.14)


def curtain(p, x, y, w, h, color, light=0, tie=True, side=1):
    """Cortina recogida a un lado."""
    pts = [(x, y), (x + side * w, y)]
    for k in range(9):
        t = k / 8
        pull = 1 - .62 * sin(min(1, t * 1.5) * pi / 2) if tie else 1
        pts.append((x + side * w * (pull + (.3 * max(0, t - .66) if tie else 0)), y + h * t))
    pts.append((x, y + h))
    p.part(poly(*pts), color, lambda u, v: light + .24 * np.sin(u * 22) - .1 * v, grain(8, 60, .04), rim=.1)
    if tie:
        p.part(rect(min(x, x + side * w * .42), y + h * .62, w * .42, 3), color, light + .45)


def hammock(p, x1, x2, y, sag, color, light=0, sleeper=None):
    pts = [(x1 + (x2 - x1) * t, y + sag * 4 * t * (1 - t)) for t in np.linspace(0, 1, 13)]
    low = [(x, yy + 9 * sin(pi * k / 12)) for k, (x, yy) in enumerate(pts)]
    p.part(poly(*pts, *reversed(low)), color, lambda u, v: light + .1 - .4 * v + .08 * np.sin(u * 40), rim=.2)
    if sleeper is not None:
        mx = (x1 + x2) / 2
        p.part(oval(mx + 3, y + sag * .86, (x2 - x1) * .2, 5), sleeper, light - .1, rim=.2)
        p.part(oval(mx - (x2 - x1) * .24, y + sag * .62, 5), sleeper, light + .05, rim=.2)


def coil(p, x, y1, y2, r, metal, wound, light=0, step=6):
    """Bobina: núcleo y vueltas de cobre."""
    column(p, x, r * 1.1, metal, light - .1, y1 - 4, y2 + 4, None, 5)
    for y in np.arange(y1, y2, step):
        p.part(rect(x - r, y, r * 2, step * .66), wound, lambda u, v: light + round_(u if p.side < 0 else 1 - u, v) + .1 - .3 * v, rim=.14)


def bars(p, x, y, w, h, color, n=6, light=0):
    for k in range(n + 1):
        p.part(rect(x + k * w / n - 1, y, 2, h), color, light + .1 * (k % 2), rim=.1)
    for f in (.12, .88):
        p.part(rect(x - 1, y + h * f, w + 2, 2), color, light + .1)
