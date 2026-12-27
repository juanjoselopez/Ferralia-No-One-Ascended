"""Capítulo 11: lo que quedó en la escuela, la calle, el refugio, la plaza, la estación, el Reparto, el Silo y el Archivo."""
from math import cos, pi, sin

from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import box
from sunken import BRASS, COPPER, CORAL, GLASS, HOT, INK, LEAD, LIT, RUBBER, STEEL
from voltage import tint

WHITE, PAPER, WOOD, TEAL, RED = "#D8E4E4", "#EFE8D4", "#A07850", "#3E8C92", "#C0504A"
MOSS, STONE, NIGHT, BLUE, YELLOW = "#4E7A62", "#7A8A90", "#22303E", "#4E7AA8", "#E0B450"
KIDS = (RED, YELLOW, BLUE, "#6AA068", "#9A6AA8", "#E08A54")


def draw(w, h, paint):
    c = Canvas(w, h)
    paint(c)
    return c.outline().image()


# ------------------------------------------------------------- la escuela

def hooks(c):
    c.part([box(0, 6, 120, 12)], WOOD, shade=1)
    for k in range(8):
        x = 9 + k * 14.6
        c.part([cap(x, 12, x, 17, 1.2), cap(x, 17, x + 3, 16, 1.1)], BRASS, shade=0)
        c.flat([box(x - 4, 0, x + 4, 5)], KIDS[k % 6])
        if k in (1, 2, 5, 7):   # Mochilas que nadie vino a buscar.
            c.part([poly((x - 6, 19), (x + 6, 19), (x + 7, 33), (x - 7, 33))], KIDS[(k + 2) % 6], shade=3)
            c.part([box(x - 4, 26, x + 4, 32)], tint(KIDS[(k + 2) % 6], -.14), shade=1)
        if k == 4:
            c.part([poly((x - 4, 16), (x + 4, 16), (x + 6, 34), (x - 6, 34))], "#C8B088", shade=2)


def tinybench(c):
    c.part([cap(5, 10, 3, 19, 1.6), cap(39, 10, 41, 19, 1.6)], STEEL, shade=0)
    c.part([box(0, 5, 44, 11)], YELLOW, shade=2)


def filesign(c):
    """Dos chicos tomados de la mano. Nadie corre."""
    c.part([box(0, 0, 44, 30)], TEAL, shade=2)
    for x in (13, 28):
        c.flat([ell(x, 8, 3), cap(x, 12, x, 18, 2.2), cap(x, 18, x - 3, 25, 1.2), cap(x, 18, x + 3, 25, 1.2)], PAPER)
    c.flat([cap(15, 14, 26, 14, 1)], PAPER)


def rucksack(k):
    def paint(c):
        col = (RED, BLUE)[k]
        c.part([cap(4, 10, 2, 20, 1.4), cap(20, 10, 22, 20, 1.4)], tint(col, -.3), shade=0)
        c.part([poly((4, 7), (8, 3), (16, 3), (20, 7), (21, 24), (3, 24))], col, shade=4)
        c.part([poly((4, 7), (20, 7), (19, 14), (5, 14))], tint(col, .16), shade=1)
        c.part([box(6, 16, 18, 23)], tint(col, -.16), shade=1)
        c.part([cap(10, 2, 14, 2, 1.1)], RUBBER, shade=0)
        c.flat([box(11, 12, 13, 16)], BRASS)
    return paint


def drawings(k):
    def paint(c):
        for i in range(3):
            x, y = 2 + i * 20, 2 + (i * 5 + k * 3) % 6
            c.part([box(x, y, x + 17, y + 21)], PAPER, shade=1, light=0)
            if (i + k) % 3 == 0:
                c.flat([poly((x + 3, y + 12), (x + 8.5, y + 6), (x + 14, y + 12)), box(x + 5, y + 12, x + 12, y + 18)], KIDS[i])
                c.flat([ell(x + 14, y + 4, 2)], YELLOW)
            elif (i + k) % 3 == 1:   # Un dron con cara contenta.
                c.flat([ell(x + 8, y + 11, 5)], TEAL)
                c.flat([ell(x + 8, y + 10, 2)], HOT)
                c.flat([cap(x + 2, y + 6, x + 6, y + 8, .6), cap(x + 14, y + 6, x + 10, y + 8, .6)], INK)
            else:
                for n in range(3):
                    c.flat([ell(x + 4 + n * 4.4, y + 9, 1.4), cap(x + 4 + n * 4.4, y + 11, x + 4 + n * 4.4, y + 17, 1)], KIDS[(n + i) % 6])
    return paint


def cradlewall(c):
    """Treinta cunas en la pared: tres filas de diez. La del medio, abajo, está vacía."""
    c.part([box(0, 0, 212, 92)], "#5E7A84", shade=4)
    c.part([box(0, 0, 212, 5)], STEEL, shade=1)
    for r in range(3):
        for k in range(10):
            x, y = 12 + k * 20.8, 19 + r * 28
            c.part([ell(x, y, 8.6, 8)], NIGHT, shade=0)
            c.part([poly((x - 9, y + 2), (x + 9, y + 2), (x + 6, y + 9), (x - 6, y + 9))], STEEL, shade=1)
            c.flat([box(x - 4, y + 11, x + 4, y + 13)], PAPER)
            if r == 2 and k == 4:
                continue
            c.part([ell(x, y - .5, 6.2, 5.6)], WHITE, shade=2)
            c.part([ell(x + 1, y - .5, 3)], INK, shade=0)
            c.flat([cap(x - 1, y - .5, x + 3, y - .5, .6)], "#5E8A90")
            c.flat([cap(x - 4, y - 6, x - 5, y - 9, .7)], STEEL)


def blackboard(c):
    c.part([box(0, 0, 96, 46)], WOOD, shade=2)
    c.part([box(4, 4, 92, 40)], "#2E4A44", shade=2, light=0)
    chalk = "#D8E8D8"
    for y, w in ((11, 50), (18, 38), (25, 58)):
        c.flat([cap(10, y, 10 + w, y, .6)], chalk)
    c.flat([ell(77, 15, 6), ell(77, 15, 4.4)], chalk)
    c.flat([ell(77, 15, 5)], "#2E4A44")
    c.flat([cap(70, 32, 84, 32, .7), cap(77, 22, 77, 31, .7)], chalk)
    c.part([box(8, 40, 88, 43)], WOOD, shade=0)
    c.flat([cap(22, 39, 28, 39, 1)], HOT)


def slide(c):
    c.part([cap(12, 10, 12, 62, 2), cap(24, 10, 24, 62, 2)], STEEL, shade=1)
    for y in range(18, 60, 9):
        c.part([cap(12, y, 24, y, 1.4)], STEEL, shade=0)
    c.part([poly((22, 10), (30, 8), (84, 54), (98, 57), (98, 62), (80, 61))], RED, shade=3)
    c.part([box(8, 6, 32, 11)], YELLOW, shade=1)


def hopscotch(c):
    for k in range(6):
        c.flat([poly((4 + k * 14, 8), (15 + k * 14, 8), (13 + k * 14, 1), (3 + k * 14, 1))], (WHITE, YELLOW, WHITE, CORAL, WHITE, YELLOW)[k])


def swingset(c):
    for x, d in ((10, -7), (10, 7), (86, -7), (86, 7)):
        c.part([cap(x, 6, x + d, 74, 2)], TEAL, shade=1)
    c.part([cap(8, 6, 88, 6, 2.4)], TEAL, shade=1)
    for x, d in ((34, 0), (62, 6)):
        c.flat([cap(x - 5, 8, x - 5 + d, 52, .6), cap(x + 5, 8, x + 5 + d, 52, .6)], STEEL)
        c.part([box(x - 8 + d, 52, x + 8 + d, 56)], RED, shade=0)


def swingframe(c):
    """El mismo marco, sin asientos: los pone la escena, y se mueven."""
    for x, d in ((10, -7), (10, 7), (86, -7), (86, 7)):
        c.part([cap(x, 6, x + d, 74, 2)], TEAL, shade=1)
    c.part([cap(8, 6, 88, 6, 2.4)], TEAL, shade=1)


def seesaw(c):
    c.part([poly((38, 14), (44, 14), (52, 26), (30, 26))], BLUE, shade=1)
    c.part([poly((2, 20), (80, 4), (81, 8), (3, 24))], YELLOW, shade=1)
    for x, y in ((14, 17), (68, 6)):
        c.part([cap(x, y, x, y - 7, 1.2), cap(x - 3, y - 7, x + 3, y - 7, 1.2)], RED, shade=0)


def exitsign(c):
    """Una figura que sale por una puerta. La luz de atrás todavía parpadea."""
    c.part([box(0, 0, 56, 24)], "#3E9A6A", shade=2)
    c.flat([box(37, 4, 48, 21)], PAPER)
    c.flat([ell(28, 6, 2.4), cap(27, 10, 24, 15, 2), cap(24, 15, 29, 18, 1.2), cap(24, 15, 18, 19, 1.2), cap(27, 10, 32, 12, 1), cap(26, 10, 20, 10, 1)], PAPER)
    c.flat([poly((5, 12), (11, 7), (11, 17))], PAPER)


def suitrack(c):
    """Dos ganchos. En uno, un traje que alcanza para una persona. El otro tiene un nombre."""
    c.part([box(0, 4, 74, 9)], STEEL, shade=1)
    c.part([box(4, 14, 34, 19)], PAPER, shade=0)
    c.part([box(42, 14, 70, 19)], PAPER, shade=0)
    c.flat([cap(46, 16.5, 65, 16.5, .8)], INK)
    c.flat([cap(8, 16.5, 20, 16.5, .8)], "#A89A88")
    for x in (19, 56):
        c.part([cap(x, 9, x, 13, 1.2), cap(x, 21, x, 25, 1.4)], BRASS, shade=0)


# --------------------------------------------------------------- la calle

def car(k):
    def paint(c):
        col = (RED, "#7A9AA0")[k]
        c.part([poly((22, 22), (32, 6), (70, 6), (84, 22))], tint(col, -.1), shade=3)
        c.flat([poly((28, 21), (35, 9), (49, 9), (49, 21)), poly((53, 21), (53, 9), (68, 9), (77, 21))], NIGHT)
        c.flat([poly((37, 11), (43, 11), (36, 20), (32, 20))], "#4E7A88")
        c.part([poly((4, 24), (16, 20), (92, 20), (106, 26), (108, 38), (3, 38))], col, shade=5)
        c.crease([cap(51, 22, 51, 36, .7)], col)
        for x in (24, 86):
            c.part([ell(x, 38, 9.4)], RUBBER, shade=2)
            c.part([ell(x, 38, 4)], STEEL, shade=1)
        c.flat([ell(104, 29, 2.4, 3)], PAPER)
        for x, y, r in ((30, 6, 4), (14, 21, 5), (66, 6, 3)):   # El mar le puso musgo.
            c.part([ell(x, y, r * 2, r * .7)], MOSS, shade=1)
    return paint


def trafficlight(c):
    c.part([cap(12, 36, 12, 98, 2.4)], STEEL, shade=1)
    c.part([box(3, 0, 21, 38)], NIGHT, shade=2)
    for k, col in enumerate((RED, "#6A5A30", "#2E5A44")):
        c.part([ell(12, 7 + k * 12, 4.6)], col, shade=1)
    c.part([box(6, 94, 18, 98)], LEAD, shade=0)


def shopfront(k):
    def paint(c):
        wall, sign = (("#6A6A84", RED), ("#7A6A5E", TEAL), ("#5E7A74", YELLOW))[k]
        c.part([box(0, 0, 112, 84)], wall, shade=3)
        c.part([box(4, 4, 108, 19)], sign, shade=2)
        for n in range(6 + k):
            c.flat([box(12 + n * 12, 8, 19 + n * 12, 15)] if (n + k) % 3 else [ell(15 + n * 12, 11.5, 3.6)], PAPER)
        for n in range(8):
            c.part([poly((4 + n * 13, 20), (17 + n * 13, 20), (17 + n * 13, 29), (10.5 + n * 13, 32), (4 + n * 13, 29))], sign if n % 2 else PAPER, shade=0)
        c.part([box(8, 36, 66, 74)], NIGHT, shade=1)
        c.flat([poly((14, 38), (28, 38), (14, 58))], "#36586A")
        c.part([box(76, 36, 102, 84)], tint(wall, -.24), shade=2)
        c.part([box(80, 40, 98, 62)], NIGHT, shade=0)
        c.dot(80, 66, BRASS, 3, 3)
        if k == 0:
            for n in range(4):
                c.part([ell(18 + n * 13, 69, 4.6, 4)], (COPPER, YELLOW, WOOD, CORAL)[n], shade=1)
        elif k == 1:
            for n in range(3):
                c.part([box(14 + n * 17, 54, 24 + n * 17, 73)], KIDS[n + 1], shade=1)
        else:
            c.part([ell(38, 58, 12)], PAPER, shade=1)
            c.flat([cap(38, 58, 38, 50, .9), cap(38, 58, 44, 60, .9)], INK)
    return paint


def bench(c):
    for x in (8, 48):
        c.part([cap(x, 16, x, 27, 2)], LEAD, shade=0)
    c.part([box(0, 2, 56, 6), box(0, 8, 56, 12)], WOOD, shade=1)
    c.part([box(0, 15, 56, 20)], WOOD, shade=1)


def kelp(c):
    for k, (x, h) in enumerate(((6, 40), (14, 62), (22, 50))):
        pts = [(x + sin(n * .9 + k) * 3, 64 - h * n / 8) for n in range(9)]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            c.part([cap(x1, y1, x2, y2, 1.7)], MOSS, shade=0, line=0)
        for n in range(1, 8, 2):
            px, py = pts[n]
            d = (-1) ** (n // 2 + k)
            c.part([poly((px, py + 2), (px + d * 8, py - 4), (px + d, py - 5))], tint(MOSS, -.06), shade=0)


def mannequin(c):
    c.part([cap(12, 40, 12, 52, 1.4), cap(5, 53, 19, 53, 1.6)], STEEL, shade=0)
    c.part([poly((4, 14), (20, 14), (18, 27), (22, 41), (2, 41), (6, 27))], "#D8B0A0", shade=3)
    c.part([poly((3, 14), (21, 14), (19, 30), (5, 30))], BLUE, shade=2)
    c.part([ell(12, 6, 4.6, 5.4)], "#D8B0A0", shade=2)


def salesign(c):
    c.flat([cap(8, 0, 10, 6, .6), cap(62, 0, 60, 6, .6)], STEEL)
    c.part([poly((2, 6), (68, 5), (68, 23), (2, 24))], RED, shade=2)
    for k in range(5):
        c.flat([box(8 + k * 12, 10, 16 + k * 12, 19)] if k % 2 else [ell(12 + k * 12, 14.5, 4)], PAPER)


def railing(c):
    c.part([cap(0, 5, 62, 5, 2), cap(0, 16, 62, 16, 1.2)], STEEL, shade=1)
    for x in (4, 24, 44):
        c.part([cap(x, 5, x, 27, 1.8)], STEEL, shade=0)
    c.part([ell(4, 3, 3)], BRASS, shade=0)


def bus(c):
    """Quedó a medio camino, con las puertas abiertas: alguien las abrió a tiempo."""
    c.part([poly((4, 10), (14, 3), (158, 3), (168, 14), (170, 56), (3, 56))], YELLOW, shade=6)
    c.part([box(3, 34, 170, 39)], tint(YELLOW, -.3), shade=0)
    for k in range(6):
        c.part([box(10 + k * 21, 12, 27 + k * 21, 29)], NIGHT, shade=1)
        c.flat([poly((12 + k * 21, 14), (18 + k * 21, 14), (12 + k * 21, 24))], "#3E6A7C")
    c.part([box(140, 12, 162, 55)], INK, shade=0)
    c.part([box(136, 12, 141, 55), box(161, 12, 166, 55)], STEEL, shade=1)
    for x in (32, 118):
        c.part([ell(x, 56, 11)], RUBBER, shade=2)
        c.part([ell(x, 56, 5)], STEEL, shade=1)
    c.part([ell(60, 3, 26, 3), ell(110, 3, 16, 2.4)], MOSS, shade=1)


def train(c):
    c.part([poly((6, 8), (18, 2), (222, 2), (236, 10), (240, 60), (2, 60))], "#7E98A4", shade=6)
    c.part([box(2, 40, 240, 47)], RED, shade=1)
    for k in range(7):
        x = 14 + k * 31
        if k in (2, 5):
            c.part([box(x, 10, x + 22, 60)], INK, shade=0)
            c.part([box(x - 3, 10, x + 3, 60), box(x + 19, 10, x + 25, 60)], STEEL, shade=1)
            continue
        c.part([box(x, 12, x + 24, 32)], NIGHT, shade=1)
        c.flat([poly((x + 3, 14), (x + 11, 14), (x + 3, 27))], "#3E6A7C")
    for x in (30, 62, 180, 212):
        c.part([ell(x, 62, 8)], LEAD, shade=2)
    c.part([box(0, 66, 244, 70)], LEAD, shade=0)


def metrosign(c):
    for x in (10, 90):
        c.part([cap(x, 20, x, 112, 2)], STEEL, shade=1)
        c.part([box(x - 6, 108, x + 6, 112)], LEAD, shade=0)
    c.part([box(0, 4, 100, 24)], BLUE, shade=2)
    c.part([ell(13, 14, 8.4)], PAPER, shade=0)
    c.flat([cap(9, 18, 9, 10, 1.2), cap(9, 10, 13, 15, 1.2), cap(13, 15, 17, 10, 1.2), cap(17, 10, 17, 18, 1.2)], BLUE)
    for x, w in ((28, 26), (60, 12), (78, 14)):
        c.flat([cap(x, 11, x + w, 11, 1.3), cap(x, 18, x + w * .7, 18, .8)], PAPER)


def clockstopped(c):
    c.part([cap(18, 30, 18, 124, 2.6)], STEEL, shade=1)
    c.part([box(8, 118, 28, 124)], LEAD, shade=1)
    c.part([ell(18, 18, 17)], STEEL, shade=3)
    c.part([ell(18, 18, 13.6)], PAPER, shade=1)
    for k in range(12):
        a = k * pi / 6
        c.flat([ell(18 + cos(a) * 11, 18 + sin(a) * 11, .9)], INK)
    c.flat([cap(18, 18, 9.6, 17, 1.1), cap(18, 18, 25, 12, .8)], INK)   # Las nueve y diez.


def desk(c):
    c.part([box(0, 14, 58, 19)], WOOD, shade=1)
    c.part([box(4, 19, 20, 34)], tint(WOOD, -.12), shade=2)
    c.part([cap(52, 19, 52, 33, 1.6)], STEEL, shade=0)
    c.flat([cap(9, 24, 15, 24, .8), cap(9, 29, 15, 29, .8)], BRASS)
    c.part([box(28, 0, 46, 11)], "#5E6A74", shade=2)
    c.flat([box(30, 2, 44, 9)], NIGHT)
    c.part([box(8, 10, 20, 14)], PAPER, shade=0)


def watercooler(c):
    c.part([box(4, 22, 22, 48)], WHITE, shade=3)
    c.part([ell(13, 12, 9, 11)], GLASS, shade=4)
    c.part([box(8, 27, 18, 34)], NIGHT, shade=0)
    c.flat([box(9, 28, 11, 31)], BLUE)


def house(k):
    def paint(c):
        wall, door = (("#8A7A6E", TEAL), ("#6E7E8E", RED), ("#7A8A74", BLUE))[k]
        c.part([box(6, 34, 104, 100)], wall, shade=4)
        c.part([poly((0, 36), (55, 2), (110, 36))] if k != 1 else [poly((2, 36), (10, 14), (100, 14), (108, 36))], tint(door, -.24), shade=3)
        c.part([box(46, 60, 68, 100)], door, shade=2)
        c.dot(62, 80, BRASS, 3, 3)
        for x in (14, 78):
            c.part([box(x, 48, x + 20, 70)], WHITE, shade=0)
            c.part([box(x + 2, 50, x + 18, 68)], NIGHT, shade=0)
            c.flat([cap(x + 10, 50, x + 10, 68, .8), cap(x + 2, 59, x + 18, 59, .8)], WHITE)
            c.part([box(x - 1, 71, x + 21, 75)], WOOD, shade=0)
        c.part([box(52, 48, 62, 56)], PAPER, shade=0)
        c.flat([cap(55, 52, 59, 52, .8)], INK)
        if k == 2:
            c.part([ell(38, 92, 5), cap(38, 86, 38, 78, .8)], CORAL, shade=1)
        c.part([ell(24, 36, 14, 3), ell(84, 35, 10, 2.4)], MOSS, shade=1)
    return paint


# --------------------------------------------------------------- el refugio

def queueline(c):
    """La fila, pintada en el piso: huellas y flechas."""
    for k in range(6):
        x = 5 + k * 18
        c.flat([ell(x, 4, 3.4, 1.6), ell(x + 7, 2, 3.4, 1.4)], YELLOW)
        if k % 2:
            c.flat([poly((x + 10, .6), (x + 16, 3), (x + 10, 5.4))], WHITE)


def postrope(c):
    for x in (5, 47):
        c.part([cap(x, 6, x, 28, 1.6)], BRASS, shade=0)
        c.part([ell(x, 4, 3), ell(x, 29, 5, 2.4)], BRASS, shade=0)
    pts = [(5 + k * 5.25, 8 + sin(k / 8 * pi) * 8) for k in range(9)]
    for a, b in zip(pts, pts[1:]):
        c.part([cap(*a, *b, 1.7)], RED, shade=0, line=0)


def ticketbox(c):
    c.part([box(8, 22, 24, 50)], STEEL, shade=2)
    c.part([box(2, 0, 30, 24)], RED, shade=3)
    c.part([box(6, 4, 26, 13)], INK, shade=0)
    c.flat([cap(10, 6, 10, 11, .9), cap(15, 6, 18, 6, .8), cap(15, 11, 18, 11, .8), cap(22, 6, 22, 11, .9)], CORAL)
    c.flat([box(12, 17, 20, 30)], PAPER)


def stretcher(c):
    for x in (10, 58):
        c.part([cap(x - 6, 26, x + 6, 14, 1.4), cap(x + 6, 26, x - 6, 14, 1.4)], STEEL, shade=0)
        c.part([ell(x - 6, 28, 2.4), ell(x + 6, 28, 2.4)], RUBBER, shade=0)
    c.part([box(0, 8, 68, 15)], WHITE, shade=2)
    c.part([box(20, 6, 68, 12)], TEAL, shade=2)
    c.part([ell(9, 6, 8, 4)], PAPER, shade=1)


def medcabinet(c):
    c.part([box(0, 0, 40, 56)], WHITE, shade=4)
    c.part([box(4, 4, 36, 30)], NIGHT, shade=1)
    for r in range(2):
        for k in range(4):
            c.part([box(7 + k * 7, 8 + r * 12, 11 + k * 7, 15 + r * 12)], KIDS[(k + r * 2) % 6], shade=0)
        c.flat([cap(5, 16 + r * 12, 35, 16 + r * 12, .7)], STEEL)
    c.flat([cap(20, 36, 20, 50, 2.2), cap(13, 43, 27, 43, 2.2)], RED)


def bunk(k):
    def paint(c):
        n = (3, 2)[k]
        h = 22 * n + 8
        top = 0
        for x in (3, 67):
            c.part([cap(x, top + 2, x, h, 2)], STEEL, shade=1)
        for r in range(n):
            y = top + 12 + r * 22
            c.part([box(2, y, 68, y + 5)], STEEL, shade=1)
            c.part([box(5, y - 5, 66, y)], (TEAL, "#8A7A5E", BLUE)[(r + k) % 3], shade=2)
            c.part([ell(12, y - 6, 7, 3)], PAPER, shade=1)
            c.part([box(28, y + 1, 42, y + 5)], PAPER, shade=0)
            c.flat([cap(31, y + 3, 39, y + 3, .7)], INK)
    return paint


def truemural(c):
    """El mismo dibujo del Basural, a medio terminar. Aquí sí se ve qué es la luz."""
    c.part([box(0, 0, 200, 104)], "#C8BCA0", shade=2)
    c.flat([poly((0, 104), (0, 78), (40, 70), (92, 74), (200, 66), (200, 104))], "#8AA08A")
    lamp = [box(88, 8, 112, 13), poly((90, 13), (110, 13), (116, 24), (84, 24))]
    c.flat([ell(100, 28, 40, 22)], "#F4E4A8")
    c.flat([ell(100, 27, 24, 12)], "#FFF4D0")
    c.part([cap(100, 0, 100, 8, 1)], INK, shade=0)
    c.part(lamp, TEAL, shade=2)
    c.flat([ell(100, 26, 8, 3.4)], HOT)
    done = 6
    for k in range(10):   # Gente de la mano, subiendo una escalera que no termina.
        x, y = 22 + k * 11, 82 - k * 5
        if k >= done:   # El resto, solo a lápiz.
            c.crease([cap(x, y - 8, x, y, .5), ell(x, y - 11, 1.8)], "#C8BCA0")
            continue
        col = (RED, BLUE, "#6A5A8A", TEAL, "#A8703E", "#4E6A54")[k]
        s = .7 if k in (2, 3) else 1
        c.flat([ell(x, y - 13 * s, 3 * s), cap(x, y - 9 * s, x, y - 1, 2.6 * s), cap(x, y - 1, x - 2, y + 5, 1.1), cap(x, y - 1, x + 2, y + 5, 1.1), cap(x + 1, y - 8 * s, x + 7, y - 11, .9)], col)
    for k in range(9):
        c.flat([cap(17 + k * 11, 89 - k * 5, 27 + k * 11, 89 - k * 5, .8)], "#7A6A5A")
    c.flat([box(150, 80, 172, 88)], "#B8AC90")   # Firmado con dos manos, una grande y otra chica.
    c.flat([ell(180, 84, 4, 5), ell(189, 87, 2.6, 3.2)], RED)


def paintcan(c):
    c.part([box(4, 8, 20, 24)], STEEL, shade=2)
    c.part([ell(12, 8, 8, 2.6)], RED, shade=0)
    c.part([cap(17, 8, 26, 1, 1.2), cap(26, 1, 28, -1, 2)], WOOD, shade=0)
    c.flat([cap(7, 10, 7, 16, 1.2)], RED)


def stepladder(c):
    for x1, x2 in ((8, 2), (22, 28)):
        c.part([cap(x1, 2, x2, 62, 1.8)], WOOD, shade=0)
    for k in range(5):
        q = (k + 1) / 6
        c.part([cap(8 - 6 * q, 2 + 60 * q, 22 + 6 * q, 2 + 60 * q, 1.4)], WOOD, shade=0)
    c.part([box(5, 0, 25, 4)], WOOD, shade=1)


# ------------------------------------------------- la plaza y la estación

def statue(c):
    c.part([box(4, 52, 40, 72)], STONE, shade=4)
    c.part([box(0, 68, 44, 74)], STONE, shade=1)
    c.part([poly((14, 24), (30, 24), (34, 52), (10, 52))], STONE, shade=4)
    c.part([ell(22, 15, 7)], STONE, shade=3)
    c.part([cap(28, 28, 36, 14, 3, 2.4), cap(15, 28, 10, 42, 3, 2.4)], STONE, shade=1)
    c.part([ell(37, 9, 5)], STONE, shade=2)   # Sostiene algo redondo: agua, cuando había.
    c.part([ell(12, 52, 8, 2.6), ell(30, 24, 6, 2)], MOSS, shade=1)


def megaphone(c):
    c.part([cap(10, 16, 10, 34, 1.8)], STEEL, shade=0)
    c.part([poly((6, 8), (28, 0), (28, 22), (6, 15))], RED, shade=3)
    c.part([ell(29, 11, 3.4, 11)], PAPER, shade=1)


def fountain(c):
    c.part([poly((0, 60), (136, 60), (128, 82), (8, 82))], STONE, shade=6)
    c.part([box(0, 54, 136, 62)], tint(STONE, .1), shade=2)
    c.part([poly((60, 26), (76, 26), (82, 56), (54, 56))], STONE, shade=4)
    c.part([poly((32, 22), (104, 22), (92, 34), (44, 34))], STONE, shade=4)
    c.part([ell(68, 10, 9, 11)], STONE, shade=4)
    c.part([ell(20, 55, 12, 2.6), ell(112, 55, 9, 2), ell(84, 23, 10, 2)], MOSS, shade=1)
    for x in (30, 48, 86, 104):   # Monedas: deseos que nadie retiró.
        c.dot(x, 52, BRASS, 3, 2)


def turnstile(c):
    c.part([box(0, 4, 18, 44)], STEEL, shade=4)
    c.part([box(0, 0, 18, 6)], RED, shade=1)
    for a in (-.5, .55, 1.6):
        c.part([cap(18, 18, 18 + cos(a) * 15, 18 + sin(a) * 15, 1.6)], BRASS, shade=0)
    c.part([ell(18, 18, 3.6)], LEAD, shade=0)
    c.flat([ell(9, 11, 2)], CORAL)


def gatesign(c):
    for x in (8, 68):
        c.part([cap(x, 26, x, 148, 2)], STEEL, shade=1)
        c.part([box(x - 6, 144, x + 6, 148)], LEAD, shade=0)
    c.part([box(0, 0, 76, 30)], NIGHT, shade=2)
    c.flat([cap(8, 25, 15, 6, 1.6), cap(15, 6, 22, 25, 1.6), cap(11, 18, 19, 18, 1.3)], LIT)
    c.flat([poly((40, 22), (50, 7), (60, 22)), box(46, 20, 54, 26)], LIT)   # Una flecha hacia arriba.
    c.flat([cap(66, 8, 71, 8, .8), cap(66, 14, 71, 14, .8), cap(66, 20, 71, 20, .8)], "#8A9AA0")


def seatrow(c):
    """Butacas reclinadas: miran hacia el techo."""
    for k in range(5):
        x = 4 + k * 26
        c.part([poly((x, 30), (x + 4, 22), (x + 20, 24), (x + 20, 30))], LEAD, shade=1)
        c.part([poly((x - 3, 4), (x + 5, 2), (x + 11, 20), (x + 22, 20), (x + 22, 26), (x + 6, 26))], RED if (k * 7) % 5 else "#7A4A52", shade=3)
        c.part([box(x + 7, 12, x + 14, 17)], PAPER, shade=0)


def stagelift(c):
    c.part([box(8, 0, 14, 96), box(66, 0, 72, 96)], STEEL, shade=2)
    c.part([box(4, 0, 76, 8)], LEAD, shade=2)
    c.part([box(14, 30, 66, 88)], "#5E7A84", shade=4)
    c.part([box(18, 36, 39, 84), box(41, 36, 62, 84)], NIGHT, shade=1)
    c.part([poly((33, 24), (40, 12), (47, 24))], LIT, shade=0)
    c.flat([cap(24, 40, 24, 54, 1), cap(46, 40, 46, 50, 1)], "#4E7A88")
    c.part([box(0, 88, 80, 96)], LEAD, shade=2)


def bigclock(c):
    """Nueve y diez. El vidrio está entero."""
    c.part([ell(80, 80, 79)], LEAD, shade=9)
    c.part([ell(80, 80, 70)], "#BCC8B8", shade=4, light=0)
    for k in range(12):
        a = k * pi / 6 - pi / 2
        r = (52, 63) if k % 3 else (46, 64)
        c.flat([cap(80 + cos(a) * r[0], 80 + sin(a) * r[0], 80 + cos(a) * r[1], 80 + sin(a) * r[1], 2.6 if k % 3 == 0 else 1.5)], NIGHT)
    for minutes, long, thick in ((9 * 5 + .83, 36, 4), (10, 54, 2.8)):
        a = minutes / 60 * 2 * pi - pi / 2
        c.part([cap(80 - cos(a) * 9, 80 - sin(a) * 9, 80 + cos(a) * long, 80 + sin(a) * long, thick, thick * .5)], INK, shade=0)
    c.part([ell(80, 80, 6)], BRASS, shade=2)
    c.flat([poly((36, 40), (54, 26), (62, 30), (40, 52))], "#DCE8DC")


def luggage(c):
    c.part([box(4, 18, 40, 40)], "#8A5A44", shade=4)
    c.part([box(12, 4, 44, 18)], TEAL, shade=3)
    c.part([box(34, 22, 58, 40)], YELLOW, shade=3)
    c.part([cap(17, 17, 27, 17, 1.2), cap(24, 3, 32, 3, 1.1), cap(42, 21, 50, 21, 1.1)], RUBBER, shade=0)
    for x, y in ((9, 25), (17, 8), (39, 28)):
        c.part([box(x, y, x + 9, y + 6)], PAPER, shade=0)


def doll(c):
    c.part([ell(12, 22, 6, 7)], RED, shade=3)
    c.part([ell(12, 10, 7, 6.6)], PAPER, shade=2)
    for d in (-1, 1):
        c.part([ell(12 + d * 6, 4, 2.8)], PAPER, shade=0)
        c.part([cap(12 + d * 5, 19, 12 + d * 10, 23, 2), cap(12 + d * 3, 27, 12 + d * 6, 30, 2.2)], PAPER, shade=0)
    c.dot(9, 9, INK, 2, 2)
    c.dot(14, 9, INK, 2, 2)


# --------------------------------------------------- el Reparto y el Silo

def pipewell(c):
    for x, h in ((4, 78), (24, 60), (42, 90)):
        c.part([box(x, 92 - h, x + 13, 92)], tint("#5E7E88", (x - 20) * .006), shade=5)
        c.part([box(x - 2, 92 - h, x + 15, 98 - h), box(x - 2, 66, x + 15, 71)], STEEL, shade=1)
    c.part([ell(30, 58, 8)], RED, shade=2)
    c.part([ell(30, 58, 3.4)], LEAD, shade=0)


def sluicegate(c):
    c.part([box(0, 0, 8, 84), box(48, 0, 56, 84), box(0, 0, 56, 8)], LEAD, shade=3)
    c.part([box(8, 34, 48, 84)], "#5E7E88", shade=5)
    c.crease([cap(9, 50, 47, 50, 1), cap(9, 66, 47, 66, 1)], "#5E7E88")
    c.part([cap(28, 10, 28, 34, 2)], STEEL, shade=0)
    c.part([ell(28, 16, 9)], RED, shade=2)
    c.part([ell(28, 16, 4)], LEAD, shade=0)


def ration(c):
    """Bidones apilados. Cuarenta litros, tachado; veinte, tachado; ocho."""
    for x, y in ((2, 24), (24, 24), (13, 2)):
        c.part([box(x, y, x + 20, y + 21)], BLUE, shade=3)
        c.part([box(x + 7, y - 2, x + 13, y + 2)], STEEL, shade=0)
        c.part([box(x + 4, y + 7, x + 16, y + 15)], PAPER, shade=0)
        c.flat([cap(x + 6, y + 11, x + 14, y + 11, .8)], RED)


def drytap(c):
    c.part([box(14, 20, 34, 70)], STONE, shade=4)
    c.part([box(8, 62, 40, 72)], STONE, shade=2)
    c.part([cap(28, 28, 42, 28, 3.6), cap(42, 28, 42, 35, 3.2)], BRASS, shade=2)
    c.part([cap(28, 24, 28, 18, 1.6), cap(22, 17, 34, 17, 2)], RED, shade=0)
    c.part([box(16, 0, 32, 14)], WHITE, shade=1)
    c.flat([poly((24, 2), (28, 8), (20, 8)), ell(24, 9, 4, 3.2)], BLUE)


def lonecup(c):
    c.part([box(4, 10, 24, 16)], STONE, shade=1)
    c.part([poly((9, 0), (19, 0), (17.6, 10), (10.4, 10))], GLASS, shade=2)
    c.flat([poly((10, 5), (18.4, 5), (17.6, 9.4), (10.4, 9.4))], BLUE)


def warhead(c):
    """Lo que hizo el Yermo, del tamaño de un edificio. Este no llegó a salir."""
    c.part([poly((16, 34), (34, 0), (52, 34), (54, 132), (14, 132))], "#8A5A54", shade=9)
    c.part([poly((16, 34), (34, 0), (52, 34))], CORAL, shade=5)
    c.part([box(13, 60, 55, 66), box(13, 100, 55, 106)], LEAD, shade=1)
    for d in (-1, 1):
        c.part([poly((34 + d * 19, 104), (34 + d * 33, 132), (34 + d * 19, 132))], LEAD, shade=2)
    c.part([ell(34, 83, 9)], YELLOW, shade=1)
    c.flat([poly((34, 76), (39, 86), (29, 86))], INK)
    c.crease([cap(34, 36, 34, 58, .8), cap(24, 110, 24, 128, .8), cap(44, 110, 44, 128, .8)], "#8A5A54")


def warnsign(c):
    c.part([poly((20, 0), (40, 34), (0, 34))], YELLOW, shade=2)
    c.flat([cap(20, 12, 20, 22, 1.8), ell(20, 27, 1.8)], INK)


def shellrack(c):
    c.part([box(0, 0, 5, 56), box(75, 0, 80, 56)], LEAD, shade=1)
    for y in (26, 52):
        c.part([box(0, y, 80, y + 4)], LEAD, shade=1)
        for k in range(5):
            if (k + y) % 7 == 5:
                continue
            x = 13 + k * 13
            c.part([poly((x - 4, y - 12), (x, y - 21), (x + 4, y - 12), (x + 4, y), (x - 4, y))], COPPER, shade=2)
            c.flat([box(x - 4, y - 5, x + 4, y - 3)], YELLOW)


def namewall(k):
    """Nombres. Hay una luz al lado de cada uno, apagada."""
    def paint(c):
        c.part([box(0, 0, 116, 96)], "#6A6450", shade=4)
        for r in range(11):
            for n in range(4):
                x, y = 6 + n * 28, 8 + r * 8
                c.flat([ell(x, y, 1.5)], LIT if (r * 4 + n + k * 5) % 17 == 3 else "#3E3A30")
                c.flat([cap(x + 4, y, x + 9 + (r * 5 + n * 7 + k * 3) % 12, y, .8)], "#CDBF94")
    return paint


def console(c):
    """El centro de la sala redonda: una lente, y alrededor lugar para mucha gente que no vino."""
    c.part([poly((10, 66), (110, 66), (96, 44), (24, 44))], "#8A8064", shade=5)
    c.part([box(4, 64, 116, 74)], "#6A6450", shade=2)
    c.part([box(50, 18, 70, 46)], "#6A6450", shade=3)
    c.part([ell(60, 18, 18)], BRASS, shade=5)
    c.part([ell(60, 18, 13.4)], INK, shade=0)
    c.part([ell(60, 18, 9)], "#C8A850", shade=2)
    c.flat([ell(60, 18, 5)], LIT)
    c.flat([ell(58, 16, 1.6)], HOT)
    for k in range(9):
        c.flat([ell(24 + k * 9, 56, 1.8)], LIT if k == 4 else "#4A4436")


def radio(c):
    c.part([box(2, 24, 46, 28)], WOOD, shade=1)
    c.part([cap(7, 28, 7, 45, 1.6), cap(41, 28, 41, 45, 1.6)], WOOD, shade=0)
    c.part([box(6, 4, 38, 24)], "#6A5A4A", shade=3)
    c.part([ell(16, 14, 6.6)], INK, shade=0)
    c.crease([cap(11, 12, 21, 12, .6), cap(11, 16, 21, 16, .6)], "#6A5A4A", light=.8)
    c.part([box(26, 8, 35, 13)], LIT, shade=0)
    c.part([ell(28, 19, 2), ell(34, 19, 2)], BRASS, shade=0)
    c.flat([cap(36, 4, 45, -1, .7)], STEEL)


def taperec(c):
    """Grabadora de la escuela: amarilla, con una estrella."""
    c.part([box(2, 6, 28, 22)], YELLOW, shade=2)
    c.part([cap(7, 5, 23, 5, 1.2)], RUBBER, shade=0)
    c.part([box(5, 9, 25, 16)], INK, shade=0)
    for x in (10, 20):
        c.flat([ell(x, 12.5, 2.4)], PAPER)
    c.flat([ell(25, 19, 1.6)], RED)
    c.flat([poly((8, 17), (9.4, 21), (6, 18.6), (10, 18.6), (6.6, 21))], HOT)


def greenlamp(c):
    """La lámpara del Refugio. Sale en el mural."""
    c.part([box(22, 0, 26, 6)], LEAD, shade=0)
    c.part([poly((14, 6), (34, 6), (46, 20), (2, 20))], TEAL, shade=3)
    c.part([ell(24, 21, 12, 5)], LIT, shade=1)
    c.flat([ell(24, 22, 7, 3)], HOT)


def waterglass(c):
    """El último vaso del Reparto."""
    c.part([poly((1, 0), (11, 0), (10, 14), (2, 14))], GLASS, shade=2)
    c.flat([poly((2, 4), (10, 4), (9.2, 13), (2.8, 13))], BLUE)
    c.flat([cap(3.4, 2, 4, 12, .6)], HOT)


def downdoor(c):
    """La puerta de la Linterna, en el suelo."""
    c.part([poly((3, 10), (70, 5), (72, 12), (5, 17))], WOOD, shade=2)
    for x in (18, 34, 50):
        c.flat([cap(x, 9 - x * .055, x + 1.4, 16 - x * .055, .5)], "#6A4A34")
    c.part([poly((58, 5.6), (62, 5.2), (64, 12.4), (60, 12.8))], BRASS, shade=0)
    for x, y, a in ((76, 14, -3), (82, 16, 5), (0, 16, -4)):
        c.part([poly((x - 5, y), (x + 5, y + a * .6), (x + 4, y + 2 + a * .6), (x - 5, y + 2))], WOOD, shade=1)


def strewn(k):
    """Mapas en el suelo, y uno pisado."""
    def paint(c):
        for i, (x, y, w, slant) in enumerate(((6, 9, 24, 3), (26, 11, 30, -2), (50, 8, 22, 4))[k:k + 2] if k else ((6, 9, 24, 3), (26, 11, 30, -2), (50, 8, 22, 4))):
            c.part([poly((x, y), (x + w, y - slant * .4), (x + w + slant, y + 5), (x + slant, y + 6))], PAPER, shade=1)
            c.flat([cap(x + 5, y + 2.4, x + w * .5, y + 3.6, .5), cap(x + w * .5, y + 3.6, x + w - 3, y + 1.6, .5)], (RED, TEAL, BLUE)[(i + k) % 3])
        if not k:
            c.flat([ell(40, 14, 4, 1.4), ell(46, 13.4, 1.6, 1)], "#6A5A50")
    return paint


def handmic(c):
    """El micrófono de Miri, colgando del cable."""
    c.flat([cap(5, 0, 7, 9, .9), cap(7, 9, 5, 18, .9)], INK)
    c.part([ell(5, 22, 4.6, 5)], LEAD, shade=1)
    c.flat([cap(3, 21, 7, 21, .5), cap(3, 23, 7, 23, .5)], INK)


def topmural(k):
    """Lo que Rook decide que hay arriba."""
    def paint(c):
        wall = "#9A7A66"
        c.part([ell(32, 26, 31, 25)], wall, shade=1, light=0)
        if k == 0:
            c.flat([ell(32, 32, 24, 16)], "#F4DCA0")
            c.part([cap(32, 4, 32, 12, 1)], INK, shade=0)
            c.part([poly((23, 12), (41, 12), (48, 25), (16, 25))], TEAL, shade=2)
            c.flat([ell(32, 27, 9, 4)], HOT)
        elif k == 1:
            c.flat([ell(32, 26, 26, 20)], "#5E9AC0")
            c.flat([ell(24, 32, 10, 4), ell(33, 30, 9, 5)], "#EAF2F0")
            for x, y in ((18, 16), (40, 14), (46, 26), (30, 12)):
                c.flat([ell(x, y, 1.4)], "#FFF4C0")
        else:
            c.part([box(18, 8, 46, 46)], WOOD, shade=2)
            c.flat([box(21, 11, 43, 46)], "#FFE8A8")
            for x, h, col in ((26, 15, RED), (33, 18, BLUE), (39, 12, TEAL)):
                c.flat([ell(x, 45 - h, 2.6), cap(x, 48 - h, x, 44, 2.2), cap(x, 50 - h, x + 5, 44 - h, .9)], col)
    return paint


PROPS = {
    "hooks": (120, 36, hooks), "tinybench": (44, 20, tinybench), "filesign": (44, 30, filesign), "cradlewall": (212, 92, cradlewall), "blackboard": (96, 46, blackboard), "slide": (100, 64, slide),
    "hopscotch": (90, 9, hopscotch), "swingset": (98, 76, swingset), "swingframe": (98, 76, swingframe), "seesaw": (82, 27, seesaw), "suitrack": (74, 60, suitrack), "exitsign": (56, 24, exitsign), "trafficlight": (24, 98, trafficlight), "bench11": (56, 28, bench), "kelp": (32, 64, kelp),
    "mannequin": (24, 55, mannequin), "salesign": (70, 25, salesign), "railing": (64, 28, railing), "bus": (174, 68, bus), "train": (244, 71, train), "metrosign": (100, 112, metrosign), "clockstopped": (36, 124, clockstopped),
    "desk11": (58, 34, desk), "watercooler": (26, 49, watercooler), "queueline": (110, 7, queueline), "postrope": (52, 32, postrope), "ticketbox": (32, 50, ticketbox), "stretcher": (70, 31, stretcher),
    "medcabinet": (40, 57, medcabinet), "truemural": (200, 104, truemural), "paintcan": (30, 25, paintcan), "stepladder": (30, 64, stepladder), "statue11": (46, 74, statue), "megaphone": (34, 36, megaphone),
    "fountain11": (136, 82, fountain), "turnstile": (36, 44, turnstile), "gatesign": (76, 148, gatesign), "seatrow": (136, 31, seatrow), "stagelift": (80, 97, stagelift), "bigclock": (160, 160, bigclock), "luggage": (60, 41, luggage),
    "doll": (24, 33, doll), "pipewell": (60, 93, pipewell), "sluicegate": (56, 85, sluicegate), "ration": (46, 46, ration), "drytap": (48, 73, drytap), "lonecup": (28, 17, lonecup), "warhead": (70, 133, warhead),
    "warnsign": (40, 35, warnsign), "shellrack": (80, 57, shellrack), "console11": (120, 75, console), "radio11": (48, 46, radio), "taperec": (30, 24, taperec), "greenlamp": (48, 27, greenlamp),
    "waterglass": (12, 15, waterglass), "downdoor": (90, 20, downdoor), "handmic": (11, 28, handmic),
}
SERIES = {"rucksack": (24, 25, rucksack, 2), "drawings": (62, 30, drawings, 2), "car": (112, 48, car, 2), "shopfront": (112, 85, shopfront, 3), "house11": (110, 101, house, 3), "bunk": (70, 75, bunk, 2), "namewall": (116, 97, namewall, 2), "topmural": (64, 52, topmural, 3), "strewn": (80, 18, strewn, 2)}


def sunken_town() -> dict:
    out = {f"prop/{name}": draw(w, h, paint) for name, (w, h, paint) in PROPS.items()}
    return out | {f"prop/{name}/{k}": draw(w, h, make(k)) for name, (w, h, make, n) in SERIES.items() for k in range(n)}


if __name__ == "__main__":
    show(sunken_town(), "/tmp/town11.png")
