"""Rediseño: Agua, Grano, Aire, y los guardianes de la ciudad hundida."""
from lindo import *
from n7 import *
from n7 import bone_mask as mask_
MODS = ['ledger_bosses', 'sunken_bosses']
GREEN, PALE_ = "#5C9C5C", "#E4E8A8"

def agua(mode="swim", i=0):
    c = Canvas(170, 78); G, D, P = GREEN, "#3E7A58", PALE_; s = (0, 2, 0, -2)[i % 4]; step = (7, 0, -7, 0)[i % 4] if mode == "run" else 0; x, y = 82, 50
    def claw(px, py, q):
        c.part([loop((px - 5, py), (px - 4, py - 4), (px + 3, py - 5), (px + 10, py - 1.6), (px + 11, py), n=4)], q, shade=1); [c.dot(px + 4 + k * 3, py - 1, BONE, 2, 1) for k in range(3)]
    if mode == "beach":
        c.part(cur([(x - 28, 56, 10), (x - 50, 60, 7), (x - 68, 57 + s * .5, 4), (x - 80, 50 + s, .8)]), G, shade=4)
        c.part([loop((x - 38, 58), (x - 30, 46), (x, 41), (x + 32, 45), (x + 42, 56), (x + 30, 65), (x, 67.6), (x - 28, 66))], G, shade=4); m = c.part([loop((x - 34, 53), (x - 24, 43), (x, 40), (x + 28, 43), (x + 36, 52), (x + 20, 60), (x - 20, 61))], P, shade=4)
        for k in range(-24, 30, 9): c.crease(cur([(x + k, 41, .5), (x + k + 2, 50, .6), (x + k, 61, .5)]), P, clip=m)
        for dx, d in ((-22, -1), (-10, 1), (16, -1), (28, 1)): q = (x + dx + d * 6, 33 + s * d); c.part([cap(x + dx, 47, *q, 4.4, 3.2)], G, shade=2); [c.part([cap(q[0], q[1], q[0] + d * 3 + k * 2.4, q[1] - 4.4, 1.5, .6)], G, shade=0) for k in (-1, 0, 1)]
        c.part([loop((x + 50, 58), (x + 62, 60), (x + 78, 62), (x + 74, 67), (x + 58, 67), n=5)], P, shade=2); c.part([loop((x + 34, 54), (x + 40, 43), (x + 52, 42), (x + 64, 46), (x + 80, 46), (x + 82, 52), (x + 66, 56), (x + 48, 64), (x + 38, 63))], G, shade=4)
        for k in range(6): c.flat([poly((x + 56 + k * 4, 56 - k * .5), (x + 59 + k * 4, 56 - k * .5), (x + 57.4 + k * 4, 60 - k * .4))], "#FFF6DC")
        c.flat([poly((x + 60, 58), (x + 63, 62), (x + 66, 59), (x + 67, 67), (x + 62, 66))], "#F08890"); mask_(c, x + 45, 51, 1.16, 3); return c.outline().image()
    L = mode == "leap"; g = {"warn": 3, "leap": 17, "run": 2, "snap": 13}.get(mode, 0); T = [(x - 28, y - 1, 11), (x - 46, y + 3 + s * .6, 7.6), (x - 62, y + (3 if not L else 9) - s * .4, 4.6), (x - 77, y + (0 if not L else 13) - s * 2, .8)]
    for k in range(6):
        t = k / 5; px = x - 28 - t * 40; py = y - 9 + t * 9 + s * .5 * sin(t * 3) + (6 * t if L else 0); c.part([poly((px - 4, py + 3), (px - 3, py - 6 + t * 3), (px + 4, py + 2))], D, shade=1)
    if mode != "swim":
        for dx, d in ((-18, step), (26, -step)):
            if L: c.part([cap(x + dx, y + 6, x + dx - 9, y + 15, 5, 3.6)], D, shade=1); claw(x + dx - 13, y + 19, D)
            else: c.part([cap(x + dx, y + 4, x + dx + d * .6, y + 14, 6, 4.4)], D, shade=2); claw(x + dx + d * .6, y + 18, D)
    c.part(cur(T), G, shade=4)
    for k in range(8): px = x - 30 + k * 9; h = 9 - abs(k - 3.4) * 1.1; c.part([poly((px - 5, y - 9), (px - 3, y - 11 - h), (px + 5, y - 9))], D, shade=1)
    m = c.part([loop((x - 38, y - 1), (x - 26, y - 11), (x, y - 14), (x + 28, y - 13), (x + 42, y - 4), (x + 38, y + 9), (x + 10, y + 14), (x - 24, y + 13))], G, shade=6); c.on(P, 3, m, loop((x - 32, y + 9), (x, y + 7), (x + 38, y + 5), (x + 36, y + 18), (x, y + 20), (x - 28, y + 17), n=5)); c.on(P, 2, m, loop((x - 28, y + 12), (x, y + 11.4), (x + 36, y + 10), (x + 36, y + 18), (x, y + 20), (x - 28, y + 17), n=5))
    for k in range(6): c.crease([cap(x - 22 + k * 9, y + 8, x - 23 + k * 9, y + 14, .4)], P, clip=m)
    for a, b in ((-22, -4), (-13, -8), (-10, 0), (-2, -6)): c.on(G, 4, m, ell(x + a, y + b, 2.2, 1.6))
    k = c.part([loop((x + 4, y - 15), (x + 22, y - 18), (x + 38, y - 14), (x + 39, y + 1), (x + 24, y + 10), (x + 8, y + 7), (x, y - 3), n=5)], COAT, shade=5); c.on(MARK, 3, k, *cur([(x + 1, y - 1, .9), (x + 9, y + 5, .9), (x + 24, y + 8, .9), (x + 38, y - 1, .9)])); c.crease(cur([(x + 16, y - 15, .5), (x + 13, y - 4, .7), (x + 14, y + 5, .5)]), COAT, clip=k)
    if mode != "swim":
        for dx, d in ((-10, -step), (33, step)):
            if L: c.part([cap(x + dx, y + 6, x + dx + 9, y + 16, 5.4, 4)], G, shade=2); claw(x + dx + 13, y + 20, G)
            else: c.part([cap(x + dx, y + 5, x + dx + d * .6, y + 14, 6, 4.6)], G, shade=2); claw(x + dx + d * .6, y + 18.4, G)
    hx, hy = x + 44, y - 8; u = g * .62
    c.part([loop((hx - 2, hy + 6), (hx + 14, hy + 7 + g * .2), (hx + 37, hy + 6 + g * .55), (hx + 36, hy + 11 + g * .62), (hx + 14, hy + 14 + g * .3), (hx, hy + 14), n=5)], P, shade=3)
    if g > 8: c.flat([poly((hx + 4, hy + 5), (hx + 34, hy + 5 - u * .9), (hx + 33, hy + 7 + g * .5), (hx + 6, hy + 9))], "#B04458"); c.part([loop((hx + 10, hy + 7), (hx + 20, hy + 4 + g * .2), (hx + 30, hy + 5 + g * .4), (hx + 20, hy + 9 + g * .34), n=4)], "#F08890", shade=1)
    for k in range(5): q = hx + 12 + k * 5; yy = hy + 7 + g * (.24 + k * .075); c.flat([poly((q, yy + 1), (q + 3, yy + 1), (q + 1.6, yy - 3))], "#FFF6DC") if g > 2 else 0
    c.part([loop((hx - 13, hy + 3), (hx - 10, hy - 8), (hx + 2, hy - 10 - u * .3), (hx + 16, hy - 5 - u * .8), (hx + 32, hy - 4 - u), (hx + 41, hy - 2 - u * 1.1), (hx + 41, hy + 5 - u * 1.05), (hx + 26, hy + 6 - u * .8), (hx + 6, hy + 8), (hx - 6, hy + 13))], G, shade=5); c.part([ell(hx + 37, hy - 3 - u * 1.08, 4, 2.8)], G, shade=1); c.dot(hx + 38, hy - 4 - u * 1.08, INK, 2, 2)
    for k in range(6): q = hx + 11 + k * 5; yy = hy + 5.6 - u * (.36 + k * .125); c.flat([poly((q, yy), (q + 3, yy), (q + 1.4, yy + 4))], "#FFF6DC")
    if mode == "bare":
        c.part([ell(hx + 3, hy - 9, 6.6, 6)], G, shade=2); eye(c, hx + 1, hy - 12, "#E0A030", 6, 5); c.dot(hx + 5, hy - 12, INK, 1, 5); c.part([cap(hx - 3, hy - 14, hx + 8, hy - 13, 1.4)], D, shade=0); c.flat(cur([(hx - 9, hy - 5, .9), (hx - 8, hy + 3, .9), (hx - 5, hy + 9, .8)]), P); 
        if i % 2: c.dot(hx + 8, hy - 5, "#A8E8FF", 2, 4)
    else: c.part([cap(hx - 12, hy - 3, hx - 4, hy - 6, 1.1)], DARKWOOD, shade=0); mask_(c, hx + 1, hy - 3, 1.26, 3)
    return c.outline().image()

def grano(mode="idle", i=0):
    """Hámster guardián del granero: redondo, cachetes llenos y mandil de almacén."""
    c = Canvas(118, 98); F, P, N, x = "#E09A54", "#FFF0D0", "#F0A8A0", 58; s = (0, 1, 2, 1)[i % 4]
    if mode == "roll":
        a = i * pi / 2; C = lambda q, r: (x + cos(a + q) * r, 62 + sin(a + q) * r); m = c.part([ell(x, 62, 32, 31)], F, shade=7); c.on(P, 3, m, ell(*C(0, 15), 15, 14)); c.on(P, 4, m, ell(*C(0, 16), 9, 8))
        c.on("#8A6250", 3, m, *cur([(*C(2.0, 28), 5), (*C(2.5, 26), 6), (*C(3.0, 28), 5)])); c.on("#8A6250", 1, m, *cur([(*C(1.8, 22), .6), (*C(2.5, 19), .7), (*C(3.2, 22), .6)])); c.part([ell(*C(.8, 25), 6.4, 5.4)], BONE, shade=1); [c.flat([cap(*C(.8 + k * .1, 23), *C(.8 + k * .1, 27), .5)], MARK) for k in (-1, 0, 1)]
        for q in (4.0, 4.7): c.part([ell(*C(q, 29), 5, 4.4)], N, shade=1)
        c.crease(cur([(*C(3.8, 20), .5), (*C(4.35, 22), .7), (*C(4.9, 20), .5)]), F, clip=m); return c.outline().image()
    pf = {"puff": 9 + i * 2, "spit": 3, "stun": 1}.get(mode, 5); dn = {"stun": 13, "raise": -5, "bare": 6}.get(mode, 0); step = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0; bare = mode == "bare"
    for dx, d in ((14, step), (-14, -step)): c.part([loop((x + dx + d - 11, 93), (x + dx + d - 8, 85), (x + dx + d + 2, 84), (x + dx + d + 13, 89), (x + dx + d + 14, 93), n=4)], N, shade=2); [c.dot(x + dx + d + 6 + k * 3, 89, ramp(N)[1], 1, 2) for k in range(2)]
    c.part([ell(x - 30, 78, 4.4)], P, shade=1); T = 36 + dn * .8
    m = c.part([loop((x - 31, 68), (x - 26, T + 12), (x, T), (x + 26, T + 12), (x + 32, 68), (x + 26, 85), (x, 91), (x - 26, 85))], F, shade=8); c.on(P, 3, m, loop((x - 14, 60 + dn * .4), (x + 6, 50 + dn * .4), (x + 26, 60 + dn * .4), (x + 28, 78), (x + 8, 90), (x - 14, 82)))
    k = c.part([loop((x - 15, 60 + dn * .4), (x + 6, 58 + dn * .4), (x + 25, 59 + dn * .4), (x + 30, 76), (x + 26, 86), (x + 4, 89), (x - 19, 85), (x - 20, 74), n=5)], "#8A6250", shade=4); c.part([cap(x - 15, 60 + dn * .4, x - 25, 52 + dn * .5, 1.7)], "#8A6250", shade=0); c.part([poly((x + 1, 65 + dn * .4), (x + 18, 65 + dn * .4), (x + 18, 75 + dn * .3), (x + 1, 75 + dn * .3))], PAPER, shade=1); [c.dot(x + 4 + q * 3, 67 + dn * .4, MARK, 1, 6) for q in range(4)]
    hx, hy = x + 6, 34 + s * .5 + dn
    for d in (-1, 1): ex = hx + d * 17 - 3; c.part([loop((ex - 7, hy - 14), (ex - 6, hy - 22), (ex + 1, hy - 25), (ex + 7, hy - 21), (ex + 7, hy - 13), n=5)], F, shade=2); c.flat([ell(ex + .6, hy - 17, 4, 4.8)], ramp(N)[3]); c.flat([ell(ex + .6, hy - 15, 2.6, 3)], ramp(N)[2])
    h = c.part([loop((hx - 24, hy + 5), (hx - 20, hy - 11), (hx, hy - 20), (hx + 20, hy - 11), (hx + 24, hy + 5), (hx + 14, hy + 17), (hx - 14, hy + 17))], F, shade=6); c.on(P, 4, h, *cur([(hx + 7, hy - 21, 2.4), (hx + 8, hy - 14, 1.8), (hx + 8, hy - 8, .6)]))
    c.part([loop((hx - 14 - 10 - pf * .7, hy + 9), (hx - 20, hy + 1 - pf * .4), (hx - 6, hy + 2), (hx - 3, hy + 12), (hx - 12, hy + 18 + pf * .5), (hx - 22, hy + 17 + pf * .4), n=5)], P, shade=4); c.part([loop((hx + 7, hy + 10), (hx + 10, hy + 1), (hx + 22, hy + 1 - pf * .4), (hx + 28 + pf * .8, hy + 9), (hx + 24, hy + 17 + pf * .4), (hx + 14, hy + 18 + pf * .5), n=5)], P, shade=4); c.dot(hx - 20, hy + 8, "#FFB8A8", 4, 3)
    if mode == "spit": c.part([ell(hx + 26, hy + 6, 4.6, 5)], "#8A2C44", shade=0); [c.part([ell(hx + a, hy + d, 2.8, 2)], WHEAT, shade=1) for a, d in ((33, 3), (38, 8), (39, 0))]
    if bare:
        c.part([loop((hx + 5, hy + 2), (hx + 11, hy), (hx + 17, hy + 2), (hx + 11, hy + 6), n=4)], "#F0707C", shade=1); c.flat(cur([(hx + 6, hy + 11, .6), (hx + 11, hy + 9 - i % 2, .6), (hx + 16, hy + 11, .6)]), INK); c.dot(hx + 9, hy + 7, "#FFFFFF", 4, 3); c.dot(hx + 11, hy + 7, INK, 1, 3)
        for dx in (0, 16): c.dot(hx + dx, hy - 7, INK, 6, 7); c.dot(hx + dx + 1, hy - 6, "#FFFFFF", 2, 3); c.dot(hx + dx + 3, hy - 2, "#8A5AA0", 2, 1)
        c.flat([cap(hx - 1, hy - 11, hx + 5, hy - 13, .9), cap(hx + 17, hy - 13, hx + 22, hy - 11, .9)], "#8A5238")
        if i % 2: c.dot(hx + 23, hy + 1, "#A8E8FF", 2, 4); c.dot(hx - 2, hy + 1, "#A8E8FF", 2, 4)
    else: c.part(cur([(hx - 23, hy - 3, 1.4), (hx - 12, hy - 8, 1.4), (hx, hy - 8, 1.3)]), DARKWOOD, shade=0); mask_(c, hx + 9, hy - 2, 1.5, 4)
    hs = {"idle": ((-31, 66), (36, 66)), "walk": ((-31, 64 + s), (36, 66 - s)), "puff": ((-22, 52), (34, 54)), "spit": ((-30, 60), (38, 62)), "mark": ((-31, 62), (42, 26)), "raise": ((-30, 18), (36, 16)), "stun": ((-34, 82), (40, 82)), "bare": ((-20, 74), (26, 74))}[mode]
    for dx, y in hs:
        d = -1 if dx < 0 else 1; e = ((x + d * 24 + x + dx) / 2 + d * 3, (54 + dn * .5 + y) / 2 + 2); c.part([cap(x + d * 23, 54 + dn * .5, *e, 7.4, 6.4), cap(*e, x + dx, y, 6.4, 5)], F, shade=3); c.part([ell(x + dx, y, 5.2)], N, shade=1); [c.dot(x + dx - 3 + q * 2.6, y + (2 if y > 40 else -4), ramp(N)[1], 1, 2) for q in range(3)]
    if mode == "mark": c.part([cap(x + 42, 23, x + 47, 11, 2.6, 2)], CHALK, shade=1)
    if mode == "stun":
        for k in range(3): a = k * 2.1 + i * 1.2; c.part([ell(hx + cos(a) * 22, max(4, hy - 24 + sin(a) * 5), 2.6)], WHEAT, shade=0, light=1)
    return c.outline().image()

def aire(mode="fly", i=0):
    """Vencejo: alas de guadaña en capas, capa de Tasador y patas olvidadas."""
    c = Canvas(112, 72); D, N, P, x, y = "#4E68A4", "#36457E", "#EEF0F8", 54, 38
    def wing(root, mid, tip, back, col, n=4):
        m = c.part([poly(root, mid, tip, *[p for k in range(1, n) for p in ((tip[0] + (back[0] - tip[0]) * (k - .35) / n + (tip[0] - root[0]) * .02, tip[1] + (back[1] - tip[1]) * (k - .35) / n), (tip[0] + (back[0] - tip[0]) * k / n + (tip[0] - back[0]) * .05, tip[1] + (back[1] - tip[1]) * k / n + 2.4))], back)], col, shade=3)
        for k in range(1, n): e = (tip[0] + (back[0] - tip[0]) * (k - .35) / n, tip[1] + (back[1] - tip[1]) * (k - .35) / n); c.crease([cap(root[0] + (mid[0] - root[0]) * .7, root[1] + (mid[1] - root[1]) * .7 + 2, *e, .5)], col, clip=m)
        c.on(col, 5, m, cap(root[0], root[1] + 1, *mid, .7), cap(*mid, *tip, .5)); return m
    def head(hx, hy, bare=0):
        c.part([loop((hx - 11, hy + 1), (hx - 8, hy - 7), (hx, hy - 9), (hx + 7, hy - 5), (hx + 8.4, hy + 2), (hx + 3, hy + 8.6), (hx - 7, hy + 8), n=6)], D, shade=4)
        if bare:
            c.part([poly((hx + 6, hy - 1), (hx + 15, hy + 3), (hx + 6, hy + 5))], "#F0A848", shade=1); c.part([loop((hx - 1, hy + 4), (hx + 5, hy + 2), (hx + 8, hy + 4), (hx + 4, hy + 8.4), (hx, hy + 8), n=4)], P, shade=1); eye(c, hx + 1, hy - 4 + i % 2 * 0, "#7A5AC0", 5, 5); c.flat([cap(hx - 1, hy - 7, hx + 5, hy - 8.4, .6)], N)
        else: mask_(c, hx + 2, hy, .98, 3)
    if mode == "dive":
        wing((x - 4, y - 5), (x - 26, y - 19), (x - 50, y - 24), (x - 16, y + 3), D, 3); c.part([poly((x - 26, y - 1), (x - 50, y - 6), (x - 40, y), (x - 53, y + 6), (x - 26, y + 4))], N, shade=2)
        c.part([loop((x - 32, y + 1), (x - 14, y - 6), (x + 10, y - 8), (x + 24, y), (x + 10, y + 7), (x - 14, y + 6))], D, shade=4); c.part([loop((x - 16, y + 5), (x + 2, y + 2), (x + 18, y + 4), (x + 4, y + 8.6), n=4)], P, shade=1); wing((x - 6, y + 1), (x - 26, y + 7), (x - 48, y + 14), (x - 10, y + 8), N, 3)
        c.part([loop((x + 6, y - 8), (x + 14, y - 8), (x + 13, y + 8), (x + 6, y + 8), n=4)], MARK, shade=1); head(x + 20, y - 1); return c.outline().image()
    if mode in ("fallen", "bare"):
        y = 50; f = i % 2; wing((x - 4, y - 5), (x - 26, y - 11 - f * 3), (x - 47, y - 1 - f * 5), (x - 8, y + 9), D); wing((x + 4, y - 4), (x + 20, y - 14 + f * 3), (x + 45, y + 4), (x + 12, y + 9), N)
        for dx in (-4, 6): q = x + dx + (3 if f else -1); c.part([cap(x + dx, y + 8, q, y + 13, 1.3)], "#F0A848", shade=0); c.part([cap(q - 2, y + 13.4, q + 3, y + 13.4, .9)], "#F0A848", shade=0)
        c.part([loop((x - 15, y + 1), (x - 8, y - 9), (x + 6, y - 10), (x + 14, y - 2), (x + 11, y + 9), (x - 8, y + 10))], D, shade=5); c.part([loop((x - 3, y + 1), (x + 6, y - 4), (x + 13, y), (x + 11, y + 9), (x + 1, y + 9.6), n=5)], P, shade=3); hx, hy = x + 8, y - 13
    else:
        l = {"fly": (-26, -10, 12, -4)[i % 4], "warn": -30, "gust": (-28, 14)[i % 2]}[mode]
        for d in (1, -1): wing((x + d * 5, y - 5), (x + d * 25, y - 11 + l * .7), (x + d * 50, y + l), (x + d * 7, y + 7), N if d > 0 else D, 5)
        c.part([poly((x - 5, y + 6), (x - 16, y + 27), (x - 6, y + 19), (x + 1, y + 28), (x + 5, y + 8))], N, shade=2)
        c.part([loop((x - 12, y), (x - 8, y - 10), (x + 4, y - 11), (x + 11, y - 3), (x + 8, y + 10), (x - 2, y + 13), (x - 10, y + 8))], D, shade=5); c.part([loop((x - 2, y + 1), (x + 6, y - 5), (x + 11, y), (x + 8, y + 10), (x, y + 12), n=5)], P, shade=3); hx, hy = x + 6, y - 13
    c.part([loop((x - 8, hy + 7), (x + 4, hy + 9), (x + 15, hy + 6), (x + 14, hy + 11), (x + 5, hy + 15), (x - 7, hy + 12), n=5)], MARK if mode != "bare" else COAT, shade=2); head(hx, hy, mode == "bare")
    return c.outline().image()

# ------------------------------------------------------------ ciudad hundida
def sentinel(mode="idle", i=0):
    c = Canvas(136, 112); x, b = 64, (0, 1, 2, 1)[i % 4]; y = b + {"slam": 7, "stun": 9, "swim": -4}.get(mode, 0); s = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0; K = "#6A98A8"; stun = mode == "stun"
    for dx, d in ((16, s), (-16, -s)):
        if mode == "swim": c.part([cap(x + dx, 82 + y, x + dx - 9, 92 + y, 5.4, 4.6)], STEEL, shade=2); c.part([loop((x + dx - 22, 98 + y), (x + dx - 19, 90 + y), (x + dx - 10, 90 + y), (x + dx - 5, 98 + y), (x + dx - 12, 102 + y), n=4)], LEAD, shade=3); [c.part([ell(x + dx - q, 96 + y - k, r)], "#C8F4FF", shade=0, light=1) for q, k, r in ((27 + i % 2 * 3, 0, 2.6), (33, 4, 1.7))]
        else: c.part([cap(x + dx, 82 + y, x + dx + d, 98, 6.4, 5.4)], STEEL, shade=2); c.part([cap(x + dx - 4, 93, x + dx + 5, 93, 1.4)] if not d else [cap(x + dx + d * .7 - 4, 93, x + dx + d * .7 + 5, 93, 1.4)], BRASS, shade=0); c.part([loop((x + dx + d - 12, 108), (x + dx + d - 10, 100), (x + dx + d, 96), (x + dx + d + 11, 101), (x + dx + d + 15, 108), n=5)], LEAD, shade=3)
    q = {"stun": "#6A6088", "switch": "#8AF0C8"}.get(mode, CORAL)
    c.part([loop((x - 19, 19 + y), (x - 18, 6 + y), (x - 14, 3 + y), (x + 14, 3 + y), (x + 18, 6 + y), (x + 19, 19 + y), n=3)], BRASS, shade=2); c.flat([poly((x - 15, 6 + y), (x + 15, 6 + y), (x + 15, 17 + y), (x - 15, 17 + y))], INK)
    for k, X in enumerate((x - 13, x - 3, x + 7)):
        if k == 1: c.dot(X + 2, 7 + y, q, 2, 9)
        else: c.dot(X, 7 + y, q, 6, 9); c.dot(X + 2, 9 + y, INK, 2, 2); c.dot(X + 2, 12 + y, INK, 2, 2)
    m = c.part([loop((x - 32, 30 + y), (x, 25 + y), (x + 32, 30 + y), (x + 35, 58 + y), (x + 33, 84 + y), (x + 20, 90 + y), (x - 20, 90 + y), (x - 33, 84 + y), (x - 35, 58 + y), n=5)], K, shade=8); c.crease(cur([(x - 34, 78 + y, .6), (x, 82 + y, .6), (x + 34, 78 + y, .6)]), K, clip=m)
    k = c.part([loop((x - 39, 31 + y), (x - 34, 19 + y), (x + 34, 19 + y), (x + 39, 31 + y), (x, 28 + y), n=4)], ORANGE, shade=2)     # toldo de rayas
    for z in range(-3, 4, 2): c.on("#FFF4E0", 3, k, poly((x + z * 9 - 4, 18 + y), (x + z * 9 + 4, 18 + y), (x + z * 11 + 5, 33 + y), (x + z * 11 - 5, 33 + y)))
    for z in range(-3, 4): c.part([ell(x + z * 11, 30.6 + y, 5.4, 3)], ORANGE if z % 2 == 0 else "#FFF4E0", shade=1)
    c.part([loop((x - 25, 36 + y), (x, 34.6 + y), (x + 25, 36 + y), (x + 25, 57 + y), (x - 25, 57 + y), n=3)], BRASS, shade=1); g = c.mask([poly((x - 22, 38 + y), (x + 22, 38 + y), (x + 22, 55 + y), (x - 22, 55 + y))]); c.paint(g, rgb("#1A3854")); e = {"stun": "#5A6A8C", "slam": CORAL, "raise": CORAL, "switch": "#8AF0C8"}.get(mode, "#FFE48A")
    for d in (-1, 1):
        X, wink = x + d * 10 + 2, i == 1 and d > 0 and mode == "idle"
        if wink or stun: c.flat([cap(X - 5, 46 + y, X + 5, 46 + y, .9)], e); continue
        c.flat([ell(X, 46 + y, 6, 6)], ramp(e)[2]); c.flat([ell(X, 45.4 + y, 5.2, 5)], ramp(e)[4]); c.dot(X, 43 + y, INK, 3, 5); c.dot(X, 43 + y, "#FFFFFF", 1, 2)
        if mode in ("slam", "raise"): c.flat([poly((X - 7, 38 + y), (X + 7, 38 + y), (X + (7 if d < 0 else -7), 44 + y), (X - (7 if d < 0 else -7), 40 + y))], "#1A3854")
    c.flat([cap(x - 19, 40 + y, x - 14, 53 + y, .8), cap(x - 15.6, 40 + y, x - 10.6, 53 + y, .4)], "#6AB4D0", clip=g & (c.px[..., 0] == 26)); c.part([loop((x - 29, 58 + y), (x, 56.6 + y), (x + 29, 58 + y), (x + 28, 63 + y), (x, 64 + y), (x - 28, 63 + y), n=3)], WOOD, shade=2)
    c.part([poly((x - 14, 68 + y), (x + 14, 68 + y), (x + 14, 72 + y), (x - 14, 72 + y))], INK, shade=0, light=0); c.part([poly((x - 8, 70 + y), (x + 8, 70 + y), (x + 8, 80 + y), (x + 4, 78.6 + y), (x, 80 + y), (x - 4, 78.6 + y), (x - 8, 80 + y))], PAPER, shade=0); c.flat([cap(x - 5, 73 + y, x + 4, 73 + y, .5), cap(x - 5, 76 + y, x + 1, 76 + y, .5)], MARK); c.rivets([(x - 29, 66 + y), (x + 28, 66 + y), (x - 27, 84 + y), (x + 26, 84 + y)], K)
    hs = {"idle": ((-46, 70), (46, 70)), "walk": ((-46, 68 + s), (46, 68 - s)), "swim": ((-50, 56 - b * 3), (48, 48 + b * 3)), "raise": ((-48, 60), (30, 6)), "slam": ((-46, 76), (56, 92)), "switch": ((-46, 66), (52, 34)), "stun": ((-42, 92), (42, 94))}[mode]
    for (dx, yy), d in zip(hs, (-1, 1)):
        hx, hy = x + dx, yy + b; e = (x + d * 43 + dx * .06, (40 + y + hy) / 2); c.part([cap(x + d * 34, 40 + y, *e, 6, 5), cap(*e, hx, hy, 5, 4.4)], STEEL, shade=2); c.part([ell(x + d * 35, 40 + y, 7)], BRASS, shade=2); c.part([ell(*e, 4.6)], BRASS, shade=1)
        if d > 0 and mode in ("raise", "slam"): c.part([cap(hx, hy - 5, hx, hy + 3, 4)], WOOD, shade=2); c.part([loop((hx - 14, hy + 11), (hx - 13, hy + 4), (hx, hy + 2), (hx + 13, hy + 4), (hx + 14, hy + 11), n=4)], BRASS, shade=2); c.part([poly((hx - 13, hy + 10), (hx + 13, hy + 10), (hx + 13, hy + 13), (hx - 13, hy + 13))], WAX, shade=0)
        else: c.part([loop((hx - 7, hy), (hx - 5, hy - 6), (hx + 5, hy - 6), (hx + 7, hy), (hx + 5, hy + 5), (hx - 5, hy + 5), n=4)], ORANGE, shade=3); [c.part([cap(hx + z * 4, hy + 4, hx + z * 5, hy + 8, 2, 1.5)], ORANGE, shade=0, light=1) for z in (-1, 0, 1)]
        if d > 0 and mode == "switch": c.part([cap(hx + 2, hy - 4, hx + 2, hy - 14, 1.6)], "#C4D0E8", shade=0); c.part([ell(hx + 2, hy - 17, 4.2)], CORAL, shade=1)
    return c.outline().image()

BELLS_ = ("#E0584E", "#F0A440", "#5CB878", "#4E94DC", "#AC78D0")
def tower(k, mode="idle", i=0):
    """Una voz del Coro: torre con cara, dos pares de bocinas y su propia corona."""
    c = Canvas(76, 120); K, x = BELLS_[k], 38; s = 0 if mode != "loud" else (-2, 2)[i % 2]; off, loud = mode == "mute", mode == "loud"; hot = mode == "warn" and i % 2 == 0
    m = c.part([poly((x - 7, 46), (x + 7, 46), (x + 11, 112), (x - 11, 112))], STEEL, shade=3)
    for n in range(4): y = 54 + n * 14; w = 7 + n * .9; c.flat([poly((x - w + 3, y + 1), (x + w - 3, y + 1), (x, y + 6))], INK, clip=m); c.flat([poly((x - w + 2, y + 11), (x, y + 7.6), (x + w - 2, y + 11))], INK, clip=m)
    c.part([cap(x - 9, 82, x + 9, 82, 1.7)], BRASS, shade=0, light=1); c.part([loop((x - 18, 118.4), (x - 15, 111), (x, 109), (x + 15, 111), (x + 18, 118.4), n=4)], LEAD, shade=2)
    for d in (-1, 1):
        for y in (24, 40):
            q = 5 if off else 0; X = lambda v: x + d * v; c.part([loop((X(6), y - 3), (X(16), y - 4 + q * .5), (X(26) + s, y - 11 + q), (X(28) + s, y - 1 + q), (X(26) + s, y + 9 + q), (X(16), y + 4 + q * .5), (X(6), y + 4), n=5)], K, shade=4); c.part([ell(X(27) + s, y - 1 + q, 3.6, 10)], BRASS if not off else "#8A7A6A", shade=1); c.flat([ell(X(27.8) + s, y - 1 + q, 2.2, 7.4)], INK); c.flat([ell(X(28) + s, y - 1 + q, 1.4, 4)], "#FFFFFF" if loud else ramp(K)[1] if not off else INK)
    m = c.part([loop((x - 10, 47), (x - 12, 32), (x - 10, 18), (x, 13), (x + 10, 18), (x + 12, 32), (x + 10, 47), (x, 50), n=5)], K, shade=4)
    c.part([loop((x - 8, 36), (x - 8, 23), (x, 21), (x + 8, 23), (x + 8, 36), (x, 38), n=4)], INK, shade=0, light=0)
    f = {"idle": GLASS, "warn": CORAL, "loud": "#FFFFFF", "mute": "#5A5678", "list": "#FFE48A"}[mode]
    for d in (-1, 1):
        X = x + (-6 if d < 0 else 3)
        if off: c.dot(X, 28, f, 4, 1)
        else: c.dot(X, 25, f, 4, 4 if not loud else 3)
    if loud: c.flat([ell(x + .5, 33, 3, 2.4)], CORAL)
    elif off: c.dot(x - 2, 34, f, 5, 1)
    else: [c.dot(x - 5 + n * 3, 33 - (1, 2, 0, 1)[(n + i) % 4], f, 2, (2, 4, 1, 2)[(n + i) % 4]) for n in range(4)]
    c.part([cap(x - 8, 43, x + 8, 43, 1.5)], BRASS, shade=0, light=1); c.part([cap(x - 6, 15, x + 6, 15, 2)], BRASS, shade=1); c.part([loop((x - 6, 13), (x - 5, 6), (x, 3.6), (x + 5, 6), (x + 6, 13), n=5)], CORAL if hot else "#FFE48A" if mode in ("loud", "list") else "#7A7898" if off else K, shade=2)
    if not off: c.dot(x - 3, 7, "#FFFFFF", 2, 3)
    return c.outline().image()

def tomas(mode="swim", i=0):
    c = Canvas(136, 108); x, b = 62, (0, 1, 2, 1)[i % 4]; O, W, R = "#F08A40", "#F0F2FA", "#4A5078"; sit = mode in ("sit", "bow"); y = {"sit": 24, "bow": 28}.get(mode, b)
    def boot(X, Y, col=LEAD): c.part([loop((X - 9, Y), (X - 8, Y - 9), (X + 1, Y - 11), (X + 10, Y - 6), (X + 13, Y), n=4)], col, shade=3); c.part([cap(X - 7, Y - 10, X + 5, Y - 10.4, 1.4)], BRASS, shade=0)
    if sit:
        for d, q in ((1, "#C0683A"), (-1, O)): c.part([cap(x + d * 7, 77, x + 16 + d * 9, 82, 7, 6), cap(x + 16 + d * 9, 82, x + 22 + d * 13, 96, 6, 5.4)], q, shade=3); boot(x + 22 + d * 13, 105.4)
    elif mode == "walk":
        st = (7, 0, -7, 0)[i % 4]
        for dx, d, q in ((8, st, "#C0683A"), (-8, -st, O)): c.part([cap(x + dx, 68 + b, x + dx + d * .6, 80, 7.4, 6.4), cap(x + dx + d * .6, 80, x + dx + d, 93, 6.4, 5.4)], q, shade=3); boot(x + dx + d, 104.4)
    else:
        k = (3, 0, -3, 0)[i % 4]
        for d, f, q in ((-1, k, "#C0683A"), (1, -k, O)): c.part([cap(x - 4, 66 + d * 4 + b, x - 22, 80 + d * 5 + f, 7, 5.2)], q, shade=3); m = c.part([loop((x - 20, 76 + d * 5 + f), (x - 34, 78 + d * 7 + f * 1.5), (x - 45, 82 + d * 9 + f * 2), (x - 42, 93 + d * 7 + f * 2), (x - 30, 90 + d * 6 + f * 1.4), (x - 21, 87 + d * 5 + f), n=5)], TEAL, shade=2); c.crease([cap(x - 24, 81 + d * 5 + f, x - 42, 86 + d * 8 + f * 2, .5)], TEAL, clip=m)
    c.part([loop((x - 23, 48 + y), (x - 21, 32 + y), (x - 13, 29 + y), (x - 7, 34 + y), (x - 6, 60 + y), (x - 14, 68 + y), (x - 22, 62 + y), n=5)], "#F0C848", shade=4); c.part([cap(x - 21, 52 + y, x - 8, 52 + y, 1.5)], R, shade=0); c.part([cap(x - 15, 29 + y, x - 15, 25 + y, 2)], "#C4D0E8", shade=0); c.part(cur([(x - 15, 25 + y, 1.8), (x - 12, 16 + y, 1.8), (x - 4, 17 + y, 1.8)]), R, shade=1)
    m = c.part([loop((x - 16, 62 + y), (x - 17, 46 + y), (x - 12, 34 + y), (x + 2, 31 + y), (x + 14, 35 + y), (x + 18, 48 + y), (x + 17, 64 + y), (x + 10, 77 + y), (x - 11, 77 + y))], O, shade=6); c.on(W, 3, m, poly((x - 20, 47 + y), (x + 20, 46 + y), (x + 20, 51 + y), (x - 20, 52 + y))); c.on(W, 2, m, poly((x - 20, 50.6 + y), (x + 20, 49.6 + y), (x + 20, 51 + y), (x - 20, 52 + y)))
    c.part(cur([(x - 16, 67 + y, 2.2), (x, 69 + y, 2.4), (x + 17, 66 + y, 2.2)]), R, shade=1); c.part([poly((x + 2, 55 + y), (x + 13, 54.6 + y), (x + 13, 62 + y), (x + 2, 62.4 + y))], PAPER, shade=0); c.flat([cap(x + 4, 58 + y, x + 6, 58 + y, .5), cap(x + 9, 58.6 + y, x + 11, 58.6 + y, .4)], "#B0A0A0"); [c.part([ell(x - 9 + n * 4.4, 71.6 + y + (n + i) % 2, 1.9)], BRASS, shade=0, light=1) for n in range(5)]
    A = {"swim": ((20, 66), (34, 50)), "walk": ((-22, 70), (24, 70)), "reach": ((46, 44), (52, 58)), "hold": ((34, 56), (38, 66)), "look": ((-20, 68), (28, 20)), "sit": ((-12, 72), (22, 70)), "bow": ((-10, 70), (30, 72))}[mode]
    def arm(n):
        dx, yy = A[n]; o = (x + (-8 if n == 0 and mode in ("walk", "look", "sit", "bow") else 9), 40 + y); h = (x + dx, yy + (y if not sit else 24)); e = ((o[0] + h[0]) / 2 + 1, (o[1] + h[1]) / 2 + 5); c.part([cap(*o, *e, 6.4, 5.8), cap(*e, *h, 5.8, 4.8)], O if n or mode in ("walk", "look", "sit", "bow") else "#C0683A", shade=3); L = hypot(h[0] - e[0], h[1] - e[1]) or 1; u, v = (h[0] - e[0]) / L, (h[1] - e[1]) / L
        if n == 0: c.part([cap(h[0] - v * 3.6, h[1] + u * 3.6, h[0] + v * 3.6, h[1] - u * 3.6, 2.6)], "#FFC088", shade=1); c.flat([ell(h[0] + u * 1.6, h[1] + v * 1.6, 3, 2.8)], INK); [c.part([cap(h[0] + v * q, h[1] - u * q, h[0] + v * q * 1.2 + u * 4, h[1] - u * q * 1.2 + v * 4, .9, .4)], "#FFC088", shade=0) for q in (-4, 4)]
        else:
            c.part([cap(h[0] - u * 4 - v * 4.4, h[1] - v * 4 + u * 4.4, h[0] - u * 4 + v * 4.4, h[1] - v * 4 - u * 4.4, 1.7)], BRASS, shade=0, light=1)
            for k in (-1, 0, 1): c.part([cap(h[0] + u * 3 - v * k * 3, h[1] + v * 3 + u * k * 3, h[0] + u * 8.4 - v * k * 4.2, h[1] + v * 8.4 + u * k * 4.2, 2, 1.7)], W, shade=1)
            c.part([ell(*h, 5.8)], W, shade=2)
            if mode == "look": c.part([loop((h[0] - 4, h[1] - 3), (h[0] - 3, h[1] - 14), (h[0] + 6, h[1] - 14), (h[0] + 7, h[1] - 3), n=3)], "#C4D0E8", shade=2); c.part([ell(h[0] + 8, h[1] - 9, 4.4, 6.4)], "#FFE48A", shade=1); c.flat([ell(h[0] + 9, h[1] - 9, 2.4, 4)], "#FFFFFF")
    arm(0)
    hx, hy = x + 6 + (4 if mode in ("reach", "swim", "bow") else 0), 19 + y + {"bow": 7, "look": -1}.get(mode, 0)
    c.part([loop((hx - 15, hy + 14), (hx - 12, hy + 10), (hx, hy + 11), (hx + 12, hy + 10), (hx + 13, hy + 14), (hx, hy + 18), n=4)], BRASS, shade=2)
    c.part([loop((hx - 5, hy - 13), (hx - 3, hy - 18), (hx + 5, hy - 18), (hx + 7, hy - 13), n=4)], CORAL, shade=2); m = c.part([ell(hx, hy, 15.4, 14.6)], W, shade=6); c.on(O, 3, m, *cur([(hx - 14, hy + 2, 1.7), (hx - 11, hy - 8, 1.7), (hx - 4, hy - 14, 1.6)]))
    c.part([ell(hx + 5, hy + 1, 10.6, 10.4)], BRASS, shade=1); g = c.mask([ell(hx + 5, hy + 1, 8.4, 8.2)]); c.paint(g, rgb("#12283E"))
    if mode == "bow": c.flat([ell(hx + 7, hy + 2, 1.8)], "#5A7A90", clip=g)
    else: c.flat([ell(hx + 6.4, hy + 2, 5)], "#2C6C80", clip=g); c.flat([ell(hx + 6.4, hy + 2, 3)], "#FFD45C", clip=g); c.flat([ell(hx + 6.4, hy + 2, 1.5)], "#FFFFFF", clip=g)
    c.flat(cur([(hx - 1, hy - 1, .6), (hx + 1, hy - 4, .8), (hx + 4, hy - 5.4, .6)]), "#9ADCF0", clip=g); c.rivets([(hx + 4, hy - 9), (hx + 4, hy + 9)], BRASS)
    arm(1)
    return c.outline().image()

PLATE_, DEEP_ = "#98A8CC", "#54608C"
def hound(mode="idle", i=0):
    """Cancerbero-1: lomo blindado, púas naranjas, panza de cristal y tres cuellos."""
    c = Canvas(184, 124); b = {"idle": i % 2, "walk": (0, 1, 2, 1)[i % 4], "crouch": 8, "leap": -3, "paddle": (0, 2, 0, -2)[i % 4], "sit": 0, "lie": 20}[mode]; fx, bx, y = 116, 48, 56 + b; st = (.5, 0, -.5, 0)[i % 4] if mode == "walk" else 0; low = mode in ("sit", "lie")
    if mode == "paddle": st = (.9, .3, -.6, .2)[i % 4]
    def paw(px, py, col):
        c.part([loop((px - 10, py), (px - 8, py - 9), (px + 2, py - 12), (px + 12, py - 8), (px + 17, py), n=5)], col, shade=3); [c.part([poly((px + 4 + k * 5, py - 4), (px + 8 + k * 5, py - 3), (px + 9 + k * 5, py + 1), (px + 4 + k * 5, py))], BONE, shade=0) for k in range(3)]
    def leg(hx, a, back):
        o, K = (-7, DEEP_) if back else (6, PLATE_)
        if mode == "sit" and hx == bx: c.part([ell(hx + o + 2, 88, 18, 16)], K, shade=5); c.part([ell(hx + o + 2, 88, 7)], BRASS, shade=1); paw(hx + o + 12, 115, K); return
        if mode == "lie": c.part([cap(hx + o, y + 14, hx + o + 20, 106, 9, 6)], K, shade=3); paw(hx + o + 24, 115, K); return
        if mode == "leap": a = 1.1 if hx == fx else -1
        if mode == "crouch": a = .5 if hx == fx else -.4
        kx, ky = hx + o + sin(a) * 18 - (6 if hx == bx else 0), y + 24; gx, gy = hx + o + sin(a) * 30, 110 - (12 if abs(a) > .8 else 0)
        if mode == "paddle": gy = 100 + sin(i * 1.6 + hx) * 6
        c.part([cap(kx, ky, gx - 1, gy - 6, 5.4, 4.6)], "#7A86AC" if not back else "#48507A", shade=2); c.part([loop((hx + o - 13, y + 1), (hx + o - 4, y - 9), (hx + o + 10, y - 6), (hx + o + 13, y + 6), (kx + 7, ky + 3), (kx - 5, ky + 4), n=5)], K, shade=5); c.part([ell(kx, ky + 1, 5.6)], BRASS, shade=2); paw(gx, gy + 5, K)
    leg(bx, -st, 1); leg(fx, st, 1)
    ty = y - 8 if not low else y + 14; c.part(cur([(bx - 12, ty, 4.6), (bx - 26, ty - 4, 3.8), (bx - 35, ty - 14, 3), (bx - 36, ty - 22, 2.4)]), DEEP_, shade=2); c.part([loop((bx - 41, ty - 22), (bx - 36, ty - 32), (bx - 31, ty - 22), (bx - 36, ty - 19), n=4)], ORANGE, shade=2)
    for k in range(6):
        t = k / 5; px = bx - 2 + (fx - bx - 6) * t; py = (y - 17 - 7 * t) if mode != "sit" else 66 - 34 * t + b; h = 11 - abs(k - 3) * 1.4; c.part([loop((px - 8, py + 5), (px - 6, py - h), (px + 2, py - 3), (px + 8, py + 4), n=4)], ORANGE, shade=2)
    if mode == "sit": P = [(bx - 20, 84), (bx - 8, 64), (bx + 24, 46), (fx - 8, y - 25), (fx + 14, y - 20), (fx + 22, y), (fx + 14, y + 22), (fx - 6, y + 30), (bx + 24, 98), (bx - 8, 103)]
    else: P = [(bx - 22, y - 2), (bx - 12, y - 17), (bx + 16, y - 21), (fx - 8, y - 25), (fx + 14, y - 20), (fx + 23, y - 2), (fx + 14, y + 17), (fx - 10, y + 23), (bx + 24, y + 12), (bx - 14, y + 15)]
    m = c.part([loop(*P, n=6)], PLATE_, shade=9)
    if mode != "sit": c.crease([*cur([(bx + 21, y - 22, .6), (bx + 17, y - 4, .7), (bx + 21, y + 13, .6)]), *cur([(bx + 45, y - 24, .6), (bx + 41, y - 4, .7), (bx + 45, y + 18, .6)])], PLATE_, clip=m)
    for dx, dy in ((12, -44), (24, -14), (18, -30)):
        if mode == "lie": dy = dy * .3 + 16
        a, d = (fx + 4, y - 10), (fx + 4 + dx * .8, y + dy * .8); c.part([cap(*a, *d, 9.4, 7.6)], DEEP_, shade=3); L = hypot(d[0] - a[0], d[1] - a[1]); u, v = (d[0] - a[0]) / L, (d[1] - a[1]) / L
        for t in (.55, .95): q = (a[0] + (d[0] - a[0]) * t, a[1] + (d[1] - a[1]) * t); c.part([cap(q[0] - v * 7, q[1] + u * 7, q[0] + v * 7, q[1] - u * 7, 1.8)], BRASS if t > .9 else "#7A86AC", shade=1)
    c.part([loop((bx + 24, y - 10), (bx + 31, y - 12), (bx + 38, y - 10), (bx + 38, y + 6), (bx + 31, y + 8), (bx + 24, y + 6), n=3)], WHITE, shade=1); c.dot(bx + 30, y - 8, WAX, 3, 12); c.dot(bx + 28, y - 6, WAX, 2, 2); c.dot(bx + 28, y + 3, WAX, 7, 2)
    leg(bx, st, 0); leg(fx, -st, 0)
    X, Y = fx + 5, y - 2; c.part([ell(X, Y, 12.6)], BRASS, shade=2); c.part([ell(X, Y, 9.4)], TEAL if not low else "#6CE0D0", shade=3); c.flat([ell(X, Y, 5)], "#8AF0F0"); c.flat([ell(X, Y, 2.4)], "#FFFFFF"); c.dot(X - 6, Y - 6, "#FFFFFF", 3, 2)
    c.rivets([(bx - 8, y - 8), (bx + 50, y - 16), (bx + 49, y + 12)], PLATE_)
    return c.outline().image()

WATCH_ = ("#FF6A4A", "#FFE07A", "#7AD0FF")
def head(k, mode="look", i=0):
    c = Canvas(72, 56); x, y = 28, 30; j = {"bark": 9, "look": 1, "alert": 3, "rest": 0}[mode]; rest = mode == "rest"; e = WATCH_[k]; K = (PLATE_, "#B0B0C8", "#86A0D4")[k]
    if k == 2:
        for dx, w, q in ((-10, 9, DEEP_), (2, 8, K)): c.part([loop((x + dx - w, y - 5), (x + dx - w - 5, y - 18), (x + dx - 5, y - 29), (x + dx + 4, y - 19), (x + dx + 5, y - 6), n=5)], q, shade=2); c.part([loop((x + dx - w + 3, y - 8), (x + dx - w, y - 18), (x + dx - 4, y - 23), (x + dx + 1, y - 17), (x + dx, y - 8), n=5)], CORAL, shade=1)
    else: c.part([loop((x - 14, y - 4), (x - 16, y - 15), (x - 11, y - 22), (x - 4, y - 13), (x - 2, y - 7), n=5)], DEEP_, shade=2)
    c.part([loop((x - 12, y + 5), (x + 6, y + 6 + j * .4), (x + 22, y + 6 + j), (x + 21, y + 13 + j), (x + 6, y + 15 + j * .6), (x - 8, y + 14), n=5)], DEEP_, shade=3)
    if j > 2: c.flat([poly((x - 2, y + 5), (x + 24, y + 3), (x + 21, y + 8 + j), (x, y + 9 + j * .3))], "#8A2C44"); [c.flat([poly((x + 6 + n * 5, y + 9 + j * (.5 + n * .12)), (x + 9 + n * 5, y + 9 + j * (.5 + n * .12)), (x + 7.4 + n * 5, y + 5 + j * (.5 + n * .12)))], BONE) for n in range(4)]
    c.part([loop((x - 16, y + 4), (x - 13, y - 8), (x - 2, y - 13), (x + 8, y - 10), (x + 16, y - 4), (x + 26, y - 2), (x + 29, y + 4), (x + 24, y + 8), (x + 8, y + 8), (x - 6, y + 12))], K, shade=6)
    for n in range(5): c.flat([poly((x + 5 + n * 4.4, y + 7), (x + 8.8 + n * 4.4, y + 7), (x + 6.8 + n * 4.4, y + 11.6))], BONE)
    if k == 1:
        c.part([loop((x - 2, y - 12), (x + 1, y - 23), (x + 5, y - 20), (x + 8, y - 11), n=4)], K, shade=2); lens(c, x + 5, y - 4, 8.8, e, rim=BRASS, dead=rest)
        if rest: c.part([loop((x - 3, y - 4), (x + 5, y - 13), (x + 13, y - 4), n=4)], K, shade=1)
    else:
        if k == 0: c.part([loop((x - 5, y - 10), (x - 4, y - 23), (x + 1, y - 27), (x + 5, y - 18), (x + 8, y - 8), n=5)], K, shade=2)
        c.part([loop((x - 5, y - 6), (x + 6, y - 6), (x + 15, y - 1), (x + 11, y + 3), (x - 2, y + 2), n=3)], INK, shade=0, light=0)
        if rest: c.dot(x, y - 1, "#7A86AC", 9, 1)
        else: w = 9 if k == 0 else 6; c.dot(x + 1, y - 4, ramp(e)[2], w, 5); c.dot(x + 1, y - 4, e, w, 3); c.dot(x + 4, y - 3, "#FFFFFF", 3, 2)
        c.part([poly((x - 5, y - 8), (x + 6, y - 8), (x + 16, y - 2), (x + 14, y - .6), (x + 5, y - 5))], K, shade=1)
    c.part([loop((x + 22, y - 1), (x + 27, y - 4), (x + 31, y), (x + 27, y + 3), n=4)], "#2C2848", shade=1); c.rivets([(x - 9, y - 1), (x - 8, y + 5)], K)
    if mode == "alert": c.flat([cap(x + 34, y - 24, x + 34, y - 17, 1.7, 1)], e); c.flat([ell(x + 34, y - 12, 1.7)], e)
    return c.outline().image()

def argus(mode="shut", i=0):
    """El Último Argumento: una compuerta con cara de cañón y un sol adentro."""
    c = Canvas(220, 132); x, y = 110, 56; H, S2, dead = "#94607A", "#C07060", mode == "dead"; hot = mode in ("open", "aim")
    c.part([poly((12, 0), (208, 0), (206, 13), (14, 13))], LEAD, shade=3); [c.part([ell(22 + k * 22, 7, 2.4)], BRASS, shade=0, light=1) for k in range(9)]
    m = c.part([loop((40, 13), (110, 11), (180, 13), (197, 34), (199, 58), (186, 92), (152, 109), (110, 112), (68, 109), (34, 92), (21, 58), (23, 34), n=5)], H, shade=10)
    for d in (-1, 1):
        X = lambda v: x + d * v; k = c.part([loop((X(64), 26), (X(84), 22), (X(104), 34), (X(108), 58), (X(102), 80), (X(80), 94), (X(68), 86), (X(74), 58), n=5)], S2, shade=6); c.rivets([(X(80), 28), (X(82), 87)], S2)
        for n in range(3):
            on = mode == "count" and n <= i; yy = 42 + n * 14; c.part([loop((X(80), yy - 5), (X(100), yy - 5), (X(100), yy + 5), (X(80), yy + 5), n=2)], INK, shade=0, light=0); q = "#FF6A4A" if on else "#7A4458"; c.flat([poly((X(82), yy - 3), (X(98), yy - 3), (X(98), yy + 3), (X(82), yy + 3))], ramp(q)[3]); c.flat([poly((X(82), yy - 3), (X(98), yy - 3), (X(98), yy - 1.6), (X(82), yy - 1.6))], ramp(q)[5 if on else 4])
    c.part([ell(x, y, 47, 44.6)], BRASS if not dead else "#8A7468", shade=5); c.part([ell(x, y, 41, 38.6)], "#5A4468", shade=3); c.part([ell(x, y, 37, 35)], INK, shade=0, light=0)
    for k in range(12): a = k * pi / 6 + .26; c.part([ell(x + cos(a) * 44, y + sin(a) * 41.6, 2)], "#FFE48A" if hot else "#8A6242", shade=0, light=1)
    if hot:
        for r, q in ((34, "#D8482C"), (29.6, "#F07A30"), (25, "#FFB03C"), (20.6, "#FFDC6C"), (15 + i, "#FFFFFF")): c.flat([ell(x, y, r, r * .945)], q)
        for k in range(8): a = k * pi / 4 + i * .4; P = lambda q, r: (x + cos(a + q) * r, y + sin(a + q) * r * .945); c.part([poly(P(-.2, 38), P(.2, 38), P(.05, 27))], "#7A5A84", shade=1)
        c.flat([loop((x - 9, y - 9), (x - 4, y - 13), (x + 3, y - 14), (x - 3, y - 10), n=4)], "#FFF6C0")
    else:
        for k in range(6): a = k * pi / 3; P = lambda q, r: (x + cos(a + q) * r, y + sin(a + q) * r * .945); c.part([poly(P(0, 36), P(.35, 36.4), P(.7, 36.4), P(pi / 3, 36), P(1.9, 7))], "#9A7090" if not dead else "#6E6484", shade=3)
        lens(c, x, y, 11, "#FF5A3C" if mode == "count" else "#D07A5A", rim=BRASS if not dead else "#6E6484", dead=dead)
    c.part([loop((58, 104), (66, 99), (154, 99), (162, 104), (152, 123), (110, 126), (68, 123), n=3)], LEAD, shade=4); c.part([loop((79, 105), (141, 105), (141, 119), (79, 119), n=2)], INK, shade=0, light=0); n = {"shut": 0, "count": 1 + i, "open": 6, "aim": 6, "dead": 0}[mode]
    for k in range(6): q = "#FF6A4A" if k < n else "#4A3450"; c.dot(83 + k * 9, 108, q, 7, 8); c.dot(83 + k * 9, 108, ramp(q)[5 if k < n else 4], 7, 1)
    c.rivets([(48, 22), (172, 22), (66, 104), (152, 104)], H)
    return c.outline().image()
