"""Capítulo 8: máquinas, aves y efectos de la Central Jaula de Tormentas."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, mix, poly, rgb
from quarry import art, box

COPPER, BRASS, IRON, DARK, INK = "#C8743C", "#E0B04A", "#6A7488", "#343A4E", "#1C1626"
ARC, GLOW, PALE = "#8AE4FF", "#E8FCFF", "#D8DCE8"
PLUS, MINUS = "#F0705A", "#5AA0F0"
WINE, GOLD, TEAL = "#5A2A56", "#E8B84A", "#2E8A8E"


def tint(color, t=.5, to=(255, 255, 255)):
    return "#%02X%02X%02X" % mix(rgb(color), to, t)


def zig(x1, y1, x2, y2, n=4, wide=4, seed=0):
    """Una chispa: tramos cortos que no terminan de decidirse."""
    pts = [(x1 + (x2 - x1) * k / n + (0 if k in (0, n) else (wide if (k + seed) % 2 else -wide)), y1 + (y2 - y1) * k / n) for k in range(n + 1)]
    return [cap(*pts[k], *pts[k + 1], .8) for k in range(n)]


# ------------------------------------------------------------- criaturas

def rodman(mode="run", i=0):
    """Pararrayos: camina con una antena al hombro y no se pregunta por qué se la dieron."""
    c = Canvas(48, 82)
    step = (5, 0, -5, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    up = -10 if mode in ("raise", "live") else 0
    for x, d in ((19, -step), (29, step)):
        c.part([cap(x, 62, x + d * .7, 74, 3, 2.6), cap(x + d * .7, 77, x + d * .7 + 5, 77.4, 2.4)], DARK, shade=1)
    c.part([box(13, 40 + bob, 35, 64 + bob)], "#B8884A", shade=4)
    c.crease([cap(14, 52 + bob, 34, 52 + bob, .7)], "#B8884A")
    c.part([ell(24, 34 + bob, 9, 8)], IRON, shade=3)
    c.flat([box(20, 32 + bob, 33, 36 + bob)], INK)
    c.dot(27, 33 + bob, ARC if mode == "live" else "#F0C848", 4, 2)
    c.part([cap(9, 66 + bob + up, 9, 10 + bob + up, 1.8)], COPPER, shade=1)
    for k in range(3):
        c.part([ell(9, 24 + k * 8 + bob + up, 4.4, 1.8)], PALE, shade=0)
    c.part([ell(9, 9 + bob + up, 3.2)], BRASS, shade=1)
    c.part([cap(15, 46 + bob, 9, 50 + bob + up, 3, 2.6)], "#B8884A", shade=1)
    if mode == "live":
        c.flat(zig(9, 0, 9, 12, 3, 4, i) + zig(9, 12, 20, 30, 3, 3, i + 1), GLOW)
    return c.outline().image()


def polar(sign, mode="idle", i=0):
    """Polaridad: un imán con patas. Solo piensa en el otro."""
    c = Canvas(40, 44)
    color = PLUS if sign == "plus" else MINUS
    bob = (0, 1, 0, -1)[i % 4]
    lean = 5 if mode == "pull" else -3 if mode == "warn" else 0
    for x, d in ((15, -1), (25, 1)):
        c.part([cap(x, 34 + bob, x + d * 3, 40, 2, 1.8)], DARK, shade=0)
    c.part([ell(20 + lean * .3, 24 + bob, 13, 12)], color, shade=4)
    c.flat([ell(20 + lean * .3, 28 + bob, 8, 5)], tint(color, .35))
    for x in (9, 31):
        c.part([box(x - 4 + lean, 4 + bob, x + 4 + lean, 14 + bob)], PALE, shade=1)
        c.part([cap(x + lean, 14 + bob, x + (20 - x) * .3 + lean * .5, 20 + bob, 4)], color, shade=1)
    c.flat([cap(16 + lean * .3, 29 + bob, 24 + lean * .3, 29 + bob, 1.1)] + ([cap(20 + lean * .3, 25 + bob, 20 + lean * .3, 33 + bob, 1.1)] if sign == "plus" else []), "#FFFFFF")
    for x in (17, 25):
        c.dot(x + lean * .6, 19 + bob, "#FFFFFF", 4, 4)
        c.dot(x + lean * .6 + 2, 20 + bob, INK, 2, 2)
    if mode != "idle":
        c.flat(zig(9 + lean, 3 + bob, 31 + lean, 3 + bob, 5, 2, i), GLOW)
    return c.outline().image()


def jumper(mode="idle", i=0):
    """Cortocircuito: un bicho de cable pelado que vive en los enchufes."""
    c = Canvas(46, 44)
    s = sin(i * pi / 2)
    if mode == "gone":
        c.flat(zig(8, 22 + s * 2, 38, 22 - s * 2, 6, 6, i), ARC)
        c.flat([ell(23, 22, 4 + s)], GLOW)
        return c.image()
    body = "#4A3A62"
    for k in range(6):
        a = k * pi / 3 + .3 + s * .1
        r = 17 if mode == "warn" else 14
        c.part([cap(23, 24, 23 + cos(a) * r, 24 + sin(a) * r * .8, 2, 1)], COPPER, shade=0)
        c.dot(23 + cos(a) * r - 1, 24 + sin(a) * r * .8 - 1, GLOW, 2, 2)
    c.part([ell(23, 24, 10, 9.4)], body, shade=4)
    c.part([box(17, 12, 29, 18)], PALE, shade=1)
    c.dot(20, 8, BRASS, 2, 5)
    c.dot(25, 8, BRASS, 2, 5)
    for x in (18, 25):
        c.dot(x, 21, "#FFF6C8" if mode != "warn" else "#FFFFFF", 5, 4)
        c.dot(x + 2, 22, INK, 2, 2)
    c.flat([cap(19, 29, 28, 29 + (1 if mode == "warn" else 0), .8)], GLOW)
    if mode == "warn":
        c.flat(zig(6, 10, 40, 8, 6, 4, i), ARC)
    return c.outline().image()


def shifter(mode="run", i=0):
    """Guardia de fase: uniforme de gala y ningún peso. Solo está cuando hay luz."""
    c = Canvas(56, 68)
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    suit, cloth = "#3E6AA8", "#A8E8FF"
    for x, d in ((23, -step), (32, step)):
        c.part([cap(x, 46 + bob, x + d * .6, 58, 3.4, 2.8), cap(x + d * .6, 62, x + d * .6 + 6, 62.6, 2.4)], "#24304E", shade=1)
    c.part([poly((17, 26 + bob), (38, 26 + bob), (41, 50 + bob), (14, 50 + bob))], suit, shade=4)
    c.flat([cap(28, 28 + bob, 28, 48 + bob, .8)], GOLD)
    for y in (32, 38, 44):
        c.dot(24, y + bob, GOLD, 2, 2)
        c.dot(31, y + bob, GOLD, 2, 2)
    c.part([ell(28, 18 + bob, 8.6, 8)], cloth, shade=2)
    c.part([box(18, 7 + bob, 38, 14 + bob), cap(18, 14 + bob, 42, 14 + bob, 2)], "#24304E", shade=2)
    c.part([poly((25, 8 + bob), (28, 0 + bob), (31, 8 + bob))], GOLD, shade=0)
    c.dot(31, 17 + bob, INK, 3, 3)
    hand = {"run": (44, 40), "warn": (12, 20), "slash": (50, 36)}[mode]
    c.part([cap(34, 31 + bob, hand[0] - 4, hand[1] + bob, 3.4, 2.8)], suit, shade=1)
    tip = {"run": (50, 14), "warn": (2, 2), "slash": (55, 54)}[mode]
    c.part([cap(hand[0] - 2, hand[1] + bob, *tip, 1.6, .8)], GLOW, shade=0)
    if mode == "slash":
        c.flat([cap(54, 24 + k * 5, 55, 28 + k * 5, 1.4) for k in range(6)], ARC)
    return c.outline().image()


def toll(mode="fly", i=0):
    """Medidor: cuenta la luz ajena. Cuando se prende de alguien, el número sube solo."""
    c = Canvas(38, 38)
    wing = (-6, 0, 5, 0)[i % 4]
    for x, d in ((9, -1), (29, 1)):
        c.part([poly((x, 16), (x + d * 9, 8 + wing), (x + d * 8, 16 + wing * .5))], PALE, shade=1)
    c.part([ell(19, 20, 11, 12)], BRASS, shade=4)
    c.part([ell(19, 18, 8, 7.6)], "#F4F0E0", shade=1)
    a = -pi * .9 + (i % 4) * .5 + (1 if mode == "bite" else 0)
    c.flat([cap(19, 20, 19 + cos(a) * 6, 20 + sin(a) * 6, .8)], "#C83A3A")
    c.flat([box(14, 26, 25, 30)], INK)
    for k in range(3):
        c.dot(15 + k * 4, 27, "#8AF08A" if mode != "bite" else "#F07A5A", 2, 3)
    c.part([cap(13, 31, 10, 36, 1.4, .8), cap(25, 31, 28, 36, 1.4, .8)], IRON, shade=0)
    return c.outline().image()


def spool(mode="roll", i=0):
    """Carrete: rueda, y lo que deja atrás está vivo."""
    c = Canvas(48, 48)
    a = i * pi / 4
    c.part([ell(24, 24, 21)], "#8A6242", shade=4)
    c.part([ell(24, 24, 15)], COPPER, shade=3)
    c.crease([cap(24 + cos(a + k * pi / 4) * 9, 24 + sin(a + k * pi / 4) * 9, 24 + cos(a + k * pi / 4) * 14, 24 + sin(a + k * pi / 4) * 14, .7) for k in range(8)], COPPER)
    c.part([ell(24, 24, 7)], "#8A6242", shade=2)
    for k in range(4):
        c.dot(23 + cos(a + k * pi / 2) * 18, 23 + sin(a + k * pi / 2) * 18, INK, 3, 3)
    for x in (20, 26):
        c.dot(x, 21, "#FFE8A0" if mode == "roll" else GLOW, 3, 4)
        c.dot(x + 1, 22, INK, 1, 2)
    if mode == "warn":
        c.flat(zig(4, 24, 44, 24, 6, 9, i), GLOW)
    return c.outline().image()


# ---------------------------------------------------------------- jefes

def switcher(mode="idle", i=0):
    """Disyuntor 40: un tablero del tamaño de una casa que aprendió a caminar para no faltar a su turno."""
    c = Canvas(132, 128)
    shell, trim = "#C2CCD0", "#8E9CA6"
    s = (0, 1, 2, 1)[i % 4]
    lift = {"slam": 8, "warn": -4}.get(mode, 0)
    for x, d in ((38, -4), (94, 4)):
        c.part([cap(x, 88, x + d, 106, 8, 7), box(x + d - 13, 108, x + d + 13, 122)], trim, shade=3)
    c.part([box(22, 20 + s + lift, 110, 94 + s + lift)], shell, shade=6)
    c.crease([cap(24, 44 + s + lift, 108, 44 + s + lift, .8), cap(24, 74 + s + lift, 108, 74 + s + lift, .8)], shell)
    lit = mode in ("open", "warn", "cut")
    c.part([box(48, 48 + s + lift, 84, 70 + s + lift)], DARK, shade=1)
    c.flat([ell(66, 59 + s + lift, 11, 8)], "#FFD86A" if lit else "#4A5260")
    if lit:
        c.flat([ell(66, 59 + s + lift, 6, 4.4)], "#FFFFFF")
    if c.fine and not lit and mode != "off":
        for ex in (59, 73):
            c.flat([ell(ex, 59+s+lift, 4.4, 5)], "#FFCF76")
            c.part([cap(ex-4, 57+s+lift, ex+4, 58+s+lift, 2.8)], "#78828C", shade=1)
        c.dot(83, 38+s+lift, "#FFAE3E", 3, 3)
    for k in range(8):   # Una fila de distritos en la frente.
        c.dot(30 + k * 9, 26 + s + lift, "#8AF08A" if (k + i) % 8 < 3 else "#4A5260", 4, 4)
        c.dot(30 + k * 9, 34 + s + lift, "#F0C848" if (k * 3 + i) % 8 < 2 else "#4A5260", 4, 4)
    for x in (30, 92):
        c.part([box(x, 78 + s + lift, x + 12, 88 + s + lift)], BRASS, shade=1)
    hands = {"idle": ((10, 78), (122, 78)), "warn": ((8, 20), (124, 20)), "slam": ((14, 114), (118, 114)), "cut": ((4, 48), (128, 48)), "open": ((6, 92), (126, 92)), "off": ((14, 104), (118, 104))}[mode if mode in ("idle", "warn", "slam", "cut", "open", "off") else "idle"]
    for (hx, hy), x in zip(hands, (22, 110)):
        c.part([cap(x, 40 + s + lift, (x + hx) / 2, (40 + hy) / 2 + s, 6, 5), cap((x + hx) / 2, (40 + hy) / 2 + s, hx, hy, 5, 5)], trim, shade=2)
        c.part([ell(hx, hy, 9, 8)], shell, shade=2)
    c.part([box(58, 10 + s + lift, 74, 20 + s + lift)], trim, shade=1)
    c.dot(63, 13 + s + lift, "#F07A5A" if mode != "off" else "#4A5260", 6, 4)
    return c.outline().image()


def volta(mode="hover", i=0):
    """Volta: una colibrí con antiparras y once años de café encima."""
    c = Canvas(76, 64)
    green, throat, coat = "#3AA06A", "#E84A7A", "#E8A83A"
    up = i % 2
    lean = {"dash": 10, "warn": -6, "zap": 2, "stun": 0, "asleep": 0}.get(mode, 0)
    cx, cy = 34 + lean * .4, 34
    if c.fine and mode not in ("stun", "asleep"):
        for j in range(2):
            x, y = 4 + 8*j, 9 + (i%2)*13 + 12*j
            c.part([cap(cx-5, cy-3, x, y, 4.6, 1.7)], ("#74C3BF", "#419C9E")[j])
            c.flat([cap(cx-6, cy-5, x, y, .8)], "#D4EBDE")
    if mode in ("stun", "asleep"):
        c.part([ell(36, 50, 15, 9)], green, shade=3)
        c.part([ell(38, 53, 10, 5)], coat, shade=2)
        c.part([poly((24, 48), (6, 44), (8, 56), (24, 55))], tint(green, .3), shade=1)
        c.part([ell(52, 47, 8.4, 7.6)], green, shade=2)
        c.flat([ell(53, 52, 6, 3)], throat)
        c.part([cap(59, 49, 74, 54, 1.4, .7)], INK, shade=0)
        c.flat([cap(51, 46, 56, 46, .8)] if mode == "asleep" else [cap(51, 44, 55, 48, .8), cap(55, 44, 51, 48, .8)], INK)
        if mode == "stun":
            for k in range(3):
                c.dot(44 + k * 8, 34 + (k + i) % 2 * 3, "#FFE46A", 3, 3)
        return c.outline().image()
    for d, col in ((-1, tint(green, .45)), (1, tint(green, .65))):   # Alas: a esa velocidad son una mancha.
        y = -24 if (up + (d > 0)) % 2 else 14
        c.flat([poly((cx - 2, cy - 4), (cx - 20 + d * 5, cy + y), (cx - 4 + d * 9, cy + y * 1.1), (cx + 6, cy - 2))], col)
    c.part([poly((cx - 8, cy + 6), (cx - 26, cy + 20), (cx - 18, cy + 22), (cx - 22, cy + 28), (cx - 2, cy + 14))], "#245E4A", shade=2)
    c.part([ell(cx, cy + 3, 10, 12)], green, shade=4)
    c.part([poly((cx - 7, cy + 1), (cx + 8, cy), (cx + 9, cy + 13), (cx - 6, cy + 15))], coat, shade=3)
    c.flat([cap(cx + 1, cy + 1, cx + 2, cy + 13, .7)], tint(coat, .3, (60, 20, 30)))
    hx, hy = cx + 8 + lean * .5, cy - 13
    c.part([ell(hx, hy, 8.6, 7.8)], green, shade=3)
    c.flat([ell(hx + 1, hy + 6, 6, 3.6)], throat)
    c.part([cap(hx + 7, hy + 1, hx + 25, hy + (4 if mode != "dash" else 1), 1.4, .6)], INK, shade=0)
    c.part([cap(hx - 6, hy - 4, hx + 6, hy - 4, 2)], "#5A3A2A", shade=0)
    c.part([ell(hx + 4, hy - 2, 4.2)], BRASS, shade=0)
    c.flat([ell(hx + 4, hy - 2, 2.8)], "#C8F4FF")
    c.dot(hx + 4, hy - 3, INK, 2, 3)
    for k in range(3):
        c.part([cap(hx - 4 + k * 3, hy - 7, hx - 9 + k * 3, hy - 14 - k, 1, .5)], throat, shade=0)
    if mode in ("warn", "zap"):
        c.flat(zig(cx - 14, cy - 18, cx + 26, cy - 24, 6, 4, i) + zig(cx - 16, cy + 18, cx + 18, cy + 24, 5, 4, i + 1), ARC)
    return c.outline().image()


def thunder(mode="idle", i=0):
    """El Trueno: un ave hecha de tormenta. Lo único sólido es el collar."""
    c = Canvas(176, 132)
    cloud, deep, light = "#5A6A98", "#3A4470", "#B8D8FF"
    s = sin(i * pi / 2)
    flap = {"idle": s * 12, "cry": -26, "strike": 24, "bound": 10 + s * 4, "free": s * 30 - 8}[mode]
    for d in (-1, 1):
        x = 88 + d * 14
        for k in range(5):
            t = k / 4
            tip = (88 + d * (40 + k * 11), 46 + flap * (1 - t * .3) + k * 10)
            c.part([cap(x, 56 + k * 4, tip[0], tip[1], 9 - k * .7, 2.4)], cloud if k % 2 else deep, shade=2)
        c.part([ell(88 + d * 26, 54 + flap * .3, 18, 12)], cloud, shade=4)
    for k in range(4):
        c.part([cap(84 + k * 3, 92, 74 + k * 9, 124 + s * 2, 6, 1.6)], deep if k % 2 else cloud, shade=1)
    c.part([ell(88, 72, 19, 26)], cloud, shade=6)
    c.flat([ell(88, 82, 11, 15)], tint(cloud, .25))
    hy = 34 + (4 if mode == "bound" else 0) - (8 if mode == "cry" else 0)
    c.part([cap(88, 56, 92, hy + 6, 10, 8)], cloud, shade=2)
    c.part([ell(95, hy, 12, 10)], cloud, shade=4)
    for k in range(4):
        c.part([cap(86 - k, hy - 6 + k * 2, 74 - k * 4, hy - 18 + k * 7, 2.4, .7)], light if k % 2 else deep, shade=0)
    c.part([poly((104, hy - 3), (122, hy + 4), (110, hy + 7), (102, hy + 6))], BRASS, shade=1)
    if mode == "cry":
        c.part([poly((104, hy + 6), (118, hy + 14), (102, hy + 11))], BRASS, shade=1)
    c.dot(98, hy - 4, "#FFFFFF", 6, 4)
    c.dot(101, hy - 3, "#F0C848" if mode != "bound" else "#8A94B8", 2, 2)
    c.flat(zig(70, 60, 60, 104, 5, 5, i) + zig(106, 62, 118, 102, 5, 5, i + 1), GLOW if (i % 2 or mode in ("cry", "strike", "free")) else light)
    if mode != "free":   # Collar de cobre, con sus cuatro trabas.
        c.part([ell(89, 56, 17, 6)], COPPER, shade=2)
        for x in (76, 85, 94, 102):
            c.part([box(x - 2, 52, x + 3, 61)], BRASS, shade=0)
        c.part([cap(74, 58, 60, 70, 2), cap(104, 58, 118, 70, 2)], IRON, shade=0)
    return c.outline().image()


def kade(mode="idle", i=0):
    """Ferro Kade: pavo real. La cola es un tablero de luces y el resto de él, también."""
    c = Canvas(150, 122)
    blue, coat, trim = "#2E5AC8", WINE, GOLD
    s = (0, 1, 2, 1)[i % 4]
    open_ = {"idle": .35, "walk": .3, "warn": .7, "fan": 1.0, "buy": .8, "shot": 1.0, "dark": 0, "fallen": 0}[mode]
    cx = 72
    if mode == "fallen":
        c.part([ell(66, 104, 26, 12)], coat, shade=4)
        c.part([cap(86, 98, 96, 84, 7, 5.6)], blue, shade=2)
        c.part([ell(98, 80 + s * .4, 8.6, 7.8)], blue, shade=2)
        if c.fine:
            for j in range(3):
                c.part([cap(94, 75, 78+j*4, 70-j*4, 1.2)], TEAL)
                c.part([ell(78+j*4, 70-j*4, 3.4, 2.6)], GOLD)
                c.dot(77+j*4, 69-j*4, "#399CC5", 3, 2)
        c.flat([cap(97, 79, 102, 79, .8)], INK)
        c.part([poly((105, 80), (113, 84), (104, 85))], BRASS, shade=0)
        for k in range(5):
            c.part([cap(44, 104, 8 + k * 3, 98 + k * 5, 2.4, 1.6)], TEAL, shade=1)
        c.part([cap(80, 100, 92, 108, 4, 3)], coat, shade=1)
        return c.outline().image()
    n = 9
    for k in range(n):   # La cola: nueve plumas con un electrodo cada una.
        if open_ > .5:
            a = pi * 1.5 + (k - (n - 1) / 2) * .34 * open_
            ex, ey = cx - 6 + cos(a) * 62, 66 + sin(a) * 53
        else:   # Cerrada, arrastra por el piso como una capa.
            ex, ey = 44 - k * 4.4, 78 + k * 4 - (k % 3) * 7 + (s if k % 2 else 0)
        c.part([cap(cx - 6, 74, ex, ey, 2.2, 1.8)], "#2A6A5E", shade=0)
        c.part([ell(ex, ey, 7, 8)], TEAL, shade=2)
        c.part([ell(ex, ey, 4, 4.6)], GOLD, shade=0)
        c.flat([ell(ex, ey, 2.2, 2.6)], GLOW if mode in ("fan", "shot", "buy") or (k + i) % 3 == 0 and mode != "dark" else blue)
    if mode in ("fan", "shot"):
        for k in range(n - 1):
            a1, a2 = (pi * 1.5 + (j - (n - 1) / 2) * .34 for j in (k, k + 1))
            c.flat(zig(cx - 6 + cos(a1) * 62, 66 + sin(a1) * 53, cx - 6 + cos(a2) * 62, 66 + sin(a2) * 53, 3, 3, i + k), ARC)
    step = (5, 0, -5, 0)[i % 4] if mode == "walk" else 0
    crouch = 10 if mode == "dark" else 0
    for x, d in ((66, -step), (78, step)):
        c.part([cap(x, 96, x + d, 112, 2.6, 2), cap(x + d - 2, 115, x + d + 7, 115.4, 2)], "#8A7A5A", shade=0)
    c.part([poly((58, 62 + crouch), (84, 60 + crouch), (90, 100), (52, 102))], coat, shade=6)
    c.flat([poly((72, 62 + crouch), (84, 61 + crouch), (82, 96), (76, 96))], "#F0E4D0")
    c.flat([cap(71, 62 + crouch, 75, 98, 1.2), cap(85, 62 + crouch, 84, 97, 1)], trim)
    for y in (70, 79, 88):
        c.dot(77, y + crouch * .6, trim, 3, 3)
    c.part([ell(60, 64 + crouch, 7, 5), ell(86, 63 + crouch, 6, 4.6)], trim, shade=2)
    hx, hy = 82 + (6 if mode == "warn" else 0) - (8 if mode == "dark" else 0), 34 + s * .5 + crouch * 1.6
    c.part([cap(74, 62 + crouch, hx - 2, hy + 8, 7, 5)], blue, shade=3)
    c.part([ell(hx, hy, 9, 8.2)], blue, shade=3)
    c.flat([ell(hx + 3, hy, 5, 4)], "#F4F4F0")
    c.part([poly((hx + 7, hy - 2), (hx + 17, hy + 2), (hx + 7, hy + 4))], BRASS, shade=0)
    for k in range(4):
        c.part([cap(hx - 3 + k * 2, hy - 7, hx - 9 + k * 5, hy - 17, .8)], "#2A6A5E", shade=0)
        c.part([ell(hx - 9 + k * 5, hy - 18, 2)], GOLD if mode != "dark" else TEAL, shade=0)
    c.part([ell(hx + 3, hy - 1, 3.6)], GOLD, shade=0)   # Monóculo con lamparita.
    c.flat([ell(hx + 3, hy - 1, 2.4)], "#FFFFFF")
    c.dot(hx + 3, hy - 2, INK, 2, 3)
    hand = {"idle": (98, 82), "walk": (96, 82), "warn": (50, 48), "fan": (108, 60), "buy": (104, 34), "shot": (112, 66), "dark": (hx + 6, hy + 14)}[mode]
    c.part([cap(84, 68 + crouch, (84 + hand[0]) / 2, (72 + hand[1]) / 2 + 3, 4.4, 4), cap((84 + hand[0]) / 2, (72 + hand[1]) / 2 + 3, *hand, 4, 3.2)], coat, shade=2)
    c.part([ell(*hand, 3)], blue, shade=0)
    if mode in ("idle", "walk", "fan"):
        c.part([cap(hand[0], hand[1] - 16, hand[0] + 2, 114, 1.4)], trim, shade=0)
        c.part([ell(hand[0], hand[1] - 18, 4)], GLOW, shade=0)
    return c.outline().image()


# --------------------------------------------------------------- efectos

def effects():
    out = {}
    for i in range(3):
        c = Canvas(26, 26)
        c.flat([ell(13, 13, 9 + i % 2)], "#4AA8E8")
        c.flat([ell(13, 13, 6)], ARC)
        c.flat([ell(12, 12, 3)], "#FFFFFF")
        c.flat(zig(3, 13 - i * 3, 23, 13 + i * 3, 4, 5, i), GLOW)
        out[f"fx/orb/{i}"] = c.image()
        z = Canvas(48, 14)   # Cable vivo que deja el Carrete, y suelo con corriente.
        z.flat(zig(0, 8, 48, 8, 8, 3, i), ARC)
        z.flat(zig(0, 9, 48, 9, 6, 2, i + 1), GLOW)
        out[f"fx/livewire/{i}"] = z.image()
    for i in range(2):
        p = Canvas(20, 34)
        p.part([ell(10, 10, 8, 9)], TEAL, shade=2)
        p.part([ell(10, 10, 5)], GOLD, shade=0)
        p.flat([ell(10, 10, 3)], GLOW if i else "#2E5AC8")
        p.part([cap(10, 18, 10, 33, 1)], "#2A6A5E", shade=0)
        out[f"fx/plume/{i}"] = p.outline().image()
        w = Canvas(60, 20)   # Donde va a caer el rayo.
        w.flat([ell(30, 14, 26 - i * 4, 4)], "#4A6AA8")
        w.flat([ell(30, 14, 18 - i * 4, 2.4)], ARC)
        out[f"fx/target/{i}"] = w.image()
    return out


def voltage_critters() -> dict:
    out = {f"rodman/{m}/{i}": rodman(m, i) for m, n in (("run", 4), ("raise", 2), ("live", 2)) for i in range(n)}
    for sign in ("plus", "minus"):
        out |= {f"polar-{sign}/{m}/{i}": polar(sign, m, i) for m, n in (("idle", 4), ("warn", 2), ("pull", 2)) for i in range(n)}
    out |= {f"jumper/{m}/{i}": jumper(m, i) for m, n in (("idle", 4), ("warn", 2), ("gone", 2)) for i in range(n)}
    out |= {f"shifter/{m}/{i}": shifter(m, i) for m, n in (("run", 4), ("warn", 1), ("slash", 1)) for i in range(n)}
    out |= {f"toll/{m}/{i}": toll(m, i) for m, n in (("fly", 4), ("bite", 4)) for i in range(n)}
    out |= {f"spool/{m}/{i}": spool(m, i) for m, n in (("roll", 4), ("warn", 2)) for i in range(n)}
    out |= {f"switcher/{m}/{i}": switcher(m, i) for m, n in (("idle", 4), ("warn", 2), ("slam", 1), ("cut", 2), ("open", 2), ("off", 1)) for i in range(n)}
    out |= {f"volta/{m}/{i}": volta(m, i) for m, n in (("hover", 4), ("warn", 2), ("dash", 2), ("zap", 2), ("stun", 2), ("asleep", 1)) for i in range(n)}
    out |= {f"thunder/{m}/{i}": thunder(m, i) for m, n in (("idle", 4), ("cry", 2), ("strike", 2), ("bound", 4), ("free", 4)) for i in range(n)}
    out |= {f"kade/{m}/{i}": kade(m, i) for m, n in (("idle", 4), ("walk", 4), ("warn", 1), ("fan", 2), ("buy", 2), ("shot", 1), ("dark", 2), ("fallen", 2)) for i in range(n)}
    return out | effects()


if __name__ == "__main__":
    from PIL import Image
    frames = voltage_critters()
    pick = [k for k in frames if k.endswith("/0") or k.startswith(("fx/", "thunder/", "kade/fan"))]
    sheet, x, y, row = Image.new("RGB", (1500, 1150), "#5A6A78"), 6, 6, 0
    for k in pick:
        im = frames[k]
        if x + im.width > 1490:
            x, y, row = 6, y + row + 6, 0
        sheet.paste(im, (x, y), im)
        x, row = x + im.width + 6, max(row, im.height)
    sheet.save("/tmp/volt.png")
