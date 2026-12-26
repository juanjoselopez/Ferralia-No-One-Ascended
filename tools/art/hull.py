"""Capítulo 9: marinos, máquinas de carga y efectos del Astillero Coraza."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly
from quarry import art, box
from voltage import tint

RUST, HULL, DARK, BRASS, INK = "#B0583A", "#5E7488", "#2E3646", "#E0AE48", "#1C1626"
NAVY, CLOTH, SHELL, FOAM = "#2E3E66", "#F0EAD8", "#C8B8A0", "#D8F0F0"
HOT, SPARK = "#FF9A3C", "#FFF0B0"


# ------------------------------------------------------------- criaturas

def barnacle(mode="shut", i=0):
    """Percebe: una boca de piedra pegada al casco. Cerrado aguanta a una persona de pie."""
    c = Canvas(50, 44)
    s = i % 2
    gap = {"shut": 0, "warn": 3 + s, "open": 9 + s}[mode]
    for x, h, r in ((9, 14, 6), (41, 12, 6)):
        c.part([poly((x - r, 44), (x - r * .5, 44 - h), (x + r * .5, 44 - h), (x + r, 44))], "#A8988A", shade=2)
        c.flat([ell(x, 44 - h + 1, r * .42, 1.6)], "#4A3A48")
    if gap:
        c.flat([ell(25, 20, 12, 7 + gap * .4)], "#5A2A44")
        for k in range(5):
            a = pi * (1.18 + k * .16)
            c.part([cap(25, 20, 25 + cos(a) * (13 + gap), 20 + sin(a) * (10 + gap), 1.8, .8)], "#E88AA0", shade=0)
        c.dot(22, 15 - s, "#FFFFFF", 5, 5)
        c.dot(24, 16 - s, INK, 2, 3)
    for d in (-1, 1):   # Las dos placas que se abren.
        c.part([poly((25 + d * 19, 44), (25 + d * (17 + gap * .5), 22), (25 + d * (7 + gap), 8 + gap * .4), (25 + d * (gap * .9), 12 + gap * .6), (25 + d * 2, 44))], SHELL, shade=4)
        c.crease([cap(25 + d * 12, 42, 25 + d * (9 + gap), 14, .6), cap(25 + d * 16, 40, 25 + d * (13 + gap * .7), 20, .5)], SHELL)
    return c.outline().image()


def riveter(mode="run", i=0):
    """Remachador: casco de buzo, delantal de cuero y una pistola que pesa más que su dueño."""
    c = Canvas(66, 62)
    step = (5, 0, -5, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2] if mode == "run" else 0
    for x, d in ((22, -step), (33, step)):
        c.part([cap(x, 46 + bob, x + d * .7, 55, 3.6, 3), cap(x + d * .7, 58, x + d * .7 + 6, 58.6, 2.6)], DARK, shade=1)
    c.part([poly((16, 28 + bob), (38, 27 + bob), (41, 49 + bob), (13, 50 + bob))], "#8A5A3A", shade=4)
    c.part([poly((25, 32 + bob), (38, 32 + bob), (40, 52 + bob), (23, 52 + bob))], "#5A3A2E", shade=2)
    c.part([ell(28, 17 + bob, 12, 11.4)], RUST, shade=5)
    c.part([ell(33, 17 + bob, 6.4)], BRASS, shade=1)
    c.flat([ell(33.4, 17 + bob, 4.4)], "#2A3A4A")
    c.dot(31, 14 + bob, "#8AD0E0", 3, 2)
    c.rivets([(18, 13 + bob), (22, 8 + bob), (29, 6 + bob), (19, 22 + bob)], RUST)
    lift = {"run": 3, "aim": -2, "shoot": -2}[mode]
    kick = -4 if mode == "shoot" else 0
    y = 38 + lift + bob
    c.part([cap(30, 33 + bob, 38 + kick, y, 3.6, 3.2)], "#8A5A3A", shade=1)
    c.part([box(30 + kick, y - 5, 54 + kick, y + 4)], HULL, shade=2)
    c.part([box(52 + kick, y - 3, 63 + kick, y + 2)], DARK, shade=1)
    c.part([ell(38 + kick, y + 8, 5.4)], BRASS, shade=2)
    if mode == "aim":
        c.dot(61, y - 1, HOT, 3, 2)
    if mode == "shoot":
        c.flat([poly((60, y - 5), (66, y), (60, y + 4), (58, y))], SPARK)
    return c.outline().image()


def marine(mode="run", i=0):
    """Marino de Escuadra: gorra hasta los ojos. Mira la espalda de quien va adelante."""
    c = Canvas(54, 60)
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    for x, d in ((21, -step), (30, step)):
        c.part([cap(x, 42 + bob, x + d * .7, 53, 3.2, 2.6), cap(x + d * .7, 56, x + d * .7 + 5, 56.6, 2.4)], "#22304E", shade=1)
    c.part([poly((17, 26 + bob), (34, 26 + bob), (37, 45 + bob), (14, 45 + bob))], CLOTH, shade=3)
    c.part([poly((17, 26 + bob), (34, 26 + bob), (31, 34 + bob), (26, 37 + bob), (20, 34 + bob))], NAVY, shade=1)
    c.part([ell(26, 19 + bob, 8, 7.4)], "#A88A74", shade=2)
    c.part([cap(17, 15 + bob, 36, 15 + bob, 2.4)], NAVY, shade=0)
    c.part([ell(26, 11 + bob, 11, 5)], CLOTH, shade=2)
    c.flat([cap(24, 23 + bob, 31, 23 + bob, .7)], INK)
    if mode == "lost":   # Sin nadie a quien seguir: se saca la gorra y mira para los dos lados.
        c.part([cap(32, 30 + bob, 40, 22 + bob, 2.8, 2.4), cap(40, 22 + bob, 34, 12 + bob, 2.4)], CLOTH, shade=1)
        c.dot(44, 6 + i % 2, "#F0C848", 2, 6)
        c.dot(44, 14 + i % 2, "#F0C848", 2, 2)
    else:
        reach = 14 if mode == "stab" else 0
        c.part([cap(31, 31 + bob, 36 + reach * .5, 36 + bob, 2.8, 2.4)], CLOTH, shade=1)
        c.part([cap(20 + reach, 38 + bob, 40 + reach, 34 + bob, 1.4)], "#7A5A3A", shade=0)
        c.part([poly((38 + reach, 32 + bob), (min(53, 50 + reach), 32 + bob), (38 + reach, 36 + bob))], "#C8D4DE", shade=0)
    return c.outline().image()


def captain(mode="run", i=0):
    """Capitán de Escuadra: el único escudo de la fila, y el único que sabe a dónde van."""
    c = Canvas(66, 72)
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    for x, d in ((24, -step), (34, step)):
        c.part([cap(x, 52 + bob, x + d * .7, 64, 3.6, 2.8), cap(x + d * .7, 67.6, x + d * .7 + 6, 68.2, 2.6)], "#22304E", shade=1)
    c.part([poly((18, 32 + bob), (40, 32 + bob), (43, 56 + bob), (14, 57 + bob))], NAVY, shade=4)
    c.flat([cap(29, 34 + bob, 29, 54 + bob, .8)], BRASS)
    c.part([ell(18, 33 + bob, 5, 3.4), ell(40, 33 + bob, 5, 3.4)], BRASS, shade=1)
    c.part([ell(30, 24 + bob, 8.6, 8)], "#8A6A5A", shade=2)
    c.part([cap(34, 27 + bob, 41, 28 + bob, 3.4, 2.6)], "#8A6A5A", shade=1)
    c.part([poly((14, 18 + bob), (24, 6 + bob), (38, 6 + bob), (46, 18 + bob), (30, 21 + bob))], NAVY, shade=3)
    c.flat([cap(16, 18 + bob, 44, 18 + bob, 1)], BRASS)
    c.part([cap(28, 7 + bob, 18, 1 + bob, 2.6, 1.2)], "#C8443A", shade=0)
    c.dot(35, 22 + bob, INK, 3, 3)
    if mode == "order":
        c.part([cap(22, 38 + bob, 14, 22 + bob, 3.2, 2.6)], NAVY, shade=1)
        c.part([ell(13, 19 + bob, 3)], CLOTH, shade=0)
    x = 48 if mode == "bash" else 42
    c.part([ell(x, 44 + bob, 10, 17)], HULL, shade=4)
    c.part([ell(x, 44 + bob, 4.4, 5.4)], BRASS, shade=1)
    c.rivets([(x - 1, 31 + bob), (x - 1, 56 + bob)], HULL)
    return c.outline().image()


def plated(n=3, mode="run", i=0):
    """Coracero: cada chapa que pierde lo deja más liviano. Debajo de todas hay alguien muy flaco y muy enojado."""
    c = Canvas(84, 76)
    step = (6, 0, -6, 0)[i % 4] if mode == "run" else 0
    bob = (0, 1)[i % 2]
    up = -12 if mode == "raise" else 0
    for x, d in ((32, -step), (44, step)):
        c.part([cap(x, 54 + bob, x + d * .6, 67, 3.4, 2.8), cap(x + d * .6, 71, x + d * .6 + 7, 71.6, 2.8)], DARK, shade=1)
    c.part([box(29, 30 + bob, 46, 58 + bob)], "#7A5A4A", shade=2)
    if n >= 1:
        c.part([poly((24, 48 + bob), (52, 48 + bob), (55, 64 + bob), (21, 64 + bob))], HULL, shade=3)
        c.rivets([(27, 52 + bob), (38, 52 + bob), (48, 52 + bob)], HULL)
    if n >= 2:
        c.part([poly((21, 28 + bob), (54, 28 + bob), (56, 50 + bob), (19, 50 + bob))], HULL, shade=5)
        c.crease([cap(38, 30 + bob, 38, 48 + bob, .7)], HULL)
        c.rivets([(25, 32 + bob), (49, 32 + bob), (24, 45 + bob), (50, 45 + bob)], HULL)
    if n >= 3:
        for x in (17, 58):
            c.part([ell(x, 32 + bob, 10, 9)], RUST, shade=4)
            c.rivets([(x - 3, 27 + bob), (x + 3, 27 + bob)], RUST)
    c.part([ell(39, 20 + bob, 9 if n else 7, 9 if n else 7.4)], HULL if n else "#A87A5A", shade=3)
    if n:
        c.flat([box(37, 17 + bob, 49, 21 + bob)], INK)
        c.dot(42, 18 + bob, "#F07A4A" if n < 3 else "#F0C848", 4, 2)
        c.part([poly((36, 12 + bob), (39, 4 + bob), (43, 12 + bob))], RUST, shade=1)
    else:
        c.dot(41, 17 + bob, "#FFFFFF", 5, 4)
        c.dot(43, 18 + bob, INK, 2, 2)
        c.flat([cap(39, 14 + bob, 46, 16 + bob, .8), cap(40, 25 + bob, 46, 24 + bob, .8)], INK)
    hand = {"run": (62, 46), "raise": (58, 18), "slam": (68, 62)}[mode]
    c.part([cap(48, 34 + bob, *hand, 4 if n else 2.8, 3.4 if n else 2.4)], HULL if n >= 2 else "#7A5A4A", shade=2)
    c.part([cap(hand[0] - 4, hand[1] + 4, hand[0] + (4 if mode != "slam" else 8), hand[1] - 16 + (20 if mode == "slam" else 0), 1.8)], "#6A4A34", shade=0)
    hx, hy = hand[0] + (5 if mode != "slam" else 9), hand[1] - 18 + (20 if mode == "slam" else 0)
    c.part([box(hx - 7, hy - 6 + max(0, up), hx + 7, hy + 6 + max(0, up))], DARK, shade=3)
    return c.outline().image()


def claw(mode="open", i=0):
    """Garfio de carga: una grúa chica con buena vista. Levanta lo que encuentra y lo deja en otra parte."""
    c = Canvas(56, 60)
    s = (0, 1, 0, -1)[i % 4]
    c.part([cap(28, 0, 28, 14, 2)], DARK, shade=0)
    c.part([ell(28, 20, 13, 9)], BRASS, shade=4)
    c.part([ell(28, 21, 6)], INK, shade=0)
    c.flat([ell(28, 21, 3.6)], {"open": "#F0C848", "warn": "#F0603A", "hold": "#8AE0A0"}[mode])
    c.dot(26, 18, "#FFFFFF", 2, 2)
    wide = {"open": 20 + s, "warn": 24, "hold": 13}[mode]
    for d in (-1, 1):
        c.part([cap(28 + d * 8, 26, 28 + d * wide, 38, 3.4, 3), cap(28 + d * wide, 38, 28 + d * wide * .5, 53, 3, 1.4)], HULL, shade=2)
        c.part([ell(28 + d * wide, 38, 3.6)], RUST, shade=1)
    c.part([cap(28, 28, 28, 34, 2.6)], DARK, shade=0)
    return c.outline().image()


def hulkgun(i=0):
    """La base de una torreta del Casco Vacío: el cañón va aparte, porque gira. 0 sana, 1 herida, 2 rota."""
    c = Canvas(72, 54)
    shell = ("#8EA6AA", "#7E8E92", "#565E68")[i]
    c.part([box(12, 40, 60, 54)], "#4A5664", shade=2)
    c.part([ell(36, 32, 24, 19)], shell, shade=6)
    c.part([ell(36, 30, 9)], DARK, shade=1)
    c.flat([ell(36, 30, 5.6)], ("#FFD86A", "#F07A4A", "#2A2A36")[i])
    if i < 2:
        c.dot(34, 27, "#FFFFFF", 3, 3)
    if i:
        c.crease([cap(20, 22, 27, 32, .8), cap(27, 32, 23, 40, .8), cap(50, 18, 46, 27, .8)], shell)
    c.rivets([(17, 34), (22, 24), (48, 22), (53, 33)], shell)
    return c.outline().image()


def hulkbarrel():
    c = Canvas(64, 22)
    c.part([box(0, 4, 50, 18)], "#6A7C84", shade=3)
    c.part([box(46, 1, 62, 21)], "#8EA6AA", shade=2)
    c.flat([box(59, 5, 62, 17)], INK)
    return c.outline().image()


def hulk(mode="shut", i=0):
    """El ojo del Casco Vacío: el puente de mando, con la guardia que nadie relevó."""
    c = Canvas(120, 116)
    s = i % 2
    c.part([poly((10, 116), (16, 34), (34, 14), (86, 14), (104, 34), (110, 116))], "#8EA6AA", shade=6)
    c.crease([cap(18, 78, 102, 78, .8), cap(16, 98, 104, 98, .8)], "#8EA6AA")
    c.part([box(24, 34, 96, 66)], DARK, shade=2)
    if mode == "shut":
        for k in range(4):
            c.part([box(26, 36 + k * 7.4, 94, 42 + k * 7.4)], "#6A7C84", shade=1)
        c.flat([box(42, 49, 78, 51)], "#F0603A")
    else:
        c.part([ell(60, 50, 21, 14)], "#F4E8C0" if mode != "dead" else "#4A5260", shade=3)
        c.part([ell(60 + (4 if s else -4), 50, 9.4, 11)], "#E08A3A" if mode != "dead" else "#38404C", shade=1)
        c.flat([ell(60 + (4 if s else -4), 50, 4, 7)], INK)
        if mode != "dead":
            c.dot(54, 42, "#FFFFFF", 5, 4)
    c.part([cap(60, 14, 60, 2, 2)], "#4A5664", shade=0)
    c.part([box(48, 4, 72, 8)], BRASS, shade=0)
    c.rivets([(22, 26 + 0), (40, 19), (78, 19), (97, 28), (22, 88), (96, 88), (60, 106)], "#8EA6AA")
    c.part([box(46, 84, 74, 92)], CLOTH, shade=0)
    c.flat([box(49, 87, 60, 88.4), box(63, 87, 71, 88.4)], "#6A788A")
    return c.outline().image()


# --------------------------------------------------------------- efectos

def effects():
    out = {}
    out["fx/rivet/0"] = art(16, 10, ([box(1, 3, 10, 7)], HOT, 1), ([ell(11, 5, 4, 4.4)], SPARK, 0))
    out["fx/pin/0"] = art(12, 12, ([ell(6, 6, 4.6)], HULL, 1), ([ell(5, 5, 1.4)], CLOTH, 0))
    c = Canvas(34, 16)   # Bala de cañón de marina.
    c.part([box(3, 3, 20, 13)], BRASS, shade=2)
    c.part([ell(21, 8, 10, 5)], RUST, shade=2)
    out["fx/shell/0"] = c.outline().image()
    for i in range(3):
        c = Canvas(96, 26)   # Chapa que cae.
        c.part([poly((2, 6 + i), (92, 2), (94, 18), (60, 24), (40, 19), (4, 23))], (HULL, RUST, "#6A5A56")[i], shade=4)
        c.rivets([(10, 10), (30, 9), (52, 8), (74, 7), (88, 6)], (HULL, RUST, "#6A5A56")[i])
        out[f"fx/slab/{i}"] = c.outline().image()
        b = Canvas(30, 34)   # Barril que rueda.
        a = i * pi / 3
        b.part([ell(15, 17, 13, 13)], "#8A5A3A", shade=4)
        b.crease([cap(15 + cos(a + k * pi / 3) * 11, 17 + sin(a + k * pi / 3) * 11, 15 - cos(a + k * pi / 3) * 11, 17 - sin(a + k * pi / 3) * 11, .8) for k in range(3)], "#8A5A3A")
        b.part([ell(15, 17, 4)], HULL, shade=0)
        out[f"fx/barrel/{i}"] = b.outline().image()
        w = Canvas(72, 34)   # Estela de la Carrera límite.
        for k in range(6):
            x, y = 4 + k * 4, 5 + k * 5
            w.flat([cap(x + (i * 7 + k * 5) % 16, y, 44 + (k * 11 + i * 5) % 22, y, 1.4 - k % 2 * .6)], ("#FFE48A", "#FFFFFF", "#FFB04A")[(k + i) % 3])
        out[f"fx/rush/{i}"] = w.image()
        h = Canvas(40, 58)   # El aire que se junta adelante.
        for k, (r, tone) in enumerate(((26, "#FFB04A"), (22, "#FFE48A"), (17, "#FFFFFF"))):
            for a in range(-6, 7):
                t = a / 6 * 1.05 + (i - 1) * .06
                h.flat([cap(8 + cos(t) * r, 29 + sin(t) * r, 8 + cos(t + .1) * r, 29 + sin(t + .1) * r, 1.7 - k * .4)], tone)
        out[f"fx/bow/{i}"] = h.image()
        m = Canvas(46, 34)   # Fogonazo de torreta.
        m.flat([poly((0, 17), (16, 5 - i), (22, 12), (44 - i * 6, 16), (22, 21), (16, 30 + i))], HOT)
        m.flat([poly((0, 17), (13, 10), (30 - i * 5, 17), (13, 24))], SPARK)
        out[f"fx/muzzle/{i}"] = m.image()
        q = Canvas(48, 60)   # Lo que el Riel levanta al pasar.
        for k in range(5):
            q.flat([cap(4 + k * 10, 58, 6 + k * 9 + (i - 1) * 3, 58 - (18 + (k * 7 + i * 9) % 30), 2.6, .8)], ("#C8A878", "#F0D8A8", "#8A6A54")[(k + i) % 3])
        out[f"fx/tremor/{i}"] = q.image()
    c = Canvas(40, 20)   # Bala de grano, la de Espiga.
    c.part([ell(13, 10, 9)], "#D8B05A", shade=3)
    c.flat([cap(9, 7, 16, 13, .8), cap(16, 7, 9, 13, .8)], "#8A6A2A")
    out["fx/grain/0"] = c.outline().image()
    b = Canvas(26, 26)   # Burbuja de presión, la de Salvia.
    b.part([ell(13, 13, 11)], "#7AC8E0", shade=3)
    b.flat([ell(9, 9, 3, 2.4)], "#FFFFFF")
    out["fx/bubble/0"] = b.outline().image()
    n = Canvas(72, 26)   # Nota en una botella, letras de la señal submarina.
    n.flat([ell(36, 13, 30 , 9)], "#2A6A7A")
    n.flat([ell(36, 13, 20, 6)], "#3A8A9A")
    out["fx/ripple/0"] = n.image()
    return out


def hull_critters() -> dict:
    out = {f"barnacle/{m}/{i}": barnacle(m, i) for m, n in (("shut", 1), ("warn", 2), ("open", 2)) for i in range(n)}
    out |= {f"riveter/{m}/{i}": riveter(m, i) for m, n in (("run", 4), ("aim", 1), ("shoot", 1)) for i in range(n)}
    out |= {f"marine/{m}/{i}": marine(m, i) for m, n in (("run", 4), ("stab", 1), ("lost", 2), ("idle", 2)) for i in range(n)}
    out |= {f"captain/{m}/{i}": captain(m, i) for m, n in (("run", 4), ("order", 2), ("bash", 1)) for i in range(n)}
    out |= {f"plated/{m}{k}/{i}": plated(k, m, i) for k in range(4) for m, n in (("run", 4), ("raise", 1), ("slam", 1)) for i in range(n)}
    out |= {f"claw/{m}/{i}": claw(m, i) for m, n in (("open", 4), ("warn", 1), ("hold", 1)) for i in range(n)}
    out |= {f"hulk/{m}/{i}": hulk(m, i) for m, n in (("shut", 1), ("open", 2), ("dead", 1)) for i in range(n)}
    out |= {f"prop/hulkgun/{i}": hulkgun(i) for i in range(3)} | {"prop/hulkbarrel": hulkbarrel()}
    return out | effects()


def show(frames: dict, path: str, size=(1500, 1150), back="#6A7A8A"):
    """Lámina para revisar a ojo."""
    from PIL import Image
    sheet, x, y, row = Image.new("RGB", size, back), 6, 6, 0
    for im in frames.values():
        if x + im.width > size[0] - 6:
            x, y, row = 6, y + row + 6, 0
        sheet.paste(im, (x, y), im)
        x, row = x + im.width + 6, max(row, im.height)
    sheet.crop((0, 0, size[0], min(size[1], y + row + 6))).save(path)


if __name__ == "__main__":
    show(hull_critters(), "/tmp/hull.png", (1100, 900))
