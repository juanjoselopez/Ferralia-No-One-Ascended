"""Capítulo 5: la Mancha, Candil, el patio de tanques, el Ala Cerrada, las torres de quema y el Pozo."""
import numpy as np

from .inside import bars, beam, brace, column, wall
from .land import hills, peaks, rocks_above, water
from .matter import bricks, panels, planks, rough, strata, streaks, tiles
from .noise import H, W, fbm
from .plane import YS, Plane, line, mix, oval, poly, rect
from .prologue import factories
from .sky import Sky
from .works import house, pipe, silo, smoke, truss, window, wire


def flame(p, x, y, s, power=.6):
    """Llama de antorcha: tres lenguas y el aire encendido alrededor."""
    p.glow(x, y - s, s * 7, "#FF8A3C", power, solid=True)
    for k, c in ((1, "#E8502C"), (.7, "#FF9A3C"), (.4, "#FFE48A")):
        r = s * k
        p.part(poly((x - r * .8, y), (x - r * .9, y - r * 1.1), (x - r * .3, y - r * 1.5), (x - r * .1, y - r * 2.7), (x + r * .4, y - r * 1.6), (x + r * .9, y - r * 1.9), (x + r * .8, y)), c, .1)


def pumpjack(p, x, base, s, c, up=0, light=0, flip=1):
    """Balancín: cabezal de caballo, viga y contrapeso."""
    a = -.22 + up * .34
    px, py = x, base - s
    p.part(poly((px - s * .3, base), (px - s * .04, py), (px + s * .04, py), (px + s * .3, base)), c, light, rim=.3)
    p.part(line([(px - s * .2, base - s * .36), (px + s * .2, base - s * .36)], .8), c, light)
    end = lambda d: (px + flip * np.cos(a) * d, py + np.sin(a) * d)
    p.part(line([end(-s * .7), end(s * .72)], s * .055), c, light + .06, rim=.24)
    hx, hy = end(s * .74)
    p.part(poly((hx - flip * s * .06, hy - s * .2), (hx + flip * s * .1, hy - s * .1), (hx + flip * s * .12, hy + s * .14), (hx - flip * s * .02, hy + s * .24), (hx - flip * s * .1, hy)), c, light + .1, rim=.3)
    p.part(line([(hx + flip * s * .1, hy + s * .1), (hx + flip * s * .1, base)], .5), c, light + .2)
    wx, wy = end(-s * .62)
    p.part(oval(wx, base - s * .32, s * .2), c, lambda u, v: light + .16 - .5 * v, rim=.3)
    p.part(line([(wx, wy), (wx, base - s * .32)], .9), c, light)
    p.part(rect(px - s * .84, base - s * .1, s * 1.7, s * .1), c, light - .1, rim=.2)


def tar_set(alive):
    sky = Sky([(0, "#0E0A20"), (120, "#241838"), (210, "#4A2C4C"), (270, "#7E4650"), (330, "#A8605A")] if alive else [(0, "#0A1028"), (130, "#1A2648"), (240, "#38486E"), (330, "#5E6C8C")])
    if alive:
        sky.stars(40, 110, "#C8B8E0", 8).clouds(10, 240, "#8E5862", "#40283E", "#150E22", .56, 4, 3, 151, (0, 8), .3, .9)
    else:
        sky.stars(170, 240, "#E8ECFF", 8).band(-.3, 110, 60, "#7E8CD0", .4).clouds(150, 260, "#5E6E98", "#2E3C62", "#141E3C", .36, 5, 4.6, 151, (0, -6), .3, .7)
    light, dark = ("#FFA868", "#0A0616") if alive else ("#9AAAD8", "#060A18")
    far = Plane(light, dark, 1)
    far.fill(YS >= 262, "#3E2838" if alive else "#2C3450", .1 - (YS - 262) / 200, rough(152, 20, .14))
    rng = np.random.default_rng(153)
    for k in range(9):   # Un balancín por pozo, hasta el horizonte.
        pumpjack(far, 20 + k * 74, 268 + (k * 5) % 9, 15 + (k * 7) % 8, "#4A3244" if alive else "#38425E", (k % 3) / 2 if alive else .3, .02, 1 if k % 2 else -1)
    for x, t in ((66, 96), (208, 128), (372, 104), (498, 140), (604, 92)):
        truss(far, x - 3, 270, x - 3, 270 - t, 6, "#4A3244" if alive else "#38425E", .02, 8)
        if alive:
            flame(far, x, 268 - t, 6, .5)
            smoke(far, x + 2, 262 - t, "#4A3040", 90, 60, 2.4, 11, int(x), .1, .6, 22)
    for k in range(26):   # Charcos: petróleo que refleja el cielo.
        y = 284 + rng.random() ** 1.4 * 70
        w = 16 + (y - 280) * 1.2 * rng.random()
        far.part(oval(rng.uniform(0, W), y, w, 1.4 + (y - 280) * .06), "#C87860" if alive else "#8A9CC8", -.35 + .3 * rng.random())
    far.veil("#8A4C54" if alive else "#44547A", np.clip((np.arange(H) - 200) / 140, 0, .3) * (np.arange(H) < 290))
    mid = Plane(light, dark, 1)
    for x, s, f in ((112, 62, 1), (410, 74, -1), (584, 54, 1)):
        pumpjack(mid, x, 330, s, "#2E2032" if alive else "#262E46", .8 if x == 410 else .1, 0, f)
    pipe(mid, [(-20, 316), (260, 316), (260, 304), (680, 304)], 4, "#4A3440" if alive else "#38425A", 0)
    near = Plane(light, dark, 1)
    hills(near, 155, 330, 12, "#1A1220" if alive else "#141A2C", 4, 0, rough(7, 26, .2), .3, .4)
    for x in range(14, W, 97):
        near.part(rect(x, 292, 4, 46), "#241826" if alive else "#1C2236", .1, rim=.2)
        near.part(poly((x - 9, 286), (x + 13, 286), (x + 13, 300), (x - 9, 300)), "#C89A3C" if x % 2 else "#8E8478", lambda u, v: -.1 - .3 * v, rim=.3)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def tar():
    return tar_set(True)


def tarquiet():
    return tar_set(False)


def candle_set(night):
    """Candil: casas sobre zancos encima del petróleo. Vivió años sin noche."""
    sky = Sky([(0, "#080D28"), (130, "#182250"), (240, "#34447C"), (330, "#5A6A9C")] if night else [(0, "#54324E"), (90, "#96504E"), (180, "#DA824C"), (250, "#FFB45C"), (320, "#FFD07C")])
    if night:
        sky.stars(240, 260, "#EEF0FF", 13).band(.35, 110, 60, "#8E98E0", .5).moon(520, 70, 16)
    else:
        sky.clouds(10, 210, "#FFC078", "#B4603E", "#5E3440", .56, 4, 3.2, 161, (0, 8), .26)
    light, dark = ("#A8B8F0", "#070B22") if night else ("#FFD890", "#38182A")
    c, r = ("#38446E", "#222C50") if night else ("#9A5A48", "#6A3840")
    far = Plane(light, dark, 1)
    rng = np.random.default_rng(162)
    peaks(far, 163, 236, 34, "#2E3A64" if night else "#C07850", 5, None, .1)
    if not night:
        far.veil("#F8A858", .4)
        for x in (40, 260, 440, 600):
            truss(far, x - 2, 262, x - 2, 160, 5, "#8A5044", 0, 7)
            flame(far, x, 158, 6, .5)
    water(far, 262, 360, "#28345E" if night else "#B06A44", sky.rgb, 0, 164, "#C8D4FF" if night else "#FFE8A8", 90)
    mid = Plane(light, dark, 1)
    for x, w, h in ((4, 64, 40), (92, 72, 54), (190, 60, 38), (274, 78, 60), (378, 66, 44), (468, 76, 52), (566, 60, 42)):
        base = 256
        for k in range(4):
            sx = x + 4 + k * (w - 8) / 3
            mid.part(rect(sx - 1.5, base, 4, 86), c, lambda u, v: .1 - .5 * v, planks(4, .1, 13, True), rim=.1)
        mid.part(line([(x + 4, base + 40), (x + w - 4, base + 8)], .7), c, -.1)
        mid.part(line([(x + 4, base + 8), (x + w - 4, base + 40)], .7), c, -.16)
        mid.part(rect(x - 8, base - 2, w + 16, 5), c, .12, planks(5, .1, 7), rim=.3)
        house(mid, x, base - 2, w, h, c, r, rng, "#FFD07A", .72, .04, .36, planks(6, .1, 8), True, None, "gable" if x % 3 else "flat")
        mid.part(line([(x - 6, base - 2), (x - 6, base - 14)], .7), c, .1)
        mid.part(line([(x - 8, base - 14), (x + 2, base - 14)], .5), c, .1)
    for a, b in ((60, 100), (156, 198), (244, 282), (344, 386), (438, 476), (536, 574)):   # Puentes de tabla.
        mid.part(rect(a + 2, 255, b - a, 3), c, .16, rim=.3)
        wire(mid, (a + 4, 243), (b + 2, 243), 4, c, .1)
    near = Plane(light, dark, 1)
    for x in (70, 356, 560):   # Botes amarrados.
        near.part(poly((x - 34, 330), (x + 34, 330), (x + 24, 344), (x - 26, 344)), "#20284A" if night else "#5E3434", lambda u, v: .16 - .4 * v, planks(5, .1, 5), rim=.4)
        near.part(line([(x + 10, 330), (x + 10, 302)], .8), "#20284A" if night else "#5E3434", .1)
        near.part(rect(x + 7, 296, 6, 8), "#FFE0A0", .2, rim=.3)
        near.glow(x + 10, 300, 40, "#FFC870", .55, solid=True)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def candle():
    return candle_set(False)


def candlenight():
    return candle_set(True)


def tank_set(alive):
    """El patio de tanques: cilindros como edificios, con escaleras en espiral."""
    sky = Sky([(0, "#0E1220"), (130, "#1E2434"), (230, "#3E3C48"), (300, "#7A5648"), (350, "#A86E4C")] if alive else [(0, "#0A1024"), (150, "#1C2844"), (260, "#3C4C6C"), (350, "#5E7090")])
    sky.clouds(0, 250, *(("#6E5C5C", "#343644", "#12151F") if alive else ("#5E7094", "#2C3A58", "#101A30")), .55, 4, 3, 171, (0, 8), .3, .9)
    if not alive:
        sky.stars(110, 200, "#E0E8FF", 14)
    light, dark = ("#FFB878", "#080A14") if alive else ("#A8BCE0", "#060A16")
    c = "#465064" if alive else "#3A4864"
    far = Plane(light, dark, 1)
    for k, (x, w, h) in enumerate(((-30, 118, 132), (112, 96, 108), (232, 134, 150), (392, 102, 118), (516, 104, 140))):
        silo(far, x, 316, w, h, mix(c, "#8A6A5E" if alive else "#5A7098", .22), .02, 6)
        for j in range(12):   # Escalera en espiral.
            a = j / 11
            far.part(line([(x + w * (.06 + .8 * a), 316 - h * a), (x + w * (.06 + .8 * a) + 7, 316 - h * a)], .8), c, .34 - .5 * a)
        far.part(rect(x + w * .34, 316 - h * .62, w * .3, h * .22), "#C8B090" if k % 2 else "#A85A44", lambda u, v: -.1 - .5 * np.abs(u - .4), rim=.1)
    for x, t in ((98, 196), (374, 226), (628, 184)):
        truss(far, x - 4, 316, x - 4, 316 - t, 8, c, .04, 9)
        if alive:
            flame(far, x, 314 - t, 8, .55)
            smoke(far, x + 2, 304 - t, "#3E3A44", 100, 80, 3, 14, int(x), .06, .7, 24)
    far.part(rect(0, 314, W, 46), c, lambda u, v: -.2 - .3 * v, rough(5, 30, .14), rim=.3)
    far.veil("#7A5A50" if alive else "#4A5E80", np.clip((np.arange(H) - 220) / 160, 0, .34))
    near = Plane(light, dark, 1)
    pipe(near, [(-20, 268), (130, 268), (130, 236), (330, 236), (330, 282), (520, 282), (520, 250), (680, 250)], 10, "#333C4E" if alive else "#2A3650", -.03)
    pipe(near, [(-20, 300), (680, 300)], 7, "#3E3440" if alive else "#303A54", -.05)
    for x in range(40, W, 100):
        near.part(rect(x, 300, 8, 60), "#262C3A", .02, rim=.2)
        near.part(rect(x - 6, 308, 20, 5), "#262C3A", .1, rim=.2)
    for x in (130, 330, 520):
        near.part(oval(x, 259, 11), "#A8443C", lambda u, v: .16 - .4 * v, rim=.3)
        near.part(oval(x, 259, 7), "#1C202C", 0)
        near.part(line([(x - 9, 259), (x + 9, 259)], .9), "#A8443C", .1)
        near.part(line([(x, 250), (x, 268)], .9), "#A8443C", .1)
    return {"sky": sky.plane(), "far": far, "near": near}


def tank():
    return tank_set(True)


def tankquiet():
    return tank_set(False)


def ward():
    """El Ala Cerrada: azulejos, puertas con mirilla y manos en la pared. La luz no llega al fondo."""
    back = Plane("#B8E0D4", "#04090B", -1)
    wall(back, "#45615E", tiles(16, .07, 5, .16), -.06, -.5, -.5)
    rng = np.random.default_rng(181)
    for _ in range(60):   # Azulejos caídos.
        x, y = rng.integers(0, 40) * 16, rng.integers(1, 21) * 16
        back.part(rect(x, y, 15, 15), "#2A3634", -.3 + rng.uniform(-.1, .1), rough(3, 60, .2))
    back.part(rect(0, 196, W, 10), "#6E9A8C", lambda u, v: -.1 - .3 * v, tiles(16, .05, 5, .1), rim=.2)
    for x in range(26, W, 160):
        back.part(rect(x - 5, 158, 66, 174), "#38504E", .02, rim=.3, foot=.2)
        back.part(rect(x, 163, 56, 169), "#263A3A", lambda u, v: .08 - .3 * v, panels(56, 60, .04, 6, True, .16), rim=.2)
        back.part(rect(x + 17, 178, 22, 22), "#0A1214", 0, rim=.5)
        bars(back, x + 17, 178, 22, 22, "#4A6260", 3, 0)
        back.part(rect(x + 44, 250, 6, 10), "#8AA098", .1, rim=.3)
        if x > 300:   # Detrás de una de las mirillas hay algo de luz.
            back.glow(x + 28, 189, 34, "#C8F0D0", .5)
        back.part(rect(x + 12, 140, 32, 12), "#C8D8C8", -.12, rim=.1)
    far = Plane("#A8D0C4", "#030607", -1)
    for k in range(17):   # Goteos negros, que bajan desde el techo.
        x, tall = (k * 83 + 20) % W, 26 + (k * 41) % 92
        far.part(poly((x - 3, 0), (x + 3, 0), (x + 1, tall), (x - 1, tall)), "#0C1214", .04)
        far.part(oval(x, tall, 2.4, 4), "#0C1214", .12, rim=.4)
    for x in (120, 440):   # Tubos fluorescentes: uno vive.
        far.part(line([(x - 24, 0), (x - 24, 40)], .5), "#1A2424", 0)
        far.part(line([(x + 24, 0), (x + 24, 40)], .5), "#1A2424", 0)
        far.part(rect(x - 34, 40, 68, 8), "#3A4C4A", .1, rim=.3)
        far.part(rect(x - 30, 48, 60, 3), "#E0FFF0" if x == 120 else "#4A5E5A", .3 if x == 120 else -.1)
        if x == 120:
            far.glow(x, 52, 130, "#C8FFE4", .3, .8, solid=True)
    near = Plane("#7CA098", "#020405", -1)
    for x in (0, 320):
        column(near, x, 26, "#1C2A2A", -.2, 0, H, tiles(16, .05, 5, .12), 0)
        brace(near, x, 74, 62, 44, "#1C2A2A", -.2)
    beam(near, 58, 18, "#1C2A2A", -.2, streaks(5, .1))
    return {"sky": back, "far": far, "near": near}


def burn_set(alive):
    """Las torres de quema: fuego que no se apaga ni de noche."""
    sky = Sky([(0, "#2A101E"), (100, "#6A2028"), (190, "#B83E28"), (260, "#F0702E"), (330, "#FFAC4C")] if alive else [(0, "#0A0E22"), (140, "#1A2440"), (250, "#364462"), (340, "#56647E")])
    if alive:
        sky.clouds(-10, 240, "#FF9A4C", "#94322A", "#320F1A", .6, 4, 2.8, 191, (0, 8), .28)
    else:
        sky.stars(230, 260, "#E8EEFF", 15).band(.3, 100, 60, "#7888C8", .35)
    light, dark = ("#FFC070", "#1C0810") if alive else ("#9CACD0", "#05080F")
    c = "#6E2E2C" if alive else "#323E58"
    far = Plane(light, dark, 1)
    factories(far, 192, 262, mix(c, "#C8502E" if alive else "#4A5A7C", .3), 0, "#FFD070" if alive else "#1E2A40", "#8A3A30", (52, 104), False, "#FF5A3A" if alive else None)
    far.veil("#F07A36" if alive else "#46567A", np.clip((np.arange(H) - 150) / 170, 0, .56))
    for x, t in ((58, 176), (250, 226), (378, 158), (560, 196)):
        truss(far, x - 5, 330, x - 5, 330 - t, 10, c, .04, 11)
        far.part(rect(x - 3, 330 - t - 8, 6, t), c, lambda u, v: .3 - .8 * np.abs(u - .6))
        far.part(rect(x - 7, 318 - t, 14, 6), c, .16, rim=.3)
        if alive:
            flame(far, x, 318 - t, 13, .7)
            smoke(far, x + 5, 292 - t, "#6A2A2A", 110, 90, 5, 17, int(x), .16, .75, 26)
    near = Plane(light, dark, 1)
    n = "#34141A" if alive else "#161C2C"
    for x in (26, 186, 346, 506):
        near.part(rect(x - 7, 0, 14, H), n, lambda u, v: .16 - .8 * np.abs(u - .64), panels(14, 40, .04, 4, True, .16))
        brace(near, x, 86, 46, 50, n)
    near.part(rect(0, 66, W, 20), n, lambda u, v: .2 - .5 * v, panels(40, 20, .04, 4, True, .16), rim=.3, foot=.2)
    for x in range(0, W, 20):
        near.part(rect(x, 46, 2, 20), n, .1)
    near.part(rect(0, 44, W, 3), n, .16, rim=.2)
    return {"sky": sky.plane(), "far": far, "near": near}


def burn():
    return burn_set(True)


def burnout():
    return burn_set(False)


def pit():
    """El Pozo: edificios de oficinas enterrados, uno sobre otro, con capas de tierra entre pisos."""
    back = Plane("#E8C898", "#120C0C", 1)
    back.fill(np.ones((H, W), bool), "#6A5442", .08 - YS / H * .5, strata(34, .18, 21, 0, 14))
    rng = np.random.default_rng(201)
    for _ in range(46):   # Huesos de máquinas, raíces y piedras entre capas.
        x, y = rng.uniform(0, W), rng.uniform(20, 340)
        back.part(oval(x, y, rng.uniform(2, 7), rng.uniform(1.6, 4)), "#8A7258", rng.uniform(-.3, .1), rim=.24)
    far = Plane("#E0C090", "#0C0809", 1)
    for x, w, sink in ((-34, 124, 0), (246, 116, 30), (520, 130, -14)):   # Fachadas inclinadas por el peso.
        far.part(poly((x, -4), (x + w, -4), (x + w + 8, H), (x + 8, H)), "#4A4240", lambda u, v: .12 - .3 * v, bricks(16, 8, .06), rim=.2)
        for r in range(9):
            y = 8 + sink * .4 + r * 40
            far.part(rect(x + 2 + r, y - 6, w, 3), "#6A5E58", .1, rim=.2)
            for k in range(int((w - 14) // 24)):
                on = rng.random() < .1
                window(far, x + 12 + r + k * 24, y, 14, 22, "#FFC870" if on else "#1C181A", 1 if on else 0, "#5E544E", True, 0)
                if not on and rng.random() < .4:   # Tierra que entró por la ventana.
                    far.part(poly((x + 12 + r + k * 24, y + 22), (x + 12 + r + k * 24, y + 12), (x + 26 + r + k * 24, y + 19), (x + 26 + r + k * 24, y + 22)), "#7A6048", 0, rough(3, 50, .2))
    far.veil("#6E543E", np.clip(np.arange(H) / H - .3, 0, .3))
    near = Plane("#C8A070", "#080506", 1)
    for x in (190, 474):   # Cables de ascensor y vigas al aire.
        for k in (0, 9):
            near.part(line([(x + k, 0), (x + k, H)], .8), "#2A2220", .1)
        for y in range(20, H, 46):
            near.part(rect(x - 3, y, 16, 3), "#2A2220", .16)
    for x, y, d in ((70, 96, 1), (398, 210, -1), (600, 64, -1)):
        near.part(poly((x, y), (x + d * 78, y + 13), (x + d * 78, y + 21), (x, y + 9)), "#30262A", .05, panels(20, 10, .04, 3), rim=.3)
        for k in range(3):
            near.part(line([(x + d * 78, y + 14 + k * 2), (x + d * (90 + k * 5), y + 9 + k * 8)], .5), "#30262A", .2)
    return {"sky": back, "far": far, "near": near}


def rock():
    """Más abajo ya no hay oficinas: piedra, agua que gotea y vetas que brillan apenas."""
    back = Plane("#C8A890", "#0C080C", -1)
    back.fill(np.ones((H, W), bool), "#4C3C3A", .02 - np.abs(YS - 190) / 420, rough(211, 9, .34, (4, -5)) + strata(40, .08, 22, 0, 18))
    for x, y, w, h, c in ((118, 208, 150, 92, "#6A7A90"), (424, 196, 210, 116, "#7A8AA0")):   # Bocas de otras cavernas, con aire azul al fondo.
        for k in range(4):
            q = 1 - k * .2
            pts = [(x + np.cos(a) * w * .5 * q * (1 + .16 * np.sin(a * 3 + x)), y + np.sin(a) * h * .5 * q * (1 + .14 * np.sin(a * 5 + 1))) for a in np.linspace(0, 2 * np.pi, 26)]
            back.part(poly(*pts), mix("#3A3036", c, k / 3), -.2 + k * .06, rough(214, 14, .2), rim=.16)
        back.glow(x, y, w * .7, "#8AA0C0", .34)
    vein = (np.abs(fbm(212, 5, 1.4, 4) - .5) < .007) & (fbm(217, 7, 1, 3) > .56)
    back.fill(vein, "#E0A060", -.2, alpha=.7)
    far = Plane("#B89478", "#090609", -1)
    rocks_above(far, 213, 124, 96, "#3E302F", .02, 9)
    for x, h, w in ((54, 74, 60), (196, 48, 74), (330, 92, 66), (468, 56, 80), (590, 80, 58)):
        far.part(poly((x - w / 2, 336), (x - w * .3, 336 - h * .5), (x - w * .08, 336 - h), (x + w * .06, 336 - h * .94), (x + w * .28, 336 - h * .44), (x + w / 2, 336)), "#54424A", lambda u, v: .2 - .24 * v - .3 * u, rough(6, 16, .3), rim=.3)
    far.mist("#5E4642", 250, 350, .5, 9)
    near = Plane("#8E6E60", "#050305", -1)
    rocks_above(near, 215, 66, 60, "#1E1618", 0, 11)
    hills(near, 216, 318, 30, "#1E1618", 7, 0, rough(8, 16, .3), .4, .3, 4)
    for x, y in ((130, 74), (372, 58), (552, 70)):
        for k in range(4):
            near.part(oval(x, y + 24 + k * 46, 1.1, 2 + k * .3), "#A8C8D0", .3, alpha=.8)
    return {"sky": back, "far": far, "near": near}


SCENES = {"tar": tar, "tarquiet": tarquiet, "candle": candle, "candlenight": candlenight, "tank": tank, "tankquiet": tankquiet, "ward": ward, "burn": burn, "burnout": burnout, "pit": pit, "rock": rock}
