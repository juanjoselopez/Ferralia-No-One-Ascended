"""Estelas de la Lanza y el Martillo, estados de Rook, derrumbes y piezas sueltas que pidieron las notas del autor."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from stations import crescent, simple

FIRE, HOT, GLOW = "#F0702A", "#FFC94A", "#FFF6D0"
WOOD, STONE, STEEL = "#7A4A34", "#8A7864", "#7A86A0"


def trails():
    out = {}
    for i, w in enumerate((46, 74, 44)):   # Estocada de fuego.
        c = Canvas(88, 28)
        c.flat([poly((84 - w, 14), (58, 5), (86, 14), (58, 23))], FIRE)
        c.flat([poly((88 - w, 14), (62, 8), (84, 14), (62, 20))], HOT)
        c.flat([poly((94 - w, 14), (66, 11), (80, 14), (66, 17))], GLOW)
        out[f"fx/arcspear/{i}"] = c.image()
    for i, (a, b, t) in enumerate(((1.3, -.4, 8), (1.4, -1.5, 13), (.1, -1.7, 6))):   # Barrido.
        out[f"fx/arcsweep/{i}"] = crescent(a, b, t, 40, FIRE, 88)
    for i, (a, b, t) in enumerate(((-2.5, -1.0, 10), (-2.2, .7, 20), (-.8, 1.4, 12))):   # Martillo.
        out[f"fx/arcmaul/{i}"] = crescent(a, b, t, 44, "#E8D8B0", 96)
    for i in range(3):   # Brasa que queda en el suelo.
        c = Canvas(20, 16)
        c.flat([poly((3, 16), (5, 8 + i % 2 * 3), (8, 11), (10, 3 + i * 2), (13, 10), (16, 7 + (i + 1) % 2 * 3), (18, 16))], FIRE)
        c.flat([poly((6, 16), (8, 12), (10, 8 + i), (13, 12), (15, 16))], HOT)
        out[f"fx/ember/{i}"] = c.image()
    return out


def icons():
    """Estados: se leen por la forma, no solo por el color."""
    art = lambda *parts: simple(16, 16, *parts)
    return {
        "ail/burn/0": art(([poly((8, 0), (13, 7), (13, 12), (8, 16), (3, 12), (3, 8), (6, 9))], FIRE, 1), ([poly((8, 7), (11, 11), (8, 15), (5, 11))], HOT, 0)),
        "ail/poison/0": art(([ell(8, 6.6, 5.6, 5)], "#8AD84A", 1), ([poly((5, 9), (11, 9), (10.4, 14), (5.6, 14))], "#8AD84A", 1), ([ell(5.8, 6.6, 1.6), ell(10.2, 6.6, 1.6)], "#1E3A1A", 0), ([cap(8, 12, 8, 13.6, .5)], "#1E3A1A", 0)),
        "ail/wet/0": art(([poly((8, 0), (13, 8), (12, 13), (8, 15.6), (4, 13), (3, 8))], "#4AA8E8", 2), ([ell(6.4, 10, 1.2, 2)], "#D8F4FF", 0)),
        "ail/fear/0": art(([ell(8, 8, 7, 6.6)], "#5A4A86", 2), ([ell(5.4, 7, 1.8, 2.4), ell(10.6, 7, 1.8, 2.4)], "#F4ECFF", 0), ([ell(5.4, 7.6, .8), ell(10.6, 7.6, .8)], "#1A1228", 0), ([ell(8, 12, 1.6, 1.4)], "#1A1228", 0)),
        "ail/cramp/0": art(([ell(8, 8, 7)], "#2E5A8A", 1), ([poly((9.6, 1), (3.4, 9), (7.4, 9), (5.6, 15), (12.6, 6.6), (8.6, 6.6))], "#E8FCFF", 0)),
        "ail/daze/0": art(([ell(8, 8, 6.6)], "#D8B04A", 1), ([cap(8, 8, 10, 8, .9), cap(10, 8, 9, 5.4, .9), cap(9, 5.4, 5.6, 6, .9), cap(5.6, 6, 5.2, 10.4, .9), cap(5.2, 10.4, 10, 11.8, .9)], "#3A2430", 0)),
        "item/maul/0": art(([cap(3, 14, 9, 7, 1.3)], WOOD, 1), ([poly((5, 4), (10, 0), (15, 6), (10, 10))], STEEL, 2), ([cap(7.8, 2.4, 12.4, 8, 1)], HOT, 0)),
        "item/saw/0": art(([poly(*[(8 + cos(k * pi / 8) * (7.6 if k % 2 else 5.6), 8 + sin(k * pi / 8) * (7.6 if k % 2 else 5.6)) for k in range(16)])], "#C8D0DC", 1), ([ell(8, 8, 2.4)], "#C43A3A", 0)),
    }


def boulder(size, seed):
    """Roca con cantos, luz arriba y una veta."""
    rng = np.random.default_rng(seed)
    n = 9
    c = Canvas(size + 4, size + 4)
    m = size / 2 + 2
    points = [(m + cos(k * 2 * pi / n) * size / 2 * rng.uniform(.8, 1), m + sin(k * 2 * pi / n) * size / 2 * rng.uniform(.78, 1)) for k in range(n)]
    c.part([poly(*points)], STONE, shade=max(2, size // 9))
    a, b = points[1], points[5]
    c.crease([cap(a[0], a[1], m, m, .8), cap(m, m, b[0], b[1], .7)], STONE)
    c.crease([cap(points[6][0] + 3, points[6][1] + 3, m - 2, m - 4, .8)], STONE, light=.8)
    return c.outline().image()


def collapse():
    out = {f"fx/boulder/{i}": boulder(size, 40 + i) for i, size in enumerate((16, 24, 34, 46))}
    for i in range(6):   # Nube de polvo que se hincha y se abre.
        c = Canvas(72, 60)
        k = i / 5
        for j in range(20):
            a = j * 2.4
            r = (3 + (j % 4) * 2.2) * (.75 + k * .8)
            x, y = 36 + cos(a) * (5 + k * 24), 42 + sin(a) * (4 + k * 14) - k * 12
            if k > .5 and (j * 7 + i) % 5 < (i - 2):
                continue
            c.flat([ell(x + 1, y + 1.6, r * (1.1 - k * .4), r * (.95 - k * .4))], "#8A7864")
            c.flat([ell(x, y, r * (1.1 - k * .45), r * (.9 - k * .4))], ("#B8A48C", "#C8B49C", "#D8C8B0")[j % 3])
        out[f"fx/dustcloud/{i}"] = c.image()
    c = Canvas(96, 92)   # Muro de escombros.
    rng = np.random.default_rng(7)
    for row in range(5):
        y = 92 - row * 17
        for k in range(6 - row):
            x = 10 + row * 8 + k * 16 + rng.uniform(-3, 3)
            c.part([poly(*[(x + cos(a) * rng.uniform(8, 11), y - 8 + sin(a) * rng.uniform(7, 10)) for a in np.linspace(0, 2 * pi, 8)[:-1]])], ("#8A7864", "#74624F", "#9C8A72")[int(rng.integers(3))], shade=3)
    out["prop/rubblewall"] = c.outline().image()
    c = Canvas(120, 150)   # Boca del túnel, con el día afuera.
    c.part([poly((0, 150), (0, 40), (18, 14), (46, 0), (80, 2), (106, 22), (120, 60), (120, 150))], "#5A4038", shade=5)
    c.flat([poly((20, 150), (20, 60), (34, 34), (58, 24), (82, 30), (98, 54), (100, 150))], "#F8DCA0")
    c.flat([poly((32, 150), (32, 70), (44, 48), (60, 40), (78, 46), (88, 66), (90, 150))], "#FFF4D0")
    for x, y, r in ((12, 146, 9), (30, 149, 6), (108, 146, 10), (92, 149, 6)):
        c.part([ell(x, y, r, r * .8)], STONE, shade=2)
    out["prop/cavemouth"] = c.outline().image()
    return out


def pieces():
    out = {}
    for i in range(4):   # Molinete de papel, para saber hacia dónde sopla.
        c = Canvas(26, 40)
        c.part([cap(13, 14, 13, 40, 1.1)], WOOD, shade=1)
        for k in range(4):
            a = k * pi / 2 + i * pi / 8
            c.part([poly((13, 13), (13 + cos(a) * 11, 13 + sin(a) * 11), (13 + cos(a + .8) * 8, 13 + sin(a + .8) * 8))], ("#E8505A", "#FFD24A")[k % 2], shade=1)
        c.part([ell(13, 13, 1.8)], "#F2E0C0", shade=0)
        out[f"prop/pinwheel/{i}"] = c.outline().image()
    c = Canvas(28, 180)   # Empalizada del campamento: troncos en punta sobre la compuerta.
    for x, top in ((5, 8), (14, 0), (23, 6)):
        c.part([poly((x - 5, 180), (x - 5, top + 10), (x, top), (x + 5, top + 10), (x + 5, 180))], "#8A5A3C", shade=3)
        for y in range(40, 176, 34):
            c.crease([cap(x - 2, y, x + 1, y + 9, .5)], "#8A5A3C")
    for y in (30, 96, 166):
        c.part([cap(1, y, 27, y + 2, 2)], "#C8B890", shade=1)
    out["prop/palisade"] = c.outline().image()
    c = Canvas(40, 46)   # Ventana de la oficina, abierta y con luz.
    c.part([poly((2, 4), (38, 4), (38, 44), (2, 44))], "#5A3A30", shade=2)
    c.flat([poly((6, 8), (34, 8), (34, 40), (6, 40))], "#FFD890")
    c.flat([poly((6, 8), (20, 8), (20, 40), (6, 40))], "#FFF0C0")
    c.part([cap(20, 8, 20, 40, 1)], "#7A4A34", shade=0)
    c.part([poly((0, 42), (40, 42), (40, 46), (0, 46))], "#8A5A3C", shade=1)
    out["prop/openwindow"] = c.outline().image()
    c = Canvas(28, 72)   # Enredadera seca con espinas: arde con la Lanza.
    rng = np.random.default_rng(12)
    for tone, count in (("#3A4A2C", 9), ("#5A6A34", 8), ("#7A7A3C", 6)):
        for _ in range(count):
            x, y = rng.uniform(5, 23), rng.uniform(4, 60)
            nx, ny = min(24, max(4, x + rng.uniform(-14, 14))), min(70, y + rng.uniform(8, 22))
            c.part([cap(x, y, nx, ny, 1.9)], tone, shade=1)
            c.flat([poly((nx - 2, ny - 3), (nx + 4, ny - 6), (nx + 1, ny + 1))], tone)
    for x, y in ((8, 16), (19, 28), (11, 42), (20, 54), (6, 62)):
        c.part([ell(x, y, 3)], "#B8483C", shade=1)
    out["prop/thicket"] = c.outline().image()
    return out


def arsenal_frames() -> dict:
    pick = simple(26, 26, ([cap(5, 23, 17, 9, 1.4)], WOOD, 1), ([poly((6, 5), (14, 3), (22, 8), (24, 18), (19, 11), (12, 8))], STEEL, 2))
    return {**trails(), **icons(), **collapse(), **pieces(), "fx/pick/0": pick}
