"""Capítulo 6: Cantera Gris, Susurro, los puntales, la Geoda, Oído Nueve y la Veta."""
import numpy as np

from .inside import beam, brace, chain, column, lamp, wall
from .land import crystal, peaks, rocks_above
from .matter import grain, panels, planks, rough, strata
from .noise import H, W, fbm
from .plane import YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import box, crane, gear, pipe, window, wire


def quarry():
    """La cantera a cielo abierto: escalones cortados a máquina, caminos y grúas."""
    sky = Sky([(0, "#5A7090"), (80, "#8E9CA8"), (150, "#C4BEA8"), (210, "#EAD6A8"), (280, "#F8E8C0")])
    sky.clouds(6, 170, "#FFF6E0", "#C8C0B4", "#7E8698", .5, 5, 4.2, 221, (-6, 6), .22).sun(466, 92, 21, "#FFFBEC", "#FFF0CC", 4.8, .7, .4)
    far = Plane("#FFF0C8", "#54443C", 1)
    peaks(far, 222, 156, 40, "#B8A488", 5, None, .1)
    far.veil("#ECDCB4", .4)
    rng = np.random.default_rng(223)
    for k, (y, c) in enumerate(((196, "#CDB488"), (222, "#BC9E70"), (250, "#A8875A"), (282, "#92724A"))):   # Un escalón por cada año.
        profile = y + np.round((fbm(224 + k, 9, 1, 2)[0] - .5) * 3) * 5
        mask = YS >= profile[None, :]
        far.fill(mask, c, .1 - np.clip((YS - profile[None, :]) / 60, 0, .5) + (YS - profile[None, :] < 2) * .4, strata(7, .12, 12 + k, 0, 2) + grain(8, 60, .06))
        for x in rng.uniform(0, W, 8):
            yy = profile[int(x)]
            far.part(rect(x, yy + 3, rng.uniform(1, 2), 20), c, -.3)
        if k < 3:
            x = 90 + k * 190
            far.part(poly((x, profile[int(x)]), (x + 9, profile[int(x)]), (x + 64, y + 34), (x + 50, y + 34)), c, .3)
            for j in range(3):   # Carros que se ven del tamaño de un grano.
                far.part(rect(x + 140 + j * 13, profile[int(x + 140) % W] - 5, 9, 5), "#6E5A4A", 0, rim=.3)
    far.mist("#F4E4BC", 180, 320, .3, 9)
    mid = Plane("#FFE8B8", "#3A2C26", 1)
    for x, t, r, f in ((94, 186, 96, 1), (452, 210, 118, -1), (604, 150, 70, 1)):
        crane(mid, x, 340, t, r, "#6E5A48", 0, f, 58)
    mid.fill(YS >= 322, "#7E6240", .1 - (YS - 322) / 90, strata(7, .12, 19, 0, 2))
    near = Plane("#F0CC90", "#1E1614", 1)
    for x, w, h, s in ((26, 96, 44, 1), (238, 74, 34, 2), (420, 118, 50, 3), (570, 66, 30, 4)):
        near.part(poly((x - w / 2, 362), (x - w / 2 + 4, 362 - h), (x + w * .16, 362 - h - 6), (x + w / 2, 362 - h + 6), (x + w / 2, 362)), "#6A5238", lambda u, v: .16 - .4 * v, rough(s, 26, .2), rim=.4)
        for k in range(4):
            near.part(rect(x - w * .36 + k * w * .2, 362 - h + 6, 2, h * .5), "#6A5238", -.4)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def felt():
    """Susurro: un pueblo forrado en fieltro bajo la roca. Nada golpea contra nada."""
    back = Plane("#FFD8A0", "#1A1622", 1)
    back.fill(np.ones((H, W), bool), "#5C5058", .02 - np.abs(YS - 200) / 460, rough(231, 9, .24, (4, -5)))
    back.veil("#8A6E60", np.clip((np.arange(H) - 90) / 300, 0, .5))
    rocks_above(back, 232, 92, 74, "#453C48", 0, 8)
    far = Plane("#FFDCA0", "#1E1826", 1)
    rng = np.random.default_rng(233)
    cloths = ("#B8784A", "#5E8478", "#A85E5A", "#7A6CA0", "#C09A54")
    for row, (y, s, hz) in enumerate(((214, .7, .4), (262, .9, .2), (318, 1.12, 0))):
        x = -20 - row * 22
        while x < W + 10:   # Casas colgadas de la roca, cada una con su techo de tela.
            w, h, c = rng.uniform(46, 62) * s, rng.uniform(30, 42) * s, cloths[rng.integers(0, 5)]
            y0 = y + rng.uniform(-9, 9)
            wall_ = mix("#7E6A62", "#94796A", hz)
            for k in (.16, .84):   # Postes forrados: ninguna casa toca el suelo con ruido.
                far.part(rect(x + w * k - 2, y0, 4, 60), wall_, -.2, planks(4, .1, 13, True))
            box(far, x, y0, w, h, wall_, grain(4, 50, .08), 0, .24, .16, 0)
            roof = mix(c, "#9A8074", hz)
            far.part(poly((x - 7, y0 - h + 3), (x + w * .5, y0 - h - 17 * s), (x + w + 7, y0 - h + 3)), roof, lambda u, v: .12 * np.sin(u * 26) + .1 - .1 * v, rim=.26)
            for k in range(6):
                far.part(oval(x - 6 + k * (w + 12) / 5, y0 - h + 4, 4.4, 4), roof, .05 + .1 * (k % 2))
            for k in range(2):
                window(far, x + w * (.2 + .4 * k), y0 - h + 12 * s, 9 * s, 10 * s, "#FFD884", 1, mix(wall_, "#FFE0B0", .2), True, 0)
            far.part(rect(x - 5, y0 - 2, w + 10, 5), c, lambda u, v: .1 - .3 * v, rim=.3)
            if rng.random() < .6:   # Sogas en lugar de escaleras.
                a = (x + w + 5, y0)
                wire(far, a, (a[0] + 34 * s, y0 + 6), 7, "#8E7A68", .1, .8)
            x += w * 1.5
    far.mist("#8E7060", 250, 360, .5, 9)
    near = Plane("#E8B884", "#0E0A14", 1)
    rocks_above(near, 236, 48, 46, "#2A2430", 0, 10)
    for k in range(9):   # Mantas colgadas del techo: se comen el eco.
        x, w, h, c = 12 + k * 72, 30 + (k * 11) % 18, 40 + (k * 23) % 44, cloths[(k * 3) % 5]
        near.part(poly((x, 0), (x + w, 0), (x + w - 2, h), (x + w * .5, h + 6), (x + 2, h)), mix(c, "#3A2E38", .55), lambda u, v: .12 * np.sin(u * 15) - .1 * v, rim=.16)
        for j in range(4):
            near.part(line([(x + 4 + j * w / 4, h + 3), (x + 4 + j * w / 4, h + 11)], .6), mix(c, "#3A2E38", .4), .1)
    return {"sky": back, "far": far, "near": near}


def shaft():
    """Galerías apuntaladas: marcos de madera que se repiten hacia adentro."""
    back = Plane("#FFD090", "#0E0A0A", 1)
    back.fill(np.ones((H, W), bool), "#5E4A3C", 0 - np.abs(YS - 190) / 420, rough(241, 11, .28, (4, -4)))
    for cx in (160, 480):   # El túnel sigue, y cada marco se ve más chico.
        for k in range(5):
            q = .82 ** k
            w, h, c = 250 * q, 236 * q, mix("#4E3C30", "#B88A54", k * .17)
            y1 = 318 - (1 - q) * 74
            back.part(poly((cx - w / 2, y1), (cx - w * .42, y1 - h), (cx + w * .42, y1 - h), (cx + w / 2, y1)), c, lambda u, v: -.2 + .04 * k - .2 * v, rough(242 + k, 14, .2))
            for s in (-1, 1):
                back.part(poly((cx + s * w * .5, y1), (cx + s * w * .46, y1), (cx + s * w * .385, y1 - h), (cx + s * w * .425, y1 - h)), mix("#8A6238", "#D8A868", k * .16), .05 * s, planks(4, .1, 13, True))
            back.part(rect(cx - w * .46, y1 - h - 5 * q, w * .92, 10 * q + 1), mix("#8A6238", "#D8A868", k * .16), lambda u, v: .16 - .4 * v, planks(5, .1, 7), rim=.2)
        back.glow(cx, 226, 84, "#FFD890", .55)
        for k in range(6):   # Rieles y durmientes.
            q = .82 ** k
            y = 318 - (1 - q) * 74
            back.part(rect(cx - 44 * q, y - 2, 88 * q, 3), "#6E4E30", .05)
        for s in (-1, 1):
            back.part(line([(cx + s * 30, 320), (cx + s * 10, 268)], .9), "#B8AC9C", .2)
    far = Plane("#FFCC88", "#0A0708", 1)
    for x in (4, 316):
        lamp(far, x + 4, 84, "#5A4630", "#FFD080", .1, 30, .6, 84)
        far.glow(x + 4, 92, 100, "#FFC878", .4, solid=True)
    near = Plane("#D89C60", "#060404", 1)
    for x in (0, 320, 640):
        near.part(rect(x - 14, 0, 26, H), "#3E2C20", lambda u, v: .16 - .8 * np.abs(u - .64), planks(6, .12, 13, True, 60))
        brace(near, x, 34, 60, 54, "#3E2C20")
    beam(near, 12, 24, "#3E2C20", 0, planks(12, .12, 9))
    for x in range(30, W, 90):   # Tablas del techo.
        near.part(rect(x, 2, 54, 9), "#3E2C20", -.06, planks(8, .1, 5), rim=.2)
    near.fill(YS >= 334, "#241A18", .05 - (YS - 334) / 60, rough(9, 26, .24))
    return {"sky": back, "far": far, "near": near}


def geode():
    """La Geoda: cristales del tamaño de casas, que guardan luz de otro tiempo."""
    back = Plane("#D0C0FF", "#0E0828", -1)
    back.fill(np.ones((H, W), bool), "#3E2E78", .1 - np.abs(YS - 180) / 320, rough(251, 8, .2, (4, -5)))
    back.glow(330, 190, 260, "#7A8AE8", .5)
    back.glow(90, 230, 150, "#C878D8", .32)
    rng = np.random.default_rng(252)
    colors = ("#6E5AC0", "#4E86C8", "#9A5AC0", "#5AB0C8", "#7A6ED8")
    far = Plane("#E8E0FF", "#180E40", -1)
    for k in range(17):   # Los del fondo, casi disueltos en el aire violeta.
        x, up = k * 39 + rng.uniform(-10, 10), k % 2
        crystal(far, x, 330 if up else -6, (rng.uniform(80, 150) if up else -rng.uniform(50, 116)), rng.uniform(22, 40), rng.uniform(-26, 26), mix(colors[k % 5], "#5A4EB0", .5), .02)
    far.veil("#5A4CB0", .3)
    far.mist("#8A70D8", 240, 360, .5, 9)
    mid = Plane("#F0F4FF", "#140A36", -1)
    for k in range(13):
        x, up = k * 52 + rng.uniform(-14, 14), (k % 3) != 0
        t = rng.uniform(70, 128)
        crystal(mid, x, 346 if up else -6, t if up else -t * .7, rng.uniform(18, 32), rng.uniform(-22, 22), colors[(k * 2) % 5], .06)
        if up and k % 2:
            crystal(mid, x + 18, 348, t * .5, 14, 14, colors[(k * 2 + 1) % 5], .1)
            mid.glow(x, 346 - t * .6, 56, "#A8E8FF", .3)
    near = Plane("#B8A8F0", "#06031A", -1)
    for k in range(9):
        x, up = k * 74 + rng.uniform(-12, 12), k % 2 == 0
        crystal(near, x, 366 if up else -8, rng.uniform(54, 92) if up else -rng.uniform(36, 66), rng.uniform(22, 36), rng.uniform(-24, 24), "#2E2460", 0)
    return {"sky": back, "far": far, "mid": mid, "near": near}


def listen():
    """Oído Nueve: un muro de orejas de bronce que ya no escucha a nadie."""
    back = Plane("#D8E8C0", "#0A100C", 1)
    wall(back, "#5A665A", panels(64, 45, .05, 25, True, .16), -.02, -.36, -.4)
    for x in range(80, W, 160):
        for y, r in ((118, 40), (244, 28)):   # Bocinas de escucha, una dentro de otra.
            for k in range(6):
                q = r * (1 - k * .15)
                back.part(oval(x + k * 1.4, y + k, q), mix("#8E8A5E", "#1A1E18", k / 5.4), lambda u, v, k=k: (.34 - .8 * np.hypot(u - .34, v - .28)) * (1 - k * .1), rim=.18)
            back.part(line([(x, y + r), (x, y + r + 16)], 2.4), "#6E6E54", .05)
            for k in range(8):
                a = k * np.pi / 4 + .2
                back.part(oval(x + np.cos(a) * r * 1.12, y + np.sin(a) * r * 1.12, 1.3), "#A8A47A", .2)
        back.part(rect(x - 24, 172, 48, 13), "#C8CCA8", lambda u, v: -.1 - .2 * v, rim=.2)
        for k in range(5):
            back.part(rect(x - 20 + k * 8, 177, 5, 2), "#3A4238", 0)
        back.part(rect(x - 3, 288, 6, 40), "#6E6E54", 0)
    far = Plane("#C8DCB0", "#080C0A", 1)
    pipe(far, [(-20, 36), (680, 36)], 7, "#5E6A56", 0)
    for x in range(0, W, 160):   # Todas las orejas van a parar al mismo caño.
        pipe(far, [(x + 40, 36), (x + 40, 300), (x + 40, 372)], 4, "#6A7258", -.04)
    far.part(rect(0, 316, W, 44), "#46524A", lambda u, v: .1 - .4 * v, panels(40, 22, .05, 5), rim=.35)
    near = Plane("#98AC88", "#040605", 1)
    for x in (0, 320):
        column(near, x, 28, "#2A342C", -.08, 0, H, panels(28, 60, .04, 6, True, .14), 16)
        brace(near, x, 70, 56, 46, "#2A342C")
    beam(near, 50, 20, "#2A342C", -.06, panels(40, 20, .04, 4, True, .14))
    return {"sky": back, "far": far, "near": near}


def vein():
    """La Veta: roca roja con hilos de metal, y la Quebrantadora comiéndosela al fondo."""
    back = Plane("#FFB080", "#1A0610", 1)
    back.fill(np.ones((H, W), bool), "#6A2838", .04 - np.abs(YS - 200) / 420, rough(261, 9, .32, (4, -5)) + strata(30, .1, 23, 0, 18))
    for seed, c in ((262, "#FFC858"), (263, "#F0A050")):   # Hilos de oro, a tramos.
        thread = (np.abs(fbm(seed, 4, 1.8, 4) - .5) < .011) & (fbm(seed + 5, 7, 1, 3) > .42)
        back.fill(thread, c, -.1 + rough(3, 60, .3), alpha=.62)
    back.glow(330, 210, 240, "#E8603C", .32)
    far = Plane("#FFB078", "#1C0812", 1)
    for x, y, r, t in ((250, 190, 62, .2), (372, 206, 52, 0), (112, 226, 38, .4), (520, 220, 44, .1)):   # Las muelas de la máquina.
        gear(far, x, y, r, "#6E4448", .04, 13, t, 6)
        for k in range(12):
            a = k * np.pi / 6 + t
            far.part(poly((x + np.cos(a - .1) * r * .9, y + np.sin(a - .1) * r * .9), (x + np.cos(a) * r * 1.2, y + np.sin(a) * r * 1.2), (x + np.cos(a + .1) * r * .9, y + np.sin(a + .1) * r * .9)), "#A8806E", .1, rim=.3)
    far.part(poly((40, 260), (600, 260), (640, 338), (0, 338)), "#5A3238", lambda u, v: .1 - .4 * v, panels(40, 26, .05, 7), rim=.35)
    for x in range(60, 600, 90):
        far.part(rect(x, 280, 30, 14), "#FF9A48", .1)
        far.glow(x + 15, 287, 36, "#FF8A3C", .5)
    far.part(rect(0, 334, W, 26), "#3E1E28", 0, rough(4, 26, .2), rim=.2)
    far.veil("#8A3838", .16)
    near = Plane("#E08058", "#080206", 1)
    for x in (26, 186, 346, 506):
        near.part(rect(x - 8, 0, 16, H), "#30141C", lambda u, v: .16 - .8 * np.abs(u - .64), panels(16, 40, .04, 4, True, .16))
        brace(near, x, 84, 50, 46, "#30141C")
    beam(near, 66, 18, "#30141C", 0, panels(40, 18, .04, 4, True, .14))
    for x, y in ((106, 118), (426, 132)):
        chain(near, x, 84, y, "#4A2630", .05)
        near.part(poly((x - 16, y), (x + 16, y), (x + 11, y + 22), (x - 11, y + 22)), "#4A2630", lambda u, v: .16 - .4 * v, rim=.3)
        near.part(oval(x, y, 13, 4), "#FFC060", .1)
    return {"sky": back, "far": far, "near": near}


SCENES = {"quarry": quarry, "felt": felt, "shaft": shaft, "geode": geode, "listen": listen, "vein": vein}
