"""Fondos del capítulo 3: el Cauce seco, Puerto Salvia a oscuras, la represa por dentro y el lago."""
from math import cos, pi, sin

import numpy as np

from pixel import Canvas, cap, ell, mix, poly, rgb
from world import BH, BW, disc, haze, sky, skyline


def dam(px, x, w, top, color, light=None):
    """El muro de la represa, siempre al fondo: se ve desde todas partes."""
    c = Canvas(BW, BH)
    c.px = px
    c.flat([poly((x, 300), (x + 18, top), (x + w - 18, top), (x + w, 300))], color)
    tone = c.crease([cap(x + 30 + k * 34, top + 4, x + 22 + k * 36, 298, 1.2) for k in range((w - 40) // 34)], color)
    c.flat([poly((x + 14 + k * 26, top), (x + 14 + k * 26, top - 7), (x + 24 + k * 26, top - 7), (x + 24 + k * 26, top)) for k in range((w - 24) // 26)], color)
    if light:
        for k in range(5):
            c.dot(x + 40 + k * (w - 80) // 4, top + 14, light, 3, 3)
    return c.px if tone is not None else px


def breach(px, x, w, top, color, light=None):
    """Lo que quedó de la represa: dos estribos, una brecha en V y el agua que pasa."""
    c = Canvas(BW, BH)
    c.px = px
    left, right = x + w * .36, x + w * .7
    c.flat([poly((left - 22, top + 74), (right + 20, top + 74), (right - 4, 300), (left + 8, 300))], "#9AD0DC")
    c.flat([cap(left + k * (right - left) / 7, top + 78, left + 6 + k * (right - left - 10) / 7, 298, 1.3) for k in range(8)], "#D8F4F8")
    c.flat([poly((x, 300), (x + 18, top), (left - 44, top), (left - 30, top + 20), (left - 34, top + 38), (left - 12, top + 62), (left - 16, top + 86), (left + 6, top + 120), (left + 14, 300)),
            poly((right - 10, 300), (right - 2, top + 112), (right + 16, top + 84), (right + 12, top + 58), (right + 30, top + 34), (right + 26, top + 14), (right + 40, top), (x + w - 18, top), (x + w, 300))], color)
    c.crease([cap(x + 30 + k * 34, top + 4, x + 22 + k * 36, 298, 1.2) for k in (0, 1, (w - 40) // 34 - 1)], color)
    c.flat([poly((x + 14 + k * 26, top), (x + 14 + k * 26, top - 7), (x + 24 + k * 26, top - 7), (x + 24 + k * 26, top)) for k in range((w - 24) // 26) if x + 24 + k * 26 < left - 48 or x + 14 + k * 26 > right + 44], color)
    if light:
        for dx in (40, w - 40):
            c.dot(x + dx, top + 14, light, 3, 3)
    return c.px


def shafts(px, color, seeds):
    """Haces de luz que bajan por el agua."""
    c = Canvas(BW, BH)
    for x, w in seeds:
        c.flat([poly((x + dx, 0), (x + w + dx, 0), (x + w * 2.2 + 90 + dx, BH), (x + 60 + dx, BH)) for dx in (-BW, 0, BW)], color)
    hit = (c.px[..., 3] > 0) & ((np.indices((BH, BW)).sum(0) % 2) == 0)
    px[hit, :3] = c.px[hit, :3]
    return px


def beached(px, color, y):
    c = Canvas(BW, BH)
    c.px = px
    for x, w, tilt in ((70, 120, -8), (330, 90, 10), (500, 110, -4)):
        c.flat([poly((x, y - 26 + tilt), (x + w, y - 26 - tilt), (x + w - 22, y + 14), (x + 18, y + 14)), cap(x + w * .5, y - 24, x + w * .5 + tilt * 2, y - 74, 2)], color)
    return c.px


def terraces(seed, color, base, candle, lit=.16):
    """Ciudad escalonada: techos sobre techos, casi todas las ventanas apagadas."""
    rng, c, spots = np.random.default_rng(seed), Canvas(BW, BH), []
    for row in (3, 2, 1, 0):
        y = base - row * 34
        tone = mix(rgb(color), (70, 104, 150), row * .13)
        x = -20
        while x < BW + 20:
            w, h = rng.uniform(26, 48), rng.uniform(28, 46)
            c.flat([poly((x, BH), (x, y - h), (x + w * .5, y - h - 13), (x + w, y - h), (x + w, BH))], tone)
            c.flat([cap(x, y - h, x + w * .5, y - h - 13, .7), cap(x + w * .5, y - h - 13, x + w, y - h, .7)], mix(tone, (150, 180, 214), .3))
            bright = rng.random() < lit
            for k in range(2):
                # Con luz de verdad se enciende la ventana entera; a oscuras, apenas una vela.
                glow = bright and candle and lit > .3 and (k == 0 or row % 2 == 0)
                c.flat([poly((x + 7 + k * 13, y - h + 8), (x + 12 + k * 13, y - h + 8), (x + 12 + k * 13, y - h + 16), (x + 7 + k * 13, y - h + 16))], mix(tone, rgb(candle), .82) if glow else mix(tone, (4, 8, 20), .45))
            if bright and lit <= .3:
                spots.append((x + 9, y - h + 11))
            x += w * .92
    for x, y in spots:
        if 2 < x < BW - 4:
            c.dot(x, y, candle, 2, 3)
    return c.px


def machinery(color, wheels):
    c = Canvas(BW, BH)
    for x, y, r in wheels:
        for dx in (-BW, 0, BW):
            c.flat([cap(x + dx + cos(k * pi / 8) * r, y + sin(k * pi / 8) * r, x + dx + cos((k + 1) * pi / 8) * r, y + sin((k + 1) * pi / 8) * r, 5) for k in range(16)], color)
            c.flat([cap(x + dx - cos(k * pi / 4) * r, y - sin(k * pi / 4) * r, x + dx + cos(k * pi / 4) * r, y + sin(k * pi / 4) * r, 3) for k in range(4)], color)
    c.flat([poly((x, 0), (x + 26, 0), (x + 26, BH), (x, BH)) for x in (0, 160, 320, 480)], color)
    return c.px


def water_backdrops() -> dict:
    river = sky(["#5A5A7A", "#8A7488", "#B88E88", "#D8A884", "#E8C48E", "#F0DCA8"])
    disc(river, 140, 96, 24, "#FFF4D8", "#F4D8B0")
    harbor = sky(["#0A1026", "#101A38", "#18284C", "#22385E", "#2E4A6C", "#3E5E78"])
    disc(harbor, 500, 60, 16, "#E8ECF4", "#6A80A8")
    rng = np.random.default_rng(23)   # Con la ciudad a oscuras se ven unas pocas estrellas.
    for _ in range(26):
        harbor[rng.integers(4, 130), rng.integers(0, BW), :3] = (200, 214, 240)
    gallery = shafts(sky(["#3E9AB4", "#3288A8", "#28749A", "#1E6088", "#184E76", "#123E64"]), "#4AA8BE", ((60, 34), (210, 20), (380, 44), (540, 24)))
    drowned = shafts(sky(["#1E4A68", "#1A3E5C", "#163450", "#122A44", "#0E2238", "#0A1A2C"]), "#22506E", ((120, 40), (420, 50)))
    sluice = sky(["#1A2830", "#20323A", "#263C44", "#2C464E", "#325058", "#385A60"])
    lake = sky(["#4A5A8A", "#7A7AA0", "#B090A0", "#E0A890", "#F4CC98", "#F8E4B4"])
    disc(lake, 420, 176, 22, "#FFF8E0", "#FCE0B0")
    mirror = lake.copy()   # El lago: el cielo al revés, un poco más limpio.
    line = 206
    flipped = lake[line - (BH - line):line][::-1] if BH - line <= line else lake[:line][::-1]
    mirror[line:line + len(flipped)] = flipped[:BH - line]
    mirror[line:, :, :3] = (mirror[line:, :, :3] * .78 + np.array((60, 150, 180)) * .22).astype(np.uint8)
    for k in range(60):
        y, x = line + 3 + int(rng.integers(0, BH - line - 4)), int(rng.integers(0, BW - 24))
        mirror[y, x:x + int(rng.integers(6, 22)), :3] = (236, 240, 232)
    kelp = Canvas(BW, BH)
    for x in range(14, BW, 46):
        h = 50 + (x * 37) % 90
        kelp.flat([cap(x + sin(k * .7 + x) * 5, BH - k * h / 8, x + sin((k + 1) * .7 + x) * 5, BH - (k + 1) * h / 8, 3.4 - k * .3) for k in range(8)], "#0C2432")
    rail = Canvas(BW, BH)
    rail.flat([cap(x, 300, x, 340, 1.6) for x in range(0, BW, 32)] + [cap(0, 301, BW, 301, 1.6), cap(0, 318, BW, 318, 1.1), poly((0, 336), (BW, 336), (BW, BH), (0, BH))], "#4A5A6E")
    frames = Canvas(BW, BH)
    frames.flat([poly((x, 0), (x + 12, 0), (x + 12, BH), (x, BH)) for x in range(0, BW, 128)] + [poly((0, y), (BW, y), (BW, y + 7), (0, y + 7)) for y in (60, 200, 330)], "#1C4660")
    town = Canvas(BW, BH)
    for k, x in enumerate(range(10, BW - 40, 88)):
        h = 46 + (k * 29) % 40
        town.flat([poly((x, 300), (x, 300 - h), (x + 30, 282 - h), (x + 60, 300 - h), (x + 60, 300))], "#14364C")
        town.flat([ell(x + 30, 306 - h, 5)], "#0E2838")
    town.flat([poly((0, 298), (BW, 298), (BW, BH), (0, BH))], "#14364C")
    return {
        "river/sky": river, "river/far": haze(dam(skyline(81, "#8A7484", 262, "dunes"), 380, 210, 128, "#7A6A80"), "#D8A884", 214), "river/near": beached(skyline(83, "#6A4E48", 306, "dunes"), "#543C3C", 300),
        "harbor/sky": harbor, "harbor/far": haze(dam(skyline(85, "#1C2C4C", 268, "dunes"), 60, 260, 96, "#22365A", "#FFC86A"), "#2E4A6C", 236), "harbor/near": terraces(87, "#121C34", 318, "#F0B050"),
        "riverfree/far": haze(breach(skyline(81, "#8A7484", 262, "dunes"), 380, 210, 128, "#7A6A80"), "#D8A884", 214),
        "harborfree/far": haze(breach(skyline(85, "#1C2C4C", 268, "dunes"), 60, 260, 96, "#22365A", "#FFC86A"), "#2E4A6C", 236), "harborlit/near": terraces(87, "#121C34", 318, "#F0B050", .62),
        "gallery/sky": gallery, "gallery/far": skyline(89, "#236A8C", 318, "dunes"), "gallery/near": frames.px,
        "drowned/sky": drowned, "drowned/far": town.px, "drowned/near": kelp.px,
        "sluice/sky": sluice, "sluice/far": machinery("#22363E", ((110, 150, 70), (430, 230, 96), (590, 70, 44))), "sluice/near": skyline(93, "#182830", 300, "pipes"),
        "lake/sky": mirror, "lake/far": haze(skyline(95, "#7A7090", 178, "dunes")[:, :] * (np.arange(BH)[:, None, None] < line).astype(np.uint8), "#D0A8A0", 160), "lake/near": rail.px,
    }
