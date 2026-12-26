"""Materias: cada una es un mapa de luz que se suma a la forma que la lleva."""
from functools import lru_cache

import numpy as np

from .noise import H, W, cells, fbm

Y, X = np.mgrid[0:H, 0:W]


def grain(seed=1, cols=40, amp=.16, squash=1.0):
    return (fbm(seed, cols, squash, 4) - .5) * 2 * amp


@lru_cache(maxsize=48)
def bricks(w=16, h=8, amp=.1, seed=2, joint=.22):
    row = Y // h
    x = (X + (row % 2) * (w // 2)) % w
    out = (cells(seed, w, h, True) - .5) * 2 * amp + grain(seed + 40, 40, amp * .6)
    out[(Y % h == h - 1) | (x == w - 1)] -= joint
    out[(Y % h == 0) & (x != w - 1)] += joint * .35
    return out.astype(np.float32)


@lru_cache(maxsize=48)
def planks(h=10, amp=.1, seed=3, upright=False, run=80):
    """Tablas con veta y juntas; de pie o acostadas."""
    a, b = (X, Y) if upright else (Y, X)
    veins = fbm(seed, 80 if upright else 6, .25 if upright else 14, 4)
    strip = a // h
    shade = np.random.default_rng(seed).random(W)[strip % (W // h if upright else W)]
    seam = (b + (strip * 37) % run) % run == 0
    out = (shade - .5) * 2 * amp + (veins - .5) * amp * 1.6
    out[a % h == h - 1] -= .24
    out[a % h == 0] += .1
    out[seam] -= .2
    return out.astype(np.float32)


@lru_cache(maxsize=48)
def panels(w=40, h=32, amp=.05, seed=4, rivets=True, joint=.2):
    """Chapa: planchas atornilladas, con chorreaduras de óxido."""
    x, y = X % w, Y % h
    out = (cells(seed, w, h) - .5) * 2 * amp + streaks(seed + 1, amp * 1.6)
    out[(x == 0) | (y == 0)] -= joint
    out[(x == 1) | (y == 1)] += joint * .5
    if rivets:
        out[((x == 4) | (x == w - 4)) & ((y == 4) | (y == h - 4))] += .22
        out[((x == 4) | (x == w - 4)) & ((y == 5) | (y == h - 3))] -= .14
    return out.astype(np.float32)


@lru_cache(maxsize=48)
def tiles(s=16, amp=.05, seed=5, joint=.16):
    x, y = X % s, Y % s
    out = (cells(seed, s, s) - .5) * 2 * amp + grain(seed, 20, amp)
    out[(x == s - 1) | (y == s - 1)] -= joint
    out[(x == 0) | (y == 0)] += joint * .5
    return out.astype(np.float32)


@lru_cache(maxsize=48)
def shingles(w=8, h=5, amp=.1, seed=6):
    row = Y // h
    x = (X + (row % 2) * (w // 2)) % w
    out = (cells(seed, w, h, True) - .5) * 2 * amp
    out[Y % h == h - 1] -= .2
    out[(x == w - 1) & (Y % h > 1)] -= .12
    out[Y % h == 0] += .1
    return out.astype(np.float32)


@lru_cache(maxsize=48)
def streaks(seed=7, amp=.12, cols=90):
    """Agua sucia que bajó por la pared durante años."""
    n = fbm(seed, cols, .12, 3)
    return ((n - .5) * 2 * amp).astype(np.float32)


@lru_cache(maxsize=48)
def strata(h=18, amp=.16, seed=8, tilt=0.0, wave=8):
    """Capas de tierra o de roca, cada una de una época."""
    y = Y + (fbm(seed, 4, 3) - .5) * wave * 2 + X * 0 + tilt * np.sin(X * 2 * np.pi / W) * 20
    layer = (y // h).astype(int)
    tone = np.random.default_rng(seed).random(80)[layer % 80]
    out = (tone - .5) * 2 * amp + (fbm(seed + 1, 30, 5, 3) - .5) * amp
    out[(y % h).astype(int) == 0] -= .14
    out[(y % h).astype(int) == 1] += .08
    return out.astype(np.float32)


@lru_cache(maxsize=48)
def rough(seed=9, cols=24, amp=.3, lean=(2, -2)):
    """Relieve de piedra o de montón: luz de un lado y sombra del otro."""
    n = fbm(seed, cols, 1, 5, .56)
    return np.clip((n - np.roll(np.roll(n, -lean[0], 1), -lean[1], 0)) * 5, -1, 1).astype(np.float32) * amp


def round_(u, v):
    """Luz de un cilindro parado, con el brillo a un tercio."""
    return .42 - 1.5 * np.abs(u - .34) ** 1.25


def lying(u, v):
    """Luz de un caño acostado."""
    return .4 - 1.5 * np.abs(v - .28) ** 1.2


def ball(u, v):
    return .55 - 1.5 * np.hypot(u - .36, v - .3)


def falling(top=.1, bottom=-.3):
    """Más claro arriba, más oscuro abajo."""
    return lambda u, v: top + (bottom - top) * v


def across(left=.15, right=-.2):
    return lambda u, v: left + (right - left) * u
