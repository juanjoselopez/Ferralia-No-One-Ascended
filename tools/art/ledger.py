"""Capítulo 10: quien marca, quien se lleva cosas, las máquinas de contar y los efectos de El Saldo."""
from math import cos, pi, sin

from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import art, box
from voltage import tint

BONE, BLACK, COAT, MARK, INK = "#E8DEC6", "#241F30", "#3E3A4C", "#7A2E30", "#14101E"
WOOD, DARKWOOD, BRASS, IRON, PAPER = "#8A5E3E", "#5A3A2C", "#D8A848", "#59616F", "#EFE6D0"
CHALK, WHEAT, WAX = "#F4F0E6", "#E0B45A", "#B83E38"


def bone_mask(c, x, y, k=1.0, marks=2, tilt=0):
    """La máscara de los Tasadores, de tres cuartos: dos rendijas y su cuenta."""
    face = c.part([poly((x - 6 * k, y - 8 * k), (x + 3 * k, y - 9 * k), (x + 7 * k, y - 6 * k + tilt), (x + 8 * k, y + 1 * k), (x + 4 * k, y + 9 * k), (x + 1 * k, y + 11 * k), (x - 4 * k, y + 5 * k))], BONE, shade=2)
    c.flat([poly((x - 3 * k, y - 3 * k), (x + 1.6 * k, y - 2 * k), (x + 1.6 * k, y - .4 * k), (x - 2 * k, y - 1 * k)), poly((x + 7 * k, y - 3 * k), (x + 4 * k, y - 2 * k), (x + 4 * k, y - .4 * k), (x + 7 * k, y - 1.2 * k))], INK, face)
    for i in range(marks):
        c.flat([cap(x - 2 * k + i * 2.2 * k, y + 2.4 * k, x - 1.6 * k + i * 2.2 * k, y + 5.6 * k, .45)], MARK, face)
    return face


def legs(c, x1, x2, y, foot, step, color=INK, k=1.0):
    for x, d in ((x1, -step), (x2, step)):
        c.part([cap(x, y, x + d * .7, foot - 3, 3 * k, 2.4 * k), cap(x + d * .7, foot - .8, x + d * .7 + 5 * k, foot - .4, 2.2 * k)], color, shade=1)


STEP = (6, 0, -6, 0)


def marker(mode="walk", i=0):
    """Marcador: capa hasta los tobillos y un palo más largo que la sala. No mira: anota."""
    c = Canvas(136, 72)
    x, bob = 68, (0, 1)[i % 2] if mode in ("walk", "flee") else 0
    legs(c, x - 5, x + 5, 50 + bob, 66, STEP[i % 4] if mode in ("walk", "flee") else 0)
    lean = {"aim": -4, "thrust": 7}.get(mode, 0)
    c.part([poly((x - 9 + lean * .4, 24 + bob), (x + 8 + lean * .4, 24 + bob), (x + 13, 56 + bob), (x + 6, 60 + bob), (x - 2, 57 + bob), (x - 9, 61 + bob), (x - 14, 55 + bob))], COAT, shade=5)
    c.crease([cap(x - 4, 32 + bob, x - 7, 56 + bob, .7), cap(x + 3, 34 + bob, x + 5, 56 + bob, .6)], COAT)
    hx, hy = x + 1 + lean, 17 + bob
    if mode in ("walk", "aim", "thrust"):
        # El palo, con la tiza en la punta. De la espalda sale el resto.
        a, b = {"walk": ((x - 34, 8 + bob), (x + 34, 44 + bob)), "aim": ((x - 58, 34), (x + 28, 30)), "thrust": ((x - 24, 36), (x + 62, 34))}[mode]
        c.part([cap(*a, *b, 1.5)], WOOD, shade=0)
        d = (b[0] - a[0], b[1] - a[1])
        n = (d[0] ** 2 + d[1] ** 2) ** .5
        c.part([cap(b[0] - d[0] / n * 4, b[1] - d[1] / n * 4, *b, 2.6, 2)], CHALK, shade=0)
        c.part([cap(a[0] + d[0] / n * 2, a[1] + d[1] / n * 2, a[0] + d[0] / n * 6, a[1] + d[1] / n * 6, 2.2)], BRASS, shade=0)
        arm = (x + 10 + lean, 34 + bob) if mode != "aim" else (x + 3, 33)
        c.part([cap(x + 4 + lean * .4, 28 + bob, *arm, 3.6, 3)], COAT, shade=1)
        c.part([ell(*arm, 2.6)], "#6E5A5E", shade=0)
        c.part([ell(hx - 1, hy, 9, 9.6), poly((hx - 11, hy + 7), (hx - 8, hy - 6), (hx, hy - 12), (hx + 6, hy - 8), (hx + 2, hy + 9))], BLACK, shade=2)
        bone_mask(c, hx + 2, hy, .86, 3)
        c.part([cap(hx - 11, hy - 6, hx + 13, hy - 8, 1.8)], BLACK, shade=1)
        c.part([poly((hx - 7, hy - 7), (hx - 5, hy - 14), (hx + 6, hy - 15), (hx + 8, hy - 8))], BLACK, shade=2)
    else:   # Sin máscara: hocico corto, orejas aplastadas de años y las manos sin saber dónde ir.
        fur = "#B08E6A"
        for d in (-1, 1):
            c.part([cap(x + d * 8, 28 + bob, x + d * (12 if mode == "bare" else 9), 40 + bob + i % 2, 3.4, 2.8)], COAT, shade=1)
            c.part([ell(x + d * (12 if mode == "bare" else 9), 42 + bob + i % 2, 2.6)], fur, shade=0)
        c.part([poly((hx - 10, hy + 1), (hx - 15, hy + 6), (hx - 6, hy + 8))], fur, shade=1)
        face = c.part([ell(hx, hy, 9, 8.6), cap(hx + 3, hy + 2, hx + 11, hy + 3, 4, 3)], fur, shade=3)
        c.flat([cap(hx + 6, hy + 5, hx + 12, hy + 4.6, 1.8)], "#E8D4B4", face)
        c.dot(hx + 13, hy + 1, INK, 2, 2)
        c.dot(hx + 3, hy - 3, "#FFFFFF", 4, 4)
        c.dot(hx + (5 if i % 2 else 4), hy - 2, INK, 2, 2)
        c.part([cap(hx - 8, hy - 8, hx + 4, hy - 9, 2)], BLACK, shade=0)
    return c.outline().image()


def taker(mode="run", i=0):
    """Cobrador: medio cuerpo es bolsa. Corre siempre, también cuando ya tiene lo que quería."""
    c = Canvas(78, 68)
    bob = (0, 1)[i % 2]
    legs(c, 34, 43, 48 + bob, 62, STEP[i % 4] * 1.4 if mode != "bare" else 0, "#2E2838", 1.05)
    full = mode == "flee"
    if mode != "bare":
        # La bolsa, a la espalda.
        c.part([ell(22, 30 + bob, 15 if full else 12, 17 if full else 14)], "#8A6A4A", shade=6)
        c.crease([cap(14, 22 + bob, 20, 42 + bob, .8), cap(26, 18 + bob, 28, 42 + bob, .7)], "#8A6A4A")
        c.part([box(14, 27 + bob, 24, 36 + bob)], "#A8885E", shade=1)
        c.flat([cap(16, 30 + bob, 22, 30 + bob, .5), cap(16, 33 + bob, 21, 33 + bob, .5)], MARK)
        if full:
            c.flat([ell(24, 22 + bob, 4, 3)], "#FFE48A")
            c.flat([ell(24, 22 + bob, 2, 1.4)], "#FFFFFF")
    c.part([poly((29, 26 + bob), (46, 25 + bob), (50, 48 + bob), (27, 50 + bob))], "#5A4A5E", shade=4)
    c.part([cap(27, 43 + bob, 50, 42 + bob, 1.8)], DARKWOOD, shade=0)
    for k in range(3):
        c.dot(32 + k * 6, 42 + bob, BRASS, 3, 3)
    hx, hy = 43, 18 + bob
    if mode == "bare":
        fur = "#8A8494"
        for d in (-1, 1):
            c.part([cap(38 + d * 9, 30, 38 + d * 12, 41 + i, 3.4, 2.8)], "#5A4A5E", shade=1)
        c.part([ell(hx - 7, hy - 7, 4), ell(hx + 4, hy - 9, 3.6)], fur, shade=1)
        face = c.part([ell(hx - 1, hy, 9.4, 8.8), ell(hx + 6, hy + 3, 5, 4)], fur, shade=3)
        c.flat([ell(hx + 7, hy + 4, 3.4, 2.4)], "#D8CCD4", face)
        c.dot(hx + 10, hy + 1, INK, 2, 2)
        c.dot(hx + 1, hy - 3, "#FFFFFF", 4, 4)
        c.dot(hx + 3 - i % 2, hy - 2, INK, 2, 2)
        return c.outline().image()
    reach = (18, 26) if mode == "run" else (8, 20)
    c.part([cap(44, 30 + bob, 44 + reach[0], reach[1] + 6 + bob, 3.6, 3)], "#5A4A5E", shade=1)
    c.part([cap(44 + reach[0], reach[1] + 6 + bob, 47 + reach[0], reach[1] + 3 + bob, 2.6, 1.6), cap(44 + reach[0], reach[1] + 7 + bob, 48 + reach[0], reach[1] + 8 + bob, 2.4, 1.5)], "#C8B8A0", shade=0)
    c.part([ell(hx - 2, hy, 10, 10)], BLACK, shade=3)
    c.part([poly((hx - 12, hy + 4), (hx - 9, hy - 8), (hx + 1, hy - 12), (hx + 7, hy - 6), (hx - 2, hy + 9))], "#4A3E50", shade=2)
    bone_mask(c, hx + 2, hy + 1, .84, 2, 1)
    return c.outline().image()


def abacus(mode="walk", i=0):
    """Ábaco: cuatro patas de cama, un marco y alguien que alguna vez le enseñó a sumar."""
    c = Canvas(76, 74)
    s = (3, -3)[i % 2] if mode == "walk" else 0
    for x, d in ((20, s), (32, -s), (46, s), (58, -s)):
        c.part([cap(x, 52, x + d, 64, 2.6, 2)], DARKWOOD, shade=0)
        c.part([ell(x + d, 65, 3)], BRASS, shade=0)
    c.part([box(12, 6, 66, 54)], WOOD, shade=4)
    c.flat([box(17, 11, 61, 49)], "#2A2030")
    lit = mode == "aim"
    for r, y in enumerate((19, 30, 41)):
        c.flat([cap(17, y, 61, y, .7)], IRON)
        shift = (i * 5 + r * 7) % 14
        for k in range(5):
            x = 22 + k * 6.4 + (shift if k > (r + i) % 4 else 0)
            c.part([ell(min(57, x), y, 3.3, 4)], ("#C8443A", "#E0B04A", "#4E8AA0")[r], shade=1)
        if lit:
            c.flat([ell(63, y, 2.2)], "#FFF0A0")
    c.rivets([(14.4, 8.4), (63.6, 8.4), (14.4, 51), (63.6, 51)], BRASS)
    c.part([poly((30, 6), (39, -1), (48, 6))], WOOD, shade=1)
    c.flat([ell(39, 3.6, 1.8)], "#F0603A" if lit else "#8AD0C0")
    return c.outline().image()


def stamper(mode="idle", i=0):
    """Sellador: una prensa de oficina con las piernas de otra máquina."""
    c = Canvas(68, 66)
    squat = {"idle": 0, "crouch": 8, "up": -4, "fall": -2}[mode]
    y = 8 + max(0, squat)
    air = mode in ("up", "fall")
    for x in (20, 48):
        knee = (x + (-7 if x < 34 else 7), 42 + max(0, squat * .6))
        c.part([cap(x, 34 + squat * .5, *knee, 3, 2.6), cap(*knee, x, 56 if not air else 52, 2.6, 2.2)], IRON, shade=1)
        c.part([ell(*knee, 3.2)], BRASS, shade=0)
    c.part([box(12, y + 10, 56, y + 30)], "#8E3E44", shade=5)
    c.part([box(17, y + 14, 51, y + 22)], INK, shade=1)
    for x in (25, 41):
        c.flat([ell(x, y + 18, 3.6, 3)], "#F0D88A" if mode != "crouch" else "#F06A4A")
        c.dot(x + .6, y + 17, INK, 2, 3)
    c.part([ell(34, y + 3, 8, 7)], WOOD, shade=2)
    c.part([box(31, y + 6, 37, y + 12)], WOOD, shade=1)
    # La placa: es lo que golpea.
    py = {"idle": 48, "crouch": 50, "up": 46, "fall": 54}[mode]
    c.part([box(29, y + 28, 39, py)], IRON, shade=1)
    c.part([box(14, py - 2, 54, py + 6)], BRASS, shade=2)
    c.part([box(16, py + 5, 52, py + 9)], INK, shade=0)
    return c.outline().image()


def weevil(mode="dig", i=0):
    c = Canvas(46, 40)
    s = i % 2
    if mode == "dig":   # Solo el bulto.
        c.part([ell(23, 32, 14 + s, 6)], WHEAT, shade=2)
        c.flat([ell(16 + s, 29, 2, 1.4), ell(27, 28, 2, 1.4), ell(31 - s, 31, 1.6, 1.2)], "#FFF0B8")
        return c.outline().image()
    up = -6 if mode == "leap" else 0
    for k in range(3):
        for d in (-1, 1):
            c.part([cap(20 + k * 4, 24 + up * .3, 20 + k * 4 + d * (7 + s), 31 - (4 if mode == "leap" else 0), 1.3, .9)], INK, shade=0)
    c.part([ell(19, 20, 12, 9.4)], "#7A4632", shade=5)
    c.crease([cap(20, 11, 19, 29, .8), cap(12, 13, 11, 26, .5), cap(27, 13, 27, 26, .5)], "#7A4632")
    c.part([ell(32, 18, 6.4, 6)], "#5A3026", shade=2)
    # La trompa: donde otros tienen cara.
    c.part([cap(36, 17, 43, 24 + s, 2.4, 1.3)], "#3A2020", shade=0)
    c.part([cap(38, 20, 43, 14 + s, .8)], "#3A2020", shade=0)
    c.dot(32, 15, "#F0D060", 3, 3)
    return c.outline().image()


def folder(mode="fly", i=0):
    """Pajarita: el formulario 7-B, doblado cinco veces."""
    c = Canvas(52, 44)
    if mode == "dive":
        c.part([poly((4, 12), (26, 14), (48, 26), (24, 24))], PAPER, shade=2)
        c.part([poly((8, 4), (28, 16), (22, 22))], tint(PAPER, .25, (150, 130, 150)), shade=1)
        c.part([poly((26, 14), (50, 27), (30, 20))], CHALK, shade=0)
        c.flat([cap(12, 13, 24, 16, .5)], MARK)
        return c.outline().image()
    lift = (-13, -4, 9, -2)[i % 4]
    c.part([poly((24, 22), (6, 22 + lift * .8), (14, 28))], tint(PAPER, .3, (140, 120, 145)), shade=1)
    c.part([poly((10, 27), (30, 18), (36, 28), (24, 33))], PAPER, shade=2)
    c.part([poly((2, 20), (14, 27), (10, 29))], PAPER, shade=1)
    c.part([poly((32, 20), (42, 9), (40, 17), (35, 27))], PAPER, shade=1)
    c.part([poly((42, 9), (51, 13), (41, 14))], CHALK, shade=0)
    c.part([poly((20, 23), (22 + lift * .1, 21 + lift * 1.2), (36, 24))], CHALK, shade=1)
    c.flat([cap(17, 28, 27, 25, .5), cap(18, 30, 26, 28, .5)], "#8A7A8A")
    c.flat([ell(29, 28, 2.4)], WAX)
    c.dot(41, 11, INK, 2, 2)
    return c.outline().image()


# --------------------------------------------------------------- efectos

def effects():
    out = {}
    c = Canvas(28, 30)
    bone_mask(c, 12, 14, 1.15, 3)
    out["fx/mask/0"] = c.outline().image()
    out["fx/bead/0"] = art(14, 14, ([ell(7, 7, 5, 5.4)], "#C8443A", 2), ([ell(5.6, 5, 1.4)], "#FFD8C0", 0))
    out["fx/kernel/0"] = art(16, 12, ([ell(8, 6, 6, 3.8)], WHEAT, 1), ([cap(4, 6, 12, 6, .5)], "#8A6228", 0))
    out["fx/sheet/0"] = art(26, 22, ([poly((2, 4), (22, 2), (24, 17), (4, 20))], PAPER, 1), ([cap(6, 8, 18, 7, .5), cap(7, 11, 20, 10, .5), cap(7, 14, 15, 13.4, .5)], "#8A7A8A", 0), ([ell(18, 15, 2.2)], WAX, 0))
    out["fx/feather/0"] = art(24, 14, ([poly((2, 8), (8, 3), (18, 3), (22, 7), (14, 11), (7, 11))], "#4A5A78", 1), ([cap(1, 9, 20, 7, .5)], CHALK, 0))
    c = Canvas(30, 34)   # Cuatro rayas y la que cierra.
    for k in range(4):
        c.flat([cap(7 + k * 5, 5, 6.4 + k * 5, 27, 1.2)], CHALK)
    c.flat([cap(2, 23, 28, 9, 1.2)], CHALK)
    out["fx/tally/0"] = c.image()
    for i in range(4):
        c = Canvas(44, 104)
        tall = (40, 92, 98, 70)[i]
        wide = (10, 15, 12, 6)[i]
        c.flat([poly((22 - wide, 102), (22 - wide * .6, 102 - tall), (22 + wide * .5, 102 - tall * 1.02), (22 + wide, 102))], (CHALK, "#FFFFFF", CHALK, "#C8C0C8")[i])
        for k in range(7):
            a = 102 - tall * (k + 1) / 7
            c.flat([ell(22 + (1 if k % 2 else -1) * (wide + 2 + (k * 3 + i * 2) % 5), a, 3 - i * .4)], (CHALK, "#D8D0D4")[k % 2])
        if i < 2:
            c.flat([poly((22 - wide * .35, 102), (22, 104 - tall * .9), (22 + wide * .35, 102))], "#FFE8A0")
        out[f"fx/chalkburst/{i}"] = c.image()
    c = Canvas(56, 14)   # «Aprobado», en el suelo.
    c.flat([ell(28, 8, 25, 5)], WAX)
    c.flat([ell(28, 8, 22, 3.6)], "#5A1E22")
    c.flat([cap(14, 8, 24, 8, 1), cap(28, 8, 33, 8, 1), cap(37, 8, 42, 8, 1)], WAX)
    out["fx/approved/0"] = c.image()
    return out


def ledger_critters() -> dict:
    out = {f"marker/{m}/{i}": marker(m, i) for m, n in (("walk", 4), ("aim", 1), ("thrust", 1), ("bare", 2), ("flee", 4)) for i in range(n)}
    out |= {f"taker/{m}/{i}": taker(m, i) for m, n in (("run", 4), ("flee", 4), ("bare", 2)) for i in range(n)}
    out |= {f"abacus/{m}/{i}": abacus(m, i) for m, n in (("walk", 2), ("aim", 1)) for i in range(n)}
    out |= {f"stamper/{m}/{i}": stamper(m, i) for m, n in (("idle", 1), ("crouch", 1), ("up", 1), ("fall", 1)) for i in range(n)}
    out |= {f"weevil/{m}/{i}": weevil(m, i) for m, n in (("dig", 2), ("leap", 2), ("crawl", 2)) for i in range(n)}
    out |= {f"folder/{m}/{i}": folder(m, i) for m, n in (("fly", 4), ("dive", 1)) for i in range(n)}
    return out | effects()


if __name__ == "__main__":
    show(ledger_critters(), "/tmp/c10/critters.png", (900, 760))
