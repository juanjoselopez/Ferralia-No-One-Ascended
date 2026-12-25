"""Fondos del capítulo 6: el Tajo, Susurro, las Galerías mudas, la Geoda, Oído Nueve y la Veta."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from woodland import girders
from world import BH, BW, disc, haze, sky

WRAP = (-BW, 0, BW)


def benches(colors, base, seed):
    """La pared de enfrente: una montaña vaciada en escalones, con su camino en zigzag."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for k, color in enumerate(colors):
        y = base + k * 34
        points = [(x, y + round(sin(x / BW * 2 * pi * 2 + k * 1.7) * 5) + (k % 2) * 3) for x in range(0, BW + 1, 32)]
        steps = [p for (x, yy) in points for p in ((x, yy), (x + 31, yy))]
        c.flat([poly((0, BH), *steps, (BW, BH))], color)
    dark = colors[-1]
    for _ in range(46):   # Marcas de barreno.
        k = int(rng.integers(0, len(colors) - 1))
        x, y = rng.uniform(4, BW - 4), base + k * 34 + rng.uniform(10, 18)
        c.flat([cap(x, y, x, y + rng.uniform(6, 14), .6)], colors[min(k + 1, len(colors) - 1)])
    for x in (90, 300, 520):
        c.flat([cap(x, base + 40, x + 26, base + 40, .8), cap(x, base + 40, x, base + 74, .7), cap(x + 26, base + 40, x + 26, base + 74, .7)] + [cap(x, base + 46 + j * 8, x + 26, base + 46 + j * 8, .5) for j in range(4)], dark)
    return c.px


def cranes(color, base, xs, hook=True):
    """Grúas de celosía en silueta."""
    c = Canvas(BW, BH)
    c.flat([poly((0, base), (BW, base), (BW, BH), (0, BH))], color)
    for x, h, way in xs:
        top = base - h
        shapes = [cap(x - 7, base, x - 4, top, 1.4), cap(x + 7, base, x + 4, top, 1.4), cap(x - way * 26, top + 4, x + way * 92, top - 10, 1.6), cap(x, top - 22, x + way * 88, top - 10, .8), cap(x, top - 22, x - way * 24, top + 2, .8), cap(x, top, x, top - 22, 1.6),
                  poly((x - way * 30, top), (x - way * 18, top), (x - way * 18, top + 14), (x - way * 30, top + 14))]
        shapes += [cap(x - 6, y, x + 6, y + 10, .7) for y in range(int(top), int(base), 12)] + [cap(x + 6, y, x - 6, y + 10, .7) for y in range(int(top), int(base), 12)]
        if hook:
            shapes += [cap(x + way * 80, top - 9, x + way * 80, top + 46, .7), ell(x + way * 80, top + 50, 4)]
        c.flat(shapes, color)
    return c.px


def hush_town(wall, cloth, light):
    """Casas colgadas de la roca, todas envueltas en tela."""
    c = Canvas(BW, BH)
    for k in range(8):
        x, y, w = 8 + k * 82, 120 + (k * 47) % 90, 58
        c.flat([poly((x, y), (x + w, y), (x + w, y + 54), (x, y + 54)), poly((x - 4, y), (x + w / 2, y - 18), (x + w + 4, y)), cap(x + 6, y + 54, x - 2, y + 74, 1.4), cap(x + w - 6, y + 54, x + w + 2, y + 74, 1.4)], wall)
        c.flat([poly((x - 2, y + 2), (x + w + 2, y + 2), (x + w + 2, y + 14), (x + w * .75, y + 19), (x + w * .5, y + 13), (x + w * .25, y + 20), (x - 2, y + 13))], cloth[k % len(cloth)])
        c.flat([poly((x + 10, y + 24), (x + 22, y + 24), (x + 22, y + 40), (x + 10, y + 40)), poly((x + 36, y + 24), (x + 48, y + 24), (x + 48, y + 40), (x + 36, y + 40))], light)
        c.flat([cap(x + w, y + 30, x + 82, 120 + ((k + 1) * 47) % 90 + 30, .8)], wall)
    return c.px


def drapes(color, fold, seed):
    """Telas que cuelgan del techo de la cueva."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, 26), (0, 26))], color)
    for k in range(10):
        x, w, h = k * 64 + rng.uniform(-8, 8), rng.uniform(34, 56), rng.uniform(46, 110)
        for dx in WRAP:
            c.flat([poly((x + dx, 20), (x + w + dx, 20), (x + w - 5 + dx, h - 12), (x + w * .5 + dx, h), (x + 4 + dx, h - 16))], color)
            c.flat([cap(x + w * t + dx, 24, x + w * (.5 + (t - .5) * .8) + dx, h - 18, .7) for t in (.25, .5, .75)], fold)
    return c.px


def frames(color, dark, seed, near=False):
    """Marcos de madera de una galería, uno detrás de otro."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    step = 160 if near else 80
    for k, x in enumerate(range(20, BW, step)):
        r = 7 if near else 4
        top, base = (24, BH) if near else (96, 262)
        lean = rng.uniform(-5, 5)
        c.flat([cap(x + lean, top, x, base, r), cap(x + step * .7 - lean, top, x + step * .7, base, r), cap(x - 10, top, x + step * .7 + 10, top, r + 1), cap(x + lean, top + 34, x + 26, top, r * .6), cap(x + step * .7, top + 34, x + step * .7 - 26, top, r * .6)], color)
        if not near and k % 3 == 1:
            c.flat([cap(x + 28, top, x + 28, top + 18, .6), ell(x + 28, top + 24, 5, 6)], dark)
    if not near:
        c.flat([poly((0, 262), (BW, 262), (BW, BH), (0, BH)), poly((0, 0), (BW, 0), (BW, 92), (0, 92))], color)
    return c.px


def crystals(colors, seed, count, big):
    """Cristales que crecen del suelo y del techo."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for _ in range(count):
        x, h, w = rng.uniform(0, BW), rng.uniform(.4, 1) * big, rng.uniform(.10, .18) * big
        up = rng.random() < .55
        lean, color = rng.uniform(-.35, .35) * h, colors[int(rng.integers(0, len(colors)))]
        y, s = (BH, -1) if up else (0, 1)
        for dx in WRAP:
            tip = (x + lean + dx, y + s * h)
            c.flat([poly((x - w + dx, y), (x - w * .8 + lean * .75 + dx, y + s * h * .78), tip, (x + w * .8 + lean * .75 + dx, y + s * h * .8), (x + w + dx, y))], color)
            c.flat([poly((x + w * .1 + dx, y), (x + lean * .78 + dx, y + s * h * .78), tip, (x + w * .8 + lean * .75 + dx, y + s * h * .8), (x + w + dx, y))], tuple_hex(color, .22))
    return c.px


def tuple_hex(color, t):
    """El mismo color, más oscuro."""
    v = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(a + (b - a) * t):02X}" for a, b in zip(v, (18, 10, 44)))


def bunker(wall, joint, mouth):
    """Hormigón con bocinas empotradas y tuberías que las unen."""
    c = Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, BH), (0, BH))], wall)
    c.flat([poly((x, 0), (x + 1, 0), (x + 1, BH), (x, BH)) for x in range(0, BW, 80)] + [poly((0, y), (BW, y), (BW, y + 1), (0, y + 1)) for y in range(20, BH, 60)], joint)
    c.flat([cap(0, 92, BW, 92, 3), cap(0, 104, BW, 104, 2)], joint)
    for x in range(100, BW, 160):
        c.flat([cap(x, 92, x, 150, 3), ell(x, 176, 34)], joint)
        c.flat([ell(x, 176, 29)], wall)
        c.flat([ell(x, 176, 24)], joint)
        c.flat([ell(x, 176, 13)], mouth)
        c.flat([poly((x - 24, 232), (x + 24, 232), (x + 24, 238), (x - 24, 238)), poly((x - 14, 246), (x + 14, 246), (x + 14, 250), (x - 14, 250))], joint)
    return c.px


def ore(rock, gold, dark, seed):
    """Caverna atravesada por filones, con la Quebrantadora al fondo."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    c.flat([poly((0, 0), (BW, 0), (BW, 60), (0, 60)), poly((0, 262), (BW, 262), (BW, BH), (0, BH))], rock)
    for _ in range(15):
        x, w, h = rng.uniform(0, BW), rng.uniform(16, 40), rng.uniform(30, 90)
        c.flat([poly((x - w + dx, 58), (x + w + dx, 58), (x + dx, 58 + h)) for dx in WRAP] + [poly((x + 50 - w * 1.4 + dx, 264), (x + 50 + w * 1.4 + dx, 264), (x + 50 + dx, 264 - h * .7)) for dx in WRAP], rock)
    solid = c.px[..., 3] > 0
    for _ in range(9):
        x, y = rng.uniform(0, BW), rng.choice([rng.uniform(6, 50), rng.uniform(272, 330)])
        path = [(x + k * 14, y + sin(k * 1.3 + x) * 7) for k in range(6)]
        c.flat([cap(*a, *b, 1.6) for a, b in zip(path, path[1:])], gold, solid)
    # Dos ruedas dentadas que muelen una contra otra.
    for cx, r, off in ((250, 62, 0), (366, 54, .16)):
        teeth = [poly((cx + cos(a) * r * .9 - sin(a) * 9, 196 + sin(a) * r * .9 + cos(a) * 9), (cx + cos(a) * (r + 13), 196 + sin(a) * (r + 13)), (cx + cos(a) * r * .9 + sin(a) * 9, 196 + sin(a) * r * .9 - cos(a) * 9)) for a in [off + i * pi / 6 for i in range(12)]]
        c.flat([ell(cx, 196, r), *teeth], dark)
        c.flat([ell(cx, 196, r * .34)], rock)
        c.flat([ell(cx, 196, r * .16)], dark)
    c.flat([poly((190, 262), (214, 90), (400, 90), (424, 262), (408, 262), (388, 104), (228, 104), (206, 262))], dark)
    return c.px


def quarry_backdrops() -> dict:
    day = sky(["#5C6C8C", "#8490A2", "#B4AAA4", "#DEC29E", "#F0D6A6", "#F6E4BC"])
    disc(day, 470, 96, 20, "#FFF6DC", "#F0D8A8")
    return {
        "quarry/sky": day,
        "quarry/far": haze(benches(["#BCA488", "#A88E70", "#92785C", "#7E644C", "#6A5240"], 176, 181), "#E0C49C", 262),
        "quarry/near": cranes("#4E4038", 338, [(96, 150, 1), (420, 190, -1), (590, 120, 1)]),
        "felt/sky": sky(["#2E2A3A", "#3A3244", "#4A3C4A", "#5E4A4E", "#745A52", "#866A56"]),
        "felt/far": haze(hush_town("#4C3E44", ("#A8784A", "#5E7A74", "#8E5A58", "#7A6E94"), "#F0C878"), "#6A5450", 210),
        "felt/near": drapes("#2C2632", "#3C3442", 183),
        "shaft/sky": sky(["#16120F", "#1C1713", "#241D18", "#2C241D", "#322A22", "#3A3026"]),
        "shaft/far": frames("#46382C", "#E8B060", 185),
        "shaft/near": frames("#1C1613", "#1C1613", 187, True),
        "geode/sky": sky(["#120E2A", "#1A1440", "#241C56", "#2E2668", "#383278", "#424088"]),
        "geode/far": haze(crystals(["#5A48A0", "#4E6AB4", "#6E4AA0", "#3E86A8"], 189, 34, 170), "#3A3478", 180),
        "geode/near": crystals(["#1C1640", "#221A4A", "#181438"], 191, 20, 130),
        "listen/sky": sky(["#1E2622", "#222A26", "#262F2A", "#2A342E", "#2E3932", "#323E36"]),
        "listen/far": bunker("#37423B", "#2A332D", "#161C18"),
        "listen/near": girders("#171C19"),
        "vein/sky": sky(["#1E0C18", "#2C1020", "#3E1628", "#561E2E", "#702A32", "#8A3A34"]),
        "vein/far": haze(ore("#5A2434", "#E0A048", "#2E121E", 193), "#7A2E34", 220),
        "vein/near": girders("#1E0E16"),
    }
