"""Fundición Crisol: enemigos, la Colada, maquinaria y objetos."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly
from stations import simple

STEEL, DARK, BRASS, WOOD, RUST = "#6A7090", "#3A3E54", "#B8863B", "#7A4A34", "#8A4A3C"
HOT, GLOW, WHITE, COLD = "#F0702A", "#FFC94A", "#FFF6D0", "#7A9AB0"


def slag(step=0.0, squash=0):
    """Escoria: metal que se enfrió por fuera y sigue vivo por dentro."""
    c = Canvas(48, 40)
    b = sin(step) * 1.5
    c.part([ell(24, 28 + squash, 16 + squash, 11 - squash + b)], "#4A3A40", shade=4)
    c.flat([cap(12, 26, 19, 22 + b, 1.4), cap(19, 22 + b, 25, 30, 1.2), cap(25, 30, 35, 24 - b, 1.3), cap(30, 34, 37, 31, 1)], HOT)
    c.flat([cap(19, 23 + b, 25, 29, .6)], GLOW)
    c.dot(29, 22 + b, WHITE, 3, 3)
    c.dot(35, 23 + b, WHITE, 2, 3)
    for x in (13, 24, 34):
        c.part([ell(x + sin(step + x) * 2, 37, 4, 2.6)], "#4A3A40", shade=1)
    return c.outline().image()


def bellows(blow=0):
    c = Canvas(64, 52)
    for x in (18, 34):
        c.part([cap(x, 40, x, 49, 3, 4)], DARK, shade=1)
    squeeze = 4 if blow else 0
    c.part([poly((6, 40 - squeeze), (8, 12 + squeeze), (38, 18), (38, 36))], RUST, shade=3)
    for x in (14, 21, 28):
        c.flat([cap(x, 15 + squeeze, x, 38 - squeeze, .8)], "#5A2E2A")
    c.part([poly((37, 18), (52, 23), (52, 31), (37, 36))], BRASS, shade=2)
    c.part([ell(53, 27, 3, 6)], DARK, shade=1)
    if blow:
        c.flat([cap(56, 22, 63, 20, .8), cap(56, 27, 63, 27, .8), cap(56, 32, 63, 34, .8)], "#E8E0D8")
    c.part([ell(22, 9, 5)], STEEL, shade=1)
    c.dot(24, 8, "#FFB04A", 3, 2)
    return c.outline().image()


def anvil(angry=False):
    c = Canvas(56, 40)
    c.part([poly((2, 6), (54, 6), (50, 16), (38, 20), (38, 30), (46, 38), (10, 38), (18, 30), (18, 20), (6, 16))], STEEL, shade=4)
    c.part([poly((2, 3), (54, 3), (54, 8), (2, 8))], "#8A94A8", shade=1)
    c.dot(20, 22, HOT if angry else "#4A3A44", 5, 4)
    c.dot(31, 22, HOT if angry else "#4A3A44", 5, 4)
    return c.outline().image()


def welder(step=0.0, torch=0):
    c = Canvas(64, 56)
    for k, side in enumerate((-1, 1)):
        x = 27 + side * 5
        sw = sin(step + k * pi) * 4
        c.part([cap(x, 38, x + sw, 52, 3, 3)], DARK, shade=1)
    c.part([poly((16, 42), (18, 22), (37, 22), (39, 42))], "#6A5A3C", shade=3)
    c.part([poly((19, 21), (21, 6), (36, 6), (38, 21))], DARK, shade=2)
    c.flat([poly((29, 11), (37, 11), (37, 16), (29, 16))], GLOW if torch else "#4FC7B4")
    c.part([cap(32, 28, 46, 30, 2.8), cap(46, 30, 55, 30, 2, 1.4)], STEEL, shade=1)
    if torch:
        c.flat([ell(58, 30, 3 + torch, 2 + torch)], "#BFEFFF")
        c.flat([ell(58, 30, 2)], "#FFFFFF")
    c.part([ell(12, 32, 5, 9)], RUST, shade=2)
    return c.outline().image()


def serpent(kind, i=0):
    """La Colada. Al rojo no hay quien la toque; fría, se quiebra."""
    cold = kind == "cold"
    skin, seam = ("#5A6A80", COLD) if cold else ("#5A2E34", HOT)
    c = Canvas(72, 60)
    c.part([ell(30, 30, 25, 21)], skin, shade=4)
    jaw = 5 if i else 2
    c.part([poly((34, 27 - jaw), (68, 22 - jaw), (70, 28 - jaw // 2), (38, 32 - jaw // 2))], skin, shade=2)
    c.part([poly((34, 33 + jaw), (68, 38 + jaw), (70, 32 + jaw // 2), (38, 29 + jaw // 2))], skin, shade=2)
    c.flat([cap(10, 24, 22, 16, 1.6), cap(22, 16, 30, 26, 1.4), cap(12, 38, 26, 44, 1.6), cap(26, 44, 34, 36, 1.3)], seam)
    c.flat([ell(38, 30, 4, 3 + jaw * .5)], "#9AB0C4" if cold else GLOW)
    c.part([poly((8, 14), (4, 2), (18, 10)), poly((22, 9), (26, 0), (34, 11))], "#8A94A8" if cold else "#8A3A34", shade=2)
    c.dot(38, 18, "#2A1A20" if cold else WHITE, 5, 1 if cold else 4)
    return c.outline().image()


def coil(cold):
    c = Canvas(40, 40)
    c.part([ell(20, 20, 17)], "#5A6A80" if cold else "#5A2E34", shade=4)
    c.flat([cap(9, 17, 20, 11, 1.7), cap(20, 11, 30, 20, 1.5), cap(12, 28, 26, 30, 1.5)], COLD if cold else HOT)
    if not cold:
        c.flat([cap(11, 17, 20, 12, .7), cap(14, 28, 24, 30, .7)], GLOW)
    return c.outline().image()


def props():
    p = {}
    for i, color in enumerate(("#4FC7B4", "#C8E8F0")):
        p[f"valve/{i}"] = simple(28, 28, ([cap(14, 0, 14, 10, 3)], STEEL, 1), *[([cap(14, 15, 14 + cos(a + i * .4) * 10, 15 + sin(a + i * .4) * 10, 1.8)], "#C43A3A", 1) for a in (.4, 2, 3.5, 5.1)], ([ell(14, 15, 4)], color, 1))
    for i in (0, 1):
        t = -.6 if i else .6
        p[f"lever/{i}"] = simple(28, 34, ([poly((4, 33), (7, 24), (21, 24), (24, 33))], STEEL, 2), ([cap(14, 25, 14 + sin(t) * 16, 25 - cos(t) * 16, 1.6)], "#8C94A4", 1), ([ell(14 + sin(t) * 17, 25 - cos(t) * 17, 3.4)], "#C43A3A", 1))
    p["carrier"] = simple(52, 58, ([cap(26, 0, 26, 24, 1.2)], STEEL, 0), ([cap(26, 22, 5, 46, 1), cap(26, 22, 47, 46, 1)], STEEL, 0), ([ell(26, 22, 3.4)], BRASS, 1), ([poly((1, 46), (51, 46), (48, 56), (4, 56))], "#5A6078", 3))
    p["press"] = simple(52, 44, ([poly((18, 0), (34, 0), (34, 20), (18, 20))], "#8A94A8", 2), ([poly((1, 18), (51, 18), (51, 40), (1, 40))], STEEL, 4), ([poly((3, 36), (49, 36), (49, 43), (3, 43))], DARK, 1), ([cap(8, 26, 18, 26, 1.6), cap(24, 26, 34, 26, 1.6), cap(40, 26, 46, 26, 1.6)], GLOW, 0))
    p["root"] = simple(20, 66, ([cap(10, 65, 6, 44, 5, 4), cap(6, 44, 14, 24, 4, 4), cap(14, 24, 8, 1, 4, 3)], "#6A5A3C", 2), ([cap(14, 64, 16, 40, 3), cap(16, 40, 5, 16, 3, 2), cap(4, 60, 3, 30, 2)], "#5A7A4A", 1))
    p["furnace"] = simple(110, 96, ([poly((4, 95), (10, 26), (100, 26), (106, 95))], "#4A3A44", 6), ([poly((40, 26), (44, 0), (66, 0), (70, 26))], "#4A3A44", 3), ([poly((28, 94), (30, 52), (55, 42), (80, 52), (82, 94))], "#1E1018", 0),
                          ([poly((34, 94), (40, 66), (48, 78), (56, 56), (64, 76), (72, 64), (77, 94))], HOT, 0), ([poly((42, 94), (48, 80), (55, 70), (62, 82), (68, 94))], GLOW, 0), ([cap(16, 38, 94, 38, 1.6)], BRASS, 1))
    p["furnace/cold"] = simple(110, 96, ([poly((4, 95), (10, 26), (100, 26), (106, 95))], "#3E3A48", 6), ([poly((40, 26), (44, 0), (66, 0), (70, 26))], "#3E3A48", 3), ([poly((28, 94), (30, 52), (55, 42), (80, 52), (82, 94))], "#14101C", 0), ([poly((34, 94), (46, 86), (58, 89), (70, 84), (78, 94))], "#4A4658", 0), ([cap(16, 38, 94, 38, 1.6)], "#7A6A4A", 1))
    p["mold"] = simple(46, 30, ([poly((2, 6), (44, 6), (39, 29), (7, 29))], STEEL, 3), ([poly((5, 4), (41, 4), (40, 10), (6, 10))], HOT, 0), ([cap(10, 7, 32, 7, 1)], GLOW, 0))
    p["hull"] = simple(120, 60, ([poly((2, 4), (118, 4), (100, 58), (26, 58))], "#5A6078", 6), ([cap(14, 20, 108, 20, .9), cap(20, 36, 104, 36, .9)], DARK, 0), *[([ell(x, 12, 1.8)], BRASS, 0) for x in range(16, 112, 14)])
    p["desk"] = simple(80, 42, ([poly((2, 12), (78, 12), (78, 18), (2, 18))], "#6A3A2A", 2), ([poly((6, 18), (26, 18), (26, 41), (6, 41)), poly((54, 18), (74, 18), (74, 41), (54, 41))], "#6A3A2A", 2), ([poly((30, 11), (50, 11), (48, 5), (32, 5))], "#E8E0C8", 1), ([cap(64, 11, 64, 4, 1), ell(66, 3, 3)], BRASS, 1))
    p["plant"] = simple(34, 50, ([poly((9, 49), (6, 34), (28, 34), (25, 49))], "#C8643A", 2), *[([cap(17, 34, x, y, 2.6, 1)], "#5A8A4A", 1) for x, y in ((4, 14), (12, 4), (22, 5), (31, 16))])
    p["files"] = simple(46, 66, ([poly((2, 65), (2, 2), (44, 2), (44, 65))], STEEL, 4), *[([poly((5, y), (41, y), (41, y + 14), (5, y + 14))], "#7A84A0", 1) for y in (6, 25, 44)], *[([cap(18, y, 28, y, 1.2)], BRASS, 0) for y in (13, 32, 51)])
    p["tally"] = simple(70, 48, ([poly((1, 1), (69, 1), (69, 47), (1, 47))], "#2A3A34", 2), *[([cap(10 + k * 6, 10 + r * 13, 10 + k * 6, 18 + r * 13, .8)], "#E8E0C8", 0) for r in range(3) for k in range(9 - r * 2)], ([cap(6, 41, 30, 41, .8)], "#C43A3A", 0))
    p["cage"] = simple(56, 66, ([poly((1, 1), (55, 1), (55, 6), (1, 6)), poly((1, 60), (55, 60), (55, 65), (1, 65))], STEEL, 2), *[([cap(x, 5, x, 61, 1.6)], "#8A94A8", 0) for x in range(5, 56, 9)])
    p["rubble"] = simple(80, 34, ([poly((2, 33), (10, 14), (26, 18), (34, 4), (48, 16), (60, 8), (72, 20), (78, 33))], "#5A4A48", 4), ([cap(20, 28, 44, 10, 2)], STEEL, 1))
    p["bigcooler"] = simple(94, 34, ([poly((2, 4), (92, 4), (82, 20), (12, 20))], STEEL, 3), *[([poly((x, 20), (x + 14, 20), (x + 11, 32), (x + 3, 32))], "#4E8CA8", 2) for x in (18, 40, 62)], ([cap(14, 9, 80, 9, 1.4)], "#C8E8F0", 0), ([ell(47, 12, 5)], "#C8E8F0", 1))
    return {f"prop/{k}": v for k, v in p.items()}


def forge_frames() -> dict:
    out = {f"slag/run/{i}": slag(i * pi / 2) for i in range(4)} | {"slag/idle/0": slag(), "slag/idle/1": slag(1.6)}
    out |= {"bellows/idle/0": bellows(), "bellows/blow/0": bellows(1), "bellows/blow/1": bellows()}
    out |= {"anvil/idle/0": anvil(), "anvil/fall/0": anvil(True)}
    out |= {f"welder/run/{i}": welder(i * pi / 2) for i in range(4)} | {"welder/idle/0": welder(), "welder/torch/0": welder(0, 1), "welder/torch/1": welder(0, 3)}
    out |= {"colada/hot/0": serpent("hot"), "colada/hot/1": serpent("hot", 1), "colada/cold/0": serpent("cold"), "colada/coil/0": coil(False), "colada/coldcoil/0": coil(True)}
    for i in range(3):
        c = Canvas(20, 26)
        c.flat([poly((3, 26), (4 + i, 12), (9, 16), (10 + (i - 1) * 2, 2), (13, 15), (17 - i, 10), (17, 26))], HOT)
        c.flat([poly((6, 26), (8, 17), (10 + (i - 1), 9), (13, 18), (14, 26))], GLOW)
        out[f"fx/flame/{i}"] = c.image()
        c = Canvas(80, 20)
        c.flat([poly((0, 10), (18, 4 + i), (60, 3), (79, 10), (60, 17), (18, 16 - i))], HOT)
        c.flat([poly((20, 10), (40, 6), (66, 6), (76, 10), (66, 14), (40, 14))], WHITE)
        out[f"fx/lance/{i}"] = c.image()
        c = Canvas(24, 20)
        c.flat([poly((4, 0), (10, 0), (7, 12 + i * 3)), poly((14, 0), (20, 0), (17, 18 - i * 3))], HOT)
        c.flat([poly((5, 0), (9, 0), (7, 7)), poly((15, 0), (19, 0), (17, 8))], WHITE)
        out[f"fx/boost/{i}"] = c.image()
    icon = lambda *parts: simple(16, 16, *parts)
    out["item/boots/0"] = icon(([poly((3, 2), (8, 2), (8, 8), (13, 10), (13, 13), (3, 13))], WOOD, 1), ([poly((4, 13), (7, 13), (5.5, 16)), poly((9, 13), (12, 13), (10.5, 16))], HOT, 0))
    out["item/ember/0"] = icon(([poly((2, 5), (8, 1), (14, 5), (14, 12), (8, 15), (2, 12))], DARK, 1), ([poly((5, 12), (6, 7), (8, 4), (10, 8), (11, 12))], HOT, 0), ([ell(8, 11, 1.8)], GLOW, 0))
    out["item/lance/0"] = icon(([cap(2, 14, 11, 5, 1.2)], BRASS, 0), ([poly((9, 3), (15, 1), (13, 7))], HOT, 0))
    out["item/report/0"] = icon(([poly((3, 1), (13, 1), (13, 15), (3, 15))], "#E8E0C8", 1), ([cap(5, 5, 11, 5, .5), cap(5, 8, 11, 8, .5), cap(5, 11, 9, 11, .5)], "#8A3A3A", 0))
    out["item/plate/0"] = icon(([poly((2, 4), (14, 4), (14, 12), (2, 12))], BRASS, 1), ([cap(5, 8, 11, 8, .7)], WOOD, 0))
    out["item/core/0"] = icon(([ell(8, 8, 6.4)], STEEL, 1), ([ell(8, 8, 3.6)], "#4FE0C0", 0), ([ell(7, 7, 1.2)], "#FFFFFF", 0))
    out.update(props())
    return out
