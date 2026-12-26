"""Fondos del capítulo 10: el camino de los postes, El Saldo por dentro, la tormenta y el fondo del mar."""
from math import cos, pi, sin

import numpy as np

from hullland import sea, swell
from pixel import Canvas, cap, ell, mix, poly, rgb
from verdinland import WRAP, box
from voltland import wires
from world import BH, BW, disc, haze, sky


def roadside(hill, far_, post, lamp, window):
    """Lomas de noche, con el pueblo al fondo y otra fila de postes que sigue."""
    c = Canvas(BW, BH)
    c.flat([poly((0, BH), *((x, 250 + sin(x / BW * 2 * pi) * 22 + sin(x / BW * 6 * pi) * 7) for x in range(0, BW + 1, 8)), (BW, BH))], far_)
    for k, (x, w, h) in enumerate(((402, 30, 34), (436, 26, 46), (468, 38, 30), (508, 24, 52), (536, 34, 36))):
        y = 262 + (k % 2) * 4
        c.flat([box(x, y - h, x + w, y + 16), poly((x - 4, y - h), (x + w / 2, y - h - 16), (x + w + 4, y - h))], hill)
        for j in range(2 + k % 2):
            c.flat([box(x + 6 + j * 9, y - h + 9 + j * 5, x + 10 + j * 9, y - h + 15 + j * 5)], window)
    c.flat([box(452, 196, 455, 230), poly((446, 208), (453, 192), (460, 208))], hill)   # El campanario.
    c.flat([poly((0, BH), *((x, 292 + sin(x / BW * 4 * pi + 1) * 12) for x in range(0, BW + 1, 8)), (BW, BH))], hill)
    for k in range(8):
        x = 24 + k * 80
        y = 292 + sin(x / BW * 4 * pi + 1) * 12
        c.flat([cap(x, y + 4, x, y - 46, 1.2), cap(x, y - 44, x + 8, y - 47, 1)], post)
        c.flat([box(x + 5, y - 45, x + 11, y - 37)], lamp)
    return c.px


def reeds(color):
    """Pasto alto y neblina baja, pegados a la cámara."""
    rng, c = np.random.default_rng(1001), Canvas(BW, BH)
    for _ in range(90):
        x, h, lean = rng.uniform(0, BW), rng.uniform(16, 52), rng.uniform(-10, 10)
        for dx in WRAP:
            c.flat([cap(x + dx, BH, x + dx + lean, BH - h, 1.4, .5)], color)
    c.flat([box(0, 350, BW, BH)], color)
    return c.px


def bilge(plank, rib, dark, glass, light, glint):
    """Panza de barco: costillas, y arriba, detrás de un vidrio, toda el agua limpia que faltaba."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], plank)
    for y in range(12, BH, 24):
        c.flat([box(0, y, BW, y + 2)], dark)
    for x in range(0, BW, 160):   # Los tanques.
        c.flat([box(x + 22, 18, x + 138, 128)], dark)
        c.flat([box(x + 26, 34, x + 134, 124)], glass)
        c.flat([box(x + 26, 34, x + 134, 38)], glint)
        for k in range(4):
            c.flat([cap(x + 42 + k * 24, 50 + k % 2 * 18, x + 50 + k * 24, 50 + k % 2 * 18, 1)], light)
        c.flat([ell(x + 60, 90, 3), ell(x + 66, 78, 2), ell(x + 104, 100, 3), ell(x + 100, 84, 2)], light)
        c.flat([box(x + 76, 124, x + 84, 168), box(x + 66, 164, x + 94, 172)], rib)
    for x in range(0, BW, 107):
        c.flat([poly((x, 0), (x + 15, 0), (x + 24, 150), (x + 8, BH), (x - 10, BH), (x + 9, 150))], rib)
    c.flat([box(0, 306, BW, BH)], dark)
    return c.px


def chains(color):
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 14), box(0, 344, BW, BH)], color)
    for x, h in ((70, 180), (212, 120), (394, 210), (560, 150)):
        for k in range(h // 12):
            c.flat([ell(x + (1 if k % 2 else -1), 14 + k * 12, 3.4 if k % 2 else 2, 7 if k % 2 else 6)], color)
        c.flat([cap(x + cos(a) * 12, h + 26 + sin(a) * 12, x + cos(a + .5) * 12, h + 26 + sin(a + .5) * 12, 3) for a in np.arange(0, 2 * pi, .5)], color)
    return c.px


def tween(plank, beam, cloth, warm, glow, dark):
    """El Entrepuente: hamacas al fondo, ropa tendida y una luz por familia."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], plank)
    for y in range(20, BH, 30):
        c.flat([box(0, y, BW, y + 2)], beam)
    for x in range(0, BW, 160):
        c.flat([ell(x + 80, 130, 54, 48)], mix(rgb(plank), rgb(glow), .14))
        c.flat([ell(x + 80, 130, 34, 30)], mix(rgb(plank), rgb(glow), .3))
    for x in range(0, BW, 160):
        c.flat([box(x, 0, x + 14, BH), box(x, 60, x + 160, 70), poly((x + 14, 70), (x + 40, 70), (x + 14, 98))], beam)
        for k, y in enumerate((190, 246)):
            c.flat([cap(x + 14, y - 22, x + 40, y - 2, 1), cap(x + 160, y - 22, x + 134, y - 2, 1), poly((x + 34, y - 4), (x + 140, y - 4), (x + 122, y + 18), (x + 87, y + 24), (x + 52, y + 18))], cloth[(x // 160 + k) % len(cloth)])
            c.flat([ell(x + 60 + k * 40, y - 3, 10, 6)], dark)
        c.flat([cap(x + 80, 70, x + 80, 116, .8), poly((x + 72, 122), (x + 80, 112), (x + 88, 122)), box(x + 73, 122, x + 87, 140)], dark)
        c.flat([box(x + 75, 124, x + 85, 138)], warm)
    c.flat([box(0, 292, BW, BH)], beam)
    return c.px


def laundry(color, tones):
    c = Canvas(BW, BH)
    wires(c, [(-40, 26), (220, 12), (440, 28), (680, 26)], color, 26)
    for k, (x, w, h) in enumerate(((60, 34, 40), (132, 22, 30), (300, 40, 46), (372, 26, 34), (508, 36, 38), (586, 20, 28))):
        y = 34 + sin(x / 220 * pi) ** 2 * 14
        c.flat([poly((x, y), (x + w, y + 1), (x + w - 3, y + h), (x + 2, y + h - 3))], tones[k % len(tones)])
    c.flat([box(0, 346, BW, BH)], color)
    return c.px


def stacks(wall, shelf, things, tag, floor):
    """Estantes hasta donde no llega la luz: el Depósito."""
    rng, c = np.random.default_rng(1005), Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 128):
        c.flat([box(x, 0, x + 6, 300)], shelf)
        for y in range(34, 300, 44):
            c.flat([box(x, y, x + 128, y + 5)], shelf)
            at = x + 12
            while at < x + 112:
                w, h = int(rng.integers(9, 24)), int(rng.integers(10, 34))
                tone = things[int(rng.integers(0, len(things)))]
                kind = int(rng.integers(0, 4))
                w = min(w, x + 122 - at)
                if kind == 0:
                    c.flat([ell(at + w / 2, y - h * .45, w / 2, h * .45)], tone)
                elif kind == 1:
                    c.flat([poly((at, y), (at + w * .2, y - h), (at + w * .8, y - h), (at + w, y))], tone)
                else:
                    c.flat([box(at, y - h, at + w, y)], tone)
                if rng.random() < .5:
                    c.flat([box(at + w / 2 - 2, y + 2, at + w / 2 + 3, y + 8)], tag)
                at += w + int(rng.integers(3, 9))
    c.flat([box(0, 300, BW, BH)], floor)
    return c.px


def trolley(color):
    """Un brazo que acomoda, por si alguien se lleva algo."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 10), box(0, 344, BW, BH)], color)
    for x, h in ((110, 90), (470, 130)):
        c.flat([box(x - 24, 8, x + 24, 24), box(x - 4, 24, x + 4, h), box(x - 18, h, x + 18, h + 8), poly((x - 18, h + 8), (x - 12, h + 8), (x - 16, h + 30), (x - 24, h + 26)), poly((x + 18, h + 8), (x + 12, h + 8), (x + 16, h + 30), (x + 24, h + 26))], color)
    for x in (300, 610):
        c.flat([cap(x, 10, x, 60, 1), box(x - 13, 58, x + 13, 84)], color)
    return c.px


def granary(wall, plate, wheat, shine, dark):
    """El silo: una montaña de trigo que no se termina."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 64):
        c.flat([box(x, 0, x + 3, BH)], plate)
        for y in range(16, 300, 40):
            c.flat([ell(x + 8, y, 1.6), ell(x + 58, y, 1.6)], plate)
    for y in (70, 170):
        c.flat([box(0, y, BW, y + 6)], plate)
    c.flat([poly((0, BH), *((x, 268 - 74 * abs(sin(x / BW * 2 * pi)) ** 1.3) for x in range(0, BW + 1, 6)), (BW, BH))], wheat)
    rng = np.random.default_rng(1007)
    for _ in range(150):
        x = int(rng.integers(2, BW - 4))
        top = 268 - 74 * abs(sin(x / BW * 2 * pi)) ** 1.3
        c.flat([cap(x, top + 6 + rng.random() * 70, x + 3, top + 6 + rng.random() * 70, .6)], shine)
    for x in (160, 480):   # Todavía sigue cayendo.
        c.flat([poly((x - 20, 0), (x + 20, 0), (x + 10, 34), (x - 10, 34))], dark)
        c.flat([box(x - 4, 34, x + 4, 196)], wheat)
        c.flat([box(x - 1, 34, x + 1, 196)], shine)
    return c.px


def offices(wall, desk, lamp, glow, paper, figure_):
    """Los Libros: filas de escritorios iguales hasta donde se pierde la vista."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 80):   # Ficheros en la pared del fondo.
        for y in range(8, 150, 20):
            c.flat([box(x + 3, y, x + 77, y + 17)], mix(rgb(wall), rgb(desk), .5))
            for k in range(4):
                c.flat([box(x + 10 + k * 17, y + 6, x + 18 + k * 17, y + 10)], paper if (x // 80 + y // 20 + k) % 5 == 0 else desk)
    for row, (y, s, n) in enumerate(((186, .6, 10), (226, .82, 8), (276, 1.1, 5))):
        gap = BW / n
        for k in range(n):
            x = k * gap + gap / 2 + (row % 2) * 12
            c.flat([ell(x + 13 * s, y - 24 * s, 19 * s, 13 * s)], mix(rgb(wall), rgb(glow), .28 + row * .06))
            c.flat([ell(x - 8 * s, y - 23 * s, 6 * s, 6.6 * s), poly((x - 18 * s, y), (x - 14 * s, y - 17 * s), (x - 2 * s, y - 17 * s), (x + 2 * s, y))], figure_)
            c.flat([box(x - 26 * s, y - 4 * s, x + 26 * s, y), box(x - 22 * s, y, x - 17 * s, y + 20 * s), box(x + 17 * s, y, x + 22 * s, y + 20 * s)], desk)
            c.flat([box(x - 4 * s, y - 7 * s, x + 7 * s, y - 4 * s)], paper)
            c.flat([poly((x + 8 * s, y - 14 * s), (x + 20 * s, y - 14 * s), (x + 17 * s, y - 20 * s), (x + 11 * s, y - 20 * s))], lamp)
            c.flat([box(x + 13.4 * s, y - 14 * s, x + 14.8 * s, y - 4 * s)], desk)
    c.flat([box(0, 306, BW, BH)], desk)
    return c.px


def papers(color, sheet):
    """Hojas que cuelgan a secar y un tubo de correo neumático."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 12), box(0, 22, BW, 26), box(0, 344, BW, BH)], color)
    for k, x in enumerate((46, 120, 262, 338, 470, 552)):
        h = 52 + (k * 23) % 34
        c.flat([poly((x, 26), (x + 30, 26), (x + 28 + k % 3 * 2, 26 + h), (x + 2, 24 + h))], sheet)
        for j in range(4):
            c.flat([cap(x + 6, 38 + j * 9, x + 23 - j % 2 * 6, 38 + j * 9, .8)], color)
    return c.px


def squall(px):
    """Nubes bajas y un mar que se mueve entero."""
    rng, c = np.random.default_rng(1011), Canvas(BW, BH)
    for k, tone in enumerate(("#2E3A50", "#262F44", "#1E2638")):
        for _ in range(11):
            x, r = rng.uniform(0, BW), rng.uniform(50, 100)
            for dx in WRAP:
                c.flat([ell(x + dx, 78 - k * 34, r, r * .34)], tone)
    px[c.px[..., 3] > 0] = c.px[c.px[..., 3] > 0]
    return px


def rigging(wood, sail, mark, light):
    """La cubierta de El Saldo: mástiles, velas con una cuenta de diez pueblos, y una luz en la cabina."""
    c = Canvas(BW, BH)
    for x, h in ((120, 40), (330, 6), (530, 56)):
        c.flat([cap(x, 300, x, h, 4, 2.6), cap(x - 66, h + 40, x + 66, h + 40, 2), cap(x - 56, h + 124, x + 56, h + 124, 2)], wood)
        c.flat([poly((x - 60, h + 43), (x + 60, h + 43), (x + 50, h + 108), (x, h + 116), (x - 50, h + 108))], sail)
        for k in range(4):
            c.flat([cap(x - 22 + k * 12, h + 58, x - 23 + k * 12, h + 94, 1.8)], mark)
        c.flat([cap(x - 32, h + 88, x + 30, h + 64, 1.8)], mark)
        for d in (-1, 1):
            c.flat([cap(x, h + 6, x + d * 92, 300, .7)], wood)
    c.flat([box(392, 236, 500, 300), poly((384, 238), (446, 220), (508, 238))], wood)
    for x in (408, 440, 472):
        c.flat([box(x, 250, x + 14, 266)], light)
    c.flat([box(0, 290, BW, 294), box(0, 304, BW, BH)] + [box(x, 290, x + 4, 306) for x in range(4, BW, 32)], wood)
    return c.px


def quarters(wall, panel, frame, light, book):
    """Un camarote ordenado por alguien que no duerme en él."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, BH)], wall)
    for x in range(0, BW, 160):
        c.flat([box(x + 8, 176, x + 72, 284), box(x + 88, 176, x + 152, 284)], panel)
        c.flat([ell(x + 40, 100, 32), ell(x + 40, 100, 32)], frame)
        c.flat([ell(x + 40, 100, 26)], light)
        c.flat([cap(x + 14, 100, x + 66, 100, 1.4), cap(x + 40, 74, x + 40, 126, 1.4)], frame)
        for y in (52, 88, 124):
            c.flat([box(x + 92, y + 24, x + 150, y + 28)], frame)
            for k in range(9):
                c.flat([box(x + 94 + k * 6, y + 2 + (k * 5) % 7, x + 98 + k * 6, y + 24)], book[k % len(book)])
    c.flat([box(0, 160, BW, 166), box(0, 290, BW, BH), box(0, 0, BW, 14)], frame)
    return c.px


def abyssal(far_, ruin, glint):
    """El fondo: siluetas derechas donde no debería haber ninguna."""
    rng, c = np.random.default_rng(1013), Canvas(BW, BH)
    for k in range(13):
        x, w, h = k * 50 + rng.uniform(-8, 8), rng.uniform(18, 38), rng.uniform(60, 190)
        for dx in WRAP:
            c.flat([box(x + dx, 330 - h, x + dx + w, 330)], far_ if k % 2 else ruin)
            if k % 3 == 0:
                c.flat([box(x + dx + 5, 330 - h + 14, x + dx + 8, 330 - h + 18)], glint)
    c.flat([poly((0, BH), *((x, 320 + sin(x / BW * 6 * pi) * 9) for x in range(0, BW + 1, 8)), (BW, BH))], ruin)
    return c.px


def kelp(color):
    c = Canvas(BW, BH)
    for x, h in ((40, 150), (66, 100), (290, 190), (318, 120), (540, 130), (572, 200)):
        for k in range(h // 10):
            y = BH - k * 10
            c.flat([cap(x + sin(k * .6) * 7, y, x + sin((k + 1) * .6) * 7, y - 11, 2.4)], color)
            if k % 2:
                d = 1 if k % 4 == 1 else -1
                c.flat([poly((x + sin(k * .6) * 7, y), (x + sin(k * .6) * 7 + d * 17, y - 9), (x + sin(k * .6) * 7 + d * 3, y - 7))], color)
    return c.px


def drapes(color, fold):
    """Cortinas recogidas, muy cerca de la cámara: el camarote de alguien que no quiere que miren."""
    c = Canvas(BW, BH)
    c.flat([box(0, 0, BW, 16)], color)
    for k in range(16):
        c.flat([ell(k * 40 + 20, 16, 20, 9)], color)
        c.flat([cap(k * 40 + 20, 4, k * 40 + 20, 21, .8)], fold)
    for x in (30, 610):
        c.flat([poly((x - 34, 0), (x + 34, 0), (x + 16, 150), (x + 5, 210), (x + 20, BH), (x - 24, BH), (x - 7, 210), (x - 18, 150))], color)
        for d in (-14, 0, 14):
            c.flat([cap(x + d, 12, x + d * .3, 206, .9), cap(x + d * .3, 214, x + d, BH, .9)], fold)
        c.flat([box(x - 9, 205, x + 8, 213)], fold)
    return c.px


def ledger_backdrops() -> dict:
    night = sky(["#0E1230", "#141838", "#1C2046", "#262A54", "#343660", "#464468"])
    rng = np.random.default_rng(1000)
    for k in range(46):   # Vuelven de a poco: una por fábrica apagada, y las de siempre.
        x, y = rng.integers(1, BW - 1), rng.integers(0, 170)
        night[y, x, :3] = rgb(("#7880B8", "#C8CCF0")[k % 2])
    gale = squall(sea(sky(["#1C2436", "#222C40", "#2A364C", "#344258", "#405064", "#4E5E70"]), 246, ("#2E4054", "#26364A", "#1E2C3E", "#182434"), "#8AA0B4", 1009))
    deep = sky(["#0A2438", "#081E30", "#061828", "#051320", "#040F1A", "#030B14"])
    return {
        "posts/sky": night, "posts/far": haze(roadside("#20223E", "#2C2E50", "#181A30", "#FFD07A", "#F0B868"), "#4A4C70", 256), "posts/near": reeds("#0C0E1E"),
        "bilge/sky": sky(["#1A2226", "#1E282C", "#222E32", "#263438", "#2A3A3E", "#2E4044"]), "bilge/far": haze(bilge("#2E3836", "#222A2C", "#171D20", "#3E8AA8", "#9ADCE8", "#D0F4F8"), "#24302E", 292), "bilge/near": chains("#0C1012"),
        "tween/sky": sky(["#3A2A26", "#42302A", "#4A362E", "#523C32", "#5A4236", "#62483A"]), "tween/far": haze(tween("#5A4034", "#3E2C28", ("#8A5E48", "#5E7470", "#8A7A50"), "#FFE0A0", "#FFB45A", "#2A1E20"), "#4A342C", 296), "tween/near": laundry("#1E1518", ("#4A3430", "#34403E", "#4A4430")),
        "store/sky": sky(["#26202E", "#2C2434", "#32283A", "#382C40", "#3E3046", "#44344C"]), "store/far": haze(stacks("#3A3044", "#271F30", ("#6A4A48", "#4A5A66", "#7A6A4A", "#5E4A66", "#54604A"), "#C8BC9C", "#1E1826"), "#342A3C", 296), "store/near": trolley("#120E18"),
        "silo/sky": sky(["#4A4038", "#54483C", "#5E5040", "#685844", "#726048", "#7C684C"]), "silo/far": haze(granary("#6A5C4C", "#544638", "#D8AC58", "#F8DC90", "#3A3028"), "#B08A4C", 300), "silo/near": trolley("#1E1610"),
        "books/sky": sky(["#1E2A2A", "#222E2E", "#263432", "#2A3A36", "#2E403A", "#32463E"]), "books/far": haze(offices("#2E3E3A", "#1E2826", "#4E8A6A", "#D8E0A0", "#D8CCAC", "#141A1A"), "#243230", 296), "books/near": papers("#0C1210", "#3A443E"),
        "storm/sky": gale, "storm/far": haze(rigging("#1A2030", "#4A5266", "#7A3A40", "#F0C070"), "#36465A", 292), "storm/near": swell(None, 372),
        "cabin10/sky": sky(["#2A1E2A", "#30222E", "#362632", "#3C2A36", "#422E3A", "#48323E"]), "cabin10/far": quarters("#4A2E3A", "#3A222E", "#24161E", "#5A7488", ("#8A4A4A", "#4A5E6E", "#8A7A4A", "#5E4A66")), "cabin10/near": drapes("#160C14", "#2C1824"),
        "deepsea/sky": deep, "deepsea/far": haze(abyssal("#0C2434", "#081C2A", "#2E6A78"), "#04101A", 250), "deepsea/near": kelp("#02080E"),
    }


if __name__ == "__main__":
    from PIL import Image
    out = ledger_backdrops()
    names = [k.split("/")[0] for k in out if k.endswith("/sky")]
    sheet = Image.new("RGB", (3 * 646, 3 * 366))
    for i, name in enumerate(names):
        im = Image.fromarray(out[f"{name}/sky"].astype("uint8")).convert("RGBA")
        for layer in ("far", "near"):
            if f"{name}/{layer}" not in out:
                continue
            top = Image.fromarray(out[f"{name}/{layer}"].astype("uint8"), "RGBA")
            im.paste(top, (0, 0), top)
        sheet.paste(im.convert("RGB"), (i % 3 * 646, i // 3 * 366))
    sheet.save("/tmp/c10/land.png")
