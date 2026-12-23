"""Subsuelo: enemigos, objetos y jefe del capítulo 1."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

SLIME, SLIME_LIGHT = "#5C8A3C", "#A8D05A"


def blob(squash):
    """Lodo vivo: arrastra tuercas y ojos que no son suyos."""
    c = Canvas(40, 30)
    w, h = 13 + squash * 3, 11 - squash * 4
    c.part([ell(20, 28 - h, w, h), poly((20 - w - 2, 28), (20 - w + 4, 20), (20 + w - 4, 20), (20 + w + 2, 28))], SLIME, shade=3)
    c.flat([ell(15, 24 - h, 3, 1.6)], SLIME_LIGHT)
    for x, r in ((16, 3), (24, 2.3)):
        c.part([ell(x, 27 - h, r)], "#F4F0D8", shade=1, light=0)
        c.dot(x + 1, 27 - h, "#2A1A20", 2, 2)
    c.part([ell(27, 25, 2.4)], "#B8863B", shade=1)
    return c.outline().image()


def crawler(i):
    """Araña de tubería: cuelga de un cable y cae sobre quien pasa."""
    c = Canvas(44, 36)
    for side in (-1, 1):
        for k in range(3):
            a = (.5 + k * .55) + sin(i * pi / 2 + k) * .12
            kx, ky = 22 + side * cos(a) * 12, 16 - sin(a) * 6 + k * 3
            c.part([cap(22 + side * 6, 17, kx, ky, 1.5, 1.3), cap(kx, ky, kx + side * 4, ky + 11, 1.3, .8)], "#7A8494", light=0)
    c.part([ell(22, 17, 9.4, 8.4)], "#4A5468", shade=3)
    c.part([cap(15, 13, 29, 13, 1.4)], "#B8863B", shade=1)
    for x in (17, 21, 26):
        c.dot(x, 19, "#FF6A3A", 2, 2)
    c.part([poly((19, 24), (22, 30), (25, 24))], "#C8D0DC", shade=1)
    return c.outline().image()


def meter(opened):
    """Medidor blindado: solo es vulnerable con la tapa abierta."""
    c = Canvas(44, 44)
    c.part([poly((8, 43), (12, 34), (32, 34), (36, 43))], "#3A3E54", shade=2)
    c.part([ell(22, 21, 14)], "#8A7A4A", shade=4)
    if opened:
        c.part([ell(22, 21, 10)], "#1E1A2C", shade=0)
        c.part([ell(22, 21, 6)], "#E8505A", shade=2)
        c.dot(20, 17, "#FFD0C0", 3, 3)
        c.part([poly((9, 10), (14, 3), (30, 3), (35, 10))], "#A8986A", shade=1)
    else:
        c.part([ell(22, 21, 10.4)], "#E8E0C8", shade=2)
        for k in range(7):
            a = pi * .85 + k * pi * .22
            c.dot(22 + cos(a) * 8, 21 + sin(a) * 8, "#2A1A20", 1, 1)
        c.flat([cap(22, 22, 27, 16, .9)], "#C43A3A")
    c.part([cap(34, 24, 41, 24, 3, 2.6)], "#6A7090", shade=1)
    return c.outline().image()


def rattigan(step=0, y=0, arm=0.0, lean=0, stun=False, blink=False):
    """Rey de lo embargado sobre una máquina de garras hecha de medidores."""
    c = Canvas(136, 108)
    bx, by = 66 + lean, 62 + y
    for side, back in ((-1, True), (1, False)):   # Patas
        hip = bx + side * 16
        k = sin(step + (pi if back else 0))
        kx, foot = hip + side * 8 + k * 5, hip + side * 4 + k * 10
        fy = 100 - max(0, cos(step + (pi if back else 0))) * 4
        c.part([cap(hip, by + 12, kx, by + 22, 5, 4), cap(kx, by + 22, foot, fy, 3.6, 3)], "#4A4E62" if back else "#6A7090", shade=2)
        c.part([poly((foot - 9, fy + 5), (foot - 6, fy - 2), (foot + 6, fy - 2), (foot + 11, fy + 5))], "#8A7A4A", shade=2)

    def claw(sx, sy, angle, back):
        ex, ey = sx + cos(angle) * 20, sy + sin(angle) * 20
        hx, hy = ex + cos(angle * .5) * 18, ey + sin(angle * .5 + .3) * 18
        c.part([cap(sx, sy, ex, ey, 5, 4.4), cap(ex, ey, hx, hy, 4.4, 4)], "#4A4E62" if back else "#6A7090", shade=2)
        for d in (-.55, 0, .55):
            a = angle * .5 + .3 + d
            c.part([cap(hx, hy, hx + cos(a) * 15, hy + sin(a) * 15, 3, .8)], "#C8D0DC", shade=1)

    claw(bx - 14, by - 6, .5 + arm * .7, True)
    c.part([ell(bx, by, 25, 20)], "#7A5A3C", shade=5)
    c.part([cap(bx - 23, by - 3, bx + 23, by - 3, 2)], "#B8863B", shade=1)
    for x, r in ((-13, 6), (1, 7), (14, 5)):
        c.part([ell(bx + x, by + 7, r)], "#E8E0C8", shade=1)
        c.flat([cap(bx + x, by + 7, bx + x + r * .5, by + 7 - r * .6, .7)], "#C43A3A")
    # El propio Rattigan asoma con su corona de grifos.
    hx, hy = bx + 4, by - 30
    c.part([poly((hx - 13, by - 14), (hx - 9, hy + 5), (hx + 8, hy + 5), (hx + 14, by - 14))], "#6A2E4A", shade=3)
    c.part([ell(hx - 7, hy - 9, 5)], "#8A7468", shade=1)
    c.part([ell(hx, hy, 10, 9), cap(hx + 5, hy + 3, hx + 16, hy + 5, 5, 2)], "#8A7468", shade=2)
    c.part([ell(hx + 3, hy - 9, 4.6)], "#8A7468", shade=1)
    c.flat([ell(hx + 3.4, hy - 8.6, 2.2)], "#E8A48C")
    c.part([poly((hx - 8, hy - 7), (hx - 9, hy - 16), (hx - 4, hy - 12), (hx, hy - 18), (hx + 3, hy - 12), (hx + 8, hy - 15), (hx + 7, hy - 7))], "#D8B048", shade=1)
    c.dot(hx + 16, hy + 3, "#2A1A20", 3, 2)
    if stun or blink:
        for d in (0, 2):
            c.dot(hx + 4 + d, hy - 2 + d, "#2A1A20", 1, 1)
            c.dot(hx + 6 - d, hy - 2 + d, "#2A1A20", 1, 1)
    else:
        c.dot(hx + 3, hy - 3, "#FFF4C0", 5, 4)
        c.dot(hx + 6, hy - 2, "#2A1A20", 2, 3)
        c.dot(hx + 2, hy - 5, "#4A3428", 6, 1)
    claw(bx + 16, by - 4, .5 + arm, False)
    return c.outline().image()


def stagnant(squash, mouth=0.0, stun=False):
    """La Estancada: años de residuos con hambre propia."""
    c = Canvas(120, 92)
    w, h = 44 + squash * 10, 36 - squash * 13
    cy = 88 - h
    c.part([ell(60, cy, w, h), poly((60 - w - 6, 88), (60 - w + 10, 62), (60 + w - 10, 62), (60 + w + 6, 88))], SLIME, shade=6)
    for x, y, rx, ry in ((40, cy - h * .5, 9, 4), (76, cy - h * .3, 5, 3), (30, cy + 4, 4, 3)):
        c.flat([ell(x, y, rx, ry)], SLIME_LIGHT)
    # Basura que ya se tragó.
    c.part([ell(27, 76, 7)], "#B8863B", shade=1)
    c.part([cap(84, 80, 100, 72, 3)], "#6A7090", shade=1)
    c.part([poly((44, 78), (56, 74), (59, 84), (47, 87))], "#8A5A3C", shade=1)
    for x, r in ((52, 9), (74, 7), (64, 4)):
        y = cy - h * .1 - (r == 4) * 12
        c.part([ell(x, y, r)], "#F4F0D8", shade=2, light=0)
        if stun:
            c.flat([cap(x - r * .5, y - r * .5, x + r * .5, y + r * .5, 1), cap(x - r * .5, y + r * .5, x + r * .5, y - r * .5, 1)], "#2A1A20")
        else:
            c.flat([ell(x + r * .3, y, r * .42)], "#2A1A20")
    my = cy + h * .42
    c.flat([poly((44, my), (84, my), (78, my + 6 + mouth * 12), (50, my + 6 + mouth * 12))], "#1E2A18")
    for x in (50, 60, 70, 78):
        c.flat([poly((x - 3, my), (x + 3, my), (x, my + 6))], "#F4F0D8")
    return c.outline().image()


def weaver(i, reach=0.0, stun=False):
    """La Hilandera: teje con cable eléctrico y guarda a sus presas."""
    c = Canvas(132, 92)
    for side in (-1, 1):
        for k in range(4):
            sway = sin(i * pi / 2 + k) * 2
            hx, hy = 66 + side * 16, 44 + k * 3
            kx, ky = hx + side * (18 + k * 5), 24 + k * 9 - reach * 8 + sway
            fx, fy = kx + side * (12 - k * 2), ky + 26 + reach * 14
            c.part([cap(hx, hy, kx, ky, 3.4, 3), cap(kx, ky, fx, min(fy, 88), 3, 1.2)], "#5A6078" if k % 2 else "#7A8494", light=0)
            c.part([ell(kx, ky, 3.6)], "#B8863B", shade=1)
    c.part([ell(66, 34, 21, 19)], "#3A3E54", shade=6)
    c.part([poly((58, 20), (74, 20), (69, 34), (74, 46), (58, 46), (63, 34))], "#C43A3A", shade=2)
    c.part([ell(66, 58, 15, 13)], "#4A5468", shade=4)
    c.part([cap(54, 51, 78, 51, 2)], "#B8863B", shade=1)
    for x, y, r in ((58, 58, 3), (66, 60, 4), (74, 58, 3), (62, 66, 2), (70, 66, 2)):
        c.flat([ell(x, y, r)], "#4A4450" if stun else "#FF6A3A")
        if not stun:
            c.dot(x - 1, y - 2, "#FFE0B0", 1, 1)
    for side in (-1, 1):
        c.part([poly((66 + side * 4, 69), (66 + side * 11, 70), (66 + side * 4, 82))], "#C8D0DC", shade=1)
    return c.outline().image()


def cocoon():
    c = Canvas(34, 60)
    c.part([ell(17, 34, 12, 20)], "#C8D0DC", shade=4)
    c.flat([cap(7, y, 27, y + 5, .7) for y in range(18, 52, 6)], "#8890A8")
    c.part([poly((9, 24), (6, 4), (15, 18)), poly((25, 24), (28, 4), (19, 18))], "#E8C088", shade=1)
    c.dot(13, 30, "#2A1A20", 2, 3)
    c.dot(20, 30, "#2A1A20", 2, 3)
    return c.outline().image()


def simple(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade)
    return c.outline().image()


def props():
    p = {}
    rust, steel, brass = "#8A5A3C", "#6A7090", "#B8863B"
    p["pipe/h"] = simple(96, 18, ([cap(0, 9, 96, 9, 6)], rust, 3), *[([poly((x, 1), (x + 6, 1), (x + 6, 17), (x, 17))], "#A8704A", 2) for x in (4, 44, 86)])
    p["pipe/v"] = simple(20, 112, ([cap(10, 0, 10, 112, 6)], rust, 3), *[([poly((1, y), (19, y), (19, y + 6), (1, y + 6))], "#A8704A", 2) for y in (6, 52, 100)])
    p["valve"] = simple(28, 28, ([ell(14, 14, 12)], "#C43A3A", 2), ([ell(14, 14, 8)], "#3A2430", 0), ([cap(3, 14, 25, 14, 1.6), cap(14, 3, 14, 25, 1.6)], "#C43A3A", 1), ([ell(14, 14, 3)], brass, 1))
    p["buoy"] = simple(30, 26, ([ell(15, 17, 12, 7)], "#A83E44", 3), ([cap(4, 16, 26, 16, 1.6)], "#F2D7B0", 0), ([cap(15, 11, 15, 4, 1.6)], steel, 1), ([ell(15, 4, 3)], "#FFD24A", 1))
    p["hatch"] = simple(44, 14, ([poly((2, 13), (6, 4), (38, 4), (42, 13))], steel, 2), ([cap(14, 4, 30, 4, 2.4)], brass, 1))
    p["drain"] = simple(48, 48, ([ell(24, 24, 22)], steel, 4), ([ell(24, 24, 17)], "#10141E", 0), *[([cap(x, 8, x, 40, 1.3)], "#8890A8", 1) for x in (14, 24, 34)])
    p["telescope"] = simple(96, 100, ([cap(48, 60, 30, 98, 3), cap(48, 60, 66, 98, 3), cap(48, 60, 48, 98, 2.4)], "#5A6078", 2), ([cap(20, 72, 80, 18, 8, 12)], "#A8BCBA", 4),
                            ([cap(72, 25, 84, 14, 13, 13)], "#D8E8E2", 3), ([cap(14, 78, 22, 70, 5)], brass, 2), ([ell(48, 58, 7)], brass, 2))
    p["radio"] = simple(52, 46, ([poly((4, 26), (48, 26), (46, 46), (6, 46))], "#7A4A34", 2), ([poly((10, 8), (42, 8), (42, 26), (10, 26))], "#4E8C88", 3), ([ell(18, 17, 5)], "#1E2A34", 0),
                        ([poly((27, 12), (38, 12), (38, 16), (27, 16))], "#FFD24A", 0), ([cap(38, 8, 47, 0, .8)], "#A8B0BC", 0))
    p["bunk"] = simple(64, 34, ([cap(4, 6, 4, 34, 2), cap(60, 12, 60, 34, 2)], "#6A4636", 1), ([poly((4, 18), (60, 18), (60, 27), (4, 27))], "#A83E44", 3), ([poly((5, 12), (20, 12), (20, 20), (5, 20))], "#F2E0C0", 2))
    p["board"] = simple(84, 60, ([poly((2, 2), (82, 2), (82, 52), (2, 52))], "#8A6A4A", 3), ([poly((8, 8), (76, 8), (76, 46), (8, 46))], "#E8D8B0", 1),
                        *[([ell(18 + (k % 4) * 16, 18 + (k // 4) * 18, 3.4)], "#C43A3A", 1) for k in range(8)], ([cap(18, 18, 34, 36, .5), cap(34, 36, 50, 18, .5), cap(50, 18, 66, 36, .5)], "#C43A3A", 0))
    p["throne"] = simple(92, 88, ([poly((10, 88), (16, 22), (30, 4), (62, 4), (76, 22), (82, 88))], "#6A5038", 5), *[([ell(x, y, r)], "#E8E0C8", 1) for x, y, r in ((30, 24, 7), (46, 16, 8), (62, 24, 7), (24, 46, 6), (68, 46, 6), (46, 36, 6))],
                         ([poly((28, 62), (64, 62), (68, 88), (24, 88))], "#6A2E4A", 3))
    p["plank"] = simple(48, 40, ([poly((2, 2), (46, 6), (46, 13), (2, 9))], "#8A5A3C", 1), ([poly((2, 24), (46, 17), (46, 24), (2, 31))], "#8A5A3C", 1), ([cap(8, 4, 8, 38, 2), cap(40, 4, 40, 38, 2)], "#6A4636", 1))
    return {f"prop/{k}": v for k, v in p.items()}


def undercity_frames() -> dict:
    out = {f"blob/idle/{i}": blob(s) for i, s in enumerate((0, .3, .6, .3))}
    out["blob/leap/0"] = blob(-.5)
    out.update({f"crawler/idle/{i}": crawler(i) for i in range(4)})
    out["meter/closed/0"], out["meter/open/0"] = meter(False), meter(True)
    for i in range(2):
        out[f"rattigan-mech/idle/{i}"] = rattigan(y=i, arm=.1 * i)
        out[f"rattigan-mech/stun/{i}"] = rattigan(y=6 + i, arm=.9, stun=True)
    for i in range(6):
        out[f"rattigan-mech/walk/{i}"] = rattigan(step=i / 6 * 2 * pi, y=abs(sin(i / 6 * 2 * pi)) * -2, arm=sin(i / 6 * 2 * pi) * .2)
    out["rattigan-mech/wind/0"], out["rattigan-mech/wind/1"] = rattigan(y=4, arm=-1.9, lean=-4), rattigan(y=5, arm=-2, lean=-5)
    out["rattigan-mech/swipe/0"] = rattigan(y=3, arm=.3, lean=8)
    out["rattigan-mech/leap/0"] = rattigan(step=1.2, y=-4, arm=-1.2)
    out["rattigan-mech/slam/0"] = rattigan(y=9, arm=.8, lean=2)
    for i in range(3):   # Onda que corre por el suelo tras un salto pesado.
        c = Canvas(28, 26)
        h = (16, 22, 18)[i]
        c.flat([poly((3, 26), (10, 26 - h * .7), (15, 26 - h), (18, 26 - h * .5), (25, 26))], "#A8D05A")
        c.flat([poly((8, 26), (13, 26 - h * .6), (17, 26 - h * .4), (20, 26))], "#F0FFC0")
        out[f"fx/wave/{i}"] = c.image()
        c = Canvas(30, 288)   # Chorro que cae del techo.
        for color, half in (("#5C8A3C", 10), ("#A8D05A", 6), ("#F0FFC0", 2)):
            left = [(15 - half + sin(y * .13 + i * 2) * 2, y) for y in range(0, 289, 8)]
            right = [(15 + half + sin(y * .11 + i * 2) * 2, y) for y in range(0, 289, 8)]
            c.flat([("poly", left + right[::-1])], color)
        out[f"fx/jet/{i}"] = c.image()
    c = Canvas(14, 14)
    c.flat([ell(7, 7, 4.6)], SLIME)
    c.flat([ell(6, 6, 2)], SLIME_LIGHT)
    out["fx/drop/0"] = c.outline().image()
    out["item/grip/0"] = simple(16, 16, ([poly((3, 14), (4, 4), (7, 12)), poly((7, 14), (9, 2), (11, 12)), poly((11, 14), (14, 5), (14, 13))], "#C8D0DC", 1))
    out["item/dive/0"] = simple(16, 16, ([cap(8, 2, 8, 9, 1.6)], "#8C94A4", 1), ([poly((3, 8), (13, 8), (8, 15))], "#FFD24A", 1))
    for i, s in enumerate((0, .25, .5, .25)):
        out[f"stagnant/idle/{i}"] = stagnant(s)
    out["stagnant/leap/0"], out["stagnant/flat/0"], out["stagnant/spit/0"], out["stagnant/stun/0"] = stagnant(-.35), stagnant(1), stagnant(.1, 1), stagnant(.8, .4, True)
    for i in range(4):
        out[f"weaver/idle/{i}"] = weaver(i)
    out["weaver/fall/0"], out["weaver/stay/0"], out["weaver/stun/0"] = weaver(0, 1), weaver(1, .6), weaver(2, .8, True)
    out["prop/cocoon"] = cocoon()
    out.update(props())
    return out
