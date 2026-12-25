"""Capítulo 7: objetos de escenario de Química Verdín y lo que se recoge."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from quarry import art, box
from verdin import BLUE, CORK, DARK, GLASS, GREEN, INK, LEAF, LIQUIDS, STEEL, STEM, WHITE, tint, verdin_critters

GOWN, MEAN, MEAN2, WOOD, CREAM, WHITEWALL = "#B8C4AC", "#7E8C78", "#5E6A5A", "#8A6A4A", "#F0E8D4", "#E8ECE8"


def flower(size=1.0, seed=1, shut=False):
    """Flor que gira para mirar: el centro es un ojo."""
    c = Canvas(round(76 * size), round(120 * size))
    k, cx, cy = size, 38 * size, 34 * size
    c.part([cap(cx, cy + 8 * k, cx - 6 * k, 80 * k, 3 * k), cap(cx - 6 * k, 80 * k, cx - 2 * k, 120 * k, 3 * k, 4 * k)], STEM, shade=1)
    c.part([poly((cx - 5 * k, 88 * k), (cx - 30 * k, 74 * k), (cx - 18 * k, 96 * k)), poly((cx - 3 * k, 100 * k), (cx + 26 * k, 86 * k), (cx + 14 * k, 108 * k))], "#5AB8C8", shade=2)
    n = 9
    for i in range(n):
        a = i * 2 * pi / n + seed
        r = 23 * k
        c.part([ell(cx + cos(a) * r, cy + sin(a) * r * .86, 11 * k, 9 * k)], ("#E87AA8", "#F0A0C0")[i % 2], shade=2)
    c.part([ell(cx, cy, 17 * k, 15 * k)], "#FFF4D8", shade=2)
    if shut:
        c.flat([cap(cx - 11 * k, cy + 1, cx, cy + 5 * k, 1), cap(cx, cy + 5 * k, cx + 11 * k, cy + 1, 1)], INK)
    else:
        c.flat([ell(cx + 4 * k, cy, 9 * k)], "#4AA8B8")
        c.flat([ell(cx + 5 * k, cy, 5 * k)], INK)
        c.dot(cx + 2 * k, cy - 5 * k, "#FFFFFF", 3, 3)
    return c.outline().image()


def cart():
    """El carro de Verdín: toldo gris, cajas de frascos y ninguna marca."""
    c = Canvas(112, 72)
    c.part([box(8, 40, 100, 52)], "#5A5A50", shade=3)
    c.part([poly((10, 42), (14, 10), (92, 8), (98, 42))], "#8A9080", shade=5)
    for x in (32, 54, 76):
        c.crease([cap(x, 10, x - 2, 40, .7)], "#8A9080")
    c.part([poly((30, 40), (30, 22), (76, 22), (76, 40))], "#3A3A34", shade=0)
    for k in range(5):
        c.part([box(34 + k * 8, 28, 39 + k * 8, 39)], GLASS, shade=0)
        c.flat([box(34 + k * 8, 33, 39 + k * 8, 39)], (GREEN, WHITE, "#E8B8D0")[k % 3])
        c.part([box(35 + k * 8, 25, 38 + k * 8, 28)], CORK, shade=0)
    for x in (26, 82):
        c.part([ell(x, 57, 13)], "#4A4038", shade=2)
        c.part([ell(x, 57, 8)], "#7A6A58", shade=1)
        c.flat([cap(x - 7, 57, x + 7, 57, .8), cap(x, 50, x, 64, .8)], "#4A4038")
    c.part([cap(100, 46, 110, 50, 2)], "#5A5A50", shade=0)
    return c.outline().image()


def shower(on):
    c = Canvas(38, 76)
    c.part([cap(8, 76, 8, 8, 2.4), cap(8, 8, 24, 8, 2.4)], STEEL, shade=1)
    c.part([poly((18, 9), (32, 9), (35, 15), (15, 15))], "#A8B4C0", shade=1)
    c.part([ell(8, 40, 5)], "#4AA8E8", shade=1)
    c.flat([cap(4, 40, 12, 40, .8), cap(8, 36, 8, 44, .8)], "#E8F4FF")
    c.part([box(12, 72, 38, 76)], "#8A94A0", shade=1)
    if on:
        for k in range(6):
            c.flat([cap(16 + k * 3.4, 17 + k % 2 * 4, 15.6 + k * 3.6, 72, .6)], "#A8E0FA")
    return c.outline().image()


def house(k):
    """Casas de Promedio: todas la misma, con la puerta en otro lado."""
    c = Canvas(112, 96)
    c.part([poly((8, 32), (104, 32), (104, 96), (8, 96))], MEAN, shade=4)
    c.part([poly((2, 34), (12, 12), (100, 12), (110, 34))], MEAN2, shade=2)
    for x in range(20, 100, 13):
        c.crease([cap(x, 14, x - 3, 32, .6)], MEAN2)
    door = (20, 74)[k]
    window = (62, 22)[k]
    c.part([box(door, 52, door + 20, 96)], "#6E7A6A", shade=2)
    c.dot(door + 15, 74, "#C8C0A0", 2, 2)
    c.part([box(window, 50, window + 30, 72)], "#4A5648", shade=0)
    c.flat([box(window + 2, 52, window + 28, 70)], "#D8DCB0")
    c.flat([box(window + 14, 52, window + 16, 70), box(window + 2, 60, window + 28, 61)], "#4A5648")
    c.part([box(46, 16, 66, 28)], CREAM, shade=0)
    c.flat([box(52, 19, 60, 20), box(52, 19, 53, 22), box(52, 22, 60, 23), box(59, 22, 60, 25), box(52, 25, 60, 26)], "#5A6A5A")   # «5».
    return c.outline().image()


def gowns():
    c = Canvas(128, 62)
    c.part([cap(4, 62, 4, 4, 1.6), cap(124, 62, 124, 4, 1.6)], WOOD, shade=1)
    c.flat([cap(4, 6, 64, 11, .7), cap(64, 11, 124, 6, .7)], "#4A443A")
    for k, x in enumerate((12, 40, 68, 96)):
        y = 9 + (1, 2, 2, 1)[k]
        c.part([poly((x, y), (x + 20, y), (x + 23, y + 38), (x - 3, y + 38))], GOWN, shade=3)
        c.part([poly((x, y), (x - 6, y + 15), (x - 1, y + 17), (x + 3, y + 5)), poly((x + 20, y), (x + 26, y + 15), (x + 21, y + 17), (x + 17, y + 5))], GOWN, shade=1)
        c.flat([box(x + 6, y + 10, x + 14, y + 14)], CREAM)
        c.dot(x + 8, y + 11, "#5A6A5A", 4, 2)
    return c.outline().image()


def bed():
    return art(68, 34, ([box(2, 6, 6, 34), box(62, 14, 66, 34)], STEEL, 1), ([box(4, 18, 64, 27)], "#D8DCD0", 2), ([box(26, 15, 64, 25)], GOWN, 2), ([ell(15, 15, 9, 5)], CREAM, 2))


def pots(k):
    """Maceta enorme de invernadero."""
    c = Canvas(72, 112)
    c.part([poly((14, 80), (58, 80), (52, 112), (20, 112))], "#8A5A48", shade=4)
    c.part([box(10, 74, 62, 82)], "#A86E56", shade=2)
    rng = np.random.default_rng(20 + k)
    for i in range(7):
        a = -pi / 2 + (i - 3) * .42 + rng.uniform(-.1, .1)
        h = rng.uniform(38, 62)
        x, y = 36 + cos(a) * h * .55, 76 + sin(a) * h
        c.part([cap(36, 76, (36 + x) / 2 + rng.uniform(-6, 6), (76 + y) / 2, 2, 1.8), cap((36 + x) / 2, (76 + y) / 2, x, y, 1.8, 1)], LEAF, shade=0)
        c.part([ell(x, y, 11, 8)], (LEAF, "#4A8A5A", "#7AAA4A")[i % 3], shade=2)
        if (i + k) % 3 == 0:
            c.part([ell(x + 3, y - 2, 4)], "#F08AB0", shade=1)
    return c.outline().image()


def frame():
    """Costilla de invernadero con vidrios rotos."""
    c = Canvas(120, 150)
    c.part([cap(6, 150, 6, 50, 3), cap(6, 50, 40, 12, 3), cap(40, 12, 80, 12, 3), cap(80, 12, 114, 50, 3), cap(114, 50, 114, 150, 3), cap(6, 90, 114, 90, 2), cap(60, 12, 60, 90, 2)], "#C8D8CC", shade=1)
    for shape in (poly((10, 52), (40, 18), (56, 18), (56, 60), (30, 86), (10, 86)), poly((64, 18), (80, 18), (110, 52), (110, 60), (84, 86), (64, 86))):
        mask = c.mask([shape]) & (c.px[..., 3] == 0)
        c.px[mask] = (190, 232, 222, 60)
    c.part([cap(104, 150, 98, 110, 2, 1.4), cap(98, 110, 106, 70, 1.6, 1)], LEAF, shade=0)
    for x, y in ((99, 118), (103, 96), (106, 74)):
        c.part([ell(x, y, 5, 3.4)], LEAF, shade=1)
    return c.outline().image()


def tubes(w=160):
    """Tuberías de vidrio con los tres líquidos."""
    c = Canvas(w, 48)
    for k, color in enumerate((GREEN, BLUE, WHITE)):
        y = 8 + k * 15
        c.part([box(0, y - 6, w, y + 6)], GLASS, shade=0)
        c.flat([box(0, y - 3, w, y + 4)], color)
        c.flat([box(0, y - 4, w, y - 3)], "#FFFFFF")
        for x in range(10 + k * 9, w, 26):
            if k == 0:
                c.flat([ell(x, y + 1, 1.4)], tint(color, .6))
            elif k == 1:
                c.flat([cap(x - 4, y + 1, x + 3, y, .6)], tint(color, .6))
            else:
                c.dot(x, y, "#C8BCA8", 2, 2)
        for x in (0, w // 2, w - 5):
            c.part([box(x, y - 7, x + 5, y + 7)], STEEL, shade=1)
    return c.image()


def valve(color, open_):
    """Llave de un líquido: la rueda dice el color y el dibujo."""
    c = Canvas(34, 46)
    c.part([box(13, 0, 21, 46)], GLASS, shade=0)
    c.flat([box(15, 0, 19, 46)], LIQUIDS[color] if open_ else "#8A9890")
    c.part([box(8, 18, 26, 30)], STEEL, shade=1)
    a = pi / 4 if open_ else 0
    c.part([ell(17, 24, 11)], LIQUIDS[color], shade=1)
    c.part([ell(17, 24, 6.4)], DARK, shade=0)
    c.flat([cap(17 - cos(t) * 8, 24 - sin(t) * 8, 17 + cos(t) * 8, 24 + sin(t) * 8, 1.4) for t in (a, a + pi / 2)], tint(LIQUIDS[color], .3))
    if color == "green":
        c.flat([ell(17, 24, 2)], INK)
    elif color == "blue":
        c.flat([cap(14, 24, 20, 24, 1)], INK)
    else:
        c.dot(16, 23, INK, 1, 1)
        c.dot(18, 23, INK, 1, 1)
        c.dot(17, 25, INK, 1, 1)
    return c.outline().image()


def spout():
    return art(30, 26, ([box(10, 0, 20, 12)], STEEL, 1), ([poly((6, 10), (24, 10), (27, 18), (3, 18))], "#6A7484", 1), ([box(9, 18, 21, 22)], DARK, 0))


def foamwall():
    c = Canvas(26, 72)
    rng = np.random.default_rng(5)
    for y in range(6, 72, 8):
        for x in (7, 13, 19):
            c.part([ell(x + rng.uniform(-2, 2), y + rng.uniform(-3, 3), 6.4, 6)], WHITE, shade=2)
    c.crease([cap(6, 20, 14, 30, .7), cap(14, 30, 10, 42, .7), cap(18, 48, 12, 60, .7)], "#A89C88")
    return c.outline().image()


def lily():
    return art(48, 14, ([ell(24, 7, 23, 6)], "#7ACAC0", 2), ([cap(6, 7, 22, 6, .7), cap(27, 6, 42, 8, .7)], "#4A9A98", 0), ([ell(35, 5, 4.5, 3)], "#F08AB0", 1))


def chart():
    """La tabla de especies: le falta un renglón."""
    c = Canvas(96, 84)
    c.part([box(2, 2, 94, 82)], WOOD, shade=2)
    c.part([box(6, 6, 90, 78)], CREAM, shade=0)
    c.flat([box(6, 15, 90, 16)] + [box(6, 24 + k * 9, 90, 25 + k * 9) for k in range(6)] + [box(x, 6, x + 1, 78) for x in (34, 62)], "#A89C84")
    for k in range(5):
        c.flat([box(10, 19 + k * 9, 24 + k % 3 * 3, 21 + k * 9), box(40, 19 + k * 9, 52, 21 + k * 9), box(68, 19 + k * 9, 76 + k % 2 * 6, 21 + k * 9)], "#5A5248")
    c.flat([box(10, 9, 28, 12), box(38, 9, 56, 12), box(66, 9, 84, 12)], "#A84A3A")
    return c.outline().image()


def crates():
    c = Canvas(72, 58)
    for x, y in ((4, 32), (38, 32), (20, 8)):
        c.part([box(x, y, x + 30, y + 24)], WOOD, shade=2)
        for k in range(3):
            c.part([box(x + 4 + k * 8, y - 5, x + 9 + k * 8, y + 6)], GLASS, shade=0)
            c.part([box(x + 5 + k * 8, y - 8, x + 8 + k * 8, y - 5)], CORK, shade=0)
        c.crease([cap(x + 2, y + 12, x + 28, y + 12, .7)], WOOD)
    return c.outline().image()


def chairs(taken=False):
    """Cuatro asientos de embarque unidos por la misma barra."""
    c = Canvas(120, 44)
    c.part([box(6, 32, 114, 35)], "#9AA8A8", shade=1)
    c.part([cap(18, 34, 18, 43, 1.6), cap(102, 34, 102, 43, 1.6)], "#9AA8A8", shade=0)
    for k in range(4):
        x = 6 + k * 28
        c.part([poly((x, 4), (x + 22, 4), (x + 23, 24), (x + 1, 24))], "#7AC8C0" if (k != 2 or not taken) else "#E8A0B8", shade=2)
        c.part([poly((x - 1, 24), (x + 24, 24), (x + 26, 32), (x - 2, 32))], "#5AA8A4", shade=1)
    return c.outline().image()


def desk():
    c = Canvas(130, 72)
    c.part([box(4, 34, 126, 72)], WHITEWALL, shade=4)
    c.part([box(0, 28, 130, 36)], "#9ADAD0", shade=1)
    c.part([box(34, 0, 96, 20)], "#2E3E42", shade=1)
    c.flat([box(40, 5, 70, 7), box(40, 10, 84, 12), box(40, 14, 62, 15)], "#8AF0DC")
    c.part([cap(65, 20, 65, 29, 2)], STEEL, shade=0)
    c.part([box(14, 20, 24, 28)], CREAM, shade=0)
    return c.outline().image()


def fakeplant():
    c = Canvas(40, 66)
    c.part([poly((10, 48), (30, 48), (28, 66), (12, 66))], WHITEWALL, shade=2)
    for a in (-2.4, -1.9, -1.3, -.8):
        c.part([cap(20, 48, 20 + cos(a) * 16, 48 + sin(a) * 38, 2.6, .8)], "#6AC09A", shade=1)
    return c.outline().image()


def fountain():
    """Bebedero: el agua sale tibia y con gusto a menta."""
    return art(34, 54, ([box(9, 20, 25, 54)], WHITEWALL, 2), ([ell(17, 20, 15, 5)], "#C8D4D0", 2), ([ell(17, 19, 10, 2.6)], "#F0C8DC", 0), ([cap(26, 18, 26, 10, 1.4), cap(26, 10, 20, 9, 1.4)], STEEL, 0))


def column(mode):
    """Tramo de la Torre: vidrio con el calmante subiendo."""
    c = Canvas(64, 96)
    c.part([box(4, 0, 60, 96)], GLASS, shade=0)
    c.flat([box(9, 0, 55, 96)], "#F0A8C8" if mode else "#A8BCB8")
    if mode:
        for x, y, r in ((18, 14, 4), (38, 34, 6), (24, 58, 5), (46, 76, 4), (30, 88, 3)):
            c.flat([ell(x, y, r)], "#FFD8E8")
    c.flat([box(12, 0, 15, 96)], "#FFFFFF")
    for y in (0, 46, 90):
        c.part([box(0, y, 64, y + 6)], STEEL, shade=1)
        c.rivets([(6, y + 2), (30, y + 2), (56, y + 2)], STEEL)
    return c.image()


def panel():
    """Control de Verdín: tres salidas y una palanca."""
    c = Canvas(150, 92)
    c.part([box(4, 30, 146, 92)], "#5A6878", shade=4)
    for k, (color, x) in enumerate((("#E8B8D0", 26), ("#F0A8C8", 72), ("#F4F0E4", 118))):
        c.part([box(x - 9, 0, x + 9, 32)], GLASS, shade=0)
        c.flat([box(x - 6, 0, x + 6, 32)], color)
        c.part([ell(x, 48, 11)], "#2E3A46", shade=1)
        c.flat([cap(x, 48, x + 6, 42, 1)], "#F0C84A")
        c.part([box(x - 12, 64, x + 12, 74)], CREAM, shade=0)
        if k == 2:
            c.flat([box(x - 2, 65, x + 2, 73), box(x - 5, 68, x + 5, 71)], "#D84A4A")
    return c.outline().image()


def mirror_socket(broken=True):
    """Espejo roto del Yermo: queda el marco."""
    c = Canvas(40, 56)
    c.part([cap(20, 56, 20, 40, 3)], STEEL, shade=1)
    c.part([ell(20, 22, 18, 20)], "#A8805A", shade=2)
    c.part([ell(20, 22, 13, 15)], "#3A4A54", shade=0)
    c.flat([poly((8, 28), (15, 24), (13, 34)), poly((30, 12), (26, 18), (32, 21))], "#D8F4F0")
    return c.outline().image()


def items():
    out = {}
    out["seal"] = art(28, 28, ([poly((14, 2), (24, 7), (22, 20), (14, 26), (6, 20), (4, 7))], "#5EA84A", 3), ([poly((14, 7), (19, 14), (18, 19), (14, 21), (10, 19), (9, 14))], "#D8F8A8", 1))
    out["guard"] = art(28, 28, ([poly((14, 2), (25, 6), (23, 19), (14, 26), (5, 19), (3, 6))], "#A8BCD0", 3), ([poly((14, 5), (22, 8), (12, 22), (7, 17), (6, 8))], "#EAF6FF", 0), ([cap(20, 10, 26, 3, 1)], "#FFD060", 0))
    out["sleeve"] = art(24, 24, ([poly((4, 6), (15, 2), (22, 18), (13, 23))], GOWN, 2), ([cap(9, 11, 15, 9, .7), cap(11, 15, 17, 13, .7)], "#3A3A5A", 0))
    out["receipt"] = art(22, 24, ([poly((3, 2), (19, 3), (18, 22), (4, 21))], CREAM, 1), ([cap(6, 7, 15, 7, .6), cap(6, 10, 13, 10, .6)], "#7A6A5A", 0), ([ell(13, 16, 4.4)], "#C8505A", 0), ([ell(13, 16, 2.8)], CREAM, 0))
    out["order"] = art(22, 24, ([poly((3, 3), (18, 2), (19, 21), (4, 22))], "#D8ECE4", 1), ([cap(6, 7, 15, 7, .6), cap(6, 10, 15, 10, .6), cap(6, 13, 11, 13, .6)], "#4A6A6A", 0), ([poly((9, 20), (10, 15), (12, 19)), poly((13, 19), (15, 15), (16, 20))], "#C87A3A", 0))
    out["bigwrench"] = art(28, 28, ([cap(6, 24, 18, 10, 2.4)], "#D84A4A", 1), ([poly((14, 10), (15, 3), (20, 2), (18, 8), (22, 11), (27, 8), (26, 14), (19, 15))], STEEL, 2))
    return out


def scenery() -> dict:
    out = {"vialcart": cart(), "gownline": gowns(), "wardbed": bed(), "bigpot/0": pots(0), "bigpot/1": pots(1), "glassrib": frame(), "tubes": tubes(), "spout": spout(), "foamwall": foamwall(), "lilypad": lily(), "chart": chart(),
           "vialcrate": crates(), "calmchairs": chairs(), "calmchairs/saved": chairs(True), "boardingdesk": desk(), "fakeplant": fakeplant(), "drinkfount": fountain(), "stillcolumn/0": column(0), "stillcolumn/1": column(1), "verdinpanel": panel(), "brokenmirror": mirror_socket()}
    for i in range(2):
        out[f"washer/{i}"] = shower(i)
        out[f"meanhouse/{i}"] = house(i)
        for color in LIQUIDS:
            out[f"brewvalve/{color}/{i}"] = valve(color, i)
    out["eyeflower/0"], out["eyeflower/1"] = flower(1, 1), flower(1, 1, True)
    out["eyeflower/s"] = flower(.62, .3)
    out["noswim"] = art(34, 48, ([cap(17, 48, 16, 18, 1.8)], WOOD, 1), ([poly((2, 5), (31, 2), (32, 22), (3, 24))], CREAM, 2), ([ell(17, 13, 8)], "#D84A4A", 0), ([ell(17, 13, 5.6)], CREAM, 0), ([cap(12, 9, 22, 17, 1.2)], "#D84A4A", 0), ([cap(13, 15, 21, 15, .8)], INK, 0))
    out["bellpost"] = art(26, 78, ([cap(13, 78, 13, 14, 2.2)], MEAN2, 1), ([box(5, 4, 21, 22)], "#C8C4A8", 2), ([ell(13, 12, 5)], "#D8B04A", 1), ([ell(13, 12, 1.6)], INK, 0))
    out["compost"] = art(86, 34, ([ell(43, 30, 40, 16)], "#5A4A34", 5), ([ell(26, 22, 6, 4), ell(58, 20, 7, 4)], "#C85A7A", 1), ([cap(36, 24, 48, 16, 1), cap(62, 28, 70, 22, 1)], LEAF, 0))
    return {f"prop/{k}": v for k, v in out.items()} | {f"item/{k}/0": v for k, v in items().items()}


def verdin_frames() -> dict:
    return {**verdin_critters(), **scenery()}
