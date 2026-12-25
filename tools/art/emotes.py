"""Globos con caritas y símbolos para Eco, agrupados por situación."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

INK, GOLD, ORANGE, RED, BLUE, PINK, GREEN = "#2A1A20", "#FFD24A", "#F0702A", "#E8505A", "#5AA8E8", "#F08AA8", "#6AB85A"


def bubble(paint):
    c = Canvas(24, 24)
    c.flat([poly((3, 1), (21, 1), (23, 3), (23, 17), (21, 19), (10, 19), (7, 23), (7, 19), (3, 19), (1, 17), (1, 3))], "#FFF8EC")
    paint(c)
    return c.outline().image()


# Ojos, bocas y cejas se dibujan pixel a pixel a partir de listas de puntos.
EYES = {
    "dot": [(9, 8), (10, 8), (9, 9), (10, 9), (14, 8), (15, 8), (14, 9), (15, 9)],
    "tall": [(x, y) for x in (9, 10, 14, 15) for y in (6, 7, 8, 9)],
    "joy": [(8, 9), (9, 8), (10, 8), (11, 9), (13, 9), (14, 8), (15, 8), (16, 9)],
    "shut": [(8, 8), (9, 9), (10, 9), (11, 8), (13, 8), (14, 9), (15, 9), (16, 8)],
    "wink": [(9, 8), (10, 8), (9, 9), (10, 9), (13, 9), (14, 9), (15, 9), (16, 9)],
    "side": [(8, 7), (9, 7), (10, 7), (10, 8), (11, 8), (13, 7), (14, 7), (15, 7), (15, 8), (16, 8)],
    "cross": [(8, 7), (9, 8), (10, 9), (10, 7), (8, 9), (14, 7), (15, 8), (16, 9), (16, 7), (14, 9)],
    "glare": [(7, 6), (8, 7), (9, 7), (10, 8), (9, 9), (10, 9), (17, 6), (16, 7), (15, 7), (14, 8), (14, 9), (15, 9)],
}
MOUTHS = {
    "smile": [(9, 13), (10, 14), (11, 14), (12, 14), (13, 14), (14, 14), (15, 13)],
    "cat": [(9, 13), (10, 14), (11, 14), (12, 13), (13, 14), (14, 14), (15, 13)],
    "frown": [(9, 15), (10, 14), (11, 13), (12, 13), (13, 13), (14, 14), (15, 15)],
    "flat": [(x, 14) for x in range(10, 15)],
    "skew": [(10, 14), (11, 14), (12, 14), (13, 13), (14, 13), (15, 12)],
    "wave": [(8, 14), (9, 13), (10, 14), (11, 13), (12, 14), (13, 13), (14, 14), (15, 13), (16, 14)],
    "small": [(11, 14), (12, 14), (13, 14), (11, 15), (13, 15), (12, 16)],
}


def face(color, eyes, mouth="", extra=None):
    def draw(c):
        c.part([ell(12, 10.5, 7.6)], color, shade=2, line=.4)
        for x, y in EYES[eyes] + MOUTHS.get(mouth, []):
            c.dot(x, y, INK)
        if mouth == "laugh":
            c.flat([poly((8, 12), (17, 12), (15, 16), (10, 16))], INK)
            c.dot(10, 15, RED, 5, 1)
        elif mouth == "teeth":
            c.dot(8, 12, INK, 9, 4)
            for x in (9, 11, 13, 15):
                c.dot(x, 13, "#FFFFFF", 1, 2)
        elif mouth == "open":
            c.flat([ell(12.5, 14.4, 2, 2.2)], INK)
        if extra:
            extra(c)
    return bubble(draw)


def blush(c):
    c.dot(6, 11, PINK, 2, 2)
    c.dot(17, 11, PINK, 2, 2)


def sweat(c):
    c.flat([poly((19, 3), (21, 7), (19, 8), (17, 7))], BLUE)


def tear(c):
    c.dot(9, 11, BLUE, 1, 3)
    c.dot(15, 11, BLUE, 1, 3)


def steam(c):
    c.dot(2, 5, "#B8A8A0", 2, 2)
    c.dot(20, 5, "#B8A8A0", 2, 2)


def star(c, x=12, y=10, r=7.6, color=GOLD):
    points = []
    for k in range(10):
        a, d = -pi / 2 + k * pi / 5, r if k % 2 == 0 else r * .45
        points.append((x + cos(a) * d, y + sin(a) * d))
    c.part([poly(*points)], color, shade=1, line=.4)


def heart(c):
    c.part([poly((12, 17), (5, 10), (5, 6), (8, 4), (12, 7), (16, 4), (19, 6), (19, 10))], RED, shade=2, line=.4)


def note(c):
    c.flat([ell(9, 14, 2.4, 2), ell(16, 12, 2.4, 2), cap(10.5, 14, 10.5, 5, .8), cap(17.5, 12, 17.5, 3.6, .8), cap(10.5, 5, 17.5, 3.6, 1)], "#7A5AA8")


def leaf(c):
    c.part([poly((5, 15), (6, 7), (12, 3), (19, 4), (18, 11), (12, 16))], GREEN, shade=2, line=.4)
    c.flat([cap(5, 16, 15, 7, .5)], "#3A7A3A")


def sun(c):
    c.flat([cap(12, 10, 12 + cos(k * pi / 4) * 8, 10 + sin(k * pi / 4) * 8, .9) for k in range(8)], ORANGE)
    c.part([ell(12, 10, 4.6)], GOLD, shade=1, line=.4)


def vein(c):
    for sx in (-1, 1):
        for sy in (-1, 1):
            c.flat([cap(12 + sx * 2, 10 + sy * 6, 12 + sx * 2, 10 + sy * 3, .9), cap(12 + sx * 2, 10 + sy * 2, 12 + sx * 6, 10 + sy * 2, .9)], RED)


def bolt(c):
    c.part([poly((14, 2), (6, 11), (11, 11), (9, 18), (18, 8), (13, 8), (16, 2))], GOLD, shade=1, line=.4)


def fist(c):
    c.part([poly((6, 7), (16, 5), (19, 8), (18, 14), (8, 16), (5, 12))], "#E8A070", shade=2, line=.4)
    for x in (9, 12, 15):
        c.flat([cap(x, 6, x + .4, 10, .4)], INK)


def flame(c):
    c.part([poly((12, 2), (18, 10), (16, 17), (8, 17), (6, 11), (9, 7), (10, 10))], ORANGE, shade=1, line=.4)
    c.flat([poly((12, 9), (15, 13), (13, 17), (10, 17), (9, 13))], GOLD)


def swirl(c):
    c.flat([cap(4 + k, 10 + sin(k * 1.3) * 4, 5 + k, 10 + sin((k + 1) * 1.3) * 4, .9) for k in range(15)], INK)


def swords(c):
    c.flat([cap(6, 4, 17, 15, 1), cap(18, 4, 7, 15, 1)], "#8890A8")
    c.flat([cap(14, 15, 18, 11, .8), cap(10, 15, 6, 11, .8)], "#8A5A34")


def mark(c, x=12, color=RED):
    c.flat([cap(x, 4, x, 11, 1.8, 1.2), ell(x, 16, 1.6)], color)


def ask(c):
    c.flat([cap(8.5, 6.5, 11, 4, 1.2), cap(11, 4, 15, 5.4, 1.2), cap(15, 5.4, 14, 9, 1.2), cap(14, 9, 12, 11.6, 1.2), ell(12, 16, 1.5)], BLUE)


def dots(c):
    for x in (6, 12, 18):
        c.flat([ell(x, 10.5, 1.9)], "#6A6078")


def idea(c):
    c.part([ell(12, 8, 5.4)], GOLD, shade=1, line=.4)
    c.part([poly((9.6, 13), (14.4, 13), (14, 17), (10, 17))], "#8890A8", shade=1)


def eye_symbol(c):
    c.flat([poly((3, 10), (8, 5), (16, 5), (21, 10), (16, 15), (8, 15))], "#FFFFFF")
    c.flat([ell(12, 10, 4)], BLUE)
    c.flat([ell(12, 10, 1.8)], INK)
    c.flat([cap(3, 10, 8, 5, .5), cap(8, 5, 16, 5, .5), cap(16, 5, 21, 10, .5), cap(21, 10, 16, 15, .5), cap(16, 15, 8, 15, .5), cap(8, 15, 3, 10, .5)], INK)


def both(c):
    mark(c, 8)
    c.flat([cap(14, 5, 18, 5.6, 1.1), cap(18, 5.6, 17, 9, 1.1), cap(17, 9, 16, 11.4, 1.1), ell(16, 16, 1.5)], BLUE)


def candle(c):
    c.part([poly((9, 9), (15, 9), (15, 18), (9, 18))], "#F4ECD8", shade=2, line=.4)
    c.flat([poly((12, 1), (14.6, 6), (12, 9), (9.4, 6))], ORANGE)
    c.flat([ell(12, 6.4, 1.2, 1.8)], GOLD)


def stares(c):
    """Ojos que miran desde lo oscuro."""
    c.flat([poly((2, 2), (22, 2), (22, 18), (2, 18))], "#1E1A2E")
    for x, y in ((5, 5), (13, 9), (6, 13)):
        c.dot(x, y, GOLD, 2, 2)
        c.dot(x + 4, y, GOLD, 2, 2)


def ghost(c):
    c.part([poly((5, 18), (5, 9), (8, 4), (12, 2.6), (16, 4), (19, 9), (19, 18), (16, 15.6), (13.6, 18), (12, 15.6), (10, 18), (8, 15.6))], "#D8E4F0", shade=2, line=.4)
    c.dot(9, 8, INK, 2, 3)
    c.dot(14, 8, INK, 2, 3)


SETS = {
    # A oscuras: susto, sospecha y un enojo que disimula mal.
    "fear": [face("#A8C0E0", "tall", "wave", sweat), face("#A8C0E0", "tall", "open", sweat), face("#C8D4E8", "side", "wave"), face("#A8C0E0", "cross", "wave", tear), face(ORANGE, "glare", "wave", sweat),
             face("#C8D4E8", "tall", "teeth", sweat), face("#A8C0E0", "side", "small", sweat), face(RED, "side", "flat", steam), bubble(candle), bubble(stares), bubble(ghost), bubble(lambda c: (mark(c, 8), mark(c, 16)))],
    # Caminar y explorar en calma.
    "happy": [face(GOLD, "dot", "smile"), face(GOLD, "joy", "laugh"), face(GOLD, "wink", "smile"), face(GOLD, "joy", "cat", blush), face(GOLD, "shut", "smile"),
              face(GOLD, "tall", "cat"), bubble(heart), bubble(note), bubble(lambda c: star(c)), bubble(leaf), bubble(sun), face("#BFE8D8", "dot", "cat", blush)],
    # Pelear.
    "angry": [face(ORANGE, "glare", "frown"), face(RED, "glare", "teeth"), face(RED, "glare", "teeth", steam), face(ORANGE, "cross", "wave"), face(ORANGE, "glare", "flat"),
              face(RED, "shut", "frown", steam), bubble(vein), bubble(bolt), bubble(fist), bubble(flame), bubble(swirl), bubble(swords)],
    # Conversar.
    "wonder": [face(GOLD, "tall", "open"), face("#BFD8F0", "side", "skew"), face("#BFD8F0", "side", "flat"), face(GOLD, "dot", "small"), face("#BFD8F0", "shut", "flat"),
               face(GOLD, "tall", "flat", sweat), bubble(mark), bubble(ask), bubble(dots), bubble(idea), bubble(eye_symbol), bubble(both)],
    # Rook recibe un golpe o queda con poca vida.
    "worry": [face("#BFD8F0", "tall", "wave", sweat), face("#BFD8F0", "tall", "open", sweat), face("#BFD8F0", "shut", "wave", tear), face("#BFD8F0", "cross", "open")],
    # Termina una pelea o aparece un secreto.
    "cheer": [face(GOLD, "joy", "laugh", blush), face(GOLD, "tall", "laugh"), bubble(lambda c: (star(c, 8, 12, 5), star(c, 16, 7, 5, PINK))), face(GOLD, "wink", "laugh")],
}


def emote_frames() -> dict:
    return {f"emote/{mood}/{i}": image for mood, images in SETS.items() for i, image in enumerate(images)}
