"""Capítulo 12: el servicio de la casa Vantorre. Todo brilla, y nada sirve para lo que parece."""
from math import cos, pi, sin

from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import box
from voltage import tint

INK, GOLD, CREAM, WINE, STEEL = "#1A1226", "#E0B04E", "#F4EAD4", "#8A3444", "#8E9AAC"
LIT, HOT, LEAF, SILVER, COPPER = "#FFF0B4", "#FFFFFF", "#4E8E54", "#D4DCE4", "#D07A44"


def footman(mode="walk", i=0):
    """Lacayo: un perchero con guantes. La cabeza es una campanilla de servicio."""
    c = Canvas(84, 64)
    x, s = 40, (5, 0, -5, 0)[i % 4] if mode == "walk" else 0
    bob, lean = i % 2 if mode == "walk" else 0, {"warn": -4, "swing": 7}.get(mode, 0)
    for dx, d in ((-4, -s), (4, s)):
        c.part([cap(x + dx + lean * .3, 42 + bob, x + dx + d * .7, 56, 2.6, 2.2)], INK, shade=1)
        c.part([box(x + dx + d * .7 - 4, 56, x + dx + d * .7 + 6, 62)], INK, shade=1)
        c.flat([cap(x + dx + d * .7 - 1, 57.6, x + dx + d * .7 + 3, 57.6, .7)], GOLD)
    c.part([poly((x - 9 + lean, 22 + bob), (x + 9 + lean, 22 + bob), (x + 7 + lean * .4, 44 + bob), (x + 2, 41 + bob), (x - 11, 53 + bob), (x - 8 + lean * .4, 40 + bob))], WINE, shade=4)
    c.part([poly((x - 2 + lean, 22 + bob), (x + 8 + lean, 22 + bob), (x + 5 + lean * .5, 38 + bob), (x + lean * .5, 38 + bob))], CREAM, shade=1)
    for k in range(3):
        c.dot(x + 3 + lean * (1 - k * .2), 26 + k * 4 + bob, GOLD, 2, 2)
    hx, hy = x + 1 + lean, 13 + bob
    c.part([cap(hx, hy + 7, hx, hy + 10, 2)], STEEL, shade=0)
    c.part([poly((hx - 11, hy + 7), (hx - 8, hy - 3), (hx - 3, hy - 8), (hx + 3, hy - 8), (hx + 8, hy - 3), (hx + 11, hy + 7))], GOLD, shade=4)
    c.part([cap(hx - 11, hy + 7, hx + 11, hy + 7, 1.6)], tint(GOLD, .2), shade=0)
    c.part([ell(hx, hy - 9, 2.4)], CREAM, shade=0)
    c.flat([cap(hx + 1, hy, hx + 4, hy + .4, 1), cap(hx + 6.4, hy + .4, hx + 8, hy, .9)], INK)
    # La bandeja: delante del pecho, o detrás para pegar.
    tx, ty = {"walk": (x + 20, 30 + bob), "warn": (x - 17, 16), "swing": (x + 31, 31)}[mode]
    c.part([cap(x + 6 + lean, 27 + bob, (x + 8 + tx) / 2, (ty + 34) / 2, 2.8, 2.4), cap((x + 8 + tx) / 2, (ty + 34) / 2, tx - 2, ty + 3, 2.4, 2.2)], WINE, shade=1)
    if mode == "swing":
        c.part([poly((tx - 12, ty - 4), (tx + 10, ty - 1), (tx + 10, ty + 4), (tx - 12, ty + 1))], SILVER, shade=1)
    else:
        c.part([ell(tx + 1, ty, 5.6, 14)], SILVER, shade=2)
        c.part([ell(tx + 2, ty, 3.4, 11)], tint(SILVER, .3), shade=0)
        c.flat([cap(tx, ty - 7, tx + 3, ty + 1, .8)], HOT)
    c.part([ell(tx - 2, ty + 4, 2.8)], CREAM, shade=0)
    return c.outline().image()


def duster(mode="walk", i=0):
    """Plumero: se cree un pájaro. Barre lo que encuentra y también lo que no."""
    c = Canvas(56, 48)
    x, y = 28, 24 + (0, 1, 2)[i % 3]
    spread = {"walk": 0, "warn": 4, "sweep": 8}[mode]
    c.part([cap(x - 2, y - 6, x - 9 - spread * .3, y - 21, 2)], "#8A5A3C", shade=1)
    c.part([ell(x - 9.6 - spread * .3, y - 21, 3)], GOLD, shade=0)
    for k in range(7):
        a = -.2 + k * .56 + sin(i * 1.7 + k) * .1
        r = 13 + spread * .5 + (k % 2) * 2
        c.part([cap(x, y, x + cos(a) * r, y + sin(a) * r * .8 + 3, 4.6, 2.4)], ("#7A6AB0", "#9A86CC", "#B8A4E0")[k % 3], shade=1)
    c.part([ell(x, y, 8.6, 7.6)], "#8E7CC4", shade=4)
    c.flat([ell(x + 3, y - 1, 3.4, 3.8), ell(x + 9, y - .6, 2.4, 3.2)], CREAM)
    c.dot(x + 4, y - 1, "#C83A4A" if mode == "warn" else INK, 2, 3)
    c.dot(x + 9, y - 1, "#C83A4A" if mode == "warn" else INK, 2, 3)
    if mode == "sweep":
        c.flat([cap(4, y - 6 + i * 3, 12, y - 5 + i * 3, .8), cap(2, y + 6 - i * 2, 10, y + 6 - i * 2, .8)], "#D8D0E8")
    return c.outline().image()


def swan(mode="walk", i=0):
    """Cisne de fuente: mármol con una cañería adentro."""
    c = Canvas(76, 54)
    x, b = 34, (0, 1, 1, 0)[i % 4]
    white = "#DCE4E8"
    c.part([ell(x - 4, 37 + b, 19, 10)], white, shade=6)
    c.part([poly((x - 24, 34 + b), (x - 31, 24 + b), (x - 14, 29 + b))], white, shade=2)
    c.part([poly((x - 18, 30 + b), (x - 4, 19 + b), (x + 6, 28 + b), (x + 2, 38 + b), (x - 14, 40 + b))], tint(white, .25), shade=3)
    c.crease([cap(x - 13, 32 + b, x + 2, 33 + b, .7), cap(x - 10, 36 + b, x + 1, 36 + b, .7)], white)
    n = {"walk": ((x + 12, 33), (x + 19, 24), (x + 12, 15), (x + 17, 8)), "warn": ((x + 10, 33), (x + 12, 24), (x + 5, 17), (x + 9, 10)), "spit": ((x + 12, 33), (x + 19, 27), (x + 20, 20), (x + 23, 17))}[mode]
    for (x1, y1), (x2, y2) in zip(n, n[1:]):
        c.part([cap(x1, y1 + b, x2, y2 + b, 4, 3.6)], white, shade=1, line=0)
    hx, hy = n[-1][0], n[-1][1] + b
    c.part([ell(hx + 1, hy, 5.4, 4.8)], white, shade=2)
    c.part([poly((hx + 4, hy - 2), (hx + 13, hy + 1), (hx + 4, hy + 3.6))], GOLD, shade=0)
    c.dot(hx + 2, hy - 2, INK, 2, 2)
    c.part([poly((hx - 3, hy - 4), (hx - 4, hy - 9), (hx, hy - 6), (hx + 2, hy - 9), (hx + 3, hy - 4))], GOLD, shade=0)
    for k in range(3):
        c.part([ell(x - 14 + k * 12, 48, 4)], COPPER, shade=1)
        c.dot(x - 15 + k * 12 + (i % 2), 47, INK, 2, 2)
    if mode == "spit":
        c.flat([ell(hx + 16, hy + 1, 4 + i, 3)], "#C8F4FC")
    return c.outline().image()


def sitter(mode="still", i=0):
    """Retrato: un señor con marco. De frente no hace nada; de espaldas tiene brazos."""
    c = Canvas(72, 64)
    x, y = 34, 0 if mode == "still" else (0, 1, 0, -1)[i % 4]
    if mode == "reach":
        for dy, k in ((26, 0), (38, 1)):
            r = sin(i * pi / 2 + k * 2) * 3
            c.part([cap(x + 10, dy + y, x + 20, dy - 3 + y + r, 2.8, 2.4), cap(x + 20, dy - 3 + y + r, x + 29, dy + 1 + y + r, 2.4, 2)], "#3E3450", shade=1)
            for d in (-3, 0, 3):
                c.part([cap(x + 29, dy + 1 + y + r, x + 34, dy + 1 + y + r + d, 1.2, .8)], "#D8C4A8", shade=0)
        s = (4, 0, -4, 0)[i % 4]
        for dx, d in ((-7, s), (6, -s)):
            c.part([cap(x + dx, 53, x + dx + d, 60, 2.2)], GOLD, shade=1)
    else:
        c.part([poly((x - 12, 62), (x - 8, 50), (x - 4, 50), (x - 7, 62)), poly((x + 12, 62), (x + 8, 50), (x + 4, 50), (x + 7, 62))], "#7A5238", shade=1)
    c.part([box(x - 17, 6 + y, x + 17, 54 + y)], GOLD, shade=4)
    for px, py in ((x - 17, 6), (x + 17, 6), (x - 17, 54), (x + 17, 54)):
        c.part([ell(px, py + y, 4)], tint(GOLD, .15), shade=1)
    c.part([box(x - 12, 11 + y, x + 12, 49 + y)], "#3A4A4E", shade=1)
    c.part([poly((x - 11, 49 + y), (x - 8, 36 + y), (x + 7, 36 + y), (x + 11, 49 + y))], "#3E3450", shade=2)
    c.part([poly((x - 4, 36 + y), (x + 5, 36 + y), (x + 1, 43 + y))], CREAM, shade=0)
    c.part([ell(x + 1, 26 + y, 7.6, 9)], "#C8A888", shade=3)
    c.part([poly((x - 8, 24 + y), (x - 6, 14 + y), (x + 6, 13 + y), (x + 9, 22 + y), (x + 2, 18 + y))], "#D8D4CC", shade=1)
    look = 2 if mode == "still" else 1
    for d in (-2, 4):
        c.dot(x + d, 25 + y, CREAM, 3, 2 if mode == "still" else 3)
        c.dot(x + d + look - 1, 25 + y, INK if mode == "still" else "#C83A3A", 2, 2)
    if mode == "still":
        c.flat([cap(x - 1, 32 + y, x + 4, 32 + y, .7)], "#7A5444")
    else:
        c.flat([ell(x + 2, 32 + y, 3, 2.4)], INK)
    return c.outline().image()


def cooker(mode="walk", i=0):
    """Olla de presión, con patas de sartén."""
    c = Canvas(52, 44)
    x = 26
    s = (4, 0, -4, 0)[i % 4] if mode != "warn" else 0
    y = i % 2 if mode != "warn" else 0
    red = "#C8483C" if mode != "walk" else "#A8B0BC"
    for dx, d in ((-6, -s), (6, s)):
        c.part([cap(x + dx, 32, x + dx + d * .6, 38, 2.2)], INK, shade=0)
        c.part([ell(x + dx + d * .6 + 1, 39, 3.6, 1.8)], INK, shade=0)
    c.part([box(x - 14, 16 + y, x + 14, 34 + y)], red, shade=5)
    c.part([ell(x, 33 + y, 14, 4)], red, shade=2)
    for d in (-1, 1):
        c.part([cap(x + d * 14, 21 + y, x + d * 19, 21 + y, 2)], INK, shade=0)
    lift = {"walk": 0, "warn": -2 - i, "run": -3}[mode]
    c.part([ell(x, 15 + y + lift, 15, 4.6)], tint(red, .16), shade=2)
    c.part([box(x - 3, 7 + y + lift, x + 3, 12 + y + lift)], INK, shade=0)
    c.part([ell(x, 6 + y + lift, 3.6, 2.6)], GOLD, shade=0)
    eye = LIT if mode == "walk" else HOT
    c.flat([poly((x - 1, 21 + y), (x + 5, 23 + y), (x + 5, 27 + y), (x - 1, 27 + y)), poly((x + 13, 21 + y), (x + 8, 23 + y), (x + 8, 27 + y), (x + 13, 27 + y))], eye)
    c.dot(x + 2, 24 + y, INK, 2, 3)
    c.dot(x + 9, 24 + y, INK, 2, 3)
    c.flat([cap(x + 1, 31 + y, x + 11, 31 + y, .9)], INK)
    if mode != "walk":
        for k in range(3):
            a = -pi / 2 + (k - 1) * .7
            c.flat([ell(x + cos(a) * (9 + i * 2), 7 + sin(a) * 6 + lift, 2.4 - k % 2, 2)], "#F0F4F8")
    return c.outline().image()


def gilded(mode="walk", i=0):
    """Guardia dorado: armadura de desfile con una pila de verdad."""
    c = Canvas(100, 78)
    x, s = 46, (5, 0, -5, 0)[i % 4] if mode == "walk" else 0
    b, lean = i % 2 if mode == "walk" else 0, {"warn": -5, "swing": 8}.get(mode, 0)
    for dx, d in ((-7, -s), (8, s)):
        c.part([cap(x + dx + lean * .3, 48 + b, x + dx + d * .7, 66, 5, 4.4)], GOLD, shade=2)
        c.part([ell(x + dx + d * .4, 57, 5, 4)], tint(GOLD, .2), shade=1)
        c.part([poly((x + dx + d * .7 - 6, 74), (x + dx + d * .7 - 5, 67), (x + dx + d * .7 + 5, 67), (x + dx + d * .7 + 10, 74))], GOLD, shade=1)
    c.part([poly((x - 16 + lean, 24 + b), (x + 15 + lean, 24 + b), (x + 13 + lean * .5, 42 + b), (x + 8, 52 + b), (x - 9, 52 + b), (x - 14 + lean * .5, 42 + b))], GOLD, shade=7)
    c.part([poly((x - 6 + lean, 28 + b), (x + 8 + lean, 28 + b), (x + 6 + lean * .6, 40 + b), (x - 4 + lean * .6, 40 + b))], WINE, shade=2)
    c.part([ell(x + 1 + lean * .8, 34 + b, 4)], LIT, shade=1)
    c.flat([ell(x + 1 + lean * .8, 34 + b, 2)], HOT)
    c.part([ell(x - 15 + lean, 26 + b, 7, 6), ell(x + 14 + lean, 26 + b, 7, 6)], tint(GOLD, .14), shade=3)
    hx, hy = x + 1 + lean * 1.1, 13 + b
    c.part([ell(hx, hy, 9.6, 10)], GOLD, shade=4)
    c.part([poly((hx - 1, hy - 3), (hx + 10, hy - 2), (hx + 10, hy + 2), (hx + 1, hy + 2))], INK, shade=0)
    c.flat([cap(hx + 4, hy - .4, hx + 8, hy - .4, .9)], "#8AF0FF")
    c.part([poly((hx - 7, hy - 8), (hx - 14, hy - 12), (hx - 12, hy - 4), (hx - 17, hy + 1), (hx - 6, hy - 1))], WINE, shade=2)
    # Alabarda.
    hand = {"walk": (x + 21, 38 + b), "warn": (x - 14, 16), "swing": (x + 30, 44)}[mode]
    ax, ay, bx, by = {"walk": (x + 22, 6 + b, x + 21, 72), "warn": (x - 34, 6, x + 12, 30), "swing": (x + 48, 62, x + 6, 28)}[mode]
    c.part([cap(ax, ay, bx, by, 1.6)], "#7A5238", shade=0)
    c.part([cap(x + 13 + lean, 29 + b, *hand, 4.4, 3.8)], GOLD, shade=1)
    d = ((ax - bx), (ay - by))
    r = (d[0] ** 2 + d[1] ** 2) ** .5
    ux, uy = d[0] / r, d[1] / r
    c.part([poly((ax + ux * 6, ay + uy * 6), (ax - uy * 11 - ux * 3, ay + ux * 11 - uy * 3), (ax - uy * 8 - ux * 13, ay + ux * 8 - uy * 13), (ax - ux * 11, ay - uy * 11))], SILVER, shade=2)
    c.part([ell(*hand, 4)], tint(GOLD, -.1), shade=1)
    return c.outline().image()


# ----------------------------------------------------------- guardianes

def leaves(c, cx, cy, rx, ry, color, seed, n=16):
    """Una mata: muchas hojas chicas con luz arriba."""
    c.part([ell(cx, cy, rx, ry)], color, shade=7)
    for k in range(n):
        a = k * 2.399 + seed
        r = ((k + .5) / n) ** .5
        x, y = cx + cos(a) * rx * r * .94, cy + sin(a) * ry * r * .94
        c.part([ell(x, y, 3.4, 2.4)], tint(color, .2 - (y - cy) / ry * .24), shade=0, line=.3)


def hedge(mode="idle", i=0):
    """El Seto: un león de boj, con las tijeras todavía clavadas."""
    c = Canvas(156, 90)
    x, b = 74, (0, 1, 2, 1)[i % 4] if mode == "idle" else 0
    dark = "#2E6A42"
    crouch = {"crouch": 9, "leap": -4}.get(mode, 0)
    y = 48 + b + crouch
    tail = ((x - 38, y - 4), (x - 54, y - 14 - i % 2 * 3), (x - 60, y - 30))
    for (x1, y1), (x2, y2) in zip(tail, tail[1:]):
        c.part([cap(x1, y1, x2, y2, 3.4, 2.8)], dark, shade=1)
    leaves(c, x - 61, y - 34, 8, 8, LEAF, 1, 7)
    legs = {"idle": ((-30, 0), (-17, 2), (18, 0), (31, -2)), "crouch": ((-34, 0), (-18, 3), (22, 0), (36, 0)), "leap": ((-44, -8), (-32, -4), (34, -14), (46, -20)), "roar": ((-30, 0), (-17, 0), (19, 0), (33, 0))}[mode]
    for k, (dx, dy) in enumerate(legs):
        top = x + (-28, -16, 18, 28)[k]
        c.part([cap(top, y + 8, x + dx, 80 + dy, 8.4, 6)], dark if k % 2 else LEAF, shade=4)
        c.part([ell(x + dx + 3, 82 + dy, 9, 4.6)], tint(LEAF, .06), shade=2)
    leaves(c, x - 6, y, 38, 20, LEAF, 2, 40)
    hx, hy = x + {"idle": 38, "crouch": 40, "leap": 44, "roar": 36}[mode], y + {"idle": -12, "crouch": -4, "leap": -13, "roar": -13}[mode]
    for k in range(13):   # Melena de ramas.
        a = k * 2 * pi / 13 + .2
        r = 25 + (k % 2) * 3 + (3 if mode == "roar" else 0) + (i % 2)
        c.part([cap(hx, hy, hx + cos(a) * r, hy + sin(a) * r, 7, 3.4)], ("#5EA05A", "#3E8048")[k % 2], shade=2)
    leaves(c, hx + 2, hy, 17, 16, "#6AAE62", 4, 18)
    c.part([ell(hx + 12, hy + 6, 9, 7)], "#8AC47A", shade=2)
    c.part([poly((hx + 15, hy + 1), (hx + 22, hy + 2), (hx + 18, hy + 7))], "#6A4A3A", shade=0)
    for d in (2, 12):
        c.part([ell(hx + d, hy - 4, 3.4, 3 if mode != "idle" or i != 3 else 1)], LIT, shade=0)
        c.dot(hx + d + 1, hy - 5, INK, 2, 3)
    c.flat([cap(hx - 1, hy - 10, hx + 5, hy - 8, 1), cap(hx + 15, hy - 9, hx + 10, hy - 8, 1)], "#24503A")
    if mode in ("roar", "leap"):
        c.flat([poly((hx + 5, hy + 8), (hx + 19, hy + 8), (hx + 16, hy + 18 + i), (hx + 8, hy + 17 + i))], "#4A1E2C")
        for tx in (8, 16):
            c.flat([poly((hx + tx - 2, hy + 8), (hx + tx + 2, hy + 8), (hx + tx, hy + 13))], "#E8D8B0")
    else:
        c.flat([cap(hx + 7, hy + 10, hx + 18, hy + 10, .9)], "#24503A")
    # Las tijeras de podar en el lomo.
    c.part([cap(x - 18, y - 16, x - 24, y - 34, 1.8), cap(x - 14, y - 16, x - 12, y - 35, 1.8)], "#C84A3A", shade=1)
    c.part([ell(x - 25, y - 37, 3.4, 4), ell(x - 11.6, y - 38, 3.4, 4)], "#C84A3A", shade=0)
    return c.outline().image()


def index(mode="shut", i=0):
    """El Índice: un fichero del tamaño de un altar. El cajón de arriba es una boca."""
    c = Canvas(116, 104)
    x, wood = 58, "#8A5A38"
    c.part([box(x - 42, 14, x + 42, 100)], wood, shade=9)
    c.part([poly((x - 48, 16), (x - 34, 3), (x + 34, 3), (x + 48, 16))], tint(wood, .1), shade=3)
    c.part([box(x - 47, 94, x + 47, 102)], tint(wood, -.1), shade=2)
    c.part([ell(x, 8, 9, 5)], GOLD, shade=1)
    for r in range(5):
        for k in range(4):
            px, py = x - 36 + k * 18.4, 48 + r * 9.4
            out = 3 if mode == "open" and (r * 3 + k + i) % 3 == 0 else 0
            c.part([box(px, py + out, px + 16, py + 8 + out)], tint(wood, .16 if out else .04), shade=1)
            c.dot(px + 6, py + 3 + out, GOLD, 4, 2)
            if out:
                c.flat([box(px + 2, py - 1, px + 14, py + 2)], CREAM)
    for d in (-1, 1):   # Dos cajones redondos por ojos.
        c.part([ell(x + d * 19, 27, 11, 9.4)], tint(wood, -.12), shade=2)
        c.part([ell(x + d * 19, 27, 8, 7 if mode == "open" else (5.4 if i == 0 else 4.6))], LIT if mode == "shut" else "#C8D4DC", shade=1)
        c.dot(x + d * 19 + (0 if mode == "shut" else (-3, 3)[i % 2]), 25, INK, 4, 5)
        c.part([cap(x + d * 9, 17, x + d * 29, 15 if mode == "shut" else 19, 1.8)], GOLD, shade=0)
    if mode == "open":
        c.part([box(x - 14, 38, x + 14, 47)], INK, shade=0)
        for k in range(6):
            c.flat([box(x - 12 + k * 4, 36 - (k + i) % 2 * 3, x - 9 + k * 4, 46)], CREAM)
    else:
        c.part([box(x - 14, 39, x + 14, 45)], tint(wood, -.14), shade=1)
        c.flat([cap(x - 4, 42, x + 4, 42, 1)], GOLD)
    return c.outline().image()


def plate(c, x, y, r, k=0, flat=1.0):
    c.part([ell(x, y, r, r * flat)], ("#F0F0EC", "#DCE4EC")[k % 2], shade=2)
    c.part([ell(x, y, r * .72, r * .72 * flat)], "#4E7AB0", shade=0, line=0)
    c.part([ell(x, y, r * .6, r * .6 * flat)], "#F8F6F0", shade=0, line=0)


def china(shape="carriage", i=0):
    """La Vajilla: doscientos platos que se acuerdan de otras cosas."""
    c = Canvas(128, 96)
    x, w = 62, i * 2
    if shape == "carriage":
        for k, (dx, dy, r) in enumerate(((-18, 40, 15), (0, 34, 17), (18, 40, 15), (-26, 54, 13), (-8, 56, 15), (10, 56, 15), (27, 54, 13), (0, 18, 9), (-11, 22, 8), (11, 22, 8))):
            plate(c, x + dx, dy + 4 + w * (k % 2) * .5, r, k)
        c.part([poly((x - 12, 34), (x + 14, 34), (x + 12, 52), (x - 10, 52))], "#3E6A9A", shade=2)
        for d in (-3, 7):
            c.dot(x + d, 40, LIT, 4, 5)
            c.dot(x + d + 1, 41, INK, 2, 3)
        c.part([ell(x, 10 + w * .5, 6, 5), cap(x, 6, x, 1, 1.4)], GOLD, shade=1)
        for dx in (-26, 26):
            plate(c, x + dx, 79, 13, 1)
            for k in range(4):
                a = k * pi / 4 + i * .4
                c.crease([cap(x + dx - cos(a) * 11, 79 - sin(a) * 11, x + dx + cos(a) * 11, 79 + sin(a) * 11, .7)], "#8A9AB0")
        c.part([cap(x + 30, 60, x + 52, 64, 2)], GOLD, shade=0)
    elif shape == "hand":
        for k, (dx, dy, r) in enumerate(((-12, 66, 15), (10, 66, 15), (0, 78, 14), (-1, 58, 14))):
            plate(c, x + dx, dy, r, k)
        for f, (dx, top, lean) in enumerate(((-26, 34, -.3), (-13, 16, -.1), (2, 11, 0), (16, 18, .12), (32, 48, .6))):
            n = 4 if f < 4 else 3
            for k in range(n):
                t = k / (n - 1)
                plate(c, x + dx * (.62 + .38 * (1 - t)) + lean * 6 * (1 - t), top + (58 - top) * t + w * (f % 2), 7.6 + t * 1.6, k + f)
        for d in (-7, 5):
            c.dot(x + d, 64, LIT, 5, 5)
            c.dot(x + d + 2, 65, INK, 2, 3)
    else:
        for k, (dx, dy, r) in enumerate(((-24, 56, 13), (-10, 52, 15), (6, 52, 15), (18, 48, 13))):
            plate(c, x + dx, dy + w * .5, r, k)
        for k, dx in enumerate((-28, -14, 8, 20)):
            s = (3, -3)[(i + k) % 2]
            plate(c, x + dx + s, 71, 7, k)
            plate(c, x + dx + s * 1.6, 84, 6.6, k + 1)
        for k in range(4):
            plate(c, x - 36 - k * 5, 46 - k * 7 + w * (k % 2), 5.4 - k * .5, k)
        plate(c, x + 34, 34 + w * .5, 15, 0)
        plate(c, x + 46, 40 + w * .5, 9, 1)
        for dx in (25, 39):
            plate(c, x + dx, 18 + w * .5, 6, 1, 1.4)
        for d in (31, 41):
            c.dot(x + d, 29 + w * .5, LIT, 4, 5)
            c.dot(x + d + 1, 30 + w * .5, INK, 2, 3)
        c.dot(x + 51, 37 + w * .5, INK, 4, 3)
    return c.outline().image()


def varro(mode="idle", i=0):
    """El Senescal, sin máscara y con el libro bajo el brazo."""
    c = Canvas(104, 78)
    fur, dark, coat, red = "#7A5E48", "#3E2E30", "#2C2638", "#A8323C"
    x, s = 48, (6, 0, -6, 0)[i % 4] if mode == "walk" else 0
    b = {"idle": (0, 1, 1, 0)[i % 4] * .8, "walk": i % 2, "tired": 5 + i, "sit": 12}.get(mode, 0)
    lean = {"throw": (-5, 6)[i % 2], "cane": (-6, 9)[i % 2], "stamp": (-3, 4)[i % 2], "tired": 7, "sit": 5}.get(mode, 0)
    crouch = mode in ("tired", "sit")
    if mode == "sit":
        c.part([box(x - 14, 52, x + 6, 57), box(x - 14, 30, x - 10, 74), box(x + 2, 57, x + 6, 74)], "#6A4634", shade=1)
        c.part([cap(x - 2, 52, x + 14, 54, 4), cap(x + 14, 54, x + 14, 68, 3.6, 3), poly((x + 10, 74), (x + 11, 68), (x + 17, 68), (x + 22, 74))], coat, shade=1)
    else:
        for dx, d in ((-5, -s), (5, s)):
            c.part([cap(x + dx + lean * .2, 48 + b * .5, x + dx + d * .8 + (0 if not crouch else dx * .6), 68, 3.8, 3)], tint(coat, -.05), shade=1)
            c.part([poly((x + dx + d * .8 - 4, 74), (x + dx + d * .8 - 3, 68), (x + dx + d * .8 + 4, 68), (x + dx + d * .8 + 9, 74))], INK, shade=0)
    c.part([poly((x - 11 + lean, 27 + b), (x + 9 + lean, 27 + b), (x + 9 + lean * .5, 46 + b), (x + 13, 60 + b * .3), (x + 2, 54 + b * .5), (x - 17, 64 + b * .2), (x - 12 + lean * .4, 44 + b))], coat, shade=6)
    c.part([poly((x + 1 + lean, 28 + b), (x + 8 + lean, 28 + b), (x + 7 + lean * .5, 47 + b), (x + 2 + lean * .5, 47 + b))], red, shade=1)
    for k in range(3):
        c.dot(x + 4 + lean * (1 - k * .15), 32 + k * 5 + b, GOLD, 2, 2)
    # La cadena del reloj.
    c.flat([cap(x - 6 + lean * .6, 42 + b, x + 3 + lean * .6, 44 + b, .7)], GOLD)
    hx, hy = x + 1 + lean * 1.25, 17 + b * 1.1
    for a in ([(-7, -4), (-9, -20), (-1, -8)], [(0, -7), (3, -21), (7, -5)]):
        droop = 4 if crouch else 0
        c.part([poly(*((hx + p + (-droop if j == 1 else 0), hy + q + (droop * 1.4 if j == 1 else 0)) for j, (p, q) in enumerate(a)))], dark, shade=1)
    c.part([ell(hx, hy, 9, 8.4)], fur, shade=3)
    c.part([poly((hx + 2, hy - 4), (hx + 18, hy + 1), (hx + 18, hy + 5), (hx + 3, hy + 7))], fur, shade=2)
    c.part([poly((hx + 4, hy + 3), (hx + 18, hy + 3), (hx + 16, hy + 6), (hx + 4, hy + 7))], "#BFA684", shade=0)
    c.part([ell(hx + 18, hy + 1.6, 2, 1.6)], INK, shade=0)
    c.flat([poly((hx - 8, hy - 2), (hx - 4, hy - 8), (hx + 5, hy - 7), (hx - 1, hy - 3))], dark)
    if mode == "tired":
        c.flat([cap(hx + 4, hy - 1, hx + 8, hy - 1, .8)], INK)
    else:
        c.dot(hx + 4, hy - 3, "#F0C840", 4, 2)
        c.dot(hx + 6, hy - 3, INK, 2, 2)
    c.part([poly((x - 8 + lean, 25 + b), (x - 3 + lean, 21 + b), (x + 8 + lean, 25 + b), (x + 5 + lean, 30 + b), (x - 6 + lean, 30 + b))], red, shade=1)
    sh = (x + 6 + lean, 32 + b)
    back = (x - 8 + lean, 33 + b)
    arm = lambda a, m, h: c.part([cap(*a, *m, 3.8, 3.2), cap(*m, *h, 3.2, 2.8)], coat, shade=1)
    if mode == "cane":
        h = ((x - 14, 14), (x + 30, 36))[i % 2]
        arm(sh, ((sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2 + 2), h)
        t = ((x - 34, 2), (x + 52, 40))[i % 2]
        c.part([cap(h[0] - (t[0] - h[0]) * .25, h[1] - (t[1] - h[1]) * .25, *t, 1.7)], "#4A2E28", shade=0)
        c.part([ell(h[0] - (t[0] - h[0]) * .25, h[1] - (t[1] - h[1]) * .25, 3)], GOLD, shade=0)
        c.part([ell(*h, 3.2)], fur, shade=0)
    elif mode == "throw":
        h = ((x - 13, 18), (x + 26, 30))[i % 2]
        arm(sh, ((sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2 + 3), h)
        c.part([ell(*h, 3.2)], fur, shade=0)
        if i % 2 == 0:
            c.part([cap(h[0] - 2, h[1] - 3, h[0] + 2, h[1] - 9, 1.5)], CREAM, shade=0)
    elif mode == "stamp":
        y = (14, 48)[i % 2]
        arm(sh, (x + 17 + lean * .5, y + 8), (x + 18 + lean * .5, y))
        c.part([box(x + 8 + lean * .5, y - 9, x + 30 + lean * .5, y + 1)], "#7A2A34", shade=2)
        c.flat([box(x + 10 + lean * .5, y - 1, x + 29 + lean * .5, y + 1)], CREAM)
    elif mode == "sit":
        arm(sh, (x + 17, 44), (x + 25, 44 + i))
        c.part([ell(x + 26, 44 + i, 3)], fur, shade=0)
        c.part([cap(x + 27, 45 + i, x + 30, 49 + i, 1)], CREAM, shade=0)
    else:
        arm(sh, (sh[0] + 6, 42 + b), (sh[0] + 2 if mode != "tired" else sh[0] + 10, 50 + b))
        c.part([ell(sh[0] + (2 if mode != "tired" else 10), 51 + b, 3)], fur, shade=0)
    if mode in ("idle", "walk", "throw", "cane"):
        c.part([box(back[0] - 9, back[1] + 6, back[0] + 4, back[1] + 21)], "#7A2A34", shade=2)
        c.flat([box(back[0] - 7, back[1] + 20, back[0] + 4, back[1] + 21)], CREAM)
        c.part([cap(back[0], back[1], back[0] - 3, back[1] + 15, 3.6, 3)], coat, shade=1)
    return c.outline().image()


def meridian(mode="calm", i=0):
    """MERIDIAN: una esfera perfecta. Cuando duda, los aros dejan de estar parejos."""
    c = Canvas(104, 100)
    x, y, off = 52, 50, mode == "off"
    wob = 0 if mode != "doubt" else (0, .3, -.2, .4)[i % 4]
    ring = "#6A6A80" if off else GOLD if mode == "calm" else "#E88A6A"
    for k, r in enumerate((44, 36)):
        a0 = i * pi / 8 * (1 if k else -1) + wob * (k + 1)
        for j in range(8):
            if (j + k) % 2 and mode == "calm" or mode != "calm" and (j * 3 + i + k) % 4 == 0:
                continue
            a = a0 + j * pi / 4
            pts = [(x + cos(a + t * .11) * r, y + sin(a + t * .11) * r * (.96 if mode == "calm" else .9)) for t in range(5)]
            for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
                c.part([cap(x1, y1, x2, y2, 2.2)], ring, shade=0, line=0)
    c.part([ell(x, y, 27)], "#4A4A62" if off else "#E8E4F4", shade=14)
    c.part([ell(x, y, 17)], "#3A3A50" if off else "#C8C0E4", shade=3)
    c.part([ell(x, y, 13)], "#2E2E42" if off else "#FFF0B8" if mode == "calm" else "#FFC890", shade=3)
    if off:
        c.flat([ell(x, y, 2.4)], LIT)
    else:
        dx = 0 if mode == "calm" else (-4, 3, 5, -2)[i % 4]
        c.flat([ell(x + dx, y, 6.4 if mode == "calm" else 5)], HOT)
        c.flat([ell(x + dx, y, 2.6)], "#6A5AA0" if mode == "calm" else "#A83A4A")
        c.flat([cap(x - 15, y - 15, x - 8, y - 20, 1.4)], HOT)
    if mode == "doubt":
        c.crease([cap(x - 20, y + 8, x - 10, y + 14, .8), cap(x - 10, y + 14, x - 12, y + 22, .8)], "#8A80B0")
    return c.outline().image()


def household() -> dict:
    out = {}
    for name, draw, modes in (
        ("footman", footman, {"walk": 4, "warn": 1, "swing": 1}), ("duster", duster, {"walk": 3, "warn": 2, "sweep": 2}), ("swan", swan, {"walk": 4, "warn": 1, "spit": 2}),
        ("sitter", sitter, {"still": 1, "reach": 4}), ("cooker", cooker, {"walk": 4, "warn": 2, "run": 4}), ("gilded", gilded, {"walk": 4, "warn": 1, "swing": 1}),
        ("hedge", hedge, {"idle": 4, "crouch": 1, "leap": 1, "roar": 2}), ("index", index, {"shut": 2, "open": 2}), ("china", china, {"carriage": 2, "hand": 2, "dog": 2}),
        ("varro12", varro, {"idle": 4, "walk": 4, "throw": 2, "cane": 2, "stamp": 2, "tired": 2, "sit": 2}), ("meridian", meridian, {"calm": 4, "doubt": 4, "off": 1})):
        out |= {f"{name}/{mode}/{i}": draw(mode, i) for mode, n in modes.items() for i in range(n)}
    return out


if __name__ == "__main__":
    show(household(), "/tmp/foes12.png")
