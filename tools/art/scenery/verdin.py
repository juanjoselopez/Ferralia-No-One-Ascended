"""Capítulo 7: La Linde, Promedio, los invernaderos, Química Verdín, la Sala Tranquila y la destilería."""
from math import cos, pi, sin

import numpy as np

from .inside import opening, wall
from .land import foliage, hills, peaks, reeds, water
from .matter import grain, panels, planks, rough, round_, tiles
from .noise import H, W
from .plane import YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import house, pipe, silo, smoke, truss, window, wire


def eyeflower(p, x, base, tall, r, c, light=0, look=0):
    """Una flor que mira. En La Linde crecen por todas partes."""
    pts = [(x + sin(k * .5 + x) * 5, base - tall * k / 8) for k in range(9)]
    tx, ty = pts[-1]
    p.part(line(pts, max(1, r * .12)), "#7A5A8E", light, rim=.2)
    for k in (3, 5):
        lx, ly = pts[k]
        s = 1 if k == 3 else -1
        p.part(poly((lx, ly), (lx + s * r * .8, ly - r * .5), (lx + s * r * 1.1, ly - r * .1), (lx + s * r * .4, ly + r * .2)), "#4E9A98", light, rim=.2)
    n = 9
    for k in range(n):
        a = k * 2 * pi / n
        p.part(oval(tx + cos(a) * r * .74, ty + sin(a) * r * .74, r * .4), c, light + .12 - .3 * sin(a), grain(4, 60, .1), rim=.18)
    p.part(oval(tx, ty, r * .62), "#FFF6E0", lambda u, v: light + .1 - .4 * v)
    p.part(oval(tx + look * r * .2, ty + r * .04, r * .34), "#3E7890", light)
    p.part(oval(tx + look * r * .24, ty + r * .04, r * .17), "#14202E", 0)
    p.part(oval(tx + look * r * .24 - r * .1, ty - r * .08, r * .07), "#FFFFFF", .3)


def columns(p, x, base, tall, c, light=0):
    """La torre de Química Verdín: se ve desde toda La Linde."""
    for dx, h, w in ((0, 1, 20), (26, .72, 15), (-24, .6, 14)):
        top = base - tall * h
        p.part(rect(x + dx - w / 2, top, w, base - top), c, lambda u, v: light + round_(u, v) - .1 * v)
        p.part(oval(x + dx, top, w / 2, w * .3), c, light + .24)
        for k in range(1, 6):
            y = top + (base - top) * k / 6
            p.part(rect(x + dx - w * .7, y, w * 1.4, 2), c, light + .2)
            p.part(rect(x + dx - 2, y - 10, 4, 6), "#F0F8A0", .1)
        p.part(line([(x + dx, top), (x + dx, top - 12)], .7), c, light)


def marsh():
    sky = Sky([(0, "#6E9A94"), (90, "#A0C0A0"), (170, "#D6DCAC"), (230, "#F8E8B8"), (300, "#F8D8B0")])
    sky.clouds(10, 190, "#FFFBE0", "#D4DCBC", "#8EA8A0", .5, 5, 3.8, 271, (-5, 6), .24).sun(146, 98, 22, "#FFFDEA", "#FFF4C8", 5, .75, .4)
    far = Plane("#FFF8D0", "#2C4450", -1)
    peaks(far, 272, 208, 40, "#8EB0A0", 5, None, .1)
    far.veil("#ECE6B8", .34)
    columns(far, 540, 262, 176, "#7EA096", .02)
    smoke(far, 540, 80, "#D8E4B0", 80, 50, 4, 14, 5, .12, .6, 22)
    hills(far, 273, 238, 26, "#6CA89C", 3, .06, None, .4, .24)
    water(far, 268, 360, "#6EB8B8", sky.rgb, .06, 274, "#FFFFF0", 110)
    far.mist("#F0ECC0", 220, 300, .5, 9)
    mid = Plane("#FFF4D0", "#223A48", -1)
    for x, t, r, c, l in ((40, 118, 19, "#E88AB0", 1), (150, 142, 16, "#F0A8C4", 1), (262, 128, 23, "#D86A9C", 1), (404, 132, 20, "#E88AB0", -1), (500, 104, 24, "#F4B4C8", -1), (596, 138, 17, "#D86A9C", -1)):
        eyeflower(mid, x, 340, t, r, c, .03, l)
    hills(mid, 275, 316, 16, "#4A9094", 4, .02, rough(4, 26, .16), .4, .4)
    near = Plane("#D8F0D8", "#0E222C", -1)
    hills(near, 276, 336, 10, "#2A5E68", 4, 0, rough(5, 26, .2), .3, .4)
    reeds(near, 277, 346, 46, "#3E8284", 170, .02, .1)
    for x in (24, 184, 344, 504):   # El cerco: quien viene de La Linde se queda de este lado.
        near.part(rect(x, 276, 6, 80), "#3E4E58", lambda u, v: .16 - .5 * u, planks(5, .1, 13, True), rim=.2)
    for y in (292, 308):
        for a in range(24, W + 24, 160):
            wire(near, (a + 3, y), (a + 163, y), 6, "#3E4E58", .16)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def mean():
    """Promedio: casas iguales, la misma cortina, el mismo farol, el mismo gris."""
    sky = Sky([(0, "#7C8880"), (110, "#A0AC9C"), (210, "#C4CCB4"), (300, "#DCE0C8")])
    sky.clouds(-10, 220, "#D8DCC8", "#A8B2A4", "#808C86", .62, 4, 4.4, 281, (0, 7), .4, .9)
    far = Plane("#F0F0D8", "#3A4644", 1)
    rng = np.random.default_rng(3)
    for row, (base, hz) in enumerate(((206, .5), (238, .28))):
        for k in range(12):
            x = k * 56 - 12 - row * 28
            house(far, x, base + 40, 40, 74, mix("#98A494", "#C4CCB4", hz), mix("#6C7A72", "#C4CCB4", hz), rng, "#F4F0C0", 1 if row else .0, 0, .4, None, True)
    far.veil("#C8CEB8", .16)
    mid = Plane("#F0F0D4", "#303C3A", 1)
    for k in range(5):
        x = k * 128 + 14
        c, roof = "#8C9A8A", "#5C6A64"
        house(mid, x, 330, 86, 74, c, roof, rng, "#F4EEC0", 0, 0, .34, None, True)
        for j in (0, 1, 2):   # Todas con la misma visita detrás del vidrio.
            wx = x + 10 + j * 26
            if j != 1:
                window(mid, wx, 270, 16, 20, "#F8F0C0", 1, "#C8D0BC", True, 0)
                mid.part(poly((wx, 270), (wx + 8, 270), (wx + 2, 290), (wx, 290)), "#E4E8D4", .1)
                mid.part(poly((wx + 16, 270), (wx + 8, 270), (wx + 14, 290), (wx + 16, 290)), "#E4E8D4", -.05)
        mid.part(rect(x + 36, 296, 15, 34), "#5C6A64", lambda u, v: .1 - .2 * v, rim=.3)
        for j in range(12):   # Cerco blanco, siete palmos justos.
            fx = x - 18 + j * 11
            mid.part(poly((fx, 332), (fx, 316), (fx + 2.5, 312), (fx + 5, 316), (fx + 5, 332)), "#DCE0CC", .02, rim=.2)
        mid.part(rect(x - 20, 320, 128, 2), "#DCE0CC", -.1)
    mid.fill(YS >= 330, "#7C8C78", .06 - (YS - 330) / 80, grain(5, 60, .08))
    near = Plane("#D0D8C0", "#1C2624", 1)
    pts = []
    for x in (54, 214, 374, 534):   # Altavoces: uno por esquina, todos encendidos.
        near.part(rect(x, 148, 6, 212), "#46524C", lambda u, v: .16 - .6 * u, rim=.1)
        near.part(rect(x - 9, 136, 24, 20), "#46524C", .06, rim=.3)
        near.part(poly((x - 9, 140), (x - 24, 132), (x - 24, 160), (x - 9, 152)), "#6A766C", .1, rim=.3)
        near.part(poly((x + 15, 140), (x + 30, 132), (x + 30, 160), (x + 15, 152)), "#6A766C", -.05, rim=.3)
        near.part(rect(x + 1, 142, 4, 4), "#F0E890", .3)
        pts.append((x + 3, 158))
    for a, b in zip(pts, pts[1:] + [(pts[0][0] + W, 158)]):
        wire(near, a, b, 16, "#38443E")
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def hothouse():
    """Invernaderos: hierro y vidrio, con un jardín que creció más de lo previsto."""
    sky = Sky([(0, "#8E7A9A"), (120, "#D09AA8"), (230, "#F4C0B0"), (330, "#FCE0C0")])
    sky.clouds(10, 230, "#FFE8DC", "#D8A4B0", "#947A9C", .5, 5, 4, 291, (-5, 6), .26)
    back = sky.plane()
    back.light, back.dark, back.side = np.array([1, .96, .88], np.float32), np.array([.16, .22, .2], np.float32), 1
    rng = np.random.default_rng(292)
    for x in range(0, W, 40):
        foliage(back, x, 296 + (x * 3) % 24, 34, 40, "#B8A890", rng, 20, 11, .1)
    back.veil("#F0C0B4", .24)
    far = Plane("#FFF0D8", "#1E3830", 1)
    iron = "#7AA08C"
    for x in range(80, W, 160):   # Bóvedas de vidrio.
        r = 78
        for k in range(1, 6):
            a = pi * k / 6
            far.part(line([(x, 122), (x + cos(a) * r, 122 - sin(a) * r)], .7), iron, .1)
        for q in (1, .62):
            far.part(line([(x + cos(pi * k / 20) * r * q, 122 - sin(pi * k / 20) * r * q) for k in range(21)], 2 if q == 1 else .8), iron, .06, rim=.3)
        far.part(rect(x - r - 4, 122, 8, 220), iron, lambda u, v: .2 - .7 * np.abs(u - .6), rim=.1)
        for k in (-52, -26, 0, 26, 52):
            far.part(rect(x + k, 122, 1.6, 200), iron, 0)
        for y in (122, 188, 254):
            far.part(rect(x - r, y, r * 2, 3), iron, .1, rim=.2)
        for k in range(5):   # Reflejos del vidrio.
            far.part(poly((x - 66 + k * 27, 176), (x - 58 + k * 27, 132), (x - 52 + k * 27, 132), (x - 60 + k * 27, 176)), "#FFFFFF", 0, alpha=.14)
    mid = Plane("#F4FFC8", "#12302A", 1)
    for k in range(17):   # Canteros: hojas anchas, tallos altos y flores que miran.
        x, t = 14 + k * 38, 60 + (k * 37) % 70
        if k % 4 == 1:
            eyeflower(mid, x, 334, t + 40, 12, ("#F090B0", "#F8C070")[k % 2], 0, (-1) ** k)
        else:
            foliage(mid, x, 330 - t * .4, 20, t * .5, ("#5E9A62", "#4E8E74", "#7EAA5A")[k % 3], rng, 20, 9, .04)
            for j in range(3):
                mid.part(oval(x + rng.uniform(-16, 16), 330 - t * rng.uniform(.3, .9), 2.6), ("#F0A0B8", "#FFD880", "#F8F0D0")[(k + j) % 3], .2, rim=.3)
    mid.part(rect(0, 326, W, 34), "#6E5244", lambda u, v: .1 - .4 * v, planks(8, .1, 6), rim=.4)
    near = Plane("#C8E8A0", "#081A18", 1)
    for x in range(-10, W, 74):   # Enredaderas que cuelgan de las vigas.
        n = 5 + (x * 3) % 6
        pts = [(x + sin(j * .8 + x) * 7, j * 13) for j in range(n)]
        near.part(line(pts, 1), "#2E5E44", .05)
        for j, (px, py) in enumerate(pts[1:]):
            for s in (-1, 1):
                near.part(poly((px, py), (px + s * 11, py - 3), (px + s * 13, py + 5), (px + s * 3, py + 5)), "#3A7450", .08 * s, rim=.2)
        near.part(oval(pts[-1][0], pts[-1][1] + 4, 4, 5), "#C86A90", .05, rim=.3)
    for x in range(0, W, 46):
        for k in range(5):
            a = (k - 2) * .34
            near.part(poly((x, 362), (x + sin(a) * 30 - 4, 344 - cos(a) * 20), (x + sin(a) * 42, 330 - cos(a) * 16), (x + sin(a) * 30 + 4, 346 - cos(a) * 20)), "#234A3C", .06 - .04 * k, rim=.16)
    return {"sky": back, "far": far, "mid": mid, "near": near}


def flask(p, x, base, s, kind, juice, light=0, level=.5):
    """Matraz de vidrio del tamaño de una habitación."""
    glass = "#A8CCC8"
    if kind:   # Erlenmeyer.
        body = poly((x - s * .5, base), (x - s * .12, base - s * .8), (x - s * .12, base - s * 1.3), (x + s * .12, base - s * 1.3), (x + s * .12, base - s * .8), (x + s * .5, base))
    else:   # Balón.
        body = oval(x, base - s * .5, s * .5) + rect(x - s * .1, base - s * 1.4, s * .2, s * .5)
    p.part(body, glass, lambda u, v: light - .1 + .1 * v, alpha=.55, rim=.5)
    top = base - s * .8 * level if kind else base - s * level
    m = YS > top
    p.part(body, juice, lambda u, v: light + .16 - .4 * np.abs(u - .4), clip=m, alpha=.92)
    p.part(rect(x - s * .5, top, s, 2), juice, light + .5, clip=body_mask(body))
    for k in range(6):
        p.part(oval(x + sin(k * 2.2) * s * .2, base - 4 - (k * 17) % int(s * .6 * level + 6), 1.6 + k % 2), juice, light + .5, clip=body_mask(body))
    p.part(line([(x - s * .3, base - s * .16), (x - s * .1, base - s * .7)], 1.2) if kind else line([(x - s * .34, base - s * .4), (x - s * .24, base - s * .76)], 1.4), "#FFFFFF", .2, alpha=.7)
    p.part(rect(x - s * .17, base - s * 1.42, s * .34, s * .07), glass, light + .1, rim=.4)
    p.glow(x, base - s * .3, s * 1.1, juice, .22)


def body_mask(shape):
    out = np.zeros((H, W), bool)
    for dx in (-W, 0, W):
        out |= shape.raster(0, 0, W, H, dx)
    return out


def lab():
    """La planta de mezclas: vidrio, cañerías de colores y etiquetas que nadie lee."""
    back = Plane("#D8F8E8", "#0A161C", 1)
    wall(back, "#4A6670", panels(80, 60, .04, 27, True, .14), 0, -.34, -.36)
    for x in range(40, W, 160):
        silo(back, x - 32, 312, 64, 128, "#6A8890", .02, 4)
        back.part(rect(x - 5, 212, 10, 78), "#14222A", 0, rim=.3)
        c = ("#8CE070", "#F0E8C0", "#6CC0F0", "#E8A0D0")[x // 160 % 4]
        back.part(rect(x - 3, 214 + (x // 8) % 40, 6, 74 - (x // 8) % 40), c, .1)
        back.part(rect(x + 12, 226, 16, 11), "#F0E8C0", -.08)
        back.glow(x, 252, 44, c, .24)
    far = Plane("#E0FFF0", "#0A161C", 1)
    for k, c in enumerate(("#7CC860", "#5CB0E0", "#E8E0B8")):   # Tres caños, tres colores.
        pipe(far, [(-20, 24 + k * 13), (680, 24 + k * 13)], 5, c, -.16)
    for x, c, k in ((120, "#5CB8F0", 1), (280, "#E890C8", 0), (440, "#90DC5C", 1), (600, "#F0D070", 0)):
        far.part(line([(x, 60), (x, 214)], 1.6), "#A8CCC8", 0, alpha=.7)
        flask(far, x, 312, 72, k, c, .02, .56)
        far.part(rect(x - 46, 310, 92, 6), "#3E5660", .1, rim=.4)
        for s in (-38, 34):
            far.part(rect(x + s, 316, 5, 44), "#3E5660", 0)
    near = Plane("#A8D8D0", "#04090D", 1)
    for x in (50, 370):
        pipe(near, [(x, -20), (x, 380)], 9, "#26383F", -.03)
        pipe(near, [(x, 150), (x + 62, 150), (x + 62, 30), (x + 62, -20)], 6, "#26383F", 0)
        near.part(oval(x, 150, 15), "#2E444C", lambda u, v: .3 - .8 * np.hypot(u - .4, v - .3), rim=.3)
        near.part(oval(x, 150, 9), "#E8F0E0", -.1)
        near.part(line([(x, 150), (x + 5, 145)], .7), "#C84A3C", .1)
    near.part(rect(0, 334, W, 26), "#1E2E35", lambda u, v: .1 - .4 * v, panels(40, 24, .04, 5), rim=.4)
    return {"sky": back, "far": far, "near": near}


def calm():
    """La Sala Tranquila: blanca, numerada y llena de sillas mirando para el mismo lado."""
    back = Plane("#FFFFFF", "#6E9490", 1)
    wall(back, "#DCE8E4", tiles(32, .012, 5, .05), .05, -.08, -.16)
    for x in range(80, W, 160):
        back.part(rect(x - 62, 44, 124, 148), "#A8C4BE", .02, rim=.3, foot=.2)
        back.part(opening(x, 188, 112, 140), "#FBFFF8", lambda u, v: .3 - .2 * v)
        for k in (-28, 0, 28):
            back.part(rect(x + k - 1, 48, 2, 140), "#B8D0CA", 0)
        for y in (96, 142):
            back.part(rect(x - 56, y, 112, 2), "#B8D0CA", 0)
        back.part(rect(x - 34, 14, 68, 17), "#6EB0A8", lambda u, v: .1 - .2 * v, rim=.4)
        back.part(rect(x - 24, 21, 36, 3), "#FFFFFF", .2)
        back.part(poly((x + 12, 16), (x + 24, 22.5), (x + 12, 29)), "#FFFFFF", .2)
        back.glow(x, 120, 130, "#FFFFF4", .4)
        for s in (-1, 1):   # Cortinas que no se cierran nunca.
            back.part(poly((x + s * 56, 46), (x + s * 40, 46), (x + s * 46, 120), (x + s * 56, 190)), "#E8F4F0", lambda u, v: .1 * np.sin(u * 20), alpha=.85)
    far = Plane("#FFFFFF", "#5E8480", 1)
    for row, (y, s, hz) in enumerate(((232, .8, .5), (262, 1, .24), (300, 1.3, 0))):
        n = int(W / (30 * s))
        for k in range(n):   # Filas de sillas; la quinta tiene siempre un hueco.
            x = k * W / n + 8
            c = mix("#7CC0B8" if (k + row) % 2 else "#A8C0BA", "#DCE8E4", hz)
            far.part(rect(x, y - 18 * s, 18 * s, 16 * s), c, lambda u, v: .16 - .3 * v, rim=.3)
            far.part(rect(x - 2 * s, y - 3 * s, 22 * s, 5 * s), c, lambda u, v: .1 - .3 * v, rim=.3)
            for d in (0, 16 * s):
                far.part(rect(x + d, y + 2 * s, 2 * s, 11 * s), "#8AA8A4", 0)
        far.part(rect(0, y + 12 * s, W, 2), "#A8C4BE", -.05, alpha=.6)
    near = Plane("#FFFFFF", "#4A706C", 1)
    near.fill(YS >= 336, "#B8CCC6", .1 - (YS - 336) / 90, tiles(32, .02, 6, .08))
    for x in range(20, W, 128):   # Postes con cordón.
        near.part(rect(x - 2, 292, 5, 48), "#6E9A94", lambda u, v: .3 - .8 * np.abs(u - .4))
        near.part(oval(x, 340, 9, 3), "#6E9A94", .05, rim=.3)
        near.part(oval(x, 290, 4), "#D8C078", lambda u, v: .4 - .9 * np.hypot(u - .35, v - .3))
        wire(near, (x, 297), (x + 128, 297), 17, "#5EA8A0", .05, 1.6)
    return {"sky": back, "far": far, "near": near}


def still():
    """La destilería, por fuera y de noche: columnas rosadas encendidas y pasarelas en espiral."""
    sky = Sky([(0, "#0E1430"), (130, "#1E2A50"), (240, "#3A4470"), (340, "#6A5A84")])
    sky.stars(90, 200, "#DCE4FF", 17).clouds(40, 260, "#8A78A4", "#3C4470", "#141C3C", .5, 4, 3.6, 301, (0, 8), .28, .9)
    far = Plane("#F0C8E8", "#0A1028", 1)
    for x, w, h in ((36, 26, 190), (152, 20, 150), (276, 30, 226), (384, 22, 168), (500, 28, 204), (604, 20, 146)):
        c = "#4A5684"
        far.part(rect(x - w / 2, 340 - h, w, h + 30), c, lambda u, v: round_(u, v) - .1 * v)
        far.part(oval(x, 340 - h, w / 2, w * .32), c, .2)
        for k in range(int(h // 34)):
            far.part(rect(x - w * .2, 340 - h + 14 + k * 34, w * .4, 18), "#F0A0C8", .05)
            far.part(rect(x - w * .62, 340 - h + 36 + k * 34, w * 1.24, 3), c, .16, rim=.2)
        far.glow(x, 340 - h * .5, 60, "#E888B8", .3, .5, solid=True)
        if int(x) % 3 == 0:
            smoke(far, x, 334 - h, "#8A7CA8", 90, 50, 3, 13, int(x), .1, .6, 22)
    far.veil("#4A4A78", .2)
    near = Plane("#FFD0EC", "#080C20", 1)
    for x, w in ((92, 46), (446, 54)):
        near.part(rect(x - w / 2, -4, w, H + 8), "#56689A", lambda u, v: round_(u, v) - .02)
        near.part(rect(x - w * .3, -4, w * .6, H + 8), "#F088BC", lambda u, v: .3 - 1.2 * np.abs(u - .38), alpha=.95)
        rng = np.random.default_rng(int(x))
        for _ in range(26):
            near.part(oval(x + rng.uniform(-.22, .22) * w, rng.uniform(0, H), rng.uniform(1, 3.4)), "#FFD8EC", .3, alpha=.7)
        near.glow(x, 180, 150, "#F088BC", .24, .5, solid=True)
        for y in (54, 152, 250, 346):
            near.part(rect(x - w * .62, y, w * 1.24, 8), "#56689A", lambda u, v: round_(u, v) + .06, rim=.2)
        for y in (104, 296):   # Pasarelas sujetas a la columna.
            near.part(rect(x - w * 1.1, y, w * 2.2, 5), "#28345C", lambda u, v: .1 - .4 * v, rim=.4)
            for k in range(8):
                near.part(rect(x - w * 1.1 + k * w * 2.2 / 7.2, y - 18, 1.6, 18), "#28345C", .1)
            near.part(rect(x - w * 1.1, y - 19, w * 2.2, 2), "#28345C", .16)
            for s in (-1, 1):
                near.part(line([(x + s * w * .5, y + 26), (x + s * w * 1.04, y + 5)], 1.2), "#28345C", .06)
    pipe(near, [(115, 196), (270, 196), (270, 228), (419, 228)], 7, "#3C4A78", 0)
    truss(near, 473, 72, 732, 72, 9, "#28345C", 0, 14)
    return {"sky": sky.plane(), "far": far, "near": near}


SCENES = {"marsh": marsh, "mean": mean, "hothouse": hothouse, "lab": lab, "calm": calm, "still": still}
