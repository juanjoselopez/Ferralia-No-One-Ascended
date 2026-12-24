"""Capítulo 4: criaturas, jefes y efectos de Caída Verde."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

BARK, WOOD, PALE, RING = "#6A4A38", "#A8744A", "#D8B080", "#8A5A3A"
STEEL, DARK, BRASS, LEAF, MOSS = "#8A96AC", "#343A50", "#B8863B", "#6AA84A", "#4E7A3E"
EMBER, SOOT = "#FF9A3A", "#3A3440"


def art(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade, light=1 if shade else 0)
    return c.outline().image()


def teeth(cx, cy, r, turn, count=10, long=4):
    """Dientes de sierra alrededor de un círculo."""
    out = []
    for k in range(count):
        a = turn + k * 2 * pi / count
        out.append(poly((cx + cos(a) * (r - 1), cy + sin(a) * (r - 1)), (cx + cos(a + .16) * (r + long), cy + sin(a + .16) * (r + long)), (cx + cos(a + .5) * (r - 1), cy + sin(a + .5) * (r - 1))))
    return out


def saw(turn=0.0):
    """Sierra errante: un disco que se soltó y no paró."""
    c = Canvas(32, 32)
    c.part(teeth(16, 16, 10, turn), "#C8D0DC", shade=1)
    c.part([ell(16, 16, 10)], STEEL, shade=2)
    for k in range(3):
        a = turn + k * 2 * pi / 3
        c.flat([ell(16 + cos(a) * 6, 16 + sin(a) * 6, 1.5)], DARK)
    c.part([ell(16, 16, 3.4)], "#C4443A", shade=1)
    c.dot(15, 14, "#FFE0B0", 2, 1)
    return c.outline().image()


def segment(broken=False, big=1.0):
    """Eslabón de tronco con patas."""
    w, h = round(24 * big), round(26 * big)
    c = Canvas(w, h, big)
    for x in (7, 16):
        c.part([cap(x, 17, x - 2, 23, 1.5, 1.1)], "#C87A48", shade=1)
    c.part([cap(7, 12, 17, 12, 7.4)], BARK if not broken else "#4A3A34", shade=3)
    c.crease([cap(5, 8, 18, 8, .6), cap(5, 13, 18, 14, .6)], BARK)
    c.part([ell(18, 12, 3, 6.6)], PALE, shade=1)
    c.flat([ell(18.4, 12, 1.4, 3.6)], RING)
    return c.outline().image()


def worm(step=0, big=1.0, open_=0.0):
    """Cabeza del ciempiés: mandíbulas de leñador."""
    w, h = round(34 * big), round(28 * big)
    c = Canvas(w, h, big)
    for x in (8, 15):
        d = 2 if (step + x) % 2 else -1
        c.part([cap(x, 18, x + d, 25, 1.6, 1.1)], "#C87A48", shade=1)
    c.part([cap(9, 13, 20, 13, 8, 8.4)], "#8A3A2E", shade=4)
    c.part([ell(22, 13, 7, 7.6)], "#A84A34", shade=2)
    c.part([cap(25, 8 - open_ * 3, 32, 10 - open_ * 5, 2, .8), cap(25, 18 + open_ * 3, 32, 16 + open_ * 5, 2, .8)], "#E8D8B0", shade=1)
    c.dot(22, 9, "#FFE48A", 3, 3)
    c.dot(23, 10, "#2A1A20", 1, 2)
    c.part([cap(17, 6, 13, 1, .9, .6), cap(20, 5, 20, 0, .9, .6)], "#C87A48", shade=0)
    return c.outline().image()


def spore(i=0):
    c = Canvas(34, 38)
    r = 11 + (i % 2) * .8
    c.part([cap(17, 26, 15 + sin(i) * 2, 36, 1.4, .8), cap(20, 26, 22 + sin(i + 1) * 2, 34, 1.2, .7)], "#C8D8A0", shade=0)
    c.part([ell(17, 16, r)], "#B87AC8", shade=3)
    for k in range(5):
        a = k * 1.26 + i * .1
        c.flat([ell(17 + cos(a) * 6, 16 + sin(a) * 6, 1.8)], "#F0C8F4")
    c.dot(13, 15, "#2A1A30", 2, 3)
    c.dot(20, 15, "#2A1A30", 2, 3)
    return c.outline().image()


def spores(i=0):
    """Nube de esporas."""
    c = Canvas(72, 60)
    for k in range(7):
        a = k * .9 + i * .25
        c.flat([ell(36 + cos(a) * (15 + k), 30 + sin(a) * (10 + k * .8), 9 - k * .5)], ("#C890D8", "#D8A8E4")[k % 2])
    for k in range(12):
        a = k * .53 + i * .4
        c.dot(36 + cos(a) * (20 + k % 5 * 2), 30 + sin(a) * (14 + k % 4 * 2), "#FFF0FF", 2, 2)
    return c.image()


def star():
    c = Canvas(9, 9)
    c.flat([poly((4.5, 0), (5.8, 3.2), (9, 4.5), (5.8, 5.8), (4.5, 9), (3.2, 5.8), (0, 4.5), (3.2, 3.2))], "#FFE48A")
    return c.image()


def bramble(mode="hide", i=0):
    """Zarza: un arbusto que mira."""
    c = Canvas(52, 44)
    up = {"hide": 0, "warn": 4, "open": 7, "shut": -2}[mode]
    for x, d in ((10, -5), (18, -2), (26, 0), (34, 2), (42, 5)):
        c.part([cap(x, 40, x + d + (i % 2), 24 - up * (1.2 if mode != "shut" else .4), 2.4, 1.4)], "#5A3A4A", shade=1)
    c.part([ell(26, 32, 17 - (3 if mode == "shut" else 0), 9 + up * .3), ell(14, 34, 9, 6), ell(38, 34, 9, 6)], MOSS, shade=4)
    for k in range(7):
        a = pi + k * pi / 6
        c.part([poly((26 + cos(a) * 14, 32 + sin(a) * 9), (26 + cos(a) * (20 + up), 32 + sin(a) * (16 + up)), (26 + cos(a + .24) * 14, 32 + sin(a + .24) * 9))], "#C8D0A0" if mode != "shut" else "#8A5A6A", shade=0)
    if mode in ("warn", "open"):
        c.part([ell(26, 20 - up * .4, 8, 7)], "#C84A6A", shade=2)
        c.part([ell(26, 20 - up * .4, 4 if mode == "warn" else 5.4)], "#FFE48A", shade=1)
    elif mode == "hide":
        c.dot(21, 29, "#FFE48A", 2, 2)
        c.dot(30, 29, "#FFE48A", 2, 2)
    return c.outline().image()


def thorn():
    c = Canvas(12, 6)
    c.flat([poly((0, 1), (12, 3), (0, 5))], "#C8D0A0")
    c.flat([poly((0, 3), (12, 3), (0, 5))], "#7A8A5A")
    return c.image()


def soot(mode="idle", i=0):
    c = Canvas(44, 46)
    if mode == "core":
        c.part([ell(22, 26, 8 + i % 2)], EMBER, shade=2)
        c.flat([ell(22, 26, 4)], "#FFF0B0")
        for k in range(4):
            a = k * pi / 2 + i * .5
            c.flat([ell(22 + cos(a) * 14, 26 + sin(a) * 12, 2.4)], "#5A5260")
        return c.outline().image()
    grow = 2 if mode == "warn" else 0
    for k in range(6):
        a = k * pi / 3 + i * .3
        c.part([ell(22 + cos(a) * (9 + grow), 25 + sin(a) * (8 + grow), 7 + (k + i) % 2)], SOOT, shade=1, line=.2)
    c.part([ell(22, 25, 12)], "#4A4452", shade=2, line=.2)
    c.part([cap(16, 36, 13 + sin(i) * 2, 44, 3, 1), cap(26, 36, 29 + sin(i + 2) * 2, 43, 3, 1)], SOOT, shade=0, line=0)
    color = "#FFF0B0" if mode == "warn" else EMBER
    c.flat([poly((14, 21), (20, 23), (19, 27), (14, 25)), poly((30, 21), (24, 23), (25, 27), (30, 25))], color)
    return c.outline().image()


def pruner(cut=False, i=0):
    """Podadora: dos hojas y una rueda para colgarse."""
    c = Canvas(46, 44)
    c.part([cap(23, 4, 23, 14, 1.6)], DARK, shade=1)
    c.part([ell(23, 4, 4)], BRASS, shade=1)
    c.part([poly((13, 12), (33, 12), (30, 24), (16, 24))], "#4E7A5A", shade=3)
    c.part([ell(23, 18, 4)], DARK, shade=1)
    c.flat([ell(23, 18, 2.2)], "#FF6A4A" if cut else "#FFE48A")
    spread = (2 if i % 2 else 7) if cut else 4
    c.part([poly((19, 24), (23, 24), (23 - spread, 43), (18 - spread, 38))], "#C8D0DC", shade=1)
    c.part([poly((23, 24), (27, 24), (28 + spread, 38), (23 + spread, 43))], "#A8B4C4", shade=1)
    c.rivets([(16, 14), (30, 14)], "#4E7A5A")
    return c.outline().image()


def axe(turn=0):
    c = Canvas(30, 30)
    a = turn * pi / 2
    at = lambda u, v: (15 + cos(a) * u - sin(a) * v, 15 + sin(a) * u + cos(a) * v)
    c.part([cap(*at(-12, 0), *at(9, 0), 1.6)], WOOD, shade=1)
    c.part([poly(at(4, 1), at(11, 1), at(13, 10), at(2, 9))], "#C8D0DC", shade=1)
    return c.outline().image()


def sawdisc(turn=0.0):
    c = Canvas(26, 26)
    c.part(teeth(13, 13, 8, turn, 8, 4), "#FFE0A0", shade=1)
    c.part([ell(13, 13, 8)], "#D8A03C", shade=2)
    c.part([ell(13, 13, 3)], "#4FC7B4", shade=1)
    return c.outline().image()


def gust():
    c = Canvas(48, 22)
    for y, x1, x2 in ((4, 10, 40), (11, 2, 46), (18, 14, 38)):
        c.flat([cap(x1, y, x2, y, 1.1, .5)], "#E8F8E8")
    c.flat([cap(40, 4, 44, 8, .8), cap(38, 18, 42, 14, .8)], "#E8F8E8")
    return c.image()


def smog(k=0):
    c = Canvas(76, 56)
    for i in range(6):
        a = i * 1.05 + k
        c.flat([ell(38 + cos(a) * 17, 28 + sin(a) * 9, 15 - i % 3 * 2, 11 - i % 2 * 2)], ("#5A5460", "#6A6470", "#4E4854")[i % 3])
    c.flat([ell(34 + k * 6, 24, 15, 9)], "#767080")
    return c.image()


def leaf(k=0):
    c = Canvas(10, 8)
    c.flat([ell(5, 4, 4.4, 2.6)], ("#7AB84A", "#C8D05A", "#E0A040")[k])
    c.flat([cap(1, 4, 9, 4, .4)], "#4A6A34")
    return c.image()


# ------------------------------------------------------------------ jefes

def rootmother(open_=0.0, blink=False, calm=False):
    """La Raíz Madre: una sembradora de los Hacedores a la que le creció un bosque encima."""
    c = Canvas(200, 170)
    for x1, x2, y in ((60, 8, 168), (78, 40, 169), (122, 160, 169), (140, 192, 168)):
        c.part([cap(x1, 128, (x1 + x2) / 2, 146, 9, 7), cap((x1 + x2) / 2, 146, x2, y, 7, 3)], BARK, shade=3)
    c.part([poly((48, 134), (40, 78), (62, 40), (138, 40), (160, 78), (152, 134), (126, 152), (74, 152))], "#8FA6A8", shade=7)   # Casco
    c.crease([cap(44, 92, 156, 92, .8), cap(54, 124, 146, 124, .8), cap(100, 40, 100, 58, .8)], "#8FA6A8")
    c.rivets([(52, 84), (148, 84), (60, 52), (140, 52), (58, 130), (142, 130)], "#8FA6A8")
    c.part([ell(100, 88, 32 + open_ * 4)], "#1E3A40", shade=2)
    glow = "#9FF0B0" if calm else "#FF9A5A" if open_ else "#4FC7B4"
    c.part([ell(100, 88, 21 if not blink else 21, 21 if not blink else 4)], glow, shade=3)
    if not blink:
        c.flat([ell(100, 88, 9, 11)], "#16323C")
        c.dot(94, 78, "#FFFFFF", 6, 6)
    c.part([poly((70, 120), (130, 120), (124, 136), (76, 136))], "#5A6E74", shade=2)   # Boca sembradora
    for x in range(78, 124, 9):
        c.flat([poly((x, 122), (x + 5, 122), (x + 4, 134), (x + 1, 134))], "#2A3A3E")
    for a in ((44, 100, 30, 60, 14, 40), (156, 100, 172, 62, 184, 36), (66, 44, 58, 22, 40, 8), (134, 44, 144, 20, 160, 8), (100, 40, 98, 20, 104, 4)):   # Ramas
        c.part([cap(a[0], a[1], a[2], a[3], 6, 4.4), cap(a[2], a[3], a[4], a[5], 4.4, 2)], BARK, shade=2)
    for x, y, r in ((14, 34, 14), (184, 30, 14), (40, 12, 13), (160, 12, 13), (102, 10, 16), (76, 26, 13), (126, 26, 13), (54, 44, 10), (148, 46, 10)):
        c.part([ell(x, y, r, r * .74)], LEAF if (x + y) % 3 else "#8AC05A", shade=3)
    c.part([ell(60, 138, 18, 7), ell(144, 140, 16, 6)], MOSS, shade=2)
    return c.outline().image()


def rootspike(k=1.0):
    h = 74
    c = Canvas(34, h)
    top = h - k * (h - 6)
    c.part([cap(17, h, 15, (h + top) / 2, 8, 6), cap(15, (h + top) / 2, 18, top + 3, 6, 1.2)], BARK, shade=3)
    c.part([cap(12, h - 14 * k, 4, h - 24 * k, 2, .8), cap(20, h - 26 * k, 28, h - 38 * k, 2, .8)], "#7A5A40", shade=1)
    return c.outline().image()


def pod(open_=False):
    """Capullo que cierra la Raíz Madre. Cuelga alto."""
    c = Canvas(30, 40)
    c.part([cap(15, 0, 15, 10, 2)], BARK, shade=1)
    if open_:
        for a in (-1, 0, 1):
            c.part([cap(15, 14, 15 + a * 11, 30 - abs(a) * 6, 4, 2)], "#8AC05A", shade=1)
        c.part([ell(15, 20, 5)], "#FFE48A", shade=1)
        return c.outline().image()
    c.part([ell(15, 23, 10, 13)], "#C84A6A", shade=3)
    c.crease([cap(15, 11, 15, 35, .7), cap(9, 14, 8, 31, .6), cap(21, 14, 22, 31, .6)], "#C84A6A")
    c.part([poly((8, 14), (15, 8), (22, 14), (15, 18))], MOSS, shade=1)
    return c.outline().image()


def thistle(i=0):
    """Cardo que siembra el Barón."""
    c = Canvas(30, 38)
    c.part([cap(15, 37, 15, 18, 1.8)], MOSS, shade=1)
    c.part([poly((15, 32), (4, 26), (12, 25)), poly((15, 30), (26, 23), (18, 23))], LEAF, shade=1)
    c.part([ell(15, 17, 6, 5)], "#5A7A4A", shade=2)
    for k in range(7):
        a = pi + k * pi / 6
        c.part([cap(15, 13, 15 + cos(a) * 8, 12 + sin(a) * (9 + i), 1.3, .6)], "#A85AC8", shade=0)
    return c.outline().image()


def timber_frames() -> dict:
    out = {f"saw/spin/{i}": saw(i * pi / 15) for i in range(4)} | {"saw/idle/0": saw()}
    out |= {f"logworm/run/{i}": worm(i) for i in range(4)} | {"logworm/idle/0": worm(), "logworm/link/0": segment()}
    out |= {f"carcoma/run/{i}": worm(i, 2, (0, .6)[i % 2]) for i in range(4)} | {"carcoma/bite/0": worm(0, 2, 1.4), "carcoma/link/0": segment(False, 1.9), "carcoma/broken/0": segment(True, 1.9)}
    out |= {f"spore/idle/{i}": spore(i) for i in range(4)} | {f"fx/spores/{i}": spores(i) for i in range(4)} | {"fx/star/0": star()}
    out |= {"bramble/hide/0": bramble(), "bramble/hide/1": bramble("hide", 1), "bramble/warn/0": bramble("warn"), "bramble/warn/1": bramble("warn", 1), "bramble/open/0": bramble("open"), "bramble/shut/0": bramble("shut"), "fx/thorn/0": thorn()}
    out |= {f"soot/idle/{i}": soot("idle", i) for i in range(4)} | {f"soot/warn/{i}": soot("warn", i) for i in range(2)} | {f"soot/core/{i}": soot("core", i) for i in range(2)}
    out |= {"pruner/idle/0": pruner(), "pruner/idle/1": pruner(False, 1), "pruner/cut/0": pruner(True), "pruner/cut/1": pruner(True, 1)}
    out |= {f"fx/axe/{i}": axe(i) for i in range(4)} | {f"fx/sawdisc/{i}": sawdisc(i * pi / 12) for i in range(3)} | {"fx/gust/0": gust(), "fx/smog/0": smog(), "fx/smog/1": smog(1)}
    out |= {f"fx/leaf/{i}": leaf(i) for i in range(3)}
    out |= {"rootmother/idle/0": rootmother(), "rootmother/idle/1": rootmother(), "rootmother/idle/2": rootmother(), "rootmother/idle/3": rootmother(0, True), "rootmother/open/0": rootmother(.6), "rootmother/open/1": rootmother(1), "rootmother/calm/0": rootmother(0, False, True), "rootmother/calm/1": rootmother(0, True, True)}
    out |= {"fx/root/0": rootspike(.35), "fx/root/1": rootspike(.8), "fx/root/2": rootspike(1), "prop/pod/0": pod(), "prop/pod/1": pod(True), "thistle/idle/0": thistle(), "thistle/idle/1": thistle(1)}
    return out
