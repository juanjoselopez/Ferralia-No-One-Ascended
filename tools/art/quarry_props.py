"""Objetos del capítulo 6: la mina, el pueblo forrado en fieltro, los cristales y la estación que escucha."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from quarry import BRASS, CONCRETE, DARK, INK, MINT, PALE, ROCK, ROCK2, STEEL, YELLOW, art, box, quarry_critters, stone

WOOD, WOOD2, FELT, FELT2, FELT3, CREAM = "#8E6A48", "#6A4C36", "#C89448", "#5E7E78", "#94605C", "#F2E8D4"
CRYSTAL, CRYSTAL2, GLOWING = "#6A5AB8", "#8A78D8", "#B8FFF6"


def rough(w, h, color, seed, crack=None, glow=None):
    """Bloque de roca que ocupa todo su cuadro, con vetas o grietas."""
    rng, c = np.random.default_rng(seed), Canvas(w, h)
    c.part([box(0, 0, w, h)], color, shade=2)
    for _ in range(w * h // 150):
        x, y = rng.uniform(2, w - 6), rng.uniform(2, h - 5)
        c.flat([poly((x, y), (x + rng.uniform(4, 8), y + 1), (x + rng.uniform(3, 6), y + rng.uniform(3, 5)))], (ROCK2, PALE)[int(rng.integers(0, 2))])
    if crack:
        x, y = w / 2, 0
        while y < h:
            nx, ny = min(w - 3, max(3, x + rng.uniform(-6, 6))), y + rng.uniform(5, 9)
            c.flat([cap(x, y, nx, ny, 1.2)], crack)
            if glow:
                c.flat([cap(x, y, nx, ny, .5)], glow)
            x, y = nx, ny
    return c


def loose(k):
    """Trozo de techo a punto de soltarse: abajo ya se ve la grieta."""
    c = Canvas(30, 26)
    shapes = ((poly((1, 0), (29, 0), (27, 10), (20, 14), (16, 24), (10, 17), (4, 13)),), (poly((1, 0), (29, 0), (26, 13), (19, 22), (13, 15), (7, 19), (3, 9)),), (poly((1, 0), (29, 0), (28, 8), (22, 17), (15, 14), (9, 24), (2, 11)),))[k]
    c.part(list(shapes), ROCK, shade=4)
    c.crease([cap(6, 2, 12, 11, .7), cap(19, 1, 17, 12, .7), cap(12, 11, 17, 12, .6)], ROCK)
    c.flat([cap(1, 1, 29, 1, .8)], INK)
    return c.outline().image()


def strut(broken):
    c = Canvas(16, 64 if not broken else 20)
    if broken:
        c.part([poly((3, 20), (4, 7), (7, 11), (9, 4), (13, 10), (13, 20))], WOOD, shade=2)
        return c.outline().image()
    c.part([box(4, 4, 12, 64)], WOOD, shade=2)
    c.part([box(0, 0, 16, 5)], WOOD2, shade=1)
    c.crease([cap(7, 10, 7, 26, .5), cap(9, 32, 9, 56, .5)], WOOD)
    c.flat([cap(4, 30, 12, 34, 1), cap(4, 34, 12, 30, 1)], "#C8483A")
    return c.outline().image()


def cart():
    c = Canvas(64, 34)
    c.part([poly((4, 3), (60, 3), (54, 23), (10, 23))], "#7A5A4A", shade=4)
    c.part([box(2, 1, 62, 6)], STEEL, shade=1)
    c.rivets([(12, 12), (24, 12), (38, 12), (50, 12)], "#7A5A4A")
    c.part([stone(20, 2, 7, 1), stone(36, 2, 8, 2), stone(48, 2, 6, 0)], ROCK, shade=2, clip=c.mask([box(0, 0, 64, 3)]))
    for x in (18, 46):
        c.part([ell(x, 26, 6)], FELT, shade=1)      # Ruedas con funda de fieltro.
        c.part([ell(x, 26, 3)], DARK, shade=0)
    return c.outline().image()


def chime(on):
    c = Canvas(34, 46)
    a, b = ("#C8FFF8", "#8AF0F0") if on else (CRYSTAL2, CRYSTAL)
    for pts in (((2, 46), (4, 28), (9, 20), (13, 30), (13, 46)), ((21, 46), (22, 32), (27, 24), (32, 34), (32, 46)), ((9, 46), (9, 14), (16, 1), (24, 14), (25, 46))):
        c.part([poly(*pts)], b, shade=2)
        xs = [p[0] for p in pts]
        tip = min(pts, key=lambda p: p[1])
        c.flat([poly(tip, (max(xs) - 1, pts[-2][1] + 1), (max(xs) - 1, 45), (tip[0] + 1, 45))], a, c.px[..., 3] > 0)
    if on:
        c.flat([cap(16, 8, 16, 36, 1.2)], "#FFFFFF")
    return c.outline().image()


def crystal_bed(k):
    """Cristales mudos: de adorno, más apagados que los que cantan."""
    rng, c = np.random.default_rng(31 + k), Canvas(66, 40)
    for j in range(9):
        x, h, w = 6 + j * 6.4, rng.uniform(10, 34) * (1 - abs(j - 4) * .12), rng.uniform(3, 5)
        lean = (j - 4) * 1.4
        c.part([poly((x - w, 40), (x - w * .8 + lean, 42 - h), (x + lean, 38 - h), (x + w * .8 + lean, 43 - h), (x + w, 40))], ("#4E428E", "#5A4AA0", "#43397C")[j % 3], shade=2)
    return c.outline().image()


def horn():
    c = Canvas(38, 40)
    c.part([box(0, 14, 9, 26)], CONCRETE, shade=2)
    c.part([poly((8, 16), (16, 15), (32, 3), (32, 37), (16, 25), (8, 24))], BRASS, shade=4)
    c.part([ell(32, 20, 4, 17)], "#E0B864", shade=1)
    c.flat([ell(33, 20, 2.4, 13)], "#3A2A20")
    return c.outline().image()


def hush(state):
    """Micrófono de la puerta de silencio: el círculo se llena mientras nadie suena."""
    c = Canvas(34, 50)
    c.part([box(12, 26, 22, 50)], CONCRETE, shade=2)
    c.part([ell(17, 17, 14)], CONCRETE, shade=3)
    c.part([ell(17, 17, 9.6)], "#26302A", shade=0)
    c.flat([ell(17, 17, 6)], MINT if state else "#5A6A60")
    for k in range(3):
        c.flat([cap(12, 13 + k * 4, 22, 13 + k * 4, .5)], "#26302A")
    return c.outline().image()


def silence_sign():
    c = Canvas(54, 56)
    c.part([box(24, 20, 30, 56)], WOOD2, shade=1)
    c.part([poly((2, 5), (52, 3), (52, 27), (3, 29))], CREAM, shade=2)
    # Una boca y un dedo: se entiende sin leer.
    c.part([ell(18, 16, 8)], "#C8783A", shade=1)
    c.flat([cap(13, 18, 22, 18, 1)], "#4A2A24")
    c.flat([cap(18, 13, 18, 24, 1.5)], CREAM)
    c.flat([cap(18, 13, 18, 24, .9)], "#8A4A2A")
    for y in (11, 16, 21):
        c.flat([cap(31, y, 46 - y % 3 * 3, y - .4, .9)], "#8A3A34")
    return c.outline().image()


def hush_house(k):
    """Casa forrada: paredes de madera, acolchado cosido encima y medias en las patas."""
    c = Canvas(120, 112)
    cloth, wall, window = (FELT, FELT2, FELT3)[k], "#6A5248", "#FFD890"
    for x in (16, 98):
        c.part([box(x, 84, x + 6, 112)], WOOD2, shade=1)
        c.part([box(x - 2, 104, x + 8, 112)], cloth, shade=1)
    c.part([box(8, 40, 112, 92)], wall, shade=4)
    c.part([poly((2, 44), (22, 12), (98, 10), (118, 44))], cloth, shade=5)
    for x in range(14, 112, 14):
        c.crease([cap(x, 42, 60 + (x - 60) * .74, 14, .6)], cloth)
    c.part([poly((2, 42), (118, 42), (118, 52), (104, 58), (90, 51), (76, 58), (60, 51), (44, 58), (30, 51), (16, 58), (2, 52))], cloth, shade=2)
    for x in (18, 80):
        c.part([box(x, 62, x + 20, 82)], WOOD2, shade=0)
        c.flat([box(x + 2, 64, x + 18, 80)], window)
        c.flat([cap(x + 10, 64, x + 10, 80, .5), cap(x + 2, 72, x + 18, 72, .5)], WOOD2)
    c.part([box(48, 62, 70, 92)], cloth, shade=2)       # Una cortina en vez de puerta.
    c.crease([cap(54, 64, 53, 90, .6), cap(60, 64, 60, 90, .6), cap(66, 64, 66, 90, .6)], cloth)
    c.part([box(4, 90, 116, 96)], WOOD, shade=1)
    return c.outline().image()


def bell():
    c = Canvas(120, 118)
    c.part([box(4, 2, 116, 12)], WOOD, shade=2)
    for x in (8, 104):
        c.part([box(x, 10, x + 8, 118)], WOOD, shade=2)
        c.part([box(x - 3, 104, x + 11, 118)], FELT, shade=1)
    c.part([box(54, 10, 66, 22)], DARK, shade=1)
    c.part([poly((48, 24), (72, 24), (82, 44), (87, 74), (98, 90), (22, 90), (33, 74), (38, 44))], "#D8A040", shade=9)
    c.part([ell(60, 22, 13, 6)], "#D8A040", shade=2)
    c.part([cap(24, 89, 96, 89, 3.4)], "#F0C868", shade=1)
    for y in (46, 72):
        c.crease([cap(38 - (y - 46) * .16, y, 82 + (y - 46) * .16, y, .8)], "#D8A040")
    c.flat([cap(46, 34, 42, 64, 1.8, 1)], "#FFE6A0")
    c.flat([ell(60, 92, 26, 3)], "#4A3020")
    return c.outline().image()


def hands(k):
    """Manos amarillas pintadas en la roca: cuidado, escucha, aquí estoy, por aquí."""
    c = Canvas(38, 38)
    ink = "#F0C040"
    palm = [ell(18, 22, 7, 8)]
    fingers = {
        0: [cap(12 + j * 4, 16, 10 + j * 5, 5 + abs(j - 1.5) * 2, 1.9) for j in range(4)] + [cap(11, 22, 4, 17, 2)],
        1: [cap(12, 16, 11, 6, 1.9), cap(16, 15, 16, 4, 1.9), cap(24, 22, 31, 17, 2.4), cap(31, 17, 31, 10, 1.6)],
        2: [cap(18, 16, 18, 3, 2.2), cap(11, 22, 5, 20, 2)],
        3: [cap(22, 19, 35, 18, 2.2), cap(12, 17, 12, 9, 1.8)],
    }[k]
    c.flat(palm + fingers, ink)
    c.flat([cap(14, 24, 22, 24, .6), cap(15, 27, 21, 27, .5)], "#A87A20")
    rng = np.random.default_rng(k)
    for _ in range(12):      # Pintura vieja.
        c.flat([ell(rng.uniform(5, 33), rng.uniform(4, 32), rng.uniform(.5, 1.3), rng.uniform(.5, 1))], "#8A6A30", c.px[..., 3] > 0)
    return c.image()


def simple() -> dict:
    out = {f"looserock/{k}": loose(k) for k in range(3)} | {"strut/0": strut(False), "strut/1": strut(True), "cart": cart(), "chime/0": chime(False), "chime/1": chime(True), "horn": horn(), "hush/0": hush(0), "hush/1": hush(1)}
    out["markrock"] = rough(16, 64, ROCK, 5, "#8A3A2A", "#FFB050").outline().image().resize((16, 64), 0)
    out["hardrock"] = rough(16, 64, "#4E5060", 9).outline().image().resize((16, 64), 0)
    c = rough(48, 16, "#7E6A58", 12)
    c.flat([cap(0, 1, 48, 1, .9)], PALE)
    for x in (3, 43):
        c.dot(x, 6, STEEL, 2, 3)
    out["slab"] = c.outline().image()
    out |= {"sign/silence": silence_sign(), "bell": bell()} | {f"hushhouse/{k}": hush_house(k) for k in range(3)} | {f"hand/{k}": hands(k) for k in range(4)} | {f"crystalbed/{k}": crystal_bed(k) for k in range(2)}
    c = Canvas(48, 66)       # Boquete en la pared del campamento.
    c.part([poly((4, 66), (2, 40), (8, 18), (20, 4), (34, 6), (44, 22), (46, 46), (44, 66))], ROCK2, shade=3)
    c.flat([poly((10, 66), (9, 42), (14, 24), (22, 13), (32, 14), (38, 26), (40, 46), (38, 66))], "#120C16")
    c.part([stone(8, 62, 6, 1), stone(42, 62, 6.4, 3), stone(16, 64, 4, 0)], ROCK, shade=2)
    out["wallhole"] = c.outline().image()
    c = Canvas(84, 74)       # Puerta de Susurro: dos cortinas pesadas.
    c.part([box(2, 2, 82, 12)], WOOD, shade=2)
    for x in (2, 74):
        c.part([box(x, 10, x + 8, 74)], WOOD, shade=2)
    c.part([poly((10, 12), (44, 12), (38, 40), (30, 74), (10, 74))], FELT3, shade=4)
    c.part([poly((74, 12), (42, 12), (48, 40), (56, 74), (74, 74))], FELT3, shade=4)
    c.crease([cap(18, 14, 16, 72, .7), cap(27, 14, 23, 72, .7), cap(57, 14, 61, 72, .7), cap(66, 14, 68, 72, .7)], FELT3)
    out["feltdoor"] = c.outline().image()
    out["feltlamp"] = art(22, 62, ([cap(11, 62, 11, 18, 1.6)], WOOD2, 1), ([poly((3, 18), (19, 18), (16, 4), (6, 4))], "#FFD078", 2), ([poly((2, 6), (20, 6), (17, 1), (5, 1))], FELT, 1), ([box(7, 56, 15, 62)], FELT, 0))
    c = Canvas(60, 40)       # Cuerda con ropa y retazos.
    c.flat([cap(0, 3, 30, 8, .8), cap(30, 8, 60, 3, .8)], "#3A2E34")
    for x, w, h, color in ((6, 11, 22, FELT), (22, 10, 16, CREAM), (36, 12, 26, FELT2), (50, 8, 15, FELT3)):
        c.part([poly((x, 6), (x + w, 7), (x + w - 1, 6 + h), (x + 1, 5 + h))], color, shade=2)
    out["washline"] = c.outline().image()
    out["sockchair"] = art(26, 38, ([box(3, 1, 8, 24)], WOOD, 1), ([box(3, 19, 22, 24)], WOOD, 1), ([cap(5, 24, 5, 32, 1.4), cap(20, 24, 20, 32, 1.4)], WOOD, 0), ([box(2, 31, 9, 38), box(17, 31, 24, 38)], FELT2, 1))
    out["socktable"] = art(56, 34, ([box(2, 4, 54, 10)], WOOD, 2), ([cap(10, 10, 10, 26, 1.8), cap(46, 10, 46, 26, 1.8)], WOOD, 1), ([box(6, 25, 14, 34), box(42, 25, 50, 34)], FELT3, 1), ([ell(22, 3, 6, 2.6)], CREAM, 1), ([box(34, 0, 40, 5)], FELT2, 1))
    out["bundle"] = art(28, 24, ([ell(14, 15, 12, 8.6)], FELT2, 3), ([poly((9, 7), (6, 1), (14, 5), (21, 1), (18, 8))], FELT2, 1), ([cap(9, 8, 19, 8, 1)], CREAM, 0))
    out["soup"] = art(48, 46, ([ell(24, 26, 19, 13)], "#4A4650", 4), ([ell(24, 16, 17, 4.6)], "#C8803A", 1), ([cap(12, 38, 8, 45, 1.6), cap(36, 38, 40, 45, 1.6)], DARK, 0), ([ell(18, 16, 2, 1.2), ell(28, 15, 2.4, 1.4)], "#E8B050", 0))
    c = Canvas(96, 72)       # Marco de galería con su farol.
    for x in (6, 80):
        c.part([box(x, 6, x + 9, 72)], WOOD, shade=2)
    c.part([box(0, 0, 96, 9)], WOOD, shade=2)
    c.part([cap(14, 24, 30, 8, 2.4), cap(81, 24, 65, 8, 2.4)], WOOD2, shade=1)
    out["timberframe"] = c.outline().image()
    out["oreheap"] = art(72, 32, ([stone(18, 24, 12, 1)], ROCK, 3), ([stone(52, 23, 13, 3)], ROCK2, 3), ([stone(36, 18, 13, 2)], ROCK, 3), ([stone(26, 28, 6, 0), stone(62, 28, 5, 2)], PALE, 1), ([cap(30, 14, 40, 20, 1)], YELLOW, 0))
    c = Canvas(150, 210)     # Grúa de la cantera.
    for x in (20, 48):
        c.part([box(x, 24, x + 5, 210)], "#8A5A3C", shade=1)
    for y in range(30, 204, 20):
        c.flat([cap(23, y, 50, y + 18, 1), cap(50, y, 23, y + 18, 1)], "#6A4430")
    c.part([poly((2, 16), (146, 4), (146, 10), (2, 26))], "#B8763E", shade=2)
    c.part([box(2, 22, 16, 40)], "#5A5668", shade=3)
    c.part([box(26, 24, 46, 44)], YELLOW, shade=2)
    c.flat([box(31, 28, 42, 36)], "#3A4A5A")
    c.flat([cap(130, 10, 130, 70, .9)], DARK)
    c.part([cap(130, 70, 130, 76, 2.4), cap(130, 78, 136, 84, 2), cap(136, 84, 131, 90, 2, 1.4)], STEEL, shade=1)
    out["quarrycrane"] = c.outline().image()
    c = Canvas(64, 76)       # Litera de guardia, con los audífonos colgados.
    for y in (14, 44):
        c.part([box(4, y, 60, y + 6)], CONCRETE, shade=2)
        c.part([poly((6, y - 6), (56, y - 6), (58, y), (6, y))], "#8A9A8C", shade=1)
        c.part([ell(12, y - 7, 6, 3)], CREAM, shade=1)
    c.part([box(3, 2, 8, 76), box(56, 2, 61, 76)], "#5A665C", shade=1)
    out["makerbunk"] = c.outline().image()
    c = Canvas(76, 56)       # Mesa de escucha.
    c.part([box(3, 26, 73, 33)], CONCRETE, shade=2)
    c.part([cap(9, 33, 9, 56, 2.4), cap(67, 33, 67, 56, 2.4)], "#5A665C", shade=1)
    c.part([box(12, 6, 44, 26)], "#5A665C", shade=3)
    c.part([ell(22, 16, 6)], "#22302A", shade=0)
    c.flat([cap(22, 16, 25, 12, .7)], MINT)
    for k in range(3):
        c.dot(32 + k * 4, 11, (YELLOW, MINT, "#C8584A")[k], 2, 2)
        c.dot(32 + k * 4, 18, STEEL, 2, 3)
    c.part([cap(52, 22, 56, 14, 1.4), cap(56, 14, 62, 14, 1.4), cap(62, 14, 66, 22, 1.4)], DARK, shade=0)
    c.part([ell(52, 23, 3.4, 4), ell(66, 23, 3.4, 4)], BRASS, shade=1)
    out["listendesk"] = c.outline().image()
    c = Canvas(120, 96)      # La pared: marcas a la altura de una oreja y un agujero del ancho de un dedo.
    c.part([box(0, 0, 120, 96)], CONCRETE, shade=2)
    for x in range(0, 120, 40):
        c.crease([cap(x, 0, x, 96, .6)], CONCRETE)
    rng = np.random.default_rng(17)
    for _ in range(4):
        x, y = 34 + rng.uniform(-3, 3), 52 + rng.uniform(-3, 3)
        c.flat([ell(x, y, 8, 11)], "#6A766C", c.px[..., 3] > 0)
    for row in range(3):
        for j in range(17):
            c.flat([cap(56 + j * 3.4, 30 + row * 14, 56 + j * 3.4, 38 + row * 14, .6)], "#4A564C")
    c.flat([ell(34, 52, 2)], INK)
    out["earwall"] = c.outline().image()
    c = Canvas(34, 190)      # Columna donde se atasca la zapadora.
    c.part([box(4, 0, 30, 190)], CONCRETE, shade=5)
    c.part([box(0, 0, 34, 12), box(0, 176, 34, 190)], "#5A665C", shade=2)
    c.part([ell(17, 140, 10)], BRASS, shade=2)
    c.flat([ell(17, 140, 6)], "#2A322C")
    c.flat([box(4, 100, 30, 106)], YELLOW)
    out["earpillar"] = c.outline().image()
    c = Canvas(190, 150)     # La Quebrantadora, de cerca.
    c.part([poly((10, 150), (24, 40), (166, 40), (180, 150))], "#5E3A48", shade=8)
    c.part([box(18, 24, 172, 44)], STEEL, shade=3)
    for x in range(24, 172, 18):
        c.flat([poly((x, 34), (x + 9, 34), (x + 3, 44), (x - 6, 44))], YELLOW)
    c.part([box(48, 60, 142, 110)], "#2A1420", shade=0)
    for cx, r in ((78, 24), (114, 24)):
        teeth = [poly((cx + cos(a) * r * .8 - sin(a) * 4, 85 + sin(a) * r * .8 + cos(a) * 4), (cx + cos(a) * (r + 5), 85 + sin(a) * (r + 5)), (cx + cos(a) * r * .8 + sin(a) * 4, 85 + sin(a) * r * .8 - cos(a) * 4)) for a in [i * pi / 5 + (.3 if cx > 90 else 0) for i in range(10)]]
        c.part([ell(cx, 85, r), *teeth], STEEL, shade=3)
        c.part([ell(cx, 85, 8)], DARK, shade=1)
    c.part([box(60, 122, 130, 150)], "#3A2430", shade=1)
    out["crusher"] = c.outline().image()
    c = Canvas(96, 62)       # Mesa de Basalto: papeles que nadie contestó.
    c.part([box(3, 26, 93, 34)], "#7A4A3A", shade=2)
    c.part([box(8, 34, 34, 62), box(62, 34, 88, 62)], "#6A3E34", shade=3)
    for k, (x, y) in enumerate(((14, 25), (15, 22), (13, 19), (15, 16), (14, 13))):
        c.part([poly((x, y - 3), (x + 28, y - 3), (x + 28, y), (x, y))], CREAM if k % 2 else "#DCD0B4", shade=0)
    c.part([box(60, 12, 74, 26)], YELLOW, shade=2)
    c.flat([ell(67, 19, 3.4)], "#8A3A2A")
    out["bossdesk"] = c.outline().image()
    c = Canvas(200, 26)      # La viga.
    c.part([box(0, 4, 200, 22)], "#6A6A7C", shade=3)
    c.part([box(0, 2, 200, 7), box(0, 19, 200, 24)], STEEL, shade=1)
    c.rivets([(x, 13) for x in range(12, 196, 24)], "#6A6A7C")
    out["girder"] = c.outline().image()
    out["jack"] = art(34, 44, ([poly((4, 44), (9, 30), (25, 30), (30, 44))], "#C8483A", 3), ([box(13, 4, 21, 32)], STEEL, 2), ([box(8, 0, 26, 5)], DARK, 1), ([cap(24, 34, 33, 24, 1.6)], YELLOW, 0))
    out["bucket"] = art(24, 22, ([poly((3, 5), (21, 5), (18, 21), (6, 21))], "#7A8A9A", 3), ([ell(12, 5, 9, 2.4)], "#2A2E3A", 0), ([cap(3, 5, 12, 0, .8), cap(12, 0, 21, 5, .8)], STEEL, 0))
    out["telltale"] = art(26, 18, ([poly((2, 3), (24, 2), (23, 15), (3, 16))], CREAM, 2), ([cap(12, 2, 14, 9, .8), cap(14, 9, 11, 16, .8)], "#4A3A34", 0))
    return out


def items() -> dict:
    out = {}
    out["seismic"] = art(28, 28, ([poly((8, 9), (20, 9), (20, 26), (8, 26))], "#B8643A", 3), ([box(8, 14, 20, 18)], YELLOW, 0), ([box(11, 4, 17, 9)], STEEL, 1), ([cap(3, 16, 5, 20, .8), cap(25, 16, 23, 20, .8)], "#FFC860", 0))
    out["hammer"] = art(28, 28, ([cap(8, 25, 17, 11, 1.8)], WOOD, 1), ([poly((8, 7), (17, 1), (25, 13), (16, 18))], STEEL, 3), ([cap(12, 5, 20, 16, .9)], YELLOW, 0))
    out["chime"] = art(28, 28, ([poly((10, 26), (9, 12), (14, 2), (19, 12), (18, 26))], "#8AF0F0", 3), ([cap(3, 9, 5, 14, .8), cap(3, 19, 5, 14, .8), cap(25, 9, 23, 14, .8), cap(25, 19, 23, 14, .8)], "#FFE6B0", 0))
    out["telltale"] = art(26, 22, ([poly((3, 4), (23, 3), (22, 18), (4, 19))], CREAM, 2), ([cap(12, 3, 15, 10, .8), cap(15, 10, 11, 19, .8)], "#4A3A34", 0), ([cap(6, 8, 10, 8, .6), cap(17, 14, 20, 14, .6)], "#8A3A34", 0))
    out["hinge"] = art(26, 22, ([box(2, 4, 11, 18), box(15, 4, 24, 18)], BRASS, 2), ([cap(13, 3, 13, 19, 1.8)], STEEL, 1), ([ell(6, 8, 1), ell(6, 14, 1), ell(20, 8, 1), ell(20, 14, 1)], DARK, 0))
    out["shard"] = art(22, 28, ([poly((6, 26), (5, 10), (11, 1), (17, 11), (15, 26))], "#8AF0F0", 3), ([cap(10, 7, 9, 21, .8)], "#FFFFFF", 0))
    out["cap"] = art(30, 26, ([poly((5, 18), (6, 9), (15, 5), (24, 9), (25, 18))], FELT, 3), ([cap(3, 19, 27, 19, 2.4)], FELT3, 1), ([ell(7, 7, 2.6, 2.2), ell(23, 7, 2.6, 2.2)], "#3A2A30", 0), ([cap(13, 12, 17, 12, .7)], CREAM, 0))
    c = Canvas(28, 28)
    c.flat([ell(13, 17, 5.4, 6), *[cap(9 + j * 3, 13, 7 + j * 4, 4 + abs(j - 1.5) * 1.6, 1.4) for j in range(4)], cap(8, 17, 3, 13, 1.5)], "#F0C040")
    out["sign"] = c.outline().image()
    return out


def quarry_frames() -> dict:
    return quarry_critters() | {f"prop/{name}": image for name, image in simple().items()} | {f"item/{name}/0": image for name, image in items().items()}
