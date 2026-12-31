"""Rediseño: Saldo, el Archivo y la ciudad hundida, con sus jefes."""
from lindo import *
from n5 import legs, boots, bolt, spark
MODS = ['ledger', 'ledger_bosses', 'sunken', 'sunken_bosses']
BONE, BLACK, COAT, MARK = "#F6ECD2", "#342C50", "#54507A", "#C23A44"
WOOD, DARKWOOD, BRASS, IRON, PAPER = "#A06A44", "#6A4234", "#E4B04A", "#7480A4", "#FBF2DC"
CHALK, WHEAT, WAX = "#FFFFFF", "#F0C05C", "#D0403C"
RUBBER, COPPER, CANVAS_, LEAD, GLASS, STEEL = "#4A5A84", "#DC8048", "#D8B87C", "#6E7490", "#8AE6EE", "#8CA4C4"
LIT, HOT, CORAL, VIOLET, TEAL, ORANGE, WHITE = "#FFF0B0", "#FFFFFF", "#F26A5C", "#7A66B4", "#38A0A4", "#EC8840", "#F0F2F6"

def bone_mask(c, x, y, k=1.0, marks=2, tilt=0):
    """Máscara de Tasador: hueso pulido, pico corto, una rendija que brilla y su cuenta de marcas."""
    m = c.part([loop((x - 6.4 * k, y - 4 * k), (x - 4 * k, y - 8.6 * k), (x + 2 * k, y - 9.6 * k), (x + 6.6 * k, y - 6 * k + tilt), (x + 8 * k, y + .6 * k), (x + 5.4 * k, y + 7 * k), (x + 2.4 * k, y + 12 * k), (x - 3 * k, y + 6.4 * k), n=5)], BONE, shade=2)
    c.flat([poly((x - 3.4 * k, y - 4 * k), (x + 2.6 * k, y - 2.6 * k), (x + 2.6 * k, y - .2 * k), (x - 1.6 * k, y - 1 * k)), poly((x + 8 * k, y - 4 * k), (x + 4.6 * k, y - 2.6 * k), (x + 4.6 * k, y - .2 * k), (x + 8 * k, y - 1.2 * k))], INK, m)
    if k > 1.1: c.dot(round(x + .2 * k), round(y - 2 * k), "#FFC83C", 2, 1); c.dot(round(x + 5.4 * k), round(y - 2 * k), "#FFC83C")
    h = max(3, round(3 * k)); w = 1 if k < 1.1 else 2
    for i in range(marks): c.dot(round(x - 3 * k) + i * (w + 1 + (k > 1.3)), round(y + 2.4 * k), MARK, w, h)
    return m

STEP = (6, 0, -6, 0)
def marker(mode="walk", i=0):
    c = Canvas(136, 72); go = mode in ("walk", "flee"); x, b = 68, (0, 1)[i % 2] if go else 0; l = {"aim": -4, "thrust": 7}.get(mode, 0)
    legs(c, x - 4, x + 4, 50 + b, 69, STEP[i % 4] if go else 0, BLACK, "#4A3444", 2.8)
    m = c.part([loop((x - 9 + l * .5, 27 + b), (x + l * .5, 23 + b), (x + 9 + l * .5, 27 + b), (x + 12 + l * .2, 42 + b), (x + 14, 58 + b), (x + 6, 60 + b), (x - 2, 59 + b), (x - 10, 62 + b), (x - 17, 57 + b), (x - 12, 42 + b), n=5)], COAT, shade=5)
    c.crease([*cur([(x - 4 + l * .3, 34 + b, .5), (x - 7, 46 + b, .7), (x - 8, 60 + b, .5)]), *cur([(x + 4 + l * .3, 36 + b, .5), (x + 5, 48 + b, .6), (x + 5, 59 + b, .5)])], COAT, clip=m); c.on(MARK, 3, m, poly((x - 20, 54.6 + b), (x + 20, 54.6 + b), (x + 20, 56.6 + b), (x - 20, 56.6 + b)))
    hx, hy = x + 1 + l, 17 + b
    if mode in ("walk", "aim", "thrust"):
        A, B = {"walk": ((x - 34, 8 + b), (x + 34, 44 + b)), "aim": ((x - 58, 34), (x + 28, 30)), "thrust": ((x - 24, 36), (x + 62, 34))}[mode]; d = (B[0] - A[0], B[1] - A[1]); n = hypot(*d); u, v = d[0] / n, d[1] / n
        c.part([cap(*A, *B, 1.4)], WOOD, shade=1); c.part([cap(B[0] - u * 5, B[1] - v * 5, *B, 2.8, 1.4)], CHALK, shade=1)
        for t in (2, 7, n - 9): c.part([cap(A[0] + u * t, A[1] + v * t, A[0] + u * (t + 2), A[1] + v * (t + 2), 2.1)], BRASS, shade=0, light=1)
        h = (x + 10 + l, 34 + b) if mode != "aim" else (x + 3, 33); c.part([cap(x + 2 + l * .5, 28 + b, x + 3 + l * .6, 37 + b, 3.8, 3.2), cap(x + 3 + l * .6, 37 + b, *h, 3.2, 2.6)], COAT, shade=1); c.part([ell(*h, 2.6)], "#8A5A44", shade=1)
        c.part([loop((hx - 11, hy + 8), (hx - 10, hy - 4), (hx - 2, hy - 11), (hx + 6, hy - 8), (hx + 7, hy + 6), (hx, hy + 12), n=5)], BLACK, shade=3); bone_mask(c, hx + 2.4, hy + .6, .86, 3)
        c.part([loop((hx - 7, hy - 6), (hx - 6, hy - 13), (hx, hy - 16), (hx + 7, hy - 14), (hx + 8, hy - 7), n=4)], BLACK, shade=3); c.part([cap(hx - 7, hy - 7.6, hx + 8, hy - 8.6, 1.2)], MARK, shade=0); c.part([loop((hx - 14, hy - 4), (hx - 4, hy - 7), (hx + 14, hy - 9), (hx + 15, hy - 6.6), (hx, hy - 4), n=4)], BLACK, shade=1)
    else:
        F = "#C89A70"; r = mode == "bare"
        for d in (-1, 1): q = x + d * (12 if r else 9); c.part([cap(x + d * 7, 29 + b, q, 39 + b + i % 2, 3.4, 2.8)], COAT, shade=1); c.part([ell(q, 41.6 + b + i % 2, 2.8)], F, shade=1)
        c.part([loop((hx - 5, hy - 4), (hx - 11, hy - 3), (hx - 15, hy + 5), (hx - 9, hy + 8), (hx - 5, hy + 3), n=5)], "#8A5A44", shade=2)
        c.part([loop((hx - 8, hy + 1), (hx - 5, hy - 7), (hx + 3, hy - 8.6), (hx + 9, hy - 3), (hx + 14, hy), (hx + 14, hy + 4), (hx + 7, hy + 7), (hx - 4, hy + 8), n=5)], F, shade=4); c.on("#F8E4C4", 3, c.mask([loop((hx + 5, hy + 2), (hx + 14, hy + 1), (hx + 13, hy + 5), (hx + 5, hy + 7), n=4)]), ell(hx + 9, hy + 4, 6, 2.8)); c.dot(hx + 12, hy - 1, INK, 3, 2); c.dot(hx + 8, hy + 5, INK, 4, 1)
        eye(c, hx + 3, hy - 4, "#7A4A2C", 4, 4); c.flat([cap(hx + 2, hy - 7, hx + 6, hy - 8, .6)], "#6A4234"); c.part(cur([(hx - 5, hy - 5, 2), (hx, hy - 9, 1.8), (hx + 4, hy - 9, .6)], 5), "#6A4234", shade=1)
        if i % 2: c.dot(hx - 4, hy - 12, "#A8E8FF", 2, 3)
    return c.outline().image()

def taker(mode="run", i=0):
    c = Canvas(78, 68); b = (0, 1)[i % 2]; full, bare = mode == "flee", mode == "bare"; J, G = "#8A5478", "#4E8C6A"
    legs(c, 35, 42, 48 + b, 65, STEP[i % 4] * 1.4 if not bare else 0, "#4A4470", "#5A3E3A", 3.1)
    if not bare:
        r, q = (16, 18) if full else (12.6, 14.6); m = c.part([loop((22 - r, 32 + b), (22 - r * .7, 30 - q * .7 + b), (26, 30 - q + b), (22 + r * .8, 30 - q * .5 + b), (24 + r * .8, 34 + b), (22 + r * .4, 30 + q + b), (22 - r * .6, 30 + q * .9 + b))], "#B08454", shade=6)
        c.crease([*cur([(16, 20 + b, .5), (14, 32 + b, .7), (18, 43 + b, .5)]), *cur([(28, 18 + b, .5), (29, 30 + b, .6), (26, 44 + b, .5)])], "#B08454", clip=m); c.part([poly((13, 28 + b), (24, 27 + b), (25, 37 + b), (14, 38 + b))], "#D8AC74", shade=1); c.flat([cap(16, 31 + b, 22, 30.4 + b, .5), cap(16, 34 + b, 21, 33.6 + b, .5)], MARK); c.part(cur([(24, 30 - q + b, 1.6), (30, 28 + b, 1.5), (34, 34 + b, 1.4)], 5), DARKWOOD, shade=0)
        if full: c.part([loop((17, 14 + b), (22, 9 + b), (29, 11 + b), (30, 17 + b), (23, 19 + b), n=4)], "#FFD45C", shade=1); c.dot(22, 12 + b, "#FFFFFF", 3, 2); [c.dot(a, d + b, LIT, 2, 2) for a, d in ((14, 7), (32, 8), (24, 4))]
    m = c.part([loop((27, 49 + b), (30, 38 + b), (30, 29 + b), (37, 25 + b), (46, 28 + b), (47, 38 + b), (50, 48 + b), (39, 51 + b), n=5)], J, shade=4); c.flat([poly((42, 25 + b), (47, 27 + b), (47, 41 + b), (44, 41 + b))], PAPER, clip=m); c.part([cap(28, 43 + b, 49, 42 + b, 1.5)], DARKWOOD, shade=0); [c.dot(31 + k * 6, 42 + b, BRASS, 3, 3) for k in range(3)]
    hx, hy = 43, 18 + b
    if bare:
        F = "#A8A0B8"
        for d in (-1, 1): c.part([cap(38 + d * 8, 31, 38 + d * 12, 40 + i, 3.2, 2.6)], J, shade=1); c.part([ell(38 + d * 12.6, 42 + i, 2.6)], "#E8A8A4", shade=1)
        c.part([ell(hx - 8, hy - 7, 5.4)], F, shade=1); c.flat([ell(hx - 7.6, hy - 6.6, 3.2)], "#F0A8AC")
        c.part([loop((hx - 9, hy + 1), (hx - 6, hy - 7), (hx + 2, hy - 8.4), (hx + 8, hy - 2), (hx + 13, hy + 2), (hx + 11, hy + 5), (hx + 3, hy + 8), (hx - 6, hy + 7), n=5)], F, shade=4); c.part([ell(hx + 13, hy + 1.6, 2, 1.7)], "#F0808C", shade=0); c.flat([cap(hx + 6, hy + 5.4, hx + 10, hy + 5, .5)], INK); c.dot(hx + 9, hy + 5, "#FFFFFF", 2, 2)
        eye(c, hx + 1, hy - 4, "#6A4A8A", 4, 4); c.flat([cap(hx, hy - 7, hx + 5, hy - 8, .6)], "#54486A"); [c.flat([cap(hx + 7, hy + 3 + k, hx + 1, hy + 4 + k * 3, .4)], "#F0ECF4") for k in (0, 1)]
        return c.outline().image()
    R = (18, 26) if mode == "run" else (8, 20); q = (44 + R[0], R[1] + 6 + b); c.part([cap(41, 31 + b, (41 + q[0]) / 2 - 1, (31 + b + q[1]) / 2 + 4, 3.6, 3), cap((41 + q[0]) / 2 - 1, (31 + b + q[1]) / 2 + 4, *q, 3, 2.6)], J, shade=1); c.part([cap(q[0], q[1], q[0] + 4, q[1] - 4, 1.8, 1), cap(q[0], q[1], q[0] + 5.6, q[1] - .6, 1.8, 1), cap(q[0], q[1] + 1, q[0] + 4, q[1] + 3, 1.7, .9)], "#E8A8A4", shade=0, light=1)
    c.part([loop((hx - 13, hy + 5), (hx - 11, hy - 6), (hx - 3, hy - 13), (hx + 6, hy - 9), (hx + 8, hy + 5), (hx, hy + 12), (hx - 8, hy + 11), n=5)], "#5E4470", shade=4); c.part([loop((hx - 7, hy + 5), (hx - 6, hy - 4), (hx + 2, hy - 9), (hx + 8, hy - 4), (hx + 7, hy + 7), (hx, hy + 11), n=4)], BLACK, shade=1); bone_mask(c, hx + 2.4, hy + 1, .84, 2, 1); c.part([cap(hx - 6, hy + 11, hx + 5, hy + 11, 1.6)], MARK, shade=0)
    return c.outline().image()

def abacus(mode="walk", i=0):
    c = Canvas(76, 74); s = (3, -3)[i % 2] if mode == "walk" else 0; aim = mode == "aim"
    for x, d in ((20, s), (32, -s), (46, s), (58, -s)): c.part(cur([(x, 52, 2.8), (x + d * .3 + (1 if x > 38 else -1) * 2, 58, 2.2), (x + d, 65, 1.8)], 5), DARKWOOD, shade=1); c.part([ell(x + d, 66.4, 3, 2.4)], BRASS, shade=1)
    m = c.part([loop((11, 30), (12, 8), (20, 5), (39, 3), (58, 5), (66, 8), (67, 30), (66, 52), (39, 55), (12, 52), n=5)], WOOD, shade=4); c.flat([poly((17, 11), (61, 11), (61, 49), (17, 49))], "#2A2244"); c.flat([poly((17, 11), (61, 11), (61, 13), (17, 13))], INK)
    for r, y in enumerate((19, 30, 41)):
        c.flat([cap(17, y, 61, y, .6)], "#C4D0E8"); sh = (i * 5 + r * 7) % 14
        for k in range(5): X = min(57, 22 + k * 6.4 + (sh if k > (r + i) % 4 else 0)); c.part([ell(X, y, 3.3, 4.2)], ("#E0483C", "#F0BC48", "#4AA0C8")[r], shade=1)
        c.part([ell(64, y, 2)], "#FFF0A0" if aim else BRASS, shade=0)
    c.part([ell(14.4, 9, 2.4), ell(63.6, 9, 2.4), ell(14.4, 51, 2.4), ell(63.6, 51, 2.4)], BRASS, shade=1)
    c.part([loop((27, 7), (31, 1.6), (39, .8), (47, 1.6), (51, 7), (39, 9), n=4)], WOOD, shade=2); q = "#FF5A3C" if aim else "#7AE8D8"; c.dot(33, 3, INK, 5, 4); c.dot(41, 3, INK, 5, 4); c.dot(34, 4, q, 3, 2); c.dot(42, 4, q, 3, 2); c.dot(35, 4, "#FFFFFF"); c.dot(43, 4, "#FFFFFF")
    if aim: c.dot(33, 3, ramp(WOOD)[2], 2, 1); c.dot(44, 3, ramp(WOOD)[2], 2, 1)
    return c.outline().image()

def stamper(mode="idle", i=0):
    c = Canvas(68, 66); q = {"idle": 0, "crouch": 8, "up": -4, "fall": -2}[mode]; y = 8 + max(0, q); air = mode in ("up", "fall"); R = "#C04A54"
    py = {"idle": 48, "crouch": 50, "up": 46, "fall": 54}[mode]
    c.part([poly((29, y + 28), (39, y + 28), (39, py), (29, py))], "#C4D0E8", shade=2)
    for d in (-1, 1):
        x = 34 + d * 14; k = (x + d * 8, 42 + max(0, q * .6)); c.part([cap(x, 34 + q * .5, *k, 3.2, 2.6), cap(*k, x + d * 2, 57 if not air else 52, 2.6, 2)], IRON, shade=2); c.part([ell(*k, 3.4)], BRASS, shade=1)
    c.part([loop((15, py + 6), (16, py - 1), (24, py - 3), (44, py - 3), (52, py - 1), (53, py + 6), n=4)], BRASS, shade=3); c.part([poly((16, py + 5), (52, py + 5), (52, py + 9), (16, py + 9))], WAX, shade=1)
    c.part([cap(34, y + 5, 34, y + 11, 3)], WOOD, shade=1); c.part([loop((25, y + 2), (28, y - 4), (34, y - 5.4), (40, y - 4), (43, y + 2), (38, y + 7), (30, y + 7), n=5)], WOOD, shade=3)
    m = c.part([loop((11, y + 20), (13, y + 11), (22, y + 8), (46, y + 8), (55, y + 11), (57, y + 20), (55, y + 29), (34, y + 32), (13, y + 29), n=5)], R, shade=5); c.on("#FFFFFF", 3, m, poly((8, y + 25.6), (60, y + 25.6), (60, y + 27), (8, y + 27))); c.rivets([(15, y + 14), (51, y + 14)], R)
    c.part([loop((17, y + 17), (20, y + 12), (34, y + 11), (48, y + 12), (51, y + 17), (47, y + 23), (34, y + 24), (21, y + 23), n=4)], DARKWOOD and "#3C4060", shade=1)
    hot = mode == "crouch"
    for x in (22, 37): c.dot(x, y + 14, "#FF7A50" if hot else "#FFE48A", 8, 6); c.dot(x, y + 14, "#FFFFFF" if not hot else "#FFD0A0", 8, 1); c.dot(x + 4, y + 15, INK, 3, 4)
    if hot or mode == "fall": c.dot(22, y + 13, "#3C4060", 4, 3); c.dot(26, y + 13, "#3C4060", 0 or 4, 2); c.dot(37, y + 13, "#3C4060", 4, 2); c.dot(41, y + 13, "#3C4060", 4, 3)
    return c.outline().image()

def weevil(mode="dig", i=0):
    c = Canvas(46, 40); s = i % 2; R, B = "#B05440", "#5A3044"
    if mode == "dig":
        c.part([loop((8 - s, 38), (12, 30), (22, 25), (33, 29), (38 + s, 38), n=5)], WHEAT, shade=3)
        for x, y in ((14 + s, 31), (24, 28), (31 - s, 32), (19, 34)): c.part([ell(x, y, 2.2, 1.5)], "#FFE48A", shade=0, light=1)
        c.part(cur([(27, 27, 1.4), (32, 23 + s, 1.2), (34, 26, .8)], 5), B, shade=0); return c.outline().image()
    leap = mode == "leap"
    for k in range(3): x = 13 + k * 6; d = (s if k % 2 else -s) * 2; c.part([cap(x, 25, x - 3 + d, 28 - leap * 2, 1.7, 1.4), cap(x - 3 + d, 28 - leap * 2, x - 1 + d - leap * 4, 34 - leap * 3, 1.4, .7)], B, shade=0, light=1)
    m = c.part([loop((6, 21), (9, 12), (18, 8), (27, 12), (30, 20), (27, 28), (17, 30), (8, 27))], R, shade=5); c.crease(cur([(19, 9, .6), (21, 18, .7), (19, 30, .6)]), R, clip=m)
    for x, y in ((13, 14), (12, 21), (25, 15), (25, 23)): c.flat([ell(x, y, 1.6)], WHEAT, clip=m)
    c.part([loop((26, 19), (28, 12), (34, 11), (38, 15), (37, 22), (31, 25), n=5)], B, shade=3)
    c.part(cur([(36, 18, 2.3), (41, 20 + s, 1.9), (43, 26 + s, 1.4)], 6), B, shade=1); c.part(cur([(39, 19, .8), (42, 14 + s, .8), (45, 14 + s, .6)], 5), "#E8A060", shade=0)
    c.dot(31, 14, INK, 5, 5); c.dot(32, 14, "#FFE48A", 4, 4); c.dot(34, 15, INK, 2, 3)
    return c.outline().image()

def folder(mode="fly", i=0):
    c = Canvas(52, 44); P = PAPER; D = "#C4B4D0"
    if mode == "dive":
        c.part([poly((3, 12), (25, 14), (49, 27), (24, 25))], P, shade=1); c.part([poly((7, 3), (27, 15), (22, 23))], D, shade=1); c.part([poly((7, 3), (27, 15), (36, 20), (20, 14))], CHALK, shade=0); c.part([poly((25, 14), (50, 27), (30, 20))], CHALK, shade=0); c.flat([cap(9, 14, 21, 17, .5)], MARK); c.dot(38, 21, INK, 3, 2); c.dot(39, 21, WAX)
        return c.outline().image()
    l = (-13, -4, 9, -2)[i % 4]
    c.part([poly((24, 24), (8, 21 + l * .8), (4, 17 + l * 1.0), (20, 20 + l * .3))], D, shade=1)
    c.part([poly((1, 19), (15, 26), (12, 30))], P, shade=1); c.part([poly((1, 19), (15, 26), (8, 26))], D, shade=0)
    c.part([poly((9, 27), (31, 18), (37, 28), (24, 34))], P, shade=1); c.flat([poly((9, 27), (37, 28), (24, 34))], ramp(D)[3], clip=c.mask([poly((9, 27), (31, 18), (37, 28), (24, 34))]) & ~c.mask([poly((9, 24), (38, 24), (36, 28), (9, 28))]))
    c.part([poly((31, 20), (42, 8), (40, 17), (35, 28))], P, shade=1); c.part([poly((42, 8), (51.4, 13), (41, 15))], CHALK, shade=0); c.dot(43, 11, INK, 2, 2); c.dot(43, 11, WAX)
    c.part([poly((19, 24), (15 + l * .1, 19 + l * 1.25), (24, 18 + l * .9), (36, 25))], CHALK, shade=1); c.crease([cap(18, 20 + l, 27, 24, .4)], D)
    c.flat([cap(15, 28, 22, 26, .4), cap(17, 30, 24, 28.6, .4)], "#9A88B0"); c.part([ell(29, 28, 2.8)], WAX, shade=1); c.dot(28, 27, "#FFC0A0")
    return c.outline().image()

# ------------------------------------------------------------ la ciudad hundida
def wire(mode="swim", i=0):
    c = Canvas(64, 32); n, amp = 11, {"swim": 4.6, "warn": 2, "rush": 1.4, "flop": 3}[mode]; ph = i * pi / 2; P = []; live, flop = mode in ("warn", "rush"), mode == "flop"
    for k in range(n):
        x, y = 6 + k * 3.9, 19 + sin(k * .85 - ph) * amp * (1 - k / n * .7)
        if flop: y = 25 - abs(sin(k * .5 + i * 1.6)) * (7 if k < 4 else 3)
        if mode == "warn": x, y = 14 + k * 3.1, 19 + sin(k * 1.5 + ph * .3) * 5 * (1 - k / n)
        P.append((x, y))
    for d, q in ((-3, "#E0483C"), (0, BRASS), (3, "#5AA0E8")): c.part([cap(P[0][0], P[0][1], P[0][0] - 5, P[0][1] + d + sin(ph + d) * 1.4, .7)], q, shade=0)
    c.part(cur([(x, y, 2.6 + k * .1) for k, (x, y) in enumerate(P)], 4), RUBBER, shade=2)
    for k in (1, 4, 7): a, b = P[k], P[k + 1]; c.part([cap(*a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 3.5)], COPPER, shade=1)
    hx, hy = P[-1][0] + 4, P[-1][1]
    for d in (-2.8, 2.8): c.part([cap(hx + 5, hy + d, hx + 11, hy + d, 1.1)], LIT if live else BRASS, shade=0, light=1)
    c.part([loop((hx - 6, hy), (hx - 4, hy - 5.4), (hx + 2, hy - 6.4), (hx + 7, hy - 5), (hx + 7.4, hy + 5), (hx + 2, hy + 6.4), (hx - 4, hy + 5.4), n=5)], "#6A7CB0", shade=3); c.part([poly((hx + 4.6, hy - 5), (hx + 7, hy - 5), (hx + 7, hy + 5), (hx + 4.6, hy + 5))], ORANGE, shade=0, light=1)
    X, Y = round(hx - 1), round(hy - 3)
    if flop: c.dot(X, Y + 2, INK, 4, 1)
    else: c.dot(X - 1, Y - 1, INK, 6, 5); c.dot(X, Y, "#FFFFFF" if live else LIT, 4, 3); c.dot(X + 2, Y, INK, 2, 3)
    if live: spark(c, hx + 11, hy - 3, hx + 11.6, hy + 4, 3, 2, i, r=1)
    return c.outline().image()

def diver(mode="walk", i=0):
    c = Canvas(84, 66); x = 42; K = CANVAS_
    def helm(cx, cy, lvl, empty=0):
        c.part([ell(cx, cy, 13, 12.6)], COPPER, shade=5); c.part([cap(cx - 3, cy - 12.6, cx + 3, cy - 12.6, 1.7)], BRASS, shade=0, light=1); c.part([ell(cx - 9, cy + 1, 3.4, 4)], BRASS, shade=1); c.rivets([(cx - 6, cy - 8), (cx - 5, cy + 8)], COPPER)
        c.part([ell(cx + 4, cy + 1, 9, 8.8)], BRASS, shade=1); g = c.mask([ell(cx + 4, cy + 1, 7, 6.8)]); c.paint(g, rgb("#142A44"))
        if not empty: c.on("#48A8D0", 3, g, poly((cx - 5, cy - 1 + lvl), (cx + 14, cy - 1 - lvl), (cx + 14, cy + 12), (cx - 5, cy + 12))); c.on("#48A8D0", 5, g, cap(cx - 5, cy - 1 + lvl, cx + 14, cy - 1 - lvl, .5)); [c.dot(cx + a, cy + d, "#D8FFFF", 2, 2) for a, d in ((1, 5), (6, 3))]
        c.flat(cur([(cx - 1, cy - 1, .6), (cx, cy - 4, .8), (cx + 3, cy - 5, .6)]), "#FFFFFF" if not empty else "#7A98B0", clip=g)
    if mode == "slump":
        c.part([cap(x - 16, 58, x - 29, 60, 4.4, 3.6), cap(x + 8, 59, x + 20, 61, 4, 3.2)], K, shade=2); m = c.part([loop((x - 24, 62), (x - 20, 54), (x - 8, 51), (x + 8, 53), (x + 14, 62), n=5)], K, shade=4); c.crease(cur([(x - 14, 54, .5), (x - 6, 57, .7), (x + 4, 55, .5)]), K, clip=m); c.part([loop((x - 38, 63.4), (x - 37, 57), (x - 30, 57), (x - 28, 63.4), n=4)], LEAD, shade=2)
        helm(x + 17, 51, 0, 1); c.part([ell(x + 30 + i * 3, 62, 6 + i, 1.4)], "#7AD0E8", shade=0, light=1); return c.outline().image()
    s = (5, 0, -5, 0)[i % 4] if mode == "walk" else 0; b = i % 2 if mode == "walk" else 0; lvl = 1.4 if i % 2 else -1
    for dx, d, far in ((7, s, 1), (-6, -s, 0)): q = "#A08458" if far else K; X = x + dx + d * .7; c.part([cap(x + dx, 45 + b, X, 56, 5.2, 4.6)], q, shade=2); c.part([loop((X - 7, 62.6), (X - 6, 56), (X + 1, 54.6), (X + 7, 57), (X + 10, 62.6), n=4)], LEAD, shade=2); c.part([cap(X - 4.6, 55, X + 4.6, 55, 1.1)], BRASS, shade=0)
    m = c.part([loop((x - 13, 46 + b), (x - 14, 34 + b), (x - 9, 27 + b), (x + 9, 27 + b), (x + 13, 34 + b), (x + 14, 46 + b), (x + 7, 51 + b), (x - 8, 51 + b), n=5)], K, shade=5); c.crease(cur([(x - 13, 44 + b, .5), (x, 46 + b, .6), (x + 13, 43 + b, .5)]), K, clip=m)
    c.part([loop((x - 5, 33 + b), (x + 1, 34 + b), (x + 8, 32 + b), (x + 8, 41 + b), (x + 1, 43 + b), (x - 5, 41 + b), n=3)], LEAD, shade=2); c.part([cap(x - 11, 47 + b, x + 11, 47 + b, 1.4)], DARKWOOD, shade=0)
    L = {"walk": (12, 44), "raise": (-10, 8), "swing": (31, 47)}[mode]; h = (x + L[0] + (s * .4 if mode == "walk" else 0), L[1] + b); d = {"walk": (0, 1), "raise": (-.8, -.6), "swing": (.9, .5)}[mode]; e = (h[0] + d[0] * 13, h[1] + d[1] * 13)
    def anchor():
        c.part([cap(h[0] - d[0] * 4, h[1] - d[1] * 4, *e, 1.5)], "#C4D0E8", shade=1); c.part(cur([(e[0] - d[1] * 8 - d[0] * 5, e[1] + d[0] * 8 - d[1] * 5, .8), (e[0] - d[1] * 5, e[1] + d[0] * 5, 1.9), (e[0] + d[0] * 1.5, e[1] + d[1] * 1.5, 2.1), (e[0] + d[1] * 5, e[1] - d[0] * 5, 1.9), (e[0] + d[1] * 8 - d[0] * 5, e[1] - d[0] * 8 - d[1] * 5, .8)], 5), "#C4D0E8", shade=1)
    if mode != "swing": anchor()
    helm(x + 1, 15 + b, lvl); c.part([loop((x - 12, 30 + b), (x - 11, 26 + b), (x + 1, 28 + b), (x + 12, 26 + b), (x + 13, 30 + b), (x + 1, 32 + b), n=4)], BRASS, shade=2); c.part(cur([(x - 10, 13 + b, 1.8), (x - 17, 10 + b, 1.8), (x - 18, 3 + b, 1.6)], 5), RUBBER, shade=1)
    if mode == "swing": anchor()
    q = ((x + 8 + h[0]) / 2 + (2 if mode != "raise" else 8), (32 + h[1]) / 2 + 2); c.part([cap(x + 8, 32 + b, *q, 4.8, 4.2), cap(*q, *h, 4.2, 3.4)], K, shade=2); c.part([ell(*h, 3.8)], LEAD, shade=1)
    return c.outline().image()

def angler(mode="swim", i=0):
    c = Canvas(66, 56); on, s = mode == "swim", (0, 2, -2)[i % 3]; B, F, P = ("#5C58A8", "#4C8CC8", "#C89AD8") if on else ("#484A74", "#4A6088", "#7A70A0")
    c.part([loop((17, 35), (9, 28 + s), (2, 24 + s), (5, 35), (2, 46 - s), (9, 42 - s), n=5)], F, shade=2); c.part([poly((19, 24), (20, 13 + s * .5), (26, 16 + s * .5), (31, 12 + s * .5), (35, 23))], F, shade=2)
    m = c.part([loop((13, 35), (17, 25), (28, 19), (40, 21), (48, 29), (48, 37), (41, 46), (28, 48), (17, 44))], B, shade=6); c.on(P, 3, m, loop((20, 44), (30, 42), (42, 44), (40, 50), (26, 50), n=5)); c.on(P, 4, m, loop((25, 46), (33, 44.6), (40, 46), (32, 48), n=4))
    for x, y in ((20, 31), (24, 26), (19, 38)): c.on(B, 4, m, ell(x, y, 1.6))
    c.part([loop((25, 38), (18, 41 + s), (15, 47 + s), (22, 47 + s), (28, 43), n=5)], F, shade=1)
    c.part([loop((33, 36), (40, 32), (51, 31), (53, 36), (50, 43), (41, 46), (34, 42), n=5)], INK, shade=0, light=0); c.flat([loop((36, 38), (44, 35), (50, 36), (47, 41), (40, 43), n=4)], "#7A2850")
    for tx, ty, d in ((37.6, 34, 5), (42, 32.6, 6), (46.6, 31.8, 6), (50.6, 32, 5), (38, 44.6, -4), (42, 45, -5), (46, 43.6, -5), (49.6, 41.6, -4)): c.flat([poly((tx - 1.5, ty), (tx + 1.5, ty), (tx, ty + d))], "#FFF6DC")
    c.part([ell(34, 26, 5.4)], "#FFF2C0" if on else "#8A86A4", shade=1); c.dot(35, 24, INK, 3, 4); c.dot(34, 24, "#FFFFFF", 1, 2); c.part([cap(29, 22, 39, 23, 1.2)], B, shade=0) if on else c.part([loop((28, 26), (30, 20), (38, 20), (40, 26), n=4)], B, shade=1)
    lx, ly = 53, 15 + s * .6; c.part(cur([(29, 21, 1.7), (33, 9 + s * .3, 1.4), (44, 4 + s * .4, 1.2), (lx, ly - 6, 1)]), F, shade=1); c.part([cap(lx, ly - 6, lx, ly - 5, 2.6)], BRASS, shade=1)
    c.part([ell(lx, ly, 5.8)], "#FFD45C" if on else "#5A6488", shade=1); c.flat([ell(lx, ly, 3.6)], "#FFFFFF" if on else ramp("#5A6488")[2]); c.part([cap(lx - 2, ly + 5.6, lx + 2, ly + 5.6, 1)], BRASS, shade=0)
    return c.outline().image()

def warder(mode="walk", i=0):
    c = Canvas(84, 66); x, fl = 38, mode == "float"; s = (5, 0, -5, 0)[i % 4] if mode == "walk" else 0; b = i % 2 if mode in ("walk", "float") else 0; l = {"raise": -4, "bash": 7}.get(mode, 0); R, W = "#B0484E", (-1) ** i * 2
    for dx, d, far in ((6, s, 1), (-6, -s, 0)):
        q = "#667AA0" if far else STEEL
        if fl: c.part([cap(x + dx, 46, x + dx - 3 + W, 56, 3.4, 2.8)], q, shade=1); c.part([loop((x + dx - 9 + W, 62), (x + dx - 6 + W, 55), (x + dx + W, 56), (x + dx + 1 + W, 61), n=4)], LEAD, shade=1)
        else: X = x + dx + d * .7; c.part([cap(x + dx + l * .3, 46 + b, X, 56, 3.8, 3.2)], q, shade=2); c.part([loop((X - 5, 62.6), (X - 4.6, 56), (X + 1, 55), (X + 8, 62.6), n=4)], LEAD, shade=2)
    m = c.part([loop((x - 12 + l * .4, 49 + b), (x - 11 + l * .7, 36 + b), (x - 9 + l, 27 + b), (x + l, 24 + b), (x + 10 + l, 27 + b), (x + 11 + l * .7, 36 + b), (x + 12 + l * .4, 49 + b), (x + l * .4, 51 + b), n=5)], R, shade=5); c.flat(cur([(x + 2 + l, 26 + b, .6), (x + 4 + l * .7, 38 + b, .6), (x + 4 + l * .4, 51 + b, .5)]), BRASS, clip=m); [c.dot(x - 3 + l * .8, 29 + k * 5 + b, BRASS, 2, 2) for k in range(3)]
    c.part([cap(x - 11 + l * .5, 44 + b, x + 11 + l * .5, 44 + b, 1.6)], INK and "#3A3454", shade=0); c.part([ell(x + 3 + l * .5, 44 + b, 2.3)], BRASS, shade=1); c.part([ell(x - 9 + l, 28 + b, 4.6, 3.2)], BRASS, shade=1)
    hx, hy = x + 1 + l, 15 + b
    c.part([loop((hx - 9, hy + 2), (hx - 7, hy - 6), (hx + 2, hy - 8), (hx + 9, hy - 3), (hx + 10, hy + 4), (hx + 5, hy + 10), (hx - 6, hy + 9), n=5)], STEEL, shade=4); c.flat([loop((hx, hy - 3), (hx + 11, hy - 3), (hx + 11, hy + 3), (hx + 1, hy + 3), n=3)], INK); c.dot(hx + 4, hy - 1, CORAL if not fl else "#7A7898", 5, 3); c.dot(hx + 6, hy - 1, "#FFE0C0" if not fl else "#7A7898", 2, 1)
    c.part([cap(hx + 8, hy + 6, hx + 13, hy + 6, 1.5)], BRASS, shade=0, light=1); [c.dot(hx + 3 + k * 2, hy + 6, ramp(STEEL)[1], 1, 2) for k in range(2)]
    c.part([loop((hx - 10, hy - 4), (hx - 11, hy - 11), (hx - 2, hy - 14.6), (hx + 9, hy - 13), (hx + 11, hy - 5), (hx, hy - 5), n=5)], R, shade=3); c.part([cap(hx - 9, hy - 5, hx + 9, hy - 5.4, 1.4)], "#3A3454", shade=0); c.part([cap(hx + 5, hy - 4.4, hx + 15, hy - 3.6, 1.3, .8)], "#3A3454", shade=0, light=1); c.part([ell(hx + 4, hy - 9.4, 2.3)], BRASS, shade=1)
    sx = x + {"raise": 9, "bash": 28, "float": 20}.get(mode, 17); sy = 18 + b + {"raise": -3, "float": -6}.get(mode, 0)
    c.part([cap(x + 6 + l, 31 + b, (x + 6 + l + sx) / 2, sy + 22, 3.6, 3), cap((x + 6 + l + sx) / 2, sy + 22, sx + 1, sy + 20, 3, 2.8)], R, shade=1)
    m = c.part([loop((sx - 1, sy + 1), (sx + 6, sy - 2), (sx + 13, sy + 1), (sx + 14, sy + 24), (sx + 12, sy + 37), (sx + 6, sy + 43), (sx, sy + 37), (sx - 2, sy + 24), n=5)], "#F0CC80", shade=4); c.paint(ring(m) == 0, None) if 0 else None
    c.on(R, 3, m, poly((sx - 4, sy + 19), (sx + 17, sy + 19), (sx + 17, sy + 21.4), (sx - 4, sy + 21.4))); c.part([loop((sx + 1.6, sy + 7), (sx + 6, sy + 5.6), (sx + 11, sy + 7), (sx + 11, sy + 14), (sx + 6, sy + 15.6), (sx + 1.6, sy + 14), n=3)], "#1E3A54", shade=0, light=0); c.flat([cap(sx + 3.4, sy + 11, sx + 6, sy + 8, .6)], GLASS); c.flat([cap(sx + 3, sy + 25, sx + 10, sy + 25, .6), cap(sx + 3, sy + 29, sx + 10, sy + 29, .6), cap(sx + 3, sy + 33, sx + 8, sy + 33, .6)], "#94533A")
    return c.outline().image()

def signal(mode="idle", i=0):
    c = Canvas(48, 64); p = (0, 1.4, 2, 1)[i % 4] if mode == "idle" else 2.6 + i; hot = mode == "warn"; V = "#A88CE0" if not hot else "#F08A88"
    for k in range(5): x = 12 + k * 6; W = lambda j: x + sin(j * 1.2 + i * 1.5 + k) * 2.6; c.part(cur([(W(j), 30 + j * 7.6 - abs(k - 2) * j * .8, 1.7 - j * .34) for j in range(5)], 5), ("#F48A9C", "#F4B4D8", "#8AD8F0")[k % 3], shade=0, light=1)
    m = c.part([loop((9 - p, 31), (11, 17), (18, 8), (24, 6), (30, 8), (37, 17), (39 + p, 31), (24, 35), n=6)], V, shade=6); c.crease([*cur([(20, 8, .5), (15, 18, .6), (12 - p * .5, 31, .6)]), *cur([(28, 8, .5), (33, 18, .6), (36 + p * .5, 31, .6)])], V, clip=m)
    c.part([ell(24, 31, 15.6 + p, 4.8)], BRASS, shade=2); c.flat([ell(24, 31.4, 12 + p * .8, 3)], "#3A2454"); c.flat([ell(24, 31.4, 5, 1.7)], "#FFFFFF" if hot else "#7ACCE8")
    for x in (17, 27): c.dot(x, 18, INK, 4, 6 if not hot else 4); c.dot(x, 18, "#FFFFFF", 2, 2)
    if hot: c.flat([cap(16, 15, 20, 17, .7), cap(32, 15, 28, 17, .7)], INK)
    else: c.dot(23, 24, INK, 2, 1)
    c.part([cap(24, 6, 24, 3.4, 3)], BRASS, shade=1); c.part([ell(24, 2.6, 2)], CORAL if hot else GLASS, shade=0, light=1)
    return c.outline().image()

def porter(mode="walk", i=0):
    c = Canvas(72, 58); x, s = 36, (0, 2, 0, -2)[i % 4]; S = "#E07850"; g = {"walk": 0, "drop": 5 + i, "bare": 9}[mode]
    for d in (-1, 1):
        for k in range(3): kx = x + d * (16 + k * 6) + s * (-1) ** k; c.part([cap(x + d * (8 + k * 3), 18, kx, 13 - k, 2.4, 2), cap(kx, 13 - k, kx + d * 2, 1.4, 2, 1)], S, shade=1)
    c.part([loop((x - 18, 18), (x - 13, 10), (x, 7.6), (x + 13, 10), (x + 18, 18), (x + 12, 27), (x, 30), (x - 12, 27))], S, shade=6); c.part([loop((x - 12, 14), (x - 11, 9), (x, 7), (x + 11, 9), (x + 12, 14), (x, 16), n=4)], TEAL, shade=2); c.part([cap(x - 12, 14.6, x + 12, 14.6, 1.2)], BRASS, shade=0)
    c.flat(cur([(x - 4, 24, .6), (x, 22.6 if mode == "bare" else 25, .7), (x + 4, 24, .6)]), INK)
    for d in (-1, 1): c.part([cap(x + d * 6, 26, x + d * 7, 31, 1.5)], S, shade=0); c.part([ell(x + d * 7, 33, 3.6)], "#FFF6E4", shade=0); c.dot(x + d * 7 - (0 if mode != "bare" else 1), 32, INK, 2, 3); c.dot(x + d * 7 - 1, 31, "#FFFFFF")
    if mode != "bare":
        m = c.part([loop((x - 10, 40), (x - 8, 36.4), (x + 8, 36.4), (x + 10, 40), (x + 10, 51), (x + 7, 54), (x - 7, 54), (x - 10, 51), n=4)], "#B08454", shade=4); c.flat([poly((x - 1.4, 35), (x + 1.4, 35), (x + 1.4, 56), (x - 1.4, 56)), poly((x - 12, 44), (x + 12, 44), (x + 12, 46.4), (x - 12, 46.4))], ramp("#F0DCA8")[3], clip=m); c.part([poly((x + 3, 48), (x + 8, 48), (x + 8, 52), (x + 3, 52))], MARK, shade=0)
    for d in (-1, 1):
        X = lambda v: x + d * v; c.part(cur([(X(14), 24, 2.8), (X(18 + g * .6), 30, 2.6), (X(14 + g), 37, 2.6)], 5), S, shade=1); c.part([loop((X(17 + g), 36), (X(18 + g), 42), (X(13 + g), 48), (X(8.6 + g), 48.6), (X(12 + g), 43), (X(8 + g), 44), (X(9 + g), 38), (X(13 + g), 35), n=4)], S, shade=2)
    return c.outline().image()
