"""Capítulo 5: objetos de la Mancha, Candil, el Patio, el Ala Cerrada, las Torres y el Pozo."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from refinery import BRASS, DARK, EMBER, FLAME, GLOSS, HOT, RUST, STEEL, TAR, YELLOW, art

WHITE, CREAM, TILE, PLANK, NIGHT = "#E8E4DC", "#F0E8C8", "#9AB0A8", "#8A6244", "#2A2838"
box = lambda x1, y1, x2, y2: poly((x1, y1), (x2, y1), (x2, y2), (x1, y2))


def pump(part):
    if part == "tower":
        c = Canvas(64, 120)
        c.part([poly((26, 0), (38, 0), (58, 118), (46, 118), (32, 14), (18, 118), (6, 118))], RUST, shade=3)
        for y in (34, 62, 90):
            w = 6 + y * .16
            c.part([cap(32 - w, y, 32 + w, y, 1.6)], "#7A4632", shade=0)
        c.part([ell(32, 5, 6)], BRASS, shade=1)
        return c.outline().image()
    if part == "beam":
        c = Canvas(176, 24)
        c.part([box(6, 8, 170, 17)], "#B8623A", shade=2)
        c.crease([cap(12, 12, 164, 12, .7)], "#B8623A")
        c.part([box(128, 2, 168, 23)], "#4E5670", shade=4)
        c.part([ell(88, 12, 6)], BRASS, shade=1)
        c.rivets([(24, 12), (56, 12), (116, 12), (136, 8), (160, 8), (136, 18), (160, 18)], "#B8623A")
        return c.outline().image()
    c = Canvas(66, 34)
    c.part([box(3, 3, 63, 11)], YELLOW, shade=2)
    for x in range(8, 62, 12):
        c.flat([poly((x, 3), (x + 6, 3), (x + 2, 11), (x - 4, 11))], NIGHT)
    c.part([poly((8, 11), (58, 11), (46, 24), (20, 24))], "#C8723E", shade=3)
    c.part([box(28, 22, 38, 33)], STEEL, shade=1)
    return c.outline().image()


def train():
    """El tren del turno: dos vagones bajos, ventanas con luz pobre."""
    c = Canvas(236, 74)
    for x0, w in ((4, 104), (116, 104)):
        c.part([box(x0, 14, x0 + w, 60)], "#5A4A5E", shade=6)
        c.part([poly((x0 - 2, 14), (x0 + 6, 5), (x0 + w - 6, 5), (x0 + w + 2, 14))], "#7A6070", shade=2)
        c.part([box(x0, 44, x0 + w, 49)], YELLOW, shade=1)
        for k in range(4):
            c.part([box(x0 + 8 + k * 24, 20, x0 + 24 + k * 24, 37)], "#E8C070" if (k + x0) % 3 else "#C89A50", shade=1)
            c.flat([poly((x0 + 12 + k * 24, 37), (x0 + 13 + k * 24, 29), (x0 + 19 + k * 24, 29), (x0 + 20 + k * 24, 37)), ell(x0 + 16 + k * 24, 27, 3)], "#4A3A48")
        c.rivets([(x0 + 4, 55), (x0 + w * .5, 55), (x0 + w - 4, 55)], "#5A4A5E")
        for wx in (x0 + 18, x0 + w - 18):
            c.part([ell(wx, 65, 7.6)], DARK, shade=2)
            c.part([ell(wx, 65, 2.6)], STEEL, shade=0)
    c.part([cap(108, 56, 116, 56, 2)], DARK, shade=0)
    c.part([ell(224, 52, 5)], "#FFE8A0", shade=1)
    return c.outline().image()


def sunk_car():
    c = Canvas(340, 78)
    c.flat([box(0, 6, 340, 74)], "#2E2636")
    for k in range(7):
        x = 14 + k * 46
        c.part([box(x, 16, x + 30, 40)], "#1E1826" if k % 3 else "#3A3040", shade=0)
        if k % 2:
            c.flat([cap(x + 4, 18, x + 24, 38, .8), cap(x + 22, 19, x + 10, 30, .6)], "#5A4E66")
    c.flat([box(0, 50, 340, 55)], "#6A5A34")
    for k in range(9):
        c.flat([cap(20 + k * 38, 58, 20 + k * 38, 74, 2.2, 1.4)], TAR)
    return c.image()


def sign(kind):
    """Letreros de seguridad: impecables, y todos dibujados para que se entiendan sin leer."""
    c = Canvas(34, 56)
    c.part([box(15, 28, 19, 56)], STEEL, shade=1)
    if kind in ("tar", "gas", "fire", "drill"):
        c.part([poly((17, 1), (33, 29), (1, 29))], YELLOW, shade=2)
        if kind == "tar":
            c.flat([ell(17, 25, 8, 2), cap(17, 20, 17, 13, 2.4, 1.8), ell(17, 11, 2.6)], NIGHT)
        elif kind == "gas":
            c.flat([ell(14, 22, 4, 3), ell(20, 21, 4.4, 3.4), ell(17, 17, 3.6, 3)], NIGHT)
        elif kind == "fire":
            c.flat([poly((11, 26), (12, 18), (15, 20), (17, 10), (20, 18), (22, 17), (23, 26))], "#A8302A")
        else:
            c.flat([poly((14, 10), (20, 10), (20, 18), (17, 26), (14, 18)), cap(12, 14, 22, 12, .8), cap(13, 19, 21, 17, .8)], NIGHT)
    else:
        c.part([ell(17, 15, 14)], "#3A7AB0", shade=2)
        c.flat([poly((8, 17), (10, 9), (17, 6), (24, 9), (26, 17)), cap(6, 18, 28, 18, 1.4)], WHITE)
    return c.outline().image()


def stilt_house(kind):
    c = Canvas(120, 122)
    wall = ("#8A5E44", "#6E5A6A", "#7A6A48")[kind]
    for x in (18, 60, 102):
        c.part([cap(x, 92, x, 122, 2.6)], "#5A4030", shade=1)
    c.part([box(10, 40, 110, 96)], wall, shade=8)
    for y in range(50, 94, 9):
        c.crease([cap(12, y, 108, y, .5)], wall)
    c.part([poly((2, 42), (22, 14), (98, 14), (118, 42))], ("#A84A3A", "#4A6078", "#5A7050")[kind], shade=5)
    for x in range(20, 110, 14):
        c.crease([cap(x, 18, x - 4 + x * .06, 40, .5)], ("#A84A3A", "#4A6078", "#5A7050")[kind])
    c.part([box(84, 4, 94, 20)], "#6A5048", shade=1)
    # Tres capas de cortina en cada ventana.
    for x in (22, 80):
        c.part([box(x, 52, x + 20, 74)], "#3A2A30", shade=0)
        c.part([poly((x + 1, 53), (x + 11, 53), (x + 8, 73), (x + 1, 73))], "#8A3A4A", shade=1)
        c.part([poly((x + 19, 53), (x + 9, 53), (x + 12, 73), (x + 19, 73))], "#8A3A4A", shade=1)
    c.part([box(50, 58, 70, 96)], "#5A3A2C", shade=2)
    c.dot(66, 77, YELLOW, 2, 2)
    return c.outline().image()


def eternal(on=True):
    """La llama de Candil: una antorcha del tamaño de una casa. Apagada, solo queda la chimenea."""
    c = Canvas(150, 250)
    for dx in (-34, 34):
        c.part([cap(75 + dx, 250, 75 + dx * .3, 128, 4, 3)], RUST, shade=2)
    for y in (228, 200, 172, 148):
        w = 36 - (250 - y) * .18
        c.part([cap(75 - w, y, 75 + w, y, 2)], "#7A4632", shade=0)
    c.part([box(66, 118, 84, 250)], "#5E5668", shade=5)
    c.part([poly((56, 128), (52, 112), (98, 112), (94, 128))], "#7A7288", shade=3)
    c.rivets([(60, 120), (75, 121), (90, 120)], "#7A7288")
    if on:
        c.outline()
        c.flat([poly((54, 114), (38, 76), (50, 84), (42, 44), (60, 64), (68, 8), (84, 54), (104, 30), (100, 72), (114, 66), (98, 114))], EMBER)
        c.flat([poly((60, 114), (52, 82), (62, 78), (66, 40), (80, 66), (92, 56), (92, 88), (92, 114))], FLAME)
        c.flat([poly((68, 114), (64, 92), (74, 64), (84, 90), (84, 114))], HOT)
        return c.image()
    c.flat([ell(75, 112, 20, 2.4)], "#1E1824")
    return c.outline().image()


def billboard(blank=False):
    """El cartel: enorme, blanco, recién pintado. Las letras las escribe el juego, en el idioma elegido."""
    c = Canvas(300, 176)
    for x in (30, 270):
        c.part([box(x - 4, 70, x + 4, 176)], STEEL, shade=2)
    c.part([box(4, 4, 296, 76)], "#F2EEE4" if not blank else "#B8B2A6", shade=5)
    c.flat([box(4, 4, 296, 14), box(4, 66, 296, 76)], "#3A8A5A" if not blank else "#8A8478")
    if blank:
        for k in range(9):
            c.flat([cap(24 + k * 30, 24 + k % 3 * 6, 44 + k * 28, 52 - k % 2 * 5, 7)], "#CFC9BC")
    else:
        c.part([ell(272, 40, 14)], "#3A8A5A", shade=2)
        c.flat([cap(265, 40, 270, 46, 1.8), cap(270, 46, 280, 33, 1.8)], WHITE)
    c.rivets([(12, 20), (288, 20), (12, 60), (288, 60)], "#C8C2B4")
    return c.outline().image()


def wing_door():
    """Puerta del ala, tapiada con tablas de Caída Verde. Queda un hueco por donde se pasa agachado."""
    c = Canvas(58, 66)
    c.part([box(3, 2, 55, 66)], "#4A5A58", shade=4)
    c.part([box(9, 8, 49, 66)], "#0E0C16", shade=0)
    for k, (y, a) in enumerate(((12, 4), (24, -5), (36, 3))):
        c.part([poly((1, y), (57, y + a), (57, y + a + 8), (1, y + 8))], ("#A87E50", "#8E6640", "#B08A58")[k], shade=2)
        for x in (6, 50):
            c.dot(x, y + 3 + (a if x > 30 else 0), "#2A2430", 2, 2)
        c.crease([cap(12, y + 4, 40, y + 4 + a * .6, .5)], "#8E6640")
    c.dot(28, 16, "#4A7A3A", 5, 2)
    return c.outline().image()


def glow_frame(color, *shapes):
    c = Canvas(26, 30)
    c.part([cap(13, 0, 13, 7, 1.2)], DARK, shade=0)
    c.part([poly((5, 11), (13, 5), (21, 11))], STEEL, shade=1)
    c.part([ell(13, 16, 6, 6)], color, shade=1)
    for shape in shapes:
        c.flat([shape], HOT)
    c.flat([cap(20, 11, 21, 27, .6)], BRASS)
    c.dot(20, 27, BRASS, 3, 3)
    return c.outline().image()


def lockers():
    """Casilleros entreabiertos, con la ropa colgada."""
    c = Canvas(92, 66)
    for k in range(6):
        x = 2 + k * 15
        c.part([box(x, 2, x + 14, 66)], "#6E8A86" if k % 2 else "#7A9690", shade=3)
        for y in (8, 11, 14):
            c.flat([cap(x + 4, y, x + 10, y, .5)], "#3E5654")
        if k in (1, 4):
            c.flat([box(x + 2, 20, x + 12, 63)], "#1E2428")
            c.part([poly((x + 3, 26), (x + 7, 23), (x + 11, 26), (x + 11, 50), (x + 3, 50))], ("#C86A34", "#4A6A8A")[k // 4], shade=1)
        else:
            c.dot(x + 11, 34, YELLOW, 2, 4)
    return c.outline().image()


def name_wall():
    """La pared de Inés: nombres con tiza, muy apretados. Son trazos: los de verdad están en el libro."""
    c = Canvas(176, 90)
    rng = np.random.default_rng(31)
    for row in range(8):
        x = 6 + rng.integers(0, 6)
        for word in range(3):
            for _ in range(2):
                w = int(rng.integers(12, 24))
                if x + w > 170:
                    break
                y = 7 + row * 10 + rng.integers(-1, 2)
                for k in range(0, w, 3):
                    c.flat([cap(x + k, y + rng.uniform(-2, 2), x + k + 2, y + rng.uniform(-2, 2), .7)], "#DCE4DC")
                x += w + 5
            x += 8
    return c.image()


def simple_props() -> dict:
    out = {}
    out["drum"] = art(26, 34, ([box(3, 2, 23, 33)], "#A8482E", 4), ([cap(3, 12, 23, 12, 1)], "#7A3426", 0), ([cap(3, 23, 23, 23, 1)], "#7A3426", 0), ([ell(13, 17, 3.4)], YELLOW, 0))
    out["deadpump"] = art(110, 84, ([poly((38, 30), (48, 30), (62, 82), (24, 82))], "#5A4440", 3), ([cap(14, 52, 84, 16, 4)], "#7A4A38", 2), ([poly((80, 4), (96, 8), (102, 26), (90, 32), (82, 18))], "#7A4A38", 2),
                          ([box(6, 44, 26, 64)], "#4A4A5A", 3), ([ell(43, 34, 5)], BRASS, 1))
    out["pumpbase"] = art(80, 18, ([box(4, 6, 76, 18)], "#6A5A58", 3), *[([cap(x, 1, x, 7, 2)], STEEL, 0) for x in (14, 30, 50, 66)])
    out["leak"] = art(26, 9, ([ell(13, 6, 11, 2.6)], "#3A3040", 0), ([ell(13, 5.4, 7, 1.4)], "#6A8A3A", 0))
    out["lunchbox"] = art(20, 14, ([box(2, 5, 18, 13)], "#4E7A8A", 2), ([cap(7, 5, 13, 5, 1.2), cap(7, 2, 13, 2, .8), cap(7, 2, 7, 5, .7), cap(13, 2, 13, 5, .7)], STEEL, 0), ([box(9, 7, 11, 9)], YELLOW, 0))
    out["burner"] = art(30, 16, ([poly((4, 16), (8, 5), (22, 5), (26, 16))], STEEL, 2), ([ell(15, 5, 8, 2.4)], "#2A2030", 0), ([ell(15, 5, 4, 1.2)], EMBER, 0))
    c = Canvas(18, 64)
    for k, y in enumerate(range(1, 62, 13)):
        c.part([poly((0, y + k % 2), (18, y + 1 - k % 2), (18, y + 11), (0, y + 11))], ("#A87E50", "#8E6640")[k % 2], shade=2)
        c.dot(3, y + 5, NIGHT, 2, 2)
        c.dot(13, y + 5, NIGHT, 2, 2)
    out["boards"] = c.outline().image().resize((16, 64), 0)
    c = Canvas(48, 16)
    c.part([box(0, 0, 48, 16)], "#7A6E70", shade=2)
    c.flat([cap(6, 0, 12, 7, .8), cap(12, 7, 9, 15, .8), cap(12, 7, 24, 10, .8), cap(24, 10, 30, 3, .8), cap(30, 3, 34, 0, .8), cap(24, 10, 28, 16, .8), cap(38, 4, 44, 12, .8)], "#1E1822")
    c.flat([cap(0, 1, 48, 1, .9)], YELLOW)
    out["drillfloor"] = c.outline().image()
    c = Canvas(48, 12)
    c.flat([box(0, 0, 48, 7)], "#9AF0E0")
    c.flat([box(0, 0, 48, 2)], "#FFFFFF")
    for x in range(2, 48, 8):
        c.flat([poly((x, 7), (x + 5, 7), (x + 2, 11))], "#5AC8C0")
    out["glint"] = c.image()
    out["walllamp/0"] = glow_frame("#6A7078")
    out["walllamp/1"] = glow_frame("#FFD878", ell(13, 16, 3.4))
    c = Canvas(22, 58)
    c.part([cap(11, 58, 11, 16, 1.6)], PLANK, shade=1)
    c.part([poly((4, 16), (18, 16), (16, 4), (6, 4))], DARK, shade=0)
    c.part([box(6, 5, 16, 15)], "#FFD070", shade=1)
    c.flat([ell(11, 10, 2.4, 3.4)], HOT)
    out["shorelamp"] = c.outline().image()
    out["curtain"] = art(40, 34, ([cap(2, 3, 38, 3, 1.2)], BRASS, 0), ([poly((3, 4), (21, 4), (17, 33), (3, 33))], "#8A3A4A", 2), ([poly((37, 4), (19, 4), (23, 33), (37, 33))], "#A04A54", 2))
    out["liftdoor"] = art(44, 66, ([box(2, 2, 42, 66)], "#5A6478", 4), ([box(7, 10, 21, 66)], "#7E8AA0", 3), ([box(23, 10, 37, 66)], "#7E8AA0", 3), ([box(14, 3, 30, 8)], "#1E1A28", 0), ([ell(22, 5.6, 1.6)], "#F0A040", 0))
    c = Canvas(160, 100)
    c.part([box(4, 10, 156, 100)], "#6E8290", shade=11)
    c.part([ell(80, 10, 76, 8)], "#8EA2AE", shade=3)
    for y in (34, 60, 84):
        c.crease([cap(6, y, 154, y, .7)], "#6E8290")
    c.part([box(4, 44, 156, 52)], YELLOW, shade=1)
    for x in range(8, 156, 14):
        c.flat([poly((x, 44), (x + 7, 44), (x + 3, 52), (x - 4, 52))], NIGHT)
    c.part([cap(140, 12, 140, 100, 1.4), cap(150, 12, 150, 100, 1.4)] + [cap(140, y, 150, y, .9) for y in range(20, 98, 9)], STEEL, shade=0)
    out["tank"] = c.outline().image()
    out["workbench"] = art(74, 44, ([box(2, 14, 72, 21)], PLANK, 2), ([cap(8, 21, 8, 43, 2.4), cap(66, 21, 66, 43, 2.4)], "#6A4A34", 1), ([box(10, 26, 64, 30)], "#6A4A34", 0), ([box(14, 5, 28, 14)], "#4E7A8A", 1), ([cap(38, 13, 54, 11, 1.4), ell(56, 11, 3)], STEEL, 0), ([poly((58, 9), (69, 9), (68, 14), (58, 14))], CREAM, 0))
    out["chute"] = art(50, 40, ([poly((4, 1), (46, 1), (40, 30), (10, 30))], STEEL, 4), ([ell(25, 30, 14, 5)], "#1E1826", 0), ([box(4, 8, 46, 12)], YELLOW, 1))
    c = Canvas(22, 72)
    c.part([cap(11, 72, 11, 12, 1.8)], "#4A4658", shade=1)
    c.part([poly((4, 14), (18, 14), (15, 3), (7, 3))], "#3A3648", shade=1)
    c.flat([ell(11, 9, 3)], "#16121E")
    out["deadlamp"] = c.outline().image()
    out["soothill"] = art(84, 26, ([ell(42, 22, 38, 9), ell(26, 16, 18, 8), ell(56, 15, 20, 9)], "#2E2A38", 5))
    c = Canvas(60, 112)
    c.part([poly((14, 112), (22, 60), (38, 60), (46, 112))], "#6A7E80", shade=5)
    c.part([box(18, 28, 42, 62)], "#7E9294", shade=3)
    c.part([ell(30, 26, 15, 14)], "#5A6A6E", shade=3)
    c.part([ell(30, 26, 8)], "#1E2A30", shade=0)
    c.part([poly((12, 14), (30, 2), (48, 14))], "#6A7E80", shade=2)
    for x, y, r in ((18, 44, 7), (40, 78, 9), (24, 96, 10), (36, 34, 6), (16, 18, 6)):
        c.flat([ell(x, y, r, r * .7)], "#2A2632", c.px[..., 3] > 0)
    out["deadbeacon"] = c.outline().image()
    # Ala Cerrada
    out["gurney"] = art(76, 36, ([box(4, 12, 70, 18)], WHITE, 2), ([ell(12, 11, 7, 3.4)], "#C8D0CC", 1), ([cap(12, 18, 12, 31, 1.2), cap(62, 18, 62, 31, 1.2), cap(12, 26, 62, 26, .9)], STEEL, 0), ([ell(12, 32, 3), ell(62, 32, 3)], DARK, 1))
    out["clock"] = art(28, 28, ([ell(14, 14, 12)], WHITE, 2), ([cap(14, 14, 14, 6, .9), cap(14, 14, 19, 17, .9)], NIGHT, 0))
    out["wardsign"] = art(60, 22, ([box(2, 2, 58, 20)], "#4A7A70", 2), ([poly((40, 6), (50, 11), (40, 16)), cap(12, 11, 40, 11, 1.6)], WHITE, 0))
    c = Canvas(90, 84)       # Mancha en la pared: escurre desde una junta y se junta en el piso.
    c.flat([ell(30, 12, 22, 7), ell(56, 9, 17, 6)] + [cap(14 + k * 9, 12, 14 + k * 9, 24 + (k * 23) % 44, 2.8, 1.2) for k in range(7)], "#0E0B14")
    c.flat([ell(14 + k * 9, 25 + (k * 23) % 44, 2, 2.8) for k in range(7)], "#0E0B14")
    c.flat([ell(44, 81, 40, 2.8)], "#0E0B14")
    c.flat([cap(20, 9, 32, 7, .9), cap(24, 81, 40, 81, .7), ell(60, 81, 5, .8)], "#3A3450")
    out["tarstain"] = c.image()
    out["lockers"] = lockers()
    out["chair"] = art(24, 36, ([box(3, 1, 7, 22)], "#6A7A78", 1), ([box(3, 18, 21, 22)], "#8A9A94", 1), ([cap(5, 22, 5, 35, 1.2), cap(19, 22, 19, 35, 1.2)], STEEL, 0))
    out["shower"] = art(40, 92, ([cap(8, 8, 8, 60, 1.6), cap(8, 8, 24, 8, 1.6)], STEEL, 0), ([poly((18, 8), (30, 8), (34, 14), (14, 14))], STEEL, 1), ([ell(8, 48, 3)], "#C84A3A", 0), ([ell(24, 90, 13, 1.6)], "#1A1622", 0))
    out["namewall"] = name_wall()
    out["candles"] = art(34, 18, *[([box(x, y, x + 4, 18)], CREAM, 1) for x, y in ((3, 8), (14, 5), (25, 10))], *[([ell(x + 2, y - 2, 1.6, 2.6)], FLAME, 0) for x, y in ((3, 8), (14, 5), (25, 10))])
    out["counter"] = art(92, 40, ([box(2, 8, 90, 14)], STEEL, 2), ([box(5, 14, 87, 40)], "#8AA09A", 5), *[([ell(x, 7, 8, 3)], "#5A6270", 1) for x in (18, 42, 66)])
    out["generator"] = art(84, 58, ([box(4, 14, 80, 56)], "#5E6E6A", 6), ([ell(26, 35, 14)], "#3E4A4C", 3), ([ell(26, 35, 5)], BRASS, 1), ([box(48, 22, 74, 34)], "#1E2428", 0), ([box(48, 40, 74, 44)], YELLOW, 0), ([box(58, 2, 66, 14)], RUST, 1))
    c = Canvas(56, 68)
    c.part([box(2, 1, 54, 68)], "#4A5654", shade=4)
    c.part([box(8, 7, 48, 68)], "#6A7672", shade=5)
    rng = np.random.default_rng(5)
    for _ in range(26):   # Golpes, muchos, a la altura de los puños.
        x, y = rng.uniform(13, 43), rng.uniform(24, 48)
        c.flat([ell(x, y, rng.uniform(1, 2.4), rng.uniform(.8, 1.8))], "#3A4240")
        c.dot(x, y + 1, "#8E9A94")
    for x in (16, 20, 24, 36):
        c.flat([cap(x, 50, x + 1, 62, .6)], "#3A4240")
    c.part([box(42, 34, 47, 42)], DARK, shade=0)
    out["backdoor"] = c.outline().image()
    # Torres
    c = Canvas(150, 76)
    c.part([box(2, 2, 148, 74)], "#4A2E30", shade=2)
    for k in range(3):
        x = 8 + k * 46
        c.part([box(x, 8, x + 42, 68)], "#F0904A", shade=0)
        c.flat([poly((x, 68), (x, 48), (x + 12, 40), (x + 22, 52), (x + 34, 38), (x + 42, 50), (x + 42, 68))], "#A8442E")
        c.flat([poly((x + 4, 8), (x + 16, 8), (x + 4, 30))], "#FFC078")
        for y in range(12, 66, 7):
            c.flat([cap(x, y, x + 42, y, .5)], "#8A4A38")
    c.part([box(70, 34, 80, 44)], BRASS, shade=1)
    out["officewindow"] = c.outline().image()
    out["filecabinet"] = art(40, 62, ([box(3, 2, 37, 62)], "#6E7A6A", 4), *[([box(6, y, 34, y + 13)], "#8A967E", 2) for y in (6, 21, 36)], *[([cap(17, y, 23, y, 1)], STEEL, 0) for y in (12, 27, 42)], ([box(6, 51, 34, 60)], "#8A967E", 1))
    c = Canvas(340, 46)
    c.part([box(4, 6, 336, 42)], "#1E1A28", shade=1)
    c.part([box(0, 2, 340, 7)], STEEL, shade=1)
    c.part([box(0, 40, 340, 45)], STEEL, shade=1)
    for x in (10, 330):
        c.part([ell(x, 23, 5)], "#C8402E", shade=1)
    out["ruleboard"] = c.outline().image()
    # Pozo
    for k in range(2):
        c = Canvas(76, 60)
        if k == 0:   # Helecho.
            stem = [(38 + sin(t / 12 * 1.4) * 14, 56 - t * 4.2) for t in range(13)]
            c.flat([cap(*a, *b, 1.1) for a, b in zip(stem, stem[1:])], "#C8B48A")
            for t in range(1, 12):
                x, y = stem[t]
                long = 15 - t
                c.flat([cap(x, y, x - long, y - 6, 1.3, .4), cap(x, y, x + long, y - 5, 1.3, .4)], "#C8B48A")
        else:        # Caracol.
            pts = [(38 + cos(a * .5) * (24 - a * .95), 32 + sin(a * .5) * (22 - a * .87)) for a in range(24)]
            c.flat([cap(*a, *b, 2.8 - i * .08) for i, (a, b) in enumerate(zip(pts, pts[1:]))], "#B8A47E")
        out[f"fossil/{k}"] = c.image()
    c = Canvas(54, 84)
    c.part([poly((8, 84), (12, 12), (42, 12), (46, 84))], TILE, shade=5)
    c.part([box(17, 18, 37, 66)], "#1E3A40", shade=0)
    for k in range(8):
        c.flat([cap(18, 22 + k * 6, 23 if k % 2 else 27, 22 + k * 6, .7)], "#6FE8D0")
    c.flat([box(31, 54, 35, 65)], "#4FE0C8")
    c.part([ell(27, 8, 9, 6)], "#D8E8E2", shade=2)
    out["makergauge"] = c.outline().image()
    out["boardtable"] = art(190, 44, ([box(4, 12, 186, 19)], "#7A3A3A", 3), ([poly((60, 19), (130, 19), (120, 44), (70, 44))], "#5A2A32", 4), ([box(40, 6, 47, 12)], WHITE, 1), ([box(140, 6, 147, 12)], WHITE, 1), ([poly((84, 9), (108, 9), (110, 12), (82, 12))], CREAM, 0))
    return out


def items() -> dict:
    out = {}
    out["drill"] = art(28, 28, ([poly((7, 3), (21, 3), (21, 11), (7, 11))], YELLOW, 2), ([poly((9, 11), (19, 11), (14, 26))], STEEL, 2), ([cap(10, 14, 18, 13, .8), cap(11, 18, 17, 17, .8)], DARK, 0))
    out["cell"] = art(28, 28, ([box(6, 6, 22, 25)], "#5A4A7A", 3), ([box(10, 2, 18, 6)], STEEL, 1), ([poly((15, 9), (10, 16), (14, 16), (12, 22), (18, 14), (14, 14))], "#FFA0E0", 0))
    out["focus"] = art(28, 28, ([ell(14, 14, 11)], BRASS, 2), ([ell(14, 14, 8)], "#BFE8FF", 2), ([ell(11, 11, 2.6, 2)], "#FFFFFF", 0))
    out["tag"] = art(22, 26, ([cap(11, 1, 11, 7, 1), ell(11, 7, 2)], STEEL, 0), ([poly((4, 9), (18, 9), (18, 24), (4, 24))], "#C8D4DA", 2), ([cap(7, 14, 15, 14, .8), cap(7, 18, 13, 18, .8)], DARK, 0))
    out["crumb"] = art(24, 18, ([ell(9, 11, 6, 4.4)], "#D8A868", 2), ([ell(18, 13, 3, 2.4)], "#C8924E", 1), ([ell(15, 6, 2, 1.6)], "#C8924E", 0))
    out["jar"] = art(22, 28, ([poly((4, 8), (18, 8), (19, 26), (3, 26))], "#2A2A4E", 2), ([box(5, 3, 17, 8)], BRASS, 1), ([ell(8, 14, 1, 1), ell(14, 18, .9, .9), ell(10, 22, .8, .8)], "#FFF4D0", 0), ([cap(6, 11, 6, 22, .7)], "#9AA8D0", 0))
    out["bolt"] = art(20, 24, ([poly((4, 2), (16, 2), (18, 6), (16, 10), (4, 10), (2, 6))], STEEL, 2), ([box(7, 10, 13, 22)], "#A8B2C0", 1), ([cap(7, 13, 13, 12, .7), cap(7, 17, 13, 16, .7)], DARK, 0))
    out["valve"] = art(28, 28, ([ell(14, 14, 11)], "#C8402E", 2), ([ell(14, 14, 6.6)], "#1E1826", 0), ([cap(5, 14, 23, 14, 1.6), cap(14, 5, 14, 23, 1.6)], "#C8402E", 0), ([ell(14, 14, 3)], BRASS, 1))
    return out


def refinery_frames() -> dict:
    from refinery import critter_frames
    p = simple_props()
    p |= {f"pump/{part}": pump(part) for part in ("tower", "beam", "head")} | {f"sign/{kind}": sign(kind) for kind in ("tar", "gas", "fire", "drill", "helmet")}
    p |= {f"stilthouse/{k}": stilt_house(k) for k in range(3)} | {"eternal": eternal(), "eternal/off": eternal(False), "billboard": billboard(), "billboard/blank": billboard(True)}
    p |= {"nighttrain": train(), "sunkcar": sunk_car(), "wingdoor": wing_door()}
    return critter_frames() | {f"prop/{name}": image for name, image in p.items()} | {f"item/{name}/0": image for name, image in items().items()}


if __name__ == "__main__":   # Lámina de prueba en /tmp
    import sys

    from PIL import Image
    frames = {k: v for k, v in refinery_frames().items() if any(k.startswith(w) for w in sys.argv[1].split(","))}
    x = y = shelf = 0
    sheet = Image.new("RGBA", (1300, 1400), (74, 78, 100, 255))
    for image in frames.values():
        if x + image.width + 4 > 1300 // 2:
            x, y, shelf = 0, y + shelf + 4, 0
        sheet.alpha_composite(image.resize((image.width * 2, image.height * 2), 0), (x * 2, y * 2))
        x, shelf = x + image.width + 4, max(shelf, image.height)
    sheet.crop((0, 0, 1300, min(1400, (y + shelf) * 2 + 4))).save("/tmp/r.png")
