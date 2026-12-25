"""Capítulo 5: criaturas, jefes y efectos de la Refinería Pozo Negro."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

TAR, SHEEN, GLOSS = "#241E30", "#4A4268", "#7A70A0"
STEEL, DARK, RUST, BRASS, YELLOW = "#7E889C", "#343A50", "#9A5A3A", "#B8863B", "#E8B43A"
EMBER, FLAME, HOT = "#E8602A", "#FFA838", "#FFF0B0"
EYE = "#BFE8FF"


def art(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade, light=1 if shade else 0)
    return c.outline().image()


# ------------------------------------------------------------- criaturas

def tar(mode="run", i=0):
    """Alquitrán: un charco con ganas de ponerse de pie."""
    c = Canvas(48, 46)
    if mode == "hide":
        c.part([ell(24, 43, 19 + i, 3)], TAR, shade=1)
        c.flat([cap(12, 42, 20 + i * 2, 42, .8), ell(31 - i, 42, 2, .8)], GLOSS)
        c.dot(22, 41, "#E8C860", 1, 1)
        c.dot(27, 41, "#E8C860", 1, 1)
        return c.outline().image()
    tall = {"rise": 14 + i * 9, "spit": 34, "run": 30}[mode]
    sway = sin(i * pi / 2) * 2
    top = 44 - tall
    c.part([ell(24, 42, 17, 4)], TAR, shade=1)
    c.part([cap(24, 38, 24 + sway, top + 9, 12, 9)], TAR, shade=5)
    if mode != "rise":
        c.part([cap(14, 30, 7 - sway, 38, 4, 2.4), cap(34, 30, 41 + sway, 37, 4, 2.4)], TAR, shade=2)
    c.flat([cap(17 + sway, top + 7, 16 + sway, top + 20, 1.2, .6), ell(20 + sway, top + 4, 2.4, 1.2)], GLOSS)
    for x, y in ((15, 36), (33, 34), (24, 40)):
        c.flat([ell(x, y + (i % 2), 1.6, 2.4)], SHEEN)
    for x in (25, 33):
        c.dot(x + sway, top + 9, "#FFD860", 3, 3 if mode != "spit" else 4)
        c.dot(x + 1 + sway, top + 10, "#3A2A20", 1, 2)
    if mode == "spit":
        c.flat([ell(31 + sway, top + 18, 5, 4)], "#0E0A14")
        c.flat([ell(32 + sway, top + 19, 2.4, 2)], SHEEN)
    else:
        c.flat([cap(27 + sway, top + 17, 34 + sway, top + 16, .8)], "#0E0A14")
    return c.outline().image()


def burner(swell=False, i=0):
    """Mechero: un encendedor con alas de chapa."""
    c = Canvas(34, 32)
    flap = (-5, -1, 3, -1)[i % 4]
    for side in (-1, 1):
        c.part([poly((17 + side * 5, 15), (17 + side * 15, 9 + flap), (17 + side * 14, 15 + flap), (17 + side * 6, 20))], "#A8B0C0", shade=1)
    c.part([poly((11, 12), (23, 12), (24, 26), (10, 26))], "#C8583A" if not swell else "#E87A3A", shade=2)
    c.part([poly((10, 9), (24, 9), (24, 13), (10, 13))], STEEL, shade=1)
    c.part([ell(17, 9, 3)], BRASS, shade=1)
    h = 5 + i % 2 * 2 + (3 if swell else 0)
    c.flat([poly((13.6, 8), (17 + i % 2, 8 - h), (20.4, 8), (17, 10))], FLAME)
    c.flat([ell(17, 7, 1.4, 2)], HOT)
    for x in (13, 19):
        c.dot(x, 17, "#FFF4D0", 3, 3 if not swell else 4)
        c.dot(x + 1, 18, "#2A1420", 1, 2)
    c.flat([cap(14, 23, 20, 23, .7)], "#5A2420")
    return c.outline().image()


def lamper(steal=False, i=0):
    """Farolero: dedos largos, capucha y una bolsa que brilla."""
    c = Canvas(46, 44)
    sway = sin(i * pi / 2) * 2
    if steal:
        c.flat([ell(12, 30, 11, 11)], "#5A6A50")
    c.part([poly((15, 14), (32, 14), (35 + sway, 38), (27, 34), (21 + sway, 40), (12, 35))], "#4A3E5A", shade=4)
    c.part([ell(25, 12, 9, 8.6)], "#5E4E70", shade=2)
    c.part([poly((18, 8), (10, 2 + sway), (22, 4))], "#5E4E70", shade=1)
    c.flat([ell(28, 13, 5.4, 5)], "#1A1426")
    for x in (26, 31):
        c.dot(x, 11, "#F0E060", 2, 4)
    bag = "#E8C860" if steal else "#6A5A44"
    c.part([ell(12, 30 + sway * .4, 7.6, 8.4)], bag, shade=2)
    c.part([cap(12, 22, 12, 24, 2.4)], "#8A6A40", shade=0)
    if steal:
        c.flat([ell(12, 31 + sway * .4, 4.4, 5)], HOT)
    c.part([cap(20, 20, 14, 23, 1.5, 1), cap(32, 20, 40, 24 + sway, 1.5, 1), cap(40, 24 + sway, 43, 20 + sway, 1, .6), cap(40, 24 + sway, 44, 25 + sway, 1, .6)], "#8A7A9A", shade=0)
    return c.outline().image()


def walker(run=False, i=0):
    """Bomba andante: una garrafa de gas con patas de pistón. El manómetro de la panza dice cuánto le queda."""
    c = Canvas(34, 38)
    k = (3, 0, -3, 0)[i % 4] if run else 0
    for x, d in ((11, -k), (23, k)):
        c.part([cap(x, 24, x + d * .6, 29, 2.4)], STEEL, shade=1)
        c.part([cap(x + d * .6, 29, x + d, 33, 1.3)], "#C8CEDA", shade=0)
        c.part([poly((x + d - 4, 35), (x + d - 3, 32), (x + d + 4, 32), (x + d + 5, 35))], DARK, shade=0)
    dy = i % 2 if run else 0
    c.part([poly((8, 9 + dy), (12, 5 + dy), (22, 5 + dy), (26, 9 + dy), (26, 25 + dy), (22, 28 + dy), (12, 28 + dy), (8, 25 + dy))], "#4E8A6E", shade=4)
    c.part([poly((8, 21 + dy), (26, 21 + dy), (26, 24 + dy), (8, 24 + dy))], YELLOW, shade=0)
    c.part([poly((13, 1 + dy), (21, 1 + dy), (21, 5 + dy), (13, 5 + dy))], STEEL, shade=1)
    c.part([cap(9, 3 + dy, 13, 3 + dy, 1.1), cap(21, 3 + dy, 25, 3 + dy, 1.1)], "#C8402E", shade=0)
    c.part([ell(18, 14 + dy, 5.6)], "#F0EAD8", shade=1)
    a = (-2.4, -1.2, -.4, .3)[i % 4] if run else -2.6
    c.flat([ell(21.4, 12 + dy, 1.4)], "#C8402E")
    c.flat([cap(18, 14.6 + dy, 18 + cos(a) * 4.2, 14.6 + dy + sin(a) * 4.2, .8)], "#1A1420")
    if run:
        c.flat([ell(27, 2 + dy, 2.6 + i % 2, 2)], "#D8E8E0")
    return c.outline().image()


def torch(mode="idle", i=0):
    """Quemador: un soplete colgado, con cara de pocos amigos."""
    c = Canvas(48, 42)
    c.part([cap(22, 0, 22, 10, 1.6)], DARK, shade=1)
    c.part([ell(22, 12, 6, 4)], BRASS, shade=1)
    c.part([poly((12, 13), (32, 13), (35, 24), (31, 35), (13, 35), (9, 24))], "#A8482E", shade=4)
    c.part([poly((8, 21), (36, 21), (36, 25), (8, 25))], YELLOW, shade=1)
    c.part([poly((33, 19), (44, 21), (44, 28), (33, 31))], STEEL, shade=2)
    glow = {"idle": "#5A3A3A", "warn": FLAME, "fire": HOT}[mode]
    c.flat([ell(43, 24.6, 2.2, 3.2)], glow)
    if mode == "warn":
        c.flat([poly((45, 22), (47 + i % 2, 24.6), (45, 27))], FLAME)
    c.dot(17, 16, "#FFE48A", 4, 3)
    c.dot(26, 16, "#FFE48A", 4, 3)
    c.dot(19, 17, "#2A1420", 2, 2)
    c.dot(28, 17, "#2A1420", 2, 2)
    c.rivets([(14, 31), (22, 32), (30, 31)], "#A8482E")
    return c.outline().image()


# -------------------------------------------------------------- Ausentes

def absent(mode="shade", i=0):
    """
    Alguien con casco, hecho de petróleo. Como sombra es una silueta plana con dos ojos;
    con cuerpo tiene brillo, goteo y manos.
    """
    c = Canvas(60, 58)
    body = mode not in ("shade", "form", "still", "wait", "point", "pointup")
    ink = TAR if body else "#15121E"
    shade = 3 if body else 0
    lean = {"run": 4, "warn": -5, "lunge": 9, "form": 1}.get(mode, 0)
    bob = (0, 1, 0, -1)[i % 4] * (.6 if mode in ("idle", "still", "wait", "shade", "point", "pointup") else 1)
    step = (5, 0, -5, 0)[i % 4] if mode in ("run", "shade") else 0
    if mode == "lunge":
        step = 9
    x, top = 30 + lean, 14 + bob + (3 if mode == "warn" else 0)
    legs = [cap(27, 38, 26 - step * (1 if body else .6), 53, 3.4, 2.6), cap(33, 38, 34 + step * (1 if body else .6), 53, 3.4, 2.6)]
    c.part(legs, ink, shade=1 if body else 0, light=0)
    c.part([ell(30, 53.4, 10 + (i % 2), 2.2)], ink, shade=0, light=0)
    arms = {
        "run": [cap(x - 5, 26, x + 4, 33, 2.6, 2), cap(x + 5, 26, x + 13, 31, 2.6, 2)], "warn": [cap(x - 5, 26, x - 12, 16, 2.6, 2), cap(x + 5, 26, x + 2, 14, 2.6, 2.4)],
        "lunge": [cap(x - 4, 26, x + 10, 27, 2.8, 2), cap(x + 5, 25, x + 18, 25, 2.8, 2)], "point": [cap(x - 5, 26, x - 8, 38, 2.4, 1.8), cap(x + 5, 25, x + 21, 23 + bob, 2.4, 1.3)],
        "pointup": [cap(x - 5, 26, x - 8, 38, 2.4, 1.8), cap(x + 5, 25, x + 11, 6 + bob, 2.4, 1.3)], "form": [cap(x - 5, 26, x - 11, 34, 2.4, 2), cap(x + 5, 26, x + 12, 33, 2.4, 2)],
        "wait": [cap(x - 4, 26, x - 5, 38, 2.4, 1.8), cap(x + 4, 26, x + 5, 38, 2.4, 1.8)],
    }.get(mode, [cap(x - 5, 26, x - 8, 38, 2.4, 1.8), cap(x + 5, 26, x + 8, 38, 2.4, 1.8)])
    c.part([cap(30, 38, x, 26, 6.4, 7)], ink, shade=shade, light=1 if body else 0)
    c.part(arms, ink, shade=1 if body else 0, light=0)
    c.part([ell(x + lean * .3, top + 4, 6.4, 6.6)], ink, shade=shade, light=1 if body else 0)
    # El casco es lo único que lo delata como alguien que trabajaba.
    hx = x + lean * .3
    helmet = "#5E5848" if body else "#26222E"
    c.part([poly((hx - 7, top + 1), (hx - 5, top - 5), (hx, top - 7), (hx + 5, top - 5), (hx + 7, top + 1))], helmet, shade=2 if body else 0, light=1 if body else 0)
    c.part([cap(hx - 8, top + 1, hx + 9, top + 1, 1.3)], helmet, shade=0, light=0)
    if mode == "wait":   # De espaldas: no hay cara.
        c.flat([cap(hx - 3, top + 7, hx + 3, top + 7, .6)], "#2E2A3A")
    else:
        wide = {"form": 3, "still": 2, "shade": 2}.get(mode, 3)
        for ex in (hx, hx + 4.6):
            c.dot(ex, top + 3, EYE, 2, wide)
    if body:
        c.flat([cap(x - 4, 24, x - 5, 34, 1, .6), ell(hx - 3, top + 2, 1.2, 2)], GLOSS)
        for k, dx in enumerate((-9, -2, 6)):
            c.flat([ell(30 + dx, 44 + (i + k) % 3 * 3, 1, 1.8)], ink)
    else:
        for k in range(4):
            c.flat([ell(22 + k * 5 + (i + k) % 2, 47 - (i * 2 + k * 5) % 22, 1.3, 2)], ink)
    return (c.outline() if body else c.outline((52, 48, 72))).image()


# ---------------------------------------------------------- El Cabeceador

def nodder(mode="idle", i=0):
    """Una bomba de petróleo con patas: arrancó sus propios pernos."""
    c = Canvas(190, 118)
    # Rook mira a la derecha: la cabeza va a la derecha.
    tilt = {"idle": -4 + i % 2, "run": -4 + (i % 2) * 2, "raise": -26 - i % 2, "peck": 34, "stuck": 40}[mode]
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    pivot = (92, 40)
    for dx, k in ((-24, step), (20, -step)):   # Patas traseras y delanteras.
        c.part([cap(pivot[0] + dx * .5, 52, pivot[0] + dx + k, 88, 4.4, 3.4), cap(pivot[0] + dx + k, 88, pivot[0] + dx + k * 1.6 - 4, 108, 3.4, 3)], DARK, shade=2)
        c.part([poly((pivot[0] + dx + k * 1.6 - 14, 112), (pivot[0] + dx + k * 1.6 - 10, 105), (pivot[0] + dx + k * 1.6 + 6, 105), (pivot[0] + dx + k * 1.6 + 12, 112))], RUST, shade=2)
        c.dot(pivot[0] + dx + k * 1.6 - 8, 103, STEEL, 3, 3)
    c.part([poly((74, 62), (110, 62), (116, 86), (68, 86))], "#6A4A3E", shade=4)
    c.part([poly((70, 70), (114, 70), (114, 76), (70, 76))], YELLOW, shade=1)
    for x in range(74, 112, 10):
        c.flat([poly((x, 70), (x + 5, 70), (x + 1, 76), (x - 4, 76))], "#2A2430")
    c.part([poly((78, 64), (106, 64), (96, 34), (88, 34))], RUST, shade=3)
    a = tilt * pi / 180
    at = lambda u, v: (pivot[0] + cos(a) * u - sin(a) * v, pivot[1] + sin(a) * u + cos(a) * v)
    # Contrapeso, viga y cabeza de martillo.
    c.part([poly(at(-58, -12), at(-34, -12), at(-34, 14), at(-54, 14))], "#4E5670", shade=4)
    c.part([poly(at(-40, -5), at(54, -5), at(54, 5), at(-40, 5))], "#B8623A", shade=2)
    c.crease([cap(*at(-34, 0), *at(48, 0), .7)], "#B8623A")
    c.part([poly(at(50, -17), at(64, -14), at(72, 0), at(64, 15), at(50, 18), at(56, 0))], "#C8723E", shade=4)
    c.part([poly(at(60, 8), at(68, 6), at(76, 32), at(70, 34))], STEEL, shade=2)
    eye = {"stuck": "#4A3A3A", "raise": "#FFF0B0"}.get(mode, "#FFB83A")
    c.part([ell(*at(57, -4), 4.6)], "#2A2430", shade=0)
    c.part([ell(*at(57.6, -4), 3)], eye, shade=0 if mode != "stuck" else 1)
    c.part([ell(*pivot, 7)], BRASS, shade=2)
    c.part([ell(*pivot, 2.6)], DARK, shade=0)
    c.rivets([at(-46, -6), at(-46, 7), at(20, 0), at(36, 0)], "#B8623A")
    if mode == "stuck":
        for k, (x, y) in enumerate(((60, 30), (118, 26), (84, 16))):
            c.flat([ell(x + (i + k) % 2 * 3, y - i % 2 * 3, 4 - k * .6)], "#8A8494")
    return c.outline().image()


# -------------------------------------------------------------- El Goteo

def faces(c, points, big=False):
    """Caras que asoman: dos ojos y, a veces, el borde de un casco."""
    for x, y, helmet in points:
        if helmet:
            c.flat([poly((x - 6, y - 2), (x - 4, y - 7), (x + 5, y - 7), (x + 7, y - 2))], "#3E3850")
        c.dot(x - 3, y, EYE, 2, 3 if big else 2)
        c.dot(x + 3, y, EYE, 2, 3 if big else 2)


def leak(mode="idle", i=0):
    """Treinta años de goteras juntas. Se le adivinan cascos, manos y ojos."""
    c = Canvas(150, 104)
    s = sin(i * pi / 2)
    if mode == "puddle":
        c.part([ell(75, 97, 44 + s * 2, 4.4)], TAR, shade=1)
        c.flat([cap(48 + s * 3, 95, 66, 95, 1), ell(94 - s * 3, 95.6, 5, 1.2)], GLOSS)
        c.dot(72 + s * 4, 94, EYE, 2, 1)
        c.dot(80 + s * 4, 94, EYE, 2, 1)
        return c.outline().image()
    if mode == "core":
        c.part([ell(75, 96, 38, 5)], TAR, shade=1)
        c.part([ell(75, 80, 22 + s, 17)], TAR, shade=4)
        c.part([ell(76, 78, 11, 10)], "#B84A6A", shade=2)
        c.flat([ell(76, 78, 6 + i % 2, 5.4)], "#FFC8A8")
        c.flat([cap(58, 74, 62, 66, 1.4, .6)], GLOSS)
        return c.outline().image()
    top, wide = {"rise": (62 - i * 16, 26), "idle": (14, 29), "reach": (4, 24), "warn": (10, 31), "slam": (40, 27), "lunge": (50, 30)}[mode]
    lean = {"slam": 18, "lunge": 24, "warn": -10}.get(mode, 0)
    c.part([ell(75, 96, 42, 5.6)], TAR, shade=1)
    c.part([cap(75, 82, 75 + lean + s * 2, top + 18, wide, wide * .66)], TAR, shade=9)
    if mode == "reach":
        c.part([cap(60, 40, 50 + s * 2, 10, 6, 3), cap(90, 40, 98 - s * 2, 8, 6, 3), cap(75, 30, 76, 4, 6, 3)], TAR, shade=2)
    elif mode == "warn":
        c.part([cap(92, 40, 104, 12 + s * 2, 9, 7), cap(54, 44, 44, 24, 6, 4)], TAR, shade=3)
    elif mode in ("slam", "lunge"):
        c.part([cap(96, 62, 132, 88 if mode == "slam" else 74, 11, 8), cap(90, 48, 118, 60, 8, 5)], TAR, shade=3)
    elif mode != "rise":
        c.part([cap(57, 50, 40 - s * 2, 74, 8, 4.4), cap(95, 50, 111 + s * 2, 72, 8, 4.4)], TAR, shade=2)
    if mode != "rise" or i > 1:
        y = top + 16
        faces(c, [(78 + lean + s * 2, y, True), (62 + lean * .6, y + 22, False), (90 + lean * .5, y + 26, True)] + ([(74 + lean * .3, y + 42, False)] if top < 30 else []), mode in ("warn", "reach"))
        c.flat([cap(58 + lean, top + 14, 55 + lean * .6, top + 34, 1.6, .7), ell(70 + lean, top + 5, 4, 1.6)], GLOSS)
    for k in range(6):
        c.flat([ell(48 + k * 11, 74 + (i * 5 + k * 7) % 18, 1.8, 3)], SHEEN)
    return c.outline().image()


# --------------------------------------------------------------- efectos

def gas(k=0):
    c = Canvas(64, 48)
    for i in range(6):
        a = i * 1.05 + k * .6
        c.flat([ell(32 + cos(a) * 15, 24 + sin(a) * 8, 13 - i % 3 * 2, 10 - i % 2 * 2)], ("#7A9A3E", "#94B048", "#6A8A3A")[i % 3])
    c.flat([ell(29 + k * 5, 21, 12, 7)], "#B4C860")
    return c.image()


def flare(i=0):
    c = Canvas(44, 56)
    s = (0, 3, -3)[i % 3]
    c.flat([poly((8, 56), (4 + s, 30), (12, 34), (10 - s, 8), (20, 22), (24 + s, 0), (29, 22), (36 + s, 10), (34, 34), (40 - s, 28), (36, 56))], EMBER)
    c.flat([poly((13, 56), (12, 38), (18, 28 + s), (22, 12), (27, 30 - s), (32, 40), (31, 56))], FLAME)
    c.flat([poly((18, 56), (18, 42), (22, 28 + s), (27, 44), (26, 56))], HOT)
    return c.image()


def firejet(i=0):
    c = Canvas(128, 24)
    s = i % 2 * 2
    c.flat([poly((0, 9), (30, 5 - s), (70, 1 + s), (112, 4 - s), (127, 12), (112, 20 + s), (70, 23 - s), (30, 19 + s), (0, 15))], EMBER)
    c.flat([poly((0, 10), (40, 7), (84, 6 - s * .5), (112, 12), (84, 18 + s * .5), (40, 17), (0, 14))], FLAME)
    c.flat([poly((0, 11), (40, 10), (78, 12), (40, 14), (0, 13))], HOT)
    return c.image()


def critter_frames() -> dict:
    out = {f"tar/{m}/{i}": tar(m, i) for m, n in (("hide", 2), ("rise", 3), ("run", 4), ("spit", 2)) for i in range(n)}
    out |= {f"burner/idle/{i}": burner(False, i) for i in range(4)} | {f"burner/swell/{i}": burner(True, i) for i in range(2)}
    out |= {f"lamper/idle/{i}": lamper(False, i) for i in range(4)} | {f"lamper/steal/{i}": lamper(True, i) for i in range(4)}
    out |= {f"walker/run/{i}": walker(True, i) for i in range(4)} | {"walker/idle/0": walker(), "walker/idle/1": walker()}
    out |= {f"torch/{m}/{i}": torch(m, i) for m in ("idle", "warn", "fire") for i in range(2)}
    out |= {f"absent/{m}/{i}": absent(m, i) for m, n in (("shade", 4), ("form", 2), ("still", 2), ("wait", 2), ("point", 2), ("pointup", 2), ("idle", 4), ("run", 4), ("warn", 2), ("lunge", 1)) for i in range(n)}
    out |= {f"nodder/{m}/{i}": nodder(m, i) for m, n in (("idle", 2), ("run", 4), ("raise", 2), ("peck", 1), ("stuck", 2)) for i in range(n)}
    out |= {f"leak/{m}/{i}": leak(m, i) for m, n in (("puddle", 4), ("rise", 3), ("idle", 4), ("reach", 2), ("warn", 2), ("slam", 1), ("core", 2), ("lunge", 2)) for i in range(n)}
    out |= {f"fx/gas/{i}": gas(i) for i in range(2)} | {f"fx/flare/{i}": flare(i) for i in range(3)} | {f"fx/firejet/{i}": firejet(i) for i in range(2)}
    out["fx/tarblob/0"] = art(16, 14, ([ell(8, 7, 6.4, 5)], TAR, 1), ([ell(6, 5, 1.6, 1)], GLOSS, 0))
    out["fx/can/0"] = art(16, 20, ([poly((3, 4), (13, 4), (13, 19), (3, 19))], "#6A8A3A", 2), ([poly((5, 1), (11, 1), (11, 4), (5, 4))], STEEL, 0), ([poly((3, 9), (13, 9), (13, 13), (3, 13))], YELLOW, 0))
    out["fx/lighter/0"] = art(14, 20, ([poly((3, 9), (11, 9), (11, 19), (3, 19))], BRASS, 1), ([poly((4, 9), (7, 1), (10, 9))], FLAME, 0), ([ell(7, 7, 1.2, 2)], HOT, 0))
    return out
