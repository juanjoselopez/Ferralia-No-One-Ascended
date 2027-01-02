"""La Draga vista de cerca, para el viaje de noche a Tala Mayor: el mismo barco del jefe del capítulo 3, a la escala de Rook.

La cubierta está en la fila DECK y el agua le llega a la fila DECK + 26. La rueda de palas va aparte, porque gira (dredge/wheel).
El acabado nuevo usa las mismas formas con el trazo de Rook y Miri: python3 tools/art/ship.py escribe sus PNG en tools/art/decorados.
"""
from math import cos, pi, sin

import pixel
from pixel import cap, ell, poly

W, H, DECK = 500, 220, 130
HULL, PAINT, BRASS, DARK, STEEL = "#A44A34", "#4E8C94", "#D09A3C", "#3C4060", "#7880A6"
ARM, TRIM, BONE, WOOD, GLOW = "#F0B43C", "#D8C08C", "#F2E8D4", "#8A5238", "#FFC45A"


def bend(*points, r=1.0, steps=8):
    """Una línea que pasa por los puntos sin esquinas."""
    dots = []
    p = [points[0], *points, points[-1]]
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for k in range(steps):
            t = k / steps
            dots.append(tuple(.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t ** 2 + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in (0, 1)))
    dots.append(points[-1])
    return [cap(*one, *two, r) for one, two in zip(dots, dots[1:])], dots


def window(c, x, y, w, h):
    c.part([poly((x - 3, y - 3), (x + w + 3, y - 3), (x + w + 3, y + h + 3), (x - 3, y + h + 3))], BRASS, shade=1)
    c.flat([poly((x, y), (x + w, y), (x + w, y + h), (x, y + h))], GLOW)
    c.flat([poly((x, y), (x + w * .6, y), (x, y + h * .6))], "#FFE8A0")
    c.flat([cap(x + w / 2, y, x + w / 2, y + h, .6), cap(x, y + h / 2, x + w, y + h / 2, .6)], "#7A4A3A")


def crane(c):
    """El brazo, recogido sobre la popa."""
    base, elbow, hand = (76, DECK - 6), (42, DECK - 78), (20, DECK - 34)
    c.part([cap(*base, *elbow, 7, 6)], ARM, shade=2)
    c.part([cap(*elbow, *hand, 6, 4.6)], ARM, shade=2)
    arm = c.mask([cap(*base, *elbow, 5.6, 4.6)])
    for t in (.24, .4, .56, .72):
        x, y = base[0] + (elbow[0] - base[0]) * t, base[1] + (elbow[1] - base[1]) * t
        c.flat([poly((x - 8, y - 1), (x, y - 8), (x + 5, y - 4), (x - 3, y + 3))], "#4A3426", clip=arm)
    c.part([poly((8, DECK - 32), (32, DECK - 34), (30, DECK - 20), (20, DECK - 15), (10, DECK - 19))], STEEL, shade=3)
    for (x, y), r in ((base, 10), (elbow, 7.4), (hand, 5.6)):
        c.part([ell(x, y, r)], DARK, shade=1)
        c.part([ell(x, y, r * .45)], BRASS, shade=0)


def rail(c):
    """La baranda del fondo, con un salvavidas colgado: se lee como cubierta de un barco desde lejos."""
    for y in (DECK - 24, DECK - 13):
        c.part([cap(226, y, 436, y, .9)], TRIM, shade=0)
    for x in range(228, 440, 26):
        c.part([cap(x, DECK, x, DECK - 25, 1.5)], WOOD, shade=1)
        c.part([ell(x, DECK - 26, 2)], BRASS, shade=0)
    c.part([ell(267, DECK - 15, 10)], BONE, shade=2)
    hole = ell(267, DECK - 15, 4.6)
    for a in range(4):
        q = a * pi / 2 + pi / 4
        c.flat([cap(267 + cos(q) * 5.6, DECK - 15 + sin(q) * 5.6, 267 + cos(q) * 9, DECK - 15 + sin(q) * 9, 1.9)], "#D8483C")
    c.part([hole], "#3E5668", shade=0)


def cabin(c):
    """El puente: pared, puerta, dos ventanas con luz y la chimenea atrás."""
    c.part([poly((210, DECK), (212, DECK - 92), (230, DECK - 92), (232, DECK))], DARK, shade=4)
    c.part([cap(209, DECK - 92, 233, DECK - 92, 3.4)], BRASS, shade=1)
    c.part([cap(211, DECK - 74, 231, DECK - 74, 2.4)], "#C04E3C", shade=1)
    c.part([poly((106, DECK), (109, DECK - 70), (206, DECK - 70), (210, DECK))], PAINT, shade=8)
    c.crease([cap(108, DECK - 14, 208, DECK - 14, .8)], PAINT)
    c.part([poly((96, DECK - 68), (104, DECK - 82), (150, DECK - 87), (206, DECK - 83), (218, DECK - 68))], "#C04E3C", shade=4)
    c.part([cap(97, DECK - 67, 217, DECK - 67, 2)], TRIM, shade=1)
    c.part([cap(128, DECK - 84, 128, DECK - 116, 1.3)], STEEL, shade=0)
    c.part([poly((128, DECK - 116), (152, DECK - 110), (128, DECK - 103))], BRASS, shade=1)
    window(c, 118, DECK - 54, 24, 22)
    window(c, 178, DECK - 54, 20, 22)
    c.part([poly((151, DECK), (151, DECK - 52), (169, DECK - 52), (169, DECK))], WOOD, shade=3)
    c.part([ell(160, DECK - 38, 5)], BRASS, shade=0)
    c.flat([ell(160, DECK - 38, 3.4)], GLOW)
    c.dot(165, DECK - 22, BRASS, 2, 3)


def hull(c):
    """El casco: popa alta, cubierta pareja y proa levantada hacia la derecha."""
    sheer = [(16, DECK - 12), (50, DECK - 3), (90, DECK + 2), (400, DECK + 2), (440, DECK - 3), (470, DECK - 16), (494, DECK - 36)]
    caps, line = bend(*sheer, r=3.4)
    body = [*line, (484, DECK + 4), (462, DECK + 34), (432, DECK + 56), (392, DECK + 66), (70, DECK + 66), (42, DECK + 54), (26, DECK + 26)]
    m = c.part([poly(*body)], HULL, shade=18)
    for y, rise in ((15, 30), (30, 24), (45, 16)):
        plank, _ = bend((18, DECK + y - 6), (90, DECK + y), (390, DECK + y), (450, DECK + y - rise * .4), (494, DECK + y - rise * 1.5), r=.8)
        c.crease(plank, HULL, clip=m)
    for x in range(34, 440, 22):
        c.rivets([(x, DECK + 9)], HULL)
    stripe, _ = bend((20, DECK + 46), (90, DECK + 52), (400, DECK + 52), (450, DECK + 38), (488, DECK + 8), r=2.2)
    c.flat(stripe, BONE, clip=m)
    c.part(caps, TRIM, shade=1)
    for x in (256, 292, 328):   # Ojos de buey con luz
        c.part([ell(x, DECK + 15, 7.4)], BRASS, shade=1)
        c.flat([ell(x, DECK + 15, 4.6)], GLOW)
        c.flat([ell(x - 1.4, DECK + 13.6, 2)], "#FFF2C8")
    x, y = 400, DECK + 16   # El ancla de Puerto Salvia
    c.part([ell(x, y, 12)], BONE, shade=2)
    c.flat([cap(x, y - 7, x, y + 7, 1.4), cap(x - 5, y - 4, x + 5, y - 4, 1.1), cap(x - 7.4, y + 1, x - 4, y + 6, 1.2), cap(x - 4, y + 6, x, y + 7.6, 1.2), cap(x + 7.4, y + 1, x + 4, y + 6, 1.2), cap(x + 4, y + 6, x, y + 7.6, 1.2)], "#2E6E84")


def lantern(c):
    """El farol de proa, y el cable de luces que baja del puente."""
    c.part([cap(446, DECK - 4, 446, DECK - 62, 1.8)], DARK, shade=1)
    wire, dots = bend((214, DECK - 70), (300, DECK - 54), (390, DECK - 52), (446, DECK - 62), r=.5)
    c.flat(wire, "#2A2038")
    for k in range(4, len(dots) - 3, 5):
        x, y = dots[k]
        c.part([ell(x, y + 4, 2.6, 3.2)], GLOW, shade=0)
    c.part([poly((439, DECK - 76), (453, DECK - 76), (451, DECK - 62), (441, DECK - 62))], GLOW, shade=0)
    c.part([poly((437, DECK - 76), (446, DECK - 83), (455, DECK - 76))], DARK, shade=1)
    c.part([cap(440, DECK - 62, 452, DECK - 62, 1.3)], DARK, shade=0)


def bigdredge(Canvas=pixel.Canvas):
    c = Canvas(W, H)
    rail(c)
    lantern(c)
    crane(c)
    cabin(c)
    hull(c)
    return c.outline().image()


def pierend(Canvas=pixel.Canvas):
    """La punta del muelle de Puerto Salvia, de donde zarpa. La tabla queda a la altura de la cubierta."""
    c = Canvas(240, 120)
    for x in (16, 82, 148, 214):
        c.part([cap(x, 24, x, 120, 5.4)], WOOD, shade=2)
        c.part([cap(x - 5, 46, x + 5, 46, 1.6), cap(x - 5, 50, x + 5, 50, 1.6)], TRIM, shade=0)
    c.part([cap(16, 76, 82, 40, 2), cap(148, 76, 214, 40, 2)], WOOD, shade=1)
    c.part([poly((0, 16), (236, 16), (236, 28), (0, 28))], "#A8704A", shade=3)
    c.crease([cap(x, 17, x, 28, .6) for x in range(20, 236, 20)], "#A8704A")
    c.part([poly((0, 13), (238, 13), (238, 18), (0, 18))], TRIM, shade=1)
    c.part([cap(222, 12, 222, 3, 4.4)], DARK, shade=1)
    c.part([cap(216, 3, 228, 3, 2.6)], DARK, shade=1)
    return c.outline().image()


def ship_frames() -> dict:
    return {"prop/bigdredge": bigdredge(), "prop/pierend": pierend()}


if __name__ == "__main__":
    import sys
    from pathlib import Path
    here = Path(__file__).resolve().parent
    sys.path.insert(0, str(here / "hojas" / "codigo" / "enemigos"))
    from lindo import Canvas as Fine
    for name, draw in (("bigdredge", bigdredge), ("pierend", pierend)):
        draw(Fine).save(here / "decorados" / f"{name}.png", optimize=True)
