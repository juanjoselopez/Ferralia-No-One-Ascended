"""Capítulo 10, primera parte: el camino de los postes y El Saldo por dentro, hasta el Depósito."""
from math import cos, pi, sin

import numpy as np

from .inside import beam, brace, chain, cloth, hammock, lamp, shelf, wall
from .land import hills, peaks, pine, reeds
from .matter import grain, panels, planks, rough, round_, streaks
from .noise import H, W, fbm
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import box, house, wire


def posts():
    """El camino de los postes: un farol por cada quien vuelve tarde, y las luces de la Linterna al fondo."""
    sky = Sky([(0, "#080B24"), (120, "#151C48"), (220, "#2A3468"), (290, "#48548A"), (340, "#6872A0")])
    sky.stars(230, 250, "#EEF0FF", 23).band(-.34, 96, 58, "#8A94E0", .5).clouds(190, 290, "#6E7CB0", "#38447A", "#161E48", .34, 5, 5, 391, (0, 7), .26, .8)
    far = Plane("#A8B4EC", "#070A20", 1)
    peaks(far, 392, 226, 34, "#2A3466", 5, None, .16)
    far.mist("#4A588E", 236, 330, .5, 9)
    rng = np.random.default_rng(393)
    hills(far, 394, 262, 20, "#222C58", 3, 0, None, .4, .4)
    for x, w, h in ((430, 34, 40), (462, 28, 58), (488, 40, 36), (524, 30, 50), (552, 36, 34)):   # La Linterna, a lo lejos.
        house(far, x, 282, w, h, "#2E3866", "#1C244C", rng, "#FFD07A", .62, .04, .44)
    far.part(rect(473, 196, 5, 34), "#2E3866", .1)
    far.part(oval(475, 194, 5), "#FFE4A0", .3)
    far.glow(475, 194, 60, "#FFD080", .7, solid=True)
    mid = Plane("#98A8E0", "#050818", 1)
    hills(mid, 395, 290, 22, "#1A2348", 3, 0, None, .5, .5)
    for x in range(12, W, 58):   # La fila de faroles sube y baja con el camino.
        y = 304 + 8 * sin(x * .02)
        mid.part(rect(x, y - 52, 2.6, 56), "#121A38", .1)
        mid.part(line([(x + 1, y - 51), (x + 9, y - 54), (x + 11, y - 49)], .7), "#121A38", .1)
        mid.part(rect(x + 8, y - 49, 6, 8), "#FFDC90", .2, rim=.4)
        mid.glow(x + 11, y - 45, 30, "#FFC870", .6, solid=True)
    for x in range(-4, W, 41):
        pine(mid, x + rng.uniform(-9, 9), 314, rng.uniform(26, 48), "#141C3C", rng)
    mid.mist("#5A689C", 290, 360, .55, 6)
    near = Plane("#7C8CC4", "#03050F", 1)
    hills(near, 396, 334, 10, "#0E1428", 4, 0, rough(5, 26, .2), .4, .4)
    reeds(near, 397, 346, 48, "#1C2648", 150, .02, .16)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def bilge():
    """La Sentina: tablas negras de agua mala y, detrás de un vidrio, toda el agua que faltaba."""
    back = Plane("#B8E8E8", "#060C0E", 1)
    wall(back, "#4A5A56", planks(14, .1, 51), -.04, -.3, -.44)
    for x in range(80, W, 160):   # Los tanques: agua limpia, encendida desde adentro.
        back.part(rect(x - 58, 14, 116, 116), "#5E706C", lambda u, v: .14 - .3 * v, panels(116, 40, .04, 7), rim=.4, foot=.3)
        m = (np.abs(XS - x) < 50) & (YS > 22) & (YS < 122)
        back.part(rect(x - 50, 22, 100, 100), "#4AB8DC", lambda u, v: .26 - .46 * v)
        caustic = np.abs(fbm(401, 14, 2, 4) - .5) < .035
        back.fill(m & caustic & (YS > 36), "#D8FAFF", 0, alpha=.4)
        back.part(rect(x - 50, 32, 100, 2), "#F0FFFF", .2)
        for k in range(9):
            back.part(oval(x - 42 + (k * 29) % 86, 44 + (k * 37) % 72, 1.2 + k % 2), "#E8FFFF", .1, alpha=.8)
        for k in (-17, 16):
            back.part(rect(x + k, 22, 3, 100), "#5E706C", .1)
        back.glow(x, 110, 130, "#6AD0EC", .44)
        back.part(poly((x - 50, 130), (x + 50, 130), (x + 84, 340), (x - 84, 340)), "#8AE0F0", 0, alpha=.07)
    back.fill(YS >= 312, "#1E2A28", -.1 - (YS - 312) / 120)
    for k in range(50):
        gx, gy = (k * 83) % W, 316 + (k * 23) % 40
        back.part(line([(gx, gy), (gx + 6 + k % 11, gy)], .5), "#6EB8C0", 0, alpha=.45)
    far = Plane("#A0CCC8", "#050A0B", 1)
    for x in range(0, W, 160):   # Cuadernas torcidas por los años.
        far.part(poly((x - 10, 0), (x + 10, 0), (x + 16, 160), (x + 6, H), (x - 16, H), (x - 4, 160)), "#3A4644", lambda u, v: round_(u, v) - .05, planks(6, .1, 13, True, 60))
        for y in (138, 262):
            far.part(rect(x - 14, y, 30, 6), "#6A6E62", lambda u, v: .1 - .4 * v, rim=.3)
    far.part(rect(0, 134, W, 9), "#3A4644", lambda u, v: .1 - .4 * v, planks(9, .1, 6), rim=.24)
    near = Plane("#7CA4A0", "#020505", 1)
    for x, y in ((58, 150), (206, 108), (374, 172), (520, 126)):   # Grilletes vacíos.
        chain(near, x, -4, y, "#26302E", .06, True)
        near.part(oval(x, y + 9, 10), "#26302E", .1, rim=.4)
        near.part(oval(x, y + 9, 6.4), "#0A1010", -.2)
        near.part(rect(x - 3, y - 3, 6, 5), "#26302E", .2)
    return {"sky": back, "far": far, "near": near}


def tween():
    """El Entrepuente: hamacas, ropa tendida y una lámpara cada tanto. Es lo más parecido a un pueblo."""
    back = Plane("#FFDCA0", "#1C0E0A", 1)
    wall(back, "#7E5840", planks(13, .11, 53), 0, -.36, -.4)
    back.part(rect(0, 306, W, 54), "#5E4030", lambda u, v: .1 - .4 * v, planks(9, .1, 9), rim=.3)
    for x in range(80, W, 160):
        back.glow(x, 118, 112, "#FFC878", .62)
    far = Plane("#FFE0A8", "#1A0C0A", 1)
    cs = ("#C87A5E", "#6A9A94", "#C0A050", "#A8688A")
    folk = ("#6E4A3C", "#4E5A5E", "#7E6A50", "#5E4460")
    for x in range(0, W, 160):
        far.part(rect(x - 7, 0, 14, 312), "#5A3C2C", lambda u, v: round_(u, v), planks(5, .1, 13, True, 60))
        brace(far, x, 40, 44, 38, "#5A3C2C")
        k = x // 160
        hammock(far, x + 9, x + 151, 176, 17, cs[k % 4], 0, folk[k % 4])
        hammock(far, x + 9, x + 151, 238, 17, cs[(k + 1) % 4], -.04, folk[(k + 2) % 4] if k % 2 else None)
        lamp(far, x + 80, 108, "#5E4A34", "#FFE0A0", .1, 46, .5, 70)
        far.glow(x + 80, 116, 66, "#FFD080", .5, solid=True)
        far.part(rect(x + 22, 290, 26, 20), "#7E5A40", lambda u, v: .1 - .3 * v, planks(6, .08, 5), rim=.3)   # Un cajón por familia.
        far.part(poly((x + 100, 310), (x + 103, 294), (x + 121, 294), (x + 124, 310)), "#8A6A4A", lambda u, v: .1 - .3 * v, rim=.3)
    beam(far, 30, 14, "#5A3C2C", 0, planks(12, .1, 6))
    near = Plane("#E8B078", "#0E0606", 1)
    pts = []
    for a, b, s in ((-10, 210, 17), (210, 430, 21), (430, 650, 15)):
        pts += wire(near, (a, 26), (b, 26), s, "#2A1814", .1)[1:-1]
    for k, (x, y) in enumerate(pts[1::2]):   # Ropa de cuarenta y una personas.
        c = mix(cs[k % 4], "#2A1816", .42)
        w, h = 15 + k % 3 * 5, 20 + (k * 7) % 16
        if k % 3 == 0:   # Camisa.
            near.part(poly((x - w * .5, y), (x + w * .5, y), (x + w * .9, y + 9), (x + w * .6, y + 13), (x + w * .45, y + 9), (x + w * .45, y + h), (x - w * .45, y + h), (x - w * .45, y + 9), (x - w * .6, y + 13), (x - w * .9, y + 9)), c, lambda u, v: .1 * np.sin(u * 16) - .1 * v, rim=.24)
        else:
            cloth(near, x - w * .5, y, w, h, c, 0, 2, k)
    near.part(rect(0, -2, W, 15), "#2E1C16", lambda u, v: .1 - .4 * v, planks(8, .1, 9), rim=.1, foot=.3)
    return {"sky": back, "far": far, "near": near}


GOODS = ("#B8785A", "#5E8A8E", "#C0A050", "#8A6AA0", "#7E9A6A", "#A8586A", "#C8B898")


def store():
    """El Depósito: estantes hasta donde da la vista, y cada cosa con la etiqueta de su casa."""
    back = Plane("#FFD8B0", "#120A18", 1)
    wall(back, "#4A3A58", planks(10, .06, 55), -.06, -.3, -.3)
    rng = np.random.default_rng(411)
    for x in range(0, W, 128):
        for r in range(7):
            shelf(back, x + 6, 48 + r * 44, 116, "#6A5268", rng, [mix(g, "#5E4A6A", .4) for g in GOODS], -.1, 5, 30)
            for k in range(4):   # Etiquetas atadas con hilo.
                tx = x + 16 + k * 28
                back.part(rect(tx, 54 + r * 44, 7, 5), "#F0E4C4", rng.uniform(-.2, .05))
        back.part(rect(x - 5, 0, 10, 330), "#6A5268", lambda u, v: round_(u, v), planks(4, .08, 13, True))
    for x in (96, 352, 608):   # Lámparas de almacén, cada tantas filas.
        back.glow(x, 150, 180, "#FFC890", .3)
    far = Plane("#FFE0B8", "#0E0814", 1)
    for x, w in ((-30, 96), (236, 104), (470, 92)):   # Pilas de cosas grandes: camas, puertas, relojes.
        y = 334
        for k in range(4):
            c = GOODS[(k * 3 + int(abs(x))) % 7]
            h = (34, 26, 30, 20)[k]
            ww = w * (1 - k * .13)
            box(far, x + (w - ww) / 2 + (-1) ** k * 4, y, ww, h, mix(c, "#4A3448", .34), planks(8, .08, k + 3, k % 2 == 0), .02, .3, .14, .24)
            far.part(rect(x + w * .5 - 6, y - h * .7, 11, 7), "#F0E4C4", 0, rim=.3)
            y -= h
    for x in (176, 420):   # Relojes de pie, cada uno en su hora.
        far.part(poly((x, 334), (x + 4, 232), (x + 34, 232), (x + 38, 334)), "#7E5040", lambda u, v: round_(u, v) * .7, planks(6, .08, 13, True), rim=.2)
        far.part(poly((x - 2, 234), (x + 19, 214), (x + 40, 234)), "#7E5040", .1, rim=.4)
        far.part(oval(x + 19, 252, 12), "#F4E8CC", .05, rim=.3)
        far.part(line([(x + 19, 252), (x + 19 + cos(x) * 7, 252 + sin(x) * 7)], .7), "#2A1A20", 0)
        far.part(line([(x + 19, 252), (x + 19 + cos(x * 2) * 9, 252 + sin(x * 2) * 9)], .5), "#2A1A20", 0)
        far.part(line([(x + 19, 270), (x + 24, 306)], .6), "#E0B050", .1)
        far.part(oval(x + 24, 308, 4), "#E0B050", .2)
    far.fill(YS >= 334, "#3A2A40", .05 - (YS - 334) / 60, planks(9, .08, 9))
    near = Plane("#D8A890", "#050309", 1)
    near.part(rect(0, 4, W, 9), "#241A2C", lambda u, v: .16 - .4 * v, rim=.3)
    for x, y, g in ((110, 110, 1), (330, 70, 0), (466, 138, 1), (600, 84, 0)):   # Pinzas y contrapesos, en su riel.
        near.part(rect(x - 14, 0, 28, 14), "#C8902E", lambda u, v: -.1 - .3 * v, rim=.3)
        near.part(line([(x, 12), (x, y)], 1.4 if g else .7), "#241A2C", .16)
        if g:
            near.part(rect(x - 9, y, 18, 10), "#241A2C", .05, rim=.4)
            for s in (-1, 1):
                near.part(line([(x + s * 6, y + 10), (x + s * 17, y + 24), (x + s * 10, y + 40)], 2.4), "#241A2C", .1, rim=.4)
        else:
            box(near, x - 13, y + 24, 26, 24, "#7E5A40", planks(6, .08, 4), -.1, .3, .14, .3)
            near.part(rect(x - 3, y + 8, 9, 6), "#F0E4C4", -.1)
    return {"sky": back, "far": far, "near": near}


def silo():
    """El silo: el pan de Veleta por dos años, cayendo despacio de una boca de hierro."""
    back = Plane("#FFECB0", "#1E140C", 1)
    wall(back, "#7E6C50", panels(80, 56, .05, 57, True, .16), .02, -.34, -.3)
    gold = "#E0A848"
    for x in (160, 480):
        back.part(poly((x - 24, 0), (x + 24, 0), (x + 12, 34), (x - 12, 34)), "#5E5040", lambda u, v: round_(u, v), rim=.2)
        back.part(rect(x - 8, 34, 16, 150), gold, lambda u, v: .5 - 1.2 * np.abs(u - .4), streaks(3, .2, 200))
        back.glow(x, 190, 160, "#FFE8A0", .32)
    prof = 236 - 58 * np.abs(np.cos(np.arange(W) * pi / 320 + pi / 2)) ** 1.3
    d = np.clip((YS - prof[None, :]) / 120, 0, 1)
    slope = -np.gradient(prof)[None, :]
    back.fill(YS >= prof[None, :], gold, .16 + np.clip(slope * .5, -.24, .24) - d * .4 + (YS - prof[None, :] < 2) * .3, grain(412, 160, .12))
    rng = np.random.default_rng(413)
    for _ in range(150):   # Granos sueltos que ruedan.
        x = rng.uniform(0, W)
        y = prof[int(x)] + 4 + rng.random() ** 1.6 * 110
        back.part(line([(x, y), (x + 3, y + rng.uniform(-1, 1.4))], .5), "#FFF0B8", 0, alpha=.7)
    far = Plane("#FFE8A8", "#160E08", 1)
    for x in range(80, W, 160):
        far.part(rect(x - 8, 0, 16, H), "#5A4A38", lambda u, v: round_(u, v), panels(16, 40, .04, 5))
        for y in range(14, H, 22):   # Escalera de marinero hasta arriba.
            far.part(rect(x + 14, y, 12, 2), "#5A4A38", .2)
        far.part(rect(x + 13, 0, 2, H), "#5A4A38", .1)
        far.part(rect(x + 25, 0, 2, H), "#5A4A38", .1)
    far.part(rect(0, 84, W, 7), "#5A4A38", lambda u, v: .16 - .4 * v, rim=.3)
    near = Plane("#E8C080", "#070403", 1)
    for x, y in ((86, 92), (330, 128), (566, 70)):
        chain(near, x, -4, y, "#33271E", .08, True)
        near.part(poly((x - 21, y), (x + 21, y), (x + 15, y + 26), (x - 15, y + 26)), "#33271E", lambda u, v: .16 - .4 * v, rim=.4)
        near.part(oval(x, y, 18, 5), gold, .1)
    return {"sky": back, "far": far, "near": near}


SCENES = {"posts": posts, "bilge": bilge, "tween": tween, "store": store, "silo": silo}
