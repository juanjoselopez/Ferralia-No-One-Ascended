"""Capítulo 8: objetos de la Central Jaula de Tormentas y lo que se recoge."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly
from quarry import art, box
from voltage import ARC, BRASS, COPPER, DARK, GLOW, GOLD, INK, IRON, MINUS, PALE, PLUS, TEAL, WINE, tint, voltage_critters, zig

CREAM, WOOD, SHELL, CLOTH = "#F0E8D4", "#8A6A4A", "#C2CCD0", "#4A5E8A"
SIGN = {"plus": PLUS, "minus": MINUS, "none": "#8A94A4"}


# ----------------------------------------------------- el Tendido

def pylon():
    """Torre de alta tensión: celosía, dos brazos y seis aisladores."""
    c = Canvas(120, 230)
    for d in (-1, 1):
        c.part([cap(60 + d * 34, 230, 60 + d * 10, 60, 2.4, 1.8), cap(60 + d * 10, 60, 60, 4, 1.8, 1.4)], IRON, shade=1)
    for k in range(7):
        y, w, w2 = 222 - k * 24, 33 - k * 3.4, 33 - (k + 1) * 3.4
        c.part([cap(60 - w, y, 60 + w2, y - 24, 1), cap(60 + w, y, 60 - w2, y - 24, 1)], "#56607A", shade=0)
    for y, w in ((58, 50), (30, 38)):
        c.part([cap(60 - w, y, 60 + w, y, 1.8), cap(60 - w, y, 60, y - 16, 1), cap(60 + w, y, 60, y - 16, 1)], IRON, shade=0)
        for x in (60 - w + 4, 60 + w - 4):
            for k in range(3):
                c.part([ell(x, y + 5 + k * 4, 3.6, 1.7)], PALE, shade=0)
    return c.outline().image()


def cablepost():
    return art(30, 64, ([cap(15, 64, 15, 10, 2.6)], IRON, 2), ([cap(5, 10, 25, 10, 2)], IRON, 1), ([ell(6, 6, 3.4, 2)], PALE, 0), ([ell(24, 6, 3.4, 2)], PALE, 0), ([box(10, 34, 20, 44)], GOLD, 1), ([poly((14, 35), (18, 35), (15.6, 39), (18, 39), (13, 43.6), (14.4, 40), (12, 40))], INK, 0))


def rod(up):
    """Pararrayos de contrapeso: un golpe lo sube, otro lo baja."""
    c = Canvas(34, 108)
    top = 8 if up else 58
    c.part([cap(17, 104, 17, top + 6, 2)], COPPER, shade=1)
    c.part([ell(17, top + 2, 4.4)], BRASS, shade=1)
    c.flat([cap(17, top - 6, 17, top, .9)], BRASS)
    c.part([box(8, 78, 26, 108)], IRON, shade=3)
    c.part([ell(17, 90, 6)], GOLD if up else "#5A6478", shade=1)
    c.part([cap(26, 88, 32, 78 if up else 98, 1.6)], BRASS, shade=0)
    return c.outline().image()


def socket(on):
    c = Canvas(34, 40)
    c.part([box(3, 6, 31, 40)], IRON, shade=3)
    c.part([ell(17, 21, 11)], DARK, shade=1)
    c.flat([ell(13, 19, 2.4), ell(21, 19, 2.4)], GLOW if on else "#12101C")
    c.flat([box(15, 25, 19, 28)], GLOW if on else "#12101C")
    if on:
        c.flat(zig(4, 4, 30, 4, 5, 3), ARC)
    return c.outline().image()


def cabin():
    """Cabina de mantenimiento: cuelga de dos ruedas y chilla en cada torre."""
    c = Canvas(92, 88)
    c.part([cap(46, 26, 46, 6, 2)], IRON, shade=0)
    for x in (36, 56):
        c.part([ell(x, 5, 4.6)], BRASS, shade=1)
    c.part([poly((12, 30), (20, 22), (72, 22), (80, 30))], "#A84A3C", shade=1)
    c.part([box(12, 30, 80, 84)], "#C85E48", shade=4)
    c.part([box(20, 36, 44, 58), box(50, 36, 72, 58)], "#2E3A52", shade=1)
    c.flat([poly((22, 56), (30, 38), (34, 38), (26, 56)), poly((52, 56), (60, 38), (63, 38), (55, 56))], "#7A9ABE")
    c.part([box(12, 64, 80, 69)], "#E8C458", shade=0)
    c.rivets([(16, 78), (28, 78), (40, 78), (52, 78), (64, 78), (75, 78)], "#C85E48")
    return c.outline().image()


def mailbags():
    c = Canvas(70, 38)
    for x, y, r in ((18, 24, 14), (48, 22, 15), (33, 28, 11)):
        c.part([ell(x, y, r, r * .86), cap(x, y - r * .8, x + 2, y - r - 2, 3, 2)], "#C8A878", shade=3)
        c.flat([cap(x - 5, y - r * .7, x + 7, y - r * .74, .9)], "#8A4A38")
    c.part([poly((4, 32), (18, 29), (20, 36), (6, 38)), poly((52, 32), (64, 34), (62, 38), (50, 37))], CREAM, shade=0)
    return c.outline().image()


# ------------------------------------------------------- Mediodía

def noonlamp(on):
    c = Canvas(46, 104)
    c.part([cap(23, 104, 23, 22, 2.2), box(15, 98, 31, 104)], "#D8D4C8", shade=1)
    c.part([cap(8, 22, 38, 22, 2)], "#D8D4C8", shade=0)
    for x in (8, 38):
        c.part([ell(x, 13, 7.6)], "#FFF6D0" if on else "#5A6478", shade=1)
        if on:
            c.flat([ell(x, 13, 5)], "#FFFFFF")
    return c.outline().image()


def noonhouse(kind):
    """Casa de Mediodía: cal blanca y todas las persianas que alguna vez existieron, rotas de tanto cerrarlas."""
    w = 128 if kind else 108
    c = Canvas(w, 112)
    c.part([box(8, 34, w - 8, 112)], "#F2EADA", shade=5)
    c.part([poly((2, 36), (14, 14), (w - 14, 14), (w - 2, 36))], ("#D88A5A", "#5AA0A8")[kind], shade=4)
    for k in range(int((w - 24) // 12)):
        c.crease([cap(16 + k * 12, 16, 12 + k * 12, 34, .5)], ("#D88A5A", "#5AA0A8")[kind])
    c.part([box(w / 2 - 11, 70, w / 2 + 11, 112)], ("#7A5A8A", "#C85E48")[kind], shade=2)
    c.dot(w / 2 + 6, 90, GOLD, 3, 3)
    for x in (18, w - 40):
        c.part([box(x, 50, x + 22, 74)], "#3A4058", shade=0)
        for k in range(4 if x == 18 else 2):
            c.flat([poly((x + 1, 52 + k * 5.4), (x + 21, 52 + k * 5.4 + (1.6 if k % 2 else 0)), (x + 21, 55 + k * 5.4 + (1.6 if k % 2 else 0)), (x + 1, 55 + k * 5.4))], "#C8B890")
        c.part([box(x - 2, 74, x + 24, 78)], "#D8CCB0", shade=0)
    if kind:   # Colchón apoyado en la puerta: por si hoy sí.
        c.part([box(w - 34, 82, w - 12, 112)], "#C8D4E8", shade=2)
        c.flat([box(w - 32, 87 + k * 7, w - 14, 88 + k * 7) for k in range(4)], "#7A8AB8")
    return c.outline().image()


def noonclock(night):
    """El reloj de la plaza. Marca las doce desde hace once años."""
    c = Canvas(72, 150)
    c.part([box(26, 60, 46, 150)], "#E8DCC4", shade=3)
    c.part([box(16, 142, 56, 150)], "#C8B890", shade=1)
    c.part([ell(36, 34, 30)], "#C89A3A", shade=3)
    c.part([ell(36, 34, 25)], CREAM, shade=2)
    for k in range(12):
        a = k * pi / 6
        c.dot(35 + cos(a) * 21, 33 + sin(a) * 21, INK, 2, 2)
    hands = ((36, 20), (36, 13)) if not night else ((26, 41), (36, 13))
    for (x, y), r in zip(hands, (1.8, 1.1)):
        c.flat([cap(36, 34, x, y, r)], "#3A2A4A")
    c.flat([ell(36, 34, 2.6)], "#C8503E")
    return c.outline().image()


def sleeper(kind):
    """Alguien dormido donde lo agarró la noche."""
    c = Canvas(56, 26)
    color = (CLOTH, "#A8503E", "#5E8A5A")[kind]
    c.part([poly((4, 22), (8, 12), (24, 8), (40, 11), (52, 22), (50, 25), (6, 25))], color, shade=4)
    c.flat([cap(12, 15, 44, 15, .8), cap(10, 20, 48, 20, .8)], tint(color, .35))
    c.part([ell(12, 15, 7, 6)], ("#98949E", "#D8A070", "#6AA85A")[kind], shade=2)
    c.flat([cap(9, 15, 13, 15, .7)], INK)
    return c.outline().image()


def lineboard(state):
    """Tablero de la línea dos: una sola luz, y todo el mundo la mira de reojo."""
    lamp = ("#4A5260", "#7AE08A", "#F07A5A")[state]
    c = Canvas(46, 58)
    c.part([box(4, 4, 42, 54)], SHELL, shade=3)
    c.part([box(9, 9, 37, 22)], INK, shade=0)
    c.flat([box(12, 12, 16, 19), box(21, 12, 34, 13.6), box(21, 17, 34, 18.6)], "#8AF0DC")
    c.flat([cap(16, 12, 16, 19, .9)], "#8AF0DC")
    c.part([ell(23, 36, 9)], IRON, shade=1)
    c.part([ell(23, 36, 6.4)], lamp, shade=1)
    if state:
        c.dot(20, 32, "#FFFFFF", 3, 3)
    c.part([cap(23, 54, 23, 57, 2)], COPPER, shade=0)
    return c.outline().image()


def handboiler(i, cold=False):
    """La caldera del hospital: se alimenta a mano, cada diez minutos, desde hace años."""
    c = Canvas(120, 104)
    c.part([box(12, 30, 92, 96), ell(52, 30, 40, 18)], "#7A4A44", shade=6)
    c.rivets([(18 + k * 11, 38) for k in range(7)] + [(18 + k * 11, 90) for k in range(7)], "#7A4A44")
    c.part([ell(44, 66, 19)], IRON, shade=2)
    c.part([ell(44, 66, 14)], "#2A1A20" if cold else "#F08A3A", shade=1)
    if not cold:
        c.flat([poly((34, 76), (38, 58 + i * 3), (43, 68), (47, 54 - i * 3), (52, 68), (55, 60 + i * 2), (55, 76))], "#FFE07A")
    c.part([ell(78, 46, 8)], CREAM, shade=1)
    c.flat([cap(78, 46, 82 if not cold else 73, 42, .8)], "#C83A3A")
    c.part([cap(92, 44, 108, 44, 4), cap(108, 44, 108, 0, 4)], COPPER, shade=1)
    c.part([box(4, 94, 100, 104)], DARK, shade=1)
    return c.outline().image()


def cot():
    """El catre de Nela: hecho, siempre."""
    c = Canvas(74, 34)
    c.part([cap(6, 32, 6, 8, 1.6), cap(68, 32, 68, 14, 1.6), box(4, 20, 70, 25)], IRON, shade=0)
    c.part([box(6, 13, 68, 21)], "#D8D0BC", shade=2)
    c.part([box(26, 11, 68, 22)], "#8A5A4A", shade=2)
    c.part([ell(14, 12, 8, 4)], CREAM, shade=1)
    return c.outline().image()


def turnboard(full):
    """La lista de turnos: antes un solo nombre, veinticuatro veces."""
    c = Canvas(82, 70)
    c.part([cap(12, 70, 14, 60, 2), cap(70, 70, 68, 60, 2)], WOOD, shade=0)
    c.part([box(4, 3, 78, 60)], WOOD, shade=2)
    c.part([box(8, 7, 74, 56)], "#2E4A44", shade=0)
    for k in range(6):
        y = 13 + k * 7
        c.flat([box(12, y, 22, y + 1.6)], "#E8E0C8")
        color = ("#F0A8A0", "#8AD8E8", "#F0D878", "#A8E0A0", "#D8B0F0", "#F0C090")[k] if full else "#E8E0C8"
        c.flat([box(28, y, (62, 54, 66, 50, 58, 64)[k] if full else 48, y + 1.6)], color)
    return c.outline().image()


# ---------------------------------------------------- la Subestación

def districts(lit):
    """Tablero de los cuarenta distritos. Queda una luz."""
    c = Canvas(210, 118)
    c.part([box(4, 4, 206, 114)], SHELL, shade=4)
    c.part([box(12, 12, 198, 96)], "#2A3442", shade=1)
    for k in range(40):
        x, y = 24 + k % 10 * 18, 24 + k // 10 * 20
        on = lit == 2 or (lit == 1 and k == 39)
        c.part([ell(x, y, 4.6)], "#4A5668", shade=0)
        c.flat([ell(x, y, 3)], "#FFE48A" if on else "#38424F")
        c.flat([box(x - 4, y + 7, x + 4, y + 8.4)], "#6A788A")
    c.flat([box(60, 102, 150, 105)], "#7A8896")
    return c.outline().image()


def breaker(on):
    """Llave de reparto: abajo no pasa nada, arriba pasa corriente."""
    c = Canvas(34, 52)
    c.part([box(4, 6, 30, 48)], SHELL, shade=3)
    c.part([box(12, 13, 22, 41)], INK, shade=0)
    y = 17 if on else 37
    c.part([cap(17, 27, 17, y, 2.6)], "#C8504A" if on else IRON, shade=1)
    c.part([ell(17, y, 5)], GOLD if on else PALE, shade=1)
    c.dot(6, 9, "#8AF08A" if on else "#4A5260", 3, 3)
    return c.outline().image()


def step(on):
    """Peldaño de luz: tres baldosas que solo están cuando hay corriente."""
    c = Canvas(48, 12)
    if on:
        c.flat([box(0, 0, 48, 9)], "#5AB8E8")
        c.flat([box(1, 1, 47, 5)], "#C8F4FF")
        c.flat([box(4 + k * 11, 6, 11 + k * 11, 8) for k in range(4)], "#FFFFFF")
    else:
        c.flat([box(0, 0, 3, 9), box(45, 0, 48, 9)] + [box(8 + k * 9, 3, 12 + k * 9, 4.4) for k in range(4)], "#4A6A88")
    return c.image()


def darkstep(on):
    """Peldaño de sombra: al revés, solo sostiene a oscuras."""
    c = Canvas(48, 12)
    if on:
        c.flat([box(0, 0, 48, 9)], "#4A3A72")
        c.flat([box(1, 1, 47, 4)], "#A88AE0")
        c.flat([box(6 + k * 12, 6, 9 + k * 12, 8) for k in range(4)], "#E8D8FF")
    else:
        c.flat([box(0, 0, 3, 9), box(45, 0, 48, 9)] + [box(8 + k * 9, 3, 12 + k * 9, 4.4) for k in range(4)], "#5A4A7A")
    return c.image()


# -------------------------------------------------------- Bobinas

def coil(on):
    c = Canvas(84, 132)
    c.part([box(14, 118, 70, 132)], IRON, shade=2)
    c.part([box(30, 24, 54, 120)], "#5A3A4A", shade=2)
    for k in range(9):
        c.part([cap(22, 34 + k * 9.6, 62, 36 + k * 9.6, 4.4)], COPPER, shade=2)
    c.part([ell(42, 16, 30, 11)], PALE, shade=4)
    if on:
        c.flat(zig(14, 12, 2, 40, 4, 3) + zig(70, 14, 82, 44, 4, 3, 1), ARC)
        c.flat([ell(34, 11, 9, 2.4)], "#FFFFFF")
    return c.outline().image()


def polepost(sign):
    """Poste de carga: se golpea y contagia su signo."""
    color = SIGN[sign]
    c = Canvas(34, 62)
    c.part([box(9, 50, 25, 62)], IRON, shade=1)
    c.part([cap(17, 52, 17, 22, 3.4)], COPPER, shade=1)
    c.part([ell(17, 15, 12)], color, shade=4)
    c.flat([cap(11, 15, 23, 15, 1.6)] + ([cap(17, 9, 17, 21, 1.6)] if sign == "plus" else []), "#FFFFFF")
    return c.outline().image()


def magnet(sign, upright=False):
    """Placa magnética de tres baldosas."""
    color = SIGN[sign]
    w, h = (14, 48) if upright else (48, 14)
    c = Canvas(w, h)
    c.part([box(0, 0, w, h)], color, shade=2)
    for k in (0, 1, 2):
        x, y = (7, 8 + k * 16) if upright else (8 + k * 16, 7)
        c.flat([cap(x - 3, y, x + 3, y, 1)] + ([cap(x, y - 3, x, y + 3, 1)] if sign == "plus" else []), "#FFFFFF")
    return c.image()


# ---------------------------------------------------- Jaula y Corona

def bars():
    """Barrotes de la Jaula, gruesos como árboles."""
    c = Canvas(96, 220)
    for x in (10, 48, 86):
        c.part([cap(x, 0, x, 220, 5)], "#4A4258", shade=2)
    for y in (40, 170):
        c.part([box(0, y, 96, y + 9)], COPPER, shade=1)
    return c.image()


def clamp(shut):
    """Traba del collar del Trueno: solo la abre un rayo."""
    c = Canvas(38, 46)
    c.part([box(4, 20, 34, 46)], BRASS if shut else "#5A5468", shade=3)
    c.part([cap(9, 22, 9, 10, 3), cap(29, 22, 29, 10 if shut else 2, 3), cap(9, 9, 29, 9 if shut else 0, 3)], IRON, shade=1)
    c.flat([ell(19, 32, 4)], INK if shut else ARC)
    return c.outline().image()


def fence(i):
    """Reja de energía: cuatro baldosas de alto que solo se cruzan con el Impulso de fase."""
    c = Canvas(20, 66)
    c.part([box(3, 0, 17, 6), box(3, 60, 17, 66)], BRASS, shade=1)
    c.flat([box(6, 6, 14, 60)], "#3A78C8")
    c.flat([box(8, 6, 12, 60)], "#9AE0FF")
    c.flat(zig(10, 6, 10, 60, 7, 4, i), "#FFFFFF")
    return c.image()


def chandelier(on):
    """Araña de luz: doce lamparitas para que ninguna sombra llegue al piso."""
    c = Canvas(110, 62)
    c.part([cap(55, 0, 55, 18, 1.4)], GOLD, shade=0)
    for d in (-1, 1):
        c.part([cap(55, 20, 55 + d * 44, 38, 1.8), cap(55, 26, 55 + d * 24, 44, 1.6)], GOLD, shade=1)
    c.part([ell(55, 24, 9, 7)], GOLD, shade=2)
    for x, y in ((11, 32), (31, 40), (55, 46), (79, 40), (99, 32)):
        c.part([ell(x, y, 5.4, 6.4)], "#FFF6C8" if on else "#5A5468", shade=1)
        if on:
            c.flat([ell(x, y, 3, 4)], "#FFFFFF")
    for x in (21, 43, 67, 89):
        c.part([poly((x - 2.4, 44), (x + 2.4, 44), (x, 54))], "#C8ECF8", shade=0)
    return c.outline().image()


def wallmirror():
    c = Canvas(58, 96)
    c.part([ell(29, 46, 27, 44)], GOLD, shade=4)
    c.part([ell(29, 46, 21, 38)], "#B8D8E8", shade=1)
    c.flat([poly((16, 60), (30, 18), (35, 18), (21, 64)), poly((30, 66), (42, 30), (44, 32), (33, 70))], "#EAF8FF")
    c.part([ell(29, 4, 7, 4)], TEAL, shade=1)
    return c.outline().image()


def column():
    c = Canvas(40, 128)
    c.part([box(8, 12, 32, 118)], "#F0E4CC", shade=3)
    for x in (14, 20, 26):
        c.crease([cap(x, 14, x, 116, .6)], "#F0E4CC")
    c.part([box(2, 0, 38, 12), box(2, 118, 38, 128)], GOLD, shade=2)
    return c.outline().image()


def throne():
    """El sillón de Kade: treinta y dos lamparitas en el respaldo."""
    c = Canvas(74, 92)
    c.part([poly((14, 90), (10, 20), (37, 4), (64, 20), (60, 90))], GOLD, shade=4)
    c.part([poly((21, 62), (18, 26), (37, 14), (56, 26), (53, 62))], WINE, shade=3)
    c.part([box(12, 62, 62, 76)], WINE, shade=2)
    c.part([box(6, 54, 16, 84), box(58, 54, 68, 84)], GOLD, shade=2)
    for k in range(9):
        a = pi + k * pi / 8
        c.flat([ell(37 + cos(a) * 23, 28 + sin(a) * 19, 2)], "#FFFBE0")
    return c.outline().image()


def ledger():
    """Las cuentas de Kade, abiertas en la hoja que no debía."""
    c = Canvas(92, 54)
    c.part([box(6, 22, 86, 54)], "#6A3A2E", shade=3)
    c.part([box(2, 17, 90, 24)], GOLD, shade=1)
    c.part([poly((22, 16), (44, 12), (46, 18), (24, 21)), poly((46, 18), (48, 11), (70, 14), (69, 20))], CREAM, shade=0)
    c.flat([cap(28, 16, 41, 13.6, .5), cap(29, 18, 42, 15.8, .5), cap(51, 14, 66, 16, .5)], "#7A6A5A")
    c.flat([cap(55, 17.6, 60, 16, .6), cap(60, 16, 66, 18.4, .6)], "#3A4AA8")
    c.part([ell(12, 12, 6)], "#FFF6C8", shade=1)
    return c.outline().image()


def paperlamp():
    """Un farol de papel, de los del Festival."""
    return art(26, 34, ([cap(13, 0, 13, 6, .8)], INK, 0), ([ell(13, 18, 10, 11)], "#F0964A", 3), ([ell(13, 19, 5, 6)], "#FFE9A0", 0), ([box(8, 6, 18, 9), box(8, 28, 18, 31)], "#8A3A34", 0))


def arcnode(on):
    """Media terminal de un circuito: falta algo que salte hasta la otra mitad."""
    c = Canvas(34, 34)
    c.part([ell(17, 17, 14)], IRON, shade=2)
    c.part([ell(17, 17, 9)], TEAL if not on else ARC, shade=1)
    c.flat([ell(17, 17, 4)], GLOW if on else "#123A3E")
    for a in (0, pi / 2, pi, pi * 1.5):
        c.dot(16 + cos(a) * 12, 16 + sin(a) * 12, GOLD, 2, 2)
    return c.outline().image()


def stormnode(on):
    """Nodo de tormenta: solo se entera si el rayo viene de otro nodo."""
    c = Canvas(28, 34)
    c.part([poly((14, 1), (26, 12), (22, 32), (6, 32), (2, 12))], "#5A4A8A" if not on else "#B89AF0", shade=3)
    c.flat([poly((16, 7), (9, 18), (14, 18), (11, 28), (20, 15), (15, 15))], GLOW if on else "#2A2048")
    return c.outline().image()


def items():
    out = {}
    out["phase"] = art(28, 28, ([poly((3, 7), (13, 7), (20, 14), (13, 21), (3, 21), (10, 14))], "#5AB8E8", 2), ([poly((12, 7), (18, 7), (25, 14), (18, 21), (12, 21), (19, 14))], "#C8F4FF", 1))
    out["storm"] = art(28, 28, ([box(5, 5, 23, 23)], "#4A3A72", 3), ([cap(2, 10, 5, 10, 1), cap(2, 18, 5, 18, 1), cap(23, 10, 26, 10, 1), cap(23, 18, 26, 18, 1)], BRASS, 0), ([poly((16, 6), (9, 15), (14, 15), (11, 23), (20, 12), (15, 12))], "#FFE46A", 0))
    out["arc"] = art(28, 28, ([ell(6, 20, 4.4)], TEAL, 1), ([ell(22, 20, 4.4)], TEAL, 1), ([ell(14, 6, 4.4)], TEAL, 1), (zig(6, 20, 14, 6, 3, 2), ARC, 0), (zig(14, 6, 22, 20, 3, 2, 1), ARC, 0), (zig(6, 20, 22, 20, 4, 2), GLOW, 0))
    out["stray"] = art(24, 20, ([poly((2, 5), (21, 2), (22, 16), (4, 18))], CREAM, 1), ([cap(2, 5, 13, 11, .6), cap(13, 11, 21, 2, .6)], "#8A7A6A", 0), ([ell(13, 11, 2.2)], "#C8503E", 0))
    out["blind"] = art(26, 24, ([box(3, 4, 23, 20)], "#C8B890", 2), ([box(4, 8, 22, 9), box(4, 12, 22, 13), box(4, 16, 22, 17)], "#7A6A4A", 0), ([cap(13, 0, 13, 4, .8)], INK, 0))
    out["hand"] = art(24, 24, ([poly((3, 21), (17, 5), (21, 3), (19, 8), (6, 23))], "#3A2A4A", 2), ([ell(6, 20, 3)], "#C8503E", 0))
    return out


def scenery() -> dict:
    out = {"pylon": pylon(), "cablepost": cablepost(), "cabin": cabin(), "mailbags": mailbags(), "cot": cot(), "cagebars": bars(), "wallmirror": wallmirror(), "goldcolumn": column(), "throne": throne(), "kadeledger": ledger(), "paperlamp": paperlamp(), "handboiler/cold": handboiler(0, True)}
    for i in range(2):
        for name, draw in (("rod", rod), ("socket", socket), ("noonlamp", noonlamp), ("noonhouse", noonhouse), ("noonclock", noonclock), ("handboiler", handboiler), ("turnboard", turnboard), ("breaker", breaker), ("coil", coil), ("clamp", clamp), ("phasebar", fence), ("chandelier", chandelier), ("arcnode", arcnode), ("stormnode", stormnode), ("pulsestep", step), ("shadestep", darkstep)):
            out[f"{name}/{i}"] = draw(i)
    for i in range(3):
        out[f"sleeper/{i}"], out[f"lineboard/{i}"], out[f"districts/{i}"] = sleeper(i), lineboard(i), districts(i)
    for sign in SIGN:
        out[f"polepost/{sign}"] = polepost(sign)
    for sign in ("plus", "minus"):
        out[f"magnet/{sign}"], out[f"magnetwall/{sign}"] = magnet(sign), magnet(sign, True)
    out["coal"] = art(60, 26, ([ell(30, 24, 27, 15)], "#2A2838", 4), ([ell(18, 16, 5, 4), ell(36, 13, 6, 4), ell(46, 20, 5, 4)], "#4A485E", 1))
    out["linesign"] = art(56, 44, ([cap(28, 44, 28, 26, 2)], WOOD, 1), ([box(3, 3, 53, 27)], CREAM, 2), ([box(8, 8, 16, 10), box(8, 20, 40, 22), box(20, 8, 46, 10), box(8, 14, 46, 16)], "#C8503E", 0))
    out["candybowl"] = art(30, 20, ([poly((3, 8), (27, 8), (22, 19), (8, 19))], SHELL, 2), ([ell(9, 7, 3.4), ell(16, 5, 3.4), ell(22, 7, 3.4)], "#8A5A3A", 0))
    return {f"prop/{k}": v for k, v in out.items()} | {f"item/{k}/0": v for k, v in items().items()}


def voltage_frames() -> dict:
    return {**voltage_critters(), **scenery()}


if __name__ == "__main__":
    from PIL import Image
    frames = scenery()
    sheet, x, y, row = Image.new("RGB", (1300, 1080), "#8A9AA8"), 6, 6, 0
    for k, im in sorted(frames.items(), key=lambda kv: -kv[1].height):
        if x + im.width > 1290:
            x, y, row = 6, y + row + 6, 0
        sheet.paste(im, (x, y), im)
        x, row = x + im.width + 6, max(row, im.height)
    sheet.save("/tmp/volt.png")
