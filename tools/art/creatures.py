"""Enemigos, jefe y efectos."""
from math import cos, pi, sin

import numpy as np
from PIL import Image

from pixel import Canvas, cap, ell, poly, rgb


def rat(i):
    c = Canvas(44, 30)
    p = i / 4 * 2 * pi
    y = 17 + abs(sin(p)) * -1.5
    c.part([cap(12, y + 2, 5, y - 2 + sin(p) * 2, 1.3, .9), cap(5, y - 2 + sin(p) * 2, 1, y - 6, .9, .6)], "#8A7A78", light=0)
    for hx, ph in ((15, 0), (27, pi)):
        for d in (0, .9):
            c.part([cap(hx, y + 3, hx + sin(p + ph + d) * 5, 27, 2, 1.4)], "#5A5260", light=0)
    c.part([ell(20, y, 11, 7)], "#7A7086", shade=3)
    c.part([poly((11, y - 3), (15, y - 10), (18, y - 5), (22, y - 11), (25, y - 5), (28, y - 8), (28, y - 1))], "#A8683A", shade=1)
    c.part([ell(31, y + 1, 6, 5), cap(33, y + 2, 40, y + 3, 3, 1.4)], "#7A7086")
    c.part([ell(28, y - 5, 3.2)], "#B89A90", shade=1)
    c.dot(33, y - 1, "#FF5A3A", 3, 2)
    c.dot(40, y + 2, "#2A1A20", 2, 2)
    c.dot(36, y + 5, "#F0E8D8", 1, 2)
    return c.outline().image()


def bat(i, dive=False):
    c = Canvas(48, 36)
    flap = -2.2 if dive else sin(i / 4 * 2 * pi) * 9
    for side, color in ((-1, "#7A4030"), (1, "#A85838")):
        x = 24 + side * 5
        tip = (24 + side * (13 if dive else 21), 17 - flap)
        c.part([poly((x, 13), (x + side * 7, 10 - flap * .7), tip, (x + side * 11, 20 - flap * .3), (x + side * 6, 18), (x, 22))], color, shade=2)
    c.part([ell(24, 18, 6.4, 7.4)], "#8A4A34", shade=3)
    c.part([poly((18, 13), (18, 4), (23, 11))], "#A85838", shade=1)
    c.part([poly((25, 11), (30, 4), (30, 13))], "#A85838", shade=1)
    c.dot(21, 16, "#FFD24A", 2, 2)
    c.dot(26, 16, "#FFD24A", 2, 2)
    c.dot(23, 21, "#F0E8D8", 1, 2)
    c.dot(25, 21, "#F0E8D8", 1, 2)
    return c.outline().image()


def scout(i):
    c = Canvas(40, 36)
    c.part([cap(6, 9, 34, 9, .9)], "#8890A8", light=0)
    for x in (6, 34):
        w = 7 if i % 2 else 3
        c.flat([cap(x - w, 6, x + w, 6, .8)], "#C8D0E0")
    c.part([poly((11, 13), (16, 9), (27, 9), (31, 14), (30, 24), (24, 29), (15, 28), (10, 22))], "#5A6078", shade=3)
    c.crease([cap(12, 22, 17, 27, .5), cap(13, 14, 17, 11, .5)], "#5A6078", light=.8) if c.fine else None
    c.rivets([(14, 19), (26, 26)], "#5A6078")
    c.part([ell(24, 18, 5.4)], "#262838", shade=1)
    c.flat([ell(25, 18, 3)], "#E8343A")
    c.dot(25, 16, "#FFD0C0", 2, 2)
    c.part([cap(18, 29, 18, 33, 1.4)], "#8890A8", light=0)
    return c.outline().image()


def shield(i):
    c = Canvas(52, 48)
    bob = sin(i / 4 * 2 * pi)
    c.part([poly((13, 44), (17, 34), (31, 34), (35, 44))], "#3A3E54", shade=2)
    for x in (16, 24, 32):
        c.part([ell(x, 43, 3.2)], "#26283A", shade=1)
        c.dot(x + round(cos(i * pi / 2)), 43 + round(sin(i * pi / 2)), "#8890A8", 1, 1)
    c.part([poly((13, 12 + bob), (20, 6 + bob), (31, 8 + bob), (34, 20 + bob), (32, 35), (15, 35), (11, 24 + bob))], "#6A7090", shade=3)
    c.rivets([(16, 14 + bob), (15, 30), (29, 31), (22, 9 + bob)], "#6A7090")
    c.crease([cap(14, 25 + bob, 31, 25 + bob, .5)], "#6A7090") if c.fine else None
    c.part([ell(27, 17 + bob, 4.6, 3.4)], "#262838", shade=0)
    c.dot(26, 16 + bob, "#FF5A3A", 4, 2)
    c.part([poly((9, 16 + bob), (13, 15 + bob), (13, 30 + bob), (9, 29 + bob))], "#E8A83A", shade=1)   # Batería: su punto débil
    c.part([poly((38, 5 + bob), (44, 9 + bob), (45, 26 + bob), (43, 40 + bob), (37, 43 + bob), (36, 24 + bob))], "#A8B4CC", shade=2)
    c.flat([cap(40, 14 + bob, 40, 34 + bob, .8)], "#4FC7E8")
    return c.outline().image()


STEEL, DARK, PLATE = "#5E6480", "#3C4058", "#8088A4"


def garm(legs=(0, 0, 0, 0), y=0, head=(0, 0), jaw=0, core=1, tilt=0, eye="#FF4030"):
    """Sabueso mecánico mirando a la derecha."""
    c = Canvas(136, 100)
    rear, front = (38, 56 + y - tilt * 5), (80, 54 + y + tilt * 5)
    c.part([cap(rear[0] - 10, rear[1] - 6, rear[0] - 24, rear[1] - 18, 2.6, 1.2)], DARK)
    for (hx, hy), angle, back in ((rear, legs[0], True), (front, legs[1], True), (rear, legs[2], False), (front, legs[3], False)):
        off = -5 if back else 4
        color = DARK if back else STEEL
        kx, ky = hx + off + sin(angle) * 14 - 4, hy + 16
        fx, fy = hx + off + sin(angle) * 22, 92 - (5 if abs(angle) > .7 else 0)
        c.part([cap(hx + off, hy + 2, kx, ky, 8, 5)], color, shade=3)
        c.part([cap(kx, ky, fx, fy, 3.4, 3)], DARK, shade=1)
        c.part([poly((fx - 6, fy + 5), (fx - 5, fy - 2), (fx + 5, fy - 3), (fx + 11, fy + 5))], color, shade=2)
    c.part([poly((rear[0] - 14, rear[1] - 6), (rear[0] - 4, rear[1] - 15), (front[0] - 4, front[1] - 19), (front[0] + 14, front[1] - 8),
                 (front[0] + 12, front[1] + 10), (front[0] - 12, front[1] + 14), (rear[0] + 6, rear[1] + 8), (rear[0] - 12, rear[1] + 8))], STEEL, shade=5)
    for i in range(4):
        x = rear[0] + 2 + i * 11
        yy = rear[1] + (front[1] - rear[1]) * i / 4 - 15
        c.part([poly((x - 5, yy + 2), (x - 2, yy - 6), (x + 6, yy + 1))], PLATE, shade=1)
    if c.fine:
        # Placas del lomo, costillas y remaches.
        mx, my = (rear[0] + front[0]) / 2, (rear[1] + front[1]) / 2
        c.crease([cap(rear[0] - 10, rear[1], front[0] - 8, front[1] + 2, .6), cap(mx - 6, my - 14, mx - 9, my + 9, .6), cap(mx + 8, my - 15, mx + 6, my + 11, .6)], STEEL)
        c.crease([cap(mx - 4, my - 13, mx - 7, my - 2, .5), cap(mx + 10, my - 14, mx + 8, my - 1, .5)], STEEL, light=.7)
        c.rivets([(rear[0] - 6, rear[1] - 6), (rear[0] - 7, rear[1] + 4), (mx - 1, my - 9), (mx - 2, my + 5), (mx + 12, my - 9)], STEEL)
        c.flat([cap(front[0] + 8, front[1] - 10, front[0] + 13, front[1] - 5, .8)], "#A8483A")
    c.part([ell(front[0] + 2, front[1] + 1, 8)], "#262838", shade=0)
    glow = ("#2A5A5A", "#4FC7B4", "#CFFFF4")[core]
    c.part([ell(front[0] + 2, front[1] + 1, 5.4)], glow, shade=2 if core < 2 else 0)
    hx, hy = front[0] + 20 + head[0], front[1] - 16 + head[1]
    c.part([cap(front[0] + 6, front[1] - 8, hx - 2, hy + 2, 8, 7)], DARK, shade=2)
    c.part([poly((hx - 8, hy - 6), (hx - 9, hy - 20), (hx, hy - 8))], DARK, shade=1)
    c.part([poly((hx - 6, hy + 6), (hx + 18, hy + 6 + jaw), (hx + 15, hy + 11 + jaw), (hx - 4, hy + 12))], DARK, shade=1)
    c.part([poly((hx - 11, hy + 6), (hx - 9, hy - 7), (hx + 4, hy - 9), (hx + 20, hy), (hx + 22, hy + 6), (hx, hy + 8))], STEEL, shade=3)
    for i in range(4):
        c.flat([poly((hx + 4 + i * 4, hy + 6), (hx + 7 + i * 4, hy + 6), (hx + 5.5 + i * 4, hy + 9.5))], "#E8E4D8")
    c.part([poly((hx - 2, hy - 9), (hx + 1, hy - 21), (hx + 6, hy - 7))], STEEL, shade=1)
    if c.fine:
        c.crease([cap(hx + 6, hy + 3, hx + 19, hy + 3, .5), cap(hx - 6, hy - 2, hx - 7, hy + 5, .5)], STEEL)
        c.crease([cap(hx + 5, hy - 7, hx + 17, hy - 1, .5)], STEEL, light=1)
    c.part([poly((hx - 2, hy - 4), (hx + 9, hy - 2), (hx + 8, hy + 2), (hx - 1, hy + 1))], "#1E1A2C", shade=0)
    c.dot(hx + 1, hy - 3, eye, 6, 3)
    c.dot(hx + 2, hy - 3, "#FFE0C0", 2, 1)
    return c.outline().image()


def garm_frames():
    out = {f"garm/idle/{i}": garm((-.1, .1, .1, -.1), y=i * .8, core=1) for i in (0, 1)}
    for i in range(6):
        p = i / 6 * 2 * pi
        out[f"garm/run/{i}"] = garm((sin(p), sin(p + pi), sin(p + .7), sin(p + pi + .7)), y=-2 * abs(sin(p)), head=(3, 3), jaw=2)
    out["garm/wind/0"] = garm((-.5, .4, -.3, .5), y=5, head=(-6, 8), core=2, eye="#FFD040")
    out["garm/wind/1"] = garm((-.5, .4, -.3, .5), y=6, head=(-7, 9), core=1, eye="#FF4030")
    out["garm/bite/0"] = garm((-.6, .7, -.4, .8), y=1, head=(9, 6), jaw=8, tilt=.5)
    for i in (0, 1):
        out[f"garm/stun/{i}"] = garm((-.6, .8, -.4, .9), y=9, head=(-2, 20 + i), jaw=3, core=2, tilt=.8, eye="#4A4458")
    out["garm/rear/0"] = garm((-.2, .9, 0, 1.2), y=-2, head=(-4, -10), jaw=6, core=2, tilt=-2.2)
    out["garm/slam/0"] = garm((-.6, .5, -.4, .7), y=8, head=(4, 10), jaw=4, tilt=1.6)
    for i in (0, 1):
        out[f"garm/howl/{i}"] = garm((-.2, .2, 0, .3), y=i, head=(-8, -9), jaw=9, core=2 - i, tilt=-.8)
    out["garm/dead/0"] = garm((-1, 1, -.9, 1.1), y=16, head=(4, 26), jaw=2, core=0, tilt=.6, eye="#2A2434")
    return out


# --------------------------------------------------------------- efectos

def arc(i, up=False):
    """Estela del golpe: media luna que se adelgaza."""
    c = Canvas(64, 64)
    start, end = ((-1.9, 1.0), (-1.2, 1.25), (-.1, 1.35))[i]
    thick = (7, 9, 4)[i]
    outer = [(30 + cos(a) * 28, 32 + sin(a) * 27) for a in np.linspace(start, end, 24)]
    inner = [(30 + cos(a) * (28 - thick * sin((k + .5) / 24 * pi)), 32 + sin(a) * (27 - thick * sin((k + .5) / 24 * pi)))
             for k, a in enumerate(np.linspace(start, end, 24))]
    c.flat([("poly", outer + inner[::-1])], "#8FE8DC")
    slim = [(x * .5 + ox * .5, y * .5 + oy * .5) for (x, y), (ox, oy) in zip(inner, outer)]
    c.flat([("poly", outer + slim[::-1])], "#FFFFFF")
    image = c.image()
    return image.rotate(90) if up else image


def spark(i):
    c = Canvas(32, 32)
    r = (5, 11, 14, 15)[i]
    for k in range(8):
        a = k * pi / 4 + .3
        inner, length = r * (.2, .4, .7, .9)[i], r * (1, 1, 1, 1)[i]
        if k % 2:
            length *= .7
        c.flat([cap(16 + cos(a) * inner, 16 + sin(a) * inner, 16 + cos(a) * length, 16 + sin(a) * length, (2, 1.7, 1.1, .6)[i], .4)],
               ("#FFFFFF", "#FFF4C0", "#FFC94A", "#FF8A3A")[i])
    if i < 2:
        c.flat([ell(16, 16, 5 - i * 2)], "#FFFFFF")
    return c.image()


def puff(i, colors=("#E8D8C0", "#C0A890", "#8A7468")):
    c = Canvas(32, 32)
    for k in range(5):
        a = k * 2 * pi / 5 + i * .25
        d, r = 2 + i * 2.6, (5, 5.4, 4, 2)[i]
        c.flat([ell(16 + cos(a) * d, 17 + sin(a) * d * .8, r)], colors[min(k % 2 + i // 2, 2)])
    return c.image()


def boom(i):
    c = Canvas(56, 56)
    r = (10, 18, 23, 25, 26)[i]
    colors = (("#FFFFFF", "#FFE890"), ("#FFE890", "#FF9A3A"), ("#FF9A3A", "#C43A2A"), ("#8A3A3A", "#4A2A3A"), ("#4A2A3A", "#2A1E30"))[i]
    for k in range(9):
        a = k * 2 * pi / 9 + i * .3
        c.flat([ell(28 + cos(a) * r * .6, 28 + sin(a) * r * .6, r * (.5, .48, .4, .28, .16)[i])], colors[k % 2])
    if i < 3:
        c.flat([ell(28, 28, r * (.8, .62, .3)[i])], colors[0])
    return c.image()


def fire(i):
    """Columna de fuego que GARM-7 barre por el andén."""
    c = Canvas(40, 144)
    for color, w, inset in (("#A82A2A", 15, 0), ("#F0702A", 11, 10), ("#FFC94A", 7, 22), ("#FFF6D0", 3, 44)):
        left, right = [], []
        for y in range(inset, 145, 6):
            k = (y - inset) / (144 - inset)
            wob = sin(y * .11 + i * pi / 2) * 4 * (1 - k * .5)
            half = w * min(1, k * 2.6 + .05)
            left.append((20 + wob - half, y))
            right.append((20 + wob + half + sin(y * .3 + i * 2) * 1.5, y))
        c.flat([("poly", left + right[::-1])], color)
    return c.image()


def glow(size, color, power=2.0):
    """Halo suave; se dibuja en modo aditivo para faroles, fuego y núcleos."""
    g = np.linspace(-1, 1, size)
    d = np.clip(1 - np.hypot(*np.meshgrid(g, g)), 0, 1) ** power
    steps = 10   # Bandas visibles, coherentes con el pixel art.
    d = np.round(d * steps) / steps
    out = np.zeros((size, size, 4), np.uint8)
    out[..., :3] = rgb(color)
    out[..., 3] = (d * 200).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def eco(i, spark=False):
    """Eco: dron de memoria de los Hacedores. Pequeño, gastado y curioso."""
    c = Canvas(28, 28)
    bob = (0, .6, 1, .6)[i]
    c.part([cap(5, 14 + bob, 2, 10 + bob - i % 2, 1.6, 1)], "#A8BCBA", shade=1)
    c.part([cap(23, 14 + bob, 26, 10 + bob - i % 2, 1.6, 1)], "#A8BCBA", shade=1)
    c.part([ell(14, 14 + bob, 8.4, 7.6)], "#D8E8E2", shade=3)
    c.part([ell(15.5, 14 + bob, 5, 4.6)], "#1E3A44", shade=0)
    c.flat([ell(16, 14 + bob, 2.8, 3)], "#FFF6C0" if spark else "#4FE0C8")
    c.dot(16, 12 + bob, "#FFFFFF", 2, 2)
    c.part([cap(14, 6 + bob, 15, 2 + bob, .9)], "#A8BCBA", shade=0)
    c.flat([ell(15, 2 + bob, 1.6)], "#FFD24A" if spark else "#4FC7B4")
    c.dot(9, 17 + bob, "#8A9A98", 3, 1)
    if c.fine:
        c.flat([ell(16, 14 + bob, 3.9, 4.1)], "#FFD887" if spark else "#47DDC8")
        c.flat([ell(16, 14 + bob, 1.35, 3.7)], "#122538")
        c.dot(17, 11 + bob, "#FFF9CF", 2, 2)
        if not spark:
            eyelid = (9, 10, 12, 10)[i] + bob
            c.part([cap(11, eyelid + 1, 19, eyelid - 1, 1.2)], "#829EAA", shade=1)
        c.flat([cap(7, 14+bob, 9, 16+bob, .55), cap(9, 16+bob, 8, 18+bob, .5)], "#54566A")
    return c.outline().image()


def small(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color in parts:
        c.part(shapes, color, shade=1)
    return c.outline().image()


def creature_frames() -> dict:
    out = {}
    for i in range(4):
        out[f"rat/run/{i}"] = rat(i)
        out[f"bat/fly/{i}"] = bat(i)
        out[f"shield/roll/{i}"] = shield(i)
        out[f"fx/spark/{i}"] = spark(i)
        out[f"fx/puff/{i}"] = puff(i)
        out[f"fx/fire/{i}"] = fire(i)
    out["bat/dive/0"] = bat(0, True)
    out["scout/fly/0"], out["scout/fly/1"] = scout(0), scout(1)
    out.update(garm_frames())
    for i in range(3):
        out[f"fx/arc/{i}"], out[f"fx/arcup/{i}"] = arc(i), arc(i, True)
    for i in range(5):
        out[f"fx/boom/{i}"] = boom(i)
    for i in (0, 1):
        c = Canvas(16, 10)
        c.flat([cap(5, 5, 11, 5, 3.6 - i * .6, 4 - i)], "#4FC7B4")
        c.flat([cap(6, 5, 11, 5, 2, 2.4)], "#E8FFF8")
        out[f"fx/shot/{i}"] = c.image()
    out["fx/missile/0"] = small(22, 12, ([cap(6, 6, 15, 6, 2.8)], "#A8B0C4"), ([poly((14, 3), (19, 6), (14, 9))], "#E8343A"),
                                ([poly((3, 2), (7, 4), (7, 8), (3, 10))], "#5A6078"))
    out["fx/chalk/0"] = small(12, 12, ([ell(6, 6, 3.6)], "#F4EEDC"))
    c = Canvas(24, 8)
    c.flat([ell(12, 4, 11, 3)], "#C42A3A")
    c.flat([ell(12, 4, 7, 1.6)], "#FF8A6A")
    out["fx/target/0"] = c.image()
    out["fx/dot/0"] = Image.new("RGBA", (2, 2), (255, 255, 255, 255))
    out["fx/glow/0"] = glow(128, "#FFB45A")
    out["fx/glowcool/0"] = glow(128, "#5AE8D0")
    out["item/heal/0"] = small(14, 14, ([poly((7, 12), (2, 6), (4, 2), (7, 4), (10, 2), (12, 6))], "#E8505A"))
    out["item/relic/0"] = small(18, 18, ([poly((3, 5), (9, 2), (15, 5), (15, 14), (9, 16), (3, 14))], "#D8E4E0"), ([ell(9, 9, 3)], "#4FC7B4"))
    out["item/wrench/0"] = small(16, 16, ([cap(4, 12, 10, 6, 1.5)], "#8C94A4"), ([poly((8, 5), (10, 2), (11, 5), (14, 6), (11, 9), (8, 8))], "#A8B0BC"))
    out["item/gauntlet/0"] = small(16, 16, ([cap(3, 9, 8, 8, 3)], "#6A4636"), ([ell(9.5, 8, 2.8)], "#B8863B"), ([cap(12, 8, 13, 8, 1.8)], "#4FC7B4"))
    out["item/dash/0"] = small(16, 16, ([poly((2, 4), (6, 8), (2, 12), (5, 12), (9, 8), (5, 4))], "#4FC7B4"), ([poly((7, 4), (11, 8), (7, 12), (10, 12), (14, 8), (10, 4))], "#BFFFF0"))
    for i in range(4):
        out[f"eco/idle/{i}"] = eco(i)
    out["eco/spark/0"], out["eco/spark/1"] = eco(0, True), eco(2, True)
    out["item/spark/0"] = small(16, 16, ([poly((9, 1), (3, 9), (7, 9), (6, 15), (13, 6), (8, 6), (11, 1))], "#FFD24A"))
    gear = [ell(10, 10, 5.6)] + [cap(10, 10, 10 + cos(k * pi / 4) * 7.4, 10 + sin(k * pi / 4) * 7.4, 1.4) for k in range(8)]
    out["item/gear/0"] = small(20, 20, (gear, "#D8A03C"), ([poly((10, 14), (6, 9), (8, 6.6), (10, 8), (12, 6.6), (14, 9))], "#E8505A"))
    return out
