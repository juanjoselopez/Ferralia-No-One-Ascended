"""Rediseño: la Central Eléctrica y sus jefes."""
from lindo import *
MODS = ['voltage']
COPPER, BRASS, IRON, DARK, PALE = "#D07A40", "#E0AC44", "#6E7AA0", "#3C4060", "#E4E4F0"
ARC, GLOW = "#7ADCFF", "#F0FFFF"
SKIN, BONE = "#D8A078", "#F2E8D4"

def bolt(x1, y1, x2, y2, n=3, wide=3, seed=0, r=1.1):
    """Rayo dibujado: un solo zigzag que se afina."""
    L = hypot(x2 - x1, y2 - y1) or 1; u, v = -(y2 - y1) / L, (x2 - x1) / L
    P = [(x1 + (x2 - x1) * k / n + (0 if k in (0, n) else (wide if (k + seed) % 2 else -wide)) * u, y1 + (y2 - y1) * k / n + (0 if k in (0, n) else (wide if (k + seed) % 2 else -wide)) * v) for k in range(n + 1)]
    return [cap(*P[k], *P[k + 1], r * (1 - .5 * k / n), r * (1 - .5 * (k + 1) / n)) for k in range(n)]

def spark(c, *a, **k):
    m = c.mask(bolt(*a, **k)); c.paint(ring(m) & (c.px[..., 3] == 0), rgb("#3A8AE0")); c.paint(m, rgb(GLOW))

def boots(c, x, y, col=DARK):
    c.part([loop((x - 3.4, y), (x - 3.4, y - 5), (x + 2, y - 5.4), (x + 6.6, y - 2), (x + 6.6, y), n=4)], col, shade=2)

def legs(c, x1, x2, y0, y1, step, cloth, boot, r=3.2):
    for x, d, far in ((x2, step, 1), (x1, -step, 0)):
        q = ramp(cloth)[2] if far else cloth; q = "#%02X%02X%02X" % q if far else q
        ky = (y0 + y1 - 5) / 2; c.part([cap(x, y0, x + d * .55 + 1, ky, r, r * .86), cap(x + d * .55 + 1, ky, x + d, y1 - 4, r * .86, r * .74)], q, shade=2)
        boots(c, x + d, y1, boot if not far else "#%02X%02X%02X" % ramp(boot)[2])

def rodman(mode="run", i=0):
    c = Canvas(48, 82); step = (5, 0, -5, 0)[i % 4] if mode == "run" else 0; b = (0, 1)[i % 2]; up = -10 if mode in ("raise", "live") else 0; O = "#D09A44"; live = mode == "live"
    legs(c, 21, 28, 60 + b, 79.6, step, "#5A5478", "#3C3A54")
    c.part([cap(9, 66 + b + up, 9, 10 + b + up, 1.5)], COPPER, shade=1)
    for k in range(3): c.part([loop((4, 24.6 + k * 8 + b + up), (6, 22.4 + k * 8 + b + up), (12, 22.4 + k * 8 + b + up), (14, 24.6 + k * 8 + b + up), (9, 26 + k * 8 + b + up), n=4)], PALE, shade=1)
    c.part([ell(9, 9 + b + up, 3.4)], BRASS, shade=1); c.part([cap(9, 6 + b + up, 9, 3 + b + up, .9, .4)], BRASS, shade=0)
    m = c.part([loop((14, 65 + b), (15, 52 + b), (17, 43 + b), (24, 40 + b), (31, 43 + b), (34, 53 + b), (36, 65 + b), (25, 67 + b), n=5)], O, shade=5)     # impermeable
    c.crease(cur([(27, 43 + b, .5), (27.6, 54 + b, .5), (28, 66 + b, .5)]), O, clip=m); c.on("#F0F4FF", 4, m, poly((12, 60 + b), (38, 60 + b), (38, 62 + b), (12, 62 + b)))
    for y in (47, 53): c.dot(30, y + b, "#5A3E3A", 2, 2)
    c.part([cap(16, 55 + b, 33, 55 + b, 1.3)], "#6A4634", shade=0); c.part([ell(26, 55 + b, 1.8)], BRASS, shade=0)
    c.part([loop((15, 36 + b), (17, 28 + b), (25, 25 + b), (33, 29 + b), (34, 37 + b), (28, 43 + b), (18, 42 + b))], O, shade=3)     # capucha
    c.part([loop((20, 36 + b), (22, 30 + b), (29, 29 + b), (35, 32 + b), (35, 38 + b), (28, 41 + b), (22, 40 + b), n=5)], IRON, shade=2)     # careta
    c.flat([poly((24, 33 + b), (35, 33 + b), (35, 36.6 + b), (24, 36.6 + b))], INK); c.dot(28, 34 + b, ARC if live else "#FFD24A", 4, 2); c.dot(30, 34 + b, "#FFFFFF", 1, 2)
    c.crease([cap(26, 39 + b, 33, 38.6 + b, .5)], IRON)
    c.part([cap(19, 47 + b, 13, 53 + b + up * .3, 3.2, 2.8), cap(13, 53 + b + up * .3, 10, 49 + b + up, 2.8, 2.4)], O, shade=1); c.part([ell(9.4, 49 + b + up, 2.9)], "#6A4634", shade=1)
    if live: spark(c, 9, 0, 9, 9, 2, 2, i); spark(c, 10, 6, 22, 26, 3, 3, i); spark(c, 5, 8, 1, 22, 2, 2, i + 1)
    return c.outline().image()

def polar(sign, mode="idle", i=0):
    c = Canvas(40, 44); C = "#F0685A" if sign == "plus" else "#5496F0"; b = (0, 1, 0, -1)[i % 4]; l = 5 if mode == "pull" else -3 if mode == "warn" else 0; q = l * .3
    for x, d in ((15, -1), (25, 1)): c.part([cap(x, 34 + b, x + d * 2, 38, 1.8, 1.5)], DARK, shade=0); c.part([loop((x + d * 2 - 3, 42), (x + d * 2 - 2, 38.4), (x + d * 2 + 3, 38.6), (x + d * 2 + 4, 42), n=3)], DARK, shade=1)
    for d in (-1, 1):     # herradura del imán
        x = 20 + d * 11
        c.part(cur([(20 + d * 7 + q, 20 + b, 4.6), (20 + d * 10.6 + l * .6, 14 + b, 4.3), (x + l, 10 + b, 4.1)]), C, shade=2); c.part([poly((x - 4.3 + l, 3 + b), (x + 4.3 + l, 3 + b), (x + 4.3 + l, 10 + b), (x - 4.3 + l, 10 + b))], PALE, shade=2)
    m = c.part([loop((7 + q, 25 + b), (10 + q, 16 + b), (20 + q, 13.6 + b), (30 + q, 16 + b), (33 + q, 25 + b), (28 + q, 34 + b), (20 + q, 36 + b), (12 + q, 34 + b))], C, shade=5)
    c.flat([ell(20 + q, 30 + b, 5.4, 4.6)], ramp(C)[1], clip=m); c.flat([cap(16.6 + q, 30 + b, 23.4 + q, 30 + b, 1)] + ([cap(20 + q, 26.8 + b, 20 + q, 33.2 + b, 1)] if sign == "plus" else []), "#FFFFFF")
    for x in (13, 22):
        ex, ey = round(x + l * .5), 18 + b; c.dot(ex - 1, ey - 1, INK, 7, 6); c.dot(ex, ey, "#FFF6E4", 5, 4); c.dot(ex + (3 if l >= 0 else 1), ey, INK, 2, 3); c.dot(ex + (3 if l >= 0 else 1), ey, "#FFFFFF")
        if mode != "idle": c.dot(ex - 1, ey - 1, ramp(C)[2], 7, 1); c.dot(ex + (0 if x > 20 else 3), ey, INK, 3, 1)
    if mode != "idle": spark(c, 10 + l, 3 + b, 30 + l, 3 + b, 5, 2, i, r=.9)
    return c.outline().image()

def jumper(mode="idle", i=0):
    c = Canvas(46, 44); s = sin(i * pi / 2)
    if mode == "gone":
        spark(c, 6, 22 + s * 2, 40, 22 - s * 2, 6, 6, i, r=1.4); spark(c, 14, 12, 30, 32, 4, 3, i + 1); c.flat([ell(23, 22, 5 + s)], ARC); c.flat([ell(23, 22, 3 + s)], "#FFFFFF"); return c.image()
    V, w = "#6A4E94", mode == "warn"
    for d in (-1, 1):
        for k, (a, r) in enumerate(((-.5, 17), (.1, 18), (.75, 17))):
            t = s * (1 if k % 2 else -1) * 1.2; r += 2 if w else 0; ex, ey = 23 + d * cos(a) * r, 25 + sin(a) * r * .9 + t; kx, ky = 23 + d * cos(a) * r * .66, 25 + sin(a) * r * .9 - 5 + t
            c.part(cur([(23 + d * 7, 24, 1.7), (kx, ky, 1.5), (ex, ey, .9)], 5), COPPER, shade=1); c.dot(ex - 1, ey - 1, GLOW, 2, 2)
    for x in (19.6, 26.4): c.part([cap(x, 13, x, 5.6, 1.4)], BRASS, shade=0, light=1)
    c.part([loop((15.4, 17), (16, 11.6), (30, 11.6), (30.6, 17), n=4)], PALE, shade=2)
    m = c.part([loop((12, 25), (14, 17.6), (23, 15), (32, 17.6), (34, 25), (30, 33), (23, 35), (16, 33))], V, shade=5)
    for x in (16, 25): c.dot(x - 1, 20, INK, 7, 6); c.dot(x, 21, "#FFFFFF" if w else "#FFE88A", 5, 4); c.dot(x + 2, 22, INK, 2, 3)
    if w: c.dot(15, 20, ramp(V)[3], 3, 1); c.dot(28, 20, ramp(V)[3], 4, 1)
    c.flat([poly((17, 28), (30, 28), (28, 32 if w else 30.6), (19, 32 if w else 30.6))], INK, clip=m)
    for x in (18, 21, 24, 27): c.dot(x, 28, GLOW, 2, 2)
    if w: spark(c, 5, 10, 41, 8, 6, 4, i)
    return c.outline().image()

def shifter(mode="run", i=0):
    """Guardia de gala hecho de luz: tricornio, casaca con cola y sable."""
    c = Canvas(56, 68); step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; b = (0, 1)[i % 2]; S, L, N, G = "#3E72C0", "#A8ECFF", "#2C3A6C", "#F0C04C"
    legs(c, 25, 31, 45 + b, 65, step, "#E4F0FF", N, 2.9)
    c.part([poly((19, 40 + b), (11 - step * .3, 57 + b), (19, 54 + b), (24, 48 + b))], N, shade=2)
    m = c.part([loop((17, 49 + b), (20, 38 + b), (19, 29 + b), (24, 26 + b), (33, 26 + b), (38, 30 + b), (36, 39 + b), (39, 49 + b), (28, 51 + b), n=5)], S, shade=5)
    c.flat([poly((28, 26 + b), (34, 26 + b), (35, 39 + b), (31, 39 + b))], ramp("#E4F0FF")[3], clip=m); c.flat(cur([(27.6, 27 + b, .7), (30, 38 + b, .7), (31, 50 + b, .6)]), G, clip=m)
    for y in (31, 36): c.dot(25, y + b, G, 2, 2)
    c.part([cap(19, 41 + b, 36, 41 + b, 1.3)], "#FFFFFF", shade=0); c.part([ell(31, 41 + b, 1.9)], G, shade=0)
    c.part([ell(20.6, 29 + b, 4, 2.8)], G, shade=1)
    c.part([loop((20, 18 + b), (22, 12 + b), (30, 11 + b), (35, 14.6 + b), (38, 18 + b), (43, 20 + b), (43, 22.6 + b), (37, 24.4 + b), (28, 25 + b), (22, 23 + b))], L, shade=3); c.part([ell(42.6, 20 + b, 1.5, 1.2)], N, shade=0); c.part([loop((20, 17 + b), (17, 21 + b), (18, 26 + b), (22, 25 + b), (24, 19 + b), n=4)], "#6CBCE8", shade=1)
    c.part([poly((25, 24 + b), (35, 23 + b), (36, 28 + b), (31, 30 + b), (27, 28 + b))], "#FFFFFF", shade=1)
    eye(c, 30, 16 + b, "#3E9CF0", 4, 3); c.flat([cap(36, 22.6 + b, 41, 22 + b, .5)], "#3A6AA8"); c.dot(30, 14 + b, N, 5, 1)
    c.part([loop((13, 9 + b), (20, 8 + b), (25, 4.6 + b), (32, 4.6 + b), (37, 9 + b), (44, 11 + b), (36, 14 + b), (22, 14.4 + b), n=5)], N, shade=3); c.flat(cur([(15, 10.6 + b, .7), (27, 13 + b, .8), (42, 11.4 + b, .6)]), G)
    c.part([loop((22, 5 + b), (19, -1 + b), (24, .5 + b), (28, 5 + b), n=5)], G, shade=1)
    hand = {"run": (43, 40 + b), "warn": (13, 21 + b), "slash": (48, 36 + b)}[mode]; tip = {"run": (50, 13), "warn": (2, 2), "slash": (55, 55)}[mode]
    if mode == "slash": k = c.mask([loop((41, 10), (52, 20), (56, 36), (54, 54), (50, 36), n=6)]); c.paint(k, rgb(ARC)); c.paint(shift(k, 1, 0) & k & c.mask([loop((44, 12), (54, 22), (57, 36), (55, 52), (53, 36), n=6)]), rgb("#FFFFFF"))
    c.part(cur([(*hand, 1.5), ((hand[0] + tip[0]) / 2 + 1, (hand[1] + tip[1]) / 2, 1.5), (*tip, .4)]), GLOW, shade=0); c.part([cap(hand[0] - 2, hand[1] - 3, hand[0] + 4, hand[1] - 2, 1)] if mode == "run" else [cap(hand[0] - 3, hand[1] + 1, hand[0] + 1, hand[1] - 4, 1)], G, shade=0)
    e = ((33 + hand[0]) / 2 - 1, (31 + b + hand[1]) / 2 + 3); c.part([cap(32, 31 + b, *e, 3.2, 2.8), cap(*e, *hand, 2.8, 2.2)], S, shade=1); c.part([ell(*hand, 2.6)], "#FFFFFF", shade=1)
    return c.outline().image()

def toll(mode="fly", i=0):
    c = Canvas(38, 38); w = (-6, 0, 5, 0)[i % 4]; bite = mode == "bite"
    for d in (-1, 1):
        x = 19 + d * 9; c.part([loop((x, 17), (x + d * 4, 8 + w), (x + d * 9, 6 + w), (x + d * 9, 13 + w * .6), (x + d * 4, 18 + w * .2), n=4)], "#C4E4F8", shade=2)
    for d in (-1, 1): c.part(cur([(19 + d * 5, 30, 1.3), (19 + d * 9, 32, 1.2), (19 + d * 7.6, 36.6, .5)], 4), IRON, shade=0)
    c.part([cap(19, 9, 19, 5.6, 1.5)], IRON, shade=0); c.part([ell(19, 5, 2.4, 1.8)], BRASS, shade=0)
    c.part([loop((8, 20), (10, 11), (19, 8), (28, 11), (30, 20), (27, 30), (19, 33), (11, 30))], BRASS, shade=5); c.part([ell(19, 17.4, 8.2, 7.8)], "#FFF6E0", shade=1)
    for k in range(5): a = pi + k * pi / 4; c.dot(18.6 + cos(a) * 6.4, 16.8 + sin(a) * 6, "#8A6A5A", 1, 1)
    for x in (13, 22): c.dot(x, 14, INK, 3, 5); c.dot(x, 14, "#FFFFFF", 1, 2); (c.dot(x + (1 if x < 18 else 0), 14, "#E0483C", 2, 1) if bite else 0)
    a = -pi * .9 + (i % 4) * .5 + (1 if bite else 0); c.flat([cap(19, 21, 19 + cos(a) * 5, 21 + sin(a) * 5, .8)], "#E0483C"); c.dot(18, 20, INK, 2, 2)
    c.dot(13, 26, INK, 13, 5)
    for k in range(3): c.dot(14 + k * 4, 27, "#FF7A50" if bite else "#8AF08A", 3, 3); c.dot(14 + k * 4 + (i + k) % 3, 27 + (i + k) % 2 * 2, INK)
    if bite: c.flat([poly((15, 31.4), (17.6, 31.4), (16.2, 35)), poly((20.4, 31.4), (23, 31.4), (21.8, 35))], BONE)
    return c.outline().image()

def spool(mode="roll", i=0):
    c = Canvas(48, 48); a = i * pi / 4; W = "#A06A44"; w = mode == "warn"
    m = c.part([ell(24, 24, 21)], W, shade=5); c.flat([ell(24, 24, 17.4)], ramp(W)[1]); c.crease([cap(24 + cos(a + k * pi / 3) * 17, 24 + sin(a + k * pi / 3) * 17, 24 + cos(a + k * pi / 3) * 21, 24 + sin(a + k * pi / 3) * 21, .5) for k in range(6)], W, clip=m)
    m = c.part([ell(24, 24, 16)], COPPER, shade=4)
    for r in (13.4, 10.8): c.paint(c.mask([ell(24, 24, r)]) & ~c.mask([ell(24, 24, r - .9)]), ramp(COPPER)[1])
    for k in range(3): q = a + k * 2 * pi / 3; c.flat([cap(24 + cos(q) * 12, 24 + sin(q) * 12, 24 + cos(q + .5) * 12, 24 + sin(q + .5) * 12, .7)], ramp(COPPER)[5])
    c.part([ell(24, 24, 9.4)], W, shade=2)
    for k in range(4): c.part([ell(24 + cos(a + k * pi / 2) * 18.8, 24 + sin(a + k * pi / 2) * 18.8, 1.7)], BRASS, shade=0, light=1)
    for x in (17, 25): c.dot(x, 20, INK, 6, 6); c.dot(x + 1, 21, GLOW if w else "#FFE07A", 4, 4); c.dot(x + 3, 22, INK, 1, 3)
    if w: c.dot(17, 20, ramp(W)[2], 3, 1); c.dot(28, 20, ramp(W)[2], 3, 1)
    c.flat(cur([(20, 29.4, .6), (24, 30.6 if not w else 28.6, .6), (28, 29.4, .6)]), INK)
    if w: spark(c, 3, 24, 16, 12, 3, 4, i); spark(c, 45, 24, 34, 38, 3, 4, i); spark(c, 10, 44, 30, 46, 3, 2, i)
    return c.outline().image()

# ---------------------------------------------------------------- jefes
def switcher(mode="idle", i=0):
    """Disyuntor 40: tablero de porcelana verde agua con ojo-lámpara, hombros de aislador y manos de contacto."""
    c = Canvas(132, 128); S, T = "#BCD4D4", "#7E8EB4"; h = (0, 1, 2, 1)[i % 4] + {"slam": 8, "warn": -4}.get(mode, 0); off = mode == "off"; lit = mode in ("open", "warn", "cut")
    for d in (-1, 1):
        x = 66 + d * 28; c.part([cap(x, 90, x + d * 4, 104, 8, 7)], DARK, shade=2); c.part([cap(x + d * 1, 96, x + d * 7, 97, 2.4)], T, shade=1)
        c.part([loop((x + d * 4 - 15, 122.4), (x + d * 4 - 12, 110), (x + d * 4, 106), (x + d * 4 + 12, 110), (x + d * 4 + 15, 122.4), n=5)], T, shade=4); c.part([cap(x + d * 4 - 13, 121, x + d * 4 + 13, 121, 1.6)], BRASS, shade=0)
    for d in (-1, 1): c.part(cur([(66 + d * 8, 13 + h, 1.6), (66 + d * 16, 8 + h, 1.5), (66 + d * 24, 16 + h, 1.5)]), COPPER, shade=1)
    c.part([poly((58, 9 + h), (74, 9 + h), (76, 20 + h), (56, 20 + h))], T, shade=2); lamp(c, 62, 12 + h, "#F0604A" if not off else "#565A78", 8, 4, "#FFE0C0" if not off else "#565A78")
    m = c.part([loop((22, 90 + h), (20, 30 + h), (28, 19 + h), (66, 17 + h), (104, 19 + h), (112, 30 + h), (110, 90 + h), (102, 96 + h), (66, 97 + h), (30, 96 + h), n=6)], S, shade=8)
    c.crease([cap(24, 42.6 + h, 108, 42.6 + h, .6), cap(24, 74 + h, 108, 74 + h, .6)], S, clip=m); c.on(S, 5, m, cap(26, 44.4 + h, 106, 44.4 + h, .5), cap(26, 75.6 + h, 106, 75.6 + h, .5)); c.rivets([(26, 26 + h), (104, 26 + h), (26, 88 + h), (104, 88 + h)], S)
    c.part([poly((29, 23 + h), (103, 23 + h), (103, 40 + h), (29, 40 + h))], DARK, shade=1)     # fila de distritos
    for k in range(8):
        a, b = (k + i) % 8 < 3 and not off, (k * 3 + i) % 8 < 2 and not off
        c.dot(32 + k * 9, 26 + h, "#8AF08A" if a else "#565A78", 6, 4); c.dot(33 + k * 9, 26 + h, "#F0FFE0" if a else "#6E749A", 3, 2); c.dot(32 + k * 9, 33 + h, "#FFC83C" if b else "#565A78", 6, 4); c.dot(33 + k * 9, 33 + h, "#FFF6D0" if b else "#6E749A", 3, 2)
    c.part([loop((44, 59 + h), (50, 48 + h), (66, 45.6 + h), (82, 48 + h), (88, 59 + h), (82, 69 + h), (66, 72 + h), (50, 69 + h))], BRASS, shade=2); c.part([ell(66, 58.6 + h, 18.4, 10.4)], DARK, shade=1)
    q = "#FFC83C" if lit else "#6A7090"; c.flat([ell(66, 58.6 + h, 12, 8.6)], ramp(q)[2]); c.flat([ell(66.4, 57.6 + h, 10, 6.6)], ramp(q)[3])
    c.flat([ell(67, 57.6 + h, 5, 5)], "#FFFFFF" if lit else (ramp("#FFC83C")[2] if not off else INK)); c.dot(58, 52 + h, "#FFFFFF", 4, 2)
    if not lit: c.part([poly((47, 47 + h), (85, 47 + h), (86, 56 + h), (46, 56 + h))] if not off else [poly((46, 48 + h), (86, 48 + h), (87, 64 + h), (45, 64 + h))], T, shade=2)     # párpado
    else: c.part([poly((46, 45 + h), (64, 51 + h), (64, 54 + h), (44, 51 + h))], T, shade=1); c.part([poly((86, 45 + h), (68, 51 + h), (68, 54 + h), (88, 51 + h))], T, shade=1)
    for x in (30, 90): c.part([poly((x, 79 + h), (x + 12, 79 + h), (x + 12, 92 + h), (x, 92 + h))], DARK, shade=1); c.part([cap(x + 6, 86 + h, x + 6, (82 if (x < 50) != off else 89) + h, 2)], "#F0604A", shade=0, light=1)
    for k in range(5): c.dot(52 + k * 6, 82 + h, ramp(S)[1], 3, 9)
    hands = {"idle": ((11, 78), (121, 78)), "warn": ((12, 20), (120, 20)), "slam": ((14, 113), (118, 113)), "cut": ((11, 48), (121, 48)), "open": ((11, 92), (121, 92)), "off": ((14, 106), (118, 106))}[mode]
    for (hx, hy), d in zip(hands, (-1, 1)):
        x = 66 + d * 44; mx, my = (x + hx) / 2 + d * 3, (40 + hy) / 2 + h * .3
        c.part([cap(x, 40 + h, mx, my, 6, 5), cap(mx, my, hx, hy, 5, 5)], T, shade=2); c.part([ell(mx, my, 5.6)], BRASS, shade=1)
        c.part([ell(x, 37 + h, 10, 9)], S, shade=4); c.part([ell(x, 37 + h, 4)], COPPER, shade=1)
        c.part([loop((hx - 9, hy), (hx - 7, hy - 7), (hx, hy - 9), (hx + 7, hy - 7), (hx + 9, hy), (hx + 6, hy + 7), (hx - 6, hy + 7), n=5)], S, shade=3)
        for k in (-1, 0, 1): c.part([cap(hx + k * 5, hy + 3, hx + k * 5, hy + 7, 2)], COPPER, shade=0, light=1)
    if mode == "cut": spark(c, 6, 40, 22, 26, 3, 3, i); spark(c, 126, 40, 110, 26, 3, 3, i)
    return c.outline().image()

def volta(mode="hover", i=0):
    c = Canvas(76, 64); G, R, K = "#3CB478", "#EC4A84", "#F0A83C"; l = {"dash": 10, "warn": -6, "zap": 2}.get(mode, 0); cx, cy = 34 + l * .4, 34
    def head(hx, hy, shut=0, x=0):
        c.part([cap(hx + 6, hy + 1, hx + 25, hy + (4 if mode != "dash" else 1), 1.5, .5)], "#3A3454", shade=0, light=1)
        for k in range(3): c.part(cur([(hx - 3 + k * 2.6, hy - 5, 1.6), (hx - 7 + k * 3, hy - 11 - k, 1.3), (hx - 11 + k * 3, hy - 13 - k * 1.5, .4)], 5), R, shade=0, light=1)
        c.part([loop((hx - 8.4, hy), (hx - 6, hy - 6.4), (hx + 1, hy - 8), (hx + 7, hy - 4.6), (hx + 8, hy + 1), (hx + 3, hy + 6.6), (hx - 5, hy + 6))], G, shade=4)
        c.part([loop((hx - 4, hy + 7), (hx, hy + 3), (hx + 7, hy + 2), (hx + 6, hy + 7), (hx, hy + 9.6), n=5)], R, shade=2); c.dot(hx + 1, hy + 5, ramp(R)[5], 2, 1); c.dot(hx + 4, hy + 4, ramp(R)[5], 1, 1)
        c.part([cap(hx - 7.6, hy - 3, hx + 3, hy - 3.4, 1.4)], "#7A4A3A", shade=0)
        c.part([ell(hx + 3.6, hy - 2, 4.8, 4.6)], BRASS, shade=1); c.flat([ell(hx + 3.8, hy - 2, 3.4, 3.2)], "#D4F6FF")
        X, Y = round(hx + 3.8), round(hy - 2)
        if shut: c.dot(X - 2, Y, INK, 5, 1); c.dot(X - 2, Y + 1, "#8AC4E0", 5, 1)
        elif x: c.flat([cap(X - 2, Y - 2, X + 2, Y + 2, .5), cap(X + 2, Y - 2, X - 2, Y + 2, .5)], INK)
        else: c.dot(X, Y - 2, INK, 2, 4); c.dot(X, Y - 2, "#FFFFFF")
    if mode in ("stun", "asleep"):
        c.part([poly((25, 50), (12, 41), (4, 43), (9, 47), (3, 50), (9, 52), (5, 57), (24, 57))], "#2A7A68", shade=2)
        c.part([loop((20, 52), (26, 43), (38, 41), (50, 47), (51, 56), (38, 59.6), (24, 59))], G, shade=4); c.part([loop((28, 52), (36, 46), (48, 48), (49, 57), (38, 59.4), (29, 58))], K, shade=3)
        c.part([loop((24, 46), (34, 44), (40, 50), (30, 56), (14, 58), (20, 51), n=5)], "#8AE4B0", shade=2); head(52, 46, mode == "asleep", mode == "stun")
        if mode == "stun":
            for k in range(3): c.dot(43 + k * 8, 27 + (k + i) % 2 * 3, "#FFE46A", 3, 3); c.dot(44 + k * 8, 28 + (k + i) % 2 * 3, "#FFFFFF")
        return c.outline().image()
    f = i % 2; tips = (((cx - 20, cy - 25), (cx - 8, cy - 26)), ((cx - 22, cy + 6), (cx - 18, cy - 14)))[f]
    def wing(tx, ty, col, o):
        a = atan2(ty - cy, tx - cx - o); u, v = -sin(a) * 5, cos(a) * 5; mx, my = cx + o + (tx - cx - o) * .6, cy + (ty - cy) * .6
        c.part([loop((cx + o, cy - 1), (mx + u, my + v), (tx, ty), (mx - u, my - v), n=7)], col, shade=2)
    wing(*tips[1], "#6CCC9C", 3)
    c.part([poly((cx - 7, cy + 6), (cx - 22, cy + 16), (cx - 26, cy + 22), (cx - 18, cy + 20), (cx - 20, cy + 28), (cx - 12, cy + 22), (cx - 1, cy + 14))], "#2A7A68", shade=2)
    c.part([loop((cx - 9, cy + 7), (cx - 9, cy - 3), (cx, cy - 10), (cx + 9, cy - 6), (cx + 10, cy + 5), (cx + 4, cy + 15), (cx - 5, cy + 14))], G, shade=4)
    m = c.part([loop((cx - 8, cy + 4), (cx - 5, cy - 3), (cx + 4, cy - 4), (cx + 9, cy - 1), (cx + 9.6, cy + 8), (cx + 4, cy + 15), (cx - 6, cy + 14))], K, shade=4); c.flat(cur([(cx + 5, cy - 4, .6), (cx + 5.4, cy + 5, .6), (cx + 4, cy + 15, .6)]), "#7A4A3A", clip=m)
    c.dot(cx - 3, cy + 6, "#7A4A3A", 5, 1); c.dot(cx + 7, cy + 2, "#FFF0C0", 1, 2)
    for x in (cx - 1, cx + 3): c.part([cap(x, cy + 15, x - 2, cy + 19, .9, .7)], "#3A3454", shade=0)
    wing(*tips[0], "#9CECC0", -1); head(cx + 8 + l * .5, cy - 13)
    if mode in ("warn", "zap"): spark(c, cx - 16, cy - 18, cx + 4, cy - 28, 3, 3, i); spark(c, cx - 18, cy + 20, cx + 18, cy + 23, 5, 3, i + 1); spark(c, cx + 14, cy + 6, cx + 26, cy + 14, 3, 3, i)
    return c.outline().image()

def thunder(mode="idle", i=0):
    """El Trueno: ave de tormenta con alas de nube en capas, rayos por venas y un collar de cobre."""
    c = Canvas(176, 132); C, D, L = "#6272B4", "#3E4688", "#B4D8FF"; s = sin(i * pi / 2); f = {"idle": s * 12, "cry": -26, "strike": 24, "bound": 10 + s * 4, "free": s * 30 - 8}[mode]; hot = mode in ("cry", "strike", "free")
    for k in range(5):     # cola
        t = k - 2; c.part(cur([(88 + t * 3, 88, 5), (86 + t * 8, 106, 4.4), (84 + t * 12 + s * 2, 124 - abs(t) * 5, .8)]), D if k % 2 else C, shade=2)
    for d in (-1, 1):
        X = lambda v: 88 + d * v
        for k in range(6):     # remeras, de abajo hacia arriba
            t = 1 - k / 5; tip = (X(82 - t * 40), 34 + f * (1 - t * .45) + t * 46); root = (X(18 + (1 - t) * 14), 58 + f * .25 + t * 14); mid = ((root[0] + tip[0]) / 2, (root[1] + tip[1]) / 2 - 3)
            c.part(cur([(*root, 7), (*mid, 6), (*tip, .8)]), D if k % 2 else "#4E5AA0", shade=2)
        for a, y, r in ((62, 40 + f * .75, 7), (50, 40 + f * .55, 9), (36, 44 + f * .38, 11), (22, 52 + f * .2, 13)): c.part([ell(X(a), y, r * 1.15, r * .86)], C, shade=4)     # nube del borde de ataque
        c.flat([cap(X(66), 35 + f * .78, X(58), 33 + f * .66, .7), cap(X(54), 33 + f * .58, X(44), 34 + f * .46, .9), cap(X(40), 35 + f * .4, X(28), 40 + f * .27, .9)], L)
    m = c.part([loop((70, 74), (72, 58), (82, 48), (96, 48), (106, 58), (108, 76), (100, 94), (88, 99), (76, 93))], C, shade=8)
    for y in (70, 78, 86): c.crease(cur([(80, y, .5), (84, y + 4, .8), (89, y, .5), (94, y + 4, .8), (99, y, .5)]), C, clip=m)
    hy = 32 + (4 if mode == "bound" else 0) - (6 if mode == "cry" else 0)
    for d, x in ((-1, 82), (1, 95)):     # garras
        c.part([cap(x, 95, x - 2, 103, 2.4, 1.8)], BRASS, shade=1); [c.part([cap(x - 2, 103, x - 6 + k * 5, 109, 1.5, .5)], BRASS, shade=0) for k in range(3)]
    c.part(cur([(88, 56, 11), (89, 46, 9), (93, hy + 4, 8)]), C, shade=4)
    for k in range(4): c.part(cur([(92 - k * 2, hy - 7 + k * 2, 2.6), (82 - k * 3, hy - 14 + k * 5, 2.2), (72 - k * 2, hy - 19 + k * 8, .4)], 6), L if k % 2 else D, shade=1)     # penacho
    c.part([loop((83, hy + 1), (86, hy - 8), (96, hy - 11), (105, hy - 6), (108, hy + 1), (103, hy + 8), (92, hy + 10))], C, shade=5)
    if mode == "cry": c.part([poly((103, hy + 4), (120, hy + 15), (112, hy + 15), (101, hy + 10))], BRASS, shade=1); c.flat([poly((104, hy + 2), (116, hy + 9), (103, hy + 6))], "#C83A5A")
    c.part([loop((103, hy - 5), (114, hy - 4), (124, hy + 3), (125, hy + 9), (119, hy + 5), (110, hy + 6), (103, hy + 5), n=5)], BRASS, shade=3); c.dot(110, hy - 2, INK, 3, 1)
    c.part([poly((93, hy - 7), (104, hy - 3), (103, hy - 1), (92, hy - 4))], D, shade=0); c.dot(95, hy - 4, INK, 8, 5); c.dot(96, hy - 3, "#9FB0D8" if mode == "bound" else "#FFE070", 6, 3); c.dot(99, hy - 3, INK if mode != "free" else "#FFFFFF", 2, 3)
    if mode == "bound": c.dot(95, hy - 4, D, 8, 2)
    q = GLOW if (i % 2 or hot) else L
    for d in (-1, 1): c.flat(bolt(88 + d * 16, 62, 88 + d * 26, 98, 4, 4, i, 1.4) + bolt(88 + d * 22, 52 + f * .2, 88 + d * 62, 44 + f * .75, 5, 3, i + 1, 1.2), q)
    c.flat(bolt(84, 64, 92, 92, 4, 3, i, 1.1), q, clip=m)
    if mode != "free":
        for d in (-1, 1): c.part(cur([(88 + d * 15, 58, 1.8), (88 + d * 22, 70, 1.8), (88 + d * 30, 74, 1.6)]), "#8A92B8", shade=1); c.part([ell(88 + d * 31, 74, 2.8)], "#8A92B8", shade=1)
        c.part([loop((72, 54), (80, 51), (98, 51), (106, 54), (104, 61), (89, 65), (74, 61))], COPPER, shade=3)
        for x in (76, 84, 93, 101): c.part([poly((x - 2, 52), (x + 3, 52), (x + 3, 63), (x - 2, 63))], BRASS, shade=1); c.dot(x, 57, INK)
    return c.outline().image()

def kade(mode="idle", i=0):
    """Ferro Kade: pavo real de esmoquin; la cola es un tablero de luces."""
    c = Canvas(150, 122); B, W, G, T = "#2E62D0", "#7A2E64", "#F0BC48", "#1E8E88"; s = (0, 1, 2, 1)[i % 4]; op = {"idle": .35, "walk": .3, "warn": .7, "fan": 1.0, "buy": .8, "shot": 1.0, "dark": 0, "fallen": 0}[mode]; cx, n = 72, 9; dark = mode == "dark"
    def feather(x0, y0, ex, ey, lit, r=1.0):
        c.part(cur([(x0, y0, 1.8), ((x0 + ex) / 2 + (ey - y0) * .06, (y0 + ey) / 2, 1.8), (ex, ey, 1.4)]), "#2A7A5E", shade=0, light=1); a = atan2(ey - y0, ex - x0); u, v = cos(a), sin(a)
        c.part([loop((ex - u * 8 * r, ey - v * 8 * r), (ex - v * 7 * r, ey + u * 7 * r), (ex + u * 9 * r, ey + v * 9 * r), (ex + v * 7 * r, ey - u * 7 * r), n=6)], T, shade=3); c.part([ell(ex, ey, 4.4 * r)], G if not dark else "#7A6A5A", shade=1); c.flat([ell(ex, ey, 2.7 * r)], "#2A3C9C"); c.flat([ell(ex, ey, 1.7 * r)], GLOW if lit else B)
    def head(hx, hy, shut=0):
        for k in range(4): c.part([cap(hx - 2 + k * 1.6, hy - 6, hx - 9 + k * 4.4, hy - 15 - (k in (1, 2)) * 2, .8)], "#2A7A5E", shade=0); c.part([ell(hx - 9 + k * 4.4, hy - 16 - (k in (1, 2)) * 2, 2.2)], G if not dark else T, shade=0, light=1)
        c.part([poly((hx + 6, hy - 3), (hx + 13, hy - 1), (hx + 18, hy + 4), (hx + 12, hy + 3.6), (hx + 6, hy + 4))], "#F4D08A", shade=1); c.crease([cap(hx + 8, hy + 1, hx + 15, hy + 2, .4)], "#F4D08A")
        c.part([loop((hx - 9, hy + 1), (hx - 6, hy - 6.4), (hx + 1, hy - 8), (hx + 8, hy - 4), (hx + 8, hy + 3), (hx + 2, hy + 7.6), (hx - 6, hy + 7))], B, shade=4)
        c.flat([loop((hx - 1, hy - 5), (hx + 7, hy - 4), (hx + 7, hy + 3), (hx, hy + 3.4), n=5)], "#FFFFFF"); c.dot(hx - 2, hy + 1, INK, 6, 1)
        if shut: c.dot(hx + 1, hy - 1, INK, 5, 1)
        else:
            c.part([ell(hx + 3.4, hy - 1, 4.2)], G, shade=1); c.flat([ell(hx + 3.4, hy - 1, 2.9)], "#FFF6D8" if not dark else "#B8B0C8"); c.dot(hx + 3, hy - 3, "#7A2E64", 2, 4); c.dot(hx + 3, hy - 3, "#FFFFFF"); c.dot(hx, hy - 6, INK, 7, 1)
            c.part(cur([(hx + 2, hy + 3, .5), (hx - 1, hy + 9, .5), (hx - 4, hy + 13, .5)], 5), G, shade=0, line=0)
    if mode == "fallen":
        for k in range(5): feather(46, 102, 14 + k * 5, 98 + k * 4.4 + (k % 2) * 2, 0, .8)
        c.part([loop((38, 112), (42, 96), (60, 90), (82, 94), (90, 106), (86, 115), (60, 116.6))], W, shade=6); c.flat([poly((74, 93), (84, 95), (86, 106), (78, 104))], "#FFF6E4")
        c.part(cur([(82, 98, 6.6), (90, 92, 5.6), (95, 84, 5)]), B, shade=3); head(98, 79 + s * .4, 1); c.part([cap(76, 100, 92, 110, 4.4, 3.2)], W, shade=2); c.part([ell(95, 111, 3)], B, shade=1)
        return c.outline().image()
    order = range(n) if op <= .5 else sorted(range(n), key=lambda k: -abs(k - 4))
    if op > .5:     # abanico de fondo
        a0 = 4 * .34 * op; P = [(cx - 6 + cos(pi * 1.5 + t / 8 * a0) * 50, 70 + sin(pi * 1.5 + t / 8 * a0) * 44) for t in range(-8, 9)]; m = c.part([poly((cx - 6, 78), *P)], "#1E6A66", shade=3)
        for k in range(n - 1): a = pi * 1.5 + (k - 3.5) * .34 * op; c.crease([cap(cx - 6, 76, cx - 6 + cos(a) * 50, 70 + sin(a) * 44, .5)], "#1E6A66", clip=m)
    for k in order:
        if op > .5: a = pi * 1.5 + (k - 4) * .34 * op; ex, ey = cx - 6 + cos(a) * 60, 66 + sin(a) * 51
        else: ex, ey = 44 - k * 4.4, 78 + k * 4 - (k % 3) * 7 + (s if k % 2 else 0)
        feather(cx - 6, 76, ex, ey, mode in ("fan", "shot", "buy") or ((k + i) % 3 == 0 and not dark))
    if mode in ("fan", "shot"):
        for k in range(n - 1): a1, a2 = (pi * 1.5 + (j - 4) * .34 for j in (k, k + 1)); spark(c, cx - 6 + cos(a1) * 60, 66 + sin(a1) * 51, cx - 6 + cos(a2) * 60, 66 + sin(a2) * 51, 3, 2, i + k, r=.9)
    step = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0; q = 10 if dark else 0
    for x, d, col in ((78, step, "#A8884A"), (67, -step, "#E8C87A")):
        c.part([cap(x, 95, x + d * .4 - 2, 104, 2.6, 2), cap(x + d * .4 - 2, 104, x + d, 114, 2, 1.6)], col, shade=1); c.part([cap(x + d - 4, 116, x + d + 7, 116, 1.5, .9), cap(x + d, 116, x + d + 5, 113.6, 1, .6)], col, shade=0)
    c.part([poly((60, 84), (50, 108), (60, 103), (66, 98))], W, shade=2)
    m = c.part([loop((54, 98), (57, 80 + q * .5), (58, 65 + q), (66, 59 + q), (80, 58 + q), (89, 66 + q), (91, 82 + q * .4), (88, 99), (72, 103))], W, shade=7)
    c.flat([poly((73, 57 + q), (86, 58 + q), (86, 78 + q * .4), (80, 90))], "#FFF6E4", clip=m); c.part([loop((73, 59 + q), (77, 66 + q), (79, 88), (74, 78 + q * .5), (70, 65 + q), n=5)], ramp(W) and "#94407A", shade=1); c.flat(cur([(74, 60 + q, .5), (79, 72 + q * .6, .5), (80, 88, .5)]), G)
    for y in (70, 79): c.dot(83, y + q * .6, G, 2, 2)
    c.part([loop((78, 63 + q), (82, 60 + q), (87, 63 + q), (87, 67 + q), (82, 65 + q), (78, 67 + q), n=3)], G, shade=1)     # corbata
    c.part([ell(60, 65 + q, 7.4, 5)], G, shade=2); [c.dot(55 + k * 3, 69 + q, G, 1, 4) for k in range(4)]
    hx, hy = 82 + (6 if mode == "warn" else 0) - (8 if dark else 0), 34 + s * .5 + q * 1.6
    c.part(cur([(76, 60 + q, 7.4), (74 + (hx - 82) * .4, 50 + q * 1.2, 5.6), (hx - 3, hy + 5, 5)]), B, shade=4); head(hx, hy)
    hand = {"idle": (98, 82), "walk": (96, 82), "warn": (50, 48), "fan": (108, 60), "buy": (104, 34), "shot": (112, 66), "dark": (hx + 6, hy + 14)}[mode]
    if mode in ("idle", "walk", "fan"): c.part([cap(hand[0], hand[1] - 16, hand[0] + 2, 115, 1.4)], "#5A3A4A", shade=0, light=1); c.part([ell(hand[0], hand[1] - 18, 4.4)], G, shade=1); c.flat([ell(hand[0], hand[1] - 18, 2.8)], ARC); c.dot(hand[0] - 1, hand[1] - 20, "#FFFFFF", 2, 2)
    e = ((82 + hand[0]) / 2, (72 + hand[1]) / 2 + 5); c.part([cap(80, 68 + q, *e, 4.8, 4), cap(*e, *hand, 4, 3.2)], W, shade=2); c.part([cap(hand[0] - 2.6, hand[1] - 1, hand[0] - 1.6, hand[1] + 3, 1.8)], "#FFF6E4", shade=0); c.part([ell(*hand, 3.2)], B, shade=1)
    if mode == "shot": spark(c, hand[0] + 3, hand[1], hand[0] + 20, hand[1] - 3, 3, 3, i)
    return c.outline().image()
