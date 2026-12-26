"""Capítulo 3: el Cauce seco, Puerto Salvia a oscuras, la represa por dentro y el lago que guardaba."""
import numpy as np

from .inside import column, porthole, wall
from .land import dead_tree, hills, peaks, reeds, water
from .matter import across, bricks, panels, planks, rough, shingles, strata, streaks
from .noise import H, W, fbm
from .plane import XS, YS, Plane, line, mix, oval, poly, rect
from .sky import Sky
from .works import box, gear, house, pipe, wire


def dam(p, x, base, w, top, c, light=0, lamps=None):
    """La represa: un muro curvo con contrafuertes, almenas y compuertas cerradas."""
    shape = poly((x, base), (x + 20, top), (x + w - 20, top), (x + w, base))
    p.part(shape, c, lambda u, v: light + .22 - .5 * np.abs(u - (.5 + .22 * p.side)) - .16 * v, bricks(32, 12, .05) + streaks(12, .2, 60))
    n = 6
    for k in range(n + 1):
        cx = x + 26 + k * (w - 52) / n
        p.part(poly((cx - 5, top), (cx + 5, top), (cx + 11, base), (cx - 11, base)), c, lambda u, v: light + (.24 if p.side > 0 else -.2) + (-.44 if p.side > 0 else .44) * (u < .5) - .1 * v, bricks(32, 12, .04), rim=.1)
    p.part(rect(x + 12, top - 6, w - 24, 8), c, light + .18, rim=.3, foot=.3)
    for k in range(int((w - 24) // 13)):
        p.part(rect(x + 14 + k * 13, top - 12, 7, 7), c, light + .12, rim=.3)
    for k in range(n):
        cx = x + 26 + (k + .5) * (w - 52) / n
        p.part(rect(cx - 7, top + (base - top) * .5, 14, (base - top) * .24), c, light - .5, rim=0)
        p.part(rect(cx - 7, top + (base - top) * .5, 14, 3), c, light + .25)
        if lamps:
            p.part(rect(cx - 1, top + 9, 3, 4), lamps, .4)
            p.glow(cx, top + 11, 16, lamps, .5)


def broken_dam(p, x, base, w, top, c, light=0, foam="#F4FFFF", fall="#9EDCEC"):
    """La brecha: dos estribos, hierros al aire y el río que vuelve a pasar."""
    l, r = x + w * .36, x + w * .68
    p.part(poly((l - 26, top + 72), (r + 22, top + 72), (r + 6, base + 6), (l - 6, base + 6)), fall, lambda u, v: .2 - .3 * v, streaks(5, .5, 70))
    for k in range(9):
        a = l - 18 + k * (r - l + 30) / 9
        p.part(line([(a, top + 73), (a + (l + r - 2 * a) * .06, base)], .8), foam, .3, alpha=.7)
    tex = bricks(32, 12, .06) + streaks(12, .2, 60)
    p.part(poly((x, base), (x + 20, top), (l - 44, top), (l - 32, top + 18), (l - 37, top + 38), (l - 14, top + 60), (l - 18, top + 88), (l + 2, top + 122), (l + 8, base)), c, lambda u, v: light + .14 - .24 * v + .1 * u, tex, rim=.32)
    p.part(poly((r - 4, base), (r + 2, top + 116), (r + 18, top + 86), (r + 12, top + 60), (r + 30, top + 36), (r + 25, top + 15), (r + 40, top), (x + w - 20, top), (x + w, base)), c, lambda u, v: light + .04 - .24 * v - .1 * u, tex, rim=.32)
    for bx, by, d in ((l - 36, top + 28, 1), (l - 14, top + 74, 1), (r + 14, top + 74, -1), (r + 27, top + 26, -1)):
        for k in range(3):
            p.part(line([(bx, by + k * 5), (bx + d * (10 + k * 3), by + k * 5 + 3 + k)], .5), c, light - .4)
    p.mist(foam, base - 34, base + 30, .7, 8, 7)


def river_sky():
    sky = Sky([(0, "#4E4E7A"), (100, "#8A7294"), (180, "#CC9A90"), (240, "#EEC090"), (300, "#FBE2B0")])
    sky.clouds(10, 200, "#FFE4BC", "#C49A9C", "#6E6488", .5, 5, 4, 81, (-6, 6), .2)
    return sky.sun(140, 96, 22, "#FFFAE6", "#FFE4B0", 4.6, .75, .4)


def river_far(free):
    far = Plane("#FFE8C0", "#40304E", -1)
    peaks(far, 81, 214, 54, "#A8848E", 5, None, .12)
    far.veil("#E8BC98", .3)
    (broken_dam if free else dam)(far, 392, 306, 184, 126, "#86789A", .04, **({} if free else {"lamps": "#FFD890"}))
    far.mist("#F4D4A4", 238, 320, .62, 9)
    return far


def hulk(p, x, y, w, tilt, c, light=0, mast=True):
    """Un barco varado donde había río."""
    s = np.sign(tilt) or 1
    a = np.deg2rad(tilt)
    turn = lambda u, v: (x + np.cos(a) * u - np.sin(a) * v, y + np.sin(a) * u + np.cos(a) * v)
    p.part(poly(turn(-w * .5, -w * .2), turn(w * .54, -w * .23), (turn(w * .36, w * .06)), turn(-w * .38, w * .06)), c, lambda u, v: light + .16 - .46 * v, planks(5, .12, 5, False, 40), rim=.34)
    p.part(poly(turn(-w * .3, -w * .2), turn(-w * .3, -w * .38), turn(-w * .04, -w * .38), turn(-w * .04, -w * .21)), c, lambda u, v: light + .1 - .2 * v, planks(5, .1, 6, True), rim=.3)
    p.part(poly(turn(-w * .24, -w * .34), turn(-w * .24, -w * .27), turn(-w * .12, -w * .27), turn(-w * .12, -w * .34)), c, light - .55)
    for k in range(3):
        p.part(line([turn(w * (.06 + k * .12), -w * .1), turn(w * (.1 + k * .12), w * .03)], .8), c, light - .5)
    if mast:
        p.part(line([turn(w * .12, -w * .2), turn(w * .16, -w * .82)], 1.3), c, light, rim=.3)
        p.part(line([turn(-w * .06, -w * .62), turn(w * .36, -w * .66)], .8), c, light, rim=.2)
        for k in range(4):
            p.part(line([turn(-w * .04 + k * w * .12, -w * .625), turn(-w * .02 + k * w * .11 + s * 2, -w * (.44 - .04 * (k % 2)))], .5), c, light + .05)


def river():
    mid = Plane("#FFDCA8", "#38243A", -1)
    hills(mid, 83, 282, 26, "#A07864", 3, .06, strata(9, .14, 6, 0, 5), .4, .4)
    for x, w, t in ((92, 96, -9), (356, 78, 11), (556, 104, -5)):
        hulk(mid, x, 300, w, t, "#7E5650", .02)
    near = Plane("#F0C088", "#22141E", -1)
    hills(near, 85, 322, 20, "#6A4A42", 4, 0, rough(9, 26, .2), .4, .5)
    rng = np.random.default_rng(3)
    for x in range(12, W, 58):   # Grietas y juncos secos en el lecho.
        y = 338 + x % 14
        near.part(line([(x, y), (x + 9, y + 4), (x + 22, y + 2), (x + 34, y + 7)], .6), "#3A2428", 0)
    reeds(near, 6, 330, 30, "#8A6248", 46, .05, .2)
    for x in (214, 470):
        dead_tree(near, x, 332, 70, "#4E3436", rng)
    return {"sky": river_sky().plane(), "far": river_far(False), "mid": mid, "near": near}


def riverfree():
    """El mismo lecho, con el río de vuelta: los barcos flotan otra vez."""
    sky = river_sky()
    mid = Plane("#FFECC8", "#28304E", -1)
    water(mid, 276, 360, "#7E9AB4", sky.rgb, .05, 83, "#FFFFFF", 90, 150)
    for x, w, t in ((92, 96, -2), (356, 78, 2), (556, 104, -1)):
        hulk(mid, x, 296, w, t, "#8A6058", .05)
    near = Plane("#E8F0C0", "#141E2C", -1)
    hills(near, 85, 336, 14, "#5A7A52", 4, 0, rough(9, 26, .2), .4, .5)
    reeds(near, 6, 344, 40, "#7EA05C", 150, .05, .12)
    for x in range(30, W, 47):
        near.part(oval(x + x % 13, 322 + x % 17, 1.6, 1.4), "#F4E8A0", .3)
    return {"far": river_far(True), "mid": mid, "near": near}


def harbor_sky():
    sky = Sky([(0, "#070D28"), (110, "#122046"), (200, "#22386A"), (270, "#3E588A"), (330, "#5C78A4")])
    sky.stars(130, 190, "#DCE8FF", 6).clouds(60, 230, "#6E88B8", "#2E4474", "#0E1838", .42, 5, 4.4, 91, (-7, -4), .24, .8)
    return sky.moon(500, 58, 17, "#F2F4EE", "#7E9AD0")


def terraces(p, seed, rows, c, lit, glass, tall=(26, 46), light=0):
    """Puerto Salvia sube en terrazas: casas sobre casas, con ropa y escaleras entre una fila y otra."""
    rng = np.random.default_rng(seed)
    for row, (base, haze_) in enumerate(rows):
        x = -20 - row * 9
        while x < W + 4:
            w, h = rng.uniform(26, 46), rng.uniform(*tall)
            wall_ = mix((c, mix(c, "#6A5E90", .4), mix(c, "#3E6E8A", .4), mix(c, "#8A7E9A", .3))[rng.integers(0, 4)], "#5E7CA8", haze_)
            house(p, x, base + 50, w, h + 50, wall_, mix(mix(c, p.dark, .4), "#5E7CA8", haze_), rng, glass, lit, light, .4, None, rng.random() < .5)
            x += w * .96


def harbor_far(free):
    far = Plane("#B8D0F4", "#081030", 1)
    peaks(far, 93, 168, 60, "#2C4270", 5, None, .2)
    (broken_dam if free else dam)(far, 70, 300, 236, 92, "#36507E", .04, **({"foam": "#CFE4FF", "fall": "#7FA8DC"} if free else {"lamps": "#FFD890"}))
    far.mist("#4A6698", 190, 300, .6, 9)
    return far


def harbor_near(lit):
    near = Plane("#A8C4F0", "#040A20", 1)
    terraces(near, 97, ((250, .34), (284, .16), (322, 0)), "#24365E", .74 if lit else .07, "#FFC866" if lit else "#FFB860", light=.02 if lit else -.04)
    if lit:   # Guirnaldas de faroles de una terraza a la otra.
        for a, b in (((20, 214), (176, 236)), ((210, 246), (390, 218)), ((420, 224), (610, 250))):
            pts = wire(near, a, b, 13, "#141C38")
            for x, y in pts[1:-1:2]:
                near.part(oval(x, y + 3, 1.8, 2.2), "#FFD884", .4)
                near.glow(x, y + 3, 15, "#FFC060", .5, solid=True)
    return near


def harbor():
    return {"sky": harbor_sky().plane(), "far": harbor_far(False), "near": harbor_near(False)}


def harborfree():
    return {"far": harbor_far(True)}


def harborlit():
    return {"near": harbor_near(True)}


def shafts(p, color, seeds, power=.14, bottom=H):
    """Haces de luz que bajan por el agua."""
    for x, w, lean in seeds:
        for k in range(3):
            q = w * (1 - k * .28)
            p.part(poly((x - q / 2, 0), (x + q / 2, 0), (x + lean + q * 1.1, bottom), (x + lean - q * 1.1, bottom)), color, 0, alpha=power * .5)


def deep(stops, seed=5):
    """Agua vista desde adentro: un degradado con manchas de luz que se mueven."""
    back = Sky(stops, seed, 10).plane()
    caustic = np.clip(1 - np.abs(fbm(seed, 12, 2.4, 4) - .5) * 9, 0, 1) * np.clip(1 - YS / 150, 0, 1)
    back.rgb += (np.array([.8, 1, .96], np.float32) - back.rgb) * (caustic * .32)[..., None]
    return back


def gallery():
    """La galería de vidrio, dentro del lago: del otro lado hay peces y una ciudad quieta."""
    back = deep([(0, "#58B4C8"), (120, "#2E86A8"), (240, "#1C5C84"), (360, "#123E62")], 71)
    shafts(back, "#C8FFF4", ((90, 40, 70), (260, 56, 90), (470, 44, 80), (600, 30, 60)))
    far = Plane("#A8ECF0", "#0A2A48", 1)
    hills(far, 73, 262, 40, "#2A6C90", 4, 0, rough(4, 18, .16), .2, .4)
    rng = np.random.default_rng(74)
    for x in (40, 110, 196, 330, 408, 520, 590):   # Techos bajo el agua.
        w = rng.uniform(34, 58)
        house(far, x, 330, w, rng.uniform(40, 74), "#34789A", "#2A6284", rng, "#9AE4E8", 0, 0, .44, None, False)
    for k in range(5):   # Cardúmenes.
        cx, cy = rng.uniform(40, W - 40), rng.uniform(50, 220)
        for _ in range(14):
            x, y = cx + rng.normal() * 26, cy + rng.normal() * 11
            far.part(poly((x - 4, y), (x, y - 1.6), (x + 4, y), (x, y + 1.6)), "#A8E4E8", .1, alpha=.8)
            far.part(poly((x - 4, y), (x - 7, y - 2), (x - 7, y + 2)), "#A8E4E8", 0, alpha=.8)
    far.veil("#2E82A4", .28)
    near = Plane("#C0F0F0", "#081E34", 1)
    for x in range(0, W, 128):
        near.part(rect(x - 6, 0, 12, H), "#2C5470", lambda u, v: .3 - .9 * np.abs(u - .62), panels(12, 40, .04, 4, True, .15))
        for y in (60, 200):
            for s in (-1, 1):
                near.part(poly((x + s * 6, y - 16), (x + s * 20, y), (x + s * 6, y + 18)), "#2C5470", .06, rim=.2)
    for y in (58, 200, 330):
        near.part(rect(0, y, W, 6), "#2C5470", lambda u, v: .3 - .6 * v, rim=.2)
    for x, y in ((115, 90), (371, 232), (499, 86)):   # Remiendos donde gotea.
        near.part(rect(x, y, 26, 18), "#5A6A70", lambda u, v: .16 - .3 * v, panels(26, 18, .02, 3), rim=.3)
        near.part(line([(x + 13, y + 18), (x + 13, y + 60)], .5), "#BFF0F4", .2, alpha=.5)
    return {"sky": back, "far": far, "near": near}


def drowned():
    """El pueblo hundido: calles con algas y las campanas todavía colgadas."""
    back = deep([(0, "#3E8CA0"), (110, "#22607E"), (230, "#143C5C"), (360, "#0C2440")], 77)
    shafts(back, "#B4F4EC", ((120, 60, 110), (390, 74, 130), (560, 36, 90)), .16)
    far = Plane("#8CD8DC", "#08203A", 1)
    rng = np.random.default_rng(78)
    x = -10
    while x < W:
        w = rng.uniform(38, 60)
        house(far, x, 340, w, rng.uniform(56, 104), "#25607E", "#1C4C6A", rng, "#7AD0D8", 0, 0, .5)
        x += w * 1.06
    bx = 318   # El campanario.
    box(far, bx, 340, 34, 176, "#2A6884", bricks(10, 6, .08), .04)
    far.part(poly((bx - 5, 165), (bx + 17, 122), (bx + 39, 165)), "#1F5270", lambda u, v: .14 - .2 * v, shingles(6, 4, .1), rim=.3)
    far.part(rect(bx + 8, 176, 18, 24), "#0E2C46", 0)
    far.part(poly((bx + 12, 192), (bx + 14, 182), (bx + 20, 182), (bx + 22, 192)), "#C8A860", .1, rim=.3)
    far.veil("#1E5A78", np.clip((np.arange(H) - 100) / 300, .1, .6))
    near = Plane("#7CC8C0", "#04121E", 1)
    hills(near, 79, 322, 20, "#123C4C", 4, -.02, rough(6, 24, .2), .2, .4)
    for k in range(26):   # Algas: tiras que se mecen hacia el mismo lado.
        x, tall = (k * 53 + 11) % W, 50 + (k * 37) % 88
        pts = [(x + np.sin(j * .7 + k) * 5 + j * .9, 340 - tall * j / 9) for j in range(10)]
        near.part(line(pts, 1.6), "#1E5C50", .05 + (k % 3) * .1)
        for j in range(2, 9, 2):
            px, py = pts[j]
            near.part(poly((px, py), (px + 8 * (-1) ** (j // 2), py - 5), (px + 2, py - 8)), "#2A7260", .06)
    for k in range(5):
        x = 70 + k * 128
        for j in range(5):
            near.part(oval(x + np.sin(j * 1.7) * 5, 270 - j * 26, 1.5 + (j % 2)), "#BFF4F0", .2, alpha=.6)
    return {"sky": back, "far": far, "near": near}


def sluice():
    """Dentro de la represa: hormigón húmedo y las ruedas que mueven las compuertas."""
    back = Plane("#C0E8E8", "#0A1A20", 1)
    wall(back, "#41626A", panels(80, 45, .05, 12, False, .16), .02, -.3, -.4)
    for x in range(40, W, 160):   # Ventanucos con agua del otro lado.
        porthole(back, x + 40, 84, 15, "#5A7C82", "#7CD0E0", 0)
        back.glow(x + 40, 84, 62, "#8ADCE8", .4)
    far = Plane("#A8DCE0", "#08161C", 1)
    for x, y, r, t in ((96, 196, 78, .1), (222, 118, 40, .34), (404, 206, 92, .2), (560, 112, 52, .05)):
        gear(far, x, y, r, "#4A6A70", 0, 18 if r > 60 else 12, t, 6)
    far.part(rect(0, 312, W, 48), "#36545C", lambda u, v: .14 - .5 * v, panels(40, 24, .05, 5), rim=.35)
    for x in range(20, W, 80):
        for y in (300, 306):
            far.part(rect(x - 20, y - 12, 80, 2), "#7E9CA0", .1)
        far.part(rect(x, 286, 3, 26), "#7E9CA0", .1)
    far.veil("#3E6A74", .2)
    near = Plane("#90C8D0", "#060F14", 1)
    for x in (160, 480):
        column(near, x, 38, "#2A444C", -.05, 0, H, panels(38, 60, .04, 6, True, .14), 18)
        near.part(rect(x - 12, 130, 24, 34), "#C8A040", lambda u, v: .1 - .3 * v, rim=.3)
        for k in range(4):
            near.part(poly((x - 12 + k * 8, 130), (x - 8 + k * 8, 130), (x - 14 + k * 8, 164), (x - 18 + k * 8, 164)), "#2A2418", 0, clip=(XS >= x - 12) & (XS < x + 12))
    pipe(near, [(-20, 36), (300, 36), (300, 56), (680, 56)], 9, "#34525A", -.02)
    return {"sky": back, "far": far, "near": near}


def lake():
    """El lago entero, desde la coronación de la represa."""
    sky = Sky([(0, "#4C5490"), (80, "#7A74A8"), (140, "#B88EA8"), (190, "#E8B0A0"), (214, "#FCD4A4")])
    sky.clouds(10, 170, "#FFD8B8", "#B890AC", "#5E5C92", .52, 5, 4.4, 95, (4, 6), .2).sun(424, 186, 18, "#FFF8E0", "#FFDCA8", 4.4, .8, .4)
    far = Plane("#FFDCC0", "#2C2E5E", 1)
    peaks(far, 96, 150, 60, "#8A7CA6", 6, None, .15)
    far.veil("#E0A8A4", .34)
    peaks(far, 97, 176, 38, "#6E6698", 4, None, .2)
    water(far, 212, 360, "#6A78B0", sky.rgb, .05, 95, "#FFF4DC", 150, 424)
    near = Plane("#F0C8B8", "#161C38", 1)
    near.part(rect(0, 326, W, 34), "#4A5878", lambda u, v: .16 - .4 * v, bricks(32, 12, .06), rim=.5)
    for x in range(0, W, 40):
        near.part(rect(x, 296, 6, 32), "#4A5878", across(.2, -.2), rim=.2)
        near.part(oval(x + 2.5, 294, 4), "#4A5878", .15, rim=.2)
    for y in (300, 312):
        near.part(rect(0, y, W, 3), "#4A5878", .16, rim=.2)
    for x in (120, 440):
        near.part(rect(x - 2, 216, 4, 110), "#3C4868", across(.2, -.2))
        near.part(line([(x, 218), (x + 14, 214), (x + 18, 222)], 1), "#3C4868", .1)
        near.part(rect(x + 14, 222, 9, 10), "#FFE0A0", .2, rim=.2)
        near.glow(x + 18, 227, 48, "#FFD890", .5, solid=True)
    return {"sky": sky.plane(), "far": far, "near": near}


SCENES = {"river": river, "riverfree": riverfree, "harbor": harbor, "harborfree": harborfree, "harborlit": harborlit, "gallery": gallery, "drowned": drowned, "sluice": sluice, "lake": lake}
