"""Capítulo 10, segunda parte: los Libros, la cubierta bajo la lluvia, el camarote y el fondo del mar."""
from math import cos, pi, sin

import numpy as np

from .inside import beam, column, curtain, porthole, shelf, wall
from .land import hills
from .matter import grain, panels, planks, rough, round_
from .noise import H, W, fbm
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import box


def books():
    """Los Libros: un piso entero de gente que anota. Nadie levanta la vista."""
    back = Plane("#E8FFD8", "#08120F", 1)
    wall(back, "#3E5650", panels(80, 60, .03, 59, False, .1), -.04, -.3, -.3)
    rng = np.random.default_rng(421)
    for x in range(0, W, 80):   # Ficheros hasta el techo.
        for r in range(6):
            for k in range(4):
                back.part(rect(x + 4 + k * 19, 8 + r * 25, 17, 22), "#4E6A5E", lambda u, v: .1 - .3 * v + rng.uniform(-.05, .05), rim=.24)
                back.part(rect(x + 8 + k * 19, 13 + r * 25, 9, 5), "#E8E4C0", rng.uniform(-.24, 0))
                back.part(rect(x + 10 + k * 19, 21 + r * 25, 5, 2), "#C8B070", 0)
    back.veil("#3A5048", .3)
    for row, (y, s, hz) in enumerate(((196, .62, .5), (232, .86, .26), (284, 1.2, 0))):   # Filas de escritorios, cada una más cerca.
        n = int(W / (84 * s))
        back.fill((YS >= y + 2) & (YS < y + 60), mix("#24362F", "#3E564C", hz), 0)
        for k in range(n):
            x = k * W / n + (row % 2) * 30 * s + 12
            c = mix("#6E5A40", "#4A6054", hz)
            back.part(poly((x - 26 * s, y), (x + 30 * s, y), (x + 26 * s, y - 15 * s), (x - 20 * s, y - 15 * s)), c, lambda u, v: .16 - .2 * v, planks(6, .06, 5), rim=.3)
            for d in (-23, 24):
                back.part(rect(x + d * s, y, 3.4 * s, 18 * s), c, -.2)
            f = mix("#1E2C2A", "#3A5048", hz)   # La figura, encorvada sobre la hoja.
            back.part(poly((x - 25 * s, y + 6 * s), (x - 24 * s, y - 17 * s), (x - 15 * s, y - 25 * s), (x - 5 * s, y - 16 * s), (x - 8 * s, y + 6 * s)), f, .02, rim=.3)
            back.part(oval(x - 9 * s, y - 27 * s, 6.4 * s), f, .04, rim=.34)
            back.part(poly((x - 14 * s, y - 31 * s), (x - 16 * s, y - 40 * s), (x - 9 * s, y - 33 * s)), f, .04, rim=.2)
            back.part(poly((x, y - 9 * s), (x + 11 * s, y - 13 * s), (x + 17 * s, y - 9 * s), (x + 6 * s, y - 4 * s)), "#F4F0D8", 0)
            back.part(rect(x + 21 * s, y - 29 * s, 1.6 * s, 16 * s), "#C8B070", 0)   # Lámpara verde.
            back.part(poly((x + 9 * s, y - 27 * s), (x + 14 * s, y - 34 * s), (x + 27 * s, y - 34 * s), (x + 31 * s, y - 27 * s)), "#5EB07A", lambda u, v: .3 - .4 * v, rim=.3)
            back.glow(x + 12 * s, y - 16 * s, 34 * s, "#F0FFB8", .46)
    far = Plane("#D8F0C8", "#060E0C", 1)
    for x in (52, 212, 372, 532):   # Cuentas colgadas del techo, largas como sábanas.
        h = 74 + (x * 7) % 44
        for d in (4, 36):
            far.part(line([(x + d, 0), (x + d, 26)], .5), "#22332D", 0)
        far.part(rect(x, 26, 40, h), "#D8D8B8", lambda u, v: -.12 - .24 * v + .05 * np.sin(v * 9), rim=.2)
        for k in range(int(h // 9) - 1):
            far.part(rect(x + 5, 33 + k * 9, 20 + (k * 7) % 10, 1.6), "#5A6A5A", 0)
            far.part(rect(x + 31, 33 + k * 9, 5, 1.6), "#A8443C", 0)
    near = Plane("#A8C8A0", "#030706", 1)
    beam(near, -2, 14, "#1C2A25", 0, planks(9, .06, 9))
    for x in (16, 336):
        column(near, x, 26, "#22332D", -.04, 0, H, planks(6, .06, 13, True), 16)
    for x in (150, 470):   # Pilas de libros en primer plano.
        y = 362
        for k in range(6):
            w = 58 - (k * 13) % 17
            near.part(rect(x - w / 2 + (k * 7) % 9 - 4, y - 9, w, 9), ("#5A3A34", "#2E4A44", "#4A4430")[k % 3], lambda u, v: .1 - .3 * v, rim=.4)
            near.part(rect(x - w / 2 + (k * 7) % 9 + w - 9, y - 7, 5, 5), "#C8C0A0", -.2)
            y -= 9
    return {"sky": back, "far": far, "near": near}


def storm():
    """La cubierta de El Saldo: velas con la cuenta de diez pueblos, y un mar que no se queda quieto."""
    sky = Sky([(0, "#0C1424"), (110, "#1A2A40"), (200, "#2E4458"), (250, "#4A6272")])
    sky.clouds(-60, 170, "#5E748A", "#26384E", "#0A1220", .82, 4, 2.6, 431, (3, 8), .44)
    sky.clouds(80, 250, "#7A90A0", "#3C5266", "#18263A", .5, 5, 4, 432, (3, 8), .3, .85)
    far = Plane("#C0D8E4", "#060C18", 1)
    for k, (y, c) in enumerate(((236, "#3E586C"), (262, "#2E465A"), (292, "#203448"))):   # Olas grandes, una detrás de otra.
        x = np.arange(W)
        prof = y + (7 + k * 4) * np.sin(x * 2 * pi / W * (3 + k) + k * 2) - (4 + k * 2) * np.abs(np.sin(x * 2 * pi / W * (5 + k) + k))
        d = np.clip((YS - prof[None, :]) / 60, 0, 1)
        far.fill(YS >= prof[None, :], c, .1 - d * .4 + np.sin(np.log1p(d * 9) * 8 + (fbm(433 + k, 10, 4) - .5) * 8) * .08)
        crest = (YS >= prof[None, :]) & (YS < prof[None, :] + 1.6 + k) & (fbm(436 + k, 18, 1, 3) > .5)
        far.fill(crest, "#E4F0F4", 0)
    mid = Plane("#B8D0E0", "#050A14", 1)
    wood = "#33404E"
    for x, t, s in ((114, 26, 1), (330, -10, 1.18), (548, 34, .96)):   # Los tres palos.
        mid.part(poly((x - 7, 340), (x - 4, t), (x + 4, t), (x + 7, 340)), wood, lambda u, v: round_(u, v), planks(4, .1, 13, True, 60))
        top, bottom = t + 44, t + 44 + 92 * s
        mid.part(rect(x - 68 * s, top - 5, 136 * s, 5), wood, lambda u, v: .16 - .4 * v, rim=.3)
        sail = poly((x - 62 * s, top), (x + 62 * s, top), (x + 56 * s, top + 40 * s), (x + 62 * s, bottom), (x, bottom - 13), (x - 62 * s, bottom), (x - 55 * s, top + 40 * s))
        mid.part(sail, "#7E8C96", lambda u, v: .2 * np.sin(u * 8 + 1) - .16 * v, grain(7, 30, .08), rim=.24)
        for k in range(10):   # Una raya por pueblo; cada quinta cruza las otras.
            kx = x - 32 * s + (k % 5) * 14 * s
            ky = top + 14 * s + (k // 5) * 32 * s
            mid.part(line([(kx, ky), (kx - 3, ky + 21 * s)] if k % 5 < 4 else [(kx - 62 * s, ky + 17 * s), (kx - 6, ky + 3)], 1.5), "#A84440", .1)
        mid.part(rect(x - 60 * s, bottom + 5, 120 * s, 4), wood, lambda u, v: .16 - .4 * v, rim=.3)
        for sx in (-1, 1):
            mid.part(line([(x, t + 8), (x + sx * 94, 334)], .7), wood, 0)
            for k in range(3, 11):
                q = k / 11
                mid.part(line([(x + sx * 94 * q, t + 8 + (326 - t) * q), (x + sx * 94 * q * .74, t + 8 + (326 - t) * q)], .5), wood, -.05)
    near = Plane("#98B4C8", "#03060C", 1)
    for y in (300, 316):
        near.part(rect(0, y, W, 4), "#1A2430", lambda u, v: .2 - .4 * v, rim=.4)
    for x in range(8, W, 40):
        near.part(poly((x - 3, 320), (x - 4, 308), (x - 2, 296), (x + 2, 296), (x + 4, 308), (x + 3, 320)), "#1A2430", lambda u, v: round_(u, v), rim=.2)
        near.part(rect(x - 2, 304, 4, 36), "#1A2430", .02)
    near.fill(YS >= 334, "#1A2430", .04 - (YS - 334) / 50, planks(9, .1, 9))
    near.part(oval(470, 324, 17), "#A8584A", lambda u, v: .1 - .3 * v, rim=.3)   # Un salvavidas que nadie usó.
    near.part(oval(470, 324, 9), "#1A2430", 0)
    for a in range(4):
        near.part(oval(470 + cos(a * pi / 2 + .7) * 13, 324 + sin(a * pi / 2 + .7) * 13, 3), "#E0DCC8", 0)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def cabin10():
    """El camarote de quien no duerme: caoba, cartas marinas y un libro por cada pueblo."""
    back = Plane("#FFD8A8", "#14070C", -1)
    wall(back, "#6A3A40", planks(80, .05, 61, True, 360), .02, -.34, -.34)
    rng = np.random.default_rng(441)
    for x in range(0, W, 160):
        porthole(back, x + 30, 92, 24, "#C09A54", "#3A5470", 0, 10)
        m = np.hypot(XS - x - 30, YS - 92) < 22
        back.part(rect(x + 6, 98, 48, 24), "#26405A", lambda u, v: .1 - .3 * v, clip=m)
        for k in range(12):   # Lluvia del otro lado.
            back.part(line([(x + 12 + (k * 11) % 40, 70 + (k * 17) % 40), (x + 9 + (k * 11) % 40, 79 + (k * 17) % 40)], .5), "#A8C4DC", 0, alpha=.7, clip=m)
        back.part(rect(x + 72, 44, 76, 126), "#4E2830", lambda u, v: .06 - .2 * v, planks(6, .06, 5, True), rim=.3, foot=.3)
        for r in range(3):
            shelf(back, x + 76, 80 + r * 40, 68, "#7E4A38", rng, ("#A85A4A", "#5E7A80", "#B89A50", "#6A5A84"), 0, 4, 30)
    back.part(rect(0, 196, W, 6), "#9A6440", lambda u, v: .2 - .4 * v, rim=.4)
    for x in range(8, W, 80):
        back.part(rect(x, 214, 64, 104), "#5E3038", lambda u, v: .1 - .24 * v, planks(8, .05, 6, True), rim=.34, foot=.3)
        back.part(rect(x + 8, 222, 48, 88), "#4E2830", .02, planks(8, .05, 7, True), rim=.12)
    back.part(rect(0, 322, W, 38), "#3E2028", lambda u, v: .06 - .3 * v, planks(9, .08, 9), rim=.3)
    for x in (110, 430):
        back.glow(x, 130, 170, "#FFC078", .36)
    far = Plane("#FFD8A0", "#10060A", -1)
    for x in (110, 430):   # Quinqués que se balancean con el barco.
        far.part(line([(x, 0), (x + 5, 74)], .8), "#C09A54", 0)
        far.part(rect(x - 3, 74, 16, 4), "#C09A54", .1, rim=.4)
        far.part(oval(x + 5, 88, 8, 10), "#FFECB8", .2)
        far.part(rect(x - 1, 97, 12, 6), "#C09A54", lambda u, v: .2 - .4 * v, rim=.4)
        far.glow(x + 5, 88, 84, "#FFC878", .6, solid=True)
    near = Plane("#D89880", "#070205", -1)
    curtain(near, 0, -4, 62, 364, "#48202C", 0, True, 1)
    curtain(near, W, -4, 62, 364, "#48202C", 0, True, -1)
    for x in range(0, W, 40):
        near.part(poly((x, 0), (x + 40, 0), (x + 34, 16), (x + 20, 22), (x + 6, 16)), "#48202C", lambda u, v: .16 * np.sin(u * 6) - .1 * v, rim=.24)
    return {"sky": back, "far": far, "near": near}


def deepsea():
    """El fondo: una ciudad entera, apagada, y tan quieta que parece esperar."""
    sky = Sky([(0, "#0E3044"), (90, "#0A2234"), (200, "#061624"), (360, "#030A14")], 451, 12)
    back = sky.plane()
    for x, w, lean in ((210, 60, 70), (300, 34, 60)):
        for k in range(3):
            q = w * (1 - k * .28)
            back.part(poly((x - q / 2, 0), (x + q / 2, 0), (x + lean + q, 260), (x + lean - q, 260)), "#5EA0B0", 0, alpha=.05)
    far = Plane("#5E9CB0", "#020810", 1)
    rng = np.random.default_rng(452)
    x = -12
    while x < W:   # Edificios de los Hacedores: más altos que cualquier cosa de arriba.
        w, h = rng.uniform(34, 62), rng.uniform(96, 214)
        box(far, x, 350, w, h, "#123044", panels(16, 14, .05, 6, False, .1), 0, .2, .14, .3)
        for r in range(int(h // 14) - 1):
            for k in range(int((w - 8) // 9)):
                if rng.random() < .8:
                    far.part(rect(x + 5 + k * 9, 350 - h + 9 + r * 14, 5, 7), "#071A28", -.1)
        if rng.random() < .4:
            far.part(line([(x + w * .5, 350 - h), (x + w * .5, 326 - h)], .8), "#123044", .1)
        x += w * rng.uniform(1.02, 1.3)
    far.veil("#0A2436", np.clip((np.arange(H) - 90) / 260, .1, .62))
    mid = Plane("#4E8CA0", "#02060C", 1)
    x = 10
    while x < W:
        w, h = rng.uniform(50, 84), rng.uniform(56, 130)
        lean = rng.uniform(-9, 9)
        mid.part(poly((x, 356), (x + lean, 356 - h), (x + lean + w * .4, 350 - h), (x + lean + w * .6, 360 - h), (x + lean + w, 354 - h), (x + w, 356)), "#0C2232", lambda u, v: .06 - .24 * v, panels(20, 16, .06, 7, False, .1), rim=.34)
        for r in range(int(h // 18) - 1):
            for k in range(int(w // 15)):
                q = 1 - (r + 1) * 18 / h
                mid.part(rect(x + 6 + k * 14 + lean * q, 366 - h + r * 18, 8, 10), "#040E18", 0, rim=.1)
        x += w * rng.uniform(1.2, 1.7)
    for fx, fy in ((150, 190), (392, 150), (520, 226)):   # Lo poco que da luz, está vivo.
        for k in range(5):
            mid.part(oval(fx + k * 4, fy + sin(k) * 4, 1.4 - k * .2), "#8AF0E0", .2)
        mid.glow(fx, fy, 24, "#6AE0D0", .6, solid=True)
    mid.mist("#0E2E40", 270, 360, .6, 9)
    near = Plane("#3E7484", "#010408", 1)
    hills(near, 453, 332, 14, "#071420", 4, 0, rough(6, 24, .2), .3, .3)
    for k in range(15):
        x, t = (k * 47 + 20) % W, 56 + (k * 31) % 92
        pts = [(x + sin(j * .8 + k) * 6 + j, 346 - t * j / 9) for j in range(10)]
        near.part(line(pts, 1.6), "#15424C", .06)
        for j in range(2, 9, 2):
            px, py = pts[j]
            near.part(poly((px, py), (px + 9 * (-1) ** (j // 2), py - 5), (px + 2, py - 9)), "#103038", .08)
    return {"sky": back, "far": far, "mid": mid, "near": near}


SCENES = {"books": books, "storm": storm, "cabin10": cabin10, "deepsea": deepsea}
