"""Campo de Espejos, la Zanja y el Pozo: enemigos, jefes, objetos y poderes nuevos."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly, ramp
from stations import simple

STEEL, DARK, BRASS, WOOD, PALE = "#6A7090", "#3A3E54", "#B8863B", "#7A4A34", "#D8F4EC"
MIRROR, LIGHT, SACK, MOSS, GHOST = "#A8E0E8", "#FFF0B0", "#A89468", "#4A5A44", "#B8F0E0"


def mirrorer(step=0.0, bash=0):
    """Lleva un espejo por escudo; la espalda es de latón opaco."""
    c = Canvas(64, 56)
    for k, side in enumerate((-1, 1)):
        x = 28 + side * 5
        swing = sin(step + k * pi) * 4
        c.part([cap(x, 38, x + swing * .5, 45, 3), cap(x + swing * .5, 45, x + swing, 53, 2.6, 3)], DARK, shade=1)
    c.part([poly((17, 40), (19, 22), (37, 20), (39, 40))], BRASS, shade=3)
    if c.fine:
        c.crease([cap(20, 30, 37, 29, .6), cap(28, 22, 28, 39, .5)], BRASS)
        c.rivets([(21, 25), (21, 35), (33, 34)], BRASS)
    c.part([ell(29, 15, 8, 7)], STEEL, shade=2)
    c.flat([poly((30, 13), (38, 13), (37, 17), (30, 17))], "#FFD24A")
    c.part([cap(34, 27, 43 + bash, 30, 2.6)], STEEL, shade=1)
    c.part([poly((42 + bash, 12), (49 + bash, 9), (52 + bash, 46), (44 + bash, 50))], MIRROR, shade=2)
    c.flat([cap(46 + bash, 16, 48 + bash, 30, .9), cap(48 + bash, 34, 48 + bash, 40, .7)], "#FFFFFF")
    return c.outline().image()


def moth(flap):
    c = Canvas(44, 36)
    for side in (-1, 1):
        c.part([poly((22, 16), (22 + side * 17, 5 + flap), (22 + side * 19, 17 + flap * .6), (22 + side * 6, 23))], "#F2D07A", shade=2)
        c.part([poly((22, 19), (22 + side * 13, 25 + flap * .4), (22 + side * 5, 30))], "#D89A4A", shade=1)
        c.flat([ell(22 + side * 12, 13 + flap * .7, 2.6)], "#FFFFFF")
        c.part([cap(22, 10, 22 + side * 6, 4, .8)], WOOD, light=0)
    c.part([ell(22, 18, 4, 8)], "#8A5A3C", shade=2)
    return c.outline().image()


def helio(open_=False):
    c = Canvas(48, 64)
    c.part([poly((12, 63), (20, 34), (28, 34), (36, 63))], STEEL, shade=3)
    c.part([ell(24, 34, 6)], BRASS, shade=2)
    c.part([ell(24, 18, 15)], DARK, shade=3)
    c.part([ell(24, 18, 11)], LIGHT if open_ else MIRROR, shade=2)
    c.flat([ell(24, 18, 4)], "#FFFFFF" if open_ else "#5A90A0")
    c.flat([cap(17, 12, 21, 9, 1)], "#FFFFFF")
    return c.outline().image()


def sapper(up=True, phase=0):
    c = Canvas(52, 50)
    if not up:
        for k in range(5):
            c.part([ell(10 + k * 8, 47 - (k % 2) * 2 - phase, 6, 4)], "#5A6A5A", shade=1)
        return c.outline().image()
    c.part([poly((14, 49), (17, 20), (35, 20), (38, 49))], "#5A6450", shade=3)
    c.part([ell(26, 16, 10, 8)], DARK, shade=2)
    c.part([poly((14, 14), (38, 14), (34, 7), (18, 7))], "#6A7458", shade=2)
    c.dot(29, 16, "#FFB04A", 5, 3)
    c.part([cap(34, 27, 46, 14 + phase * 6, 2.6), poly((41, 16 + phase * 6), (51, 4 + phase * 6), (49, 18 + phase * 6))], STEEL, shade=1)
    c.part([cap(17, 27, 8, 34, 2.6)], "#5A6450", shade=1)
    return c.outline().image()


def sentry(up=False, fire=False):
    c = Canvas(64, 52)
    if up:
        c.part([ell(28, 16, 8, 8)], DARK, shade=2)
        c.part([poly((18, 15), (38, 15), (34, 8), (22, 8))], "#6A7458", shade=2)
        c.dot(32, 16, "#FF6A4A" if fire else "#FFB04A", 5, 3)
        c.part([poly((20, 24), (38, 24), (38, 36), (20, 36))], "#5A6450", shade=2)
        c.part([cap(34, 25, 58, 25, 2.2)], STEEL, shade=1)
        if fire:
            c.flat([ell(60, 25, 3)], "#FFF0B0")
    for x, y in ((14, 46), (30, 47), (46, 46), (22, 38), (38, 38)):
        c.part([ell(x, y, 9, 5)], SACK, shade=2)
        c.flat([cap(x - 4, y - 1, x + 3, y - 1, .5)], "#7A6A48")
    return c.outline().image()


def broken(i=0, calm=False):
    """Un dron como Eco, con la carcasa abierta."""
    c = Canvas(40, 40)
    c.part([ell(20, 20 + i, 11)], "#8A9A98", shade=3)
    c.part([ell(23, 20 + i, 6)], "#1A2A30", shade=0)
    c.flat([ell(24, 20 + i, 3)], "#4FE0C0" if calm else ("#FF5A4A" if i else "#A03A3A"))
    c.part([poly((9, 12 + i), (15, 7 + i), (17, 14 + i))], DARK, shade=1)
    c.flat([cap(12, 25 + i, 17, 28 + i, .8), cap(17, 28 + i, 15, 33 + i, .8)], "#FFB04A")
    c.part([poly((29, 9 + i), (36, 4 + i), (33, 13 + i))], "#8A9A98", shade=1)
    return c.outline().image()


def master(cast=0, tired=False, i=0):
    """El Espejista Mayor: un autómata de la central que aprendió a esconderse en la luz."""
    c = Canvas(84, 92)
    b = 4 if tired else i
    c.part([poly((26, 90), (32, 40 + b), (52, 40 + b), (60, 90))], "#4A5A7A", shade=4)
    if c.fine:
        # Túnica: pliegues, faja y orla de latón.
        for x1, x2 in ((37, 33), (39, 38), (46, 49), (48, 54)):
            c.crease([cap(x1, 56 + b, x2, 87, .7)], "#4A5A7A")
        for x1, x2 in ((35, 31), (44, 45), (50, 57)):
            c.crease([cap(x1, 58 + b, x2, 86, .5)], "#4A5A7A", light=.8)
        c.flat([poly((28, 85), (58, 85), (59, 88), (27, 88))], ramp(BRASS)[1])
        c.flat([cap(28, 85, 58, 85, .5)], ramp(BRASS)[3])
        c.part([cap(33, 54 + b, 51, 54 + b, 1.8)], BRASS, shade=1)
    c.flat([cap(42, 48 + b, 42, 86, .8)], BRASS)
    for side in (-1, 1):
        reach = 25 if cast else 16
        lift = -14 if cast else (12 if tired else 4)
        c.part([cap(42 + side * 10, 44 + b, 42 + side * reach, 50 + b + lift, 3, 2.4)], "#5A6A8A", shade=1)
        c.part([poly((42 + side * (reach - 3), 34 + b + lift), (42 + side * (reach + 10), 38 + b + lift), (42 + side * (reach + 9), 62 + b + lift), (42 + side * (reach - 2), 66 + b + lift))], MIRROR, shade=2)
        c.flat([cap(42 + side * (reach + 2), 42 + b + lift, 42 + side * (reach + 5), 52 + b + lift, .8)], "#FFFFFF")
    c.part([ell(42, 28 + b, 9, 11)], "#D8C8A0", shade=3)
    if c.fine:
        c.crease([cap(38, 34 + b, 46, 34 + b, .5), cap(35, 24 + b, 34, 33 + b, .5), cap(49, 24 + b, 50, 33 + b, .5)], "#D8C8A0")
        c.rivets([(35, 31 + b), (48, 31 + b)], BRASS)
    c.part([poly((30, 22 + b), (42, 2 + b), (54, 22 + b))], BRASS, shade=3)
    c.part([ell(42, 14 + b, 5)], LIGHT if cast else MIRROR, shade=1)
    if not tired:
        c.dot(38, 27 + b, "#3A8AA0", 3, 4)
        c.dot(45, 27 + b, "#3A8AA0", 3, 4)
    else:
        c.dot(37, 30 + b, "#2A1A20", 4, 1)
        c.dot(45, 30 + b, "#2A1A20", 4, 1)
    return c.outline().image()


def order(open_=False, fire=False):
    """La Última Orden: un puesto de mando que nadie relevó."""
    c = Canvas(120, 104)
    c.part([poly((6, 103), (14, 70), (106, 70), (114, 103))], "#4A5444", shade=5)
    for x in range(18, 106, 14):
        c.dot(x, 92, BRASS, 4, 4)
    c.part([poly((20, 72), (28, 26), (92, 26), (100, 72))], "#5E6A54", shade=5)
    c.part([cap(60, 26, 60, 6, 2), ell(60, 6, 4)], STEEL, shade=1)
    if open_:
        c.part([poly((38, 34), (82, 34), (86, 66), (34, 66))], "#2A2A34", shade=0)
        c.part([ell(60, 50, 13)], "#FF8A3A", shade=3)
        c.flat([ell(60, 50, 6)], "#FFE8A0")
    else:
        c.part([poly((36, 33), (84, 33), (88, 67), (32, 67))], STEEL, shade=3)
        for y in (42, 50, 58):
            c.flat([cap(38, y, 82, y, 1)], DARK)
        c.dot(56, 46, "#FF4A3A", 8, 3)
    for y in (46, 78):
        c.part([cap(94, y, 116, y, 5, 4)], DARK, shade=2)
        if fire:
            c.flat([ell(117, y, 3)], LIGHT)
    return c.outline().image()


def breaker(mouth=0, dim=False):
    """Cabeza del Rompecaravanas: mitad excavadora, mitad cañón."""
    c = Canvas(136, 116)
    c.part([ell(58, 58, 50, 46)], "#5A6478", shade=6)
    for k in range(4):
        c.part([poly((14 + k * 22, 22 - (k % 2) * 6), (24 + k * 22, 2), (32 + k * 22, 20))], "#8A94A8", shade=2)
    if c.fine:
        # Blindaje por planchas, remaches y dos escapes.
        for a in ((16, 42, 34, 96), (58, 14, 62, 40), (26, 24, 60, 18)):
            c.crease([cap(*a, .8)], "#5A6478")
            c.crease([cap(a[0] + 2, a[1], a[2] + 2, a[3], .5)], "#5A6478", light=.7)
        c.crease([cap(12, 62, 60, 66, .8)], "#5A6478")
        c.rivets([(20, 50), (26, 66), (32, 84), (56, 24), (40, 21), (64, 30), (14, 60), (54, 70), (62, 90)], "#5A6478")
        for y in (44, 50, 56):
            c.flat([cap(18, y, 27, y + 1, 1)], "#2A2438")
    jaw = 6 + mouth * 14
    c.part([poly((62, 58 - jaw), (128, 44 - jaw), (134, 56 - jaw // 2), (74, 62 - jaw // 3))], "#7A8498", shade=3)
    c.part([poly((62, 60 + jaw), (128, 74 + jaw), (134, 62 + jaw // 2), (74, 58 + jaw // 3))], "#7A8498", shade=3)
    if mouth:
        c.part([ell(78, 59, 8 + mouth * 6)], "#1A1420", shade=0)
        c.flat([ell(80, 59, 4 + mouth * 5)], "#FF8A3A")
        c.flat([ell(81, 59, 2 + mouth * 3)], "#FFF0B0")
    for k in range(3):
        c.part([poly((90 + k * 13, 50 - jaw + k), (95 + k * 13, 60 - jaw * .5), (101 + k * 13, 48 - jaw + k))], PALE, shade=1)
        c.part([poly((90 + k * 13, 68 + jaw - k), (95 + k * 13, 58 + jaw * .5), (101 + k * 13, 70 + jaw - k))], PALE, shade=1)
    if c.fine:
        c.crease([cap(66, 56 - jaw, 126, 45 - jaw, .7), cap(66, 62 + jaw, 126, 75 + jaw, .7)], "#7A8498", light=.8)
        c.rivets([(72, 57 - jaw), (72, 62 + jaw), (88, 53 - jaw), (88, 66 + jaw)], "#7A8498")
    c.part([ell(48, 36, 8)], DARK, shade=1)
    c.flat([ell(49, 36, 4.6)], "#4A3A44" if dim else "#FF4A3A")
    c.part([poly((22, 74), (50, 80), (46, 94), (24, 88))], BRASS, shade=2)
    return c.outline().image()


def segment():
    c = Canvas(72, 60)
    c.part([ell(36, 30, 33, 27)], "#4E586C", shade=5)
    c.part([poly((8, 16), (20, 2), (30, 10)), poly((42, 10), (52, 2), (64, 16))], "#8A94A8", shade=2)
    c.flat([cap(12, 34, 60, 34, 1.4)], DARK)
    return c.outline().image()


def runner(i):
    """Recuerdo de alguien que corre. No tiene rostro."""
    c = Canvas(40, 52)
    a = i * pi / 2
    c.flat([ell(23, 9, 5, 6), cap(21, 18, 18, 32, 5, 4.4),
            cap(18, 33, 18 + sin(a) * 9, 41, 2.6), cap(18 + sin(a) * 9, 41, 14 + sin(a) * 11, 50, 2.2),
            cap(18, 33, 18 - sin(a) * 9, 41, 2.6), cap(18 - sin(a) * 9, 41, 14 - sin(a) * 11, 50, 2.2),
            cap(22, 20, 27 - sin(a) * 7, 27, 2, 1.7), cap(20, 20, 13 + sin(a) * 7, 27, 2, 1.7)], GHOST)
    return c.image()


def strip(color, edge, ghost=False):
    """Tramo de tres baldosas."""
    c = Canvas(48, 12)
    if ghost:
        c.flat([poly((0, 1), (48, 1), (48, 9), (0, 9))], "#5AB8A8")
        for x in range(2, 48, 8):
            c.flat([poly((x, 3), (x + 5, 3), (x + 5, 7), (x, 7))], GHOST)
        return c.image()
    c.part([poly((0, 1), (47, 1), (46, 9), (1, 9))], color, shade=2)
    c.flat([cap(12, 2, 16, 8, .6), cap(30, 2, 27, 8, .6), cap(39, 3, 42, 7, .5)], edge)
    return c.outline().image()


def pane():
    c = Canvas(16, 66)
    c.part([poly((2, 1), (14, 1), (14, 65), (2, 65))], "#8FD8DC", shade=2)
    c.flat([cap(5, 8, 9, 22, .8), cap(6, 36, 10, 52, .8)], "#FFFFFF")
    c.flat([cap(4, 27, 12, 32, .5), cap(12, 32, 7, 38, .5)], "#4A8A92")
    return c.outline().image()


def props():
    p = {"pane": pane(), "echo": strip("#5AB8A8", GHOST, True), "brittle": strip("#8FC0B8", "#3E6A78"), "crust": strip("#5A4A48", "#FF8A3A")}
    p["mirror"] = simple(34, 10, ([poly((1, 2), (33, 2), (33, 6), (1, 6))], MIRROR, 1), ([poly((1, 6), (33, 6), (30, 9), (4, 9))], BRASS, 0))
    p["pivot"] = simple(12, 12, ([ell(6, 6, 4.6)], BRASS, 1))
    p["emitter"] = simple(26, 26, ([ell(13, 13, 11)], DARK, 3), ([ell(13, 13, 7)], LIGHT, 1), ([ell(13, 13, 3)], "#FFFFFF", 0))
    for i, color in enumerate(("#3A4A5A", LIGHT)):
        p[f"cell/{i}"] = simple(24, 24, ([poly((2, 2), (22, 2), (22, 22), (2, 22))], STEEL, 2), ([ell(12, 12, 7)], color, 1), ([ell(12, 12, 2.6)], "#FFFFFF" if i else "#6A8A9A", 0))
    p["panel"] = simple(70, 62, ([cap(35, 30, 35, 61, 3)], STEEL, 2), ([poly((22, 61), (48, 61), (42, 55), (28, 55))], DARK, 1), ([poly((6, 28), (50, 2), (66, 14), (22, 42))], MIRROR, 2),
                        ([cap(20, 34, 58, 9, .7), cap(28, 14, 44, 28, .7)], "#5A90A0", 0), ([cap(30, 20, 40, 14, 1)], "#FFFFFF", 0))
    p["console"] = simple(38, 40, ([poly((4, 39), (8, 18), (30, 18), (34, 39))], STEEL, 3), ([poly((6, 18), (12, 8), (30, 8), (34, 18))], DARK, 1), ([cap(14, 13, 26, 13, 1.4)], "#4FE0C0", 0), ([cap(20, 26, 20, 33, 2)], BRASS, 1))
    p["sacks"] = simple(54, 28, *[([ell(x, y, 9, 5)], SACK, 2) for x, y in ((10, 22), (27, 23), (44, 22), (18, 14), (35, 14), (27, 6))])
    p["innerdoor"] = simple(50, 70, ([poly((2, 69), (2, 4), (48, 4), (48, 69))], "#5E6A54", 4), ([ell(25, 34, 10)], STEEL, 2), ([ell(25, 34, 4)], DARK, 0), ([cap(25, 24, 25, 44, 1.4), cap(15, 34, 35, 34, 1.4)], BRASS, 0),
                            ([cap(9, 54, 13, 62, .6), cap(12, 53, 16, 61, .6), cap(15, 54, 19, 61, .6), cap(36, 52, 32, 62, .6)], PALE, 0))
    p["table"] = simple(70, 34, ([poly((2, 8), (68, 8), (68, 14), (2, 14))], WOOD, 2), ([cap(8, 14, 8, 33, 2), cap(62, 14, 62, 33, 2)], WOOD, 1), ([poly((14, 7), (48, 7), (44, 3), (18, 3))], "#D8CCA0", 1), ([ell(56, 5, 3)], STEEL, 1))
    p["crane2"] = simple(64, 84, ([cap(32, 83, 32, 12, 4)], STEEL, 2), ([cap(8, 14, 56, 14, 3)], STEEL, 2), ([cap(50, 14, 50, 42, .8)], DARK, 0), ([ell(50, 45, 4)], BRASS, 1))
    p["pump"] = simple(74, 66, ([poly((10, 65), (14, 34), (60, 34), (64, 65))], STEEL, 4), ([ell(37, 26, 16)], "#4E8CA8", 4), ([ell(37, 26, 8)], PALE, 1), ([cap(60, 46, 73, 46, 5)], BRASS, 2))
    p["pipe"] = simple(96, 30, ([poly((0, 6), (96, 6), (96, 24), (0, 24))], "#7A2A3A", 4), ([poly((10, 2), (18, 2), (18, 28), (10, 28)), poly((76, 2), (84, 2), (84, 28), (76, 28))], BRASS, 2), ([ell(47, 15, 7)], BRASS, 1), ([poly((43, 11), (51, 11), (47, 20))], "#7A2A3A", 0))
    p["map"] = simple(74, 50, ([poly((1, 1), (73, 3), (72, 49), (2, 47))], "#E8D8B0", 2), ([cap(12, 34, 30, 22, .7), cap(30, 22, 48, 28, .7), cap(48, 28, 62, 12, .7)], "#8A5A3C", 0), ([ell(56, 36, 6)], "#7A2A3A", 0))
    for i in range(4):
        p[f"runner/{i}"] = runner(i)
    return {f"prop/{k}": v for k, v in p.items()}


def mirror_frames() -> dict:
    out = {f"mirrorer/run/{i}": mirrorer(i * pi / 2) for i in range(4)}
    out |= {"mirrorer/idle/0": mirrorer(), "mirrorer/wind/0": mirrorer(0, -4), "mirrorer/wind/1": mirrorer(0, -5), "mirrorer/bash/0": mirrorer(1, 9)}
    out |= {f"moth/fly/{i}": moth(sin(i * pi / 2) * 6) for i in range(4)}
    out |= {"helio/idle/0": helio(), "helio/aim/0": helio(), "helio/aim/1": helio(True), "helio/fire/0": helio(True)}
    out |= {"sapper/up/0": sapper(), "sapper/up/1": sapper(True, 1), "sapper/dig/0": sapper(False), "sapper/dig/1": sapper(False, 2)}
    out |= {"sentry/idle/0": sentry(), "sentry/aim/0": sentry(True), "sentry/fire/0": sentry(True, True), "sentry/fire/1": sentry(True)}
    out |= {"broken/fly/0": broken(), "broken/fly/1": broken(1), "broken/calm/0": broken(0, True), "broken/calm/1": broken(1, True)}
    out |= {"master/idle/0": master(), "master/idle/1": master(i=1), "master/cast/0": master(1), "master/tired/0": master(0, True)}
    out |= {"order/idle/0": order(), "order/fire/0": order(False, True), "order/fire/1": order(), "order/open/0": order(True)}
    out |= {"breaker/idle/0": breaker(), "breaker/roar/0": breaker(1), "breaker/roar/1": breaker(2), "breaker/charge/0": breaker(2), "breaker/charge/1": breaker(1), "breaker/lost/0": breaker(2, True), "breaker/body/0": segment()}
    out["item/charge/0"] = simple(16, 16, ([ell(8, 8, 6)], "#3FB0A0", 1), ([ell(8, 8, 3.4)], LIGHT, 0))
    out["item/recall/0"] = simple(16, 16, ([ell(8, 8, 6.4)], "#5AB8A8", 1), ([cap(8, 8, 8, 4, .8), cap(8, 8, 11, 9, .8)], "#FFFFFF", 0))
    out["item/counter/0"] = simple(16, 16, ([poly((2, 3), (13, 3), (12, 10), (8, 14), (3, 10))], STEEL, 1), ([cap(5, 10, 10, 5, 1)], "#FFD24A", 0))
    out["item/ricochet/0"] = simple(16, 16, ([cap(2, 4, 8, 12, 1.3), cap(8, 12, 14, 3, 1.3)], "#4FE0C0", 0), ([cap(3, 14, 13, 14, 1)], MIRROR, 0))
    out["item/mirror/0"] = simple(16, 16, ([ell(8, 7, 6)], BRASS, 1), ([ell(8, 7, 4)], MIRROR, 0), ([cap(8, 12, 8, 15, 1.2)], BRASS, 0))
    out["item/bread/0"] = simple(16, 16, ([ell(8, 9, 7, 5)], "#C88A4A", 2), ([cap(5, 7, 6, 10, .6), cap(9, 6, 10, 9, .6)], "#F2D7B0", 0))
    for i in range(3):
        c = Canvas(34, 20)
        c.flat([ell(20, 10, 11, 7 + i % 2), poly((2 + i * 2, 10), (16, 4), (16, 16))], "#4FE0C0")
        c.flat([ell(22, 10, 7, 4.5)], "#FFFFFF")
        out[f"fx/bigshot/{i}"] = c.image()
    out.update(props())
    return out
