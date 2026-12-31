"""Rediseño: la Colada, el Cauce, la Represa, el Aserradero, el Bosque y la Refinería."""
from lindo import *
MODS = ['forge', 'tide', 'timber', 'refinery']
STEEL, DARK, BRASS, RUST, WOOD = "#7880A6", "#3C4060", "#D09A3C", "#A8542E", "#8A5238"
PINK, BONE, GLOW, HOT, COLD = "#E08C86", "#F2E8D4", "#FFC94A", "#F0702A", "#A8D0F0"
LEAF, MOSS, BARK = "#7CC048", "#5A8C48", "#7E5440"

def serpent(kind, i=0):
    cold = kind == "cold"; S, seam, hot2 = ("#6A7CA4", "#A8D0F0", "#FFFFFF") if cold else ("#7A3440", HOT, "#FFD45C")
    c = Canvas(72, 60); jaw = 5 if i else 2
    for (a, b, d) in (((4, 20), (1, 4), (15, 12)), ((13, 13), (15, .8), (26, 9)), ((24, 10), (32, 1), (36, 13))): c.part([poly(a, b, d)], "#98A8CC" if cold else "#A8463C", shade=1)
    c.part([loop((32, 34), (46, 33 + jaw * .4), (60, 33 + jaw * .8), (68, 35 + jaw), (64, 41 + jaw), (48, 45 + jaw * .6), (32, 46))], S, shade=4)
    if not cold: c.flat([poly((34, 30), (62, 29), (62, 35 + jaw), (34, 38))], "#C8321E"); c.flat([ell(38, 32, 6, 3 + jaw * .4)], GLOW)
    else: c.flat([poly((34, 30), (62, 29), (62, 35 + jaw), (34, 38))], INK)
    m = c.part([loop((4, 32), (7, 17), (20, 9), (35, 11), (46, 18), (60, 22 - jaw), (70, 26 - jaw), (67, 31 - jaw * .8), (50, 32 - jaw * .3), (38, 34), (34, 44), (22, 51), (9, 45))], S, shade=9)
    for w, q in ((1.6, seam), (.7, hot2)): c.flat([*cur([(7, 26, w), (14, 20, w), (20, 26, w), (28, 22, w * .7)]), *cur([(9, 38, w), (17, 42, w), (24, 37, w), (30, 42, w * .6)]), *cur([(48, 23 - jaw * .4, w * .6), (56, 26 - jaw * .8, w * .6), (62, 25 - jaw, w * .4)])], q, clip=m)
    for x in (44, 51, 58): c.flat([poly((x, 31 - jaw * .5), (x + 5, 31 - jaw * .6), (x + 3, 36 - jaw * .4))], BONE if cold else "#FFF0B0"); c.flat([poly((x - 1, 35 + jaw * .7), (x + 4, 35 + jaw * .75), (x + 1, 31 + jaw * .5))], BONE if cold else "#FFF0B0")
    c.flat([loop((31, 18), (38, 16), (44, 20), (40, 24), (33, 23), n=4)], INK)
    if cold: c.dot(34, 20, "#A8D0F0", 6, 1)
    else: c.dot(34, 18, "#FFD24A", 6, 4); c.dot(36, 18, "#FFFFFF", 3, 2)
    c.part([poly((30, 17), (34, 14), (46, 19), (44, 21))], S, shade=1)
    return c.outline().image()

def coil(cold):
    c = Canvas(40, 40); S = "#6A7CA4" if cold else "#7A3440"
    for x in (12, 24): c.part([poly((x - 5, 9), (x, .8), (x + 6, 7))], "#98A8CC" if cold else "#A8463C", shade=1)
    m = c.part([loop((3, 20), (8, 8), (20, 4), (32, 8), (37, 20), (32, 32), (20, 37), (8, 32))], S, shade=7)
    for w, q in ((1.7, "#A8D0F0" if cold else HOT), (.7, "#FFFFFF" if cold else "#FFD45C")): c.flat([*cur([(6, 16, w), (13, 19, w), (19, 12, w), (28, 15, w), (34, 11, w * .5)]), *cur([(8, 30, w * .6), (15, 26, w), (22, 31, w), (32, 26, w * .6)])], q, clip=m)
    return c.outline().image()

MUD, COPPER = "#A8785C", "#DC7E44"
def lamprey(up=0.0, bite=False):
    c = Canvas(40, 56)
    if not up:
        c.part([loop((7, 57), (11, 52), (20, 49.6), (29, 52), (33, 57), n=5)], MUD, shade=3)
        for x in (15, 22): c.dot(x, 51, INK, 4, 3); c.dot(x, 51, GLOW, 3, 2); c.dot(x + 1, 51, INK, 1, 2)
        return c.outline().image()
    top = 54 - up * 34
    c.part([loop((8, 58), (11, 52), (20, 50.6), (29, 52), (33, 58), n=4)], "#8A6048", shade=2)
    m = c.part([loop((12, 56), (11, 40 + (1 - up) * 10), (10, top + 14), (20, top + 6), (29, top + 14), (28, 40 + (1 - up) * 10), (28, 56), n=4)], MUD, shade=6)
    c.on("#E8C09C", 3, m, loop((20, 56), (19, top + 22), (22, top + 14), (27, top + 16), (26, 56), n=4))
    for k in range(int(up * 5)): c.crease(cur([(18, 52 - k * 6, .4), (23, 53 - k * 6, .5), (28, 51.6 - k * 6, .4)]), "#C89878", clip=m)
    c.part([poly((13, top + 12), (5, top + 16), (4, top + 6), (12, top + 4))], RUST, shade=1)          # aletas
    c.part([ell(20, top + 6, 11.6, 10.6)], MUD, shade=3); c.part([ell(22.4, top + 6, 9, 8.8 if bite else 7.4)], "#D8707A", shade=1); c.flat([ell(22.4, top + 6, 7.6, 7.4 if bite else 5.8)], "#4A1430")
    for k in range(9):
        a = k * 2 * pi / 9; ry = 7.4 if bite else 5.8; P = lambda q, r: (22.4 + cos(a + q) * 7.8 * r, top + 6 + sin(a + q) * (ry + .4) * r); c.flat([poly(P(-.26, 1), P(.26, 1), P(0, .48))], BONE)
    c.flat([ell(22.4, top + 6.4, 2)], "#D8405A")
    c.dot(11, top + 1, INK, 5, 4); c.dot(12, top + 1, GLOW, 3, 3); c.dot(13, top + 1, INK, 1, 3)
    return c.outline().image()

def net(i=0, cast=False):
    c = Canvas(48, 52); G, R = "#4E9AA0", "#E8D09C"
    c.part([cap(24, 12, 24, 8, 2)], STEEL, shade=1); c.part([cap(8, 8, 40, 8, 1.1)], STEEL, light=0)
    for x in (8, 40): w = 7 if i % 2 else 3; c.part([cap(x, 8, x, 6, 1.5)], BRASS, shade=0); c.flat([cap(x - w, 4, x + w, 4, .9)], "#E4F0F8")
    if not cast:
        m = c.mask([loop((13, 25), (35, 25), (32, 38), (27, 46), (21, 46), (16, 38), n=4)])
        g = c.mask([cap(x0, 25, x0 + d, 48, .55) for x0 in range(4, 46, 5) for d in (12, -12)]); c.paint(m & g, rgb(R)); c.paint(m & ~shift(m, 1, 0), rgb(R)); c.paint(m & ~shift(m, -1, 0), rgb(R))
        c.part([ell(24, 47, 3)], RUST, shade=1); c.part([loop((20, 38), (25, 35), (29, 38), (32, 35), (31, 41), (28, 40), (24, 42), n=3)], "#8CC8E4", shade=1); c.dot(22, 38, INK)
    b = c.part([loop((9, 18), (12, 12), (24, 10), (36, 12), (39, 18), (34, 26), (14, 26))], G, shade=4); c.part(cur([(12, 25, 1.4), (24, 27, 1.7), (36, 25, 1.4)]), BRASS, shade=1)
    c.rivets([(12, 17), (35, 17)], G); lens(c, 25, 18, 5.4, "#FFB03A")
    return c.outline().image()

def eel(i=0, zap=False):
    c = Canvas(72, 32); P = [(8 + k * 7.6, 16 + sin(i * pi / 2 + k * .9) * 4.4 * (1 - k / 11)) for k in range(8)]
    f = [(x, y - 3.4 - k * .45) for k, (x, y) in enumerate(P)]
    c.part([poly(*[(x, y) for x, y in P[1:7]], *[(x + (0 if k % 2 else 2), y - (3.4 if k % 2 else 0)) for k, (x, y) in list(enumerate(f))[6:0:-1]])], "#58C8C8", shade=1)     # cresta
    c.part([poly((P[0][0] - 6, P[0][1] - 5), (P[0][0] + 5, P[0][1] - 1), (P[0][0] + 5, P[0][1] + 1.4), (P[0][0] - 5, P[0][1] + 5), (P[0][0] - 2, P[0][1]))], "#58C8C8", shade=1)
    m = c.part(cur([(x, y, 1.6 + k * .62) for k, (x, y) in enumerate(P)]), COPPER, shade=3)
    c.on("#FFD8A0", 3, m, *cur([(x + .4, y + 1.2 + k * .5, .4 + k * .2) for k, (x, y) in enumerate(P)]))
    for k in range(1, 7): x, y = P[k]; r = 1.8 + k * .62; c.part([poly((x - 1.4, y - r), (x + 1.4, y - r), (x + 1.8, y + r), (x - 1, y + r))], BRASS, shade=0, line=.5)
    hx, hy = P[-1]
    c.part([loop((hx - 6, hy), (hx - 4, hy - 5.4), (hx + 2, hy - 6.4), (hx + 8, hy - 3), (hx + 10.4, hy), (hx + 8, hy + 3), (hx, hy + 5.6), (hx - 5, hy + 4))], COPPER, shade=4)
    c.flat(cur([(hx, hy + 3, .5), (hx + 5, hy + 2, .6), (hx + 9, hy + .6, .5)]), INK); c.dot(hx + 6, hy + 2, BONE, 1, 1); c.dot(hx + 3, hy + 3, BONE, 1, 1)
    c.dot(hx, hy - 4, INK, 5, 4); c.dot(hx + 1, hy - 3, "#9FF4FF" if zap else "#FFE48A", 3, 2); c.dot(hx + 2, hy - 3, "#FFFFFF" if zap else INK, 1, 2)
    if zap:
        for k in (1, 3, 5): x, y = P[k]; c.flat([poly((x - 2, y - 6), (x + 2, y - 12), (x + 1, y - 8), (x + 5, y - 10), (x, y - 3))], "#CFFCFF")
    return c.outline().image()

def jelly(i=0, swell=0.0):
    c = Canvas(48, 52); r = 13 + swell * 5; J, T = "#6CCCEC", "#4EA6D8"
    for k in range(5):
        x = 24 + (k - 2) * 5; s = sin(i * 1.57 + k); c.part(cur([(x, 26, 1.7), (x + s * 2, 33, 1.5), (x - s * 2.4, 39, 1.2), (x + s * 2.4, 44 + (k % 2) * 4, .4)]), "#F0A0C8" if k % 2 else T, light=1, shade=0)
    d = r * .84
    m = c.part([loop((24 - r, 27), (24 - r, 18), (24 - r * .6, 20 - d * .86), (24, 20 - d), (24 + r * .6, 20 - d * .86), (24 + r, 18), (24 + r, 27))], J, shade=8)
    c.on(J, 4, m, loop((24 - r * .62, 24), (24 - r * .5, 14), (24, 10), (24 + r * .5, 14), (24 + r * .62, 24), n=5))
    c.part([ell(24, 20, 5 + swell * 4, 4.4 + swell * 3)], "#FF8A6A" if swell else "#F4B8DC", shade=1); 
    for x in (20, 26): c.dot(x, 19, INK, 2, 3); c.dot(x, 19, "#FFFFFF")
    c.part(cur([(24 - r, 27, 1.8), (24, 28.4, 2.2), (24 + r, 27, 1.8)]), BRASS, shade=1); c.dot(23, 27, ramp(BRASS)[5], 3, 2)
    c.flat(cur([(24 - r * .74, 19, .9), (24 - r * .6, 14, 1.2), (24 - r * .3, 11, .8)]), "#FFFFFF")
    return c.outline().image()

SHELL, SKIN = "#3E8C78", "#A4C46C"
def turtle(step=0.0, spin=-1, flipped=False):
    c = Canvas(60, 44); R = "#E0483C"
    if spin >= 0:
        m = c.part([ell(30, 28, 19.4, 13.4)], SHELL, shade=4); c.part([ell(30, 26.4, 17, 8.6)], R, shade=2); c.part([ell(30, 26.4, 13, 5.8)], ramp(SHELL) and "#2E6E64", shade=0, light=0); a = spin * pi / 4
        for k in range(3): c.part([cap(30 + cos(a + k * pi / 3) * 14, 26.4 + sin(a + k * pi / 3) * 6.6, 30 - cos(a + k * pi / 3) * 14, 26.4 - sin(a + k * pi / 3) * 6.6, 1.3)], R, shade=0)
        c.part([ell(30, 26, 4, 3)], BRASS, shade=1); return c.outline().image()
    if flipped:
        c.part([loop((11, 32), (14, 24), (30, 21), (46, 24), (49, 32), (42, 41), (30, 43), (18, 41))], SHELL, shade=6); c.part([ell(30, 26, 16.6, 6)], "#F0D898", shade=2); c.crease([cap(22, 21, 20, 31, .5), cap(38, 21, 40, 31, .5), cap(15, 26, 45, 26, .5)], "#F0D898")
        for x, d in ((17, -3), (25, -1), (36, 1), (44, 3)): c.part([cap(x, 24, x + d + sin(step) * 2, 14, 3, 2.6)], SKIN, shade=1)
        c.part([loop((45, 27), (49, 23), (55, 25), (56, 29), (51, 32), n=4)], SKIN, shade=1); c.dot(50, 27, INK, 4, 1); c.dot(51, 26, INK, 1, 3)
        return c.outline().image()
    for k, (x, far) in enumerate(((22, 1), (44, 1), (15, 0), (38, 0))):
        s = sin(step + (k % 2 ^ far) * pi) * 4; c.part([cap(x, 34, x + s, 40, 3.6, 3)], "#6E8E50" if far else SKIN, shade=1); c.part([loop((x + s - 4, 42.6), (x + s - 3, 38.6), (x + s + 3, 38.6), (x + s + 5, 42.6), n=3)], "#6E8E50" if far else SKIN, shade=1)
    c.part([poly((8, 32), (2, 34), (9, 37))], SKIN, shade=1); c.part([cap(42, 33, 49, 29, 4.4, 4)], SKIN, shade=1)
    c.part([loop((46, 29), (47, 23), (53, 21), (58, 24), (59, 28), (56, 32), (49, 33))], SKIN, shade=3); eye(c, 52, 24, "#C46A2C", 3, 4); c.crease(cur([(53, 30, .5), (56, 30, .5), (58, 29, .4)]), SKIN)
    m = c.part([loop((8, 35), (9, 25), (16, 17), (28, 14), (40, 17), (47, 25), (48, 35))], SHELL, shade=7)
    for a in (((19, 17, .7), (17, 26, .7), (20, 35, .7)), ((37, 17, .7), (39, 26, .7), (36, 35, .7)), ((9, 27, .7), (28, 26, .8), (47, 27, .7))): c.crease(cur(a), SHELL, clip=m)
    for x, y in ((24, 22), (12, 31), (24, 30), (42, 31)): c.on(SHELL, 4, m, ell(x, y, 2.6, 1.4))
    c.part(cur([(7, 35, 1.9), (28, 37, 2.2), (49, 35, 1.9)]), BRASS, shade=1)
    c.part([cap(28, 15, 28, 11, 2)], BRASS, shade=1); c.part([ell(28, 10.4, 11.4, 4)], R, shade=1); c.flat([ell(28, 10.4, 8, 2.2)], INK); c.part([cap(18, 10.4, 38, 10.4, .9), cap(28, 7.6, 28, 13.4, 1)], R, shade=0, line=0); c.part([ell(28, 10.4, 2.4, 1.8)], BRASS, shade=0)
    return c.outline().image()

def suit(step=0.0, hug=0.0):
    c = Canvas(56, 64); S = "#C4A468"
    for k, side in enumerate((1, -1)):
        s = sin(step + (1 - k) * pi) * 4; x = 27 + side * 5; col = "#927A50" if side > 0 else S
        c.part([loop((x - 5, 42), (x + 5, 42), (x + s + 5, 50), (x + s + 4.4, 57), (x + s - 4.4, 57), (x + s - 5, 50), n=4)], col, shade=3)
        c.part([loop((x + s - 5, 63), (x + s - 5, 57), (x + s, 55), (x + s + 5, 57.6), (x + s + 9, 61), (x + s + 9, 63), n=4)], DARK, shade=2); c.part([cap(x + s - 4, 57, x + s + 4, 57, 1.2)], BRASS, shade=0)
    c.part([cap(20, 30, 14 + hug * 14, 39 - hug * 8, 4.2, 3.6)], "#927A50", shade=1); c.part([ell(13 + hug * 15, 40 - hug * 8.6, 3.6)], "#7A4A34", shade=1)
    m = c.part([loop((15, 44), (15, 34), (19, 26), (28, 24), (37, 26), (41, 34), (41, 44), (28, 47))], S, shade=6); c.crease(cur([(22, 38, .5), (25, 41, .6), (23, 45, .5)]), S, clip=m)
    c.part([cap(16, 41, 40, 41, 1.8)], "#7A4A34", shade=1); c.part([poly((25, 38), (31, 38), (31, 44), (25, 44))], BRASS, shade=1); c.part([poly((22, 31), (33, 31), (32, 37), (23, 37))], STEEL, shade=1)
    c.part(cur([(16, 28, 2), (28, 30, 2.6), (40, 28, 2)]), BRASS, shade=1)
    c.part([ell(28, 15.6, 12.8, 12.6)], BRASS, shade=4); c.part([ell(15.6, 16, 2.6, 3.4)], BRASS, shade=1); c.part([cap(26, 3.6, 30, 3.6, 1.6)], BRASS, shade=1); c.rivets([(20, 7), (19, 23), (30, 26)], BRASS)
    c.part([ell(32, 16, 8.8)], ramp(BRASS) and "#96682C", shade=1); g = c.flat([ell(32, 16, 7)], "#12283E"); y = 17 + sin(step) * 1
    c.flat([poly((24, y), (28, y - 1), (33, y + 1), (40, y), (40, 26), (24, 26))], "#3E9CC8", clip=g); c.flat([cap(25, y + 1, 39, y + 1, .6)], "#A8E8FF", clip=g); c.dot(35, y + 3, "#DFF8FF", 2, 2); c.dot(30, y + 4, "#DFF8FF")
    c.flat(cur([(26.4, 15, .7), (28, 11.4, .8), (31, 10, .6)]), "#FFFFFF")
    c.part([cap(36, 30, 41 + hug * 8, 38 - hug * 9, 4.2, 3.6)], S, shade=1); c.part([ell(43 + hug * 8, 39.4 - hug * 10, 3.8)], "#7A4A34", shade=1)
    return c.outline().image()

def dredge(jam=False, arm=0):
    c = Canvas(184, 116); H, T = "#A44A34", "#4E8C94"
    for k in range(6): c.part([ell(44 + k * 19, 107, 9, 7)], DARK, shade=2); c.part([ell(44 + k * 19, 107, 3)], STEEL, shade=0)
    c.part([cap(40, 113, 142, 113, 1.6)], "#2C2C46", shade=1)
    m = c.part([loop((8, 69), (30, 68), (90, 66), (150, 62), (172, 57), (162, 82), (150, 102), (110, 106), (60, 107), (32, 104), (17, 88))], H, shade=12)
    for y in (80, 92): c.crease(cur([(10, y + 1, .7), (90, y, .8), (168, y - 6, .7)]), H, clip=m); c.on(H, 4, m, *cur([(12, y + 2.6, .5), (90, y + 1.6, .6), (166, y - 4.6, .5)]))
    c.on(BONE, 3, m, *cur([(20, 99, 1.5), (90, 101, 1.6), (164, 93, 1.5)])); c.rivets([(22 + k * 18, 74 - k * .6) for k in range(8)], H)
    c.part(cur([(6, 69, 3), (90, 66, 3.4), (172, 57, 3)]), "#D8C08C", shade=1)
    c.part([loop((94, 64), (96, 36), (100, 32), (136, 31), (141, 35), (143, 62), n=3)], T, shade=5); c.part([loop((88, 33), (93, 26), (118, 22), (143, 25), (149, 32), (118, 34), n=4)], "#C04E3C", shade=3)
    c.part([cap(108, 24, 108, 14, 1)], STEEL, shade=0); c.part([poly((108, 14), (122, 17), (108, 20))], BRASS, shade=1)
    for x in (102, 122):
        c.part([poly((x - 1, 40), (x + 15, 39.4), (x + 15, 57), (x - 1, 57))], BRASS, shade=0); c.flat([poly((x + 1, 42), (x + 13, 42), (x + 13, 55), (x + 1, 55))], "#3E3450" if jam else ramp("#FFC45A")[3]); c.flat([poly((x + 1, 42), (x + 8, 42), (x + 1, 50))], "#4E4464" if jam else "#FFE8A0"); c.flat([cap(x + 7, 42, x + 7, 55, .6)], ramp(BRASS)[1])
    c.part([loop((150, 61), (150, 42), (158, 40), (162, 58), n=3)], DARK, shade=3); c.part([cap(149, 43, 159, 42, 2)], BRASS, shade=1)
    c.part([cap(60, 66, 34, 34 + arm, 5.4, 4.4)], "#F0B43C", shade=2); c.part([cap(34, 34 + arm, 24, 60 + arm, 4.4, 3.6)], "#F0B43C", shade=2)
    for t in (.3, .5, .7): x, y = 60 - 26 * t, 66 - (32 - arm) * t; c.flat([poly((x - 4, y - 1), (x, y - 5), (x + 3, y - 2), (x - 1, y + 2))], "#4A3426", clip=c.mask([cap(60, 66, 34, 34 + arm, 4)]))
    for x, y, r in ((60, 66, 7.4), (34, 34 + arm, 5.6), (24, 61 + arm, 5)): c.part([ell(x, y, r)], DARK, shade=1); c.part([ell(x, y, r * .45)], BRASS, shade=0)
    c.part([ell(74, 88, 10)], BONE, shade=1); c.part([cap(74, 81, 74, 94, 1.3), cap(69, 84, 79, 84, 1), *cur([(66.6, 88, .8), (69, 93, 1.2), (74, 95, 1.3), (79, 93, 1.2), (81.4, 88, .8)])], "#2E6E84", shade=0, light=0, line=0)
    return c.outline().image()

def paddle(jam=False):
    c = Canvas(68, 68); B = "#F0B43C" if not jam else "#F0604A"
    for k in range(8):
        a = k * pi / 4; at = lambda u, v: (34 + cos(a) * u - sin(a) * v, 34 + sin(a) * u + cos(a) * v)
        c.part([loop(at(20, -5), at(28, -8), at(33, -5), at(31, 5), at(26, 8), at(20, 6), n=4)], B, shade=2); c.flat([poly(at(30.6, 0), at(34, 2), at(30, 5))], BONE)
    c.part([ell(34, 34, 23.6)], "#7A6458", shade=3); c.flat([ell(34, 34, 18.4)], INK)
    c.part([cap(34 - cos(k * pi / 4) * 19, 34 - sin(k * pi / 4) * 19, 34 + cos(k * pi / 4) * 19, 34 + sin(k * pi / 4) * 19, 2)  for k in range(4)], "#A8907C", shade=1)
    c.part([ell(34, 34, 8)], DARK, shade=2); c.part([ell(34, 34, 4.6)], BRASS, shade=1)
    return c.outline().image()

def maw(open_=0.0):
    """El Desagüe: una boca de caño podrida, negra por dentro, con los ojos redondos y sin párpado del original."""
    c = Canvas(120, 92); G = "#2E4850"
    for a in ((40, 28, 34, 17, 29, 7), (77, 28, 84, 19, 90, 9), (58, 26, 58, 15, 60, 5)):
        c.part(cur([(a[0], a[1], 4), (a[2], a[3], 3.4), (a[4], a[5], 2.8)]), "#5C6684", shade=1); c.flat([ell(a[4], a[5] - 1.4, 1.7, 1)], INK)
        c.flat([cap(a[2] - 2.6, a[3] + 2, a[2] + 2.6, a[3] + 1.4, .5)], ramp("#5C6684")[1])
    m = c.part([poly((9, 91), (13, 70), (17, 49), (28, 36), (40, 26), (52, 23), (66, 23), (79, 25), (92, 36), (103, 48), (107, 69), (111, 91))], G, shade=9)
    c.on(G, 1, m, loop((22, 60), (34, 42), (60, 34), (86, 42), (98, 60), (92, 92), (28, 92), n=5)); c.on(G, 0, m, poly((9, 86), (111, 86), (111, 92), (9, 92)))
    for x, y, h in ((15, 66, 14), (20, 54, 9), (101, 56, 12), (105, 70, 13), (49, 25, 6), (70, 25, 8)): c.on("#17242C", 3, m, cap(x, y, x, y + h, .9, .3))     # chorreos
    for a in ((18, 57, 44, 31), (101, 54, 76, 29)): c.part([cap(*a, 4)], "#6E4038", shade=2); c.crease([cap(a[0] + 2, a[1], a[2], a[3] + 2, .5)], "#6E4038")
    for x, d in ((28, -2), (92, 2)): c.part([cap(x, 90, x + d, 55, 3.6)], "#7A3E30", shade=2); c.rivets([(x + d - 1, 64), (x + d * .4 - 1, 80)], "#7A3E30")
    gap = 5 + open_ * 15; c.part([ell(60, 60, 36, 11 + gap)], "#1C2630", shade=1); h = c.flat([ell(60, 60, 34, 10 + gap)], "#07060E")
    if open_:     # la luz queda al fondo, lejos
        for r, q in ((1, "#0E3244"), (.72, "#1C6A80"), (.42, "#5CC8D4"), (.2, "#D8FFFA")): c.flat([ell(60, 62, 19 * r, gap * .86 * r)], q, clip=h)
    for k in range(7):     # dientes disparejos y afilados
        x = 32 + k * 9.4; d = abs(k - 3) * 1.6; u, w, t = ((0, 3, 0), (2, 0, 1), (-1, 2, -1), (3, -1, 0), (0, 3, 1), (2, 0, -1), (-1, 2, 0))[k]; T = "#CFC4A4" if k % 3 else "#B8A884"
        q = c.part([poly((x - 5, 48 - gap + d), (x + 5, 48 - gap + d), (x + 2.4, 55 - gap * .5 + d), (x + t, 62 - gap * .2 + d + u * .6), (x - 2.8, 54 - gap * .5 + d))], T, shade=1); c.on("#6E4038", 2, q, poly((x - 6, 46 - gap + d), (x + 6, 46 - gap + d), (x + 5, 50 - gap + d + u * .4), (x - 5, 50.6 - gap + d)))
        q = c.part([poly((x - 5, 74 + gap - d), (x + 5, 74 + gap - d), (x + 2.8, 67 + gap * .5 - d), (x - t, 60 + gap * .2 - d - w * .6), (x - 2.4, 68 + gap * .5 - d))], T, shade=1); c.on("#6E4038", 2, q, poly((x - 6, 76 + gap - d), (x + 6, 76 + gap - d), (x + 5, 72 + gap - d - w * .4), (x - 5, 71.4 + gap - d)))
    E = "#FFD24A" if open_ else "#D8362C"
    for x in (42, 80):
        c.flat([ell(x, 34.4, 8.4, 8)], ramp(G)[0], clip=m); c.part([ell(x, 34, 6.4)], "#1E1C2C", shade=1); c.flat([ell(x + .6, 34, 3.6)], ramp(E)[1]); c.flat([ell(x + .8, 34, 2.8)], E); c.dot(x, 32, "#FFF2C8" if open_ else "#FF9A84", 2, 1)
    return c.outline().image()

def corwen(step=None, cane="rest", lean=0.0, blink=False):
    c = Canvas(120, 96); x, y = 56, 93; W, B, D = "#F0F2F8", "#4A78B0", "#2E4A7C"; lx = lean * 10; O = "#E0A050"
    for k, side in enumerate((1, -1)):
        s = 0 if step is None else sin(step + (1 - k) * pi) * 9; q = "#A8743C" if side > 0 else O; x0 = x + side * 3
        c.part([cap(x0, 62, x0 + s * .4 - 1, 78, 1.8, 1.4), cap(x0 + s * .4 - 1, 78, x0 + s, y - 2, 1.4, 1.2)], q, shade=1); c.part([ell(x0 + s * .4 - 1, 78, 2)], q, shade=0)
        c.part([cap(x0 + s - 3, y - .6, x0 + s + 7, y - .6, 1.1, .8)], q, shade=0)
    # cola del vestido, vestido de lago con olas y ala como capa
    c.part([poly((x - 14 - lx * .4, 60), (x - 30 - lx * .7, 66), (x - 24 - lx * .6, 69), (x - 32 - lx * .6, 73), (x - 14, 74))], D, shade=2)
    m = c.part([loop((x - 16 - lx * .5, 62), (x - 10, 47), (x + 2 + lx * .8, 39), (x + 12 + lx, 44), (x + 13 + lx * .8, 56), (x + 11, 74), (x, 78), (x - 12, 75))], B, shade=7)
    c.on("#8FD0F0", 3, m, *cur([(x - 14, 74, .8), (x - 6, 71, .9), (x + 2, 74, .9), (x + 12, 70, .8)])); c.on("#8FD0F0", 4, m, *cur([(x - 12, 78, .8), (x - 3, 75, .9), (x + 4, 78, .9), (x + 12, 74, .8)]))
    w = c.part([loop((x + 2 + lx * .5, 44), (x + 5 + lx * .4, 53), (x - 2, 63), (x - 14 - lx * .3, 68), (x - 27 - lx * .6, 68), (x - 18 - lx * .4, 56), (x - 8, 46))], "#8CA8D4", shade=5)
    for k in range(4): c.crease(cur([(x - 24 + k * 6 - lx * .4, 68 - k * 1.4, .6), (x - 14 + k * 5, 60 - k * 1.6, .5), (x - 4 + k * 2, 50 + k * 1.6, .4)]), "#8CA8D4", clip=w)
    nx, ny = x + 6 + lx, 45; hx, hy = x + 12 + lx * 1.6, 16 + abs(lean) * 5
    c.part(cur([(nx, ny, 5), (nx + 4, ny - 8, 4), (x + 3 + lx * 1.1, 32 + abs(lean) * 2, 3.4), (hx - 6, hy + 8, 3), (hx - 2, hy + 1, 3.4)]), W, shade=3)
    c.part([poly((hx - 2, hy - 4), (hx - 14, hy - 9), (hx - 25, hy - 5), (hx - 16, hy - 4), (hx - 22, hy + 1), (hx - 10, hy), (hx - 2, hy + 1))], D, shade=2)     # penacho
    c.part([loop((hx - 7, hy), (hx - 4, hy - 6), (hx + 3, hy - 6.4), (hx + 8, hy - 2), (hx + 7, hy + 3), (hx, hy + 6), (hx - 5, hy + 5))], W, shade=3)
    c.part([poly((hx - 5, hy - 5), (hx + 3, hy - 6.6), (hx + 8, hy - 3), (hx, hy - 3.4))], D, shade=0)
    c.part([poly((hx + 6, hy - 3), (hx + 14, hy - 2), (hx + 28, hy + 3), (hx + 14, hy + 3.4), (hx + 6, hy + 4))], "#F8B840", shade=1); c.crease([cap(hx + 8, hy + 1, hx + 25, hy + 2.4, .5)], "#F8B840")
    eye(c, hx + 2, hy - 2, "#F0B030", 4, 3, shut=blink)
    c.part([loop((x - 6, 44), (x + 2 + lx, 39), (x + 12 + lx, 41), (x + 13 + lx, 46), (x + 3 + lx, 47), n=4)], W, shade=2); c.part([ell(x + 9 + lx, 45, 2.2)], "#50D8D0", shade=1)
    sx, sy = x + 9 + lx, 50
    ends = {"rest": ((sx + 9, 60), (sx + 11, 34), (sx + 9, 92)), "up": ((sx + 6, 38), (sx - 12, 22), (sx + 34, 48)), "thrust": ((sx + 16, 48), (sx - 2, 50), (sx + 50, 46)), "guard": ((sx + 10, 46), (sx + 14, 18), (sx + 7, 74)),
            "sweep": ((sx + 12, 62), (sx - 4, 54), (sx + 42, 80)), "lever": ((sx + 8, 34), (sx + 9, 30), (sx + 9, 38))}
    hand, a, b = ends[cane]
    if cane != "lever":
        c.part([cap(*a, *b, 1.4)], "#E8C078", shade=1); L = hypot(b[0] - a[0], b[1] - a[1]); u, v = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        for k in range(1, 7): c.dot(a[0] + u * L * k / 7 - .5, a[1] + v * L * k / 7 - .5, "#C43A3A" if k % 2 else INK, 2, 1) if abs(v) > .5 else c.dot(a[0] + u * L * k / 7 - .5, a[1] + v * L * k / 7 - .5, "#C43A3A" if k % 2 else INK, 1, 2)
        c.part([ell(*a, 2.8)], "#50D8D0", shade=1)
    c.part([cap(sx - 2, sy - 1, (sx + hand[0]) / 2 - 1, (sy + hand[1]) / 2 + 2, 3.6, 3), cap((sx + hand[0]) / 2 - 1, (sy + hand[1]) / 2 + 2, *hand, 2.8, 2.2)], B, shade=1); c.part([ell(*hand, 2.5)], W, shade=1)
    return c.outline().image()

def saw_teeth(cx, cy, r, turn, count=10, long=4):
    out = []
    for k in range(count):
        a = turn + k * 2 * pi / count; out.append(poly((cx + cos(a - .1) * (r - 1), cy + sin(a - .1) * (r - 1)), (cx + cos(a + .3) * (r + long), cy + sin(a + .3) * (r + long)), (cx + cos(a + .42) * (r - 1), cy + sin(a + .42) * (r - 1))))
    return out

def saw(turn=0.0):
    c = Canvas(32, 32); c.part([*saw_teeth(16, 16, 10.4, turn), ell(16, 16, 10.4)], "#C4D0E8", shade=2)
    m = c.mask([ell(16, 16, 9.6)]); c.on("#C4D0E8", 5, m, *cur([(9, 13, .8), (12, 9, .9), (16, 7.6, .7)])); c.on("#C4D0E8", 2, m, *cur([(22.6, 20, 1), (19, 23, 1.1), (14, 24, .8)]))
    for k in range(3): a = turn + k * 2 * pi / 3; c.flat([ell(16 + cos(a) * 7, 16 + sin(a) * 7, 1.3)], INK)
    c.part([ell(16, 16, 5)], "#E0483C", shade=1)
    c.dot(13, 14, INK, 2, 3); c.dot(17, 14, INK, 2, 3); c.dot(13, 14, "#FFE48A"); c.dot(18, 14, "#FFE48A"); c.dot(12, 13, INK, 3); c.dot(17, 13, INK, 3)
    return c.outline().image()

def segment(broken=False, big=1.0):
    c = Canvas(round(24 * big), round(26 * big), big); B = BARK if not broken else "#5A4444"
    for x in (7, 15): c.part([cap(x, 17, x - 1, 20, 1.5, 1.2), cap(x - 1, 20, x - 3, 24, 1.2, .5)], "#F0A040", shade=1)
    m = c.part([loop((2, 12), (3, 6), (9, 4), (17, 4.6), (19, 12), (17, 19.4), (9, 20), (3, 18), n=4)], B, shade=4)
    c.crease([*cur([(4, 8, .5), (10, 7, .5), (17, 8.4, .5)]), *cur([(3, 13, .5), (10, 14, .5), (17, 13, .5)])], B, clip=m)
    if not broken: c.part([ell(8, 4.6, 3.4, 1.4)], LEAF, shade=1)
    c.part([ell(18, 12, 3.2, 6.8)], "#F0CC90", shade=1); c.flat([ell(18.2, 12, 2, 4.6)], ramp("#F0CC90")[2]); c.flat([ell(18.3, 12, 1.1, 2.8)], ramp("#F0CC90")[4])
    if broken: c.flat(cur([(5, 5, .6), (9, 10, .7), (7, 15, .7), (11, 20, .5)]), "#F0702A", clip=m)
    return c.outline().image()

def worm(step=0, big=1.0, open_=0.0):
    c = Canvas(round(34 * big), round(28 * big), big); R = "#C04E34"
    for x in (6, 12, 18): d = 2 if (step + x // 6) % 2 else -1; c.part([cap(x, 18, x + d * .5, 21, 1.6, 1.2), cap(x + d * .5, 21, x + d, 26, 1.2, .5)], "#F0A040", shade=1)
    m = c.part([loop((1.6, 13), (3, 6), (10, 4), (17, 5), (18, 13), (16, 21), (8, 22), (3, 19), n=5)], "#8E3A34", shade=5); c.crease(cur([(7, 4, .5), (9, 12, .5), (6.6, 22, .5)]), "#8E3A34", clip=m); c.on("#8E3A34", 4, m, *cur([(9, 6, .5), (10.4, 10, .5)]))
    c.part(cur([(18, 6, .9), (16, 2, .8), (12, 1.4, .5)]), "#F0A040", shade=0); c.part(cur([(22, 6, .9), (23, 2, .8), (20, 1, .5)]), "#F0A040", shade=0)
    c.part([loop((13, 13), (15, 6), (22, 4), (27, 8), (28, 13), (26, 19), (20, 21.6), (14, 19), n=5)], R, shade=4)
    for s in (-1, 1): c.part([loop((24, 13 + s * 3), (28, 13 + s * (6 + open_ * 2.4)), (32, 13 + s * (4.4 + open_ * 3)), (33, 13 + s * (1 + open_ * 2.6)), (29, 13 + s * (2.6 + open_ * 2)), n=4)], BONE, shade=1)
    c.dot(20, 8, INK, 5, 4); c.dot(21, 9, "#FFD24A", 4, 3); c.dot(23, 9, INK, 1, 3); c.dot(21, 9, "#FFFFFF"); c.flat([poly((19, 6.6), (26, 9), (25, 7.6), (20, 5.4))], ramp(R)[1])
    c.crease(cur([(19, 16, .5), (22, 17.4, .5), (25, 16.4, .5)]), R)
    return c.outline().image()

def spore(i=0):
    c = Canvas(34, 38); r = 11 + (i % 2) * .8; V = "#C878DC"
    for x, q in ((14, 0), (20, 1)): c.part([cap(x, 25, x + sin(i + q) * 2 - (0 if q else 1), 33, 1.7, 1.3), cap(x + sin(i + q) * 2 - (0 if q else 1), 34, x + sin(i + q) * 2 + 1.6, 34.4, 1.3)], "#E8F0B8", shade=1)
    m = c.part([loop((17 - r, 18), (17 - r * .8, 9), (17, 16 - r), (17 + r * .8, 9), (17 + r, 18), (17 + r * .6, 23), (17, 24), (17 - r * .6, 23))], V, shade=7)
    c.part([loop((17 - r * .7, 21), (17, 18.4), (17 + r * .7, 21), (17 + r * .56, 27), (17, 29), (17 - r * .56, 27), n=4)], "#F6E8D0", shade=2)
    for x, y, q in ((11, 13, 2.6), (19, 9, 3), (24, 15, 2.2), (8, 18, 1.4), (15, 16, 1.2)): c.on("#FFD8F4", 3, m, ell(x, y, q, q * .8))
    for x in (12, 20): c.dot(x, 21, INK, 3, 4); c.dot(x, 21, "#FFFFFF")
    c.dot(16, 25, INK, 2, 1); c.dot(11, 25, PINK, 2, 1); c.dot(22, 25, PINK, 2, 1)
    return c.outline().image()

def bramble(mode="hide", i=0):
    c = Canvas(52, 44); up = {"hide": 0, "warn": 4, "open": 7, "shut": -2}[mode]; T = "#EAF0B8" if mode != "shut" else "#B07A8C"; V = "#6A4460"
    for x, d in ((8, -6), (44, 6)): c.part(cur([(x, 41, 2.4), (x + d, 33, 2), (x + d * .6 + (i % 2), 24 - up * (1.1 if mode != "shut" else .4), .6)]), V, shade=1); c.part([poly((x + d - 1, 34), (x + d * 1.7, 29), (x + d + 1, 30))], T, shade=0)
    lx = 17 - (3 if mode == "shut" else 0); h = 9 + up * .3
    for k in range(7): a = pi + (k + .5) * pi / 7; c.part([poly((26 + cos(a - .13) * lx * .9, 32 + sin(a - .13) * h), (26 + cos(a) * (lx + 5 + up), 32 + sin(a) * (h + 6 + up)), (26 + cos(a + .13) * lx * .9, 32 + sin(a + .13) * h))], T, shade=1)
    m = c.part([loop((5, 41.6), (6, 33), (13, 28 - up * .2), (18, 24 - up * .3), (26, 23.6 - up * .3), (34, 24 - up * .3), (39, 28 - up * .2), (46, 33), (47, 41.6), n=5)], MOSS, shade=7)
    for x, y in ((12, 33), (20, 29), (32, 28), (40, 33), (16, 38), (36, 38)): c.on(LEAF, 3, m, *[loop((x - 3.4, y + 1), (x, y - 2), (x + 3.4, y + 1), (x, y + 1.6), n=3)]); c.on(LEAF, 4, m, cap(x - 1, y - .6, x + 1, y - .8, .5))
    if mode in ("warn", "open"):
        y = 20 - up * .4; 
        for k in range(6): a = k * pi / 3 + .5; c.part([ell(26 + cos(a) * 6, y + sin(a) * 5, 4.4, 4)], "#F0507C", shade=1)
        c.part([ell(26, y, 5 if mode == "warn" else 6)], "#FFD85C", shade=1)
        for x in (23, 27): c.dot(x, y - 1, INK, 2, 3)
    elif mode == "hide":
        for x in (20, 28): c.dot(x - 1, 31, INK, 5, 4); c.dot(x, 32, "#FFE48A", 3, 2); c.dot(x + 1, 32, INK, 1, 2)
    else: c.dot(19, 33, INK, 4, 1); c.dot(28, 33, INK, 4, 1)
    return c.outline().image()

SOOT, EMBER = "#544A64", "#FF8A34"
def soot(mode="idle", i=0):
    c = Canvas(44, 46)
    if mode == "core":
        for k in range(4): a = k * pi / 2 + i * .5; c.part([ell(22 + cos(a) * 14, 26 + sin(a) * 12, 2.6)], SOOT, shade=1)
        c.part([ell(22, 26, 8.4 + i % 2)], "#F0602A", shade=2); c.flat([ell(22, 26.6, 5.6)], "#FFB04A"); c.flat([ell(22, 27, 3)], "#FFF6D0")
        for x in (18, 24): c.dot(x, 23, INK, 2, 3)
        return c.outline().image()
    g = 2 if mode == "warn" else 0
    for x, s in ((15, -1), (28, 1)): c.part(cur([(x, 34, 3.4), (x + s * 2 + sin(i + s) * 1.4, 39, 2.4), (x + s * 5 + sin(i + s) * 2, 44, .5)]), "#40384E", shade=0, light=0)
    puffs = [ell(22 + cos(k * pi / 3.5 + i * .22) * (10 + g), 24 + sin(k * pi / 3.5 + i * .22) * (9 + g), 6.4 + (k + i) % 2) for k in range(7)]
    m = c.part([ell(22, 24, 13 + g), *puffs], SOOT, shade=2)
    for k in range(3): a = -2.6 + k * .8; c.on(SOOT, 4, m, *cur([(22 + cos(a - .2) * 12, 24 + sin(a - .2) * 11, .6), (22 + cos(a) * 14, 24 + sin(a) * 13, .9), (22 + cos(a + .2) * 12, 24 + sin(a + .2) * 11, .6)]))
    f = c.flat([loop((11, 24), (15, 18), (22, 17), (30, 18), (34, 24), (29, 31), (22, 33), (15, 31), n=4)], ramp("#38304A")[3]); q = "#FFF0B0" if mode == "warn" else "#FFB04A"
    for s in (-1, 1): P = [(22 + s * 9, 20), (22 + s * 2, 23), (22 + s * 3, 27), (22 + s * 8, 26)]; c.flat([poly(*P)], EMBER); c.flat([poly((22 + s * 7, 22), (22 + s * 3, 24), (22 + s * 4, 25.6), (22 + s * 7, 24.6))], q)
    if mode == "warn": c.flat([ell(22, 30, 3.4, 1.8)], EMBER); c.dot(21, 29, "#FFF0B0", 3, 1)
    else: c.flat([poly((18, 29), (20, 30.6), (22, 29), (24, 30.6), (26, 29), (24, 31.6), (20, 31.6))], EMBER)
    return c.outline().image()

def pruner(cut=False, i=0):
    c = Canvas(46, 44); G = "#4E9A6C"; q = (2 if i % 2 else 7) if cut else 4
    c.part([cap(23, 6, 23, 14, 1.7)], STEEL, shade=1); c.part([ell(23, 4.6, 4.4)], BRASS, shade=1); c.flat([ell(23, 4.6, 1.6)], INK)
    for s in (-1, 1):
        c.part([loop((23 - s * 1, 23), (23 + s * 5, 24), (23 + s * (6 + q * .8), 33), (23 + s * (2 + q * .9), 43), (23 + s * (1 + q * .3), 33), n=4)], "#D4DEF0", shade=2)
        c.on("#D4DEF0", 5, c.mask([loop((23 - s * 1, 23), (23 + s * 5, 24), (23 + s * (6 + q * .8), 33), (23 + s * (2 + q * .9), 43), (23 + s * (1 + q * .3), 33), n=4)]), cap(23 + s * (2 + q * .3), 30, 23 + s * (2 + q * .8), 39, .5))
    c.part([ell(23, 26, 2.6)], BRASS, shade=1)
    m = c.part([loop((11, 16), (14, 10), (23, 9), (32, 10), (35, 16), (31, 24), (23, 26), (15, 24))], G, shade=4)
    for s in (-1, 1): c.part([loop((23 + s * 11, 12), (23 + s * 19, 7), (23 + s * 17, 15), (23 + s * 12, 18), n=3)], LEAF, shade=1)
    c.rivets([(14, 14), (30, 14)], G); lens(c, 23, 17, 5.6, "#FF4A3E" if cut else "#FFD24A")
    c.part([poly((17, 11), (29, 11), (28, 14), (18, 14))], G, shade=0) if not cut else c.part([poly((16, 11), (23, 15), (30, 11), (29, 9), (17, 9))], G, shade=0)
    return c.outline().image()

def rootmother(open_=0.0, blink=False, calm=False):
    c = Canvas(200, 170); H = "#8CB4B4"
    for x1, xm, x2, y in ((56, 26, 6, 168), (74, 60, 38, 169), (126, 142, 162, 169), (144, 176, 194, 168)): c.part(cur([(x1, 128, 10), (xm, 144, 6.4), ((xm + x2) / 2, 156, 4.4), (x2, y, 1.6)]), BARK, shade=3); c.crease(cur([(x1, 132, .6), (xm + 1, 147, .6), ((xm + x2) / 2, 158, .5)]), BARK)
    B = ((48, 98, 28, 70, 24, 52, 14, 38), (152, 98, 172, 68, 176, 50, 185, 34), (66, 46, 58, 30, 50, 20, 40, 14), (134, 46, 142, 28, 150, 20, 160, 13), (100, 40, 97, 28, 100, 18, 102, 10))
    for a in B: c.part(cur([(a[0], a[1], 7.4), (a[2], a[3], 5.4), (a[4], a[5], 4), (a[6], a[7], 2.4)]), BARK, shade=3)
    m = c.part([loop((47, 132), (38, 108), (40, 78), (52, 52), (72, 38), (100, 34), (128, 38), (148, 52), (160, 78), (162, 108), (153, 132), (128, 151), (100, 155), (72, 151))], H, shade=16)
    for a in (((40, 96, .8), (58, 98, .8), (66, 94, .8)), ((160, 96, .8), (142, 98, .8), (134, 94, .8)), ((100, 34, .8), (101, 44, .8), (100, 54, .8)), ((52, 136, .8), (62, 128, .8), (70, 126, .8)), ((148, 136, .8), (138, 128, .8), (130, 126, .8))): c.crease(cur(a), H, clip=m); c.on(H, 4, m, *cur([(x, y + 1.5, .5) for x, y, _ in a]))
    c.rivets([(48, 86), (150, 86), (62, 56), (136, 56), (56, 118), (142, 118), (80, 44), (118, 44)], H)
    for a in (((44, 70, 2.4), (54, 66, 2.8), (60, 54, 2.2), (72, 46, 1.4)), ((154, 124, 2.6), (144, 134, 2.8), (130, 140, 2), (122, 148, 1.2))): c.part(cur(a), MOSS, shade=1)       # enredadera
    c.part([ell(100, 88, 36 + open_ * 2)], BRASS, shade=3); c.rivets([(100 + cos(k * pi / 4 + .39) * 34.4 - 1, 88 + sin(k * pi / 4 + .39) * 34.4 - 1) for k in range(8)], BRASS); h = c.flat([ell(100, 88, 32 + open_ * 2.4)], "#16203A"); c.flat([ell(100, 90, 28 + open_ * 2)], "#22344E")
    g = ramp("#8CE89C" if calm else "#FF7A44" if open_ else "#3CC8BC")
    if blink:
        L = c.flat([ell(100, 88, 32)], ramp(H)[2]); c.flat([ell(100, 80, 32, 22)], ramp(H)[3], clip=L); c.flat(cur([(69, 88, 1.4), (84, 95, 2.2), (100, 97, 2.6), (116, 95, 2.2), (131, 88, 1.4)]), INK); c.flat([cap(86, 97, 114, 97, .8)], g[3])
    else:
        for r, q in ((24, g[1]), (22, g[2]), (18, g[3]), (13, g[4])): c.flat([ell(100, 88 - (24 - r) * .14, r)], q)
        for k in range(12): a = k * pi / 6; c.flat([cap(100 + cos(a) * 14, 88 + sin(a) * 14, 100 + cos(a) * 19, 88 + sin(a) * 19, .7)], g[2])
        c.flat([ell(100, 88, 8.4, 10.6)], INK); c.flat([ell(91, 77, 5, 4.4)], "#FFFFFF"); c.flat([ell(109, 99, 2.4)], g[5])
        lid = c.mask([poly((60, 50), (140, 50), (140, 66 - open_ * 5), (100, 71 - open_ * 5), (60, 66 - open_ * 5))]) & h; c.paint(lid, ramp(H)[2]); c.paint(lid & ~shift(lid, 0, -2), ramp(H)[0])
    c.part([loop((66, 126), (72, 121), (100, 124), (128, 121), (134, 126), (126, 139), (100, 143), (74, 139), n=4)], "#4E6878", shade=3)
    for k, x in enumerate(range(77, 124, 9)): c.part([poly((x - 3.4, 127 + (k in (2, 3)) * 1.4), (x + 3.4, 127 + (k in (2, 3)) * 1.4), (x + 2.4, 137), (x - 2.4, 137))], INK, shade=0, light=0); c.flat([ell(x, 135, 1.8, 1.2)], "#F0CC60")   # tolvas con semilla
    def crown(x, y, r, col):
        k = c.part([ell(x - r * .6, y + r * .16, r * .62, r * .5), ell(x + r * .6, y + r * .16, r * .62, r * .5), ell(x, y - r * .2, r * .74, r * .6), ell(x, y + r * .22, r * .8, r * .46)], col, shade=5)
        for dx, dy in ((-.6, -.02), (.05, -.42), (.55, .02), (-.1, .16)): c.on(col, 5 if dy < -.3 else 4, k, *cur([(x + (dx - .16) * r, y + dy * r + 1, .7), (x + dx * r, y + dy * r - .6, .9), (x + (dx + .16) * r, y + dy * r + 1, .7)]))
        c.on(col, 2, k, *cur([(x - r * .3, y + r * .5, .7), (x, y + r * .34, .9), (x + r * .3, y + r * .5, .7)]))
    for x, y, r in ((14, 34, 14), (184, 30, 14), (40, 14, 14), (160, 13, 14), (76, 26, 13), (126, 26, 13), (54, 44, 10), (148, 46, 10), (102, 12, 16)): crown(x, y, r, "#96CC50" if (x + y) % 3 == 0 else "#5CA848")
    for x, y in ((22, 40), (178, 24), (108, 8), (46, 9), (152, 18)): c.part([ell(x, y, 2.6)], "#F0507C" if x % 4 else "#FFD85C", shade=1)      # frutos
    for x, y, r in ((62, 141, 17), (142, 143, 15)): c.part([ell(x, y, r, 5.6), ell(x - 6, y - 3, r * .5, 4)], MOSS, shade=3)
    return c.outline().image()

def thistle(i=0):
    c = Canvas(30, 38); V = "#C45CE0"
    c.part(cur([(15, 37, 2), (14.4, 28, 1.7), (15, 19, 1.6)]), MOSS, shade=1)
    for s in (-1, 1): c.part([loop((15, 33), (15 + s * 6, 30), (15 + s * 12, 24), (15 + s * 7, 25), (15 + s * 5, 23), (15 + s * 2, 27), n=3)], LEAF, shade=2); c.crease([cap(15 + s * 2, 30, 15 + s * 9, 26, .4)], LEAF)
    for k in range(9): a = pi + (k + .5) * pi / 9; c.part([poly((15 + cos(a - .2) * 4, 14 + sin(a - .2) * 3), (15 + cos(a) * 10, 13 + sin(a) * (10 + i)), (15 + cos(a + .2) * 4, 14 + sin(a + .2) * 3))], V, shade=0, line=.4)
    c.flat([poly((10, 13), (12, 6 - i), (14, 11), (15, 4 - i), (16, 11), (18, 6 - i), (20, 13))], ramp(V)[4])
    c.part([loop((8.6, 17), (11, 12), (19, 12), (21.4, 17), (18, 23), (12, 23), n=4)], "#6AA050", shade=3)
    for x in (11, 16): c.dot(x, 16, INK, 3, 3); c.dot(x + 1, 16, "#FFE48A", 1, 2)
    c.dot(10, 14, INK, 3); c.dot(17, 14, INK, 3)
    return c.outline().image()

TAR, SHEEN, GLOSS, EYE = "#352A4C", "#5C4C84", "#9C8CD0", "#BFE8FF"
def tar(mode="run", i=0):
    c = Canvas(48, 46)
    if mode == "hide":
        c.part([loop((4 - i, 46), (8, 42), (17, 40.6), (24, 41.6), (32, 40.4), (40, 42), (44 + i, 46), n=4)], TAR, shade=2); c.flat([cap(11, 43, 17 + i * 2, 42.4, .6)], GLOSS)
        for x in (21, 27): c.dot(x, 42, "#FFD860", 2, 1)
        return c.outline().image()
    tall = {"rise": 14 + i * 9, "spit": 34, "run": 30}[mode]; s = sin(i * pi / 2) * 2; top = 44 - tall; h = tall
    c.part([loop((5, 46), (8, 42), (15, 40), (33, 40), (40, 42), (44, 46), n=4)], TAR, shade=1)
    if mode != "rise":
        for d in (-1, 1): c.part(cur([(24 + d * 9, 28, 4.4), (24 + d * 15 - s * d, 34, 3.4), (24 + d * 16 - s, 39, 2.4)]), TAR, shade=2); c.part([cap(24 + d * 16 - s, 38, 24 + d * 18 - s, 41, 1.6, .8)], TAR, shade=0)
    m = c.part([loop((10, 44), (12 + s * .3, 44 - h * .4), (14 + s, top + h * .22), (20 + s, top + 1), (24 + s, top - 1), (31 + s, top + 1), (35 + s, top + h * .24), (36 + s * .3, 44 - h * .4), (39, 44), n=5)], TAR, shade=7)
    c.flat(cur([(17 + s, top + h * .5, .8), (17 + s, top + h * .28, 1.4), (21 + s, top + 3.4, .9)]), GLOSS); c.dot(17 + s, top + h * .6, GLOSS, 1, 2)
    for k, (x, y) in enumerate(((14, 37), (22, 40), (33, 36))): c.flat([cap(x, y - 3 + (i % 2), x, y + (i % 2), .9, 1.4)], SHEEN)
    for x in (24, 31): c.dot(x + s, top + 8, INK, 5, 5); c.dot(x + 1 + s, top + 9, "#FFD860", 3, 3); c.dot(x + 2 + s, top + 9, INK, 1, 2); c.dot(x + 1 + s, top + 9, "#FFFFFF")
    if mode == "spit": c.flat([ell(31 + s, top + 18, 5.4, 4.4)], "#100A1C"); c.flat([ell(32 + s, top + 20, 3, 1.8)], ramp("#C84A7A")[3])
    else: c.flat(cur([(25 + s, top + 17, .7), (30 + s, top + 18.6, .8), (35 + s, top + 15.6, .6)]), "#100A1C"); c.dot(28 + s, top + 17, BONE, 1, 2); c.dot(33 + s, top + 17, BONE, 1, 1)
    return c.outline().image()

def burner(swell=False, i=0):
    c = Canvas(34, 32); f = (-5, -1, 3, -1)[i % 4]; R = "#E0583C" if not swell else "#FF8A3C"
    for s in (-1, 1): w = c.part([poly((17 + s * 5, 14), (17 + s * 12, 7 + f), (17 + s * 16.4, 8 + f), (17 + s * 14, 12 + f), (17 + s * 15.4, 15 + f), (17 + s * 11.6, 16 + f * .6), (17 + s * 11, 20 + f * .4), (17 + s * 6, 20))], "#C4D0E8", shade=1); c.crease([cap(17 + s * 7, 16, 17 + s * 13, 11 + f, .4)], "#C4D0E8", clip=w)
    h = 5 + i % 2 * 2 + (3 if swell else 0)
    c.part([loop((10, 13), (17, 11.6), (24, 13), (25, 20), (23, 27), (17, 28.4), (11, 27), (9, 20), n=4)], R, shade=4); c.part([poly((9, 9), (25, 9), (25, 13), (9, 13))], BRASS, shade=1); c.part([poly((12, 8), (22, 8), (22, 10), (12, 10))], STEEL, shade=0)
    for r, q in ((1, "#F0602A"), (.72, "#FFB03A"), (.4, "#FFF6D0")): c.flat([loop((17 - 4.4 * r, 8), (17 - 3 * r, 8 - h * .5 * r), (17 + (i % 2) * r, 8 - h * r - .6), (17 + 3.4 * r, 8 - h * .4 * r), (17 + 4.4 * r, 8), n=3)], q)
    for x in (12, 18): c.dot(x, 16, INK, 5, 1); c.dot(x, 17, "#FFF6E4", 4, 4); c.dot(x + 2, 17, INK, 2, 3); c.dot(x + 2, 17, "#FFFFFF")
    if swell: c.flat([ell(17, 24, 2.6, 2)], INK); c.dot(16, 24, "#FFB03A", 2, 1)
    else: c.flat(cur([(14, 23, .5), (17, 24.6, .6), (21, 22.6, .5)]), INK); c.dot(19, 24, BONE)
    return c.outline().image()

def lamper(steal=False, i=0):
    c = Canvas(46, 44); s = sin(i * pi / 2) * 2; V, D = "#7A5CA4", "#5A4484"
    if steal: c.flat([ell(11, 30, 11, 11)], "#7A7A58")
    m = c.part([loop((16, 18), (24, 14), (33, 18), (34, 28), (37 + s, 40), (32, 36), (28 + s, 42), (24, 37), (18 + s, 42), (15, 36), (10, 38), (14, 28), n=3)], D, shade=5); c.crease(cur([(25, 24, .5), (26, 31, .5), (24, 37, .5)]), D, clip=m)
    c.part([loop((17, 14), (18, 7), (11, 1.6 + s), (22, 2), (31, 5), (35, 12), (33, 19), (26, 22), (19, 20), n=5)], V, shade=4)
    c.flat([loop((23, 13), (27, 8), (33, 10), (34, 15), (30, 19), (25, 18), n=4)], "#18102A")
    for x in (25, 30): c.dot(x, 11, "#FFE860", 3, 4); c.dot(x + 1, 12, "#FFFFFF", 1, 2)
    B = "#FFCC54" if steal else "#A8804C"
    c.part([loop((4, 32 + s * .3), (6, 26), (11, 23), (16, 26), (19, 32 + s * .3), (16, 39), (11, 40), (6, 38))], B, shade=5)
    if steal: c.flat([ell(11.4, 33 + s * .3, 5, 5)], "#FFF2B0"); c.flat([ell(11.4, 33 + s * .3, 2.6, 2.8)], "#FFFFFF")
    else: c.part([poly((9, 31), (14, 30), (15, 35), (10, 36))], "#C4603C", shade=0)
    c.part([poly((8, 24), (7, 20), (11, 22), (15, 20), (14, 24))], B, shade=1); c.part([cap(8, 24.4, 14, 24.4, 1)], WOOD, shade=0)
    H = "#C0A8E0"; c.part(cur([(20, 21, 1.8), (17, 25, 1.4), (13, 24, 1.1)]), H, shade=0)
    c.part([cap(31, 21, 38, 26 + s, 2, 1.4)], V, shade=1); c.part([cap(38, 26 + s, 43.4, 22 + s, 1, .5), cap(38, 26 + s, 44.4, 26 + s, 1, .5), cap(38, 26 + s, 43, 30 + s, 1, .5)], H, shade=0)
    return c.outline().image()

def walker(run=False, i=0):
    c = Canvas(34, 38); k = (3, 0, -3, 0)[i % 4] if run else 0; G = "#4EA884"; dy = i % 2 if run else 0
    for x, d, q in ((22, k, "#555A80"), (12, -k, STEEL)):
        c.part([cap(x, 25, x + d * .6, 29, 2.4)], q, shade=1); c.part([cap(x + d * .6, 29, x + d, 33, 1.2)], "#D4DCEC", shade=0); c.part([loop((x + d - 3, 36), (x + d - 3, 32.4), (x + d + 1, 31.6), (x + d + 5, 34), (x + d + 5, 36), n=3)], DARK, shade=1)
    c.part([cap(9, 3 + dy, 25, 3 + dy, 1.4)], "#E0483C", shade=1); c.part([poly((13, 1 + dy), (21, 1 + dy), (22, 6 + dy), (12, 6 + dy))], BRASS, shade=1)
    m = c.part([loop((7, 16 + dy), (8, 8 + dy), (17, 5 + dy), (26, 8 + dy), (27, 16 + dy), (26, 26 + dy), (17, 29 + dy), (8, 26 + dy))], G, shade=6)
    c.on("#FFC43C", 3, m, poly((5, 23 + dy), (29, 23 + dy), (29, 27 + dy), (5, 27 + dy))); c.on("#FFC43C", 2, m, poly((22, 23 + dy), (29, 23 + dy), (29, 27 + dy), (20, 27 + dy))); 
    c.part([ell(18.4, 14 + dy, 7)], BRASS, shade=1); f = c.flat([ell(18.4, 14 + dy, 5.4)], ramp(BONE)[3]); c.flat([poly((20, 7 + dy), (26, 12 + dy), (24, 17 + dy), (18.4, 14 + dy))], "#E8604A", clip=f)
    a = (-2.4, -1.2, -.4, .3)[i % 4] if run else -2.6
    c.dot(15, 12 + dy, INK, 2, 3); c.dot(20, 12 + dy, INK, 2, 3); c.flat([cap(18.4, 15 + dy, 18.4 + cos(a) * 4.6, 15 + dy + sin(a) * 4.6, .7)], INK)
    if run: c.flat([ell(28.6, 3 + dy, 2.6 + i % 2, 2)], "#E8F4F0"); c.flat([ell(31, 1.6 + dy, 1.4)], "#E8F4F0")
    return c.outline().image()

def torch(mode="idle", i=0):
    c = Canvas(48, 42); R = "#C8502E"
    for y in (1, 5, 9): c.part([ell(22, y, 2, 2.4)], STEEL, shade=0); c.dot(21, y - 1, INK, 2, 2)
    c.part([poly((15, 14), (17, 9), (27, 9), (29, 14))], BRASS, shade=1)
    c.part([loop((33, 20), (39, 18), (45, 19), (45, 30), (39, 31), (33, 30), n=3)], STEEL, shade=3); g = {"idle": "#5A3A4A", "warn": "#FF9A34", "fire": "#FFF6D0"}[mode]; c.flat([ell(44.4, 24.6, 2.2, 4)], INK); c.flat([ell(44.6, 24.6, 1.6, 3)], g)
    m = c.part([loop((8, 24), (11, 15), (22, 12), (33, 15), (36, 24), (32, 34), (22, 37), (12, 34))], R, shade=7)
    c.part(cur([(7, 27, 1.8), (22, 29.4, 2.2), (37, 27, 1.8)]), "#FFC43C", shade=1); c.rivets([(14, 32), (22, 33), (29, 32)], R)
    if mode == "warn": c.flat([poly((45, 22), (47.6, 24.6 - i % 2), (45, 27))], "#FF9A34")
    for x in (16, 25):
        c.dot(x, 18, INK, 6, 5); c.dot(x + 1, 19, "#FFE48A" if mode != "fire" else "#FFFFFF", 4, 3); c.dot(x + 3, 19, INK, 1, 3)
    c.flat([poly((14, 16), (22, 19), (22, 17), (15, 14.4)), poly((32, 16), (24, 19), (24, 17), (31, 14.4))], ramp(R)[1])
    return c.outline().image()

def absent(mode="shade", i=0):
    c = Canvas(60, 58); body = mode not in ("shade", "form", "still", "wait", "point", "pointup"); K = TAR if body else "#1C1630"
    lean = {"run": 4, "warn": -5, "lunge": 9, "form": 1}.get(mode, 0); bob = (0, 1, 0, -1)[i % 4] * (.6 if mode in ("idle", "still", "wait", "shade", "point", "pointup") else 1); step = (5, 0, -5, 0)[i % 4] if mode in ("run", "shade") else 0
    if mode == "lunge": step = 9
    x, top = 30 + lean, 14 + bob + (3 if mode == "warn" else 0); sh = 1 if body else 0; f = 1 if body else .6
    P = lambda *a: c.part(*a, shade=sh, light=sh, line=.72 if body else 0)
    P([loop((19 - i % 2, 57), (22, 53), (30, 51.6), (38, 53), (42 + i % 2, 57), n=3)], K)
    for d, a in ((3, step), (-3, -step)): P([cap(30 + d, 37, 30 + d * 1.2 + a * .5 * f, 46, 3.4, 2.8), cap(30 + d * 1.2 + a * .5 * f, 46, 30 + d * 1.4 + a * f, 54, 2.8, 2.4)], K)
    arms = {"run": ((x - 5, 26, x - 3, 33, x + 4, 33), (x + 5, 26, x + 9, 32, x + 14, 29)), "warn": ((x - 5, 26, x - 11, 22, x - 12, 14), (x + 5, 26, x + 6, 19, x + 2, 13)), "lunge": ((x - 4, 26, x + 3, 29, x + 11, 28), (x + 5, 25, x + 12, 26, x + 19, 24)),
            "point": ((x - 5, 26, x - 8, 32, x - 8, 39), (x + 5, 25, x + 13, 25, x + 22, 23 + bob)), "pointup": ((x - 5, 26, x - 8, 32, x - 8, 39), (x + 5, 25, x + 10, 17, x + 11, 6 + bob)), "form": ((x - 5, 26, x - 10, 30, x - 11, 36), (x + 5, 26, x + 10, 30, x + 12, 35)),
            "wait": ((x - 4, 26, x - 7, 32, x - 5, 39), (x + 4, 26, x + 7, 32, x + 5, 39))}.get(mode, ((x - 5, 26, x - 9, 32, x - 8, 39), (x + 5, 26, x + 9, 32, x + 8, 39)))
    def arm(a): P(cur([(a[0], a[1], 2.8), (a[2], a[3], 2.3), (a[4], a[5], 1.7)]), K); dx, dy = a[4] - a[2], a[5] - a[3]; L = hypot(dx, dy) or 1; dx, dy = dx / L, dy / L; P([cap(a[4], a[5], a[4] + dx * 3 - dy * q, a[5] + dy * 3 + dx * q, .8, .5) for q in (-1.6, 0, 1.6)], K)
    arm(arms[0])
    m = P([loop((23, 40), (x - 7.6, 30), (x - 8, 24), (x, 20), (x + 8, 24), (x + 7.6, 30), (37, 40), (30, 43), n=4)], K)       # mono de trabajo
    if body: c.on(SHEEN, 3, m, *cur([(x - 4, 23, .6), (x - 2, 29, .6), (29, 36, .6)]), *cur([(x + 5, 23, .6), (x + 3, 29, .6), (32, 36, .6)])); c.flat(cur([(x - 6, 25, .6), (x - 6.4, 29, .8), (27, 35, .5)]), GLOSS, clip=m)
    arm(arms[1]); hx = x + lean * .3
    P([loop((hx - 6.4, top + 4), (hx - 4, top - 2), (hx + 4, top - 2), (hx + 7, top + 4), (hx + 5, top + 10), (hx - 3, top + 10.4), n=4)], K)
    H = "#C8984C" if body else "#3A3048"; c.part([loop((hx - 8, top + 1), (hx - 6, top - 5), (hx, top - 7.6), (hx + 6, top - 5), (hx + 8, top + 1), n=4), poly((hx - 8.6, top), (hx + 10, top), (hx + 10, top + 2), (hx - 8.6, top + 2))], H, shade=sh * 2, light=sh, line=.72 if body else 0); 
    if body: c.dot(hx + 3, top - 4, "#FFF0B0", 3, 3); c.crease([cap(hx - 8, top + 1, hx + 8, top + 1, .5)], H)
    if mode == "wait": c.flat([cap(hx - 3, top + 7, hx + 3, top + 7, .6)], "#3E3458")
    else:
        w = {"form": 3, "still": 2, "shade": 2}.get(mode, 4)
        for ex in (hx - .4, hx + 4): c.dot(ex, top + 3, EYE, 2, w); c.dot(ex, top + 3, "#FFFFFF", 1, max(1, w - 2))
        if body and mode in ("warn", "lunge"): c.flat([ell(hx + 3, top + 9, 2.4, 1.6)], "#100A1C")
    for k, dx in enumerate((-9, -2, 6, 11)): y0 = 42 + (i + k) % 3 * 3; c.flat([cap(30 + dx, y0 - 1.6, 30 + dx, y0, .5, 1.2)], K if not body else SHEEN)
    return (c.outline() if body else c.outline((64, 56, 92))).image()

def nodder(mode="idle", i=0):
    c = Canvas(190, 118); O = "#D86A3A"; tilt = {"idle": -4 + i % 2, "run": -4 + (i % 2) * 2, "raise": -18 - i % 2, "peck": 34, "stuck": 40}[mode]; step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; px, py = 92, 40
    for dx, k, far in ((20, -step, 1), (-24, step, 0)):
        q = "#4A4E74" if far else STEEL; kx, fx = px + dx * 1.2 + k, px + dx + k * 1.6 - 2
        c.part([cap(px + dx * .6, 60, kx, 84, 5, 4)], q, shade=2); c.part([cap(kx, 84, fx, 106, 3.4, 2.8)], DARK, shade=1); c.part([ell(kx, 84, 5)], BRASS, shade=1)
        c.part([loop((fx - 12, 112), (fx - 9, 106), (fx, 102), (fx + 8, 105), (fx + 16, 110), (fx + 15, 112), n=4)], O, shade=3)
        for d in (6, 10): c.dot(fx + d, 109, INK, 1, 3)
    m = c.part([loop((66, 87), (70, 70), (76, 62), (108, 62), (114, 70), (118, 87), (92, 91), n=4)], "#8A5248", shade=5); b = c.mask([poly((60, 71), (124, 71), (124, 79), (60, 79))]) & m
    c.paint(b, ramp("#FFC43C")[3]); 
    for x in range(62, 124, 11): c.flat([poly((x + 4, 70), (x + 10, 70), (x + 5, 80), (x - 1, 80))], INK, clip=b)
    c.part([poly((78, 64), (88, 34), (96, 34), (106, 64), (99, 64), (92, 46), (85, 64))], O, shade=2); c.part([cap(83, 56, 101, 56, 1.8)], O, shade=0)
    a = tilt * pi / 180; at = lambda u, v: (px + cos(a) * u - sin(a) * v, py + sin(a) * u + cos(a) * v)
    c.part([loop(at(-60, -10), at(-46, -15), at(-33, -12), at(-32, 12), at(-44, 17), at(-58, 13), n=3)], DARK, shade=5); c.part([poly(at(-52, -13), at(-46, -14), at(-46, 16), at(-52, 15))], "#FFC43C", shade=0)
    B = c.part([poly(at(-40, -5), at(52, -6), at(52, 6), at(-40, 5))], O, shade=2)
    for u in range(-30, 48, 12): c.crease([cap(*at(u, -4), *at(u + 6, 4), .6), cap(*at(u + 6, 4), *at(u + 12, -4), .6)], O, clip=B)
    c.part([poly(at(62, 8), at(70, 5), at(80, 22), at(74, 36), at(68, 30))], STEEL, shade=3); c.crease([cap(*at(68, 10), *at(74, 30), .6)], STEEL)     # barrena que hace de pico
    c.part([loop(at(46, -8), at(52, -18), at(64, -16), at(73, -4), at(72, 8), at(62, 17), at(50, 16), at(48, 4), n=4)], O, shade=6); c.part([poly(at(50, -16), at(42, -25), at(60, -18))], "#FFC43C", shade=1)
    ex, ey = at(60, -4); lens(c, ex, ey, 6.4, "#FFF0B0" if mode == "raise" else "#FFB03A", DARK, dead=mode == "stuck")
    c.crease([cap(*at(56, 9), *at(68, 6), .6)], O)
    c.part([ell(px, py, 8)], BRASS, shade=2); c.part([ell(px, py, 3.4)], DARK, shade=0); c.rivets([at(-38, -8), at(-38, 6)], DARK)
    if mode == "stuck":
        for k, (x, y) in enumerate(((60, 30), (118, 26), (84, 16))): c.part([ell(x + (i + k) % 2 * 3, y - i % 2 * 3, 4.4 - k * .6)], "#B4ACC4", shade=1)
    return c.outline().image()

def faces(c, points, big=False):
    for x, y, helmet in points:
        if helmet: c.part([loop((x - 8, y - 2), (x - 5, y - 8), (x, y - 9.6), (x + 6, y - 8), (x + 9, y - 2), n=3), poly((x - 9, y - 3), (x + 11, y - 3), (x + 11, y - 1.4), (x - 9, y - 1.4))], "#A87C48", shade=2, line=.3)
        for d in (-4, 3): c.dot(x + d, y + 1, "#100A1C", 4, 4); c.dot(x + d + 1, y + 1, EYE, 2, 3 if big else 2); c.dot(x + d + 1, y + 1, "#FFFFFF")

def leak(mode="idle", i=0):
    c = Canvas(150, 104); s = sin(i * pi / 2)
    if mode == "puddle":
        c.part([loop((29 - s * 2, 102), (40, 96), (58, 93), (75, 94.6), (92, 92.6), (110, 96), (121 + s * 2, 102), n=4)], TAR, shade=2); c.flat([cap(46 + s * 3, 97, 62, 96, .9), ell(98 - s * 3, 97, 5, 1)], GLOSS)
        for x in (72, 80): c.dot(x + s * 4, 95, EYE, 3, 2)
        return c.outline().image()
    c.part([loop((30, 103), (36, 97), (52, 93), (98, 93), (114, 97), (120, 103), n=4)], TAR, shade=2)
    if mode == "core":
        c.part([loop((50 - s, 98), (54 - s, 78), (64, 65), (76, 62), (90, 66), (98 + s, 80), (101 + s, 98), n=5)], TAR, shade=8); c.part([ell(76, 80, 13, 12)], "#7A2A58", shade=2); c.part([ell(76, 79, 10, 9)], "#F05C80", shade=2); c.flat([ell(76, 78.6, 6 + i % 2, 5.4)], "#FFC8A8"); c.flat([ell(75, 77, 2.6, 2)], "#FFFFFF")
        c.flat(cur([(56, 80, .8), (59, 72, 1.4), (65, 67, .8)]), GLOSS); return c.outline().image()
    top, wide = {"rise": (62 - i * 16, 26), "idle": (14, 29), "reach": (4, 24), "warn": (10, 31), "slam": (40, 27), "lunge": (50, 30)}[mode]; L = {"slam": 18, "lunge": 24, "warn": -10}.get(mode, 0)
    def arm(p, r, far=False):
        c.part(cur([(*q, w) for q, w in zip(p, r)]), "#2A2140" if far else TAR, shade=3); (a, b), (x, y) = p[-2], p[-1]; d = hypot(x - a, y - b) or 1; u, v = (x - a) / d, (y - b) / d
        c.part([cap(x, y, x + u * 8 - v * q, y + v * 8 + u * q, r[-1] * .5, .8) for q in (-5, 0, 5)], "#2A2140" if far else TAR, shade=1)
    if mode == "reach": arm(((62, 44), (54, 28), (50 + s * 2, 12)), (7, 5, 3.6), True); arm(((76, 34), (74, 20), (76, 8)), (6, 5, 3.6), True)
    elif mode == "warn": arm(((56, 46), (44, 36), (43, 24)), (8, 6, 4.6), True)
    elif mode in ("slam", "lunge"): arm(((88, 50), (106, 50), (118, 60)), (9, 7, 5), True)
    hh = 98 - top
    m = c.part([loop((75 - wide - 6, 99), (75 - wide + L * .1, 99 - hh * .38), (75 - wide * .8 + L * .6 + s, top + hh * .28), (75 - wide * .4 + L + s * 2, top + hh * .05), (75 + L + s * 2, top - 1), (75 + wide * .5 + L + s * 2, top + hh * .07), (75 + wide * .84 + L * .6 + s, top + hh * .3), (75 + wide + L * .1, 99 - hh * .36), (75 + wide + 6, 99))], TAR, shade=13)
    for x0, w0 in ((-.6, 1.6), (.15, 2), (.7, 1.6)):   # chorreos que bajan por el cuerpo
        c.on(SHEEN, 2, m, *cur([(75 + wide * x0 * .7 + L * .6, top + hh * .36, w0 * .5), (75 + wide * x0 * .9 + L * .3, top + hh * .6, w0), (75 + wide * x0, 97, w0 * 1.3)]))
    if mode == "reach": arm(((92, 44), (98, 28), (99 - s * 2, 12)), (8, 5.6, 4))
    elif mode == "warn": arm(((92, 44), (106, 34), (106, 14 + s * 2)), (10, 9, 7))
    elif mode in ("slam", "lunge"): arm(((94, 62), (114, 68), (130, 86 if mode == "slam" else 74)), (12, 10, 8))
    elif mode != "rise": arm(((57, 48), (43, 60), (39 - s * 2, 76)), (8, 6, 4.4)); arm(((94, 48), (109, 60), (112 + s * 2, 75)), (8, 6, 4.4))
    if mode != "rise" or i > 1:
        y = top + 15; faces(c, [(79 + L + s * 2, y, True), (62 + L * .6, y + 22, False), (91 + L * .5, y + 28, True)] + ([(73 + L * .3, y + 44, False)] if top < 30 else []), mode in ("warn", "reach"))
        c.flat(cur([(75 - wide * .56 + L * .6, top + hh * .4, .8), (75 - wide * .58 + L * .8, top + hh * .22, 1.7), (75 - wide * .3 + L, top + 6, 1)]), GLOSS)
    for k in range(6): y = 74 + (i * 5 + k * 7) % 18; c.flat([cap(48 + k * 11, y - 3, 48 + k * 11, y, .7, 1.7)], GLOSS if k % 3 == 1 else SHEEN, clip=m)
    return c.outline().image()
