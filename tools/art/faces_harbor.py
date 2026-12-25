"""Retratos del agua: Puerto Salvia y su gente."""
from math import cos, pi, sin

from anatomy import bags, brow, eyes, grime, line, mouth, nose, patch, shoulders, worried
from brush import Portrait, curve, oval, ribbon


def fermin() -> Portrait:
    """Capibara: trabajó en Crisol y se le nota. Una quemadura en el pómulo y ninguna prisa."""
    p = Portrait()
    fur, dark, coat, scarf = "#96704C", "#523A32", "#66744A", "#B4683A"
    p.part(curve((-8, 90, 1), (-6, 68), (10, 58), (60, 60), (76, 70), (84, 90, 1)), coat, depth=16)
    p.part(curve((4, 90, 1), (6, 66), (14, 50), (36, 54), (54, 62), (58, 90, 1)), fur, depth=14, lift=-.12)          # Cuello corto y grueso
    p.part(curve((40, 20), (41, 12), (47, 9), (52, 13), (51, 22)), dark, depth=3)
    # Cabeza larga y cuadrada, casi de perfil: la frente y el hocico van en una sola línea.
    face = p.part(curve((11, 44), (15, 29), (27, 20), (42, 18), (56, 21), (69, 25), (77, 29, 1), (80, 37), (80, 50), (76, 58), (64, 62), (46, 65), (28, 66), (15, 58)), fur, depth=16, cast=.24)
    p.fill(curve((68, 25), (77, 29, 1), (80, 37), (80, 50), (76, 58), (69, 60), (66, 48), (66, 34)), dark, .5, face)
    p.light(curve((38, 19), (56, 22), (70, 27), (66, 30), (48, 25)), .12, .6, face)
    p.light(curve((22, 48), (40, 47), (56, 50), (52, 56), (30, 58)), -.09, .9, face)
    p.fuzz(face, 20, 170, 4, .1)
    p.strands([[(17, 40), (24, 38), (32, 41)], [(16, 50), (26, 49), (36, 52)], [(22, 58), (34, 57), (46, 60)]], 1.1, .14)
    p.part(curve((71, 31), (75, 30), (77, 34), (74, 37), (71, 35)), "#1E1420", depth=2, line=.4, cast=0)
    mouth(p, (80, 50), (57, 55), "down", "#2A181C", .7)
    p.fold([(72, 40), (71, 46), (74, 51)], .8, .2)
    for x, y in ((66, 46), (69, 44), (65, 50), (69, 49)):
        p.dot(x, y, "#2E2024")
    # Quemadura vieja del horno, en la quijada: tiras de piel sin pelo.
    for path in ([(26, 60), (34, 55), (40, 48)], [(33, 62), (40, 56), (45, 50)], [(41, 62), (46, 57), (48, 53)]):
        p.fill(ribbon(path, (.3, 1.1, .3)), "#6E4238", .5, face)
    p.part(curve((22, 27), (17, 18), (22, 11), (30, 12), (34, 20), (30, 28)), dark, depth=4, cast=.22)
    p.fill(curve((24, 24), (22, 18), (26, 15), (30, 19), (28, 25)), "#8A5E52", .46)
    # Ojo chico y alto, con el párpado a medio bajar.
    p.fill(oval(50, 33, 7, 5.4), dark, .36, face)
    p.map(45, 29, ["..kkkkkk..", ".KKKKKKKKK", "KKSSSSSSKK", ".KWDPPDIK.", ".KWDPPDIK.", "..kIDDIk.."],
          {"K": "#1C1018", "k": "#382622", "S": "#6E4E3A", "W": "#E8D8BC", "D": "#4A2A1C", "P": "#140C12", "I": "#8A5A30"})
    p.dot(49, 32, "#FFF4DC")
    bags(p, (46, 38, 9), clip=face)
    p.fold([(44, 27), (50, 25.4), (57, 27.6)], 1, .2, .1)
    p.part(curve((-4, 72), (10, 63), (32, 69), (54, 65), (64, 69), (60, 79), (38, 84), (10, 82), (-4, 82)), scarf, depth=8, cast=.3)
    p.fold([(-2, 76), (28, 79), (60, 73)], 1.4, .28)
    p.fold([(10, 68), (32, 74), (54, 69)], 1, .2)
    patch(p, 14, 72, 9, 8, "#8E6A44")
    return p


def amparo() -> Portrait:
    """Coneja de orejas caídas: cocina, cuida y dice las cosas una sola vez."""
    p = Portrait()
    fur, pale, dress, apron = "#C88A54", "#F8E8D0", "#B05A6C", "#F0E8D6"
    p.part(curve((54, 26), (62, 22), (70, 30), (74, 46), (72, 60), (66, 62), (62, 50), (58, 38)), fur, depth=5, lift=-.05)
    shoulders(p, dress, 70, 2, 78, 7)
    p.part(curve((26, 72), (40, 76), (58, 72), (60, 90, 1), (26, 90, 1)), apron, depth=6)
    p.fold([(34, 78), (36, 84), (34, 90)], 1, .16)
    p.fold([(50, 78), (50, 84), (52, 90)], 1, .16)
    p.part(curve((28, 60), (44, 66), (56, 62), (58, 72), (44, 78), (28, 74)), pale, depth=6, lift=-.08)
    face = p.part(curve((20, 40), (26, 26), (40, 19), (54, 23), (61, 32), (66, 42), (69, 49), (66, 57), (56, 63), (42, 65), (28, 61), (21, 52)), fur, depth=16, cast=.24)
    p.fill(curve((48, 54), (55, 46), (66, 44), (69, 50), (65, 57), (56, 63), (46, 63)), pale, .72, face)
    p.fill(curve((51, 22), (57, 26), (64, 42), (58, 44), (52, 32)), pale, .7, face)
    grime(p, face, (36, 53, 4.6, 1.8, -10), amount=-.18)
    p.fuzz(face, 80, 60, 3, .07)
    p.part(curve((14, 24), (30, 13), (50, 14), (60, 23), (58, 28), (46, 23), (30, 27), (18, 34)), "#E8D49A", depth=6, cast=.2)   # Pañuelo de cocina
    p.fold([(20, 28), (34, 19), (56, 22)], 1, .22)
    for x, y in ((28, 20), (37, 17), (46, 18), (53, 22), (23, 26)):
        p.dot(x, y, "#C85A50", 2, 2)
    p.part(curve((28, 26), (18, 22), (8, 32), (3, 50), (3, 68), (10, 76), (18, 72), (21, 56), (28, 40)), fur, depth=8, cast=.28)
    p.part(curve((20, 32), (12, 40), (8, 54), (8, 66), (13, 68), (16, 54), (22, 42)), "#EBB09C", depth=5, line=.4, cast=.06, lift=-.05)
    p.strands([[(24, 30), (18, 44), (16, 62)]], .9, -.12)
    nose(p, 68, 47, 2, 1.6, "#C86A74", 20)
    mouth(p, (68, 49), (55, 55.4), "down", "#7A4438")
    worried(p, (47, 28.4), (55, 28.8), "#6E4028", 1)
    bags(p, (38, 41, 9), (56, 41, 6), clip=face)
    eyes(p, "kind", (37, 33), (55, 33), "#5A9A5A", "#96603A")
    return p


def beto() -> Portrait:
    """Erizo de siete años: púas para todos lados, un diente menos y ropa que fue de otro."""
    p = Portrait()
    spine, tip, skin, coat, scarf = "#5E4638", "#C8AC82", "#D8B28A", "#A87E3E", "#417E7A"
    p.part(curve((6, 90, 1), (12, 80), (26, 74), (54, 74), (68, 80), (74, 90, 1)), coat, depth=8)
    p.part(curve((26, 58), (46, 60), (54, 68), (54, 82), (26, 82), (22, 68)), skin, depth=8, lift=-.14)              # Cuello
    # Púas por capas, de atrás hacia delante. Las de abajo caen sobre la nuca.
    for ring, (cx, cy, r, n, long) in enumerate(((36, 39, 23, 14, 11), (37, 40, 17, 11, 11), (39, 41, 11, 9, 11))):
        for i in range(n):
            a = pi * (.56 + i / (n - 1) * 1.16) + ring * .06
            x, y, dx, dy = cx + cos(a) * r, cy + sin(a) * r, cos(a), sin(a)
            p.part(curve((x - dy * 4, y + dx * 4, 1), (x + dx * long, y + dy * long, 1), (x + dy * 4, y - dx * 4, 1), (x - dx * 5, y - dy * 5)), spine, depth=3, line=.6, cast=.12)
            p.fill(curve((x + dx * long * .55 - dy * 1.6, y + dy * long * .55 + dx * 1.6, 1), (x + dx * (long - .8), y + dy * (long - .8), 1), (x + dx * long * .55 + dy * 1.6, y + dy * long * .55 - dx * 1.6, 1)), tip, .6)
    face = p.part(curve((27, 44), (31, 33), (44, 29), (55, 32), (62, 39), (70, 46), (75, 50), (72, 54), (60, 59), (47, 63), (35, 61), (28, 54)), skin, depth=13, cast=.26)
    p.fill(curve((47, 55), (57, 48), (68, 46), (74, 50), (70, 55), (58, 59), (49, 61)), "#EBD4B0", .64, face)
    # La frente termina en púas cortas, no en pelo.
    for x, y, a in ((31, 39, 2.5), (35, 35, 2.2), (40, 32, 1.9), (46, 31, 1.7), (52, 32, 1.45)):
        dx, dy = cos(a), sin(a)
        p.part(curve((x - 3.6, y - 3), (x + 3.6, y - 3), (x + dx * 5 + 1, y + dy * 6, 1)), spine, depth=3, line=.6, cast=.12)
    p.part(curve((23, 49), (19, 42), (22, 36), (29, 36), (32, 43), (28, 50)), "#B88E6C", depth=4, cast=.2)
    p.fill(oval(25.6, 43, 2.6, 3.4), "#C88478", .5)
    grime(p, face, (40, 55, 5, 2, -14), (33, 50, 2.6, 1.4, 20), amount=-.24)
    nose(p, 74, 48.4, 2.5, 2.1, "#2A1C26")
    mouth(p, (71, 52), (57, 57), "down", "#6A4034")
    p.dot(63, 56, "#F4ECDC", 2, 2)
    # Curita en el hocico.
    p.part(ribbon([(60, 41.6), (66, 46)], (1.9, 1.9)), "#E4D0A8", depth=1.6, line=.5, cast=.05)
    p.dot(63, 43, "#A88A68", 1, 2)
    worried(p, (47, 35), (54, 35.4), "#3E2C24", .9)
    eyes(p, "keen", (37, 38), (54, 38), "#5E8A50", "#8E6A4C")
    bags(p, (38, 49, 9), (55, 48, 6), clip=face)
    p.part(curve((14, 74), (24, 65), (40, 69), (56, 65), (64, 70), (58, 79), (36, 83), (16, 81)), scarf, depth=7, cast=.3)
    p.fold([(18, 76), (38, 78), (60, 72)], 1.2, .26)
    p.fold([(24, 69), (40, 73), (56, 69)], .9, .2)
    patch(p, 44, 72, 8, 7, "#6E8E60")
    return p


def celia() -> Portrait:
    """Panda roja: pañuelo, cejas blancas y tres trabajos a la vez."""
    p = Portrait()
    fur, pale, dark, coat, scarf, cloth = "#C4552E", "#FFF0DC", "#4E2A2C", "#4A8294", "#E8C458", "#5AA0A8"
    p.part(curve((50, 28), (54, 14), (62, 7), (69, 13), (69, 26), (62, 35)), pale, depth=4)
    p.part(curve((55, 27), (58, 17), (62, 13), (65, 18), (64, 27)), dark, depth=3, line=.4)
    shoulders(p, coat, 72, 6, 76, 7)
    p.part(curve((24, 58), (48, 62), (52, 78), (24, 80)), dark, depth=8, lift=-.04)
    face = p.part(curve((14, 48), (19, 35), (33, 27), (50, 28), (60, 35), (66, 45), (71, 51), (70, 57), (60, 62), (48, 66), (40, 71, 1), (35, 66), (24, 71, 1), (24, 63), (12, 63, 1), (17, 55)), fur, depth=16, cast=.24)
    p.fill(curve((45, 58), (53, 50), (67, 48), (71, 53), (69, 58), (60, 62), (48, 66), (42, 64)), pale, .74, face)
    p.fill(curve((22, 52), (30, 48), (36, 52), (35, 60), (26, 64), (17, 61)), pale, .72, face)
    p.fill(curve((33, 38), (40, 33.6), (47, 36), (40, 39.6)), pale, .74, face)
    p.fill(curve((55, 36), (60, 34.6), (64, 38), (59, 39.6)), pale, .74, face)
    p.fill(ribbon([(41, 48), (43, 55), (40, 63)], (1.2, 2.2, 1.4)), dark, .5, face)     # Lágrimas oscuras
    p.fuzz(face, 70, 80, 3.4, .08)
    p.part(curve((14, 78), (26, 70), (42, 75), (58, 69), (66, 73), (58, 82), (38, 86), (18, 85)), scarf, depth=6, cast=.3)
    p.fold([(18, 80), (38, 81), (62, 75)], 1.2, .26)
    p.part(curve((16, 40), (8, 30), (10, 14), (20, 9), (31, 18), (36, 31), (28, 40)), pale, depth=6, cast=.24)
    p.part(curve((20, 36), (14, 28), (16, 18), (21, 16), (28, 23), (30, 32), (25, 37)), dark, depth=4, line=.4, cast=.06)
    p.strands([[(21, 35), (19, 28), (20, 20)], [(26, 35), (25, 28), (23, 21)]], .8, .3)
    # Pañuelo anudado sobre la frente.
    p.part(curve((27, 34), (34, 23), (48, 20), (59, 27), (64, 35), (52, 31), (40, 31), (30, 38)), cloth, depth=5, cast=.22)
    p.fold([(32, 32), (44, 25), (60, 31)], 1, .24)
    p.part(curve((28, 34), (20, 31), (13, 36, 1), (18, 40), (27, 39)), cloth, depth=3)
    p.part(curve((28, 37), (24, 42), (23, 50, 1), (30, 46), (31, 40)), cloth, depth=3)
    p.part(oval(29, 36, 2.8, 2.8), cloth, depth=3, line=.7)
    nose(p, 70, 49.4, 2.6, 2, "#33202A")
    mouth(p, (70, 52.6), (54, 58.8), "down", "#6A3230")
    eyes(p, "keen", (36, 41), (55, 41), "#C08A34", "#6A2E2A")
    return p


def ramona() -> Portrait:
    """Loba marina: la cocinera del puerto. Bigotes, pañuelo y ningún apuro por agradar."""
    p = Portrait()
    hide, pale, shirt, apron, cloth = "#74686E", "#B0A09C", "#C85E48", "#F2EAD8", "#D8483E"
    p.part(curve((-8, 90, 1), (-4, 72), (8, 60), (66, 60), (80, 72), (86, 90, 1)), shirt, depth=14)
    p.part(curve((4, 78), (8, 52), (18, 36), (40, 40), (54, 54), (60, 70), (48, 80), (22, 82)), hide, depth=15, lift=-.1)
    p.fold([(16, 70), (32, 74), (52, 68)], 1.4, .18, .1)
    p.fold([(20, 63), (34, 66), (48, 61)], 1.2, .16, .1)
    p.part(curve((14, 80), (30, 77), (50, 77), (64, 80), (66, 90, 1), (12, 90, 1)), apron, depth=5)
    face = p.part(curve((14, 38), (18, 22), (34, 12), (50, 14), (60, 24), (68, 31), (77, 36), (79, 45), (75, 53), (62, 56), (50, 58), (34, 58), (20, 52)), hide, depth=17, cast=.22)
    p.fill(curve((54, 42), (62, 36), (74, 35), (79, 44), (75, 53), (62, 56), (54, 53)), pale, .62, face)
    p.light(curve((44, 24), (56, 26), (66, 34), (56, 36)), .1, .6, face)
    p.part(oval(24, 42, 3.4, 5, -30), "#574C54", depth=3, cast=.2)                    # Orejita
    nose(p, 77, 36, 3.8, 3, "#241A26", 14)
    mouth(p, (77, 45), (51, 49.4), "down", "#33242E", .65)
    for x, y in ((62, 41), (66, 40), (64, 44), (69, 43), (60, 45)):
        p.dot(x, y, "#5A4C54")
    for y, up in ((41, -.2), (43.4, .2), (46, .6)):
        line(p, [(70, y), (77, y + up * 5), (83, y + up * 12 + 1)], "#D8CEC4")
    # Pañuelo rojo.
    p.part(curve((13, 34), (17, 17), (32, 7), (48, 8), (58, 17), (62, 26), (50, 22), (34, 24), (20, 34)), cloth, depth=11, cast=.24)
    p.fold([(18, 28), (30, 14), (50, 12)], 1.3, .24)
    p.fold([(20, 32), (36, 20), (58, 21)], 1, .2)
    p.part(curve((16, 30), (6, 28), (-2, 34, 1), (4, 40), (15, 36)), cloth, depth=4)
    p.part(curve((15, 34), (8, 40), (6, 50, 1), (15, 47), (19, 38)), cloth, depth=4)
    p.part(oval(17, 33, 3.4, 3.4), cloth, depth=3, line=.7)
    for x, y in ((28, 16), (38, 11), (47, 15), (36, 19), (24, 25), (55, 20)):
        p.dot(x, y, "#FFF0D8", 2, 2)
    brow(p, [(37, 27), (43, 26.4), (49, 29.6)], "#33262E", 1.2)
    brow(p, [(57, 29), (61, 27), (65, 28.6)], "#33262E", 1)
    eyes(p, "small", (41, 30), (59, 30), "#5A3A3A", "#574A52")
    return p


def curl(p: Portrait, x, y, r, clip):
    """Un rulo de lana: sombra en espiral con su filo de luz."""
    p.light(ribbon([(x - r, y), (x - r * .3, y - r * .8), (x + r * .7, y - r * .3), (x + r * .4, y + r * .6), (x - r * .3, y + r * .3)], (.3, .8, .9, .7, .2)), -.24, .2, clip)
    p.light(ribbon([(x - r * .8, y + 1), (x - r * .2, y - r * .5), (x + r * .4, y - r * .1)], (.2, .5, .2)), .14, .3, clip)


def tobias() -> Portrait:
    """Carnero viejo de mar: cuernos en espiral, gorra azul y la misma historia desde hace cuarenta años."""
    p = Portrait()
    wool, face_, horn, hat, coat = "#EDE6D8", "#8E7C70", "#B89868", "#46607A", "#5C6C5C"
    shoulders(p, coat, 68, -2, 82, 7)
    # Vellón: una sola masa con el borde en rulos, no bolas sueltas.
    fleece = p.part(curve((2, 44), (6, 36), (16, 34), (30, 40), (40, 52), (52, 58), (62, 62), (66, 70), (60, 77), (52, 76), (48, 82), (38, 80), (32, 85), (22, 80), (14, 80), (9, 72), (2, 70), (4, 60), (-1, 53)), wool, depth=13)
    for x, y in ((10, 46), (8, 58), (16, 66), (18, 54), (27, 60), (26, 73), (37, 68), (47, 73), (55, 68), (36, 58), (44, 63), (15, 75)):
        curl(p, x, y, 4.2, fleece)
    face = p.part(curve((28, 32), (34, 22), (48, 20), (57, 26), (63, 36), (72, 44), (76, 50), (74, 57), (64, 60), (53, 58), (42, 56), (32, 48)), face_, depth=13, cast=.24)
    p.fill(curve((60, 46), (68, 42), (76, 49), (74, 57), (64, 60), (58, 56)), "#B09C8C", .6, face)
    p.light(curve((52, 26), (59, 34), (70, 45), (64, 45), (55, 36)), .12, .5, face)
    for path in ([(38, 45), (42, 48), (42, 53)], [(34, 42), (37, 47), (36, 51)], [(44, 24), (50, 24), (55, 27)]):
        p.fold(path, .8, .2, .1)
    # Barba de lana, con los mismos rulos.
    beard = p.part(curve((40, 54), (50, 57), (62, 58), (70, 58), (71, 64), (66, 70), (61, 71), (57, 77), (50, 73), (44, 70), (40, 62)), wool, depth=7, cast=.24)
    for x, y in ((47, 61), (55, 63), (63, 63), (52, 69), (60, 68)):
        curl(p, x, y, 3.4, beard)
    # Cuerno en espiral.
    p.part(curve((24, 22), (12, 22), (4, 34), (6, 48), (18, 55), (31, 50), (35, 39), (28, 31), (20, 34), (19, 41), (25, 43, 1), (24, 38), (29, 40), (24, 47), (15, 44), (13, 35), (20, 28), (32, 28)), horn, depth=6, cast=.28)
    for a, b in (((13, 22), (17, 29)), ((6, 31), (14, 35)), ((6, 43), (14, 42)), ((13, 52), (18, 45)), ((25, 53), (24, 47)), ((33, 45), (28, 42))):
        p.fold([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b], .8, .3, .14)
    # Gorra de marinero.
    p.part(curve((22, 24), (20, 12), (34, 4), (52, 5), (62, 12), (60, 21), (42, 24)), hat, depth=8, cast=.2)
    p.fold([(24, 14), (38, 9), (56, 10)], 1, .2)
    p.part(curve((24, 22), (40, 19), (58, 19), (58, 25), (42, 26), (26, 28)), "#33465A", depth=2.4, line=.6, cast=.1)
    p.part(curve((40, 25), (56, 22), (70, 26), (71, 30, 1), (56, 29), (42, 30)), "#2A2C38", depth=2.6, cast=.34)
    p.part(oval(50, 17, 3.6, 3.6), "#E0B850", depth=2, line=.6)
    p.dot(50, 15, "#46607A", 1, 5)
    p.dot(48, 18, "#46607A", 5, 1)
    nose(p, 75, 49.6, 2.4, 2, "#4A3638", 26)
    mouth(p, (75, 55), (60, 58), "down", "#4E3C3A")
    brow(p, [(38, 34), (45, 30), (53, 33)], wool, 1.8)
    brow(p, [(57, 33), (61, 31), (66, 34)], wool, 1.5)
    eyes(p, "tired", (41, 34), (57, 34), "#5A8AA8", "#6A5A52")
    return p
