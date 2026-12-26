"""Capítulo 11: una ciudad de los Hacedores bajo el mar, por dentro y por fuera, apagada y encendida."""
from math import cos, pi, sin

import numpy as np

from .inside import arch, beam, chain, column, lamp, opening, wall
from .matter import bricks, grain, panels, planks, rough, round_, tiles
from .noise import H, W
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import box, window


def shafts(p, color, spots, alpha=.06):
    """Luz que baja del mar, en franjas."""
    for x, w, lean in spots:
        for k in range(3):
            q = w * (1 - k * .28)
            p.part(poly((x - q / 2, 0), (x + q / 2, 0), (x + lean + q, 330), (x + lean - q, 330)), color, 0, alpha=alpha)


def weeds(p, seed, color, base, n, tall):
    """Algas altas en primer plano."""
    rng = np.random.default_rng(seed)
    for k in range(n):
        x, t = (k * W / n + rng.uniform(-14, 14)) % W, rng.uniform(*tall)
        pts = [(x + sin(j * .8 + k) * 6 + j, base - t * j / 9) for j in range(10)]
        p.part(line(pts, 1.6), color, .06)
        for j in range(2, 9, 2):
            px, py = pts[j]
            p.part(poly((px, py), (px + 9 * (-1) ** (j // 2), py - 5), (px + 2, py - 9)), color, -.06)


def row(p, seed, base, widths, heights, color, glass, lit, air, gap=(1.02, 1.3), cell=(9, 14), tex=None, sign=False):
    """Una cuadra de edificios. `lit` es la parte de ventanas encendidas."""
    rng = np.random.default_rng(seed)
    x = -12
    while x < W - 4:
        w, h = rng.uniform(*widths), rng.uniform(*heights)
        body = mix(color, air, rng.uniform(0, .18))
        box(p, x, base, w, h, body, tex, rng.uniform(-.08, .08), .22, .16, .3)
        top = rng.integers(0, 4)
        if top == 0:
            p.part(line([(x + w * .5, base - h), (x + w * .5, base - h - 24)], .8), body, .2)
        elif top == 1:
            p.part(rect(x + w * .2, base - h - 9, w * .5, 9), body, .1, rim=.3)
        elif top == 2:
            p.part(oval(x + w * .45, base - h, w * .34, 12), body, lambda u, v: .3 - .5 * v, rim=.3)
        cw, ch = cell
        for r in range(int((h - 10) // ch)):
            for k in range(int((w * .9 - 6) // cw)):
                on = rng.random() < lit
                wx, wy = x + 5 + k * cw, base - h + 8 + r * ch
                p.part(rect(wx, wy, cw - 4, ch - 6), glass if on else mix(body, "#04101C", .62), (lambda u, v: .2 - .2 * v) if on else 0)
                if on and cw > 10:
                    p.glow(wx + cw * .4, wy + 4, 16, glass, .22)
        if sign and rng.random() < .5:
            sy = base - rng.uniform(50, 90)
            c = ("#B85A5A", "#4E9A94", "#C89A4E")[rng.integers(0, 3)]
            p.part(rect(x + w * .1, sy, w * .7, 15), c, lambda u, v: .1 - .3 * v, rim=.3)
            for k in range(int(w * .7 // 11)):
                p.part(rect(x + w * .1 + 4 + k * 11, sy + 4, 7, 7), "#E8E0C8", -.1)
        x += w * rng.uniform(*gap)


def school():
    """El pasillo de una escuela. El sol que entra por las ventanas es agua."""
    back = Plane("#FFE8C0", "#1C1420", 1)
    wall(back, "#A8886E", tiles(20, .04, 501, .1), .02, -.24, -.3, 501)
    for x in range(20, W, 160):   # Ventanales que dan a la ciudad.
        back.part(rect(x, 44, 104, 118), "#6A4E48", .06, rim=.3)
        back.part(rect(x + 5, 49, 94, 108), "#3E8AA0", lambda u, v: .26 - .5 * v)
        for k in range(5):
            h = 26 + (k * 29 + x) % 44
            back.part(rect(x + 8 + k * 18, 156 - h, 15, h), "#24566E", lambda u, v: .1 - .3 * v)
        back.part(poly((x + 12, 49), (x + 34, 49), (x + 20, 157), (x + 5, 157), (x + 5, 90)), "#CFF4F4", 0, alpha=.2)
        for a, b in (((x + 52, 49), (x + 52, 157)), ((x + 5, 100), (x + 99, 100))):
            back.part(line([a, b], 1.5), "#6A4E48", .1)
        back.part(rect(x - 4, 162, 112, 6), "#7E5E50", .16, rim=.3)
        for k in range(4):   # Plantas que nadie regó, en frascos.
            back.part(rect(x + 10 + k * 25, 152, 9, 10), ("#C86A58", "#5E9A8A", "#D8A850", "#7A7AB0")[k], lambda u, v: round_(u, v) * .7)
    for k in range(27):   # El abecedario, de punta a punta.
        x = 6 + k * W / 27
        back.part(rect(x, 16, 17, 20), ("#D86A58", "#E0AE50", "#5EA08E", "#6A8AC0", "#A878B0")[k % 5], lambda u, v: .06 - .2 * v, rim=.2)
        back.part(rect(x + 5, 21, 7, 9), "#F8F0DC", 0)
    back.part(rect(0, 214, W, 5), "#E0B45A", lambda u, v: .1 - .3 * v, rim=.3)
    back.part(rect(0, 219, W, 141), "#6E8A7E", lambda u, v: .02 - .34 * v, tiles(20, .05, 502, .14))
    back.part(rect(0, 344, W, 16), "#4A3C40", 0, rim=.3)
    for x in (72, 232, 392, 552):
        back.glow(x, 110, 130, "#BFF0F0", .2)
    far = Plane("#FFE8C0", "#140E18", 1)
    rng = np.random.default_rng(503)
    for row_y, seed in ((0, 1), (0, 2)):   # Guirnaldas de papel.
        for k in range(4):
            x0 = k * 160 + seed * 40
            pts = [(x0 + j * 16, row_y + 6 + 26 * sin(j / 10 * pi)) for j in range(11)]
            for j, (px, py) in enumerate(pts):
                far.part(oval(px, py, 5, 4), ("#D86A58", "#E0AE50", "#5EA08E", "#A878B0")[(j + seed) % 4], 0, rim=.3)
                far.part(oval(px, py, 2.6, 2), "#3E3038", 0)
    for k, x in enumerate((110, 270, 430, 590)):   # Un sistema solar de cartón.
        for j, (d, r, c) in enumerate(((0, 8, "#F0B850"), (26, 5, "#5E9AB0"), (-24, 4, "#C86A58"))):
            y = 74 + (k * 19 + j * 23) % 40
            far.part(line([(x + d, 0), (x + d, y)], .4), "#4A3C44", 0)
            far.part(oval(x + d, y + r, r), c, lambda u, v: .4 - 1.2 * np.hypot(u - .36, v - .3))
    near = Plane("#E0C8A0", "#07050A", 1)
    for x in (4, 324):
        column(near, x, 24, "#4E3C44", -.06, 0, H, planks(6, .05, 505, True), 14)
    beam(near, -2, 10, "#4E3C44", -.05)
    for k in range(7):   # Respaldos de sillas muy bajas.
        x = 60 + k * 88 + rng.uniform(-8, 8)
        near.part(rect(x, 330, 26, 9), "#4A3A48", .1, rim=.4)
        near.part(line([(x + 3, 338), (x + 2, 360)], 1.5), "#3A2E3C", .1)
        near.part(line([(x + 23, 338), (x + 24, 360)], 1.5), "#3A2E3C", .1)
    return {"sky": back, "far": far, "near": near}


def avenue():
    """La Avenida: veinte cuadras de vidrieras, y arriba de los techos, el mar."""
    sky = Sky([(0, "#4E9AB0"), (90, "#357C98"), (210, "#22587A"), (360, "#183E5C")], 511, 12)
    back = sky.plane()
    shafts(back, "#C8F4F4", ((150, 70, 80), (330, 44, 60), (520, 86, 90)), .07)
    for k in range(16):   # Un cardumen, lejos.
        x, y = 380 + (k % 6) * 13 + (k // 6) * 7, 62 + (k // 6) * 9 + (k % 3) * 3
        back.part(poly((x, y), (x + 7, y - 2.4), (x + 7, y + 2.4)), "#1E5270", 0)
        back.part(oval(x + 8, y, 3, 1.8), "#1E5270", 0)
    far = Plane("#A8E0EC", "#0A2038", 1)
    row(far, 512, 352, (34, 60), (120, 236), "#2E6884", "#FFE8A0", .035, "#4E94AC", cell=(8, 12), tex=panels(16, 12, .04, 512, False, .08))
    far.veil("#3A7E9A", np.clip((np.arange(H) - 60) / 300, 0, .42)[::-1])
    mid = Plane("#8ACCDC", "#06142A", 1)
    row(mid, 513, 356, (66, 108), (70, 156), "#255470", "#FFE8A0", .05, "#3A7490", gap=(1.1, 1.5), cell=(15, 19), tex=bricks(10, 6, .06, 513, .12), sign=True)
    for x in (92, 252, 412, 572):   # Farolas de la vereda, apagadas.
        mid.part(line([(x, 356), (x, 236), (x + 3, 226), (x + 18, 224)], 2), "#1C4058", .16)
        mid.part(poly((x + 12, 224), (x + 26, 224), (x + 23, 232), (x + 15, 232)), "#3E7088", .1, rim=.3)
    mid.mist("#2E6A84", 288, 360, .5, 514)
    near = Plane("#5E9CB4", "#020A14", 1)
    near.part(rect(0, 344, W, 16), "#102C40", .06, rim=.4)
    weeds(near, 515, "#1E5A5E", 350, 13, (50, 128))
    for x in (180, 500):
        near.part(rect(x - 3, 250, 6, 100), "#123248", lambda u, v: round_(u, v) * .7)
        near.part(rect(x - 12, 226, 24, 26), "#123248", .1, rim=.4)
    return {"sky": back, "far": far, "mid": mid, "near": near}


def shelter():
    """El Refugio: una bóveda para doscientos doce, con las camas numeradas."""
    back = Plane("#FFDCB0", "#140C12", 1)
    wall(back, "#6E5A58", bricks(24, 12, .06, 521, .16), -.02, -.36, -.34, 521)
    for k, (s, hz) in enumerate(((.46, .5), (.66, .3), (.92, .1))):   # Bóvedas que se alejan.
        w, h, base = 260 * s, 280 * s, 300 + k * 18
        for x in (W * .25, W * .75):
            arch(back, x, base, w, h, mix("#8A7068", "#5A4A50", hz), 12 * s, .02 - hz * .2, bricks(12, 8, .06, 522, .14))
    for x in (W * .25, W * .75):
        back.part(opening(x, 300, 118, 126), "#3A2C34", lambda u, v: .1 - .3 * v)
        for r in range(4):   # Al fondo, literas y más literas.
            back.part(rect(x - 50, 206 + r * 22, 100, 2), "#8A7A74", .1)
            for n in range(6):
                back.part(rect(x - 48 + n * 17, 200 + r * 22, 13, 6), ("#4E7A80", "#8A6A5A", "#5E5E84")[(n + r) % 3], -.05, rim=.2)
        back.glow(x, 196, 90, "#FFD090", .34)
    for k in range(10):
        x = 22 + k * 64
        back.part(rect(x, 312, 34, 13), "#C8B090", -.1, rim=.2)
        back.part(rect(x + 6, 316, 6 + (k * 5) % 14, 5), "#8A4A44", 0)
    far = Plane("#FFDCB0", "#0E080C", 1)
    for x in (80, 240, 400, 560):   # Lámparas de jaula.
        lamp(far, x, 78, "#4A3C42", "#FFD890", 0, 0, .44, 62)
    for x in (0, 320):
        column(far, x, 34, "#6A5654", -.06, 0, H, bricks(17, 11, .06, 523, .16), 18)
    for y in (20, 34):
        far.part(rect(0, y, W, 7), "#5E4E52", lambda u, v: .3 - 1.1 * abs(v - .3), rim=.1)
    near = Plane("#C8A080", "#060306", 1)
    for x in (156, 476):
        for r in range(3):
            near.part(rect(x - 42, 262 + r * 36, 84, 5), "#33282E", .1, rim=.4)
            near.part(rect(x - 38, 254 + r * 36, 76, 8), ("#2E4448", "#4A3834", "#36344A")[r], 0, rim=.3)
        for d in (-42, 40):
            near.part(rect(x + d, 240, 4, 120), "#33282E", .08, rim=.3)
    return {"sky": back, "far": far, "near": near}


def plaza():
    """La Plaza de las sirenas: cinco torres y ningún sonido."""
    sky = Sky([(0, "#6A6AA8"), (100, "#4A5490"), (220, "#2E3E74"), (360, "#1E2A54")], 531, 12)
    back = sky.plane()
    shafts(back, "#E0D8FF", ((120, 60, 70), (400, 80, 80)), .07)
    far = Plane("#C8C0F4", "#120E30", 1)
    row(far, 532, 340, (36, 64), (70, 150), "#40508A", "#FFE8A0", .03, "#6A74AC", cell=(8, 12))
    far.part(rect(252, 210, 136, 130), "#4E5A94", lambda u, v: .1 - .3 * v, rim=.3)   # Un palacio con cúpula.
    far.part(oval(320, 212, 58, 52), "#5E6AA4", lambda u, v: .4 - 1.1 * np.hypot(u - .34, v - .26))
    far.part(rect(262, 208, 116, 10), "#6A76B0", .1, rim=.3)
    for k in range(7):
        far.part(rect(262 + k * 17, 230, 8, 110), "#7680B8", lambda u, v: round_(u, v) * .7)
    far.part(line([(320, 160), (320, 134)], 1), "#7680B8", .3)
    far.veil("#5460A0", np.clip((np.arange(H) - 40) / 320, 0, .36)[::-1])
    mid = Plane("#A8A0E4", "#0A0822", 1)
    for k, x in enumerate((44, 176, 460, 590)):
        t = 118 + (k * 37) % 52
        mid.part(poly((x - 6, t), (x + 6, t), (x + 10, 350), (x - 10, 350)), "#33386E", lambda u, v: round_(u, v) * .6 + .04)
        for y in range(t + 20, 340, 22):
            mid.part(line([(x - 8, y + 16), (x + 8, y)], .7), "#5A609A", 0)
        for d in (-1, 1):
            for r in (0, 22):
                mid.part(poly((x + d * 6, t - 18 + r), (x + d * 25, t - 28 + r), (x + d * 25, t - 4 + r), (x + d * 6, t - 11 + r)), "#4E4480", .06, rim=.4)
                mid.part(oval(x + d * 25, t - 16 + r, 3, 12), "#1A1638", .06)
        mid.part(rect(x - 7, t - 26, 14, 42), "#4E4480", .04, rim=.3)
        mid.part(oval(x, t - 30, 4), "#E0685E", .1)
    mid.part(rect(0, 322, W, 38), "#2A3266", lambda u, v: .1 - .3 * v, tiles(24, .05, 533, .14), rim=.3)
    mid.mist("#4A5494", 270, 350, .5, 534)
    near = Plane("#7870B4", "#04030E", 1)
    near.part(rect(0, 348, W, 12), "#161A3C", .06, rim=.4)
    weeds(near, 535, "#2A4A66", 354, 9, (40, 100))
    return {"sky": back, "far": far, "mid": mid, "near": near}


def ascent():
    """La Estación Ascenso: una nave de vidrio hecha para mirar hacia arriba."""
    sky = Sky([(0, "#8ABCE8"), (70, "#5A90CC"), (180, "#36609C"), (360, "#22406E")], 541, 12)
    back = sky.plane()
    shafts(back, "#F0F8FF", ((180, 90, 30), (460, 110, -20)), .1)
    far = Plane("#D0E8FF", "#0E1A3A", 1)
    for k in range(9):   # Costillas del techo de vidrio.
        x = k * 80
        far.part(line([(x + 40 + cos(a) * 84, 150 - sin(a) * 140) for a in np.linspace(0, pi, 15)], 2), "#4A74AC", .1)
    for y in (24, 62, 104):
        far.part(rect(0, y, W, 3), "#4A74AC", .06, rim=.2)
    for x in (120, 440):   # Tubos de ascenso: terminan en el techo.
        far.part(rect(x - 26, 0, 52, 350), "#7EA8D4", lambda u, v: .5 - 1.6 * abs(u - .3), alpha=.6)
        for y in range(18, 350, 46):
            far.part(rect(x - 30, y, 60, 7), "#3E629A", lambda u, v: .2 + round_(u, v) * .6, rim=.2)
        far.part(poly((x - 18, 260), (x - 18, 226), (x, 196), (x + 18, 226), (x + 18, 260)), "#D8E4EE", lambda u, v: .1 + round_(u, v) * .8)
        far.part(oval(x, 232, 7), "#2E4E80", 0)
    far.part(rect(0, 300, W, 60), "#36588E", lambda u, v: .1 - .4 * v, panels(40, 20, .05, 542, False, .12), rim=.3)
    mid = Plane("#B0D0F4", "#081028", 1)
    for x in (30, 230, 350, 550):
        column(mid, x, 22, "#3E5E94", 0, 0, H, panels(22, 40, .05, 543, False, .12), 14)
    for x in (130, 450):   # Tableros de salidas: todas dicen lo mismo.
        for d in (-34, 34):
            mid.part(line([(x + d, 0), (x + d, 64)], .8), "#2E4A7A", 0)
        mid.part(rect(x - 52, 64, 104, 46), "#16264A", .04, rim=.4)
        for r in range(4):
            mid.part(rect(x - 45, 70 + r * 10, 40, 4), "#8AB0E0", -.1)
            mid.part(rect(x + 6, 70 + r * 10, 20, 4), "#8AB0E0", -.2)
            mid.part(poly((x + 34, 75 + r * 10), (x + 38, 69 + r * 10), (x + 42, 75 + r * 10)), "#FFE8A0", 0)
    mid.part(rect(0, 334, W, 26), "#2A4472", lambda u, v: .1 - .3 * v, rim=.4)
    near = Plane("#7AA0D4", "#030814", 1)
    for k in range(9):   # Respaldos de butacas, reclinadas.
        x = k * 72 + 10
        near.part(poly((x, 360), (x - 8, 330), (x + 4, 322), (x + 28, 322), (x + 38, 332), (x + 34, 360)), "#1C3058", lambda u, v: .16 - .3 * v, rim=.4)
    return {"sky": back, "far": far, "mid": mid, "near": near}


def supply():
    """El Reparto: todo el agua de una ciudad pasaba por aquí, y se contaba."""
    back = Plane("#D8FFF0", "#08181A", 1)
    wall(back, "#4E7E7C", panels(64, 40, .05, 551, True, .16), 0, -.3, -.32, 551)
    for k, x in enumerate((70, 230, 390, 550)):   # Tanques con el nivel a la vista: vacíos.
        back.part(rect(x - 46, 70, 92, 220), "#6EA09A", lambda u, v: round_(u, v) * .8 + .04, panels(46, 44, .05, 552, True, .14))
        back.part(oval(x, 70, 46, 16), "#6EA09A", lambda u, v: .3 - .5 * v, rim=.3)
        back.part(rect(x - 6, 104, 12, 150), "#1C3E44", .06, rim=.2)
        back.part(rect(x - 4, 240 - k * 3, 8, 12 + k * 3), "#5EC0D8", .1)
        for r in range(6):
            back.part(rect(x + 9, 112 + r * 24, 9, 2), "#D8E8D8", 0)
    far = Plane("#C8F4E8", "#061214", 1)
    for y, r in ((40, 13), (306, 17)):
        far.part(rect(0, y - r, W, r * 2), "#4A7672", lambda u, v: .4 - 1.5 * np.abs(v - .28) ** 1.2, panels(80, 60, .04, 553, False, .06))
        for x in range(20, W, 106):
            far.part(rect(x, y - r - 3, 12, r * 2 + 6), "#6A9890", lambda u, v: .4 - 1.4 * abs(v - .28), rim=.2)
    for x in (150, 310, 470, 630):
        far.part(rect(x - 9, 40, 18, 266), "#4A7672", round_, rim=.1)
        far.part(oval(x, 172, 21), "#B85A4A", lambda u, v: .2 - .4 * v, rim=.3)   # Llaves de paso.
        far.part(oval(x, 172, 14), "#2A4A4A", 0)
        for a in range(3):
            far.part(line([(x + cos(a * pi / 3 + x) * 19, 172 + sin(a * pi / 3 + x) * 19), (x - cos(a * pi / 3 + x) * 19, 172 - sin(a * pi / 3 + x) * 19)], 1.6), "#B85A4A", .1)
    near = Plane("#8ABCAC", "#020708", 1)
    for x in (30, 350):
        near.part(rect(x - 15, 0, 30, H), "#1E3A3A", lambda u, v: round_(u, v) * .7)
        for y in (70, 230):
            near.part(rect(x - 19, y, 38, 14), "#2A4C4A", lambda u, v: round_(u, v) * .7, rim=.3)
    near.part(rect(0, 344, W, 16), "#1A3232", .04, rim=.4)
    return {"sky": back, "far": far, "near": near}


def silo11():
    """El Silo: lo que fundió un desierto se guardaba aquí, ordenado por tamaño."""
    back = Plane("#FFC8A0", "#160A10", 1)
    wall(back, "#7A5250", panels(80, 34, .05, 561, True, .18), -.04, -.3, -.36, 561)
    for y in range(26, H, 62):   # Anillos del pozo.
        back.part(rect(0, y, W, 9), "#94645A", lambda u, v: .2 - .5 * v, rim=.3)
    for k, x in enumerate((56, 184, 312, 440, 568)):   # Los que no salieron. Uno falta.
        if k == 3:
            back.part(rect(x - 27, 60, 54, 300), "#3A2028", lambda u, v: -.1 - .2 * v)
            for y in (110, 210, 310):
                back.part(rect(x - 34, y, 68, 7), "#94645A", 0, rim=.3)
            back.glow(x, 200, 90, "#FF7A4A", .14)
            continue
        back.part(poly((x - 24, 124), (x, 66), (x + 24, 124)), "#C8604A", lambda u, v: .1 + round_(u, v) * .6)
        back.part(rect(x - 24, 124, 48, 236), "#A87A6A", round_, panels(48, 60, .04, 562, False, .12))
        back.part(rect(x - 24, 150, 48, 10), "#E0B050", round_)
        for y in (110, 210, 310):
            back.part(rect(x - 34, y, 68, 7), "#5A3C40", lambda u, v: .3 - .5 * v, rim=.3)
    far = Plane("#FFB890", "#0E060A", 1)
    for x in (120, 376):   # Pasarelas y luces de aviso.
        far.part(rect(x, 172, 128, 6), "#5E4248", .1, rim=.4)
        for k in range(9):
            far.part(line([(x + 4 + k * 15, 172), (x + 4 + k * 15, 150)], .8), "#5E4248", .1)
        far.part(rect(x, 149, 128, 3), "#5E4248", .2)
        far.part(oval(x + 64, 188, 5, 4), "#FF6A4A", .3)
        far.glow(x + 64, 188, 60, "#FF6A4A", .5, solid=True)
    for x in (16, 256, 300, 520):
        chain(far, x, 0, 60 + x % 70, "#6A4A4C", 0, True)
    near = Plane("#C88468", "#050204", 1)
    for x in (0, 320):
        column(near, x, 40, "#2E1C22", -.02, 0, H, panels(40, 60, .05, 563, True, .16), 20)
    beam(near, 340, 20, "#2E1C22", 0)
    return {"sky": back, "far": far, "near": near}


def archive():
    """El Archivo: una luz por persona. Miles. Ninguna encendida."""
    back = Plane("#FFF0C0", "#14100A", 1)
    wall(back, "#6A6044", panels(80, 90, .04, 571, False, .1), -.02, -.3, -.34, 571)
    rng = np.random.default_rng(572)
    for x in range(0, W, 80):
        back.part(rect(x + 5, 14, 70, 316), "#544A34", lambda u, v: .04 - .2 * v, rim=.3)
        for r in range(31):
            for k in range(8):
                back.part(rect(x + 11 + k * 8, 20 + r * 10, 3, 3), "#8A7C54", rng.uniform(-.3, .1))
                back.part(rect(x + 11 + k * 8, 25 + r * 10, 6, 1), "#8A7C54", -.2)
    for x, y in ((174, 122), (433, 232), (589, 62)):   # Tres, no se sabe por qué, quedaron.
        back.part(rect(x, y, 3, 3), "#FFF4C8", .4)
        back.glow(x + 1, y + 1, 26, "#FFE8A0", .5)
    far = Plane("#FFF0C0", "#0C0906", 1)
    for x in (0, 160, 320, 480):
        column(far, x, 18, "#7E7250", 0, 0, H, None, 16)
    beam(far, 0, 12, "#7E7250", 0)
    beam(far, 332, 28, "#5E5438", 0)
    near = Plane("#C8B888", "#040302", 1)
    for x in (80, 400):   # Escaleras corredizas de biblioteca.
        for d in (-12, 12):
            near.part(line([(x + d, 0), (x + d * 1.4 + 22, H)], 2), "#2E2818", .1)
        for k in range(14):
            q = k / 14
            near.part(line([(x - 12 - 4.8 * q + 22 * q, 12 + k * 26), (x + 12 + 4.8 * q + 22 * q, 12 + k * 26)], 1.6), "#2E2818", .1)
    return {"sky": back, "far": far, "near": near}


def sibyl():
    """La sala redonda. En el centro, una luz que lleva mucho tiempo despierta."""
    back = Plane("#FFF0C0", "#0E0A06", 1)
    d = np.hypot(XS - W / 2, (YS - 210) * 1.08)
    back.fill(np.ones((H, W), bool), "#4E4630", .1 - np.clip(d / 380, 0, 1) * .9)
    rng = np.random.default_rng(581)
    for r in range(56, 380, 17):   # Miles de luces, en ronda.
        back.part(line([(W / 2 + cos(a) * (r + 8), 210 - sin(a) * (r + 8) * .93) for a in np.linspace(-.25, pi + .25, 60)], .5), "#7A6C46", 0)
        n = int(r * 3.6 / 9)
        for k in range(n):
            a = -.25 + (pi + .5) * k / n
            x, y = W / 2 + cos(a) * r, 210 - sin(a) * r * .93
            if 0 < x < W and 0 < y < 330:
                back.part(rect(x - 1.5, y - 1.5, 3, 3), "#9A8A5C", rng.uniform(-.35, .05))
    back.glow(W / 2, 210, 150, "#FFE8A0", .14)
    back.part(rect(0, 322, W, 38), "#3E3622", lambda u, v: .1 - .4 * v, rim=.3)
    far = Plane("#FFF0C0", "#080604", 1)
    for side in (-1, 1):   # Dos galerías que rodean la sala.
        for r in range(3):
            y = 120 + r * 64
            x0 = W / 2 + side * (190 + r * 6)
            far.part(poly((x0, y), (W / 2 + side * 330, y - 16), (W / 2 + side * 330, y - 4), (x0, y + 9)), "#6A5E3E", .06, rim=.4)
            for k in range(8):
                q = k / 8
                far.part(line([(x0 + side * 136 * q, y - 15 * q), (x0 + side * 136 * q, y - 20 - 18 * q)], .8), "#6A5E3E", .1)
    near = Plane("#C8B888", "#040302", 1)
    for x in (-6, W + 6):
        near.part(rect(x - 24, 0, 48, H), "#241E12", lambda u, v: round_(u, v) * .6, rim=.2)
    return {"sky": back, "far": far, "near": near}


def citylit():
    """La ciudad entera, encendida por primera vez. Una luz por cada persona de la lista."""
    sky = Sky([(0, "#A8E0E8"), (80, "#62B4C8"), (200, "#3A86A8"), (360, "#2A6488")], 591, 12)
    back = sky.plane()
    shafts(back, "#FFFFF0", ((140, 90, 60), (330, 70, 40), (540, 100, 70)), .1)
    far = Plane("#E8FAF4", "#123654", 1)
    row(far, 592, 352, (32, 58), (130, 260), "#3E82A0", "#FFF0A8", .62, "#6AB0C4", cell=(8, 12))
    far.veil("#6AB4C4", np.clip((np.arange(H) - 40) / 320, 0, .3)[::-1])
    mid = Plane("#D0F4F0", "#0A2440", 1)
    row(mid, 593, 356, (64, 104), (84, 176), "#2E6A8A", "#FFEC98", .6, "#4A8CA8", gap=(1.08, 1.44), cell=(15, 19), sign=True)
    for x in (60, 220, 380, 540):
        mid.part(line([(x, 356), (x, 240), (x + 4, 230), (x + 18, 228)], 2), "#2A5E7C", .16)
        mid.part(oval(x + 20, 236, 7), "#FFFAE0", .3)
        mid.glow(x + 20, 236, 54, "#FFF0B0", .55, solid=True)
    near = Plane("#A8E0D8", "#04182A", 1)
    weeds(near, 595, "#2E7E7A", 362, 9, (40, 96))
    return {"sky": back, "far": far, "mid": mid, "near": near}


SCENES = {"school": school, "avenue": avenue, "shelter": shelter, "plaza": plaza, "ascent": ascent, "supply": supply, "silo11": silo11, "archive": archive, "sibyl": sibyl, "citylit": citylit}
