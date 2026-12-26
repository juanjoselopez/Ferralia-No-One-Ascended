"""Prólogo y capítulo 1: el vertedero, Cogsend, los techos, el andén, las ruinas, el abismo y la ciudad de abajo."""
import numpy as np

from .inside import arch, beam, column, opening, wall
from .land import dead_tree, hills, peaks, reeds, rubble
from .matter import bricks, panels, planks, rough, shingles, tiles
from .noise import H, W
from .plane import YS, Plane, line, mix, poly, rect
from .sky import Sky
from .works import box, crane, hall, house, pipe, silo, smoke, stack, truss, window, wire


def factories(p, seed, base, color, light=0, glass="#FFB45A", plume="#7A4A62", tall=(60, 130), smoky=True, lamp="#FF5A50", n=6):
    """Una hilera de complejos: naves, tanques y chimeneas que humean hacia el mismo lado."""
    rng = np.random.default_rng(seed)
    step = W / n
    p.fill(YS >= base + 40, color, light - .12 - np.clip((YS - base - 40) / 120, 0, .4), rough(seed, 30, .14))   # El suelo que las sostiene.
    jobs = []
    for k in range(n):
        x, w = k * step + rng.uniform(-8, 8), step * rng.uniform(.72, 1.05)
        for j in range(rng.integers(2, 4)):
            sx = x + w * (.18 + .3 * j)
            top = base - rng.uniform(*tall)
            jobs.append((sx, top, rng.uniform(7, 12)))
        if rng.random() < .55:
            silo(p, x + w * .8, base, rng.uniform(16, 26), rng.uniform(24, 44), color, light - .05)
    if smoky:
        for i, (sx, top, w) in enumerate(jobs):
            if i % 2 == 0:
                smoke(p, sx, top - 4, plume, rng.uniform(100, 170), 90, 3.4, 15, seed + i, light - .05, .72)
    for sx, top, w in jobs:
        stack(p, sx, base + 10, top, w, color, light, None, lamp)
    for k in range(n):
        x, w = k * step + rng.uniform(-6, 6), step * rng.uniform(.6, .95)
        hall(p, x, base + 60, w, rng.uniform(78, 96), color, rng, glass, light, "saw" if rng.random() < .6 else "flat")


def dump():
    sky = Sky([(0, "#3B2A5E"), (70, "#6A3B6E"), (140, "#B4566A"), (200, "#E8855A"), (250, "#FFB868"), (300, "#FFD890")])
    sky.clouds(10, 170, "#FFC890", "#C86878", "#5E3A6A", .5, 5, 3.4, 11, (4, 7), .22)
    sky.sun(452, 226, 25, "#FFF6D0", "#FFD080", 4.4, .8, .5)
    far = Plane("#FFC080", "#3A1F4A", 1)
    peaks(far, 3, 196, 62, "#A85068", 4, None, .2)
    factories(far, 4, 252, "#8C4460", .02, "#FFD27A", "#A05A6C", (62, 128))
    far.veil("#EE8C62", np.clip((np.arange(H) - 150) / 170, 0, .62))
    mid = Plane("#FFB070", "#2A1636", 1)
    for x, tall, reach, flip in ((96, 150, 92, 1), (520, 124, 74, -1)):
        crane(mid, x, 330, tall, reach, "#6E3450", -.05, flip, 46)
    rubble(mid, 8, 256, 48, "#6E3A52", ("#8A4A50", "#5A3A60", "#A05C4A", "#4E4466"), .05, 150)
    mid.mist("#E08A66", 262, 360, .5, 6)
    near = Plane("#FF9A5C", "#1C1028", 1)
    rubble(near, 21, 306, 40, "#452742", ("#5A3040", "#3A2C4C", "#6A3A3A"), -.05, 110)
    for x in (40, 236, 418, 566):
        near.part(line([(x, 330), (x + (x % 5 - 2) * 5, 262 - x % 30)], 1.6), "#4A2A44", 0, rim=.3)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def town():
    sky = Sky([(0, "#241B4A"), (80, "#4E3272"), (150, "#96507E"), (210, "#D8746E"), (260, "#F8A870"), (320, "#FFD08C")])
    sky.clouds(0, 190, "#F8A080", "#8A4C80", "#3A2860", .48, 5, 3.6, 12, (-5, 7), .2)
    far = Plane("#F8A880", "#2A1C50", -1)
    factories(far, 5, 236, "#6A4076", 0, "#FFC070", "#7E4C7C", (56, 112))
    far.veil("#D07478", np.clip((np.arange(H) - 130) / 190, 0, .6))
    mid = Plane("#FFB080", "#1E1540", -1)
    rng = np.random.default_rng(6)
    for row, (base, tone) in enumerate(((262, .3), (296, 0))):
        x = -10 - row * 18
        while x < W - 20:
            w, h = rng.uniform(40, 62), rng.uniform(30, 58)
            wall_, roof = mix(("#7A4E78", "#8A566A", "#6A4A7E", "#94606A")[rng.integers(0, 4)], "#C87878", tone * .8), mix(("#4E2E5A", "#5E3450", "#443060")[rng.integers(0, 3)], "#A86078", tone * .8)
            house(mid, x, base + 70, w, h + 70, wall_, roof, rng, "#FFD07A", .42, .02)
            x += w * .94
    mid.mist("#B8647A", 250, 360, .42, 9)
    near = Plane("#E88A70", "#140E2C", -1)
    for x in (24, 226, 430):   # Postes con cables: el pueblo cuelga de una sola línea.
        near.part(rect(x, 150, 5, 210), "#3A2448", lambda u, v: .2 - .5 * u, planks(5, .1, 13, True, 47))
        near.part(rect(x - 18, 160, 41, 4), "#3A2448", .05, rim=.25)
        for k in (-14, 0, 14):
            near.part(rect(x + 1 + k, 155, 3, 5), "#8A5A70", .1)
    for a, b in ((24, 226), (226, 430), (430, 664)):
        for k in (-13, 15):
            wire(near, (a + 2 + k, 156), (b + 2 + k, 156), 17 + k * .2, "#2A1A3C")
    x = -20
    while x < W - 10:
        w = rng.uniform(70, 104)
        house(near, x, 400, w, rng.uniform(78, 104), "#38244A", "#281A3C", rng, "#FFC060", .3, -.12)
        x += w * 1.24
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def townclear():
    """La misma vista, la primera noche sin fuego en la Refinería."""
    sky = Sky([(0, "#0B1030"), (110, "#1C2658"), (200, "#364480"), (280, "#6A74A4"), (340, "#8E94B8")])
    sky.band(-.35, 90, 70, "#7A86D0", .4).stars(210, 230).moon(500, 66, 17)
    return {"sky": sky.plane()}


def roofs():
    sky = Sky([(0, "#140F34"), (100, "#2E2258"), (180, "#5A3A7C"), (240, "#94588C"), (290, "#CC8490")])
    sky.stars(60, 120, "#C8C0F0", 4).clouds(30, 220, "#B87AA8", "#5C3C84", "#22184A", .42, 5, 4, 14, (-6, -5), .2)
    sky.moon(150, 82, 21, "#F8EEDC", "#A890D0")
    far = Plane("#C890B8", "#160F36", -1)
    factories(far, 12, 246, "#4C3672", 0, "#F0A860", "#584282", (58, 118))
    far.veil("#8A588C", np.clip((np.arange(H) - 150) / 190, 0, .5))
    mid = Plane("#C89AC0", "#120C2C", -1)
    rng = np.random.default_rng(14)
    x = -12
    while x < W - 16:
        w = rng.uniform(44, 74)
        house(mid, x, 370, w, rng.uniform(92, 134), "#3E2C62", "#2C2050", rng, "#F8B860", .34, .02)
        if rng.random() < .5:   # Tanque de agua sobre zancos, como en todos los techos de Cogsend.
            top = 246 - rng.uniform(0, 26)
            for k in (3, 15):
                mid.part(line([(x + k, top + 26), (x + k, top + 60)], .8), "#3A2A5C", 0)
            silo(mid, x, top + 28, 19, 26, "#5A3E66", 0, 3, False)
            mid.part(poly((x - 2, top + 3), (x + 9.5, top - 7), (x + 21, top + 3)), "#4A3258", .05, rim=.3)
        x += w * .98
    near = Plane("#A878B0", "#0C0822", -1)
    x = -30
    while x < W - 20:   # Aleros en primer plano, a oscuras.
        w = rng.uniform(110, 170)
        near.part(poly((x, 362), (x + 10, 322), (x + w * .5, 296 - w * .08), (x + w - 10, 322), (x + w, 362)), "#22183E", lambda u, v: .1 - .3 * v, shingles(12, 7, .1), rim=.32)
        box(near, x + w * .7, 324, 15, 40, "#2A1E48", bricks(8, 5, .08), .05)
        near.part(rect(x + w * .7 - 2, 283, 19, 3), "#2A1E48", .2)
        ax = x + w * .3
        near.part(line([(ax, 312), (ax, 262)], .6), "#2A1E48", .1)
        for k in range(4):
            near.part(line([(ax - 10 + k * 2, 266 + k * 6), (ax + 10 - k * 2, 266 + k * 6)], .5), "#2A1E48", .15)
        x += w * 1.28
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def dock():
    """El andén bajo la ciudad: grúas y faros de tren contra el humo."""
    sky = Sky([(0, "#0A0A1E"), (120, "#1A1A3C"), (200, "#37305A"), (260, "#6A4464"), (310, "#94586A")])
    sky.clouds(20, 240, "#5A4878", "#2A2650", "#0E0E26", .5, 4, 3, 22, (0, -7), .3, .8)
    far = Plane("#A8708A", "#0C0A22", 1)
    factories(far, 21, 246, "#302850", 0, "#F0A060", "#3C3260", (60, 126))
    far.veil("#5E4262", np.clip((np.arange(H) - 160) / 180, 0, .5))
    mid = Plane("#B08098", "#0A0820", 1)
    for x, tall, reach, flip in ((84, 178, 104, 1), (300, 148, 88, -1), (520, 192, 112, 1)):
        crane(mid, x, 330, tall, reach, "#2E2650", 0, flip, 60)
    rng = np.random.default_rng(23)
    x = 0
    while x < W - 6:   # Contenedores apilados.
        w = rng.uniform(44, 62)
        for k in range(rng.integers(1, 4)):
            c = ("#4A3A66", "#5C3E5E", "#36426A", "#4E4A5E")[rng.integers(0, 4)]
            box(mid, x + rng.uniform(-3, 3), 330 - k * 25, w, 25, c, panels(8, 25, .05, 9, False, .22), -.04 - k * .02)
        x += w + 2
    ground_ = rect(0, 330, W, 30)
    mid.part(ground_, "#1E1836", 0)
    near = Plane("#8A6890", "#06061A", 1)
    for x in (60, 380):
        near.part(rect(x, 0, 16, H), "#1C1836", lambda u, v: .25 - .8 * np.abs(u - .65), panels(16, 40, .04, 4, True, .15))
        for s in (-1, 1):
            near.part(poly((x + 8, 40), (x + 8 + s * 62, 0), (x + 8 + s * 48, 0), (x + 8, 26)), "#1C1836", .04, rim=.3)
    truss(near, 0, 10, W, 10, -14, "#1C1836", .02, 20)
    for x in (222, 540):
        near.part(line([(x, 10), (x, 58)], .5), "#1C1836", 0)
        near.part(poly((x - 4, 58), (x + 4, 58), (x + 12, 68), (x - 12, 68)), "#2A2244", .1, rim=.3)
        near.glow(x, 72, 60, "#FFC880", .5, solid=True)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def chamber():
    """Una nave de los Hacedores: pilares que se pierden en el verde y, atrás, una pared de puertas iguales."""
    back = Plane("#D0FFF0", "#0C2A34", 1)
    wall(back, "#3A7478", tiles(32, .03, 5, .1), .02, -.35, -.2)
    for x in range(24, W, 80):   # Puertas numeradas, todas cerradas.
        for y in (92, 208):
            back.part(rect(x, y, 34, 74), "#2C6068", lambda u, v: .12 - .4 * v, None, rim=.24)
            back.part(rect(x + 4, y + 6, 26, 62), "#3E7E82", lambda u, v: .16 - .34 * v + .1 * (u > .8), rim=.2)
            back.part(rect(x + 14, y + 14, 6, 6), "#BFF6E4", .3)
            back.glow(x + 17, y + 17, 22, "#BFF6E4", .22)
        back.part(rect(x - 14, 176, 80, 5), "#58A09C", .15, rim=.3)
    back.veil("#5C9C98", .3)
    far = Plane("#C8FFF0", "#0E2E38", 1)
    for x in range(40, W, 160):
        column(far, x, 30, "#34707A", .02, 0, 330, panels(32, 45, .03, 6, False, .12), 14)
        for y in (58, 150, 242):
            far.part(rect(x - 13, y, 26, 2), "#A8F0E0", .2)
    for y in (24, 176):
        far.part(rect(0, y, W, 9), "#2C6470", lambda u, v: .2 - .5 * v, rim=.25)
    far.part(rect(0, 322, W, 38), "#2A5E68", lambda u, v: .1 - .4 * v, rim=.3)
    for x in range(120, W, 160):   # Haces que caen entre pilares.
        for k in range(3):
            far.part(poly((x - 12 + k * 4, 0), (x + 12 - k * 4, 0), (x - 34 - k * 6, 330), (x - 74 + k * 12, 330)), "#B8F4E4", 0, alpha=.07)
    far.veil("#4A8A8C", .16)
    near = Plane("#9ADCD0", "#06181F", 1)
    for x in (120, 440):
        column(near, x, 44, "#1C4650", -.06, 0, H, panels(44, 60, .03, 7, False, .14), 20)
        near.part(rect(x - 3, 96, 6, 90), "#8AE8D8", .1)
        near.glow(x, 140, 46, "#8AE8D8", .35)
    pipe(near, [(-20, 30), (240, 30), (240, 14), (680, 14)], 7, "#1E4A54", -.04)
    return {"sky": back, "far": far, "near": near}


def abyss():
    """Desde el borde se ven los ocho complejos a la vez."""
    sky = Sky([(0, "#0D0F30"), (90, "#251F50"), (160, "#523470"), (220, "#9A4E78"), (266, "#E07C6C"), (300, "#FFB878")])
    sky.stars(50, 90, "#B8B8F0", 5).clouds(20, 230, "#E08478", "#6A3E78", "#1E1A48", .46, 4, 4, 33, (0, 8), .22)
    far = Plane("#FFB080", "#1C1444", 1)
    peaks(far, 31, 226, 46, "#5A3868", 5, None, .2)
    rng = np.random.default_rng(31)
    for i in range(8):
        x = 40 + i * 80
        smoke(far, x - 2, 204, "#5C3E6E", 170, 78, 3.6, 17, 60 + i, .02, .85, 30)
        stack(far, x - 3, 258, 210, 9, "#4A2E60", .05, None, "#FF6A4A")
        stack(far, x + 10, 258, 226, 7, "#4A2E60", .05)
        hall(far, x - 24, 276, 48, 28, "#4E3062", rng, "#FFC060", .05, "saw", .7)
    far.veil("#C8646E", np.clip((np.arange(H) - 220) / 120, 0, .55))
    mid = Plane("#E88A70", "#150F34", 1)
    hills(mid, 34, 268, 44, "#3C2854", 3, 0, None, .35, .5)
    for x in range(30, W, 74):
        dead_tree(mid, x + x % 23, 300 + x % 9, 24 + x % 17, "#2E2048", rng)
    mid.mist("#8A4A6C", 280, 360, .5, 8)
    near = Plane("#B06A78", "#0A0820", 1)
    hills(near, 33, 312, 34, "#201838", 3, -.05, None, .4, .4)
    reeds(near, 35, 330, 26, "#2A1E44", 90)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def sewer():
    """Alcantarillas: bóvedas de ladrillo, una tras otra, con agua verde al fondo."""
    back = Plane("#A8E0A0", "#07100F", -1)
    wall(back, "#2C4640", bricks(16, 8, .09), -.02, -.4, -.3)
    for x in (110, 430):   # Dos túneles que siguen hasta perderse.
        for k in range(5):
            w, h = 150 - k * 27, 214 - k * 32
            back.part(opening(x, 318 - k * 9, w, h), mix("#2A443C", "#8AC88A", k * .15), lambda u, v, k=k: -.12 + .06 * k - .24 * v, bricks(16 - k * 2, 8 - k, .07))
            arch(back, x, 318 - k * 9, w, h, mix("#34524A", "#7AB880", k * .15), 9 - k * 1.4, .02)
        back.glow(x, 236, 70, "#C8F0A0", .5)
    back.part(rect(0, 316, W, 44), "#2E5A40", lambda u, v: .1 - .5 * v)
    for k in range(70):
        gx, gy = (k * 97) % W, 320 + (k * 31) % 36
        back.part(line([(gx, gy), (gx + 5 + k % 9, gy)], .5), "#9AD890", 0, alpha=.4)
    far = Plane("#A0D8A0", "#060E0E", -1)
    pipe(far, [(-20, 66), (250, 66), (250, 128), (420, 128), (420, 52), (680, 52)], 9, "#3A5A4E", -.05)
    pipe(far, [(-20, 252), (190, 252), (190, 380)], 7, "#46584A", -.08)
    pipe(far, [(560, -20), (560, 200), (680, 200)], 6, "#4E5A44", -.08)
    for x, y in ((250, 128), (420, 128), (190, 252)):   # Lo que gotea deja barba.
        for k in range(6):
            far.part(line([(x - 10 + k * 4, y + 9), (x - 10 + k * 4, y + 16 + (k * 7) % 15)], .7), "#5E8A54", .05)
    near = Plane("#6AA080", "#040908", -1)
    for x in (300, 620):
        column(near, x, 40, "#1C302C", -.12, 0, H, bricks(14, 8, .07), 16)
    beam(near, 0, 16, "#1C302C", -.1, bricks(14, 8, .07))
    for x, n in ((60, 7), (330, 5), (470, 8)):
        for k in range(n):
            near.part(line([(x + k * 6, 14), (x + k * 6 + (k % 3 - 1) * 3, 26 + (k * 13) % 34)], .9), "#2E4A38", 0)
    return {"sky": back, "far": far, "near": near}


def domed(stops, name):
    return Sky(stops, 3, 6)


def dome():
    """La cúpula rota de La Linterna: hierro curvo, vidrio que falta y la ciudad vieja alrededor."""
    far = Plane("#8E8CC8", "#0C0C26", 1)
    for x in range(0, W, 128):
        far.part(line([(x + 64 - 64 * (1 - (k / 12) ** 2) * 0 + 0, k * 30) for k in range(13)], 2.6), "#2E2C54", 0, rim=.4)
    for y, r in ((54, 2), (150, 2.6), (250, 2)):
        far.part(line([(-4, y), (W + 4, y)], r), "#2E2C54", .02, rim=.35)
    rng = np.random.default_rng(57)
    for col in range(5):
        for row, (y0, y1) in enumerate(((0, 52), (57, 146), (155, 247))):
            x0 = col * 128 - 61
            kind = rng.integers(0, 4)
            if kind == 0:   # Vidrio entero: apenas un reflejo.
                far.part(rect(x0, y0, 122, y1 - y0), "#5A62A0", lambda u, v: .2 * ((u + v * .6) % .5 < .1), alpha=.12)
            elif kind == 1:   # Astillado en una esquina.
                far.part(poly((x0, y1), (x0, y0 + 20), (x0 + 22, y1 - 34), (x0 + 48, y1 - 20), (x0 + 70, y1)), "#8A94D0", .1, alpha=.22, rim=.5)
    mid = Plane("#8480B8", "#0A0A20", 1)
    for x, w, h in ((-14, 58, 92), (70, 40, 128), (140, 66, 78), (252, 46, 142), (330, 70, 96), (430, 38, 118), (496, 74, 84), (590, 44, 132)):
        c = "#262548"
        box(mid, x, 372, w, h, c, bricks(10, 6, .07), .02)
        for r in range(int(h // 18)):
            for k in range(int(w // 14)):
                if (r * 7 + k * 5 + int(x)) % 6:
                    window(mid, x + 5 + k * 13, 372 - h + 8 + r * 17, 6, 9, "#14142E" if (r * 5 + k * 3 + int(x)) % 11 else "#F0B060", 0 if (r * 5 + k * 3 + int(x)) % 11 else 1, "#34335E", True)
        mid.part(poly((x, 372 - h), (x + w * .3, 372 - h - 8), (x + w * .5, 372 - h - 2), (x + w * .8, 372 - h - 13), (x + w, 372 - h)), c, .05, bricks(10, 6, .07), rim=.35)
    mid.mist("#3A3A70", 280, 360, .55, 4)
    near = Plane("#6C6AA8", "#06061A", 1)
    rubble(near, 57, 326, 26, "#1C1B38", ("#26244A", "#2A2240"), -.02, 80)
    return {"far": far, "mid": mid, "near": near, "sky": Sky([(0, "#0C1030"), (140, "#1C2050"), (300, "#3A3670")]).stars(120, 250).plane()}


def smoky():
    """Hasta que se apagan las ocho fábricas, arriba no hay cielo: hay humo."""
    sky = Sky([(0, "#1E1A2E"), (140, "#332A40"), (240, "#4A3A4C"), (340, "#6A4E54")])
    sky.clouds(-60, 200, "#6E5662", "#453848", "#221C30", .78, 4, 2.4, 71, (0, 8), .5, .95)
    sky.clouds(120, 360, "#7E6064", "#524250", "#2E2638", .6, 5, 3.4, 72, (0, 8), .4, .8)
    return {"sky": sky.plane()}


def starry():
    sky = Sky([(0, "#080C28"), (150, "#171C52"), (270, "#343A7C"), (350, "#565A94")])
    sky.band(.4, 130, 74, "#98A0F0", .6).stars(330, 300, "#EEF0FF", 12)
    return {"sky": sky.plane()}


SCENES = {"dump": dump, "town": town, "townclear": townclear, "roofs": roofs, "dock": dock, "chamber": chamber, "abyss": abyss, "sewer": sewer, "dome": dome, "smoky": smoky, "starry": starry}
