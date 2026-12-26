"""Retratos del Archivo Hundido: casi nadie de los que hablan aquí tiene cara. Cada voz sale de algo que quedó encendido."""
from math import cos, pi, sin

from anatomy import stitch
from brush import Portrait, curve, oval, ribbon

STEEL, DARK, EDGE, INK = "#7E8EA0", "#3C4658", "#B4C0CC", "#141A28"
LIT, HOT, BRASS, PAPER, RED = "#FFE8A0", "#FFFFFF", "#C8A048", "#EFE8D4", "#C85448"


def rivets(p, points):
    for x, y in points:
        p.dot(x, y, "#E4ECF0", 2, 1)
        p.dot(x, y + 1, "#22283A", 2, 1)


def lamp(p, x, y, r, color, core=HOT):
    p.part(oval(x, y, r + 2.4, r + 2.4), INK, depth=3, line=.7, cast=.16)
    p.part(oval(x, y, r, r), color, depth=r, line=.5, cast=0)
    p.fill(oval(x - r * .24, y - r * .24, r * .36, r * .3), core, .85)


def sibyl() -> Portrait:
    """SIBYL: una lente que no parpadea y una ronda de luces. Solo una está prendida del todo."""
    p = Portrait()
    p.part(curve((2, 90, 1), (8, 74), (24, 68), (60, 68), (76, 74), (82, 90, 1)), "#6A6044", depth=8, cast=.2)
    for x in range(14, 74, 10):
        p.part(oval(x, 81, 2.4, 2.4), LIT if x == 44 else "#4A422E", depth=2, line=.5, cast=.08)
    p.part(oval(42, 38, 38, 37), "#4E462F", depth=10, cast=.24)
    for ring, n, r in ((33, 20, 1.7), (26.6, 15, 1.5)):
        for k in range(n):
            a = k * 2 * pi / n - pi / 2
            p.fill(oval(42 + cos(a) * ring, 38 + sin(a) * ring, r, r), LIT if k == 0 and ring > 30 else "#9A8A5C", .85 if k == 0 else .6)
    p.part(oval(42, 38, 21, 20.6), BRASS, depth=8, cast=.3)
    p.part(oval(42, 38, 16, 15.6), INK, depth=5, line=.8, cast=.1)
    p.part(oval(42, 38, 11.4, 11), "#B88A34", depth=8, line=.5, cast=0)
    for k in range(9):
        a = k * 2 * pi / 9
        p.light(ribbon([(42 + cos(a) * 5, 38 + sin(a) * 5), (42 + cos(a) * 10.4, 38 + sin(a) * 10.4)], (.5, .3)), -.3, .2)
    p.part(oval(42, 38, 5.6, 5.4), LIT, depth=4, line=0, cast=0, lift=.12)
    p.fill(oval(39.6, 35, 2, 1.6), HOT, .95)
    p.light(curve((30, 26), (40, 21), (52, 24), (44, 27), (34, 31)), .3, .6)
    return p


def cerberus() -> Portrait:
    """Cancerbero-1: tres cabezas y un solo turno."""
    p = Portrait()
    iron = "#8A96A8"
    p.part(curve((-6, 90, 1), (0, 66), (18, 54), (44, 52), (68, 58), (84, 74), (90, 90, 1)), DARK, depth=14)
    for x, y in ((14, 62), (40, 56), (64, 62)):
        p.part(curve((x - 7, y + 6, 1), (x, y - 10, 1), (x + 8, y + 4, 1)), "#C87440", depth=3, line=.8)

    def head(x, y, k, eye, tone):
        P = lambda *pts: curve(*((x + a * k, y + b * k, *rest) for a, b, *rest in pts))
        p.part(P((-14, -6), (-17, -30, 1), (-4, -14)), DARK, depth=4, cast=.2)
        p.part(P((-14, 10), (22, 12), (30, 16, 1), (22, 24), (-6, 22)), DARK, depth=6, cast=.2)
        p.part(P((-20, 8), (-18, -10), (-2, -18), (16, -10), (34, 2, 1), (35, 11, 1), (14, 14), (-10, 15)), tone, depth=9, cast=.26)
        for n in range(4):
            p.part(P((8 + n * 6, 11, 1), (12.6 + n * 6, 11, 1), (10.4 + n * 6, 18, 1)), "#F0ECDC", depth=1, line=.6, cast=.08)
        p.part(P((0, -8, 1), (14, -5), (18, 2, 1), (6, 4), (-2, 0)), INK, depth=2, line=.8, cast=.14)
        p.fill(P((3, -5), (13, -3), (15, 1), (5, 2)), eye, .8)
        p.dot(x + 6 * k, y - 4 * k, HOT, 2, 1)
        p.part(P((-4, -15), (1, -36, 1), (9, -12)), tone, depth=4, cast=.22)

    head(58, 24, .62, "#7AC8FF", "#6E7A90")
    head(18, 30, .66, "#FFE07A", "#7E8A9E")
    head(36, 54, 1, "#FF6A4A", iron)
    rivets(p, ((22, 60), (30, 46), (52, 58)))
    return p


def argument() -> Portrait:
    """El Último Argumento: seis hojas de metal que nunca terminan de cerrar."""
    p = Portrait()
    body, plate = "#6A5058", "#8A6468"
    p.part(curve((0, 10, 1), (84, 10, 1), (90, 40), (84, 78, 1), (0, 78, 1), (-6, 40)), body, depth=12, cast=.2)
    p.part(oval(42, 42, 37, 35), "#3A2A34", depth=8, cast=.3)
    p.part(oval(42, 42, 31, 29.6), INK, depth=4, line=.6, cast=0)
    for k in range(6):
        a = k * pi / 3 + .2
        pts = [(42 + cos(a) * 29, 42 + sin(a) * 27.6, 1), (42 + cos(a + pi / 3) * 29, 42 + sin(a + pi / 3) * 27.6, 1), (42 + cos(a + 1.95) * 8, 42 + sin(a + 1.95) * 7.6, 1)]
        p.part(curve(*pts), plate, depth=4, line=.8, cast=.16)
    p.fill(oval(42, 42, 7.4, 7), "#FF7A3A", .9)
    p.fill(oval(42, 42, 4.4, 4.2), LIT, .95)
    p.light(oval(42, 42, 16, 15), .22, 5)
    p.part(curve((10, 78, 1), (74, 78, 1), (68, 90, 1), (16, 90, 1)), DARK, depth=4, cast=.2)
    for k in range(6):
        p.fill(curve((18 + k * 8.4, 81, 1), (23 + k * 8.4, 81, 1), (23 + k * 8.4, 86, 1), (18 + k * 8.4, 86, 1)), "#FF6A4A" if k < 5 else "#4A2A34", .8)
    rivets(p, ((6, 18), (76, 18), (4, 68), (78, 68)))
    stitch(p, [(8, 30), (14, 26), (20, 22)], "#C87A5A", 2)
    return p


def sentinel() -> Portrait:
    """Ventanilla: dos ojos detrás de un vidrio rayado, y un cartel que alguien dio vuelta hace mucho."""
    p = Portrait()
    p.part(curve((0, 14, 1), (84, 14, 1), (88, 90, 1), (-4, 90, 1)), "#5E7A84", depth=10, cast=.2)
    p.part(curve((-6, 4, 1), (90, 4, 1), (90, 16, 1), (-6, 16, 1)), "#D87A3C", depth=5, cast=.24)
    p.part(curve((8, 22, 1), (76, 22, 1), (76, 58, 1), (8, 58, 1)), "#1C2A38", depth=4, cast=.26)
    for x, r in ((29, 9), (56, 8.4)):
        p.part(oval(x, 40, r, r), LIT, depth=6, line=.6, cast=.12)
        p.part(oval(x + 2, 41, 3.4, 4.2), INK, depth=2, line=0, cast=0)
        p.fill(oval(x + .6, 38.6, 1.3, 1.1), HOT, .95)
    p.light(curve((14, 24, 1), (26, 24, 1), (16, 56, 1), (10, 56, 1), (10, 40)), .18, .3)
    p.light(ribbon([(48, 25), (40, 55)], (.6, .6)), .3, .2)
    p.ink([(60, 28), (68, 36), (66, 44)], (.3, .6, .3), "#8AB0C0")
    p.part(curve((4, 60, 1), (80, 60, 1), (80, 67, 1), (4, 67, 1)), BRASS, depth=3, cast=.2)
    p.part(curve((22, 72, 1), (64, 72, 1), (64, 78, 1), (22, 78, 1)), INK, depth=2, line=.7, cast=.06)
    p.part(curve((34, 75, 1), (52, 75, 1), (51, 90, 1), (35, 90, 1)), PAPER, depth=2, line=.6, cast=.14)
    for y in (80, 84):
        p.fill(ribbon([(38, y), (48, y)], (.6, .6)), "#8A4A48", .4)
    rivets(p, ((3, 24), (79, 24), (2, 84), (80, 84)))
    return p


def siren() -> Portrait:
    """Altavoz: una boca y nada más."""
    p = Portrait()
    p.part(curve((34, 50, 1), (50, 50, 1), (56, 90, 1), (28, 90, 1)), STEEL, depth=6)
    for y in (60, 70, 80):
        p.fold([(32, y + 5), (42, y), (53, y - 4)], 1.2, .3)
    p.part(curve((-4, 34), (8, 28), (12, 46), (-2, 50)), "#6A4A86", depth=5)
    p.part(curve((6, 26), (30, 18), (72, 2), (78, 38), (74, 76), (32, 60), (8, 50)), "#8A62A8", depth=14, cast=.24)
    p.part(oval(66, 39, 17, 37), "#B08AC8", depth=6, cast=.2)
    p.part(oval(68, 39, 12.6, 31), INK, depth=5, line=.7, cast=.1)
    p.part(oval(69, 39, 6, 11), "#5E4A74", depth=5, line=.5, cast=0)
    p.fill(oval(68, 36, 2, 3), "#D8C0E8", .6)
    p.part(oval(22, 13, 6, 6), "#FF7A5A", depth=5, cast=.2)
    p.fill(oval(20, 11, 1.8, 1.4), HOT, .9)
    p.light(ribbon([(12, 30), (34, 23), (60, 14)], (1, 1.6, 1)), .24, .6)
    return p


def operator() -> Portrait:
    """Una operadora: el micrófono que dejó abierto y la taza que no terminó."""
    p = Portrait()
    p.part(curve((-4, 70, 1), (88, 66, 1), (88, 90, 1), (-4, 90, 1)), "#7A5A44", depth=6, cast=.1)
    p.part(curve((28, 80), (42, 74), (62, 78), (64, 86), (30, 88)), DARK, depth=5, cast=.24)
    p.part(ribbon([(46, 78), (44, 62), (40, 48)], (2.6, 2.4, 2.4)), STEEL, depth=3, cast=.16)
    p.part(curve((20, 16), (30, 4), (46, 4), (56, 16), (56, 40), (46, 52), (30, 52), (20, 40)), "#A8B4BE", depth=13, cast=.28)
    for y in (13, 20, 27):
        p.ink([(22, y), (38, y + 1.6), (54, y)], (.6, 1.2, .6), "#3A4658")
    p.part(curve((19, 32, 1), (57, 32, 1), (57, 38, 1), (19, 38, 1)), BRASS, depth=3, cast=.14)
    for x in (30, 38, 46):
        p.ink([(x, 40), (x, 49)], (.8, .6), "#3A4658")
    p.light(curve((24, 12), (30, 7), (32, 30), (26, 30)), .3, .5)
    p.part(curve((68, 58, 1), (84, 58, 1), (82, 78, 1), (70, 78, 1)), "#D8C8B0", depth=5, cast=.2)
    p.part(oval(76, 58, 8, 2.6), "#5A3A30", depth=1, line=.6, cast=0)
    lamp(p, 12, 70, 5, "#FF6A4A")
    return p


def child() -> Portrait:
    """Una niña: el grabador de la escuela, con una calcomanía y un dibujo pegado encima."""
    p = Portrait()
    p.part(curve((14, 24), (18, 8), (42, 2), (66, 8), (70, 24), (64, 25), (58, 13), (42, 9), (26, 13), (20, 25)), "#4A5468", depth=4, cast=.16)
    p.part(curve((2, 26, 1), (82, 24, 1), (84, 80, 1), (4, 82, 1)), "#E0A848", depth=10, cast=.26)
    p.part(curve((10, 34, 1), (74, 33, 1), (75, 58, 1), (11, 60, 1)), "#3A3444", depth=3, cast=.2)
    for x in (28, 57):
        p.part(oval(x, 46, 9, 9), PAPER, depth=4, line=.7, cast=.12)
        p.part(oval(x, 46, 3.6, 3.6), "#3A3444", depth=2, line=.5, cast=0)
        for a in range(3):
            p.fill(ribbon([(x + cos(a * 2.1) * 4, 46 + sin(a * 2.1) * 4), (x + cos(a * 2.1) * 8, 46 + sin(a * 2.1) * 8)], (.8, .8)), "#3A3444", .4)
    p.ink([(28, 37), (42, 35.6), (57, 37)], (.6, .8, .6), "#8A5A44")
    for k, c in enumerate(("#C85448", "#5E9A8A", "#5E7AB0", "#EFE8D4")):
        p.part(curve((14 + k * 11, 66, 1), (23 + k * 11, 66, 1), (23 + k * 11, 75, 1), (14 + k * 11, 75, 1)), c, depth=3, line=.7, cast=.2)
    star = [(70 + cos(k * pi / 5 - pi / 2) * (8 if k % 2 == 0 else 3.6), 68 + sin(k * pi / 5 - pi / 2) * (8 if k % 2 == 0 else 3.6), 1) for k in range(10)]
    p.part(curve(*star), "#F8E070", depth=2, line=.7, cast=.16)
    p.part(curve((48, 2, 1), (74, -2, 1), (78, 22, 1), (51, 26, 1)), PAPER, depth=2, cast=.24)   # El dibujo: ella, su hermano y un dron.
    for x, y, r, c in ((57, 11, 2.6, "#C85448"), (65, 13, 2, "#5E7AB0")):
        p.fill(oval(x, y, r, r), c, .4)
        p.fill(ribbon([(x, y + r), (x + .6, y + r + 6)], (1.2, 1)), c, .4)
    p.fill(oval(71, 6, 2.6, 2.4), "#4E9A90", .4)
    return p


def radio() -> Portrait:
    """Miri, por radio: el receptor de los Hacedores y una luz que se mueve cuando ella habla."""
    p = Portrait()
    p.part(ribbon([(70, 22), (78, 4), (82, -6)], (1.4, 1.1, .9)), EDGE, depth=2, cast=.06)
    p.part(curve((0, 24, 1), (82, 22, 1), (84, 84, 1), (0, 86, 1)), "#6E5444", depth=10, cast=.24)
    p.part(curve((5, 30, 1), (47, 29, 1), (47, 79, 1), (6, 80, 1)), "#3A2C28", depth=4, cast=.16)
    for y in range(35, 78, 6):
        p.ink([(9, y), (26, y + .8), (43, y)], (.8, 1.2, .8), "#A8845E")
    p.part(curve((52, 30, 1), (78, 29, 1), (79, 48, 1), (53, 49, 1)), "#F0D890", depth=4, cast=.2)
    pts = [(55 + k * 2.3, 40 + (0, -3, 4, -7, 6, -4, 3, -1, 0)[k]) for k in range(9)]
    p.ink(pts, [.8] * 9, "#B84A3A")
    for x in (59, 72):
        p.part(oval(x, 62, 5.4, 5.4), BRASS, depth=5, cast=.24)
        p.fill(ribbon([(x, 62), (x + 2, 58)], (.7, .7)), INK, .3)
    # Una pluma naranja enganchada en la perilla: no es de Miri, pero Rook pensó en ella.
    p.part(curve((66, 80), (70, 72), (80, 69, 1), (77, 78), (70, 83)), "#E08A3C", depth=3, cast=.18)
    lamp(p, 57, 76, 3.4, "#7AF0B0")
    return p


def tomas() -> Portrait:
    """El Buzo Sin Nombre: un casco con la luz de emergencia encendida. Adentro no hay nadie desde hace mucho."""
    p = Portrait()
    p.part(curve((-6, 90, 1), (0, 74), (16, 66), (66, 66), (82, 74), (90, 90, 1)), "#D8783A", depth=10)
    p.part(curve((8, 64), (24, 58), (60, 58), (76, 64), (72, 76), (42, 81), (12, 76)), BRASS, depth=6, cast=.26)
    p.part(oval(42, 35, 36, 34), "#E0E4E0", depth=20, cast=.28)
    p.part(oval(47, 37, 25, 24), BRASS, depth=6, cast=.24)
    glass = p.part(oval(47, 37, 20, 19.4), "#122434", depth=6, line=.7, cast=.1)
    p.fill(oval(49, 40, 10, 9.6), "#1E5460", 2, glass)
    p.fill(oval(49, 40, 5, 4.8), "#58B0A8", 1.4, glass)
    p.fill(oval(49, 40, 2.4, 2.2), "#EFFFF0", .8, glass)
    p.light(curve((33, 27), (42, 21), (50, 22), (40, 27), (35, 34)), .5, .6, glass)
    p.part(curve((30, 2, 1), (50, 1, 1), (52, 9, 1), (29, 10, 1)), RED, depth=3, cast=.2)
    p.fill(ribbon([(10, 24), (16, 13), (26, 7)], (.6, 1.6, .8)), "#D8783A", .4)
    for a in (.4, 1.2, 2, 2.8, 3.6, 4.4, 5.2, 6):
        rivets(p, ((46 + cos(a) * 22.6, 36 + sin(a) * 21.6),))
    p.ink([(56, 24), (62, 32), (61, 40)], (.3, .5, .2), "#5E7A88", glass)
    return p


if __name__ == "__main__":
    from PIL import Image
    group = (sibyl, cerberus, argument, sentinel, siren, operator, child, radio, tomas)
    ims = [f().image() for f in group]
    s = ims[0].width * 3
    sheet = Image.new("RGB", (5 * s, 2 * s), (44, 33, 70))
    for k, im in enumerate(ims):
        big = im.resize((s, s), 0)
        sheet.paste(big, (k % 5 * s, k // 5 * s), big)
    sheet.save("/tmp/faces11.png")
