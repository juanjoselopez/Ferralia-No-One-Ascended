"""Retratos de diálogo (72 x 72). Usan la misma paleta que los sprites."""
from dataclasses import replace

from people import LOOKS, Look
from pixel import Canvas, cap, ell, mix, poly, ramp, rgb

S = 72


def ear(c, look, x, y, k=1.0):
    if look.ears in ("pointy", "long"):
        tall = (18 if look.ears == "long" else 16) * k
        w = 8 * k
        c.part([poly((x - w, y + 8), (x - 3 * k, y - tall), (x + w, y + 5))], look.fur, shade=2)
        c.part([poly((x - w * .45, y + 6), (x - 2.4 * k, y - tall * .72), (x + w * .5, y + 4))], look.ear_inner, shade=2, light=0, line=.2)
        if c.fine:
            for dx in (-.32, -.05, .2):
                c.flat([cap(x + w * dx, y + 6, x + w * dx - 1.4 * k, y - tall * .18, .8, .3)], ramp(look.belly)[2])
    elif look.ears == "round":
        c.part([ell(x, y - 2, 8 * k)], look.fur)
        c.part([ell(x + 1, y - 1, 4.4 * k)], look.ear_inner, light=0, line=.2)
    elif look.ears == "horns":
        c.part([cap(x, y + 2, x - 9 * k, y - 11, 5, 4), cap(x - 9 * k, y - 11, x - 19 * k, y - 6, 4, 2),
                cap(x - 19 * k, y - 6, x - 20 * k, y + 2, 2, 1.4)], "#C9B892")
    elif look.ears == "antlers":
        c.part([cap(x - 2, y + 6, x - 15 * k, y + 2, 5, 2)], look.fur, shade=2)
        c.part([cap(x, y + 3, x - 5 * k, y - 8, 3, 2.4), cap(x - 5 * k, y - 8, x + 2 * k, y - 17, 2.4, 1.4), cap(x - 4 * k, y - 5, x - 15 * k, y - 13, 2, 1.2), cap(x - 3 * k, y - 9, x + 9 * k, y - 12, 1.8, 1)], "#D8C8A0", shade=2)


def eye(c, look, x, y, big, lash=False):
    """Ojo anime: esclera, iris con sombra superior, pupila y brillo."""
    w, h = (6, 7) if big else (4, 7)
    dark = "#22141E"
    c.dot(x, y, "#FFF6E6", w, h)
    c.dot(x + 1, y, look.eye, w - 1, h)
    c.dot(x + 1, y, tuple(int(v * .55) for v in rgb(look.eye)), w - 1, 3)
    c.dot(x + 2, y + 1, dark, 2, h - 2)
    c.dot(x + 1, y + 1, "#FFFFFF", 2, 2)
    if c.fine:   # Iris con luz abajo, y sombra del párpado sobre lo blanco.
        c.dot(x + 1, y + h - 2, ramp(look.eye)[3], w - 1, 1)
        c.dot(x + w - 1, y + h - 3, ramp(look.eye)[4], 1, 1)
        c.dot(x, y + 1, "#D8C4C0", 1, 1)
    c.dot(x - 1, y - 1, dark, w + 2, 2)
    c.dot(x, y + h, dark, w - 1, 1)
    if lash:
        c.dot(x - 2, y - 2, dark, 2, 2)


def brow(c, x, y, w, color, tilt=0):
    for i in range(w):
        c.dot(x + i, y + round(tilt * i / w), color, 1, 2)


def bust(c, look):
    b = look.bulk * 2
    if look.shell:
        c.part([ell(20, 66, 24, 18)], "#6B7A4A")
        c.part([ell(12, 62, 9, 8)], "#8A9A5C", line=.3)
    c.part([poly((8 - b, 73), (13 - b, 60), (26, 55), (44, 55), (58 + b, 61), (63 + b, 73))], look.coat, shade=3)
    c.part([cap(34, 46, 34, 58, 9)], look.fur, shade=3, light=0)
    if look.trim:
        c.part([poly((24, 53), (33, 60), (32, 73), (20, 73), (19, 57))], look.coat, shade=2)
        c.part([poly((46, 53), (38, 60), (39, 73), (50, 73), (52, 57))], look.coat, shade=2)
        c.part([cap(29, 62, 43, 62, 2)], look.trim, shade=1)
    else:
        c.part([poly((22, 55), (34, 64), (47, 55), (45, 53), (34, 59), (24, 53))], "#D8C8A8", shade=1)


def fur(c, look, x, y, side=-1):
    """Mechones de la mejilla: rompen el óvalo de la cara."""
    if not c.fine or look.shell:
        return
    for dx, dy, long in ((0, 0, 7), (2.5, 5, 7.5), (7, 9, 6.5)):
        c.part([poly((x + dx, y + dy - 3), (x + dx + side * long * .7, y + dy + long * .55), (x + dx + 4, y + dy + 3.4))], look.fur, shade=1, light=0, line=0)
    for dx, dy in ((3, 1), (6, 6)):
        c.crease([cap(x + dx, y + dy, x + dx - 3, y + dy + 3, .55)], look.fur)


def generic(look: Look) -> Canvas:
    c = Canvas(S, S)
    bust(c, look)
    m = look.muzzle
    ear(c, look, 46, 18, .85)
    c.part([ell(34, 34, 19, 18), cap(42, 40, 44 + m * 1.7, 42, 10, 5.4)], look.fur, shade=3)
    c.part([cap(43, 44, 45 + m * 1.7, 44, 6.4, 4.2), ell(40, 47, 8, 4)], look.belly, shade=2, light=0, line=0)
    fur(c, look, 17, 38)
    if c.fine:
        c.flat([ell(36, 26, 5, 1.3), ell(47, 26, 2.6, 1)], ramp(look.fur)[3])
        if m < 2.7:
            c.flat([ell(31, 43, 3.6, 1.5)], mix(ramp(look.fur)[2], rgb("#F08A78"), .35))
    ear(c, look, 23, 18)
    if look.hat.startswith("#"):
        c.part([poly((17, 21), (21, 3), (47, 3), (51, 20))], look.hat, shade=3)
        c.part([cap(18, 18, 50, 17.4, 2)], "#3A2C28", shade=1, light=0)
        c.part([cap(6, 22, 62, 20.5, 2.6)], look.hat, shade=2)
    if look.mask:
        c.part([poly((25, 22), (50, 22), (55 + m, 40), (46, 53), (30, 50))], look.mask, shade=3)
        for x in (33, 46):
            c.dot(x, 31, "#1A1228", 7, 4)
            c.dot(x + 2, 32, "#FFC94A", 3, 2)
        for i in range(4):
            c.dot(36 + i * 3, 43, "#1A1228", 1, 5)
        c.dot(34, 45, "#1A1228", 13, 1)
        return c.outline()
    nose = 46 + m * 1.7
    c.part([ell(nose + 1.4, 39, 3.2, 2.3)], "#33202A", shade=1, line=0)
    c.dot(nose, 38, "#9A7A84", 2, 1)
    for i in range(int(8 + m)):
        c.dot(nose - 1 - i, 47 + (1 if 2 < i < 9 else 0), "#5A3034", 1, 1)
    eye(c, look, 32, 30, True)
    eye(c, look, 45, 30, False)
    if look.scarf:
        c.part([ell(35, 57, 22, 8)], look.scarf, shade=3)
        c.part([cap(17, 56, 52, 60, 3.4)], look.scarf, shade=1)
    return c


def rook() -> Canvas:
    look, c = LOOKS["rook"], Canvas(S, S)
    c.part([poly((4, 73), (10, 62), (26, 56), (46, 56), (60, 62), (66, 73))], look.coat, shade=3)
    c.part([ell(32, 60, 26, 9)], look.scarf, shade=3)
    ear(c, look, 47, 18, .82)
    c.part([ell(33, 33, 21, 21), poly((13, 30), (10, 54), (30, 58), (40, 50))], look.coat, shade=4)
    face = c.mask([ell(42, 36, 16.5, 15)])
    c.part([ell(42, 36, 16.5, 15)], "#8A3A24", shade=0, light=0)
    c.part([ell(43, 37, 15, 13.4), cap(48, 40, 58, 42, 8, 5)], look.fur, shade=0, light=0, line=0)
    c.flat([ell(36, 42, 5, 4), ell(50, 28, 4, 2.4), ell(38, 28, 4.5, 2.4)], look.belly, clip=face)
    if c.fine:
        for a in ((17, 40, 13, 47), (21, 44, 17, 51), (16, 32, 13, 37)):
            c.crease([cap(*a, .6)], look.coat)
        for a in ((20, 24, 26, 18), (17, 29, 20, 23)):
            c.crease([cap(*a, .6)], look.coat, light=.8)
    eye(c, look, 35, 33, True)
    eye(c, look, 48, 33, False)
    brow(c, 33, 29, 8, "#6A2A1C", 2)
    brow(c, 48, 30, 5, "#6A2A1C", -1)
    # La bufanda cubre siempre el hocico.
    c.part([poly((22, 47), (32, 43), (46, 40), (60, 38), (67, 42), (66, 50), (58, 56), (40, 61), (24, 58))], look.scarf, shade=3)
    c.part([ell(64.5, 40, 3.8, 3)], "#4A2A24", shade=1)
    c.dot(63, 38, "#B8928A", 2, 1)
    for x1, y1, x2, y2 in ((28, 50, 56, 45), (32, 55, 58, 51), (48, 43, 62, 45)):
        c.flat([cap(x1, y1, x2, y2, .55)], "#33605E")
    c.part([cap(12, 59, 46, 63, 4.6)], look.scarf, shade=2)
    c.part([cap(14, 66, 52, 68, 4)], look.scarf, shade=2)
    ear(c, look, 23, 18)
    c.part([cap(12, 30, 52, 17, 2.4)], "#5A3A2C", shade=1)
    for x, y, r in ((51, 17, 6.4), (37, 20, 7.4)):
        c.part([ell(x, y, r)], "#B8863B", shade=2)
        c.part([ell(x, y, r - 2.8)], "#F2B84B", shade=2, line=.5)
        c.dot(x - 2, y - 3, "#FFF4D0", 2, 2)
    return c


def miri() -> Canvas:
    look, c = LOOKS["miri"], Canvas(S, S)
    c.part([ell(27, 34, 22, 23), cap(12, 42, 9, 60, 8, 5), cap(20, 48, 18, 63, 8, 5)], look.hair, shade=4)
    ear(c, look, 48, 17, .85)
    bust(c, look)
    c.part([ell(37, 35, 17.5, 18), cap(44, 42, 50, 43, 9, 6)], look.fur, shade=3)
    c.part([cap(46, 45, 51, 45, 5, 3.6)], look.belly, shade=0, light=0, line=0)
    c.part([ell(54.6, 40.4, 2.2, 1.7)], "#E88A78", shade=1, line=0)
    for i in range(9):
        c.dot(54 - i, 47 + (1 if 1 < i < 7 else 0) - (2 if i == 8 else 0), "#8A4038", 1, 1)
    c.flat([ell(33, 44, 3.6, 1.6)], "#F0BFA4")
    eye(c, look, 33, 32, True, lash=True)
    eye(c, look, 47, 32, False)
    brow(c, 32, 27, 8, "#6A3018", -1)
    brow(c, 47, 27, 5, "#6A3018", 1)
    c.part([poly((13, 38), (12, 22), (22, 12), (38, 10), (52, 15), (57, 27), (48, 21), (38, 19), (31, 26), (28, 38), (25, 48), (17, 46))],
           look.hair, shade=3)
    for x1, y1, x2, y2 in ((19, 24, 34, 15), (17, 32, 26, 22), (40, 14, 51, 19)):
        c.flat([cap(x1, y1, x2, y2, .8)], "#D0793F")
    if c.fine:
        for a in ((16, 28, 22, 18), (23, 30, 33, 20), (45, 14, 54, 23), (15, 36, 18, 44)):
            c.crease([cap(*a, .6)], look.hair)
        c.flat([cap(24, 17, 33, 12.6, .7), cap(42, 12, 48, 13.8, .7)], "#EFA468")
    ear(c, look, 24, 17)
    c.part([cap(14, 46, 13, 61, 5.6, 3)], look.hair, shade=2)
    return c


def drone() -> Canvas:
    c = Canvas(S, S)
    c.part([poly((12, 24), (24, 12), (52, 12), (62, 26), (60, 50), (48, 60), (22, 60), (12, 48))], "#5A6078", shade=4)
    c.part([poly((20, 26), (54, 26), (56, 42), (46, 50), (26, 50), (19, 42))], "#262838", shade=2)
    c.part([ell(38, 37, 9)], "#C42A3A", shade=3)
    c.flat([ell(38, 37, 4)], "#FF8A7A")
    c.dot(34, 32, "#FFE0D8", 3, 3)
    c.part([cap(37, 12, 37, 3, 1.4)], "#8890A8")
    c.flat([ell(37, 3, 2.4)], "#FF4A4A")
    return c


def garm() -> Canvas:
    c = Canvas(S, S)
    c.part([poly((14, 24), (18, 2), (28, 20))], "#4A4E66", shade=3)
    c.part([poly((36, 18), (44, 2), (48, 22))], "#4A4E66", shade=3)
    c.part([poly((8, 40), (16, 20), (44, 16), (66, 34), (68, 46), (40, 50), (14, 60))], "#5E6480", shade=4)
    c.part([poly((36, 52), (68, 48), (62, 60), (30, 66), (18, 60))], "#4A4E66", shade=3)
    for i in range(6):
        c.flat([poly((40 + i * 5, 48), (44 + i * 5, 48), (42 + i * 5, 54))], "#E8E4D8")
    c.part([poly((34, 28), (52, 30), (50, 38), (36, 36))], "#1E1A2C", shade=0)
    c.flat([ell(43, 33, 4.4, 2.8)], "#FF4030")
    c.dot(42, 31, "#FFE0C0", 3, 2)
    for y in (26, 32, 38):
        c.dot(18, y, "#2C2E42", 9, 2)
    return c


def eco() -> Canvas:
    c = Canvas(S, S)
    c.part([cap(12, 38, 3, 26, 5, 2.4)], "#A8BCBA", shade=2)
    c.part([cap(60, 38, 69, 26, 5, 2.4)], "#A8BCBA", shade=2)
    c.part([ell(36, 39, 25, 23)], "#D8E8E2", shade=5)
    c.part([ell(39, 38, 16, 14.5)], "#16323C", shade=0)
    c.part([ell(41, 38, 9, 10)], "#4FE0C8", shade=3)
    c.flat([ell(41, 39, 4, 5.4)], "#16323C")
    c.dot(42, 31, "#FFFFFF", 5, 5)
    c.dot(35, 43, "#CFFFF4", 2, 2)
    c.part([cap(35, 17, 37, 7, 1.6)], "#A8BCBA", shade=1)
    c.part([ell(37, 6, 3.4)], "#4FC7B4", shade=1)
    for x, y in ((17, 48), (21, 52), (26, 56)):   # Grietas: es muy viejo.
        c.dot(x, y, "#7A8E8C", 4, 1)
    return c


def voice() -> Canvas:
    """La voz de los Hacedores: una onda en una pantalla gastada."""
    c = Canvas(S, S)
    c.part([poly((6, 8), (66, 8), (66, 62), (6, 62))], "#D8E4E0", shade=3)
    c.part([poly((12, 14), (60, 14), (60, 56), (12, 56))], "#14323A", shade=0, line=.8)
    heights = [2, 4, 9, 5, 14, 8, 17, 6, 11, 16, 7, 3, 8, 4, 2]
    for i, h in enumerate(heights):
        c.dot(15 + i * 3, 35 - h, "#6FE8D0", 2, h * 2)
    for y in range(15, 56, 3):
        c.px[y, 12:60, :3] = (c.px[y, 12:60, :3] * .78).astype("uint8")
    return c


def corwen() -> Canvas:
    """La Dama: cuello largo, pico firme y la mirada de quien lleva cuarenta años contando."""
    c = Canvas(S, S)
    c.part([poly((2, 73), (8, 60), (26, 54), (46, 55), (60, 64), (64, 73))], "#4A6A8A", shade=4)
    c.part([poly((2, 73), (8, 60), (22, 55), (20, 73))], "#7A94AC", shade=2)
    c.part([cap(32, 60, 28, 44, 8, 6.4), cap(28, 44, 32, 30, 6.4, 7)], "#E4E8EC", shade=3)
    c.part([poly((30, 14), (4, 8), (10, 19), (22, 26))], "#2E3A50", shade=2)
    c.part([poly((28, 20), (8, 24), (20, 29))], "#2E3A50", shade=1)
    c.part([ell(35, 25, 13, 11.5)], "#E4E8EC", shade=3)
    c.part([poly((24, 17), (38, 11), (47, 18), (44, 21), (30, 21))], "#2E3A50", shade=1)
    c.part([poly((44, 20), (71, 30), (45, 34))], "#E8B048", shade=3)
    c.crease([cap(46, 28, 66, 30, .7)], "#E8B048")
    eye(c, LOOKS["olmo"], 37, 22, False)
    c.part([cap(20, 58, 46, 58, 3)], "#D8D0A8", shade=1)
    c.part([ell(33, 59, 3)], "#4FA8C0", shade=1)
    return c


def elia() -> Canvas:
    """Elia Vantorre: los mismos ojos de Miri, con sol en la cara y una cinta azul."""
    look = replace(LOOKS["miri"], hair="#C8843A", coat="#4A6A8A", fur="#EED8B4", eye="#3FA57A", trim="#4A8AC8")
    c = Canvas(S, S)
    c.part([ell(26, 34, 21, 22), cap(14, 42, 16, 58, 7, 4)], look.hair, shade=4)
    ear(c, look, 48, 17, .85)
    bust(c, look)
    c.part([ell(37, 35, 17.5, 18), cap(44, 42, 50, 43, 9, 6)], look.fur, shade=3)
    c.part([cap(46, 45, 51, 45, 5, 3.6)], look.belly, shade=0, light=0, line=0)
    c.part([ell(54.6, 40.4, 2.2, 1.7)], "#E88A78", shade=1, line=0)
    for i in range(10):
        c.dot(54 - i, 47 + (1 if 1 < i < 8 else 0) - (2 if i == 9 else 0), "#8A4038", 1, 1)
    for x, y in ((31, 42), (35, 44), (47, 41)):   # Pecas
        c.dot(x, y, "#C8905A", 1, 1)
    eye(c, look, 33, 32, True, lash=True)
    eye(c, look, 47, 32, False)
    brow(c, 32, 27, 8, "#8A5020", -1)
    brow(c, 47, 27, 5, "#8A5020", 1)
    c.part([poly((13, 38), (12, 22), (22, 12), (38, 10), (52, 15), (56, 24), (44, 19), (34, 22), (27, 30), (24, 46), (17, 46))], look.hair, shade=3)
    c.part([cap(18, 24, 50, 17, 2.4)], "#4A8AC8", shade=1)   # Cinta en el pelo
    c.part([poly((16, 24), (4, 20), (6, 28)), poly((16, 25), (5, 34), (14, 34))], "#4A8AC8", shade=1)
    ear(c, look, 24, 16)
    return c


def rootmother() -> Canvas:
    c = Canvas(S, S)
    c.part([poly((6, 73), (10, 26), (24, 12), (50, 12), (62, 26), (66, 73))], "#8FA6A8", shade=5)
    c.crease([cap(9, 52, 64, 52, .8), cap(36, 12, 36, 22, .8)], "#8FA6A8")
    c.part([ell(36, 38, 18)], "#1E3A40", shade=2)
    c.part([ell(36, 38, 12)], "#7FE0A8", shade=3)
    c.flat([ell(36, 38, 5, 7)], "#16323C")
    c.dot(31, 31, "#FFFFFF", 4, 4)
    for a in ((10, 26, 2, 8), (62, 26, 70, 8), (24, 14, 18, 1), (48, 14, 56, 2)):
        c.part([cap(*a, 4, 2)], "#6A4A38", shade=2)
    for x, y, r in ((4, 10, 8), (68, 10, 8), (20, 4, 8), (52, 4, 8), (36, 7, 8), (10, 60, 7), (62, 62, 7)):
        c.part([ell(x, y, r, r * .7)], ("#6AA84A", "#8AC05A")[(x + y) % 2], shade=2)
    return c


def lucanne() -> Canvas:
    """Lucanne: cuello de serpiente, anteojos dorados y bata."""
    c = Canvas(S, S)
    c.part([poly((6, 73), (12, 62), (28, 56), (48, 56), (62, 63), (68, 73))], "#EEF0EA", shade=4)
    c.part([cap(34, 62, 30, 44, 9, 8)], "#4E8E7C", shade=3)
    c.part([ell(24, 36, 12, 18)], "#2E5E5E", shade=2)
    c.part([ell(36, 30, 17, 14), cap(48, 34, 62, 38, 9, 5)], "#4E8E7C", shade=4)
    c.part([cap(38, 43, 63, 41, 2.6)], "#EADFAE", shade=0)
    for x, r in ((52, 5.4), (37, 7)):
        c.part([ell(x, 28, r)], "#D8AE46", shade=0)
        c.flat([ell(x, 28, r * .74)], "#F0E8B0")
        c.dot(x, 28 - r * .5, "#1C1018", 2, r)
    c.flat([cap(64, 40, 70, 41, .7)], "#C83A5A")
    return c


def volta() -> Canvas:
    """Volta: antiparras, pico de aguja y garganta encendida."""
    c = Canvas(S, S)
    c.part([poly((6, 73), (14, 60), (34, 56), (52, 63), (58, 73))], "#E0A038", shade=4)
    c.part([ell(28, 50, 13, 14)], "#2E9A68", shade=3)
    c.part([ell(33, 52, 10, 11)], "#E8447A", shade=2)
    c.part([ell(30, 32, 16, 14)], "#2E9A68", shade=4)
    for k in range(4):
        c.part([cap(22 + k * 4, 20, 8 + k * 8, 6 + (k % 2) * 3, 2.6, .8)], "#E8447A", shade=1)
    c.part([cap(44, 33, 72, 38, 2.4, .8)], "#2E2838", shade=1)
    c.part([ell(38, 30, 9)], "#D8AE4A", shade=1)
    c.flat([ell(38, 30, 6.6)], "#C8F0F8")
    c.dot(38, 27, "#1C1220", 4, 6)
    return c


def kade() -> Canvas:
    """Ferro Kade: cuello azul, monóculo y plumas con foco."""
    c = Canvas(S, S)
    for k in range(5):
        x, y = 10 + k * 13, 16 - abs(k - 2) * -5
        c.part([ell(x, y, 7, 8)], "#2A8A88", shade=2)
        c.part([ell(x, y, 4, 4.6)], "#E0B048", shade=1)
    c.part([poly((4, 73), (12, 60), (30, 55), (52, 58), (68, 73))], "#5E2A58", shade=4)
    c.part([cap(34, 62, 34, 38, 10, 9)], "#2E5AC8", shade=3)
    c.part([ell(38, 32, 14, 13)], "#2E5AC8", shade=4)
    c.flat([ell(43, 32, 8, 6)], "#F4F2EC")
    c.part([poly((50, 28), (66, 36), (50, 39))], "#C8B088", shade=1)
    c.part([ell(43, 31, 6)], "#E0B048", shade=0)
    c.flat([ell(43, 31, 4.4)], "#F8F8EC")
    c.dot(43, 29, "#1C1220", 3, 4)
    return c


def switcher() -> Canvas:
    """Disyuntor 40: un tablero con ojos."""
    c = Canvas(S, S)
    c.part([poly((8, 10), (66, 8), (68, 66), (8, 68))], "#C2CCD0", shade=5)
    c.part([poly((13, 16), (62, 15), (62, 32), (13, 33))], "#343A4A", shade=1)
    for k in range(16):
        c.dot(16 + k % 8 * 6, 19 + k // 8 * 7, "#8AF08A" if k == 11 else "#5A6474", 3, 3)
    c.part([poly((16, 38), (60, 37), (60, 55), (16, 56))], "#343A4A", shade=1)
    for x in (28, 48):
        c.flat([ell(x, 47, 6, 5)], "#FFD86A")
    return c


def bird_face(skin, beak, coat, hat, long=20, tall=0) -> Canvas:
    """Ave de perfil para el acabado original: cuello, pico y sombrero."""
    c = Canvas(S, S)
    c.part([poly((6, 73), (14, 60), (36, 56), (56, 62), (62, 73))], coat, shade=4)
    c.part([cap(32, 62, 32, 40, 8, 7)], skin, shade=3)
    c.part([ell(33, 32 - tall, 14, 13)], skin, shade=4)
    c.part([poly((43, 26 - tall), (43 + long, 32 - tall), (43 + long * .8, 40 - tall), (43, 42 - tall))], beak, shade=2)
    c.dot(37, 27 - tall, "#FFFFFF", 6, 6)
    c.dot(39, 28 - tall, "#1C1220", 3, 4)
    c.part([cap(16, 20 - tall, 50, 19 - tall, 3), ell(33, 14 - tall, 11, 8)], hat, shade=3)
    return c


def big_face(skin, snout, coat, hat) -> Canvas:
    """Cabeza grande de frente para el acabado original."""
    c = Canvas(S, S)
    c.part([poly((0, 73), (8, 58), (34, 53), (62, 58), (72, 73))], coat, shade=4)
    c.part([ell(35, 36, 22, 21)], skin, shade=5)
    c.part([ell(40, 45, 15, 10)], snout, shade=3)
    for x in (30, 44):
        c.dot(x, 28, "#FFFFFF", 6, 5)
        c.dot(x + 2, 29, "#1C1220", 3, 4)
    c.part([cap(14, 18, 58, 18, 3.4), ell(36, 12, 18, 9)], hat, shade=3)
    return c


def harrow() -> Canvas:
    """Almirante Harrow: gorra, bigote y colmillos."""
    c = big_face("#94695A", "#C89A86", "#26365E", "#EDE8DC")
    for x in (34, 46):
        c.part([cap(x, 50, x + 1, 64, 2.6, 1)], "#F0E8D4", shade=1)
    c.dot(38, 39, "#1C1220", 6, 4)
    return c


def crab() -> Canvas:
    """La delegada de Puerto Salvia: dos ojos en alto y las pinzas a los lados."""
    c = Canvas(S, S)
    c.part([ell(36, 54, 27, 18)], "#CE5A38", shade=5)
    for x in (26, 46):
        c.part([cap(x, 42, x, 26, 3)], "#CE5A38", shade=1)
        c.part([ell(x, 20, 8)], "#FFF6E6", shade=2)
        c.dot(x, 18, "#1C1220", 4, 6)
    for x in (8, 64):
        c.part([ell(x, 44, 8, 11)], "#E8885A", shade=3)
    c.flat([cap(28, 56, 44, 56, .9)], "#5A1E1A")
    return c


def nine() -> Canvas:
    """Muestra Nueve: Rook, en gel."""
    c = rook()
    light = c.px[..., :3].mean(axis=2, keepdims=True) / 255
    c.px[..., :3] = (light * (150, 110, 105) + (62, 130, 130)).clip(0, 255).astype("uint8")
    return c


def keeper(fur: str, belly: str, mask=True) -> Look:
    """Los tres guardianes en el acabado clásico: el mismo molde, con máscara y sin ella."""
    return Look(fur, belly, "#262232", ears="round", muzzle=5, mask="#EAE0CA" if mask else "", eye="#5A3A24")


def classic_portraits() -> dict:
    out = {name: generic(look) for name, look in LOOKS.items()}
    crown = out["rattigan"]
    crown.part([poly((17, 20), (13, 1), (24, 9), (33, 0), (41, 9), (53, 2), (50, 19))], "#D8B048", shade=3)
    for x in (20, 33, 46):
        crown.part([ell(x, 15, 2.2)], "#E8505A", shade=1)
    gully = out["gully"]
    for y in (41, 44):   # Bigotes de nutria
        gully.flat([cap(50, y, 61, y + (y - 42) * 1.4, .5)], "#F4E8D8")
    hackett = out["hackett"]   # Dientes de castor
    hackett.part([poly((49, 47), (55, 47), (55, 54), (49, 54))], "#F4ECD8", shade=1)
    hackett.flat([cap(52, 47, 52, 53, .4)], "#A89878")
    out.update(rook=rook(), miri=miri(), drone=drone(), garm=garm(), voice=voice(), eco=eco(), corwen=corwen(), elia=elia(), rootmother=rootmother(), lucanne=lucanne(), nine=nine(), volta=volta(), kade=kade(), switcher=switcher(),
               remache=bird_face("#E8E0D4", "#E08C36", "#7A4A34", "#343A4A", 26), ostrich=bird_face("#D8A088", "#E08C36", "#C89A38", "#E4CC86", 18, 8), toucan=bird_face("#2A2638", "#EE9E3A", "#863A66", "#8ADAEC", 28),
               tinta=big_face("#8E4A6A", "#D898A8", "#F0E8D4", "#8E4A6A"), agua=generic(keeper("#4E7A56", "#C8D09A")), simon=generic(keeper("#4E7A56", "#C8D09A", False)),
               grano=generic(keeper("#C88E54", "#F4E2C0")), rosalba=generic(keeper("#C88E54", "#F4E2C0", False)), aire=generic(keeper("#3E4A66", "#C8CCD8")), julian=generic(keeper("#3E4A66", "#C8CCD8", False)),
               gorilla=big_face("#55525F", "#8C8896", "#38807E", "#E4DCCC"), harrow=harrow(), crab=crab(), cerberus=garm(), **{name: voice() for name in ("sibyl", "argument", "sentinel", "siren", "operator", "child", "radio", "tomas", "meridian")},
               hipolito=bird_face("#8A6448", "#EAD6B0", "#4E6E8E", "#C8A884", 28), perpetua=bird_face("#EDE8E0", "#E8943A", "#4A5268", "#F4F0E8", 24))
    return {name: canvas.outline().image() for name, canvas in out.items()}
