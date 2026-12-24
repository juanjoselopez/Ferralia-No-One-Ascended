"""Capítulo 3: criaturas del Cauce y de la represa, sus jefes y la Dama Corwen."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

MUD, STEEL, DARK, BRASS, RUST = "#8A6040", "#6A7690", "#343A50", "#B8863B", "#9A5236"
COPPER, GLASS, BONE = "#C87A48", "#8FDCEA", "#E8E4D4"


def lamprey(up=0.0, bite=False):
    """Lamprea de barro: hundida solo se le ve el lomo; asomada es toda boca."""
    c = Canvas(40, 56)
    if not up:
        c.part([ell(20, 54, 11, 4)], MUD, shade=2)
        c.dot(16, 51, "#FFD24A", 2, 1)
        c.dot(23, 51, "#FFD24A", 2, 1)
        return c.outline().image()
    top = 54 - up * 34
    c.part([cap(20, 56, 19, top + 14, 8, 7)], "#7A5A4E", shade=4)
    for k in range(int(up * 4)):
        c.crease([cap(12, 50 - k * 8, 28, 48 - k * 8, .7)], "#7A5A4E")
    c.part([ell(20, top + 6, 12, 11)], "#96705E", shade=3)
    c.part([ell(22, top + 5, 8.4, 8 if bite else 6)], "#5A1E2A", shade=1)
    for k in range(8):
        a = k * pi / 4
        c.flat([poly((22 + cos(a) * 8.4, top + 5 + sin(a) * 7.6), (22 + cos(a + .3) * 7.6, top + 5 + sin(a + .3) * 7), (22 + cos(a + .1) * 4.4, top + 5 + sin(a + .1) * 4))], BONE)
    c.dot(11, top + 2, "#FFD24A", 3, 2)
    return c.outline().image()


def net(i=0, cast=False):
    """Dron de pesca que nadie apagó. La red cuelga hasta que la lanza."""
    c = Canvas(48, 52)
    c.part([cap(8, 8, 40, 8, .9)], "#9AA6BC", light=0)
    for x in (8, 40):
        w = 7 if i % 2 else 3
        c.flat([cap(x - w, 5, x + w, 5, .8)], "#D8E4F0")
    c.part([poly((13, 11), (35, 11), (38, 18), (33, 26), (15, 26), (10, 18))], "#5A8088", shade=3)
    c.part([ell(24, 18, 4.6)], DARK, shade=1)
    c.flat([ell(25, 18, 2.6)], "#FFB43A")
    c.rivets([(14, 14), (32, 14), (17, 22), (30, 22)], "#5A8088")
    if not cast:
        for x in (15, 21, 27, 33):
            c.flat([cap(x, 27, 24 + (x - 24) * .5, 44, .7)], "#C8B890")
        for y in (31, 36, 41):
            c.flat([cap(16 + (y - 27) * .25, y, 32 - (y - 27) * .25, y, .6)], "#C8B890")
        c.part([ell(24, 46, 3)], RUST, shade=1)
    return c.outline().image()


def thrown():
    """La red abierta en el aire."""
    c = Canvas(36, 36)
    for k in range(5):
        c.flat([cap(4 + k * 7, 3, 4 + k * 7, 33, .7), cap(3, 4 + k * 7, 33, 4 + k * 7, .7)], "#D8C8A0")
    for x, y in ((4, 4), (32, 4), (4, 32), (32, 32), (18, 2), (18, 34), (2, 18), (34, 18)):
        c.part([ell(x, y, 2)], RUST, shade=1)
    return c.outline().image()


def eel(i=0, zap=False):
    """Anguila de cobre: anillos de cable alrededor de un cuerpo que nadie enchufó."""
    c = Canvas(72, 32)
    pts = [(8 + k * 7.6, 16 + sin(i * pi / 2 + k * .9) * 4.4 * (1 - k / 11)) for k in range(8)]
    c.part([cap(*pts[k], *pts[k + 1], 1.6 + k * .62, 2.2 + k * .62) for k in range(7)], COPPER, shade=3)
    for k in range(1, 7):
        x, y = pts[k]
        c.crease([cap(x, y - 5, x + 1, y + 5, .8)], COPPER)
    hx, hy = pts[-1]
    c.part([ell(hx + 1, hy, 7, 5.6), cap(hx + 3, hy + 1, hx + 8, hy + 1.6, 3.4, 2)], "#D89058", shade=2)
    c.dot(hx + 2, hy - 3, "#9FF4FF" if zap else "#FFE48A", 3, 2)
    c.flat([cap(hx + 2, hy + 3, hx + 9, hy + 3, .6)], "#5A2A1E")
    if zap:
        for k in (1, 3, 5):
            x, y = pts[k]
            c.flat([poly((x - 2, y - 6), (x + 2, y - 11), (x + 1, y - 7), (x + 5, y - 9), (x, y - 3))], "#BFFBFF")
    return c.outline().image()


def jelly(i=0, swell=0.0):
    """Medusa de presión: una campana de vidrio con aire de más."""
    c = Canvas(48, 52)
    r = 13 + swell * 5
    for k in range(5):
        x = 24 + (k - 2) * 5
        c.flat([cap(x, 26, x + sin(i * 1.3 + k) * 3, 44 + (k % 2) * 4, 1.3, .6)], "#6AC0D4")
    c.part([ell(24, 20, r, r * .84), poly((24 - r, 20), (24 + r, 20), (24 + r - 2, 27), (24 - r + 2, 27))], "#7FD0E0", shade=3)
    c.part([ell(24, 21, 6 + swell * 4, 5 + swell * 3)], "#FF9A7A" if swell else "#CFF6FA", shade=1, line=.3)
    c.part([cap(24 - r + 1, 27, 24 + r - 1, 27, 1.8)], BRASS, shade=1)
    c.flat([ell(24 - r * .5, 13, 2.6, 1.6)], "#FFFFFF")
    return c.outline().image()


def turtle(step=0.0, spin=-1, flipped=False):
    """Tortuga válvula: por caparazón, el volante de una compuerta."""
    c = Canvas(60, 44)
    if spin >= 0:
        c.part([ell(30, 28, 19, 13)], "#4E7A6A", shade=4)
        a = spin * pi / 4
        for k in range(3):
            c.flat([cap(30 + cos(a + k * pi / 3) * 16, 26 + sin(a + k * pi / 3) * 7, 30 - cos(a + k * pi / 3) * 16, 26 - sin(a + k * pi / 3) * 7, 1.3)], "#C4443A")
        c.part([ell(30, 26, 4)], BRASS, shade=1)
        return c.outline().image()
    if flipped:
        c.part([ell(30, 32, 18, 10)], "#4E7A6A", shade=3)
        c.part([ell(30, 25, 16, 6)], "#D8C890", shade=2)
        for x, d in ((17, -3), (25, -1), (36, 1), (44, 3)):
            c.part([cap(x, 23, x + d + sin(step) * 2, 13, 3, 2.4)], "#8AA87A", shade=1)
        c.part([ell(50, 27, 5, 4)], "#8AA87A", shade=1)
        c.dot(50, 26, "#2A1A20", 3, 1)
        return c.outline().image()
    for k, x in enumerate((18, 40)):
        s = sin(step + k * pi) * 4
        c.part([cap(x, 34, x + s, 41, 3.6, 3.2)], "#7A9A6C", shade=1)
    c.part([ell(52, 28, 6, 5), cap(44, 30, 50, 29, 4)], "#8AA87A", shade=2)
    c.dot(53, 26, "#2A1A20", 2, 2)
    c.part([ell(28, 28, 19, 14), poly((9, 28), (47, 28), (46, 36), (10, 36))], "#4E7A6A", shade=4)
    c.part([cap(9, 35, 47, 35, 1.6)], BRASS, shade=1)
    c.part([ell(28, 17, 11, 4)], "#C4443A", shade=1)
    c.part([ell(28, 17, 6, 2)], "#4E7A6A", shade=0)
    c.part([ell(28, 17, 2.4)], BRASS, shade=1)
    return c.outline().image()


def suit(step=0.0, hug=0.0):
    """Buzo sin aire: el traje sigue trabajando. Dentro solo hay agua."""
    c = Canvas(56, 64)
    for k, side in enumerate((-1, 1)):
        s = sin(step + k * pi) * 4
        c.part([cap(27 + side * 5, 42, 27 + side * 5 + s, 56, 4.6, 4)], "#8A7A54", shade=2)
        c.part([cap(27 + side * 5 + s - 2, 60, 27 + side * 5 + s + 4, 60, 3)], DARK, shade=1)
    c.part([cap(20, 30, 16 + hug * 14, 38 - hug * 8, 4)], "#7A6A48", shade=1)
    c.part([poly((16, 44), (18, 26), (37, 25), (40, 44))], "#A08E62", shade=4)
    c.part([cap(18, 40, 38, 40, 1.8)], "#6A4A34", shade=1)
    c.part([ell(28, 16, 12.4, 12)], BRASS, shade=4)
    c.part([ell(31, 16, 7.6)], "#1E3A4A", shade=1)
    c.flat([ell(31, 19, 6.4, 4)], "#4FA8C0")
    c.dot(28, 12, "#D8F8FF", 3, 2)
    c.rivets([(18, 12), (20, 22), (28, 5)], BRASS)
    c.part([cap(35, 30, 40 + hug * 8, 38 - hug * 9, 4, 3.6)], "#A08E62", shade=1)
    c.part([ell(42 + hug * 8, 39 - hug * 10, 4)], "#6A4A34", shade=1)
    return c.outline().image()


def dredge(jam=False, arm=0):
    """La Draga: casco, cabina y un brazo. La rueda de palas va aparte, porque gira."""
    c = Canvas(184, 116)
    c.part([poly((14, 72), (160, 66), (150, 106), (34, 108))], "#7A4A3A", shade=6)
    c.crease([cap(18, 82, 154, 78, .8), cap(26, 94, 150, 91, .8)], "#7A4A3A")
    c.rivets([(30 + k * 17, 76 - k * .4) for k in range(7)], "#7A4A3A")
    c.part([poly((14, 72), (160, 66), (160, 61), (12, 67))], "#A89878", shade=2)
    c.part([poly((96, 64), (98, 34), (138, 32), (142, 63))], "#5A7A80", shade=4)
    c.part([poly((92, 34), (94, 28), (142, 26), (145, 33))], "#3E5860", shade=2)
    c.part([poly((104, 58), (105, 42), (118, 41), (119, 57)), poly((123, 57), (123, 41), (133, 40), (134, 56))], "#4A3A44" if jam else "#FFC45A", shade=1)
    c.part([cap(152, 62, 152, 40, 5, 6)], DARK, shade=2)
    c.part([cap(60, 66, 34, 34 + arm, 5, 4), cap(34, 34 + arm, 24, 62 + arm, 4, 4)], "#C89A3A", shade=2)
    c.part([ell(60, 66, 7), ell(34, 34 + arm, 5)], DARK, shade=1)
    for k in range(6):
        c.part([cap(44 + k * 18, 108, 52 + k * 18, 108, 5)], DARK, shade=2)
    c.part([ell(74, 88, 9)], "#E8D8B0", shade=1)
    c.flat([cap(74, 82, 74, 94, 1.2), cap(69, 90, 79, 90, 1.2)], "#3E5860")
    return c.outline().image()


def paddle(jam=False):
    c = Canvas(68, 68)
    for k in range(8):
        a = k * pi / 4
        x, y = 34 + cos(a) * 24, 34 + sin(a) * 24
        c.part([poly((x - sin(a) * 8, y + cos(a) * 8), (x + cos(a) * 8 - sin(a) * 9, y + sin(a) * 8 + cos(a) * 9), (x + cos(a) * 8 + sin(a) * 5, y + sin(a) * 8 - cos(a) * 5), (x + sin(a) * 6, y - cos(a) * 6))], "#D8A03C" if not jam else "#E8604A", shade=1)
    c.part([ell(34, 34, 24)], "#5A5048", shade=3)
    c.part([ell(34, 34, 15)], "#3A3430", shade=2)
    for k in range(4):
        a = k * pi / 4
        c.flat([cap(34 - cos(a) * 20, 34 - sin(a) * 20, 34 + cos(a) * 20, 34 + sin(a) * 20, 1.4)], "#8A7A64")
    c.part([ell(34, 34, 6)], BRASS, shade=1)
    return c.outline().image()


def maw(open_=0.0):
    """El Desagüe: tubos, tablas y rejas apretados hasta tener dientes."""
    c = Canvas(120, 92)
    c.part([poly((10, 90), (18, 48), (40, 26), (78, 24), (102, 46), (110, 90))], "#3E5A60", shade=6)
    for a in ((18, 56, 44, 30), (100, 52, 76, 28), (30, 88, 26, 54), (92, 88, 96, 52)):
        c.part([cap(*a, 4)], RUST, shade=2)
    c.part([cap(40, 26, 30, 8, 3.4, 2.4), cap(76, 26, 90, 10, 3.4, 2.4), cap(58, 25, 60, 6, 3, 2)], STEEL, shade=1)
    gap = 5 + open_ * 15
    c.part([ell(60, 60, 34, 10 + gap)], "#141420", shade=0)
    if open_:
        c.flat([ell(60, 62, 16, gap * .8)], "#2A8A9A")
        c.flat([ell(60, 62, 8, gap * .45)], "#9FF0F4")
    for k in range(7):
        x = 32 + k * 9.4
        d = abs(k - 3) * 1.6
        c.part([poly((x - 5, 50 - gap + d), (x + 5, 50 - gap + d), (x, 60 - gap * .2 + d))], BONE, shade=1)
        c.part([poly((x - 5, 72 + gap - d), (x + 5, 72 + gap - d), (x, 61 + gap * .2 - d))], BONE, shade=1)
    for x in (42, 80):
        c.part([ell(x, 34, 6)], DARK, shade=1)
        c.flat([ell(x + 1, 34, 3)], "#FFD24A" if open_ else "#C4443A")
    return c.outline().image()


def corwen(step=None, cane="rest", lean=0.0, blink=False):
    """Dama Corwen Marea: una garza alta, vestida del color del lago, con una vara de medir por bastón."""
    c = Canvas(120, 96)
    x, y = 56, 93
    for k, side in enumerate((-1, 1)):   # Patas largas y finas
        s = 0 if step is None else sin(step + k * pi) * 9
        c.part([cap(x + side * 3, 64, x + side * 3 + s * .4, 78, 1.8, 1.5), cap(x + side * 3 + s * .4, 78, x + side * 3 + s, y - 2, 1.5, 1.3)], "#C89A58", shade=1)
        c.part([cap(x + side * 3 + s - 1, y - 1, x + side * 3 + s + 6, y - 1, 1.2)], "#C89A58", shade=0)
    lx = lean * 10
    c.part([poly((x - 20 - lx * .6, 66), (x - 10, 44), (x + 6 + lx, 40), (x + 12 + lx, 52), (x + 9, 72), (x - 6, 76))], "#4A6A8A", shade=5)   # Vestido y ala plegada
    c.part([poly((x - 30 - lx * .6, 68), (x - 8, 46), (x + 4, 50), (x - 2, 64), (x - 14, 72))], "#7A94AC", shade=3)
    for k in range(3):
        c.crease([cap(x - 24 + k * 6, 68 - k * 1.5, x - 4 + k * 2, 52 + k * 2, .7)], "#7A94AC")
    nx, ny = x + 8 + lx, 44
    hx, hy = x + 12 + lx * 1.6, 16 + abs(lean) * 5
    c.part([cap(nx, ny, x + 2 + lx, 32, 4.6, 3.6), cap(x + 2 + lx, 32, hx - 2, hy + 4, 3.6, 3.2)], "#E4E8EC", shade=2)
    c.part([ell(hx, hy, 7, 5.8)], "#E4E8EC", shade=2)
    c.part([poly((hx - 4, hy - 4), (hx - 20, hy - 5), (hx - 15, hy), (hx - 3, hy + 1))], "#2E3A50", shade=1)   # Penacho
    c.part([poly((hx + 5, hy - 3), (hx + 26, hy + 2), (hx + 5, hy + 4))], "#E8B048", shade=2)
    c.crease([cap(hx + 6, hy + .8, hx + 23, hy + 1.8, .5)], "#E8B048")
    c.dot(hx + 1, hy - 2, "#22141E", 3, 1 if blink else 3)
    if not blink:
        c.dot(hx + 1, hy - 2, "#FFE48A", 1, 2)
    c.part([cap(x - 4, 42, x + 8 + lx, 43, 1.8)], "#D8D0A8", shade=1)
    sx, sy = x + 10 + lx, 50
    ends = {"rest": ((sx + 9, 60), (sx + 11, 34), (sx + 9, 92)), "up": ((sx + 6, 38), (sx - 12, 22), (sx + 34, 48)),
            "thrust": ((sx + 16, 48), (sx - 2, 50), (sx + 50, 46)), "guard": ((sx + 10, 46), (sx + 14, 18), (sx + 7, 74)),
            "sweep": ((sx + 12, 62), (sx - 4, 54), (sx + 42, 80)), "lever": ((sx + 8, 34), (sx + 9, 30), (sx + 9, 38))}
    hand, a, b = ends[cane]
    c.part([cap(sx, sy, *hand, 3, 2.2)], "#4A6A8A", shade=1)
    if cane != "lever":
        c.part([cap(*a, *b, 1.4)], "#D8B070", shade=1)
        for k in range(1, 6):
            px, py = a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6
            c.dot(px, py, "#5A3A2C", 2, 1)
    c.part([ell(*hand, 2.4)], "#E4E8EC", shade=1)
    return c.outline().image()


def tide_frames() -> dict:
    out = {"lamprey/idle/0": lamprey(), "lamprey/up/0": lamprey(.5), "lamprey/up/1": lamprey(.8), "lamprey/bite/0": lamprey(1), "lamprey/bite/1": lamprey(1, True)}
    out |= {"net/idle/0": net(), "net/idle/1": net(1), "net/cast/0": net(0, True), "net/cast/1": net(1, True), "fx/net/0": thrown()}
    out |= {f"eel/swim/{i}": eel(i) for i in range(4)} | {"eel/idle/0": eel(), "eel/zap/0": eel(1, True), "eel/zap/1": eel(2, True)}
    out |= {f"jelly/idle/{i}": jelly(i) for i in range(4)} | {"jelly/swell/0": jelly(0, .5), "jelly/swell/1": jelly(1, 1)}
    out |= {f"turtle/run/{i}": turtle(i * pi / 2) for i in range(4)} | {"turtle/idle/0": turtle()}
    out |= {f"turtle/spin/{i}": turtle(0, i) for i in range(4)} | {f"turtle/flipped/{i}": turtle(i * 2, -1, True) for i in range(2)}
    out |= {f"suit/run/{i}": suit(i * pi / 2) for i in range(4)} | {"suit/idle/0": suit(), "suit/idle/1": suit(.6), "suit/hug/0": suit(0, .5), "suit/hug/1": suit(0, 1)}
    out |= {"dredge/idle/0": dredge(), "dredge/dig/0": dredge(False, -12), "dredge/dig/1": dredge(False, 6), "dredge/jam/0": dredge(True), "dredge/wheel/0": paddle(), "dredge/wheel/1": paddle(True)}
    out |= {"drain/shut/0": maw(), "drain/open/0": maw(.7), "drain/open/1": maw(1)}
    out |= {f"corwen/run/{i}": corwen(i * pi / 2) for i in range(4)} | {f"corwen/idle/{i}": corwen(None, "rest", 0, i == 3) for i in range(4)}
    out |= {"corwen/wind/0": corwen(None, "up", -.4), "corwen/thrust/0": corwen(None, "thrust", 1), "corwen/guard/0": corwen(None, "guard"), "corwen/sweep/0": corwen(.8, "sweep", .7),
            "corwen/lever/0": corwen(None, "lever"), "corwen/tired/0": corwen(None, "rest", .8), "corwen/tired/1": corwen(None, "rest", .8, True)}
    return out
