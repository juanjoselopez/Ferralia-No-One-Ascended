"""Fondos del capítulo 9: el Varadero, la Grada, el Dique, las Naves, los Cascos, la Capitana y la bóveda sin humo."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, mix, poly, rgb
from verdinland import WRAP, box
from voltland import tower, wires
from world import BH, BW, disc, haze, sky


def sea(px, top, tones, foam, seed):
    """Mar desde `top` hasta abajo: bandas que se oscurecen y crestas sueltas."""
    rng = np.random.default_rng(seed)
    n = len(tones)
    for k, tone in enumerate(tones):
        y1, y2 = top + (BH - top) * k // n, top + (BH - top) * (k + 1) // n
        px[y1:y2] = (*rgb(tone), 255)
    for _ in range(120):
        y = int(top + 2 + (BH - top - 6) * rng.random() ** 1.6)
        w = int(4 + (y - top) * .16 + rng.integers(0, 9))
        x = int(rng.integers(0, BW - w))
        px[y, x:x + w, :3] = rgb(foam)
    return px


def ship(c, x, y, s, color, shade, tilt=0, flip=1, guns=True):
    """Barco varado, de costado. `tilt` lo recuesta sobre la arena."""
    def at(px, py):
        a = tilt
        return x + (px * cos(a) - py * sin(a)) * s * flip, y + (px * sin(a) + py * cos(a)) * s
    c.flat([poly(*(at(*p) for p in ((-96, -34), (104, -38), (84, 0), (-78, 4))))], color)
    c.flat([poly(*(at(*p) for p in ((-90, -20), (94, -24), (88, -14), (-86, -10))))], shade)
    c.flat([poly(*(at(*p) for p in ((-40, -34), (-36, -62), (24, -64), (30, -36))))], color)
    c.flat([poly(*(at(*p) for p in ((-16, -62), (-14, -80), (6, -81), (8, -63))))], shade)
    for k in range(5):
        c.flat([ell(*at(-60 + k * 30, -27), 3 * s)], shade)
    if guns:
        a, b = at(52, -44), at(92, -52)
        c.flat([ell(*at(50, -40), 10 * s, 7 * s), cap(*a, *b, 2.6 * s)], shade)


def strand(near, far_, sand, wet):
    """Playa con barcos acostados. Dos de ellos se miran de frente."""
    c = Canvas(BW, BH)
    ship(c, 150, 262, .9, far_, near, .1)
    ship(c, 490, 262, .9, far_, near, .08, -1)
    c.flat([poly((0, BH), *((x, 268 + round(sin(x / BW * 2 * pi) * 7)) for x in range(0, BW + 1, 8)), (BW, BH))], sand)
    for x in (40, 300, 560):
        c.flat([ell(x, 282, 60, 4)], wet)
    return c.px


def wreck(color):
    """Costillas de un casco, muy cerca."""
    c = Canvas(BW, BH)
    for x in range(20, BW, 107):
        c.flat([cap(x + sin(t) * 30, BH + 6 - t * 92, x + sin(t + .2) * 30, BH + 6 - (t + .2) * 92, 6 - t * 1.6) for t in np.arange(0, 1.7, .2)], color)
    c.flat([poly((0, BH), (0, 340), (160, 332), (320, 342), (480, 330), (BW, 340), (BW, BH))], color)
    return c.px


def flagship(c, x, y, color, shade, light, sunk=False):
    """La Capitana en su rampa, más grande que el pueblo. Hundida, asoma la proa."""
    if sunk:
        c.flat([poly((x + 60, y + 22), (x + 96, y - 64), (x + 150, y - 92), (x + 166, y - 70), (x + 134, y + 22))], color)
        c.flat([poly((x + 72, y + 22), (x + 104, y - 52), (x + 112, y - 50), (x + 84, y + 22))], shade)
        c.flat([cap(x + 30, y + 18, x + 12, y - 34, 2), cap(x + 2, y - 20, x + 24, y - 27, 1.4)], shade)
        return
    c.flat([poly((x - 150, y - 58), (x + 190, y - 74), (x + 150, y + 10), (x - 126, y + 22))], color)
    c.flat([poly((x - 144, y - 40), (x + 180, y - 55), (x + 172, y - 42), (x - 140, y - 27))], shade)
    c.flat([box(x - 60, y - 104, x + 40, y - 60), box(x - 36, y - 134, x + 14, y - 102), box(x - 14, y - 176, x - 6, y - 132)], color)
    c.flat([box(x - 52, y - 96, x + 32, y - 88), box(x - 30, y - 126, x + 8, y - 118)], light)
    for k in range(9):
        c.flat([ell(x - 118 + k * 30, y - 47 - k * 1.3, 3)], light)
    for d, long in ((70, 62), (112, 50)):
        c.flat([ell(x + d, y - 72, 15, 10), cap(x + d, y - 78, x + d + long, y - 88, 3.4)], shade)


def grandstand(hull, shade, light, ramp_, crowd, sunk=False):
    """Lo que se ve desde la Grada: la rampa, la Capitana y otras tribunas de tablas."""
    c = Canvas(BW, BH)
    c.flat([poly((60, 300), (520, 222), (BW, 222), (BW, 300)), poly((60, 300), (520, 222), (520, 232), (90, 306))], ramp_)
    flagship(c, 330, 232 if not sunk else 252, hull, shade, light, sunk)
    for k in range(6):   # Puntales de la rampa.
        c.flat([cap(150 + k * 74, 296 - k * 12, 150 + k * 74, 306, 3)], ramp_)
    for x0 in (0, 470):
        for r in range(5):
            c.flat([box(x0, 262 + r * 9, x0 + 170 - r * 6, 268 + r * 9)], ramp_)
            for k in range(0, 15 - r):
                if (k * 5 + r * 3) % 4:
                    c.flat([ell(x0 + 8 + k * 11, 259 + r * 9, 3, 4)], crowd)
    c.flat([box(0, 306, BW, BH)], ramp_)
    return c.px


def bunting(line, tones):
    """Guirnaldas de papel a contraluz."""
    c = Canvas(BW, BH)
    for x in range(0, BW, 160):
        c.flat([cap(x + 20, BH, x + 20, 200, 2.6)], line)
        for y0, sag in ((206, 30), (226, 40)):
            for k in range(8):
                t0, t1 = k / 8, (k + 1) / 8
                a = (x + 20 + 160 * t0, y0 + sin(t0 * pi) * sag)
                b = (x + 20 + 160 * t1, y0 + sin(t1 * pi) * sag)
                c.flat([cap(*a, *b, .8)], line)
                c.flat([poly((a[0] + 4, a[1] + 2), (a[0] + 15, (a[1] + b[1]) / 2 + 2), (a[0] + 9, a[1] + 16))], tones[(k + x // 160 + (y0 > 210)) % len(tones)])
    c.flat([box(0, 346, BW, BH)], line)
    return c.px


def drydock(hull, plate, rib, light, floor):
    """Un casco que no entra en la pantalla: solo se ve panza, remaches y andamios."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 292)], hull)
    for y in range(20, 292, 45):
        c.flat([box(0, y, BW, y + 3)], plate)
        for x in range((y // 45 % 2) * 40, BW, 80):
            c.flat([box(x, y - 42, x + 3, y)], plate)
        for x in range(8, BW, 16):
            c.flat([ell(x, y + 6, 1.4)], plate)
    for x in range(0, BW, 160):
        c.flat([box(x + 30, 0, x + 38, 300), box(x + 118, 0, x + 126, 300)], rib)
        for y in (62, 140, 218):
            c.flat([box(x, y, x + 160, y + 6)], rib)
            c.flat([cap(x + 34, y + 4, x + 122, y + 78, 1.4)], rib)
        c.flat([ell(x + 78, 50, 4), ell(x + 78, 128, 4)], light)
    c.flat([box(0, 292, BW, BH)], floor)
    return c.px


def tackle(color):
    """Cables, ganchos y un brazo de grúa que cruza por adelante."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 12)] + [cap(x, 14, x + 26, 34, 1.6) for x in range(-20, BW, 26)] + [box(0, 32, BW, 38)], color)
    for x, h in ((90, 190), (330, 130), (520, 220)):
        c.flat([cap(x - 4, 36, x - 4, h, 1), cap(x + 4, 36, x + 4, h, 1), box(x - 9, h, x + 9, h + 16)], color)
        c.flat([cap(x + cos(a) * 11, h + 28 + sin(a) * 11, x + cos(a + .4) * 11, h + 28 + sin(a + .4) * 11, 3) for a in np.arange(-pi / 2, pi * .8, .4)], color)
    c.flat([box(0, 346, BW, BH)], color)
    return c.px


def shops(wall, curtain, spark, beam, figure_):
    """Naves de soldadura: cortinas de tiras, y detrás, sombras que trabajan."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 160):
        c.flat([box(x + 14, 96, x + 146, 286)], curtain)
        c.flat([ell(x + 92, 214, 36, 44)], mix(rgb(curtain), rgb(spark), .3))
        c.flat([ell(x + 96, 220, 18, 22)], mix(rgb(curtain), rgb(spark), .62))
        c.flat([ell(x + 66, 206, 11, 12), poly((x + 50, 286), (x + 54, 226), (x + 66, 216), (x + 80, 226), (x + 82, 286)), cap(x + 76, 234, x + 96, 226, 5)], figure_)
        c.flat([ell(x + 100, 224, 5)], "#FFFFFF")
        for a in range(7):
            t = a * .9 + x
            c.flat([cap(x + 100, 224, x + 100 + cos(t) * (14 + a * 2), 224 + sin(t) * (12 + a * 2), .7)], spark)
        for k in range(9):
            c.flat([box(x + 14 + k * 15, 96, x + 16 + k * 15, 286)], beam)
        c.flat([box(x, 80, x + 160, 97), box(x + 2, 0, x + 12, 292)], beam)
        c.flat([poly((x, 80), (x + 80, 26), (x + 160, 80), (x + 160, 72), (x + 80, 16), (x, 72))], beam)
    c.flat([box(0, 286, BW, BH)], beam)
    return c.px


def sheets(color):
    c = Canvas(BW, BH)
    for x, h, w in ((40, 210, 60), (250, 160, 90), (450, 236, 52), (560, 180, 40)):
        c.flat([cap(x + w / 2, 0, x + 6, h - 70, 1), cap(x + w / 2, 0, x + w - 6, h - 70, 1), poly((x, h - 70), (x + w, h - 76), (x + w, h), (x, h - 4))], color)
    c.flat([box(0, 344, BW, BH), box(0, 0, BW, 8)], color)
    return c.px


def corridor(wall, rib, light, pipe, door):
    """El interior de un casco: igual hacia los dos lados."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    c.flat([box(0, 44, BW, 52), box(0, 64, BW, 68), box(0, 280, BW, 290)], pipe)
    for x in range(0, BW, 128):
        c.flat([poly((x, 0), (x + 16, 0), (x + 10, 60), (x + 10, 250), (x + 16, BH), (x, BH))], rib)
        c.flat([ell(x + 70, 142, 25)], rib)
        c.flat([ell(x + 70, 142, 20)], light)
        c.flat([ell(x + 65, 137, 13, 12)], mix(rgb(light), (255, 255, 255), .5))
        for k in range(8):
            a = k * pi / 4
            c.flat([ell(x + 70 + cos(a) * 22.6, 142 + sin(a) * 22.6, 1.4)], wall)
        c.flat([box(x + 38, 196, x + 104, 280)], door)
        c.flat([box(x + 50, 212, x + 92, 230), ell(x + 70, 254, 9)], rib)
        c.flat([ell(x + 70, 254, 5)], door)
    c.flat([box(0, 290, BW, BH)], rib)
    return c.px


def valves(color):
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 16), box(0, 340, BW, BH)], color)
    for x in range(60, BW, 213):
        c.flat([box(x, 0, x + 12, BH), box(x - 4, 90, x + 16, 100), box(x - 4, 250, x + 16, 260)], color)
        c.flat([cap(x + 6 + cos(a) * 24, 176 + sin(a) * 24, x + 6 + cos(a + .5) * 24, 176 + sin(a + .5) * 24, 3.6) for a in np.arange(0, 2 * pi, .5)] + [cap(x - 16, 176, x + 28, 176, 2), cap(x + 6, 152, x + 6, 200, 2)], color)
    return c.px


def shipdeck(wood, rail, tower_, gun, light):
    """La cubierta de la Capitana, con el puente atrás."""
    c = Canvas(BW, BH)
    c.flat([box(200, 120, 440, 292), box(244, 66, 396, 122), box(308, 10, 330, 70)], tower_)
    c.flat([box(212, 136, 428, 152), box(256, 80, 384, 94), box(212, 200, 428, 210)], light)
    for x in (60, 520):
        c.flat([ell(x, 268, 50, 34)], gun)
        for d in (-9, 9):
            c.flat([cap(x + d, 252, x + (-104 if x < 300 else 104), 222 + d, 7)], gun)
    c.flat([box(0, 262, BW, 266), box(0, 278, BW, 281)] + [box(x, 262, x + 4, 296) for x in range(6, BW, 32)], rail)
    c.flat([box(0, 294, BW, BH)], wood)
    return c.px


def pennants(color, tones):
    c = Canvas(BW, BH)
    wires(c, [(-40, 40), (200, 14), (420, 40), (680, 40)], color, 30)
    for k in range(17):
        x = k * 38
        y = 40 + sin(x / 214 * pi) ** 2 * 16
        c.flat([poly((x, y), (x + 26, y + 4), (x + 1, y + 20))], tones[k % len(tones)])
    c.flat([box(0, 344, BW, BH)], color)
    return c.px


def swell(px, top):
    """Solo mar y horizonte: la Capitana ya está a flote."""
    c = Canvas(BW, BH)
    for k, (y, tone) in enumerate(((top, "#5A8CA0"), (top + 26, "#47788E"), (top + 60, "#35647C"))):
        c.flat([poly((0, BH), *((x, y + sin(x / BW * (6 + k * 2) * pi + k) * (4 + k * 2)) for x in range(0, BW + 1, 6)), (BW, BH))], tone)
    return c.px


def clear_dome(seed, faint=False):
    """El cielo de la Linterna. Con humo, un techo pardo; sin humo, estrellas."""
    if faint:
        dome = sky(["#2A2430", "#302836", "#382E3C", "#423442", "#4C3A46", "#58424A"])
        rng, c = np.random.default_rng(seed), Canvas(BW, BH)
        for k, tone in enumerate(("#3A3040", "#332A3A", "#2C2434")):
            for _ in range(9):
                x, r = rng.uniform(0, BW), rng.uniform(40, 80)
                for dx in WRAP:
                    c.flat([ell(x + dx, 150 - k * 46, r, r * .32)], tone)
        dome[c.px[..., 3] > 0] = c.px[c.px[..., 3] > 0]
        return dome
    dome = sky(["#0C1030", "#121640", "#1A1E50", "#262860", "#34326C", "#443C74"])
    rng = np.random.default_rng(seed)
    for k in range(110):
        x, y = rng.integers(1, BW - 1), rng.integers(0, 236)
        dome[y, x, :3] = rgb(("#8890C8", "#D8DCF8", "#FFF4D0")[k % 3])
        if k % 11 == 0:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                dome[max(0, y + dy), x + dx, :3] = rgb("#8890C8")
    return dome


def hull_backdrops() -> dict:
    beach = sea(sky(["#8CA8B4", "#9CB6BE", "#B0C6C8", "#C4D4CE", "#D6DECE", "#E4E4CC"]), 214, ("#7E9EA8", "#6E909C", "#5E8290", "#507484"), "#D8E8E4", 401)
    disc(beach, 320, 96, 22, "#FBF6E4", "#E8EAD8")
    gala = sea(sky(["#F0A878", "#F4B884", "#F8C894", "#FBD6A6", "#FDE2BA", "#FEECCC"]), 222, ("#C88E80", "#B47E7E", "#9C6E7A"), "#F8D8B0", 403)
    after = sea(sky(["#8A98A8", "#98A6B2", "#A8B4BC", "#B8C2C4", "#C6CCCA", "#D2D4CE"]), 222, ("#7E8E9C", "#6E7E90", "#5E6E82"), "#C8D4D8", 403)
    dawn = sea(sky(["#3A4678", "#5A568A", "#8A6A92", "#C08494", "#EBA48E", "#FBCB98"]), 236, ("#8A7090", "#6E6088", "#54507C"), "#F0B898", 405)
    disc(dawn, 500, 232, 26, "#FFF2C8", "#FFD89A")
    open_ = sea(sky(["#5A7CA8", "#749AB8", "#94B4C4", "#B8CCCC", "#DCDCCC", "#F4E4C4"]), 200, ("#6A9AAE", "#5A8CA0", "#47788E", "#35647C"), "#E0F0EC", 407)
    disc(open_, 130, 90, 26, "#FFF8DC", "#F4ECCC")
    return {
        "strand/sky": beach, "strand/far": haze(strand("#5A6A74", "#7A8C92", "#C8BC9C", "#A8A088"), "#C8C8B0", 262), "strand/near": wreck("#3E3A42"),
        "stand/sky": gala, "stand/far": haze(grandstand("#6A5A72", "#54465F", "#FFE8A8", "#8A5E58", "#5E4454"), "#E8B890", 290), "stand/near": bunting("#4A2E3E", ("#B8483E", "#D89A3E", "#5A7A8A")),
        "standafter/sky": after, "standafter/far": haze(grandstand("#4E5A6A", "#3E4858", "#5E6A78", "#66666E", "#50525E", True), "#A8B0B4", 290), "standafter/near": bunting("#2E3040", ("#6A4A50", "#7A6A58", "#4A5A66")),
        "dry/sky": sky(["#4A5A66", "#526270", "#5A6C78", "#627480", "#6A7C88", "#728490"]), "dry/far": haze(drydock("#64788A", "#506272", "#8A6A50", "#FFD88A", "#4A4E58"), "#5A6C78", 292), "dry/near": tackle("#22252E"),
        "weld/sky": sky(["#1A1E2E", "#1E2436", "#222A3E", "#263046", "#2A364E", "#2E3C56"]), "weld/far": haze(shops("#2A3040", "#46566E", "#8AE4FF", "#1E2230", "#161A28"), "#2E3C56", 288), "weld/near": sheets("#0E111C"),
        "hull/sky": sky(["#3A4A54", "#40525C", "#465A64", "#4C626C", "#526A74", "#58727C"]), "hull/far": haze(corridor("#566A74", "#3E4E58", "#A8D0D4", "#8A6A4A", "#4A5C66"), "#4C626C", 292), "hull/near": valves("#1C242C"),
        "flag/sky": dawn, "flag/far": haze(shipdeck("#7A5648", "#5A4456", "#6A5E7A", "#4E4662", "#FFE0A0"), "#B0787C", 296), "flag/near": pennants("#2E2438", ("#B8483E", "#D8A04A", "#E8DCC4", "#4A7A8A")),
        "afloat/sky": open_, "afloat/far": swell(None, 216), "afloat/near": pennants("#2A2E42", ("#B8483E", "#D8A04A", "#E8DCC4", "#4A7A8A")),
        "smoky/sky": clear_dome(9, True), "starry/sky": clear_dome(11),
    }


if __name__ == "__main__":
    from PIL import Image
    out = hull_backdrops()
    names = [k.split("/")[0] for k in out if k.endswith("/sky")]
    sheet = Image.new("RGB", (3 * 646, 4 * 366))
    for i, name in enumerate(names):
        im = Image.fromarray(out[f"{name}/sky"].astype("uint8")).convert("RGBA")
        for layer in ("far", "near"):
            if f"{name}/{layer}" not in out:
                continue
            top = Image.fromarray(out[f"{name}/{layer}"].astype("uint8"), "RGBA")
            im.paste(top, (0, 0), top)
        sheet.paste(im.convert("RGB"), (i % 3 * 646, i // 3 * 366))
    sheet.resize((1292, 976)).save("/tmp/hull.png")
