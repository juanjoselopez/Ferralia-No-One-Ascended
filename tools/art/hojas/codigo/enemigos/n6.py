"""Rediseño: el Astillero, el Casco Vacío, Remache, los delegados y Harrow."""
from lindo import *
from n5 import legs, boots, bolt
MODS = ['hull', 'hull_bosses']
RUST, HULL, DARK, BRASS, NAVY, CLOTH, SHELL = "#C0603C", "#7288B0", "#3A4264", "#E0AC44", "#32488C", "#F8F0E0", "#D4B89C"
HOT, SPARK, BONE, LEATHER = "#FF9A3C", "#FFF0B0", "#F4E8CC", "#8A5238"

def barnacle(mode="shut", i=0):
    c = Canvas(50, 44); s = i % 2; g = {"shut": 0, "warn": 3 + s, "open": 9 + s}[mode]
    for x, h, r in ((7, 13, 6), (43, 11, 6)):
        m = c.part([loop((x - r, 45), (x - r * .55, 44 - h), (x + r * .55, 44 - h), (x + r, 45), n=4)], "#B4A0A8", shade=2); c.flat([ell(x, 45 - h, r * .5, 1.5)], INK); c.crease([cap(x - 1.6, 47 - h, x - 2.6, 44, .4), cap(x + 1.8, 47 - h, x + 2.8, 44, .4)], "#B4A0A8", clip=m)
    if g:
        c.flat([loop((8, 40), (11, 22), (25, 13 - s), (39, 22), (42, 40))], "#4A1838"); 
        for k in range(5): a = pi * (1.16 + k * .17); r = 12 + g; c.part(cur([(25, 24, 2.4), (25 + cos(a) * r * .6 - 1, 23 + sin(a) * r * .6, 2), (25 + cos(a) * r * 1.02, 22 + sin(a) * r * .92, .7)], 5), "#F08CA8", shade=1)
        c.part([ell(25, 25 - s, 7.4, 7)], "#F08CA8", shade=2); c.flat([ell(25.4, 24.6 - s, 5, 4.6)], "#FFF6E4"); c.flat([ell(26.4, 24.8 - s, 2.7, 3.2)], "#E8903A"); c.dot(26, 23 - s, INK, 2, 4); c.dot(25, 23 - s, "#FFFFFF", 1, 1)
    for d in (-1, 1):
        X = lambda v: 25 + d * v
        m = c.part([loop((X(20.5), 45), (X(18 + g * .4), 26), (X(12 + g * .8), 12 + g * .3), (X(3 + g), 7 + g * .4), (X(g * 1.0), 13 + g * .8), (X(1.4 + g * .45), 28), (X(1), 45), n=5)], SHELL, shade=4)
        c.crease([*cur([(X(4 + g * .9), 12 + g * .6, .5), (X(6 + g * .5), 26, .6), (X(6), 43, .5)]), *cur([(X(9 + g * .9), 12 + g * .5, .4), (X(12 + g * .5), 26, .6), (X(12.4), 43, .5)]), *cur([(X(14 + g * .6), 19 + g * .3, .4), (X(16.4 + g * .3), 32, .5), (X(17), 43, .4)])], SHELL, clip=m)
        c.on("#B47A9C", 3, m, poly((X(0), 41), (X(21), 41), (X(21), 45), (X(0), 45)))
    if mode == "shut": c.dot(20, 26, INK, 4, 1); c.dot(27, 26, INK, 4, 1)
    return c.outline().image()

def riveter(mode="run", i=0):
    c = Canvas(66, 62); step = (5, 0, -5, 0)[i % 4] if mode == "run" else 0; b = (0, 1)[i % 2] if mode == "run" else 0; shoot = mode == "shoot"
    legs(c, 23, 31, 45 + b, 61, step, "#54628C", "#5A3E3A", 3.6)
    m = c.part([loop((14, 48 + b), (15, 36 + b), (20, 29 + b), (32, 28 + b), (39, 34 + b), (40, 48 + b), (28, 51 + b), n=5)], "#54628C", shade=5)
    a = c.part([poly((23, 31 + b), (37, 31 + b), (40, 52 + b), (22, 53 + b))], LEATHER, shade=3); c.part([cap(19, 29 + b, 25, 34 + b, 1.2)], LEATHER, shade=0); c.crease([cap(24, 44 + b, 38, 43.6 + b, .5)], LEATHER, clip=a); c.rivets([(25, 34 + b), (34, 34 + b)], BRASS)
    c.part([ell(27.4, 17 + b, 13, 12)], RUST, shade=5); c.part(cur([(17, 26 + b, 2), (28, 29.4 + b, 2.2), (38, 26 + b, 2)]), BRASS, shade=1); c.part([cap(24, 5 + b, 31, 5 + b, 2)], BRASS, shade=1); c.rivets([(18, 12 + b), (18, 20 + b), (23, 7 + b)], RUST)
    c.part([ell(33, 17 + b, 8, 7.8)], BRASS, shade=1); c.flat([ell(33.2, 17 + b, 6, 5.8)], "#142A44"); c.flat(cur([(29, 16 + b, .6), (31, 13 + b, .8), (34, 12.4 + b, .6)]), "#8AD4F0")
    for ex in (32, 36): c.dot(ex, 16 + b, "#FFC860", 2, 4); c.dot(ex, 16 + b, "#FFF6D0", 1, 2)
    if mode != "run": c.dot(31, 15 + b, "#142A44", 3, 2); c.dot(36, 15 + b, "#142A44", 3, 1)
    y = 38 + (3 if mode == "run" else -2) + b; k = -4 if shoot else 0
    c.part([ell(39 + k, y + 8, 5.8)], BRASS, shade=2); c.flat([ell(39 + k, y + 8, 2)], ramp(BRASS)[1]); c.dot(38 + k, y + 4, ramp(BRASS)[5], 2, 1)
    c.part([loop((29 + k, y + 3), (30 + k, y - 5), (46 + k, y - 6), (53 + k, y - 4), (53 + k, y + 3), (42 + k, y + 5), n=4)], HULL, shade=3); c.part([poly((52 + k, y - 3.6), (64 + k, y - 2.6), (64 + k, y + 1.6), (52 + k, y + 2.6))], DARK, shade=1); c.part([cap(56 + k, y - 3, 56 + k, y + 2, 1.2)], BRASS, shade=0); c.rivets([(34 + k, y - 3), (47 + k, y - 3)], HULL)
    c.part([cap(24, 33 + b, 25, y + 3, 3.8, 3.2), cap(25, y + 3, 36 + k, y + 2, 3.2, 2.6)], "#54628C", shade=1); c.part([ell(37 + k, y + 2, 3.2)], LEATHER, shade=1)
    if mode == "aim": c.dot(62, y - 1, HOT, 3, 2)
    if shoot: c.flat([poly((58, y), (61, y - 7), (62.6, y - 2.4), (66, y), (62.6, y + 2), (61, y + 6))], HOT); c.flat([ell(61, y, 2.6, 2.2)], SPARK)
    return c.outline().image()

def seal_head(c, x, y, lost=False):
    """Foca: cráneo redondo, hocico corto con bigotes y ojo negro grande."""
    F, L = "#7E8CB0", "#DCE2EE"
    m = c.part([loop((x - 8, y + 1), (x - 6.4, y - 5), (x, y - 7.4), (x + 6, y - 5), (x + 9, y - 1), (x + 12, y + 1.4), (x + 11.6, y + 4.4), (x + 7, y + 7), (x, y + 8), (x - 6, y + 6), n=5)], F, shade=4)
    c.on(L, 3, m, loop((x + 5, y + 4), (x + 7, y), (x + 12.6, y + .6), (x + 13, y + 5), (x + 7, y + 8.6), (x + 1, y + 9), n=4)); c.on(F, 1, m, ell(x - 5, y + 2, 1, .8), ell(x - 3.4, y + 4.6, .8, .7), ell(x - 6, y - 1.4, .8, .7))
    c.part([ell(x + 11.6, y + .6, 1.7, 1.3)], "#2A2036", shade=0); c.dot(x + 11, y, "#8A86A8")
    for k in (0, 1): c.dot(x + 6.4 + k * 2, y + 3.6 + k % 2, INK)
    c.flat([ell(x + 8.6, y + 5.8, 2, 1.7)] if lost else cur([(x + 7, y + 5.8, .5), (x + 9, y + 6, .5), (x + 11.4, y + 4.6, .4)]), "#5A2A40" if lost else INK)

def bulldog_head(c, x, y):
    """Bulldog: morro chato, papadas y un colmillo de abajo."""
    F, L = "#B47E5A", "#F2E4D0"
    m = c.part([loop((x - 8, y + 1), (x - 6.6, y - 5), (x, y - 7), (x + 6, y - 5), (x + 8.6, y - 1.4), (x + 11, y + 1), (x + 11.4, y + 5), (x + 9, y + 9), (x + 4, y + 11), (x - 3, y + 9.6), (x - 7, y + 6), n=5)], F, shade=4)
    c.on(L, 3, m, loop((x + 3, y + 3), (x + 6.4, y - .4), (x + 11.6, y), (x + 12.4, y + 6), (x + 9, y + 10), (x + 4, y + 12), (x + 1, y + 8), n=4)); c.on(L, 1, m, *cur([(x + 5, y + 3, .4), (x + 5.4, y + 7, .5), (x + 8, y + 9.4, .4)]))
    c.part([ell(x + 10.6, y, 2.1, 1.6)], "#2A1A26", shade=0); c.dot(x + 10, y - 1, "#8A7C94"); c.flat(cur([(x + 5.6, y + 7.4, .5), (x + 8, y + 5.6, .5), (x + 11.6, y + 6, .5)]), INK); c.dot(x + 8, y + 4, "#FFFFFF", 2, 2)
    c.part([loop((x - 7, y - 3), (x - 3, y - 4), (x - 3, y + 2), (x - 6, y + 5), (x - 8, y + 1), n=4)], "#7A4C3C", shade=1)
    c.dot(x + 2, y - 3, "#FFF6E4", 4, 3); c.dot(x + 4, y - 3, INK, 2, 3); c.dot(x + 1, y - 4, "#5A3428", 6, 1); c.dot(x + 3, y - 5, "#5A3428", 4, 1)

def boar_head(c, x, y):
    """Jabalí: hocico largo con disco, colmillo curvo y crin."""
    F = "#8A5C48"
    c.part([poly((x - 9, y + 5), (x - 11.4, y), (x - 8.4, y - 1), (x - 10, y - 6), (x - 6, y - 5), (x - 5, y - 10), (x - 1, y - 6), (x - 2, y + 4))], "#4A2E34", shade=1)
    m = c.part([loop((x - 7.6, y + 1), (x - 5.6, y - 5.4), (x, y - 7.4), (x + 5, y - 4.4), (x + 9, y - 1), (x + 13, y + .6), (x + 13, y + 5.4), (x + 8, y + 7), (x + 1, y + 8), (x - 5, y + 6), n=5)], F, shade=4); c.on(F, 4, m, *cur([(x + 5, y - 3, .6), (x + 10, y, .5)])); c.on("#C89478", 3, m, loop((x + 5, y + 5), (x + 12, y + 4), (x + 12, y + 8), (x + 1, y + 9), n=4))
    c.part([ell(x + 13, y + 2.8, 1.8, 3.1)], "#E09A90", shade=1); c.dot(x + 13, y + 1.4, INK, 1, 1); c.dot(x + 13, y + 4, INK, 1, 1)
    c.flat(cur([(x + 5, y + 5, .5), (x + 8.4, y + 5.4, .5), (x + 11.4, y + 4.6, .4)]), INK); c.part(cur([(x + 7, y + 5.6, 1.3), (x + 9.4, y + 3.4, 1), (x + 9.2, y - .4, .4)]), "#FFF2D8", shade=0)
    c.part([loop((x - 5, y - 4), (x - 5.4, y - 10.4), (x - .6, y - 8), (x, y - 4), n=4)], F, shade=1); c.flat([poly((x - 4, y - 5), (x - 4.4, y - 8.4), (x - 1.6, y - 6))], "#D88A80")

def marine(mode="run", i=0):
    c = Canvas(54, 60); step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; b = (0, 1)[i % 2]; S = "#7E8CB0"
    legs(c, 22, 28, 42 + b, 59, step, NAVY, "#3A3454", 3.1)
    m = c.part([loop((14, 45 + b), (16, 35 + b), (18, 28 + b), (26, 26 + b), (34, 29 + b), (35, 37 + b), (36, 45 + b), (25, 47 + b), n=5)], CLOTH, shade=4); c.on("#5A7AC8", 3, m, poly((10, 38 + b), (40, 38 + b), (40, 39.4 + b), (10, 39.4 + b)), poly((10, 41 + b), (40, 41 + b), (40, 42.4 + b), (10, 42.4 + b)))
    c.part([loop((15, 27 + b), (25, 24.6 + b), (34, 27 + b), (33, 32 + b), (29, 36 + b), (22, 32 + b), (15, 33 + b), n=4)], NAVY, shade=2); c.part([poly((28, 34 + b), (32, 34 + b), (33, 40 + b), (30, 38 + b), (27, 40 + b))], "#E0483C", shade=1)
    lost = mode == "lost"; seal_head(c, 25, 19 + b, lost)
    c.dot(28, 16 + b, INK, 4, 4); c.dot(28, 16 + b, "#FFFFFF", 1 + lost, 1 + lost); c.dot(31, 19 + b, "#5A6AA0", 1, 1)
    if lost: c.dot(27, 14 + b, "#4A5682", 4, 1)
    if not lost:
        c.part([loop((14, 12 + b), (17, 7 + b), (27, 5.6 + b), (36, 8 + b), (38, 12.6 + b), (26, 14 + b), n=5)], CLOTH, shade=3); c.part([cap(17, 14.4 + b, 36, 14.4 + b, 1.9)], NAVY, shade=1); c.dot(32, 13 + b, BRASS, 3, 2); c.part([poly((17, 14 + b), (12, 17 + b), (11, 21 + b), (15, 19 + b))], NAVY, shade=0)
        r = 14 if mode == "stab" else 0; y = 36 + b
        c.part([cap(17 + r, y + 3, 41 + r, y - 2.6, 1.6)], "#9A5C3C", shade=1); c.part([cap(17 + r, y + 3, 21 + r, y + 2, 2.6, 2)], "#9A5C3C", shade=1); c.part([poly((40 + r, y - 4.4), (min(53, 52 + r), y - 5), (41 + r, y - 1))], "#DCE8F8", shade=1); c.dot(37 + r, y - 4, BRASS, 2, 3)
        c.part([cap(22, 31 + b, 25 + r * .4, y + 3, 3, 2.6), cap(25 + r * .4, y + 3, 31 + r * .7, y + 1, 2.6, 2.2)], CLOTH, shade=1); c.part([ell(32 + r * .7, y + 1, 2.4)], S, shade=1)
    else:
        c.part([cap(30, 31 + b, 38, 34 + b, 2.8, 2.4), cap(38, 34 + b, 42, 29 + b, 2.4, 2)], CLOTH, shade=1); c.part([loop((37, 27 + b), (39, 22 + b), (46, 21 + b), (51, 25 + b), (49, 29 + b), n=4)], CLOTH, shade=2); c.part([cap(39, 28 + b, 49, 29 + b, 1.4)], NAVY, shade=0); c.part([ell(42, 29 + b, 2.4)], S, shade=1)
        c.flat([cap(45, 5 + i % 2, 44.6, 10 + i % 2, 1.5, .9)], "#FFC83C"); c.dot(44, 13 + i % 2, "#FFC83C", 2, 2)
    return c.outline().image()

def captain(mode="run", i=0):
    c = Canvas(66, 72); step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; b = (0, 1)[i % 2]; S = "#B47E5A"
    legs(c, 25, 33, 52 + b, 71, step, "#E8E4F0", "#3A3454", 3.4)
    c.part([poly((19, 48 + b), (9 - step * .3, 63 + b), (18, 61 + b), (25, 55 + b))], NAVY, shade=2)
    m = c.part([loop((15, 57 + b), (18, 45 + b), (18, 35 + b), (24, 31 + b), (36, 31 + b), (42, 36 + b), (41, 46 + b), (43, 56 + b), (29, 59 + b), n=5)], NAVY, shade=5); c.flat(cur([(31, 32 + b, .7), (33, 44 + b, .7), (33, 58 + b, .6)]), BRASS, clip=m); c.dot(27, 38 + b, BRASS, 2, 2); c.dot(27, 44 + b, BRASS, 2, 2)
    c.part([cap(18, 48.4 + b, 40, 48.4 + b, 1.4)], CLOTH, shade=0); c.part([ell(20, 34 + b, 5.4, 3.6)], BRASS, shade=1); [c.dot(16 + k * 3, 37 + b, BRASS, 1, 3) for k in range(3)]
    bulldog_head(c, 31, 24 + b)
    c.part([loop((12, 15 + b), (19, 9 + b), (26, 5 + b), (36, 5 + b), (42, 10 + b), (49, 16 + b), (40, 19 + b), (22, 19.6 + b), n=5)], NAVY, shade=4); c.flat(cur([(14, 16 + b, .8), (30, 18 + b, .9), (47, 16.4 + b, .7)]), BRASS); c.part([ell(35, 12 + b, 2.6)], BRASS, shade=1)
    c.part([loop((28, 6 + b), (20, -1 + b), (13, 1 + b), (18, 4 + b), (24, 9 + b), n=5)], "#E0483C", shade=2)
    if mode == "order": c.part([cap(22, 38 + b, 14, 33 + b, 3.4, 3), cap(14, 33 + b, 12, 22 + b, 3, 2.4)], NAVY, shade=1); c.part([ell(12, 19 + b, 2.8)], CLOTH, shade=1); c.part([cap(12, 17 + b, 13, 12 + b, 1.1, .8)], CLOTH, shade=0)
    x = 48 if mode == "bash" else 42
    m = c.part([loop((x, 26 + b), (x + 8, 30 + b), (x + 10, 42 + b), (x + 6, 55 + b), (x, 62 + b), (x - 7, 55 + b), (x - 10, 42 + b), (x - 7, 30 + b), n=5)], HULL, shade=5); k = c.mask([loop((x, 28.4 + b), (x + 6.2, 31.6 + b), (x + 7.8, 42 + b), (x + 4.6, 53 + b), (x, 59 + b), (x - 5.4, 53 + b), (x - 7.8, 42 + b), (x - 5.4, 31.6 + b), n=5)]); c.paint(ring(k) & m, rgb(BRASS))
    c.part([cap(x, 37 + b, x, 50 + b, 1.2), cap(x - 3.4, 40 + b, x + 3.4, 40 + b, 1)], BRASS, shade=0, light=1); c.part(cur([(x - 5, 46 + b, .8), (x - 3, 50 + b, 1.2), (x, 51.4 + b, 1.3), (x + 3, 50 + b, 1.2), (x + 5, 46 + b, .8)], 5), BRASS, shade=0, light=1)     # ancla
    return c.outline().image()

def plated(n=3, mode="run", i=0):
    c = Canvas(84, 76); step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; b = (0, 1)[i % 2]; U, S = "#9A5A50", "#8A5C48"
    legs(c, 33, 42, 54 + b, 75, step, "#54507C", DARK if n else "#6A4634", 3.4 if n else 2.8)
    if n >= 1:
        for x, d in ((33, -step), (42, step)): c.part([cap(x + d * .7, 63, x + d, 68, 3.4, 3)], HULL, shade=2)
    m = c.part([loop((28, 58 + b), (30, 44 + b), (29, 34 + b), (34, 29 + b), (44, 30 + b), (47, 36 + b), (45, 46 + b), (47, 58 + b), (38, 60 + b), n=5)], U, shade=4)
    if n < 2:     # tirantes y camiseta rayada
        for y in (36, 41, 46, 51): c.on("#F4E4D0", 3, m, *cur([(28, y + b, .8), (38, y + 1 + b, .9), (47, y + b, .8)]))
        c.part([cap(34, 31 + b, 34, 56 + b, .9), cap(42, 31 + b, 42, 56 + b, .9)], LEATHER, shade=0)
    if n >= 1: k = c.part([loop((25, 47 + b), (38, 49 + b), (51, 47 + b), (55, 62 + b), (47, 65 + b), (38, 63 + b), (29, 65 + b), (21, 62 + b), n=4)], HULL, shade=3); c.crease([cap(33, 49 + b, 31, 64 + b, .5), cap(43, 49 + b, 45, 64 + b, .5)], HULL, clip=k); c.part([cap(25, 48 + b, 51, 48 + b, 1.5)], LEATHER, shade=0); c.part([ell(39, 48 + b, 2.2)], BRASS, shade=1)
    if n >= 2: k = c.part([loop((20, 48 + b), (20, 33 + b), (28, 27 + b), (48, 27 + b), (55, 33 + b), (55, 48 + b), (47, 50 + b), (38, 48 + b), (28, 50 + b), n=5)], HULL, shade=6); c.crease(cur([(40, 28 + b, .5), (43, 38 + b, .6), (40, 48 + b, .5)]), HULL, clip=k); c.rivets([(24, 33 + b), (50, 33 + b), (24, 45 + b), (50, 45 + b)], HULL); c.part([ell(41, 38 + b, 4)], BRASS, shade=1)
    if n:
        c.part([loop((30, 21 + b), (32, 13 + b), (39, 10 + b), (47, 13 + b), (50, 20 + b), (47, 27 + b), (39, 29 + b), (32, 27 + b))], HULL, shade=4); c.part([poly((37, 13 + b), (35, 5 + b), (41, 2 + b), (44, 5 + b), (43, 13 + b))], RUST, shade=2)
        c.flat([poly((38, 17 + b), (51, 17 + b), (50, 22 + b), (38, 21 + b))], INK); c.dot(42, 18 + b, "#FF6A44" if n < 3 else "#FFC83C", 4, 3); c.dot(44, 18 + b, "#FFF6D0", 1, 2); c.crease([cap(42, 24 + b, 42, 27 + b, .5), cap(45, 24 + b, 45, 27 + b, .5)], HULL); c.part([cap(33, 15.4 + b, 49, 15.4 + b, 1.2)], BRASS, shade=0)
        c.part([loop((46, 23 + b), (50, 21.4 + b), (54, 22.4 + b), (54, 27.4 + b), (48, 28.4 + b), n=4)], "#8A5C48", shade=2); c.part([ell(54, 25 + b, 1.6, 2.7)], "#E09A90", shade=0); c.dot(54, 24 + b, INK); c.dot(54, 26 + b, INK); c.part(cur([(49, 27 + b, 1.2), (51.4, 25 + b, .9), (51.2, 21.4 + b, .4)]), "#FFF2D8", shade=0)
    else:
        boar_head(c, 38, 21 + b); c.part(cur([(31, 17.4 + b, 1.4), (37, 14.4 + b, 1.6), (43, 16 + b, 1.2)]), "#C0502E", shade=1); c.part([poly((32, 17 + b), (27, 19 + b), (27, 23 + b), (31, 21 + b))], "#C0502E", shade=0)
        c.dot(41, 18 + b, "#FFF6E4", 3, 3); c.dot(43, 18 + b, INK, 1, 3); c.dot(40, 17 + b, "#3A2028", 5, 1)
    if n >= 3:
        for x in (18, 57): c.part([loop((x - 10, 36 + b), (x - 7, 26 + b), (x, 23 + b), (x + 7, 26 + b), (x + 10, 36 + b), (x, 39.6 + b), n=5)], RUST, shade=4); c.part(cur([(x - 9, 36.6 + b, 1), (x, 38.6 + b, 1.2), (x + 9, 36.6 + b, 1)]), BRASS, shade=0); c.rivets([(x - 4, 28 + b), (x + 3, 28 + b)], RUST)
    h = {"run": (62, 46), "raise": (58, 18), "slam": (68, 62)}[mode]; slam = mode == "slam"
    hx, hy = h[0] + (5 if not slam else 9), max(8, h[1] - 18) if not slam else 64
    c.part([cap(h[0] - 4, h[1] + 4, hx - (0 if not slam else 2), hy, 1.7)], "#9A5C3C", shade=1)
    w = c.part([loop((hx - 7, hy + 6), (hx - 7.6, hy - 5), (hx, hy - 6.6), (hx + 7.4, hy - 5), (hx + 7, hy + 6), (hx, hy + 6.6), n=4)] if not slam else [loop((hx - 6, hy - 8), (hx + 5, hy - 8), (hx + 6.4, hy), (hx + 5, hy + 8), (hx - 6, hy + 8), n=4)], DARK, shade=3); c.part([cap(hx, hy - 6, hx, hy + 6, 1.3)] if not slam else [cap(hx - 6, hy, hx + 6, hy, 1.3)], BRASS, shade=0)
    e = ((48 + h[0]) / 2 - 1, (34 + b + h[1]) / 2 + 3); r = 4 if n >= 2 else 3 if n else 2.7
    c.part([cap(47, 34 + b, *e, r, r * .9)], HULL if n >= 2 else U, shade=2); c.part([cap(*e, *h, r * .9, r * .8)], HULL if n >= 2 else S if not n else U, shade=1); c.part([ell(*h, r * .9)], LEATHER if n else S, shade=1)
    return c.outline().image()

def claw(mode="open", i=0):
    c = Canvas(56, 60); s = (0, 1, 0, -1)[i % 4]; w = {"open": 20 + s, "warn": 24, "hold": 13}[mode]; q = {"open": "#FFC83C", "warn": "#FF5A3C", "hold": "#7AE8A0"}[mode]
    c.part([cap(28, 0, 28, 12, 1.6)], "#8A92B8", shade=0); [c.dot(27, k * 3, "#4A5070", 2, 1) for k in range(4)]
    c.part([cap(28, 27, 28, 34, 2.6)], DARK, shade=1); c.part([ell(28, 34.6, 2.6)], BRASS, shade=0)
    for d in (-1, 1):
        x = 28 + d * w; c.part([cap(28 + d * 8, 25, x, 38, 3.4, 3)], HULL, shade=2)
        c.part(cur([(x, 38, 3.6), (x + d * 1, 44, 3.4), (28 + d * w * .8, 51, 2.4), (28 + d * w * .42, 55.6, .5)]), "#C4D0E8", shade=2); c.part([ell(x, 37.6, 4)], RUST, shade=1); c.dot(x - 1, 37, BRASS, 2, 2)
    c.part([loop((14, 22), (17, 14), (28, 10.6), (39, 14), (42, 22), (37, 28), (28, 30), (19, 28))], BRASS, shade=4); c.part([cap(23, 11, 33, 11, 2)], DARK, shade=1); c.rivets([(18, 20), (37, 20)], BRASS); lens(c, 28, 21, 6.6, q)
    if mode == "warn": c.part([poly((20, 13), (28, 18), (28, 15.4), (21, 11))], BRASS, shade=1); c.part([poly((36, 13), (28, 18), (28, 15.4), (35, 11))], BRASS, shade=1)
    return c.outline().image()

def hulkgun(i=0):
    c = Canvas(72, 54); S = ("#A4C4CC", "#8AA0B4", "#646C8C")[i]
    c.part([loop((10, 55), (12, 43), (20, 40), (52, 40), (60, 43), (62, 55), n=4)], DARK, shade=3); [c.dot(16 + k * 10, 48, "#E0AC44" if i < 2 else "#6E6480", 4, 3) for k in range(5)]
    m = c.part([loop((11, 42), (13, 28), (22, 17), (36, 13), (50, 17), (59, 28), (61, 42), (36, 47), n=6)], S, shade=6); c.part(cur([(12, 42, 1.6), (36, 46, 1.9), (60, 42, 1.6)]), BRASS if i < 2 else "#7A6A60", shade=1)
    lens(c, 36, 29, 9.6, ("#FFC83C", "#FF6A3C", "#6A7090")[i], rim=BRASS if i < 2 else "#5A5678", dead=i == 2); c.rivets([(17, 33), (23, 22), (48, 22), (54, 33)], S)
    if i: c.flat([*cur([(19, 21, .5), (24, 28, .8), (20, 34, .8), (24, 41, .4)], 4), *cur([(52, 18, .4), (47, 24, .8), (51, 31, .5)], 4)], INK, clip=m)
    if i == 2: c.flat([*cur([(36, 14, .5), (32, 19, .9), (38, 22, .5)], 4), *cur([(42, 38, .5), (46, 42, .8), (43, 45, .4)], 4)], INK)
    return c.outline().image()

def hulkbarrel():
    c = Canvas(64, 22); c.part([poly((0, 5), (50, 4), (50, 18), (0, 17))], "#8498B8", shade=3); c.part([poly((8, 3.6), (14, 3.4), (14, 18.6), (8, 18.4))], BRASS, shade=2); c.part([loop((45, 2), (61, 1), (62.4, 11), (61, 21), (45, 20), n=4)], "#A4C4CC", shade=3); c.flat([ell(60, 11, 2.2, 6.4)], INK); c.part([poly((30, 4), (33, 4), (33, 18), (30, 18))], "#6A7CA0", shade=1)
    return c.outline().image()

def hulk(mode="shut", i=0):
    """El puente de mando del Casco Vacío, con la forma de una cabeza."""
    c = Canvas(120, 116); S = "#A4C0C8"; dead = mode == "dead"; s = i % 2
    c.part([cap(60, 16, 60, 2, 1.8)], DARK, shade=0); c.part([poly((46, 4), (74, 4), (74, 8), (46, 8))], BRASS, shade=1); c.part([ell(60, 3, 3)], "#E0483C" if not dead else "#6A6480", shade=1)
    for d in (-1, 1): c.part(cur([(60 + d * 34, 20, 2.4), (60 + d * 46, 24, 2.4), (60 + d * 49, 40, 2.4)]), RUST, shade=1); c.part([ell(60 + d * 48, 58, 8, 14)], "#7E92B4", shade=3); c.part([ell(60 + d * 50, 58, 4, 8)], DARK, shade=1)
    m = c.part([loop((8, 118), (12, 84), (15, 44), (24, 22), (40, 13), (80, 13), (96, 22), (105, 44), (108, 84), (112, 118), n=7)], S, shade=8)
    c.crease([*cur([(15, 78, .6), (60, 82, .7), (105, 78, .6)]), *cur([(12, 100, .6), (60, 104, .7), (108, 100, .6)])], S, clip=m); c.on(S, 5, m, *cur([(15, 80, .5), (60, 84, .5), (105, 80, .5)])); c.rivets([(24, 28), (42, 18), (76, 18), (94, 28), (18, 90), (100, 90), (18, 108), (100, 108)], S)
    c.part([loop((19, 52), (24, 35), (60, 30), (96, 35), (101, 52), (94, 68), (60, 72), (26, 68))], BRASS if not dead else "#8A7468", shade=3); c.part([loop((23, 52), (28, 38), (60, 34), (92, 38), (97, 52), (90, 65), (60, 68), (30, 65))], DARK, shade=2)
    if mode == "shut":
        for k in range(4): y = 37 + k * 7.6; w = (31, 36, 36, 32)[k]; c.part([loop((60 - w, y), (60, y - 1.6), (60 + w, y), (60 + w + (1 if k < 2 else -1), y + 6), (60, y + 6.4), (60 - w - (1 if k < 2 else -1), y + 6), n=3)], "#7E92B4", shade=2)
        c.flat([cap(42, 50.4, 78, 50.4, 1.1)], "#FF5A3C"); c.flat([cap(52, 50.4, 68, 50.4, .5)], "#FFE0B0")
    else:
        x = 60 + (5 if s else -5); W = "#FFF0CC" if not dead else "#5A5E7C"; O = "#F0902E" if not dead else "#444864"
        k = c.part([ell(60, 51, 23, 14.6)], W, shade=4); c.flat([ell(x, 51, 11, 12)], ramp(O)[1]); c.flat([ell(x, 51, 9.6, 10.8)], ramp(O)[3]); c.flat([ell(x, 53, 7, 6.8)], ramp(O)[4]); c.flat([ell(x, 51, 3.4, 7.6)], INK)
        if not dead: c.dot(x - 6, 43, "#FFFFFF", 5, 4); c.dot(x + 4, 57, "#FFFFFF", 2, 2)
        c.part([loop((28, 40), (60, 34), (92, 40), (90, 45 + 12 * dead), (60, 39 + 12 * dead), (30, 45 + 12 * dead), n=5)], "#7E92B4", shade=2)
    c.part([poly((44, 85), (76, 85), (76, 96), (44, 96))], CLOTH, shade=1); c.rivets([(46, 86), (73, 86)], CLOTH); c.flat([poly((50, 89), (60, 89), (60, 91), (50, 91)), poly((63, 89), (71, 89), (71, 91), (63, 91))], "#6A78A0")
    return c.outline().image()
# ------------------------------------------------------------------ jefes
def web(c, x, y, col="#F08A3C"):
    """Pata palmeada."""
    c.part([loop((x - 4, y), (x - 2, y - 5), (x + 3, y - 5), (x + 10, y - 2), (x + 13, y), n=4)], col, shade=1); c.dot(x + 4, y - 3, ramp(col)[1], 1, 3); c.dot(x + 8, y - 2, ramp(col)[1], 1, 2)

def remache(mode="idle", i=0):
    c = Canvas(120, 108); W, B, A, O = "#F6F0EC", "#F49A38", "#94533A", "#F08A3C"; s = (0, 1, 2, 1)[i % 4]; step = (7, 0, -7, 0)[i % 4] if mode == "walk" else 0; dn = {"pick": 20, "tired": 14, "warn": -2}.get(mode, 0)
    for x, d, far in ((58, step, 1), (45, -step, 0)): q = "#B4602E" if far else O; c.part([cap(x, 82, x + d * .8, 100, 2.8, 2.2)], q, shade=1); web(c, x + d * .8, 104.6, q)
    c.part([loop((34, 62 + s), (20, 72), (8, 86), (18, 84), (16, 90), (28, 84), (40, 80), n=5)], "#4C4870", shade=3)
    m = c.part([loop((28, 66 + s + dn * .3), (32, 52 + s + dn * .4), (46, 45 + s + dn * .4), (62, 48 + dn * .4), (73, 60 + dn * .3), (75, 76), (66, 88), (46, 90), (32, 82))], W, shade=8)
    a = c.part([loop((50, 57 + dn * .3), (62, 55 + dn * .4), (72, 57 + dn * .3), (76, 74), (73, 90), (60, 92), (47, 90), (47, 74), n=5)], A, shade=4); c.part([cap(50, 57 + dn * .3, 42, 48 + s + dn * .4, 1.3)], A, shade=0); c.part([poly((55, 74), (69, 74), (69, 84), (56, 84))], A, shade=1); c.part([cap(60, 74, 60, 69, 1.1)], "#C4D0E8", shade=0); c.part([cap(65, 74, 65, 70, 1.3)], RUST, shade=0); c.rivets([(52, 60 + dn * .3), (69, 60 + dn * .3)], BRASS)
    hx, hy = 72 + (6 if mode == "warn" else 0) + (10 if mode == "pick" else 0), 28 + s * .6 + dn * 1.3; up = mode in ("idle", "walk", "tired", "pick", "talk")
    c.part(cur([(60, 56 + dn * .5, 8.4), (56 + dn * .2, 44 + dn * .75, 6.6), (62 + dn * .3, 34 + dn, 6), (hx - 3, hy + 2, 6.4)]), W, shade=4)
    t = {"spit": -6, "warn": -14, "pick": 14, "tired": 8}.get(mode, 3); full = 0 if mode in ("pick", "tired") else 9; L = -7 if mode == "spit" else 0
    k = c.part([loop((hx + 5, hy + 4), (hx + 22, hy + 4 + t * .4), (hx + 41, hy + 6 + t), (hx + 32, hy + 11 + full * .8 + t * .6), (hx + 20, hy + 13 + full), (hx + 9, hy + 11 + full * .5), n=5)], "#FFC468", shade=4)
    if full: c.rivets([(hx + 14, hy + 13), (hx + 20, hy + 15), (hx + 26, hy + 13 + t * .3), (hx + 21, hy + 11 + t * .3)], "#A8B4D0")
    c.part([loop((hx + 4, hy - 4), (hx + 20, hy - 1 + t * .4 + L), (hx + 38, hy + 1 + t * .9 + L), (hx + 46, hy + 5 + t + L), (hx + 43, hy + 10 + t + L * .6), (hx + 38, hy + 6 + t * .9 + L * .8), (hx + 20, hy + 4 + t * .4 + L * .7), (hx + 4, hy + 4), n=5)], B, shade=2); c.dot(hx + 16, hy + 0 + t * .35 + L * .8, ramp(B)[1], 3, 1)
    for q in range(3): c.part(cur([(hx - 6, hy - 5 + q * 2, 2), (hx - 13, hy - 10 + q * 4, 1.7), (hx - 18 + q, hy - 9 + q * 6, .4)], 5), "#FFD468", shade=1)
    c.part([loop((hx - 10, hy + 2), (hx - 8, hy - 7), (hx + 1, hy - 10), (hx + 9, hy - 6), (hx + 10, hy + 3), (hx + 3, hy + 9), (hx - 7, hy + 8))], W, shade=4)
    if up:
        c.part([cap(hx - 9.4, hy - 6, hx + 9, hy - 7, 1.5)], "#6A4634", shade=0); c.part([loop((hx - 7, hy - 9), (hx - 5, hy - 21), (hx + 4, hy - 24), (hx + 13, hy - 19), (hx + 13, hy - 9), (hx + 3, hy - 8), n=5)], DARK, shade=4); c.part([poly((hx + 1, hy - 19), (hx + 11, hy - 18), (hx + 11, hy - 13), (hx + 1, hy - 14))], "#5AC09A", shade=1); c.dot(hx + 3, hy - 17, "#E0FFE8", 3, 1)
        eye(c, hx + 2, hy - 3, "#4A9AD0", 5, 5); 
        if mode == "tired": c.dot(hx + 1, hy - 4, "#D8CCDC", 6, 3); c.dot(hx + 1, hy - 1, INK, 6, 1)
        c.dot(hx + 1, hy - 5 + (mode == "tired"), "#6A5A6A", 6, 1); c.dot(hx - 2, hy + 3, "#F8B4A8", 4, 2)
    else:
        c.part([loop((hx - 8, hy - 8), (hx + 1, hy - 12), (hx + 11, hy - 9), (hx + 14, hy + 1), (hx + 10, hy + 9), (hx + 1, hy + 12), (hx - 7, hy + 7), n=5)], DARK, shade=4); q = "#A8FFE0" if mode == "cut" else "#5AC09A"; c.part([poly((hx, hy - 6), (hx + 12, hy - 5), (hx + 13, hy + 1), (hx, hy + 1))], q, shade=1); c.dot(hx + 2, hy - 4, "#FFFFFF", 4, 1); c.rivets([(hx - 4, hy - 4), (hx - 4, hy + 4)], DARK)
    h = {"idle": (80, 78), "walk": (82, 76), "warn": (40, 28), "spit": (78, 76), "cut": (88, 26), "pick": (92, 96), "tired": (78, 94), "talk": (84, 68)}[mode]; e = ((54 + h[0]) / 2, (60 + h[1]) / 2 + 6)
    if mode in ("cut", "warn", "walk", "idle"):
        d = (4, -13) if mode in ("cut", "warn") else (13, 1); T = (h[0] + d[0] * 1.3, h[1] + d[1] * 1.3); c.part(cur([(h[0] - d[0] * .3, h[1] - d[1] * .3, 1.2), (h[0] - d[0] * .8 - 3, h[1] - d[1] * .4 + 5, 1.1), (h[0] - d[0] - 8, h[1] + 7, 1)], 5), RUST, shade=0); c.part([cap(*h, h[0] + d[0], h[1] + d[1], 2.8, 2)], BRASS, shade=1); c.part([cap(h[0] + d[0], h[1] + d[1], *T, 1.6, 1.2)], DARK, shade=0)
        if mode in ("cut", "warn"): H = (17 if mode == "cut" else 9) + i % 2 * 3; c.flat([loop((T[0] - 4, T[1] - 2), (T[0], T[1]), (T[0] + 4, T[1] - 2), (T[0] + 1, T[1] - H), n=5)], "#5AC4FF"); c.flat([loop((T[0] - 2, T[1] - 2), (T[0], T[1]), (T[0] + 2, T[1] - 2), (T[0], T[1] - H * .6), n=5)], "#FFFFFF")
    c.part([cap(50, 58 + dn * .4, *e, 7.4, 6)], W, shade=3); c.part([poly((40, 60 + dn * .3), (34, 72), (42, 70), (42, 77), (54, 70), (52, 60 + dn * .3))], W, shade=2) if mode not in ("cut", "warn") else 0; c.part([cap(*e, *h, 5.6, 3.8)], W, shade=2); c.part([ell(*h, 5)], A, shade=2)
    return c.outline().image()

def ostrich(mode="idle", i=0):
    c = Canvas(96, 118); s = i % 2; step = (8, 0, -8, 0)[i % 4] if mode == "walk" else 0; P, F, Y, K = "#F0B09C", "#54405C", "#E8B040", "#FFF4EA"; hot = mode in ("warn", "shoot"); hurt = mode == "hurt"
    for x, d, far in ((50, step, 1), (39, -step, 0)):
        q = "#B87A78" if far else P; c.part([cap(x, 74, x + d * .5 - 4, 92, 3.8, 2.2), cap(x + d * .5 - 4, 92, x + d - 1, 111, 2, 1.7)], q, shade=1); c.part([ell(x + d * .5 - 4, 92, 2.8)], q, shade=0); c.part([cap(x + d - 2, 115.4, x + d + 9, 115.6, 1.8, 1.3), cap(x + d - 1, 112, x + d + 3, 115, 1.8)], q, shade=1)
    for a, b, r in ((14, 66, 8), (18, 56, 8), (26, 68, 7)): c.part([loop((a - r, b + s), (a - 3, b - r * .9 + s), (a + r, b - 2 + s), (a + r * .6, b + r * .8 + s), (a - 4, b + r + s), n=5)], K, shade=3)
    c.part([loop((20, 62 + s), (26, 49 + s), (42, 44 + s), (58, 49 + s), (64, 62 + s), (57, 75 + s), (40, 79 + s), (25, 74 + s))], F, shade=6)
    m = c.part([loop((34, 50 + s), (48, 45 + s), (61, 50 + s), (66, 63 + s), (62, 75 + s), (46, 79 + s), (36, 68 + s))], Y, shade=5); c.flat([poly((57, 46 + s), (62, 50 + s), (66, 66 + s), (60, 66 + s))], K, clip=m); c.flat(cur([(56, 47 + s, .6), (59, 60 + s, .6), (57, 76 + s, .6)]), "#94533A", clip=m); c.dot(50, 58 + s, "#94533A", 5, 1); c.dot(52, 68 + s, "#94533A", 5, 1)
    hx, hy = 64 + (6 if mode == "shoot" else 0), 17 + s * .5 + (6 if hurt else 0)
    c.part(cur([(57, 53 + s, 5), (62, 45, 3.8), (61, 34, 3.2), (hx - 3, hy + 6, 3.2)]), P, shade=2); c.part([loop((50, 50 + s), (57, 46 + s), (65, 48 + s), (66, 52 + s), (57, 54 + s), n=4)], K, shade=2); c.part([poly((60, 52 + s), (66, 50 + s), (67, 56 + s), (63, 54.6 + s))], "#D8443C", shade=1)
    c.part([poly((hx + 4, hy - 1), (hx + 12, hy - 1), (hx + 18, hy + 3), (hx + 11, hy + 5), (hx + 4, hy + 5))], "#F49A38", shade=1); c.crease([cap(hx + 6, hy + 2.6, hx + 16, hy + 3, .4)], "#F49A38")
    c.part([loop((hx - 7, hy), (hx - 4, hy - 6), (hx + 4, hy - 6), (hx + 8, hy), (hx + 5, hy + 5), (hx - 3, hy + 6))], P, shade=3)
    if hurt: c.flat([cap(hx + 1, hy - 3, hx + 5, hy, .6), cap(hx + 1, hy, hx + 5, hy - 3, .6)], INK)
    else: eye(c, hx + 1, hy - 3, "#8A5A34", 5, 5); [c.dot(hx + 6 - k * 0, hy - 5 + k, INK, 2, 1) for k in (0,)]
    c.part([loop((hx - 7, hy - 6), (hx - 5, hy - 13), (hx + 1, hy - 14.6), (hx + 6, hy - 12), (hx + 8, hy - 6), n=5)], "#F4D88C", shade=3); c.part([loop((hx - 15, hy - 6), (hx, hy - 8.6), (hx + 15, hy - 8), (hx + 14, hy - 5), (hx, hy - 4), n=5)], "#F4D88C", shade=2); c.part([cap(hx - 6, hy - 8, hx + 7, hy - 9, 1.3)], "#C04A3A", shade=0); c.part(cur([(hx - 5, hy - 9, .9), (hx - 11, hy - 14, .8), (hx - 14, hy - 12, .4)], 5), Y, shade=0)
    k = -4 if mode == "shoot" else 0; y = 58 + s; u = 4 if hot else 0
    c.part([cap(57 + k, y + 7, 82 + k, y - 8 - u, 5, 6)], BRASS, shade=3); c.part([ell(57 + k, y + 7, 5.6)], RUST, shade=2); c.part([cap(66 + k, y - 3 - u * .3, 70 + k, y + 5 - u * .3, 1.2)], RUST, shade=0); c.part([ell(83 + k, y - 9 - u, 5, 7)], BRASS, shade=1); c.flat([ell(84 + k, y - 9 - u, 3, 5)], INK)
    if hot: c.flat([ell(84 + k, y - 9 - u, 2.4, 4)], HOT); c.flat([ell(84 + k, y - 9 - u, 1.2, 2.2)], SPARK)
    if mode == "shoot": c.flat([poly((86, y - 14 - u), (95, y - 18 - u), (91, y - 12 - u), (96, y - 9 - u), (89, y - 6 - u))], SPARK)
    c.part([cap(46, 56 + s, 52 + k * .5, y + 9, 5, 4), cap(52 + k * .5, y + 9, 64 + k, y + 5, 4, 3)], F, shade=2); c.part([poly((40, 55 + s), (34, 66 + s), (44, 64 + s), (45, 70 + s), (52, 62 + s), (50, 55 + s))], F, shade=2)
    return c.outline().image()

def gorilla(mode="idle", i=0):
    c = Canvas(122, 100); s = i % 2; F, K, R, G = "#5E5C80", "#3AA0A0", "#FFF2E0", "#F0BC48"; up = mode in ("warn", "raise"); hurt = mode == "hurt"
    for x in (44, 74): d = (x - 59) * .16; c.part([cap(x, 74, x + d, 89, 8.4, 7)], "#4A4468", shade=3); c.part([loop((x + d - 9, 97.4), (x + d - 8, 91), (x + d, 89), (x + d + 9, 91), (x + d + 12, 97.4), n=4)], "#6A4634", shade=3)
    m = c.part([loop((28, 60 + s), (31, 42 + s), (44, 31 + s), (74, 31 + s), (88, 42 + s), (91, 60 + s), (86, 80 + s), (60, 85 + s), (34, 80 + s))], K, shade=9)
    c.part([loop((52, 36 + s), (72, 36 + s), (72, 56 + s), (69, 82 + s), (55, 82 + s), (52, 58 + s), n=5)], R, shade=3); c.crease(cur([(62, 38 + s, .6), (63, 60 + s, .6), (62, 81 + s, .6)]), R); [c.part([cap(58, y + s, 66, y + s, 1.2)], "#94533A", shade=0) for y in (56, 66, 76)]
    c.part([loop((36, 30 + s), (40, 15 + s), (54, 7 + s), (70, 8 + s), (81, 18 + s), (83, 32 + s), (74, 44 + s), (58, 47 + s), (42, 42 + s))], K, shade=5); c.part([loop((43, 30 + s), (46, 18 + s), (60, 11.6 + s), (74, 16 + s), (79, 29 + s), (72, 42 + s), (58, 44 + s), (47, 40 + s))], R, shade=3)
    c.part([loop((49, 29 + s), (52, 19 + s), (63, 14.6 + s), (74, 19 + s), (77, 29 + s), (72, 39 + s), (61, 42 + s), (52, 38 + s))], F, shade=4)
    c.part([loop((58, 23 + s), (66, 20 + s), (76, 23 + s), (77, 31 + s), (77, 38 + s), (68, 41 + s), (58, 38 + s), (59, 30 + s), n=5)], "#B4A0B8", shade=3)
    if hurt: [c.dot(x, 26 + s, INK, 5, 1) for x in (60, 70)]
    else:
        for x in (61, 70): c.dot(x, 24 + s, "#FFE48A", 4, 4); c.dot(x + 2, 24 + s, INK, 2, 3); c.dot(x + 1, 24 + s, "#FFFFFF")
    c.part([loop((57, 22 + s), (63, 18 + s), (68, 20 + s), (74, 18 + s), (79, 22 + s), (68, 24 + s), n=4)], F, shade=1); c.dot(66, 31 + s, INK, 2, 2); c.dot(71, 31 + s, INK, 2, 2)
    c.flat(cur([(62, 36 + s, .6), (69, 37.4 + s, .7), (75, 35 + s, .6)]), INK); c.dot(64, 35 + s, "#FFF6E4", 2, 2) if not hurt else 0
    c.part([cap(59, 9 + s, 59, 1, 1)], G, shade=0); c.part([poly((50, 3), (62, 1.6), (68, 4), (62, 6), (50, 6), (53, 4.4))], G, shade=1)     # veleta
    hs = ((18, 18), (104, 16)) if up else ((22, 88), (102, 90)) if mode == "shoot" else ((16, 78 + s), (104, 78 + s))
    for (hx, hy), x, d in zip(hs, (34, 84), (-1, 1)):
        ex = (x + hx) / 2 + d * 7; my = (46 + hy) / 2; c.part([ell(x, 45 + s, 12, 11)], K, shade=5); c.part([cap(x, 46 + s, ex, my, 10, 9), cap(ex, my, hx, hy, 9, 8)], K, shade=4); c.part([cap(hx - 7, hy - (10 if not up else -9), hx + 7, hy - (10 if not up else -9), 2.4)], R, shade=1)
        c.part([loop((hx - 11, hy), (hx - 8, hy - 8), (hx, hy - 10), (hx + 8, hy - 8), (hx + 11, hy), (hx + 7, hy + 8.6), (hx - 7, hy + 8.6), n=5)], G, shade=5); lens(c, hx, hy, 5.6, "#FF6A3C" if up or mode == "shoot" else "#6CD8E8", rim=DARK); c.rivets([(hx - 8, hy - 4), (hx + 7, hy - 4)], G)
    return c.outline().image()

def toucan(mode="idle", i=0):
    c = Canvas(106, 92); s = i % 2; K, W, G = "#33305A", "#A43C7C", "#F0BC48"; step = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0; u = -4 if mode in ("warn", "shoot") else 0
    for x, d, far in ((46, step, 1), (37, -step, 0)): q = "#5A7AA8" if far else "#7CB4E0"; c.part([cap(x, 68, x + d, 84, 2.2, 1.6)], q, shade=0, light=1); c.part([cap(x + d - 4, 86.6, x + d + 8, 86.8, 1.5, .9), cap(x + d, 86, x + d + 5, 84, 1, .6)], q, shade=0, light=1)
    for k in range(3): c.part([loop((30, 56 + s), (18 - k * 2, 66 + k * 3), (3 + k * 5, 80 + k * 2), (14 + k * 4, 80 + k * 2), (34, 68), n=5)], (K, "#4AA0C8", K)[k], shade=2)
    c.part([loop((23, 54 + s), (27, 40 + s), (40, 33 + s), (54, 40 + s), (58, 54 + s), (52, 68 + s), (39, 72 + s), (27, 66 + s))], K, shade=5)
    m = c.part([loop((33, 48 + s), (42, 39 + s), (55, 42 + s), (58, 56 + s), (54, 69 + s), (40, 73 + s), (33, 64 + s))], W, shade=5); c.flat(cur([(52, 41 + s, .7), (54, 55 + s, .7), (51, 70 + s, .6)]), G, clip=m); [c.dot(48, y + s, G, 2, 2) for y in (52, 60)]
    c.part([poly((40, 70), (30, 80), (38, 78), (46, 70))], W, shade=1); hx, hy = 50, 24 + s
    c.part(cur([(44, 44 + s, 10), (46, 34 + s, 9.4), (hx - 1, hy + 3, 9.4)]), K, shade=4); c.part([loop((hx - 5, hy + 8), (hx + 2, hy + 3), (hx + 9, hy + 6), (hx + 7, hy + 16), (hx, hy + 19), (hx - 5, hy + 15), n=5)], "#FFF2D0", shade=3)
    c.part([loop((hx - 11, hy + 1), (hx - 8, hy - 8), (hx + 1, hy - 11), (hx + 9, hy - 7), (hx + 11, hy + 2), (hx + 4, hy + 9), (hx - 7, hy + 8))], K, shade=4)
    b = c.part([loop((hx + 7, hy - 7 + u * .3), (hx + 20, hy - 12 + u * .8), (hx + 36, hy - 10 + u), (hx + 48, hy - 1 + u), (hx + 51, hy + 9 + u), (hx + 43, hy + 5 + u), (hx + 28, hy + 5 + u * .6), (hx + 8, hy + 7), n=6)], "#FFAE3C", shade=5)
    c.flat([loop((hx + 38, hy - 12 + u), (hx + 52, hy - 4 + u), (hx + 53, hy + 11 + u), (hx + 42, hy + 6 + u), (hx + 40, hy - 2 + u), n=5)], ramp("#E0403A")[3], clip=b); c.flat([loop((hx + 12, hy - 8 + u * .5), (hx + 24, hy - 11 + u * .8), (hx + 32, hy - 8 + u), (hx + 24, hy - 6 + u * .8), (hx + 14, hy - 4 + u * .5), n=5)], "#8CD45A", clip=b); c.crease(cur([(hx + 9, hy + 1, .5), (hx + 26, hy - 1 + u * .7, .6), (hx + 44, hy + 2 + u, .5)]), "#FFAE3C", clip=b); c.flat(cur([(hx + 14, hy - 8.4 + u * .5, .5), (hx + 24, hy - 10.4 + u * .8, .6), (hx + 32, hy - 9 + u, .4)]), "#FFF6C0", clip=b)
    c.part([ell(hx + 3, hy - 1, 6.4, 6)], "#5CCCE8", shade=2)
    if mode == "hurt": c.dot(hx, hy - 1, INK, 6, 1)
    else: eye(c, hx + 1, hy - 4, "#7A4AC0", 5, 5)
    y = hy - 17 + u; c.part([cap(hx + 14, hy - 8 + u * .5, hx + 19, y + 3, 1.2)], G, shade=0); c.part([ell(hx + 25, y, 8, 7.6)], G, shade=2); c.flat([ell(hx + 25, y, 5.8, 5.6)], "#FFFFFF" if mode == "shoot" else "#7ADCF0"); c.flat([loop((hx + 20, y + 1), (hx + 25, y + 5.4), (hx + 30, y + 1), (hx + 25, y + 2.4), n=4)], "#4AA8D8" if mode != "shoot" else "#C8F4FF"); c.dot(hx + 22, y - 3, "#FFFFFF", 3, 2)
    c.part([cap(44, 50 + s, 50, 60 + s, 4.6, 3.8), cap(50, 60 + s, 60, 59 + s, 3.8, 2.8)], W, shade=2); c.part([loop((57, 53 + s), (63, 50 + s), (69, 53 + s), (69, 61 + s), (63, 66 + s), (57, 61 + s), n=4)], G, shade=1)     # abanico-vitral
    c.flat([poly((59, 54 + s), (63, 52 + s), (63, 58 + s), (59, 60 + s))], "#5CCCE8"); c.flat([poly((63, 52 + s), (67, 54 + s), (67, 60 + s), (63, 58 + s))], "#F07AA8"); c.flat([poly((59, 60 + s), (63, 58 + s), (67, 60 + s), (63, 64 + s))], "#8CD45A")
    return c.outline().image()

def crab(mode="idle", i=0):
    c = Canvas(120, 82); s = i % 2; R, K, G = "#EC6A48", "#3C94AC", "#F0C458"; w = (3, 0, -3, 0)[i % 4]; hurt = mode == "hurt"; act = mode in ("warn", "shoot")
    for d in (-1, 1):
        for k in range(3):
            q = (w if (k + (d > 0)) % 2 else -w) * .4; x0 = 60 + d * (14 + k * 5); kx, ky = 60 + d * (28 + k * 7), 54 + k * 2 + q; c.part([cap(x0, 58, kx, ky, 3.2, 2.6)], R, shade=1); c.part(cur([(kx, ky, 2.6), (kx + d * 2, 66, 2.1), (60 + d * (26 + k * 8), 80, .6)], 5), R, shade=1)
    c.part([loop((29, 52 + s), (36, 37 + s), (50, 31 + s), (70, 31 + s), (84, 37 + s), (91, 52 + s), (82, 66 + s), (60, 71 + s), (38, 66 + s))], R, shade=7)
    for x, y, r in ((41, 42, 2.2), (47, 37, 1.6), (77, 42, 2.2), (72, 37, 1.6)): c.flat([ell(x, y + s, r, r * .8)], ramp(R)[2])
    m = c.part([loop((33, 57 + s), (46, 54 + s), (60, 57 + s), (74, 54 + s), (87, 57 + s), (80, 67 + s), (60, 72 + s), (40, 67 + s), n=5)], K, shade=4); c.flat([cap(60, 57 + s, 60, 72 + s, .7)], G, clip=m); c.part([loop((60, 58 + s), (53, 54.6 + s), (52, 60 + s), (60, 59 + s), (68, 60 + s), (67, 54.6 + s), n=3)], "#E8E0F4", shade=1); [c.dot(x, 63 + s, G, 2, 2) for x in (54, 64)]
    for x in (52, 68):
        q = (x - 60) * .3; c.part([cap(x, 34 + s, x + q, 21 + s, 2.2, 1.8)], R, shade=1); c.part([ell(x + q, 17 + s, 5.4, 5.6)], "#FFF6E4", shade=1); X = round(x + q)
        if hurt: c.dot(X - 3, 17 + s, INK, 6, 1)
        else: c.flat([ell(X + 1.4, 17.6 + s, 2.6, 3)], "#3C94AC"); c.dot(X + 1, 16 + s, INK, 2, 4); c.dot(X, 15 + s, "#FFFFFF", 2, 2); c.part([loop((X - 6, 14 + s + (2 if act else 0)), (X, 11 + s), (X + 6, 14 + s + (0 if act else 0)), (X, 13.4 + s), n=3)], R, shade=0)
    c.flat(cur([(54, 48 + s, .7), (60, (46 if mode in ("hurt", "warn") else 50) + s, .8), (66, 48 + s, .7)]), INK); c.dot(49, 46 + s, "#FFA894", 3, 2); c.dot(68, 46 + s, "#FFA894", 3, 2)
    c.part([loop((47, 32 + s), (52, 27 + s), (60, 25.6 + s), (68, 27 + s), (73, 32 + s), (60, 33.6 + s), n=4)], K, shade=2); c.part([cap(48, 32.6 + s, 72, 32.6 + s, 1.3)], "#F8F0E0", shade=0); c.part([ell(60, 28.6 + s, 2.2)], G, shade=0)     # gorra de puerto
    o = {"warn": (-6, -14), "shoot": (8, -6), "hurt": (-4, 4)}.get(mode, (0, 0))
    for d in (-1, 1):
        x, y = 60 + d * (43 + o[0]), 36 + o[1] + s; g = 6 if act else 3; X = lambda v: x + d * v
        c.part([cap(60 + d * 27, 49 + s, 60 + d * (38 + o[0] * .5), y + 14, 4.6, 4.2), cap(60 + d * (38 + o[0] * .5), y + 14, x, y + 6, 4.2, 4)], R, shade=2)
        c.part([loop((X(7), y + 7), (X(12), y - 2), (X(9), y - 13), (X(g * .6), y - 18), (X(4), y - 8), (X(0), y), n=5)], R, shade=4); c.part([loop((X(-7), y + 6), (X(-9), y - 2), (X(-7), y - 9), (X(-g * .8), y - 13), (X(-3), y - 5), (X(1), y + 1), n=5)], R, shade=3); c.part([ell(x, y + 5, 9.4, 6.4)], R, shade=3)
        if mode == "shoot": c.part([ell(X(1), y - 9, 5.2)], "#7ADCF0", shade=2); c.dot(X(1) - 2, y - 12, "#FFFFFF", 2, 2)
    return c.outline().image()

def harrow(mode="idle", i=0):
    """Almirante Harrow: morsa enorme, casaca de gala y colmillos de marfil."""
    c = Canvas(156, 136); S, K, G, M = "#B0806E", "#2E4488", "#F0BC48", "#E0B49C"; s = (0, 1, 2, 1)[i % 4]
    def face(hx, hy, shut=0, brow=0):
        c.part([loop((hx - 25, hy + 4), (hx - 22, hy - 12), (hx - 6, hy - 22), (hx + 12, hy - 20), (hx + 24, hy - 8), (hx + 24, hy + 8), (hx + 10, hy + 21), (hx - 12, hy + 21))], S, shade=7)
        c.crease(cur([(hx - 18, hy + 12, .5), (hx - 12, hy + 17, .7), (hx - 4, hy + 19, .5)]), S)
        X = round(hx + 2); Y = round(hy - 7)
        if shut: c.dot(X, Y + 3, INK, 7, 1); c.dot(X, Y + 4, ramp(S)[2], 7, 1)
        else: eye(c, X, Y, "#5AA0D8", 6, 5)
        if brow > 0: c.dot(X - 1, Y - 1, ramp(S)[2], 3, 1); c.dot(X, Y, INK, 6, 1); c.dot(X + 3, Y + 1, INK, 4, 1)
        if shut or brow < 0: c.part([loop((X - 2, Y - 2), (X + 3, Y - 6), (X + 9, Y - 3), (X + 3, Y - 3), n=4)], "#F0E4DC", shade=1)
    def snout(hx, hy):
        for x, l in ((hx + 19, 30), (hx + 7, 35)): c.part(cur([(x, hy + 13, 3.8), (x + 2, hy + 24, 3.2), (x + 1, hy + l, .8)]), "#FFF4DC", shade=2)
        c.part([loop((hx + 9, hy + 4), (hx + 18, hy + 1), (hx + 29, hy + 5), (hx + 31, hy + 13), (hx + 24, hy + 19), (hx + 14, hy + 17), n=5)], M, shade=4); c.part([loop((hx - 7, hy + 9), (hx - 2, hy + 2), (hx + 9, hy + 2), (hx + 16, hy + 8), (hx + 14, hy + 17), (hx + 4, hy + 20), (hx - 5, hy + 17), n=5)], M, shade=4)
        c.part([loop((hx + 9, hy - 1), (hx + 15, hy - 3), (hx + 21, hy), (hx + 16, hy + 4), (hx + 10, hy + 3), n=4)], "#4A3048", shade=1)
        for x, y in ((0, 9), (4, 13), (8, 8), (19, 8), (23, 12), (26, 7)): c.dot(hx + x, hy + y, "#8A5648", 2, 1)
        for y in (0, 4): c.flat([cap(hx - 3, hy + 13 + y, hx - 11, hy + 14 + y * 1.6, .5)], "#FFF4DC")
    def hat(x, y, tilt=0):
        c.part([loop((x - 24, y - 14), (x - 24, y - 27), (x - 6, y - 35), (x + 16, y - 33), (x + 27, y - 25), (x + 24, y - 13), n=5)], CLOTH, shade=5); c.part([poly((x - 23, y - 20), (x + 25, y - 19), (x + 23, y - 11), (x - 22, y - 12))], K, shade=3); c.flat([cap(x - 22, y - 19, x + 24, y - 18, .8)], G); c.part([loop((x + 2, y - 13), (x + 14, y - 15), (x + 27, y - 13), (x + 31, y - 9), (x + 16, y - 10.6), n=4)], "#26264C", shade=1); c.part([ell(x + 11, y - 22, 5)], G, shade=2); c.part([cap(x + 11, y - 25, x + 11, y - 20, .8), cap(x + 8, y - 21, x + 14, y - 21, .7)], K, shade=0, line=0)
    if mode == "fallen":
        for x in (96, 44): c.part([loop((x - 9, 134), (x - 8, 121), (x + 4, 117), (x + 18, 122), (x + 25, 134), n=5)], "#2A2E54", shade=4)
        c.part([loop((28, 112), (32, 88), (52, 76), (84, 76), (106, 88), (112, 112), (98, 130), (70, 134), (40, 130))], K, shade=9); c.part([loop((66, 82), (84, 80), (94, 100), (94, 128), (70, 130), (66, 106), n=5)], CLOTH, shade=4); [c.part([ell(76, y, 2.6)], G, shade=1) for y in (92, 106, 120)]
        c.part([ell(38, 86, 12, 7)], G, shade=3); face(74, 62 + s * .4, 1); snout(74, 62 + s * .4)
        c.part([cap(100, 92, 110, 106, 10, 8), cap(110, 106, 119, 112, 8, 7)], K, shade=4); c.part([ell(121, 113, 7)], CLOTH, shade=2); hx, hy = 124, 122; c.part([loop((108, 113), (110, 104), (124, 99), (138, 104), (140, 113), n=4)], CLOTH, shade=3); c.part([poly((108, 112), (140, 112), (139, 118), (109, 118))], K, shade=2); c.part([ell(124, 111, 3)], G, shade=1)
        return c.outline().image()
    step = (7, 0, -7, 0)[i % 4] if mode == "walk" else 0; l = {"charge": 16, "warn": -8, "slide": -10, "slam": 8}.get(mode, 0); q = {"charge": 6, "slam": 6, "slide": 3}.get(mode, 0)
    for x, d, far in ((84, step, 1), (54, -step, 0)): c.part([cap(x, 104, x + d, 120, 10, 9)], "#C8C4D8" if far else "#F0ECF4", shade=3); c.part([loop((x + d - 11, 132.4), (x + d - 10, 121), (x + d + 1, 117), (x + d + 12, 123), (x + d + 18, 132.4), n=5)], "#242848" if far else "#34386C", shade=4); c.part([cap(x + d - 8, 120, x + d + 8, 120, 1.5)], G, shade=0)
    c.part([loop((42, 84), (30, 98), (16, 116), (30, 118), (46, 112), (56, 100), n=5)], K, shade=4); c.flat(cur([(18, 115, .9), (30, 116, .9), (46, 110, .9)]), G)
    m = c.part([loop((30 + l * .4, 86 + q), (34 + l * .4, 62 + q), (50 + l * .5, 48 + q), (82 + l * .5, 47 + q), (102 + l * .5, 60 + q), (108 + l * .4, 84 + q), (100 + l * .3, 108 + q * .6), (70 + l * .3, 118), (40 + l * .3, 110 + q * .4))], K, shade=11)
    v = c.part([loop((76 + l * .5, 52 + q), (92 + l * .5, 54 + q), (102 + l * .4, 76 + q), (99 + l * .3, 106), (86 + l * .3, 117), (77 + l * .3, 112), (75 + l * .4, 82 + q), n=5)], CLOTH, shade=4); c.crease(cur([(90 + l * .5, 58 + q, .5), (94 + l * .4, 84 + q, .6), (90 + l * .3, 114, .5)]), CLOTH, clip=v); [c.part([ell(83 + l * .4, y + q, 2.4)], G, shade=1) for y in (72, 85, 98)]
    c.flat(cur([(75 + l * .5, 52 + q, .8), (74 + l * .4, 82 + q, .9), (76 + l * .3, 112, .8)]), G, clip=m)
    for k in range(6):
        x, y = 44 + k % 3 * 10 + l * .4, 68 + k // 3 * 14 + q; c.dot(x - 2, y - 4, ("#E0483C", "#5AA0E8", "#6CC06A")[k % 3], 5, 5); c.dot(x, y - 4, "#FFFFFF", 1, 5); c.part([ell(x + .5, y + 4, 3.2)], G, shade=1)
    c.part([*cur([(33 + l * .4, 101 + q * .6, 2.2), (66 + l * .4, 106 + q * .6, 2.4), (104 + l * .4, 100 + q * .6, 2.2)])], "#F0ECF4", shade=1); c.part([ell(86 + l * .4, 104 + q * .6, 4)], G, shade=2)
    c.part([ell(98 + l * .7, 58 + q, 10, 6)], G, shade=2); c.part([loop((25 + l * .4, 60 + q), (30 + l * .4, 51 + q), (42 + l * .4, 49 + q), (52 + l * .4, 56 + q), (46 + l * .4, 62 + q), n=5)], G, shade=3); [c.part([cap(28 + k * 5 + l * .4, 61 + q, 28 + k * 5 + l * .4, 67 + q, 1.2)], G, shade=0, light=1) for k in range(4)]
    hx, hy = 82 + l, 38 + s * .6 + q * 1.4; face(hx, hy, 0, 2 if mode in ("warn", "slam", "charge", "point") else -1 if mode == "salute" else 0); hat(hx, hy)
    h = {"idle": (118, 92), "walk": (118, 92), "point": (134, 48), "warn": (36, 26), "slam": (134, 116), "charge": (126, 88), "slide": (28, 66), "wheel": (126, 76), "salute": (108, 26)}[mode]; sh = (94 + l * .6, 66 + q); e = ((sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2 + (8 if mode != "salute" else 12))
    if mode in ("idle", "walk", "point", "warn", "slam", "charge"):
        T = {"idle": (h[0] + 6, 129), "walk": (h[0] + 6, 129), "point": (150, 41), "warn": (10, 8), "slam": (152, 129), "charge": (150, 82)}[mode]; c.part([cap(h[0] + 1, h[1] - 4, *T, 2.2, 1.8)], "#8A4A34", shade=1); c.part([ell(*T, 3.4)], HOT if mode in ("point", "warn") else G, shade=1)
        if mode in ("idle", "walk"): c.part([ell(h[0] + 1, h[1] - 8, 3.6)], G, shade=1)
    c.part([cap(*sh, *e, 12, 10.6), cap(*e, *h, 10.6, 8)], K, shade=4); L = hypot(h[0] - e[0], h[1] - e[1]) or 1; u, w = (h[0] - e[0]) / L, (h[1] - e[1]) / L; c.part([cap(h[0] - u * 3 - w * 6.4, h[1] - w * 3 + u * 6.4, h[0] - u * 3 + w * 6.4, h[1] - w * 3 - u * 6.4, 2)], G, shade=1); c.part([ell(h[0] + u * 3, h[1] + w * 3, 7.6)], CLOTH, shade=3)
    snout(hx, hy)
    return c.outline().image()
