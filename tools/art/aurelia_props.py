"""Capítulo 12: lo que hay en la casa Vantorre, y lo que queda un año después."""
from math import cos, pi, sin

from aurelia import COPPER, CREAM, GOLD, HOT, INK, LEAF, LIT, SILVER, STEEL, WINE, china, hedge, household, index, leaves, plate
from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import box
from voltage import tint

WOOD, DARKWOOD, PAPER, STONE, BLUE = "#8A5A38", "#5E3A2C", "#EFE8D4", "#B8BCC4", "#4E7AB0"


def done(c):
    return c.outline().image()


def socket(look, on):
    """Tomas de la casa. Encendidas o no, se reconoce para qué era cada una."""
    glow = LIT if on else "#5E6474"
    if look == "fountain":
        c = Canvas(58, 50)
        c.part([poly((4, 36), (54, 36), (48, 49), (10, 49))], STONE, shade=4)
        c.part([ell(29, 36, 26, 4)], tint(STONE, .2), shade=1)
        c.flat([ell(29, 36, 22, 2.6)], "#7AD0E8" if on else "#5A6A78")
        c.part([cap(29, 35, 29, 20, 3)], STONE, shade=1)
        c.part([ell(29, 19, 11, 4)], tint(STONE, .1), shade=2)
        c.part([ell(29, 11, 5)], glow, shade=1)
        if on:
            for d in (-1, 1):
                c.flat([cap(29 + d * 4, 9, 29 + d * 11, 14, 1.2), cap(29 + d * 11, 14, 29 + d * 14, 26, 1.1), cap(29 + d * 14, 26, 29 + d * 14, 34, .9)], "#BFF0FA")
        return done(c)
    c = Canvas(34, 52)
    if look == "lamp":
        c.part([poly((11, 51), (23, 51), (20, 46), (14, 46))], GOLD, shade=1)
        c.part([cap(17, 46, 17, 26, 1.8)], GOLD, shade=0)
        c.part([poly((5, 28), (29, 28), (24, 8), (10, 8))], "#E8A05A" if on else "#7A6A6A", shade=3)
        c.flat([ell(17, 20, 5, 6)], HOT if on else "#5A5058")
        c.part([ell(17, 6, 2.4)], GOLD, shade=0)
    elif look == "stove":
        c.part([box(4, 18, 30, 50)], "#4A4452", shade=4)
        c.part([box(2, 14, 32, 20)], STEEL, shade=1)
        c.part([ell(17, 34, 9, 8.4)], INK, shade=0)
        c.flat([ell(17, 35, 7, 6.4)], "#FF9A4A" if on else "#3A3440")
        if on:
            c.flat([poly((11, 39), (14, 30), (17, 35), (20, 28), (23, 39))], LIT)
        c.part([cap(17, 14, 17, 2, 3)], STEEL, shade=1)
    elif look == "fan":
        c.part([box(8, 40, 26, 51)], DARKWOOD, shade=2)
        c.part([ell(17, 23, 15)], STEEL, shade=1)
        c.part([ell(17, 23, 12.4)], "#2E3444", shade=0)
        for k in range(4):
            a = k * pi / 2 + (.5 if on else 0)
            c.part([poly((17, 23), (17 + cos(a) * 11, 23 + sin(a) * 11), (17 + cos(a + .8) * 9, 23 + sin(a + .8) * 9))], "#8AE0D0" if on else "#6A7484", shade=0)
        c.part([ell(17, 23, 3.4)], glow, shade=0)
    else:   # Junto a una puerta: un nicho con una mano grabada.
        c.part([poly((4, 51), (4, 12), (10, 3), (24, 3), (30, 12), (30, 51))], "#6E6A88", shade=4)
        c.part([ell(17, 18, 9.4)], INK, shade=0)
        c.part([ell(17, 18, 7.4)], glow, shade=2)
        if on:
            c.flat([ell(17, 18, 4)], HOT)
        c.flat([cap(12, 36, 22, 36, 1), cap(12, 41, 22, 41, 1), cap(12, 46, 19, 46, 1)], GOLD if on else "#4E4A64")
    return done(c)


def topiary(k):
    """Árboles con forma de animales que nadie de la casa vio nunca."""
    c = Canvas(64, 76)
    c.part([poly((16, 75), (48, 75), (45, 60), (19, 60))], "#A86A4A", shade=3)
    c.part([box(14, 57, 50, 62)], tint("#A86A4A", .14), shade=1)
    g = "#4A8E52"
    if k == 0:   # Un pájaro.
        leaves(c, 32, 46, 14, 13, g, 1, 18)
        leaves(c, 41, 28, 8, 8, g, 2, 8)
        c.part([poly((48, 26), (58, 29), (48, 32))], tint(g, .2), shade=0)
        c.part([poly((20, 42), (4, 32), (12, 50))], g, shade=2)
    elif k == 1:   # Un conejo.
        leaves(c, 32, 46, 13, 13, g, 3, 18)
        leaves(c, 33, 27, 10, 9, g, 4, 10)
        for d in (-1, 1):
            c.part([cap(33 + d * 5, 20, 33 + d * 8, 4, 3.6, 2.4)], tint(g, .1), shade=2)
    elif k == 2:   # Una espiral.
        for r in range(6):
            leaves(c, 32 + (3 if r % 2 else -3), 54 - r * 9, 15 - r * 2, 5, g, r, 9)
    else:   # Tres bolas.
        for y, r in ((48, 14), (28, 11), (12, 8)):
            leaves(c, 32, y, r, r * .9, g, y, 14)
    return done(c)


def manager(k):
    """Los ocho gerentes al óleo. Todos están un poco torcidos."""
    from PIL import Image
    c = Canvas(44, 56)
    coat, face, extra = (("#8A3A44", "#D88A5A", "#F0D0B0"), ("#3E6A8A", "#6E8A7A", "#C8D8C8"), ("#4E7A44", "#A07A54", "#E0C8A0"), ("#3A3448", "#7A6A78", "#D0C8D0"),
                         ("#8A6A3E", "#8E847C", "#D8D0C4"), ("#5A8A84", "#B8C08A", "#F0F0D0"), ("#5E4A8A", "#C8A860", "#F0E0B0"), ("#34507A", "#B09A8A", "#F0E8DC"))[k]
    c.part([box(4, 4, 40, 52)], GOLD, shade=3)
    c.part([box(9, 9, 35, 47)], ("#4A5A54", "#5A4A4E", "#4A4A64")[k % 3], shade=1)
    c.part([poly((9, 47), (13, 34), (31, 34), (35, 47))], coat, shade=2)
    c.part([poly((18, 34), (27, 34), (22, 41))], CREAM, shade=0)
    c.part([ell(22, 24, 7.4 + k % 3, 8.4)], face, shade=3)
    if k % 4 == 0:
        c.part([poly((14, 20), (12, 11), (19, 16)), poly((30, 20), (32, 11), (25, 16))], face, shade=1)
    elif k % 4 == 1:
        c.part([box(13, 12, 31, 17), box(16, 9, 28, 14)], coat, shade=1)
    elif k % 4 == 2:
        c.part([cap(15, 15, 11, 10, 2), cap(29, 15, 33, 10, 2)], extra, shade=0)
    else:
        c.part([ell(14, 19, 4, 5), ell(30, 19, 4, 5)], face, shade=1)
    c.part([ell(24, 28, 4, 2.6)], extra, shade=0)
    c.dot(19, 23, INK, 2, 2)
    c.dot(26, 23, INK, 2, 2)
    return c.outline().image().rotate((5, -4, 7, -6, 4, -7, 6, -3)[k], Image.NEAREST, expand=True)


def door12(k):
    """Las puertas de la casa: jardín, biblioteca, servicio, carruajes y la de arriba."""
    c = Canvas(58, 74)
    color = ("#4E8A5A", "#7A5236", "#5E7A8A", "#7A5490", "#7A2E38")[k]
    c.part([poly((2, 74), (2, 20), (10, 6), (29, 0), (48, 6), (56, 20), (56, 74))], GOLD, shade=3)
    c.part([poly((7, 74), (7, 22), (14, 11), (29, 5), (44, 11), (51, 22), (51, 74))], color, shade=3)
    c.crease([cap(29, 6, 29, 74, .8)], color)
    for x in (12, 33):
        c.part([box(x, 26, x + 13, 44), box(x, 49, x + 13, 68)], tint(color, .12), shade=1)
    c.part([ell(25, 48, 2.2), ell(33, 48, 2.2)], GOLD, shade=0)
    icon = {0: [ell(29, 17, 5), cap(29, 17, 29, 23, 1)], 1: [box(23, 13, 35, 21)], 2: [ell(29, 17, 6, 4)], 3: [ell(25, 19, 3), ell(33, 19, 3), box(22, 12, 36, 17)], 4: [poly((29, 11), (35, 21), (23, 21))]}[k]
    c.part(icon, GOLD, shade=0)
    return done(c)


def simple():
    """Todo lo demás."""
    out = {}

    def add(name, w, h, paint):
        c = Canvas(w, h)
        paint(c)
        out[f"prop/{name}"] = done(c)

    def flowercrate(c):
        c.part([box(2, 20, 42, 36)], WOOD, shade=3)
        c.crease([cap(2, 28, 42, 28, .8)], WOOD)
        for k in range(9):
            x, y = 5 + k * 4.4, 14 - (k * 5) % 7
            c.part([cap(x, 20, x, y, .9)], LEAF, shade=0)
            c.part([ell(x, y, 3.6)], ("#E86A7A", "#F8D070", "#F0F0F0", "#C88AE0")[k % 4], shade=1)
    add("flowercrate", 44, 38, flowercrate)

    def cablecar(c):
        c.part([cap(48, 0, 48, 22, 2)], STEEL, shade=0)
        c.part([box(34, 0, 62, 6)], INK, shade=1)
        c.part([poly((6, 24), (90, 24), (94, 34), (92, 80), (86, 88), (10, 88), (4, 80), (2, 34))], "#B84A44", shade=6)
        c.part([box(2, 58, 94, 64)], CREAM, shade=1)
        for x in (12, 38, 64):
            c.part([box(x, 32, x + 20, 54)], "#2E3A54", shade=1)
            c.flat([poly((x + 3, 52), (x + 9, 34), (x + 13, 34), (x + 7, 52))], "#7A9AC0")
        c.part([box(38, 64, 58, 87)], tint("#B84A44", -.1), shade=1)
    add("cablecar", 96, 90, cablecar)

    def lamppost(c):
        c.part([cap(12, 90, 12, 18, 2)], "#4A4458", shade=1)
        c.part([poly((4, 92), (20, 92), (16, 84), (8, 84))], "#4A4458", shade=1)
        c.part([poly((5, 16), (19, 16), (17, 4), (7, 4))], LIT, shade=1)
        c.part([poly((4, 5), (20, 5), (12, 0))], "#4A4458", shade=0)
    add("lamppost12", 24, 93, lamppost)

    def sign(c):
        c.part([cap(18, 40, 18, 12, 1.8)], WOOD, shade=0)
        c.part([box(2, 2, 34, 20)], PAPER, shade=2)
        c.flat([cap(6, 7, 29, 7, .8), cap(6, 11, 25, 11, .8), cap(6, 15, 28, 15, .8)], WINE)
    add("sign12/0", 36, 41, sign)

    def clock(c):
        c.part([poly((6, 82), (44, 82), (40, 74), (10, 74))], DARKWOOD, shade=1)
        c.part([box(10, 26, 40, 76)], WOOD, shade=3)
        c.part([box(15, 36, 35, 70)], INK, shade=0)
        c.part([cap(25, 38, 25, 58, .9), ell(25, 61, 5)], GOLD, shade=1)
        c.part([poly((6, 28), (8, 8), (25, 0), (42, 8), (44, 28))], WOOD, shade=3)
        c.part([ell(25, 17, 11)], GOLD, shade=1)
        c.part([ell(25, 17, 9)], CREAM, shade=0)
        c.flat([cap(25, 17, 25, 11, .9), cap(25, 17, 29, 17, .9)], INK)
    add("bigclock12", 50, 83, clock)

    def armor(c):
        c.part([box(6, 56, 34, 64)], DARKWOOD, shade=1)
        for d in (-5, 5):
            c.part([cap(20 + d, 54, 20 + d, 40, 3.4)], STEEL, shade=1)
        c.part([poly((9, 22), (31, 22), (28, 42), (12, 42))], STEEL, shade=4)
        c.part([ell(9, 24, 5), ell(31, 24, 5)], tint(STEEL, .16), shade=2)
        c.part([ell(20, 13, 8, 9)], STEEL, shade=3)
        c.flat([cap(16, 13, 26, 13, 1)], INK)
        c.part([poly((18, 5), (12, 0), (24, 0))], WINE, shade=1)
        c.part([cap(34, 12, 34, 62, 1.1)], WOOD, shade=0)
    add("armor", 40, 65, armor)

    def statue(c):
        c.part([box(8, 58, 38, 72)], STONE, shade=2)
        c.part([poly((14, 58), (17, 30), (30, 30), (33, 58))], STONE, shade=4)
        c.part([ell(23, 20, 7.6, 8)], STONE, shade=3)
        c.part([cap(28, 34, 37, 20, 3), cap(37, 20, 39, 9, 2.6)], STONE, shade=1)
        c.part([ell(39, 6, 4)], GOLD, shade=1)
        c.crease([cap(19, 34, 17, 56, .8), cap(26, 34, 28, 56, .8)], STONE)
    add("statue12", 48, 73, statue)

    def bed(c):
        c.part([poly((2, 18), (62, 18), (58, 26), (6, 26))], "#6A4A3A", shade=1)
        for k in range(14):
            x = 5 + k * 4.2
            c.part([cap(x, 18, x, 11, .8)], LEAF, shade=0, line=0)
            c.part([ell(x, 9 - k % 2 * 3, 3)], ("#E8707A", "#F8E08A", "#F4F0F4")[k % 3], shade=1)
    add("flowerbed", 64, 27, bed)

    def bench(c):
        c.part([box(2, 4, 58, 10), box(2, 14, 58, 19)], "#E8E4DC", shade=1)
        for x in (6, 50):
            c.part([box(x, 4, x + 4, 30)], "#7A8894", shade=0)
    add("bench12", 60, 31, bench)

    def books(tall):
        def paint(c):
            c.part([box(1, 0, 71, 94)], "#6A4430", shade=3)
            n = 0
            for r in range(5):
                c.part([box(5, 4 + r * 18, 67, 19 + r * 18)], "#2E1E1A", shade=0)
                x = 6
                while x < 63:
                    w, h = 3 + (n * 7) % 4, 9 + (n * 5) % 5
                    if (n * 3 + tall) % 11 != 0:
                        c.part([box(x, 19 + r * 18 - h, x + w, 19 + r * 18)], ("#9A4A44", "#4E7074", "#8A7A44", "#5E5080", "#A86E44", "#3E6058")[(n + tall) % 6], shade=1, line=.4)
                    x, n = x + w + .4, n + 1
        return paint
    add("bookwall/0", 72, 95, books(0))
    add("bookwall/1", 72, 95, books(3))

    def ladder(c):
        for d in (4, 20):
            c.part([cap(d, 92, d + 6, 2, 1.6)], "#A87A4E", shade=0)
        for r in range(9):
            c.part([cap(4 + (9 - r) * .5, 12 + r * 9.4, 20 + (9 - r) * .5, 12 + r * 9.4, 1.1)], "#A87A4E", shade=0)
        c.part([ell(4, 92, 3), ell(20, 92, 3)], INK, shade=0)
    add("ladder12", 30, 96, ladder)

    def table(c):
        c.part([box(1, 8, 95, 15)], WOOD, shade=2)
        for x in (6, 84):
            c.part([box(x, 14, x + 6, 40)], DARKWOOD, shade=1)
        c.part([poly((30, 8), (32, 3), (46, 2), (48, 8))], PAPER, shade=1)
        c.part([box(60, 3, 74, 8)], WINE, shade=1)
    add("readtable", 96, 41, table)

    def coats(c):
        c.part([cap(30, 64, 30, 4, 2)], DARKWOOD, shade=0)
        c.part([cap(16, 65, 44, 65, 2)], DARKWOOD, shade=0)
        for k, x in enumerate((14, 30, 46)):
            col = ("#4A5A7A", "#7A3A4A", "#5A4A3E")[k]
            c.part([poly((x - 9, 14), (x - 4, 9), (x + 4, 9), (x + 9, 14), (x + 11, 48), (x - 11, 48))], col, shade=4)
            c.crease([cap(x, 14, x, 47, .8)], col)
        c.part([ell(30, 5, 9, 3), box(25, -2, 35, 5)], INK, shade=1)
    add("coatrack", 60, 67, coats)

    def plates(c):
        for j, (x, n) in enumerate(((12, 9), (30, 13), (48, 7))):
            for k in range(n):
                c.part([ell(x, 40 - k * 3, 10, 2.6)], ("#F4F2EC", "#DCE4EC")[(k + j) % 2], shade=1, line=.4)
            c.flat([ell(x, 40 - (n - 1) * 3, 5.4, 1.2)], BLUE)
    add("platestack", 60, 44, plates)

    def sideboard(c):
        c.part([box(2, 10, 66, 42)], WOOD, shade=4)
        c.part([box(0, 5, 68, 11)], tint(WOOD, .14), shade=1)
        for x in (6, 27, 48):
            c.part([box(x, 15, x + 16, 37)], tint(WOOD, .06), shade=1)
            c.dot(x + 7, 24, GOLD, 3, 3)
        c.part([ell(20, 3, 9, 2.4)], SILVER, shade=0)
    add("sideboard", 68, 43, sideboard)

    def bell(c):
        c.part([poly((2, 13), (5, 5), (11, 2), (17, 5), (20, 13))], GOLD, shade=2)
        c.part([box(1, 13, 21, 17)], DARKWOOD, shade=0)
        c.part([ell(11, 1.6, 1.8)], GOLD, shade=0)
    add("servebell", 22, 18, bell)

    def mop(c):
        c.part([cap(10, 4, 20, 46, 1.4)], WOOD, shade=0)
        c.part([poly((14, 44), (26, 44), (30, 57), (10, 57))], "#D8DCE0", shade=2)
        c.part([poly((30, 42), (48, 42), (46, 57), (32, 57))], STEEL, shade=2)
    add("mop", 50, 58, mop)

    def oven(c):
        c.part([box(2, 14, 74, 64)], "#4E4A58", shade=6)
        c.part([box(0, 9, 76, 16)], STEEL, shade=1)
        for x in (8, 41):
            c.part([box(x, 24, x + 27, 46)], INK, shade=0)
            c.flat([box(x + 3, 27, x + 24, 43)], "#FF9A4A")
            c.flat([poly((x + 5, 43), (x + 9, 32), (x + 13, 38), (x + 17, 30), (x + 22, 43))], LIT)
            c.part([cap(x + 4, 51, x + 23, 51, 1.4)], GOLD, shade=0)
        c.part([ell(22, 6, 10, 4), box(12, 0, 32, 7)], COPPER, shade=2)
    add("oven12", 76, 65, oven)

    def pots(c):
        c.part([cap(2, 3, 92, 3, 1.6)], INK, shade=0)
        for k in range(5):
            x, r = 10 + k * 18, 6 + (k * 3) % 4
            c.part([cap(x, 4, x, 14, .8)], INK, shade=0)
            c.part([poly((x - r, 14), (x + r, 14), (x + r - 1, 14 + r * 1.4), (x - r + 1, 14 + r * 1.4))], (COPPER, STEEL)[k % 2], shade=2)
            c.part([cap(x + r, 16, x + r + 7, 18, 1.2)], INK, shade=0)
    add("potrack", 96, 32, pots)

    def pantry(c):
        c.part([box(1, 2, 67, 78)], "#8A6A4E", shade=3)
        for r in range(4):
            c.part([box(5, 6 + r * 18, 63, 21 + r * 18)], "#3A2A26", shade=0)
            for k in range(6):
                x = 7 + k * 9.4
                col = ("#D8A04A", "#A84A44", "#7A9A5A", "#E0D0B0", "#8A5A7A")[(k + r * 2) % 5]
                c.part([box(x, 10 + r * 18 + (k + r) % 2 * 2, x + 7, 21 + r * 18)], col, shade=1, line=.4)
                c.dot(x + 1, 9 + r * 18 + (k + r) % 2 * 2, CREAM, 5, 2)
    add("pantry", 68, 79, pantry)

    def carriage(c):
        c.part([poly((18, 14), (30, 4), (76, 4), (88, 14), (84, 50), (24, 50))], "#5E3E78", shade=6)
        c.part([box(34, 14, 50, 34), box(58, 14, 74, 34)], "#2E2A44", shade=1)
        c.part([cap(18, 14, 88, 14, 2), cap(24, 50, 84, 50, 2)], GOLD, shade=0)
        c.part([ell(53, 3, 4)], GOLD, shade=0)
        c.part([cap(84, 46, 118, 52, 2)], DARKWOOD, shade=0)
        for x in (28, 80):
            c.part([ell(x, 60, 14)], GOLD, shade=1)
            c.part([ell(x, 60, 10.6)], INK, shade=0)
            for k in range(4):
                a = k * pi / 4
                c.part([cap(x - cos(a) * 11, 60 - sin(a) * 11, x + cos(a) * 11, 60 + sin(a) * 11, 1)], GOLD, shade=0, line=0)
    add("carriage", 120, 76, carriage)

    def chandelier(c):
        c.part([cap(48, 0, 48, 16, 1.2)], GOLD, shade=0)
        c.part([ell(48, 32, 40, 7)], GOLD, shade=2)
        c.part([ell(48, 20, 20, 5)], GOLD, shade=1)
        for k in range(9):
            x = 10 + k * 9.5
            c.part([box(x - 2, 20 + (k % 2) * 2, x + 2, 30)], CREAM, shade=0)
            c.flat([ell(x, 17 + (k % 2) * 2, 2, 3)], LIT)
            c.flat([poly((x, 38), (x + 2.6, 43), (x, 48), (x - 2.6, 43))], "#D8F0F8")
    add("chandelier12", 96, 50, chandelier)

    def mirror(c):
        c.part([poly((2, 82), (2, 18), (10, 6), (22, 1), (34, 6), (42, 18), (42, 82))], GOLD, shade=3)
        c.part([poly((7, 78), (7, 20), (13, 11), (22, 6), (31, 11), (37, 20), (37, 78))], "#A8BCE0", shade=1)
        c.flat([poly((11, 74), (17, 74), (32, 24), (28, 16))], "#DCE8F8")
    add("ballmirror", 44, 83, mirror)

    def ship(c):
        ice = "#A8DCF0"
        c.part([poly((6, 52), (18, 74), (92, 74), (112, 46), (70, 54), (30, 54))], ice, shade=6)
        for x, t in ((34, 14), (58, 4), (80, 16)):
            c.part([cap(x, 54, x, t, 1.6)], tint(ice, .2), shade=0)
            c.part([poly((x + 2, t + 4), (x + 17, t + 16), (x + 15, 44), (x + 2, 42))], tint(ice, .36), shade=3)
        c.flat([cap(24, 60, 30, 68, 1), cap(60, 58, 66, 66, 1)], HOT)
        c.part([box(20, 74, 98, 80)], SILVER, shade=1)
        c.flat([ell(40, 81, 9, 1.6), ell(82, 81, 7, 1.4)], "#C8F0FC")
    add("iceship", 118, 83, ship)

    def smallbed(c):
        c.part([box(2, 6, 7, 40), box(72, 16, 77, 40)], WOOD, shade=1)
        c.part([poly((6, 24), (74, 26), (74, 36), (6, 36))], "#5E6AA8", shade=3)
        c.part([ell(16, 21, 9, 5)], CREAM, shade=2)
        for k in range(5):
            c.flat([ell(32 + k * 9, 30, 1.6)], LIT)
    add("smallbed", 80, 41, smallbed)

    def dollhouse(c):
        c.part([poly((4, 22), (26, 2), (48, 22))], "#A84A54", shade=2)
        c.part([box(7, 22, 45, 54)], "#E0C8A8", shade=3)
        for x in (12, 30):
            for y in (27, 41):
                c.part([box(x, y, x + 9, y + 9)], "#5E6AA8" if (x, y) != (30, 27) else LIT, shade=0)
    add("dollhouse", 52, 55, dollhouse)

    def wing(c):
        c.part([box(2, 2, 40, 30)], PAPER, shade=1)
        c.flat([cap(8, 22, 20, 10, .9), cap(20, 10, 34, 9, .9), cap(20, 10, 30, 17, .8), cap(18, 13, 26, 21, .8), cap(8, 22, 24, 24, .8)], BLUE)
        c.dot(19, 0, WINE, 4, 4)
    add("wingdraw", 42, 32, wing)

    def chute(c):
        c.part([box(2, 2, 34, 40)], "#6E7A9A", shade=3)
        c.part([box(7, 8, 29, 34)], INK, shade=0)
        c.part([poly((7, 8), (29, 8), (24, 17), (12, 17))], "#8A96B4", shade=1)
    add("chute12", 36, 41, chute)

    def nightlamp(c):
        c.part([cap(9, 27, 9, 15, 1.4), ell(9, 28, 6, 2)], GOLD, shade=0)
        c.part([poly((2, 16), (16, 16), (12, 4), (6, 4))], "#5E6AA8", shade=1)
    add("nightlamp", 18, 31, nightlamp)

    def laundry(c):
        for k, (x, y) in enumerate(((12, 20), (28, 16), (44, 21), (22, 10), (36, 9))):
            c.part([ell(x, y, 12, 8)], ("#D8DCE8", "#8A9AC8", "#C8A8B8", "#E8E0D0")[k % 4], shade=3)
    add("laundry", 58, 30, laundry)

    def pipe(c):
        for x in (8, 22):
            c.part([box(x - 4, 0, x + 4, 96)], (COPPER, "#7A8898")[x == 22], shade=2)
            for y in (16, 58):
                c.part([box(x - 6, y, x + 6, y + 6)], tint(COPPER, .1), shade=1)
        c.part([ell(8, 40, 6)], WINE, shade=1)
    add("pipe12", 30, 96, pipe)

    def mail(c):
        c.part([box(1, 1, 127, 94)], WOOD, shade=4)
        n = 0
        for r in range(6):
            for k in range(8):
                x, y = 5 + k * 15.2, 5 + r * 15
                c.part([box(x, y, x + 13, y + 12)], "#2E1E1A", shade=0)
                n += 1
                if n % 7:
                    c.part([box(x + 1, y + 4 + n % 3, x + 12, y + 12)], ("#EFE8D4", "#D8C8A8", "#C8D0D8")[n % 3], shade=0)
                    c.dot(x + 6, y + 8, WINE, 2, 2)
    add("mailwall", 128, 95, mail)

    for k in range(4):
        def war(c, k=k):
            c.part([box(1, 1, 71, 49)], GOLD, shade=2)
            c.part([box(5, 5, 67, 45)], "#D8C49A", shade=1)
            c.part([ell(20 + k * 3, 18 + k * 2, 10, 6), ell(48 - k * 2, 30 - k, 12, 7)], ("#A89068", "#8AA088", "#A8887A", "#8A98B0")[k], shade=1)
            c.flat([cap(12, 38, 28, 28, 1.2), cap(28, 28, 50, 20, 1.2), poly((48, 15), (57, 18), (50, 25))], "#B83A3A")
        add(f"warmap/{k}", 72, 50, war)

    def pinmap(c):
        c.part([box(1, 1, 127, 65)], DARKWOOD, shade=2)
        c.part([box(5, 5, 123, 61)], "#D8C49A", shade=1)
        c.flat([cap(12, 48, 40, 26, 1), cap(40, 26, 78, 34, 1), cap(78, 34, 112, 14, 1)], "#A89068")
        for k in range(8):   # Quedan los agujeros de los alfileres.
            c.dot(16 + k * 13, 14 + (k * 17) % 36, INK, 2, 2)
    add("pinmap", 128, 66, pinmap)

    def drawer(c):
        c.part([box(1, 6, 83, 12)], WINE, shade=1)
        c.part([box(4, 11, 80, 40)], DARKWOOD, shade=4)
        c.part([box(46, 16, 76, 25)], WOOD, shade=1)
        c.part([box(8, 20, 40, 30)], WOOD, shade=2)
        c.flat([box(11, 15, 37, 21)], PAPER)
        c.flat([cap(24, 15, 24, 21, 1.4)], BLUE)
    add("drawerdesk", 84, 41, drawer)

    def coil(c):
        c.part([box(10, 0, 22, 94)], "#8A86B0", shade=2)
        for k in range(9):
            c.part([cap(4, 8 + k * 10, 28, 5 + k * 10, 2.6)], GOLD, shade=1)
    add("coil12", 32, 95, coil)

    def desk(c):
        c.part([box(1, 6, 127, 14)], "#7A3A34", shade=2)
        c.part([poly((6, 13), (122, 13), (118, 44), (10, 44))], DARKWOOD, shade=5)
        for x in (14, 48, 82):
            c.part([box(x, 19, x + 30, 38)], tint(DARKWOOD, .08), shade=1)
        c.part([cap(1, 14, 127, 14, 1)], GOLD, shade=0)
        c.part([ell(34, 5, 13, 3)], CREAM, shade=1)
        c.flat([ell(34, 4, 8, 1.6)], "#C87A4A")
        for k in range(5):
            c.part([box(76, 4 - k * .9, 104, 6 - k * .9)], PAPER, shade=0, line=.3)
    add("bigdesk12", 128, 45, desk)

    def lid(c):
        c.part([poly((2, 13), (6, 5), (15, 1), (24, 5), (28, 13))], SILVER, shade=3)
        c.part([ell(15, 2, 2.6)], GOLD, shade=0)
    add("fallenlid", 30, 15, lid)
    add("lid12", 30, 15, lid)

    def chair(c):
        c.part([poly((6, 2), (30, 2), (33, 32), (3, 32))], WINE, shade=4)
        c.part([box(2, 28, 40, 40)], WINE, shade=3)
        c.part([box(4, 40, 9, 47), box(32, 40, 37, 47)], GOLD, shade=0)
        for x, y in ((12, 10), (22, 10), (17, 19)):
            c.dot(x, y, GOLD, 2, 2)
    add("armchair12", 42, 48, chair)

    def gun(c):
        c.part([cap(3, 5, 22, 4, 2.2)], STEEL, shade=1)
        c.part([poly((18, 3), (27, 3), (32, 13), (25, 14), (21, 7))], WOOD, shade=1)
        c.part([ell(19, 8, 2.4)], GOLD, shade=0)
    add("oldgun", 34, 16, gun)

    def sums(c):
        c.part([box(26, 16, 66, 21)], WOOD, shade=1)
        c.part([box(30, 20, 34, 40), box(58, 20, 62, 40)], DARKWOOD, shade=1)
        for k in range(6):
            c.part([box(30 + (k * 5) % 9, 14 - k * 1.6, 56 + (k * 3) % 7, 16 - k * 1.6)], PAPER, shade=0, line=.4)
        for x, y in ((8, 38), (18, 39), (70, 38), (76, 39)):
            c.part([ell(x, y, 5, 2)], PAPER, shade=1)
    add("sumdesk", 84, 41, sums)

    def jar(c):
        c.part([box(6, 34, 26, 48)], STONE, shade=2)
        c.part([poly((9, 34), (5, 22), (9, 10), (11, 3), (21, 3), (23, 10), (27, 22), (23, 34))], "#4E6A9A", shade=4)
        c.flat([cap(8, 18, 24, 18, 1), cap(7, 24, 25, 24, 1)], CREAM)
        c.part([ell(16, 3, 6, 1.8)], CREAM, shade=0)
    add("jar12", 32, 49, jar)

    def gong(c):
        c.part([cap(4, 50, 4, 4, 1.8), cap(44, 50, 44, 4, 1.8), cap(4, 4, 44, 4, 1.8)], WINE, shade=0)
        c.part([ell(24, 25, 15)], GOLD, shade=3)
        c.part([ell(24, 25, 6)], tint(GOLD, .2), shade=1)
    add("gong12", 48, 52, gong)

    def tree(c):
        c.part([poly((13, 72), (33, 72), (30, 58), (16, 58))], "#C8743E", shade=3)
        c.part([cap(23, 58, 22, 36, 2.4), cap(22, 42, 13, 30, 1.6), cap(22, 40, 32, 28, 1.6)], "#7A5238", shade=1)
        for x, y, r in ((14, 24, 10), (32, 22, 11), (23, 13, 12)):
            leaves(c, x, y, r, r * .84, "#6AB45E", x, 14)
    add("tree12", 46, 73, tree)

    def dish(c):
        plate(c, 12, 8, 10, 0, .4)
        c.flat([ell(12, 7, 5, 1.6)], "#C87A4A")
    add("plate12", 24, 14, dish)

    def pair(k):
        """Miri y Rook de espaldas a la cámara, sentados en el borde. 0: al lado. 1: la cabeza en el hombro. 2: de frente uno del otro."""
        z = .74
        P = lambda *points: poly(*((x * z, y * z) for x, y in points))
        C = lambda *v: cap(*(n * z for n in v))
        E = lambda *v: ell(*(n * z for n in v))
        hood, scarf, hair, wine, fur = "#C4622D", "#4A8F8A", "#A34B27", "#7A2335", "#F3E2C4"

        def paint(c):
            mx, rx = ((27, 57), (31, 55), (33, 52))[k]
            # Colas: la de Rook es grande y se va arrimando.
            c.part([C(rx + 8, 58, rx + (19, 14, -2)[k], 60, 5, 3)], "#D9773A", shade=3)
            c.part([C(rx + (19, 14, -2)[k], 60, rx + (22, 18, -7)[k], 59, 3, 1.6)], "#F2D7B0", shade=1)
            c.part([C(mx - 7, 59, mx - 16, 57, 1.8), C(mx - 16, 57, mx - 19, 51, 1.6, 1.2)], fur, shade=1)
            tilt = (0, 1, 1.6)[k]
            for x, coat in ((mx, wine), (rx, hood)):
                c.part([P((x - 8, 34), (x + 8, 34), (x + 11, 62), (x - 11, 62))], coat, shade=5)
                c.crease([C(x, 40, x, 60, .6)], coat)
            # El brazo de Rook, por detrás de la espalda de Miri.
            if k:
                c.part([C(rx - 7, 42, mx + 3, 47, 3), C(mx + 3, 47, mx - 3, 48, 2.6)], hood, shade=1)
                c.flat([E(mx - 5, 48, 2.4)], "#D9773A")
            # Rook: capucha, correa de las gafas y bufanda.
            hx, hy = rx - tilt * 2, 24 + (0, 1, 1)[k]
            for d in (-1, 1):
                c.part([P((hx + d * 8.5, hy - 5), (hx + d * 8, hy - 18), (hx + d * 1.5, hy - 8))], hood, shade=1)
            c.part([E(hx, hy, 10.4, 10)], hood, shade=5)
            c.crease([C(hx, hy - 9, hx, hy + 8, .6)], hood)
            c.part([C(hx - 10, hy - 2, hx + 10, hy - 2, 1.5)], "#6A4030", shade=0)
            c.part([C(rx - 9, 35, rx + 9, 35, 3.6)], scarf, shade=1)
            c.part([P((rx + 2, 36), (rx + 8, 37), (rx + 10, 55), (rx + 4, 56))], scarf, shade=1)
            # Miri: la melena le tapa la espalda.
            hx, hy = mx + tilt * 3.4, 27 + (0, 2.4, 0)[k]
            for d in (-1, 1):
                c.part([P((hx + d * 8, hy - 5), (hx + d * 8.4, hy - 17), (hx + d * 1.4, hy - 8))], fur, shade=1)
            c.part([E(hx, hy, 9.8, 9.6), P((hx - 9.6, hy), (hx + 9.6, hy), (hx + 11, hy + 12), (mx + 9, 50), (mx + 4, 46), (mx + 1, 55), (mx - 4, 48), (mx - 9, 53), (hx - 11.4, hy + 12))], hair, shade=5)
            for d in (-5, 0, 5):
                c.crease([C(hx + d * .9, hy - 5, mx + d * 1.2, 50, .6)], hair, light=d == 0)
        return paint
    for k in range(3):
        add(f"pair12/{k}", 62, 48, pair(k))

    def bluelamp(c):
        c.part([cap(9, 8, 9, 2, 1)], INK, shade=0)
        c.part([poly((3, 8), (15, 8), (13, 5), (5, 5))], "#5A7A8A", shade=0)
        c.part([ell(9, 14, 6.4, 6.6)], "#6AD8F0", shade=1)
        c.flat([ell(9, 14, 3, 3.6)], "#EFFFFF")
        c.part([box(4, 19, 14, 22)], "#5A7A8A", shade=0)
    add("bluelamp12", 18, 23, bluelamp)

    def step(c):
        c.flat([ell(6, 3, 4.6, 1.6), ell(10.6, 2.6, 1.2, .8)], "#6A9AB0")
    add("wetstep12", 13, 6, step)

    def sprout(c):
        c.part([ell(12, 21, 9, 3)], "#6A4A34", shade=1)
        c.part([cap(12, 20, 12, 10, 1.1)], "#5E9A4E", shade=0)
        leaves(c, 7, 9, 4.6, 3.2, "#7AC46A", 12, 12)
        leaves(c, 17, 7, 4.6, 3.2, "#7AC46A", 12, 12)
    add("sprout12", 24, 25, sprout)

    def tower(c):
        c.part([poly((24, 118), (40, 118), (35, 6), (29, 6))], "#D8D0C8", shade=4)
        c.part([box(18, 112, 46, 120)], "#7A5238", shade=1)
        c.part([box(28, 92, 36, 112)], "#5E3A2C", shade=0)
        c.crease([cap(27, 50, 37, 50, .9), cap(26, 76, 38, 76, .9)], "#D8D0C8")
    add("mill12/0", 64, 120, tower)

    def blades(c):
        for k in range(4):
            a = k * pi / 2 + .4
            x, y = 50 + cos(a) * 44, 50 + sin(a) * 44
            c.part([cap(50, 50, x, y, 1.8)], WOOD, shade=0)
            px, py = -sin(a) * 12, cos(a) * 12
            c.part([poly((50 + cos(a) * 12, 50 + sin(a) * 12), (x, y), (x + px, y + py), (50 + cos(a) * 14 + px, 50 + sin(a) * 14 + py))], ("#F0E0C0", "#E8A070")[k % 2], shade=1)
        c.part([ell(50, 50, 5)], STEEL, shade=1)
    add("mill12/1", 100, 100, blades)
    return out


def fx():
    out = {}
    c = Canvas(20, 20)
    c.part([ell(10, 10, 8)], "#FFD060", shade=1)
    c.flat([ell(10, 10, 5)], LIT)
    c.flat([ell(10, 10, 2.6)], HOT)
    out["fx/share/0"] = done(c)
    c = Canvas(26, 52)
    c.part([poly((4, 51), (8, 30), (6, 16), (13, 2), (17, 18), (20, 32), (23, 51))], "#6A4A34", shade=3)
    for x, y, d in ((8, 34, -1), (17, 24, 1), (10, 18, -1)):
        c.part([poly((x, y), (x + d * 8, y - 5), (x + d * 3, y + 4))], LEAF, shade=0)
    out["fx/root12/0"] = done(c)
    c = Canvas(18, 14)
    c.part([box(1, 1, 17, 13)], PAPER, shade=1)
    c.flat([cap(4, 5, 13, 5, .7), cap(4, 9, 11, 9, .7)], WINE)
    out["fx/card/0"] = done(c)
    c = Canvas(18, 18)
    plate(c, 9, 9, 8)
    out["fx/plate/0"] = done(c)
    c = Canvas(26, 34)
    c.part([poly((13, 1), (24, 10), (24, 32), (2, 32), (2, 10))], PAPER, shade=2)
    c.part([ell(13, 9, 2.6)], INK, shade=0)
    c.flat([cap(6, 17, 20, 17, 1), cap(6, 22, 20, 22, 1), cap(6, 27, 14, 27, 1)], "#B83A3A")
    out["fx/label12/0"] = done(c)
    # Los Hacedores, en luz: alguien de pie, alguien con un chico y alguien agachado.
    for k in range(3):
        c = Canvas(40, 62)
        gold = "#FFD070"
        if k == 2:
            c.part([ell(20, 34, 6.4)], gold, shade=0, line=0)
            c.part([poly((11, 60), (13, 42), (27, 42), (31, 60))], gold, shade=0, line=0)
        else:
            c.part([ell(20 - k * 4, 12, 6.6)], gold, shade=0, line=0)
            c.part([poly((12 - k * 4, 22), (28 - k * 4, 22), (26 - k * 4, 60), (14 - k * 4, 60))], gold, shade=0, line=0)
        if k == 1:
            c.part([ell(31, 34, 4.6)], gold, shade=0, line=0)
            c.part([poly((26, 41), (36, 41), (35, 60), (27, 60)), cap(24, 32, 28, 42, 1.8)], gold, shade=0, line=0)
        c.px[..., 3] = (c.px[..., 3] * .8).astype("uint8")
        out[f"fx/maker12/{k}"] = c.image()
    return out


def icons():
    c = Canvas(30, 30)
    c.part([ell(9, 15, 7), ell(21, 15, 7)], INK, shade=0)
    c.part([ell(9, 15, 5)], "#5E6474", shade=1)
    c.part([ell(21, 15, 5)], LIT, shade=1)
    c.part([cap(8, 5, 20, 4, 1.4), poly((18, 0), (26, 5), (18, 8))], GOLD, shade=0)
    c.flat([ell(21, 15, 2.4)], HOT)
    share = done(c)
    c = Canvas(32, 32)
    c.part([box(8, 6, 22, 28)], "#4E7A8A", shade=4)
    c.part([poly((21, 10), (31, 3), (30, 14), (21, 18))], CREAM, shade=1)
    c.part([box(10, 27, 14, 31), box(16, 27, 20, 31)], COPPER, shade=0)
    c.part([ell(15, 14, 4)], GOLD, shade=1)
    c.flat([cap(9, 22, 21, 22, 1)], INK)
    return {"item/share/0": share, "item/pack/0": done(c)}


def spent():
    """Los guardianes, después: nadie los apagó del todo."""
    out = {}
    lion = Canvas(130, 62)
    c = lion
    leaves(c, 56, 42, 40, 17, LEAF, 2, 40)
    for x in (22, 40, 76, 94):
        c.part([ell(x, 56, 12, 5)], tint(LEAF, .06), shade=2)
    for k in range(12):
        a = k * 2 * pi / 12
        c.part([cap(98, 38, 98 + cos(a) * 22, 38 + sin(a) * 19, 6.4, 3.4)], ("#5EA05A", "#3E8048")[k % 2], shade=2)
    leaves(c, 99, 39, 15, 14, "#6AAE62", 4, 16)
    c.flat([cap(94, 37, 99, 38, .9), cap(105, 38, 110, 37, .9)], "#24503A")
    c.part([cap(44, 26, 43, 14, 1.4)], LEAF, shade=0)
    for k in range(6):
        a = k * pi / 3
        c.part([ell(43 + cos(a) * 5, 9 + sin(a) * 5, 3.4)], "#F088A0", shade=0)
    c.part([ell(43, 9, 3)], GOLD, shade=0)
    out["prop/spent/hedge"] = done(c)
    out["prop/spent/index"] = index("shut", 1)
    c = Canvas(110, 40)
    for k in range(26):
        x, y = 8 + (k * 41) % 94, 34 - (k * 7) % 14
        plate(c, x, y, 6 + k % 3, k, .5)
    out["prop/spent/china"] = done(c)
    c = Canvas(70, 30)
    for k in range(8):
        c.part([ell(9 + (k * 23) % 54, 24 - (k * 5) % 9, 7, 3)], PAPER, shade=1)
    out["prop/spent/board"] = done(c)
    return out


def aurelia_frames() -> dict:
    out = {f"prop/socket12/{look}/{i}": socket(look, i == 1) for look in ("lamp", "fountain", "stove", "fan", "door") for i in range(2)}
    out |= {f"prop/topiary/{k}": topiary(k) for k in range(4)} | {f"prop/manager/{k}": manager(k) for k in range(8)} | {f"prop/door12/{k}": door12(k) for k in range(5)}
    return out | simple() | fx() | icons() | spent() | household()


if __name__ == "__main__":
    mine = household().keys()
    show({name: image for name, image in aurelia_frames().items() if name not in mine}, "/tmp/props12.png", (1500, 1400))
