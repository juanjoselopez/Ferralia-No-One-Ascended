"""Yermo de Vidrio: enemigos, objetos y la Caravana sin Conductor."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly
from stations import simple

GLASS, PALE, SAND, CLOTH = "#6FB4B4", "#D8F4EC", "#C8A878", "#C4622D"
STEEL, DARK, BRASS, WOOD = "#6A7090", "#3A3E54", "#B8863B", "#7A4A34"


def scorpion(step=0.0, tail=0.0, low=0):
    """Vidrio vivo: solo se nota cuando se mueve."""
    c = Canvas(60, 44)
    y = 32 + low
    for k in range(4):
        x = 20 + k * 6
        swing = sin(step + k * 1.7) * 2.5
        c.part([cap(x, y, x - 3 + swing, y + 5, 1.5, 1.2), cap(x - 3 + swing, y + 5, x - 5 + swing, 42, 1.2, .8)], "#4A8A92", light=0)
    points = [(16, y - 2)] + [(16 - 9 * cos(a) + tail * (6 + k * 8), y - 8 - k * 6 + tail * k * 1.4) for k, a in enumerate((.4, .3, -.4, -1.3))]
    for (x1, y1), (x2, y2) in zip(points, points[1:]):
        c.part([cap(x1, y1, x2, y2, 3.4, 2.6)], GLASS, shade=1)
    tx, ty = points[-1]
    c.part([poly((tx - 2, ty - 4), (tx + 10, ty + 1 + tail * 4), (tx - 1, ty + 4))], "#F0702A", shade=1)
    c.part([ell(27, y - 2, 14, 7)], GLASS, shade=3)
    for x in (20, 27, 34):
        c.flat([cap(x, y - 7, x + 2, y - 1, .6)], PALE)
    c.part([cap(38, y, 46, y - 3, 2.4, 2), ell(49, y - 4, 5, 4)], GLASS, shade=1)
    c.flat([poly((50, y - 4), (56, y - 6), (56, y - 2))], (0, 0, 0))
    c.dot(37, y - 5, "#F0702A", 2, 2)
    c.dot(41, y - 5, "#F0702A", 2, 2)
    return c.outline().image()


def roller(turn, opened=False):
    c = Canvas(40, 40)
    if opened:   # Abierto: panza blanda al aire.
        c.part([ell(20, 28, 14, 9)], SAND, shade=3)
        c.part([ell(20, 24, 10, 5)], "#F2D7B0", shade=1)
        for k in range(6):
            c.part([poly((7 + k * 5, 30), (4 + k * 6, 39), (11 + k * 5, 33))], PALE, shade=1)
        c.part([ell(33, 22, 5)], SAND, shade=1)
        c.dot(34, 20, "#2A1A20", 2, 3)
        return c.outline().image()
    for k in range(10):
        a = turn + k * pi / 5
        c.part([poly((20 + cos(a - .2) * 11, 21 + sin(a - .2) * 11), (20 + cos(a) * 18, 21 + sin(a) * 18), (20 + cos(a + .2) * 11, 21 + sin(a + .2) * 11))], PALE, shade=0, light=0)
    c.part([ell(20, 21, 12.5)], SAND, shade=3)
    for k in range(3):
        a = turn + k * 2.1
        c.flat([cap(20 + cos(a) * 3, 21 + sin(a) * 3, 20 + cos(a) * 10, 21 + sin(a) * 10, 1)], "#7A5A44")
    return c.outline().image()


def vulture(flap, loot=False):
    c = Canvas(64, 48)
    for side, color in ((-1, "#4A3E52"), (1, "#6A5A70")):
        x = 31 + side * 5
        c.part([poly((x, 20), (x + side * 12, 13 - flap), (x + side * 25, 19 - flap * 1.7), (x + side * 19, 25 - flap), (x + side * 12, 26 - flap * .5), (x + side * 3, 30))], color, shade=2)
    c.part([ell(31, 26, 8, 9)], "#5A4A60", shade=3)
    c.part([ell(35, 17, 5, 3)], "#E8E0D0", shade=1)
    c.part([cap(36, 16, 40, 9, 2, 1.8), ell(42, 8, 4)], "#D88A7A", shade=1)
    c.part([poly((44, 6), (52, 10), (44, 11))], BRASS, shade=1)
    c.dot(42, 6, "#2A1A20", 2, 2)
    c.part([cap(28, 34, 27, 40, 1.2), cap(34, 34, 35, 40, 1.2)], BRASS, light=0)
    if loot:
        c.part([ell(31, 42, 4)], "#FFD24A", shade=1)
    return c.outline().image()


def loco(i=0, stun=False):
    """Cabeza de la Caravana: lleva años siguiendo una ruta que ya no existe."""
    c = Canvas(112, 72)
    for k, x in enumerate((24, 54, 86)):
        c.part([ell(x, 60, 11)], DARK, shade=2)
        a = i * pi / 4 + k
        c.flat([cap(x - cos(a) * 8, 60 - sin(a) * 8, x + cos(a) * 8, 60 + sin(a) * 8, 1.2), cap(x + sin(a) * 8, 60 - cos(a) * 8, x - sin(a) * 8, 60 + cos(a) * 8, 1.2)], BRASS)
    c.part([poly((4, 54), (4, 24), (70, 20), (98, 32), (104, 54))], WOOD, shade=4)
    c.part([poly((8, 24), (12, 8), (52, 6), (58, 22))], CLOTH, shade=3)
    for x in (20, 32, 44):
        c.flat([cap(x, 9, x - 1, 22, .8)], "#8A3A22")
    c.part([cap(68, 20, 68, 4, 4, 5)], DARK, shade=2)
    c.part([poly((92, 58), (98, 30), (111, 58))], STEEL, shade=2)
    c.part([ell(84, 36, 8)], DARK, shade=1)
    c.flat([ell(85, 36, 5.4)], "#5A5060" if stun else "#FFD24A")
    if not stun:
        c.dot(84, 32, "#FFFFFF", 3, 3)
    c.part([poly((14, 32), (40, 31), (40, 44), (14, 44))], "#241A2C", shade=0)
    c.dot(26, 36, "#4A3A54", 3, 8)   # El asiento del conductor, vacío.
    return c.outline().image()


def train_car():
    c = Canvas(96, 64)
    for x in (20, 76):
        c.part([ell(x, 53, 10)], DARK, shade=2)
        c.flat([ell(x, 53, 3)], BRASS)
    c.part([poly((3, 46), (3, 6), (93, 6), (93, 46))], WOOD, shade=4)
    c.part([poly((0, 1), (96, 1), (96, 8), (0, 8))], "#A8805A", shade=2)
    for x in (24, 48, 72):
        c.flat([cap(x, 9, x, 45, .7)], "#4A2A24")
    c.part([poly((34, 16), (62, 16), (62, 34), (34, 34))], "#E8D8B0", shade=1)
    c.flat([poly((42, 30), (48, 19), (54, 30))], CLOTH)   # Marca de la caravana de Dunia.
    return c.outline().image()


def wreck():
    c = Canvas(98, 52)
    for x, y in ((18, 42), (80, 44)):
        c.part([ell(x, y, 9)], DARK, shade=2)
        c.flat([ell(x, y, 3)], BRASS)
    c.part([poly((3, 40), (3, 8), (95, 8), (95, 40))], "#8A6450", shade=4)
    c.part([poly((1, 3), (97, 3), (97, 9), (1, 9))], "#A8805A", shade=2)
    c.flat([poly((30, 40), (34, 20), (52, 24), (60, 18), (64, 40))], "#2A1E30")
    c.part([poly((66, 14), (88, 14), (88, 28), (80, 25), (74, 31), (66, 27))], CLOTH, shade=1)
    return c.outline().image()


def print_wall(cover):
    """Silueta impresa en el muro. Una levanta los brazos; la otra se tapa la cara."""
    c = Canvas(72, 100)
    c.part([poly((2, 6), (68, 2), (70, 99), (2, 99))], "#B8C8BC", shade=4)
    ink = "#4A5A60"
    c.flat([ell(36, 34, 6.4, 7), cap(36, 48, 36, 68, 7, 6), cap(33, 70, 30, 97, 3.6, 3), cap(39, 70, 43, 97, 3.6, 3)], ink)
    if cover:
        c.flat([cap(29, 46, 24, 36, 3, 2.6), cap(24, 36, 36, 30, 2.6), cap(43, 46, 48, 36, 3, 2.6), cap(48, 36, 36, 32, 2.6)], ink)
    else:
        c.flat([cap(29, 46, 20, 24, 3, 2.4), cap(43, 46, 52, 24, 3, 2.4)], ink)
    return c.outline().image()


def props():
    p = {"wreck": wreck(), "traincar": train_car(), "print/up": print_wall(False), "print/cover": print_wall(True)}
    p["shards"] = simple(48, 40, ([poly((4, 40), (10, 12), (18, 40)), poly((14, 40), (26, 2), (34, 40)), poly((30, 40), (40, 18), (46, 40))], GLASS, 3), ([cap(26, 8, 24, 30, .8)], PALE, 0))
    p["tent"] = simple(112, 68, ([poly((2, 67), (56, 3), (110, 67))], CLOTH, 5), ([poly((42, 67), (56, 22), (70, 67))], "#3A2430", 0), ([cap(56, 3, 56, 0, 1.4)], WOOD, 0), ([poly((14, 54), (22, 44), (32, 44), (26, 54))], "#E8C088", 1))
    p["sign"] = simple(52, 48, ([cap(26, 10, 26, 48, 2.4)], WOOD, 1), ([poly((2, 6), (42, 4), (50, 12), (42, 21), (2, 20))], "#A8805A", 2), ([cap(8, 12, 34, 11, .9), cap(8, 16, 26, 15, .7)], "#4A2A24", 0))
    p["cloaks"] = simple(100, 78, ([cap(8, 12, 92, 12, 2)], WOOD, 1), ([cap(12, 12, 12, 77, 2.4), cap(88, 12, 88, 77, 2.4)], WOOD, 1),
                         *[([poly((x - 7, 13), (x + 7, 13), (x + 10, h), (x - 9, h + 3))], color, 3) for x, h, color in ((26, 58, "#8A7A9A"), (44, 64, "#C48A4A"), (62, 56, "#5A8A8A"), (77, 60, "#A85A4A"))])
    p["cairn"] = simple(44, 40, ([ell(22, 33, 19, 7)], "#8AA0A0", 2), ([ell(21, 22, 13, 6)], "#A8BCBA", 2), ([ell(23, 13, 8, 5)], "#8AA0A0", 2), ([ell(22, 6, 4, 3)], PALE, 1))
    p["hook"] = simple(26, 20, ([cap(2, 10, 24, 10, 3)], STEEL, 1), ([ell(13, 10, 7)], "#FFD24A", 2), ([ell(13, 10, 3)], "#FFFFFF", 0))
    return {f"prop/{k}": v for k, v in p.items()}


def glass_frames() -> dict:
    out = {"scorpion/idle/0": scorpion(), "scorpion/wind/0": scorpion(0, -.5, 1), "scorpion/wind/1": scorpion(0, -.6, 2), "scorpion/sting/0": scorpion(1, 1, 1)}
    out.update({f"scorpion/run/{i}": scorpion(i * pi / 2) for i in range(4)})
    out.update({f"roller/roll/{i}": roller(i * pi / 10) for i in range(4)})
    out["roller/open/0"] = roller(0, True)
    for name, loot in (("fly", False), ("loot", True)):
        out.update({f"vulture/{name}/{i}": vulture(sin(i * pi / 2) * 9, loot) for i in range(4)})
    out["vulture/swoop/0"] = vulture(12)
    out.update({f"caravan/roll/{i}": loco(i) for i in range(4)})
    out["caravan/idle/0"], out["caravan/stun/0"] = loco(), loco(1, True)
    canopy = Canvas(64, 30)
    canopy.part([poly((3, 20), (12, 6), (32, 1), (52, 6), (61, 20), (50, 15), (41, 18), (32, 14), (23, 18), (14, 15))], "#5A8A8A", shade=3)
    canopy.flat([cap(6, 19, 26, 29, .5), cap(58, 19, 38, 29, .5)], "#E8D8B0")
    out["fx/canopy/0"] = canopy.outline().image()
    out["item/mantle/0"] = simple(16, 16, ([poly((1, 9), (4, 3), (8, 1), (12, 3), (15, 9), (11, 7), (8, 9), (5, 7))], "#5A8A8A", 1), ([cap(3, 9, 7, 14, .5), cap(13, 9, 9, 14, .5)], "#E8D8B0", 0))
    out["item/cloth/0"] = simple(16, 16, ([poly((2, 4), (14, 3), (14, 12), (2, 13))], CLOTH, 2), ([cap(3, 7, 13, 6, .6)], "#F2D7B0", 0))
    out["item/badge/0"] = simple(16, 16, ([ell(8, 8, 6.4)], "#E8D8B0", 1), ([poly((4, 11), (8, 4), (12, 11))], CLOTH, 0))
    out.update(props())
    return out
