"""Rediseño: vertedero, Subsuelo, Yermo, Espejos, Zanja y Crisol."""
from lindo import *
MODS = ['creatures', 'undercity']
STEEL, DARK, BRASS, RUST, WOOD = "#7880A6", "#3C4060", "#D09A3C", "#A8542E", "#8A5238"
PINK, BONE, GLOW = "#E08C86", "#F2E8D4", "#FFC94A"

def rat(i):
    c = Canvas(44, 30); p = i / 4 * 2 * pi; y = 17 + abs(sin(p)) * -1.5; s = sin(p)
    c.part(cur([(12, y + 1, 1.5), (6, y - 1 + s, 1.3), (3, y - 6 + s * 2, 1.1), (6, y - 11 + s, .6)]), PINK, light=0)
    for hx, ph, far in ((17, pi, 1), (30, 0, 1), (14, 0, 0), (27, pi, 0)):
        a = sin(p + ph); fx = hx + a * 5; fy = 27 - max(0, cos(p + ph)) * 1.6
        c.part([cap(hx, y + 3, hx + a * 2 - 1, y + 7, 2.6 if hx < 20 else 2, 1.5), cap(hx + a * 2 - 1, y + 7, fx, fy, 1.4, 1)], "#4E4668" if far else "#7E7098", light=0)
        c.part([cap(fx, fy, fx + 2.4, fy, 1.1, .9)], "#B8686E" if far else PINK, light=0, shade=1)
    b = c.part([loop((9, y + 2), (12, y - 5), (20, y - 8), (28, y - 5), (32, y), (28, y + 5), (18, y + 6), (11, y + 5))], "#8478A0", shade=4)
    c.on("#8478A0", 4, b, poly((19, y + 6), (22, y + 3), (25, y + 5), (28, y + 2), (31, y + 7)))
    # chatarra atada al lomo: una placa y dos púas
    c.part([poly((12, y - 5), (14, y - 11), (17, y - 7), (20, y - 13), (23, y - 7), (26, y - 9), (27, y - 4), (20, y - 6))], RUST, shade=1)
    c.rivets([(16, y - 7), (23, y - 6)], RUST)
    h = c.part([loop((26, y - 1), (28, y - 5), (33, y - 5), (38, y), (42, y + 2.6), (40, y + 4.6), (33, y + 5.4), (27, y + 4))], "#9488AE", shade=3)
    c.on("#9488AE", 4, h, poly((32, y + 6), (35, y + 3), (42, y + 3.4), (41, y + 6)))
    c.part([ell(27.6, y - 6, 3.8, 4)], "#8478A0", shade=1); c.flat([ell(28, y - 5.4, 2.2, 2.4)], PINK)
    c.dot(33, y - 2, INK, 4, 3); c.dot(33, y - 2, "#FF5A3A", 3, 2); c.dot(34, y - 2, "#FFE0A0")
    c.dot(41, y + 1, PINK, 2, 2); c.dot(37, y + 5, BONE, 1, 2); c.dot(39, y + 5, BONE, 1, 1)
    return c.outline().image()

def bat(i, dive=False):
    c = Canvas(48, 36); flap = -2.2 if dive else sin(i / 4 * 2 * pi) * 9
    for side in (-1, 1):
        x = 24 + side * 4; tx, ty = 24 + side * (13 if dive else 21), 17 - flap; ex, ey = x + side * 7, 9 - flap * .7
        w = c.part([loop((x, 14), (ex, ey), (tx, ty), n=1), poly((x, 13), (ex, ey), (tx, ty), (x + side * 13.5, 19 - flap * .5), (x + side * 11, 24 - flap * .3), (x + side * 7.5, 19 - flap * .15), (x + side * 4, 24), (x, 22))], "#C4504A" if side > 0 else "#9C3C4A", shade=2)
        for q in ((x + side * 11, 23 - flap * .3), (x + side * 4, 23)): c.crease([cap(ex, ey, *q, .5)], "#8E3A46", clip=w)
        c.part([cap(x, 14, ex, ey, 1.5, 1.2), cap(ex, ey, tx, ty, 1.2, .6)], "#7A3444", shade=1)
    c.part([ell(24, 20, 5.6, 7)], "#8A4048", shade=3); c.flat([poly((21, 20), (23, 19), (25, 19), (27, 20), (26, 25), (24, 26), (22, 25))], ramp("#D08068")[3])
    for s_ in (-1, 1):
        c.part([poly((24 + s_ * 6, 13), (24 + s_ * 6.5, 2.4), (24 + s_ * .6, 9))], "#8A4048", shade=1); c.flat([poly((24 + s_ * 5, 11), (24 + s_ * 5.4, 5.4), (24 + s_ * 2.2, 9.4))], PINK)
    c.part([ell(24, 14.4, 6.6, 5.8)], "#A04C4C", shade=2)
    for x in (20, 26): c.dot(x, 12, INK, 3, 4); c.dot(x, 13, "#FFC94A", 3, 2); c.dot(x + 1, 13, INK, 1, 2)
    c.dot(23, 16, INK, 2, 1); c.dot(22, 18, BONE, 1, 2); c.dot(25, 18, BONE, 1, 2)
    return c.outline().image()

def scout(i):
    c = Canvas(40, 36)
    c.part([cap(20, 10, 20, 6, 1.6)], STEEL, shade=1); c.part([cap(6, 8, 34, 8, 1)], STEEL, light=0)
    for x in (6, 34):
        w = 7 if i % 2 else 3
        c.part([cap(x, 8, x, 5, 1.4)], BRASS, shade=1); c.flat([cap(x - w, 4, x + w, 4, .8)], "#DCE8F4")
    c.part([poly((9, 20), (3, 15), (4, 24), (10, 26))], RUST, shade=1)
    b = c.part([loop((10, 17), (14, 11), (22, 10), (29, 13), (31, 20), (27, 27), (19, 29), (12, 26))], "#6C749E", shade=5)
    c.on("#6C749E", 2, b, poly((9, 21), (32, 21), (32, 22), (9, 22))); c.rivets([(13, 17), (15, 25)], "#6C749E")
    c.flat([poly((11, 23), (18, 23), (17, 25), (12, 25))], ramp(RUST)[3])
    lens(c, 25, 18, 5.8, "#F0343A")
    c.part([cap(19, 29, 19, 32, 1.6, 1.2)], BRASS, shade=1)
    return c.outline().image()

def shield(i):
    c = Canvas(52, 48); b = sin(i / 4 * 2 * pi)
    c.part([poly((11, 44), (15, 34), (33, 34), (37, 44))], DARK, shade=2)
    c.part([cap(14, 43, 34, 43, 3.6)], "#2C2C46", shade=1)
    for x in (15, 24, 33):
        c.part([ell(x, 43, 2.8)], STEEL, shade=1); c.dot(x + round(cos(i * pi / 2)), 43 + round(sin(i * pi / 2)), INK, 1, 1)
    c.part([poly((7, 17 + b), (13, 15 + b), (13, 31 + b), (7, 29 + b))], "#F0A038", shade=1); c.flat([cap(9, 20 + b, 11, 20 + b, .6), cap(9, 25 + b, 11, 25 + b, .6)], "#FFF0B0")
    t = c.part([loop((11, 24 + b), (13, 12 + b), (20, 6 + b), (29, 7 + b), (34, 14 + b), (34, 27 + b), (32, 35), (15, 35))], "#7A82AC", shade=5)
    c.crease([cap(12, 26 + b, 34, 26 + b, .5), cap(20, 27 + b, 20, 35, .5)], "#7A82AC", clip=t); c.on("#7A82AC", 4, t, cap(13, 27 + b, 34, 27 + b, .5))
    c.rivets([(16, 13 + b), (16, 30), (28, 30)], "#7A82AC")
    c.part([poly((20, 11 + b), (33, 11 + b), (35, 20 + b), (21, 21 + b))], DARK, shade=1); lamp(c, 27, 15 + b, "#FF5A3A", 5, 3)
    c.part([cap(31, 30 + b, 38, 29 + b, 2.4)], BRASS, shade=1)
    s = c.part([loop((37, 4 + b), (43, 8 + b), (46, 20 + b), (45, 33 + b), (39, 44 + b), (37, 40 + b), (39, 24 + b), n=5)], "#C4D0E8", shade=2)
    c.part([loop((41, 15 + b), (43, 24 + b), (41, 34 + b), (40.4, 24 + b))], "#4FC7E8", shade=1); c.rivets([(40, 9 + b), (41, 39 + b)], "#C4D0E8")
    return c.outline().image()

SLIME, GEL = "#6CB040", "#C6EC68"
def blob(q):
    c = Canvas(40, 30); w, h = 13 + q * 3, 11 - q * 4; t = 28 - 2 * h
    b = c.part([loop((20 - w - 3, 28.4), (20 - w + 1, 27 - h * .7), (20 - w * .6, t + h * .3), (20, t - .6), (20 + w * .6, t + h * .3), (20 + w - 1, 27 - h * .7), (20 + w + 3, 28.4))], SLIME, shade=6)
    c.flat([cap(20 - w * .5, t + h * .42, 20 - w * .2, t + h * .2, 1.4, 1)], GEL); c.dot(20 - w * .62, t + h * .8, GEL, 1, 2)
    c.on(SLIME, 2, b, poly((20 - w, 28.4), (20 - w * .5, 26), (20, 27.4), (20 + w * .5, 25.6), (20 + w, 28.4), (20, 31)))
    c.part([poly((10, 26.6), (13, 22.6), (17, 24.4), (15, 28))], BRASS, shade=1); c.dot(13, 25, INK)
    c.flat([ell(31 - w * .2, 24, 1.2)], GEL)
    for x, r in ((18, 4), (27, 3.2)):
        y = 27 - h; c.part([ell(x, y, r)], BONE, shade=1, light=0); c.flat([ell(x + 1, y, r * .5, r * .62)], INK); c.dot(x, y - 2, "#FFFFFF", 1, 1)
    c.flat([cap(20, 29 - h * .4, 25, 29 - h * .4, .9)], INK)
    return c.outline().image()

def crawler(i):
    c = Canvas(44, 36)
    for side in (-1, 1):
        for k in range(3):
            a = (.5 + k * .55) + sin(i * pi / 2 + k) * .12
            kx, ky = 22 + side * cos(a) * 13, 14 - sin(a) * 7 + k * 3
            c.part([cap(22 + side * 6, 17, kx, ky, 1.5, 1.2), cap(kx, ky, kx + side * 4, ky + 12, 1.2, .5)], "#8E98B4" if k else "#6A7296", light=0)
            c.part([ell(kx, ky, 1.7)], BRASS, shade=0, light=0)
    c.part([ell(22, 13, 8.4, 7.4)], "#5A5E88", shade=3); c.part([poly((19, 7), (25, 7), (23.4, 11.6), (25, 16), (19, 16), (20.6, 11.6))], "#E04A48", shade=1)
    c.part([ell(22, 20, 7, 6)], "#4A4E74", shade=2); c.part([cap(16, 15.6, 28, 15.6, 1.3)], BRASS, shade=1)
    for x, y, w in ((17, 19, 2), (20, 19, 4), (25, 19, 2)): c.dot(x, y, "#FF6A3A", w, 3 if w > 2 else 2); 
    c.dot(21, 19, "#FFF0B0", 2, 1)
    for s_ in (-1, 1): c.part([poly((22 + s_ * 4.6, 24), (22 + s_ * 5, 28), (22 + s_ * .8, 31), (22 + s_ * 1.4, 25))], BONE, shade=1)
    return c.outline().image()

def meter(opened):
    c = Canvas(44, 44)
    c.part([poly((7, 43), (12, 34), (32, 34), (37, 43))], DARK, shade=2); c.rivets([(13, 40), (30, 40)], DARK)
    c.part([ell(22, 21, 14.6)], BRASS, shade=4)
    for k in range(8): c.dot(21.4 + cos(k * pi / 4 + .4) * 12.4, 20.4 + sin(k * pi / 4 + .4) * 12.4, ramp(BRASS)[1])
    if opened:
        c.flat([ell(22, 21, 10.6)], INK); c.flat([cap(15, 14, 29, 28, 1), cap(29, 14, 15, 28, 1)], ramp(RUST)[2]); lens(c, 22, 21, 7, "#F0485A")
        c.part([loop((8, 11), (13, 2), (22, .8), (31, 2), (36, 11), (22, 7))], BRASS, shade=2)
    else:
        f = c.part([ell(22, 21, 10.8)], "#F4E8CC", shade=1, light=0)
        c.on("#F4E8CC", 2, f, poly((8, 12), (36, 12), (36, 9), (8, 9)))
        for k in range(7): a = pi * .85 + k * pi * .22; c.dot(21.5 + cos(a) * 8.2, 20.5 + sin(a) * 8.2, "#C43A3A" if k > 4 else INK, 1, 1)
        for x in (16, 25): c.dot(x, 17, INK, 3, 4); c.dot(x, 17, "#FFFFFF")          # la esfera también es su cara
        c.dot(15, 15, INK, 4); c.dot(25, 15, INK, 4)
        c.flat([cap(21, 25, 27, 22, .8)], "#D8403C"); c.part([ell(21, 25, 1.8)], BRASS, shade=0)
    c.part([cap(35, 24, 40.6, 24, 3.2, 2.6)], STEEL, shade=1); c.part([cap(41.4, 22, 41.4, 26, 1.4)], RUST, shade=0)
    return c.outline().image()

def rattigan(step=0, y=0, arm=0.0, lean=0, stun=False, blink=False):
    c = Canvas(136, 108); bx, by = 66 + lean, 62 + y
    for side, back in ((1, True), (-1, False)):
        hip = bx + side * 14; k = sin(step + (pi if back else 0)); kx, foot = hip + side * 9 + k * 5, hip + side * 4 + k * 10; fy = 100 - max(0, cos(step + (pi if back else 0))) * 4
        col = "#555A80" if back else STEEL
        c.part([cap(hip, by + 12, kx, by + 23, 5.6, 4)], col, shade=2); c.part([cap(kx, by + 23, foot, fy, 3.2, 2.6)], DARK, shade=1); c.part([ell(kx, by + 23, 4)], BRASS, shade=1)
        c.part([loop((foot - 9, fy + 5), (foot - 6, fy - 2), (foot + 4, fy - 3), (foot + 13, fy + 3), (foot + 12, fy + 5))], BRASS if not back else "#96703A", shade=2)
    def claw(sx, sy, angle, back):
        ex, ey = sx + cos(angle) * 20, sy + sin(angle) * 20; hx, hy = ex + cos(angle * .5) * 18, ey + sin(angle * .5 + .3) * 18; col = "#555A80" if back else STEEL
        c.part([cap(sx, sy, ex, ey, 5.4, 4)], col, shade=2); c.part([cap(ex, ey, hx, hy, 4, 3.4)], col, shade=2); c.part([ell(ex, ey, 4.4)], BRASS, shade=1); c.part([ell(sx, sy, 6)], col, shade=2)
        for d in (-.6, 0, .6):
            a = angle * .5 + .3 + d; mx, my = hx + cos(a + .25) * 8, hy + sin(a + .25) * 8
            c.part([cap(hx, hy, mx, my, 2.8, 2.2), cap(mx, my, hx + cos(a - .1) * 16, hy + sin(a - .1) * 16, 2.2, .4)], "#D4DCEC" if not back else "#9CA6C4", shade=1)
        c.part([ell(hx, hy, 4)], BRASS, shade=1)
    claw(bx + 14, by - 6, .5 + arm * .7, True)
    b = c.part([loop((bx - 26, by), (bx - 21, by - 14), (bx, by - 20), (bx + 21, by - 14), (bx + 26, by), (bx + 18, by + 16), (bx, by + 21), (bx - 18, by + 16))], "#A05A3A", shade=8)
    c.crease([cap(bx - 24, by + 3, bx - 14, by + 17, .6), cap(bx + 24, by + 3, bx + 14, by + 17, .6)], "#A05A3A"); c.rivets([(bx - 20, by + 2), (bx + 18, by + 2), (bx - 12, by + 15), (bx + 10, by + 15)], "#A05A3A")
    c.part(cur([(bx - 25, by - 4, 2.2), (bx, by - 1, 2.6), (bx + 25, by - 4, 2.2)]), BRASS, shade=1)
    for x, r in ((-14, 6), (1, 7.6), (15, 5.4)):
        c.part([ell(bx + x, by + 8, r + 1)], BRASS, shade=1); c.part([ell(bx + x, by + 8, r - .8)], BONE, shade=1, light=0); c.flat([cap(bx + x, by + 8, bx + x + r * .4, by + 8 - r * .5, .7)], "#D8403C")
    hx, hy = bx + 2, by - 30
    # abrigo real, cuello de piel y la rata: hocico largo, oreja redonda, corona de grifos
    m = c.part([loop((bx - 16, by - 12), (hx - 11, hy + 6), (hx + 2, hy + 2), (hx + 12, hy + 8), (bx + 18, by - 12), (bx, by - 8))], "#8E2A50", shade=4)
    c.part([cap(hx - 9, hy + 8, hx + 3, hy + 11, 4, 4.4), cap(hx + 3, hy + 11, hx + 11, hy + 8, 4.4, 3.4)], BONE, shade=2)
    for x_, y_ in ((-9, 9), (-2, 12), (5, 11), (10, 8)): c.dot(hx + x_, hy + y_, INK, 1, 2)
    fur = "#A08478"; c.part([ell(hx + 5, hy - 8, 4.6, 5)], ramp(fur) and "#80665E", shade=1)
    c.part([loop((hx - 10, hy + 1), (hx - 8, hy - 7), (hx, hy - 9), (hx + 7, hy - 6), (hx + 13, hy), (hx + 19, hy + 2.6), (hx + 17, hy + 6), (hx + 8, hy + 8), (hx - 4, hy + 8))], fur, shade=4)
    c.on(fur, 4, c.mask([loop((hx - 10, hy + 1), (hx - 8, hy - 7), (hx, hy - 9), (hx + 7, hy - 6), (hx + 13, hy), (hx + 19, hy + 2.6), (hx + 17, hy + 6), (hx + 8, hy + 8), (hx - 4, hy + 8))]), poly((hx + 4, hy + 9), (hx + 7, hy + 4), (hx + 20, hy + 4), (hx + 18, hy + 9)))
    c.part([ell(hx - 5, hy - 7, 6, 6.4)], fur, shade=2); c.flat([ell(hx - 4.4, hy - 6.4, 3.6, 4)], PINK); c.flat([ell(hx - 4, hy - 5.6, 2.4, 2.8)], ramp(PINK)[4])
    c.part([poly((hx - 7, hy - 9), (hx - 9, hy - 19), (hx - 3.6, hy - 14.6), (hx, hy - 21), (hx + 3.4, hy - 14), (hx + 9, hy - 17), (hx + 7, hy - 7.6), (hx, hy - 10))], "#F0BC3C", shade=2)
    c.flat([cap(hx - 6, hy - 10, hx, hy - 11.4, .6), cap(hx, hy - 11.4, hx + 7, hy - 9, .6)], ramp("#F0BC3C")[5]); c.part([ell(hx, hy - 14.4, 1.6)], "#E0405A", shade=0)
    c.part([ell(hx + 19, hy + 2.4, 1.8)], PINK, shade=0); c.flat([cap(hx + 9, hy + 6, hx + 17, hy + 5.4, .6)], INK); c.dot(hx + 14, hy + 6, BONE, 2, 3)
    if stun:
        for d in (0, 1, 2, 3): c.dot(hx + 5 + d, hy - 3 + d, INK); c.dot(hx + 8 - d, hy - 3 + d, INK)
    else: eye(c, hx + 5, hy - 3, "#F0B030", 5, 4, shut=blink); c.flat([cap(hx + 3, hy - 6, hx + 11, hy - 3.4, .8)], ramp(fur)[0])
    claw(bx - 16, by - 4, .5 + arm, False)
    return c.outline().image()

def stagnant(q, mouth=0.0, stun=False):
    c = Canvas(120, 92); w, h = 44 + q * 10, 36 - q * 13; cy = 88 - h; t = cy - h
    b = c.part([loop((60 - w - 9, 89), (60 - w + 1, cy + h * .45), (60 - w * .9, cy - h * .3), (60 - w * .45, t + h * .14), (60 + w * .05, t), (60 + w * .55, t + h * .2), (60 + w * .92, cy - h * .2), (60 + w, cy + h * .5), (60 + w + 9, 89))], SLIME, shade=14)
    c.on(SLIME, 2, b, poly((60 - w - 8, 92), (60 - w, 82), (60 - w * .7, 86), (60 - w * .4, 80), (60, 85), (60 + w * .4, 81), (60 + w * .7, 86), (60 + w, 81), (60 + w + 8, 92)))
    c.flat(cur([(60 - w * .72, cy - h * .18, 1.6), (60 - w * .55, cy - h * .56, 2.6), (60 - w * .24, cy - h * .8, 1.4)]), GEL); c.flat([ell(60 - w * .8, cy + 1, 1.6, 2.2)], GEL)
    for x, y, r in ((95, 58, 3.4), (30, 66, 2.6), (90, 68, 2)): c.part([ell(x, cy + (y - 52) * h / 36, r)], ramp(SLIME) and "#8CCB50", shade=1); 
    # Lo que se tragó, a medio hundir: tuerca, bota, tubería
    c.part([poly((19, 77), (24, 71), (31, 72), (34, 79), (29, 85), (22, 84))], BRASS, shade=1); c.flat([ell(26.6, 78, 2.6)], INK)
    c.part([cap(86, 82, 101, 72, 3.4)], STEEL, shade=1); c.part([ell(101, 72, 4.4)], STEEL, shade=1); c.flat([ell(101.6, 71.6, 2.2)], INK)
    c.part([poly((42, 87), (43, 78), (49, 77), (51, 82), (60, 84), (60, 88))], RUST, shade=1); c.flat([cap(43, 79, 49, 78.4, .6)], ramp(RUST)[4])
    for x, r, up in ((50, 9.4, 0), (76, 8, .06), (64, 5, .42)):
        y = cy - h * .1 - h * up; c.part([ell(x, y + .6, r + 1.4)], ramp(SLIME) and "#5A9438", shade=1, light=0); c.part([ell(x, y, r)], BONE, shade=2, light=0)
        if stun: c.flat([cap(x - r * .5, y - r * .5, x + r * .5, y + r * .5, 1), cap(x - r * .5, y + r * .5, x + r * .5, y - r * .5, 1)], INK)
        else:
            c.flat([ell(x + r * .24, y, r * .56)], ramp("#E8A030")[3]); c.flat([ell(x + r * .3, y, r * .3, r * .42)], INK); c.flat([ell(x - r * .1, y - r * .4, max(1, r * .18))], "#FFFFFF")
    my = cy + h * .34; d = 6 + mouth * 14
    m = c.flat([loop((40, my), (52, my + 1.4), (64, my + 1.6), (76, my + 1.2), (88, my - .6), (82, my + d * .8), (64, my + d + 1.6), (46, my + d * .8))], INK)
    if mouth: c.flat([ell(64, my + d, 10, d * .36)], ramp("#C84A5A")[3], clip=m)
    for x, l in ((46, 4), (53, 6), (61, 5), (69, 6), (77, 5), (84, 3.6)): c.flat([poly((x - 3, my), (x + 3, my), (x, my + 1 + l))], BONE)
    return c.outline().image()

def weaver(i, reach=0.0, stun=False):
    c = Canvas(132, 92)
    for side in (-1, 1):
        for k in range(4):
            sway = sin(i * pi / 2 + k) * 2; hx, hy = 66 + side * 14, 44 + k * 3; kx, ky = hx + side * (20 + k * 5), 22 + k * 9 - reach * 8 + sway; fx, fy = kx + side * (12 - k * 2), min(88, ky + 28 + reach * 14)
            col = "#6A7096" if k % 2 else "#8E98B8"
            c.part([cap(hx, hy, kx, ky, 3, 2.4)], col, light=1); c.part([cap(kx, ky, fx, fy, 2.6, .5)], col, light=1); c.part([ell(kx, ky, 3.4)], BRASS, shade=1)
    a = c.part([loop((66, 13), (80, 18), (88, 32), (82, 46), (66, 52), (50, 46), (44, 32), (52, 18))], "#4C4C74", shade=12)
    c.part([poly((57, 19), (75, 19), (73, 26), (68, 33), (73, 41), (75, 47), (57, 47), (59, 41), (64, 33), (59, 26))], "#E0404A", shade=2); c.flat([poly((60, 22), (72, 22), (66, 30)), ], "#FF9A7A")
    for s_ in (-1, 1): c.on("#4C4C74", 4, a, *cur([(66 + s_ * 13, 22, .6), (66 + s_ * 16, 32, .8), (66 + s_ * 13, 41, .5)]))
    c.part([loop((66, 46), (78, 50), (81, 60), (74, 69), (66, 71), (58, 69), (51, 60), (54, 50))], "#5C6290", shade=8)
    c.part(cur([(53, 50, 1.8), (66, 47, 2.2), (79, 50, 1.8)]), BRASS, shade=1)
    for x, y, r in ((57, 58, 3), (66, 59, 4.6), (75, 58, 3), (61, 66, 2), (71, 66, 2)):
        c.flat([ell(x, y, r + 1)], INK); t = ramp("#FF6A3A"); c.flat([ell(x, y, r)], "#5A5068" if stun else t[3])
        if not stun: c.flat([ell(x, y - r * .2, r * .56)], "#FFC94A"); c.dot(x - 1, y - r * .6, "#FFFFFF", 1 + (r > 4), 1)
    for s_ in (-1, 1): c.part([loop((66 + s_ * 3, 69), (66 + s_ * 11, 68), (66 + s_ * 11, 76), (66 + s_ * 3, 85), (66 + s_ * 6, 75))], "#E4E8F0", shade=1)
    return c.outline().image()
