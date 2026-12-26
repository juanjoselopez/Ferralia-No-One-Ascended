"""Capítulo 10: postes, rejas, balanzas, bultos, estantes con lo de otros y lo que hay en la cubierta."""
from math import cos, pi, sin

from hull import show
from ledger import BLACK, BONE, BRASS, CHALK, COAT, DARKWOOD, INK, IRON, MARK, PAPER, WAX, WHEAT, WOOD, ledger_critters
from ledger_bosses import ledger_bosses
from pixel import Canvas, cap, ell, poly
from quarry import art, box
from voltage import tint

ROPE, CREAM, CLOTH = "#C8A878", "#F0E4CC", "#7A8A9A"


# ------------------------------------------------------------ el camino

def lamppost(on):
    """Uno por cada quien vuelve tarde. El número está abajo, a la altura de una niña."""
    c = Canvas(56, 118)
    c.part([poly((20, 118), (22, 104), (32, 104), (34, 118))], DARKWOOD, shade=2)
    c.part([cap(27, 106, 26, 22, 3, 2.4)], WOOD, shade=1)
    c.crease([cap(26, 98, 25.6, 60, .5)], WOOD)
    c.part([cap(26, 26, 42, 20, 1.8)], WOOD, shade=0)
    c.part([box(17, 82, 35, 92)], CREAM, shade=1)
    c.flat([cap(22, 85, 22, 89, .7), cap(26, 85, 26, 89, .7), cap(30, 85, 30, 89, .7)], DARKWOOD)
    c.part([cap(42, 20, 42, 27, .9)], IRON, shade=0)
    c.part([poly((34, 34), (42, 26), (50, 34))], IRON, shade=1)
    c.part([box(35, 34, 49, 50)], "#FFD88A" if on else "#3A3A4C", shade=2 if on else 1)
    if on:
        c.flat([ell(42, 42, 4, 6)], "#FFF6D8")
    for x in (35, 42, 49):
        c.flat([cap(x, 34, x, 50, .8)], IRON)
    c.part([box(33, 50, 51, 53)], IRON, shade=0)
    return c.outline().image()


def signpost():
    """Desde aquí todavía se ve el pueblo."""
    c = Canvas(70, 74)
    c.part([cap(32, 74, 33, 6, 2.8)], WOOD, shade=1)
    c.part([poly((12, 14), (54, 11), (64, 18), (55, 26), (13, 28))], tint(WOOD, .15), shade=2)
    c.part([poly((56, 32), (16, 31), (6, 38), (15, 46), (57, 45))], tint(WOOD, .05), shade=2)
    for y, x1, x2 in ((19, 19, 50), (38, 18, 50)):
        c.flat([cap(x1 + k * 5, y - 2, x1 + 2.6 + k * 5, y + 2, .7) for k in range((x2 - x1) // 5)], CREAM)
    return c.outline().image()


def footbridge():
    """Tres baldosas de puente."""
    c = Canvas(48, 14)
    for k in range(6):
        c.part([box(k * 8, 2 + k % 2, k * 8 + 7, 10 + k % 2)], (WOOD, tint(WOOD, .12))[k % 2], shade=1)
    c.flat([cap(0, 3, 48, 3, .8)], ROPE)
    return c.image()


# ---------------------------------------------------------- mecanismos

def parcel(k):
    """Un cajón con etiqueta. Adentro, media vida de alguien."""
    c = Canvas(36, 36)
    color = (WOOD, "#6E6A52", "#7A5A4E", "#5E6474")[k]
    c.part([box(2, 3, 34, 34)], color, shade=4)
    c.crease([cap(3, 13, 33, 13, .6), cap(3, 24, 33, 24, .6)], color)
    c.part([box(15, 2, 21, 35)], ROPE, shade=0)
    c.part([box(1, 16, 35, 20)], ROPE, shade=0)
    c.part([ell(18, 18, 4, 3.6)], ROPE, shade=1)
    c.part([poly((22, 22), (32, 23), (31, 31), (21, 30))], CREAM, shade=0)
    c.flat([cap(24, 25, 29, 25.4, .5), cap(24, 28, 28, 28.3, .5)], MARK)
    return c.outline().image()


def grate():
    c = Canvas(20, 64)
    for x in (4, 10, 16):
        c.part([cap(x, 1, x, 63, 1.7)], IRON, shade=0)
        c.flat([cap(x - .7, 2, x - .7, 62, .4)], tint(IRON, .4))
    for y in (6, 32, 58):
        c.part([box(1, y - 2, 19, y + 2)], tint(IRON, .1, (120, 70, 50)), shade=1)
    return c.image()


def tug(done):
    """Argolla de palanca: baja cuando algo la tira."""
    c = Canvas(28, 44)
    y = 25 if not done else 33
    c.part([box(7, 0, 21, 9)], IRON, shade=2)
    c.rivets([(10, 4), (18, 4)], IRON)
    c.part([cap(14, 9, 14, y - 7, 1.4)], ROPE, shade=0)
    for a in range(10):
        t = a / 10 * 2 * pi
        c.part([cap(14 + cos(t) * 7, y + sin(t) * 7, 14 + cos(t + .7) * 7, y + sin(t + .7) * 7, 2)], BRASS if not done else "#8A7450", shade=0)
    return c.outline().image()


def plate():
    c = Canvas(64, 16)
    c.part([poly((1, 2), (63, 2), (57, 10), (46, 14), (18, 14), (7, 10))], BRASS, shade=3)
    c.flat([box(2, 2, 62, 4)], tint(BRASS, .45))
    return c.outline().image()


def weight():
    c = Canvas(22, 26)
    c.part([ell(11, 5, 3.6)], IRON, shade=0)
    c.part([poly((6, 8), (16, 8), (20, 25), (2, 25))], IRON, shade=3)
    c.flat([cap(9, 14, 13, 14, .6), cap(11, 12, 11, 21, .8)], CREAM)
    return c.outline().image()


def balance():
    c = Canvas(76, 44)
    c.part([box(4, 10, 72, 15)], BRASS, shade=1)
    for x in (6, 70):
        c.part([ell(x, 12, 4.4)], BRASS, shade=1)
    c.part([ell(38, 18, 16, 15)], DARKWOOD, shade=3)
    c.part([ell(38, 18, 12, 11)], CREAM, shade=1)
    for k in (-1, 0, 1):
        c.flat([cap(38 + sin(k * .7) * 9, 18 - cos(k * .7) * 9, 38 + sin(k * .7) * 11, 18 - cos(k * .7) * 11, .7)], MARK if k == 0 else INK)
    return c.outline().image()


def needle():
    c = Canvas(12, 18)
    c.part([poly((6, 0), (8, 14), (4, 14))], WAX, shade=0)
    c.part([ell(6, 15, 2.6)], INK, shade=0)
    return c.image()


def ban():
    """Sello de prohibición: un cartel, una mano tachada y tiza que brilla."""
    c = Canvas(46, 46)
    c.part([poly((23, 1), (40, 7), (45, 23), (39, 39), (23, 45), (7, 39), (1, 23), (6, 7))], BONE, shade=3)
    c.part([poly((23, 6), (36, 11), (40, 23), (35, 35), (23, 40), (11, 35), (6, 23), (10, 11))], "#4A2A34", shade=1)
    for k in range(4):
        c.flat([cap(15 + k * 5, 14, 14.6 + k * 5, 32, 1.5)], CHALK)
    c.flat([cap(10, 30, 36, 16, 1.6)], CHALK)
    return c.outline().image()


def chalkwall():
    c = Canvas(20, 64)
    c.part([box(1, 0, 19, 64)], "#D8D2CC", shade=3)
    for y in (12, 34, 55):
        for k in range(4):
            c.flat([cap(4 + k * 3.4, y - 6, 4 + k * 3.4, y + 5, .8)], MARK)
        c.flat([cap(2, y + 4, 18, y - 4, .8)], MARK)
    return c.image()


def sack(broken):
    c = Canvas(46, 48)
    if broken:
        c.part([poly((3, 47), (12, 38), (24, 34), (35, 39), (44, 47))], WHEAT, shade=3)
        c.part([poly((6, 46), (10, 36), (18, 40), (16, 47))], "#B89468", shade=1)
        c.part([poly((32, 46), (38, 37), (42, 46))], "#B89468", shade=1)
        return c.outline().image()
    c.part([poly((8, 14), (38, 14), (43, 34), (38, 47), (8, 47), (3, 34))], "#B89468", shade=6)
    c.part([poly((13, 14), (8, 4), (18, 7), (23, 2), (28, 7), (38, 4), (33, 14))], "#C8A878", shade=2)
    c.part([cap(12, 14, 34, 14, 2)], ROPE, shade=0)
    c.flat([poly((23, 22), (27, 29), (23, 37), (19, 29))], WHEAT)
    c.flat([cap(23, 22, 23, 38, .5)], "#8A6228")
    return c.outline().image()


# ------------------------------------------------------------- por dentro

def hammock(k):
    """Las hamacas de los que deben. Alguien bordó un nombre en cada una."""
    c = Canvas(86, 46)
    color = ("#8A5A4A", "#5A7A7E", "#8A7A4A")[k]
    c.part([cap(2, 2, 16, 18, 1.2), cap(84, 2, 70, 18, 1.2)], ROPE, shade=0)
    c.part([poly((12, 15), (74, 15), (66, 32), (43, 38), (20, 32))], color, shade=5)
    c.crease([cap(18, 19, 40, 33, .6), cap(68, 19, 46, 33, .6)], color)
    if k != 1:
        c.part([ell(28, 16, 9, 4)], CREAM, shade=1)
    c.flat([cap(36 + j * 4, 24, 38 + j * 4, 27, .7) for j in range(4)], CREAM)
    return c.outline().image()


def lantern_hung():
    c = Canvas(30, 58)
    c.part([cap(15, 0, 15, 22, .9)], ROPE, shade=0)
    c.part([ell(15, 25, 4)], IRON, shade=0)
    c.part([poly((6, 34), (15, 26), (24, 34))], IRON, shade=1)
    c.part([box(7, 34, 23, 50)], "#FFD88A", shade=2)
    c.flat([ell(15, 42, 4, 6)], "#FFF8E0")
    c.part([box(5, 50, 25, 54)], IRON, shade=1)
    return c.outline().image()


def namestrings():
    """La pared de Ofelia: cuarenta y una cuerdas con nudos. Ninguna raya."""
    c = Canvas(130, 62)
    c.part([box(0, 2, 130, 7)], WOOD, shade=1)
    for k in range(21):
        x, long = 5 + k * 6, 26 + (k * 13) % 26
        c.flat([cap(x, 6, x + (k % 3 - 1), 6 + long, .8)], ("#C8683E", "#4E7A7E", "#D8B05A", "#8A6A8A")[k % 4])
        for j in range(1 + k % 3):
            c.part([ell(x + (k % 3 - 1) * .5, 14 + j * 9 + k % 4, 2.2, 1.9)], ("#E08A54", "#7AA8A8", "#F0D088", "#B898B8")[k % 4], shade=0)
    return c.outline().image()


def shelf(k):
    """Estante del Depósito, con las cosas de una casa entera."""
    c = Canvas(128, 132)
    c.part([box(2, 0, 9, 132), box(119, 0, 126, 132)], DARKWOOD, shade=2)
    for y in (40, 84, 126):
        c.part([box(0, y, 128, y + 6)], WOOD, shade=1)
    kits = ((("clock", 26), ("pots", 60), ("dolls", 98)), (("books", 28), ("radio", 66), ("frame", 102)), (("jugs", 28), ("shoes", 66), ("lamp", 102)))
    for r, y in enumerate((40, 84, 126)):
        for what, x in kits[(r + k) % 3]:
            if what == "clock":
                c.part([poly((x - 11, y), (x - 11, y - 20), (x, y - 30), (x + 11, y - 20), (x + 11, y))], "#8A4A3A", shade=2)
                c.part([ell(x, y - 15, 7)], CREAM, shade=0)
                c.flat([cap(x, y - 15, x, y - 20, .7), cap(x, y - 15, x + 3, y - 13, .7)], INK)
            elif what == "pots":
                c.part([poly((x - 12, y - 14), (x + 8, y - 14), (x + 6, y), (x - 10, y))], "#5E7E8A", shade=2)
                c.part([poly((x + 4, y - 9), (x + 17, y - 9), (x + 15, y), (x + 6, y))], "#A8583E", shade=1)
            elif what == "dolls":
                for d in (-8, 3):
                    c.part([poly((x + d - 5, y), (x + d, y - 13), (x + d + 5, y))], ("#C8683E", "#7A8A5A")[d > 0], shade=1)
                    c.part([ell(x + d, y - 16, 4.4)], "#E8C8A0", shade=0)
            elif what == "books":
                for j, tone in enumerate(("#8A4A4A", "#4A6A7A", "#C8A04A", "#5A7A4A", "#7A5A8A")):
                    c.part([box(x - 14 + j * 5.6, y - 18 - j % 2 * 4, x - 9 + j * 5.6, y)], tone, shade=0)
            elif what == "radio":
                c.part([box(x - 14, y - 18, x + 14, y)], WOOD, shade=2)
                c.part([ell(x - 5, y - 9, 6)], "#C8A878", shade=0)
                c.flat([ell(x + 8, y - 12, 2), ell(x + 8, y - 5, 2)], BRASS)
            elif what == "frame":
                c.part([box(x - 12, y - 25, x + 10, y)], BRASS, shade=1)
                c.part([box(x - 9, y - 22, x + 7, y - 3)], "#8AA8A8", shade=0)
                c.flat([ell(x - 1, y - 14, 3), poly((x - 6, y - 3), (x - 1, y - 11), (x + 4, y - 3))], "#5A4A4A")
            elif what == "jugs":
                for j in range(3):
                    c.part([ell(x - 12 + j * 11, y - 7, 5, 7), box(x - 14 + j * 11, y - 17, x - 10 + j * 11, y - 11)], ("#8AB8A8", "#C8785A", "#D8C08A")[j], shade=1)
            elif what == "shoes":
                for j in range(3):
                    c.part([poly((x - 15 + j * 12, y), (x - 15 + j * 12, y - 9 + j), (x - 10 + j * 12, y - 8 + j), (x - 9 + j * 12, y - 4), (x - 5 + j * 12, y - 3), (x - 5 + j * 12, y))], ("#6A4636", "#8A3E44", "#4A5A6A")[j], shade=0)
            else:
                c.part([cap(x, y, x, y - 14, 1.4)], BRASS, shade=0)
                c.part([poly((x - 11, y - 13), (x + 11, y - 13), (x + 6, y - 26), (x - 6, y - 26))], "#A84A4A", shade=2)
            c.part([poly((x - 3, y + 1), (x + 5, y + 1), (x + 4, y + 9), (x - 4, y + 9))], CREAM, shade=0)
            c.flat([cap(x - 1, y + 4, x + 2, y + 4, .4)], MARK)
    return c.outline().image()


def doorrack():
    """Cinco puertas de cinco casas, paradas como libros."""
    c = Canvas(150, 92)
    for k, tone in enumerate(("#8A4A3E", "#4E7A7E", "#C8A04A", "#5E6A4A", "#7A5A7E")):
        x = 6 + k * 28
        c.part([poly((x, 84), (x + 3, 6 + k % 2 * 5), (x + 26, 4 + k % 2 * 5), (x + 24, 84))], tone, shade=4)
        c.crease([cap(x + 7, 16, x + 21, 15, .7), cap(x + 7, 40, x + 20, 39, .7), cap(x + 7, 16, x + 6, 40, .6)], tone)
        c.part([ell(x + 20, 50, 1.9)], BRASS, shade=0)
        c.part([poly((x + 9, 48), (x + 17, 48), (x + 16, 58), (x + 8, 58))], CREAM, shade=0)
        c.flat([cap(x + 11, 52, x + 14, 52, .4)], MARK)
    c.part([box(0, 84, 150, 91)], DARKWOOD, shade=1)
    return c.outline().image()


def belltower():
    """Tres campanas que ya no llaman a nadie."""
    c = Canvas(110, 84)
    c.part([box(4, 0, 106, 7), box(6, 6, 12, 84), box(98, 6, 104, 84)], DARKWOOD, shade=1)
    for x, r in ((28, 13), (56, 17), (84, 11)):
        c.part([cap(x, 7, x, 16, 1.2)], ROPE, shade=0)
        c.part([poly((x - r * .55, 18), (x + r * .55, 18), (x + r * .8, 18 + r * 1.5), (x + r * 1.1, 20 + r * 1.9), (x - r * 1.1, 20 + r * 1.9), (x - r * .8, 18 + r * 1.5))], BRASS, shade=4)
        c.part([ell(x, 22 + r * 1.9, 2.6)], IRON, shade=0)
    return c.outline().image()


def wellhead():
    """Un pozo entero, con su brocal. Lo cortaron por abajo."""
    c = Canvas(76, 84)
    c.part([box(10, 0, 15, 54), box(61, 0, 66, 54)], WOOD, shade=1)
    c.part([poly((2, 10), (38, -4), (74, 10), (70, 15), (6, 15))], "#8A4A3E", shade=2)
    c.part([cap(15, 26, 61, 26, 2)], WOOD, shade=0)
    c.part([cap(38, 27, 38, 42, .8)], ROPE, shade=0)
    c.part([poly((32, 42), (44, 42), (42, 51), (34, 51))], IRON, shade=1)
    c.part([box(4, 52, 72, 78)], "#8E8A86", shade=4)
    for r in range(3):
        for k in range(5):
            c.crease([cap(6 + k * 14 + r % 2 * 7, 54 + r * 8, 6 + k * 14 + r % 2 * 7, 61 + r * 8, .6)], "#8E8A86")
        c.crease([cap(5, 60 + r * 8, 71, 60 + r * 8, .6)], "#8E8A86")
    c.part([box(0, 78, 76, 84)], DARKWOOD, shade=0)
    return c.outline().image()


def ecoshelf(empty):
    """Artículo 4112. Dron. Estado: triste."""
    c = Canvas(72, 74)
    c.part([box(0, 60, 72, 67)], WOOD, shade=1)
    c.part([cap(8, 67, 8, 74, 2), cap(64, 67, 64, 74, 2)], DARKWOOD, shade=0)
    c.part([poly((16, 60), (16, 44), (24, 36), (32, 44), (32, 60))], "#8A4A3A", shade=2)
    c.part([ell(24, 49, 5)], CREAM, shade=0)
    c.part([poly((56, 60), (54, 40), (66, 40), (64, 60))], "#8AB8A8", shade=1)
    if not empty:   # Con una bolsa encima. La antena no entra.
        c.part([ell(43, 46, 11, 12)], "#C8D8D8", shade=3)
        c.part([poly((31, 40), (43, 30), (55, 40), (56, 54), (43, 58), (30, 54))], "#9A7A58", shade=4)
        c.part([cap(43, 31, 44, 20, .9)], IRON, shade=0)
        c.part([ell(44, 18, 2.4)], "#4A6A6E", shade=0)
        c.crease([cap(36, 38, 34, 52, .7), cap(49, 37, 52, 52, .7)], "#9A7A58")
    c.part([poly((36, 61), (52, 61), (51, 72), (35, 72))], CREAM, shade=0)
    c.flat([cap(39, 64, 48, 64, .5), cap(39, 67, 46, 67, .5)], MARK)
    return c.outline().image()


def powershelf(empty):
    """Donde guardaron lo de Rook. Un número por cosa."""
    c = Canvas(92, 70)
    c.part([box(2, 0, 7, 70), box(85, 0, 90, 70)], DARKWOOD, shade=1)
    for y in (30, 62):
        c.part([box(0, y, 92, y + 5)], WOOD, shade=1)
    if not empty:
        c.part([cap(14, 26, 40, 12, 2), ell(41, 11, 4.4)], "#A8B0BC", shade=1)
        c.part([poly((50, 30), (50, 16), (58, 15), (60, 25), (68, 26), (68, 30))], "#6A4636", shade=1)
        c.part([poly((66, 30), (66, 17), (74, 16), (76, 26), (82, 27), (82, 30))], "#6A4636", shade=1)
        c.part([ell(20, 54, 9, 8)], "#4FC7B4", shade=2)
        c.part([poly((38, 62), (36, 46), (50, 42), (56, 50), (54, 62))], "#C8743A", shade=2)
        c.part([ell(72, 53, 8, 9)], BRASS, shade=2)
        c.flat([ell(72, 53, 4, 5)], "#FFF0B0")
    for x, y in ((24, 35), (66, 35), (20, 67), (46, 67), (72, 67)):
        c.part([box(x - 5, y - 1, x + 5, y + 6)], CREAM, shade=0)
        c.flat([cap(x - 2, y + 2, x + 2, y + 2, .5)], MARK)
    return c.outline().image()


def spout():
    """Boca del silo."""
    c = Canvas(48, 40)
    c.part([poly((4, 0), (44, 0), (34, 26), (14, 26))], IRON, shade=4)
    c.part([box(12, 25, 36, 33)], BRASS, shade=1)
    c.rivets([(11, 6), (37, 6), (17, 20), (31, 20)], IRON)
    return c.outline().image()


def desk10(k):
    """Escritorio de contador: todos iguales, todos mirando para el mismo lado."""
    c = Canvas(76, 62)
    c.part([box(6, 34, 14, 62), box(60, 34, 68, 62)], DARKWOOD, shade=1)
    c.part([box(1, 28, 75, 35)], WOOD, shade=1)
    c.part([poly((8, 28), (12, 17), (40, 15), (42, 28))], tint(WOOD, .12), shade=1)
    c.part([poly((13, 26), (16, 18), (36, 17), (38, 26))], PAPER, shade=0)
    c.flat([cap(18, 20.4, 33, 19.6, .5), cap(18, 23, 30, 22.4, .5)], MARK)
    if k:
        for j in range(5):
            c.part([poly((46, 28 - j * 3.4), (66 + j % 2 * 2, 28 - j * 3.4), (65, 25 - j * 3.4), (47 - j % 2, 25 - j * 3.4))], PAPER if j % 2 else CREAM, shade=0)
    else:
        c.part([cap(60, 28, 58, 12, 1.2)], BRASS, shade=0)
        c.part([poly((48, 14), (68, 14), (63, 5), (53, 5))], "#4E8A6A", shade=1)
        c.flat([ell(58, 15, 8, 1.8)], "#FFF0B0")
    return c.outline().image()


def paperpile(k):
    c = Canvas(56, 60)
    n = (11, 6)[k]
    for j in range(n):
        o = (j * 7) % 5 - 2
        c.part([poly((8 + o, 59 - j * 5), (46 + o, 59 - j * 5), (47 + o, 54.6 - j * 5), (7 + o, 54.6 - j * 5))], (PAPER, CREAM, "#D8CCB4")[j % 3], shade=1)
        if j % 3 == 1:
            c.part([box(14 + o, 54.6 - j * 5, 19 + o, 59 - j * 5)], WAX, shade=0)
    return c.outline().image()


def deskfront():
    """El escritorio de Tinta: va por delante de sus brazos."""
    c = Canvas(168, 50)
    c.part([box(4, 6, 164, 50)], WOOD, shade=6)
    c.part([box(0, 0, 168, 8)], tint(WOOD, .14), shade=1)
    for k in range(4):
        c.part([box(12 + k * 38, 15, 42 + k * 38, 42)], tint(WOOD, .06), shade=2)
        c.part([ell(27 + k * 38, 28, 2.6)], BRASS, shade=0)
    c.part([poly((18, 0), (22, -4), (50, -4), (52, 0))], PAPER, shade=0)
    c.part([poly((112, 0), (113, -8), (122, -8), (123, 0))], INK, shade=1)
    return c.outline().image()


def fourletters(k):
    """Cuatro cartas, cuatro sellos. 1 = con algo escrito al pie."""
    c = Canvas(84, 34)
    for j, wax in enumerate(("#4E8AA0", "#D8A840", "#7A9A5A", "#A84A7A")):
        x = 3 + j * 20
        c.part([poly((x, 8), (x + 16, 6), (x + 17, 28), (x + 1, 30))], PAPER, shade=1)
        c.flat([cap(x + 3, 12, x + 13, 11, .5), cap(x + 3, 15, x + 12, 14, .5)], "#6A5A6A")
        c.part([ell(x + 9, 26, 3)], wax, shade=0)
        if k:
            c.flat([cap(x + 3, 20, x + 13, 19, .8)], "#C8443A")
    return c.outline().image()


# ------------------------------------------------------------- la cubierta

def mast():
    c = Canvas(120, 300)
    c.part([cap(60, 300, 60, 4, 6, 4)], WOOD, shade=3)
    for y in (70, 160):
        c.part([cap(6, y, 114, y, 3)], DARKWOOD, shade=1)
        c.part([poly((12, y + 4), (108, y + 4), (102, y + 60), (60, y + 70), (18, y + 60))], ("#C8BCA8", "#A89C8C")[y > 100], shade=5)
        for k in range(4):
            c.flat([cap(38 + k * 9, y + 18, 37 + k * 9, y + 46, 1.6)], MARK)
        c.flat([cap(30, y + 42, 78, y + 22, 1.6)], MARK)
    c.part([box(48, 18, 72, 30)], DARKWOOD, shade=1)
    return c.outline().image()


def lifeboat(full):
    """Bote salvavidas. Entran veinte; van a entrar cuarenta y una en dos."""
    c = Canvas(150, 64)
    if full:
        for k in range(9):
            x, tone = 22 + k * 13, ("#C8683E", "#6E8A5A", "#7A6A8A", "#D8B05A")[k % 4]
            c.part([poly((x - 6, 34), (x - 4, 22 - k % 3 * 2), (x + 5, 22 - k % 3 * 2), (x + 7, 34))], tone, shade=1)
            c.part([ell(x, 17 - k % 3 * 2, 5)], ("#B08E6A", "#8A8494", "#D8B0A0", "#6A5A4A")[(k * 3) % 4], shade=1)
    c.part([poly((2, 28), (148, 28), (132, 56), (112, 62), (38, 62), (18, 56))], "#8A5A3E", shade=6)
    c.crease([cap(10, 38, 140, 38, .8), cap(16, 48, 134, 48, .8)], "#8A5A3E")
    c.part([box(0, 25, 150, 31)], CREAM, shade=1)
    return c.outline().image()


def boatlever(down):
    """La palanca de los botes. Con cuidado, baja. De golpe, suelta."""
    c = Canvas(44, 62)
    c.part([box(8, 44, 36, 62)], IRON, shade=3)
    c.part([ell(22, 44, 9)], BRASS, shade=2)
    tip = (10, 12) if not down else (40, 32)
    c.part([cap(22, 44, *tip, 2.6)], IRON, shade=1)
    c.part([ell(*tip, 5)], WAX, shade=1)
    return c.outline().image()


def trap(open_):
    c = Canvas(66, 20)
    if open_:
        c.flat([box(2, 2, 64, 18)], "#05040A")
        c.part([box(0, 0, 4, 20), box(62, 0, 66, 20)], IRON, shade=1)
        return c.image()
    c.part([box(1, 2, 65, 14)], DARKWOOD, shade=2)
    c.flat([cap(33, 2, 33, 14, .7)], INK)
    for k in range(4):
        c.flat([cap(24 + k * 5, 4, 23.6 + k * 5, 12, .9)], CHALK)
    c.flat([cap(20, 11, 46, 5, .9)], CHALK)
    return c.outline().image()


def seachart():
    """Una carta marina clavada con dos cuchillos. Un punto, y al lado: «No bajar»."""
    c = Canvas(84, 58)
    c.part([poly((3, 5), (80, 2), (82, 52), (5, 55))], "#D8C49A", shade=2)
    c.flat([poly((8, 12), (30, 9), (38, 20), (26, 30), (10, 28))], "#A8986A")
    c.flat([poly((60, 8), (76, 7), (77, 24), (66, 22))], "#A8986A")
    for k in range(6):
        c.flat([cap(30 + k * 5, 38 + sin(k) * 3, 33 + k * 5, 38 + sin(k + .7) * 3, .6)], "#6A8A9A")
    c.flat([ell(50, 32, 5)], WAX)
    c.flat([ell(50, 32, 2.6)], "#D8C49A")
    c.flat([cap(56, 40, 74, 39, .8), cap(56, 44, 68, 43.4, .8)], INK)
    for x in (12, 74):
        c.part([cap(x, 6, x + 3, -1, 1.4)], IRON, shade=0)
    return c.outline().image()


def lettersbox():
    """Un cajón de cartas ajenas, abiertas con cuidado y vueltas a doblar por el mismo lugar."""
    c = Canvas(56, 36)
    for k in range(7):
        c.part([poly((6 + k * 6, 20), (8 + k * 6, 5 + k % 3 * 2), (18 + k * 6, 6 + k % 3 * 2), (17 + k * 6, 20))], (PAPER, "#D8E0E4", CREAM)[k % 3], shade=0)
    c.part([box(2, 16, 54, 35)], WOOD, shade=3)
    c.part([ell(28, 25, 2.4)], BRASS, shade=0)
    return c.outline().image()


def sealdoor(open_):
    """Compuerta de los Hacedores, en el fondo del mar. Lleva siglos diciendo «por favor»."""
    c = Canvas(110, 104)
    shell = "#8EA6AA"
    c.part([ell(55, 56, 53, 50)], shell, shade=8)
    c.part([ell(55, 56, 42, 40)], "#4A5664", shade=4)
    if open_:
        c.flat([ell(55, 56, 37, 35)], "#BFF4F0")
        c.flat([ell(55, 60, 24, 24)], "#F4FFFC")
    else:
        c.part([ell(55, 56, 36, 34)], "#6E848C", shade=6)
        c.crease([cap(55, 23, 55, 90, 1), cap(20, 56, 90, 56, 1)], "#6E848C")
        c.part([ell(55, 56, 9)], BRASS, shade=2)
        for k in range(6):
            a = k * pi / 3
            c.part([cap(55 + cos(a) * 9, 56 + sin(a) * 9, 55 + cos(a) * 18, 56 + sin(a) * 18, 2)], BRASS, shade=0)
    for k in range(10):
        a = k * pi / 5
        c.part([ell(55 + cos(a) * 47.6, 56 + sin(a) * 45, 2.6)], "#C8D8D8", shade=0)
    c.flat([ell(55, 9, 5)], "#6AF0D8" if open_ else "#F0A04A")
    return c.outline().image()


# ------------------------------------------------- cosas que vuelven a casa

def rocker():
    c = Canvas(48, 52)
    c.part([cap(4, 46, 24, 50, 1.8), cap(24, 50, 44, 44, 1.8)], DARKWOOD, shade=0)
    c.part([cap(12, 46, 12, 30, 1.6), cap(34, 46, 34, 30, 1.6)], WOOD, shade=0)
    c.part([poly((8, 27), (38, 27), (38, 33), (8, 33))], "#A85A4A", shade=1)
    c.part([poly((8, 30), (3, 4), (11, 3), (15, 30))], WOOD, shade=2)
    c.part([cap(12, 20, 32, 20, 1.6), cap(32, 20, 34, 30, 1.4)], WOOD, shade=0)
    return c.outline().image()


def homedoor():
    c = Canvas(44, 70)
    c.part([box(4, 2, 40, 70)], "#3E7E8A", shade=5)
    for y in (12, 40):
        c.crease([cap(11, y, 33, y, .8), cap(11, y + 18, 33, y + 18, .8), cap(11, y, 11, y + 18, .8), cap(33, y, 33, y + 18, .8)], "#3E7E8A")
    c.part([ell(34, 36, 2.4)], BRASS, shade=0)
    c.part([poly((16, 14), (28, 14), (22, 24))], "#E8C458", shade=0)
    return c.outline().image()


def innsign():
    c = Canvas(64, 40)
    c.part([cap(4, 4, 60, 4, 1.6)], IRON, shade=0)
    c.part([cap(14, 5, 14, 12, .8), cap(50, 5, 50, 12, .8)], ROPE, shade=0)
    c.part([box(6, 11, 58, 37)], "#8A4A3A", shade=3)
    c.part([ell(20, 24, 7)], "#F0C858", shade=1)
    for k in range(4):
        c.flat([cap(32 + k * 6, 20, 34 + k * 6, 20, .9), cap(32 + k * 6, 27, 34 + k * 6, 27, .9)], CREAM)
    return c.outline().image()


def cartwheel():
    c = Canvas(54, 54)
    for k in range(22):
        a = k / 22 * 2 * pi
        c.part([cap(27 + cos(a) * 22, 27 + sin(a) * 22, 27 + cos(a + .34) * 22, 27 + sin(a + .34) * 22, 3)], WOOD, shade=0)
    for k in range(4):
        a = k * pi / 4
        c.part([cap(27 + cos(a) * 20, 27 + sin(a) * 20, 27 - cos(a) * 20, 27 - sin(a) * 20, 1.7)], WOOD, shade=0)
    c.part([ell(27, 27, 5.4)], IRON, shade=1)
    c.part([cap(40, 9, 45, 17, 2.4)], "#6AA85A", shade=0)
    return c.outline().image()


def musicbox():
    c = Canvas(44, 42)
    c.part([poly((6, 20), (4, 4), (38, 4), (40, 20))], "#7A4A5E", shade=2)
    c.flat([poly((10, 17), (9, 8), (34, 8), (35, 17))], "#F0D8C0")
    c.part([box(4, 20, 40, 38)], "#8A5A6E", shade=3)
    c.part([cap(40, 28, 43, 28, 1.2), cap(43, 28, 43, 34, 1.2)], BRASS, shade=0)
    c.part([ell(22, 14, 2.4), poly((18, 21), (22, 15), (26, 21))], CREAM, shade=0)
    return c.outline().image()


def softdrum():
    c = Canvas(48, 46)
    c.part([box(5, 12, 43, 40)], "#A8583E", shade=4)
    c.part([ell(24, 40, 19, 5)], "#8A4632", shade=1)
    c.part([ell(24, 12, 19, 6)], "#D8CCC0", shade=2)
    c.part([poly((6, 11), (24, 4), (42, 11), (40, 17), (24, 19), (8, 17))], "#8A9A7A", shade=2)
    for k in range(4):
        c.flat([cap(7 + k * 10, 17, 12 + k * 10, 36, .7), cap(17 + k * 10 if k < 3 else 41, 17, 12 + k * 10, 36, .7)], ROPE)
    return c.outline().image()


# --------------------------------------------------------------- objetos

def items():
    out = {}
    out["shackle"] = art(26, 24, ([ell(8, 14, 6.6, 7)], IRON, 2), ([ell(8, 14, 3, 3.4)], INK, 0), ([ell(15, 9, 3, 2.2)], "#9AA4B4", 0), ([ell(19, 6, 2.2, 3)], "#9AA4B4", 0), ([ell(23, 4, 2.6, 2)], "#9AA4B4", 0))
    out["swap"] = art(28, 24, ([poly((2, 9), (14, 9), (14, 5), (22, 11), (14, 17), (14, 13), (2, 13))], CHALK, 1), ([poly((26, 14), (16, 14), (16, 11), (7, 17), (16, 23), (16, 19), (26, 19))], WAX, 1))
    out["token"] = art(24, 24, ([ell(12, 12, 10)], WAX, 3), ([ell(12, 12, 6.6)], "#8A2A2E", 1), ([cap(9, 8, 9, 16, .9), cap(12, 8, 12, 16, .9), cap(15, 8, 15, 16, .9)], CHALK, 0))
    out["celkey"] = art(28, 16, ([ell(7, 8, 5.4)], BRASS, 2), ([ell(7, 8, 2.2)], INK, 0), ([box(12, 6, 26, 10)], BRASS, 1), ([box(20, 9, 23, 14), box(24, 9, 26, 13)], BRASS, 0))
    out["oldletter"] = art(26, 22, ([poly((2, 4), (24, 3), (24, 19), (2, 20))], PAPER, 2), ([cap(3, 5, 13, 13, .6), cap(13, 13, 23, 4, .6)], "#8A7A6A", 0), ([ell(13, 13, 3)], "#4E7A9A", 0))
    out["pail"] = art(24, 24, ([cap(4, 9, 12, 2, .8), cap(12, 2, 20, 9, .8)], IRON, 0), ([poly((3, 8), (21, 8), (18, 22), (6, 22))], "#C8443A", 3), ([cap(7, 14, 15, 14, .7)], CREAM, 0))
    out["spoon"] = art(28, 14, ([cap(10, 7, 26, 7, 1.7)], WOOD, 0), ([ell(7, 7, 5.6, 4.4)], WOOD, 2), ([ell(7, 7, 3.4, 2.4)], tint(WOOD, .3), 0))
    out["kite"] = art(28, 28, ([poly((14, 1), (24, 11), (14, 22), (4, 11))], "#4E8AB0", 1), ([poly((14, 1), (24, 11), (14, 11))], "#E8C458", 0), ([poly((4, 11), (14, 11), (14, 22))], "#C8543E", 0), ([cap(14, 22, 18, 25, .7), cap(18, 25, 12, 27, .7)], CREAM, 0))
    out["oldhat"] = art(30, 20, ([poly((8, 13), (9, 3), (20, 2), (22, 13))], "#6A5040", 3), ([box(8, 10, 22, 13)], WAX, 0), ([ell(15, 14, 13.4, 3.4)], "#6A5040", 1))
    out["lockpick"] = art(26, 18, ([cap(3, 14, 20, 5, 1.2)], IRON, 0), ([cap(20, 5, 23, 9, 1.2)], IRON, 0), ([cap(2, 6, 14, 13, 1.1)], "#8A94A4", 0), ([ell(3, 14, 2.6)], BRASS, 0))
    out["soil"] = art(24, 24, ([poly((5, 9), (19, 9), (17, 22), (7, 22))], "#B8D8D8", 1), ([poly((6, 14), (18, 14), (17, 21), (7, 21))], "#6A4632", 1), ([box(4, 5, 20, 9)], BRASS, 0))
    out["leaf"] = art(26, 22, ([poly((2, 18), (6, 7), (16, 2), (24, 3), (22, 12), (13, 19))], "#7AA84A", 3), ([cap(2, 20, 20, 6, .7)], "#4A7034", 0))
    out["fruit"] = art(24, 26, ([ell(12, 15, 9.4, 9)], "#E08A3A", 4), ([cap(12, 7, 13, 2, .9)], DARKWOOD, 0), ([poly((13, 5), (21, 2), (18, 8))], "#7AA84A", 0))
    return out


def scenery() -> dict:
    out = {"signpost": signpost(), "footbridge": footbridge(), "grate": grate(), "plate": plate(), "weight": weight(), "balance": balance(), "needle": needle(), "ban": ban(), "chalkwall": chalkwall(), "lantern10": lantern_hung(), "namestrings": namestrings(), "doorrack": doorrack(),
           "belltower": belltower(), "wellhead": wellhead(), "grainspout": spout(), "deskfront": deskfront(), "mast": mast(), "seachart": seachart(), "lettersbox": lettersbox()}
    for k in range(2):
        out |= {f"lamppost/{k}": lamppost(k), f"tug/{k}": tug(k), f"sack/{k}": sack(k), f"ecoshelf/{k}": ecoshelf(k), f"powershelf/{k}": powershelf(k), f"desk10/{k}": desk10(k), f"paperpile/{k}": paperpile(k), f"fourletters/{k}": fourletters(k), f"lifeboat/{k}": lifeboat(k), f"boatlever/{k}": boatlever(k), f"trap/{k}": trap(k), f"sealdoor/{k}": sealdoor(k)}
    for k in range(3):
        out |= {f"hammock/{k}": hammock(k), f"shelf/{k}": shelf(k)}
    for k in range(4):
        out[f"parcel/{k}"] = parcel(k)
    out |= {f"back/{name}": draw() for name, draw in (("rocker", rocker), ("door", homedoor), ("sign", innsign), ("wheel", cartwheel), ("music", musicbox), ("drum", softdrum))}
    return {f"prop/{k}": v for k, v in out.items()} | {f"item/{k}/0": v for k, v in items().items()}


def ledger_frames() -> dict:
    return {**ledger_critters(), **ledger_bosses(), **scenery()}


if __name__ == "__main__":
    show(dict(sorted(scenery().items(), key=lambda kv: -kv[1].height)), "/tmp/c10/props.png", (1240, 1150), "#6A7484")
