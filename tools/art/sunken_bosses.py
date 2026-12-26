"""Capítulo 11: el Centinela de Ración, el Coro de Alarmas, el Buzo Sin Nombre, Cancerbero-1 y el Último Argumento."""
from math import cos, pi, sin

from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import box
from sunken import BRASS, CANVAS_, COPPER, CORAL, GLASS, HOT, INK, LEAD, LIT, RUBBER, STEEL
from voltage import tint

BOOTH, PAPER, ORANGE, WHITE, TEAL = "#5E7A84", "#EFE8D4", "#E0803C", "#E4E8E4", "#3E8C92"


def sentinel(mode="idle", i=0):
    """Centinela de Ración: una ventanilla con piernas. El cartel de adentro dice «vuelva mañana»."""
    c = Canvas(136, 112)
    x, bob = 64, (0, 1, 2, 1)[i % 4]
    down = {"slam": 7, "stun": 9}.get(mode, 0)
    lift = -4 if mode == "swim" else 0
    y = bob + down + lift
    s = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0
    for dx, d in ((-16, -s), (16, s)):
        if mode == "swim":
            c.part([cap(x + dx, 80 + y, x + dx - 9, 92 + y, 5.4, 4.6), ell(x + dx - 13, 96 + y, 8, 5)], LEAD, shade=2)
            c.flat([ell(x + dx - 22 - i % 2 * 3, 96 + y, 4, 2), ell(x + dx - 29, 95 + y, 2.4, 1.4)], "#D8F8FF")
        else:
            c.part([cap(x + dx, 80 + y, x + dx + d, 96, 6.4, 5.6)], LEAD, shade=2)
            c.part([box(x + dx + d - 10, 97, x + dx + d + 13, 107)], LEAD, shade=2)
    c.part([poly((x - 30, 26 + y), (x + 30, 26 + y), (x + 33, 82 + y), (x + 26, 88 + y), (x - 26, 88 + y), (x - 33, 82 + y))], BOOTH, shade=8)
    c.part([box(x - 35, 18 + y, x + 35, 28 + y)], ORANGE, shade=3)
    c.crease([cap(x - 28, 60 + y, x + 28, 60 + y, .8), cap(x - 28, 72 + y, x + 28, 72 + y, .8)], BOOTH)
    # Contador: qué número está atendiendo. Hace mucho que es el mismo.
    c.part([box(x - 17, 4 + y, x + 17, 18 + y)], INK, shade=1)
    lamp = {"stun": "#5E4A44", "switch": "#8AF0C8"}.get(mode, CORAL)
    for k, bars in enumerate((((-1, 0), (1, 0)), ((1, 0),), ((-1, 0), (1, 0)))):
        cx = x - 10 + k * 10
        for d, _ in bars:
            c.flat([cap(cx + d * 2.4, 7 + y, cx + d * 2.4, 15 + y, .8)], lamp)
        for yy in (7, 11, 15):
            if k != 1:
                c.flat([cap(cx - 2.4, yy + y, cx + 2.4, yy + y, .7)], lamp)
    # La ventanilla: un vidrio, una rejilla y dos ojos que no parpadean a la vez.
    c.part([box(x - 23, 32 + y, x + 23, 56 + y)], INK, shade=1)
    c.flat([box(x - 21, 34 + y, x + 21, 54 + y)], "#22404E")
    eye = {"stun": "#5A6A74", "slam": CORAL, "switch": "#8AF0C8"}.get(mode, LIT)
    for d in (-1, 1):
        c.part([ell(x + d * 10 + 2, 43 + y, 5.4, 5.4 if not (i == 1 and d > 0 and mode == "idle") else 1.4)], eye, shade=1)
        if mode != "stun":
            c.dot(x + d * 10 + 3, 42 + y, INK, 3, 4)
    c.flat([cap(x - 18, 36 + y, x - 8, 52 + y, .8), cap(x - 14, 36 + y, x - 4, 52 + y, .5)], "#4E7E90")
    c.part([box(x - 26, 56 + y, x + 26, 61 + y)], BRASS, shade=1)
    c.part([box(x - 15, 64 + y, x + 15, 70 + y)], INK, shade=0)
    c.flat([box(x - 8, 66 + y, x + 7, 75 + y)], PAPER)
    c.flat([cap(x - 5, 69 + y, x + 4, 69 + y, .6), cap(x - 5, 72 + y, x + 1, 72 + y, .6)], "#8A4A48")
    c.rivets([(x - 27, 31 + y), (x + 26, 31 + y), (x - 28, 78 + y), (x + 27, 78 + y)], BOOTH)
    hands = {"idle": ((-46, 70), (46, 70)), "walk": ((-46, 68 + s), (46, 68 - s)), "swim": ((-50, 56 - bob * 3), (48, 48 + bob * 3)), "raise": ((-48, 60), (30, 6)),
             "slam": ((-46, 76), (56, 92)), "switch": ((-46, 66), (52, 34)), "stun": ((-42, 92), (42, 94))}[mode]
    for (dx, yy), side in zip(hands, (-1, 1)):
        hx, hy = x + dx, yy + bob
        c.part([cap(x + side * 33, 36 + y, x + side * 42 + dx * .08, (38 + y + hy) / 2, 6, 5), cap(x + side * 42 + dx * .08, (38 + y + hy) / 2, hx, hy, 5, 4.4)], STEEL, shade=2)
        if side > 0 and mode in ("raise", "slam"):   # El sello de ración: es lo que golpea.
            c.part([box(hx - 6, hy - 6, hx + 6, hy + 3)], LEAD, shade=1)
            c.part([box(hx - 14, hy + 3, hx + 14, hy + 13)], ORANGE, shade=2)
        else:
            c.part([ell(hx, hy, 7.6, 7)], ORANGE, shade=2)
            c.flat([cap(hx - 3, hy + 3, hx - 4, hy + 8, 1.4), cap(hx + 3, hy + 3, hx + 4, hy + 8, 1.4)], tint(ORANGE, .2))
        if side > 0 and mode == "switch":
            c.part([cap(hx + 2, hy - 2, hx + 2, hy - 16, 1.6), ell(hx + 2, hy - 18, 4)], CORAL, shade=0)
    return c.outline().image()


BELLS = ("#C85A54", "#D8963E", "#5E9A6A", "#4A82B4", "#9A6AB0")


def tower(k, mode="idle", i=0):
    """Una voz del Coro. Cada torre está pintada del color de lo que ordena."""
    c = Canvas(76, 120)
    color, x = BELLS[k], 38
    s = 0 if mode != "loud" else (-2, 2)[i % 2]
    c.part([poly((x - 7, 44), (x + 7, 44), (x + 11, 112), (x - 11, 112))], STEEL, shade=4)
    c.crease([cap(x - 7, 60 + n * 14, x + 7, 52 + n * 14, .8) for n in range(4)] + [cap(x - 7, 52 + n * 14, x + 7, 60 + n * 14, .8) for n in range(4)], STEEL)
    c.part([box(x - 17, 110, x + 17, 118)], LEAD, shade=1)
    c.part([box(x - 9, 14, x + 9, 48)], color, shade=3)
    off = mode == "mute"
    for d in (-1, 1):   # Dos bocinas opuestas.
        for y in (22, 38):
            droop = 5 if off else 0
            c.part([poly((x + d * 8, y - 3), (x + d * 26 + s, y - 10 + droop), (x + d * 27 + s, y + 8 + droop), (x + d * 8, y + 4))], tint(color, -.06), shade=3)
            c.part([ell(x + d * 27 + s, y - 1 + droop, 3.6, 9.6)], tint(color, .24), shade=1)
            c.flat([ell(x + d * 28 + s, y - 1 + droop, 2, 6.6)], INK if off else (HOT if mode == "loud" else "#2A2438"))
    c.part([ell(x, 10, 6, 5)], CORAL if mode == "warn" and i % 2 == 0 else LIT if mode in ("loud", "list") else "#6A5A64" if off else color, shade=1)
    c.flat([box(x - 6, 26, x + 6, 34)], INK)
    face = {"idle": GLASS, "warn": CORAL, "loud": HOT, "mute": "#4A4A58", "list": LIT}[mode]
    if off:
        c.flat([cap(x - 4, 30, x + 4, 30, .8)], face)
    else:
        for n in range(4):
            h = (2, 3, 1, 2)[(n + i) % 4]
            c.flat([cap(x - 4.5 + n * 3, 30 - h, x - 4.5 + n * 3, 30 + h, .7)], face)
    return c.outline().image()


def tomas(mode="swim", i=0):
    """Buzo Sin Nombre: el traje de un técnico de emergencias. La manga izquierda termina donde empezaba un guantelete."""
    c = Canvas(136, 108)
    x, bob = 62, (0, 1, 2, 1)[i % 4]
    suit, trim = ORANGE, WHITE
    sit = mode in ("sit", "bow")
    y = {"sit": 24, "bow": 28}.get(mode, bob)
    if sit:
        for d in (-1, 1):
            c.part([cap(x + d * 7, 70 + 6, x + 16 + d * 9, 82, 7, 6), cap(x + 16 + d * 9, 82, x + 22 + d * 13, 98, 6, 5.4)], suit, shade=2)
            c.part([box(x + 15 + d * 13, 96, x + 34 + d * 13, 105)], LEAD, shade=1)
    elif mode == "walk":
        st = (7, 0, -7, 0)[i % 4]
        for dx, d in ((-8, -st), (8, st)):
            c.part([cap(x + dx, 68 + bob, x + dx + d, 90, 7.4, 6)], suit, shade=2)
            c.part([box(x + dx + d - 9, 92, x + dx + d + 13, 104)], LEAD, shade=2)
    else:   # Nadando: las piernas detrás, con las aletas.
        k = (3, 0, -3, 0)[i % 4]
        for d, off in ((-1, k), (1, -k)):
            c.part([cap(x - 4, 66 + d * 4 + bob, x - 22, 80 + d * 5 + off, 7, 5.4)], suit, shade=2)
            c.part([poly((x - 21, 76 + d * 5 + off), (x - 40, 80 + d * 9 + off * 2), (x - 43, 92 + d * 7 + off * 2), (x - 21, 88 + d * 5 + off))], TEAL, shade=2)
    c.part([ell(x - 14, 48 + y, 9, 19)], "#C8B048", shade=4)   # El tubo de aire: vacío.
    c.part([cap(x - 14, 30 + y, x - 2, 20 + y, 2)], RUBBER, shade=0)
    c.part([poly((x - 15, 34 + y), (x + 15, 33 + y), (x + 18, 62 + y), (x + 10, 76 + y), (x - 11, 76 + y), (x - 17, 60 + y))], suit, shade=7)
    c.part([poly((x - 16, 46 + y), (x + 17, 45 + y), (x + 17, 51 + y), (x - 16, 52 + y))], trim, shade=1)
    c.part([cap(x - 15, 67 + y, x + 15, 66 + y, 2.6)], RUBBER, shade=0)
    c.part([box(x + 2, 55 + y, x + 13, 62 + y)], PAPER, shade=0)   # Donde iba el nombre no se lee nada.
    c.flat([cap(x + 4, 58 + y, x + 6, 58 + y, .7), cap(x + 9, 58 + y, x + 11, 58 + y, .5)], "#A89A88")
    for n in range(5):   # Chapas enganchadas al cinturón.
        c.flat([ell(x - 9 + n * 4, 71 + y + (n + i) % 2, 1.7)], BRASS)
    arms = {"swim": ((20, 66), (34, 50)), "walk": ((-22, 70), (24, 70)), "reach": ((46, 44), (52, 58)), "hold": ((34, 56), (38, 66)), "look": ((-20, 68), (28, 20)), "sit": ((-12, 72), (22, 70)), "bow": ((-10, 70), (30, 72))}[mode]
    for n, (dx, yy) in enumerate(arms):
        ox, oy = x + (-8 if n == 0 and mode in ("walk", "look", "sit", "bow") else 9), 39 + y
        hx, hy = x + dx, yy + (y if not sit else 24)
        c.part([cap(ox, oy, (ox + hx) / 2 + 2, (oy + hy) / 2 + 5, 6.4, 5.8), cap((ox + hx) / 2 + 2, (oy + hy) / 2 + 5, hx, hy, 5.8, 5)], suit, shade=2)
        if n == 0:   # La manga sin guante: el puño roto y nada adentro.
            c.part([ell(hx, hy, 5.4, 5)], tint(suit, .24), shade=0)
            c.flat([ell(hx + 1, hy, 3.2, 3)], INK)
        else:
            c.part([ell(hx, hy, 6.4, 6)], trim, shade=1)
            for k in (-1, 0, 1):
                c.part([cap(hx + 3, hy + k * 3.4, hx + 8, hy + k * 4.4, 1.8)], trim, shade=0)
            if mode == "look":   # La linterna, en alto.
                c.part([box(hx - 3, hy - 14, hx + 7, hy - 3)], STEEL, shade=1)
                c.flat([ell(hx + 9, hy - 9, 4, 6)], LIT)
    nod = {"bow": 7, "look": -1}.get(mode, 0)
    hx, hy = x + 6 + (4 if mode in ("reach", "swim", "bow") else 0), 19 + y + nod
    c.part([box(hx - 13, hy + 9, hx + 11, hy + 16)], BRASS, shade=1)
    c.part([ell(hx, hy, 15, 14.4)], trim, shade=7)
    c.part([ell(hx + 6, hy + 1, 9.6, 9.6)], BRASS, shade=1)
    glass = c.part([ell(hx + 6, hy + 1, 7.4, 7.4)], "#16293A", shade=0)
    if mode == "bow":
        c.flat([ell(hx + 7, hy + 2, 1.6)], "#4E6A74", glass)
    else:   # Adentro no hay cara: una luz de emergencia que sigue encendida.
        c.flat([ell(hx + 7, hy + 2, 4.2)], "#2E6A74", glass)
        c.flat([ell(hx + 7, hy + 2, 2.2)], LIT, glass)
    c.flat([cap(hx + 1, hy - 4, hx + 4, hy - 5.4, .9)], HOT, glass)
    c.part([box(hx - 4, hy - 18, hx + 6, hy - 12)], CORAL, shade=1)
    c.flat([cap(hx - 12, hy - 4, hx - 6, hy - 11, 1)], ORANGE)
    return c.outline().image()


PLATE, DEEP = "#8A96A8", "#4A5468"


def hound(mode="idle", i=0):
    """Cancerbero-1, sin las cabezas: el molde del que salió GARM, con las piezas que después sacaron para abaratarlo."""
    c = Canvas(184, 124)
    bob = {"idle": i % 2, "walk": (0, 1, 2, 1)[i % 4], "crouch": 8, "leap": -3, "paddle": (0, 2, 0, -2)[i % 4], "sit": 0, "lie": 20}[mode]
    fx, bx, y = 116, 48, 56 + bob
    st = (.5, 0, -.5, 0)[i % 4] if mode == "walk" else 0
    if mode == "paddle":
        st = (.9, .3, -.6, .2)[i % 4]
    for hx, a, back in ((bx, -st, 1), (fx, st, 1), (bx, st, 0), (fx, -st, 0)):
        off, col = (-7, DEEP) if back else (6, PLATE)
        if mode == "sit" and hx == bx:
            c.part([ell(hx + off + 2, 88, 17, 15)], col, shade=4)
            c.part([box(hx + off + 2, 104, hx + off + 27, 114)], col, shade=2)
            continue
        if mode == "lie":
            c.part([cap(hx + off, y + 14, hx + off + 20, 104, 9, 6), box(hx + off + 14, 104, hx + off + 38, 114)], col, shade=2)
            continue
        if mode == "leap":
            a = 1.1 if hx == fx else -1
        if mode == "crouch":
            a = .5 if hx == fx else -.4
        kx, ky = hx + off + sin(a) * 18 - (6 if hx == bx else 0), y + 24
        gx, gy = hx + off + sin(a) * 30, 110 - (12 if abs(a) > .8 else 0)
        if mode == "paddle":
            gy = 100 + sin(i * 1.6 + hx) * 6
        c.part([cap(hx + off, y + 4, kx, ky, 12, 7.6)], col, shade=4)
        c.part([cap(kx, ky, gx, gy - 4, 6, 5)], DEEP, shade=2)
        c.part([ell(kx, ky, 6)], BRASS, shade=1)
        c.part([poly((gx - 9, gy + 5), (gx - 7, gy - 5), (gx + 6, gy - 6), (gx + 16, gy + 5))], col, shade=2)
    ty = y - 8 if mode not in ("sit", "lie") else y + 14
    c.part([cap(bx - 14, ty, bx - 34, ty - 18, 4, 2), ell(bx - 36, ty - 20, 4)], DEEP, shade=1)
    if mode == "sit":
        c.part([poly((bx - 20, 78), (bx - 6, 62), (fx - 8, y - 26), (fx + 18, y - 14), (fx + 18, y + 18), (fx - 6, y + 28), (bx + 20, 98), (bx - 12, 100))], PLATE, shade=8)
    else:
        c.part([poly((bx - 20, y - 6), (bx - 8, y - 20), (fx - 8, y - 26), (fx + 18, y - 14), (fx + 18, y + 14), (fx - 8, y + 21), (bx + 10, y + 13), (bx - 17, y + 13))], PLATE, shade=8)
    for k in range(5):
        t = k / 4
        px = bx + 2 + (fx - bx - 12) * t
        py = (y - 20 - 5 * t) if mode != "sit" else 64 - 32 * t + bob
        c.part([poly((px - 8, py + 3), (px - 3, py - 8), (px + 8, py + 2))], ORANGE, shade=1)
    c.crease([cap(bx + 22, y - 18, bx + 16, y + 12, .8), cap(bx + 44, y - 21, bx + 38, y + 15, .8)], PLATE)
    # En el costado, el número de serie: 1.
    c.part([box(bx + 24, y - 9, bx + 37, y + 6)], WHITE, shade=1)
    c.flat([cap(bx + 31, y - 6, bx + 31, y + 3, 1.1), cap(bx + 28, y - 4, bx + 31, y - 6, .8)], "#A83E3A")
    c.part([ell(fx + 4, y, 12)], INK, shade=0)
    c.part([ell(fx + 4, y, 8.6)], TEAL if mode not in ("sit", "lie") else "#7AD8C8", shade=3)
    c.flat([ell(fx + 2, y - 2, 3)], GLASS)
    for dx, dy in ((18, -30), (24, -14), (12, -44)):   # Tres cuellos.
        if mode == "lie":
            dy = dy * .3 + 16
        c.part([cap(fx + 4, y - 12, fx + 4 + dx * .8, y + dy * .8, 9, 7.4)], DEEP, shade=2)
        c.crease([cap(fx + 4 + dx * .3 - 5, y - 12 + dy * .2, fx + 4 + dx * .3 + 6, y - 16 + dy * .2, .8)], DEEP, light=.6)
    c.rivets([(bx - 8, y - 8), (bx - 9, y + 6), (bx + 52, y - 14), (bx + 50, y + 8)], PLATE)
    return c.outline().image()


WATCH = ("#FF6A4A", "#FFE07A", "#7AC8FF")


def head(k, mode="look", i=0):
    """Cada cabeza vigila una sola cosa: lo que se mueve, lo que brilla y lo que suena."""
    c = Canvas(72, 56)
    x, y = 28, 30
    jaw = {"bark": 9, "look": 1, "alert": 3, "rest": 0}[mode]
    eye = WATCH[k] if mode != "rest" else "#4A5468"
    col = (PLATE, "#9AA0A4", "#7E8EA8")[k]
    if k == 2:   # La que oye: orejas enormes.
        for dx, w in ((-10, 9), (1, 8)):
            c.part([poly((x + dx - w, y - 5), (x + dx - w - 3, y - 27), (x + dx + 3, y - 24), (x + dx + 5, y - 6))], DEEP if dx < 0 else col, shade=2)
            c.flat([poly((x + dx - w + 3, y - 9), (x + dx - w + 1, y - 21), (x + dx, y - 19), (x + dx, y - 9))], CORAL)
    else:
        c.part([poly((x - 11, y - 6), (x - 13, y - 19), (x - 2, y - 9))], DEEP, shade=1)
    c.part([poly((x - 10, y + 6), (x + 21, y + 7 + jaw), (x + 18, y + 14 + jaw), (x - 6, y + 14))], DEEP, shade=1)
    c.part([poly((x - 15, y + 7), (x - 13, y - 8), (x + 5, y - 12), (x + 25, y - 1), (x + 27, y + 7), (x, y + 10))], col, shade=4)
    for n in range(5):
        c.flat([poly((x + 5 + n * 4.4, y + 7), (x + 8.4 + n * 4.4, y + 7), (x + 6.6 + n * 4.4, y + 11.4))], "#F0ECDC")
    if k == 1:   # La que mira la luz: un solo ojo, como un faro.
        c.part([ell(x + 5, y - 4, 8.4)], BRASS, shade=1)
        c.part([ell(x + 5, y - 4, 6.2)], INK, shade=0)
        c.flat([ell(x + 5, y - 4, 4.4)], eye)
        c.flat([ell(x + 4, y - 5.4, 1.5)], HOT if mode != "rest" else eye)
        c.part([poly((x - 3, y - 11), (x + 1, y - 22), (x + 6, y - 11))], col, shade=1)
    else:
        c.part([poly((x - 3, y - 5), (x + 13, y - 3), (x + 11, y + 3), (x - 1, y + 1))], INK, shade=0)
        c.dot(x + 1, y - 4, eye, 8 if k == 0 else 5, 4)
        c.dot(x + 2, y - 4, HOT if mode != "rest" else eye, 2, 1)
        if k == 0:
            c.part([poly((x - 3, y - 11), (x, y - 25), (x + 7, y - 9))], col, shade=1)
    c.part([ell(x + 25, y, 2.6, 2.2)], INK, shade=0)
    c.crease([cap(x + 8, y + 4, x + 23, y + 4, .6)], col)
    if mode == "alert":
        c.flat([ell(x + 34, y - 12, 2), cap(x + 34, y - 24, x + 34, y - 17, 1.4)], eye)
    return c.outline().image()


def argus(mode="shut", i=0):
    """El Último Argumento, visto de frente: una compuerta del tamaño de una casa, y adentro un sol chico."""
    c = Canvas(220, 132)
    x, y = 110, 56
    c.part([box(12, 0, 208, 16)], LEAD, shade=4)
    c.part([poly((38, 14), (182, 14), (198, 46), (186, 92), (150, 108), (70, 108), (34, 92), (22, 46))], "#6A5058", shade=9)
    for d in (-1, 1):
        c.part([poly((x + d * 66, 22), (x + d * 104, 34), (x + d * 107, 78), (x + d * 80, 92), (x + d * 70, 60))], "#8A5A54", shade=5)
        for k in range(3):
            c.part([box(min(x + d * 78, x + d * 98), 38 + k * 14, max(x + d * 78, x + d * 98), 46 + k * 14)], INK, shade=0)
            on = mode == "count" and k <= i
            c.flat([box(min(x + d * 80, x + d * 96), 40 + k * 14, max(x + d * 80, x + d * 96), 44 + k * 14)], CORAL if on else "#5A3A40")
    c.part([ell(x, y, 45, 43)], "#4A3A48", shade=7)
    c.part([ell(x, y, 38, 36)], INK, shade=1)
    if mode in ("open", "aim"):
        c.part([ell(x, y, 34, 32)], "#E0803C", shade=5)
        c.part([ell(x, y, 26, 24)], "#FFD070", shade=2)
        c.flat([ell(x, y, 17 + i, 16 + i)], HOT)
        for k in range(8):
            a = k * pi / 4 + i * .4
            c.flat([poly((x + cos(a) * 28, y + sin(a) * 27), (x + cos(a + .16) * 37, y + sin(a + .16) * 35), (x + cos(a - .16) * 37, y + sin(a - .16) * 35))], "#5A4654")
    else:
        for k in range(6):   # El iris, cerrado.
            a = k * pi / 3
            c.part([poly((x + cos(a) * 36, y + sin(a) * 34), (x + cos(a + pi / 3) * 36, y + sin(a + pi / 3) * 34), (x + cos(a + 1.9) * 7, y + sin(a + 1.9) * 7))], "#7E5E64", shade=2)
        c.part([ell(x, y, 9, 8.6)], CORAL if mode == "count" else "#5A3A40", shade=2)
        if mode == "dead":
            c.flat([ell(x, y, 5)], "#2A2030")
    c.part([poly((62, 100), (158, 100), (150, 122), (70, 122))], LEAD, shade=4)
    c.part([box(80, 105, 140, 117)], INK, shade=0)
    word = {"shut": 0, "count": 1 + i, "open": 6, "aim": 6, "dead": 0}[mode]
    for k in range(6):
        c.flat([box(84 + k * 9, 108, 90 + k * 9, 114)], CORAL if k < word else "#4A2E38")
    c.rivets([(46, 24), (174, 24), (60, 96), (160, 96)], "#6A5058")
    return c.outline().image()


def keypost(on, i=0):
    """Una de las dos llaves. Están a veintiocho pasos una de otra, para que nadie pudiera solo."""
    c = Canvas(40, 52)
    c.part([poly((8, 50), (11, 24), (29, 24), (32, 50))], STEEL, shade=3)
    c.part([box(5, 14, 35, 27)], "#8A5A54", shade=3)
    c.part([ell(20, 20, 6)], INK, shade=0)
    if on:
        c.part([cap(15, 20, 25, 20, 1.8)], BRASS, shade=0)
        c.part([ell(29, 17, 2)], "#8AF0C8", shade=0)
    else:
        c.part([cap(20, 14, 20, 25, 1.8)], BRASS, shade=0)
        c.part([ell(29, 17, 2)], CORAL, shade=0)
    c.part([ell(20, 8, 6, 5)], LIT if on else "#6A4A50", shade=1)
    return c.outline().image()


def sunken_boss_frames() -> dict:
    out = {}
    for name, draw, modes in (
        ("sentinel", sentinel, {"idle": 4, "walk": 4, "swim": 4, "raise": 1, "slam": 1, "switch": 2, "stun": 2}),
        ("tomas", tomas, {"swim": 4, "walk": 4, "reach": 2, "hold": 2, "look": 2, "sit": 1, "bow": 1}),
        ("hound", hound, {"idle": 2, "walk": 4, "crouch": 1, "leap": 1, "paddle": 4, "sit": 1, "lie": 1}),
        ("argus", argus, {"shut": 1, "count": 3, "open": 2, "aim": 2, "dead": 1})):
        out |= {f"{name}/{mode}/{i}": draw(mode, i) for mode, n in modes.items() for i in range(n)}
    out |= {f"choir{k}/{mode}/{i}": tower(k, mode, i) for k in range(5) for mode, n in (("idle", 2), ("warn", 2), ("loud", 2), ("mute", 1)) for i in range(n)}
    out |= {f"choir4/list/{i}": tower(4, "list", i) for i in range(4)}
    out |= {f"hound/head{k}/{mode}/0": head(k, mode) for k in range(3) for mode in ("look", "alert", "bark", "rest")}
    out |= {f"prop/keypost/{int(on)}": keypost(on) for on in (False, True)}
    return out


if __name__ == "__main__":
    show(sunken_boss_frames(), "/tmp/boss11.png")
