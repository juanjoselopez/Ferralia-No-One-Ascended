"""Capítulo 2: el Mar de Vidrio, el Campo de Espejos, la Zanja y Crisol, con la fábrica viva y después fría."""
import numpy as np

from .inside import arch, beam, brace, chain, hook, opening
from .land import crystal, hills, peaks
from .matter import bricks, grain, panels, planks, rough, strata
from .noise import H, W
from .plane import YS, Plane, line, oval, poly, rect
from .prologue import factories
from .sky import Sky
from .works import hall, pipe, silo, smoke, stack, truss


def glassy_sky():
    sky = Sky([(0, "#4FA2BC"), (90, "#7CC4CC"), (170, "#AFDDD2"), (240, "#E2EED0"), (300, "#FCE6B8")])
    sky.clouds(10, 190, "#FFFFFA", "#CDE6E0", "#92C2C8", .46, 5, 4, 61, (-6, 6), .2, .9)
    return sky.sun(470, 70, 24, "#FFFFF8", "#FFF8DC", 4.4, .7, .5)


def dunes(p, seed, top, height, color, shine="#F4FFF6", n=26):
    """Arena fundida: lomas lisas, con vetas de vidrio que devuelven la luz."""
    profile = hills(p, seed, top, height, color, 3, .12, rough(seed, 7, .1, (3, -2)), .5, .34, 3)
    rng = np.random.default_rng(seed)
    for _ in range(n):
        x = rng.uniform(0, W)
        y = profile[int(x)] + 5 + rng.random() ** 1.5 * 60
        w = rng.uniform(8, 38)
        p.part(line([(x, y), (x + w * .5, y - 1.5), (x + w, y - 1)], .5), shine, 0, alpha=.35 + .4 * rng.random(), clip=YS > profile[None, :] + 2)
    return profile


def crisol(p, x, base, c, alive=True, glass="#FFB060"):
    """La fundición en el horizonte: la única fábrica que se ve desde el desierto."""
    rng = np.random.default_rng(5)
    if alive:
        smoke(p, x + 38, base - 118, "#8FB2B4", 168, 74, 5, 20, 3, .1, .85, 40)
        smoke(p, x + 72, base - 104, "#8FB2B4", 160, 84, 5, 19, 4, .04, .85, 40)
        stack(p, x + 38, base, base - 116, 13, c, .05, "#D88A6A", "#FF7A4A")
        stack(p, x + 72, base, base - 102, 12, c, .05, "#D88A6A", "#FF7A4A")
        hall(p, x, base, 116, 52, c, rng, glass, .05, "saw", .6)
        silo(p, x + 118, base, 26, 40, c, .02)
        silo(p, x - 30, base, 24, 30, c, .02)
    else:   # Después de la caída: una chimenea partida y la nave abierta.
        stack(p, x + 38, base, base - 62, 13, c, 0)
        p.part(poly((x + 31, base - 60), (x + 34, base - 74), (x + 38, base - 66), (x + 42, base - 78), (x + 45, base - 60)), c, .1, rim=.3)
        stack(p, x + 72, base, base - 34, 12, c, -.05)
        p.part(poly((x, base), (x, base - 40), (x + 18, base - 52), (x + 30, base - 34), (x + 52, base - 44), (x + 66, base - 22), (x + 90, base - 34), (x + 104, base - 12), (x + 116, base)), c, lambda u, v: .1 - .4 * v, panels(20, 16, .06, 4, False, .12), rim=.3)
        for k in range(5):
            p.part(line([(x + 14 + k * 20, base - 30), (x + 20 + k * 20, base - 52 + k * 4)], .8), c, .1)
        p.part(line([(x + 96, base - 2), (x + 172, base - 16)], 6), c, .02, rim=.3)


def glass_far(alive):
    far = Plane("#FFFFF0", "#3E7E8E", 1)
    peaks(far, 61, 226, 44, "#9CCAC8", 5, None, .1)
    far.veil("#D8EAD0", .3)
    crisol(far, 142, 292, "#7FAEB2", alive)
    far.mist("#EAF0D0", 236, 320, .7, 6)
    return far


def glass_near():
    mid = Plane("#FFFFF4", "#33707E", 1)
    dunes(mid, 63, 276, 40, "#84B8B6")
    for x, tall, w, tilt in ((36, 34, 12, 8), (52, 22, 9, 14), (300, 42, 14, -7), (318, 26, 10, 6), (560, 30, 12, 10)):
        crystal(mid, x, 312, tall, w, tilt, "#A6DCD6", .05)
    near = Plane("#F4FFF4", "#245C6C", 1)
    dunes(near, 67, 316, 34, "#5E9CA0", n=34)
    for x, tall, w, tilt in ((110, 52, 17, 11), (134, 32, 12, -8), (430, 40, 15, 14), (590, 58, 18, -10), (612, 34, 12, 7)):
        crystal(near, x, 346, tall, w, tilt, "#7CC0C2", 0)
    return mid, near


def glass():
    mid, near = glass_near()
    return {"sky": glassy_sky().plane(), "far": glass_far(True), "mid": mid, "near": near}


def glassfallen():
    return {"far": glass_far(False)}


def panel(p, x, y, s, c, face, light=0):
    """Un espejo solar sobre su pie, inclinado hacia la torre."""
    p.part(line([(x, y), (x, y + s * .9)], max(1, s * .05)), c, light - .1)
    p.part(line([(x - s * .24, y + s * .9), (x + s * .24, y + s * .9)], 1), c, light - .2)
    p.part(poly((x - s * .62, y + s * .1), (x + s * .4, y - s * .42), (x + s * .62, y - s * .16), (x - s * .4, y + s * .38)), c, light, rim=.3)
    p.part(poly((x - s * .52, y + s * .1), (x + s * .37, y - s * .35), (x + s * .52, y - s * .16), (x - s * .37, y + s * .3)), face, lambda u, v: light + .4 - .6 * v + .3 * ((u + v) % .5 < .14))
    p.part(line([(x - s * .44, y + s * .2), (x + s * .45, y - s * .25)], .5), c, light - .1)


def mirrors():
    far = Plane("#FFFFF0", "#3E7E8E", 1)
    peaks(far, 65, 232, 40, "#9CCAC8", 5, None, .1)
    far.veil("#DCECD0", .34)
    tower = "#7EAAB0"
    far.part(poly((398, 306), (411, 92), (429, 92), (442, 306)), tower, lambda u, v: .3 - 1.1 * abs(u - .62) - .1 * v, panels(20, 20, .04, 8, False, .1), rim=.2)
    for y in (132, 176, 220, 264):
        far.part(rect(406 - (y - 92) * .06, y, 28 + (y - 92) * .12, 2), tower, .3)
    far.part(rect(400, 82, 40, 11), tower, lambda u, v: .3 - .5 * v, rim=.3)
    far.part(oval(420, 72, 12), "#FFFDE8", .3)
    far.glow(420, 72, 96, "#FFF8D0", .85, solid=True)
    for k in range(7):   # Todos los espejos apuntan ahí.
        x = 20 + k * 96
        far.part(poly((x - 3, 306), (x + 3, 306), (422, 76), (418, 74)), "#FFFBE0", 0, alpha=.12)
        panel(far, x, 292, 22, "#7AA6AC", "#D4F2EC", .05)
    far.mist("#EAF0D0", 262, 326, .5, 6)
    mid = Plane("#FFFFF4", "#33707E", 1)
    dunes(mid, 69, 292, 22, "#84B8B6", n=16)
    for x in range(30, W, 92):
        panel(mid, x, 292, 42, "#5E929A", "#BCE8E4")
    near = Plane("#F4FFF4", "#245C6C", 1)
    dunes(near, 71, 326, 18, "#5E9CA0", n=22)
    for x in (150, 470):
        panel(near, x, 312, 74, "#3E7480", "#A2D8DA", -.04)
    return {"sky": glassy_sky().plane(), "far": far, "mid": mid, "near": near}


def trench():
    """Trinchera de una guerra vieja: tablas, sacos y, arriba, un cielo que apenas entra."""
    back = Plane("#C8E8C8", "#0A1210", 1)
    back.fill(np.ones((H, W), bool), "#3C4A40", .06 - (YS / H) * .3, strata(26, .14, 5))
    back.part(poly((0, 0), (W, 0), (W, 44), (500, 60), (380, 40), (240, 66), (120, 46), (0, 58)), "#7E9A84", lambda u, v: .25 - .5 * v)
    for x in range(-10, W, 46):
        back.part(rect(x, 50 + (x * 7) % 14, 40, 300), "#4A4636", lambda u, v: .1 - .36 * v, planks(10, .12, 5, True, 90), rim=.14)
    back.veil("#4E6452", .24)
    far = Plane("#C0E0BC", "#0A1210", 1)
    for x in range(30, W, 107):
        far.part(rect(x, 30, 10, H), "#3E4636", lambda u, v: .22 - .8 * np.abs(u - .6), planks(5, .12, 13, True, 47))
    for y in (92, 206):
        far.part(rect(0, y, W, 9), "#3E4636", lambda u, v: .16 - .5 * v, planks(9, .12, 6), rim=.2)
    for x, y in ((66, 92), (290, 206), (500, 92)):   # Lámparas de aceite, cascos y cartas clavadas.
        far.part(line([(x, y + 8), (x, y + 24)], .5), "#20281E", 0)
        far.part(rect(x - 4, y + 24, 8, 11), "#5A4E30", .1, rim=.3)
        far.glow(x, y + 30, 84, "#F0C878", .5, solid=True)
        far.part(rect(x - 2, y + 26, 4, 7), "#FFE8A8", .3)
    for x in (188, 404, 600):
        for k in range(3):
            far.part(poly((x + k * 13, 116 + k * 5), (x + 9 + k * 13, 114 + k * 5), (x + 10 + k * 13, 127 + k * 5), (x + 1 + k * 13, 128 + k * 5)), "#C8C4A0", -.1 + k * .06)
    rng = np.random.default_rng(68)
    for row in range(4):
        for k in range(18):
            x = k * 37 + (row % 2) * 18 + rng.uniform(-3, 3)
            far.part(oval(x, 330 - row * 12, 20, 8), "#5A5C44", lambda u, v: .28 - .7 * v + rng.uniform(-.06, .06), grain(5, 90, .1), rim=.1)
    near = Plane("#90B090", "#060B0A", 1)
    for x in (0, 320):
        near.part(rect(x + 20, 0, 18, H), "#242C22", lambda u, v: .16 - .7 * np.abs(u - .6), planks(6, .1, 13, True, 47))
        brace(near, x + 29, 24, 54, 46, "#242C22")
    beam(near, 8, 16, "#242C22", 0, planks(8, .1, 9))
    for k in range(3):   # Alambre de púas.
        y = 296 + k * 15
        pts = [(x, y + 5 * np.sin(x * .05 + k * 2)) for x in range(-10, W + 12, 10)]
        near.part(line(pts, .5), "#2E3A2E", .1)
        for x, yy in pts[::3]:
            near.part(line([(x - 2, yy - 2), (x + 2, yy + 2)], .5), "#2E3A2E", .25)
            near.part(line([(x - 2, yy + 2), (x + 2, yy - 2)], .5), "#2E3A2E", .25)
    return {"sky": back, "far": far, "near": near}


def furnace_mouth(p, x, base, w, h, c, hot, lit):
    """Boca de horno: arco de ladrillo, reja y, si la fábrica vive, metal encendido."""
    p.part(rect(x - w * .8, base - h * 1.5, w * 1.6, h * 1.5), c, lambda u, v: .1 - .3 * v, bricks(12, 6, .1), rim=.2)
    arch(p, x, base, w, h, c, 8, .08)
    p.part(opening(x, base, w, h), hot if lit else "#1A1018", (lambda u, v: .1 + .5 * v) if lit else 0)
    for k in range(1, 5):
        p.part(line([(x - w / 2 + k * w / 5, base - h * .8), (x - w / 2 + k * w / 5, base)], .9), "#1A0E14", 0)
    p.part(rect(x - w / 2, base - h * .4, w, 2), "#1A0E14", .1)
    if lit:
        p.glow(x, base - h * .3, w * 2.3, "#FFA040", .5)


def forge_set(hot):
    light, dark = ("#FFB060", "#140810") if hot else ("#A8B8D8", "#0A0C18")
    c1, c2, c3 = ("#6E3834", "#54282C", "#2E161E") if hot else ("#4E5068", "#3C3E56", "#20222F")
    sky = Sky([(0, "#1C0E18"), (110, "#4A1C22"), (200, "#8C3626"), (270, "#D8622E"), (330, "#FFA048")] if hot else [(0, "#0E1222"), (140, "#242A44"), (250, "#444C6A"), (330, "#6A7288")])
    sky.clouds(-20, 230, *(("#F08848", "#7A2E2A", "#2A1018") if hot else ("#7A84A4", "#3A4260", "#161A2C")), .6, 4, 2.8, 71, (0, 8), .3, .9)
    back = sky.plane()
    far = Plane(light, dark, 1)
    factories(far, 71, 236, c1, .02, "#FFC860" if hot else "#2A2C40", "#5A2A28" if hot else "#4A4E66", (58, 120), hot, "#FF5A3A" if hot else None)
    far.veil("#C85A30" if hot else "#4A5270", np.clip((np.arange(H) - 140) / 190, 0, .55))
    mid = Plane(light, dark, 1)
    for x in (92, 312, 532):
        furnace_mouth(mid, x, 334, 58, 60, c2, "#FF9A38", hot)
        stack(mid, x + 62, 334, 118 + x % 41, 18, c2, 0, None)
    pipe(mid, [(-20, 214), (170, 214), (170, 176), (420, 176), (420, 226), (680, 226)], 8, c2, .06)
    mid.part(rect(0, 332, W, 28), c2, lambda u, v: 0 - .3 * v, bricks(12, 6, .1), rim=.3)
    near = Plane(light, dark, 1)
    for x in (20, 340):
        near.part(rect(x, 0, 15, H), c3, lambda u, v: .16 - .7 * np.abs(u - .6), panels(15, 36, .04, 4, True, .15))
    truss(near, 0, 26, W, 26, -20, c3, .04, 26)
    for x, y in ((110, 96), (232, 60), (470, 124), (590, 70)):
        chain(near, x, 26, y, c3, .08)
        hook(near, x, y, c3, .1)
    # Cuchara de colada: si vive, chorrea.
    x = 420
    chain(near, x - 16, 26, 70, c3, .08)
    chain(near, x + 16, 26, 70, c3, .08)
    near.part(poly((x - 24, 70), (x + 24, 70), (x + 17, 104), (x - 17, 104)), c3, lambda u, v: .25 - .6 * np.abs(u - .6), rim=.3)
    if hot:
        near.part(rect(x - 21, 70, 42, 3), "#FFC860", .3)
        near.glow(x, 72, 56, "#FF9A40", .6, solid=True)
    return {"sky": back, "far": far, "mid": mid, "near": near}


def forge():
    return forge_set(True)


def forgecold():
    return forge_set(False)


def office():
    """El despacho de Ossia: madera, cortinajes y toda la fábrica del otro lado del vidrio."""
    sky = Sky([(0, "#2C1838"), (90, "#64304A"), (170, "#B45444"), (230, "#F08C48"), (290, "#FFC470")])
    sky.clouds(10, 200, "#FFB070", "#A04C4C", "#3C1E38", .5, 4, 3.4, 75, (5, 7), .22).sun(204, 214, 24, "#FFF0C4", "#FFC068", 4, .8, .4)
    far = Plane("#FFC080", "#2A1024", -1)
    factories(far, 75, 268, "#70323E", .02, "#FFD070", "#8A4448", (60, 126))
    far.veil("#D86A44", np.clip((np.arange(H) - 170) / 160, 0, .5))
    near = Plane("#FFB878", "#160A16", -1)
    c = "#4A2430"
    for x in range(0, W, 128):   # Ventanal de piso a techo.
        near.part(rect(x - 7, 0, 14, 262), c, lambda u, v: .3 - .8 * np.abs(u - .35), planks(7, .08, 3, True), rim=.1)
        for k in (43, 86):
            near.part(rect(x + k, 22, 3, 240), c, .12)
        for s in (-1, 1):
            near.part(poly((x + s * 7, 0), (x + s * 34, 0), (x + s * 22, 90), (x + s * 13, 180), (x + s * 20, 262), (x + s * 7, 262)), "#8A2E38", lambda u, v: .2 * np.sin(u * 16) - .1 * v, rim=.14)
            near.part(rect(x + (s * 14) - 6, 176, 12, 3), "#E0B060", .1)
    near.part(rect(0, 0, W, 22), c, lambda u, v: .2 - .5 * v, planks(11, .08, 4), rim=.2, foot=.3)
    near.part(rect(0, 128, W, 4), c, .12)
    near.part(rect(0, 258, W, 102), c, lambda u, v: .16 - .4 * v, planks(10, .07, 6), rim=.4)
    for x in range(8, W, 64):
        near.part(rect(x, 274, 48, 60), "#5A2C36", lambda u, v: .12 - .3 * v, rim=.24, foot=.24)
        near.part(rect(x + 5, 279, 38, 50), "#4A2430", lambda u, v: .02 - .1 * v, rim=.12)
    return {"sky": sky.plane(), "far": far, "near": near}


SCENES = {"glass": glass, "glassfallen": glassfallen, "mirrors": mirrors, "trench": trench, "forge": forge, "forgecold": forgecold, "office": office}
