"""Capítulo 9: la costa de los Huesos, la Grada, el dique seco, la soldadura, los cascos y la Capitana."""
from math import cos, pi, sin

import numpy as np

from .inside import chain, hook, lamp, porthole, wall
from .land import hills, peaks, reeds, water
from .matter import panels, planks, rough, round_, streaks
from .noise import H, W
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .tide import hulk
from .works import box, bunting, crane, hall, pipe, ship, smoke, truss

FLAGS = ("#C85048", "#E0A848", "#F0E4CC", "#4E8AA0")


def bones(p, x, base, s, c, light=0, n=7, flip=1):
    """Costillas de un barco enterrado: parecen las de un animal."""
    for k in range(n):
        q = sin((k + 1) / (n + 1) * pi) ** .6
        h, bx = s * q, x + flip * k * s * .3
        pts = [(bx + flip * sin(t * 1.5) * h * .34, base - h * t) for t in np.linspace(0, 1, 9)]
        p.part(line(pts, max(1.2, s * .035 * (1.2 - .3 * q))), c, light + (.12 if k % 2 else 0), rim=.3)
    p.part(line([(x - flip * s * .16, base), (x + flip * (n * .3 + .1) * s, base - 2)], max(1.4, s * .045)), c, light - .1, rim=.2)


def strand():
    sky = Sky([(0, "#5E90A4"), (100, "#94BCC0"), (190, "#D0DCC8"), (250, "#F4E8C8"), (320, "#F8E4BC")])
    sky.clouds(10, 200, "#FFFFF4", "#CADAD4", "#8AAAB2", .54, 5, 4, 351, (-5, 6), .24).sun(322, 88, 21, "#FFFDF0", "#FFF8D8", 5, .7, .4)
    far = Plane("#FFF8E0", "#34505C", 1)
    peaks(far, 352, 194, 26, "#A8BCB8", 6, None, .1)
    far.veil("#E4E8D0", .36)
    water(far, 214, 288, "#7EB0B4", sky.rgb, .06, 353, "#FFFFF4", 110, 322)
    ship(far, 130, 226, 116, "#8A9CA4", .02, True, "#F8F0C8", .5, 1)
    ship(far, 446, 226, 128, "#8A9CA4", .02, True, "#F8F0C8", .5, -1)
    smoke(far, 446, 172, "#A8B4B0", 70, 50, 3, 12, 4, .1, .6, 20)
    prof = 274 + 7 * np.sin(np.arange(W) * 2 * pi / W * 2)
    far.fill(YS >= prof[None, :], "#DCC898", .12 - np.clip((YS - prof[None, :]) / 140, 0, .4) + (YS - prof[None, :] < 3) * .3, rough(354, 7, .1, (3, -2)))
    for k in range(3):   # Rayas que deja la marea.
        far.part(line([(x, 290 + k * 14 + 4 * sin(x * .02 + k * 2)) for x in range(-10, W + 12, 12)], .5), "#B89E70", 0, alpha=.7)
    mid = Plane("#FFF0CC", "#3A3234", 1)
    bones(mid, 40, 322, 104, "#8A7466", .04, 7, 1)
    bones(mid, 604, 316, 86, "#8A7466", 0, 7, -1)
    hulk(mid, 336, 316, 118, -13, "#7A6258", .02)
    hills(mid, 355, 310, 14, "#C4AC7C", 3, .02, rough(4, 9, .12, (3, -2)), .4, .4)
    near = Plane("#F4D8A8", "#1C1A20", 1)
    hills(near, 356, 334, 12, "#7E6A50", 4, 0, rough(5, 26, .2), .4, .5)
    reeds(near, 357, 344, 34, "#94905E", 70, .02, .25)
    bones(near, 190, 356, 150, "#4A3E40", -.02, 6, 1)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def crowd(p, x, y, w, rows, c, rng, light=0, step=8, r=2.6):
    """Tribuna llena: cabezas, orejas y pañuelos."""
    for row in range(rows):
        yy = y - row * step * .8
        p.part(rect(x + row * 5, yy, w - row * 10, step), mix(c, "#2A2030", .3), lambda u, v: light - .3 * v, planks(6, .06, 4), rim=.24)
        for k in range(int((w - row * 10) // step)):
            hx = x + row * 5 + k * step + 4 + rng.uniform(-1, 1)
            col = mix(c, ("#C86A50", "#6A8CA0", "#D8B070", "#8A6A90")[rng.integers(0, 4)], .5)
            p.part(oval(hx, yy - 3, r, r * 1.05), col, light + .1, rim=.2)
            for s in (-1, 1):
                p.part(poly((hx + s * r * .3, yy - 5), (hx + s * r * .9, yy - 9 - rng.uniform(0, 3)), (hx + s * r, yy - 4)), col, light)
            p.part(rect(hx - r, yy, r * 2, step * .6), col, light - .16)


def stand_set(mood):
    """La Grada: el barco más grande del mundo, a punto de salir. Y después, el mismo barco de costado."""
    stops = {"day": [(0, "#7A6A9C"), (90, "#C8889C"), (170, "#F4AC80"), (236, "#FFD49C"), (320, "#FFE4B4")],
             "eve": [(0, "#0C1030"), (110, "#241E50"), (190, "#4C2E68"), (240, "#8A4870"), (320, "#B86A74")],
             "after": [(0, "#5C6C80"), (110, "#8A9AA4"), (200, "#B8C2BE"), (260, "#D8D8C8"), (330, "#DCD8C4")]}[mood]
    light, dark = {"day": ("#FFE8BC", "#4A2438"), "eve": ("#C89AC8", "#0A0A22"), "after": ("#F0F0E4", "#2C343E")}[mood]
    c = {"day": "#7E6C8C", "eve": "#38305C", "after": "#76868E"}[mood]
    ground_ = {"day": "#A8685C", "eve": "#3C2A4E", "after": "#848078"}[mood]
    sky = Sky(stops)
    if mood == "day":
        sky.clouds(10, 200, "#FFE8C4", "#E09C94", "#8A6A98", .52, 5, 3.8, 361, (5, 6), .24).sun(80, 206, 22, "#FFFBE0", "#FFE0A0", 5, .75, .5)
    elif mood == "eve":
        sky.stars(150, 200, "#F0E8FF", 19).clouds(120, 270, "#B06A8A", "#54386C", "#1C1840", .46, 5, 4.4, 361, (0, 8), .24, .9)
    else:
        sky.clouds(-10, 230, "#E8EAE0", "#A8B2B4", "#6E7C88", .6, 4, 3.4, 362, (0, 7), .4, .9)
    far = Plane(light, dark, -1)
    peaks(far, 363, 214, 20, mix(c, stops[2][1], .5), 6, None, .1)
    water(far, 230, 360, mix(c, stops[3][1], .4), sky.rgb, .04, 364, "#FFFFF0" if mood != "eve" else "#D8B8E8", 110, 80 if mood == "day" else None)
    if mood == "after":   # No hubo botadura: escoró al tocar el agua y ahí quedó.
        a = -.62
        far.part(poly((330, 318), (366, 214), (436, 150), (476, 176), (470, 236), (430, 320)), c, lambda u, v: .14 - .3 * v, panels(20, 12, .06, 5, False, .1) + streaks(5, .14), rim=.3)
        far.part(poly((366, 214), (436, 150), (446, 158), (378, 224)), c, .24)
        for k in range(5):
            far.part(oval(388 + k * 13, 222 - k * 9, 2.4), c, -.5, rim=.3)
        far.part(line([(420, 164), (384, 120)], 2.4), c, .1, rim=.3)
        far.part(line([(398, 138), (374, 146)], 1.2), c, .1)
        for k in range(5):
            far.part(line([(322 + k * 26, 316 + k % 2 * 3), (344 + k * 26, 316 + k % 2 * 3)], .7), "#F4F8F0", .1)
        far.part(rect(348, 262, 20, 2), c, a + .4)
    else:
        for k in range(5):   # Puntales y rampa.
            far.part(line([(232 + k * 46, 312), (244 + k * 44, 264)], 2), mix(c, ground_, .4), 0, rim=.3)
        far.part(poly((180, 300), (520, 262), (520, 312), (180, 312)), ground_, lambda u, v: .1 - .3 * v, planks(8, .08, 5), rim=.3)
        ship(far, 350, 270, 330, c, .03, True, "#FFF0B8" if mood == "day" else "#FFD078", .9, 1)
        if mood == "eve":
            for x in (246, 330, 420):
                far.glow(x, 236, 60, "#FFC870", .34)
    mid = Plane(light, dark, -1)
    rng = np.random.default_rng(365)
    if mood == "day":
        crowd(mid, -20, 316, 210, 5, ground_, rng, .02)
        crowd(mid, 470, 320, 200, 5, ground_, rng, -.02)
    else:   # Las gradas vacías, con lo que la gente dejó.
        for x, w, y in ((-20, 210, 316), (470, 200, 320)):
            for row in range(5):
                mid.part(rect(x + row * 5, y - row * 6.4, w - row * 10, 8), mix(ground_, dark, .2), lambda u, v: .06 - .3 * v, planks(6, .06, 4), rim=.24)
            for k in range(9):
                mid.part(rect(x + 20 + k * 19, y - 4 - (k * 7) % 24, 5, 3), FLAGS[k % 4], -.2 if mood == "eve" else .0)
    mid.fill(YS >= 322, ground_, .02 - (YS - 322) / 80, planks(9, .08, 9))
    near = Plane(light, dark, -1)
    pole = mix(dark, c, .4)
    for x in (18, 178, 338, 498):
        near.part(rect(x - 3, 176, 7, 184), pole, lambda u, v: round_(u, v) + .1, rim=0)
        near.part(oval(x, 174, 5), "#E0B050", lambda u, v: .3 - .7 * np.hypot(u - .4, v - .35))
    for a in (18, 178, 338, 498):
        for y, s in ((184, 22), (206, 30)):
            colors = [mix(f, dark, {"day": .1, "eve": .55, "after": .36}[mood]) for f in FLAGS]
            bunting(near, (a, y), (a + 160, y), s if mood != "after" or a != 178 else s * 2.4, colors, pole, 0, 9)
    if mood == "eve":
        for a in (18, 178, 338, 498):
            near.part(rect(a - 5, 158, 10, 14), "#FFE0A0", .2, rim=.3)
            near.glow(a, 165, 52, "#FFC870", .6, solid=True)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def stand():
    return stand_set("day")


def standeve():
    return stand_set("eve")


def standafter():
    return stand_set("after")


def dry():
    """El dique seco: la panza de un acorazado entre andamios. Se ve el casco, no el barco: así de grande es."""
    back = Plane("#E8F0F4", "#141C26", 1)
    back.fill(np.ones((H, W), bool), "#7E8E9A", .16 - (YS / H) * .55, panels(48, 32, .05, 41, True, .16) + streaks(5, .1))
    back.part(poly((-10, 286), (W + 10, 286), (W + 10, 362), (-10, 362)), "#5E6A74", lambda u, v: -.1 - .3 * v, panels(48, 30, .05, 42))
    back.part(rect(0, 214, W, 26), "#A84E3E", lambda u, v: .06 - .4 * v, panels(48, 26, .05, 43, True, .14), rim=.2)   # La línea de flotación.
    for x in range(60, W, 160):
        back.part(rect(x, 60, 44, 30), "#5E6A74", -.1, rim=.3)
        for k in range(4):
            back.part(rect(x + 5, 66 + k * 6, 34, 2), "#2A343E", 0)
        porthole(back, x + 100, 132, 10, "#8E9CA4", "#C8E0E0", 0)
    back.veil("#90A0A8", .16)
    far = Plane("#FFE8C0", "#1A1C24", 1)
    wood = "#B07A48"
    for x in range(20, W, 128):   # Andamio: parantes, tablones y diagonales.
        for d in (0, 92):
            far.part(rect(x + d, 14, 5, 330), wood, lambda u, v: .2 - .6 * u, planks(5, .1, 13, True, 60))
        for r, y in enumerate((68, 148, 228, 308)):
            far.part(line([(x + 3, y), (x + 94, y - 78)] if r % 2 else [(x + 94, y), (x + 3, y - 78)], 1), wood, -.1)
    for y in (68, 148, 228, 308):
        far.part(rect(0, y, W, 6), wood, lambda u, v: .16 - .5 * v, planks(6, .1, 7), rim=.3)
        for x in range(0, W, 32):
            far.part(rect(x + 10, y - 17, 1.6, 17), wood, 0)
        far.part(rect(0, y - 18, W, 2), wood, .1)
    for x, y in ((74, 148), (330, 68), (458, 228), (586, 148)):
        lamp(far, x, y + 22, "#4A4E58", "#FFE0A0", .1, y + 6, .45, 60)
        far.glow(x, y + 28, 60, "#FFD890", .36, solid=True)
    near = Plane("#D8D0C0", "#0A0C12", 1)
    truss(near, 0, 26, W, 26, -22, "#2E3640", 0, 22)
    for x, y, s in ((90, 148, 18), (330, 86, 14), (520, 190, 20)):
        for d in (-3, 3):
            near.part(line([(x + d, 26), (x + d, y)], .7), "#2E3640", .1)
        near.part(rect(x - 11, 20, 22, 10), "#C8902E", lambda u, v: .1 - .4 * v, rim=.3)
        hook(near, x, y, "#2E3640", .1, s)
    return {"sky": back, "far": far, "near": near}


def welder(p, x, base, s, c, rng, flip=1):
    """Alguien soldando: careta, delantal y la chispa que le recorta la figura."""
    p.part(poly((x - s * .3, base), (x - s * .26, base - s * .8), (x - s * .1, base - s * 1.1), (x + s * .16, base - s * 1.1), (x + s * .26, base - s * .74), (x + s * .24, base)), c, lambda u, v: -.1 + .5 * (u if flip > 0 else 1 - u), rim=.3)
    p.part(oval(x + flip * s * .06, base - s * 1.3, s * .25, s * .29), c, lambda u, v: -.1 + .5 * (u if flip > 0 else 1 - u), rim=.3)
    p.part(poly((x + flip * s * .1, base - s * 1.5), (x + flip * s * .36, base - s * 1.44), (x + flip * s * .32, base - s * 1.1), (x + flip * s * .1, base - s * 1.12)), c, .16, rim=.4)
    p.part(line([(x + flip * s * .1, base - s * .92), (x + flip * s * .54, base - s * .72), (x + flip * s * .82, base - s * .86)], s * .09), c, .1, rim=.4)
    sx, sy = x + flip * s * .92, base - s * .88
    p.glow(sx, sy, s * 2.4, "#8AD8FF", .8, solid=True)
    p.part(oval(sx, sy, s * .1), "#FFFFFF", .3)
    for _ in range(13):
        a, r = rng.uniform(0, 2 * pi), rng.uniform(s * .2, s * .8)
        p.part(line([(sx + cos(a) * r * .5, sy + sin(a) * r * .5), (sx + cos(a) * r, sy + sin(a) * r + r * .2)], .5), "#E8FAFF", .2)


def weld():
    """El taller de soldadura: chapas colgadas y gente que solo se ve cuando salta la chispa."""
    back = Plane("#B8DCFF", "#070B18", 1)
    wall(back, "#3A4A6A", planks(16, .07, 5, True, 360), 0, -.36, -.3)
    for x in range(0, W, 160):
        back.part(poly((x, 0), (x + 160, 0), (x + 160, 66), (x + 80, 26), (x, 66)), "#26324E", lambda u, v: .05 - .1 * v, planks(8, .05, 6), rim=.3)
        truss(back, x, 72, x + 80, 32, 7, "#4A5C82", 0, 12)
        truss(back, x + 80, 32, x + 160, 72, 7, "#4A5C82", 0, 12)
        back.part(rect(x - 6, 60, 12, 262), "#4A5C82", lambda u, v: round_(u, v), panels(12, 40, .04, 4))
    back.part(rect(0, 316, W, 44), "#2A3552", lambda u, v: .06 - .4 * v, panels(40, 22, .05, 5), rim=.4)
    far = Plane("#B8E8FF", "#050812", 1)
    rng = np.random.default_rng(371)
    for x, f in ((92, 1), (236, -1), (404, 1), (566, -1)):
        far.part(rect(x + f * 56 - 22, 242, 44, 76), "#324264", lambda u, v: .1 - .3 * v, panels(44, 38, .05, 6), rim=.3)
        welder(far, x, 318, 46, "#141C34", rng, f)
    near = Plane("#94C0F0", "#03050D", 1)
    truss(near, 0, 8, W, 8, -16, "#1E2844", 0, 18)
    for x, w, h, y in ((60, 74, 56, 64), (250, 92, 74, 42), (398, 52, 72, 96), (560, 66, 78, 54)):   # Chapas colgadas de dos cadenas.
        for d in (.14, .86):
            chain(near, x + w * d, 8, y + 6, "#3A4A70", .05)
        near.part(poly((x, y), (x + w, y + 4), (x + w - 3, y + h), (x + 2, y + h - 5)), "#1E2844", lambda u, v: .1 - .3 * v, panels(w, 30, .05, 7), rim=.4)
        near.part(rect(x + w * .1, y + h * .3, w * .3, 5), "#C8902E", -.1)
    return {"sky": back, "far": far, "near": near}


def hull():
    """Dentro del casco: cuadernas, ojos de buey y el mar del otro lado."""
    back = Plane("#E0F4F0", "#0E1A20", 1)
    wall(back, "#6E848A", panels(64, 40, .05, 45, True, .16), .02, -.32, -.38)
    for y, c in ((34, "#B0683E"), (274, "#B0683E")):
        back.part(rect(0, y, W, 8), c, lambda u, v: .1 - .4 * v, rim=.3)
    for x in range(64, W, 128):
        porthole(back, x, 132, 22, "#8EA0A2", "#A8E4E8", 0)
        m = np.hypot(XS - x, YS - 132) < 20
        back.part(rect(x - 22, 138, 44, 20), "#4E9EB0", lambda u, v: .2 - .3 * v, clip=m)
        for k in range(3):
            back.part(line([(x - 14 + k * 9, 142 + k * 4), (x - 6 + k * 9, 142 + k * 4)], .5), "#F4FFFF", .2, clip=m)
        back.glow(x, 134, 80, "#C8F4F0", .42)
        back.part(poly((x - 18, 154), (x + 18, 154), (x + 64, 316), (x - 4, 316)), "#D8F8F0", 0, alpha=.08)
        back.part(rect(x - 34, 200, 68, 66), "#5A7076", lambda u, v: .06 - .24 * v, rim=.3, foot=.3)
        back.part(rect(x - 28, 206, 56, 14), "#3A4C54", 0)
        for k in range(4):
            back.part(oval(x - 20 + k * 13, 213, 2.4), ("#E8C050", "#7AD8A0", "#D85A48", "#E8C050")[k], .1)
        back.part(oval(x, 244, 13), "#8EA0A2", .1, rim=.3)
        back.part(oval(x, 244, 8), "#5A7076", -.1)
    far = Plane("#C8E4E0", "#0A1418", 1)
    for x in range(0, W, 128):   # Cuadernas: las costillas del barco.
        far.part(poly((x - 9, 0), (x + 9, 0), (x + 7, 210), (x + 15, 330), (x - 15, 330), (x - 7, 210)), "#56696F", lambda u, v: round_(u, v), panels(18, 40, .03, 5))
        for y in range(16, 320, 26):
            far.part(oval(x, y, 1.5), "#8EA4A6", .3)
    far.part(rect(0, 318, W, 42), "#46585E", lambda u, v: .1 - .4 * v, panels(32, 21, .05, 5), rim=.4)
    near = Plane("#A0C0BC", "#050A0C", 1)
    for x in (30, 244, 458):
        pipe(near, [(x, -20), (x, 380)], 6, "#24343A", -.03)
        for k in range(16):   # Volante de válvula.
            a = k * pi / 8
            near.part(line([(x + cos(a) * 24, 176 + sin(a) * 24), (x + cos(a + .4) * 24, 176 + sin(a + .4) * 24)], 2.4), "#A8443C", .1 * -sin(a), rim=.2)
        for k in range(3):
            a = k * pi / 3
            near.part(line([(x - cos(a) * 24, 176 - sin(a) * 24), (x + cos(a) * 24, 176 + sin(a) * 24)], 1.3), "#A8443C", -.05)
        near.part(oval(x, 176, 6), "#A8443C", .16, rim=.3)
    near.part(rect(0, -2, W, 14), "#24343A", 0, panels(40, 14, .04, 4), foot=.3)
    return {"sky": back, "far": far, "near": near}


def dusk_sky():
    """El mismo atardecer arriba de la Capitana quieta, resbalando y a flote."""
    sky = Sky([(0, "#2E2C5E"), (90, "#5A447E"), (160, "#94608E"), (214, "#D88A8A"), (250, "#FFC08C"), (320, "#FFD8A4")])
    return sky.clouds(8, 190, "#FFC8A8", "#A86E92", "#43386C", .52, 5, 4, 381, (5, 6), .24).sun(500, 232, 21, "#FFF6DC", "#FFD09C", 4.8, .8, .5)


def bridge_house(p):
    """El puente de mando y la torre del cañón: van con Rook, así que no cambian cuando el barco se mueve."""
    c = "#6C5E86"
    tex = panels(24, 14, .05, 5, True, .1)
    for x, y, w, h in ((200, 96, 240, 230), (232, 52, 176, 48), (270, 18, 98, 38)):
        box(p, x, y + h, w, h, c, tex, .02, .24, .16, .24)
        p.part(rect(x - 5, y - 3, w + 10, 5), c, .14, rim=.4)
    for x, y, w, h in ((284, 30, 70, 11), (244, 66, 152, 13)):
        p.part(rect(x - 2, y - 2, w + 4, h + 4), c, -.4)
        p.part(rect(x, y, w, h), "#FFE4A4", lambda u, v: .2 - .3 * v)
        for k in range(1, int(w // 16)):
            p.part(rect(x + k * 16, y, 2, h), c, -.1)
        p.glow(x + w / 2, y + h / 2, w * .7, "#FFD890", .28)
    for r in range(3):
        for k in range(8):
            porthole(p, 222 + k * 28, 130 + r * 46, 5.4, "#8A7CA4", "#FFE0A0" if (k + r) % 3 else "#3A3258", 0, 6)
    p.part(rect(312, -6, 7, 26), c, lambda u, v: round_(u, v))
    for k in range(3):
        p.part(line([(296, 4 + k * 5), (336, 4 + k * 5)], .7), c, .1)
    p.part(poly((338, 14), (378, 8), (374, 30), (338, 28)), "#B84840", lambda u, v: .16 * np.sin(u * 9) - .1 * v, rim=.3)
    p.part(rect(0, 322, W, 40), c, lambda u, v: -.06 - .3 * v, panels(32, 20, .05, 6), rim=.4)


def guns(p):
    n = "#352E52"
    for x, f in ((168, -1), (478, 1)):
        for d in (-7, 6):   # Dos caños por torre.
            p.part(poly((x + f * 20, 296 + d), (x + f * 138, 262 + d), (x + f * 140, 270 + d), (x + f * 22, 306 + d)), n, lambda u, v: .2 - .4 * v, rim=.3)
            p.part(rect(x + f * 138 - 4, 259 + d, 8, 13), n, .1, rim=.4)
        p.part(poly((x - 48, 338), (x - 40, 296), (x - 16, 278), (x + 24, 278), (x + 44, 298), (x + 50, 338)), n, lambda u, v: .2 - .4 * v, panels(30, 20, .05, 6, True, .12), rim=.4)
    for y in (308, 322):
        p.part(rect(0, y, W, 2.6), n, .16, rim=.3)
    for x in range(8, W, 32):
        p.part(rect(x, 304, 3.4, 40), n, .06, rim=.2)
        p.part(oval(x + 1.6, 303, 2.6), n, .3)
    p.fill(YS >= 340, n, .02 - (YS - 340) / 50, planks(9, .08, 6))


def flag():
    """La cubierta de la Capitana, todavía en la grada: atrás, la tribuna, las grúas y el astillero."""
    far = Plane("#FFD8B0", "#241E48", 1)
    hz = "#C8829A"
    rng = np.random.default_rng(383)
    for k, x in enumerate(range(-10, W, 92)):   # Naves del astillero, muy cerca.
        hall(far, x, 360, 82, 116 + (k * 23) % 30, mix("#6A5480", hz, .24), rng, "#FFD890", 0, "saw" if k % 2 else "flat", .4)
    for x, t, r, f in ((76, 236, 100, 1), (476, 252, 96, -1), (604, 214, 80, 1)):
        crane(far, x, 372, t, r, "#54446E", .02, f, 50)
    crowd(far, 0, 338, 210, 6, "#8A5A70", rng, .06, 9, 2.8)
    crowd(far, 430, 338, 220, 6, "#8A5A70", rng, .06, 9, 2.8)
    far.veil(hz, np.clip((np.arange(H) - 140) / 260, 0, .4))
    for a, b, y in ((0, 210, 262), (430, 650, 258)):
        bunting(far, (a, y), (b, y - 6), 14, FLAGS, "#3A2E50", 0, 8)
    mid = Plane("#FFD0B0", "#1C1838", 1)
    bridge_house(mid)
    near = Plane("#F0B8A8", "#0C0A20", 1)
    guns(near)
    return {"sky": dusk_sky().plane(), "far": far, "mid": mid, "near": near}


def afloat():
    """La misma cubierta, en el agua: la costa, la tribuna y las grúas se fueron quedando atrás."""
    sky = dusk_sky()
    far = Plane("#FFE4C0", "#241E48", 1)
    peaks(far, 384, 214, 18, "#8E6A92", 6, None, .1)
    far.veil("#E09A94", .44)
    rng = np.random.default_rng(385)
    for x in (96, 118, 146):   # Lo que era enorme, ahora del tamaño de un dedo.
        far.part(line([(x, 240), (x, 206)], .8), "#6E5680", .1)
        far.part(line([(x - 6, 208), (x + 15, 206)], .6), "#6E5680", .1)
        far.part(line([(x + 11, 206), (x + 11, 215)], .5), "#6E5680", .1)
    hall(far, 70, 240, 30, 12, "#7A5E86", rng, "#FFE0A0", 0, "saw", .5)
    hall(far, 124, 240, 42, 14, "#7A5E86", rng, "#FFE0A0", 0, "flat", .5)
    bunting(far, (60, 232), (172, 230), 3, FLAGS, "#5A4668", 0, 3)
    water(far, 240, 360, "#5E5C94", sky.rgb, .04, 386, "#FFF0D0", 170, 500)
    for k in range(9):   # La estela lleva de vuelta a la orilla.
        far.part(line([(120 + k * 15, 244 + k * 11), (144 + k * 24, 243 + k * 12)], .6 + k * .12), "#FFF4E8", .1, alpha=.7)
        far.part(line([(110 - k * 9, 245 + k * 11), (128 - k * 4, 244 + k * 12)], .6 + k * .12), "#FFF4E8", .1, alpha=.6)
    return {"far": far}


SCENES = {"strand": strand, "stand": stand, "standeve": standeve, "standafter": standafter, "dry": dry, "weld": weld, "hull": hull, "flag": flag, "afloat": afloat}
