"""Capítulo 6: criaturas, jefes y efectos de la Cantera Veta Hueca."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

ROCK, ROCK2, PALE = "#8A7660", "#6E5C4C", "#C8AE84"
STEEL, DARK, BRASS, YELLOW = "#8A94A4", "#3A3A4C", "#C8963E", "#E8B43A"
CONCRETE, MINT = "#7A887C", "#A8E8C8"
INK = "#22141E"


def art(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade, light=1 if shade else 0)
    return c.outline().image()


def box(x1, y1, x2, y2):
    return poly((x1, y1), (x2, y1), (x2, y2), (x1, y2))


def stone(x, y, r, k=0):
    """Piedra partida: un polígono irregular."""
    n = 7
    return poly(*((x + cos(i / n * 2 * pi + k) * r * (1, .82, 1.08, .9, 1.02, .8, .96)[(i + k) % n], y + sin(i / n * 2 * pi + k) * r * (.9, 1, .84, .96, .8, 1, .9)[(i + k) % n]) for i in range(n)))


# ------------------------------------------------------------- criaturas

def mole(mode="idle", i=0):
    """Topo ciego: hocico de estrella, orejas enormes y manos de pala."""
    c = Canvas(52, 34)
    fur, star = "#5A4A5E", "#E88A94"
    bob = (0, 1)[i % 2] if mode in ("idle", "listen") else 0
    step = (4, 0, -4, 0)[i % 4] if mode == "run" else 0
    rise = 4 if mode == "listen" else 0
    for x, d in ((15, -step), (31, step)):
        c.part([cap(x, 25, x + d * .6, 30, 2.6), poly((x + d - 4, 32), (x + d - 2, 28), (x + d + 5, 28), (x + d + 7, 32))], "#C89A8E", shade=1)
    c.part([cap(9, 24, 4, 20 + bob, 1.4, .8)], "#C89A8E", shade=0)
    c.part([ell(20, 21 + bob * .5, 13, 9.6)], fur, shade=4)
    hx, hy = 32 + (2 if mode == "run" else 0), 18 + bob * .5 - rise
    c.part([ell(hx, hy, 8.4, 7.6), cap(hx + 4, hy + 2, hx + 10, hy + 3, 4, 2.6)], fur, shade=2)
    # Orejas: se abren al oír algo.
    wide = {"listen": 6.4, "run": 3.4, "bite": 3.4}.get(mode, 4.6)
    for ex, ey in ((hx - 5, hy - 6), (hx + 2, hy - 7)):
        c.part([ell(ex, ey - (3 if mode == "listen" else 1), wide * .8, wide)], fur, shade=1)
        c.flat([ell(ex + .4, ey - (3 if mode == "listen" else 1) + .4, wide * .45, wide * .6)], star)
    if mode == "bite":
        c.flat([poly((hx + 6, hy + 2), (hx + 15, hy - 4), (hx + 14, hy + 9), (hx + 6, hy + 7))], "#7A2A3A")
        for k in range(3):
            c.dot(hx + 9 + k * 2, hy - 1 + k * -.6, "#FFF4E0", 1, 2)
            c.dot(hx + 9 + k * 2, hy + 6, "#FFF4E0", 1, 2)
    sx, sy = hx + 12, hy + 3 - (3 if mode == "bite" else 0)
    c.part([cap(sx, sy, sx + cos(a) * 3.4, sy + sin(a) * 3.4, 1.4, .9) for a in [j * 2 * pi / 6 + i * .3 for j in range(6)]], star, shade=0)
    c.dot(sx, sy, "#FFD0D0", 1, 1)
    c.flat([cap(hx + 1, hy - 1, hx + 5, hy - .4, .7)], INK)
    return c.outline().image()


def golem(mode="run", i=0):
    """Gólem de veta: un bicho chico debajo de piedras que no son suyas."""
    c = Canvas(56, 52)
    body, glow = "#C87A5A", "#FFD070"
    s = (0, 1, 0, -1)[i % 4]
    step = (3, 0, -3, 0)[i % 4] if mode == "run" else 0
    if mode == "bare":
        for x, d in ((20, -step), (34, step)):
            c.part([cap(x, 40, x + (i % 2 * 4 - 2), 49, 2.4, 2)], body, shade=1)
        c.part([ell(27, 36 + s, 13, 9)], body, shade=4)
        for x in (28, 35):
            c.dot(x, 32 + s, "#FFF4E0", 3, 5)
            c.dot(x + 1, 33 + s, INK, 2, 3)
        c.flat([ell(35, 41 + s, 2, 1.6)], "#6A2E30")
        c.part([cap(16, 30, 10, 24 + s * 2, 1.8, 1), cap(20, 27, 17, 19 - s * 2, 1.8, 1)], body, shade=0)
        return c.outline().image()
    lift = -6 if mode == "throw" else 0
    for x, d in ((18, -step), (36, step)):
        c.part([cap(x, 40, x + d, 48, 3.4)], ROCK2, shade=1)
        c.part([stone(x + d, 47, 5, 1)], ROCK, shade=1)
    c.part([stone(28, 30 + s * .5, 17, 2)], ROCK, shade=5)
    c.part([stone(18, 20 + s * .5, 9, 1)], ROCK2, shade=3)
    c.part([stone(36, 17 + s * .5, 9.6, 3)], ROCK, shade=3)
    c.part([stone(42, 32 + lift, 6.4, 0)], PALE, shade=2)
    if mode == "throw":
        c.part([stone(40, 8 - i, 6, 2)], PALE, shade=2)
    c.flat([cap(20, 30, 27, 36, 1), cap(27, 36, 25, 42, .9), cap(14, 16, 20, 22, .8)], YELLOW)
    c.flat([ell(35, 27 + s * .5, 6, 5)], INK)
    for x in (32, 37):
        c.dot(x, 25 + s * .5, glow, 2, 4 if mode != "idle" else 2)
    return c.outline().image()


def echobat(mode="idle", i=0):
    """Murciélago eco: más oreja que cuerpo."""
    c = Canvas(56, 38)
    skin, wing, ear = "#6A5A9E", "#4A3E78", "#E8A0C8"
    flap = (-9, -2, 6, -2)[i % 4] if mode != "dizzy" else 9
    x, y = 28, 20 + (2 if mode == "dizzy" else 0)
    for side in (-1, 1):
        c.part([poly((x + side * 5, y - 2), (x + side * 15, y - 6 + flap), (x + side * 26, y - 2 + flap), (x + side * 20, y + 3 + flap * .6), (x + side * 14, y + 1 + flap * .5), (x + side * 9, y + 7))], wing, shade=1)
    c.part([ell(x, y + 1, 7.4, 8)], skin, shade=3)
    big = 1.35 if mode == "screech" else 1
    for side in (-1, 1):
        c.part([poly((x + side * 1.5, y - 5), (x + side * 5 * big, y - 18 * big + 1), (x + side * 10 * big, y - 12 * big), (x + side * 7, y - 3))], skin, shade=1)
        c.flat([poly((x + side * 3, y - 6), (x + side * 5.4 * big, y - 15 * big + 1), (x + side * 8 * big, y - 11 * big), (x + side * 6, y - 4))], ear)
    if mode == "dizzy":
        for ex in (x - 3, x + 4):
            c.flat([cap(ex - 1.6, y - 2.6, ex + 1.6, y + .6, .6), cap(ex + 1.6, y - 2.6, ex - 1.6, y + .6, .6)], "#FFF4E0")
        c.flat([cap(x - 2, y + 5, x + 3, y + 5, .6)], INK)
    else:
        for ex in (x - 4, x + 2):
            c.dot(ex, y - 2, "#FFF0B8", 3, 3)
            c.dot(ex + 1, y - 1, INK, 1, 2)
        if mode == "screech":
            c.flat([ell(x + 1, y + 5, 3.2, 3)], "#2A1430")
            c.flat([cap(x + 14 + i * 3, y - 3, x + 16 + i * 3, y + 5, .7), cap(x + 14 + i * 3, y + 5, x + 13 + i * 3, y + 9, .7)], "#FFE6B0")
        else:
            c.dot(x, y + 4, INK, 3, 1)
    return c.outline().image()


def prospector(mode="idle", i=0):
    """Prospector: escafandra de latón, foco apagado y una pica con la que tantea la piedra."""
    c = Canvas(64, 64)
    suit, brass, glass = "#A8683A", BRASS, "#2A3A4A"
    s = (0, .6)[i % 2]
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    dip = 7 if mode == "plant" else 0
    for x, d in ((27, -step), (34, step)):
        c.part([cap(x, 44 + dip * .5, x + d * .6, 52 + dip * .3, 3.4, 3), cap(x + d * .6, 52 + dip * .3, x + d, 59, 3)], suit, shade=1)
        c.part([poly((x + d - 5, 62), (x + d - 4, 57), (x + d + 5, 57), (x + d + 7, 62))], DARK, shade=0)
    c.part([box(17, 24 + dip + s, 25, 42 + dip + s)], "#5A6A74", shade=3)
    c.part([cap(18, 26 + dip, 18, 40 + dip, 1)], YELLOW, shade=0)
    c.part([poly((22, 25 + dip + s), (40, 25 + dip + s), (42, 46 + dip), (21, 46 + dip))], suit, shade=4)
    c.part([box(21, 39 + dip, 42, 42 + dip)], DARK, shade=0)
    c.part([ell(33, 16 + dip + s, 11.4, 11)], brass, shade=4)
    c.part([ell(37.6, 16.6 + dip + s, 6.4, 6.6)], glass, shade=1)
    for ex in (36, 41):
        c.dot(ex, 15 + dip + s, "#FFC860", 2, 3)
    c.part([ell(33, 5 + dip + s, 3.4)], "#E8E0C8", shade=1)
    c.rivets([(25, 12 + dip), (26, 21 + dip), (32, 26 + dip)], brass)
    hand = {"swing": (24, 16), "swing2": (52, 44), "plant": (46, 52), "run": (46, 40), "idle": (45, 40)}[mode]
    shoulder = (36, 30 + dip)
    if mode != "plant":
        tip = {"swing": (12, 4), "swing2": (60, 56)}.get(mode, (52, 24))
        c.part([cap(*hand, *tip, 1.4)], "#7A5638", shade=0)
        a = {"swing": 2.4, "swing2": -.7}.get(mode, 0)
        c.part([cap(tip[0] - cos(a) * 8, tip[1] - sin(a) * 8 + 2, *tip, 1, 2), cap(*tip, tip[0] + cos(a) * 8, tip[1] + sin(a) * 8 + 2, 2, 1)], STEEL, shade=1)
    c.part([cap(*shoulder, *hand, 3, 2.6)], suit, shade=1)
    c.part([ell(*hand, 3)], DARK, shade=1)
    return c.outline().image()


def dangler(mode="hang", i=0):
    """Colgante: una estalactita con patas. Colgado, solo lo delata que respira."""
    c = Canvas(44, 46)
    if mode in ("hang", "fall"):
        s = i % 2 * .8
        c.part([poly((8 - s, 0), (36 + s, 0), (30, 18), (26, 30), (22, 45), (17, 28), (12, 15))], ROCK2, shade=5)
        c.crease([cap(16, 3, 18, 22, .7), cap(28, 3, 25, 20, .7), cap(22, 8, 22, 34, .6)], ROCK2)
        if mode == "fall":
            for ex in (17, 25):
                c.dot(ex, 13, "#FFD070", 3, 3)
                c.dot(ex + 1, 14, INK, 1, 2)
        else:
            c.dot(18, 14, "#4A3C34", 3, 1)
            c.dot(25, 14, "#4A3C34", 3, 1)
        return c.outline().image()
    s = (3, 0, -3, 0)[i % 4]
    for k, x in enumerate((10, 17, 27, 34)):
        c.part([cap(x + 2, 34, x + (s if k % 2 else -s), 43, 1.7, 1.2)], "#A8785A", shade=0)
    c.part([poly((22, 4), (28, 16), (37, 28), (38, 37), (6, 37), (7, 28), (16, 16))], ROCK2, shade=5)
    c.crease([cap(22, 8, 21, 24, .6), cap(29, 20, 33, 34, .6), cap(14, 21, 11, 34, .6)], ROCK2)
    for ex in (21, 29):
        c.dot(ex, 28, "#FFD070", 3, 4)
        c.dot(ex + 1, 29, INK, 2, 2)
    return c.outline().image()


def listener(mode="idle", i=0):
    """Oyente: guardia Hacedor de hormigón y latón. Donde iría la cabeza tiene una bocina."""
    c = Canvas(62, 62)
    light = "#FF7A5A" if mode == "alarm" else MINT
    s = i % 2 * .7
    c.part([poly((20, 60), (22, 50), (40, 50), (42, 60))], "#5A665C", shade=2)
    c.part([poly((22, 26 + s), (40, 26 + s), (43, 52), (19, 52))], CONCRETE, shade=5)
    c.part([box(19, 42, 43, 46)], YELLOW, shade=0)
    c.flat([poly((x, 42), (x + 3, 42), (x + 1, 46), (x - 2, 46)) for x in range(22, 42, 7)], "#2A2E2A")
    c.part([ell(31, 34 + s, 3.6)], "#2A322C", shade=0)
    c.flat([ell(31, 34 + s, 2.2)], light)
    c.part([cap(22, 30 + s, 15, 40, 2.6), cap(15, 40, 17, 48, 2.4), cap(40, 30 + s, 46, 40, 2.6), cap(46, 40, 44, 48, 2.4)], "#5A665C", shade=1)
    c.part([cap(28, 27 + s, 28, 20 + s, 3)], DARK, shade=0)
    tilt = 2 if mode == "alarm" else 0
    c.part([poly((20, 12 + s), (30, 12 + s), (46, 1 - tilt + s), (52, 13 + s), (46, 27 + tilt + s), (30, 20 + s), (20, 20 + s))], BRASS, shade=4)
    c.part([ell(48.4, 13.6 + s, 4.6, 12 + tilt)], "#E0B864", shade=1)
    c.flat([ell(49.4, 13.6 + s, 2.8, 9 + tilt)], "#3A2A20")
    c.flat([ell(49.4, 13.6 + s, 1.4, 4)], light)
    if mode == "alarm":
        c.flat([cap(56 + i % 2 * 2, 6, 58 + i % 2 * 2, 14, .8), cap(58 + i % 2 * 2, 14, 56 + i % 2 * 2, 22, .8)], "#FFE6B0")
    return c.outline().image()


# ------------------------------------------------------------- El Montón

def heap(mode="idle", i=0):
    """Un ermitaño blando. Con piedras encima parece un derrumbe con ojos; sin ellas, un susto con patas."""
    c = Canvas(98, 82)
    soft, belly = "#E09A7A", "#F6CDB0"
    s = (0, 1, 0, -1)[i % 4]
    if mode in ("bare", "gather"):
        step = (5, 0, -5, 0)[i % 4] if mode == "bare" else 0
        for k, x in enumerate((36, 44, 54, 62)):
            c.part([cap(x, 68, x + (step if k % 2 else -step), 78, 2.4, 1.6)], soft, shade=0)
        c.part([ell(38, 62 + s, 13, 9), ell(26, 58 - s, 8, 6)], soft, shade=4)      # Cola enroscada.
        c.part([ell(56, 60 + s, 14, 12)], soft, shade=4)
        c.flat([ell(60, 66 + s, 8, 4)], belly)
        for x in (56, 65):
            c.part([cap(x, 50 + s, x + 1, 40 + s, 1.8, 2.4)], soft, shade=0)
            c.dot(x - 2, 35 + s, "#FFF8EC", 6, 7)
            c.dot(x, 38 + s, INK, 3, 3)
        if mode == "gather":
            c.part([cap(48, 58, 40, 46 - s * 2, 2.6), cap(66, 58, 76, 46 + s * 2, 2.6)], soft, shade=1)
            c.part([stone(38, 40 - s * 2, 6, 1)], ROCK, shade=2)
            c.part([stone(78, 40 + s * 2, 5.4, 2)], PALE, shade=2)
        else:
            c.flat([ell(64, 66 + s, 2.6, 2)], "#7A2E34")
            c.part([cap(48, 58, 40, 50 + s * 2, 2.4), cap(66, 60, 76, 52 - s * 2, 2.4)], soft, shade=1)
        return c.outline().image()
    if mode in ("roll", "curl"):
        a = i * pi / 2 if mode == "roll" else 0
        x, y = 49, 48 if mode == "roll" else 50
        c.part([stone(x, y, 30, 2)], ROCK2, shade=7)
        for k in range(6):
            t = a + k * pi / 3
            c.part([stone(x + cos(t) * 19, y + sin(t) * 18, 10 - k % 2, k)], (ROCK, PALE, ROCK2)[k % 3], shade=3)
        if mode == "curl":
            for ex in (54, 63):
                c.dot(ex, 48, "#FFF8EC", 4, 3)
                c.dot(ex + 1, 49, INK, 2, 2)
        return c.outline().image()
    lift = -7 if mode == "raise" else 0
    tilt = s if mode == "dizzy" else 0
    for k, x in enumerate((26, 38, 58, 70)):
        c.part([cap(x, 68, x + (3 if k % 2 else -3), 78, 3, 2)], soft, shade=0)
    c.part([stone(48, 50 + s * .6, 32, 2)], ROCK2, shade=8)
    for x, y, r, k, color in ((24, 40, 14, 1, ROCK), (42, 24, 15, 3, PALE), (66, 30, 14, 2, ROCK), (76, 50, 11, 0, ROCK2), (18, 60, 11, 4, PALE), (52, 12, 8, 1, ROCK2)):
        c.part([stone(x + tilt * 1.4, y + s * .6 + lift * .4, r, k)], color, shade=4)
    c.flat([cap(34, 22, 40, 34, 1), cap(40, 34, 37, 40, .9), cap(20, 34, 26, 44, .9)], YELLOW)
    c.part([ell(58, 54 + s * .6, 14, 10)], "#2E2228", shade=0)
    for ex in (52, 62):
        if mode == "dizzy":
            c.flat([cap(ex - 1, 50 + s, ex + 4, 56 + s, .8), cap(ex + 4, 50 + s, ex - 1, 56 + s, .8)], "#FFF8EC")
        else:
            c.dot(ex, 50 + s * .6, "#FFF8EC", 6, 6)
            c.dot(ex + 2, 52 + s * .6, INK, 3, 3)
    for side, x in ((-1, 14), (1, 86)):
        c.part([cap(x + side * -8, 56, x + side * 2, 62 + lift * 5, 4, 5)], soft, shade=2)
        c.part([stone(x + side * 3, 64 + lift * 6, 9, 2)], ROCK, shade=3)
    return c.outline().image()


# ------------------------------------------------------ El Metal que Despertó

def awoken(mode="run", i=0):
    """Zapadora Hacedora: un barreno con patas de oruga. Al atascarse se le abre el lomo y se ve el núcleo."""
    c = Canvas(140, 80)
    shell, plate, lamp = "#6E8078", "#A8BCAC", "#8AF0C8"
    k = i % 4
    # Orugas.
    c.part([cap(28, 68, 84, 68, 9)], "#2E3432", shade=2)
    for x in range(26, 90, 12):
        c.part([ell(x + k * 3 % 12, 68, 4)], "#5A6662", shade=1)
    c.part([cap(24, 60, 88, 60, 2)], YELLOW, shade=0)
    # Cuerpo.
    c.part([poly((10, 34), (22, 16), (78, 14), (96, 24), (98, 58), (14, 60))], shell, shade=7)
    c.part([poly((22, 20), (46, 17), (46, 40), (18, 42))], plate, shade=3)
    c.part([box(4, 38, 16, 50)], "#4A5652", shade=2)
    for y in (24, 30, 36):
        c.flat([cap(24, y, 40, y - 1, .8)], "#5A6A62")
    c.flat([box(52, 50, 92, 55)], YELLOW)
    c.flat([poly((x, 50), (x + 5, 50), (x + 1, 55), (x - 4, 55)) for x in range(56, 92, 10)], "#2A302C")
    if mode == "stuck":
        c.part([poly((46, 18), (52, 0 + i % 2), (84, 2 + i % 2), (80, 18))], plate, shade=3)
        c.part([poly((48, 18), (82, 17), (80, 42), (50, 43))], "#1E2624", shade=0)
        c.part([ell(65, 30, 11, 10)], "#E86A4A", shade=3)
        c.flat([ell(65, 30, 6 + i % 2, 5 + i % 2)], "#FFE0A0")
        c.flat([cap(52, 24, 56, 28, .9), cap(78, 24, 74, 28, .9), cap(54, 40, 58, 36, .9)], "#F0B84A")
    else:
        c.part([poly((52, 18), (80, 17), (82, 36), (52, 38))], plate, shade=3)
        for x in (60, 72):
            c.part([ell(x, 27, 4.4)], "#22302C", shade=0)
            c.flat([ell(x + .6, 27, 2.6)], lamp if mode != "dig" else "#FFB85A")
    # Barreno: las estrías corren al girar.
    c.part([poly((96, 22), (104, 20), (104, 62), (96, 60))], DARK, shade=2)
    c.part([poly((104, 16), (138, 41), (104, 66))], STEEL, shade=7)
    if mode != "stuck":
        for j in range(4):
            t = ((j + k * .25) % 4) / 4
            x = 105 + t * 30
            half = 24 * (1 - t)
            c.flat([cap(x, 41 - half, x + 5, 41 + half * .8, 1)], "#4A5262")
    else:
        for j in range(4):
            x, half = 105 + j * 7.5, 24 * (1 - j / 4)
            c.flat([cap(x, 41 - half, x + 5, 41 + half * .8, 1)], "#4A5262")
    c.rivets([(16, 54), (30, 52), (44, 52), (92, 28)], shell)
    return c.outline().image()


# --------------------------------------------------------------- efectos

def spike(i=0):
    """Roca que salta del suelo."""
    c = Canvas(40, 82)
    h = (30, 78, 70, 44)[i]
    c.part([poly((8, 82), (12, 82 - h * .6), (18, 82 - h), (26, 82 - h * .7), (32, 82))], ROCK2, shade=5)
    c.part([poly((2, 82), (6, 82 - h * .34), (12, 82 - h * .45), (15, 82))], ROCK, shade=2)
    c.part([poly((25, 82), (30, 82 - h * .4), (36, 82 - h * .3), (39, 82))], ROCK, shade=2)
    return c.outline().image()


def quarry_critters() -> dict:
    out = {f"mole/{m}/{i}": mole(m, i) for m, n in (("idle", 2), ("listen", 2), ("run", 4), ("bite", 2)) for i in range(n)}
    out |= {f"golem/{m}/{i}": golem(m, i) for m, n in (("idle", 2), ("run", 4), ("throw", 2), ("bare", 4)) for i in range(n)}
    out |= {f"echobat/{m}/{i}": echobat(m, i) for m, n in (("idle", 4), ("screech", 2), ("dizzy", 2)) for i in range(n)}
    out |= {f"prospector/{m}/{i}": prospector(m, i) for m, n in (("idle", 2), ("run", 4), ("plant", 2), ("swing", 2), ("swing2", 1)) for i in range(n)}
    out |= {f"dangler/{m}/{i}": dangler(m, i) for m, n in (("hang", 2), ("fall", 1), ("run", 4)) for i in range(n)}
    out |= {f"listener/{m}/{i}": listener(m, i) for m, n in (("idle", 2), ("alarm", 2)) for i in range(n)}
    out |= {f"heap/{m}/{i}": heap(m, i) for m, n in (("idle", 4), ("curl", 1), ("roll", 4), ("dizzy", 4), ("raise", 2), ("bare", 4), ("gather", 4)) for i in range(n)}
    out |= {f"awoken/{m}/{i}": awoken(m, i) for m, n in (("run", 4), ("dig", 4), ("stuck", 2)) for i in range(n)}
    out |= {f"fx/spike/{i}": spike(i) for i in range(4)}
    out["fx/pebble/0"] = art(16, 16, ([stone(8, 8, 6.4, 2)], ROCK, 2))
    for i, glow in enumerate(("#8A5A2A", "#FFE08A")):
        out[f"fx/seismic/{i}"] = art(18, 20, ([box(3, 6, 15, 19)], "#B8643A", 2), ([box(3, 10, 15, 13)], YELLOW, 0), ([box(7, 2, 11, 6)], STEEL, 0), ([ell(9, 15.6, 1.8)], glow, 0))
        out[f"fx/ping/{i}"] = art(18, 20, ([cap(9, 19, 9, 9, 1.4)], STEEL, 0), ([ell(9, 7, 6)], BRASS, 2), ([ell(9, 7, 3)], glow, 0))
    return out
