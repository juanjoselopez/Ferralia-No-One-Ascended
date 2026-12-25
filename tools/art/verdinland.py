"""Fondos del capítulo 7: La Linde, Promedio, los Invernaderos, la Sala de mezclas, el Programa Calma y la Torre."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, poly
from world import BH, BW, disc, haze, sky

WRAP = (-BW, 0, BW)


def box(x0, y0, x1, y1):
    return poly((x0, y0), (x1, y0), (x1, y1), (x0, y1))


def meadow(back, front, stem, petals, eye, seed):
    """Lomas celestes con flores del tamaño de una casa, todas mirando para el mismo lado."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for color, base, wave in ((back, 236, 16), (front, 278, 12)):
        ground = [(x, base + round(sin(x / BW * 2 * pi * 2 + base) * wave)) for x in range(0, BW + 1, 8)]
        if color == front:
            for k in range(7):
                x, h, r = k * 92 + rng.uniform(0, 26), rng.uniform(70, 130), rng.uniform(17, 27)
                top, petal = 290 - h, petals[k % len(petals)]
                for dx in WRAP:
                    c.flat([cap(x + dx, 300, x + 8 + dx, top, 2.6)], stem)
                    c.flat([ell(x + 8 + dx + cos(a) * r, top + sin(a) * r * .84, r * .5) for a in (j * 2 * pi / 8 for j in range(8))], petal)
                    c.flat([ell(x + 8 + dx, top, r * .8, r * .7)], "#F4E4D0")
                    c.flat([ell(x + 13 + dx, top, r * .32)], eye)
        c.flat([poly((0, BH), *ground, (BW, BH))], color)
    return c.px


def works(color, light):
    """Verdín a lo lejos: naves de vidrio, tanques y una torre finita que nadie explica."""
    c = Canvas(BW, BH)
    c.flat([box(0, 236, BW, BH)], color)
    for x in range(10, 330, 78):
        c.flat([poly((x, 238), (x, 206), (x + 18, 186), (x + 48, 186), (x + 66, 206), (x + 66, 238))], color)
        c.flat([box(x + 8 + k * 14, 206, x + 16 + k * 14, 226) for k in range(4)], light)
    for x in (366, 410, 454):
        c.flat([box(x, 196, x + 34, 240), ell(x + 17, 196, 17, 9)], color)
    c.flat([box(528, 40, 552, 240), box(520, 60, 560, 66), box(520, 112, 560, 118), box(520, 164, 560, 170), poly((528, 40), (540, 14), (552, 40))], color)
    c.flat([box(535, 72, 545, 108), box(535, 124, 545, 160)], light)
    return c.px


def fence(color, seed):
    """Alambrado y pastos altos, cerca de la cámara."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for x in range(10, BW, 106):
        c.flat([cap(x, BH, x + 3, 268, 2.6)], color)
    c.flat([cap(x, 280 + (k % 2) * 5, x + 53, 285 - (k % 2) * 5, .8) for k, x in enumerate(range(0, BW, 53))] + [cap(x, 304 + (k % 2) * 4, x + 53, 308 - (k % 2) * 4, .8) for k, x in enumerate(range(0, BW, 53))], color)
    for _ in range(150):
        x, h = rng.uniform(0, BW), rng.uniform(10, 38)
        for dx in WRAP:
            c.flat([poly((x - 2 + dx, BH), (x + rng.uniform(-6, 6) + dx, BH - h), (x + 2 + dx, BH))], color)
    return c.px


def average_town(wall, roof, light, dark):
    """Promedio: la misma casa, a la misma distancia, todas las veces que hizo falta."""
    c = Canvas(BW, BH)
    for color, base, step, size in ((roof, 196, 64, .72), (wall, 252, 80, 1)):
        for x in range(0, BW, step):
            w, h = 52 * size, 38 * size
            c.flat([box(x + 6, base - h, x + 6 + w, base), poly((x + 2, base - h), (x + 6 + w / 2, base - h - 20 * size), (x + 10 + w, base - h))], color)
            c.flat([box(x + 6 + w * .2, base - h * .7, x + 6 + w * .42, base - h * .34), box(x + 6 + w * .6, base - h * .7, x + 6 + w * .82, base - h * .34)], light)
        c.flat([box(0, base, BW, BH)], color)
    for x in range(20, BW, 160):   # Ropa tendida entre las casas.
        c.flat([cap(x, 206, x + 56, 212, .6), cap(x + 56, 212, x + 112, 206, .6)], dark)
        c.flat([poly((x + 14 + k * 24, 210), (x + 28 + k * 24, 210), (x + 30 + k * 24, 232), (x + 12 + k * 24, 232)) for k in range(4)], light)
    return c.px


def poles(color):
    c = Canvas(BW, BH)
    for x in range(40, BW, 213):
        c.flat([cap(x, BH, x, 150, 3), box(x - 12, 128, x + 12, 152), cap(x - 26, 176, x + 26, 176, 1.6)], color)
        c.flat([cap(x + 26, 176, x + 120, 190, .8), cap(x + 120, 190, x + 187, 176, .8)], color)
    c.flat([box(0, 330, BW, BH)], color)
    return c.px


def hothouse(rib, pane, plant, bloom, seed):
    """Naves de vidrio por dentro: arcos, vidrio empañado y plantas que ya no caben."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for x in range(0, BW, 160):
        c.flat([ell(x + 80, 150, 78, 128), box(x + 2, 150, x + 158, 300)], pane)
    for x in range(0, BW, 160):
        c.flat([cap(x + 80 + cos(a) * 78, 150 + sin(a) * 128, x + 80 + cos(a + .2) * 78, 150 + sin(a + .2) * 128, 2.4) for a in np.arange(pi, 2 * pi, .2)] + [cap(x + 2, 150, x + 2, 300, 3), cap(x + 158, 150, x + 158, 300, 3), cap(x + 80, 22, x + 80, 300, 1.6), cap(x + 2, 150, x + 158, 150, 1.8), cap(x + 2, 224, x + 158, 224, 1.6)], rib)
    for _ in range(38):
        x, h = rng.uniform(0, BW), rng.uniform(40, 150)
        lean = rng.uniform(-26, 26)
        for dx in WRAP:
            c.flat([cap(x + dx, 300, x + lean * .4 + dx, 300 - h * .6, 2.4, 1.8), cap(x + lean * .4 + dx, 300 - h * .6, x + lean + dx, 300 - h, 1.8, 1)], plant)
            c.flat([ell(x + lean + dx, 300 - h, 13, 8), ell(x + lean * .6 + 9 + dx, 300 - h * .7, 10, 6), ell(x + lean * .2 - 9 + dx, 300 - h * .45, 11, 6)], plant)
        if _ % 4 == 0:
            for dx in WRAP:
                c.flat([ell(x + lean + dx, 298 - h, 5)], bloom)
    c.flat([box(0, 296, BW, BH)], plant)
    return c.px


def fronds(color, seed):
    """Hojas enormes que cuelgan delante de la cámara."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for k in range(9):
        x, way, h = k * 71 + rng.uniform(-14, 14), rng.choice([-1, 1]), rng.uniform(50, 110)
        for dx in WRAP:
            c.flat([cap(x + dx, -4, x + way * 34 + dx, h * .6, 2.4), cap(x + way * 34 + dx, h * .6, x + way * 50 + dx, h, 1.8, .8)], color)
            for j in range(5):
                t = .25 + j * .17
                px, py = x + way * 46 * t, h * t
                c.flat([poly((px + dx, py), (px + 22 + dx, py + 16), (px + 4 + dx, py + 7)), poly((px + dx, py), (px - 20 + dx, py + 18), (px - 3 + dx, py + 8))], color)
        x2, h2 = k * 71 + 30, rng.uniform(18, 46)
        for dx in WRAP:
            c.flat([poly((x2 - 26 + dx, BH), (x2 - 6 + dx, BH - h2), (x2 + 2 + dx, BH - h2 * .4), (x2 + 18 + dx, BH - h2 * .9), (x2 + 30 + dx, BH))], color)
    return c.px


def mixing(tank, dark, liquids, glass):
    """Alambiques y tanques con los tres líquidos, unidos por tubos de vidrio."""
    c = Canvas(BW, BH)
    c.flat([box(0, 292, BW, BH)], dark)
    for y, color in ((44, liquids[0]), (58, liquids[1]), (72, liquids[2])):
        c.flat([box(0, y - 5, BW, y + 5)], glass)
        c.flat([box(0, y - 2, BW, y + 3)], color)
    for k, x in enumerate(range(20, BW, 128)):
        color = liquids[k % 3]
        if k % 2:   # Matraz.
            c.flat([poly((x + 34, 74), (x + 50, 74), (x + 50, 150), (x + 84, 230), (x + 84, 292), (x, 292), (x, 230), (x + 34, 150))], glass)
            c.flat([poly((x + 20, 210), (x + 64, 210), (x + 78, 240), (x + 78, 286), (x + 6, 286), (x + 6, 240))], color)
            c.flat([ell(x + 26, 236, 5), ell(x + 52, 256, 7), ell(x + 34, 270, 4)], glass)
        else:
            c.flat([box(x, 150, x + 84, 292), ell(x + 42, 150, 42, 18)], tank)
            c.flat([box(x + 34, 178, x + 50, 276)], dark)
            c.flat([box(x + 37, 216, x + 47, 273)], color)
            c.flat([cap(x + 42, 134, x + 42, 74, 4)], tank)
            c.flat([box(x, 200, x + 28, 203), box(x + 56, 200, x + 84, 203), box(x, 250, x + 28, 253), box(x + 56, 250, x + 84, 253)], dark)
    return c.px


def pipework(color):
    c = Canvas(BW, BH)
    c.flat([box(0, 18, BW, 30), box(0, 340, BW, BH)], color)
    for x in range(60, BW, 213):
        c.flat([box(x, 0, x + 16, BH), box(x - 5, 96, x + 21, 106), box(x - 5, 240, x + 21, 250), cap(x + 8, 170, x + 66, 170, 6), cap(x + 66, 170, x + 66, 24, 6), ell(x + 8, 170, 17)], color)
        c.flat([ell(x + 8, 170, 9)], "#1C262C")
        c.flat([cap(x - 1, 170, x + 17, 170, 1.4), cap(x + 8, 161, x + 8, 179, 1.4)], color)
    return c.px


def terminal(wall, shade, seat, light, sign):
    """Sala de embarque: ventanales sin nada afuera y sillas hasta donde alcanza la vista."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 160):
        c.flat([poly((x + 18, 196), (x + 18, 70), (x + 40, 44), (x + 120, 44), (x + 142, 70), (x + 142, 196))], shade)
        c.flat([poly((x + 24, 192), (x + 24, 74), (x + 44, 50), (x + 116, 50), (x + 136, 74), (x + 136, 192))], light)
        c.flat([box(x + 78, 50, x + 82, 192), box(x + 24, 118, x + 136, 121)], shade)
        c.flat([box(x + 50, 14, x + 110, 32)], sign)
        c.flat([poly((x + 92, 18), (x + 104, 23), (x + 92, 28)), box(x + 58, 21, x + 92, 25)], light)
    for row, (y, size) in enumerate(((214, 8), (232, 11), (256, 15), (290, 21))):   # Las filas se agrandan hacia aquí.
        for x in range(-(row * 7), BW + 40, size + size // 3):
            c.flat([box(x, y - size, x + size, y), box(x - 1, y, x + size + 1, y + size // 4)], seat if row % 2 else shade)
    c.flat([box(0, 312, BW, BH)], shade)
    return c.px


def rails(color):
    """Cintas para ordenar una fila."""
    c = Canvas(BW, BH)
    for x in range(20, BW, 128):
        c.flat([cap(x, BH, x, 292, 2.6), ell(x, 288, 5), ell(x, BH, 13, 4)], color)
        c.flat([cap(x + k * 16, 296 + sin(k * pi / 8) * 14, x + k * 16 + 16, 296 + sin((k + 1) * pi / 8) * 14, 2) for k in range(8)], color)
    return c.px


def distillery(glass, liquid, frame, rock, seed):
    """La Torre vista desde adentro del pozo: columnas de vidrio que suben por la roca."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    for _ in range(34):
        x, y, w = rng.uniform(0, BW), rng.uniform(0, BH), rng.uniform(20, 60)
        for dx in WRAP:
            c.flat([poly((x + dx, y), (x + w + dx, y + 8), (x + w - 8 + dx, y + 26), (x + 6 + dx, y + 20))], rock)
    for k, x in enumerate((60, 240, 330, 510)):
        w = (46, 24, 24, 58)[k]
        c.flat([box(x - 4, 0, x + w + 4, BH)], frame)
        c.flat([box(x, 0, x + w, BH)], glass)
        c.flat([box(x + 4, 0, x + w - 4, BH)], liquid)
        for _ in range(10):
            c.flat([ell(x + rng.uniform(8, w - 8), rng.uniform(0, BH), rng.uniform(1.6, 4))], glass)
        c.flat([box(x - 8, y, x + w + 8, y + 7) for y in range(30 + k * 17, BH, 90)], frame)
    c.flat([cap(106, 150, 240, 176, 4), cap(354, 90, 510, 120, 4), cap(354, 260, 510, 236, 4)], frame)
    return c.px


def ladders(color):
    c = Canvas(BW, BH)
    for x in (30, 350):
        c.flat([cap(x, 0, x, BH, 2.4), cap(x + 24, 0, x + 24, BH, 2.4)] + [cap(x, y, x + 24, y, 1.4) for y in range(6, BH, 15)], color)
    for y in (100, 280):
        c.flat([box(170, y, 300, y + 7), box(490, y - 60, 620, y - 53)] + [cap(x, y, x, y - 24, 1) for x in range(172, 300, 18)] + [cap(x, y - 60, x, y - 84, 1) for x in range(492, 620, 18)] + [cap(170, y - 24, 300, y - 24, 1), cap(490, y - 84, 620, y - 84, 1)], color)
    return c.px


def verdin_backdrops() -> dict:
    dusk = sky(["#7A9A8E", "#94B09A", "#B4C4A4", "#D6CCA8", "#EBC4AA", "#EDB4AC"])
    disc(dusk, 150, 112, 24, "#F6F0C8", "#D8DCB0")
    hills = works("#7E9C94", "#D8DCA8")
    field = meadow("#6AAEB4", "#4E96A4", "#7E5A7E", ("#D87A9E", "#E09AB4", "#C86A94"), "#3E6A80", 201)
    hills[field[..., 3] > 0] = field[field[..., 3] > 0]
    glow = ("#8AD05A", "#5AB0E0", "#E8E2D2")
    return {
        "marsh/sky": dusk,
        "marsh/far": haze(hills, "#8CC4C0", 250),
        "marsh/near": fence("#2C4A5C", 203),
        "mean/sky": sky(["#7E8A80", "#8A968A", "#98A294", "#A6AE9E", "#B2B8A6", "#BCC0AC"]),
        "mean/far": haze(average_town("#66746A", "#7C897C", "#C4C8A4", "#525F56"), "#8A9686", 230),
        "mean/near": poles("#39443E"),
        "hothouse/sky": sky(["#6A5A72", "#8A6A7E", "#AC7E8A", "#CC9698", "#E4B0A8", "#F0C8B8"]),
        "hothouse/far": haze(hothouse("#8AA08E", "#C89AA0", "#4E6E52", "#E886AA", 205), "#5A7A5C", 240),
        "hothouse/near": fronds("#1E3428", 207),
        "lab/sky": sky(["#26363E", "#2C3E46", "#32464E", "#384E56", "#3E565E", "#445E66"]),
        "lab/far": haze(mixing("#4E666E", "#2A3A42", glow, "#7E9CA0"), "#3E565E", 270),
        "lab/near": pipework("#172026"),
        "calm/sky": sky(["#DCE6E2", "#E0E9E5", "#E4ECE8", "#E8EFEB", "#ECF2EE", "#F0F5F1"]),
        "calm/far": terminal("#DDE6E2", "#BCCAC6", "#9CCEC8", "#F2F8F4", "#8AB8B4"),
        "calm/near": rails("#7E9894"),
        "still/sky": sky(["#1A2236", "#202A42", "#26324E", "#2E3A58", "#364462", "#3E4E6C"]),
        "still/far": haze(distillery("#8AA8B4", "#D88AAE", "#4A5A72", "#2A3650", 209), "#4A5478", 280),
        "still/near": ladders("#121A2A"),
    }
