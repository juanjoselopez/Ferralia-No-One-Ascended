"""Capítulo 4: Tala Mayor, el Aserradero, el Bosque Hondo y la casa de Cardo."""
import numpy as np

from .inside import arch, beam, brace, chain, column, curtain, hook, lamp, opening, wall
from .land import dead_tree, foliage, hills, peaks, pine, stump, trunk, tuft
from .matter import bricks, grain, panels, planks, rough, strata
from .noise import H, W
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import gear, hall, pipe, smoke, stack


def sawdust_sky():
    sky = Sky([(0, "#6E7488"), (90, "#9A9894"), (180, "#CDBE98"), (250, "#EBDDA8"), (320, "#F6EBC4")])
    sky.clouds(10, 200, "#FFF6DA", "#CEC2A8", "#8C8A8C", .52, 5, 3.6, 101, (-5, 6), .24)
    return sky.sun(470, 104, 22, "#FFFBE8", "#FFF0C0", 5, .75, .4)


def sawmill(p, x, base, c, light=0):
    """El Aserradero: una nave con dientes y una sierra asomada por el costado."""
    rng = np.random.default_rng(102)
    smoke(p, x + 186, base - 126, "#B0A490", 150, 70, 5, 19, 8, .05, .8, 34)
    stack(p, x + 186, base, base - 124, 14, c, light, "#C07858", "#FF7A4A")
    gear(p, x - 2, base - 34, 46, "#B8AE9C", light, 26, .1, 6)
    hall(p, x, base, 170, 62, c, rng, "#FFC470", light, "saw", .55, planks(8, .08, 3))
    for k in range(3):   # La cinta que sube los troncos.
        p.part(line([(x + 206 + k * 2, base), (x + 170, base - 40 + k * 2)], .8), c, light - .1)
    for k in range(5):
        p.part(oval(x + 176 + k * 9, base - 38 + k * 9.6, 4), "#A07A50", light + .1, rim=.2)


def stump_field(p, seed, y, spread, c, wood, n, size, light=0):
    rng = np.random.default_rng(seed)
    for yy in np.sort(rng.random(n)):
        s = size * (.55 + .6 * yy)
        stump(p, rng.uniform(0, W), y + yy * spread, s, s * rng.uniform(.5, .9), c, wood, light - .06 * (1 - yy))


def stumps():
    far = Plane("#FFF4D0", "#4E463E", 1)
    peaks(far, 103, 218, 42, "#A8A08C", 5, None, .1)
    far.veil("#E8DCB0", .38)
    rng = np.random.default_rng(104)
    hills(far, 105, 258, 18, "#A49878", 3, .05, None, .4, .2)
    for x in range(8, W, 21):   # Lo que quedó del bosque, hasta donde alcanza la vista.
        stump(far, x + rng.uniform(-6, 6), 276 + rng.uniform(-4, 12), 7, 6, "#8C7E66", "#D0BE90", 0)
    sawmill(far, 214, 296, "#8A7E70", .02)
    far.mist("#F0E6BC", 246, 330, .5, 9)
    mid = Plane("#FFECC0", "#3C3028", 1)
    hills(mid, 107, 290, 16, "#8A7A5A", 3, .02, strata(12, .1, 7, 0, 5), .4, .4)
    stump_field(mid, 108, 300, 36, "#6E5C46", "#C8A878", 24, 24)
    for x in (74, 344, 580):
        dead_tree(mid, x, 306, 96, "#6A5A4A", rng, .02)
    near = Plane("#E8CC98", "#241C18", 1)
    hills(near, 109, 326, 12, "#54442F", 3, -.02, rough(4, 26, .2), .4, .5)
    stump_field(near, 110, 336, 20, "#4A3A2C", "#A8845A", 10, 44, -.02)
    return {"sky": sawdust_sky().plane(), "far": far, "mid": mid, "near": near}


def stumpsfree():
    """Meses después: sin humo, y con brotes en cada tocón."""
    far = Plane("#FFF8DC", "#4A5444", 1)
    peaks(far, 103, 218, 42, "#A0AC94", 5, None, .1)
    far.veil("#E4E8C4", .34)
    rng = np.random.default_rng(104)
    hills(far, 105, 256, 18, "#94AC70", 3, .05, None, .4, .2)
    for x in range(8, W, 21):
        yy = 276 + rng.uniform(-4, 12)
        stump(far, x, yy, 7, 6, "#7E7A5C", "#C8C490", 0)
        tuft(far, x, yy - 5, 4, 9, "#8CC060", rng, .15)
    # La nave caída, y la hiedra que ya se la está llevando.
    far.part(poly((214, 298), (214, 262), (246, 240), (262, 262), (292, 252), (310, 274), (352, 262), (372, 284), (384, 298)), "#8E8874", lambda u, v: .06 - .3 * v, planks(8, .08, 3), rim=.3)
    gear(far, 206, 280, 40, "#B4B09C", 0, 26, .5, 6)
    for k in range(16):
        foliage(far, 216 + k * 11, 288 - (k * 7) % 26, 8, 5, "#7EA858", rng, 8)
    far.mist("#ECF0CC", 246, 330, .45, 9)
    mid = Plane("#F8FFD0", "#2C3A24", 1)
    hills(mid, 107, 290, 16, "#6E8E48", 3, .02, rough(3, 26, .16), .4, .4)
    stump_field(mid, 108, 300, 36, "#66583F", "#BCA874", 16, 24)
    for x in (74, 214, 344, 470, 580):   # Los brotes de Miri, ya árboles jóvenes.
        trunk(mid, x, 310, 244, 7, "#7A6248", rng, .05, 2)
        foliage(mid, x, 232, 24, 20, "#7CB84E", rng, 26, 8)
    near = Plane("#D8F098", "#16241A", 1)
    hills(near, 109, 326, 12, "#3E6432", 3, -.02, rough(4, 26, .2), .4, .5)
    stump_field(near, 110, 336, 20, "#3E3426", "#988052", 7, 44, -.02)
    for x in range(6, W, 17):
        tuft(near, x, 338 + x % 9, 5, 18, "#6EA648", rng, .05)
    sky = Sky([(0, "#5E98B8"), (100, "#94C2C4"), (200, "#D2E2C0"), (300, "#F8F0C8")])
    sky.clouds(10, 200, "#FFFFF0", "#D8E4D4", "#98B4BC", .46, 5, 3.6, 101, (-5, 6), .24).sun(470, 104, 22, "#FFFDEC", "#FFF6CC", 5, .7, .4)
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def mill():
    """El Aserradero por dentro: naves de madera, polvo en la luz y sierras tapadas."""
    back = Plane("#FFD89C", "#1C100C", 1)
    wall(back, "#8A6240", planks(12, .12, 3), 0, -.34, -.4)
    for x in (64, 224, 384, 544):   # Ventanas altas, con el sol entrando de costado.
        back.part(rect(x - 26, 54, 52, 78), "#5A3C28", .06, rim=.3)
        back.part(rect(x - 22, 58, 44, 70), "#FFF0BC", lambda u, v: .3 - .2 * v)
        for k in (-7, 8):
            back.part(rect(x + k, 58, 2, 70), "#5A3C28", 0)
        for y in (80, 104):
            back.part(rect(x - 22, y, 44, 2), "#5A3C28", 0)
        back.glow(x, 92, 74, "#FFE6A8", .5)
    far = Plane("#FFDCA0", "#1A0E0A", 1)
    for x in (224, 544):
        far.part(poly((x - 22, 58), (x + 22, 58), (x - 70, 340), (x - 190, 340)), "#FFE8B0", 0, alpha=.13)
    rng = np.random.default_rng(112)
    for x in range(0, W, 128):
        far.part(rect(x + 56, 0, 15, 326), "#6A4830", lambda u, v: .24 - .9 * np.abs(u - .62), planks(5, .12, 13, True, 60))
        brace(far, x + 63, 44, 40, 40, "#6A4830")
    far.part(rect(0, 30, W, 16), "#6A4830", lambda u, v: .2 - .5 * v, planks(15, .1, 6), rim=.2)
    for x, r in ((118, 40), (430, 50)):   # Sierras a medio cubrir.
        gear(far, x, 262, r, "#A89C8C", .02, 28, .2, 5)
        far.part(rect(x - r - 14, 262, r * 2 + 28, 64), "#5E3E2A", lambda u, v: .14 - .4 * v, planks(9, .1, 7, True), rim=.3)
    for x in (250, 560):   # Pilas de tablas.
        for k in range(8):
            far.part(rect(x - 40 + rng.uniform(-3, 3), 318 - k * 7, 80, 6), "#B4864E", lambda u, v: .1 - .3 * v + rng.uniform(-.08, .08), planks(6, .06, 8), rim=.24)
    far.part(rect(0, 324, W, 36), "#6E4C34", lambda u, v: .1 - .4 * v, planks(9, .1, 9), rim=.3)
    far.veil("#C08C54", .14)
    near = Plane("#F0B878", "#100806", 1)
    for x in (150, 470):
        near.part(rect(x, 0, 22, H), "#3C261A", lambda u, v: .16 - .8 * np.abs(u - .64), planks(7, .1, 13, True, 60))
        brace(near, x + 11, 22, 62, 54, "#3C261A")
    beam(near, 4, 18, "#3C261A", 0, planks(9, .1, 9))
    for x, y in ((56, 92), (292, 66), (388, 116), (596, 84)):
        chain(near, x, 20, y, "#4A3A30", .05)
        hook(near, x, y, "#4A3A30", .1)
    return {"sky": back, "far": far, "near": near}


def woods():
    """El Bosque Hondo: lo único que nunca se taló. Troncos enormes y luz que cae entre las copas."""
    sky = Sky([(0, "#8CC878"), (120, "#B8E08C"), (220, "#E2F4B4"), (320, "#A8D49C")])
    back = sky.plane()
    rng = np.random.default_rng(120)
    for x in range(-10, W, 30):   # Troncos lejanos, casi del color del aire.
        back.part(rect(x + rng.uniform(-6, 6), 0, rng.uniform(5, 11), 320), mix("#8CBC80", "#BCDC9C", rng.random()), lambda u, v: .16 - .4 * np.abs(u - .6))
    for x, w, lean in ((130, 50, -90), (300, 70, -110), (520, 60, -100)):
        back.part(poly((x - w / 2, 0), (x + w / 2, 0), (x + lean + w, 340), (x + lean - w, 340)), "#FBFFD8", 0, alpha=.3)
    far = Plane("#F0FFB8", "#14382C", 1)
    for x, w in ((46, 26), (168, 34), (286, 22), (402, 38), (530, 28), (616, 20)):
        trunk(far, x, 326, -10, w, "#5E8460", rng, .04, 0)
    for x in range(0, W, 44):
        foliage(far, x, 18 + (x * 7) % 26, 36, 22, "#6EAE5C", rng, 20, 12, .1)
    hills(far, 121, 304, 16, "#6CA05A", 4, .05, rough(5, 30, .16), .3, .4)
    for x in range(4, W, 23):
        tuft(far, x, 314 + x % 9, 7, 24, "#86BE62", rng, .05)
    far.mist("#DCF4B4", 220, 330, .4, 9)
    near = Plane("#C8F088", "#06201A", 1)
    for x, w in ((108, 52), (352, 64), (588, 46)):
        trunk(near, x, 350, -10, w, "#2E5040", rng, -.03, 0)
        for k in range(9):   # Musgo y hongos en escalera.
            y = 40 + k * 31
            if (k + int(x)) % 3 == 0:
                near.part(oval(x + w * (.3 + .1 * min(1, y / 240)), y + 6, 9, 3.2), "#D8A860", lambda u, v: .2 - .5 * v, rim=.3)
        near.part(line([(x - w * .2, 40), (x - w * .34, 150), (x - w * .22, 260)], 1), "#4E8048", .1)
    for x in range(-10, W, 52):
        foliage(near, x, 2 + (x * 5) % 14, 46, 20, "#2E6A44", rng, 20, 13, .02)
    hills(near, 123, 334, 12, "#24503A", 4, 0, rough(6, 30, .2), .3, .4)
    for x in (30, 176, 244, 430, 486, 540):   # Helechos, de a matas.
        for k in range(9):
            a = (k - 4) * .3
            tip = (x + np.sin(a) * 34, 346 - np.cos(a) * 34 + abs(a) * 9)
            mid_ = (x + np.sin(a) * 17, 346 - np.cos(a) * 26)
            near.part(line([(x, 346), mid_, tip], .9), "#3E7C4A", .1 - .05 * (k % 2))
            for j in (.35, .55, .75, .92):
                lx, ly = x + (tip[0] - x) * j, 346 + (tip[1] - 346) * j - 7 * np.sin(j * np.pi)
                near.part(line([(lx - 4 * (1.1 - j), ly + 3), (lx, ly), (lx + 4 * (1.1 - j), ly + 3)], .6), "#4E9458", .08)
    return {"sky": back, "far": far, "near": near}


def kiln():
    """Los hornos de carbón: bóvedas de ladrillo, brasas y ventiladores enormes."""
    back = Plane("#FFA860", "#120A10", 1)
    wall(back, "#5E3834", bricks(16, 8, .1), 0, -.4, -.3)
    for x in range(80, W, 160):
        back.part(rect(x - 54, 178, 108, 146), "#6E403A", lambda u, v: .1 - .3 * v, bricks(16, 8, .1, 3), rim=.2)
        arch(back, x, 318, 66, 96, "#7E4C42", 9, .06)
        back.part(opening(x, 318, 66, 96), "#F0702C", lambda u, v: -.4 + .9 * v ** 2)
        rng = np.random.default_rng(x)
        for k in range(16):   # Brasas apiladas.
            bx, by = x - 28 + rng.uniform(0, 56), 316 - rng.random() ** 2 * 22
            back.part(oval(bx, by, rng.uniform(3, 6), 3.4), "#FFB850" if rng.random() < .4 else "#B8381E", rng.uniform(-.2, .3))
        back.glow(x, 296, 118, "#FF8838", .55)
        stack(back, x, 180, 0, 30, "#5A3632", .02)
    back.veil("#7A3C30", .1)
    far = Plane("#FFB070", "#10080C", 1)
    for x, y, r in ((176, 118, 60), (500, 134, 76)):   # Ventiladores en su aro.
        far.part(oval(x, y, r + 9), "#3E2A2C", lambda u, v: .2 - .5 * v, rim=.3)
        far.part(oval(x, y, r), "#1A0E12", 0)
        for k in range(6):
            a = k * np.pi / 3 + x
            pts = [(x + np.cos(a) * 9, y + np.sin(a) * 9), (x + np.cos(a - .12) * r * .94, y + np.sin(a - .12) * r * .94), (x + np.cos(a + .5) * r * .9, y + np.sin(a + .5) * r * .9)]
            far.part(poly(*pts), "#5E4644", .06 + .16 * np.cos(a), rim=.24)
        far.part(oval(x, y, 11), "#6E5450", lambda u, v: .3 - .7 * np.hypot(u - .4, v - .35), rim=.2)
        for k in range(8):
            a = k * np.pi / 4
            far.part(line([(x + np.cos(a) * r, y + np.sin(a) * r), (x + np.cos(a) * (r + 8), y + np.sin(a) * (r + 8))], 1.4), "#5E4644", .1)
        far.part(rect(x - 5, y + r + 6, 10, 330 - y - r), "#3E2A2C", .08)
    pipe(far, [(-20, 28), (330, 28), (330, 60), (680, 60)], 9, "#5E4440", 0)
    near = Plane("#E08850", "#0A0508", 1)
    near.part(rect(0, 330, W, 30), "#2A181C", lambda u, v: .1 - .4 * v, bricks(16, 8, .1), rim=.4)
    for x in range(20, W, 71):   # Montones de carbón.
        for k in range(9):
            near.part(oval(x + (k * 13) % 40 - 18, 330 - (k * 5) % 12, 6, 5), "#241A20", lambda u, v: .3 - .9 * v, rim=.3)
    for x in (30, 350):
        near.part(rect(x, 0, 14, 334), "#241519", lambda u, v: .16 - .8 * np.abs(u - .64), panels(14, 36, .04, 4, True, .14))
    return {"sky": back, "far": far, "near": near}


def framed(p, x, y, w, h, tree, rng):
    """Un cuadro de la casa de Cardo: siempre un árbol, y siempre uno que ya no está."""
    p.part(rect(x, y, w, h), "#D8A850", lambda u, v: .16 - .3 * v, rim=.4, foot=.3)
    p.part(rect(x + 4, y + 4, w - 8, h - 8), "#2E3A3C", lambda u, v: .1 + .3 * v)
    p.part(rect(x + 4, y + h * .7, w - 8, h * .3 - 4), "#4A5A3A", .05)
    p.part(rect(x + w * .47, y + h * .48, w * .08 + 1, h * .3), "#6A4C34", .05)
    foliage(p, x + w * .5, y + h * .38, w * .24, h * .19, tree, rng, 16, w * .1)


def manor():
    """La casa de Cardo: caoba, terciopelo y un árbol pintado por cada bosque."""
    back = Plane("#FFD090", "#1C080C", -1)
    damask = (np.sin(XS * np.pi / 10) * np.sin(YS * np.pi / 14) > .35) * .1 - .03
    wall(back, "#7E3034", damask + grain(4, 60, .05), .02, -.4, -.3)
    rng = np.random.default_rng(130)
    for x in range(0, W, 160):
        framed(back, x + 50, 84, 62, 84, ("#7CA84C", "#C0953C", "#5E9A74", "#B86A3C")[x // 160 % 4], rng)
        back.part(poly((x + 74, 74), (x + 88, 74), (x + 84, 68), (x + 78, 68)), "#E8C070", .2)
        back.glow(x + 81, 84, 78, "#FFD890", .42)
    back.part(rect(0, 232, W, 6), "#5A2A24", lambda u, v: .3 - .5 * v, rim=.4)
    back.part(rect(0, 238, W, 122), "#52241F", lambda u, v: .1 - .35 * v, planks(8, .07, 4, True))
    for x in range(8, W, 64):
        back.part(rect(x, 252, 48, 74), "#5E2B24", lambda u, v: .1 - .24 * v, planks(8, .06, 5, True), rim=.3, foot=.3)
        back.part(rect(x + 6, 258, 36, 62), "#4A1F1B", .04, planks(8, .06, 6, True), rim=.1)
    far = Plane("#FFC880", "#14060A", -1)
    for x in (0, 320):   # Columnas y candelabros.
        column(far, x + 8, 28, "#6E342C", .04, 0, 334, planks(7, .08, 13, True, 80), 18)
        far.part(line([(x + 22, 150), (x + 38, 154), (x + 38, 142)], 1.2), "#D8A850", .1)
        far.part(rect(x + 35, 130, 6, 12), "#FFF0C0", .3)
        far.part(poly((x + 36, 130), (x + 38, 122), (x + 41, 130)), "#FFC860", .3)
        far.glow(x + 38, 128, 66, "#FFC870", .5, solid=True)
    far.part(rect(0, 0, W, 15), "#5E2A24", lambda u, v: .3 - .6 * v, rim=.2, foot=.3)
    near = Plane("#E89868", "#0C0306", -1)
    for x, s in ((190, 1), (510, 1), (186, -1), (506, -1)):
        curtain(near, x, -4, 74, 360, "#6A1C28", -.02, True, s)
    near.part(rect(0, -2, W, 16), "#4A1420", .05, rim=.3)
    for x in range(0, W, 32):
        near.part(poly((x, 12), (x + 32, 12), (x + 16, 30)), "#6A1C28", lambda u, v: .16 - .3 * v, rim=.2)
        near.part(oval(x + 16, 32, 2), "#D8A850", .2)
    return {"sky": back, "far": far, "near": near}


def deck():
    """El lago de noche, visto desde la cubierta de la Draga. Las capas corren mientras navega: por eso no hay nada en ellas que sea del barco."""
    sky = Sky([(0, "#080E2A"), (120, "#152450"), (220, "#2C447C"), (300, "#5470A4")])
    sky.stars(150, 230, "#E4ECFF", 7).band(.3, 80, 50, "#7888D0", .3).clouds(90, 250, "#8098C8", "#34508A", "#122050", .42, 5, 4.4, 135, (-6, -5), .24, .8)
    sky.moon(110, 76, 22, "#F6F4E4", "#8CA4DC")
    far = Plane("#B8CCF8", "#080E2C", -1)
    peaks(far, 136, 206, 56, "#33497E", 5, None, .2)
    rng = np.random.default_rng(137)
    for x in range(-6, W, 13):
        pine(far, x + rng.uniform(-3, 3), 276, rng.uniform(26, 46), "#223868", rng, 0)
    far.mist("#5A78B0", 236, 330, .55, 9)
    mid = Plane("#A8BCEC", "#060A20", -1)
    hills(mid, 138, 288, 22, "#1E2E58", 3, 0, None, .4, .4)
    stump_field(mid, 139, 300, 40, "#1C2A4E", "#5A70A0", 22, 20)
    # A ras del agua: juncos y tocones ahogados. Son lo que más rápido pasa, y lo que más dice que el barco avanza.
    near = Plane("#8CA0D4", "#04071A", -1)
    near.part(rect(0, 300, W, 60), "#1C2C5C", lambda u, v: .1 - .3 * v)
    for x, w in ((36, 46), (182, 30), (356, 54), (398, 26), (566, 40)):
        stump(near, x, 312, w, w * .55, "#16203F", "#4A5E92", -.02)
    for x, n in ((92, 11), (254, 16), (300, 8), (486, 14), (618, 9)):
        for k in range(n):
            lean = rng.uniform(-5, 7)
            foot = x + rng.uniform(-18, 18)
            near.part(line([(foot, 312), (foot + lean, 312 - rng.uniform(18, 44))], .9), "#1A2850", rng.uniform(-.05, .12))
    return {"sky": sky.plane(), "far": far, "mid": mid, "near": near}


def cabin():
    """La cabaña de la madre de Miri: troncos, ramos secos y el bosque en la ventana."""
    back = Plane("#FFE0A4", "#241208", 1)
    logs = np.sin((YS % 18) / 18 * np.pi) * .34 - .2
    wall(back, "#94623A", logs + planks(18, .07, 3), 0, -.3, -.4)
    rng = np.random.default_rng(140)
    for x in (110, 324, 538):
        back.part(rect(x - 44, 92, 88, 92), "#6A4226", .06, planks(8, .06, 4, True), rim=.4, foot=.3)
        back.part(rect(x - 38, 98, 76, 80), "#CBE8A0", lambda u, v: .3 - .3 * v)
        glass = (np.abs(XS - x) < 38) & (YS > 98) & (YS < 178)
        for k in range(4):
            back.part(rect(x - 34 + k * 20, 98, 5 + k % 2 * 3, 80), "#6E9C5C", 0, clip=glass)
        for k in range(5):
            back.part(oval(x - 34 + k * 17, 102 + (k * 5) % 9, 14, 10), "#7CB45C", rng.uniform(-.1, .2), leaves_(k), clip=glass)
        back.part(rect(x - 2, 98, 4, 80), "#6A4226", .1)
        back.part(rect(x - 38, 136, 76, 3), "#6A4226", .1)
        back.part(rect(x - 48, 184, 96, 5), "#7E5230", .16, rim=.3)
        for k, c in ((-26, "#C86A5A"), (20, "#6A8CB0")):   # Macetas.
            back.part(poly((x + k, 174), (x + k + 12, 174), (x + k + 10, 184), (x + k + 2, 184)), c, .05, rim=.3)
            tuft(back, x + k + 6, 175, 6, 14, "#7AB050", rng, .1)
        back.glow(x, 138, 104, "#F4FFC8", .42)
    far = Plane("#FFD894", "#1E0E08", 1)
    far.part(rect(0, 34, W, 13), "#5E3A22", lambda u, v: .2 - .5 * v, planks(12, .1, 6), rim=.2, foot=.3)
    for k in range(17):   # Ramos colgados a secar.
        x, c = 18 + k * 38, ("#8FA04C", "#B878A8", "#C8A04C", "#7E9C70")[k % 4]
        far.part(line([(x, 46), (x, 56)], .5), "#3A2416", 0)
        far.part(poly((x - 2, 56), (x + 2, 56), (x + 1, 62), (x - 1, 62)), "#D8C090", 0)
        for j in range(7):
            a = (j - 3) * .2
            far.part(line([(x, 60), (x + np.sin(a) * 18, 62 + np.cos(a) * 15)], .7), c, .1 + (j % 2) * .14)
    for x in (216, 432):
        lamp(far, x, 78, "#6A4A2A", "#FFD080", .1, 46, .45, 66)
    return {"sky": back, "far": far}


def leaves_(k):
    return grain(60 + k, 110, .2)


SCENES = {"stumps": stumps, "stumpsfree": stumpsfree, "mill": mill, "woods": woods, "kiln": kiln, "manor": manor, "deck": deck, "cabin": cabin}
