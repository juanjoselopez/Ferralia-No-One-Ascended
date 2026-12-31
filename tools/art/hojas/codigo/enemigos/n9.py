"""Rediseño: Aurelia. Servicio de la casa, guardianes, el Senescal y MERIDIAN."""
from lindo import *
from n5 import legs, boots, bolt, spark
MODS = ['aurelia']
GOLD, CREAM, WINE, STEEL = "#ECB848", "#FFF6E0", "#A83A54", "#94A2C8"
LIT, HOT, LEAF, SILVER, COPPER, BLACK, DARKG = "#FFF0B4", "#FFFFFF", "#5CB05C", "#DCE6F4", "#DC8048", "#3A3258", "#357A58"

def footman(mode="walk", i=0):
    c = Canvas(84, 64); x, s = 40, (5, 0, -5, 0)[i % 4] if mode == "walk" else 0; b, l = i % 2 if mode == "walk" else 0, {"warn": -4, "swing": 7}.get(mode, 0)
    c.part([poly((x - 6 + l * .5, 40 + b), (x - 14 - s * .4, 56 + b), (x - 6, 53 + b), (x + 1, 46 + b))], "#7A2A48", shade=2)
    for dx, d, q in ((4, s, "#CFC4DC"), (-4, -s, "#FFF6E8")):
        X = x + dx + d * .7; c.part([cap(x + dx + l * .3, 42 + b, X, 57, 2.6, 2)], q, shade=1); c.part([loop((X - 4, 62.6), (X - 3.4, 57.6), (X + 2, 57), (X + 8, 62.6), n=4)], BLACK, shade=1); c.dot(X, 59, GOLD, 3, 2)
    m = c.part([loop((x - 8 + l * .4, 45 + b), (x - 8 + l * .7, 34 + b), (x - 9 + l, 25 + b), (x + l, 21 + b), (x + 9 + l, 25 + b), (x + 8 + l * .7, 35 + b), (x + 8 + l * .4, 44 + b), (x + l * .4, 46 + b), n=5)], WINE, shade=4)
    c.flat([poly((x + 2 + l, 21 + b), (x + 10 + l, 23 + b), (x + 9 + l * .7, 37 + b), (x + 5 + l * .7, 38 + b))], CREAM, clip=m); c.flat(cur([(x + 1 + l, 22 + b, .6), (x + 4 + l * .8, 33 + b, .6), (x + 5 + l * .5, 45 + b, .5)]), GOLD, clip=m); [c.dot(x + 7 + l * (1 - k * .15), 28 + k * 4 + b, GOLD, 1, 2) for k in range(3)]; c.part([ell(x - 7 + l, 25 + b, 3.8, 2.6)], GOLD, shade=1)
    hx, hy = x + 1 + l, 13 + b; c.part([loop((hx + 1, hy + 11), (hx - 4, hy + 8.6), (hx - 4, hy + 13), (hx + 1, hy + 11.6), (hx + 6, hy + 13), (hx + 6, hy + 8.6), n=3)], CREAM, shade=1)
    c.part([loop((hx - 11, hy + 7), (hx - 8.4, hy + 1), (hx - 6, hy - 5), (hx, hy - 8.6), (hx + 6, hy - 5), (hx + 8.4, hy + 1), (hx + 11, hy + 7), (hx, hy + 8.4), n=5)], GOLD, shade=4); c.part(cur([(hx - 11, hy + 6.4, 1.4), (hx, hy + 8, 1.6), (hx + 11, hy + 6.4, 1.4)]), "#FFD878", shade=1); c.part([ell(hx, hy - 9.6, 2.6)], WINE, shade=1)
    c.dot(hx + 2, hy - 1, INK, 2, 3); c.dot(hx + 6, hy - 1, INK, 2, 3); c.dot(hx + 2, hy - 1, "#FFFFFF"); c.dot(hx + 6, hy - 1, "#FFFFFF"); c.flat(cur([(hx + 1, hy + 3.4, .6), (hx + 4, hy + 4.4, .7), (hx + 8, hy + 3.4, .6)], 4) if mode == "walk" else [cap(hx + 1, hy - 3, hx + 4, hy - 2, .6), cap(hx + 9, hy - 3, hx + 6, hy - 2, .6), cap(hx + 3, hy + 4, hx + 7, hy + 4, .5)], "#7A4A24")
    tx, ty = {"walk": (x + 20, 30 + b), "warn": (x - 17, 16), "swing": (x + 31, 31)}[mode]; e = ((x + 5 + l + tx) / 2, (28 + b + ty) / 2 + 4)
    if mode == "swing": c.part([loop((tx - 13, ty - 3), (tx, ty - 5), (tx + 11, ty - 1), (tx + 10, ty + 3), (tx - 2, ty + 2), (tx - 12, ty + 1), n=4)], SILVER, shade=2)
    else: c.part([ell(tx + 1, ty, 6, 14)], SILVER, shade=3); k = c.part([ell(tx + 2, ty, 3.6, 10.6)], "#C4D4F0", shade=0); c.flat([cap(tx, ty - 6, tx + 4, ty - 1, .8), cap(tx, ty - 2, tx + 3, ty + 3, .5)], HOT, clip=k)
    c.part([cap(x + 4 + l, 27 + b, *e, 3, 2.5), cap(*e, tx - 2, ty + 4, 2.5, 2)], WINE, shade=1); c.part([ell(tx - 2, ty + 4, 2.8)], CREAM, shade=1)
    return c.outline().image()

def duster(mode="walk", i=0):
    c = Canvas(56, 48); x, y = 28, 24 + (0, 1, 2)[i % 3]; w = {"walk": 0, "warn": 4, "sweep": 8}[mode]; V = ("#8A74D4", "#AC94F0", "#D0BCFF"); angry = mode != "walk"
    c.part([cap(x - 2, y - 4, x - 8 - w * .3, y - 17, 1.9)], "#A06A44", shade=1); c.part([ell(x - 9 - w * .3, y - 20, 3.4, 3)], GOLD, shade=1); c.part([cap(x - 4, y - 8, x - 1, y - 9, 1.6)], GOLD, shade=0)
    for k in range(9):
        a = -.35 + k * .48 + sin(i * 1.7 + k) * .1; r = 13 + w * .5 + (k % 2) * 2.6; P = lambda q, z: (x + cos(a + q) * z, y + sin(a + q) * z * .8 + 3); c.part(cur([(*P(0, 4), 4), (*P(.05, r * .7), 3.8), (*P(.22, r), .6)], 5), V[k % 3], shade=2)
    c.part([loop((x - 9, y + 1), (x - 6, y - 7), (x + 2, y - 9), (x + 10, y - 6), (x + 12, y + 1), (x + 6, y + 7), (x - 5, y + 7), n=5)], V[1], shade=4)
    for X, W in ((x + 1, 5), (x + 8, 4)): c.dot(X - 1, y - 5, INK, W + 2, 7); c.dot(X, y - 4, "#FFFFFF", W, 5); c.dot(X + W - 2, y - 3, "#E0385A" if angry else INK, 2, 4); 
    if angry: c.flat([poly((x - 1, y - 6), (x + 7, y - 6), (x + 7, y - 2)), poly((x + 13, y - 6), (x + 7, y - 6), (x + 7, y - 2))], ramp(V[1])[3])
    c.part([poly((x + 5, y + 1), (x + 11, y + 1), (x + 8, y + 5))], GOLD, shade=0, light=1)
    if mode == "sweep": c.flat([cap(4, y - 6 + i * 3, 12, y - 5 + i * 3, .8), cap(2, y + 6 - i * 2, 10, y + 6 - i * 2, .8)], "#F0E8FF")
    return c.outline().image()

def swan(mode="walk", i=0):
    c = Canvas(76, 54); x, b = 34, (0, 1, 1, 0)[i % 4]; W = "#EEF2FA"
    for k in range(3): c.part([ell(x - 14 + k * 12, 48, 4.4)], COPPER, shade=2); c.dot(x - 15 + k * 12 + (i % 2), 47 + (i // 2) % 2, INK, 2, 2)
    c.part([poly((x - 18, 36 + b), (x - 33, 27 + b), (x - 26, 25 + b), (x - 30, 18 + b), (x - 10, 28 + b))], W, shade=2)
    n = {"walk": ((x + 8, 36), (x + 18, 27), (x + 12, 17), (x + 17, 8)), "warn": ((x + 7, 36), (x + 13, 26), (x + 5, 18), (x + 9, 10)), "spit": ((x + 8, 36), (x + 17, 30), (x + 19, 22), (x + 23, 17))}[mode]
    c.part(cur([(px, py + b, r) for (px, py), r in zip(n, (6, 4.4, 3.4, 3.2))]), W, shade=3)
    c.part([loop((x - 23, 35 + b), (x - 14, 29 + b), (x + 4, 29 + b), (x + 15, 34 + b), (x + 14, 42 + b), (x + 2, 47 + b), (x - 14, 46 + b))], W, shade=6); c.part(cur([(x - 18, 45 + b, 1.2), (x - 2, 47.4 + b, 1.5), (x + 11, 44 + b, 1.2)]), GOLD, shade=0, light=1)
    m = c.part([loop((x + 6, 30 + b), (x + 5, 38 + b), (x - 6, 42 + b), (x - 14, 42 + b), (x - 12, 39 + b), (x - 21, 38 + b), (x - 18, 35 + b), (x - 26, 31 + b), (x - 12, 24 + b), (x - 2, 23 + b), n=5)], "#D4E0F4", shade=4); c.crease([*cur([(x - 15, 36 + b, .5), (x - 6, 34 + b, .6), (x + 1, 30 + b, .5)]), *cur([(x - 9, 40 + b, .5), (x - 3, 38 + b, .6), (x + 3, 34 + b, .5)])], "#D4E0F4", clip=m)
    hx, hy = n[-1][0], n[-1][1] + b
    c.part([loop((hx - 5, hy + 1), (hx - 3, hy - 4.4), (hx + 3, hy - 5), (hx + 7, hy - 1), (hx + 5, hy + 4), (hx - 1, hy + 5), n=5)], W, shade=2); c.part([poly((hx + 5, hy - 2.6), (hx + 14, hy + 1.4), (hx + 5, hy + 3.6))], "#F08A40", shade=1); c.dot(hx + 5, hy - 2, INK, 1, 4); c.dot(hx + 1, hy - 2, INK, 3, 3); c.dot(hx + 1, hy - 2, "#FFFFFF")
    if mode != "walk": c.dot(hx, hy - 3, INK, 4, 1)
    c.part([poly((hx - 4, hy - 3), (hx - 5, hy - 9), (hx - 1.6, hy - 6), (hx, hy - 10), (hx + 2, hy - 6), (hx + 5, hy - 8.6), (hx + 4, hy - 3.6))], GOLD, shade=1)
    if mode == "spit": c.part([ell(hx + 16, hy + 1, 3.6 + i, 3)], "#A8E8FF", shade=1); c.dot(hx + 14, hy - 1, "#FFFFFF", 2, 1)
    return c.outline().image()

def sitter(mode="still", i=0):
    c = Canvas(72, 64); still = mode == "still"; x, y = 34, 0 if still else (0, 1, 0, -1)[i % 4]; V, G = "#5A4A7C", GOLD
    if not still:
        for dy, k in ((26, 0), (38, 1)):
            r = sin(i * pi / 2 + k * 2) * 3; h = (x + 29, dy + 1 + y + r); c.part([cap(x + 10, dy + y, x + 20, dy - 3 + y + r, 3.2, 2.7), cap(x + 20, dy - 3 + y + r, *h, 2.7, 2.3)], V, shade=1); c.part([cap(h[0] - 1, h[1] - 2, h[0] - 1, h[1] + 2, 1.7)], CREAM, shade=0)
            for d in (-3, 0, 3): c.part([cap(h[0] + 1, h[1] + d * .5, h[0] + 5.4, h[1] + d, 1.4, .8)], "#E8D2B4", shade=0, light=1)
        s = (4, 0, -4, 0)[i % 4]
        for dx, d in ((-7, s), (6, -s)): c.part([cap(x + dx, 53, x + dx + d, 59, 2.2)], G, shade=1); c.part([ell(x + dx + d + 1, 61, 3.6, 1.8)], G, shade=1)
    else: [c.part([cap(x + d * 7, 52, x + d * 10, 61.6, 2.4, 1.8)], "#A06A44", shade=1) for d in (-1, 1)]
    c.part([loop((x - 18, 7 + y), (x, 4 + y), (x + 18, 7 + y), (x + 19, 30 + y), (x + 18, 53 + y), (x, 56 + y), (x - 18, 53 + y), (x - 19, 30 + y), n=5)], G, shade=4)
    for px, py in ((x - 17, 7), (x + 17, 7), (x - 17, 53), (x + 17, 53)): c.part([ell(px, py + y, 4.4)], G, shade=2); c.dot(px - 1, py - 1 + y, WINE, 2, 2)
    c.part([loop((x - 6, 6 + y), (x, 1.6 + y), (x + 6, 6 + y), n=5)], G, shade=2); c.part([ell(x, 5 + y, 1.8)], WINE, shade=0)
    q = c.part([poly((x - 13, 10 + y), (x + 13, 10 + y), (x + 13, 50 + y), (x - 13, 50 + y))], "#2E5A64", shade=0); c.on("#2E5A64", 4, q, ell(x + 1, 25 + y, 11, 13)); c.on("#2E5A64", 2, q, poly((x - 13, 10 + y), (x + 13, 10 + y), (x + 13, 12 + y), (x - 13, 12 + y)))
    c.part([loop((x - 12.6, 50 + y), (x - 10, 39 + y), (x + 1, 35 + y), (x + 10, 39 + y), (x + 12.6, 50 + y), n=5)], V, shade=3); c.part([loop((x - 4, 36 + y), (x + 5, 36 + y), (x + 4, 43 + y), (x + 1, 46 + y), (x - 3, 43 + y), n=4)], CREAM, shade=2); c.dot(x, 38 + y, WINE, 2, 2)
    F, W_ = "#E8D2B4", "#F6F0FA"; hy = 23 + y     # una spaniel vieja: las orejas rizadas hacen de peluca
    c.part([loop((x - 6.4, hy), (x - 4, hy - 7), (x + 2, hy - 7.6), (x + 6, hy - 3), (x + 10.6, hy + 2), (x + 11, hy + 5.4), (x + 6, hy + 8.4), (x, hy + 9), (x - 5, hy + 6), n=5)], F, shade=3); c.part([ell(x + 10.4, hy + 2.6, 1.8, 1.4)], "#3A2430", shade=0)
    c.part([loop((x - 6, hy - 3), (x - 4, hy - 9), (x + 2, hy - 9.4), (x + 6, hy - 5), (x + 1, hy - 5), (x - 3, hy - 1), n=4)], W_, shade=2)
    c.part([loop((x - 3, hy - 4), (x - 8, hy - 4), (x - 11, hy + 4), (x - 10.6, hy + 13), (x - 6, hy + 15), (x - 3, hy + 9), (x - 2, hy + 2), n=5)], W_, shade=3)
    for k in range(3): c.crease(cur([(x - 9.4, hy + 3 + k * 4, .4), (x - 7, hy + 4.6 + k * 4, .5), (x - 4, hy + 3 + k * 4, .4)]), W_)
    if still:
        c.dot(x + 2, hy - 2, "#FFFFFF", 3, 2); c.dot(x + 4, hy - 2, INK, 1, 2); c.dot(x + 1, hy - 3, "#8A6A5A", 4, 1); c.flat(cur([(x + 4, hy + 5.4, .5), (x + 7, hy + 6, .5), (x + 10, hy + 4.8, .4)], 4), "#7A4A44")
    else:
        c.dot(x + 1, hy - 3, "#FFFFFF", 4, 4); c.dot(x + 3, hy - 2, "#E0385A", 2, 2); c.flat([poly((x + 3, hy + 4), (x + 11, hy + 4.6), (x + 8, hy + 8.6), (x + 3, hy + 8))], INK); [c.dot(x + q, hy + 4, "#FFFFFF", 1, 2) for q in (5, 8)]
    return c.outline().image()

def cooker(mode="walk", i=0):
    c = Canvas(52, 44); x = 26; hot = mode != "walk"; s = (4, 0, -4, 0)[i % 4] if mode != "warn" else 0; y = i % 2 if mode != "warn" else 0; R = "#EC5444" if hot else "#A8B8DC"; L = {"walk": 0, "warn": -2 - i, "run": -3}[mode]
    for dx, d in ((6, s), (-6, -s)): X = x + dx + d * .6; c.part([cap(x + dx, 33, X, 37, 2.2)], BLACK, shade=0); c.part([loop((X - 3, 41), (X - 2, 37.6), (X + 2, 37.6), (X + 6, 41), n=4)], BLACK, shade=1)
    if hot: c.flat([poly((x - 11, 17 + y + L), (x + 11, 17 + y + L), (x + 11, 20 + y), (x - 11, 20 + y))], "#FFD45C")
    for d in (-1, 1): c.part([loop((x + d * 12, 19 + y), (x + d * 19, 18 + y), (x + d * 20.6, 22 + y), (x + d * 19, 26 + y), (x + d * 12, 25 + y), n=4)], BLACK, shade=1)
    m = c.part([loop((x - 15, 20 + y), (x, 18.6 + y), (x + 15, 20 + y), (x + 15.4, 30 + y), (x + 10, 36.6 + y), (x - 10, 36.6 + y), (x - 15.4, 30 + y), n=5)], R, shade=5); c.on(GOLD, 3, m, poly((x - 17, 32 + y), (x + 17, 32 + y), (x + 17, 33.6 + y), (x - 17, 33.6 + y)))
    c.part([loop((x - 16.6, 19 + y + L), (x - 12, 13 + y + L), (x, 10 + y + L), (x + 12, 13 + y + L), (x + 16.6, 19 + y + L), (x, 21 + y + L), n=5)], R, shade=3); c.part([cap(x, 10 + y + L, x, 8 + y + L, 2.4)], BLACK, shade=0); c.part([ell(x, 6.4 + y + L, 3.8, 2.6)], GOLD, shade=1)
    for X in (x - 1, x + 7): c.dot(X - 1, 22 + y, INK, 7, 6); c.dot(X, 23 + y, "#FFF2C0" if not hot else "#FFFFFF", 5, 4); c.dot(X + 3, 23 + y, INK, 2, 3)
    if hot: c.flat([poly((x - 2, 21 + y), (x + 6, 21 + y), (x + 6, 25.6 + y)), poly((x + 14, 21 + y), (x + 6, 21 + y), (x + 6, 25.6 + y))], ramp(R)[3])
    c.flat(cur([(x + 2, 30.4 + y, .6), (x + 6, 31.4 + y if not hot else 29.4 + y, .7), (x + 10, 30.4 + y, .6)], 4), INK)
    if hot:
        for k in range(3): a = -pi / 2 + (k - 1) * .8; c.part([ell(x + cos(a) * (10 + i % 2 * 2), max(4, 7 + sin(a) * 6 + L), 3 - k % 2, 2.4)], "#FFFFFF", shade=1)
    return c.outline().image()

def gilded(mode="walk", i=0):
    c = Canvas(100, 78); x, s = 46, (5, 0, -5, 0)[i % 4] if mode == "walk" else 0; b, l = i % 2 if mode == "walk" else 0, {"warn": -5, "swing": 8}.get(mode, 0); D = "#B8803C"
    c.part([loop((x - 12 + l, 26 + b), (x - 4 + l, 28 + b), (x - 8, 50 + b), (x - 14 - s * .5, 66 + b), (x - 25 - s * .5, 62 + b), (x - 18 + l * .4, 44 + b), n=5)], WINE, shade=4)
    for dx, d, q in ((8, s, D), (-7, -s, GOLD)):
        X = x + dx + d * .7; c.part([cap(x + dx + l * .3, 48 + b, x + dx + d * .4, 58, 5, 4.4), cap(x + dx + d * .4, 58, X, 68, 4.2, 3.8)], q, shade=2); c.part([ell(x + dx + d * .4 + 1, 58, 4.6, 4)], q, shade=1); c.part([loop((X - 6, 74.6), (X - 5, 68), (X + 2, 66), (X + 11, 74.6), n=4)], q, shade=2)
    c.part([loop((x - 14 + l * .4, 44 + b), (x + l * .4, 42 + b), (x + 14 + l * .4, 44 + b), (x + 15, 54 + b), (x + 7, 57 + b), (x, 53 + b), (x - 8, 57 + b), (x - 16, 53 + b), n=4)], GOLD, shade=3)
    m = c.part([loop((x - 15 + l, 30 + b), (x - 8 + l, 23 + b), (x + 8 + l, 23 + b), (x + 15 + l, 30 + b), (x + 12 + l * .6, 43 + b), (x + l * .5, 48 + b), (x - 12 + l * .6, 43 + b))], GOLD, shade=5); c.crease(cur([(x - 10 + l * .6, 41 + b, .5), (x + l * .5, 45 + b, .6), (x + 10 + l * .6, 41 + b, .5)]), GOLD, clip=m); c.part([cap(x - 11 + l * .5, 46 + b, x + 11 + l * .5, 46 + b, 1.6)], WINE, shade=0)
    lens(c, x + 3 + l * .8, 33 + b, 6.4, "#5AE0F0", rim="#7A2A48")
    c.part([loop((x - 24 + l, 32 + b), (x - 21 + l, 23 + b), (x - 13 + l, 21 + b), (x - 7 + l, 27 + b), (x - 9 + l, 33 + b), (x - 17 + l, 35 + b), n=5)], GOLD, shade=3); c.part(cur([(x - 23 + l, 32 + b, 1.1), (x - 16 + l, 34.4 + b, 1.3), (x - 9 + l, 32 + b, 1.1)]), "#FFE08C", shade=0)
    hx, hy = x + 1 + l * 1.1, 13 + b
    c.part(cur([(hx - 2, hy - 9, 3), (hx - 9, hy - 11, 3.4), (hx - 16, hy - 6, 3), (hx - 19, hy + 3, .8)]), WINE, shade=2)
    c.part([loop((hx - 9, hy + 2), (hx - 8, hy - 6), (hx, hy - 10.6), (hx + 8, hy - 6), (hx + 11, hy + 1), (hx + 7, hy + 10), (hx - 5, hy + 10), n=6)], GOLD, shade=4); c.flat([loop((hx, hy - 4), (hx + 11, hy - 3), (hx + 11, hy + 1.6), (hx + 2, hy + 2), n=3)], INK); c.dot(hx + 4, hy - 2, "#5AE0F0", 5, 3); c.dot(hx + 6, hy - 2, "#FFFFFF", 2, 2); [c.dot(hx + 3 + k * 2, hy + 5, ramp(GOLD)[1], 1, 3) for k in range(3)]; c.part([cap(hx - 6, hy - 5.6, hx + 8, hy - 5, 1)], "#FFE08C", shade=0)
    h = {"walk": (x + 21, 38 + b), "warn": (x - 14, 16), "swing": (x + 30, 44)}[mode]; ax, ay, bx, by = {"walk": (x + 22, 9 + b, x + 21, 72), "warn": (x - 33, 13, x + 12, 32), "swing": (x + 48, 62, x + 6, 28)}[mode]
    c.part([cap(ax, ay, bx, by, 1.6)], "#A05A44", shade=1); r = hypot(ax - bx, ay - by); u, v = (ax - bx) / r, (ay - by) / r; P = lambda f, w: (ax + u * f - v * w, ay + v * f + u * w); g = 1
    c.part([poly(P(7, 0), P(-2, 1.8 * g), P(-2, -1.8 * g))], SILVER, shade=1); q = c.part([poly(P(-3, 1 * g), P(-1, 4 * g), P(2.6, 8 * g), P(-1.4, 11.6 * g), P(-6, 12.8 * g), P(-10.6, 11.6 * g), P(-14.6, 8 * g), P(-11, 4 * g), P(-9, 1 * g))], SILVER, shade=1); c.on(SILVER, 5, q, *cur([(*P(2, 8.4 * g), .7), (*P(-6, 12.4 * g), .9), (*P(-14, 8.4 * g), .7)])); c.part([poly(P(-4, 0), P(-6, -7 * g), P(-8, 0))], SILVER, shade=1); c.part([cap(*P(-12, 0), *P(-14, 0), 2.2)], WINE, shade=0)
    e = ((x + 12 + l + h[0]) / 2 + 1, (30 + b + h[1]) / 2 + 3); c.part([cap(x + 12 + l, 30 + b, *e, 4.6, 4), cap(*e, *h, 4, 3.4)], GOLD, shade=2); c.part([ell(x + 13 + l, 28 + b, 6, 5.4)], GOLD, shade=2); c.part([ell(*h, 3.8)], D, shade=1)
    return c.outline().image()
# ------------------------------------------------------------- guardianes
def bush(c, pts, col, seed=0, lit=1):
    """Masa de hojas recortada: borde festoneado y racimos de luz."""
    n = len(pts); cx = sum(p[0] for p in pts) / n; cy = sum(p[1] for p in pts) / n; m0 = [loop(*pts, n=6)]; q = m0[0]
    m = c.part([loop(*pts, n=6)] + [ell(p[0] + (cx - p[0]) * .06, p[1] + (cy - p[1]) * .06, 3.4) for p in pts], col, shade=7); hi = max(p[1] for p in pts); lo = min(p[1] for p in pts); wi = max(p[0] for p in pts) - min(p[0] for p in pts)
    for k in range(int(wi * (hi - lo) / 34)):
        a = k * 2.399 + seed; r = ((k + .5) / max(1, int(wi * (hi - lo) / 34))) ** .5; X, Y = cx + cos(a) * wi * .47 * r, cy + sin(a) * (hi - lo) * .47 * r; t = (Y - lo) / (hi - lo); i = 5 if t < .22 else 4 if t < .5 else 2 if t < .8 else 1
        c.on(col, i, m, cap(X - 1.4, Y + .5, X, Y - .5, .8), cap(X, Y - .5, X + 1.6, Y + .5, .8))
    return m

def hedge(mode="idle", i=0):
    c = Canvas(156, 90); x, b = 74, (0, 1, 2, 1)[i % 4] if mode == "idle" else 0; y = 48 + b + {"crouch": 9, "leap": -4}.get(mode, 0); L, D, M = LEAF, "#3A8458", "#8CCC58"; ro = mode in ("roar", "leap")
    c.part(cur([(x - 34, y - 2, 3.6), (x - 50, y - 6, 3), (x - 58, y - 18 - i % 2 * 2, 2.8), (x - 60, y - 28, 2.6)]), D, shade=2); T = (x - 61, y - 34 + b * .2); bush(c, [(T[0] + cos(a * 1.05) * 8, T[1] + sin(a * 1.05) * 8.4) for a in range(6)], M, 1)
    G = {"idle": ((-30, 0), (-17, 2), (18, 0), (31, -2)), "crouch": ((-34, 0), (-18, 3), (22, 0), (36, 0)), "leap": ((-44, -8), (-32, -4), (34, -14), (46, -20)), "roar": ((-30, 0), (-17, 0), (19, 0), (33, 0))}[mode]
    def leg(k):
        dx, dy = G[k]; t = x + (-28, -16, 18, 28)[k]; q = D if k % 2 == 0 else L; c.part(cur([(t, y + 6, 9.4), ((t + x + dx) / 2 + (2 if k > 1 else -2), (y + 80 + dy) / 2, 7.4), (x + dx, 79 + dy, 6)]), q, shade=4); c.part([loop((x + dx - 6, 86.4 + dy), (x + dx - 5, 80 + dy), (x + dx + 5, 78 + dy), (x + dx + 13, 82 + dy), (x + dx + 13, 86.4 + dy), n=4)], q, shade=2); [c.dot(x + dx + 5 + z * 3, 84 + dy, "#FFF2C8", 2, 2) for z in range(3)]
    leg(0); leg(2)
    bush(c, [(x - 44, y + 1), (x - 38, y - 12), (x - 22, y - 18), (x - 4, y - 19), (x + 14, y - 18), (x + 28, y - 10), (x + 30, y + 6), (x + 18, y + 17), (x, y + 18), (x - 18, y + 16), (x - 36, y + 14)], L, 2)
    leg(1); leg(3)
    for a, z in ((x - 14, x - 25), (x - 18, x - 12)): c.part([cap(a, y - 13, z, y - 29, 1.7)], "#E0503C", shade=1)
    for z in (x - 26.4, x - 10.6): c.part([ell(z, y - 33, 4, 5)], "#E0503C", shade=1); c.flat([ell(z, y - 33, 1.8, 2.8)], INK)
    hx, hy = x + {"idle": 38, "crouch": 40, "leap": 44, "roar": 36}[mode], y + {"idle": -12, "crouch": -4, "leap": -13, "roar": -13}[mode]; R = 26 + (3 if mode == "roar" else 0) + i % 2
    for w, r, q in ((0, R, D), (.24, R * .8, L)):
        for k in range(13):
            a = k * 2 * pi / 13 + .2 + w; P = lambda t, z: (hx + 1 + cos(a + t) * z, hy + sin(a + t) * z); c.part([loop(P(-.36, r * .5), P(-.2, r * .82), P(.12, r * 1.06), P(.2, r * .8), P(.36, r * .5), n=5)], q, shade=2)
    c.part([ell(hx - 9, hy - 13, 5)], M, shade=2); c.part([ell(hx - 8.6, hy - 12.6, 2.6)], D, shade=0)
    c.part([loop((hx - 13, hy + 1), (hx - 10, hy - 11), (hx + 2, hy - 15), (hx + 13, hy - 9), (hx + 17, hy), (hx + 12, hy + 12), (hx, hy + 15), (hx - 10, hy + 11))], M, shade=5)
    if ro: c.flat([loop((hx + 2, hy + 7), (hx + 12, hy + 6), (hx + 22, hy + 7), (hx + 19, hy + 17 + i), (hx + 8, hy + 18 + i), n=4)], "#6A1E3C"); c.flat([ell(hx + 12, hy + 15 + i, 4, 2.2)], "#F07A8C"); [c.flat([poly((hx + t - 2, hy + 8), (hx + t + 2, hy + 8), (hx + t, hy + 13.6))], "#FFF2C8") for t in (6, 18)]
    c.part([loop((hx + 1, hy + 5), (hx + 8, hy), (hx + 19, hy), (hx + 25, hy + 5), (hx + 20, hy + 10), (hx + 7, hy + 10), n=5)], "#B8E07C", shade=3); c.part([loop((hx + 14, hy), (hx + 19, hy - 3), (hx + 25, hy - 1), (hx + 22, hy + 4), (hx + 17, hy + 4), n=4)], "#7A4A3A", shade=1); c.crease([cap(hx + 20, hy + 5, hx + 20, hy + 9, .4)], "#B8E07C")
    if mode == "idle" and i == 3: c.dot(hx + 5, hy - 4, INK, 7, 1)
    else: eye(c, hx + 5, hy - 7, "#F0A030", 6, 5)
    c.part([poly((hx + 2, hy - 10), (hx + 5, hy - 12), (hx + 14, hy - 7), (hx + 12, hy - 5.6))], D, shade=0)
    for a, z in ((-18, -8), (4, 8), (20, 2)): c.part([ell(x + a - 6, y + z, 2.6)], "#F48AB4", shade=1); c.dot(x + a - 7, y + z - 1, "#FFE48A", 2, 2)     # flores
    return c.outline().image()

def index(mode="shut", i=0):
    c = Canvas(116, 104); x, W = 58, "#B0683C"; op = mode == "open"
    c.part([loop((x - 47, 102.4), (x - 46, 94), (x + 46, 94), (x + 47, 102.4), n=3)], "#7A4634", shade=2)
    m = c.part([poly((x - 42, 15), (x + 42, 15), (x + 42, 96), (x - 42, 96))], W, shade=6)
    for d in (-1, 1): c.part([poly((x + d * 42, 18), (x + d * 36.6, 18), (x + d * 36.6, 95), (x + d * 42, 95))], "#94533A", shade=2); [c.part([ell(x + d * 39.4, yy, 2.4)], GOLD, shade=1) for yy in (22, 91)]
    c.part([loop((x - 48, 17), (x - 38, 11), (x - 24, 9), (x - 14, 4), (x, 1.6), (x + 14, 4), (x + 24, 9), (x + 38, 11), (x + 48, 17), (x, 19), n=5)], "#94533A", shade=4); c.part(cur([(x - 46, 16.6, 1.3), (x, 18.6, 1.4), (x + 46, 16.6, 1.3)]), GOLD, shade=0, light=1); c.part([loop((x - 8, 10), (x, 4), (x + 8, 10), (x, 14), n=5)], GOLD, shade=2); c.dot(x - 1, 8, WINE, 3, 4)
    for r in range(5):
        for k in range(4):
            px, py = x - 35.4 + k * 18, 49 + r * 9.2; o = 3 if op and (r * 3 + k + i) % 3 == 0 else 0
            if o: c.part([poly((px + 1.6, py - 2), (px + 14.6, py - 2), (px + 14.6, py + 3), (px + 1.6, py + 3))], CREAM, shade=0); c.dot(px + 4, py - 3, ("#E0503C", "#5AA0E8", "#5CB878")[(r + k) % 3], 4, 2)
            c.part([poly((px, py + o), (px + 16, py + o), (px + 16, py + 7.6 + o), (px, py + 7.6 + o))], "#D08A54" if o else "#C47A48", shade=1); c.dot(px + 5, py + 2 + o, CREAM, 6, 2); c.dot(px + 6, py + 5 + o, GOLD, 4, 2)
    for d in (-1, 1):
        X = x + d * 19; c.part([ell(X, 29, 12.4, 10.6)], GOLD, shade=2); h = 7.6 if op else (6.4 if i == 0 else 5.4); c.part([ell(X, 29, 9.6, 8.2)], "#7A4634", shade=0, light=0); c.flat([ell(X, 29.4, 9, h)], "#FFF2C8" if not op else "#FFFFFF"); q = 0 if not op else (-3, 3)[i % 2]; c.flat([ell(X + 1 + q, 29.4, 4.4, min(5, h))], "#C8503C" if op else "#8A5AA0"); c.flat([ell(X + 1 + q, 29.4, 2.2, 3)], INK); c.dot(X - 1 + q, 26, "#FFFFFF", 2, 2)
        c.part([poly((x + d * 7, 18 + (4 if op else 0)), (x + d * 30, 18), (x + d * 31, 21), (x + d * 7, 22 + (4 if op else 0)))], "#94533A", shade=1)
    if op:
        c.part([loop((x - 16, 39), (x, 37), (x + 16, 39), (x + 14, 48), (x, 49.6), (x - 14, 48), n=4)], INK, shade=0, light=0); [c.part([poly((x - 13 + k * 4.6, 37 - (k + i) % 2 * 3), (x - 9.6 + k * 4.6, 37 - (k + i) % 2 * 3), (x - 9.6 + k * 4.6, 46), (x - 13 + k * 4.6, 46))], CREAM, shade=0, line=.4) for k in range(6)]
    else: c.part([poly((x - 14, 39), (x + 14, 39), (x + 14, 46), (x - 14, 46))], "#94533A", shade=1); c.part(cur([(x - 5, 41, 1), (x, 43.4, 1.3), (x + 5, 41, 1)], 5), GOLD, shade=0, light=1)
    return c.outline().image()

def plate(c, x, y, r, k=0, flat=1.0):
    A = ("#4A84D4", "#3AA0B8", "#6A7AE0")[k % 3]; c.part([ell(x, y, r, r * flat)], "#F4F6FC", shade=2)
    if r > 7.4:
        t = c.mask([ell(x, y, r * .8, r * .8 * flat)]) & ~c.mask([ell(x, y, r * .64, r * .64 * flat)]); c.paint(t, ramp(A)[3])
        if r > 12:
            for q in range(5): a = q * 2 * pi / 5 + k; c.flat([ell(x + cos(a) * r * .3, y + sin(a) * r * .3 * flat, r * .13)], ramp(A)[4])
            c.flat([ell(x, y, r * .15)], "#F0BC48")
        else: c.flat([ell(x, y, r * .24)], ramp(A)[4])
    else: c.flat([ell(x, y, r * .5, r * .5 * flat)], ramp(A)[4])
    c.flat(cur([(x - r * .72, y - r * .3 * flat, .5), (x - r * .5, y - r * .66 * flat, .8), (x - r * .1, y - r * .8 * flat, .5)], 4), "#FFFFFF")

def china(shape="carriage", i=0):
    c = Canvas(128, 96); x, w = 62, i * 2
    def eyes(X, Y, gap): [(c.dot(X + d - 1, Y - 1, INK, 7, 8), c.dot(X + d, Y, "#FFE48A", 5, 6), c.dot(X + d + 2, Y + 1, INK, 2, 4), c.dot(X + d, Y, "#FFFFFF", 1, 2)) for d in (0, gap)]
    if shape == "carriage":
        for k, (dx, dy, r) in enumerate(((-18, 40, 15), (0, 32, 17), (18, 40, 15), (-26, 54, 13), (27, 54, 13), (-11, 22, 8), (11, 22, 8), (0, 18, 9))): plate(c, x + dx, dy + 4 + w * (k % 2) * .5, r, k)
        c.part([loop((x - 14, 34), (x, 30), (x + 16, 34), (x + 14, 53), (x, 56), (x - 12, 53), n=5)], "#4A84D4", shade=3); c.part([loop((x - 9, 37), (x + 1, 34.6), (x + 11, 37), (x + 10, 49), (x + 1, 50), (x - 8, 49), n=4)], "#22345E", shade=0, light=0); eyes(x - 5, 39, 8)
        for k, (dx, dy, r) in enumerate(((-8, 57, 15), (10, 57, 15))): plate(c, x + dx, dy + 4 + w * (1 - k) * .5, r, k + 1)
        c.part([loop((x - 7, 13 + w * .5), (x - 5, 7 + w * .5), (x, 4), (x + 5, 7 + w * .5), (x + 7, 13 + w * .5), n=5)], GOLD, shade=2); c.part([ell(x, 3.4, 2)], GOLD, shade=0, light=1); c.part([cap(x + 30, 62, x + 46, 60, 2), ell(x + 51, 60, 5, 3)], GOLD, shade=1)
        for dx in (-26, 26):
            c.part([ell(x + dx, 79, 13.4)], GOLD, shade=2); c.part([ell(x + dx, 79, 10.4)], "#F4F6FC", shade=1)
            for k in range(4): a = k * pi / 4 + i * .4; c.flat([cap(x + dx - cos(a) * 9.6, 79 - sin(a) * 9.6, x + dx + cos(a) * 9.6, 79 + sin(a) * 9.6, .8)], "#4A84D4")
            c.part([ell(x + dx, 79, 3.4)], GOLD, shade=1)
    elif shape == "hand":
        for k, (dx, dy, r) in enumerate(((-13, 68, 15), (12, 68, 15), (0, 80, 13.6))): plate(c, x + dx, dy, r, k)
        for f, (dx, top, l) in enumerate(((-26, 34, -.3), (-13, 16, -.1), (2, 11, 0), (16, 18, .12), (32, 48, .6))):
            n = 4 if f < 4 else 3
            for k in reversed(range(n)): t = k / (n - 1); plate(c, x + dx * (.62 + .38 * (1 - t)) + l * 6 * (1 - t), top + (58 - top) * t + w * (f % 2), 7.6 + t * 1.6, k + f)
        plate(c, x, 65, 15.4, 0); c.part([ell(x, 65, 9.6, 8.6)], "#22345E", shade=0, light=0); eyes(x - 6, 61, 8)
    else:
        for k, dx in enumerate((-28, -14, 8, 20)): s = (3, -3)[(i + k) % 2]; plate(c, x + dx + s, 71, 7.6, k); plate(c, x + dx + s * 1.6, 85, 7, k + 1)
        for k in reversed(range(4)): plate(c, x - 36 - k * 5, 46 - k * 7 + w * (k % 2), 6 - k * .5, k)
        for k, (dx, dy, r) in enumerate(((-24, 56, 13), (18, 48, 13), (-10, 52, 15), (6, 52, 15))): plate(c, x + dx, dy + w * .5, r, k)
        for dx in (25, 39): c.part([loop((x + dx - 5, 25 + w * .5), (x + dx - 2, 13 + w * .5), (x + dx + 3, 12 + w * .5), (x + dx + 6, 25 + w * .5), n=5)], "#4A84D4", shade=2)
        plate(c, x + 34, 34 + w * .5, 15, 0); plate(c, x + 47, 40 + w * .5, 9, 1); c.part([ell(x + 33, 32 + w * .5, 8.6, 7)], "#22345E", shade=0, light=0); eyes(x + 28, 28 + round(w * .5), 7); c.part([ell(x + 53, 37 + w * .5, 3.4, 2.6)], "#22345E", shade=1); c.part([cap(x + 14, 44, x + 25, 48, 2)], "#E0503C", shade=1); c.part([ell(x + 22, 51, 3)], GOLD, shade=1)
    return c.outline().image()

def varro(mode="idle", i=0):
    """El Senescal: perro de orejas altas y hocico fino, capa negra de cuello rojo, chaleco rojo, reloj y libro."""
    c = Canvas(104, 78); F, D, K, R = "#8E6A54", "#54383E", "#38344E", "#C8384C"; x, s = 48, (6, 0, -6, 0)[i % 4] if mode == "walk" else 0; b = {"idle": (0, 1, 1, 0)[i % 4] * .8, "walk": i % 2, "tired": 5 + i, "sit": 12}.get(mode, 0); l = {"throw": (-5, 6)[i % 2], "cane": (-6, 9)[i % 2], "stamp": (-3, 4)[i % 2], "tired": 7, "sit": 5}.get(mode, 0); low = mode in ("tired", "sit")
    def shoe(X, Y): c.part([loop((X - 4, Y), (X - 3.4, Y - 5), (X + 2, Y - 5.6), (X + 9, Y), n=4)], "#2E2848", shade=1)
    if mode == "sit":
        c.part([poly((x - 15, 28), (x - 10, 28), (x - 10, 74), (x - 14, 74))], "#A06A44", shade=1); c.part([poly((x + 2, 57), (x + 6, 57), (x + 6, 74), (x + 2, 74))], "#A06A44", shade=1); c.part([poly((x - 15, 52), (x + 8, 52), (x + 8, 57), (x - 15, 57))], WINE, shade=1); c.part([cap(x - 2, 52, x + 14, 54, 4.2), cap(x + 14, 54, x + 13, 69, 3.6, 2.8)], K, shade=2); shoe(x + 14, 74.4)
    else:
        for dx, d, q in ((5, s, "#3A3260"), (-5, -s, K)): X = x + dx + d * .8 + (0 if not low else dx * .6); c.part([cap(x + dx + l * .2, 48 + b * .5, X, 70, 3.8, 2.8)], q, shade=2); shoe(X, 74.4)
    sh, bk = (x - 1 + l, 33 + b), (x + 5 + l, 33 + b); K2 = "#26223A"     # de perfil: un brazo de este lado y el otro detrás del cuerpo
    if mode in ("idle", "walk", "throw", "cane"):
        hb = (x + 17 + l * .8, 47 + b); c.part([cap(*bk, bk[0] + 6, bk[1] + 9, 3.6, 3), cap(bk[0] + 6, bk[1] + 9, *hb, 3, 2.5)], K2, shade=1)
        X, Y = hb[0] + 1, hb[1] - 5; c.part([poly((X - 5, Y - 8), (X + 5, Y - 9), (X + 6, Y + 6), (X - 4, Y + 7))], WINE, shade=2); c.part([cap(X + 5.4, Y - 8, X + 6.2, Y + 5.4, .9)], CREAM, shade=0); c.part([ell(X, Y - 1.6, 2)], GOLD, shade=1); c.part([ell(*hb, 2.8)], ramp(F)[2], shade=1)
    elif mode == "tired": c.part([cap(*bk, bk[0] + 9, bk[1] + 8, 3.4, 2.9), cap(bk[0] + 9, bk[1] + 8, bk[0] + 13, bk[1] + 15, 2.9, 2.3)], K2, shade=1); c.part([ell(bk[0] + 13.4, bk[1] + 16, 2.6)], ramp(F)[2], shade=1)
    m = c.part([loop((x - 11 + l, 30 + b), (x - 4 + l, 25 + b), (x + 6 + l, 25 + b), (x + 11 + l, 31 + b), (x + 9 + l * .5, 46 + b), (x + 12, 59 + b * .3), (x + 5, 57 + b * .4), (x - 4, 60 + b * .3), (x - 17, 65 + b * .2), (x - 13 + l * .4, 45 + b))], K, shade=6)
    v = c.part([loop((x + 6 + l, 27 + b), (x + 10 + l, 29 + b), (x + 10 + l * .5, 45 + b), (x + 8 + l * .5, 49 + b), (x + 5 + l * .5, 46 + b), n=4)], R, shade=2); [c.dot(x + 8 + l * (1 - k * .15), 33 + k * 5 + b, GOLD, 1, 2) for k in range(3)]; c.part(cur([(x + 5 + l * .8, 27 + b, .9), (x + 4 + l * .7, 38 + b, 1), (x + 5 + l * .5, 50 + b, .8)]), "#4E4868", shade=0)
    c.flat(cur([(x + 5 + l * .6, 42 + b, .5), (x + 7 + l * .6, 44.4 + b, .5), (x + 10 + l * .6, 42 + b, .4)]), GOLD)
    hx, hy = x + 1 + l * 1.25, 17 + b * 1.1; q = 4 if low else 0
    for a, z in (((( 1, -6), (5.4 - q, -15.6 + q * 1.4), (8, -4)), D), (((-8, -3), (-7 - q, -15.8 + q * 1.6), (-1, -7)), F)): P = [(hx + p, hy + r) for p, r in a]; c.part([loop(P[0], ((P[0][0] + P[1][0]) / 2 - 2, (P[0][1] + P[1][1]) / 2), P[1], ((P[2][0] + P[1][0]) / 2 + 1.6, (P[2][1] + P[1][1]) / 2), P[2], n=4)], z, shade=2)
    c.flat([poly((hx - 5, hy - 5), (hx - 5.6 - q, hy - 12 + q * 1.4), (hx - 2.6, hy - 6.6))], "#E09A8C")
    c.part([loop((hx - 9, hy + 1), (hx - 6, hy - 7), (hx + 2, hy - 8.4), (hx + 9, hy - 3), (hx + 17, hy), (hx + 19, hy + 3), (hx + 15, hy + 6), (hx + 6, hy + 8), (hx - 5, hy + 8))], F, shade=4); t = c.part([loop((hx + 5, hy + 4), (hx + 12, hy + 3), (hx + 18, hy + 4), (hx + 14, hy + 7), (hx + 6, hy + 8.6), n=4)], "#E8C8A4", shade=1)
    c.part([loop((hx + 15, hy + 1), (hx + 18, hy - 2), (hx + 21, hy + 1), (hx + 18, hy + 3), n=4)], "#3A2438", shade=0, light=1); c.dot(hx + 10, hy + 5, INK, 5, 1); c.dot(hx + 13, hy + 6, "#FFFFFF", 1, 2)
    c.part([loop((hx - 9, hy + 3), (hx - 9.4, hy - 3), (hx - 5, hy - 7), (hx, hy - 8), (hx + 5, hy - 7), (hx + 1, hy - 5.6), (hx - 4, hy - 2.6), (hx - 6, hy + 3), n=5)], "#4A3236", shade=2)     # pelo oscuro, peinado hacia atrás
    if mode == "tired": c.dot(hx + 4, hy - 1, INK, 5, 1); c.dot(hx + 4, hy, ramp(F)[2], 5, 1)
    else: eye(c, hx + 4, hy - 4, "#F0B030", 4, 3); c.part([poly((hx + 2, hy - 6), (hx + 5, hy - 7), (hx + 11, hy - 4), (hx + 9, hy - 3))], "#4A3236", shade=0)
    c.part([loop((x - 9 + l, 26 + b), (x - 3 + l, 22 + b), (x + 7 + l, 24 + b), (x + 9 + l, 28 + b), (x + 2 + l, 31 + b), (x - 7 + l, 31 + b), n=5)], R, shade=2)
    arm = lambda a, m, h: c.part([cap(*a, *m, 4, 3.3), cap(*m, *h, 3.3, 2.6)], K, shade=2); cuff = lambda h: (c.part([ell(*h, 3.2)], F, shade=1))
    if mode == "cane":
        h = ((x - 14, 14), (x + 30, 36))[i % 2]; t = ((x - 34, 2), (x + 52, 40))[i % 2]; k = (h[0] - (t[0] - h[0]) * .25, h[1] - (t[1] - h[1]) * .25); c.part([cap(*k, *t, 1.7, 1.2)], "#8A4A44", shade=1); c.part([ell(*k, 3.4)], GOLD, shade=1); arm(sh, ((sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2 + 3), h); cuff(h)
    elif mode == "throw":
        h = ((x - 13, 18), (x + 26, 30))[i % 2]
        if i % 2 == 0: c.part([cap(h[0] - 2, h[1] - 3, h[0] + 2, h[1] - 10, 1.6, .7)], CREAM, shade=0)
        arm(sh, ((sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2 + 3), h); cuff(h)
    elif mode == "stamp":
        y = (14, 48)[i % 2]; X = x + 19 + l * .5; arm(sh, (x + 17 + l * .5, y + 8), (x + 18 + l * .5, y)); m = c.part([poly((X - 11, y - 9), (X + 11, y - 9), (X + 11, y + 1), (X - 11, y + 1))], WINE, shade=2); c.part([poly((X - 9, y - 1), (X + 11, y - 1), (X + 11, y + 1), (X - 9, y + 1))], CREAM, shade=0, line=0); c.part([ell(X, y - 5, 2.4)], GOLD, shade=0, light=1)
    elif mode == "sit": h = (x + 25, 44 + i); c.part([cap(x + 26, 44 + i, x + 31, 50 + i, 1.2, .7)], CREAM, shade=0); arm(sh, (x + 17, 45), h); cuff(h)
    else: h = (sh[0] + (1 if mode != "tired" else 8), 51 + b); arm(sh, (sh[0] - (2 if mode != "tired" else -3), 42 + b), h); cuff(h)
    return c.outline().image()

def meridian(mode="calm", i=0):
    """MERIDIAN: perla con un ojo dorado y dos aros de astrolabio."""
    c = Canvas(104, 100); x, y, off, calm = 52, 50, mode == "off", mode == "calm"; wob = 0 if mode != "doubt" else (0, .3, -.2, .4)[i % 4]; G = "#7A7898" if off else GOLD if calm else "#F08A6C"
    for k, r in enumerate((44, 36)):
        a0 = i * pi / 8 * (1 if k else -1) + wob * (k + 1); fy = .96 if calm else .9
        for j in range(8):
            if (j + k) % 2 and calm or not calm and (j * 3 + i + k) % 4 == 0: continue
            a = a0 + j * pi / 4; c.part(cur([(x + cos(a + t * .13) * r, y + sin(a + t * .13) * r * fy, 1.2 + (t in (1, 2, 3)) * 1.1) for t in range(5)], 4), G, shade=1)
            q = a + .26; c.part([ell(x + cos(q) * r, y + sin(q) * r * fy, 3)], G if off else "#FFF0C0", shade=1) if k == 0 else 0
    m = c.part([ell(x, y, 27)], "#5E5C82" if off else "#ECE6FA", shade=9)
    c.crease([*cur([(x - 26, y - 4, .5), (x - 20, y - 8, .6), (x - 17, y - 17, .5)]), *cur([(x + 26, y + 6, .5), (x + 20, y + 9, .6), (x + 15, y + 20, .5)])], "#C4B8E4" if not off else "#5E5C82", clip=m); [c.part([ell(x + cos(a) * 22.6, y + sin(a) * 22.6, 1.8)], G, shade=0, light=1) for a in (.2, 1.77, 3.34, 4.91)]
    c.part([ell(x, y, 18.6)], G, shade=2); c.part([ell(x, y, 15.4)], "#2E2C4C" if off else "#4A3A80", shade=0, light=0)
    if off: c.flat([ell(x, y, 5)], "#5A5680"); c.flat([ell(x, y, 2.4)], LIT); c.flat([cap(x - 13, y - 5, x + 13, y - 5, .7)], "#7A7898")
    else:
        dx = 0 if calm else (-4, 3, 5, -2)[i % 4]; q = "#FFC83C" if calm else "#FF8A5C"; c.flat([ell(x, y, 13.4)], ramp(q)[2]); c.flat([ell(x, y - 1, 11.6)], ramp(q)[3]); c.flat([ell(x + dx * .5, y - 1, 8.6)], ramp(q)[5])
        for k in range(12): a = k * pi / 6; c.flat([cap(x + cos(a) * 10, y + sin(a) * 10, x + cos(a) * 12.4, y + sin(a) * 12.4, .5)], ramp(q)[1])
        c.flat([ell(x + dx, y, 5.4 if calm else 3.6, 6.4 if calm else 4.4)], "#4A2A80" if calm else "#8A1E4C"); c.flat([ell(x + dx, y, 2.6 if calm else 1.6)], INK); c.dot(x + dx - 4, y - 6, "#FFFFFF", 4, 3); c.dot(x + dx + 2, y + 3, "#FFFFFF", 2, 1)
    if not off: c.flat(cur([(x - 23, y - 9, .8), (x - 18, y - 17, 1.5), (x - 9, y - 23, .8)]), HOT, clip=m)
    if mode == "doubt": c.flat(cur([(x - 24, y + 8, .5), (x - 19, y + 12, .9), (x - 20, y + 17, .9), (x - 13, y + 23, .5)], 4), "#7A5AB0", clip=m)
    return c.outline().image()
