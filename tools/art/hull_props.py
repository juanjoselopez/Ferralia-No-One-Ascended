"""Capítulo 9: objetos del Astillero Coraza y lo que se recoge."""
from math import cos, pi, sin

from hull import BRASS, CLOTH, DARK, FOAM, HOT, HULL, INK, NAVY, RUST, SPARK, hull_critters
from hull_bosses import hull_bosses
from hull_gifts import hull_gifts
from pixel import Canvas, cap, ell, poly
from quarry import art, box
from voltage import tint

WOOD, DARKWOOD, STRIPE, CREAM = "#A87048", "#6A4434", "#E8B43A", "#F0E8D4"
#: Las cuatro ciudades: fondo, dibujo y nombre del dibujo.
CITIES = (("#D8A83C", "#7A4A24"), ("#3E8A8E", "#F0EAD8"), ("#8A3A6A", "#F0D060"), ("#3A7A9A", "#F0ECE0"))


# ---------------------------------------------------- piezas que se mueven

def container(w, h, color, tone=0):
    """Contenedor o pedazo de casco, en baldosas. La franja amarilla avisa que se puede mover."""
    W, H = w * 16, h * 16
    c = Canvas(W, H)
    c.part([box(0, 0, W, H)], color, shade=4)
    if h >= 2:
        for x in range(8, W - 4, 8):
            c.crease([cap(x, 9, x, H - 7, .7)], color)
            c.crease([cap(x + 1.4, 9, x + 1.4, H - 7, .4)], color, light=.8)
    c.flat([box(0, 0, W, 5)], STRIPE)
    for k in range(0, W, 12):
        c.flat([poly((k, 5), (k + 5, 0), (k + 10, 0), (k + 5, 5))], INK)
    c.flat([box(0, 5, W, 6), box(0, H - 2, W, H), box(0, 0, 1, H), box(W - 1, 0, W, H)], INK)
    c.rivets([(4, 9), (W - 6, 9), (4, H - 7), (W - 6, H - 7)], color)
    return c.image()


def cranehead():
    """El carro de la grúa: corre por el riel y sostiene lo que haga falta."""
    c = Canvas(58, 30)
    c.part([box(6, 6, 52, 22)], STRIPE, shade=3)
    c.part([box(18, 9, 34, 18)], INK, shade=0)
    c.flat([box(20, 10, 32, 15)], "#8AC8D8")
    for x in (13, 45):
        c.part([ell(x, 5, 5)], DARK, shade=1)
    for x in (14, 44):
        c.part([ell(x, 24, 4)], HULL, shade=1)
    return c.outline().image()


def cranelever(on):
    c = Canvas(40, 46)
    c.part([box(6, 26, 34, 46)], STRIPE, shade=3)
    c.flat([poly((8, 45), (13, 34), (18, 34), (13, 45)), poly((22, 45), (27, 34), (32, 34), (27, 45))], INK)
    x = 31 if on else 9
    c.part([cap(20, 28, x, 9, 2)], HULL, shade=1)
    c.part([ell(x, 7, 5)], RUST, shade=2)
    c.part([box(13, 24, 27, 30)], DARK, shade=1)
    return c.outline().image()


# ---------------------------------------------------- torretas y puertas

def turret(i):
    """Torreta naval: 0 espera, 1 apunta, 2 dispara. La base roja es donde se le pega para girarla."""
    c = Canvas(70, 46)
    kick = -5 if i == 2 else 0
    c.part([box(30 + kick, 14, 64 + kick, 22)], DARK, shade=2)
    c.part([box(60 + kick, 11, 69 + kick, 25)], HULL, shade=1)
    c.part([ell(25, 20, 19, 14)], HULL, shade=5)
    c.part([ell(30, 17, 6)], INK, shade=0)
    c.flat([ell(30, 17, 3.6)], ("#8AD0A0", "#F0603A", "#FFFFFF")[i])
    c.rivets([(12, 16), (17, 10), (13, 25)], HULL)
    c.part([box(10, 33, 42, 46)], RUST, shade=3)
    c.flat([poly((19, 43), (15, 39.5), (19, 36)), poly((33, 43), (37, 39.5), (33, 36)), box(18, 38.6, 34, 40.4)], CREAM)
    return c.outline().image()


def bulkhead():
    """Mamparo: chapa vieja con óxido en las juntas. Aguanta a una persona, no a algo con envión."""
    c = Canvas(20, 66)
    c.part([box(2, 0, 18, 66)], "#7A5A4A", shade=3)
    for y in (16, 33, 50):
        c.crease([cap(2, y, 18, y + 1, .8)], "#7A5A4A")
    c.flat([poly((8, 20), (12, 27), (9, 33), (13, 41), (10, 47)), poly((8, 20), (10, 27), (7, 33), (11, 41), (10, 47))], INK)
    c.rivets([(5, 5), (14, 5), (5, 59), (14, 59), (5, 28), (14, 37)], "#7A5A4A")
    return c.outline().image()


def blastdoor():
    """Puerta blindada: tres dedos de acero. Solo la cruza algo que no se detenga."""
    c = Canvas(24, 66)
    c.part([box(1, 0, 23, 66)], "#4A5A70", shade=4)
    c.part([box(5, 6, 19, 28), box(5, 38, 19, 60)], "#37455A", shade=2)
    c.part([ell(12, 33, 6)], BRASS, shade=1)
    c.flat([cap(8, 33, 16, 33, 1), cap(12, 29, 12, 37, 1)], INK)
    c.rivets([(3, 3), (19, 3), (3, 62), (19, 62), (8, 10), (15, 10), (8, 54), (15, 54)], "#4A5A70")
    return c.outline().image()


def loose():
    """Tres tablas podridas: ceden al primer paso, salvo que el paso ya no esté ahí."""
    c = Canvas(48, 12)
    c.part([box(0, 0, 48, 7)], "#8A7058", shade=1)
    c.flat([box(15, 0, 17, 7), box(31, 0, 33, 7)], INK)
    c.flat([cap(4, 6, 9, 1, .5), cap(22, 1, 27, 6, .5), cap(38, 6, 43, 2, .5), cap(24, 3, 21, 6, .4)], INK)
    c.flat([poly((6, 7), (10, 7), (8, 11)), poly((36, 7), (41, 7), (39, 11))], "#8A7058")
    return c.image()


def strut():
    """Tirante de las Naves: sostiene un pedazo de techo."""
    c = Canvas(20, 120)
    c.part([cap(10, 4, 10, 116, 3.4)], HULL, shade=2)
    for y in (30, 60, 90):
        c.part([box(4, y - 4, 16, y + 4)], RUST, shade=1)
    c.part([box(2, 0, 18, 8), box(2, 112, 18, 120)], DARK, shade=1)
    return c.outline().image()


# ------------------------------------------------------------ el Varadero

def rib():
    c = Canvas(70, 170)
    c.part([cap(18 + sin(t) * 34 - 14, 168 - t * 104, 18 + sin(t + .2) * 34 - 14, 168 - (t + .2) * 104, 6.4 - t * 2) for t in [k * .2 for k in range(8)]], "#6A5E5E", shade=3)
    for k in range(6):
        t = k * .27 + .1
        c.part([ell(4 + sin(t) * 34 + 3, 168 - t * 104, 3, 2.4)], "#B8A898", shade=1)
    return c.outline().image()


def anchor():
    c = Canvas(76, 96)
    c.part([cap(38, 18, 38, 80, 4)], "#7A6058", shade=2)
    c.part([cap(22, 28, 54, 28, 3.4)], "#7A6058", shade=2)
    c.part([cap(38 + cos(a) * 30, 54 + sin(a) * 30, 38 + cos(a + .25) * 30, 54 + sin(a + .25) * 30, 4) for a in [k * .25 + .2 for k in range(11)]], "#7A6058", shade=2)
    for d in (-1, 1):
        c.part([poly((38 + d * 34, 48), (38 + d * 21, 60), (38 + d * 33, 66))], "#7A6058", shade=1)
    c.part([cap(38 + cos(a) * 8, 10 + sin(a) * 8, 38 + cos(a + .5) * 8, 10 + sin(a + .5) * 8, 2.4) for a in [k * .5 for k in range(13)]], "#7A6058", shade=1)
    for x, y in ((30, 82), (46, 74), (18, 66)):
        c.part([ell(x, y, 4, 3)], "#B8A898", shade=1)
    return c.outline().image()


def bunks():
    """Literas de tres pisos. Cada una mide lo que mide alguien de seis años."""
    c = Canvas(78, 84)
    for x in (4, 74):
        c.part([cap(x, 2, x, 84, 2.4)], "#B4C4C4", shade=1)
    for k, tone in enumerate(("#E8A05A", "#5AA0A8", "#D87A7A")):
        y = 18 + k * 25
        c.part([box(4, y, 74, y + 4)], "#B4C4C4", shade=0)
        c.part([box(8, y - 7, 70, y)], CREAM, shade=1)
        c.part([box(28, y - 8, 70, y + 1)], tone, shade=2)
        c.part([ell(16, y - 7, 7, 3.4)], "#FFFFFF", shade=1)
    c.part([ell(60, 36, 4, 4), ell(57, 32, 1.6), ell(63, 32, 1.6)], "#8A5A3A", shade=1)
    return c.outline().image()


def vests():
    """Chalecos de talle seis, en su perchero."""
    c = Canvas(84, 54)
    c.part([cap(2, 5, 82, 5, 2)], WOOD, shade=1)
    for k in range(4):
        x = 12 + k * 20
        c.flat([cap(x, 6, x, 12, .7)], INK)
        c.part([poly((x - 8, 14), (x - 3, 11), (x, 16), (x + 3, 11), (x + 8, 14), (x + 8, 38), (x - 8, 38))], "#E8783A", shade=3)
        c.flat([box(x - 8, 22, x + 8, 24), box(x - 8, 30, x + 8, 32)], CREAM)
        c.flat([cap(x, 17, x, 37, .6)], INK)
    return c.outline().image()


def lyingship():
    """La popa de un barco acostado, medio tapada por la arena."""
    c = Canvas(210, 130)
    c.part([poly((6, 130), (2, 52), (28, 18), (150, 6), (206, 44), (208, 130))], "#7A8A90", shade=8)
    for y in (46, 76, 104):
        c.crease([cap(6, y, 206, y - 8, .8)], "#7A8A90")
    for x in (52, 88, 124, 160):
        c.part([ell(x, 60 - x * .04, 9)], "#5A6A72", shade=1)
        c.flat([ell(x, 60 - x * .04, 6)], "#24303A")
    c.flat([poly((18, 90), (60, 84), (52, 120), (24, 122))], "#4E3E46")
    for x, y in ((30, 100), (110, 112), (180, 96), (150, 118), (70, 118)):
        c.part([ell(x, y, 7, 5)], "#B8A898", shade=2)
        c.dot(x - 1, y - 2, "#5A4A50", 3, 2)
    return c.outline().image()


# -------------------------------------------------------------- la Grada

def bleachers():
    """Un tramo de tribuna, de cuatro filas."""
    c = Canvas(128, 84)
    for r in range(4):
        y = 20 + r * 17
        c.part([box(8 - r * 2 if r < 4 else 0, y, 120 + r * 2, y + 6)], WOOD, shade=1)
        for x in (18 + r * 2, 64, 110 - r * 2):
            c.part([box(x - 2, y + 6, x + 2, 84)], DARKWOOD, shade=0)
    return c.outline().image()


def countdown(i):
    """La cuenta para la botadura: tachado y vuelto a escribir. Después, en blanco."""
    c = Canvas(84, 74)
    for x in (12, 72):
        c.part([cap(x, 54, x, 74, 2)], DARKWOOD, shade=0)
    c.part([box(4, 4, 80, 58)], WOOD, shade=2)
    c.part([box(8, 8, 76, 54)], "#2E3E4A", shade=0)
    if i == 0:
        for k in range(11):   # Once rayas tachadas de un tirón.
            c.flat([cap(15 + k * 5, 14, 15 + k * 5, 24, .6)], "#A8B4BC")
        c.flat([cap(12, 21, 70, 16, 1)], "#E85A4A")
        c.flat([ell(42, 40, 9), poly((42, 27), (45, 32), (39, 32)), poly((42, 53), (45, 48), (39, 48)), poly((28, 40), (33, 37), (33, 43)), poly((56, 40), (51, 37), (51, 43))], "#FFE48A")
    else:
        c.flat([ell(40, 30, 20, 9)], "#3E4E5A")
        c.flat([cap(30, 34, 52, 34, .6)], "#5A6A74")
    return c.outline().image()


def cityflag(k):
    """La bandera de cada ciudad: espiga, veleta, vitral y ola."""
    back, ink = CITIES[k]
    c = Canvas(44, 88)
    c.part([cap(5, 3, 5, 88, 1.8)], DARKWOOD, shade=0)
    c.part([ell(5, 3, 3)], BRASS, shade=0)
    c.part([poly((6, 8), (42, 11), (38, 26), (42, 42), (6, 40))], back, shade=2)
    if k == 0:
        c.flat([cap(23, 14, 23, 37, .8)] + [cap(23, 17 + j * 5, 23 + d * 6, 14 + j * 5, 1.6) for j in range(4) for d in (-1, 1)], ink)
    elif k == 1:
        c.flat([cap(23, 15, 23, 37, .9), cap(13, 24, 33, 24, .9), poly((33, 20), (39, 24), (33, 28)), poly((13, 24), (9, 20), (9, 28))], ink)
    elif k == 2:
        c.flat([poly((23, 13), (33, 25), (23, 37), (13, 25))], ink)
        c.flat([poly((23, 13), (23, 25), (13, 25))], "#F0A8C8")
        c.flat([poly((23, 25), (33, 25), (23, 37))], "#8AD8E8")
    else:
        for j in range(3):
            c.flat([cap(11 + i * 6, 19 + j * 7 + (i % 2) * 3, 17 + i * 6, 19 + j * 7 + ((i + 1) % 2) * 3, 1) for i in range(4)], ink)
    return c.outline().image()


def fishstall():
    c = Canvas(104, 92)
    for x in (8, 96):
        c.part([cap(x, 24, x, 92, 2.2)], DARKWOOD, shade=0)
    for k in range(6):
        c.part([poly((2 + k * 17, 26), (8 + k * 15, 6), (23 + k * 15, 6), (19 + k * 17, 26), (10 + k * 17, 32))], CREAM if k % 2 else "#3E7A9A", shade=1)
    c.part([box(4, 62, 100, 90)], WOOD, shade=3)
    c.part([box(2, 56, 102, 64)], "#C8D8DC", shade=1)
    for x, tone in ((16, "#8AA8B8"), (36, "#D88A6A"), (57, "#8AA8B8"), (78, "#B8C8D0")):
        c.part([ell(x, 54, 9, 3.6), poly((x + 8, 54), (x + 14, 50), (x + 14, 58))], tone, shade=1)
        c.dot(x - 5, 52, INK, 2, 2)
    for x in (28, 50, 72):
        c.flat([cap(x, 30, x, 36, .5)], INK)
        c.part([ell(x, 42, 3.4, 7)], "#8AA8B8", shade=1)
    return c.outline().image()


def sewing():
    """La máquina de Marga, con una bandera a medio salir."""
    c = Canvas(98, 78)
    for x in (10, 88):
        c.part([cap(x, 44, x, 78, 2)], DARKWOOD, shade=0)
    c.part([box(4, 38, 94, 46)], WOOD, shade=1)
    c.part([box(48, 30, 84, 38), box(74, 10, 84, 34), box(46, 8, 84, 17), box(48, 16, 54, 28)], "#2E3646", shade=2)
    c.part([ell(89, 14, 5, 8)], BRASS, shade=1)
    c.flat([cap(51, 28, 51, 36, .5)], "#D8E0E8")
    c.part([poly((6, 36), (52, 34), (50, 40), (30, 48), (28, 74), (10, 70), (4, 46))], "#8A3A6A", shade=3)
    c.flat([poly((17, 48), (24, 56), (17, 65), (11, 56))], "#F0D060")
    return c.outline().image()


def longtable(i):
    """Mesa de los doscientos: tablón, bancos y platos. 1: con un plato servido y nadie."""
    c = Canvas(150, 48)
    c.part([box(4, 14, 146, 22)], WOOD, shade=2)
    for x in (18, 75, 132):
        c.part([box(x - 3, 22, x + 3, 48)], DARKWOOD, shade=1)
    c.part([box(0, 34, 150, 38)], WOOD, shade=0)
    for k, x in enumerate((26, 52, 98, 124)):
        c.part([poly((x - 8, 9), (x + 8, 9), (x + 5, 14), (x - 5, 14))], CREAM, shade=0)
        if i and k == 2:
            c.flat([ell(x, 9, 7, 1.6)], "#D8843A")
    return c.outline().image()


def testtub():
    """La pileta de pruebas de Nilo: seca del lado donde se para él."""
    c = Canvas(170, 56)
    c.part([box(2, 8, 168, 56)], "#5A6E7C", shade=3)
    c.part([box(0, 4, 170, 12)], "#8AA0AC", shade=1)
    c.flat([box(8, 14, 162, 30)], "#3E8AA0")
    c.flat([box(8 + k * 20, 15 + k % 2, 20 + k * 20, 17 + k % 2) for k in range(8)], "#A8E0EC")
    c.rivets([(8 + k * 19, 46) for k in range(9)], "#5A6E7C")
    return c.outline().image()


def toyship():
    c = Canvas(48, 34)
    c.part([poly((2, 18), (46, 18), (38, 32), (10, 32))], RUST, shade=2)
    c.part([box(14, 10, 32, 18), box(20, 3, 26, 10)], CREAM, shade=1)
    c.flat([cap(4, 22, 44, 22, .8)], CREAM)
    return c.outline().image()


def hullroof(kind):
    """Un casco dado vuelta es un techo; derecho, un aljibe."""
    c = Canvas(190, 86)
    if kind:
        c.part([poly((6, 34), (184, 34), (166, 84), (28, 84))], HULL, shade=7)
        c.flat([poly((10, 34), (180, 34), (177, 42), (13, 42))], "#3E8AA0")
        c.flat([box(20 + k * 26, 37 + k % 2 * 2, 36 + k * 26, 39 + k % 2 * 2) for k in range(6)], "#A8E0EC")
        c.part([box(150, 52, 162, 58), cap(162, 55, 172, 60, 2)], BRASS, shade=1)
        c.rivets([(40 + k * 16, 72) for k in range(8)], HULL)
    else:
        c.part([poly((28, 6), (160, 6), (184, 50), (6, 50))], HULL, shade=7)
        c.rivets([(30 + k * 18, 40) for k in range(8)], HULL)
        for x in (22, 96, 168):
            c.part([box(x - 3, 50, x + 3, 86)], WOOD, shade=1)
        c.part([ell(60, 58, 6, 7), ell(132, 58, 6, 7)], "#FFB040", shade=2)
    return c.outline().image()


def tapcistern():
    """Cartel de «Aljibe»: el dibujo de una gota, clavado sobre algo que no es un aljibe."""
    c = Canvas(56, 46)
    c.part([box(3, 3, 53, 43)], CREAM, shade=2)
    c.part([poly((28, 9), (37, 24), (35, 32), (28, 35), (21, 32), (19, 24))], "#3E8AB0", shade=2)
    c.dot(24, 24, "#D8F4FF", 2, 5)
    c.rivets([(6, 6), (48, 6), (6, 38), (48, 38)], CREAM)
    return c.outline().image()


# --------------------------------------------- el Dique, las Naves, los Cascos

def cannontarp(bare):
    """El cañón del largo de una calle. Con la lona puesta, casi se le cree al cartel."""
    c = Canvas(300, 104)
    for x in (52, 142, 232):
        c.part([poly((x - 20, 104), (x - 9, 74), (x + 9, 74), (x + 20, 104))], DARKWOOD, shade=2)
    if bare:
        c.part([box(20, 34, 96, 78)], HULL, shade=6)
        c.part([box(94, 40, 270, 70)], HULL, shade=5)
        c.part([box(262, 34, 294, 76)], tint(HULL, .2), shade=4)
        c.flat([ell(292, 55, 4, 15)], INK)
        for x in (110, 150, 190, 230):
            c.crease([cap(x, 42, x, 69, .8)], HULL)
        c.rivets([(30 + k * 14, 42) for k in range(5)] + [(30 + k * 14, 70) for k in range(5)], HULL)
        return c.outline().image()
    c.part([poly((12, 90), (18, 34), (96, 26), (180, 34), (270, 32), (294, 40), (298, 88), (220, 80), (150, 88), (80, 78))], "#8A8468", shade=6)
    for x1, y1, x2, y2 in ((40, 36, 34, 80), (96, 30, 100, 74), (160, 36, 152, 82), (226, 36, 232, 78), (276, 38, 286, 82)):
        c.crease([cap(x1, y1, x2, y2, .8)], "#8A8468")
    for x in (70, 190, 255):
        c.part([cap(x, 28, x + 3, 86, 1.4)], CREAM, shade=0)
    return c.outline().image()


def curtain(i):
    """Cortina de soldador, y la sombra de quien trabaja detrás."""
    c = Canvas(96, 112)
    c.part([cap(2, 4, 94, 4, 2.4)], DARK, shade=1)
    for k in range(8):
        c.part([box(2 + k * 11.6, 6, 13 + k * 11.6, 106 + (k * 5) % 6)], "#5A6E8E" if k % 2 else "#4E607E", shade=1)
    glow = "#A8E8FF" if i else "#7AB0D0"
    c.flat([ell(58, 66, 22 + i * 5, 26 + i * 5)], tint("#5A6E8E", .3))
    c.flat([ell(60, 68, 11 + i * 4, 13 + i * 4)], glow)
    c.flat([ell(36, 48, 8, 9), poly((22, 106), (25, 66), (36, 56), (47, 66), (49, 106)), cap(43, 72, 58, 70, 4)], "#1E2434")
    c.flat([ell(61, 69, 3 + i * 2)], "#FFFFFF")
    return c.outline().image()


def rivetpile():
    c = Canvas(54, 24)
    for k, (x, y) in enumerate(((10, 18), (20, 19), (30, 18), (41, 19), (15, 12), (26, 11), (36, 12), (24, 5))):
        c.part([ell(x, y, 6, 4.6)], ("#8A94A4", RUST, "#A8A8B0")[k % 3], shade=1)
        c.dot(x - 2, y - 2, CREAM, 2, 1)
    return c.outline().image()


def extractor():
    """Extractor empotrado: marco cuadrado, rejilla y aspas en sombra. No se parece al molinete que mueve el chip de Viento."""
    c = Canvas(76, 76)
    c.part([poly((4, 4), (72, 4), (72, 72), (4, 72))], "#6A7284", shade=5)
    c.flat([ell(38, 38, 28)], "#1C1A2C")
    for k in range(3):
        a = k * 2 * pi / 3 + .5
        c.part([poly((38 + cos(a) * 5, 38 + sin(a) * 5), (38 + cos(a - .42) * 26, 38 + sin(a - .42) * 26), (38 + cos(a + .42) * 26, 38 + sin(a + .42) * 26))], "#3A3C52", shade=2)
    for y in range(16, 64, 9):
        c.flat([cap(12, y, 64, y, .8)], "#7E8698")
    for x, y in ((10, 10), (66, 10), (10, 66), (66, 66)):
        c.part([ell(x, y, 2.4)], "#A8B0C0", shade=1)
    return c.outline().image()


def recorder(on):
    """El grabador del camarote: siempre la misma bienvenida."""
    c = Canvas(56, 44)
    c.part([box(3, 10, 53, 44)], DARKWOOD, shade=3)
    for x in (17, 39):
        c.part([ell(x, 23, 9)], CREAM, shade=1)
        c.part([ell(x, 23, 3)], DARK, shade=0)
        for a in range(3):
            t = a * 2.1 + on * .8
            c.flat([cap(x + cos(t) * 4, 23 + sin(t) * 4, x + cos(t) * 7, 23 + sin(t) * 7, .8)], INK)
    c.part([box(10, 35, 46, 41)], BRASS, shade=1)
    c.dot(47, 13, "#F0603A" if on else "#4A3A3A", 3, 3)
    c.part([poly((22, 10), (16, 0), (40, 0), (34, 10))], BRASS, shade=1)
    return c.outline().image()


def captainbed():
    c = Canvas(110, 60)
    c.part([box(4, 12, 10, 60), box(100, 22, 106, 60)], DARKWOOD, shade=1)
    c.part([box(6, 38, 104, 48)], DARKWOOD, shade=1)
    c.part([box(10, 28, 102, 39)], CREAM, shade=2)
    c.part([box(40, 26, 102, 41)], NAVY, shade=3)
    c.flat([box(40, 30, 102, 32)], BRASS)
    c.part([ell(24, 27, 12, 5)], "#FFFFFF", shade=1)
    return c.outline().image()


def shipphoto():
    """El retrato del hermano de Harrow: dos morsas chicas junto a un pozo."""
    c = Canvas(46, 38)
    c.part([box(2, 2, 44, 36)], BRASS, shade=2)
    c.part([box(6, 6, 40, 32)], "#E8DCC0", shade=0)
    c.flat([box(6, 25, 40, 32)], "#C8B08A")
    c.flat([ell(16, 17, 4), ell(16, 24, 5, 5), ell(30, 19, 3.4), ell(30, 25, 4, 4)], "#8A6454")
    c.flat([box(21, 23, 26, 29)], "#7A7A80")
    return c.outline().image()


# --------------------------------------------------------- la Capitana

def maingun():
    """El cañón mayor, visto desde la cubierta."""
    c = Canvas(260, 96)
    c.part([box(94, 30, 244, 56)], HULL, shade=5)
    c.part([box(232, 24, 258, 62)], tint(HULL, .2), shade=4)
    c.flat([ell(256, 43, 3, 13)], INK)
    c.part([ell(64, 60, 60, 40)], tint(HULL, .08), shade=9)
    c.part([box(14, 82, 116, 96)], DARK, shade=2)
    c.rivets([(30, 40), (52, 30), (78, 30), (100, 44), (24, 60), (108, 64)], HULL)
    for x in (126, 164, 202):
        c.crease([cap(x, 32, x, 55, .8)], HULL)
    return c.outline().image()


def cargo(kind):
    if kind == 0:
        c = Canvas(40, 40)
        c.part([box(2, 2, 38, 38)], WOOD, shade=3)
        c.flat([cap(4, 4, 36, 36, 1.2), cap(36, 4, 4, 36, 1.2)], DARKWOOD)
        c.part([box(2, 2, 38, 7), box(2, 33, 38, 38)], tint(WOOD, .1), shade=0)
        return c.outline().image()
    c = Canvas(34, 40)
    c.part([box(4, 3, 30, 38)], "#5A7A5E", shade=4)
    c.flat([box(4, 12, 30, 14), box(4, 27, 30, 29)], INK)
    c.part([ell(17, 4, 13, 3)], "#7A9A7E", shade=0)
    return c.outline().image()


def brassband():
    """Los instrumentos de la banda, apoyados: quedaron a mitad de una canción."""
    c = Canvas(98, 58)
    c.part([ell(24, 38, 20, 19)], "#C8443A", shade=3)
    c.part([ell(24, 38, 14, 14)], CREAM, shade=1)
    c.part([cap(54, 52, 54, 22, 3), cap(54, 22, 70, 16, 3)], BRASS, shade=1)
    c.part([poly((66, 20), (76, 2), (92, 10), (78, 26))], BRASS, shade=2)
    c.part([cap(62, 54, 94, 54, 2.4)], BRASS, shade=1)
    c.part([ell(94, 50, 4, 7)], BRASS, shade=1)
    return c.outline().image()


# ---------------------------------------------------- la sala sin ventanas

def asktable():
    """Una mesa, una lámpara y nada más que mirar."""
    c = Canvas(120, 92)
    c.part([box(8, 54, 112, 62)], "#5A5464", shade=2)
    for x in (18, 102):
        c.part([box(x - 3, 62, x + 3, 92)], "#3E3A48", shade=1)
    c.part([cap(60, 0, 60, 12, 1.2)], INK, shade=0)
    c.part([poly((46, 24), (54, 11), (66, 11), (74, 24))], "#3E5A4E", shade=2)
    c.flat([ell(60, 25, 11, 3)], "#FFF6C8")
    c.part([poly((40, 52), (62, 50), (64, 55), (42, 56))], CREAM, shade=0)
    return c.outline().image()


def irondoor(i):
    """Una puerta de hierro. 1: hay luz del otro lado."""
    c = Canvas(56, 88)
    c.part([box(0, 0, 56, 88)], "#2A2634", shade=1)
    c.part([box(5, 5, 51, 84)], "#5A5A68", shade=4)
    c.part([box(16, 18, 40, 28)], INK, shade=0)
    c.flat([box(17 + k * 6, 18, 18.4 + k * 6, 28) for k in range(4)], "#8A8A98")
    c.part([ell(43, 50, 3)], BRASS, shade=0)
    c.rivets([(9, 9), (45, 9), (9, 78), (45, 78)], "#5A5A68")
    c.flat([box(5, 84, 51, 88)], "#FFE8A0" if i else "#0E0A14")
    return c.image()


def fulltray():
    return art(44, 18, ([box(1, 12, 43, 17)], "#8A8A98", 1), ([poly((8, 5), (24, 5), (21, 12), (11, 12))], CREAM, 1), ([ell(16, 5, 7, 1.6)], "#B8843A", 0), ([ell(33, 9, 6, 4)], "#C89858", 1))


def items():
    out = {}
    out["sprint"] = art(28, 28, ([poly((3, 8), (17, 8), (25, 14), (17, 20), (3, 20), (9, 14))], RUST, 2), ([cap(1, 11, 7, 11, .8), cap(0, 17, 6, 17, .8)], SPARK, 0), ([poly((13, 10), (21, 14), (13, 18))], STRIPE, 0))
    out["rail"] = art(16, 16, ([box(1, 4, 15, 6), box(1, 9, 15, 11)], HULL, 1), ([box(3, 6, 16, 9)], "#FFD86A", 0), ([poly((2, 11), (7, 11), (6, 15), (2, 15))], DARKWOOD, 0), ([box(1, 4, 4, 11)], RUST, 1))
    out["bottle"] = art(26, 22, ([poly((2, 10), (6, 5), (17, 5), (20, 8), (20, 14), (17, 18), (6, 18))], "#6AB8A0", 3), ([box(19, 9, 24, 13)], WOOD, 0), ([poly((7, 8), (14, 7), (15, 14), (8, 15))], CREAM, 0))
    out["drawing"] = art(26, 24, ([poly((2, 3), (23, 1), (25, 20), (4, 23))], CREAM, 1), ([ell(10, 9, 3.4)], "#F0B03A", 0), ([poly((8, 17), (21, 16), (18, 20), (11, 20))], RUST, 0), ([cap(14, 16, 14, 9, .6)], DARKWOOD, 0))
    out["notebook"] = art(24, 26, ([box(3, 2, 21, 24)], "#6E7086", 2), ([box(6, 5, 18, 21)], CREAM, 0), ([cap(8, 9, 15, 9, .5), cap(8, 12, 16, 12, .5), cap(8, 15, 14, 15, .5)], "#4A4A5A", 0))
    out["flagcore"] = art(26, 26, ([cap(5, 2, 5, 25, 1.4)], DARKWOOD, 0), ([poly((6, 3), (24, 6), (20, 12), (24, 18), (6, 17))], "#3A7A9A", 2))
    return out


def ballast():
    c = Canvas(16, 16)   # Icono de Lastre: un remache con peso.
    c.part([ell(8, 5, 5, 3.4)], "#A8B4C4", shade=1)
    c.part([box(5.4, 5, 10.6, 14)], "#7E8CA0", shade=1)
    c.flat([poly((8, 15.6), (4, 11), (12, 11))], "#E8784A")
    return c.outline().image()


def scenery() -> dict:
    out = {"cranehead": cranehead(), "bulkhead": bulkhead(), "blastdoor": blastdoor(), "loose": loose(), "hullstrut": strut(), "shiprib": rib(), "bigship": lyingship(), "anchor": anchor(), "smallbunks": bunks(), "vests": vests(), "bleachers": bleachers(), "fishstall": fishstall(), "sewing": sewing(), "testtub": testtub(),
           "toyship": toyship(), "dropsign": tapcistern(), "rivetpile": rivetpile(), "extractor": extractor(), "captainbed": captainbed(), "brotherphoto": shipphoto(), "maingun": maingun(), "deckgun": maingun().crop((0, 0, 260, 69)), "brassband": brassband(), "asktable": asktable(), "fulltray": fulltray()}
    for w, h, color in ((3, 2, RUST), (3, 3, "#5E7E8A"), (4, 2, "#8A6A8A"), (5, 2, "#5E7E8A"), (6, 2, RUST), (6, 4, HULL), (2, 5, "#5E7E8A"), (8, 1, HULL), (3, 1, HULL), (6, 1, HULL), (4, 1, HULL), (2, 4, RUST), (4, 4, "#8A6A8A")):
        out[f"container/{w}x{h}"] = container(w, h, color)
    for i in range(2):
        out |= {f"cranelever/{i}": cranelever(i), f"countdown/{i}": countdown(i), f"longtable/{i}": longtable(i), f"hullroof/{i}": hullroof(i), f"cannontarp/{i}": cannontarp(i), f"weldcurtain/{i}": curtain(i), f"recorder/{i}": recorder(i), f"cargo/{i}": cargo(i), f"irondoor/{i}": irondoor(i)}
    for i in range(3):
        out[f"turret/{i}"] = turret(i)
    for i in range(4):
        out[f"cityflag/{i}"] = cityflag(i)
    return {f"prop/{k}": v for k, v in out.items()} | {f"item/{k}/0": v for k, v in items().items()} | {"ail/ballast/0": ballast()}


def hull_frames() -> dict:
    return {**hull_critters(), **hull_bosses(), **scenery(), **hull_gifts()}


if __name__ == "__main__":
    from hull import show
    show(dict(sorted(scenery().items(), key=lambda kv: -kv[1].height)), "/tmp/hull.png", (1300, 1100), "#8A9AA8")
