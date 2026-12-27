"""Capítulo 12: la casa Vantorre por dentro y el cielo que se ve desde ella cuando ya no hay humo."""
from math import cos, pi, sin

import numpy as np

from .inside import arch, beam, coil, column, curtain, lamp, opening, shelf, wall
from .matter import bricks, grain, panels, planks, rough, round_, tiles
from .noise import H, W
from .plane import Plane, line, mix, oval, poly, rect
from .sky import Sky
from .prologue import town
from .works import box, stack, window

GOLD, CREAM = "#D8A850", "#F4E6C8"


def hills(p, seed, base, color, tall, light=0, step=8):
    rng = np.random.default_rng(seed)
    a, b = rng.uniform(0, 6, 2)
    pts = [(x, base - tall * (.55 + .3 * sin(x / 91 + a) + .15 * sin(x / 37 + b))) for x in range(-8, W + 16, step)]
    p.part(poly((-10, H), *pts, (W + 16, H)), color, lambda u, v: light + .12 - .5 * v, grain(seed, 60, .08), rim=.3)


def chimneys(p, base, color, spots):
    """Las ocho chimeneas, frías."""
    for x, tall, w in spots:
        stack(p, x, base, base - tall, w, color, -.05, "#8A4A48")


def flutes(p, x, w, color, top, bottom, light=0):
    """Pilastra con estrías y capitel dorado."""
    p.part(rect(x, top, w, bottom - top), color, lambda u, v: light + round_(u, v) * .5 - .16 * v)
    for k in range(1, 5):
        p.part(rect(x + w * k / 5, top + 14, 1, bottom - top - 24), color, light - .3)
    for y, h in ((top, 8), (bottom - 9, 9)):
        p.part(rect(x - 4, y, w + 8, h), GOLD, lambda u, v: light + .2 - .4 * v, rim=.4)


def damask(p, color, seed, motif, light=0, bottom=250, cell=32):
    """Papel de pared con un dibujo que se repite."""
    wall(p, color, grain(seed, 80, .05), light, -.2, -.3, seed)
    for r in range(int(bottom // cell) + 1):
        for k in range(-1, int(W // cell) + 2):
            x, y = k * cell + (r % 2) * cell / 2, r * cell + 10
            p.part(poly((x, y - 9), (x + 6, y), (x, y + 9), (x - 6, y)), motif, .02, alpha=.5)
            p.part(oval(x, y, 2.2), motif, .2, alpha=.6)


def wainscot(p, y, color, light=0, cell=40):
    """Zócalo de madera con recuadros."""
    p.part(rect(0, y, W, H - y), color, lambda u, v: light - .3 * v, planks(9, .04, 77, True))
    p.part(rect(0, y, W, 5), GOLD, lambda u, v: light + .1 - .3 * v, rim=.3)
    for x in range(6, W, cell):
        p.part(rect(x, y + 14, cell - 10, 46), color, light - .16)
        p.part(rect(x + 2, y + 16, cell - 14, 42), color, lambda u, v: light + .08 - .2 * v, rim=.2)


def chandelier(p, x, y, r, lit=True, light=0):
    p.part(line([(x, 0), (x, y - 12)], .8), GOLD, light - .2)
    p.part(oval(x, y, r, r * .2), GOLD, lambda u, v: light + .3 - .6 * v, rim=.3)
    p.part(oval(x, y - 12, r * .5, r * .13), GOLD, lambda u, v: light + .3 - .6 * v, rim=.3)
    for k in range(7):
        a = x - r + k * r / 3
        p.part(rect(a - 1.4, y - 9, 3, 8), CREAM, light + .1)
        p.part(poly((a, y + 3), (a + 2.4, y + 8), (a, y + 13), (a - 2.4, y + 8)), "#D8F0F4", .2)
        if lit:
            p.part(oval(a, y - 12, 1.6, 2.6), "#FFF4C8", .5)
    if lit:
        p.glow(x, y - 6, r * 3.6, "#FFD890", .36)


def funicular():
    """La subida: Cogsend y las fábricas quedan abajo, y por primera vez no hay humo."""
    sky = Sky([(0, "#4A5E9A"), (90, "#8A84B8"), (190, "#E8A890"), (270, "#F8D0A0"), (360, "#F0C8A8")], 611, 12)
    sky.stars(60, 90)
    sky.clouds(60, 190, "#FFE4C8", "#E0A8A0", "#9A7CA0", .36, 6, 3.4, 612)
    back = sky.plane()
    hills(back, 613, 330, "#7A6A98", 74, .1)
    far = Plane("#FFE0C0", "#3A2850", 1)
    chimneys(far, 330, "#6E5A80", ((44, 96, 13), (120, 124, 15), (178, 84, 12), (266, 116, 14), (352, 92, 13), (430, 132, 16), (508, 88, 12), (590, 110, 14)))
    hills(far, 614, 352, "#5E4C74", 40, .05)
    rng = np.random.default_rng(615)
    for k in range(46):   # Los techos de Cogsend, muy chicos.
        x, y = rng.uniform(0, W), 332 + rng.uniform(0, 22)
        far.part(poly((x, y), (x + 5, y - 5), (x + 10, y), (x + 10, y + 7), (x, y + 7)), ("#8A5A58", "#6A5A7A", "#A0785A")[k % 3], .1, rim=.3)
        if k % 3 == 0:
            far.part(rect(x + 4, y + 2, 2, 2), "#FFE8A0", .3)
    far.veil("#E0A8A0", np.clip((np.arange(H) - 240) / 300, 0, .3))
    near = Plane("#FFD8B0", "#1C1230", 1)
    near.part(line([(0, 300), (W, 60)], 1.2), "#2E2440", .1)
    near.part(line([(0, 322), (W, 82)], .8), "#2E2440", 0)
    for x in (80, 400):
        y = 300 - x * .375
        near.part(poly((x - 5, y), (x + 5, y), (x + 13, H), (x - 13, H)), "#3A2E4E", lambda u, v: .1 + round_(u, v) * .4)
        for r in range(int(y) + 20, H, 24):
            near.part(line([(x - 11, r + 20), (x + 11, r)], 1), "#4E4064", 0)
        near.part(oval(x, y + 6, 9), "#5A4A70", .1, rim=.4)
    return {"sky": back, "far": far, "near": near}


def hall12():
    """El Vestíbulo: columnas, una escalera doble al fondo y todo encendido para nadie."""
    back = Plane("#FFE8B8", "#241026", 1)
    damask(back, "#8A4450", 621, "#B4685E", .06)
    for x in (60, 300, 540):   # Ventanales con el cielo limpio.
        arch(back, x + 20, 236, 92, 176, "#C89A58", 7, .1)
        back.part(opening(x + 20, 236, 80, 164), "#5E86C0", lambda u, v: .36 - .4 * v)
        for a in (-20, 0, 20):
            back.part(line([(x + 20 + a, 76), (x + 20 + a, 236)], 1), "#C89A58", .1)
        for y in (120, 170):
            back.part(line([(x - 20, y), (x + 60, y)], 1), "#C89A58", .1)
        back.glow(x + 20, 150, 90, "#BFE0F4", .16)
    wainscot(back, 252, "#5E2E38", 0)
    far = Plane("#FFE0A8", "#1A0C1E", 1)
    for s in (-1, 1):   # La escalera, con dos brazos que nunca se juntan.
        for k in range(11):
            x, y = 320 + s * (52 + k * 21), 214 + k * 12
            far.part(rect(min(x, x + s * 22), y, 23, H - y), "#A87A5C", lambda u, v: .16 - .9 * v, rim=.4)
            far.part(line([(x + s * 11, y), (x + s * 11, y - 24)], 1.2), GOLD, .1)
        far.part(line([(320 + s * 52, 188), (320 + s * 284, 320)], 2.4), GOLD, .2)
    far.part(rect(262, 206, 116, 12), "#B88A68", .2, rim=.4)
    for x in (160, 480):
        chandelier(far, x, 88, 34)
    near = Plane("#E8B878", "#0C0510", 1)
    for x in (2, 210, 402, 612):
        flutes(near, x, 26, "#5A3440", 0, H, -.1)
    return {"sky": back, "far": far, "near": near}


def garden():
    """Los Jardines: una cúpula de vidrio, y afuera un mundo gris."""
    sky = Sky([(0, "#8AB8D8"), (120, "#BFD8E0"), (230, "#D8D0C8"), (360, "#B0A8B0")], 631, 10)
    sky.clouds(30, 150, "#F4F8F8", "#C8D0D8", "#98A0B0", .4, 6, 3, 632)
    back = sky.plane()
    chimneys(back, 280, "#A098A8", ((70, 78, 9), (190, 96, 10), (330, 70, 9), (470, 92, 10), (590, 80, 9)))
    hills(back, 633, 300, "#9A94A4", 44)
    far = Plane("#F0FFE8", "#1E3A44", 1)
    for k in range(9):   # Las costillas de la cúpula.
        a = pi * k / 8
        far.part(line([(320 + cos(a) * 420 * t, 330 - sin(a) * 330 * t) for t in (.5, .75, 1)], 1.4), "#E8F0E8", .2)
    for r in (.62, .82, 1):
        far.part(line([(320 + cos(pi * j / 40) * 420 * r, 330 - sin(pi * j / 40) * 330 * r) for j in range(41)], 1.3), "#E8F0E8", .16)
    rng = np.random.default_rng(634)
    for k in range(13):   # Copas de árboles, todas a la misma altura.
        x = k * 54 - 10
        far.part(rect(x + 20, 270, 6, 60), "#6A5040", 0)
        for j in range(5):
            far.part(oval(x + 23 + rng.uniform(-12, 12), 252 + rng.uniform(-14, 14), rng.uniform(15, 22)), "#5E9A62", lambda u, v: .4 - .9 * v, rough(635 + k, 60, .3))
    far.part(rect(0, 306, W, 54), "#4A8252", lambda u, v: .14 - .5 * v, rough(636, 90, .2), rim=.4)
    far.veil("#DCEBE0", np.full(H, .1))
    near = Plane("#E8FFD0", "#0E2430", 1)
    near.part(rect(0, 336, W, 24), "#2E5E44", lambda u, v: .1 - .4 * v, rough(637, 90, .24), rim=.4)
    for x in (90, 410):   # Setos cortados en cubo.
        near.part(rect(x, 292, 62, 50), "#356A4A", lambda u, v: .14 - .5 * v, rough(638 + x, 80, .26), rim=.5)
        near.part(oval(x + 31, 282, 20), "#3E7A52", lambda u, v: .36 - .9 * v, rough(639 + x, 80, .26))
    for x in (250, 570):
        near.part(line([(x, H), (x, 280)], 2), "#8AA0A0", .1)
        near.part(oval(x, 276, 7), "#FFF4D0", .3)
        near.glow(x, 276, 40, "#FFF0C0", .3)
    return {"sky": back, "far": far, "near": near}


def library():
    """La Biblioteca: ocho fábricas encuadernadas, hasta donde da la vista."""
    back = Plane("#FFD8A0", "#140C14", 1)
    wall(back, "#4A342E", planks(12, .06, 641, True), 0, -.3, -.4, 641)
    rng = np.random.default_rng(642)
    colors = ("#7A3A38", "#3E5A5E", "#6A5A34", "#4A3E62", "#8A5A3A", "#2E4A44")
    for x in range(-10, W, 108):
        back.part(rect(x, 0, 98, 330), "#3A2822", lambda u, v: .04 - .2 * v, rim=.2)
        for r in range(11):
            y = 26 + r * 28
            back.part(rect(x + 4, y, 90, 3), "#8A6242", .1, rim=.3)
            k = x + 6
            while k < x + 90:
                w, h = rng.uniform(3, 7), rng.uniform(15, 22)
                back.part(rect(k, y - h, w, h), colors[rng.integers(0, 6)], lambda u, v: .1 + round_(u, v) * .3 - .2 * v)
                if w > 4.6:
                    back.part(rect(k + 1, y - h + 4, w - 2, 1.4), GOLD, 0)
                k += w + .6
    far = Plane("#FFD090", "#100810", 1)
    for x in (52, 268, 484):   # Mesas con lámpara verde.
        far.part(rect(x, 300, 104, 7), "#7A5238", .1, rim=.4)
        for d in (6, 92):
            far.part(rect(x + d, 306, 6, 54), "#5E3E2C", 0)
        far.part(rect(x + 50, 282, 3, 18), GOLD, .1)
        far.part(poly((x + 38, 284), (x + 65, 284), (x + 59, 274), (x + 44, 274)), "#3E8A62", .2, rim=.4)
        far.glow(x + 51, 290, 66, "#FFE8A0", .42)
    for x in (190, 420):   # Escaleras con ruedas.
        for d in (0, 16):
            far.part(line([(x + d, 40), (x + d + 34, H)], 1.6), "#A87A4E", .1)
        for r in range(12):
            q = 50 + r * 26
            far.part(line([(x + (q - 40) * .106, q), (x + 16 + (q - 40) * .106, q)], 1.2), "#A87A4E", 0)
    near = Plane("#E8B070", "#060308", 1)
    for x in (-16, 296, 600):
        near.part(rect(x, 0, 48, H), "#2A1C1C", lambda u, v: .04 + round_(u, v) * .3, planks(8, .06, 643, True), rim=.2)
        near.part(rect(x - 3, 60, 54, 6), "#5A3E2C", .1, rim=.3)
        near.part(rect(x - 3, 230, 54, 6), "#5A3E2C", .1, rim=.3)
    return {"sky": back, "far": far, "near": near}


def kitchen():
    """Las Cocinas: azulejos, cobre y doscientos platos."""
    back = Plane("#FFF0D0", "#2A1828", 1)
    wall(back, "#C8B8A0", tiles(20, .05, 651, .12), .04, -.2, -.3, 651)
    back.part(rect(0, 100, W, 9), "#5E8AA0", lambda u, v: .2 - .4 * v, rim=.3)
    for x in range(-6, W, 30):
        back.part(poly((x, 100), (x + 15, 92), (x + 30, 100)), "#5E8AA0", .1)
    for x in (34, 262, 490):   # Hornos de ladrillo encendidos.
        box(back, x, 330, 116, 130, "#9A5A48", bricks(14, 7, .1, 652, .2), 0, .3, 0, .3)
        arch(back, x + 58, 316, 74, 72, "#6A3A34", 8, 0, bricks(9, 7, .08, 653))
        back.part(opening(x + 58, 316, 58, 58), "#FF9A4A", lambda u, v: -.2 + .7 * v)
        back.part(poly((x + 38, 316), (x + 46, 290), (x + 54, 306), (x + 62, 284), (x + 72, 304), (x + 78, 316)), "#FFE48A", .3)
        back.glow(x + 58, 296, 84, "#FFA050", .5)
        back.part(poly((x + 14, 200), (x + 102, 200), (x + 84, 0), (x + 32, 0)), "#B8A48C", lambda u, v: .06 + round_(u, v) * .3, tiles(20, .04, 654))
    far = Plane("#FFE0B0", "#1C0E18", 1)
    rng = np.random.default_rng(655)
    far.part(rect(0, 46, W, 4), "#4A3440", .1, rim=.4)
    for k in range(15):   # Ollas de cobre colgadas.
        x, r = 18 + k * 43, rng.uniform(9, 16)
        far.part(line([(x, 50), (x, 62)], .8), "#4A3440", 0)
        far.part(rect(x - r, 62, r * 2, r * 1.3), "#C8743E", lambda u, v: .16 + round_(u, v) * .6, rim=.4)
        far.part(line([(x + r, 66), (x + r + 10, 64)], 1.4), "#8A4A34", 0)
    for x in (150, 380, 600):   # Pilas de platos.
        far.part(rect(x - 34, 300, 70, 60), "#8A6248", lambda u, v: .06 - .3 * v, planks(9, .05, 656), rim=.4)
        for j in range(3):
            n = 9 + (j * 5 + x) % 7
            for r in range(n):
                far.part(oval(x - 20 + j * 20, 299 - r * 3, 9, 2.2), "#F4F0E8", .2 - .1 * (r % 2), rim=.3)
    near = Plane("#E8B890", "#0A0408", 1)
    beam(near, -4, 16, "#4A2E2E", 0, planks(8, .06, 657))
    for x in (0, 316, 610):
        column(near, x, 28, "#5A3A38", -.06, 0, H, bricks(13, 8, .08, 658, .2), 12)
    return {"sky": back, "far": far, "near": near}


def salon():
    """El Salón: espejos que se miran entre sí."""
    back = Plane("#FFF0D8", "#2A1840", 1)
    damask(back, "#6A5490", 661, "#9A84BC", .08)
    for x in range(14, W, 126):   # Espejos altos que devuelven más arañas.
        arch(back, x + 46, 268, 92, 214, GOLD, 8, .1)
        back.part(opening(x + 46, 268, 78, 202), "#A8B8DC", lambda u, v: .36 - .5 * v)
        back.part(poly((x + 14, 266), (x + 30, 266), (x + 74, 90), (x + 62, 76)), "#F0F8FF", 0, alpha=.24)
        for k in range(5):
            back.part(oval(x + 30 + k * 8, 134 + (k % 2) * 3, 1.6), "#FFF4C8", .4)
        back.glow(x + 46, 134, 40, "#FFE8B0", .4)
    back.part(rect(0, 280, W, 80), "#4A3864", lambda u, v: .1 - .4 * v, rim=.4)
    for x in range(0, W, 40):
        back.part(poly((x, 300), (x + 20, 300), (x + 8, H), (x - 18, H)), "#6A5488", .06)
    far = Plane("#FFE8B8", "#1A0C28", 1)
    for x in (110, 330, 550):
        chandelier(far, x, 70, 44, True, .06)
    for k in range(9):   # Sillas contra la pared. Trescientas, y ninguna tibia.
        x = 20 + k * 72
        far.part(rect(x, 292, 18, 26), "#A84A5E", lambda u, v: .16 - .3 * v, rim=.4)
        far.part(rect(x - 2, 316, 22, 5), GOLD, .1)
        for d in (0, 16):
            far.part(rect(x + d, 320, 2, 22), GOLD, -.1)
    near = Plane("#E8C8F0", "#08040E", 1)
    for x in (-24, 286, 600):
        curtain(near, x, 0, 64, 330, "#5E2E5A", 0, True, 1 if x < 300 else -1)
    near.part(rect(0, 0, W, 14), "#4A2448", .1, rim=.4)
    for x in range(0, W, 16):
        near.part(oval(x + 8, 14, 8, 6), "#4A2448", .06, rim=.4)
    return {"sky": back, "far": far, "near": near}


def nursery():
    """La misma casa, de noche y más grande: así se ve cuando se tienen nueve años."""
    back = Plane("#9AB0E8", "#060818", 1)
    damask(back, "#26305A", 671, "#3A4A7E", -.04, 250, 44)
    arch(back, 470, 250, 124, 200, "#4A5688", 8, 0)   # Una ventana con luna.
    back.part(opening(470, 250, 110, 188), "#4A6AB0", lambda u, v: .3 - .4 * v)
    back.part(oval(490, 118, 17), "#F0F0DC", .3)
    back.glow(490, 118, 90, "#C8D8F8", .5)
    for a in (-18, 18):
        back.part(line([(470 + a, 66), (470 + a, 250)], 1.4), "#4A5688", 0)
    back.part(poly((416, 252), (524, 252), (446, H), (270, H)), "#8AA8E0", 0, alpha=.12)
    wainscot(back, 262, "#1C2348", 0, 52)
    far = Plane("#8AA0D8", "#04050E", 1)
    # Sombras demasiado altas: un ropero, una silla, algo con cuernos que es un perchero.
    far.part(rect(60, 60, 104, 300), "#141A38", lambda u, v: .08 - .2 * v, rim=.3)
    far.part(rect(110, 70, 2, 280), "#2A3460", .1)
    far.part(line([(270, H), (270, 130)], 3), "#141A38", .1)
    for s in (-1, 1):
        far.part(line([(270, 150), (270 + s * 26, 120), (270 + s * 34, 96)], 2.4), "#141A38", .1)
    near = Plane("#7A90C8", "#010208", 1)
    curtain(near, -20, 0, 70, 340, "#10142C", 0, True, 1)
    curtain(near, 590, 0, 70, 340, "#10142C", 0, True, -1)
    return {"sky": back, "far": far, "near": near}


def senate():
    """El Ala del Senescal: mapas, columnas y ninguna silla para las visitas."""
    back = Plane("#FFD0A0", "#1A0A14", 1)
    damask(back, "#5E2A34", 681, "#7E3E42", .02)
    for x in (70, 290, 510):   # Los mapas, uno por ciudad, con la misma flecha.
        back.part(rect(x - 6, 74, 112, 82), GOLD, .06, rim=.4)
        back.part(rect(x, 80, 100, 70), "#D8C49A", lambda u, v: .1 - .24 * v, grain(682, 30, .12))
        rng = np.random.default_rng(683 + x)
        for k in range(3):
            back.part(oval(x + rng.uniform(20, 80), 80 + rng.uniform(16, 54), rng.uniform(8, 18), rng.uniform(6, 12)), "#A89068", -.06)
        back.part(line([(x + 14, 138), (x + 40, 112), (x + 76, 104)], 1.8), "#A83A3A", .1)
        back.part(poly((x + 72, 97), (x + 86, 102), (x + 74, 111)), "#A83A3A", .1)
        back.glow(x + 50, 70, 70, "#FFD890", .3)
    wainscot(back, 240, "#3E1C26", 0)
    far = Plane("#FFC890", "#12060E", 1)
    for x in (190, 420):
        flutes(far, x, 34, "#6A3A40", 0, H, 0)
    for x in (30, 610):
        lamp(far, x, 118, GOLD, "#FFD890", 0, 0, .5, 84)
    near = Plane("#D89870", "#050205", 1)
    for x in (-18, 598):
        curtain(near, x, 0, 60, 344, "#4A1822", 0, True, 1 if x < 300 else -1)
    return {"sky": back, "far": far, "near": near}


def core12():
    """El Núcleo: todo es liso, y nada tiene una marca de uso."""
    back = Plane("#FFF8E0", "#3A3460", 1)
    wall(back, "#C8C8DC", panels(80, 60, .03, 691, False, .14), .1, -.2, -.24, 691)
    for r, t in ((172, .02), (140, .1), (106, .18), (72, .3)):
        back.part(oval(320, 176, r), "#D8D4E8", lambda u, v, t=t: t + .1 - .3 * v, rim=.3)
        back.part(oval(320, 176, r - 5), "#B0AECC", lambda u, v, t=t: t - .1 * v)
    back.glow(320, 176, 230, "#FFF0C0", .5)
    for k in range(24):
        a = k * pi / 12
        back.part(line([(320 + cos(a) * 178, 176 + sin(a) * 178), (320 + cos(a) * 420, 176 + sin(a) * 420)], .8), "#A09CC0", 0)
    far = Plane("#FFF4D0", "#2A2450", 1)
    for x in (40, 130, 500, 590):
        coil(far, x, -10, H, 13, "#8A86B0", "#D8A850", 0, 12)
        far.glow(x, 180, 60, "#FFE8A0", .2)
    near = Plane("#E8E0FF", "#0E0A24", 1)
    near.part(rect(0, 344, W, 16), "#5A5684", .1, rim=.5)
    near.part(rect(0, 0, W, 10), "#5A5684", 0, rim=.3)
    return {"sky": back, "far": far, "near": near}


def unlit():
    """El mismo pasillo de siempre, sin una luz."""
    back = Plane("#5A6A9A", "#04040C", 1)
    damask(back, "#1C1A30", 701, "#26243E", -.1)
    for x in (100, 330, 560):
        back.part(rect(x - 34, 90, 68, 170), "#12101E", 0, rim=.2)
        back.part(oval(x + 22, 178, 2.4), "#4A4660", .1)
    wainscot(back, 262, "#14121F", -.1)
    near = Plane("#4A5A8A", "#010104", 1)
    for x in (4, 214, 424, 610):
        flutes(near, x, 24, "#0E0C18", 0, H, -.2)
    return {"sky": back, "near": near}


def office12():
    """El Despacho: ocho chimeneas frías y otro cielo."""
    sky = Sky([(0, "#2A3470"), (90, "#5A5A9A"), (180, "#B88AA0"), (250, "#F0B898"), (360, "#E8B0A0")], 711, 10)
    sky.stars(150, 170)
    sky.clouds(120, 230, "#F8D8C0", "#C898A8", "#7A6A9A", .28, 6, 3.6, 712)
    back = sky.plane()
    hills(back, 713, 300, "#6A5A8A", 50)
    chimneys(back, 286, "#4E4470", ((66, 100, 12), (138, 122, 13), (214, 92, 11), (288, 116, 13), (362, 98, 12), (438, 126, 14), (512, 90, 11), (584, 112, 13)))
    far = Plane("#FFD8B0", "#1C0E20", 1)
    for x in range(-20, W, 132):   # El ventanal, de pared a pared.
        far.part(rect(x, 0, 14, 290), "#6A4038", lambda u, v: round_(u, v) * .5, rim=.3)
        far.part(line([(x + 73, 0), (x + 73, 280)], 1.4), "#6A4038", .1)
    for y in (0, 86, 182):
        far.part(rect(0, y, W, 7), "#6A4038", lambda u, v: .2 - .4 * v, rim=.3)
    far.part(rect(0, 280, W, 80), "#4A2C30", lambda u, v: .1 - .4 * v, planks(9, .05, 714, True), rim=.4)
    far.part(rect(0, 278, W, 5), GOLD, .1, rim=.4)
    near = Plane("#E8B088", "#08040A", 1)
    curtain(near, -24, 0, 66, 330, "#6A2A34", 0, True, 1)
    curtain(near, 598, 0, 66, 330, "#6A2A34", 0, True, -1)
    return {"sky": back, "far": far, "near": near}


def dawnyard():
    """El Astillero un año después: los cascos dados vuelta son techos, y donde había cañones hay aspas."""
    sky = Sky([(0, "#5E8AC8"), (110, "#A8C8E0"), (210, "#F8E0B8"), (290, "#F8C898"), (360, "#E8B898")], 721, 10)
    sky.sun(470, 250, 20, "#FFFBE8", "#FFE0A0", 5, .7, 12)
    sky.clouds(50, 170, "#FFF8EC", "#F0D0B8", "#A8A8C8", .34, 6, 3.2, 722)
    back = sky.plane()
    back.part(rect(0, 286, W, 74), "#5E9AB0", lambda u, v: .3 - .4 * v)
    for k in range(40):
        back.part(rect((k * 97) % W, 290 + (k * 13) % 50, 14 + k % 9, 1.2), "#F8F0D8", .1)
    far = Plane("#FFF0C8", "#3A3858", 1)
    for x, s in ((40, 1), (230, .8), (420, 1.1), (570, .9)):
        w = 120 * s
        far.part(poly((x - w * .1, 318), (x + w * .06, 318 - 44 * s), (x + w * .5, 318 - 60 * s), (x + w * .94, 318 - 44 * s), (x + w * 1.1, 318)), "#8A6A5E", lambda u, v: .2 - .5 * v, planks(8, .06, 723), rim=.5)
        far.part(rect(x + w * .4, 296, 18 * s, 22), "#4A3440", 0)
        window(far, x + w * .16, 296, 11, 9, "#FFE090", 1, "#5E4648")
        window(far, x + w * .7, 296, 11, 9, "#FFE090", 1, "#5E4648")
    for x, tall in ((176, 120), (380, 146), (530, 112)):   # Molinos.
        far.part(poly((x - 5, 320), (x + 5, 320), (x + 2, 320 - tall), (x - 2, 320 - tall)), "#B0A8B0", .1)
        for k in range(4):
            a = k * pi / 2 + x
            far.part(line([(x, 320 - tall), (x + cos(a) * 32, 320 - tall + sin(a) * 32)], 2.4), "#F0E8DC", .2)
    far.part(rect(0, 316, W, 44), "#A88A78", lambda u, v: .16 - .4 * v, planks(10, .06, 724), rim=.4)
    near = Plane("#FFE8C0", "#2A2038", 1)
    for x in (20, 330, 600):
        near.part(rect(x, 200, 7, 160), "#6A5058", lambda u, v: round_(u, v) * .6)
        pts = [(x + 3 + k * 30, 206 + 20 * sin(k / 10 * pi)) for k in range(11)]
        near.part(line(pts, .8), "#6A5058", 0)
        for j, (px, py) in enumerate(pts[1:-1]):
            near.part(oval(px, py + 6, 4, 5), ("#F8C860", "#E88A60", "#8AC8B0")[j % 3], .2)
            near.glow(px, py + 6, 18, "#FFE0A0", .3)
    return {"sky": back, "far": far, "near": near}


def townnoon():
    """La plaza al mediodía, sin una sola chimenea encendida: los mismos techos, con luz de día por primera vez."""
    sky = Sky([(0, "#4E86C8"), (130, "#8CB8E0"), (230, "#C8E0EC"), (320, "#F4ECD4")], 731, 10)
    sky.sun(510, 74, 18, "#FFFDF0", "#FFF0B8", 5, .6, 11)
    sky.clouds(60, 200, "#FFFFFF", "#DCE4F0", "#A8B8D4", .3, 6, 3.4, 732)
    planes = town()
    for name, gamma, tint, haze in (("far", .5, (1.02, 1.0, .96), .34), ("mid", .56, (1.06, .98, .86), .1), ("near", .74, (1.04, .98, .88), 0)):
        plane = planes[name]
        lit = np.clip(plane.rgb, 0, 1) ** gamma * np.float32(tint)
        plane.rgb = np.clip(lit * (1 - haze) + np.float32((.78, .86, .94)) * haze, 0, 1)
    return {"sky": sky.plane(), "far": planes["far"], "mid": planes["mid"], "near": planes["near"]}


SCENES = {f.__name__: f for f in (funicular, hall12, garden, library, kitchen, salon, nursery, senate, core12, unlit, office12, dawnyard, townnoon)}
