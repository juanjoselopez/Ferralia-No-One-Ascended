"""Retratos de la casa Vantorre."""
from math import cos, pi, sin

from anatomy import brow, eyes, line, shoulders
from brush import Portrait, curve, oval, ribbon


def hipolito() -> Portrait:
    """Kiwi: veintidós años subiendo flores. Una le quedó en la gorra."""
    p = Portrait()
    fur, cap_, gold = "#8A6448", "#3E5A7A", "#D8B052"
    shoulders(p, "#4E6E8E", 70, 0, 84, 6)
    p.part(curve((26, 66, 1), (40, 78), (56, 66, 1), (60, 78), (42, 86), (22, 78)), "#E8DCC0", depth=4)
    face = p.part(curve((14, 44), (16, 26), (30, 17), (48, 18), (58, 30), (59, 46), (50, 60), (34, 65), (20, 58)), fur, depth=16, cast=.26)
    p.fuzz(face, 30, 70, 5, .16)
    p.strands([[(20, 34), (24, 44), (23, 54)], [(30, 44), (33, 54), (31, 62)], [(42, 48), (44, 56), (42, 62)], [(26, 28), (30, 36), (30, 42)]], 1, -.2)
    p.part(curve((54, 40), (66, 45), (84, 56, 1), (83, 58, 1), (66, 52), (53, 50)), "#EAD6B0", depth=4, cast=.2)
    p.ink([(55, 46), (68, 49), (82, 57)], (.4, .5, .2), "#8A6A4A")
    p.dot(76, 53, "#5E4430", 2, 1)
    p.part(curve((10, 30), (12, 10), (30, 2), (52, 6), (60, 24), (36, 22)), cap_, depth=9, cast=.24)
    p.part(curve((12, 28), (34, 21), (60, 22), (72, 29, 1), (58, 31), (36, 29), (14, 34)), "#22304A", depth=3, cast=.24)
    p.part(oval(42, 14, 5, 5), gold, depth=3, line=.6)
    for k in range(5):
        a = k * 2 * pi / 5
        p.part(oval(17 + cos(a) * 4, 14 + sin(a) * 4, 3, 3), "#E86A7A", depth=2, line=.5, cast=.08)
    p.part(oval(17, 14, 2.4, 2.4), "#F8D870", depth=2, line=.4, cast=0)
    eyes(p, "bead", (43, 36), None, "#3A2A20", fur)
    brow(p, [(40, 33), (45, 31), (50, 33)], "#5E4430", 1)
    return p


def eusebio() -> Portrait:
    """Camaleón: hoy le tocó el color de los azulejos. El ojo mira para otro lado, por cortesía."""
    p = Portrait()
    skin, pale, coat = "#6EA8A0", "#C8E4D0", "#2E3040"
    shoulders(p, coat, 70, -2, 84, 6)
    p.part(curve((36, 62), (52, 62), (54, 90, 1), (34, 90, 1)), "#F4F0E8", depth=5)
    p.part(curve((34, 70, 1), (44, 75), (54, 70, 1), (54, 80, 1), (44, 76), (34, 80, 1)), "#22222E", depth=3, line=.7)
    p.part(curve((8, 52), (10, 14, 1), (24, 4, 1), (42, 14), (56, 26), (40, 50), (22, 60)), skin, depth=9, cast=.2)
    for a, b in (((14, 48), (15, 18)), ((22, 46), (24, 10)), ((32, 40), (36, 14))):
        p.fold([a, ((a[0] + b[0]) / 2 - 2, (a[1] + b[1]) / 2), b], 1.1, .2)
    face = p.part(curve((18, 44), (24, 28), (42, 22), (60, 28), (74, 40), (78, 50), (70, 58), (50, 64), (30, 62), (20, 54)), skin, depth=13, cast=.26)
    p.fill(curve((34, 58), (56, 54), (77, 50), (72, 59), (50, 65), (34, 62)), pale, .6, face)
    for x, y, r in ((28, 40, 2.6), (34, 32, 2), (30, 52, 2.4), (62, 38, 1.8), (24, 24, 2.4), (16, 32, 2)):
        p.fill(oval(x, y, r, r), pale, .4)
    p.ink([(76, 51), (64, 54), (50, 55), (42, 51)], (.4, .7, .6, .2), "#2E5A58")
    p.part(oval(51, 36, 13, 12.4), skin, depth=9, cast=.24)
    p.part(oval(53, 35, 8.4, 8), pale, depth=5, line=.6, cast=.1)
    p.part(oval(57, 33, 4, 4.2), "#1C1420", depth=2, line=.4, cast=0)
    p.fill(oval(55.6, 31.4, 1.4, 1.2), "#FFFFFF", .9)
    p.dot(73, 44, "#2E5A58", 2, 1)
    return p


def perpetua() -> Portrait:
    """Gansa: ama de llaves. Todo lo que cierra lo cierra por el bien de alguien."""
    p = Portrait()
    white, bill, dress, gold = "#EDE8E0", "#E8943A", "#4A5268", "#C8A048"
    shoulders(p, dress, 74, 2, 80, 6)
    p.part(curve((26, 50), (48, 50), (52, 78), (24, 80)), white, depth=10, lift=-.06)
    p.part(curve((18, 74), (28, 66, 1), (40, 73), (52, 66, 1), (60, 74), (40, 84)), "#F8F4EC", depth=4)
    p.part(oval(40, 78, 4, 4), gold, depth=3, line=.7)
    p.part(oval(18, 13, 15, 12), "#A8AEB8", depth=10, cast=.24)
    p.strands([[(8, 10), (18, 5), (30, 10)], [(8, 18), (18, 14), (28, 18)]], 1.1, .2)
    face = p.part(curve((14, 36), (18, 20), (34, 12), (50, 18), (58, 32), (54, 48), (40, 58), (24, 54), (15, 46)), white, depth=15, cast=.26)
    p.part(curve((12, 26), (22, 12), (38, 8), (52, 16), (42, 17), (28, 21), (18, 32)), "#A8AEB8", depth=7, cast=.2)
    p.part(curve((53, 30), (66, 33), (82, 42), (80, 48), (64, 47), (52, 45)), bill, depth=7, cast=.24)
    p.part(curve((53, 44), (68, 47), (77, 50), (64, 54), (53, 50)), "#C87428", depth=4, cast=.16)
    p.ink([(54, 43), (68, 45), (80, 47)], (.5, .6, .3), "#8A4A20")
    p.dot(62, 36, "#8A4A20", 3, 1)
    eyes(p, "tired", (36, 28), None, "#5A6A84", "#CFC8C0")
    for x, r in ((42, 9.4),):
        ring = [(x + cos(k * pi / 12) * r, 33 + sin(k * pi / 12) * r) for k in range(25)]
        line(p, ring, gold)
    line(p, [(33, 33), (24, 30), (18, 31)], gold)
    brow(p, [(33, 24), (40, 21.6), (47, 25)], "#8A909C", 1.4)
    return p


def meridian() -> Portrait:
    """MERIDIAN: un ojo perfecto. No parpadea porque nunca le hizo falta."""
    p = Portrait()
    p.part(curve((-6, -6, 1), (90, -6, 1), (90, 90, 1), (-6, 90, 1)), "#5E5A8A", depth=4)
    for r, c in ((41, "#7A76A4"), (37, "#4A4674")):
        p.part(oval(42, 42, r, r), c, depth=5, cast=.2)
    for k in range(24):
        a = k * pi / 12
        p.fill(ribbon([(42 + cos(a) * 34, 42 + sin(a) * 34), (42 + cos(a) * 37, 42 + sin(a) * 37)], (.8, .8)), "#E8C060", .6)
    p.part(oval(42, 42, 31, 31), "#ECE8F6", depth=18, cast=.26)
    p.part(oval(42, 42, 20, 20), "#C8C0E4", depth=6, line=.7, cast=.14)
    p.part(oval(42, 42, 14, 14), "#FFE8A8", depth=9, line=.6, cast=.1)
    p.fill(oval(42, 42, 7, 7), "#FFFFFF", .95)
    p.part(oval(42, 42, 3.2, 3.2), "#6A5AA0", depth=2, line=.4, cast=0)
    p.light(curve((20, 30), (28, 18), (42, 14), (32, 22), (24, 34)), .5, .5)
    return p


def stranger() -> Portrait:
    """Capucha empapada y nada más: la luz del farol le llega desde abajo y no alcanza a decir quién es."""
    p = Portrait()
    cloth, dark, blue = "#36485A", "#10141E", "#7ADCF4"
    shoulders(p, cloth, 62, -4, 86, 6)
    p.part(curve((14, 66), (10, 40), (18, 18), (36, 6), (54, 8), (68, 22), (72, 44), (66, 64), (44, 74), (24, 74)), cloth, depth=16, cast=.26)
    for a in ([(16, 60), (15, 40), (24, 20)], [(26, 70), (20, 50), (28, 26)], [(64, 60), (68, 44), (62, 24)]):
        p.fold(a, 1.4, .26)
    hole = p.part(curve((32, 62), (28, 42), (36, 24), (50, 18), (62, 28), (66, 44), (60, 60), (46, 66)), dark, depth=3, cast=.1, lift=-.1)
    p.light(curve((34, 60), (46, 54), (60, 58), (50, 66), (40, 66)), .5, .7, hole)
    for x, y in ((43, 40), (57, 39)):
        p.dot(x, y, blue, 3, 2)
        p.dot(x + 1, y, "#F4FFFF")
    for x, y in ((20, 76), (34, 80), (60, 74), (70, 70), (26, 68), (52, 82)):
        p.dot(x, y, "#A8D8E8", 1, 3)
    p.part(oval(44, 84, 9, 8), blue, depth=8, line=.6, cast=0)
    p.fill(oval(44, 83, 4, 4), "#F4FFFF", .95)
    return p


if __name__ == "__main__":
    from PIL import Image
    sheet = Image.new("RGB", (4 * 252, 252), (44, 33, 70))
    for k, f in enumerate((hipolito, eusebio, perpetua, meridian)):
        big = f().image().resize((252, 252), 0)
        sheet.paste(big, (k * 252, 0), big)
    sheet.save("/tmp/faces12.png")
