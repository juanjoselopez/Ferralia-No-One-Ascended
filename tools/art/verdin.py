"""Capítulo 7: criaturas, jefes y efectos de Química Verdín."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, mix, poly, rgb
from quarry import art, box

GREEN, BLUE, WHITE = "#7ED84A", "#4AB4E8", "#EDE8DC"
LIQUIDS = {"green": GREEN, "blue": BLUE, "white": WHITE}
GLASS, CORK, STEEL, DARK, INK = "#BFE4DC", "#A8764A", "#8A94A4", "#3A3A4C", "#22141E"
LEAF, STEM, MOSS = "#5E9A4A", "#7A5A78", "#8AB04A"


def tint(color, t=.5, to=(255, 255, 255)):
    return "#%02X%02X%02X" % mix(rgb(color), to, t)


# ------------------------------------------------------------- criaturas

def vial(color, mode="run", i=0):
    """Frasco: un envase sin etiqueta que aprendió a caminar."""
    c = Canvas(34, 44)
    liquid = LIQUIDS[color]
    step = (4, 0, -4, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    lift = -5 if mode == "hop" else 0
    for x, d in ((13, -step), (21, step)):
        c.part([cap(x, 34 + lift, x + d * .7, 40 + lift * .4, 1.8, 1.6), cap(x + d * .7, 41 + lift * .4, x + d * .7 + 3, 41.6 + lift * .4, 1.8)], DARK, shade=0)
    y = 24 + bob + lift
    c.part([poly((12, y - 13), (22, y - 13), (22, y - 8), (28, y), (28, y + 11), (6, y + 11), (6, y), (12, y - 8))], GLASS, shade=2)
    c.flat([poly((8, y + 1), (26, y + (1 if mode != "hop" else -2)), (26, y + 9), (8, y + 9))], liquid)
    c.flat([cap(9, y + 1, 25, y + 1, .7)], tint(liquid, .6))
    for k, (bx, by) in enumerate(((12, 6), (21, 4), (17, 7))):   # Cada líquido lleva su dibujo.
        if color == "green":
            c.flat([ell(bx, y + by - (i + k) % 3, 1.1)], tint(liquid, .6))
        elif color == "blue":
            c.flat([cap(bx - 2, y + by, bx + 2, y + by - 1, .5)], tint(liquid, .6))
        else:
            c.dot(bx, y + by, "#C8BCA8", 2, 2)
    c.part([box(11, y - 18, 23, y - 12)], CORK, shade=1)
    c.flat([cap(9, y - 2, 9, y + 6, .8)], "#FFFFFF")
    for ex in (16, 22):
        c.dot(ex, y - 3, "#FFFFFF", 4, 4)
        c.dot(ex + 1, y - 2, INK, 2, 2)
    c.flat([cap(17, y + 3, 23, y + 3 - (2 if mode == "hop" else 0), .6)], INK)
    return c.outline().image()


def twin(mode="run", i=0, other=False):
    """Mutante doble: dos mitades que se acuerdan una de la otra."""
    c = Canvas(50, 54)
    fur, spot = ("#B07AA8", "#F0C8DC") if other else ("#6AA898", "#C8F0DC")
    step = (5, 0, -5, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    if mode == "down":
        c.part([ell(24, 45, 15, 7)], fur, shade=3)
        c.part([ell(36, 42, 7, 6)], fur, shade=2)
        c.flat([cap(35, 41, 38, 43, .7), cap(38, 41, 35, 43, .7)], INK)
        c.part([cap(12, 46, 4, 50, 2, 1.4), cap(24, 50, 34, 51, 2, 1.4)], fur, shade=0)
        return c.outline().image()
    lean = {"warn": -4, "lunge": 6}.get(mode, 0)
    for x, d in ((19, -step), (29, step)):
        c.part([cap(x, 40, x + d * .8 + lean * .3, 49, 3, 2.4), cap(x + d * .8 + lean * .3, 50, x + d * .8 + 5 + lean * .3, 50.6, 2.2)], fur, shade=1)
    c.part([ell(24 + lean * .5, 33 + bob, 10.6, 11)], fur, shade=3)
    c.flat([ell(26 + lean * .5, 37 + bob, 6, 6)], spot)
    hx, hy = 29 + lean, 17 + bob
    # Una sola oreja y un solo cuerno, del lado que le tocó.
    c.part([poly((hx - 5, hy - 6), (hx - 9, hy - 17), (hx, hy - 9))] if not other else [cap(hx - 2, hy - 7, hx - 7, hy - 15, 2.4, .8)], fur if not other else "#E8D8B0", shade=1)
    c.part([ell(hx, hy, 9.4, 8.6), cap(hx + 4, hy + 3, hx + 9, hy + 4, 4, 2.8)], fur, shade=2)
    c.dot(hx + 2, hy - 4, "#FFF6E0", 5, 5)
    c.dot(hx + 4, hy - 3, INK, 2, 3)
    c.flat([cap(hx - 8, hy + 4, hx - 10, hy + 14, .8), cap(hx - 9, hy + 7, hx - 6, hy + 9, .6)], "#3A2A3A")   # Costura por donde se separaron.
    if mode == "lunge":
        c.flat([poly((hx + 5, hy + 3), (hx + 14, hy), (hx + 13, hy + 9), (hx + 5, hy + 8))], "#7A2A44")
        c.dot(hx + 9, hy + 1, "#FFF6E0", 2, 2)
    arm = {"warn": (-9, 20), "lunge": (17, 26)}.get(mode, (10, 38))
    c.part([cap(27 + lean * .5, 28, 27 + arm[0], arm[1], 2.8, 2.2)], fur, shade=1)
    if mode == "pull":
        c.part([cap(28, 28, 44, 40, 2.6, 2.2)], fur, shade=1)
    return c.outline().image()


def sprayer(mode="run", i=0):
    """Fumigador: traje amarillo, tanque a la espalda y una manguera que no apunta bien."""
    c = Canvas(64, 62)
    suit, tank = "#D8C04A", "#6A8A5A"
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    bob = (0, .7)[i % 2]
    for x, d in ((28, -step), (35, step)):
        c.part([cap(x, 42, x + d * .6, 50, 3.4, 3), cap(x + d * .6, 50, x + d, 57, 3)], suit, shade=1)
        c.part([poly((x + d - 5, 60), (x + d - 4, 55), (x + d + 5, 55), (x + d + 8, 60))], "#4A5A4A", shade=0)
    c.part([poly((12, 18 + bob), (25, 18 + bob), (25, 45 + bob), (12, 45 + bob))], tank, shade=4)
    c.part([ell(18.5, 18 + bob, 6.5, 3)], tint(tank, .3), shade=1)
    c.flat([box(14, 28 + bob, 23, 34 + bob)], GREEN)
    c.flat([ell(18.5, 31 + bob, 2)], INK)
    c.part([poly((24, 22 + bob), (41, 22 + bob), (43, 45), (23, 45))], suit, shade=4)
    c.part([ell(34, 14 + bob, 10.4, 10)], suit, shade=3)
    c.part([ell(39, 15 + bob, 6, 5.4)], "#3A4A44", shade=1)
    c.part([cap(43, 20 + bob, 47, 22 + bob, 2.6)], "#5A6A60", shade=1)
    for ex in (37, 42):
        c.dot(ex, 13 + bob, GREEN if mode == "spray" else "#C8F0A0", 2, 3)
    up = -3 if mode == "warn" else 0
    c.part([cap(20, 40, 34, 44, 1.4), cap(34, 44, 46, 36 + up, 1.4)], "#3A3A3A", shade=0)
    c.part([cap(37, 28 + bob, 46, 36 + up, 3, 2.6)], suit, shade=1)
    c.part([cap(45, 36 + up, 56, 33 + up * 2, 2, 1.6), poly((55, 29 + up * 2), (61, 26 + up * 2), (61, 39 + up * 2), (55, 36 + up * 2))], STEEL, shade=1)
    if mode == "spray":
        c.flat([ell(61, 32 - i, 2.4), ell(62, 36 + i, 1.8)], tint(GREEN, .5))
    return c.outline().image()


def vine(mode="idle", i=0):
    """Maleza: un capullo que respira hasta que algo le pasa cerca."""
    c = Canvas(56, 60)
    s = sin(i * pi / 2) * 1.6
    for x, h, lean in ((18, 22, -6), (28, 30, 0), (38, 21, 6)):
        c.part([cap(28, 58, x + lean * .3, 58 - h * .5, 2.6, 2), cap(x + lean * .3, 58 - h * .5, x + lean + s, 58 - h, 2, 1.2)], LEAF, shade=1)
        c.part([poly((x + lean + s - 6, 58 - h + 3), (x + lean + s, 58 - h - 4), (x + lean + s + 6, 58 - h + 3))], LEAF, shade=1)
    open_ = {"idle": 0, "warn": .5, "grab": 1}[mode]
    y = 26 - open_ * 4
    for side in (-1, 1):
        c.part([poly((28, y + 14), (28 + side * (9 + open_ * 9), y + 6), (28 + side * (6 + open_ * 12), y - 10 + open_ * 5), (28 + side * 1.5, y - 14 + open_ * 9))], "#C85A8A", shade=2)
        for k in range(3):
            c.dot(28 + side * (5 + open_ * (8 + k)) - 1, y - 8 + k * 5 + open_ * 4, "#FFE6C0", 2, 3)
    if open_:
        c.flat([ell(28, y + 4, 4 + open_ * 4, 5)], "#4A1A34")
        c.flat([ell(28, y + 5, 2 + open_, 2)], "#F0C84A")
    return c.outline().image()


def aseptic(mode="idle", i=0):
    """Aséptico: limpiador Hacedor, blanco y sin una mancha. Le falta todo lo que podría ensuciarse."""
    c = Canvas(48, 48)
    bob = (0, 1, 0, -1)[i % 4]
    eye = {"idle": "#8AD8D0", "warn": "#F0B84A", "beam": "#F06A5A"}[mode]
    c.part([poly((9, 20 + bob), (4, 15 + bob), (4, 29 + bob), (9, 25 + bob))], "#C8D4D0", shade=1)
    c.part([ell(24, 22 + bob, 15, 13.6)], "#F0F2EE", shade=4)
    c.part([ell(29, 21 + bob, 8.6, 8)], "#2E3E42", shade=1)
    c.flat([ell(30, 21 + bob, 5, 4.6)], eye)
    c.flat([ell(31, 20 + bob, 1.8)], "#FFFFFF")
    c.part([cap(12, 34 + bob, 36, 34 + bob, 1.6)], "#8AD8D0", shade=0)
    for k in range(5):
        c.part([cap(14 + k * 5, 36 + bob, 13 + k * 5 + sin(i * pi / 2 + k) * 1.4, 43, 1.2, .8)], "#D8E0DC", shade=0)
    c.part([cap(24, 9 + bob, 24, 4 + bob, 1)], STEEL, shade=0)
    c.dot(23, 2 + bob, eye, 3, 3)
    return c.outline().image()


def reagent(mode="gold", i=0, small=False):
    """Reactivo: late de un color y después de otro. Cada uno pide una cosa distinta."""
    w, h = (34, 28) if small else (46, 38)
    c = Canvas(w, h)
    s = sin(i * pi / 2) * 1.4
    body = {"gold": "#F0B83A", "sky": "#5AB8F0", "calm": "#B8C8C0"}[mode]
    k = w / 46
    c.part([ell(w / 2, h - 13 * k + s * .4, 18 * k + s, 12 * k - s * .6), ell(w / 2 - 4 * k, h - 20 * k, 10 * k, 9 * k + s)], body, shade=4)
    c.flat([ell(w / 2 - 8 * k, h - 23 * k, 3 * k, 2.4 * k)], tint(body, .6))
    if mode == "gold":   # Vetas para el filo, anillos para los disparos: no depende del color.
        c.flat([cap(w / 2 - 6 * k, h - 8 * k, w / 2 + 2 * k, h - 14 * k, .9), cap(w / 2 + 2 * k, h - 6 * k, w / 2 + 10 * k, h - 12 * k, .9)], "#9A5A1A")
    elif mode == "sky":
        c.flat([ell(w / 2 + 4 * k, h - 10 * k, 5 * k)], "#1E5A8A")
        c.flat([ell(w / 2 + 4 * k, h - 10 * k, 3.2 * k)], body)
        c.flat([ell(w / 2 + 4 * k, h - 10 * k, 1.4 * k)], "#1E5A8A")
    for ex in (0, 7):
        c.dot(w / 2 - 3 * k + ex * k, h - 21 * k, INK, 2, 3)
    return c.outline().image()


# -------------------------------------------------------------- jefes

def culture(mode="idle", i=0):
    """El Cultivo: años de sobras en una bandeja. Tiene la boca donde le quedó cómodo."""
    if mode == "small":
        c = Canvas(40, 30)
        s = i % 2 * .8
        c.part([ell(20, 20 - s * .4, 13, 8.6 + s)], MOSS, shade=4)
        c.part([cap(12, 13, 9, 6, 1.4), ell(9, 5, 3, 2.4), cap(26, 13, 29, 8, 1.2), ell(29, 7, 2.6, 2)], "#E8A0B8", shade=1)
        c.flat([cap(15, 20, 19, 21, .6), cap(23, 21, 27, 20, .6)], INK)
        return c.outline().image()
    c = Canvas(136, 104)
    s = sin(i * pi / 2)
    up = 5 if mode == "warn" else 0
    body = "#9A9A5A" if mode == "dry" else MOSS
    for x, r in ((24, 17), (110, 18), (46, 24), (92, 24)):
        c.part([ell(x, 86 - (r - 17) * .8, r + s * (1 if x < 60 else -1), r * .9)], body, shade=6)
    c.part([ell(68, 62 - up * .5, 40 + s * 1.4, 36 + up - s)], body, shade=9)
    for x, y, r in ((40, 48, 6), (96, 52, 7), (58, 34 - up, 5), (82, 88, 6), (30, 76, 5), (110, 78, 6)):   # Colonias.
        c.part([ell(x, y, r, r * .8)], tint(body, .32), shade=2)
        c.dot(x - 1, y - 2, tint(body, .7), 2, 1)
    for x, y, h, lean in ((50, 30, 16, -5), (68, 32, 16, 1), (88, 30, 15, 6), (22, 70, 10, -4), (116, 68, 11, 4)):   # Setas.
        c.part([cap(x, y + 4 - up, x + lean, y - h - up + s, 2.6, 2)], "#F0E4CC", shade=1)
        c.part([ell(x + lean, y - h - up + s, 9, 5.6)], "#C85A7A" if mode != "dry" else "#A88A6A", shade=2)
        for dx in (-4, 1, 5):
            c.dot(x + lean + dx, y - h - 3 - up + s, "#FFE8D8", 2, 1)
    gape = {"idle": 4 + s, "warn": 12, "dry": 2}[mode]
    c.part([ell(70, 70, 21, gape + 3)], tint(body, .3, (20, 20, 10)), shade=0)
    c.flat([ell(70, 70, 18, gape)], "#3A1A2A")
    if gape > 5:
        for k in range(6):
            c.flat([poly((55 + k * 5, 70 - gape + 1), (58 + k * 5, 70 - gape + 6), (60 + k * 5, 70 - gape + 1))], "#F4ECD0")
    for x, y, r in ((50, 52, 6), (88, 50, 7), (70, 44, 5)):
        c.part([ell(x, y, r)], "#FFF8E0", shade=1)
        if mode == "dry":
            c.flat([cap(x - 4, y, x + 4, y + 1, .8)], INK)
        else:
            c.dot(x, y - 1, INK, 3, 4)
    return c.outline().image()


def lucanne(mode="idle", i=0):
    """Lucanne: seis metros de serpiente con bata, anteojos y la espalda muy recta."""
    c = Canvas(150, 112)
    scale, belly, coat = "#4E8A7A", "#E8DCA8", "#EEF0EA"
    s = sin(i * pi / 2)
    if mode == "fallen":
        for k in range(9):
            x = 20 + k * 11
            c.part([cap(x, 100 - abs(sin(k * .9)) * 8, x + 12, 100 - abs(sin((k + 1) * .9)) * 8, 7 - k * .3)], scale, shade=2)
        hx, hy, lean = 122, 84 + s * .6, .5
        if c.fine:
            c.part([cap(55, 94, 100, 91, 11, 13), cap(98, 92, 118, 85, 12, 6)], scale, shade=3)
            c.part([poly((63, 81), (107, 78), (111, 101), (60, 106))], coat)
            c.part([cap(99, 91, 77, 100, 5, 4)], coat)
            c.flat([cap(109, 83, 95, 88, 2.1)], "#733E60")
            c.flat([poly((68, 89), (82, 92), (80, 103), (66, 100))], "#FFEFB9")
            c.crease([cap(69, 92, 79, 94, .7)], "#685062")
    else:
        coils = ((62, 98, 44, 9), (60, 84, 36, 9), (64, 71, 27, 8.4))
        for k, (x, y, rx, r) in enumerate(coils):
            c.part([cap(x - rx, y, x + rx + s * (k - 1), y, r)], scale, shade=4)
            c.flat([cap(x - rx + 4, y + r * .5, x + rx - 4, y + r * .5, r * .22)], belly)
            c.crease([cap(x - rx + 10 + j * 13, y - r * .8, x - rx + 16 + j * 13, y - r * .1, .6) for j in range(int(rx * 2 // 13))], scale)
        c.part([cap(24, 96, 8, 88 + s * 2, 6, 3), cap(8, 88 + s * 2, 3, 78 + s * 3, 3, .8)], scale, shade=1)
        reach = {"idle": 0, "warn": -10, "spit": 16, "sweep": 6, "up": 0}.get(mode, 0)
        lean = {"idle": .1, "warn": -.5, "spit": 1.1, "sweep": .5, "up": 0}.get(mode, 0)
        hx, hy = 78 + reach, 22 + s + (6 if mode == "spit" else 0) - (8 if mode == "up" else 0)
        c.part([cap(66, 66, 70 + reach * .4, 48, 8, 7.4), cap(70 + reach * .4, 48, hx - 6, hy + 10, 7, 5.4)], scale, shade=3)
    if mode != "fallen":
        bx = 70 + reach * .4
        c.part([poly((bx - 11, 36), (bx + 10, 34), (bx + 14, 66), (bx - 16, 68))], coat, shade=4)
        c.flat([poly((bx + 1, 36), (bx + 8, 35), (bx + 6, 50))], "#6A3A5A")
        c.part([box(bx + 3, 52, bx + 11, 60)], tint(coat, .2, (90, 110, 110)), shade=0)
        c.flat([cap(bx + 5, 50, bx + 5, 56, .7)], "#C8505A")
        hand = {"idle": (bx + 22, 54), "warn": (bx - 18, 40), "spit": (bx - 20, 56), "sweep": (bx + 26, 42), "up": (bx + 20, 26)}.get(mode, (bx + 20, 54))
        c.part([cap(bx + 6, 42, (bx + 6 + hand[0]) / 2 + 2, hand[1] - 2 if mode != "idle" else 56, 4, 3.6), cap((bx + 6 + hand[0]) / 2 + 2, hand[1] - 2 if mode != "idle" else 56, *hand, 3.6, 3)], coat, shade=1)
        c.part([ell(*hand, 3)], scale, shade=1)
        if mode == "idle":   # La hoja que corrige.
            c.part([poly((hand[0] - 2, hand[1] - 12), (hand[0] + 9, hand[1] - 14), (hand[0] + 11, hand[1]), (hand[0], hand[1] + 2))], "#FBF6E4", shade=0)
            c.flat([cap(hand[0] + 1, hand[1] - 9 + k * 3, hand[0] + 8, hand[1] - 10 + k * 3, .4) for k in range(3)], "#7A6A5A")
    c.part([ell(hx, hy, 11, 9), cap(hx + 5, hy + 2, hx + 15, hy + 4, 6, 3.4)], scale, shade=3)
    c.flat([cap(hx + 2, hy + 7, hx + 16, hy + 6, 1.6)], belly)
    c.part([ell(hx - 7, hy + 5, 6, 8)], tint(scale, .18, (20, 40, 60)), shade=1)
    if mode == "spit":
        c.flat([poly((hx + 7, hy + 4), (hx + 20, hy - 2), (hx + 19, hy + 13), (hx + 7, hy + 9))], "#8A2A4A")
        c.dot(hx + 15, hy, "#FFFFFF", 2, 5)
    else:
        c.flat([cap(hx + 17, hy + 5, hx + 23 + s, hy + 5, .6), cap(hx + 23 + s, hy + 5, hx + 26 + s, hy + 3, .5), cap(hx + 23 + s, hy + 5, hx + 26 + s, hy + 7, .5)], "#C83A5A")
    c.part([ell(hx + 5, hy - 2, 4.4)], "#D8B04A", shade=0)   # Anteojos.
    c.flat([ell(hx + 5, hy - 2, 3.2)], "#F8FFE8")
    if mode == "fallen" and i % 2:
        c.flat([cap(hx + 2, hy - 1, hx + 8, hy - 1, .8)], INK)
    else:
        c.dot(hx + 5, hy - 4, INK, 1, 5)
        c.dot(hx + 6, hy - 4, "#C89A2A", 1, 5)
    c.flat([cap(hx + 1, hy - 2, hx - 6, hy - 3, .7)], "#D8B04A")
    c.dot(hx + 16, hy + 2, INK)
    return c.outline().image()


# --------------------------------------------------------------- efectos

def effects():
    out = {}
    for i in range(2):   # Burbuja que sostiene.
        c = Canvas(44, 40)
        c.part([ell(22, 20, 19 + i, 17 - i)], "#8AD0F0", shade=0, light=0)
        c.flat([ell(22, 20.6, 16.6 + i, 14.6 - i)], "#C8ECFA")
        c.flat([ell(15, 13, 4, 2.6)], "#FFFFFF")
        c.flat([cap(28, 30, 34, 25, .9)], "#FFFFFF")
        image = c.outline().image()
        out[f"fx/lift/{i}"] = image
        f = Canvas(48, 36)   # Nube que avanza.
        for x, y, r in ((12, 22, 9), (24, 16 + i * 2, 12), (36, 22 - i * 2, 9), (24, 26, 10)):
            f.flat([ell(x, y, r, r * .8)], "#8AC85A")
        for x, y, r in ((13, 20, 5), (25, 14 + i * 2, 7), (36, 20 - i * 2, 5)):
            f.flat([ell(x, y, r, r * .7)], "#C0E88A")
        out[f"fx/fume/{i}"] = f.image()
        m = Canvas(64, 36)   # Calmante.
        for x, y, r in ((14, 22, 11), (32, 16 + i * 3, 14), (50, 22 - i * 2, 11)):
            m.flat([ell(x, y, r, r * .7)], "#F0E0EC")
        for x, y, r in ((16, 19, 6), (34, 13 + i * 3, 8)):
            m.flat([ell(x, y, r, r * .6)], "#FFF6FA")
        out[f"fx/calm/{i}"] = m.image()
    for name, color in LIQUIDS.items():
        out[f"fx/flask/{name}"] = art(18, 22, ([poly((7, 2), (11, 2), (11, 8), (16, 16), (15, 21), (3, 21), (2, 16), (7, 8))], GLASS, 1), ([poly((4, 14), (14, 14), (15, 19), (3, 19))], color, 0), ([box(6, 0, 12, 3)], CORK, 0))
        out[f"fx/spill/{name}"] = art(60, 14, ([ell(30, 10, 28, 4), ell(18, 8, 9, 4), ell(42, 8, 8, 3)], color, 1), ([ell(20, 7, 4, 1.4), ell(40, 8, 3, 1)], tint(color, .6), 0))
        out[f"fx/pour/{name}"] = art(14, 64, ([poly((4, 0), (10, 0), (11, 64), (3, 64))], color, 0), ([cap(6, 2, 6, 62, .8)], tint(color, .6), 0))
    c = Canvas(84, 22)   # Balsa de espuma.
    for k in range(7):
        c.part([ell(8 + k * 11.4, 12 - (k % 2) * 2, 8, 8)], WHITE, shade=2)
    c.part([box(3, 4, 81, 10)], "#FBF8F0", shade=1)
    out["fx/foamraft/0"] = c.outline().image()
    out["fx/tag/0"] = art(16, 14, ([poly((1, 4), (5, 1), (15, 1), (15, 12), (5, 12), (1, 9))], "#F0ECDC", 0), ([ell(5, 6.5, 1.4)], "#C4505A", 0), ([cap(9, 5, 13, 5, .5), cap(9, 8, 12, 8, .5)], "#5A6A5A", 0))
    out["fx/beamdot/0"] = art(20, 8, ([cap(3, 4, 17, 4, 2.4)], "#BFF4EC", 0), ([cap(4, 4, 16, 4, 1)], "#FFFFFF", 0))
    return out


def verdin_critters() -> dict:
    out = {f"vial-{color}/{m}/{i}": vial(color, m, i) for color in LIQUIDS for m, n in (("run", 4), ("warn", 2), ("hop", 1)) for i in range(n)}
    for name, other in (("twin", False), ("twin2", True)):
        out |= {f"{name}/{m}/{i}": twin(m, i, other) for m, n in (("idle", 2), ("run", 4), ("warn", 2), ("lunge", 1), ("down", 1), ("pull", 2)) for i in range(n)}
    out |= {f"sprayer/{m}/{i}": sprayer(m, i) for m, n in (("idle", 2), ("run", 4), ("warn", 2), ("spray", 2)) for i in range(n)}
    out |= {f"vine/{m}/{i}": vine(m, i) for m, n in (("idle", 4), ("warn", 2), ("grab", 2)) for i in range(n)}
    out |= {f"aseptic/{m}/{i}": aseptic(m, i) for m, n in (("idle", 4), ("warn", 2), ("beam", 2)) for i in range(n)}
    for name, small in (("reagent", False), ("reagent-s", True)):
        out |= {f"{name}/{m}/{i}": reagent(m, i, small) for m in ("gold", "sky", "calm") for i in range(4)}
    out |= {f"culture/{m}/{i}": culture(m, i) for m, n in (("idle", 4), ("warn", 2), ("dry", 2), ("small", 2)) for i in range(n)}
    out |= {f"lucanne/{m}/{i}": lucanne(m, i) for m, n in (("idle", 4), ("warn", 2), ("spit", 2), ("sweep", 2), ("up", 2), ("fallen", 2)) for i in range(n)}
    return out | effects()
