"""Fondos del capítulo 5: la Mancha, Candil, el Patio de tanques, el Ala Cerrada, las Torres de quema y el Pozo."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from woodland import girders
from world import BH, BW, disc, haze, sky, skyline, smoke

WRAP = (-BW, 0, BW)


def stars(px, seed, count, low=230):
    rng = np.random.default_rng(seed)
    for _ in range(count):
        px[rng.integers(4, low), rng.integers(0, BW), :3] = ((214, 224, 248), (160, 176, 220), (255, 240, 210))[int(rng.integers(0, 3))]
    return px


def towers(px, color, xs, base, fire=True):
    """Torres de quema a lo lejos, con su llama."""
    c = Canvas(BW, BH)
    c.px = px
    for x, h in xs:
        c.flat([poly((x - 5, base), (x - 2, base - h), (x + 2, base - h), (x + 5, base))] + [cap(x - 4, base - k, x + 4, base - k - 8, .7) for k in range(6, h - 8, 14)], color)
        if fire:
            y = base - h
            c.flat([poly((x - 9, y), (x - 11, y - 14), (x - 4, y - 9), (x + 1, y - 27), (x + 6, y - 11), (x + 12, y - 16), (x + 9, y))], "#E8703A")
            c.flat([poly((x - 5, y), (x - 5, y - 8), (x + 1, y - 16), (x + 6, y - 7), (x + 5, y))], "#FFC860")
    return c.px


def jacks(color, base, xs, ground):
    """Bombas que cabecean, en silueta."""
    c = Canvas(BW, BH)
    c.flat([poly((0, base), (BW, base), (BW, BH), (0, BH))], ground)
    for k, (x, s) in enumerate(xs):
        a = (-.35, .3, -.1, .42)[k % 4]
        shapes = [poly((x - 12 * s, base + 2), (x - 2 * s, base - 34 * s), (x + 2 * s, base - 34 * s), (x + 12 * s, base + 2)),
                  cap(x - cos(a) * 30 * s, base - 34 * s - sin(a) * 30 * s, x + cos(a) * 32 * s, base - 34 * s + sin(a) * 32 * s, 2.6 * s),
                  ell(x + cos(a) * 33 * s, base - 30 * s + sin(a) * 33 * s, 6 * s, 9 * s), ell(x - cos(a) * 30 * s, base - 34 * s - sin(a) * 30 * s, 7 * s, 6 * s)]
        c.flat([shape for shape in shapes], color)
    return c.px


def huts(color, light, base):
    """Casas sobre pilotes, una detrás de otra."""
    c = Canvas(BW, BH)
    for k in range(7):
        x, w, h = 20 + k * 92, 54, 40 + (k * 17) % 26
        c.flat([poly((x, base), (x, base - h), (x + w * .5, base - h - 20), (x + w, base - h), (x + w, base))] + [cap(x + 6 + d, base, x + 6 + d, base + 60, 2) for d in (0, 20, 42)], color)
        if light:
            c.dot(x + 12, base - h + 12, light, 9, 10)
            c.dot(x + 32, base - h + 12, light, 9, 10)
    c.flat([poly((0, base - 3), (BW, base - 3), (BW, base + 3), (0, base + 3))], color)
    return c.px


def tanks(color, dark, base):
    c = Canvas(BW, BH)
    for k in range(5):
        x, w, h = 10 + k * 130, 96 + (k % 2) * 18, 74 + (k * 23) % 40
        c.flat([poly((x, base + 60), (x, base - h), (x + w, base - h), (x + w, base + 60)), ell(x + w / 2, base - h, w / 2, 9)], color)
        c.flat([cap(x + 3, y, x + w - 3, y, 1) for y in range(int(base - h) + 20, base + 50, 26)], dark)
        c.flat([cap(x + w - 14, base - h, x + w - 14, base + 60, 1)], dark)
    c.flat([poly((0, base + 40), (BW, base + 40), (BW, BH), (0, BH))], color)
    return c.px


def corridor(wall, joint, frame):
    """Pared de azulejos con puertas cerradas y una franja de color a la altura de la mano."""
    c = Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, BH), (0, BH))], wall)
    c.flat([poly((x, 0), (x + 1, 0), (x + 1, BH), (x, BH)) for x in range(0, BW, 20)] + [poly((0, y), (BW, y), (BW, y + 1), (0, y + 1)) for y in range(0, BH, 20)], joint)
    c.flat([poly((0, 200), (BW, 200), (BW, 212), (0, 212))], frame)
    for x in range(60, BW, 160):
        c.flat([poly((x, 300), (x, 170), (x + 56, 170), (x + 56, 300))], frame)
        c.flat([poly((x + 5, 300), (x + 5, 175), (x + 51, 175), (x + 51, 300))], joint)
        c.flat([ell(x + 28, 200, 11)], wall)
    rng = np.random.default_rng(141)
    for _ in range(16):
        x, y, h = rng.uniform(0, BW), rng.uniform(0, 160), rng.uniform(30, 120)
        c.flat([cap(x + dx, y, x + dx, y + h, 2.6, 1) for dx in WRAP], "#141822")
    return c.px


def strata(colors, tilt):
    """Capas de tierra, cada una más vieja que la de arriba."""
    c = Canvas(BW, BH)
    step = BH / len(colors)
    for k, color in enumerate(colors):
        y = k * step
        points = [(x, y + sin(x / BW * 2 * pi + k) * tilt) for x in range(0, BW + 1, 16)]
        c.flat([poly(*points, (BW, BH), (0, BH))], color)
    return c.px


def buried(color, light):
    """Oficinas enterradas: pisos con ventanas, uno sobre otro."""
    c = Canvas(BW, BH)
    for x, w in ((0, 90), (250, 130), (520, 120)):
        c.flat([poly((x, 0), (x + w, 0), (x + w, BH), (x, BH))], color)
        for y in range(16, BH, 40):
            c.flat([poly((x + 10 + k * 26, y), (x + 26 + k * 26, y), (x + 26 + k * 26, y + 20), (x + 10 + k * 26, y + 20)) for k in range((w - 10) // 26)], light if (y // 40 + x) % 3 else "#2A2222")
    return c.px


def cavern(color, seed):
    """Estalactitas arriba y columnas de roca abajo."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, 40), (0, 40)), poly((0, 318), (BW, 318), (BW, BH), (0, BH))], color)
    for k in range(17):
        x, w, h = rng.uniform(0, BW), rng.uniform(12, 30), rng.uniform(30, 120)
        c.flat([poly((x - w + dx, 38), (x + w + dx, 38), (x + dx, 38 + h)) for dx in WRAP], color)
        c.flat([poly((x - w * 1.3 + 40 + dx, 320), (x + w * 1.3 + 40 + dx, 320), (x + 40 + dx, 320 - h * .5)) for dx in WRAP], color)
    return c.px


def oil_backdrops() -> dict:
    night = ["#0E0E1E", "#17162C", "#24203E", "#3A2A4A", "#5E3648", "#8E4A3E"]
    tar_sky = stars(sky(night), 151, 40, 110)
    far = [(90, 74), (128, 52), (430, 96), (468, 60), (560, 70)]
    candle = sky(["#5A3A54", "#7E4A54", "#A8604E", "#CC7E4E", "#E8A25C", "#F6C67C"])
    dark = stars(sky(["#070918", "#0B0E24", "#101632", "#161F42", "#1E2A52", "#283660"]), 153, 260, 300)
    yard = sky(["#141826", "#1C2434", "#283244", "#3A4254", "#5A4E58", "#8A5E50"])
    burn = sky(["#3A1626", "#6A2230", "#A03A30", "#D05E34", "#F08A44", "#FFBE6A"])
    ash = stars(sky(["#141424", "#1C1E32", "#282C44", "#363C54", "#464C62", "#565C70"]), 157, 90, 160)
    clear = stars(sky(["#121838", "#1C2650", "#2A3868", "#3E4E7E", "#58688E", "#7A86A0"]), 159, 120, 200)
    disc(clear, 500, 70, 16, "#F4F0E0", "#A0ACC8")
    near = [(40, 1.5), (210, 1.1), (330, 1.7), (520, 1.2)]
    small = [(20, .7), (110, .6), (250, .8), (360, .65), (470, .75), (590, .6)]
    base = haze(jacks("#2A2238", 262, small, "#2A2238"), "#5E3648", 250)
    return {
        "tar/sky": tar_sky, "tar/far": towers(base.copy(), "#1E182C", far, 264), "tarquiet/far": towers(base.copy(), "#1E182C", far, 264, False), "tar/near": jacks("#14101E", 312, near, "#14101E"),
        "candle/sky": candle, "candle/far": haze(huts("#6A3E44", "#FFE0A0", 250), "#D8925A", 262), "candle/near": skyline(161, "#4A2A38", 336, "dunes"),
        "candlenight/sky": dark, "candlenight/far": huts("#141A34", None, 250),
        "tank/sky": yard, "tank/far": towers(haze(tanks("#2C3646", "#222A38", 236), "#4A4854", 240), "#1E2432", [(70, 120), (350, 150), (610, 110)], 250), "tankquiet/far": towers(haze(tanks("#2C3646", "#222A38", 236), "#4A4854", 240), "#1E2432", [(70, 120), (350, 150), (610, 110)], 250, False), "tank/near": skyline(163, "#161C28", 300, "pipes"),
        "ward/sky": sky(["#1A2426", "#1E2A2C", "#223032", "#263638", "#2A3C3E", "#2E4244"]), "ward/far": corridor("#2C4042", "#223234", "#3A5654"), "ward/near": girders("#141C20"),
        "burn/sky": burn, "burn/far": towers(haze(smoke(skyline(165, "#7A2C30", 262, "factory"), [140, 420], 150, "#8A3A34"), "#D8683A", 240), "#5A2028", [(60, 170), (250, 210), (380, 150), (560, 190)], 280), "burn/near": girders("#3A161E"),
        "burnout/sky": ash, "burnout/far": towers(haze(skyline(165, "#3A3A4E", 262, "factory"), "#464C62", 240), "#262838", [(60, 170), (250, 210), (380, 150), (560, 190)], 280, False),
        "pit/sky": sky(["#2A2424", "#2E2626", "#302826", "#322A28", "#342C2A", "#362E2C"]), "pit/far": strata(["#3E3432", "#46382F", "#3A302E", "#4A3C30", "#403630", "#524436"], 9), "pit/near": buried("#231C1E", "#4A3A30"),
        "rock/sky": sky(["#161218", "#1C161C", "#241C20", "#2C2224", "#342A28", "#3C302C"]), "rock/far": haze(cavern("#4A3C34", 171), "#5A4A3E", 230), "rock/near": cavern("#1E181A", 173),
        "townclear/sky": clear,
    }
