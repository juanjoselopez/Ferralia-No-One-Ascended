"""La llama eterna de Candil, animada: encendida (burn) y ahogándose (low). La torre va aparte, en prop/eternal.

El fuego se calcula: una silueta que se afina hacia arriba, un vaivén que crece con la altura y un ruido que sube.
El ruido recorre una vuelta exacta en cada ciclo, así que el último cuadro empalma con el primero.
Cada cuadro se apoya por el centro de abajo en la boca de la torre.
"""
from math import pi

import numpy as np
from PIL import Image

W, H = 110, 128
FRAMES = {"burn": 12, "low": 8}
"""Cuánto fuego hace falta para cada color, de afuera hacia adentro. Son los del dibujo fijo."""
BANDS = ((.0, "#E8602A"), (.17, "#F88F2F"), (.34, "#FFB03A"), (.52, "#FFC662"), (.72, "#FFF0B4"))
"""Alto de la llama en px, cuánto se mece y cuánto la desgarra el ruido.
Lenguas: corrimiento de la base, hacia dónde se abre la punta, parte del alto, medio ancho y adelanto en el ciclo.
Jirones: fuego que se suelta. Corrimiento, dónde nace (parte del alto), cuánto sube, radio y adelanto."""
SHAPES = {
    "burn": dict(high=116, sway=7, tear=.5,
                 tongues=((0, 0, 1, 19, 0), (-10, -13, .7, 13, .35), (11, 12, .8, 13, .62), (-15, -22, .42, 9, .8), (16, 22, .5, 9, .18)),
                 licks=((-15, .66, .3, 5.4, .1), (13, .8, .26, 4.6, .55), (2, .92, .16, 4, .85))),
    "low": dict(high=50, sway=5, tear=.5,
                tongues=((0, 0, 1, 11, 0), (-8, -6, .55, 7, .4), (9, 6, .62, 7, .7)),
                licks=((4, .85, .5, 3.2, .3),)),
}


def noise(x, y, turn, seed):
    """Ruido suave que sube. `y` da la vuelta cada 1, y `turn` (de 0 a 1) lo corre una vuelta entera."""
    rng = np.random.default_rng(seed)
    cols, rows = 9, 5
    grid = rng.random((rows, cols + 1))
    v = ((y + turn) % 1) * rows
    u = np.clip((x + 1) / 2, 0, .999) * cols
    i, j = np.floor(v).astype(int), np.floor(u).astype(int)
    a, b = v - i, u - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    g = lambda r, c: grid[r % rows, np.minimum(c, cols)]
    return (g(i, j) * (1 - b) + g(i, j + 1) * b) * (1 - a) + (g(i + 1, j) * (1 - b) + g(i + 1, j + 1) * b) * a


def frame(kind, k):
    shape, turn = SHAPES[kind], k / FRAMES[kind]
    high, sway = shape["high"], shape["sway"]
    y, x = np.mgrid[0:H, 0:W].astype(float)
    x -= (W - 1) / 2
    heat = np.full((H, W), -1.0)
    for base, lean, part, half, ahead in shape["tongues"]:
        t = turn + ahead
        up = (H - y) / (high * part * (1 + .07 * np.sin(2 * pi * t)))          # 0 en la boca, 1 en la punta
        mid = base + lean * up ** 1.5 + sway * up * (np.sin(2 * pi * (t - up * .5)) + .4 * np.sin(4 * pi * (t - up * .35)))
        across = (x - mid) / half
        body = np.clip(.84 + 1.1 * up, 0, 1.1) * np.clip(1.06 - up, 0, 1) ** .6 - np.abs(across) * .8   # panza baja, punta fina
        torn = noise(across * .5, up * .6 * part, t, 3) * .68 + noise(across * .85 + .1, up * 1.2 * part, t * 2, 8) * .42
        one = body - shape["tear"] * (.2 + up) * torn
        one[up > 1.1] = -1
        heat = np.maximum(heat, one + (0 if part == 1 else -.06))
    for base, born, climb, radius, ahead in shape["licks"]:
        t = (turn + ahead) % 1
        r = radius * np.sin(pi * min(1, t * 1.15 + .02))                       # nace de la llama, se estira y se apaga
        if r < 1.2:
            continue
        cy, cx = H - high * (born + climb * t), base + sway * np.sin(2 * pi * (t - .2))
        drop = 1 - np.hypot((x - cx) / r, (y - cy) / (r * np.where(y < cy, 2.3, 1.2)))
        heat = np.maximum(heat, drop * .5)
    image = np.zeros((H, W, 4), np.uint8)
    for least, color in BANDS:
        image[heat > least] = (*bytes.fromhex(color[1:]), 255)
    return Image.fromarray(tidy(image), "RGBA")


def tidy(image):
    """Borra los puntos sueltos: una chispa de un píxel en un solo cuadro se ve como suciedad."""
    solid = image[..., 3] > 0
    around = sum(np.roll(np.roll(solid, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - solid
    image[solid & (around < 3)] = 0
    return image


def flame_frames() -> dict:
    return {f"fx/eternal/{kind}/{k}": frame(kind, k) for kind, count in FRAMES.items() for k in range(count)}
