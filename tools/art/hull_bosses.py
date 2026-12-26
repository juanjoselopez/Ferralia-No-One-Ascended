"""Capítulo 9: Remache, los cuatro delegados y el Almirante Harrow."""
from math import cos, pi, sin

from hull import BRASS, CLOTH, DARK, FOAM, HOT, HULL, INK, NAVY, RUST, SPARK
from pixel import Canvas, cap, ell, poly
from quarry import box
from voltage import tint


def remache(mode="idle", i=0):
    """Remache: pelícano. El pico es la caja de herramientas; hoy pesa más que nunca."""
    c = Canvas(120, 108)
    white, bill, apron = "#E8E0D4", "#E8963A", "#7A4A34"
    s = (0, 1, 2, 1)[i % 4]
    step = (7, 0, -7, 0)[i % 4] if mode == "walk" else 0
    down = {"pick": 20, "tired": 14, "warn": -2}.get(mode, 0)
    for x, d in ((44, -step), (60, step)):
        c.part([cap(x, 82, x + d * .8, 97, 3, 2.6)], "#D87A34", shade=0)
        c.part([poly((x + d * .8 - 3, 100), (x + d * .8 + 2, 96), (x + d * .8 + 13, 101), (x + d * .8 + 12, 104), (x + d * .8 - 4, 104))], "#D87A34", shade=1)
    c.part([poly((32, 60 + s), (14, 74), (10, 84), (24, 82), (38, 78))], "#4A4454", shade=2)
    c.part([ell(52, 66 + s * .5 + down * .3, 23, 22)], white, shade=6)
    c.part([poly((50, 52 + down * .3), (74, 56 + down * .3), (74, 88), (46, 90))], apron, shade=3)
    c.crease([cap(56, 74, 72, 74, .8)], apron)
    c.rivets([(54, 58 + down * .3), (70, 60 + down * .3)], apron)
    hx, hy = 72 + (6 if mode == "warn" else 0) + (10 if mode == "pick" else 0), 28 + s * .6 + down * 1.3
    c.part([cap(62, 54 + down * .5, 58 + down * .2, 40 + down * .8, 7, 6), cap(58 + down * .2, 40 + down * .8, hx - 3, hy + 1, 6, 6)], white, shade=3)
    mask_up = mode in ("idle", "walk", "tired", "pick", "talk")
    tilt = {"spit": -6, "warn": -14, "pick": 14, "tired": 8}.get(mode, 3)
    full = 0 if mode in ("pick", "tired") else 9
    # La bolsa del pico: cuando está llena de remaches, cuelga.
    c.part([poly((hx + 4, hy + 3), (hx + 40, hy + 5 + tilt), (hx + 30, hy + 9 + full + tilt * .6), (hx + 14, hy + 13 + full), (hx + 4, hy + 10))], "#F0B45A", shade=3)
    if full:
        c.rivets([(hx + 13, hy + 12), (hx + 19, hy + 14), (hx + 24, hy + 12 + tilt * .3)], "#8A94A4")
    lift = -7 if mode == "spit" else 0
    c.part([poly((hx + 3, hy - 4), (hx + 24, hy - 1 + tilt * .5 + lift), (hx + 44, hy + 3 + tilt + lift), (hx + 41, hy + 8 + tilt + lift * .6), (hx + 4, hy + 4))], bill, shade=2)
    c.part([ell(hx, hy, 11, 10)], white, shade=3)
    for k in range(3):
        c.part([cap(hx - 7, hy - 6 + k * 2, hx - 15 - k, hy - 13 + k * 5, 1.6, .7)], "#E8C458", shade=0)
    c.part([cap(hx - 9, hy - 6, hx + 8, hy - 7, 1.4)], "#5A3A2E", shade=0)
    if mask_up:   # Máscara de soldar levantada.
        c.part([poly((hx - 7, hy - 9), (hx - 3, hy - 21), (hx + 11, hy - 20), (hx + 12, hy - 8))], DARK, shade=3)
        c.flat([box(hx, hy - 18, hx + 9, hy - 14)], "#5AA08A")
        c.dot(hx + 3, hy - 3, "#FFF6E6", 5, 5)
        c.dot(hx + 5, hy - 2, INK, 2, 3)
        c.flat([cap(hx + 2, hy - 4 + (1 if mode == "tired" else 0), hx + 9, hy - 5, .8)], INK)
    else:
        c.part([poly((hx - 8, hy - 9), (hx + 11, hy - 10), (hx + 13, hy + 7), (hx + 2, hy + 10), (hx - 6, hy + 6))], DARK, shade=3)
        c.part([box(hx, hy - 6, hx + 11, hy)], "#8AF0C8" if mode == "cut" else "#5AA08A", shade=0)
    hand = {"idle": (80, 78), "walk": (82, 76), "warn": (40, 28), "spit": (78, 76), "cut": (88, 26), "pick": (92, 96), "tired": (78, 94), "talk": (84, 68)}[mode]
    ex, ey = (56 + hand[0]) / 2 + 2, (60 + hand[1]) / 2 + 6
    c.part([cap(56, 60 + down * .4, ex, ey, 6, 5), cap(ex, ey, *hand, 5, 3.6)], white, shade=2)
    c.part([ell(*hand, 5)], apron, shade=1)
    if mode in ("cut", "warn", "walk", "idle"):   # El soplete.
        d = (4, -13) if mode in ("cut", "warn") else (13, 1)
        c.part([cap(*hand, hand[0] + d[0], hand[1] + d[1], 2.6)], BRASS, shade=1)
        tip = (hand[0] + d[0] * 1.3, hand[1] + d[1] * 1.3)
        if mode in ("cut", "warn"):
            c.flat([poly((tip[0] - 4, tip[1]), (tip[0], tip[1] - (16 if mode == "cut" else 8) - i % 2 * 3), (tip[0] + 4, tip[1]))], "#8AE4FF")
            c.flat([poly((tip[0] - 2, tip[1]), (tip[0], tip[1] - 8), (tip[0] + 2, tip[1]))], "#FFFFFF")
    return c.outline().image()


# ------------------------------------------------------- los delegados

def ostrich(mode="idle", i=0):
    """Espiga: avestruz de tierra adentro, sombrero de paja fina y un mortero que tira grano."""
    c = Canvas(96, 118)
    s = (0, 1)[i % 2]
    step = (8, 0, -8, 0)[i % 4] if mode == "walk" else 0
    for x, d in ((38, -step), (50, step)):
        c.part([cap(x, 72, x + d * .5 - 3, 92, 3, 2.2), cap(x + d * .5 - 3, 92, x + d, 110, 2.2, 1.8), cap(x + d, 113, x + d + 9, 113.6, 1.8)], "#D8A088", shade=0)
    c.part([ell(24, 58 + s, 9, 7), ell(18, 66 + s, 8, 6)], "#F4ECE0", shade=2)
    c.part([ell(42, 62 + s, 22, 17)], "#4A3A44", shade=5)
    c.part([poly((34, 50 + s), (62, 50 + s), (64, 70 + s), (36, 76 + s))], "#D8A83C", shade=3)
    c.flat([cap(49, 52 + s, 50, 72 + s, .8)], "#8A5A24")
    lean = 6 if mode == "shoot" else 0
    hx, hy = 64 + lean, 16 + s * .5 + (6 if mode == "hurt" else 0)
    c.part([cap(58, 54 + s, 63, 36, 4.6, 3.4), cap(63, 36, hx - 2, hy + 4, 3.4, 3.2)], "#D8A088", shade=1)
    c.part([cap(55, 50 + s, 63, 50 + s, 4)], "#F4ECE0", shade=1)
    c.part([ell(hx, hy, 7.4, 6.4)], "#D8A088", shade=2)
    c.part([poly((hx + 5, hy - 2), (hx + 16, hy + 2), (hx + 5, hy + 4))], "#E8963A", shade=0)
    c.dot(hx + 1, hy - 4, "#FFFFFF", 5, 5)
    c.dot(hx + 3, hy - 3, INK, 2, 3)
    c.part([cap(hx - 12, hy - 6, hx + 12, hy - 7, 1.8)], "#E8D08A", shade=1)
    c.part([ell(hx, hy - 9, 7, 4)], "#E8D08A", shade=2)
    c.flat([cap(hx - 6, hy - 7, hx + 7, hy - 7.6, 1)], "#8A3A2E")
    kick = -4 if mode == "shoot" else 0
    y = 58 + s
    c.part([cap(52, 58 + s, 62 + kick, y + 4, 4, 3)], "#4A3A44", shade=1)
    c.part([cap(58 + kick, y + 6, 82 + kick, y - 8 - (4 if mode in ("warn", "shoot") else 0), 5.4, 6.6)], BRASS, shade=3)
    c.flat([ell(83 + kick, y - 9 - (4 if mode in ("warn", "shoot") else 0), 3.6)], HOT if mode in ("warn", "shoot") else INK)
    return c.outline().image()


def gorilla(mode="idle", i=0):
    """Veleta: gorila de las alturas, abrigo con capucha y dos puños que cobran por separado."""
    c = Canvas(122, 100)
    s = (0, 1)[i % 2]
    fur, coat = "#5A5866", "#3E8A8E"
    up = mode in ("warn", "raise")
    for x in (44, 74):
        c.part([cap(x, 74, x + (x - 59) * .16, 90, 8, 7), cap(x - 3, 95, x + 9, 95.6, 4)], "#3A3444", shade=2)
    c.part([ell(58, 56 + s, 30, 26)], coat, shade=7)
    c.part([poly((46, 34 + s), (74, 34 + s), (68, 78), (54, 78))], "#E8E0D0", shade=2)
    c.crease([cap(60, 38 + s, 61, 76, .8)], "#E8E0D0")
    c.part([ell(60, 28 + s, 20, 17)], "#E8E0D0", shade=4)
    c.part([ell(63, 28 + s, 14, 13)], fur, shade=3)
    c.part([ell(68, 33 + s, 9.6, 7)], "#8A8694", shade=2)
    c.part([cap(56, 21 + s, 74, 21 + s, 3)], fur, shade=0)
    for x in (62, 70):
        c.dot(x, 24 + s, "#FFE8A0", 4, 3)
        c.dot(x + 2, 24 + s, INK, 2, 3)
    c.dot(67, 30 + s, INK, 2, 2)
    c.dot(72, 30 + s, INK, 2, 2)
    c.flat([cap(63, 37 + s, 74, 36.4 + s, .8)], INK)
    c.part([poly((46, 14 + s), (58, 4 + s), (60, 16 + s))], coat, shade=1)   # Una veleta en la capucha.
    c.flat([cap(58, 4 + s, 58, 0, .8)], BRASS)
    hands = ((18, 18), (104, 16)) if up else ((22, 88), (102, 90)) if mode == "shoot" else ((16, 78 + s), (104, 78 + s))
    for (hx, hy), x in zip(hands, (34, 82)):
        ex = (x + hx) / 2 + (-7 if x < 58 else 7)
        c.part([cap(x, 46 + s, ex, (46 + hy) / 2, 10, 9), cap(ex, (46 + hy) / 2, hx, hy, 9, 8)], coat, shade=4)
        c.part([ell(hx, hy, 11, 10)], BRASS, shade=4)
        c.part([ell(hx, hy, 5)], DARK, shade=1)
    return c.outline().image()


def toucan(mode="idle", i=0):
    """Alto Vitral: tucán de vidrieras. Mira por encima del pico, que es donde lleva la lente."""
    c = Canvas(106, 92)
    s = (0, 1)[i % 2]
    black, coat = "#2A2638", "#8A3A6A"
    step = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0
    for x, d in ((36, -step), (46, step)):
        c.part([cap(x, 68, x + d, 82, 2, 1.8), cap(x + d - 2, 85, x + d + 8, 85.4, 1.8)], "#7A9ABE", shade=0)
    c.part([poly((24, 48 + s), (6, 72), (4, 82), (16, 80), (32, 66))], black, shade=2)
    c.part([ell(40, 52 + s, 17, 19)], black, shade=4)
    c.part([poly((36, 40 + s), (56, 42 + s), (56, 66 + s), (38, 70 + s))], coat, shade=3)
    c.flat([cap(52, 42 + s, 52, 66 + s, .9)], "#F0C858")
    hx, hy = 50, 24 + s
    c.part([cap(44, 42 + s, hx - 2, hy + 4, 9, 8)], black, shade=2)
    c.flat([ell(hx + 1, hy + 10, 8, 7)], "#FFF6E0")
    c.part([ell(hx, hy, 11, 10)], black, shade=3)
    c.flat([ell(hx + 4, hy, 5.4)], "#5AC0D8")
    c.dot(hx + 2, hy - 3, "#FFFFFF", 5, 5)
    c.dot(hx + 4, hy - 2, INK, 2, 3)
    up = -4 if mode in ("warn", "shoot") else 0
    c.part([poly((hx + 8, hy - 7 + up * .4), (hx + 30, hy - 10 + up), (hx + 47, hy - 2 + up), (hx + 49, hy + 6 + up), (hx + 38, hy + 4 + up), (hx + 9, hy + 6))], "#F0A03A", shade=4)
    c.flat([poly((hx + 38, hy - 7 + up), (hx + 47, hy - 2 + up), (hx + 49, hy + 5 + up), (hx + 42, hy + 3 + up))], "#C83A34")
    c.flat([poly((hx + 14, hy - 7 + up * .5), (hx + 26, hy - 9 + up * .8), (hx + 27, hy - 5 + up * .8), (hx + 14, hy - 3 + up * .5))], "#8AC858")
    c.part([ell(hx + 25, hy - 15 + up, 7, 7)], BRASS, shade=1)   # La lente.
    c.flat([ell(hx + 25, hy - 15 + up, 5)], "#FFFFFF" if mode == "shoot" else "#8AE4F0")
    c.part([cap(48, 50 + s, 60, 58 + s, 4, 3)], coat, shade=1)
    c.part([box(58, 53 + s, 68, 63 + s)], "#5A7AA8", shade=1)
    c.flat([poly((60, 55 + s), (66, 55 + s), (63, 61 + s))], "#F0A8C8")
    return c.outline().image()


def crab(mode="idle", i=0):
    """Puerto Salvia: cangrejo del puerto. Vino en secreto y no sabe dónde poner las pinzas."""
    c = Canvas(120, 82)
    s = (0, 1)[i % 2]
    red, coat = "#D8603E", "#3E8A9A"
    wig = (3, 0, -3, 0)[i % 4]
    for d in (-1, 1):
        for k in range(3):
            x = 60 + d * (20 + k * 7)
            c.part([cap(x - d * 6, 56, x + d * 6, 58 + k * 2 + (wig if (k + (d > 0)) % 2 else -wig) * .4, 3, 2.4), cap(x + d * 6, 58 + k * 2, x + d * (10 - k * 2), 77, 2.4, 1.2)], red, shade=0)
    c.part([ell(60, 50 + s, 29, 20)], red, shade=6)
    c.part([poly((36, 52 + s), (84, 52 + s), (80, 68 + s), (40, 68 + s))], coat, shade=3)
    c.flat([cap(60, 54 + s, 60, 67 + s, .9)], "#E8C458")
    c.rivets([(54, 57 + s), (64, 57 + s)], "#E8C458")
    c.crease([cap(42, 38 + s, 52, 34 + s, .8), cap(68, 34 + s, 78, 38 + s, .8)], red)
    for x in (52, 68):
        c.part([cap(x, 34 + s, x + (x - 60) * .3, 20 + s, 2, 1.8)], red, shade=0)
        c.part([ell(x + (x - 60) * .3, 18 + s, 5)], "#FFF6E6", shade=0)
        c.dot(x + (x - 60) * .3 + 1, 16 + s, INK, 2, 4)
    c.flat([cap(54, 45 + s, 66, 45 + s, .8)], INK)
    c.part([cap(48, 32 + s, 72, 31 + s, 2)], "#E8D49A", shade=0)
    out = {"idle": (0, 0), "walk": (0, 0), "warn": (-6, -14), "shoot": (8, -6), "hurt": (-4, 4)}[mode if mode in ("idle", "walk", "warn", "shoot", "hurt") else "idle"]
    for d in (-1, 1):
        x, y = 60 + d * (43 + out[0]), 36 + out[1] + s
        c.part([cap(60 + d * 27, 48 + s, x - d * 4, y + 6, 4.6, 4)], red, shade=1)
        gap = 6 if mode in ("warn", "shoot") else 3
        c.part([poly((x - 8, y + 6), (x - 11, y - 8), (x - gap * .5, y - 16), (x - 1, y - 2))], tint(red, .1), shade=3)
        c.part([poly((x + 8, y + 6), (x + 11, y - 8), (x + gap, y - 16), (x + 1, y - 2))], tint(red, .1), shade=3)
        c.part([ell(x, y + 5, 9, 6)], tint(red, .1), shade=2)
        if mode == "shoot":
            c.flat([ell(x, y - 8, 5)], "#8AE0F0")
            c.flat([ell(x - 1, y - 10, 2)], "#FFFFFF")
    return c.outline().image()


# ------------------------------------------------------------- el Almirante

def harrow(mode="idle", i=0):
    """Almirante Harrow: morsa. Le pesan las medallas y ninguna es de una guerra que haya pasado."""
    c = Canvas(156, 136)
    skin, coat, gold = "#9A7060", "#26365E", "#E8B84A"
    s = (0, 1, 2, 1)[i % 4]
    if mode == "fallen":   # Sentado contra el timón, con la gorra en la mano.
        c.part([ell(70, 104, 42, 28)], coat, shade=8)
        c.part([poly((64, 78), (86, 80), (92, 124), (66, 124))], CLOTH, shade=2)
        for x in (44, 96):
            c.part([cap(x, 124, x + 14, 127, 9, 7)], "#1A2440", shade=2)
        c.part([ell(76, 64 + s * .4, 25, 21)], skin, shade=6)
        c.part([ell(88, 72 + s * .4, 16, 10)], "#C89C88", shade=3)
        for x in (82, 94):
            c.part([cap(x, 78, x + 1, 92, 2.8, 1)], "#F4ECD8", shade=1)
        c.flat([cap(76, 60, 84, 61, .9), cap(92, 60, 98, 60, .9)], INK)
        c.dot(97, 65, INK, 5, 3)
        c.part([cap(98, 92, 116, 110, 9, 7)], coat, shade=2)
        c.part([ell(122, 112, 15, 6)], coat, shade=2)
        c.part([ell(122, 106, 11, 6)], "#F0EAD8", shade=2)
        return c.outline().image()
    step = (7, 0, -7, 0)[i % 4] if mode == "walk" else 0
    lean = {"charge": 16, "warn": -8, "slide": -10, "slam": 8}.get(mode, 0)
    low = {"charge": 6, "slam": 6, "slide": 3}.get(mode, 0)
    for x, d in ((54, -step), (84, step)):
        c.part([cap(x, 106, x + d, 118, 9, 8), cap(x + d - 5, 126, x + d + 11, 126.6, 5)], "#1A2440", shade=2)
    c.part([poly((40, 84), (18, 112), (30, 118), (48, 108))], coat, shade=2)   # Faldón.
    c.part([ell(68 + lean * .4, 80 + s * .5 + low, 38, 37)], coat, shade=9)
    c.part([poly((74 + lean * .5, 50 + low), (92 + lean * .5, 54 + low), (98 + lean * .3, 112), (78 + lean * .3, 114))], CLOTH, shade=2)
    for k in range(3):
        c.part([ell(74 + lean * .4, 70 + k * 14 + low, 2.4)], gold, shade=0)
    for k in range(6):   # Medallas: dos filas.
        x, y = 44 + k % 3 * 9 + lean * .4, 66 + k // 3 * 13 + low
        c.flat([box(x - 2, y - 4, x + 3, y + 1)], ("#C8443A", "#4A8ACA", "#5AA06A")[k % 3])
        c.part([ell(x + .5, y + 4, 3.2)], gold, shade=0)
    c.flat([cap(38 + lean * .4, 100 + low, 100 + lean * .4, 98 + low, 1.6)], gold)
    hx, hy = 82 + lean, 38 + s * .6 + low * 1.4
    c.part([ell(hx, hy, 25, 22)], skin, shade=6)
    for x in (hx + 4, hx + 16):
        c.dot(x, hy - 7, "#FFF6E6", 5, 5)
        c.dot(x + 2, hy - 6, INK, 2, 3)
    c.flat([cap(hx + 2, hy - 9, hx + 9, hy - (7 if mode != "salute" else 10), 1.2), cap(hx + 15, hy - (7 if mode != "salute" else 10), hx + 22, hy - 9, 1.2)], "#5A3A30")
    c.part([cap(hx - 22, hy - 13, hx + 24, hy - 12, 3)], "#141C34", shade=0)   # Gorra de almirante.
    c.part([poly((hx - 22, hy - 14), (hx - 20, hy - 26), (hx + 4, hy - 32), (hx + 24, hy - 25), (hx + 22, hy - 13))], CLOTH, shade=4)
    c.flat([cap(hx - 21, hy - 15, hx + 22, hy - 14, 1.4)], gold)
    c.part([ell(hx + 6, hy - 21, 4)], gold, shade=1)
    c.part([ell(38 + lean * .4, 56 + low, 12, 7), ell(96 + lean * .7, 58 + low, 9, 6)], gold, shade=2)   # Charreteras.
    for k in range(4):
        c.flat([cap(30 + k * 5 + lean * .4, 60 + low, 30 + k * 5 + lean * .4, 66 + low, .9)], gold)
    hand = {"idle": (118, 92), "walk": (118, 92), "point": (134, 48), "warn": (36, 26), "slam": (134, 116), "charge": (126, 88), "slide": (28, 66), "wheel": (126, 76), "salute": (108, 26)}[mode]
    shoulder = (94 + lean * .6, 66 + low)
    ex, ey = (shoulder[0] + hand[0]) / 2, (shoulder[1] + hand[1]) / 2 + (8 if mode != "salute" else 12)
    c.part([cap(*shoulder, ex, ey, 11, 10), cap(ex, ey, *hand, 10, 8)], coat, shade=3)
    c.flat([cap(hand[0] - 6, hand[1] - 6, hand[0] - 5, hand[1] + 7, 1.6)], gold)
    c.part([ell(hand[0] + 3, hand[1] + 1, 7.4)], CLOTH, shade=2)
    if mode in ("idle", "walk", "point", "warn", "slam", "charge"):   # Bastón de mando.
        tip = {"idle": (hand[0] + 6, 128), "walk": (hand[0] + 6, 128), "point": (150, 41), "warn": (10, 8), "slam": (152, 128), "charge": (150, 82)}[mode]
        c.part([cap(hand[0] + 2, hand[1] - 2, *tip, 2.2, 1.8)], "#6A3A2E", shade=0)
        c.part([ell(*tip, 4)], HOT if mode in ("point", "warn") else gold, shade=1)
    # El hocico y los colmillos van encima de todo: son lo primero que se ve de él.
    for x in (hx + 7, hx + 19):
        c.part([cap(x, hy + 13, x + 2, hy + 33, 3.6, 1.2)], "#F4ECD8", shade=1)
    c.part([ell(hx + 5, hy + 10, 10, 8), ell(hx + 20, hy + 10, 10, 8)], "#C89C88", shade=3)
    c.dot(hx + 11, hy + 1, INK, 7, 4)
    for x, y in ((0, 8), (4, 12), (8, 8), (17, 8), (21, 12), (25, 8)):
        c.dot(hx + x, hy + y, "#6A4438", 2, 1)
    return c.outline().image()


def helm(i=0):
    """El timón de la Capitana."""
    c = Canvas(66, 82)
    c.part([box(27, 40, 39, 82)], "#6A3E2E", shade=2)
    c.part([box(18, 74, 48, 82)], "#6A3E2E", shade=1)
    a0 = i * pi / 8
    for k in range(8):
        a = a0 + k * pi / 4
        c.part([cap(33 + cos(a) * 8, 32 + sin(a) * 8, 33 + cos(a) * 29, 32 + sin(a) * 29, 2)], "#8A5A3A", shade=0)
    for k in range(32):
        a = k * pi / 16
        c.part([cap(33 + cos(a) * 20, 32 + sin(a) * 20, 33 + cos(a + .24) * 20, 32 + sin(a + .24) * 20, 2.6)], "#8A5A3A", shade=0, line=0)
    c.part([ell(33, 32, 7)], BRASS, shade=2)
    return c.outline().image()


BUYERS = {"ostrich": ostrich, "gorilla": gorilla, "toucan": toucan, "crab": crab}


def hull_bosses() -> dict:
    out = {f"remache/{m}/{i}": remache(m, i) for m, n in (("idle", 4), ("walk", 4), ("warn", 2), ("spit", 1), ("cut", 2), ("pick", 2), ("tired", 2), ("talk", 1)) for i in range(n)}
    for name, draw in BUYERS.items():
        out |= {f"{name}/{m}/{i}": draw(m, i) for m, n in (("idle", 2), ("walk", 4), ("warn", 2), ("shoot", 1), ("hurt", 1)) for i in range(n)}
    out |= {f"harrow/{m}/{i}": harrow(m, i) for m, n in (("idle", 4), ("walk", 4), ("point", 2), ("warn", 1), ("slam", 1), ("charge", 2), ("slide", 2), ("wheel", 2), ("salute", 1), ("fallen", 4)) for i in range(n)}
    return out | {f"prop/helm/{i}": helm(i) for i in range(2)}


if __name__ == "__main__":
    from hull import show
    frames = {k: v for k, v in hull_bosses().items() if k.endswith("/0") or k in ("remache/walk/2", "harrow/walk/2")}
    show(frames, "/tmp/hull.png", (1300, 1100))
