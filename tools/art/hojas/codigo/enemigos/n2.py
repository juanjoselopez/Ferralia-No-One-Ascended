"""Rediseño: GARM-7, Yermo, Espejos, Zanja y Crisol."""
from lindo import *
MODS = ['creatures', 'glass', 'mirrors', 'forge']
STEEL, DARK, BRASS, RUST, WOOD = "#7880A6", "#3C4060", "#D09A3C", "#A8542E", "#8A5238"
PINK, BONE, GLOW, CLOTH, OLIVE = "#E08C86", "#F2E8D4", "#FFC94A", "#D0602C", "#7A8450"
MIRROR, SAND, GLASS = "#A8E4F0", "#D8B47C", "#5CB8BC"

def garm(legs=(0, 0, 0, 0), y=0, head=(0, 0), jaw=0, core=1, tilt=0, eye="#FF4030"):
    """Galgo de planchas: pecho hondo, cintura fina, hocico largo."""
    c = Canvas(136, 100); G, P, D = "#6E769E", "#98A2C6", "#454A6E"
    rear, front = (38, 56 + y - tilt * 5), (80, 54 + y + tilt * 5)
    c.part(cur([(rear[0] - 9, rear[1] - 6, 2.8), (rear[0] - 18, rear[1] - 9, 2.2), (rear[0] - 25, rear[1] - 18, 1.7), (rear[0] - 25, rear[1] - 26, .5)]), D)
    def leg(p, angle, back, hind):
        hx, hy = p; off = -5 if back else 4; col, col2 = (D, "#363A5A") if back else (G, D)
        kx, ky = hx + off + sin(angle) * 14 + (-5 if hind else -2), hy + 17; fx, fy = hx + off + sin(angle) * 22, 92 - (5 if abs(angle) > .7 else 0)
        c.part([cap(kx, ky, (kx + fx) / 2 + (-5 if hind else 2), (ky + fy) / 2 + 2, 3.8, 2.8), cap((kx + fx) / 2 + (-5 if hind else 2), (ky + fy) / 2 + 2, fx, fy, 2.8, 2.6)], col2, shade=1)
        c.part([loop((hx + off - 7, hy - 2), (hx + off + 2, hy - 7), (hx + off + 9, hy), (kx + 4, ky), (kx - 2, ky + 4), (kx - 6, ky - 2))], col, shade=4)
        c.part([ell(kx, ky, 3.6)], BRASS if not back else "#8E6E3C", shade=1)
        c.part([loop((fx - 5, fy + 5.4), (fx - 5, fy - 1), (fx, fy - 4), (fx + 6, fy - 1), (fx + 12, fy + 4), (fx + 11, fy + 5.4))], col, shade=2)
        if not back:
            for d in (5, 8): c.dot(fx + d, fy + 3, INK, 1, 2)
    leg(rear, legs[0], True, True); leg(front, legs[1], True, False)
    mx, my = (rear[0] + front[0]) / 2, (rear[1] + front[1]) / 2
    b = c.part([loop((rear[0] - 13, rear[1] - 4), (rear[0] - 6, rear[1] - 14), (mx, my - 14), (front[0] - 4, front[1] - 20), (front[0] + 13, front[1] - 13), (front[0] + 17, front[1] + 2), (front[0] + 8, front[1] + 16), (front[0] - 8, front[1] + 15), (mx - 1, my + 7), (rear[0] + 6, rear[1] + 7), (rear[0] - 10, rear[1] + 8))], G, shade=7)
    for k, x in enumerate((-9, 1, 11)):   # planchas del costado
        c.crease([*cur([(mx + x - 1, my - 15, .6), (mx + x - 5, my - 2, .6), (mx + x - 3, my + 10, .6)])], G, clip=b); c.on(G, 4, b, *cur([(mx + x + .6, my - 13, .5), (mx + x - 3.4, my - 2, .5)]))
    c.rivets([(rear[0] - 6, rear[1] - 5), (rear[0] - 5, rear[1] + 3), (mx - 8, my - 8), (mx + 3, my - 9), (mx + 3, my + 4)], G)
    for k in range(5):   # espinas del lomo, de menor a mayor
        x = rear[0] - 1 + k * 10; yy = rear[1] + (front[1] - rear[1]) * k / 4 - 13 - (k == 4) * 3 - (k == 3); s = 5 + k * .9
        c.part([poly((x - 4, yy + 2), (x - 5, yy - s), (x + 1, yy - s * .4), (x + 5, yy + 1.4))], P, shade=1)
    leg(rear, legs[2], False, True); leg(front, legs[3], False, False)
    c.part([ell(front[0] + 2, front[1] + 1, 9)], BRASS, shade=2); c.flat([ell(front[0] + 2, front[1] + 1, 7)], INK); g = (("#2A5A5A",) * 3, ("#1E9C96", "#4FD8C4", "#D8FFF4"), ("#4FD8C4", "#B8FFF0", "#FFFFFF"))[core]
    for r, q in zip((5.4, 4, 2), g): c.flat([ell(front[0] + 2.4, front[1] + .6 - (5.4 - r) * .2, r)], q)
    hx, hy = front[0] + 20 + head[0], front[1] - 16 + head[1]
    n = c.part([loop((front[0] - 2, front[1] - 15), (hx - 10, hy - 6), (hx - 2, hy - 2), (hx - 2, hy + 9), (front[0] + 14, front[1] - 1), (front[0] + 4, front[1] - 4))], D, shade=4)
    for t in (.3, .55, .8): x, y_ = front[0] + 3 + (hx - 6 - front[0] - 3) * t, front[1] - 10 + (hy + 1 - front[1] + 10) * t; c.on(D, 4, n, *cur([(x - 3, y_ - 7, .5), (x + 1, y_, .6), (x + 5, y_ + 7, .5)]))
    c.part([poly((hx - 6, hy - 4), (hx - 13, hy - 19), (hx - 2, hy - 8))], D, shade=1)
    c.part([loop((hx - 5, hy + 5), (hx + 6, hy + 6 + jaw * .5), (hx + 19, hy + 6 + jaw), (hx + 17, hy + 10 + jaw), (hx + 4, hy + 11 + jaw * .6), (hx - 5, hy + 10))], D, shade=2)
    for i in range(3): c.flat([poly((hx + 7 + i * 4, hy + 7 + jaw * (.55 + .16 * i)), (hx + 9.6 + i * 4, hy + 7 + jaw * (.6 + .16 * i)), (hx + 8.4 + i * 4, hy + 4 + jaw * (.55 + .16 * i)))], BONE)
    h = c.part([loop((hx - 12, hy + 4), (hx - 10, hy - 6), (hx - 2, hy - 10), (hx + 7, hy - 7), (hx + 14, hy - 2), (hx + 23, hy + 1), (hx + 24, hy + 5), (hx + 14, hy + 7), (hx + 2, hy + 8), (hx - 6, hy + 10))], G, shade=4)
    c.on(G, 4, h, *cur([(hx - 2, hy - 8, .8), (hx + 8, hy - 4, .8), (hx + 20, hy + 1.6, .7)])); c.crease([*cur([(hx - 4, hy + 6, .5), (hx + 6, hy + 4, .5), (hx + 22, hy + 4.6, .5)])], G, clip=h)
    for i in range(4): c.flat([poly((hx + 6 + i * 4, hy + 6), (hx + 9 + i * 4, hy + 6), (hx + 7.8 + i * 4, hy + 10))], BONE)
    c.part([poly((hx - 7, hy - 5), (hx - 9, hy - 22), (hx + 3, hy - 8))], P, shade=1); c.flat([poly((hx - 5, hy - 7), (hx - 6.6, hy - 16), (hx, hy - 8))], ramp(D)[2])
    c.part([poly((hx + 1, hy - 6), (hx + 11, hy - 3), (hx + 9, hy + 1.6), (hx + 1, hy + .6))], "#241C38", shade=0); c.dot(hx + 3, hy - 4, eye, 6, 3); c.dot(hx + 5, hy - 4, "#FFE8C0", 2, 2)
    c.dot(hx + 22, hy + 1, INK, 2, 2)
    return c.outline().image()

def scorpion(step=0.0, tail=0.0, low=0):
    c = Canvas(60, 44); y = 32 + low; G, D = GLASS, "#3E8E9C"
    for k in range(4):
        x = 20 + k * 6; s = sin(step + k * 1.7) * 2.5
        c.part([cap(x, y, x - 4 + s, y + 3, 1.5, 1.2), cap(x - 4 + s, y + 3, x - 5 + s, 42, 1.2, .5)], D, light=0)
    reach = (6, 8) if tail > 0 else (2, 3)   # al tomar impulso se recoge sobre el lomo: estirada hacia atrás se salía del lienzo
    pts = [(16, y - 2)] + [(16 - 9 * cos(a) + tail * (reach[0] + k * reach[1]), y - 8 - k * 6 + tail * k * 1.4) for k, a in enumerate((.4, .3, -.4, -1.3))]
    for k, ((x1, y1), (x2, y2)) in enumerate(zip(pts, pts[1:])):
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2; c.part([cap(x1, y1, x2, y2, 3.2 - k * .3, 2.6 - k * .2)], G, shade=1); c.dot(mx - 1, my - 1, ramp(G)[5], 1, 2)
    tx, ty = pts[-1]
    c.part([ell(tx + 1, ty, 3.4)], "#F07A2C", shade=1); c.part([poly((tx + 1, ty - 3.4), (tx + 8, ty - 2 + tail * 3), (tx + 11, ty + 4 + tail * 4), (tx + 5, ty + 1.6), (tx + 1, ty + 2.6))], "#F07A2C", shade=1); c.dot(tx, ty - 2, "#FFF0B0", 2, 1)
    for k, (x, r, h) in enumerate(((17, 5.6, 5.6), (24, 6.4, 7), (31, 6.4, 7), (37, 5.4, 6))):   # lomo por anillos de vidrio
        b = c.part([ell(x, y - 2, r, h)], G, shade=2); c.on(G, 5, b, cap(x - 1, y - 6, x + 1.6, y - 5.4, .7))
    c.part([loop((37, y - 6), (43, y - 6), (46, y - 2), (43, y + 2), (37, y + 2))], G, shade=2)
    c.part([cap(41, y + 1, 47, y + 2, 1.8, 1.8)], D, shade=1)
    c.part([loop((46, y + 1), (49, y - 5), (56, y - 6), (58, y - 4), (52, y - 2), (57, y), (55, y + 3), (49, y + 4))], G, shade=2)
    c.dot(40, y - 5, INK, 4, 3); c.dot(41, y - 5, "#FF8A3A", 2, 2); c.dot(41, y - 5, "#FFF0B0")
    return c.outline().image()

def roller(turn, opened=False):
    c = Canvas(40, 40)
    if opened:
        for k in range(5): c.part([poly((6 + k * 5, 24 - abs(k - 1.6) * 2), (1 + k * 5.4, 15 - (k in (1, 2)) * 5), (12 + k * 4.6, 20 - abs(k - 1.6) * 1.6))], "#DDF4F0", shade=1)
        b = c.part([loop((4, 34), (5, 25), (13, 19), (24, 20), (29, 27), (28, 36), (8, 37.4))], SAND, shade=6)
        for x in (11, 17, 23): c.crease(cur([(x + 1, 20, .5), (x - 2, 26, .5), (x - 1, 31, .5)]), SAND, clip=b)
        c.part([loop((7, 37.4), (10, 32), (22, 31), (28, 35), (27, 37.4))], "#F6DEB8", shade=1)
        c.part([loop((25, 26), (30, 21), (35, 24), (39, 29), (36, 32), (28, 32))], "#EAC896", shade=2); c.part([poly((27, 23), (26, 16), (31, 21))], PINK, shade=0)
        eye(c, 31, 25, "#8A5A2C", 3, 3); c.dot(38, 28, INK, 2, 2)
        for x in (12, 25): c.part([cap(x, 37, x + 3, 37.4, 1.4)], WOOD, shade=0)
        return c.outline().image()
    for k in range(10):
        a = turn + k * pi / 5; P = lambda q, r: (20 + cos(a + q) * r, 21 + sin(a + q) * r)
        c.part([poly(P(-.24, 11), P(.1, 18.4), P(.24, 11))], "#DDF4F0", shade=1, light=0)
    b = c.part([ell(20, 21, 12.8)], SAND, shade=3)
    for k in range(3):   # placas del caparazón, que giran con él
        a = turn + k * 2.09; c.crease(cur([(20 + cos(a) * 2, 21 + sin(a) * 2, .5), (20 + cos(a + .35) * 7, 21 + sin(a + .35) * 7, .6), (20 + cos(a + .3) * 13, 21 + sin(a + .3) * 13, .7)]), SAND, clip=b)
        c.on("#B4783C", 3, b, ell(20 + cos(a + 1.3) * 7.4, 21 + sin(a + 1.3) * 7.4, 2.2)); c.on("#B4783C", 4, b, ell(19.6 + cos(a + 1.3) * 7.4, 20.4 + sin(a + 1.3) * 7.4, 1.1))
    c.flat([cap(13, 14, 17, 11.4, .8)], ramp(SAND)[5])
    return c.outline().image()

def vulture(flap, loot=False):
    c = Canvas(64, 48)
    flap = min(flap, flap * .5)   # con las alas en alto no queda más lienzo: suben la mitad de lo que bajan
    for side, col in ((-1, "#4C3E66"), (1, "#6C5884")):
        x = 31 + side * 4; tip = (x + side * 24, 18 - flap * 1.7); el = (x + side * 11, 10 - flap * .9)
        feathers = [poly((x + side * (6 + k * 4), 17 - flap * (.4 + k * .22)), (x + side * (10 + k * 5.2), 32 - k * 2.4 - flap * (.5 + k * .28)), (x + side * (12 + k * 4.4), 15 - flap * (.6 + k * .24))) for k in range(4)]
        c.part([poly((x, 18), el, tip, (x + side * 20, 22 - flap * 1.2), (x + side * 8, 24 - flap * .4), (x, 27)), *feathers], ramp(col) and col, shade=2)
        w = c.part([loop((x, 18), el, (x + side * 18, 13 - flap * 1.3), (x + side * 11, 18 - flap * .8), (x + side * 2, 25), n=4)], "#8C76A2" if side > 0 else "#64527E", shade=2)
        for k in range(3): c.crease([cap(x + side * (12 + k * 5), 19 - flap * (.7 + k * .24), x + side * (13 + k * 5.4), 26 - k * 2.2 - flap * (.6 + k * .28), .4)], col)
    c.part([poly((26, 32), (24, 41), (28, 38), (31, 43), (33, 38), (37, 40), (36, 32))], "#4C3E66", shade=1)
    c.part([loop((25, 20), (32, 17), (39, 21), (38, 30), (32, 35), (26, 31))], "#6C5884", shade=6)
    c.part([ell(33, 19, 3), ell(37, 17.6, 3.4), ell(40, 19.4, 2.6)], BONE, shade=1)
    c.part(cur([(37, 17, 2), (38, 12, 1.8), (41, 8, 2)]), PINK, shade=1); c.part([ell(43, 7.4, 4.2, 3.8)], PINK, shade=1)
    c.part([loop((45, 5), (50, 6), (52, 11), (49, 10), (45, 10), n=4)], "#F0B048", shade=1); eye(c, 42, 6, "#E8B030", 3, 2)
    c.part([cap(30, 35, 29, 40, 1.1), cap(35, 35, 36, 40, 1.1), cap(29, 41, 32, 41, .8), cap(35, 41, 38, 41, .8)], "#F0B048", light=0)
    if loot: c.part([ell(32, 42.6, 4)], "#FFD24A", shade=1); c.dot(30, 41, "#FFFFFF")
    return c.outline().image()

def loco(i=0, stun=False):
    c = Canvas(112, 72); W = "#A0522E"
    for k, x in enumerate((24, 54, 86)):
        c.part([ell(x, 60, 11)], DARK, shade=2); a = i * pi / 4 + k
        c.part([cap(x - cos(a + q) * 7.4, 60 - sin(a + q) * 7.4, x + cos(a + q) * 7.4, 60 + sin(a + q) * 7.4, 1) for q in (0, pi / 3, 2 * pi / 3)], BRASS, shade=0, light=0); c.part([ell(x, 60, 3)], BRASS, shade=1)
    c.part([cap(24, 60 + 5 * sin(i * pi / 4), 86, 60 + 5 * sin(i * pi / 4), 1.6)], STEEL, shade=1)
    c.part([poly((90, 57), (97, 34), (103, 40), (111, 59), (92, 59))], STEEL, shade=2)
    for x in (97, 101, 105): c.crease([cap(97, 38, x, 58, .5)], STEEL)
    b = c.part([loop((40, 26), (62, 20), (88, 21), (99, 29), (103, 42), (102, 53), (40, 54), n=5)], W, shade=7)   # caldera
    for x in (62, 78): c.part(cur([(x, 21, 1.3), (x + 2, 37, 1.3), (x, 53, 1.3)]), BRASS, shade=1)
    c.rivets([(68, 28), (68, 46), (84, 48), (54, 48)], W)
    c.part([poly((3, 54), (3, 24), (44, 21), (47, 54))], WOOD, shade=4); c.crease([cap(4, 48, 46, 48, .6)], WOOD)
    c.part([poly((12, 31), (38, 30), (38, 45), (12, 45))], BRASS, shade=1); c.flat([poly((14, 33), (36, 32), (36, 43), (14, 43))], "#1E1630")
    c.flat([poly((21, 43), (21, 36), (28, 36), (28, 43))], "#4A3A62"); c.dot(22, 37, "#64527E", 4, 1); c.flat([poly((14, 33), (20, 33), (14, 40))], "#3A2E54")   # el asiento, vacío
    t = c.part([loop((4, 25), (6, 14), (16, 7), (32, 5), (44, 9), (52, 22), (50, 26), (40, 23), (28, 26), (16, 24), n=5)], CLOTH, shade=6)
    for x in (17, 29, 41): c.crease(cur([(x, 7, .6), (x - 2, 15, .7), (x - 1, 25, .6)]), CLOTH, clip=t); c.on(CLOTH, 4, t, *cur([(x + 2, 9, .6), (x + .6, 15, .6), (x + 1, 21, .5)]))
    c.part([cap(68, 20, 68, 10, 3.6)], DARK, shade=2); c.part([poly((61, 10), (63, 2), (74, 2), (76, 10))], DARK, shade=2); c.part([cap(62, 9, 75, 9, 1.2)], BRASS, shade=0)
    c.part([ell(86, 36, 9)], BRASS, shade=2); c.flat([ell(86, 36, 7)], INK)
    for r, q in zip((6, 4.6, 2.6), ("#4A4460", "#5C5474", "#6C6484") if stun else ("#F09A2C", "#FFD24A", "#FFF6D0")): c.flat([ell(86.4, 36 - (6 - r) * .2, r)], q)
    if not stun: c.dot(82, 32, "#FFFFFF", 2, 2)
    return c.outline().image()

def hood_legs(c, step, x0, y0, col, foot=53, w=5, amp=4):
    for k, side in enumerate((1, -1)):
        x = x0 + side * w * .8; s = sin(step + (0 if side < 0 else pi)) * amp; f = foot - max(0, cos(step + (0 if side < 0 else pi))) * (1.4 if step else 0); q = ramp(col) and (col if side < 0 else "#2C3050")
        c.part([cap(x, y0, x + s * .7 + 1, (y0 + f) / 2, 3.2, 2.6), cap(x + s * .7 + 1, (y0 + f) / 2, x + s, f - 2, 2.6, 2.4)], q, shade=1)
        c.part([loop((x + s - 3, f + .8), (x + s - 3, f - 3), (x + s + 2, f - 3.4), (x + s + 6, f - .6), (x + s + 5.6, f + .8), n=4)], "#6A4634" if side < 0 else "#48303A", shade=1)

def mirrorer(step=0.0, bash=0):
    c = Canvas(64, 56); hood_legs(c, step, 27, 38, DARK); O = "#C88A34"
    c.part([poly((14, 24), (18, 20), (20, 36), (12, 40), (10, 32))], CLOTH, shade=1)          # capa corta
    b = c.part([loop((18, 22), (28, 20), (37, 22), (39, 32), (40, 42), (28, 43.6), (15, 42), (18, 32))], O, shade=5)
    c.crease(cur([(29, 21, .5), (30, 32, .5), (29, 43, .5)]), O, clip=b); c.part([cap(17, 35, 39, 35, 1.4)], "#6A4634", shade=0); c.part([ell(33, 35, 1.8)], BRASS, shade=0); c.rivets([(21, 26), (22, 39)], O)
    c.part([loop((19, 17), (20, 9), (28, 6), (36, 9), (38, 16), (34, 21), (24, 22))], STEEL, shade=4); c.part([poly((24, 7), (27, 1.4), (31, 6))], CLOTH, shade=1)
    c.part([poly((27, 11), (38, 11), (39, 17), (28, 18))], DARK, shade=0); c.dot(31, 13, "#FFD24A", 6, 3); c.dot(33, 13, "#FFF6D0", 2, 2)
    c.part([cap(33, 26, 40 + bash, 30, 2.8, 2.4)], O, shade=1); c.part([ell(42 + bash, 30, 2.6)], "#6A4634", shade=0)
    m = c.part([loop((41 + bash, 14), (47 + bash, 7), (52 + bash, 14), (54 + bash, 29), (52 + bash, 44), (47 + bash, 51), (42 + bash, 44), (44 + bash, 29), n=4)], BRASS, shade=1)
    m = c.flat([loop((44 + bash, 15), (47 + bash, 10), (50 + bash, 15), (52 + bash, 29), (50 + bash, 43), (47 + bash, 48), (44.6 + bash, 43), (46.4 + bash, 29), n=4)], ramp(MIRROR)[3])
    c.on(MIRROR, 2, m, poly((40 + bash, 50), (54 + bash, 34), (54 + bash, 50))); c.on(MIRROR, 5, m, cap(47 + bash, 26, 52 + bash, 14, 1.3), cap(48 + bash, 31, 52 + bash, 23, .6))
    return c.outline().image()

def moth(flap):
    c = Canvas(44, 36); Y, O = "#F8D06C", "#E08C3C"
    for s in (-1, 1):
        c.part([loop((22, 19), (22 + s * 9, 21 + flap * .3), (22 + s * 15, 26 + flap * .4), (22 + s * 11, 32 + flap * .2), (22 + s * 4, 28))], O, shade=2); c.flat([ell(22 + s * 10, 27 + flap * .3, 1.6)], "#7A3A44")
        w = c.part([loop((22, 13), (22 + s * 9, 6 + flap * .8), (22 + s * 18, 3 + flap), (22 + s * 20, 10 + flap * .9), (22 + s * 15, 20 + flap * .4), (22 + s * 5, 22))], Y, shade=2)
        c.on(O, 3, w, *cur([(22 + s * 18.4, 3 + flap, 1.4), (22 + s * 19.6, 11 + flap * .8, 1.4), (22 + s * 14, 20 + flap * .4, 1.2)]))
        x, y = 22 + s * 12, 12 + flap * .6; c.flat([ell(x, y, 3.4)], "#7A3A44"); c.flat([ell(x, y, 2.5)], "#FFFFFF"); c.dot(x - .5, y - .5, "#8FE0F0", 2, 2)
        c.part(cur([(22 + s * 1.4, 10, .8), (22 + s * 4, 5, .7), (22 + s * 7, 4, .9)]), "#8A5238", light=0, shade=0)
    b = c.part([loop((22, 14), (25.4, 18), (24.6, 25), (22, 29), (19.4, 25), (18.6, 18))], "#B06A3C", shade=3)
    for y in (20, 23, 26): c.crease([cap(18, y, 26, y, .5)], "#B06A3C", clip=b)
    c.part([ell(22, 14, 4.4, 3)], BONE, shade=1); c.part([ell(22, 11, 3.6, 3.2)], "#B06A3C", shade=1); c.dot(20, 10, INK, 2, 3); c.dot(23, 10, INK, 2, 3); c.dot(20, 10, "#FFFFFF"); c.dot(23, 10, "#FFFFFF")
    return c.outline().image()

def helio(open_=False):
    c = Canvas(48, 64)
    c.part([loop((11, 63), (14, 58), (20, 50), (21, 36), (27, 36), (28, 50), (34, 58), (37, 63), n=4)], STEEL, shade=4); c.part([cap(13, 61.6, 35, 61.6, 1.6)], DARK, shade=1); c.part([cap(20, 50, 28, 50, 1.4)], BRASS, shade=0)
    c.part(cur([(9, 20, 1.8), (13, 32, 2.2), (24, 37, 2.6), (35, 32, 2.2), (39, 20, 1.8)]), BRASS, shade=1)
    for s in (-1, 1): c.part([ell(24 + s * 15.4, 19, 2.6)], BRASS, shade=1)
    c.part([ell(24, 18, 14.6)], DARK, shade=3); t = ramp("#FFD66C" if open_ else "#7CCFE4"); m = c.flat([ell(24, 18, 11.4)], t[2])
    c.flat([ell(24, 17.4, 10)], t[3]); c.flat([ell(23, 15.6, 7.4)], t[4])
    if open_: c.flat([ell(24, 18, 5)], "#FFFFFF")
    else: c.flat([ell(24, 18, 4.6)], INK); c.flat([ell(24, 18, 3.4)], ramp("#3A8AA8")[3]); c.dot(24, 16, "#FFFFFF", 1, 1)
    c.flat([cap(16, 14, 20, 9.6, 1.1)], "#FFFFFF"); c.dot(16, 18, "#FFFFFF")
    if not open_: c.part([loop((11, 13), (17, 6), (24, 4), (31, 6), (37, 13), (30, 11), (24, 10), (18, 11), n=4)], BRASS, shade=1)    # párpado de latón
    return c.outline().image()

def helmet(c, x, y, eye="#FFB04A", w=5):
    c.part([ell(x + 1, y + 2, 8.6, 7.6)], DARK, shade=2)
    c.part([loop((x - 12, y), (x - 9, y - 6), (x - 1, y - 9.4), (x + 8, y - 7), (x + 12, y - 1), (x + 14, y + 1), n=5), poly((x - 12, y - 1), (x + 14, y - 1), (x + 14, y + 1), (x - 12, y + 1))], OLIVE, shade=3)
    c.part([cap(x - 11, y, x + 13, y, 1.1)], "#5C6640", shade=0); c.dot(x + 3, y + 3, eye, w, 3); c.dot(x + 5, y + 3, "#FFF6D0", 2, 2)

def sapper(up=True, phase=0):
    c = Canvas(52, 50)
    if not up:
        for k in range(5): c.part([loop((4 + k * 8, 50), (5 + k * 8, 46 - (k % 2) * 2 - phase), (10 + k * 8, 43 - (k % 2) * 2 - phase), (15 + k * 8, 46 - (k % 2) * 2 - phase), (16 + k * 8, 50), n=4)], "#8A7A5C", shade=2)
        c.part([loop((18, 46 - phase), (20, 41 - phase), (26, 39 - phase), (32, 41 - phase), (35, 46 - phase), n=4)], OLIVE, shade=2)
        return c.outline().image()
    c.part([cap(17, 26, 10, 31, 2.8, 2.4), cap(10, 31, 9, 36, 2.2, 1.8)], OLIVE, shade=1); c.part([ell(9, 37, 2.2)], "#6A4634", shade=0)
    b = c.part([loop((14, 49.4), (16, 36), (17, 24), (26, 20), (35, 23), (36, 36), (39, 49.4), (26, 48), n=5)], OLIVE, shade=5)
    for x, d in ((22, -2), (30, 1)): c.crease(cur([(x, 36, .5), (x + d, 49, .7)]), OLIVE, clip=b)
    c.part([cap(17, 35, 36, 35, 1.6)], "#6A4634", shade=0); c.part([poly((20, 36), (26, 36), (26, 42), (20, 42))], "#96703A", shade=1); c.part([loop((17, 22), (26, 19), (36, 22), (33, 27), (20, 27), n=4)], CLOTH, shade=2)
    helmet(c, 25, 14)
    p = phase * 6; c.part([cap(38, 26 + p * .4, 47, 9 + p, 1.3)], WOOD, shade=0)      # la pala
    c.part([loop((43, 12 + p), (45, 4 + p), (51, .8 + p), (51.4, 7 + p), (48, 14 + p), n=4)], "#A8B2D0", shade=1)
    c.part([cap(33, 26, 38, 24 + p * .4, 2.8, 2.4)], OLIVE, shade=1); c.part([ell(40, 22 + p * .4, 2.4)], "#6A4634", shade=0)
    return c.outline().image()

def sentry(up=False, fire=False):
    c = Canvas(64, 52); S = "#C8AC74"
    if up:
        c.part([loop((18, 38), (20, 26), (28, 23), (37, 26), (39, 38), n=4)], OLIVE, shade=3); helmet(c, 27, 14, "#FF6A4A" if fire else "#FFB04A")
        c.part([cap(28, 27, 36, 27, 3)], "#6A4634", shade=1); c.part([cap(34, 25, 46, 25, 2.6)], STEEL, shade=1); c.part([cap(46, 25, 58, 25, 1.6)], DARK, shade=0); c.part([cap(57, 25, 59, 25, 2.2)], BRASS, shade=0)
        if fire: c.flat([poly((60, 25), (63.6, 20), (62, 25), (63.6, 30))], "#FFC94A"); c.flat([ell(61, 25, 2)], "#FFFFFF")
    for x, y in ((22, 38), (38, 38), (14, 46), (46, 46), (30, 47)):
        b = c.part([loop((x - 9, y), (x - 7, y - 4), (x, y - 5), (x + 7, y - 4), (x + 9, y), (x + 7, y + 4), (x, y + 5), (x - 7, y + 4), n=4)], S, shade=4)
        c.on("#8A6C40", 3, b, cap(x + 6, y - 5, x + 6, y + 5, .5)); c.dot(x + 7, y - 1, "#8A6C40", 2, 1); c.crease([cap(x - 4, y + 1, x - 1, y + 2, .4)], S)
    return c.outline().image()

def broken(i=0, calm=False):
    c = Canvas(40, 40); W, y = "#B8CCC8", 20 + i
    c.part([cap(11, y, 6, y - 3 - i, 1.8, 1)], W, shade=1); c.part([poly((28, y - 9), (36, y - 16), (34, y - 6), (30, y - 5))], W, shade=1); c.crease([cap(30, y - 8, 34, y - 13, .4)], W)
    c.part([cap(19, y - 10, 17, y - 14, .9)], BRASS, shade=0); c.flat([ell(17, y - 15, 1.6)], "#4FE0C0" if calm else "#FF5A4A")
    b = c.part([ell(20, y, 11)], W, shade=3)
    h = c.flat([poly((8, y - 8), (15, y - 13), (17, y - 6), (13, y - 4), (14, y), (9, y - 1))], INK, clip=b)            # carcasa rota
    c.flat([cap(11, y - 5, 14, y - 8, .7)], "#FFB04A", clip=h); c.dot(11, y - 3, STEEL, 2, 2)
    c.flat(cur([(13, y + 5, .7), (17, y + 7, .7), (15, y + 13, .7)]), "#FFB04A"); c.dot(15, y + 13, "#FFF6D0", 1, 2)
    lens(c, 24, y, 6.4, "#4FE0C0" if calm else "#FF4A3E", DARK, dead=not calm and not i)
    return c.outline().image()

def master(cast=0, tired=False, i=0):
    c = Canvas(84, 92); b = 4 if tired else i; R = "#4A62A4"
    m = c.part([loop((25, 90), (31, 66 + b * .5), (34, 42 + b), (42, 38 + b), (50, 42 + b), (54, 66 + b * .5), (61, 90), (42, 88), n=5)], R, shade=7)
    for x1, x2 in ((38, 33), (47, 51)): c.crease(cur([(x1, 58 + b, .5), ((x1 + x2) / 2 - 1, 74, .7), (x2, 89, .8)]), R, clip=m)
    c.on(R, 4, m, *cur([(36, 58 + b, .5), (32, 74, .7), (30, 86, .7)]), *cur([(45, 60 + b, .4), (46, 74, .6), (46, 86, .6)]))
    c.on(BRASS, 3, m, *cur([(24, 87, 1.6), (42, 85, 1.6), (62, 87, 1.6)])); c.on(BRASS, 5, m, *cur([(24, 86, .5), (42, 84, .5), (62, 86, .5)]))
    c.part([cap(34, 55 + b, 50, 55 + b, 2)], BRASS, shade=1); c.part([poly((40, 56 + b), (44, 56 + b), (46, 72 + b), (42, 76 + b), (38, 72 + b))], "#8E2A50", shade=2); c.part([ell(42, 55 + b, 2.6)], MIRROR, shade=0)
    for s in (-1, 1):
        reach = 25 if cast else 16; lift = -14 if cast else (12 if tired else 4); hx, hy = 42 + s * reach, 50 + b + lift
        c.part([loop((42 + s * 7, 41 + b), (42 + s * 12, 43 + b), (hx + s * 2, hy - 2), (hx, hy + 7), (42 + s * 10, 53 + b), n=4)], R, shade=3); c.part([ell(hx + s * 2, hy + 1, 2.4)], BRASS, shade=0)
        x, y = 42 + s * (reach + 4), 50 + b + lift
        c.part([loop((x, y - 17), (x + s * 7, y - 9), (x + s * 7, y + 9), (x, y + 17), (x - s * 6, y + 9), (x - s * 6, y - 9), n=4)], BRASS, shade=1)
        g = c.flat([loop((x, y - 14), (x + s * 4.6, y - 8), (x + s * 4.6, y + 8), (x, y + 14), (x - s * 3.8, y + 8), (x - s * 3.8, y - 8), n=4)], ramp(MIRROR)[4 if cast else 3])
        c.on(MIRROR, 2, g, poly((x - 7, y + 15), (x + 7, y + 2), (x + 7, y + 15))); c.on(MIRROR, 5, g, cap(x - 4, y + 1, x + 4, y - 8, 1.2))
    c.part([loop((31, 45 + b), (35, 39 + b), (42, 37 + b), (49, 39 + b), (53, 45 + b), (42, 49 + b), n=5)], BRASS, shade=2)
    c.part([loop((34, 20 + b), (50, 20 + b), (50, 31 + b), (46, 38 + b), (42, 40 + b), (38, 38 + b), (34, 31 + b), n=4)], "#E8D4A4", shade=3)   # máscara
    c.crease([cap(42, 30 + b, 42, 33 + b, .5), cap(39, 36 + b, 45, 36 + b, .5)], "#E8D4A4")
    h = c.part([loop((25, 24 + b), (33, 19 + b), (39, 10 + b), (42, .8 + b), (45, 10 + b), (51, 19 + b), (59, 24 + b), (42, 21 + b), n=5)], BRASS, shade=4); c.on(BRASS, 1, h, *cur([(27, 23 + b, .6), (42, 19.6 + b, .7), (57, 23 + b, .6)]))
    c.part([ell(42, 14 + b, 4.6)], BRASS, shade=1); c.flat([ell(42, 14 + b, 3.4)], "#FFF6D0" if cast else ramp(MIRROR)[3]); c.dot(40, 12 + b, "#FFFFFF", 2, 1)
    for x in (37, 44):
        if tired: c.dot(x, 30 + b, INK, 4, 1)
        else: c.dot(x, 25 + b, INK, 4, 5); c.dot(x + 1, 26 + b, "#5AE0F0", 2, 3); c.dot(x + 1, 26 + b, "#FFFFFF")
    return c.outline().image()

def order(open_=False, fire=False):
    c = Canvas(120, 104); A, B = "#5E7050", "#7C8C62"
    c.part([poly((5, 103), (9, 84), (18, 71), (102, 71), (111, 84), (115, 103))], A, shade=6); c.part([poly((5, 103), (8, 90), (112, 90), (115, 103))], "#4A5644", shade=2)
    for x in range(12, 106, 12): c.flat([poly((x + 4, 93), (x + 10, 93), (x + 5, 100), (x - 1, 100))], ramp("#F0B43C")[3])
    b = c.part([loop((19, 72), (24, 48), (32, 30), (44, 25), (76, 25), (88, 30), (96, 48), (101, 72), n=4)], B, shade=8)
    c.crease([cap(25, 50, 33, 50, .6), cap(87, 50, 95, 50, .6)], B, clip=b); c.rivets([(26, 60), (28, 42), (90, 42), (92, 60), (22, 80), (96, 80), (58, 80)], B)
    c.part([cap(74, 26, 74, 8, 1.4, 1)], STEEL, shade=0); c.part([ell(74, 6, 3.6)], "#F0485A", shade=1); c.part([poly((44, 25), (48, 17), (62, 17), (66, 25))], A, shade=2); c.dot(50, 20, "#FFD24A", 11, 2)
    if open_:
        for s in (-1, 1): c.part([poly((60 + s * 23, 34), (60 + s * 31, 30), (60 + s * 35, 66), (60 + s * 27, 67))], STEEL, shade=2)
        c.part([poly((36, 33), (84, 33), (88, 67), (32, 67))], "#241C38", shade=0); lens(c, 60, 50, 15, "#FF8A3A", BRASS)
        for s in (-1, 1): c.flat([cap(60 + s * 18, 38, 60 + s * 22, 62, .8)], "#F0702A")
    else:
        c.part([loop((35, 32), (85, 32), (89, 68), (31, 68), n=2)], STEEL, shade=4)
        for y in (39, 48, 57): c.part([poly((38, y), (82, y), (83, y + 5), (37, y + 5))], DARK, shade=1)
        c.dot(50, 49, INK, 20, 3); c.dot(52, 49, "#FF4A3A", 16, 3); c.dot(56, 50, "#FFE0B0", 6, 1)
        c.part([poly((40, 63), (50, 63), (50, 66), (40, 66))], BONE, shade=0)
    for y in (46, 78):
        c.part([ell(96, y, 7)], A, shade=2); c.part([cap(98, y, 110, y, 4.6, 4)], DARK, shade=2); c.part([poly((109, y - 5), (117, y - 5), (117, y + 5), (109, y + 5))], STEEL, shade=1); c.dot(116, y - 2, INK, 1, 4)
        if fire: c.flat([ell(117, y, 3.4)], "#FFC94A"); c.flat([ell(117, y, 2)], "#FFFFFF")
    return c.outline().image()

def breaker(mouth=0, dim=False):
    c = Canvas(136, 116); G, P = "#6A7298", "#98A4C4"; jaw = 6 + mouth * 14
    for k, (x, h) in enumerate(((14, 14), (30, 4), (50, 1), (70, 6))): c.part([loop((x - 7, 28 - (k in (1, 2)) * 8), (x - 2, h + 6), (x + 6, h), (x + 7, h + 10), (x + 11, 26 - (k in (1, 2)) * 9), n=4)], P, shade=3)
    b = c.part([loop((8, 60), (14, 34), (32, 18), (58, 12), (84, 20), (100, 38), (92, 60), (99, 80), (82, 98), (56, 105), (30, 98), (13, 82))], G, shade=14)
    for a in (((18, 34, .8), (30, 60, .8), (22, 94, .8)), ((56, 12, .8), (62, 28, .8), (58, 40, .8)), ((40, 104, .8), (52, 86, .8), (64, 78, .8)), ((10, 62, .8), (24, 64, .8), (34, 62, .8))):
        c.crease(cur(a), G, clip=b); c.on(G, 4, b, *cur([(x + 1.6, y + .6, .5) for x, y, _ in a]))
    c.rivets([(24, 40), (31, 52), (30, 74), (50, 20), (66, 24), (18, 58), (52, 92), (74, 88), (36, 90)], G)
    c.part([poly((36, 80), (52, 76), (56, 90), (42, 95))], RUST, shade=2); c.rivets([(39, 81), (50, 79), (43, 91), (52, 88)], RUST)
    for y in (43, 50, 57): c.part([cap(10, y, 20, y + 1, 1.6)], DARK, shade=0)
    c.flat([loop((60, 59), (84, 50 - jaw * .5), (112, 58), (84, 68 + jaw * .5), n=4)], INK)
    if mouth:
        for r, q in ((8 + mouth * 6, "#A8302A"), (5 + mouth * 5, "#FF8A3A"), (3 + mouth * 3, "#FFF0B0")): c.flat([ell(80, 59, r)], q)
    for s in (-1, 1):   # mandíbulas de pala, con dientes de vidrio
        Y = lambda v: 59 + s * (v)
        for k in range(4): c.part([poly((82 + k * 12, Y(jaw * .8 + 6 - k)), (88 + k * 12, Y(jaw * .32 - 3 + k * .4)), (93 + k * 12, Y(jaw * .85 + 6 - k)))], "#C4F4F0", shade=1); 
        j = c.part([loop((58, Y(jaw * .5)), (66, Y(jaw * .9 + 13)), (90, Y(jaw * 1.1 + 15)), (120, Y(jaw * 1.1 + 12)), (133, Y(jaw * .8 + 2)), (118, Y(jaw * .8 + 5)), (92, Y(jaw * .7 + 6)), (72, Y(jaw * .3 + 3)), n=4)], P, shade=4)
        c.rivets([(72, Y(jaw * .9 + 7)), (90, Y(jaw + 10)), (110, Y(jaw + 9))], P)
    c.part([ell(60, 60, 7)], BRASS, shade=2); c.flat([ell(60, 60, 2.4)], INK)
    c.part([loop((34, 30), (48, 24), (62, 30), (61, 42), (48, 47), (35, 42), n=4)], DARK, shade=3); lens(c, 49, 36, 8.4, "#FF3A34", BRASS, dead=dim); c.part([poly((34, 27), (64, 30), (63, 34), (35, 32))], G, shade=1)
    return c.outline().image()

def segment():
    c = Canvas(72, 60); G = "#626A8E"
    for x in (12, 45): c.part([loop((x - 3, 17), (x + 4, 7), (x + 11, 1), (x + 13, 10), (x + 16, 14), n=4)], "#98A4C4", shade=3)
    b = c.part([loop((3, 30), (10, 11), (36, 4), (62, 11), (69, 30), (62, 49), (36, 57), (10, 49))], G, shade=12)
    c.part(cur([(4, 34, 2), (36, 37, 2.6), (68, 34, 2)]), DARK, shade=1); c.crease(cur([(26, 4, .7), (21, 20, .7), (24, 35, .7)]), G, clip=b); c.crease(cur([(48, 38, .7), (51, 48, .7), (47, 57, .7)]), G, clip=b)
    c.rivets([(14, 22), (32, 14), (54, 18), (18, 46), (38, 48), (58, 42)], G); c.part([poly((34, 18), (46, 16), (47, 26), (36, 28))], RUST, shade=1); c.rivets([(36, 19), (43, 23)], RUST)
    return c.outline().image()

HOT, COLD = "#F0702A", "#7A9AB0"
def slag(step=0.0, squash=0):
    c = Canvas(48, 40); b = sin(step) * 1.5; K = "#5C4254"
    for x in (13, 24, 34): c.part([loop((x - 4 + sin(step + x) * 2, 39.4), (x - 2 + sin(step + x) * 2, 34), (x + 3 + sin(step + x) * 2, 34), (x + 5 + sin(step + x) * 2, 39.4), n=4)], K, shade=1)
    m = c.part([loop((8, 32), (10, 23 - b), (18, 17 - b), (28, 16.4 - b), (37, 21 - b), (41, 30), (36, 37), (24, 38), (12, 37))], K, shade=7)
    for x, y, r in ((13, 21, 3), (22, 16.4, 3.6), (31, 17, 2.8)): c.part([poly((x - r, y - b + 2), (x - r * .5, y - r - b), (x + r * .7, y - r * .8 - b), (x + r, y + 2 - b))], ramp(K) and "#74546A", shade=1)
    for col, w in ((HOT, 1.5), (GLOW, .7)): c.flat([*cur([(10, 28, w), (16, 25 + b, w), (20, 31, w), (25, 34, w * .7)]), *cur([(20, 31, w * .8), (24, 25, w * .8), (23, 20, w * .5)])], col, clip=m)
    c.flat([loop((29, 25 - b), (33, 23 - b), (39, 26 - b), (37, 29 - b), (31, 29 - b), n=4)], INK); c.dot(31, 25 - b, "#FFC94A", 6, 3); c.dot(34, 25 - b, "#FFFFFF", 2, 2)
    c.flat([cap(31, 33, 38, 32.4, 1.3)], INK); c.flat([cap(32, 33, 37, 32.6, .7)], HOT)
    return c.outline().image()

def bellows(blow=0):
    c = Canvas(64, 52); q = 4 if blow else 0
    for x, col in ((34, "#2C3050"), (18, DARK)): c.part([cap(x, 38, x + 1, 47, 2.8, 2.4)], col, shade=1); c.part([loop((x - 3, 51), (x - 3, 46), (x + 3, 46), (x + 8, 50), (x + 7, 51), n=4)], "#6A4634", shade=1)
    b = c.part([poly((5, 41 - q), (7, 11 + q), (13, 15 + q), (16, 12.6 + q), (21, 17 + q * .7), (24, 14.6 + q * .7), (29, 18.6 + q * .4), (32, 17), (38, 19), (38, 36), (32, 38), (29, 36 - q * .4), (24, 39 - q * .7), (21, 37 - q * .7), (16, 40.6 - q), (13, 38 - q))], "#C04E3C", shade=4)
    for x, t in ((13, 1), (21, .7), (29, .4)): c.crease([cap(x, 16 + q * t, x, 37 - q * t, .7)], "#C04E3C", clip=b); c.on("#C04E3C", 4, b, cap(x + 3, 15 + q * t, x + 3, 30 - q * t, .6))
    c.part([poly((3, 42 - q), (5, 10 + q), (9, 10 + q), (7, 42 - q))], WOOD, shade=1)
    c.part([loop((37, 18), (44, 20), (53, 24), (53, 31), (44, 34), (37, 37), n=4)], BRASS, shade=4); c.part([cap(54, 23, 54, 32, 2)], DARK, shade=1); c.dot(41, 24, INK, 5, 4); c.dot(42, 25, "#FFB04A", 3, 2)   # cara en la boquilla
    c.crease([cap(40, 31, 48, 30, .5)], BRASS)
    if blow: c.flat([cap(57, 22, 63, 19, .9, .4), cap(57, 27.4, 63.4, 27.4, 1, .5), cap(57, 33, 63, 36, .9, .4)], "#F4ECE4")
    c.part([ell(22, 11 + q * .6, 4.6, 5)], STEEL, shade=2); c.part([cap(17, 8 + q * .6, 27, 8 + q * .6, 1.2)], BRASS, shade=0); c.dot(23, 10 + q * .6, "#FFB04A", 4, 2)
    return c.outline().image()

def anvil(angry=False):
    c = Canvas(56, 40); S = "#7C86AE"
    c.part([loop((8, 38.6), (12, 32), (19, 29), (19, 20), (37, 20), (37, 29), (44, 32), (48, 38.6), n=4)], S, shade=6)
    b = c.part([loop((1.4, 5), (12, 3), (42, 3), (54.6, 3), (53, 9), (47, 14), (38, 21), (28, 22), (18, 21), (10, 13), n=4)], S, shade=5); c.part([poly((8, 2), (54.6, 2), (54.6, 6), (8, 6))], "#B4C0DC", shade=1)
    c.crease([cap(12, 36, 44, 36, .5)], S); c.rivets([(15, 33), (39, 33)], S)
    for x, s in ((19, 1), (30, -1)):
        c.dot(x, 13, INK, 7, 5); c.dot(x + 1, 14, HOT if angry else "#8A6A8C", 5, 3)
        if angry: c.dot(x + 2, 14, "#FFF0B0", 3, 2)
        c.flat([poly((x - 1, 12 if s > 0 else 14.6), (x + 8, 14.6 if s > 0 else 12), (x + 8, 11), (x - 1, 11))], ramp(S)[2])
    c.flat([cap(24, 26, 32, 26, .8)] if not angry else [poly((23, 24), (33, 24), (30, 28), (26, 28))], INK)
    return c.outline().image()

def welder(step=0.0, torch=0):
    c = Canvas(64, 56); hood_legs(c, step, 26, 40, DARK)
    c.part([loop((7, 25), (12, 21), (17, 25), (17, 40), (12, 43), (7, 40), n=4)], "#C04E3C", shade=3); c.part([cap(12, 21, 12, 18, 1.6)], BRASS, shade=0); c.part([cap(7, 32, 17, 32, 1)], BRASS, shade=0)
    c.part(cur([(12, 18, 1), (18, 15, 1), (27, 26, 1), (40, 33, 1)]), "#2C2C46", shade=0)
    b = c.part([loop((16, 43), (18, 32), (19, 23), (27, 20), (36, 23), (38, 32), (40, 43), (28, 44.6), n=5)], "#8E7044", shade=5); a = c.part([poly((25, 24), (36, 24), (38, 42), (24, 42))], "#6A4634", shade=2); c.dot(28, 34, "#96703A", 6, 4)
    c.part([loop((19, 20), (18, 10), (24, 4), (33, 4), (39, 9), (39, 18), (35, 23), (24, 23), n=5)], "#50567E", shade=4); c.part([ell(23, 13, 2.6)], BRASS, shade=1)
    c.part([poly((28, 8), (39, 8), (39.6, 15), (28, 15))], INK, shade=0); c.dot(30, 10, GLOW if torch else "#4FD8C4", 9, 4); c.dot(31, 10, "#FFFFFF", 3, 1)
    c.part([cap(33, 27, 42, 31, 3, 2.6)], "#8E7044", shade=1); c.part([ell(44, 31, 2.8)], "#6A4634", shade=0); c.part([cap(44, 30, 53, 30, 1.7, 1.3)], BRASS, shade=1); c.part([cap(53, 30, 56, 30, 1.6)], STEEL, shade=0)
    if torch: c.flat([ell(59, 30, 3 + torch, 2 + torch)], "#6AD0FF"); c.flat([ell(58.6, 30, 1.6 + torch * .7, 1 + torch * .5)], "#FFFFFF")
    return c.outline().image()
