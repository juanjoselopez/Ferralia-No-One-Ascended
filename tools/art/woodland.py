"""Fondos del capítulo 4: los Tocones, el Aserradero, el Bosque con Nombres, los Secaderos y la Casa Cardo."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from world import BH, BW, disc, haze, sky, skyline, smoke

WRAP = (-BW, 0, BW)


def stumps(seed, color, base, count, tall=0):
    """Hileras de tocones. En el fondo queda algún tronco en pie."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    c.flat([poly((0, base), (BW, base), (BW, BH), (0, BH))], color)
    for k in range(count):
        x, w = (k + rng.uniform(.1, .9)) * BW / count, rng.uniform(10, 24)
        h = rng.uniform(8, 18)
        c.flat([poly((x - w * .7 + dx, base + 4), (x - w * .5 + dx, base - h), (x + w * .5 + dx, base - h), (x + w * .7 + dx, base + 4)) for dx in WRAP], color)
        if tall and k % tall == 0:
            c.flat([cap(x + dx, base, x + 5 + dx, base - 90 - k * 3 % 40, 2.6, 1.2) for dx in WRAP] + [cap(x + 2 + dx, base - 50, x + 18 + dx, base - 64, 1.2, .6) for dx in WRAP], color)
    return c.px


def mill(px, color, light):
    """El Aserradero: techos en diente de sierra, chimenea y una rueda dentada enorme."""
    c = Canvas(BW, BH)
    c.px = px
    c.flat([poly((330, 300), (330, 214), (560, 214), (560, 300))] + [poly((330 + k * 46, 216), (330 + k * 46, 182), (376 + k * 46, 216)) for k in range(5)] + [poly((590, 300), (594, 130), (608, 130), (612, 300))], color)
    c.flat([ell(300, 262, 44)] + [poly((300 + cos(k * pi / 9) * 42, 262 + sin(k * pi / 9) * 42), (300 + cos(k * pi / 9 + .1) * 54, 262 + sin(k * pi / 9 + .1) * 54), (300 + cos(k * pi / 9 + .3) * 42, 262 + sin(k * pi / 9 + .3) * 42)) for k in range(18)], color)
    for k in range(6):
        c.dot(346 + k * 36, 236, light, 8, 6)
    return c.px


def girders(color):
    c = Canvas(BW, BH)
    c.flat([poly((x, 0), (x + 14, 0), (x + 14, BH), (x, BH)) for x in range(20, BW, 160)] + [poly((0, 70), (BW, 70), (BW, 84), (0, 84))], color)
    for x in range(20, BW, 160):
        c.flat([poly((x + 14, 84), (x + 58, 84), (x + 14, 132)), poly((x, 84), (x - 44, 84), (x, 132))], color)
    return c.px


def forest(seed, color, count, width, leaves, low=0):
    """Troncos que suben hasta perderse, con follaje arriba y matas abajo."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for k in range(count):
        x, w = (k + .5) * BW / count + rng.uniform(-8, 8), width * rng.uniform(.75, 1.3)
        c.flat([poly((x - w * .9 + dx, BH), (x - w * .5 + dx, 250), (x - w * .42 + dx, 0), (x + w * .42 + dx, 0), (x + w * .5 + dx, 250), (x + w * .9 + dx, BH)) for dx in WRAP], color)
    for k in range(count * 3):
        x, y, r = rng.uniform(0, BW), rng.uniform(-10, 54), rng.uniform(26, 52)
        c.flat([ell(x + dx, y, r, r * .55) for dx in WRAP], leaves)
    if low:
        for k in range(26):
            x, r = rng.uniform(0, BW), rng.uniform(14, 34)
            c.flat([ell(x + dx, low, r, r * .7) for dx in WRAP], leaves)
        c.flat([poly((0, low), (BW, low), (BW, BH), (0, BH))], leaves)
    return c.px


def beams_of_light(px, color):
    c = Canvas(BW, BH)
    for x, w in ((40, 26), (200, 40), (390, 24), (520, 44)):
        c.flat([poly((x + dx, 0), (x + w + dx, 0), (x + w * 2 - 70 + dx, BH), (x - 90 + dx, BH)) for dx in WRAP], color)
    hit = (c.px[..., 3] > 0) & ((np.indices((BH, BW)).sum(0) % 2) == 0)
    px[hit, :3] = c.px[hit, :3]
    return px


def ovens(color, glow):
    """Bocas de horno en fila, a media luz."""
    c = Canvas(BW, BH)
    c.flat([poly((0, 150), (BW, 150), (BW, BH), (0, BH))], color)
    for k in range(4):
        x = 40 + k * 160
        c.flat([poly((x, 300), (x, 230), (x + 20, 200), (x + 60, 200), (x + 80, 230), (x + 80, 300))], glow)
        c.flat([poly((x + 34, 150), (x + 38, 40), (x + 56, 40), (x + 60, 150))], color)
    return c.px


def blades(color):
    c = Canvas(BW, BH)
    for x, y, r in ((120, 120, 66), (440, 170, 88)):
        for k in range(5):
            a = k * 2 * pi / 5
            c.flat([poly((x + cos(a) * 8, y + sin(a) * 8), (x + cos(a - .24) * r, y + sin(a - .24) * r), (x + cos(a + .34) * r, y + sin(a + .34) * r))], color)
        c.flat([ell(x, y, 14)], color)
        c.flat([cap(x + cos(k * pi / 16) * (r + 8), y + sin(k * pi / 16) * (r + 8), x + cos((k + 1) * pi / 16) * (r + 8), y + sin((k + 1) * pi / 16) * (r + 8), 4) for k in range(32)], color)
    c.flat([poly((0, 320), (BW, 320), (BW, BH), (0, BH))], color)
    return c.px


def panels(color, line, frame):
    """Pared de madera con molduras y retratos de árboles."""
    c = Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, BH), (0, BH))], color)
    for x in range(0, BW, 80):
        c.flat([poly((x, 0), (x + 5, 0), (x + 5, BH), (x, BH))], line)
    c.flat([poly((0, 236), (BW, 236), (BW, 244), (0, 244)), poly((0, 40), (BW, 40), (BW, 45), (0, 45))], line)
    for k, x in enumerate((112, 272, 432, 592 - 80)):
        c.flat([poly((x, 90), (x + 56, 90), (x + 56, 170), (x, 170))], frame)
        c.flat([poly((x + 6, 96), (x + 50, 96), (x + 50, 164), (x + 6, 164))], "#2A2A30")
        c.flat([cap(x + 28, 160, x + 28, 130, 2.4), ell(x + 28, 122, 14 + k % 2 * 3, 16)], ("#5A7A4A", "#8A7A3A", "#4A6A5A", "#7A5A3A")[k])
    return c.px


def tall_windows(color):
    c = Canvas(BW, BH)
    c.flat([poly((x, 0), (x + 16, 0), (x + 16, BH), (x, BH)) for x in range(0, BW, 213)] + [poly((0, 330), (BW, 330), (BW, BH), (0, BH))], color)
    c.flat([poly((x + 16, 0), (x + 40, 0), (x + 28, 200), (x + 18, 300)) for x in range(0, BW, 213)], "#7A2A34")
    return c.px


def logs_wall(windows=((96, 130), (300, 130), (504, 130))):
    """Pared de troncos con ventanas al bosque."""
    c = Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, BH), (0, BH))], "#7A5238")
    for k, y in enumerate(range(0, BH, 20)):
        c.flat([poly((0, y), (BW, y), (BW, y + 3), (0, y + 3))], "#4E3226")
        c.flat([poly((0, y + 4), (BW, y + 4), (BW, y + 7), (0, y + 7))], "#946848")
        c.flat([ell(60 + (k * 173) % BW, y + 13, 6, 3), ell(400 + (k * 97) % 200, y + 13, 5, 2)], "#5E3E2C")
    for x, y in windows:
        c.flat([poly((x - 8, y - 8), (x + 72, y - 8), (x + 72, y + 80), (x - 8, y + 80))], "#3A241E")
        c.flat([poly((x - 5, y - 5), (x + 69, y - 5), (x + 69, y + 77), (x - 5, y + 77))], "#B08658")
    for x, y in windows:
        c.px[int(y):int(y + 72), int(x):int(x + 64)] = 0
    bars = Canvas(BW, BH)
    for x, y in windows:
        bars.flat([poly((x + 30, y), (x + 34, y), (x + 34, y + 72), (x + 30, y + 72)), poly((x, y + 34), (x + 64, y + 34), (x + 64, y + 38), (x, y + 38))], "#B08658")
    hit = bars.px[..., 3] > 0
    c.px[hit] = bars.px[hit]
    return c.px


def herbs(color, leaf):
    """Vigas del techo con ramos colgados a secar."""
    c = Canvas(BW, BH)
    c.flat([poly((0, 96), (BW, 96), (BW, 108), (0, 108))], color)
    for k in range(9):
        x = 40 + k * 71
        c.flat([cap(x, 108, x, 122, 1.4)], color)
        c.flat([cap(x, 122, x + dx, 140 + abs(dx) * -0.4, 2.6) for dx in (-9, -4, 0, 4, 9)], leaf[k % len(leaf)])
    return c.px


def wood_backdrops() -> dict:
    dusk = sky(["#6A7488", "#8E8E94", "#B4A898", "#D0BE9C", "#E4D2A6", "#EEE0B8"])
    disc(dusk, 470, 120, 20, "#FFF8E0", "#F4E4BC")
    inside = sky(["#2A1E22", "#3A2A28", "#4E3A30", "#64493A", "#7A5A44", "#8E6A4C"])
    green = beams_of_light(sky(["#A8D878", "#8CC86C", "#6CB064", "#4E9460", "#3A7A5A", "#2C6452"]), "#C4E890")
    ember = sky(["#1E161E", "#2C1E26", "#42262A", "#5E302C", "#7E3E30", "#A05038"])
    salon = sky(["#F0D8A0", "#E8C088", "#D8A070", "#B87A5C", "#8E5A50", "#6A4248"])
    far = mill(haze(stumps(121, "#8A8478", 262, 26, 7), "#C8B898", 250), "#7A746E", "#F0B060")
    night = sky(["#0C1230", "#121A3E", "#1A264E", "#24345E", "#30466C", "#3E5A78"])
    disc(night, 130, 80, 18, "#F0F0E0", "#8A98C0")
    rng = np.random.default_rng(131)
    for _ in range(120):
        night[rng.integers(4, 230), rng.integers(0, BW), :3] = (214, 224, 248)
    return {
        "deck/sky": night, "deck/far": haze(skyline(133, "#1E2C4E", 262, "dunes"), "#30466C", 236), "deck/near": skyline(135, "#141E38", 330, "dunes"),
        "stumps/sky": dusk, "stumps/far": smoke(far, [600], 126, "#A09A92"), "stumps/near": stumps(123, "#5E5448", 306, 12),
        "stumpsfree/far": haze(stumps(121, "#8A8478", 262, 26, 7), "#C8B898", 250), "stumpsfree/near": stumps(123, "#5E6A40", 306, 12),
        "mill/sky": inside, "mill/far": haze(skyline(125, "#4A342C", 236, "pipes"), "#6A4C3A", 200), "mill/near": girders("#2E2020"),
        "woods/sky": green, "woods/far": haze(forest(127, "#3E7A58", 13, 13, "#4A8A5A"), "#8CC86C", 210), "woods/near": forest(129, "#24503E", 7, 22, "#2C5E44", 330),
        "cabin/sky": green, "cabin/far": logs_wall(), "cabin/near": herbs("#3A241E", ("#5A7A42", "#8A7AA8", "#9A8A4A")),
        "kiln/sky": ember, "kiln/far": ovens("#3A2228", "#C8602E"), "kiln/near": blades("#22161E"),
        "manor/sky": salon, "manor/far": panels("#5E2E30", "#7A4038", "#C89A50"), "manor/near": tall_windows("#3A1A24"),
    }
