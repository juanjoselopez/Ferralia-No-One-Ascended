"""Fondos del capítulo 8: el Tendido, Mediodía de día y de noche, la Subestación, las Bobinas, la Jaula y la Corona."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from verdinland import WRAP, box
from world import BH, BW, disc, haze, sky


def clouds(px, tones, seed, low=0, high=190):
    """Tormenta quieta: panzas de nube apiladas, más oscuras cuanto más cerca."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for k, tone in enumerate(tones):
        y = low + (high - low) * k / len(tones)
        for _ in range(13):
            x, r = rng.uniform(0, BW), rng.uniform(34, 70)
            for dx in WRAP:
                c.flat([ell(x + dx, y - 12, r, r * .42), ell(x + r * .5 + dx, y - 20, r * .6, r * .4)], tone)
        c.flat([box(0, 0, BW, max(1, y - 22))], tone) if k == len(tones) - 1 and low < 0 else None
    mask = c.px[..., 3] > 0
    px[mask] = c.px[mask]
    return px


def bolt(c, x, y, end, seed, color, w=1.6):
    rng = np.random.default_rng(seed)
    px, py = x, y
    while py < end:
        nx, ny = px + rng.uniform(-22, 22), py + rng.uniform(14, 30)
        c.flat([cap(px, py, nx, ny, w)], color)
        if rng.random() < .3:
            c.flat([cap(nx, ny, nx + rng.uniform(-30, 30), ny + 24, w * .5)], color)
        px, py = nx, ny


def tower(c, x, base, h, color, w=16):
    c.flat([cap(x - w, base, x - 3, base - h * .74, 1.6), cap(x + w, base, x + 3, base - h * .74, 1.6), cap(x - 3, base - h * .74, x, base - h, 1.3), cap(x + 3, base - h * .74, x, base - h, 1.3)], color)
    n = 6
    for k in range(n):
        y1, y2 = base - h * .74 * k / n, base - h * .74 * (k + 1) / n
        w1, w2 = w - (w - 3) * k / n, w - (w - 3) * (k + 1) / n
        c.flat([cap(x - w1, y1, x + w2, y2, .6), cap(x + w1, y1, x - w2, y2, .6)], color)
    for y, s in ((base - h * .72, 1.7), (base - h * .86, 1.2)):
        c.flat([cap(x - w * s, y, x + w * s, y, 1.2)], color)


def wires(c, points, color, sag=16):
    for (x1, y1), (x2, y2) in zip(points, points[1:]):
        prev = (x1, y1)
        for k in range(1, 9):
            t = k / 8
            now = (x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sin(t * pi) * sag)
            c.flat([cap(*prev, *now, .6)], color)
            prev = now


def lines(color, wire, plant, light):
    """El Tendido: torres hasta el horizonte y, al fondo, la Central con su jaula encendida."""
    c = Canvas(BW, BH)
    c.flat([poly((400, 262), (420, 120), (450, 96), (520, 96), (550, 120), (572, 262))], plant)
    for k in range(6):
        c.flat([cap(424 + k * 25, 262, 440 + k * 18, 60, 2)], plant)
    c.flat([cap(436 + cos(pi + a) * 0 + k * 16, 60 - sin((k + .5) / 6 * pi) * 26, 452 + k * 16, 60 - sin((k + 1.5) / 6 * pi) * 26 if k < 5 else 60, 2) for k, a in enumerate(range(6))], plant)
    c.flat([ell(484, 78, 24, 18)], light)
    c.flat([ell(484, 78, 14, 10)], "#FFFFFF")
    for k in range(5):
        c.flat([box(438 + k * 20, 140, 446 + k * 20, 146), box(438 + k * 20, 170, 446 + k * 20, 176), box(438 + k * 20, 200, 446 + k * 20, 206)], light)
    tops = [(x, 150 + (k % 3) * 16) for k, x in enumerate(range(20, BW + 60, 124))]
    for x, y in tops:
        tower(c, x, 290, 290 - y, color, 17)
    wires(c, [(-104, 190)] + [(x, y + 34) for x, y in tops], wire)
    wires(c, [(-104, 172)] + [(x, y + 18) for x, y in tops], wire, 12)
    ground = [(x, 276 + round(sin(x / BW * 4 * pi) * 9)) for x in range(0, BW + 1, 8)]
    c.flat([poly((0, BH), *ground, (BW, BH))], color)
    return c.px


def mast(color):
    """Una torre muy cerca y sus cables."""
    c = Canvas(BW, BH)
    for x in (90, 410):
        tower(c, x, BH + 30, 330, color, 44)
    wires(c, [(-230, 120), (90, 96), (410, 96), (730, 120)], color, 46)
    wires(c, [(-230, 150), (90, 128), (410, 128), (730, 150)], color, 56)
    return c.px


def company(wall, roof, light, lamp, dark):
    """Mediodía: techos blancos, antenas y postes de luz como si fueran árboles."""
    c = Canvas(BW, BH)
    for row, (base, step_, s) in enumerate(((210, 72, .8), (258, 96, 1.1))):
        for k, x in enumerate(range(0, BW, step_)):
            w, h = step_ * .82, (44 + (k * 17) % 22) * s
            c.flat([box(x + 4, base - h, x + 4 + w, base)], wall if row else roof)
            c.flat([poly((x, base - h), (x + 12, base - h - 13 * s), (x + w - 4, base - h - 13 * s), (x + w + 8, base - h))], roof if row else dark)
            c.flat([box(x + 14, base - h * .72, x + 14 + 11 * s, base - h * .44), box(x + w - 20, base - h * .72, x + w - 20 + 11 * s, base - h * .44)], light)
        c.flat([box(0, base, BW, BH)], wall if row else roof)
    for x in range(30, BW, 107):
        c.flat([cap(x, 262, x, 118, 1.6), cap(x - 13, 122, x + 13, 122, 1.4)], dark)
        c.flat([ell(x - 13, 116, 8), ell(x + 13, 116, 8)], lamp)
    return c.px


def awn(color):
    c = Canvas(BW, BH)
    c.flat([box(0, 334, BW, BH)], color)
    for x in range(0, BW, 213):
        c.flat([cap(x + 30, BH, x + 30, 236, 2.6), box(x + 8, 224, x + 52, 238)], color)
        wires(c, [(x + 30, 224), (x + 243, 224)], color, 22)
        c.flat([poly((x + 96 + k * 20, 243), (x + 110 + k * 20, 243), (x + 111 + k * 20, 262), (x + 95 + k * 20, 262)) for k in range(4)], color)
    return c.px


def racks(shell, shade, screen, lamp):
    """Subestación: pasillos de tableros Hacedores, casi todos apagados."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], shell)
    for x in range(0, BW, 128):
        c.flat([box(x + 6, 40, x + 118, 286)], shade)
        c.flat([box(x + 14, 52, x + 110, 122), box(x + 14, 134, x + 110, 204), box(x + 14, 216, x + 110, 274)], screen)
        for r in range(3):
            for k in range(24):
                if (k * 7 + r * 5 + x // 16) % 11 == 0:
                    c.flat([ell(x + 21 + (k % 8) * 11.6, 62 + r * 82 + k // 8 * 20, 2.6)], lamp)
                else:
                    c.flat([ell(x + 21 + (k % 8) * 11.6, 62 + r * 82 + k // 8 * 20, 1.8)], shade)
    c.flat([box(0, 292, BW, 300), box(0, 22, BW, 30)], shade)
    return c.px


def conduits(color):
    c = Canvas(BW, BH)
    for x in (60, 270, 480):
        c.flat([box(x, 0, x + 9, BH), box(x + 14, 0, x + 19, BH), box(x + 24, 0, x + 27, BH)], color)
        c.flat([box(x - 6, y, x + 33, y + 8) for y in (70, 190, 310)], color)
    c.flat([box(0, 340, BW, BH), box(0, 0, BW, 10)], color)
    return c.px


def coils(ring, dark, glow, copper):
    """Anillos de cobre del tamaño de una plaza, uno dentro de otro."""
    c = Canvas(BW, BH)
    for x in (110, 430):
        for r, tone in ((104, dark), (94, ring), (74, dark), (64, copper), (44, dark), (34, glow)):
            for dx in WRAP:
                c.flat([ell(x + dx, 170, r, r)], tone)
        for k in range(16):
            a = k * pi / 8
            for dx in WRAP:
                c.flat([cap(x + dx + cos(a) * 78, 170 + sin(a) * 78, x + dx + cos(a) * 92, 170 + sin(a) * 92, 3)], copper)
        for dx in WRAP:
            c.flat([ell(x + dx, 170, 20)], "#FFF0FF")
    for x in (270, 590):
        c.flat([box(x - 17, 90, x + 17, 300)], dark)
        for k in range(12):
            c.flat([cap(x - 21, 108 + k * 14, x + 21, 111 + k * 14, 4.6)], copper)
        c.flat([ell(x, 84, 32, 13)], ring)
    c.flat([box(0, 290, BW, BH)], dark)
    return c.px


def rails(color):
    c = Canvas(BW, BH)
    for x in range(0, BW, 160):
        c.flat([cap(x + 80 + cos(a) * 74, 372 + sin(a) * 82, x + 80 + cos(a + .25) * 74, 372 + sin(a + .25) * 82, 5) for a in np.arange(pi, 2 * pi, .25)], color)
    c.flat([box(0, 0, BW, 14)] + [box(x, 0, x + 12, 44) for x in range(40, BW, 128)], color)
    return c.px


def cage(bar, far, seed):
    """La Jaula por dentro: barrotes que se juntan arriba, y nada del otro lado."""
    c = Canvas(BW, BH)
    for x in range(-40, BW + 40, 32):
        c.flat([cap(x, BH, 320 + (x - 320) * .5, -20, 1.8)], far)
    for x in range(0, BW, 107):
        c.flat([cap(x, BH, x, 60, 4.6)] + [cap(x + 53 + cos(a) * 53, 62 + sin(a) * 50, x + 53 + cos(a + .3) * 53, 62 + sin(a + .3) * 50, 4) for a in np.arange(pi, 2 * pi - .1, .3)], bar)
    for y in (140, 262):
        c.flat([box(0, y, BW, y + 9)], bar)
    rng = np.random.default_rng(seed)
    for _ in range(12):   # Plumas del tamaño de una persona, enganchadas.
        x, y = rng.uniform(0, BW), rng.uniform(80, 250)
        c.flat([cap(x, y, x + 16, y + 34, 4, 1)], far)
    return c.px


def chain(color):
    c = Canvas(BW, BH)
    for x, h in ((70, 200), (250, 128), (440, 236), (580, 96)):
        for k in range(int(h // 13)):
            c.flat([ell(x + (k % 2) * 2, k * 13, 5 if k % 2 else 2.6, 8)], color)
        c.flat([cap(x - 10, h, x + 10, h, 4), cap(x + 10, h, x + 4, h + 18, 3)], color)
    c.flat([box(0, 344, BW, BH)], color)
    return c.px


def palace(wall, panel, gold, light, drape):
    """La Corona: ventanales con más luces detrás, columnas y cortinas que nunca se corrieron."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 160):
        c.flat([box(x + 34, 104, x + 126, 268), ell(x + 80, 104, 46, 46)], gold)
        c.flat([box(x + 40, 106, x + 120, 262), ell(x + 80, 106, 40, 40)], light)
        for k in range(3):
            c.flat([box(x + 58 + k * 21, 66, x + 60 + k * 21, 262)], gold)
        c.flat([box(x + 40, 150, x + 120, 153), box(x + 40, 206, x + 120, 209)], gold)
        c.flat([poly((x + 30, 60), (x + 52, 74), (x + 46, 180), (x + 34, 268), (x + 24, 268)), poly((x + 130, 60), (x + 108, 74), (x + 114, 180), (x + 126, 268), (x + 136, 268))], drape)
        c.flat([box(x - 11, 28, x + 11, 292), box(x + 149, 28, x + 160, 292)], panel)
        c.flat([box(x - 15, 28, x + 15, 40), box(x - 15, 280, x + 15, 292), box(x + 145, 28, x + 160, 40), box(x + 145, 280, x + 160, 292)], gold)
    c.flat([box(0, 18, BW, 28), box(0, 292, BW, 300)], gold)
    c.flat([box(0, 300, BW, BH)], panel)
    return c.px


def balustrade(color):
    c = Canvas(BW, BH)
    c.flat([box(0, 306, BW, 314), box(0, 348, BW, BH)], color)
    for x in range(8, BW, 32):
        c.flat([ell(x + 8, 334, 6, 11), box(x + 5, 312, x + 11, 350)], color)
    for x in (100, 420):
        c.flat([box(x, 0, x + 30, BH), box(x - 6, 0, x + 36, 16), box(x - 6, 330, x + 36, BH)], color)
    return c.px


def stars(px, seed):
    """Estrellas de verdad no: ventanas lejanas, faroles. Las estrellas llegan más adelante."""
    rng = np.random.default_rng(seed)
    for _ in range(26):
        x, y = int(rng.integers(0, BW)), int(rng.integers(150, 210))
        px[y, x] = (240, 190, 110, 255)
    return px


def voltage_backdrops() -> dict:
    storm = clouds(sky(["#232A48", "#2E3A60", "#3E4E78", "#566890", "#7486A4", "#8E9CB0"]), ("#4A5880", "#3A4670", "#2A345C", "#1E2648"), 301)
    c = Canvas(BW, BH)
    bolt(c, 250, 90, 236, 303, "#C8E8FF", 1.4)
    storm[c.px[..., 3] > 0] = c.px[c.px[..., 3] > 0]
    noon = sky(["#8AD0E8", "#A8DEEA", "#C8EAE6", "#E4F2DC", "#F6F0D0", "#FFF6DC"])
    disc(noon, 330, 70, 30, "#FFFFFF", "#FFFBE4")
    night = stars(sky(["#141A38", "#1A2246", "#222C54", "#2C3862", "#384670", "#46547C"]), 305)
    pitch = clouds(sky(["#0E1022", "#12152C", "#171B36", "#1C2140", "#22284A", "#282F54"]), ("#1E2446", "#181D3A", "#12162E"), 307)
    return {
        "line/sky": storm,
        "line/far": haze(lines("#33406A", "#5A6A94", "#28325A", "#F0E0A0"), "#5A6A94", 262),
        "line/near": mast("#161C38"),
        "noon/sky": noon,
        "noon/far": haze(company("#F0E4CC", "#D8B08A", "#8AA8B4", "#FFFFFF", "#A89078"), "#F8EED8", 232),
        "noon/near": awn("#8A7A78"),
        "noonnight/sky": night,
        "noonnight/far": haze(company("#38426A", "#2C355A", "#1E2546", "#242C50", "#1C2342"), "#2C355A", 232),
        "noonnight/near": awn("#10142C"),
        "grid/sky": sky(["#3A4A5A", "#40505F", "#465866", "#4C5E6C", "#526472", "#586A78"]),
        "grid/far": haze(racks("#5E7280", "#48596A", "#22303E", "#F0D070"), "#4C5E6C", 280),
        "grid/near": conduits("#1A2430"),
        "coil/sky": sky(["#2A1E44", "#342452", "#402C62", "#4C3470", "#5A3E7C", "#684888"]),
        "coil/far": haze(coils("#7A5A96", "#3A2858", "#C88AE8", "#A8603E"), "#5A3E7C", 280),
        "coil/near": rails("#160E28"),
        "cage/sky": pitch,
        "cage/far": haze(cage("#2C3052", "#20253F", 309), "#1C2140", 280),
        "cage/near": chain("#0A0C1A"),
        "crown/sky": sky(["#7A3A4A", "#8A4650", "#9A5456", "#AA645E", "#BA7666", "#CA8A70"]),
        "crown/far": haze(palace("#9A4A56", "#F0DCC0", "#D8A848", "#FFF2C8", "#6A2A4E"), "#C88A78", 290),
        "crown/near": balustrade("#3A1A30"),
    }


if __name__ == "__main__":
    from PIL import Image
    out = voltage_backdrops()
    names = [k.split("/")[0] for k in out if k.endswith("/sky")]
    sheet = Image.new("RGB", (3 * 646, 3 * 366))
    for i, name in enumerate(names):
        im = Image.fromarray(out[f"{name}/sky"].astype("uint8")).convert("RGBA")
        for layer in ("far", "near"):
            top = Image.fromarray(out[f"{name}/{layer}"].astype("uint8"), "RGBA")
            im.paste(top, (0, 0), top)
        sheet.paste(im.convert("RGB"), (i % 3 * 646, i // 3 * 366))
    sheet.resize((1292, 732)).save("/tmp/volt.png")
