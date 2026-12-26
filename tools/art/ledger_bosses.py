"""Capítulo 10: Agua, Grano y Aire, con la máscara puesta y sin ella, y Tinta con sus ocho brazos."""
from math import cos, pi, sin

from hull import show
from ledger import BLACK, BONE, BRASS, CHALK, COAT, DARKWOOD, INK, IRON, MARK, PAPER, WAX, WHEAT, WOOD, bone_mask
from pixel import Canvas, cap, ell, poly
from quarry import box

SCALE_, PALE = "#4E7A56", "#C8D09A"


def agua(mode="swim", i=0):
    """Caimán. La máscara le queda chica: se la pusieron a los seis años."""
    c = Canvas(170, 78)
    s = (0, 2, 0, -2)[i % 4]
    step = (7, 0, -7, 0)[i % 4] if mode == "run" else 0
    x, y = 82, 50
    if mode == "beach":   # Panza arriba, las patas buscando agua.
        c.part([cap(x - 30, 56, x - 58, 60, 9, 5), cap(x - 58, 60, x - 80, 52 + s, 5, 1.5)], SCALE_, shade=3)
        c.part([ell(x, 54, 38, 13)], SCALE_, shade=3)
        c.part([ell(x, 50, 33, 10)], PALE, shade=3)
        c.crease([cap(x + k, 43, x + k, 57, .6) for k in range(-24, 28, 9)], PALE)
        for dx, d in ((-22, -1), (-10, 1), (16, -1), (28, 1)):
            c.part([cap(x + dx, 46, x + dx + d * 5, 34 + s * d, 4, 3), cap(x + dx + d * 5, 34 + s * d, x + dx + d * 9, 33 + s * d, 2.4, 1.6)], SCALE_, shade=1)
        c.part([ell(x + 46, 53, 14, 11)], SCALE_, shade=2)
        c.part([cap(x + 54, 50, x + 78, 47, 5, 3.4)], SCALE_, shade=2)
        c.part([cap(x + 52, 58, x + 74, 62, 4.4, 2.8)], PALE, shade=1)
        for k in range(5):
            c.dot(x + 57 + k * 4, 53 - k * .6, "#FFF6E0", 2, 3)
        bone_mask(c, x + 44, 50, 1.16, 3)
        return c.outline().image()
    lunge = mode == "leap"
    gape = {"swim": 0, "warn": 3, "leap": 17, "run": 2, "snap": 13, "bare": 0}[mode]
    # La cola, con su cresta.
    tail = [(x - 30, y - 2), (x - 54, y + 4 + s), (x - 74, y + (2 if not lunge else 12) - s * 2)]
    c.part([cap(*tail[0], *tail[1], 10, 6), cap(*tail[1], *tail[2], 6, 1.6)], SCALE_, shade=4)
    for k in range(5):
        t = k / 5
        px = tail[0][0] + (tail[1][0] - tail[0][0]) * t
        c.part([poly((px - 5, y - 7 + t * 5), (px - 1, y - 15 + t * 6), (px + 4, y - 7 + t * 4))], "#38603E", shade=0)
    if mode != "swim":
        for dx, d in ((-20, step), (24, -step)):
            if lunge:
                c.part([cap(x + dx, y + 6, x + dx - 9, y + 16, 5, 3.4), cap(x + dx - 9, y + 16, x + dx - 15, y + 17, 2.6, 1.6)], "#3E6846", shade=1)
            else:
                c.part([cap(x + dx, y + 4, x + dx + d * .6, y + 14, 5.4, 4), cap(x + dx + d * .6, y + 15, x + dx + d * .6 + 8, y + 15.6, 2.8)], "#3E6846", shade=1)
    c.part([ell(x, y, 37, 14)], SCALE_, shade=5)
    c.part([poly((x - 30, y + 6), (x + 34, y + 5), (x + 24, y + 14), (x - 18, y + 14))], PALE, shade=2)
    for k in range(7):
        c.part([poly((x - 27 + k * 9, y - 11), (x - 23 + k * 9, y - 20 + abs(k - 3)), (x - 18 + k * 9, y - 11))], "#38603E", shade=0)
    # Capa de Tasador, cortada a la medida de otro.
    c.part([poly((x + 6, y - 15), (x + 32, y - 14), (x + 36, y + 2), (x + 18, y + 8), (x + 2, y + 3))], COAT, shade=4)
    c.crease([cap(x + 14, y - 12, x + 12, y + 3, .7)], COAT)
    if mode != "swim":
        for dx, d in ((-10, -step), (33, step)):
            if lunge:
                c.part([cap(x + dx, y + 7, x + dx + 9, y + 18, 5, 3.4), cap(x + dx + 9, y + 18, x + dx + 16, y + 18, 2.6, 1.6)], SCALE_, shade=1)
            else:
                c.part([cap(x + dx, y + 6, x + dx + d * .6, y + 14, 5.4, 4), cap(x + dx + d * .6, y + 15.4, x + dx + d * .6 + 9, y + 15.8, 2.8)], SCALE_, shade=1)
    hx, hy = x + 44, y - 8
    c.part([ell(hx, hy + 2, 14, 12)], SCALE_, shade=3)
    up = gape * .62
    c.part([poly((hx + 4, hy + 6), (hx + 36, hy + 6 + gape * .55), (hx + 34, hy + 11 + gape * .62), (hx + 2, hy + 14))], PALE, shade=2)
    if gape > 8:
        c.flat([poly((hx + 4, hy + 5), (hx + 34, hy + 5 - up * .9), (hx + 33, hy + 7 + gape * .5))], "#8A3A44")
    c.part([poly((hx + 2, hy - 6 - up * .3), (hx + 24, hy - 3 - up), (hx + 40, hy - 1 - up * 1.1), (hx + 40, hy + 6 - up * 1.05), (hx + 4, hy + 7))], SCALE_, shade=3)
    c.part([ell(hx + 36, hy - 3 - up * 1.08, 4, 3)], SCALE_, shade=1)
    c.dot(hx + 37, hy - 4 - up * 1.08, INK, 2, 2)
    for k in range(6):
        c.dot(hx + 11 + k * 5, hy + 6 - up * (.4 + k * .11), "#FFF6E0", 2, 3)
    if mode == "bare":
        c.part([ell(hx + 3, hy - 8, 6, 5)], SCALE_, shade=1)
        c.dot(hx + 2, hy - 10, "#F4E8A0", 6, 5)
        c.dot(hx + (4 if i % 2 else 5), hy - 9, INK, 2, 4)
        c.flat([cap(hx - 2, hy - 13, hx + 8, hy - 12, 1)], "#38603E")
        # Donde estuvo la correa, la piel es más clara.
        c.flat([cap(hx - 9, hy - 4, hx - 7, hy + 8, .9)], PALE)
    else:
        bone_mask(c, hx + 1, hy - 3, 1.26, 3)
        c.flat([cap(hx - 10, hy - 4, hx - 5, hy - 6, .9)], DARKWOOD)
    return c.outline().image()


def grano(mode="idle", i=0):
    """Hámster. Todo lo que cuida, lo cuida también en los cachetes, por si acaso."""
    c = Canvas(118, 98)
    fur, pale, x = "#C88E54", "#F4E2C0", 58
    s = (0, 1, 2, 1)[i % 4]
    if mode == "roll":
        a = i * pi / 2
        c.part([ell(x, 62, 32, 31)], fur, shade=8)
        c.part([ell(x + cos(a) * 13, 62 + sin(a) * 13, 14, 13)], pale, shade=3)
        c.part([cap(x + cos(a + 2) * 27, 62 + sin(a + 2) * 27, x + cos(a + 2.9) * 27, 62 + sin(a + 2.9) * 27, 5)], COAT, shade=1)
        c.part([ell(x + cos(a + .8) * 24, 62 + sin(a + .8) * 24, 6, 5)], BONE, shade=1)
        c.crease([cap(x + cos(a + 4) * 22, 62 + sin(a + 4) * 22, x + cos(a + 5) * 22, 62 + sin(a + 5) * 22, .8)], fur)
        return c.outline().image()
    puff = {"puff": 9 + i * 2, "spit": 3, "stun": 1}.get(mode, 5)
    down = {"stun": 13, "raise": -5, "bare": 6}.get(mode, 0)
    step = (6, 0, -6, 0)[i % 4] if mode == "walk" else 0
    for dx, d in ((-14, -step), (14, step)):
        c.part([ell(x + dx + d, 88, 11, 5)], "#E8B8A0", shade=1)
    c.part([ell(x, 62 + down * .5, 30, 28 - down * .3)], fur, shade=8)
    c.part([ell(x + 5, 67 + down * .4, 20, 20 - down * .3)], pale, shade=4)
    # Mandil de almacén con el número cosido.
    c.part([poly((x - 14, 58 + down * .4), (x + 25, 57 + down * .4), (x + 28, 82), (x - 18, 83))], "#6E5A48", shade=4)
    c.part([box(x + 2, 64 + down * .4, x + 17, 73 + down * .4)], PAPER, shade=0)
    c.flat([cap(x + 5 + k * 3, 66 + down * .4, x + 5 + k * 3, 71 + down * .4, .6) for k in range(4)], MARK)
    hx, hy = x + 6, 34 + s * .5 + down
    for d in (-1, 1):
        c.part([ell(hx + d * 17 - 3, hy - 17, 7, 7)], fur, shade=2)
        c.flat([ell(hx + d * 17 - 2.4, hy - 16.4, 3.8, 4)], "#E8A090")
    c.part([ell(hx, hy, 23, 19)], fur, shade=6)
    # Los cachetes.
    c.part([ell(hx - 14, hy + 9, 11 + puff * .7, 9 + puff * .6)], pale, shade=4)
    c.part([ell(hx + 17, hy + 9, 11 + puff * .8, 9 + puff * .6)], pale, shade=4)
    if mode == "spit":
        c.part([ell(hx + 24, hy + 6, 5, 4.4)], "#6A2A34", shade=0)
        c.flat([ell(hx + 33, hy + 4, 3, 2), ell(hx + 38, hy + 8, 3, 2)], WHEAT)
    if mode in ("bare",):
        c.part([ell(hx + 14, hy + 2, 3, 2.4)], "#C86A6A", shade=0)
        for dx in (4, 17):
            c.dot(hx + dx - 2, hy - 6, INK, 5, 6)
            c.dot(hx + dx - 1, hy - 5, "#FFFFFF", 2, 2)
        c.flat([cap(hx, hy - 11, hx + 6, hy - 12.6, .9), cap(hx + 15, hy - 12.6, hx + 20, hy - 11, .9)], "#8A5A34")
        c.flat([cap(hx + 10, hy + 9, hx + 18, hy + 9 + i % 2, .8)], "#8A5A34")
        if i % 2:
            c.dot(hx + 21, hy + 1, "#A8E0F0", 2, 4)
    else:
        bone_mask(c, hx + 9, hy - 2, 1.5, 4)
        c.flat([cap(hx - 21, hy - 5, hx - 1, hy - 9, 1.2)], DARKWOOD)
    hand = {"idle": ((-31, 66), (36, 66)), "walk": ((-31, 64 + s), (36, 66 - s)), "puff": ((-22, 52), (34, 54)), "spit": ((-30, 60), (38, 62)), "mark": ((-31, 62), (42, 26)), "raise": ((-30, 18), (36, 16)), "stun": ((-34, 82), (40, 82)), "bare": ((-20, 74), (26, 74))}[mode]
    for (dx, y) in hand:
        side = -1 if dx < 0 else 1
        c.part([cap(x + side * 24, 54 + down * .5, x + dx, y, 7, 5.4)], fur, shade=2)
        c.part([ell(x + dx, y, 5.4)], "#E8B8A0", shade=1)
    if mode == "mark":
        c.part([cap(x + 42, 24, x + 47, 12, 2.4)], CHALK, shade=0)
    if mode == "stun":
        for k in range(3):
            a = k * 2.1 + i * 1.2
            c.flat([ell(hx + cos(a) * 22, hy - 24 + sin(a) * 5, 2.4)], WHEAT)
    return c.outline().image()


def aire(mode="fly", i=0):
    """Vencejo. Alas para no bajar nunca y patas que olvidó que tenía."""
    c = Canvas(112, 72)
    dark, pale, x, y = "#3E4A66", "#C8CCD8", 54, 38
    if mode == "dive":
        c.part([poly((x - 6, y - 6), (x - 48, y - 22), (x - 18, y + 4))], dark, shade=2)
        c.part([poly((x - 14, y + 2), (x - 46, y + 12), (x - 10, y + 8))], "#2E3850", shade=1)
        c.part([poly((x - 20, y - 5), (x + 18, y - 5), (x + 24, y + 3), (x - 12, y + 7), (x - 34, y + 2))], dark, shade=3)
        c.part([ell(x + 20, y - 1, 9.4, 8.6)], dark, shade=2)
        bone_mask(c, x + 23, y - 1, .92, 3)
        c.part([poly((x - 30, y), (x - 50, y - 6), (x - 40, y + 1), (x - 52, y + 6))], dark, shade=1)
        return c.outline().image()
    down = mode in ("fallen", "bare")
    if down:   # En el suelo, las alas son dos paraguas que no cierran.
        y = 50
        f = i % 2
        c.part([poly((x - 4, y - 4), (x - 44, y - 2 - f * 5), (x - 34, y + 9), (x - 8, y + 9))], dark, shade=3)
        c.part([poly((x + 4, y - 2), (x + 30, y - 12 + f * 4), (x + 42, y + 4), (x + 14, y + 9))], dark, shade=2)
        for dx in (-4, 6):
            c.part([cap(x + dx, y + 8, x + dx + (3 if f else -1), y + 13, 1.3)], "#D8A078", shade=0)
        c.part([ell(x, y, 14, 10.6)], dark, shade=4)
        c.part([ell(x + 4, y + 3, 9, 6.4)], pale, shade=2)
        hx, hy = x + 8, y - 13
    else:
        lift = {"fly": (-26, -10, 12, -4)[i % 4], "warn": -30, "gust": (-28, 14)[i % 2]}[mode]
        for d in (-1, 1):
            far = (x + d * 47, y + lift)
            c.part([poly((x + d * 5, y - 6), (x + d * 24, y - 9 + lift * .62), far, (x + d * 30, y + 3 + lift * .5), (x + d * 7, y + 6))], dark if d < 0 else "#4A5878", shade=3)
            c.crease([cap(x + d * 10, y, x + d * 30, y - 2 + lift * .55, .6), cap(x + d * 12, y + 3, x + d * 26, y + 2 + lift * .44, .5)], dark)
        c.part([poly((x - 5, y + 6), (x - 15, y + 24), (x - 6, y + 18), (x, y + 25), (x + 4, y + 8))], dark, shade=1)
        c.part([ell(x, y, 11.6, 12)], dark, shade=4)
        c.part([ell(x + 3, y + 3, 7.6, 7.4)], pale, shade=2)
        hx, hy = x + 6, y - 13
    c.part([ell(hx - 1, hy, 9.6, 9)], dark, shade=3)
    c.part([poly((x - 6, hy + 8), (x + 14, hy + 8), (x + 10, hy + 14), (x - 3, hy + 14))], COAT, shade=1)
    if mode == "bare":
        c.part([poly((hx + 6, hy - 1), (hx + 14, hy + 2), (hx + 6, hy + 5))], "#4A3A34", shade=0)
        c.flat([ell(hx + 3, hy + 5, 5, 3)], pale)
        c.dot(hx + 1, hy - 4, "#FFFFFF", 5, 5)
        c.dot(hx + 3, hy - 3 + i % 2, INK, 2, 3)
    else:
        bone_mask(c, hx + 2, hy, .98, 3)
    return c.outline().image()


def tinta(mode="idle", i=0):
    """Pulpo hembra. Ocho brazos, ocho libros, dos lentes y ninguna pregunta."""
    c = Canvas(150, 104)
    skin, light, x = "#8E4A6A", "#D898A8", 75
    s = (0, 1, 2, 1)[i % 4]
    # Los brazos de atrás: cada uno con lo suyo.
    for k, (ex, ey, thing) in enumerate(((18, 40, "book"), (34, 18, "stamp"), (116, 18, "lamp"), (133, 42, "book"))):
        wob = sin(i * pi / 2 + k * 1.6) * 3
        mx, my = (x + ex) / 2 + (-4 if ex < x else 4), 66
        c.part([cap(x + (-12 if ex < x else 12), 66, mx, my + 6, 7, 5), cap(mx, my + 6, ex + (6 if ex < x else -6), (my + ey) / 2 + 4, 5, 3.6), cap(ex + (6 if ex < x else -6), (my + ey) / 2 + 4, ex, ey + wob, 3.6, 2)], skin, shade=2)
        if thing == "book":
            c.part([box(ex - 11, ey - 12 + wob, ex + 11, ey + 2 + wob)], ("#4A6A7A", "#7A5A3A")[k % 2], shade=2)
            c.part([box(ex - 9, ey - 10 + wob, ex + 9, ey - 0 + wob)], PAPER, shade=0)
            c.flat([cap(ex - 6, ey - 7 + wob, ex + 5, ey - 7 + wob, .5), cap(ex - 6, ey - 4 + wob, ex + 2, ey - 4 + wob, .5)], "#8A7A8A")
        elif thing == "stamp":
            c.part([ell(ex, ey - 7 + wob, 4, 4)], WOOD, shade=1)
            c.part([box(ex - 5, ey - 3 + wob, ex + 5, ey + 1 + wob)], WAX, shade=0)
        else:
            c.part([cap(ex, ey + wob, ex, ey - 8 + wob, 1.2)], BRASS, shade=0)
            c.part([poly((ex - 8, ey - 7 + wob), (ex + 8, ey - 7 + wob), (ex + 4, ey - 15 + wob), (ex - 4, ey - 15 + wob))], "#4E8A6A", shade=1)
            c.flat([ell(ex, ey - 6 + wob, 5, 1.6)], "#FFF0B0")
    # El manto.
    c.part([ell(x, 38 + s * .4, 27, 30)], skin, shade=8)
    c.part([ell(x, 62, 22, 14)], skin, shade=3)
    for px, py, r in ((x - 14, 22, 4), (x - 4, 14, 3), (x + 12, 20, 3.4), (x - 18, 36, 3)):
        c.flat([ell(px, py + s * .4, r, r * .8)], "#A8607E")
    # Lentes de media luna.
    for ex in (x - 9, x + 11):
        c.part([ell(ex, 46 + s * .3, 8, 8)], "#F8EED8", shade=1)
        low = mode == "write"
        c.flat([ell(ex + 1, 47 + s * .3 + (2 if low else 0), 5, 2.4)], INK)
        c.flat([ell(ex, 42.4 + s * .3, 8, 4)], skin)
    c.flat([cap(x - 17, 49 + s * .3, x - 2, 49 + s * .3, .8), cap(x + 4, 49 + s * .3, x + 19, 49 + s * .3, .8), cap(x - 2, 48 + s * .3, x + 4, 48 + s * .3, .8)], BRASS)
    c.part([poly((x - 17, 66), (x + 17, 66), (x + 12, 74), (x, 70), (x - 12, 74))], CHALK, shade=1)
    c.part([ell(x, 70, 3)], "#3A3048", shade=0)
    # Los de adelante, sobre el escritorio.
    for k, (d, r) in enumerate(((-1, 34), (1, 34), (-1, 17), (1, 17))):
        tip = (x + d * r + sin(i * pi / 2 + k) * 2, 92)
        c.part([cap(x + d * 11, 70, x + d * (r + 6), 80, 8, 6), cap(x + d * (r + 6), 80, *tip, 6, 2.6)], skin, shade=2)
        for j in range(3):
            c.flat([ell(x + d * (r + 4 - j * 2), 84 + j * 3, 1.6)], light)
    pen = (x + 17 + sin(i * pi / 2 + 3) * 2, 92)
    c.part([poly((pen[0], pen[1]), (pen[0] + 9, pen[1] - 17), (pen[0] + 15, pen[1] - 22), (pen[0] + 12, pen[1] - 13))], CHALK, shade=0)
    return c.outline().image()


def ledger_bosses() -> dict:
    out = {f"agua/{m}/{i}": agua(m, i) for m, n in (("swim", 4), ("warn", 2), ("leap", 1), ("beach", 4), ("run", 4), ("snap", 1), ("bare", 2)) for i in range(n)}
    out |= {f"grano/{m}/{i}": grano(m, i) for m, n in (("idle", 4), ("walk", 4), ("puff", 2), ("spit", 1), ("mark", 1), ("raise", 1), ("roll", 4), ("stun", 2), ("bare", 2)) for i in range(n)}
    out |= {f"aire/{m}/{i}": aire(m, i) for m, n in (("fly", 4), ("warn", 1), ("dive", 1), ("gust", 2), ("fallen", 2), ("bare", 2)) for i in range(n)}
    return out | {f"tinta/{m}/{i}": tinta(m, i) for m in ("idle", "write") for i in range(4)}


if __name__ == "__main__":
    show(ledger_bosses(), "/tmp/c10/bosses.png", (1180, 900))
