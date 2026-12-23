"""Objetos de las salas nuevas del Subsuelo, efectos de combo e íconos del inventario."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly

RUST, STEEL, BRASS, WOOD, CREAM = "#8A5A3C", "#6A7090", "#B8863B", "#7A4A34", "#E8E0C8"


def simple(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade)
    return c.outline().image()


def crescent(start, end, thick, radius, color, size=80):
    """Estela en media luna; `color` distingue cada golpe del combo."""
    c = Canvas(size, size)
    m = size / 2
    angles = np.linspace(start, end, 26)
    edge = lambda k, r: r - thick * sin((k + .5) / 26 * pi)
    outer = [(m + cos(a) * radius, m + sin(a) * radius) for a in angles]
    inner = [(m + cos(a) * edge(k, radius), m + sin(a) * edge(k, radius)) for k, a in enumerate(angles)]
    c.flat([("poly", outer + inner[::-1])], color)
    slim = [((x + ox) / 2, (y + oy) / 2) for (x, y), (ox, oy) in zip(inner, outer)]
    c.flat([("poly", outer + slim[::-1])], "#FFFFFF")
    return c.image()


def combo_effects():
    out = {}
    for i, (a, b, t) in enumerate(((1.2, -.6, 6), (1.3, -1.2, 9), (.2, -1.3, 4))):
        out[f"fx/arcback/{i}"] = crescent(a, b, t, 30, "#8FE8DC")
    for i, (a, b, t) in enumerate(((-2.4, -.6, 9), (-2.0, 1.2, 14), (-.4, 1.4, 6))):
        out[f"fx/archeavy/{i}"] = crescent(a, b, t, 38, "#FFC94A")
    for i in range(4):
        a = i * pi / 2
        out[f"fx/arcspin/{i}"] = crescent(a, a + 4.4, 9, 34, "#8FE8DC")
    for i, w in enumerate((40, 60, 36)):
        c = Canvas(72, 24)
        c.flat([poly((68 - w, 12), (52, 5), (71, 12), (52, 19))], "#8FE8DC")
        c.flat([poly((74 - w, 12), (54, 9), (69, 12), (54, 15))], "#FFFFFF")
        out[f"fx/arcthrust/{i}"] = c.image()
    for i in range(4):   # Vapor: columna que empuja hacia arriba.
        c = Canvas(44, 64)
        for k in range(7):
            y = (k * 11 - i * 7) % 66 - 2
            x = 22 + sin(k * 2.1 + i * .6) * 6
            c.flat([ell(x, y, 11 - abs(y - 32) * .06, 7)], ("#C8D8D4", "#E8F4F0", "#A8BCB8")[k % 3])
        out[f"fx/steam/{i}"] = c.image()
    c = Canvas(18, 18)   # Medidor que lanza Rattigan.
    c.part([ell(9, 9, 7)], CREAM, shade=2)
    c.flat([cap(9, 9, 12, 5, .8)], "#C43A3A")
    out["fx/disc/0"] = c.outline().image()
    out["fx/disc/1"] = out["fx/disc/0"].rotate(90)
    return out


def props():
    p = {}
    marks = [([cap(8, y, 22 if k % 3 == 0 else 15, y, .8)], "#2A3230", 0) for k, y in enumerate(range(12, 116, 8))]
    p["gauge"] = simple(34, 122, ([poly((3, 2), (29, 2), (29, 120), (3, 120))], "#D8E0D4", 3), *marks, ([poly((22, 70), (32, 64), (32, 76))], "#C43A3A", 1))
    p["bench"] = simple(64, 26, ([poly((2, 6), (62, 6), (62, 13), (2, 13))], "#8AA0A4", 2), ([cap(10, 13, 10, 25, 2), cap(54, 13, 54, 25, 2)], "#5A6E74", 1))
    p["heater"] = simple(36, 40, ([poly((4, 12), (32, 12), (34, 38), (2, 38))], "#5A4A48", 3), ([poly((9, 18), (27, 18), (27, 32), (9, 32))], "#F0702A", 1), ([poly((13, 22), (23, 22), (23, 30), (13, 30))], "#FFD24A", 0),
                         ([cap(18, 12, 18, 2, 3)], STEEL, 1), *[([cap(x, 18, x, 32, .7)], "#2A2024", 0) for x in (14, 18, 22)])
    p["bedroll"] = simple(54, 18, ([cap(8, 11, 46, 12, 5.4)], "#4E8C88", 3), ([ell(9, 10, 6, 5)], CREAM, 1))
    lamps = [([ell(x, y, 5, 6)], "#FFC94A", 1) for x, y in ((20, 34), (38, 26), (57, 26), (75, 34), (30, 48), (66, 48))]
    p["altar"] = simple(96, 72, ([poly((10, 70), (16, 54), (80, 54), (86, 70))], "#8FA6A8", 2), ([poly((26, 54), (32, 8), (64, 8), (70, 54))], "#A8BCBA", 4), ([ell(48, 20, 7)], "#F6E2B0", 1), ([cap(48, 27, 48, 44, 3)], "#F6E2B0", 0), *lamps)
    p["loot/0"] = simple(92, 58, ([poly((4, 57), (8, 34), (44, 34), (46, 57))], WOOD, 3), ([poly((50, 57), (50, 26), (82, 26), (82, 57))], "#5A7A8A", 3), ([ell(26, 25, 11, 9)], "#C48A5A", 2), ([cap(26, 34, 26, 30, 2)], "#C48A5A", 1),
                         ([ell(66, 40, 8)], CREAM, 1), ([poly((56, 26), (76, 26), (70, 12), (62, 12))], "#D8B048", 2))
    p["loot/1"] = simple(96, 66, ([poly((4, 65), (4, 44), (62, 44), (62, 65))], "#A83E44", 3), ([poly((66, 65), (68, 20), (92, 20), (94, 65))], "#7A6450", 3), ([ell(20, 36, 9, 8)], "#6A8A5A", 2), ([ell(42, 35, 10, 9)], "#8890A8", 2),
                         ([ell(80, 34, 7)], "#E8E0C8", 1), ([cap(80, 34, 80, 30, .8), cap(80, 34, 84, 36, .8)], "#2A1A20", 0))
    p["loot/2"] = simple(60, 40, ([ell(18, 26, 13)], "#5A6078", 1), ([ell(18, 26, 8)], "#1E1A2C", 0), ([poly((30, 39), (32, 18), (56, 18), (58, 39))], "#C48A3A", 2), ([poly((36, 18), (52, 18), (48, 6), (40, 6))], "#E8D8B0", 1))
    p["letter"] = simple(24, 16, ([poly((2, 4), (22, 2), (22, 14), (3, 15))], "#F4ECD8", 1), ([cap(3, 5, 12, 10, .6), cap(12, 10, 21, 4, .6)], "#C43A3A", 0))
    p["raft"] = simple(80, 22, ([ell(14, 15, 9, 6), ell(40, 15, 9, 6), ell(66, 15, 9, 6)], RUST, 2), ([poly((1, 3), (79, 3), (79, 10), (1, 10))], "#A8805A", 2), *[([cap(x, 4, x, 10, .6)], "#5A3A2C", 0) for x in (16, 32, 48, 64)])
    p["lift"] = simple(66, 16, ([poly((1, 3), (65, 3), (62, 11), (4, 11))], STEEL, 2), ([cap(8, 6, 58, 6, 1.4)], "#FFD24A", 0))
    p["vent"] = simple(44, 12, ([poly((2, 11), (6, 3), (38, 3), (42, 11))], "#5A6078", 2), *[([cap(x, 5, x, 9, 1.2)], "#1A1E28", 0) for x in (12, 19, 26, 33)])
    p["archive"] = simple(76, 92, ([poly((2, 91), (2, 4), (74, 4), (74, 91))], "#7E9498", 5), *[([poly((8, y), (68, y), (68, y + 16), (8, y + 16))], "#A8BCBA", 1) for y in (10, 31, 52, 73)],
                          *[([cap(32, y + 8, 44, y + 8, 1.4)], BRASS, 0) for y in (10, 31, 52, 73)])
    p["web"] = simple(84, 78, *[([cap(2, 2, x, y, .5)], "#C8D0DC", 0) for x, y in ((82, 6), (70, 34), (48, 58), (22, 72), (4, 76))], *[([cap(r, 3, r * .82, r * .42, .5), cap(r * .82, r * .42, r * .55, r * .72, .5), cap(r * .55, r * .72, r * .24, r * .9, .5), cap(r * .24, r * .9, 3, r * .94, .5)], "#A8B0BC", 0) for r in (26, 46, 66)])
    p["elevator"] = simple(52, 68, ([poly((2, 67), (2, 3), (50, 3), (50, 67))], STEEL, 4), ([poly((8, 67), (8, 10), (44, 10), (44, 67))], "#2A3044", 1), ([cap(26, 10, 26, 67, .8)], "#8890A8", 0), ([ell(26, 6, 2)], "#FFD24A", 0))
    return {f"prop/{k}": v for k, v in p.items()}


def icons():
    """Marcos de 16 px que el inventario muestra a tamaño doble."""
    return {
        "item/note/0": simple(16, 16, ([poly((3, 2), (13, 2), (13, 14), (3, 14))], "#F4ECD8", 1), ([cap(5, 5, 11, 5, .5), cap(5, 8, 11, 8, .5), cap(5, 11, 9, 11, .5)], "#8A6A4A", 0)),
        "item/mail/0": simple(16, 16, ([poly((2, 4), (14, 4), (14, 13), (2, 13))], "#F4ECD8", 1), ([cap(3, 5, 8, 9, .6), cap(8, 9, 13, 5, .6)], "#C43A3A", 0)),
        "item/clock/0": simple(16, 16, ([poly((3, 2), (13, 2), (14, 15), (2, 15))], "#7A6450", 1), ([ell(8, 7, 4)], "#E8E0C8", 0), ([cap(8, 7, 8, 4, .5), cap(8, 7, 10, 8, .5)], "#2A1A20", 0)),
        "item/filter/0": simple(16, 16, ([poly((4, 3), (12, 3), (12, 14), (4, 14))], "#A8BCBA", 1), ([cap(4, 6, 12, 6, .7), cap(4, 9, 12, 9, .7), cap(4, 12, 12, 12, .7)], "#4FC7B4", 0)),
        "item/lamp/0": simple(16, 16, ([ell(8, 9, 5, 5.6)], "#FFC94A", 1), ([cap(5, 3, 11, 3, 1)], "#8A5A3C", 0), ([cap(5, 15, 11, 15, .8)], "#8A5A3C", 0)),
        "item/lock/0": simple(16, 16, ([cap(5, 8, 5, 5, 1), cap(5, 5, 11, 5, 1), cap(11, 5, 11, 8, 1)], "#6A7090", 0), ([poly((3, 8), (13, 8), (13, 14), (3, 14))], "#4A4660", 1)),
    }


def station_frames() -> dict:
    return {**combo_effects(), **props(), **icons()}
