"""Rediseño: la Cantera y Verdín."""
from lindo import *
MODS = ['quarry', 'verdin']
ROCK, ROCK2, PALE = "#A88C74", "#806A60", "#DCC090"
STEEL, DARK, BRASS, YELLOW, WOOD = "#7880A6", "#3C4060", "#D09A3C", "#FFC43C", "#8A5238"
PINK, BONE, CREAM = "#E88C92", "#F2E8D4", "#FFF4E0"

def rock(c, x, y, r, k=0, col=ROCK, shade=4):
    """Piedra con facetas: un plano de luz arriba y otro de sombra abajo."""
    n = 7; P = [(x + cos(i / n * 2 * pi + k) * r * (1, .84, 1.06, .9, 1.02, .84, .96)[(i + k) % n], y + sin(i / n * 2 * pi + k) * r * (.9, 1, .86, .96, .84, 1, .9)[(i + k) % n]) for i in range(n)]
    m = c.part([poly(*P)], col, shade=shade)
    if r > 5:
        t = min(range(n), key=lambda i: P[i][1]); a, b, d = P[t], P[(t + 1) % n], P[t - 1]; q = (x + r * .12, y - r * .2)
        c.on(col, 4, m, poly(a, b, q, d)); c.on(col, 5, m, cap(a[0] + (d[0] - a[0]) * .3, a[1] + (d[1] - a[1]) * .3 + 1.4, a[0] + (d[0] - a[0]) * .8, a[1] + (d[1] - a[1]) * .8 + 1.4, .5))
        s = max(range(n), key=lambda i: P[i][1]); c.on(col, 2, m, poly(P[s], P[(s + 1) % n], (x - r * .1, y + r * .35), P[s - 1]))
    return m

def boots(c, x, y, col="#6A4634"):
    c.part([loop((x - 4, y), (x - 4, y - 5), (x + 2, y - 5.4), (x + 7, y - 2), (x + 7, y), n=4)], col, shade=2)

def mole(mode="idle", i=0):
    c = Canvas(52, 34); F, S = "#7A5C80", PINK; bob = (0, 1)[i % 2] if mode in ("idle", "listen") else 0; step = (4, 0, -4, 0)[i % 4] if mode == "run" else 0; rise = 4 if mode == "listen" else 0
    c.part(cur([(9, 24, 1.5), (4, 23, 1.2), (3, 18 + bob, .5)]), S, shade=0)
    def paw(x, d, far):
        q = "#B8707C" if far else S; c.part([cap(x, 25, x + d * .6, 29, 2.8, 2.2)], F if not far else "#5C4466", shade=1); c.part([loop((x + d - 4, 33), (x + d - 3, 29), (x + d + 3, 28), (x + d + 7, 31), (x + d + 7, 33), n=3)], q, shade=1)
        for k in (1, 4): c.dot(x + d + k, 31, ramp(q)[0], 1, 2)
        c.dot(x + d + 7, 32, CREAM, 2, 1)
    paw(18, step, True); paw(34, -step, True)
    m = c.part([loop((6, 25), (9, 15 + bob), (19, 11.6 + bob), (29, 13 + bob), (34, 21), (31, 29), (18, 31), (9, 29))], F, shade=7); c.on("#A888A8", 3, m, loop((12, 32), (18, 27), (28, 27), (32, 32), n=4))
    hx, hy = 32 + (2 if mode == "run" else 0), 18 + bob * .5 - rise; wide = {"listen": 6.4, "run": 3.4, "bite": 3.4}.get(mode, 4.8); e = 3 if mode == "listen" else 1
    c.part([ell(hx + 2, hy - 7 - e, wide * .8, wide)], "#5C4466", shade=1); c.flat([ell(hx + 2.6, hy - 6.6 - e, wide * .44, wide * .6)], "#B8707C")
    sx, sy = hx + 12, hy + 3 - (3 if mode == "bite" else 0)
    if mode == "bite":
        c.part([loop((hx + 2, hy + 6), (hx + 8, hy + 8), (hx + 14, hy + 9), (hx + 12, hy + 12), (hx + 3, hy + 11), n=3)], F, shade=1); c.flat([poly((hx + 4, hy + 2), (hx + 14, hy + 1), (hx + 13, hy + 9), (hx + 4, hy + 8))], "#7A2A48"); c.dot(hx + 11, hy + 6, CREAM, 2, 3)
    h = c.part([loop((hx - 9, hy), (hx - 6, hy - 7), (hx + 1, hy - 7), (hx + 7, hy - 3), (sx, sy - 2.6), (sx, sy + 2), (hx + 6, hy + 6), (hx - 2, hy + 8), (hx - 8, hy + 6))], F, shade=5)
    c.part([ell(hx - 5, hy - 6 - e, wide * .86, wide)], F, shade=1); c.flat([ell(hx - 4.4, hy - 5.6 - e, wide * .5, wide * .64)], S)
    if mode == "bite": c.dot(hx + 8, hy + 3, CREAM, 2, 3)
    c.part([cap(sx, sy, sx + cos(a) * 3.8, sy + sin(a) * 3.8, 1.5, .7) for a in [j * 2 * pi / 6 + i * .3 for j in range(6)]], S, shade=0); c.flat([ell(sx, sy, 1.5)], "#FFD8D8")
    c.flat(cur([(hx + 1, hy - 1.4, .6), (hx + 3, hy - .2, .7), (hx + 5.4, hy - 1, .6)]), INK)      # ojo cerrado: es ciego
    c.dot(hx + 2, hy + 2, S, 2, 1)
    return c.outline().image()

def golem(mode="run", i=0):
    c = Canvas(56, 52); B = "#E08058"; s = (0, 1, 0, -1)[i % 4]; step = (3, 0, -3, 0)[i % 4] if mode == "run" else 0
    if mode == "bare":
        for x, d in ((20, -step), (34, step)): c.part([cap(x, 40, x + (i % 2 * 4 - 2), 48, 2.4, 1.8), cap(x + (i % 2 * 4 - 2), 49, x + (i % 2 * 4), 49, 1.8)], B, shade=1)
        c.part(cur([(20, 29, 1.6), (17, 23 - s, 1.3), (19, 17 - s * 2, .8)]), B, shade=0); c.part(cur([(16, 31, 1.6), (10, 28, 1.3), (9, 21 + s * 2, .8)]), B, shade=0)
        m = c.part([loop((13, 38 + s), (16, 30 + s), (26, 26 + s), (36, 28 + s), (42, 36 + s), (38, 44 + s), (26, 46 + s), (16, 44 + s))], B, shade=7); c.on("#FFD0A8", 3, m, loop((20, 48), (24, 40 + s), (36, 40 + s), (40, 48), n=4))
        for x in (26, 34): c.part([ell(x + 2, 34 + s, 3.6, 4)], CREAM, shade=0, light=0); c.dot(x + 2, 33 + s, INK, 2, 4); c.dot(x + 2, 33 + s, "#FFFFFF")
        c.flat([ell(35, 42 + s, 2, 1.8)], "#6A2438"); return c.outline().image()
    lift = -6 if mode == "throw" else 0
    for x, d, q in ((36, step, ROCK2), (18, -step, ROCK)): c.part([cap(x, 40, x + d, 46, 3.4)], ROCK2, shade=1); c.part([loop((x + d - 6, 50.6), (x + d - 5, 45), (x + d + 1, 43), (x + d + 7, 46), (x + d + 8, 50.6), n=2)], q, shade=2)
    rock(c, 18, 20 + s * .5, 9, 1, ROCK2, 3); rock(c, 28, 30 + s * .5, 17, 2, ROCK, 6); rock(c, 35, 14 + s * .5, 9, 3, PALE, 3); rock(c, 11, 34 + s * .4, 6, 4, PALE, 2)
    for q, w in (("#B8661E", 1.5), (YELLOW, .9)): c.flat([*cur([(17, 30, w), (22, 34, w), (21, 40, w), (26, 45, w * .5)]), *cur([(13, 17, w), (18, 21, w), (17, 26, w * .5)])], q)
    c.flat([loop((28, 27 + s * .5), (31, 21.6 + s * .5), (39, 21.6 + s * .5), (42.6, 27 + s * .5), (39, 33 + s * .5), (31, 33 + s * .5), n=4)], INK)
    for x in (31, 37): h = 4 if mode != "idle" else 3; c.dot(x, 25 + s * .5, "#FFB03A", 3, h); c.dot(x + 1, 25 + s * .5, "#FFF0B0", 1, h - 1)
    c.part([cap(40, 34, 43, 34 + lift, 3)], B, shade=1); rock(c, 45, 33 + lift, 7, 0, ROCK, 2); c.part([ell(32, 7.6 + s * .5, 4, 1.8)], "#7CB850", shade=1)
    if mode == "throw": rock(c, 41, 8 - i, 6.4, 2, PALE, 2)
    return c.outline().image()

def echobat(mode="idle", i=0):
    c = Canvas(56, 38); S, W, E = "#8468C8", "#5A469C", "#F0A0D0"; f = (-9, -2, 6, -2)[i % 4] if mode != "dizzy" else 9; x, y = 28, 20 + (2 if mode == "dizzy" else 0); big = 1.35 if mode == "screech" else 1
    for s in (-1, 1):
        el, tip = (x + s * 14, y - 8 + f), (x + s * 26, y - 3 + f)
        w = c.part([poly((x + s * 4, y - 3), el, tip, (x + s * 22, y + 1 + f * .8), (x + s * 20, y + 6 + f * .6), (x + s * 16, y + 2 + f * .5), (x + s * 12.6, y + 9 + f * .3), (x + s * 9, y + 4), (x + s * 5, y + 8))], W, shade=2)
        for q in ((x + s * 20, y + 5 + f * .6), (x + s * 12.6, y + 8 + f * .3)): c.crease([cap(*el, *q, .5)], W, clip=w)
        c.part([cap(x + s * 5, y - 2, *el, 1.5, 1.2), cap(*el, *tip, 1.2, .5)], S, shade=0)
    for s in (-1, 1):
        c.part([loop((x + s * 1, y - 4), (x + s * 3 * big, y - 15 * big + 1), (x + s * 6.4 * big, y - 18 * big + 1), (x + s * 10.4 * big, y - 12 * big), (x + s * 7, y - 2), n=4)], S, shade=2); c.flat([loop((x + s * 3, y - 5), (x + s * 4.6 * big, y - 13 * big + 1), (x + s * 6.6 * big, y - 15 * big + 1), (x + s * 8.6 * big, y - 11 * big), (x + s * 5.8, y - 4), n=4)], E)
    c.part([ell(x, y + 2, 6.6, 7.6)], S, shade=3); c.flat([ell(x, y + 6, 3.6, 3)], ramp("#C8B0EC")[3])
    if mode == "dizzy":
        for ex in (x - 4, x + 3): c.flat([cap(ex - 1.6, y - 2.6, ex + 1.6, y + .6, .6), cap(ex + 1.6, y - 2.6, ex - 1.6, y + .6, .6)], CREAM)
        c.flat([cap(x - 2, y + 5, x + 2, y + 5, .7)], INK)
    else:
        for ex in (x - 5, x + 1): c.dot(ex, y - 3, INK, 4, 5); c.dot(ex, y - 2, "#FFE07A", 3, 3); c.dot(ex + 1, y - 2, INK, 1, 2)
        if mode == "screech": c.flat([ell(x, y + 5, 3.6, 3.4)], INK); c.flat([ell(x, y + 6.6, 2, 1.4)], "#E8607C"); c.dot(x - 2, y + 2, CREAM, 1, 2); c.dot(x + 1, y + 2, CREAM, 1, 2); c.flat(cur([(x + 14 + i * 3, y - 4, .8), (x + 17 + i * 3, y + 2, .9), (x + 14 + i * 3, y + 9, .8)]), "#FFE6B0")
        else: c.dot(x - 1, y + 4, INK, 3, 1); c.dot(x - 1, y + 5, CREAM); c.dot(x + 1, y + 5, CREAM)
    return c.outline().image()

def prospector(mode="idle", i=0):
    c = Canvas(64, 64); O = "#D07C3C"; s = (0, .6)[i % 2]; step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; d_ = 7 if mode == "plant" else 0
    for x, d, far in ((34, step, 1), (27, -step, 0)):
        q = "#96562E" if far else O; c.part([cap(x, 44 + d_ * .5, x + d * .6 + 1, 51 + d_ * .3, 3.8, 3.2), cap(x + d * .6 + 1, 51 + d_ * .3, x + d, 57, 3.2, 2.8)], q, shade=2); boots(c, x + d, 62, "#6A4634" if not far else "#4A3230")
    c.part([loop((14, 27 + d_ + s), (18, 23 + d_ + s), (24, 24 + d_ + s), (25, 43 + d_ + s), (18, 45 + d_ + s), (14, 41 + d_ + s), n=4)], "#5E8C9C", shade=3); c.part([cap(14, 34 + d_ + s, 25, 34 + d_ + s, 1.4)], YELLOW, shade=0); c.part([cap(17, 23 + d_ + s, 20, 20 + d_ + s, 1.4)], BRASS, shade=0)
    m = c.part([loop((20, 48 + d_), (21, 34 + d_ + s), (24, 26 + d_ + s), (33, 24 + d_ + s), (40, 27 + d_ + s), (42, 36 + d_ + s), (43, 48 + d_), (31, 50 + d_))], O, shade=6)
    c.on("#FFE08A", 3, m, poly((18, 43 + d_), (46, 43 + d_), (46, 45 + d_), (18, 45 + d_))); c.part([cap(21, 39 + d_, 42, 39 + d_, 1.7)], "#6A4634", shade=0); c.part([ell(33, 39 + d_, 2)], BRASS, shade=0)
    for x in (24, 38): c.part([poly((x - 2, 40 + d_), (x + 3, 40 + d_), (x + 3, 45 + d_), (x - 2, 45 + d_))], "#96703A", shade=0)
    y = 16 + d_ + s
    c.part([ell(33, y, 11.8, 11.4)], BRASS, shade=4); c.part(cur([(23, y + 9, 1.8), (33, y + 11.4, 2.2), (42, y + 8, 1.8)]), BRASS, shade=1); c.rivets([(24, y - 4), (24, y + 4)], BRASS)
    c.part([ell(37.4, y + .6, 8, 7.8)], "#96682C", shade=1); c.flat([ell(37.4, y + .6, 6.2, 6)], "#14263C"); c.flat(cur([(33, y - 1, .6), (35, y - 4, .8), (38, y - 4.6, .6)]), "#7CB8D8")
    for ex in (36, 40): c.dot(ex, y - 1, "#FFC860", 2, 4); c.dot(ex, y - 1, "#FFF6D0", 1, 2)
    c.part([poly((29, y - 10), (30, y - 14), (37, y - 14), (38, y - 10))], DARK, shade=0); c.part([ell(35.4, y - 12.4, 3)], CREAM, shade=1)
    hand = {"swing": (24, 16), "swing2": (52, 44), "plant": (46, 52), "run": (46, 40), "idle": (45, 40)}[mode]; sh = (36, 30 + d_)
    if mode != "plant":
        tip = {"swing": (12, 4), "swing2": (60, 56)}.get(mode, (52, 24)); c.part([cap(hand[0] - (tip[0] - hand[0]) * .4, hand[1] - (tip[1] - hand[1]) * .4, *tip, 1.4)], WOOD, shade=1)
        a = {"swing": 2.4, "swing2": -.7}.get(mode, 0); u, v = cos(a), sin(a); L = hypot(tip[0] - hand[0], tip[1] - hand[1]); px, py = (tip[0] - hand[0]) / L, (tip[1] - hand[1]) / L
        c.part(cur([(tip[0] - u * 10 - px * 4, tip[1] - v * 10 + 2 - py * 4, .4), (tip[0] - u * 5, tip[1] - v * 5 + 1, 1.6), (tip[0], tip[1], 2.2), (tip[0] + u * 5, tip[1] + v * 5 + 1, 1.6), (tip[0] + u * 10 - px * 4, tip[1] + v * 10 + 2 - py * 4, .4)]), "#B4C0DC", shade=1); c.part([ell(*tip, 2)], BRASS, shade=0)
    c.part([cap(*sh, (sh[0] + hand[0]) / 2 - 1, (sh[1] + hand[1]) / 2 + 2, 3.4, 3), cap((sh[0] + hand[0]) / 2 - 1, (sh[1] + hand[1]) / 2 + 2, *hand, 3, 2.4)], O, shade=1); c.part([ell(*hand, 3)], "#6A4634", shade=1)
    return c.outline().image()

def dangler(mode="hang", i=0):
    c = Canvas(44, 46); R = "#94786C"
    if mode in ("hang", "fall"):
        s = i % 2 * .8; m = c.part([poly((6 - s, 0), (38 + s, 0), (34, 7), (31, 9), (30, 18), (27, 21), (26, 32), (22, 45.6), (18, 31), (16, 21), (13, 17), (12, 8), (8, 6))], R, shade=5)
        c.crease([*cur([(18, 2, .6), (19, 12, .6), (17.4, 24, .5)]), *cur([(28, 2, .6), (25, 14, .6), (25, 28, .5)])], R, clip=m); c.on(R, 5, m, *cur([(13, 3, .6), (15, 12, .7), (17, 22, .4)])); c.on(R, 2, m, poly((27, 0), (40, 0), (22, 46), (23, 30)))
        for ex in (15, 24):
            if mode == "fall": c.dot(ex, 11, INK, 5, 5); c.dot(ex + 1, 12, "#FFD070", 3, 3); c.dot(ex + 2, 12, INK, 1, 3)
            else: c.dot(ex + 1, 14, INK, 4, 1)
        return c.outline().image()
    s = (3, 0, -3, 0)[i % 4]
    for k, x in enumerate((9, 17, 26, 34)): q = s if k % 2 else -s; c.part([cap(x + 1, 34, x + q * .5 + (x - 22) * .16, 39, 1.8, 1.5), cap(x + q * .5 + (x - 22) * .16, 39, x + q, 44, 1.5, .6)], "#F09858", shade=1)
    m = c.part([poly((22, 1.6), (26, 13), (30, 15), (32, 22), (37, 25), (39, 36), (33, 38.6), (22, 37.6), (11, 38.6), (5, 36), (7, 26), (12, 23), (14, 15), (18, 12))], R, shade=6)
    c.on(R, 5, m, *cur([(21, 6, .6), (17, 16, .8), (11, 26, .6)])); c.on(R, 2, m, poly((23, 2), (27, 20), (29, 40), (42, 40), (36, 22))); c.crease(cur([(13, 24, .5), (15, 30, .6), (12, 37, .5)]), R, clip=m)
    for ex in (17, 26): c.dot(ex, 26, INK, 6, 6); c.dot(ex + 1, 27, "#FFD070", 4, 4); c.dot(ex + 3, 28, INK, 2, 3); c.dot(ex + 1, 27, "#FFFFFF")
    c.flat([poly((19, 34), (22, 35), (24, 34), (27, 35), (30, 34), (30, 35.6), (19, 35.6))], INK)
    return c.outline().image()

def listener(mode="idle", i=0):
    c = Canvas(62, 62); G, D = "#80A094", "#587468"; lt = "#FF7A5A" if mode == "alarm" else "#8CF0CC"; s = i % 2 * .7; t = 2 if mode == "alarm" else 0
    c.part([loop((17, 61), (20, 50), (42, 50), (45, 61), n=2)], D, shade=3); c.part([cap(18, 60, 44, 60, 1.4)], DARK, shade=0)
    c.part([cap(40, 30 + s, 47, 39, 3, 2.6), cap(47, 39, 45, 48, 2.6, 3)], D, shade=1); c.part([ell(45, 49, 3.4)], BRASS, shade=1)
    m = c.part([loop((18, 52), (18, 38), (21, 28 + s), (31, 25 + s), (41, 28 + s), (44, 38), (44, 52), (31, 54))], G, shade=7)
    b = c.mask([poly((10, 43), (50, 43), (50, 48), (10, 48))]) & m; c.paint(b, ramp(YELLOW)[3]); c.flat([poly((x + 3, 42), (x + 7, 42), (x + 3, 49), (x - 1, 49)) for x in range(14, 46, 8)], INK, clip=b)
    c.rivets([(22, 31 + s), (38, 31 + s)], G); c.part([ell(31, 35 + s, 5)], BRASS, shade=1); c.flat([ell(31, 35 + s, 3.4)], INK); c.flat([ell(31, 35 + s, 2.4)], lt); c.dot(30, 33 + s, "#FFFFFF")
    c.part([cap(21, 30 + s, 14, 39, 3.2, 2.8), cap(14, 39, 16, 48, 2.8, 3)], G, shade=1); c.part([ell(16, 49, 3.4)], BRASS, shade=1); c.part([ell(21, 30 + s, 4)], G, shade=1)
    c.part([cap(28, 27 + s, 28, 19 + s, 3)], DARK, shade=1)
    h = c.part([loop((17, 13 + s), (20, 10 + s), (30, 10.6 + s), (40, 6 - t * .5 + s), (47, 1 - t + s), (48, 27 + t + s), (40, 22 + t * .5 + s), (30, 19 + s), (20, 19.6 + s), (17, 17 + s), n=4)], BRASS, shade=5); c.crease(cur([(31, 10, .5), (32.4, 15 + s, .5), (31, 20 + s, .5)]), BRASS, clip=h)
    c.part([ell(48, 14 + s, 5, 12.6 + t)], "#F8CC70", shade=1); c.flat([ell(49, 14 + s, 3.4, 10 + t)], "#4A2638"); c.flat([ell(49.4, 14 + s, 2, 5)], lt); c.flat([ell(49.6, 13.4 + s, .9, 2.4)], "#FFFFFF")
    if mode == "alarm": c.flat(cur([(55 + i % 2 * 2, 5, .8), (58 + i % 2 * 2, 14, 1), (55 + i % 2 * 2, 23, .8)]), "#FFE6B0")
    return c.outline().image()

def heap(mode="idle", i=0):
    c = Canvas(98, 82); S, B = "#F0946C", "#FFD8B4"; s = (0, 1, 0, -1)[i % 4]
    def eyes(p, w=6, h=7):
        for x, y in p: c.part([ell(x + w / 2, y + h / 2, w / 2 + .8, h / 2 + .6)], CREAM, shade=0, light=0); c.dot(x + w // 2, y + 2, INK, 3, h - 3); c.dot(x + w // 2, y + 2, "#FFFFFF")
    if mode in ("bare", "gather"):
        step = (5, 0, -5, 0)[i % 4] if mode == "bare" else 0
        for k, x in enumerate((38, 46, 55, 63)): q = step if k % 2 else -step; c.part([cap(x, 68, x + q * .6, 73, 2.4, 2), cap(x + q * .6, 73, x + q, 79, 2, .8)], S, shade=0)
        t = c.part(cur([(50, 62 + s, 9), (38, 64 + s, 8.4), (27, 60 - s, 6.6), (22, 52 - s, 4.6), (26, 46 - s, 2.6)]), S, shade=5)
        for x, y in ((44, 60 + s), (35, 61 + s), (27, 56 - s)): c.crease(cur([(x - 2, y - 7, .5), (x + 1, y, .5), (x - 1, y + 8, .5)]), S, clip=t)
        for x in (56, 65): c.part([cap(x, 52 + s, x + 1, 41 + s, 2, 2)], S, shade=1)
        m = c.part([loop((42, 62 + s), (46, 51 + s), (57, 47 + s), (68, 51 + s), (72, 61 + s), (66, 71 + s), (55, 73 + s), (46, 70 + s))], S, shade=8); c.on(B, 3, m, loop((50, 76 + s), (54, 66 + s), (62, 64 + s), (70, 68 + s), (66, 78 + s), n=4))
        eyes(((53, 34 + s), (63, 35 + s)))
        if mode == "gather":
            c.part([cap(48, 58, 40, 46 - s * 2, 3, 2.4)], S, shade=1); c.part([cap(66, 58, 76, 46 + s * 2, 3, 2.4)], S, shade=1); rock(c, 38, 40 - s * 2, 6.6, 1, ROCK, 2); rock(c, 78, 40 + s * 2, 6, 2, PALE, 2); c.flat(cur([(58, 62 + s, .6), (61, 64 + s, .7), (65, 62 + s, .6)]), "#7A2E44")
        else: c.flat([ell(62, 63 + s, 3, 2.6)], "#7A2E44"); c.part([cap(48, 58, 40, 50 + s * 2, 2.8, 2)], S, shade=1); c.part([cap(66, 60, 76, 52 - s * 2, 2.8, 2)], S, shade=1)
        return c.outline().image()
    if mode in ("roll", "curl"):
        a = i * pi / 2 if mode == "roll" else 0; x, y = 49, 48 if mode == "roll" else 50; c.part([ell(x, y, 28.6)], "#5C4A50", shade=3)
        for k in range(7):
            t = a + k * 2 * pi / 7; rock(c, x + cos(t) * 19, y + sin(t) * 18.4, 11.4 - k % 2, k, (ROCK, PALE, ROCK2, ROCK, PALE, ROCK, ROCK2)[k], 3)
        rock(c, x, y, 11, 2, ROCK2, 3)
        if mode == "curl": c.flat([loop((50, 50), (54, 45), (64, 45), (69, 50), (64, 55), (54, 55), n=4)], INK); eyes(((53, 47), (61, 47)), 5, 5)
        return c.outline().image()
    lift = -7 if mode == "raise" else 0; tl = s if mode == "dizzy" else 0; q = s * .6
    for k, x in enumerate((26, 38, 58, 70)): d = 3 if k % 2 else -3; c.part([cap(x, 66, x + d * .4, 73, 3, 2.6), cap(x + d * .4, 73, x + d, 79, 2.6, 1)], S, shade=1)
    rock(c, 52 + tl * 1.4, 12 + q + lift * .4, 8.4, 1, ROCK2); rock(c, 48, 50 + q, 32, 2, ROCK2, 9)
    for x, y, r, k, col in ((67, 30, 14.4, 2, ROCK), (24, 40, 14.4, 1, ROCK), (42, 25, 15.4, 3, PALE), (77, 50, 11, 0, ROCK2), (18, 60, 11, 4, PALE)): rock(c, x + tl * 1.4, y + q + lift * .4, r, k, col, 5)
    for col, w in (("#B8661E", 1.7), (YELLOW, 1)): c.flat([*cur([(33, 21, w), (38, 28, w), (36, 34, w), (41, 39, w * .5)]), *cur([(17, 34, w), (23, 40, w), (21, 48, w * .5)]), *cur([(62, 24, w), (68, 29, w), (66, 35, w * .5)])], col)
    c.part([ell(28, 26 + q, 5, 2)], "#7CB850", shade=1); c.part([ell(72, 18 + q, 4.4, 2)], "#7CB850", shade=1)
    c.flat([loop((42, 54 + q), (47, 45 + q), (58, 43 + q), (69, 45 + q), (74, 54 + q), (68, 63 + q), (57, 65 + q), (47, 63 + q), n=5)], INK); c.flat([loop((46, 60 + q), (52, 56 + q), (64, 56 + q), (70, 60 + q), (64, 64 + q), (52, 64 + q), n=4)], ramp("#6A3440")[3])
    if mode == "dizzy":
        for ex in (51, 61): c.flat([cap(ex - 1, 49 + s, ex + 5, 56 + s, .9), cap(ex + 5, 49 + s, ex - 1, 56 + s, .9)], CREAM)
    else: eyes(((51, 48 + q), (61, 48 + q)), 6, 8)
    for d, x in ((-1, 14), (1, 86)): c.part([cap(x - d * 8, 56, x + d * 2, 62 + lift * 5, 4.4, 5)], S, shade=2); rock(c, x + d * 3, 64 + lift * 6, 9.4, 2, ROCK, 3)
    return c.outline().image()

def awoken(mode="run", i=0):
    c = Canvas(140, 80); H, P = "#5E9484", "#A4CCB4"; k = i % 4
    c.part([loop((18, 68), (22, 60), (34, 58), (78, 58), (90, 60), (94, 68), (88, 77), (76, 78.4), (36, 78.4), (24, 77), n=4)], "#34344E", shade=3)
    for x in range(26, 90, 12): X = x + k * 3 % 12; c.part([ell(X, 69, 5)], STEEL, shade=1); c.part([ell(X, 69, 1.8)], BRASS, shade=0)
    m = c.part([loop((8, 44), (10, 30), (20, 17), (40, 13), (72, 13), (90, 19), (99, 32), (99, 52), (92, 60), (20, 61), (10, 57))], H, shade=10)
    c.crease(cur([(47, 13, .7), (49, 30, .7), (46, 50, .7)]), H, clip=m); b = c.mask([poly((44, 50), (99, 50), (99, 56), (44, 56))]) & m; c.paint(b, ramp(YELLOW)[3]); c.flat([poly((x + 5, 49), (x + 11, 49), (x + 6, 57), (x, 57)) for x in range(42, 98, 11)], INK, clip=b)
    c.part([loop((16, 40), (19, 25), (28, 19), (43, 18), (44, 40), (30, 43), n=4)], P, shade=4)
    for y in (25, 30, 35): c.part([cap(24, y, 38, y - 1, 1.1)], DARK, shade=0)
    c.part([loop((3, 48), (4, 38), (14, 37), (15, 50), n=3)], DARK, shade=2); c.part([cap(4, 38, 14, 37.4, 1.4)], BRASS, shade=0); c.part([cap(28, 18, 28, 8, 2.4)], DARK, shade=1); c.part([cap(25, 7, 31, 7, 1.4)], BRASS, shade=0)
    if mode == "stuck":
        w = i % 2; c.part([loop((44, 18), (48, 4 + w), (56, 1 + w), (80, 2 + w), (87, 6 + w), (82, 18), n=4)], P, shade=4); c.part([poly((47, 18), (83, 17), (81, 43), (49, 44))], INK, shade=0); lens(c, 65, 30, 12.6, "#FF7A44", BRASS)
        for x, y in ((51, 23), (77, 23), (52, 39), (77, 38)): c.flat([cap(x, y, x + (65 - x) * .2, y + (30 - y) * .3, .9)], "#FFD45C")
    else:
        c.part([loop((50, 38), (50, 22), (56, 16), (78, 15), (86, 21), (88, 36), (80, 41), (58, 41), n=4)], P, shade=5); L = "#8CF8D0" if mode != "dig" else "#FFB04A"
        for x in (60, 74):
            c.part([ell(x, 28, 6.2)], DARK, shade=1); c.flat([ell(x, 28, 4.6)], INK); c.flat([ell(x + .8, 28, 3.6)], ramp(L)[2]); c.flat([ell(x + .8, 27.6, 2.6)], L); c.dot(x - 1, 25, "#FFFFFF", 2, 2)
        c.part([poly((54, 19 + (mode == "dig") * 0), (67, 22 + (mode == "dig") * 2), (67, 25 + (mode == "dig") * 2), (53, 22))], H, shade=0); c.part([poly((81, 19), (68, 22 + (mode == "dig") * 2), (68, 25 + (mode == "dig") * 2), (82, 22))], H, shade=0)
    c.part([loop((95, 22), (100, 17), (106, 17), (107, 65), (100, 65), (95, 60), n=3)], BRASS, shade=3)
    d = c.part([loop((105, 14), (112, 20), (126, 32), (138.6, 41), (126, 50), (112, 62), (105, 68), n=3)], "#B4C0DC", shade=7)
    for j in range(5):
        t = ((j + (k * .25 if mode != "stuck" else 0)) % 5) / 5; x = 103 + t * 34; h = 27 * (1 - t); c.crease(cur([(x - 1, 41 - h, 1), (x + 5, 41 - h * .1, 1.2), (x + 4, 41 + h, 1)]), "#B4C0DC", clip=d); c.on("#B4C0DC", 5, d, *cur([(x + 1.6, 41 - h, .5), (x + 7, 41 - h * .3, .5)]))
    c.rivets([(14, 52), (24, 55), (36, 55), (92, 30), (92, 44)], H)
    return c.outline().image()

GREEN, BLUE, WHITE = "#74DC48", "#44B4F0", "#F4ECD8"; LIQ = {"green": GREEN, "blue": BLUE, "white": WHITE}; GLASS = "#C4ECE8"
def vial(color, mode="run", i=0):
    c = Canvas(34, 44); Q = LIQ[color]; t = ramp(Q); step = (4, 0, -4, 0)[i % 4] if mode == "run" else 0; lift = -5 if mode == "hop" else 0; y = 24 + (0, 1)[i % 2] + lift
    for x, d in ((21, step), (13, -step)): c.part([cap(x, 34 + lift, x + d * .7, 39 + lift * .4, 1.7, 1.5)], DARK, shade=0); c.part([loop((x + d * .7 - 2.4, 43 + lift * .4), (x + d * .7 - 2, 39.6 + lift * .4), (x + d * .7 + 2, 39.4 + lift * .4), (x + d * .7 + 5, 42 + lift * .4), (x + d * .7 + 5, 43 + lift * .4), n=3)], "#C84C44", shade=1)
    m = c.part([loop((12, y - 13), (22, y - 13), (22, y - 8), (27, y - 2), (29, y + 5), (26, y + 11), (17, y + 12), (8, y + 11), (5, y + 5), (7, y - 2), (12, y - 8), n=4)], GLASS, shade=3)
    top = y + (1 if mode != "hop" else -2); L = c.mask([loop((13, y - 8), (21, y - 8), (25.6, y - 1), (27.4, y + 5), (25, y + 9.6), (17, y + 10.6), (9, y + 9.6), (6.6, y + 5), (8.4, y - 1), n=4)]) & c.mask([poly((0, top - 1), (17, top), (34, top - 1), (34, 44), (0, 44))])
    c.paint(L, t[3]); c.paint(L & ~shift(L, 0, 1), t[5]); c.paint(L & (~shift(L, 0, -3) | ~shift(L, -2, 0)), t[2])
    for k, (bx, by) in enumerate(((11, 6), (24, 5), (19, 8))):
        if color == "green": c.flat([ell(bx, y + by - (i + k) % 3, 1.3)], t[5], clip=L)
        elif color == "blue": c.flat(cur([(bx - 3, y + by, .5), (bx - 1, y + by - 1, .5), (bx + 1, y + by, .5), (bx + 3, y + by - 1, .5)]), t[5], clip=L)
        else: c.dot(bx, y + by, "#C8B490", 2, 2)
    c.part([poly((10, y - 18), (24, y - 18), (23, y - 12), (11, y - 12))], "#C88A54", shade=2); c.part([cap(11.4, y - 11.4, 22.6, y - 11.4, 1.1)], GLASS, shade=0)
    c.flat(cur([(9, y + 5, .7), (9, y, .8), (13, y - 6, .6)]), "#FFFFFF")
    for ex in (15, 21): c.dot(ex, y - 3, INK, 4, 5); c.dot(ex, y - 3, "#FFFFFF", 3, 4); c.dot(ex + 1, y - 2, INK, 2, 3); c.dot(ex + 1, y - 2, "#FFFFFF")
    if mode == "hop": c.flat([ell(20, y + 4, 2, 1.8)], INK)
    elif mode == "warn": c.flat([cap(17, y + 5, 23, y + 4, .7)], INK)
    else: c.flat(cur([(17, y + 3.6, .5), (20, y + 5, .6), (23, y + 3.4, .5)]), INK)
    return c.outline().image()

def twin(mode="run", i=0, other=False):
    c = Canvas(50, 54); F, S = ("#D084C4", "#FFD8EC") if other else ("#58BCA0", "#D4F8DC"); D = ramp(F); step = (5, 0, -5, 0)[i % 4] if mode == "run" else 0; bob = (0, 1)[i % 2]; far = "#9A5898" if other else "#3A8A80"
    if mode == "down":
        c.part(cur([(10, 47, 3), (4, 49, 2), (1.6, 45, .6)]), F, shade=1); c.part([loop((8, 50), (12, 42), (24, 38), (34, 42), (38, 50), n=5)], F, shade=6); c.part([loop((29, 44), (32, 37), (40, 36), (47, 42), (45, 49), (34, 50), n=5)], F, shade=4); c.flat([cap(36, 40, 40, 44, .8), cap(40, 40, 36, 44, .8)], INK); c.part([cap(24, 49, 32, 51, 2, 1.6)], F, shade=0); return c.outline().image()
    lean = {"warn": -4, "lunge": 6}.get(mode, 0)
    c.part(cur([(16 + lean * .3, 41 + bob, 4), (8, 45 + bob, 2.6), (3, 40 + bob, 1.6), (5, 35 + bob, .5)]), F, shade=2)
    def leg(x, d, q): kx = x + d * .8 + lean * .3; c.part([cap(x, 40, kx, 48, 3.8, 2.6)], q, shade=1); c.part([loop((kx - 3, 53), (kx - 3, 49), (kx + 3, 48.6), (kx + 8, 51.4), (kx + 8, 53), n=3)], q, shade=1); c.dot(kx + 5, 52, S); c.dot(kx + 7, 52, S)
    leg(29, step, far)
    arm = {"warn": (-9, 20), "lunge": (17, 26)}.get(mode, (10, 38)); ax, ay = 27 + lean * .5, 28
    if mode == "pull": c.part([cap(28, 29, 38, 36, 3, 2.6), cap(38, 36, 45, 40, 2.6, 2)], far, shade=1)
    m = c.part([loop((14 + lean * .3, 38 + bob), (16 + lean * .5, 27 + bob), (24 + lean * .7, 22 + bob), (32 + lean * .6, 27 + bob), (35 + lean * .4, 37 + bob), (30 + lean * .2, 44 + bob), (19 + lean * .2, 44 + bob))], F, shade=7); c.on(S, 3, m, loop((24 + lean * .4, 47 + bob), (24 + lean * .5, 34 + bob), (30 + lean * .6, 29 + bob), (38, 34 + bob), (36, 46 + bob), n=4))
    leg(19, -step, F); hx, hy = 29 + lean, 17 + bob
    if other: c.part(cur([(hx - 3, hy - 6, 2.8), (hx - 8, hy - 11, 1.9), (hx - 7, hy - 17, .5)]), "#FFE8B8", shade=1)
    else: c.part([loop((hx - 1, hy - 7), (hx - 5, hy - 17), (hx - 10, hy - 15), (hx - 8, hy - 4), n=4)], F, shade=2); c.flat([loop((hx - 3, hy - 7), (hx - 5.4, hy - 14), (hx - 8, hy - 13), (hx - 7, hy - 6), n=3)], S)
    if mode == "lunge": c.part([loop((hx + 2, hy + 6), (hx + 9, hy + 7), (hx + 13, hy + 9), (hx + 8, hy + 12), (hx, hy + 11), n=3)], F, shade=1); c.flat([poly((hx + 2, hy + 3), (hx + 13, hy + 2), (hx + 11, hy + 9), (hx + 2, hy + 8))], "#7A2A50")
    c.part([loop((hx - 10, hy + 1), (hx - 7, hy - 7), (hx + 1, hy - 9), (hx + 7, hy - 6), (hx + 10, hy), (hx + 14, hy + 2), (hx + 13, hy + 6), (hx + 5, hy + 8), (hx - 5, hy + 8))], F, shade=6)
    for q in ((-5, -5), (-8, 0), (-5, 5)): c.dot(hx + q[0], hy + q[1], D[2], 2, 2)
    if mode == "lunge": c.dot(hx + 11, hy + 5, CREAM, 2, 3); c.dot(hx + 7, hy + 6, CREAM, 2, 2)
    else: c.crease(cur([(hx + 4, hy + 5, .5), (hx + 8, hy + 5.4, .5), (hx + 12, hy + 4, .5)]), F)
    c.dot(hx + 12, hy + 1, INK); c.part([ell(hx + 4.4, hy - 2.4, 4, 4.4)], CREAM, shade=0, light=0); c.dot(hx + 5, hy - 5, "#F0A030" if other else "#38A8D8", 3, 5); c.dot(hx + 6, hy - 4, INK, 1, 3); c.dot(hx + 5, hy - 5, "#FFFFFF")
    if mode in ("warn", "lunge"): c.flat([poly((hx, hy - 7), (hx + 9, hy - 4), (hx + 9, hy - 5.6), (hx + 1, hy - 8.6))], D[1])
    c.flat(cur([(hx - 7, hy + 4, .6), (hx - 9, hy + 9, .7), (hx - 7, hy + 15, .7), (19 + lean * .4, 40 + bob, .6)]), "#3A2648")      # la costura por donde se separaron
    for q in (6, 10, 14, 18): c.dot(hx - 10, hy + q, "#3A2648", 4, 1)
    c.part([cap(ax, ay, ax + arm[0] * .5 - 1, (ay + arm[1]) / 2 + 2, 3.2, 2.7), cap(ax + arm[0] * .5 - 1, (ay + arm[1]) / 2 + 2, 27 + arm[0], arm[1], 2.7, 2.3)], F, shade=1)
    for q in (-1, 1): c.dot(27 + arm[0] + 1, arm[1] + q, S)
    return c.outline().image()

def sprayer(mode="run", i=0):
    c = Canvas(64, 62); Y, T = "#F4C83C", "#5C9C68"; step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0; b = (0, .7)[i % 2]; up = -3 if mode == "warn" else 0
    for x, d, far in ((35, step, 1), (28, -step, 0)): c.part([cap(x, 42, x + d * .6 + 1, 49, 3.8, 3.2), cap(x + d * .6 + 1, 49, x + d, 55, 3.2, 2.8)], "#B8902C" if far else Y, shade=2); boots(c, x + d, 60, "#3E6858" if not far else "#2C4848")
    c.part([loop((11, 20 + b), (18.5, 14 + b), (26, 20 + b), (26, 42 + b), (18.5, 47 + b), (11, 42 + b), n=4)], T, shade=4); c.part([cap(18.5, 14 + b, 18.5, 11 + b, 1.8)], BRASS, shade=0)
    c.part([poly((12, 26 + b), (23, 26 + b), (23, 36 + b), (12, 36 + b))], CREAM, shade=0); c.flat([ell(17.6, 30 + b, 2.6)], INK); c.dot(16, 33 + b, INK, 4, 1); c.dot(16, 30 + b, "#74DC48"); c.dot(18, 30 + b, "#74DC48")
    m = c.part([loop((22, 46), (23, 32 + b), (26, 23 + b), (34, 21 + b), (41, 25 + b), (43, 34 + b), (44, 46), (33, 48))], Y, shade=6); c.crease(cur([(34, 24 + b, .5), (35, 36, .5), (34, 48, .5)]), Y, clip=m); c.part([cap(23, 39, 43, 39, 1.5)], "#6A4634", shade=0); c.part([cap(25, 24 + b, 27, 38, 1.2)], "#6A4634", shade=0)
    c.part([loop((23, 16 + b), (25, 7 + b), (33, 3 + b), (41, 6 + b), (45, 14 + b), (42, 22 + b), (34, 25 + b), (26, 23 + b))], Y, shade=5)
    c.part([loop((31, 15 + b), (33, 9 + b), (41, 9 + b), (46, 14 + b), (45, 20 + b), (37, 22 + b), n=4)], "#40485E", shade=2)
    for ex in (34, 40): c.part([ell(ex + 1.6, 14 + b, 3, 3.2)], BRASS, shade=0); c.flat([ell(ex + 1.6, 14 + b, 2, 2.2)], "#B8FF84" if mode == "spray" else "#8CE8A0"); c.dot(ex + 1, 12 + b, "#FFFFFF")
    c.part([cap(43, 20 + b, 47, 22 + b, 2.6, 2.8)], STEEL, shade=1); c.dot(48, 21 + b, INK, 1, 3)
    c.part(cur([(20, 45, 1.4), (30, 50, 1.4), (41, 46, 1.4), (45, 37 + up, 1.4)]), "#3E4A5C", shade=0, light=1)
    c.part([cap(36, 28 + b, 40, 35 + up * .4, 3.4, 3), cap(40, 35 + up * .4, 46, 36 + up, 3, 2.4)], Y, shade=1); c.part([cap(46, 36 + up, 56, 33 + up * 2, 1.8, 1.5)], STEEL, shade=1); c.part([poly((55, 30.6 + up * 2), (62, 26 + up * 2), (62, 39 + up * 2), (55, 35 + up * 2))], BRASS, shade=2); c.part([ell(47, 36 + up, 3)], "#3E6858", shade=1)
    if mode == "spray": c.flat([ell(61, 32 - i, 2.6)], "#B8FF84"); c.flat([ell(62, 36 + i, 1.9)], "#E4FFC0")
    return c.outline().image()

def vine(mode="idle", i=0):
    c = Canvas(56, 60); s = sin(i * pi / 2) * 1.6; o = {"idle": 0, "warn": .5, "grab": 1}[mode]; y = 26 - o * 4; G, P = "#5CB04C", "#E85C94"
    for d in (-1, 1):
        c.part(cur([(28, 58, 2.4), (28 + d * 9, 50, 2.1), (28 + d * 16 + s * .6, 42, 1.7), (28 + d * 19 + s, 34 - o * 3, 1.2)]), "#3E8C48", shade=1)
        c.part([loop((28 + d * 18 + s, 37 - o * 3), (28 + d * 13 + s, 31 - o * 3), (28 + d * 20 + s, 22 - o * 4), (28 + d * 25 + s, 31 - o * 3), n=4)], G, shade=2); c.crease([cap(28 + d * 18.6 + s, 35 - o * 3, 28 + d * 20 + s, 25 - o * 4, .4)], G)
        c.part([loop((28, 57), (28 + d * 8, 52), (28 + d * 16, 54), (28 + d * 20, 58.4), (28 + d * 8, 59), n=4)], G, shade=2)
    c.part(cur([(28, 58, 2.8), (27 + s * .4, 48, 2.6), (28, y + 12, 2.6)]), G, shade=1); c.dot(25, 50, "#C6EC68", 1, 3)
    if o: c.flat([ell(28, y + 3, 6 + o * 7, 8 + o * 2)], "#5A1440"); c.flat([ell(28, y + 6, 3 + o * 2.4, 3)], "#FFD45C")
    for d in (-1, 1):
        L = c.part([loop((28 + d * .5, y + 14), (28 + d * (8 + o * 8), y + 10), (28 + d * (10 + o * 11), y - 1 + o * 2), (28 + d * (5 + o * 13), y - 12 + o * 5), (28 + d * (.6 + o * 8), y - 15 + o * 8), (28 + d * (1 + o * 9), y - 2 + o * 3), n=5)], P, shade=4)
        c.on("#FFB8D0", 3, L, *cur([(28 + d * (6 + o * 8), y + 7, .7), (28 + d * (7.4 + o * 11), y - 2 + o * 2, .8), (28 + d * (4 + o * 12), y - 10 + o * 5, .5)]))
        for k in range(4): yy = y - 9 + k * 5 + o * 3; x0 = 28 + d * (1 + o * (8.4 + .4 * k)); c.flat([poly((x0 + d * 1, yy - 1.6), (x0 + d * 1, yy + 1.6), (x0 - d * (1.4 + o * 1.6), yy + .4))], "#FFF6D8")
        c.dot(28 + d * (5 + o * 11) - 1, y - 5 + o * 4, INK, 3, 3); c.dot(28 + d * (5 + o * 11) - 1, y - 5 + o * 4, "#FFE48A", 2, 2) if o else None
    c.part([poly((19 - o * 3, y + 11), (28, y + 9), (37 + o * 3, y + 11), (33, y + 16), (28, y + 18), (23, y + 16))], G, shade=1)
    return c.outline().image()

def aseptic(mode="idle", i=0):
    c = Canvas(48, 48); b = (0, 1, 0, -1)[i % 4]; E = {"idle": "#5CE0D8", "warn": "#FFB83A", "beam": "#FF5A4A"}[mode]; W = "#F0F4F8"
    for k in range(5): x = 14 + k * 5; s = sin(i * pi / 2 + k) * 1.4; c.part([cap(x, 35 + b, x - .6 + s * .6, 40, 1.6, 1.3), cap(x - .6 + s * .6, 40, x - 1 + s, 45, 1.3, .7)], "#B4D0DC", shade=0)
    c.part([loop((9, 22 + b), (3, 14 + b), (1.6, 22 + b), (3, 31 + b), n=4)], "#B4D0DC", shade=2); c.part([cap(24, 9 + b, 24, 5 + b, 1.2)], STEEL, shade=0); c.part([ell(24, 3.4 + b, 2.2)], E, shade=0)
    m = c.part([loop((8, 23 + b), (12, 12 + b), (24, 8 + b), (36, 12 + b), (40, 23 + b), (35, 33 + b), (24, 36 + b), (13, 33 + b))], W, shade=9); c.crease(cur([(17, 9 + b, .5), (14, 22 + b, .5), (18, 35 + b, .5)]), W, clip=m)
    c.part([cap(11, 34 + b, 37, 34 + b, 1.7)], "#5CE0D8", shade=0); c.part([poly((10, 21 + b), (13, 21 + b), (13, 26 + b), (10, 26 + b))], "#5CE0D8", shade=0, line=0)
    c.part([ell(29, 21 + b, 10)], "#C4D8E4", shade=1); c.flat([ell(29, 21 + b, 8)], "#1A2440"); t = ramp(E)
    for r, q in ((5.8, t[2]), (4.6, t[3]), (3, t[4]), (1.6, "#FFFFFF")): c.flat([ell(30, 21 + b, r)], q)
    c.dot(24, 16 + b, "#FFFFFF", 2, 2)
    if mode != "idle": c.part([poly((19, 12 + b), (39, 16 + b), (39, 12 + b), (28, 9 + b))], W, shade=0)
    return c.outline().image()

def reagent(mode="gold", i=0, small=False):
    w, h = (34, 28) if small else (46, 38); c = Canvas(w, h); s = sin(i * pi / 2) * 1.4; k = w / 46; B = {"gold": "#FFBC34", "sky": "#58BCF8", "calm": "#B8D4CC"}[mode]; X = lambda v: w / 2 + v * k; Y = lambda v: h - v * k; t = ramp(B)
    m = c.part([loop((X(-20) - s, h - .6), (X(-19) - s, Y(12)), (X(-13), Y(24) - s), (X(-3), Y(30.6) - s), (X(8), Y(26) - s), (X(17) + s, Y(18)), (X(20) + s, Y(8)), (X(20) + s, h - .6), n=5)], B, shade=9 * k)
    c.flat(cur([(X(-14), Y(17), 1.1 * k + .2), (X(-11), Y(24), 1.6 * k), (X(-4), Y(27.6), 1 * k)]), t[5]); c.flat([ell(X(15), Y(20) - s, 1.8 * k)], t[4]); 
    if mode == "gold": c.flat([*cur([(X(-12), Y(5), .9), (X(-4), Y(11), 1), (X(0), Y(6), .8)]), *cur([(X(4), Y(3), .9), (X(12), Y(10), 1), (X(17), Y(6), .8)])], t[1], clip=m)
    elif mode == "sky":
        for r, q in ((5.4, t[1]), (3.8, t[3]), (1.8, t[1])): c.flat([ell(X(8), Y(8), r * k)], q)
        c.flat([ell(X(-9), Y(6), 2.4 * k)], t[1]); c.flat([ell(X(-9), Y(6), 1.2 * k)], t[4])
    for ex in (-5, 4):
        if mode == "calm": c.dot(X(ex), Y(18), INK, 4 if not small else 3, 1)
        else: q = 0 if small else 1; c.dot(X(ex), Y(21), INK, 3 + q, 4 + q); c.dot(X(ex) + 1, Y(21) + 1, "#FFFFFF", 1 + q, 1 + q)
    c.flat(cur([(X(-1), Y(14.6), .5), (X(1.6), Y(13.4), .6), (X(4), Y(14.6), .5)]), INK)
    return c.outline().image()

def culture(mode="idle", i=0):
    G = "#C0A858" if mode == "dry" else "#8CC040"; R = "#F05C80" if mode != "dry" else "#B08870"
    def shroom(x, y, x2, y2, r):
        c.part([cap(x, y, x2, y2, r * .3, r * .24)], "#FFECCC", shade=1); m = c.part([loop((x2 - r, y2 + r * .2), (x2 - r * .7, y2 - r * .5), (x2, y2 - r * .8), (x2 + r * .7, y2 - r * .5), (x2 + r, y2 + r * .2), (x2, y2 + r * .36), n=5)], R, shade=4)
        for dx, dy, q in ((-.45, -.14, .17), (.1, -.42, .2), (.56, -.06, .14)): c.flat([ell(x2 + dx * r, y2 + dy * r, max(.8, q * r), max(.7, q * r * .8))], "#FFECCC", clip=m)
    if mode == "small":
        c = Canvas(40, 30); s = i % 2 * .8; shroom(12, 14, 9, 7, 5); shroom(27, 14, 30, 8, 4.4); c.part([loop((5, 28.6), (7, 18 - s), (14, 12 - s), (25, 12 - s), (33, 18 - s), (35, 28.6), n=5)], G, shade=6)
        for x in (14, 23): c.dot(x, 18, INK, 3, 4); c.dot(x, 18, "#FFFFFF")
        c.flat(cur([(18, 23, .5), (20, 24, .6), (22, 23, .5)]), INK); return c.outline().image()
    c = Canvas(136, 104); s = sin(i * pi / 2); up = 5 if mode == "warn" else 0
    c.part([loop((4, 103), (6, 97), (30, 94), (106, 94), (130, 97), (132, 103), n=3)], "#A8C8D4", shade=2)       # la bandeja donde creció
    for x, r, d in ((22, 17, -1), (112, 18, 1)): c.part([ell(x, 86 - (r - 17) * .8, r + s * d, r * .86)], G, shade=3)
    for x, y, h, lean, r in ((50, 32, 16, -5, 10), (88, 32, 15, 6, 10), (69, 32, 17, 1, 11.4), (20, 74, 11, -4, 8.6), (117, 72, 12, 3, 9)): shroom(x, y + 4 - up, x + lean, y - h - up + s, r)
    m = c.part([loop((26, 97), (24 - s, 76), (30 - s, 52), (44, 34 - up), (68, 26 - up + s), (92, 34 - up), (106 + s, 52), (112 + s, 76), (110, 97), (68, 100), n=6)], G, shade=18)
    c.flat(cur([(36, 60, 1.6), (41, 46 - up * .5, 2.4), (51, 37 - up, 1.4)]), ramp(G)[5])
    for x, y, r in ((37, 74, 5), (99, 66, 6), (58, 38 - up, 3.6), (84, 89, 5), (30, 90, 4), (104, 84, 4), (48, 90, 3)): c.part([ell(x, y, r, r * .8)], ramp(G) and ("#D8C478" if mode == "dry" else "#B4DC5C"), shade=1); c.dot(x - 1, y - r * .5, "#FFFFFF" if mode != "dry" else "#FFF0C8", 1 + (r > 4), 1)
    g = {"idle": 4 + s, "warn": 13, "dry": 2}[mode]; c.part([ell(70, 73, 22, g + 4)], ramp(G) and ("#A08848" if mode == "dry" else "#6AA038"), shade=0); h = c.flat([ell(70, 73, 19.4, g + 1)], "#48143A")
    if g > 5: c.flat([ell(71, 82, 11, 5)], "#E85C80", clip=h); c.flat([ell(69, 80.4, 6, 1.6)], "#FF9AA8", clip=h)
    for k in range(6): x = 55 + k * 5.6; c.flat([poly((x - 2.4, 71 - g), (x + 2.4, 71 - g), (x, 73 - g + min(6, g * .8 + 2)))], "#FFF6D8", clip=h)
    for x, y, r in ((49, 53, 8), (90, 51, 9), (70, 43, 6)):
        c.part([ell(x, y, r)], "#FFF8E4", shade=1, light=0)
        if mode == "dry": c.flat(cur([(x - 5, y, .8), (x, y + 2, .9), (x + 5, y, .8)]), INK)
        else: c.flat([ell(x + r * .2, y, r * .56)], "#C8487C"); c.flat([ell(x + r * .24, y, r * .32, r * .4)], INK); c.dot(x - 1, y - r * .5, "#FFFFFF", 2, 2)
    return c.outline().image()

def lucanne(mode="idle", i=0):
    c = Canvas(150, 112); G, Y, W = "#3EA088", "#FFE89C", "#F0F2F8"; s = sin(i * pi / 2)
    def body(pts, sh=4):
        m = c.part(cur(pts), G, shade=sh); return m
    def marks(m, pts):
        q = [(x, y, r) for x, y, r in pts]
        for (x, y, r), (x2, y2, r2) in zip(q, q[1:]):
            for t in (.25, .75): X, Yy, R = x + (x2 - x) * t, y + (y2 - y) * t, r + (r2 - r) * t; c.on(G, 1, m, poly((X, Yy - R * .95), (X + R * .62, Yy - R * .35), (X, Yy + R * .2), (X - R * .62, Yy - R * .35))); c.on(G, 4, m, poly((X, Yy - R * .7), (X + R * .26, Yy - R * .36), (X, Yy - R * .06), (X - R * .26, Yy - R * .36)))
    if mode == "fallen":
        pts = [(18 + k * 12.4, 100 - abs(sin(k * .9)) * 8, 7.4 - k * .24) for k in range(9)]; pts = [(4, 104, .8), (10, 103, 4)] + pts; m = body(pts); c.on(Y, 3, m, *cur([(x, y + r * .7, r * .3) for x, y, r in pts])); marks(m, pts[2:]); hx, hy = 122, 84 + s * .6
    else:
        c.part(cur([(28, 97, 6), (14, 95 + s, 4.4), (6, 86 + s * 2, 2.8), (6, 76 + s * 3, .6)]), G, shade=2)
        for k, (x, y, rx, r) in enumerate(((62, 97, 44, 10), (60, 82.6, 36, 9.6), (64, 69.6, 27, 8.8))):
            d = s * (k - 1); m = c.part([loop((x - rx - r, y), (x - rx, y - r), (x, y - r - 1), (x + rx + d, y - r), (x + rx + r + d, y), (x + rx + d, y + r), (x, y + r + 1), (x - rx, y + r), n=5)], G, shade=6)
            c.on(Y, 3, m, *cur([(x - rx - 2, y + r * .6, r * .22), (x, y + r * .8, r * .3), (x + rx + 2 + d, y + r * .6, r * .22)])); c.on(Y, 2, m, *cur([(x - rx, y + r * .96, r * .14), (x, y + r * 1.08, r * .16), (x + rx + d, y + r * .96, r * .14)])); marks(m, [(x - rx + j * rx * 2 / 4, y, r) for j in range(5)])
        reach = {"idle": 0, "warn": -10, "spit": 16, "sweep": 6, "up": 0}.get(mode, 0); hx, hy = 78 + reach, 22 + s + (6 if mode == "spit" else 0) - (8 if mode == "up" else 0); bx = 70 + reach * .4
        m = body([(64, 68, 8.6), (bx, 52, 8), (bx + 1, 40, 7), (hx - 7, hy + 14, 6), (hx - 4, hy + 4, 6)]); c.on(Y, 3, m, *cur([(bx + 6, 46, 2), (bx + 6.6, 38, 2.2), (hx - 2.6, hy + 14, 2), (hx, hy + 8, 2)]))
        w = c.part([loop((bx - 12, 40), (bx - 4, 34), (bx + 8, 34), (bx + 14, 42), (bx + 16, 66), (bx + 2, 71), (bx - 18, 68), (bx - 14, 54), n=5)], W, shade=7); c.crease([*cur([(bx + 5, 48, .5), (bx + 7, 58, .5), (bx + 6, 70, .5)]), *cur([(bx - 8, 50, .5), (bx - 10, 60, .5), (bx - 12, 69, .5)])], W, clip=w)
        c.flat([poly((bx - 1, 34), (bx + 9, 34), (bx + 5, 48))], ramp("#8E3A6C")[3], clip=w); c.on(W, 5, w, poly((bx - 5, 35), (bx, 34), (bx + 5, 48), (bx - 3, 42))); c.part([poly((bx + 2, 34), (bx + 7, 32), (bx + 7, 37))], "#E04860", shade=0); c.part([poly((bx + 7, 32), (bx + 11, 31), (bx + 11, 37), (bx + 7, 36))], "#E04860", shade=0)
        c.part([poly((bx + 8, 55), (bx + 15, 54), (bx + 15, 61), (bx + 9, 62))], W, shade=0); c.dot(bx + 10, 51, "#E04860", 1, 4); c.dot(bx + 12, 52, "#3E9CC8", 1, 3)
        hand = {"idle": (bx + 22, 54), "warn": (bx - 18, 40), "spit": (bx - 20, 56), "sweep": (bx + 26, 42), "up": (bx + 20, 26)}.get(mode, (bx + 20, 54)); el = ((bx + 6 + hand[0]) / 2 + 2, hand[1] - 2 if mode != "idle" else 57)
        if mode == "idle": c.part([poly((hand[0] - 2, hand[1] - 12), (hand[0] + 9, hand[1] - 14), (hand[0] + 11, hand[1]), (hand[0], hand[1] + 2))], "#FFF8E4", shade=0); c.flat([cap(hand[0] + 1, hand[1] - 9 + k * 3, hand[0] + 8, hand[1] - 10 + k * 3, .4) for k in range(3)], "#8A7A90"); c.dot(hand[0] + 7, hand[1] - 3, "#E04860", 2, 2)
        c.part([cap(bx + 4, 42, *el, 4.4, 3.8), cap(*el, *hand, 3.8, 3.4)], W, shade=2); c.part([ell(*hand, 3)], G, shade=1)
    H = "#46AC92"
    if mode == "spit": c.part([loop((hx - 2, hy + 6), (hx + 8, hy + 10), (hx + 18, hy + 13), (hx + 14, hy + 17), (hx, hy + 13), n=4)], Y, shade=2); c.flat([poly((hx + 2, hy + 2), (hx + 19, hy + 1), (hx + 17, hy + 13), (hx + 2, hy + 10))], "#7A1E50")
    else: c.flat([*cur([(hx + 16, hy + 5, .7), (hx + 21, hy + 5.6, .7), (hx + 24 + s, hy + 4, .6), (hx + 27 + s, hy + 2, .5)]), cap(hx + 23 + s, hy + 5, hx + 27 + s, hy + 7, .5)], "#F04868")
    m = c.part([loop((hx - 13, hy + 3), (hx - 11, hy - 6), (hx - 3, hy - 10), (hx + 5, hy - 8), (hx + 12, hy - 2), (hx + 20, hy + 1), (hx + 20, hy + 6), (hx + 10, hy + 8), (hx - 2, hy + 9), (hx - 10, hy + 10))], H, shade=6)
    if mode != "spit": c.on(Y, 3, m, *cur([(hx - 4, hy + 8.6, 1.6), (hx + 8, hy + 7.6, 1.5), (hx + 20, hy + 5.6, 1.2)])); c.crease(cur([(hx - 1, hy + 5.4, .5), (hx + 9, hy + 5.4, .6), (hx + 19, hy + 3.6, .5)]), H, clip=m)
    else: c.dot(hx + 15, hy + 3, "#FFFFFF", 2, 6); c.dot(hx + 8, hy + 6, "#FFFFFF", 1, 3)
    for x, y in ((-7, -3), (-3, -6), (-8, 3)): c.on(G, 2, m, ell(hx + x, hy + y, 1.6, 1.2))
    c.part([ell(hx + 5, hy - 2.4, 5.4)], BRASS, shade=0); c.flat([ell(hx + 5, hy - 2.4, 4.2)], "#FFF4B0"); c.flat([cap(hx, hy - 3, hx - 9, hy - 3.6, .8)], ramp(BRASS)[3]); c.dot(hx + 17, hy + 1, INK)
    if mode == "fallen" and i % 2: c.flat([cap(hx + 2, hy - 2, hx + 8, hy - 2, .8)], INK)
    else: c.flat([ell(hx + 6, hy - 2.4, 2.6, 3.2)], "#F0A030"); c.dot(hx + 6, hy - 5, INK, 1, 6); c.dot(hx + 3, hy - 5, "#FFFFFF", 2, 1)
    c.crease([cap(hx, hy - 8, hx + 9, hy - 6, .8)], G)
    return c.outline().image()
