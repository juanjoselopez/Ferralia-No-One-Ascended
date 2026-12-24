"""Capítulo 4: objetos de los Tocones, Nudo, el Aserradero, el Bosque con Nombres, los Secaderos y la Casa Cardo."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly
from timber import BARK, BRASS, DARK, LEAF, MOSS, PALE, RING, STEEL, WOOD, art, teeth

BLUE, CREAM, BRICK, GLASS, VARNISH = "#4A8AC8", "#F4ECD8", "#8A4A3C", "#A8DCE4", "#7A3A28"


def rings(c, x, y, rx, ry, count=3):
    """Anillos de un tronco cortado."""
    c.part([ell(x, y, rx, ry)], PALE, shade=2)
    for k in range(1, count + 1):
        f = 1 - k / (count + 1)
        c.crease([cap(x + cos(a * pi / 8) * rx * f, y + sin(a * pi / 8) * ry * f, x + cos((a + 1) * pi / 8) * rx * f, y + sin((a + 1) * pi / 8) * ry * f, .5) for a in range(16)], PALE)


def log():
    """Tronco visto de frente, para que ruede."""
    c = Canvas(34, 34)
    c.part([ell(17, 17, 15)], BARK, shade=2)
    rings(c, 17, 17, 12, 12)
    c.flat([cap(17, 17, 27, 13, .7), cap(17, 17, 10, 25, .6)], RING)
    return c.outline().image()


def logbridge():
    c = Canvas(72, 20)
    c.part([cap(9, 9, 63, 9, 8)], BARK, shade=4)
    c.crease([cap(10, 5, 58, 4, .6), cap(12, 12, 60, 13, .6)], BARK)
    c.part([ell(65, 9, 4, 7.6)], PALE, shade=1)
    c.flat([ell(65.4, 9, 2, 4)], RING)
    return c.outline().image()


def stump(kind):
    w, h = ((46, 24), (74, 34), (112, 46))[kind]
    c = Canvas(w, h)
    c.part([poly((3, h), (7, 9), (w - 7, 9), (w - 3, h))], BARK, shade=5)
    c.crease([cap(10 + k * 9, 12, 8 + k * 9.4, h - 2, .6) for k in range((w - 16) // 9)], BARK)
    rings(c, w / 2, 8, w / 2 - 5, 6)
    return c.outline().image()


def ribbon(alive=False):
    """Una cinta azul en un palito, y el brote que marcaba."""
    c = Canvas(28, 34)
    c.part([cap(9, 33, 9, 6, 1.2)], WOOD, shade=1)
    c.part([poly((9, 6), (22, 9), (17, 13), (23, 17), (9, 14))], BLUE, shade=2)
    if alive:
        c.part([cap(20, 33, 20, 23, .9)], MOSS, shade=0)
        c.part([ell(17, 23, 4, 2), ell(23, 21, 4, 2)], LEAF, shade=1)
    else:
        c.part([cap(20, 33, 21, 25, .8), cap(21, 28, 25, 25, .6)], "#8A7A5A", shade=0)
    return c.outline().image()


def pile():
    """Troncos apilados."""
    c = Canvas(110, 62)
    for row, count in ((0, 4), (1, 3), (2, 2)):
        for k in range(count):
            x, y = 17 + row * 13 + k * 25, 50 - row * 18
            c.part([ell(x, y, 11.6)], BARK, shade=2)
            rings(c, x, y, 9, 9, 2)
    return c.outline().image()


def hut(kind=0):
    """Casa de Nudo: tablas, techo de corteza y una ventana con luz."""
    wall, roof = (("#9A6A48", "#5A7A4A"), ("#8A6A5A", "#7A4A3A"), ("#A8825A", "#4A6A6A"))[kind]
    c = Canvas(92, 88)
    c.part([poly((10, 88), (12, 38), (80, 38), (82, 88))], wall, shade=5)
    c.crease([cap(12, y, 81, y, .5) for y in range(46, 86, 8)], wall)
    c.part([poly((2, 42), (46, 6), (90, 42), (84, 46), (8, 46))], roof, shade=4)
    c.crease([cap(16, 32, 76, 32, .6), cap(28, 22, 64, 22, .6)], roof)
    c.part([poly((18, 88), (18, 58), (36, 58), (36, 88))], "#5A3A2C", shade=2)
    c.dot(32, 74, BRASS, 2, 2)
    c.part([poly((48, 72), (48, 56), (70, 56), (70, 72))], "#FFC86A", shade=1)
    c.flat([cap(59, 56, 59, 72, .7), cap(48, 64, 70, 64, .7)], "#5A3A2C")
    c.part([cap(68, 20, 68, 8, 3.4)], "#6A5A50", shade=1)
    return c.outline().image()


def board(day=0):
    """Tablero de la plaza de Nudo: los días que quedan de corte. Después, los árboles plantados."""
    c = Canvas(86, 74)
    c.part([cap(14, 74, 14, 14, 2.6), cap(72, 74, 72, 14, 2.6)], WOOD, shade=1)
    c.part([poly((4, 8), (82, 8), (82, 54), (4, 54))], "#2E4A40", shade=3)
    c.part([poly((4, 8), (82, 8), (82, 12), (4, 12))], WOOD, shade=1)
    chalk = "#F4ECD8"
    if not day:
        for x in (28, 44):
            c.flat([cap(x, 19, x, 45, 1.8), cap(x - 4, 23, x, 19, 1.6), cap(x - 5, 45, x + 5, 45, 1.6)], chalk)
        c.flat([cap(58, 30, 72, 30, .7), cap(58, 36, 70, 36, .7), cap(58, 42, 74, 42, .7)], chalk)
    else:
        for k in range(5):
            x = 14 + k * 14
            c.flat([cap(x, 46, x, 32, .9)], chalk)
            c.flat([ell(x, 27, 5, 6)], "#8AC05A")
    return c.outline().image()


def clothesline():
    c = Canvas(120, 40)
    c.flat([cap(0, 4, 60, 9, .6), cap(60, 9, 120, 4, .6)], "#C8B890")
    for x, w, h, color in ((12, 16, 22, "#C4624A"), (36, 20, 16, CREAM), (64, 14, 24, BLUE), (88, 18, 18, "#D8A03C")):
        c.part([poly((x, 7), (x + w, 8), (x + w - 1, 8 + h), (x + 1, 7 + h))], color, shade=2)
    return c.outline().image()


def sawbench():
    c = Canvas(86, 52)
    c.part([cap(14, 30, 10, 51, 2.4), cap(72, 30, 76, 51, 2.4)], WOOD, shade=1)
    c.part(teeth(44, 22, 15, .2, 12, 4), "#C8D0DC", shade=1)
    c.part([ell(44, 22, 15)], STEEL, shade=2)
    c.part([ell(44, 22, 4)], "#C4443A", shade=1)
    c.part([poly((4, 24), (82, 24), (82, 33), (4, 33))], "#5A6078", shade=2)
    return c.outline().image()


def blade():
    c = Canvas(36, 36)
    c.part(teeth(18, 18, 12, .1, 12, 5), "#D8E0E8", shade=1)
    c.part([ell(18, 18, 12)], STEEL, shade=3)
    c.part([ell(18, 18, 4)], "#C4443A", shade=1)
    for k in range(4):
        c.flat([ell(18 + cos(k * pi / 2 + .6) * 8, 18 + sin(k * pi / 2 + .6) * 8, 1.4)], DARK)
    return c.outline().image()


def belt():
    c = Canvas(48, 14)
    c.flat([poly((0, 0), (48, 0), (48, 14), (0, 14))], "#2A2430")
    c.flat([poly((0, 1), (48, 1), (48, 5), (0, 5))], "#5A4A48")
    for x in range(0, 48, 12):
        c.flat([poly((x + 2, 1), (x + 5, 1), (x + 8, 5), (x + 5, 5))], "#8A7060")
    for x in range(6, 48, 16):
        c.flat([ell(x, 10, 2.6)], "#6A7090")
    return c.image()


def fan():
    c = Canvas(76, 76)
    for k in range(4):
        a = k * pi / 2 + .3
        c.part([poly((38 + cos(a) * 6, 38 + sin(a) * 6), (38 + cos(a - .3) * 33, 38 + sin(a - .3) * 33), (38 + cos(a + .3) * 34, 38 + sin(a + .3) * 34), (38 + cos(a + .7) * 10, 38 + sin(a + .7) * 10))], "#8A96AC", shade=2)
    c.part([ell(38, 38, 8)], "#C4623A", shade=2)
    c.part([ell(38, 38, 3)], DARK, shade=0)
    return c.outline().image()


def trunk(kind=0):
    """Tronco vivo, enorme, para el fondo cercano. El tercero lleva su chapa."""
    w = (54, 72, 60)[kind]
    c = Canvas(w, 190)
    c.part([poly((2, 190), (10, 150), (12, 0), (w - 12, 0), (w - 10, 150), (w - 2, 190))], "#6A5240", shade=6)
    c.crease([cap(14 + k * 9, 4, 12 + k * 9.6, 184, .6) for k in range((w - 24) // 9)], "#6A5240")
    c.part([ell(12, 168, 9, 5), ell(w - 14, 150, 8, 5), ell(16, 92, 6, 4)], "#7AA850", shade=2)
    if kind == 2:
        c.part([poly((w / 2 - 8, 108), (w / 2 + 8, 108), (w / 2 + 8, 122), (w / 2 - 8, 122))], "#C8D8D4", shade=1)
        c.flat([cap(w / 2 - 5, 112, w / 2 + 5, 112, .6), cap(w / 2 - 5, 117, w / 2 + 3, 117, .6)], "#4A6A70")
    return c.outline().image()


def canopy():
    c = Canvas(150, 62)
    for k, (x, y, r) in enumerate(((20, 30, 20), (48, 20, 22), (78, 24, 24), (108, 18, 22), (132, 30, 18), (62, 40, 18), (96, 42, 18), (34, 44, 14))):
        c.part([ell(x, y, r, r * .72)], (LEAF, "#7AB850", "#5A9444")[k % 3], shade=3)
    return c.outline().image()


def fern():
    c = Canvas(52, 32)
    for a in (-1.1, -.6, -.15, .3, .8, 1.2):
        x, y = 26 + sin(a) * 23, 31 - cos(a) * 26
        c.part([cap(26, 31, (26 + x) / 2, (31 + y) / 2 - 3, 1.6, 1.4), cap((26 + x) / 2, (31 + y) / 2 - 3, x, y, 2.4, .7)], LEAF if a > 0 else "#5A9444", shade=1)
    return c.outline().image()


def tree(kind):
    """Árbol joven: el de Elia lleva cinta; el de Cardo vive bajo la cúpula."""
    c = Canvas(120, 150)
    c.part([cap(60, 149, 59, 90, 5, 4), cap(59, 92, 40, 66, 3, 1.8), cap(59, 88, 82, 60, 3, 1.8), cap(59, 92, 60, 50, 3.4, 2)], "#7A5A44", shade=3)
    tones = (LEAF, "#8AC05A", "#5A9444") if kind != 1 else ("#C8A03C", "#E0C05A", "#A8842E")
    for k, (x, y, r) in enumerate(((38, 58, 22), (82, 52, 23), (60, 34, 26), (30, 74, 13), (92, 72, 13), (60, 62, 18))):
        c.part([ell(x, y, r, r * .8)], tones[k % 3], shade=4)
    if kind == 0:
        c.part([cap(54, 106, 66, 105, 2.2)], BLUE, shade=1)
        c.part([poly((65, 105), (78, 112), (70, 114), (76, 121), (64, 109))], BLUE, shade=1)
    return c.outline().image()


def fence():
    c = Canvas(130, 34)
    for k, x in enumerate(range(6, 128, 20)):
        c.part([cap(x, 33, x + (k % 3) - 1, 6 + (k * 5) % 6, 2.2)], WOOD, shade=1)
    c.part([cap(2, 16, 64, 13, 1.6), cap(62, 14, 128, 18, 1.6), cap(3, 25, 127, 26, 1.6)], "#B8865A", shade=1)
    return c.outline().image()


def cabin():
    c = Canvas(150, 104)
    c.part([poly((14, 104), (16, 46), (132, 46), (134, 104))], "#8A6A50", shade=6)
    c.crease([cap(16, y, 133, y, .7) for y in range(56, 102, 10)], "#8A6A50")
    c.part([poly((2, 52), (32, 12), (118, 12), (148, 52), (140, 56), (10, 56))], "#5A7A4A", shade=5)
    c.part([ell(40, 22, 14, 5), ell(96, 18, 18, 5)], "#7AA850", shade=2)
    c.part([poly((28, 104), (28, 66), (52, 66), (52, 104))], "#5A3A2C", shade=2)
    c.dot(47, 86, BRASS, 2, 3)
    c.part([poly((78, 86), (78, 66), (112, 66), (112, 86))], "#22384A", shade=1)
    c.flat([cap(95, 66, 95, 86, .8), cap(78, 76, 112, 76, .8)], "#C8B090")
    c.part([poly((74, 87), (116, 87), (112, 95), (78, 95))], WOOD, shade=1)
    for x in (82, 91, 100, 108):
        c.part([ell(x, 85, 3.4)], ("#E8B048", "#C84A6A", "#A85AC8", BLUE)[x % 4], shade=1)
    c.part([cap(126, 104, 126, 78, 1), poly((120, 78), (132, 78), (130, 90), (122, 90))], GLASS, shade=1)
    return c.outline().image()


def doorframe():
    """El marco con las alturas que Elia calculaba."""
    c = Canvas(54, 100)
    c.part([poly((4, 100), (4, 6), (50, 6), (50, 100), (40, 100), (40, 16), (14, 16), (14, 100))], WOOD, shade=4)
    c.flat([poly((14, 16), (40, 16), (40, 100), (14, 100))], "#2A2230")
    for k, y in enumerate((78, 71, 65, 60, 56)):
        c.flat([cap(4, y, 13, y, .7)], CREAM)
        c.flat([ell(7 + k % 2, y - 2, 1)], BLUE)
    return c.outline().image()


def kiln():
    c = Canvas(120, 104)
    c.part([poly((6, 104), (6, 44), (26, 14), (94, 14), (114, 44), (114, 104))], BRICK, shade=7)
    c.crease([cap(8, y, 112, y, .5) for y in range(30, 102, 9)] + [cap(x + (y // 9 % 2) * 9, y, x + (y // 9 % 2) * 9, y + 9, .4) for y in range(30, 96, 9) for x in range(20, 104, 18)], BRICK)
    c.part([poly((34, 104), (34, 66), (46, 52), (74, 52), (86, 66), (86, 104))], "#2A1E28", shade=1)
    c.part([poly((40, 104), (42, 84), (52, 74), (60, 86), (70, 72), (78, 86), (80, 104))], "#FF9A3A", shade=1)
    c.flat([poly((50, 104), (54, 90), (60, 96), (68, 88), (72, 104))], "#FFE48A")
    c.part([poly((48, 14), (48, 0), (72, 0), (72, 14))], "#5A4A4A", shade=2)
    return c.outline().image()


def rack():
    """Tablas puestas a secar."""
    c = Canvas(88, 70)
    c.part([cap(8, 70, 8, 4, 2), cap(80, 70, 80, 4, 2)], DARK, shade=1)
    for k, y in enumerate((14, 30, 46, 62)):
        c.part([poly((2, y), (86, y - 1), (86, y + 5), (2, y + 6))], (WOOD, "#B8865A", "#8A5A3C", "#C89A6A")[k], shade=2)
    return c.outline().image()


def bookcase():
    """Vitrina de maderas extintas, cada una con su placa."""
    c = Canvas(90, 108)
    c.part([poly((4, 108), (4, 8), (86, 8), (86, 108))], VARNISH, shade=5)
    c.part([poly((0, 10), (4, 2), (86, 2), (90, 10))], "#9A5238", shade=2)
    for row, y in enumerate((16, 48, 80)):
        c.flat([poly((10, y), (80, y), (80, y + 24), (10, y + 24))], "#2A1620")
        for k in range(4):
            x = 14 + k * 17
            c.part([poly((x, y + 4), (x + 12, y + 4), (x + 12, y + 17), (x, y + 17))], ("#C89A6A", "#8A4A34", "#D8C090", "#5A3A2C", "#A86A3C", "#B8A078")[(row * 4 + k) % 6], shade=1)
            c.flat([poly((x + 2, y + 19), (x + 10, y + 19), (x + 10, y + 22), (x + 2, y + 22))], BRASS)
    return c.outline().image()


def chandelier():
    c = Canvas(76, 60)
    c.part([cap(38, 0, 38, 26, 1.4)], BRASS, shade=1)
    c.part([ell(38, 34, 30, 6)], BRASS, shade=2)
    for x in (12, 25, 38, 51, 64):
        c.part([cap(x, 33, x, 24, 1.8)], CREAM, shade=0)
        c.flat([ell(x, 21, 2.2, 3.4)], "#FFE48A")
    c.part([ell(38, 46, 7)], BRASS, shade=1)
    c.flat([ell(38, 46, 3.6)], "#2A1620")
    return c.outline().image()


def armchair():
    c = Canvas(48, 50)
    c.part([poly((8, 40), (6, 10), (16, 4), (34, 4), (42, 10), (40, 40))], "#6A2A3A", shade=4)
    c.part([poly((4, 44), (4, 26), (12, 24), (13, 34), (35, 34), (36, 24), (44, 26), (44, 44))], "#8A3A4A", shade=3)
    c.part([cap(9, 44, 8, 49, 1.8), cap(39, 44, 40, 49, 1.8)], VARNISH, shade=1)
    return c.outline().image()


def dome(level):
    """Cúpula de vidrio: entera, rajada y rota."""
    c = Canvas(200, 190)
    if level < 2:
        shape = [poly((10, 190), (10, 90), (28, 44), (64, 14), (100, 6), (136, 14), (172, 44), (190, 90), (190, 190))]
        mask = c.mask(shape)
        c.paint(mask & ((c.px[..., 3] == 0)), (168, 220, 228))
        import numpy as np
        ys, xs = np.nonzero(mask)
        keep = (ys + xs) % 4 == 0
        c.px[...] = 0
        c.px[ys[keep], xs[keep]] = (200, 236, 240, 255)
    for x1, y1, x2, y2 in ((10, 190, 10, 90), (10, 90, 28, 44), (190, 190, 190, 90), (190, 90, 172, 44), (28, 44, 64, 14), (172, 44, 136, 14)) + (() if level == 2 else ((64, 14, 100, 6), (100, 6, 136, 14), (70, 190, 70, 14), (130, 190, 130, 14), (10, 90, 190, 90))):
        c.part([cap(x1, y1, x2, y2, 2.4)], "#D8C8A0", shade=1)
    if level == 1:
        for a in ((80, 40, 96, 66), (96, 66, 88, 92), (96, 66, 120, 80), (120, 80, 150, 70), (120, 80, 124, 116)):
            c.flat([cap(*a, .8)], "#FFFFFF")
    return c.image()


def hangdeck():
    """Plataforma de corte: nueve baldosas colgadas de dos cables."""
    c = Canvas(144, 22)
    c.part([poly((1, 2), (143, 2), (140, 14), (4, 14))], WOOD, shade=3)
    c.crease([cap(k * 18 + 10, 3, k * 18 + 10, 13, .6) for k in range(8)], WOOD)
    c.part([poly((1, 1), (143, 1), (143, 5), (1, 5))], "#C89A62", shade=1)
    c.part([cap(12, 14, 132, 14, 2)], "#5A6078", shade=1)
    c.part([ell(12, 6, 4), ell(132, 6, 4)], BRASS, shade=1)
    return c.outline().image()


def bigrings():
    """Corte de un árbol enorme: los años de lluvia, los de sequía y una franja negra."""
    c = Canvas(210, 150)
    c.part([ell(105, 84, 103, 80)], BARK, shade=8)
    c.part([ell(105, 82, 94, 72)], PALE, shade=6)
    widths = (90, 88, 86, 84, 82, 74, 64, 55, 47, 45, 43, 41, 39, 30, 20, 10)
    for k, r in enumerate(widths):
        tone = "#B8885A" if k % 2 else "#A8744A"
        c.crease([cap(105 + cos(a * pi / 20) * r, 82 + sin(a * pi / 20) * r * .77, 105 + cos((a + 1) * pi / 20) * r, 82 + sin((a + 1) * pi / 20) * r * .77, .7) for a in range(40)], tone)
    c.flat([cap(105 + cos(a * pi / 20) * 36, 82 + sin(a * pi / 20) * 27.6, 105 + cos((a + 1) * pi / 20) * 36, 82 + sin((a + 1) * pi / 20) * 27.6, 1.8) for a in range(40)], "#2A1E20")
    c.crease([cap(105, 82, 170, 40, .8), cap(105, 82, 60, 130, .7)], BARK)
    c.flat([poly((0, 140), (210, 140), (210, 150), (0, 150))], BARK)
    return c.outline().image()


def icons():
    """Marcos de 16 px para el cuaderno y la barra."""
    return {
        "item/hook/0": art(16, 16, ([cap(8, 1, 8, 8, 1.1)], "#C8B890", 0), ([cap(8, 8, 8, 13, 1.6), cap(8, 13, 3, 10, 1.4, .8), cap(8, 13, 13, 10, 1.4, .8)], "#C8D0DC", 1), ([ell(8, 2.6, 2.2)], BRASS, 1)),
        "item/wind/0": art(16, 16, ([poly((3, 3), (13, 3), (13, 13), (3, 13))], "#5A9A6A", 1), ([cap(5, 6, 10, 6, .8), cap(10, 6, 10.6, 5, .7), cap(5, 9, 11, 9, .8), cap(6, 11.4, 9, 11.4, .7)], "#E8FFE8", 0)),
        "item/disc/0": art(16, 16, (teeth(8, 8, 4.6, 0, 8, 2.6), "#FFE0A0", 0), ([ell(8, 8, 4.8)], "#D8A03C", 1), ([ell(8, 8, 1.8)], "#4FC7B4", 0)),
        "item/seed/0": art(16, 16, ([ell(8, 9, 4.6, 5.4)], "#A8744A", 1), ([cap(8, 4, 8, 13, .5)], "#E0C090", 0), ([ell(10.6, 3.4, 2.6, 1.6)], LEAF, 0)),
        "item/helmet/0": art(16, 16, ([ell(8, 8, 6, 5), poly((2, 8), (14, 8), (14, 10), (2, 10))], "#D8A03C", 1), ([cap(1.6, 10.6, 14.4, 10.6, 1)], "#A8742A", 0)),
        "item/wood/0": art(16, 16, ([cap(3, 6, 13, 5, 2), cap(3, 11, 13, 10, 2)], WOOD, 1), ([cap(7, 3, 8, 13, .9)], "#C8B890", 0)),
        "item/tone/0": art(16, 16, ([poly((2, 5), (14, 3), (14, 12), (2, 14))], "#C89A5A", 1), ([ell(8, 8.6, 2.4)], "#4A2A20", 0)),
        "item/card/0": art(16, 16, ([poly((2, 4), (14, 4), (14, 13), (2, 13))], CREAM, 1), ([cap(3, 5, 8, 9, .5), cap(8, 9, 13, 5, .5)], "#A89878", 0), ([cap(2.6, 8.6, 13.4, 8.6, 1)], BLUE, 0)),
    }


def grove_frames() -> dict:
    p = {
        "log": log(), "logbridge": logbridge(), "stump/0": stump(0), "stump/1": stump(1), "stump/2": stump(2), "ribbon/0": ribbon(), "ribbon/1": ribbon(True), "logpile": pile(),
        "hut/0": hut(0), "hut/1": hut(1), "hut/2": hut(2), "daysboard/0": board(), "daysboard/1": board(1), "clothesline": clothesline(), "sawbench": sawbench(), "blade": blade(), "belt": belt(),
        "roller": art(16, 16, ([ell(8, 8, 7)], "#5A6078", 2), ([ell(8, 8, 2.6)], BRASS, 0)),
        "pan": art(56, 16, ([poly((2, 3), (54, 3), (48, 13), (8, 13))], "#8A5A3C", 2), ([cap(3, 3, 53, 3, 1.5)], BRASS, 0)),
        "tray": art(66, 14, ([poly((1, 2), (65, 2), (62, 10), (4, 10))], "#7A8294", 2), ([cap(4, 3, 62, 3, 1)], "#C8D0DC", 0)),
        "pulley": art(22, 22, ([ell(11, 11, 9)], "#6A7090", 2), ([ell(11, 11, 3)], BRASS, 0)),
        "ring": art(24, 24, ([cap(12, 0, 12, 7, 1.6)], DARK, 0), ([ell(12, 14, 8.6)], BRASS, 2), ([ell(12, 14, 4.4)], "#2A2030", 0)),
        "branch": art(64, 26, ([cap(2, 6, 62, 11, 4, 2)], BARK, 3), ([ell(12, 14, 8, 4), ell(50, 5, 9, 4), ell(58, 14, 6, 3)], LEAF, 1), ([ell(32, 14, 5)], "#C8B890", 1), ([ell(32, 14, 2.4)], "#2A2030", 0)),
        "mushroom": art(58, 34, ([cap(29, 33, 29, 18, 6, 5)], CREAM, 2), ([ell(29, 14, 27, 12), poly((2, 14), (56, 14), (52, 19), (6, 19))], "#E0704A", 4), ([ell(17, 10, 4, 2.4), ell(32, 7, 4.4, 2.6), ell(44, 13, 3.4, 2)], CREAM, 0)),
        "rope": art(14, 60, ([cap(7, 0, 7, 59, 2.2)], "#C8B890", 1), ([cap(5, 6 + k * 9, 9, 9 + k * 9, .6) for k in range(6)], "#8A7448", 0)),
        "fan": fan(), "trunk/0": trunk(0), "trunk/1": trunk(1), "trunk/2": trunk(2), "canopy": canopy(), "fern": fern(), "elia": tree(0), "lasttree": tree(1), "lasttree/free": tree(2), "fence": fence(), "cabin": cabin(), "doorframe": doorframe(),
        "kiln": kiln(), "rack": rack(), "bookcase": bookcase(), "chandelier": chandelier(), "armchair": armchair(), "dome/0": dome(0), "dome/1": dome(1), "dome/2": dome(2),
        "barricade": art(30, 68, ([cap(6, 67, 6, 6, 3.4), cap(15, 67, 15, 2, 3.4), cap(24, 67, 24, 7, 3.4)], WOOD, 2), ([cap(2, 20, 28, 24, 2), cap(2, 46, 28, 42, 2)], "#8A5A3C", 1), ([ell(6, 21, 1.4), ell(24, 23, 1.4), ell(6, 45, 1.4), ell(24, 43, 1.4)], DARK, 0)),
        "hangdeck": hangdeck(), "bigrings": bigrings(),
        "axestump": art(48, 48, ([poly((6, 48), (9, 28), (39, 28), (42, 48))], BARK, 3), ([ell(24, 28, 15, 5)], PALE, 1), ([cap(24, 26, 40, 5, 1.8)], WOOD, 1), ([poly((17, 18), (27, 16), (29, 28), (19, 29))], "#C8D0DC", 1)),
        "mailbag": art(48, 40, ([poly((8, 39), (4, 18), (16, 8), (34, 8), (44, 20), (40, 39))], "#8A6A4A", 4), ([cap(14, 10, 36, 11, 1.6)], "#5A3A2C", 0), ([poly((14, 8), (26, 3), (30, 11), (18, 14)), poly((27, 9), (38, 5), (40, 14), (30, 16))], CREAM, 1)),
        "cookpot": art(54, 50, ([cap(8, 50, 26, 6, 1.4), cap(46, 50, 28, 6, 1.4), cap(27, 8, 27, 20, .8)], DARK, 0), ([ell(27, 32, 14, 11), poly((13, 24), (41, 24), (41, 31), (13, 31))], "#4A4A58", 3), ([ell(27, 24, 13, 3)], "#C8703A", 0), ([poly((18, 50), (22, 43), (27, 48), (32, 42), (37, 50))], "#FF9A3A", 1)),
        "oillamp": art(22, 30, ([cap(11, 0, 11, 6, .9)], DARK, 0), ([poly((6, 8), (16, 8), (18, 22), (4, 22))], "#FFC86A", 1), ([cap(4, 24, 18, 24, 2), cap(6, 7, 16, 7, 1.4)], BRASS, 1)),
        "ledgerdesk": art(76, 46, ([poly((4, 46), (6, 20), (70, 20), (72, 46))], VARNISH, 4), ([poly((2, 16), (74, 16), (74, 21), (2, 21))], "#9A5238", 1), ([poly((24, 16), (26, 8), (48, 8), (50, 16))], CREAM, 1), ([cap(37, 8, 37, 16, .6)], "#A89878", 0)),
        "potsprout": art(20, 28, ([poly((3, 14), (17, 14), (15, 27), (5, 27))], GLASS, 1), ([poly((4, 20), (16, 20), (15, 27), (5, 27))], "#5A4030", 1), ([cap(10, 20, 10, 9, .9)], MOSS, 0), ([ell(6, 8, 4, 2.2), ell(14, 6, 4, 2.2)], LEAF, 1)),
        "bed": art(70, 34, ([poly((4, 34), (4, 8), (10, 8), (10, 34)), poly((62, 34), (62, 16), (67, 16), (67, 34))], WOOD, 1), ([poly((9, 28), (9, 18), (63, 20), (63, 28))], "#6A8AA8", 3), ([ell(17, 16, 7, 4)], CREAM, 1)),
        "jars": art(64, 34, ([poly((1, 26), (63, 26), (63, 31), (1, 31))], WOOD, 1), *[([poly((x, 26), (x, 10), (x + 10, 10), (x + 10, 26))], GLASS, 1) for x in (4, 19, 34, 49)], *[([poly((x + 1, 25), (x + 1, y), (x + 9, y), (x + 9, 25))], tone, 0) for x, y, tone in ((4, 17, "#A8744A"), (19, 14, "#5A3A2C"), (34, 19, "#D8C090"), (49, 16, "#8A9A4A"))]),
        "leaves": art(70, 12, *[([ell(6 + k * 8, 8 - k % 3, 5, 2.6)], ("#7AB84A", "#C8D05A", "#E0A040")[k % 3], 0) for k in range(8)]),
    }
    return {f"prop/{k}": v for k, v in p.items()} | icons()
