"""Capítulo 8: el Tendido, Mediodía, la subestación, las bobinas, la Jaula y la Corona."""
from math import cos, pi, sin

import numpy as np

from .inside import beam, chain, coil, column, curtain, hook, opening, wall
from .land import hills, peaks, pine
from .matter import grain, panels, rough, round_, shingles, streaks, tiles
from .noise import H, W
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import house, pipe, pylon, wire


def bolt(p, x, y1, y2, seed, c="#E8F4FF", power=.6):
    """Un rayo, con sus ramas y el cielo que alumbra."""
    rng = np.random.default_rng(seed)
    pts = [(x, y1)]
    while pts[-1][1] < y2:
        pts.append((pts[-1][0] + rng.uniform(-11, 11), pts[-1][1] + rng.uniform(9, 20)))
    p.glow(x, (y1 + y2) / 2, 120, "#A8C0FF", power * .5, .7, solid=False)
    for k in (3, 6):
        if k < len(pts):
            bx, by = pts[k]
            branch = [(bx, by)]
            for _ in range(4):
                branch.append((branch[-1][0] + rng.uniform(4, 13) * (-1) ** k, branch[-1][1] + rng.uniform(6, 14)))
            p.part(line(branch, .5), c, .1, alpha=.8)
    p.part(line(pts, 1.4), "#A8C4FF", .1)
    p.part(line(pts, .6), c, .3)


def line_():
    """El Tendido: torres hasta el horizonte, siempre lloviendo, y la Central arriba de todo."""
    sky = Sky([(0, "#101634"), (100, "#222C56"), (190, "#3E4A7A"), (260, "#66749C"), (330, "#8C98B4")])
    sky.clouds(-60, 150, "#6A78A8", "#2E3864", "#0E1430", .8, 4, 2.6, 311, (3, 8), .4)
    sky.clouds(90, 250, "#8A98C0", "#4A5686", "#222A52", .5, 5, 4, 312, (3, 8), .3, .85)
    back = sky.plane()
    bolt(back, 214, 60, 236, 7)
    bolt(back, 590, 84, 220, 12, power=.3)
    far = Plane("#C8D8FF", "#0C1230", 1)
    peaks(far, 313, 214, 44, "#4A5888", 5, None, .16)
    far.veil("#7484AC", .3)
    c = "#3A4576"   # La Central: una torre que se come las nubes.
    far.part(poly((384, 300), (410, 104), (420, 74), (468, 74), (478, 104), (508, 300)), c, lambda u, v: .3 - 1.1 * np.abs(u - .62) - .12 * v, panels(20, 20, .05, 8, False, .1), rim=.2)
    for y in (96, 134, 172, 210):
        s = (y - 74) * .13
        far.part(rect(414 - s, y, 60 + s * 2, 3), c, .3)
        for k in range(6):
            far.part(rect(418 - s + k * (54 + s * 2) / 6, y + 9, 5, 8), "#FFE88C", .1)
    for r in (34, 24, 14):
        far.part(line([(444 + cos(a) * r, 62 + sin(a) * r * .5) for a in np.linspace(0, 2 * pi, 26)], 1.1), "#C8B878", .1)
    far.part(oval(444, 62, 8), "#FFF8D0", .3)
    far.glow(444, 62, 88, "#FFF0A8", .7, solid=True)
    far.mist("#8494B8", 214, 330, .6, 9)
    mid = Plane("#B8C8F4", "#0A0F28", 1)
    ends = [pylon(mid, x, 316, t, "#2C3560", 0, w) for x, t, w in ((74, 126, 34), (232, 142, 38), (398, 126, 34), (556, 142, 38))]
    for a, b in zip(ends, ends[1:] + [[(x + W, y) for x, y in ends[0]]]):
        for j in (0, 1):
            wire(mid, a[j], b[j], 15, "#242C54", 0)
    hills(mid, 315, 292, 24, "#2A335E", 3, 0, None, .4, .4)
    rng = np.random.default_rng(316)
    for x in range(-4, W, 17):
        pine(mid, x + rng.uniform(-5, 5), 316 + rng.uniform(-4, 8), rng.uniform(16, 30), "#222A50", rng)
    near = Plane("#94A8DC", "#050818", 1)
    a = pylon(near, 150, 366, 330, "#181E3C", 0, 84)
    b = pylon(near, 510, 366, 330, "#181E3C", 0, 84)
    for (p1, p2) in ((a, b), (b, [(x + W, y) for x, y in a])):
        for j in (0, 1):
            wire(near, p1[j], p2[j], 30, "#10142C", 0, .9)
    return {"sky": back, "far": far, "mid": mid, "near": near}


def noon_set(night):
    """Mediodía: casas blancas y focos que no se apagaron en doce años. Hasta que sí."""
    if night:
        sky = Sky([(0, "#070C26"), (130, "#141E4A"), (250, "#2C3A70"), (340, "#4E5E90")])
        sky.stars(260, 260, "#F0F2FF", 18).band(.36, 100, 66, "#8C98E4", .55)
    else:
        sky = Sky([(0, "#66B4DC"), (100, "#9CD4E8"), (200, "#D4EEEC"), (300, "#FFF8E4")])
        sky.clouds(16, 180, "#FFFFFF", "#E0F0F0", "#A8CCD8", .42, 5, 4, 321, (0, 6), .22, .9).sun(330, 62, 26, "#FFFFFF", "#FFFCE8", 5, .8, .6)
    light, dark = ("#9CACE8", "#060A20") if night else ("#FFFFFF", "#7A5A54")
    c, r = ("#36447A", "#202A54") if night else ("#F4E4C4", "#C8805C")
    glass, lit = ("#FFD07A", .16) if night else ("#8CC4DC", 0)
    far = Plane(light, dark, 1)
    peaks(far, 322, 186, 40, "#222E5C" if night else "#C8C8B8", 5, None, .1)
    if not night:
        far.veil("#EAF4EC", .4)
    rng = np.random.default_rng(323)
    for row, (base, hz) in enumerate(((210, .5), (240, .26), (276, 0))):
        if row == 2:
            if not night:   # El torreón del reloj: siempre las doce.
                far.part(rect(300, 118, 36, 130), c, lambda u, v: .16 - .3 * v, rim=.3)
                far.part(poly((294, 120), (318, 88), (342, 120)), r, lambda u, v: .14 - .3 * u, shingles(8, 5, .1), rim=.3)
                far.part(oval(318, 142, 13), "#FFFFFF", .1, rim=.2)
                far.part(line([(318, 142), (318, 132)], .9), "#5A4A54", 0)
            else:
                far.part(rect(300, 118, 36, 130), c, lambda u, v: .06 - .3 * v, rim=.2)
                far.part(poly((294, 120), (318, 88), (342, 120)), r, .05, shingles(8, 5, .1), rim=.3)
                far.part(oval(318, 142, 13), "#FFE0A0", .1)
                far.part(line([(318, 142), (324, 136)], .9), "#141A3C", 0)
                far.glow(318, 142, 60, "#FFD890", .4)
        x = -18 - row * 11
        while x < W + 8:
            w, h = rng.uniform(38, 60), rng.uniform(30, 52)
            wall_ = mix((c, mix(c, "#E8B890", .4) if not night else c, mix(c, "#C8DCD0", .4) if not night else c)[rng.integers(0, 3)], "#26326A" if night else "#EAF0E4", hz)
            house(far, x, base + 60, w, h + 60, wall_, mix(r, "#26326A" if night else "#E8D8C8", hz), rng, glass, lit, .03, .3, None, rng.random() < .3, None, "flat" if rng.random() < .5 else "gable")
            if rng.random() < .3:
                far.part(poly((x + 4, base + 6), (x + w - 4, base + 6), (x + w + 2, base + 15), (x - 2, base + 15)), "#4E86A8" if not night else "#2A3E70", lambda u, v: .16 * np.sign(np.sin(u * 30)) - .1 * v, rim=.3)
            x += w * .98
    near = Plane(light, dark, 1)
    pole = "#1E264A" if night else "#8A746C"
    tops = []
    for x in (36, 196, 356, 516):   # Focos de estadio en cada esquina.
        near.part(rect(x - 2.5, 128, 6, 232), pole, lambda u, v: round_(u, v), rim=0)
        near.part(rect(x - 22, 118, 45, 6), pole, .1, rim=.3)
        for s in (-14, 0, 14):
            near.part(poly((x + s - 6, 124), (x + s + 6, 124), (x + s + 4, 136), (x + s - 4, 136)), pole, .1, rim=.2)
            near.part(oval(x + s, 136, 5, 2.6), "#FFFFFF" if not night else "#2C3866", .2 if not night else 0)
            if not night:
                near.glow(x + s, 138, 30, "#FFFFF0", .5, solid=True)
        tops.append((x, 150))
    for a, b in zip(tops, tops[1:] + [(tops[0][0] + W, 150)]):   # Ropa tendida, siempre seca.
        pts = wire(near, a, b, 13, pole)
        for k in range(3, 10, 2):
            x, y = pts[k]
            cloth_ = ("#E88A6A", "#6AA8C8", "#F8F0E0", "#E8C468")[(k + int(a[0])) % 4]
            near.part(poly((x - 6, y), (x + 6, y), (x + 5, y + 15), (x - 5, y + 15)), mix(cloth_, "#1C2450", .62) if night else cloth_, lambda u, v: .1 * np.sin(u * 14) - .1 * v, rim=.2)
    near.fill(YS >= 334, "#232C56" if night else "#D8BC98", .06 - (YS - 334) / 80, tiles(16, .06, 5, .12))
    return {"sky": sky.plane(), "far": far, "near": near}


def noon():
    return noon_set(False)


def noonnight():
    return noon_set(True)


def grid():
    """La subestación: tableros, fusibles del tamaño de una puerta y luces que todavía parpadean."""
    back = Plane("#D8F0FF", "#0A1018", 1)
    wall(back, "#56687A", panels(64, 60, .04, 33, True, .14), 0, -.32, -.36)
    rng = np.random.default_rng(331)
    for x in range(80, W, 160):
        back.part(rect(x - 58, 44, 116, 220), "#3E4E5E", lambda u, v: .1 - .24 * v, rim=.3, foot=.3)
        for r in range(3):
            y = 54 + r * 70
            back.part(rect(x - 50, y, 100, 58), "#1C2630", lambda u, v: .06 - .1 * v, rim=0)
            for j in range(4):
                for k in range(9):
                    on = rng.random()
                    c = "#FFD860" if on < .16 else "#6AE0B8" if on < .24 else "#E85A4A" if on < .27 else "#3E5060"
                    back.part(rect(x - 44 + k * 10.6, y + 8 + j * 12, 4, 4), c, .2 if on < .27 else 0)
                    if on < .16:
                        back.glow(x - 42 + k * 10.6, y + 10 + j * 12, 11, c, .5)
            back.part(poly((x - 50, y), (x - 20, y), (x - 44, y + 58), (x - 50, y + 58)), "#A8C8D8", 0, alpha=.1)
        for k in range(4):   # Agujas que ya no miden nada.
            gx = x - 40 + k * 27
            back.part(oval(gx, 284, 10), "#8094A4", .1, rim=.3)
            back.part(oval(gx, 284, 8), "#F0F4E4", lambda u, v: .1 - .2 * v)
            back.part(line([(gx, 284), (gx + cos(-1 - k) * 6, 284 + sin(-1 - k) * 6)], .6), "#C84A3C", 0)
    back.part(rect(0, 308, W, 52), "#44566A", lambda u, v: .1 - .4 * v, panels(64, 26, .04, 6), rim=.4)
    far = Plane("#C8E4F8", "#080D14", 1)
    for x in range(0, W, 160):   # Aisladores de porcelana.
        for k in (-8, 8):
            far.part(rect(x + k - 1.5, 0, 3, 40), "#2A3644", 0)
            for j in range(4):
                far.part(oval(x + k, 40 + j * 7, 6.4, 3), "#A8703C", lambda u, v: .3 - .7 * v, rim=.3)
            far.part(rect(x + k - 1.5, 66, 3, 260), "#8A5A3C", lambda u, v: .3 - .6 * u)
    near = Plane("#A8C4D8", "#04070C", 1)
    for x in (24, 344):
        for k in range(3):
            pipe(near, [(x + k * 9, -20), (x + k * 9, 380)], 3, ("#2A3440", "#A84A3C", "#2A3440")[k], -.05)
        for y in (60, 190, 316):
            near.part(rect(x - 7, y, 34, 8), "#323E4C", lambda u, v: .16 - .4 * v, rim=.3)
    near.part(rect(0, -2, W, 14), "#26303C", lambda u, v: .1 - .4 * v, panels(40, 14, .04, 4), rim=0, foot=.3)
    return {"sky": back, "far": far, "near": near}


def coil_room():
    """El corazón de la Central: anillos de cobre y un núcleo que late."""
    back = Plane("#F0D0FF", "#10082A", 1)
    wall(back, "#4E3A7A", panels(80, 60, .04, 37, True, .14), -.02, -.36, -.36)
    for x in (150, 470):
        for r, c in ((112, "#5E4A92"), (92, "#3A2A62"), (84, "#C07848"), (62, "#7A4A3C"), (54, "#4A2E5E"), (38, "#C890F0")):
            back.part(oval(x, 166, r), c, lambda u, v, r=r: .2 - .4 * v + .1 * (u - .5), streaks(4, .04), rim=.26)
        for k in range(44):   # El bobinado: vueltas de cobre alrededor del anillo.
            a, b = k * pi / 22, k * pi / 22 + .1
            back.part(poly((x + cos(a) * 62, 166 + sin(a) * 62), (x + cos(a) * 87, 166 + sin(a) * 87), (x + cos(b) * 87, 166 + sin(b) * 87), (x + cos(b) * 62, 166 + sin(b) * 62)), "#D88C50", .22 * sin(-a) + .04 + .1 * cos(a), rim=.2)
        for k in range(12):
            a = k * pi / 6 + .2
            back.part(oval(x + cos(a) * 102, 166 + sin(a) * 102, 3), "#A890D8", .2, rim=.2)
        back.part(oval(x, 166, 25), "#FFF4FF", .2)
        back.glow(x, 166, 190, "#D890FF", .62)
    far = Plane("#FFDCC0", "#0E0624", 1)
    for x in (310, 630):
        coil(far, x, 70, 290, 24, "#7A5EA8", "#C87A48", 0, 8)
        far.part(oval(x, 56, 34, 13), "#9A82CC", lambda u, v: .4 - .8 * v, rim=.3)
        for k in range(3):   # Chispas que saltan del borde.
            pts = [(x + 30, 56)]
            for j in range(4):
                pts.append((pts[-1][0] + 9, pts[-1][1] + (-1) ** (j + k) * 7 + k * 3))
            far.part(line(pts, .5), "#F0E0FF", .3, alpha=.8)
        far.glow(x, 56, 70, "#C8A0FF", .4, solid=True)
    far.part(rect(0, 316, W, 44), "#3A2A5E", lambda u, v: .1 - .4 * v, panels(40, 22, .05, 5), rim=.4)
    near = Plane("#C8A0E8", "#05021A", 1)
    for x in range(0, W, 160):   # Cables gruesos que entran al piso.
        pts = [(x + 6 + (1 - cos(t)) * 74, 330 - sin(t) * 62) for t in np.linspace(0, pi, 16)]
        near.part(line(pts, 5), "#1C1236", .02, rim=.4)
        for q in (2, 7, 12):
            near.part(oval(*pts[q], 7), "#3A2A5E", .1, rim=.3)
    near.fill(YS >= 332, "#1C1236", .05 - (YS - 332) / 60, panels(40, 28, .04, 6))
    beam(near, -2, 15, "#1C1236", 0, panels(40, 15, .04, 4))
    for x in range(32, W, 128):
        near.part(rect(x - 6, 12, 12, 20), "#2A1C4A", .05, rim=.3)
        near.part(rect(x - 3, 32, 6, 5), "#FFB860", .2)
    return {"sky": back, "far": far, "near": near}


def cage():
    """La Jaula: arcos de hierro alrededor de un rayo que nadie pudo apagar."""
    back = Plane("#B0C0FF", "#06081C", 1)
    wall(back, "#2E3866", rough(341, 10, .14, (3, -4)), -.04, -.36, -.3)
    back.glow(320, 190, 280, "#6A7CE0", .5)
    bolt(back, 300, 30, 330, 5, power=.9)
    bolt(back, 470, 60, 300, 16, power=.4)
    back.veil("#38448A", .2)
    far = Plane("#A8B8F4", "#080A20", 1)
    for x in range(80, W, 160):   # Nervaduras de la jaula.
        for t, c, l in ((7, "#48548E", .04), (2, "#7082C8", .1)):
            far.part(line([(x - 76, 360), (x - 76, 118)] + [(x - cos(k * pi / 14) * 76, 118 - sin(k * pi / 14) * 76) for k in range(15)] + [(x + 76, 360)], t), c, l, rim=.3 if t > 3 else 0)
        for k in range(-2, 3):
            far.part(rect(x + k * 26 - 1, 118 - 60 + abs(k) * 12, 3, 310), "#3E4A82", 0)
        for y in (146, 250):
            far.part(rect(x - 76, y, 152, 5), "#48548E", lambda u, v: .2 - .5 * v, rim=.3)
        for y in (148, 252):
            for k in range(-2, 3):
                far.part(oval(x + k * 26 + .5, y, 3.4), "#7082C8", .1, rim=.2)
    near = Plane("#8494DC", "#03040F", 1)
    for x, y in ((70, 128), (222, 70), (396, 176), (560, 96)):
        chain(near, x, -4, y, "#1E2648", .05, True)
        hook(near, x, y, "#1E2648", .08, 14)
    near.part(rect(0, 336, W, 24), "#161C3A", lambda u, v: .1 - .4 * v, panels(40, 24, .04, 5), rim=.5)
    return {"sky": back, "far": far, "near": near}


def crown():
    """La Corona: el salón de Kade, con ventanales a la noche que él ilumina."""
    back = Plane("#FFF4D0", "#3A1024", 1)
    wall(back, "#A8505E", grain(4, 60, .03) + (np.sin(XS * pi / 20) * np.sin(YS * pi / 26) > .5) * .06, .04, -.2, -.26)
    for x in range(80, W, 160):
        back.part(rect(x - 56, 30, 112, 238), "#E8C878", lambda u, v: .2 - .3 * v, rim=.4, foot=.3)
        shape = opening(x, 262, 96, 224)
        back.part(shape, "#2A2C5E", lambda u, v: -.1 + .5 * v)
        m = np.zeros((H, W), bool)
        for dx in (-W, 0, W):
            m |= shape.raster(0, 0, W, H, dx)
        rng = np.random.default_rng(x)
        for _ in range(26):
            back.part(rect(x + rng.uniform(-46, 46), rng.uniform(44, 180), 1.4, 1.4), "#FFFFFF", .2, clip=m)
        for k in range(9):   # La ciudad, ahí abajo, entera encendida.
            hx = x - 48 + k * 11
            h = 22 + (k * 13 + x) % 26
            back.part(rect(hx, 262 - h, 10, h), "#4A3E72", 0, clip=m)
            for j in range(int(h // 7)):
                back.part(rect(hx + 2 + (j % 2) * 4, 262 - h + 3 + j * 7, 2, 3), "#FFE08A", .2, clip=m)
        for k in (-24, 0, 24):
            back.part(rect(x + k - 1, 40, 2, 222), "#E8C878", .05)
        for y in (104, 160, 214):
            back.part(rect(x - 48, y, 96, 2), "#E8C878", .05)
        back.glow(x, 240, 70, "#FFE0A0", .34)
        for s in (-1, 1):
            curtain(back, x + s * 58, 30, 40, 236, "#7E2A4C", .02, True, -s)
        back.part(rect(x - 64, 20, 128, 13), "#E8C878", lambda u, v: .3 - .5 * v, rim=.4, foot=.3)
    back.part(rect(0, 268, W, 10), "#E8C878", lambda u, v: .2 - .5 * v, rim=.4)
    back.part(rect(0, 278, W, 82), "#7E3448", lambda u, v: .1 - .3 * v)
    far = Plane("#FFF0C8", "#2A0A1C", 1)
    for x in range(0, W, 320):
        column(far, x, 34, "#F0E0C8", .02, 0, 346, streaks(9, .04), 20)
        for y in (24, 300):
            far.part(rect(x - 21, y, 42, 5), "#E0B050", lambda u, v: round_(u, v) + .1, rim=.3)
    for x in (160, 480):   # Arañas de cristal.
        far.part(line([(x, 0), (x, 46)], 1), "#E0B050", 0)
        far.part(poly((x - 40, 60), (x + 40, 60), (x + 22, 76), (x - 22, 76)), "#E0B050", lambda u, v: .2 - .3 * v, rim=.4)
        for k in range(9):
            a = x - 38 + k * 9.5
            far.part(rect(a - 1, 50, 2.4, 9), "#FFFDF0", .2)
            far.part(line([(a, 62), (a, 70 + 12 * sin(k / 8 * pi))], .5), "#FFF8E0", .2)
            far.part(oval(a, 73 + 12 * sin(k / 8 * pi), 1.6, 2.4), "#FFFFFF", .2)
        far.glow(x, 58, 120, "#FFF0C0", .6, solid=True)
    near = Plane("#F8C8A8", "#14040E", 1)
    near.part(rect(0, 344, W, 16), "#5E2438", 0, rim=.4)
    near.part(rect(0, 306, W, 7), "#5E2438", lambda u, v: .2 - .4 * v, rim=.5)
    for x in range(10, W, 27):   # Balaustrada.
        near.part(poly((x - 3, 313), (x + 3, 313), (x + 6, 326), (x + 3, 344), (x - 3, 344), (x - 6, 326)), "#5E2438", lambda u, v: round_(u, v) + .06, rim=.2)
    return {"sky": back, "far": far, "near": near}


SCENES = {"line": line_, "noon": noon, "noonnight": noonnight, "grid": grid, "coil": coil_room, "cage": cage, "crown": crown}
