"""Capítulo 11: los seis del Archivo Hundido. Cosas que alguien dejó encendidas."""
from math import cos, pi, sin

from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import box
from voltage import tint

INK, RUBBER, COPPER, BRASS = "#141A2A", "#3C4A62", "#D07A44", "#E0B04E"
CANVAS_, LEAD, GLASS, STEEL = "#C4A878", "#5E6472", "#8ADCE4", "#7E92A0"
LIT, HOT, CORAL, VIOLET = "#FFF0B4", "#FFFFFF", "#E0685E", "#6A5A94"


def wire(mode="swim", i=0):
    """Anguila de cable: un alargue pelado, con el enchufe por delante."""
    c = Canvas(64, 32)
    n, amp = 11, {"swim": 4.6, "warn": 2, "rush": 1.4, "flop": 3}[mode]
    phase = i * pi / 2
    pts = []
    for k in range(n):
        x = 6 + k * 3.9
        y = 19 + sin(k * .85 - phase) * amp * (1 - k / n * .7)
        if mode == "flop":   # En el suelo: la cola golpea.
            y = 25 - abs(sin(k * .5 + i * 1.6)) * (7 if k < 4 else 3)
        if mode == "warn":
            x, y = 14 + k * 3.1, 19 + sin(k * 1.5 + phase * .3) * 5 * (1 - k / n)
        pts.append((x, y))
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        c.part([cap(x1, y1, x2, y2, 3.2)], RUBBER, shade=1, line=0)
    for k in (1, 4, 7):
        c.part([cap(*pts[k], (pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2, 3.7)], COPPER, shade=1)
    # La punta de la cola, con los hilos sueltos.
    tx, ty = pts[0]
    for d in (-3, 0, 3):
        c.flat([cap(tx, ty, tx - 5, ty + d + sin(phase + d) * 1.4, .8)], BRASS)
    hx, hy = pts[-1][0] + 4, pts[-1][1]
    c.part([ell(hx, hy, 6.4, 5.8), box(hx, hy - 5, hx + 6, hy + 5)], "#4E6078", shade=2)
    live = mode in ("warn", "rush")
    for d in (-2.6, 2.6):
        c.part([cap(hx + 6, hy + d, hx + 11, hy + d, 1.1)], BRASS if not live else LIT, shade=0)
    c.dot(hx - 1, hy - 3, LIT if mode != "flop" else "#8A8478", 4, 3)
    c.dot(hx + 1, hy - 3, INK, 2, 3)
    if live:
        for k in range(3):
            a = phase + k * 2.1
            c.flat([poly((hx + 11, hy), (hx + 14 + cos(a) * 3, hy + sin(a) * 6), (hx + 13, hy + sin(a) * 2))], "#CFFBFF")
    return c.outline().image()


def diver(mode="walk", i=0):
    """Escafandra: adentro solo hay agua. Se le ve el nivel por el vidrio."""
    c = Canvas(84, 66)
    x = 42
    if mode == "slump":   # Sin agua no hay nadie: un traje en el suelo.
        c.part([ell(x - 4, 57, 20, 6)], CANVAS_, shade=3)
        c.part([cap(x - 18, 58, x - 30, 60, 4.4, 3.6), cap(x + 10, 58, x + 20, 61, 4, 3.4)], CANVAS_, shade=1)
        c.part([ell(x - 33, 60, 5, 3.4)], LEAD, shade=1)
        c.crease([cap(x - 14, 53, x + 4, 55, .7), cap(x - 8, 58, x + 8, 59, .6)], CANVAS_)
        c.part([ell(x + 18, 52, 11, 11)], COPPER, shade=5)
        c.part([ell(x + 20, 53, 6.4, 6.4)], BRASS, shade=1)
        c.flat([ell(x + 20, 53, 4.6)], "#22303E")
        c.flat([cap(x + 17, 50, x + 19, 49, .8)], "#8AA4B0")
        c.flat([ell(x + 30 + i * 3, 62, 6 + i, 1.4)], "#7AC8D8")
        return c.outline().image()
    s = (5, 0, -5, 0)[i % 4] if mode == "walk" else 0
    bob = i % 2 if mode == "walk" else 0
    for dx, d in ((-6, -s), (7, s)):
        c.part([cap(x + dx, 44 + bob, x + dx + d * .7, 56, 5, 4.4)], CANVAS_, shade=2)
        c.part([box(x + dx + d * .7 - 6, 56, x + dx + d * .7 + 9, 62)], LEAD, shade=1)
    c.part([poly((x - 12, 27 + bob), (x + 12, 27 + bob), (x + 14, 46 + bob), (x + 8, 50 + bob), (x - 9, 50 + bob), (x - 14, 46 + bob))], CANVAS_, shade=5)
    c.crease([cap(x - 10, 36 + bob, x + 11, 35 + bob, .8), cap(x - 11, 42 + bob, x + 12, 42 + bob, .7)], CANVAS_)
    c.part([box(x - 6, 32 + bob, x + 7, 41 + bob)], LEAD, shade=2)
    lift = {"walk": (12, 44), "raise": (-10, 8), "swing": (31, 47)}[mode]
    hand = (x + lift[0] + (0 if mode != "walk" else s * .4), lift[1] + bob)
    c.part([cap(x + 9, 31 + bob, (x + 11 + hand[0]) / 2 + 3, (32 + hand[1]) / 2, 4.6, 4), cap((x + 11 + hand[0]) / 2 + 3, (32 + hand[1]) / 2, *hand, 4, 3.4)], CANVAS_, shade=1)
    # Un ancla chica: es lo único que lleva en la mano.
    ax, ay = hand
    d = {"walk": (0, 1), "raise": (-.8, -.6), "swing": (.9, .5)}[mode]
    ex, ey = ax + d[0] * 13, ay + d[1] * 13
    c.part([cap(ax, ay, ex, ey, 1.6)], STEEL, shade=0)
    c.part([cap(ex, ey, ex - d[1] * 7 - d[0] * 4, ey + d[0] * 7 - d[1] * 4, 1.9, 1), cap(ex, ey, ex + d[1] * 7 - d[0] * 4, ey - d[0] * 7 - d[1] * 4, 1.9, 1)], STEEL, shade=0)
    c.part([ell(ax, ay, 3.6)], LEAD, shade=0)
    c.part([box(x - 11, 24 + bob, x + 12, 30 + bob)], BRASS, shade=1)
    c.part([ell(x + 1, 15 + bob, 13, 12.6)], COPPER, shade=6)
    c.part([ell(x + 5, 16 + bob, 8.6, 8.6)], BRASS, shade=1)
    glass = c.part([ell(x + 5, 16 + bob, 6.6, 6.6)], "#1E3448", shade=0)
    c.flat([poly((x - 4, 15 + bob + (1 if i % 2 else 0)), (x + 14, 15 + bob - (1 if i % 2 else 0)), (x + 14, 26), (x - 4, 26))], "#4EA8C0", glass)
    c.flat([cap(x + 1, 11 + bob, x + 3, 10 + bob, .9)], HOT, glass)
    c.part([cap(x - 9, 6 + bob, x - 16, 2 + bob, 2.2)], RUBBER, shade=0)
    c.rivets([(x - 8, 27 + bob), (x, 27 + bob), (x + 8, 27 + bob)], BRASS)
    return c.outline().image()


def angler(mode="swim", i=0):
    """Pez farol: la lámpara es más grande que lo que piensa."""
    c = Canvas(66, 56)
    on, s = mode == "swim", (0, 2, -2)[i % 3]
    body, belly = "#4A4A78" if on else "#3A3C58", "#8A7AA8" if on else "#5E5A78"
    c.part([poly((16, 34), (3, 25 + s), (6, 35), (3, 45 - s))], tint(body, .1), shade=1)
    c.part([ell(29, 34, 17, 13.6)], body, shade=6)
    c.part([ell(33, 41, 11, 5.6)], belly, shade=1)
    c.part([poly((22, 22), (28, 13 + s * .5), (33, 22))], tint(body, .1), shade=1)
    c.part([poly((24, 37), (17, 45 + s), (28, 43))], belly, shade=1)
    # La boca, siempre un poco abierta.
    c.flat([poly((36, 34), (47, 31), (47, 41), (39, 44), (34, 40))], "#241A34")
    for k, (tx, ty, d) in enumerate(((38, 34, 5), (42, 33, 6), (45.6, 32, 5), (38, 43, -4), (42, 42.6, -5), (45, 41, -4))):
        c.flat([poly((tx - 1.3, ty), (tx + 1.3, ty), (tx, ty + d))], "#F4ECD8")
    c.part([ell(34, 26, 4.6)], "#F0E8C0" if on else "#9A94A0", shade=1)
    c.dot(35, 25, INK, 3, 3)
    c.crease([cap(18, 28, 20, 40, .7), cap(23, 25, 24, 43, .6)], body)
    lx, ly = 52, 15 + s * .6
    c.part([cap(30, 21, 36, 9 + s * .3, 1.3), cap(36, 9 + s * .3, 45, 6 + s * .4, 1.2), cap(45, 6 + s * .4, lx, ly - 5, 1.1)], tint(body, -.1), shade=0)
    c.part([box(lx - 3, ly - 7, lx + 3, ly - 3)], BRASS, shade=0)
    c.part([ell(lx, ly, 5.6)], LIT if on else "#54606E", shade=1)
    if on:
        c.flat([ell(lx, ly, 3.2)], HOT)
    return c.outline().image()


def warder(mode="walk", i=0):
    """Guardia de fila: gorra, silbato y un escudo que dice hasta dónde llega el cupo."""
    c = Canvas(84, 66)
    x, float_ = 38, mode == "float"
    s = (5, 0, -5, 0)[i % 4] if mode == "walk" else 0
    bob = i % 2 if mode in ("walk", "float") else 0
    lean = {"raise": -4, "bash": 7}.get(mode, 0)
    for dx, d in ((-6, -s), (6, s)):
        if float_:
            c.part([cap(x + dx, 46, x + dx - 3 + (-1) ** i * 2, 56, 3.4, 2.8), ell(x + dx - 3 + (-1) ** i * 2, 59, 4.4, 3)], STEEL, shade=1)
        else:
            c.part([cap(x + dx + lean * .3, 46 + bob, x + dx + d * .7, 57, 3.8, 3.2)], STEEL, shade=1)
            c.part([box(x + dx + d * .7 - 5, 57, x + dx + d * .7 + 7, 62)], LEAD, shade=1)
    c.part([poly((x - 11 + lean, 25 + bob), (x + 11 + lean, 25 + bob), (x + 9 + lean * .3, 47 + bob), (x - 9 + lean * .3, 47 + bob))], "#8A4A48", shade=5)
    c.part([box(x - 10 + lean * .4, 42 + bob, x + 10 + lean * .4, 46 + bob)], INK, shade=0)
    c.dot(x - 1 + lean * .4, 43 + bob, BRASS, 4, 2)
    for k in range(3):
        c.dot(x + lean * .7, 28 + k * 4 + bob, BRASS, 2, 2)
    hx, hy = x + 1 + lean, 15 + bob
    c.part([ell(hx, hy + 1, 9.4, 9)], STEEL, shade=4)
    c.flat([box(hx + 1, hy - 1, hx + 10, hy + 3)], INK)
    c.flat([box(hx + 4, hy, hx + 8, hy + 2)], CORAL if mode != "float" else "#6A6A7A")
    c.part([poly((hx - 11, hy - 5), (hx - 9, hy - 12), (hx + 8, hy - 13), (hx + 11, hy - 5))], "#8A4A48", shade=2)
    c.part([cap(hx - 6, hy - 4, hx + 14, hy - 4, 1.6)], INK, shade=0)
    c.dot(hx + 1, hy - 10, BRASS, 3, 3)
    # El escudo: casi una puerta.
    sx = x + {"raise": 9, "bash": 28, "float": 20}.get(mode, 17)
    sy = 18 + bob + {"raise": -3, "float": -6}.get(mode, 0)
    c.part([cap(x + 8 + lean, 31 + bob, sx + 1, sy + 20, 3.6, 3)], STEEL, shade=1)
    c.part([poly((sx, sy), (sx + 12, sy - 2), (sx + 13, sy + 36), (sx + 6, sy + 42), (sx, sy + 37))], "#D8C08A", shade=3)
    c.part([box(sx + 2, sy + 8, sx + 11, sy + 17)], "#22303E", shade=1)
    c.flat([cap(sx + 3, sy + 24, sx + 10, sy + 23, .7), cap(sx + 3, sy + 27, sx + 10, sy + 26, .7), cap(sx + 3, sy + 30, sx + 8, sy + 29.4, .7)], "#8A4A48")
    return c.outline().image()


def signal(mode="idle", i=0):
    """Medusa de señal: una bocina que se soltó de su torre y sigue avisando."""
    c = Canvas(48, 64)
    puff = (0, 1.4, 2, 1)[i % 4] if mode == "idle" else 2.6 + i
    hot = mode == "warn"
    for k in range(5):
        x = 12 + k * 6
        for j in range(4):
            y = 28 + j * 7
            c.flat([cap(x + sin(j * 1.2 + i * 1.5 + k) * 2.4, y, x + sin((j + 1) * 1.2 + i * 1.5 + k) * 2.4, y + 7, 1.1 - j * .15)], (CORAL, "#C88AC0", "#8AC8E0")[k % 3])
    c.part([poly((24 - 15 - puff, 30), (24 - 12, 14), (24 - 5, 6), (24 + 5, 6), (24 + 12, 14), (24 + 15 + puff, 30), (24, 34))], "#A888C8" if not hot else "#E89A90", shade=6)
    c.crease([cap(18, 9, 12, 29, .8), cap(24, 7, 24, 31, .8), cap(30, 9, 36, 29, .8)], "#A888C8")
    c.part([ell(24, 31, 15 + puff, 4.4)], VIOLET, shade=1)
    c.flat([ell(24, 31, 10 + puff * .6, 2.6)], INK)
    c.flat([ell(24, 31, 4, 1.4)], LIT if hot else "#5E8AA0")
    c.part([ell(24, 5, 5, 3.6)], BRASS, shade=0)
    return c.outline().image()


def porter(mode="walk", i=0):
    """Cangrejo de carga: cabeza abajo, prendido del techo, con un bulto que no es suyo."""
    c = Canvas(72, 58)
    x, s = 36, (0, 2, 0, -2)[i % 4]
    shell = "#C86A4A"
    for d in (-1, 1):
        for k in range(3):
            kx = x + d * (15 + k * 6)
            c.part([cap(x + d * (8 + k * 3), 18, kx + s * (-1) ** k, 12 - k, 2.2, 1.8), cap(kx + s * (-1) ** k, 12 - k, kx + d * 2 + s * (-1) ** k, 1.6, 1.8, 1.2)], tint(shell, -.12), shade=1)
    c.part([ell(x, 19, 17, 10.6)], shell, shade=6)
    c.part([box(x - 11, 11, x + 11, 15)], LEAD, shade=1)
    for d in (-1, 1):
        c.part([cap(x + d * 5, 27, x + d * 6, 32, 1.3)], shell, shade=0)
        c.part([ell(x + d * 6, 33, 2.8)], "#F4ECD8", shade=0)
        c.dot(x + d * 6, 33, INK, 2, 2)
    grip = {"walk": 0, "drop": 5 + i, "bare": 9}[mode]
    for d in (-1, 1):
        c.part([cap(x + d * 14, 24, x + d * (13 + grip * .7), 36, 2.6, 2.4)], shell, shade=1)
        c.part([ell(x + d * (12 + grip), 40, 5, 4.4)], shell, shade=1)
        c.flat([poly((x + d * (9 + grip), 42), (x + d * (6 + grip), 47), (x + d * (12 + grip), 44))], tint(shell, .1))
    if mode != "bare":
        c.part([box(x - 9, 37, x + 9, 53)], "#8A6A4A", shade=4)
        c.crease([cap(x - 9, 45, x + 9, 45, .8)], "#8A6A4A")
        c.flat([cap(x, 37, x, 53, 1)], "#C8B088")
    return c.outline().image()


def bundle():
    c = Canvas(26, 26)
    c.part([box(4, 4, 22, 21)], "#8A6A4A", shade=4)
    c.crease([cap(4, 12, 22, 12, .8)], "#8A6A4A")
    c.flat([cap(13, 4, 13, 21, 1)], "#C8B088")
    return c.outline().image()


def sunken_foes() -> dict:
    out = {}
    for name, draw, modes in (
        ("wire", wire, {"swim": 4, "warn": 2, "rush": 2, "flop": 2}), ("diver", diver, {"walk": 4, "raise": 2, "swing": 1, "slump": 2}),
        ("angler", angler, {"swim": 3, "dark": 2}), ("warder", warder, {"walk": 4, "raise": 1, "bash": 1, "float": 2}),
        ("signal", signal, {"idle": 4, "warn": 2}), ("porter", porter, {"walk": 4, "drop": 2, "bare": 4})):
        out |= {f"{name}/{mode}/{i}": draw(mode, i) for mode, n in modes.items() for i in range(n)}
    out["fx/bundle/0"] = bundle()
    return out


if __name__ == "__main__":
    show(sunken_foes(), "/tmp/foes11.png")
