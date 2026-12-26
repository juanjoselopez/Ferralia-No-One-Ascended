"""Baldosas, objetos de escenario y fondos con profundidad."""
from math import cos, pi, sin

import numpy as np
from PIL import Image

from pixel import Canvas, cap, ell, mix, poly, rgb, tones

T = 16
# Cada tema: relleno, detalle, superficie superior y plataforma.
THEMES = {
    "scrap": ("#4A3346", "#6A4648", "#C07A44", "#8A5A3C"),
    "town": ("#3A3050", "#54426A", "#B08A6A", "#7A4E3C"),
    "dock": ("#2A2E44", "#3E4560", "#8890A8", "#5A6078"),
    "sewer": ("#2E3A3C", "#42544E", "#6E8A4A", "#7A5A3C"),
    "maker": ("#8FA6A8", "#B4C8C6", "#EAF4EE", "#C8D8D4"),
    "glass": ("#3E6A78", "#6FB0B4", "#D4F0E4", "#A8805A"),
    "trench": ("#33403A", "#4A5A4C", "#7FB09A", "#6A5A3C"),
    "forge": ("#3A2A34", "#5A3A3A", "#C8643A", "#7A5048"),
    "office": ("#4A2A38", "#6A3E4A", "#D8B070", "#8A5A3C"),
    "river": ("#5E4236", "#7E5C46", "#C89A6A", "#8A5A3C"),
    "harbor": ("#2A3650", "#3C4C6A", "#8A9AB0", "#6A4E44"),
    "gallery": ("#2C4A60", "#40667E", "#A8D4DC", "#6A7690"),
    "drowned": ("#3A5A66", "#547C82", "#A8C8B8", "#7A8A7A"),
    "sluice": ("#36444C", "#4C5E66", "#9AACB0", "#7A5A44"),
    "stumps": ("#4E4038", "#6A5848", "#A8986A", "#8A5A3C"),
    "timber": ("#5A3E30", "#7E5A40", "#C89A62", "#A8744A"),
    "woods": ("#3E4430", "#5A6040", "#7AB04A", "#7A5A40"),
    "kiln": ("#4A2E30", "#6E4440", "#9A8A84", "#6A7084"),
    "manor": ("#4A2230", "#6E3638", "#D8A860", "#8A4A34"),
    "tar": ("#2A2634", "#423C52", "#8A7A9A", "#6A4A3C"),
    "stilt": ("#54402F", "#7A5C42", "#E0A860", "#8A6244"),
    "tank": ("#2E3A48", "#465868", "#D0B048", "#5E7284"),
    "ward": ("#34484A", "#5A7674", "#A8C8BC", "#6A8480"),
    "burn": ("#3E2A2C", "#64403A", "#E07A3A", "#8A5A48"),
    "pit": ("#3C322E", "#5C4C42", "#B8987A", "#6A5E58"),
    "quarry": ("#6E5C48", "#947E60", "#E2C68C", "#8A6A48"),
    "felt": ("#4C5A56", "#72827A", "#D0A85A", "#7E5C4A"),
    "shaft": ("#372E2C", "#544642", "#8E7456", "#7A5638"),
    "geode": ("#382C5A", "#604E92", "#86E4DC", "#6A5C9C"),
    "listen": ("#49524C", "#66726A", "#C0CCB0", "#6E7A70"),
    "vein": ("#43202E", "#74324A", "#E8B24C", "#7C5058"),
    "marsh": ("#4A3A58", "#6A5478", "#5AC8D8", "#8A5A78"),
    "mean": ("#4E5850", "#66726A", "#A8B49C", "#6E6A58"),
    "hothouse": ("#3A4A38", "#566A4C", "#E89AB0", "#8A7A5A"),
    "lab": ("#3E5058", "#58707A", "#B8E0C8", "#7A8A94"),
    "calm": ("#B4C2BE", "#CCD8D4", "#FBFFFC", "#9CB0AC"),
    "still": ("#3A4458", "#54627C", "#C8A060", "#8A6A4A"),
    "line": ("#2E3654", "#465276", "#A8B8D0", "#7A5A50"),
    "noon": ("#C8A880", "#E0C8A0", "#FFF8E4", "#A87A5C"),
    "grid": ("#4A5A6A", "#687C8C", "#C8DCE0", "#8094A4"),
    "coil": ("#3E2E58", "#5C4680", "#D88A50", "#8A5A5E"),
    "cage": ("#22263E", "#363C5C", "#7A86B4", "#4A4458"),
    "crown": ("#5A2A48", "#7E3E5C", "#F0C860", "#A06A4A"),
    "strand": ("#8A7E68", "#A89A7E", "#DCCFAC", "#7A5E48"),
    "stand": ("#6A4A46", "#8A645A", "#DCA878", "#B8543E"),
    "dry": ("#46525E", "#5E6C78", "#A0AEB6", "#C88A3A"),
    "weld": ("#2C3344", "#404A60", "#7484A0", "#B8703A"),
    "hull": ("#4A5C66", "#62767F", "#A8BCC0", "#9A7048"),
    "flag": ("#5A3E42", "#7A565A", "#E0B078", "#E8DCC4"),
    "posts": ("#33304A", "#4A4664", "#7E9270", "#8A6A50"),
    "bilge": ("#2C3A3C", "#40524F", "#7E9A8C", "#7A5E44"),
    "tween": ("#5E4236", "#7E5C48", "#D8A870", "#8A5E40"),
    "store": ("#443848", "#5E4E62", "#C89A5E", "#8A6248"),
    "books": ("#2E403E", "#445A54", "#B8C08A", "#7A5A44"),
    "deckhouse": ("#3E3A48", "#565162", "#A89A8C", "#8A6A50"),
    "abyssal": ("#22404C", "#365A64", "#8AC0BC", "#5A7880"),
}
# Temas que comparten la trama de otro, con sus propios colores.
PATTERNS = {"harbor": "town", "gallery": "dock", "drowned": "sewer", "kiln": "town", "stilt": "timber", "tank": "dock", "burn": "sluice", "listen": "sluice", "marsh": "woods", "mean": "town", "hothouse": "stumps", "lab": "ward", "calm": "maker", "still": "dock", "line": "dock", "noon": "town", "grid": "maker", "coil": "dock", "cage": "sluice", "crown": "office", "strand": "shaft", "stand": "timber", "dry": "sluice", "weld": "dock", "hull": "dock", "flag": "dock", "posts": "river", "bilge": "dock", "tween": "timber", "store": "office", "books": "town", "deckhouse": "timber", "abyssal": "maker"}
MASKS, FILLS, PLATFORM, SPIKE = 16, 4, 20, 23
COLUMNS = 24


def fill_tile(theme, rng):
    base, detail, _, _ = (rgb(v) for v in THEMES[theme])
    dark = mix(base, (16, 10, 28), .35)
    px = np.zeros((T, T, 3), np.uint8)
    px[:] = base
    theme = PATTERNS.get(theme, theme)
    if theme == "river":   # Barro seco: placas partidas.
        x, y = int(rng.integers(4, 12)), int(rng.integers(4, 12))
        for k in range(T):
            px[k, int(np.clip(x + round(1.6 * sin(k * .9 + x)), 0, 15))] = dark
            px[int(np.clip(y + round(1.4 * sin(k * .8 + y)), 0, 15)), k] = dark
        for _ in range(3):
            a, b = rng.integers(0, 14), rng.integers(0, 14)
            px[a:a + 2, b:b + 3] = mix(base, detail, .6)
    elif theme == "sluice":   # Hormigón: juntas anchas y chorreaduras.
        px[15], px[:, 15] = dark, dark
        px[0, :15] = mix(base, detail, .7)
        if rng.random() < .5:
            px[rng.integers(0, 5):rng.integers(9, 15), rng.integers(2, 13)] = mix(base, (150, 180, 170), .28)
        if rng.random() < .4:
            px[rng.integers(3, 12), 3:rng.integers(6, 13)] = mix(base, detail, .5)
    elif theme == "scrap":
        for _ in range(3):
            x, y, w, h = rng.integers(0, 11), rng.integers(0, 12), rng.integers(3, 7), rng.integers(2, 5)
            px[y:y + h, x:x + w] = mix(base, detail, .7)
            px[y + h - 1:y + h, x:x + w] = dark
    elif theme == "town":
        for row in range(4):
            px[row * 4 + 3] = dark
            px[row * 4:row * 4 + 3, (row % 2) * 4 + 3::8] = dark
        for _ in range(2):
            row, col = rng.integers(0, 4), rng.integers(0, 2)
            px[row * 4:row * 4 + 3, col * 8 + (row % 2) * 4 + 4:col * 8 + (row % 2) * 4 + 11] = mix(base, detail, .7)
    elif theme == "sewer":
        for row in range(2):
            px[row * 8 + 7] = dark
            px[row * 8:row * 8 + 7, row * 8 + 7] = dark
        if rng.random() < .5:
            x, y = rng.integers(1, 12), rng.integers(1, 12)
            px[y:y + 3, x:x + 4] = mix(base, detail, .8)
        if rng.random() < .25:
            px[rng.integers(0, 6):, rng.integers(2, 14)] = mix(base, (110, 140, 70), .5)
    elif theme == "dock":
        px[0], px[:, 0] = mix(base, detail, .8), mix(base, detail, .8)
        px[15], px[:, 15] = dark, dark
        for y, x in ((3, 3), (3, 12), (12, 3), (12, 12)):
            px[y, x] = detail
        if rng.random() < .3:
            for k in range(T):
                px[k, (k + 4) % T] = mix(base, detail, .5)
    elif theme == "glass":   # Arena fundida: vetas y destellos en diagonal.
        for _ in range(2):
            start = int(rng.integers(-8, 16))
            for y in range(T):
                x = start + y // 2
                if 0 <= x < T:
                    px[y, x] = mix(base, detail, .55)
        if rng.random() < .5:
            y, x = rng.integers(2, 13), rng.integers(2, 13)
            px[y, x:x + 2] = mix(base, (230, 255, 245), .6)
        px[rng.integers(8, 16), rng.integers(0, 8):] = dark
    elif theme == "timber":   # Tablones con clavos.
        for row in (0, 8):
            px[row + 7] = dark
            px[row] = mix(base, detail, .7)
            seam = int(rng.integers(3, 13))
            px[row:row + 7, seam] = dark
            px[row + 3, max(seam - 2, 0)] = dark
            px[row + 4, rng.integers(0, 6):rng.integers(9, 16)] = mix(base, detail, .45)
    elif theme == "tar":   # Tierra empapada: vetas que brillan y gotas que suben.
        for _ in range(2):
            y = int(rng.integers(1, 14))
            for x in range(T):
                px[int(np.clip(y + round(1.3 * sin(x * .5 + y)), 0, 15)), x] = dark
        for _ in range(3):
            a, b = rng.integers(0, 14), rng.integers(0, 13)
            px[a, b:b + 3] = mix(base, detail, .8)
        if rng.random() < .35:
            a, b = rng.integers(2, 13), rng.integers(2, 13)
            px[a:a + 2, b:b + 2] = (16, 12, 24)
            px[a, b] = (110, 98, 150)
    elif theme == "ward":   # Azulejos de hospital: juntas finas, alguno partido, alguno que falta.
        for k in (0, 8):
            px[k + 7], px[:, k + 7] = dark, dark
            px[k, :], px[:, k] = mix(base, detail, .5), mix(base, detail, .5)
        px[7], px[15], px[:, 7], px[:, 15] = dark, dark, dark, dark
        roll = rng.random()
        if roll < .3:
            a, b = int(rng.integers(0, 2)) * 8, int(rng.integers(0, 2)) * 8
            px[a:a + 7, b:b + 7] = mix(base, (12, 10, 20), .5)
        elif roll < .6:
            a = int(rng.integers(1, 6))
            for y in range(7):
                px[y, min(15, a + y // 2)] = dark
    elif theme == "pit":   # Capas de roca, cada una de otra época.
        y, k = 0, 0
        while y < T:
            h = int(rng.integers(3, 6))
            px[y:y + h] = mix(base, detail, (.1, .55, .3, .75)[(k + int(rng.integers(0, 2))) % 4])
            px[min(y + h - 1, 15)] = dark
            y, k = y + h, k + 1
        if rng.random() < .3:
            a, b = rng.integers(2, 12), rng.integers(2, 11)
            px[a, b:b + 4] = mix(base, (216, 200, 160), .6)
    elif theme == "quarry":   # Piedra cortada: bloques grandes con la marca de los barrenos.
        px[15], px[:, 15] = dark, dark
        px[0, :15] = mix(base, detail, .7)
        for x in range(3, 15, 4):
            if rng.random() < .6:
                px[1:rng.integers(5, 12), x] = mix(base, dark, .55)
        a, b = rng.integers(3, 13), rng.integers(1, 11)
        px[a, b:b + 3] = mix(base, detail, .8)
    elif theme == "felt":   # Fieltro acolchado, cosido en rombos.
        for y in range(T):
            for x in range(T):
                if (x + y) % 16 == 0 or (x - y) % 16 == 0:
                    px[y, x] = dark if (x + y * 2) % 3 else mix(base, detail, .9)
        for _ in range(6):
            px[rng.integers(0, 16), rng.integers(0, 16)] = mix(base, detail, .5)
        if rng.random() < .3:
            px[7:9, 7:9] = (208, 168, 90)
    elif theme == "shaft":   # Tierra compacta con piedras y polvo.
        for _ in range(4):
            a, b, w = rng.integers(0, 13), rng.integers(0, 11), rng.integers(2, 6)
            px[a:a + 2, b:b + w] = mix(base, detail, .75)
            px[a + 2, b:b + w] = dark
        for _ in range(5):
            px[rng.integers(0, 16), rng.integers(0, 16)] = dark
    elif theme == "geode":   # Facetas: cada plano toma la luz de otra manera.
        x, y = int(rng.integers(4, 12)), int(rng.integers(4, 12))
        for j in range(T):
            for i in range(T):
                side = (i > x) * 2 + (j > y)
                px[j, i] = mix(base, detail, (.05, .4, .22, .6)[side] if abs(i - x) > abs(j - y) else (.3, .1, .5, .16)[side])
        for k in range(T):
            px[k, int(np.clip(x + (k - y) * .6, 0, 15))] = dark
        if rng.random() < .35:
            a, b = rng.integers(2, 13), rng.integers(2, 13)
            px[a, b:b + 2] = (150, 236, 228)
    elif theme == "vein":   # Roca roja atravesada por un filón.
        for _ in range(3):
            a, b, w = rng.integers(0, 13), rng.integers(0, 11), rng.integers(2, 6)
            px[a:a + 2, b:b + w] = mix(base, detail, .6)
            px[a + 2, b:b + w] = dark
        if rng.random() < .16:
            y = int(rng.integers(2, 13))
            for x in range(T):
                y = int(np.clip(y + rng.integers(-1, 2), 1, 14))
                px[y, x] = mix(base, (232, 178, 76), .7)
                px[y + 1, x] = dark
    elif theme == "manor":   # Paneles de madera barnizada.
        for x in (0, 5, 10):
            px[:, x] = dark
            px[:, x + 1] = mix(base, detail, .75)
        if rng.random() < .35:
            px[rng.integers(2, 12):, rng.integers(2, 5) + 5] = mix(base, detail, .4)
    elif theme in ("stumps", "woods"):   # Tierra con raíces; piedras en el bosque, astillas en los tocones.
        x = int(rng.integers(2, 14))
        for y in range(T):
            x = int(np.clip(x + rng.integers(-1, 2), 0, 15))
            px[y, x] = mix(base, detail, .8) if theme == "woods" else dark
        for _ in range(3):
            a, b = rng.integers(0, 13), rng.integers(0, 12)
            if theme == "woods":
                px[a:a + 2, b:b + 3] = mix(base, (150, 150, 130), .35)
                px[a + 2, b:b + 3] = dark
            else:
                px[a, b:b + 4] = mix(base, (216, 176, 128), .5)
    else:
        px[15], px[:, 15] = mix(base, (30, 60, 70), .35), mix(base, (30, 60, 70), .35)
        px[0, :15], px[:15, 0] = detail, detail
        if rng.random() < .4:
            px[7:9, 5:11] = mix(base, (30, 60, 70), .5)
    return px


def tileset() -> Image.Image:
    rng = np.random.default_rng(7)
    sheet = np.zeros((T * len(THEMES), T * COLUMNS, 4), np.uint8)
    for row, (theme, colors) in enumerate(THEMES.items()):
        _, detail, top, board = (rgb(v) for v in colors)
        for col in range(COLUMNS):
            px = np.zeros((T, T, 4), np.uint8)
            if col < PLATFORM:
                px[..., :3], px[..., 3] = fill_tile(theme, rng), 255
                mask = col if col < MASKS else 0
                line = mix(rgb(colors[0]), (12, 8, 24), .65)
                if mask & 8:
                    px[:, 0, :3], px[:, 1, :3] = line, detail
                if mask & 2:
                    px[:, 15, :3], px[:, 14, :3] = line, mix(rgb(colors[0]), (12, 8, 24), .3)
                if mask & 4:
                    px[15, :, :3], px[14, :, :3] = line, mix(rgb(colors[0]), (12, 8, 24), .4)
                if mask & 1:
                    px[0, :, :3] = line
                    px[1, :, :3] = mix(top, (255, 240, 210), .45)
                    px[2:4, :, :3] = top
                    for x in range(T):   # Borde irregular bajo la superficie.
                        depth = 4 + int(rng.integers(0, 3)) if theme in ("scrap", "town", "sewer", "trench") else 5 + int(rng.integers(0, 4)) if theme in ("woods", "marsh") else 4 + int(rng.integers(0, 2)) if theme in ("stumps", "hothouse") else 4
                        px[4:depth, x, :3] = mix(top, (40, 16, 62), .35)
                        px[depth, x, :3] = line
            elif col < SPIKE:
                c = Canvas(T, T)
                c.part([poly((0, 1), (16, 1), (16, 7), (0, 7))], colors[3], shade=2, light=1)
                c.paint(c.mask([poly((0, 0), (16, 0), (16, 1), (0, 1))]), (26, 18, 40))
                c.paint(c.mask([poly((0, 7), (16, 7), (16, 8), (0, 8))]), (26, 18, 40))
                if col != PLATFORM + 1:
                    x = 3 if col == PLATFORM else 12
                    c.dot(x, 3, "#E8D0A0", 2, 2)
                px = c.px
            else:
                c = Canvas(T, T)
                for x in (0, 5, 11):
                    c.part([poly((x, 16), (x + 2.6, 4 + x % 3), (x + 5, 16))], "#A8B0BC" if theme != "scrap" else "#B07050", shade=1)
                px = c.outline().px
            sheet[row * T:(row + 1) * T, col * T:(col + 1) * T] = px
    return Image.fromarray(sheet, "RGBA")


# --------------------------------------------------------------- objetos

def lantern(lit):
    c = Canvas(18, 24)
    c.flat([cap(9, 0, 9, 5, .6)], "#5A3A2C")
    c.part([ell(9, 13, 6.6, 7.4)], "#FFB040" if lit else "#6A5058", shade=2)
    if lit:
        c.flat([ell(9, 14, 3.4, 4.4)], "#FFF0B8")
    for y in (9, 13, 17):
        c.flat([cap(4, y, 14, y, .45)], "#C4622D" if lit else "#4A3844")
    c.part([poly((6, 5), (12, 5), (12, 7), (6, 7))], "#5A3A2C", shade=0)
    c.part([poly((6, 20), (12, 20), (11, 22), (7, 22))], "#5A3A2C", shade=0)
    return c.outline()


def figure(c, x, y, h, color, arms):
    """Silueta humana sin rostro."""
    c.flat([ell(x, y - h + 3, 2.8, 3.2), cap(x, y - h + 9, x, y - h * .42, 2.8, 2.4), cap(x - 1, y - h * .42, x - 2, y, 1.6, 1.2),
            cap(x + 1, y - h * .42, x + 2, y, 1.6, 1.2)], color)
    lift = -7 if arms else 7
    c.flat([cap(x - 2, y - h + 9, x - 5, y - h + 9 + lift, 1.1), cap(x + 2, y - h + 9, x + 5, y - h + 9 + lift, 1.1)], color)


def mural(ascending):
    """El mismo motivo dos veces: el mito (suben) y la verdad (hacen fila)."""
    c = Canvas(176, 88)
    wall, ink = ("#8A6A5C", "#E8C890") if ascending else ("#C4D4D0", "#2E4A54")
    c.part([poly((2, 6), (60, 3), (174, 5), (172, 85), (4, 86))], wall, shade=3)
    if ascending:
        for r, t in ((30, .15), (22, .3), (13, .55)):
            c.flat([ell(150, 20, r)], mix(rgb(wall), (255, 226, 150), t), clip=c.px[..., 3] > 0)
        for i in range(6):
            figure(c, 16 + i * 22, 82 - i * 8, 30 - i, ink, True)
        rng = np.random.default_rng(3)
        for _ in range(26):   # Pintura descascarada.
            x, y = rng.integers(5, 168), rng.integers(8, 80)
            c.flat([ell(x, y, rng.uniform(1, 4), rng.uniform(1, 2.6))], "#745448", clip=c.px[..., 3] > 0)
    else:
        for i in range(8):
            figure(c, 14 + i * 17, 78, 26 if i % 3 else 18, ink, False)
        c.part([poly((150, 40), (168, 40), (166, 78), (152, 78))], "#4FC7B4", shade=2)
        c.flat([poly((155, 28), (163, 28), (159, 36))], "#C43A3A")
        c.flat([cap(6, 80, 170, 80, .6)], ink)
    return c.outline()


def house(kind):
    c = Canvas(120, 112)
    wall = ("#8A5E54", "#6A6480", "#96764E")[kind]
    roof = ("#5C3440", "#4A3A5E", "#5A4438")[kind]
    c.part([poly((10, 40), (110, 40), (110, 112), (10, 112))], wall, shade=4)
    for y in range(48, 112, 8):
        c.flat([cap(12, y, 106, y, .4)], tones(wall)[1])
    c.part([poly((2, 42), (18, 12 + kind * 4), (102, 10 + kind * 4), (118, 42))], roof, shade=3)
    for i in range(7):
        c.flat([cap(12 + i * 16, 40, 24 + i * 13, 14 + kind * 4, .5)], tones(roof)[1])
    c.part([poly((82, 18), (82, -2), (93, -2), (93, 18))], "#6A5A5A", shade=2)
    windows = ((22, 54), (76, 54)) if kind != 1 else ((22, 52), (50, 52), (78, 52))
    for x, y in windows:
        c.part([poly((x, y), (x + 20, y), (x + 20, y + 20), (x, y + 20))], "#4A2E30", shade=0)
        c.flat([poly((x + 2, y + 2), (x + 18, y + 2), (x + 18, y + 18), (x + 2, y + 18))], "#FFC86A")
        c.flat([poly((x + 2, y + 11), (x + 18, y + 11), (x + 18, y + 18), (x + 2, y + 18))], "#F09A4A")
        c.flat([cap(x + 10, y + 2, x + 10, y + 18, .5), cap(x + 2, y + 10, x + 18, y + 10, .5)], "#4A2E30")
    c.part([poly((48, 82), (70, 82), (70, 112), (48, 112))], "#4A2E30", shade=2)
    c.dot(65, 98, "#D8A03C", 2, 2)
    return c.outline()


def stall():
    c = Canvas(88, 62)
    for x in (8, 78):
        c.part([cap(x, 14, x, 62, 1.8)], "#6A4636")
    for i in range(6):
        c.part([poly((4 + i * 13.4, 6), (17.4 + i * 13.4, 6), (18 + i * 13.6, 20), (11 + i * 13.5, 24), (3 + i * 13.6, 20))],
               "#A83E44" if i % 2 else "#E8D0A0", shade=2)
    c.part([poly((4, 42), (84, 42), (84, 62), (4, 62))], "#8A5A3C", shade=3)
    for i, color in enumerate(("#C4622D", "#7A8A4A", "#D8A03C", "#A83E44", "#C4622D")):
        c.part([ell(14 + i * 15, 39, 5, 4)], color, shade=2)
    return c.outline()


def screen(frame):
    """Pantalla pública de la plaza: apagada o con el discurso de Aldric."""
    c = Canvas(112, 96)
    for x in (22, 90):
        c.part([cap(x, 58, x, 96, 3)], "#3E4560")
    c.part([poly((2, 2), (110, 2), (110, 66), (2, 66))], "#5A6078", shade=3)
    c.part([poly((8, 8), (104, 8), (104, 60), (8, 60))], "#1A2234" if not frame else "#35506E", shade=0, line=.8)
    return c.outline()


def beacon(on):
    c = Canvas(36, 68)
    c.part([poly((6, 68), (10, 56), (26, 56), (30, 68))], "#A8BCBA", shade=3)
    c.part([poly((13, 57), (15, 20), (21, 20), (23, 57))], "#D8E8E2", shade=3)
    for y in (28, 36, 44):
        c.dot(17, y, "#4FC7B4" if on else "#5A7078", 3, 4)
    c.part([ell(18, 12, 9)], "#4FE0C8" if on else "#5A7078", shade=3)
    if on:
        c.flat([ell(18, 11, 5)], "#E0FFF6")
    c.part([cap(7, 21, 29, 21, 1.8)], "#A8BCBA", shade=1)
    return c.outline()


def well():
    c = Canvas(56, 60)
    for x in (9, 47):
        c.part([cap(x, 10, x, 46, 2)], "#6A4636")
    c.part([poly((1, 14), (28, 1), (55, 14))], "#7A3E3C", shade=2)
    c.part([cap(10, 18, 46, 18, 1.6)], "#8A5A3C")
    c.flat([cap(28, 18, 28, 34, .5)], "#D8C8A0")
    c.part([poly((23, 32), (33, 32), (31, 41), (25, 41))], "#A8683A", shade=1)
    c.part([poly((4, 40), (52, 40), (49, 60), (7, 60))], "#7A7086", shade=4)
    return c.outline()


def fountain(on=False):
    c = Canvas(88, 46)
    if on:   # Dos arcos de agua y una gota que se escapa
        for side in (-1, 1):
            c.flat([cap(44 + side * k * 4, 10 - 6 * sin(k * .52) + k * k * .55, 44 + side * (k + 1) * 4, 10 - 6 * sin((k + 1) * .52) + (k + 1) ** 2 * .55, 1.5) for k in range(6)], "#9FE8F4")
    c.part([cap(44, 8, 44, 32, 4, 6)], "#7A7086", shade=2)
    c.part([ell(44, 14, 15, 4)], "#8A8098", shade=2)
    c.part([poly((4, 28), (84, 28), (78, 46), (10, 46))], "#6A6078", shade=4)
    c.part([ell(44, 28, 38, 3)], "#4FA8C0" if on else "#4A4058", shade=0)
    if on:
        c.flat([cap(16, 28, 34, 27.6, .8), cap(52, 28.4, 70, 28, .8)], "#D8FBFF")
    return c.outline()


def crane():
    c = Canvas(176, 40)
    c.part([poly((0, 2), (176, 2), (176, 9), (0, 9))], "#D89A34", shade=2)
    for x in range(4, 176, 16):
        c.flat([cap(x, 9, x + 8, 20, .8), cap(x + 8, 20, x + 16, 9, .8)], "#A8742C")
    c.part([poly((0, 19), (176, 19), (176, 25), (0, 25))], "#D89A34", shade=2)
    c.part([poly((70, 25), (106, 25), (100, 34), (76, 34))], "#5A6078", shade=2)
    return c.outline()


def wagon():
    c = Canvas(136, 72)
    c.part([poly((4, 6), (132, 6), (132, 56), (4, 56))], "#7A3E3C", shade=5)
    for x in range(14, 130, 14):
        c.flat([cap(x, 9, x, 50, .6)], "#4E2430")
    c.part([poly((48, 14), (88, 14), (88, 52), (48, 52))], "#5C2E34", shade=2)
    c.part([poly((0, 54), (136, 54), (136, 61), (0, 61))], "#3E4560", shade=2)
    for x in (22, 42, 94, 114):
        c.part([ell(x, 63, 8)], "#2A2E44", shade=2)
        c.part([ell(x, 63, 3)], "#8890A8", shade=1)
    return c.outline()


def heap(seed, w, h):
    """Montón de chatarra con piezas reconocibles."""
    rng, c = np.random.default_rng(seed), Canvas(w, h)
    colors = ["#8A4E3C", "#6A4A54", "#A8683A", "#5A5A74", "#7A6A5C", "#4E8C88"]
    for _ in range(w * h // 110):
        u = rng.uniform(-1, 1)
        x, y = w / 2 + u * w * .46, h - rng.uniform(0, 1) * (h - 8) * (1 - abs(u)) ** .7
        s, color = rng.uniform(3, 8), colors[rng.integers(0, 6)]
        kind = rng.integers(0, 4)
        if kind == 0:
            c.part([ell(x, y, s)], color, shade=2)
            c.part([ell(x, y, s * .4)], "#2E2234", shade=0, light=0)
        elif kind == 1:
            a = rng.uniform(-.7, .7)
            c.part([cap(x - cos(a) * s * 1.6, y - sin(a) * s * 1.6, x + cos(a) * s * 1.6, y + sin(a) * s * 1.6, 2)], color)
        else:
            c.part([poly((x - s, y - s * .6), (x + s * .8, y - s * .8), (x + s, y + s * .6), (x - s * .9, y + s * .7))], color, shade=2)
    return c.outline()


def chalk_mark():
    c = Canvas(26, 22)
    for x in (4, 9, 14, 19):
        c.flat([cap(x, 3, x - 1, 18, .8)], "#F4EEDC")
    c.flat([cap(1, 16, 24, 5, .9)], "#F4EEDC")
    return c


def simple(w, h, *parts):
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade)
    return c.outline()


def prop_frames() -> dict:
    p = {
        "lantern/on": lantern(True), "lantern/off": lantern(False), "mural/myth": mural(True), "mural/truth": mural(False),
        "stall": stall(), "screen/off": screen(0), "screen/on": screen(1), "beacon/off": beacon(False), "beacon/on": beacon(True),
        "well": well(), "fountain": fountain(), "fountain/on": fountain(True), "crane": crane(), "wagon": wagon(), "chalk": chalk_mark(),
        "heap/0": heap(1, 110, 60), "heap/1": heap(5, 150, 84), "heap/2": heap(9, 70, 40),
    }
    for i in range(3):
        p[f"house/{i}"] = house(i)
    p["crate"] = simple(24, 24, ([poly((1, 1), (23, 1), (23, 23), (1, 23))], "#8A5A3C", 3), ([cap(4, 4, 20, 20, 1.4)], "#A8764A", 1),
                        ([cap(20, 4, 4, 20, 1.4)], "#A8764A", 1))
    p["barrel"] = simple(20, 26, ([poly((3, 1), (17, 1), (19, 13), (17, 25), (3, 25), (1, 13))], "#4E8C88", 3),
                         ([cap(2, 8, 18, 8, .9)], "#33605E", 0), ([cap(2, 18, 18, 18, .9)], "#33605E", 0))
    p["door"] = simple(34, 50, ([poly((1, 50), (1, 10), (10, 1), (24, 1), (33, 10), (33, 50))], "#5A3A2C", 3),
                       ([poly((6, 50), (6, 13), (12, 6), (22, 6), (28, 13), (28, 50))], "#8A5A3C", 3), ([ell(23, 30, 2)], "#D8A03C", 1))
    p["gate"] = simple(16, 64, ([poly((2, 1), (14, 1), (14, 63), (2, 63))], "#6A7090", 3),
                       *[([poly((2, y), (14, y - 5), (14, y), (2, y + 5))], "#E8A83A", 0) for y in range(10, 62, 14)])
    for on in (0, 1):
        p[f"switch/{on}"] = simple(20, 24, ([poly((4, 1), (16, 1), (16, 7), (4, 7))], "#5A6078", 1), ([cap(10, 7, 10, 13, 1.4)], "#8890A8", 0),
                                   ([ell(10, 17, 5)], "#4FC7B4" if on else "#E8505A", 2))
        c = Canvas(12, 96)
        c.flat([cap(6, 0, 6, 96, 3.4 - on)], "#E8505A")
        c.flat([cap(6, 0, 6, 96, 1.6)], "#FFD8C8")
        p[f"beam/{on}"] = c
    p["pod"] = simple(44, 60, ([poly((4, 60), (8, 44), (36, 44), (40, 60))], "#A8BCBA", 3), ([poly((10, 44), (12, 6), (22, 1), (32, 6), (34, 44))], "#D8E8E2", 3),
                      ([ell(22, 24, 8, 13)], "#1E4A50", 2), ([ell(22, 24, 4, 8)], "#4FE0C8", 2))
    p["pillar"] = simple(26, 160, ([poly((5, 0), (21, 0), (21, 160), (5, 160))], "#B4C8C6", 4), ([poly((1, 0), (25, 0), (25, 9), (1, 9))], "#D8E8E2", 2),
                         ([poly((1, 150), (25, 150), (25, 160), (1, 160))], "#D8E8E2", 2))
    p["rail"] = simple(64, 20, ([cap(0, 4, 64, 4, 1.4)], "#5A6078", 1), *[([cap(x, 4, x, 20, 1.1)], "#5A6078", 0) for x in (6, 32, 58)])
    p["pole"] = simple(8, 72, ([cap(4, 2, 4, 72, 1.8)], "#6A4636", 1))
    p["desk"] = simple(110, 44, ([poly((2, 8), (108, 8), (108, 16), (2, 16))], "#7A4A34", 2), ([poly((8, 16), (102, 16), (100, 44), (10, 44))], "#5A3428", 3),
                       ([poly((60, 4), (84, 3), (85, 8), (60, 8))], "#F0E8D0", 1))
    p["window"] = simple(72, 108, ([poly((1, 107), (1, 24), (36, 1), (71, 24), (71, 107))], "#4A3A54", 3),
                         ([poly((7, 101), (7, 28), (33, 11), (33, 101))], "#39467A", 4), ([poly((39, 101), (39, 11), (65, 28), (65, 101))], "#39467A", 4))
    p["ladder"] = simple(26, 96, ([cap(5, 0, 5, 96, 1.5)], "#8890A8", 1), ([cap(21, 0, 21, 96, 1.5)], "#8890A8", 1),
                         *[([cap(5, y, 21, y, 1.1)], "#A8B4CC", 0) for y in range(6, 96, 11)])
    for on in (0, 1):
        p[f"node/{on}"] = simple(24, 24, ([poly((12, 1), (22, 7), (22, 17), (12, 23), (2, 17), (2, 7))], "#A8BCBA", 2),
                                 ([ell(12, 12, 6)], "#FFD24A" if on else "#2E4A54", 2), ([poly((13, 6), (9, 12), (12, 12), (11, 18), (16, 11), (13, 11))], "#FFFFFF" if on else "#5A7E88", 0))
    p["terminal"] = simple(30, 40, ([poly((8, 40), (11, 22), (19, 22), (22, 40))], "#A8BCBA", 2), ([poly((2, 2), (28, 2), (28, 23), (2, 23))], "#D8E8E2", 3),
                           ([poly((5, 5), (25, 5), (25, 20), (5, 20))], "#14323A", 0), *[([cap(8 + k * 3, 12 - h, 8 + k * 3, 12 + h, .8)], "#6FE8D0", 0) for k, h in enumerate((1, 3, 5, 2, 4, 1))])
    light = Canvas(80, 10)
    light.flat([poly((0, 0), (80, 0), (80, 5), (0, 5))], "#4FE0C8")
    light.flat([poly((0, 0), (80, 0), (80, 1), (0, 1))], "#FFFFFF")
    for x in range(2, 80, 6):
        light.flat([poly((x, 5), (x + 3, 5), (x + 1.5, 10))], "#2E8A84")
    p["light"] = light
    hole = Canvas(72, 22)   # Boquete en el andén, visto de frente.
    hole.part([poly((3, 1), (69, 1), (64, 9), (58, 7), (52, 17), (44, 12), (36, 20), (28, 13), (20, 17), (14, 8), (8, 10))], "#0E0C1C", shade=0, light=0)
    hole.flat([cap(5, 1, 67, 1, .8)], "#4FC7B4")
    p["hole"] = hole
    return {f"prop/{name}": canvas.image() for name, canvas in p.items()}


# ---------------------------------------------------------------- fondos

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
BW, BH = 640, 360


def sky(stops):
    """Degradado con tramado ordenado: pocas tintas, transición suave."""
    colors = np.array([rgb(s) for s in stops], float)
    t = np.linspace(0, len(colors) - 1.001, BH)[:, None] + (np.tile(BAYER, (BH // 4, BW // 4)) - .5) * .9
    index = np.clip(np.round(t), 0, len(colors) - 1).astype(int)
    out = np.zeros((BH, BW, 4), np.uint8)
    out[..., :3], out[..., 3] = colors[index], 255
    return out


def disc(px, cx, cy, r, color, halo):
    y, x = np.mgrid[0:BH, 0:BW]
    d = np.hypot(x - cx, y - cy)
    for k, t in ((3.2, .18), (2.2, .3), (1.5, .5)):
        ring = (d < r * k) & (np.tile(BAYER, (BH // 4, BW // 4)) < t * 1.6)
        px[ring, :3] = (px[ring, :3] * .55 + np.array(rgb(halo)) * .45).astype(np.uint8)
    px[d < r, :3] = rgb(color)


def skyline(seed, color, base, kind, light=None):
    """Silueta que se repite cada 640 px. `kind` elige qué se ve en el horizonte."""
    rng, c = np.random.default_rng(seed), Canvas(BW, BH)
    shapes, lights = [], []

    def add(*items):
        for item in items:   # Copia a ambos lados para que el borde calce.
            for dx in (-BW, 0, BW):
                if item[0] == "poly":
                    shapes.append(("poly", tuple((x + dx, y) for x, y in item[1])))
                elif item[0] == "ell":
                    shapes.append(("ell", item[1] + dx, *item[2:]))
                else:
                    shapes.append(("cap", item[1] + dx, item[2], item[3] + dx, *item[4:]))

    x = 0
    while x < BW:
        w, h = rng.uniform(30, 90), rng.uniform(15, 70)
        if kind == "factory":
            add(poly((x, BH), (x, base - h * .5), (x + w, base - h * .5), (x + w, BH)))
            for k in range(rng.integers(1, 4)):
                sx, sh = x + 8 + k * 16, h + rng.uniform(20, 80)
                add(poly((sx - 5, base), (sx - 3, base - sh), (sx + 4, base - sh), (sx + 6, base)))
                lights.append((sx - 1, base - sh - 2, "#E8505A"))
        elif kind == "dunes":
            add(ell(x + w / 2, base + 30, w, 30 + h * .7))
            if rng.random() < .5:
                add(cap(x + w / 2, base, x + w / 2 + rng.uniform(-24, 24), base - h - 14, 2.4, 1.4))
        elif kind == "roofs":
            top = base - h * .8
            add(poly((x, BH), (x, top), (x + w * .5, top - 18), (x + w, top), (x + w, BH)), poly((x + w * .7, top), (x + w * .7, top - 24), (x + w * .8, top - 24), (x + w * .8, top)))
            for k in range(int(w // 18)):
                if rng.random() < .6:
                    lights.append((x + 8 + k * 16, top + 14 + 14 * rng.integers(0, 3), light))
        elif kind == "cranes":
            add(poly((x, BH), (x, base - h * .4), (x + w, base - h * .4), (x + w, BH)))
            if rng.random() < .6:
                m = x + w / 2
                add(cap(m, base, m, base - 130, 2.6), cap(m - 26, base - 118, m + 74, base - 124, 1.8), cap(m, base - 142, m + 70, base - 124, .8), cap(m + 60, base - 122, m + 60, base - 86, .7))
        elif kind == "pipes":
            add(cap(x, base - h, x + w * 1.3, base - h, 7), cap(x + w * .4, base - h, x + w * .4, BH, 5), poly((x + w * .4 - 9, base - h + 24), (x + w * .4 + 9, base - h + 24), (x + w * .4 + 9, base - h + 32), (x + w * .4 - 9, base - h + 32)))
            if rng.random() < .5:
                add(ell(x + w * .8, base - h * .3, 15))
        else:   # Bóveda humana
            add(poly((x + 6, BH), (x + 6, 0), (x + 22, 0), (x + 22, BH)), poly((x, base), (x + w, base), (x + w, base + 6), (x, base + 6)))
        x += w * (.8 if kind != "maker" else 1.1)
    if kind == "factory":
        add(poly((0, base - 8), (BW, base - 8), (BW, BH), (0, BH)))
    c.flat(shapes, color)
    edge = mix(rgb(color), (255, 214, 170), .16)
    solid = c.px[..., 3] > 0
    top = solid & ~np.roll(solid, 1, axis=0)
    c.px[top, :3] = edge
    for lx, ly, tint in lights:
        if tint and 0 <= lx < BW - 4:
            c.dot(lx, ly, tint, 2 if tint == "#E8505A" else 4, 2 if tint == "#E8505A" else 5)
    # Bruma: la base se funde con el fondo.
    return c.px


def haze(px, color, start):
    t = np.clip((np.arange(BH) - start) / (BH - start), 0, 1)[:, None] * .8
    hit = (np.tile(BAYER, (BH // 4, BW // 4)) < t) & (px[..., 3] > 0)
    px[hit, :3] = rgb(color)
    return px


def smoke(px, xs, base, color):
    rng = np.random.default_rng(2)
    c = Canvas(BW, BH)
    c.px = px
    for x in xs:
        for k in range(26):
            cx, cy, r = x + k * 2.6 + rng.uniform(-3, 3), base - k * 7, 3 + k * .75
            c.flat([ell(cx + dx, cy, r) for dx in (-BW, 0, BW)], color)
    return c.px


def backdrops() -> dict:
    dump = sky(["#4A2E5C", "#7A3E62", "#B2525A", "#E07A4C", "#F5A85A", "#FFD48A"])
    disc(dump, 450, 236, 34, "#FFF0C0", "#FFD080")
    town = sky(["#2A1E48", "#48306A", "#7A4478", "#B8606E", "#E88E68", "#F8B878"])
    roofs = sky(["#1A1638", "#2C2356", "#4A3478", "#744A8A", "#A0608A", "#C87C84"])
    disc(roofs, 150, 84, 20, "#F4E8D8", "#A890C8")
    dock = sky(["#0E0E24", "#171836", "#25254E", "#3A305E", "#5A3A62", "#7A4458"])
    chamber = sky(["#16343C", "#1E444C", "#28565C", "#32686C", "#3E7A7A", "#4A8A88"])
    abyss = sky(["#0C1030", "#1C1C4A", "#3C2C66", "#744274", "#C0626C", "#F09A68"])
    far = smoke(skyline(31, "#3A2850", 268, "dunes"), [40 + i * 80 for i in range(8)], 214, "#4A3258")
    c = Canvas(BW, BH)
    c.px = far
    for i in range(8):   # Los ocho complejos, visibles desde el abismo.
        x = 40 + i * 80
        c.flat([poly((x - 16, 268), (x - 13, 236), (x + 14, 236), (x + 17, 268)), poly((x - 5, 240), (x - 3, 212), (x + 4, 212), (x + 6, 240))], "#241A3C")
        c.dot(x - 1, 214, "#FF6A4A", 3, 2)
        for k in range(3):
            c.dot(x - 9 + k * 8, 250, "#FFB45A", 2, 3)
    sewer = sky(["#0E1618", "#121E20", "#182A2A", "#1E3632", "#26443A", "#304E3C"])
    dome = sky(["#0C1030", "#121640", "#1A1E50", "#262860", "#34326C", "#443C74"])
    rng = np.random.default_rng(9)   # Estrellas tras la cúpula.
    for _ in range(90):
        x, y = rng.integers(0, BW), rng.integers(0, 230)
        dome[y, x, :3] = rgb(("#8890C8", "#D8DCF8", "#FFF4D0")[rng.integers(0, 3)])
    ribs = Canvas(BW, BH)
    ribs.flat([cap(x, 0, x, BH, 3) for x in range(0, BW + 1, 160)] + [cap(0, y, BW, y, 2) for y in (70, 170, 270)], "#2A2848")
    glass = sky(["#5FAEBC", "#84C6C6", "#ACDACC", "#D2E8CC", "#F2ECC8", "#FBE2B0"])
    disc(glass, 470, 70, 30, "#FFFFF4", "#FFF6D8")
    far = smoke(skyline(61, "#8AB8B8", 286, "dunes"), [186, 214], 168, "#9CBCB8")   # En el horizonte, solo Crisol.
    crisol = Canvas(BW, BH)
    crisol.px = far
    crisol.flat([poly((140, 290), (146, 226), (250, 226), (258, 290)), poly((178, 230), (181, 172), (191, 172), (194, 230)), poly((206, 230), (209, 172), (219, 172), (222, 230)), poly((150, 228), (170, 208), (174, 228))], "#6E9EA4")
    for x in (158, 176, 200, 224, 240):
        crisol.dot(x, 246, "#F0A060", 3, 4)
    # Tras la caída: sin humo ni luces, y una chimenea partida.
    ruin = Canvas(BW, BH)
    ruin.px = skyline(61, "#8AB8B8", 286, "dunes")
    ruin.flat([poly((140, 290), (148, 250), (166, 236), (182, 246), (204, 230), (222, 252), (246, 240), (258, 290)), poly((178, 246), (181, 206), (187, 212), (191, 200), (194, 246)), poly((206, 246), (209, 232), (220, 226), (222, 246))], "#6E9EA4")
    # Campo de Espejos: hileras de paneles y la torre que recibe su luz.
    rows = Canvas(BW, BH)
    rows.px = haze(skyline(65, "#7AAAB0", 296, "dunes"), "#D8E4C8", 270)
    rows.flat([poly((400, 300), (412, 90), (428, 90), (440, 300)), poly((404, 92), (408, 66), (432, 66), (436, 92))], "#6A98A4")
    rows.flat([ell(420, 78, 9)], "#FFF6D0")
    panels = Canvas(BW, BH)
    for x in range(20, BW, 80):
        panels.flat([cap(x, 300, x, 336, 2), poly((x - 26, 306), (x + 18, 282), (x + 28, 292), (x - 16, 317))], "#5C8C98")
        panels.flat([poly((x - 20, 305), (x + 15, 286), (x + 19, 290), (x - 16, 309))], "#A8DCE0")
    panels.flat([poly((0, 336), (BW, 336), (BW, BH), (0, BH))], "#5C949C")
    trench = sky(["#141E1C", "#1A2826", "#203330", "#28403A", "#2E4A42", "#34544A"])
    beams = Canvas(BW, BH)
    beams.flat([poly((x, 0), (x + 8, 0), (x + 8, BH), (x, BH)) for x in range(30, BW, 107)] + [poly((0, y), (BW, y), (BW, y + 6), (0, y + 6)) for y in (90, 210)], "#24302C")
    forge = sky(["#1E1018", "#38161E", "#5C2224", "#8A3428", "#B8502C", "#E0783A"])
    office = sky(["#2A1630", "#4A2238", "#7A3440", "#B0523E", "#E08048", "#F8B060"])
    disc(office, 200, 210, 26, "#FFE0A0", "#F8A858")
    window = Canvas(BW, BH)
    window.flat([poly((x, 0), (x + 10, 0), (x + 10, BH), (x, BH)) for x in range(0, BW, 128)] + [poly((0, 120), (BW, 120), (BW, 126), (0, 126)), poly((0, 270), (BW, 270), (BW, BH), (0, BH))], "#3A1E2E")
    return {
        "mirrors/sky": glass, "mirrors/far": rows.px, "mirrors/near": panels.px,
        "trench/sky": trench, "trench/far": beams.px, "trench/near": skyline(67, "#18221E", 320, "dunes"),
        "forge/sky": forge, "forge/far": haze(skyline(71, "#5A2428", 232, "factory"), "#A8462C", 226), "forge/near": skyline(73, "#2A141C", 296, "pipes"),
        "office/sky": office, "office/far": haze(skyline(75, "#6A2E3C", 290, "factory"), "#B0523E", 262), "office/near": window.px,
        "glass/sky": glass, "glass/far": haze(crisol.px, "#D8E4C8", 262), "glassfallen/far": haze(ruin.px, "#D8E4C8", 262), "glass/near": haze(skyline(63, "#5C949C", 312, "dunes"), "#A8CCC0", 300),
        "sewer/sky": sewer, "sewer/far": haze(skyline(51, "#1E3432", 230, "pipes"), "#26443A", 220), "sewer/near": skyline(53, "#142422", 300, "pipes"),
        "dome/sky": dome, "dome/far": ribs.px, "dome/near": skyline(57, "#1E1C38", 352, "dunes"),
        "dump/sky": dump, "dump/far": haze(skyline(4, "#8A4258", 262, "factory"), "#C8684E", 240), "dump/near": skyline(8, "#5A2E48", 304, "dunes"),
        "town/sky": town, "town/far": haze(skyline(5, "#5E3A68", 252, "factory"), "#9A5470", 230), "town/near": skyline(6, "#3C2850", 268, "roofs", "#FFC86A"),
        "roofs/sky": roofs, "roofs/far": haze(skyline(12, "#3E2C62", 262, "factory"), "#6A4680", 240), "roofs/near": skyline(14, "#281E46", 300, "roofs", "#F0A85A"),
        "dock/sky": dock, "dock/far": haze(skyline(21, "#241F42", 258, "factory"), "#4A3254", 240), "dock/near": skyline(22, "#15142C", 296, "cranes"),
        "chamber/sky": chamber, "chamber/far": skyline(41, "#23505A", 120, "maker"), "chamber/near": skyline(43, "#1A3E48", 210, "maker"),
        "abyss/sky": abyss, "abyss/far": c.px, "abyss/near": skyline(33, "#1A1430", 330, "dunes"),
    }
