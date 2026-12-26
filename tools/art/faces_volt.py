"""Retratos de la Central: los que no duermen, los que no paran y el que no apaga nunca la luz."""
from math import cos, pi, sin

from anatomy import bags, brow, eyes, grime, line, mouth, nose, shoulders
from brush import Portrait, curve, oval, ribbon


def nela() -> Portrait:
    """Fenec: las orejas de Pip sin fuerza para sostenerse, pañuelo de caldera y sueño de once años."""
    p = Portrait()
    fur, pale, coat, cloth = "#DDB27C", "#F8E8CC", "#4A6478", "#B8504A"
    p.part(curve((50, 40), (57, 22), (70, 10), (81, 9, 1), (79, 22), (72, 35), (62, 43)), fur, depth=7)
    p.part(curve((57, 38), (62, 25), (71, 16), (77, 13, 1), (75, 24), (69, 33), (63, 39)), "#DC9C88", depth=5, line=.5, lift=-.06)
    shoulders(p, coat, 73, 8, 78, 7)
    p.part(curve((24, 72), (38, 78), (54, 76), (62, 80), (58, 90, 1), (20, 90, 1)), "#D8D0BC", depth=5, cast=.2)
    p.part(ribbon([(17, 90), (22, 78), (28, 70)], (2.4, 2.4, 2)), "#7A5234", depth=2, cast=.2)
    # Orejas caídas hacia atrás: la izquierda, casi en horizontal.
    p.part(curve((30, 42), (17, 42), (3, 34), (-3, 22, 1), (8, 20), (24, 25), (38, 36)), fur, depth=8, cast=.26)
    p.part(curve((28, 39), (17, 38), (6, 31), (3, 25, 1), (11, 24), (23, 28), (33, 36)), "#E0A28E", depth=6, line=.5, cast=.1)
    p.strands([[(27, 39), (18, 34), (10, 28)], [(31, 38), (24, 32), (15, 26)]], 1.1, .3)
    face = p.part(curve((23, 48), (27, 37), (40, 32), (54, 35), (62, 43), (67, 51), (72, 57), (69, 63), (58, 67), (44, 69), (36, 74, 1), (33, 67), (24, 69, 1), (26, 61), (19, 61, 1), (22, 54)), fur, depth=14, cast=.24)
    p.fill(curve((42, 63), (52, 57), (67, 55), (70, 61), (59, 67), (44, 69), (36, 71), (30, 65)), pale, .72, face)
    # Pañuelo atado atrás, con hollín.
    p.part(curve((22, 44), (25, 33), (38, 26), (53, 28), (62, 40), (52, 37), (38, 36), (28, 40)), cloth, depth=7, cast=.24)
    p.fold([(28, 38), (38, 32), (54, 34)], 1, .22)
    p.part(curve((23, 41), (12, 47), (8, 56, 1), (16, 53), (24, 47)), cloth, depth=3, cast=.18)
    for x, y in ((33, 32), (42, 29), (51, 32), (38, 35)):
        p.dot(x, y, "#F0D8B0", 2, 2)
    # Un mechón que ya no vuelve a su lugar.
    p.part(curve((46, 34), (52, 40), (58, 48, 1), (50, 45), (43, 38)), fur, depth=3, cast=.18, lift=.05)
    grime(p, face, (30, 59, 5, 2.4, 20), (60, 48, 3.4, 1.6, -20), (47, 64, 3, 1.4, 10))
    nose(p, 71, 56, 2.4, 1.9, "#4A2A30")
    mouth(p, (70, 59.4), (58, 63), "flat", "#6A3A34")
    bags(p, (37, 55, 11), (57, 54, 9), clip=face)
    bags(p, (38, 57, 8), clip=face)
    eyes(p, "tired", (36, 44), (55, 44), "#4A78C0", "#B08450", "#F4E8DC")
    brow(p, [(34, 42.6), (40, 41), (46, 42)], "#9A7044", 1)
    return p


def casimiro() -> Portrait:
    """Koala: nació para dormir veinte horas al día. Lleva tres años despierto."""
    p = Portrait()
    fur, pale, shirt, dark = "#98949E", "#E8E4E0", "#6A8A9A", "#2C2836"
    shoulders(p, shirt, 70, 2, 84, 6)
    for x in range(8, 84, 12):   # Pijama a rayas: por las dudas.
        p.light(ribbon([(x, 74), (x + 2, 90)], (1.8, 1.8)), .2, .2)
    for x, y, r in ((68, 24, 13), (14, 27, 16)):
        ear = p.part(oval(x, y, r, r * .96), fur, depth=9, cast=.2)
        p.fuzz(ear, 40, 200 if x > 40 else 120, 5, .16)
        p.part(oval(x + (1 if x < 40 else -1), y + 2, r * .6, r * .58), "#D8B8BC", depth=5, line=.5, cast=.12)
        p.strands([[(x - r * .5, y + 6), (x - r * .1, y), (x + r * .3, y - r * .4)]], 1.4, .3)
    head = p.part(curve((14, 48), (18, 32), (32, 22), (50, 21), (64, 30), (71, 44), (68, 58), (56, 68), (38, 70), (22, 62)), fur, depth=22, cast=.28)
    p.fuzz(head, 100, 160, 4, .14)
    p.fill(curve((34, 62), (48, 60), (64, 58), (60, 66), (48, 70), (36, 69)), pale, .62, head)
    p.part(curve((52, 34), (60, 34), (64, 44), (63, 54), (57, 58), (51, 54), (49, 44)), dark, depth=7, line=.8, cast=.22)
    p.light(ribbon([(56, 37), (59, 42), (59, 48)], (.6, 1.8, .6)), .2, .4)
    p.dot(53, 53, "#0E0A14", 2, 1)
    p.dot(60, 53, "#0E0A14", 2, 1)
    mouth(p, (61, 61), (48, 64), "down", "#4A3A44")
    bags(p, (32, 51, 12), (64, 47, 7), clip=head)
    bags(p, (33, 53.6, 10), clip=head)
    eyes(p, "big", (30, 39), (62, 37), "#8A6A3A", "#6E6A78", "#F8ECE4")
    for path in ([(31, 48), (34, 46)], [(43, 41), (41, 43)]):   # Venitas.
        line(p, path, "#D87A78")
    brow(p, [(30, 35), (36, 32), (43, 34)], "#5E5A6A", 1.2)
    # Gorro de dormir que no sirvió de nada.
    p.part(curve((22, 34), (24, 20), (40, 12), (56, 18), (60, 28), (46, 23), (32, 26)), "#4A5E8A", depth=7, cast=.28)
    p.part(curve((26, 22), (14, 14), (6, 20), (2, 34), (9, 30), (16, 25), (28, 28)), "#4A5E8A", depth=5, cast=.22)
    p.part(oval(4, 37, 4.6), "#E8E0D0", depth=4, cast=.18)
    p.part(curve((20, 36), (30, 28), (46, 25), (61, 30), (61, 34), (46, 30), (32, 33), (23, 40)), "#E8E0D0", depth=3, line=.6, cast=.16)
    return p


def abel() -> Portrait:
    """Murciélago: vino por el sueldo a un pueblo sin noche. Tres pares de lentes y todavía entrecierra."""
    p = Portrait()
    fur, pale, coat, ear_ = "#6E4A5A", "#C8A0A0", "#3E4A5E", "#A8687A"
    p.part(curve((50, 34), (54, 14), (66, -4, 1), (74, 12), (70, 30), (60, 40)), fur, depth=7)
    p.part(curve((56, 32), (59, 16), (66, 4, 1), (70, 14), (66, 28)), ear_, depth=5, line=.5, lift=-.04)
    shoulders(p, coat, 74, 4, 80, 6)
    ruff = p.part(curve((14, 62), (30, 68), (52, 68), (64, 72), (58, 82), (36, 86), (14, 80), (8, 70)), "#D8A070", depth=8, cast=.24)
    p.fuzz(ruff, 200, 340, 5, .2)
    face = p.part(curve((18, 46), (24, 32), (38, 27), (53, 30), (62, 40), (70, 48), (73, 55), (67, 61), (54, 65), (38, 66), (24, 60)), fur, depth=15, cast=.26)
    p.fill(curve((46, 60), (58, 53), (70, 52), (71, 58), (60, 63), (46, 66)), pale, .66, face)
    p.part(curve((28, 38), (15, 24), (12, 0, 1), (26, 6), (37, 18), (40, 32)), fur, depth=8, cast=.26)
    p.part(curve((28, 34), (19, 22), (17, 8, 1), (26, 12), (33, 21), (36, 30)), ear_, depth=6, line=.5, cast=.1)
    for y in (14, 20, 26):
        p.ink([(20 + (y - 14) * .4, y), (28 + (y - 14) * .3, y - 1.6)], (.2, .5), "#7A4456")
    p.part(curve((66, 45), (72, 44), (75, 49), (72, 53), (67, 51)), "#4A2E3A", depth=3, line=.6, cast=.12)
    p.dot(72, 50, "#1A1018", 2, 1)
    mouth(p, (70, 57), (56, 60), "flat", "#3A1E2A")
    p.part(curve((61, 59, 1), (64, 59, 1), (62.6, 63, 1)), "#FFF6E8", depth=1, line=.4, cast=0)
    # Tres pares: uno puesto, uno sobre las cejas y uno en la frente.
    for y, tone, shine in ((33, "#7A4A3A", "#D89A6A"), (39, "#4A3A6A", "#8A7AC8"), (46, "#1C1826", "#6A7AB0")):
        for x, r in ((57 - (46 - y) * .3, 6), (40 - (46 - y) * .3, 7.6)):
            p.part(curve((x - r, y - 3.4), (x + r, y - 3.4), (x + r * .8, y + 3), (x, y + 5), (x - r * .8, y + 3)), tone, depth=4, line=.7, cast=.2)
            p.light(ribbon([(x - r * .5, y - 1.6), (x + r * .1, y - 1.8)], (.6, .3)), .34, .2)
            p.dot(x - r * .5, y - 2, shine, 2, 1)
        line(p, [(33 - (46 - y) * .3, y - 2), (25, y - 1), (20, y + 2)], tone)
    return p


def dominga() -> Portrait:
    """Iguana: la única vecina a la que Mediodía le mejoró la vida. Se le nota en las escamas."""
    p = Portrait()
    skin, pale, crest, dress, pearl = "#6AA85A", "#D8E09A", "#D87A4A", "#E0A040", "#F4ECD8"
    shoulders(p, dress, 72, 2, 80, 7)
    for x, y in ((14, 80), (30, 84), (60, 82), (72, 86)):
        p.part(oval(x, y, 4, 3), "#C8503E", depth=2, line=.4, cast=.06)
    p.part(curve((22, 42), (46, 46), (50, 60), (52, 76), (40, 84), (22, 80), (16, 62)), skin, depth=11, lift=-.08)
    for k in range(7):   # Cresta como peinado de peluquería.
        x, y = 34 - k * 3.6 + (k > 3) * (k - 3) * 1.6, 12 + k * 8
        p.part(curve((x + 4, y + 9), (x - 7, y - 5 + k * .8, 1), (x + 9, y + 1)), crest, depth=4, line=.7, cast=.14)
    p.part(curve((40, 56), (56, 56), (62, 62), (58, 76), (48, 86), (42, 74)), pale, depth=7, cast=.2)
    for k in range(3):
        p.fold([(46, 62 + k * 6), (52, 64 + k * 6), (59, 62 + k * 5)], .9, .18)
    face = p.part(curve((20, 40), (24, 26), (38, 18), (52, 20), (62, 28), (74, 36), (80, 44), (77, 52), (62, 57), (42, 58), (27, 52)), skin, depth=16, cast=.28)
    p.fill(curve((40, 53), (56, 53), (76, 48), (76, 53), (62, 58), (42, 59)), pale, .66, face)
    p.part(oval(33, 48, 5.6, 5.2), pale, depth=4, line=.6, cast=.14)
    for x, y, r in ((46, 27, 2.4), (52, 30, 2), (41, 24, 2), (60, 36, 1.8), (66, 39, 1.6), (28, 38, 2)):
        p.part(oval(x, y, r, r * .8), "#86C070", depth=2, line=.35, cast=.06)
    p.ink([(79, 48), (68, 51), (52, 52), (42, 49)], (.4, .7, .7, .3), "#2E4A34")
    p.fill(oval(75, 41, 1.3, .9, 20), "#2A4430", .4)
    eyes(p, "sly", (45, 32), (62, 34), "#E0902A", "#4E8A4A", "#FFF6D8")
    p.part(curve((43, 31), (50, 27), (58, 31), (58, 34), (50, 30.6), (44, 34)), "#5A78B8", depth=2, line=.5, cast=.1)   # Sombra de ojos.
    # Lentes de sol en la frente, de adorno.
    for x, r in ((59, 5), (44, 6.4)):
        p.part(curve((x - r, 17), (x + r, 18), (x + r * .7, 24), (x - r * .5, 24)), "#5A2A3E", depth=3, line=.7, cast=.2)
        p.light(ribbon([(x - r * .4, 19), (x + r * .2, 19.4)], (.6, .3)), .36, .2)
    line(p, [(37, 19), (30, 22), (25, 28)], "#5A2A3E")
    for k in range(7):
        a = pi * .92 - k * pi * .13
        p.part(oval(40 + cos(a) * 24, 66 + sin(a) * 11, 2.6), pearl, depth=2, line=.5, cast=.14)
    return p


def salas() -> Portrait:
    """Cebra médica: cuarenta y una camas, dos manos y un termo que nadie le vio vacío."""
    p = Portrait()
    fur, dark, coat, scrub = "#EDE8E2", "#2E2A38", "#F4F4EE", "#4E8A8E"
    shoulders(p, coat, 71, 4, 80, 8)
    p.part(curve((36, 70), (48, 80), (58, 72), (60, 90, 1), (34, 90, 1)), scrub, depth=4, cast=.16)
    neck = p.part(curve((20, 40), (44, 46), (48, 58), (52, 74), (42, 82), (20, 78), (14, 60)), fur, depth=11, lift=-.06)
    for y in (54, 62, 70):
        p.part(curve((14, y + 4), (28, y - 1), (44, y + 3), (28, y + 3.4)), dark, depth=2, line=0, cast=0)
    for k in range(7):   # Crin corta: blanco y negro, como todo.
        x, y = 34 - k * 3.4, 12 + k * 8.4
        p.part(curve((x + 5, y + 8), (x - 5, y - 3), (x + 1, y - 6), (x + 10, y + 1)), dark if k % 2 else fur, depth=4, line=.7, cast=.14)
    p.part(curve((50, 22), (54, 8), (60, 1, 1), (64, 10), (61, 24)), fur, depth=4, cast=.16)
    face = p.part(curve((22, 38), (25, 25), (37, 17), (51, 18), (60, 27), (67, 38), (76, 47), (79, 55), (73, 62), (61, 62), (48, 57), (32, 53)), fur, depth=15, cast=.28)
    for pts in ([(24, 30), (32, 27), (38, 30), (31, 31)], [(23, 38), (32, 35), (38, 38), (31, 40)], [(26, 45), (36, 43), (44, 47), (34, 48)], [(40, 17), (43, 22), (42, 28), (39, 23)], [(49, 18), (50, 23), (48, 29), (46, 23)], [(56, 24), (56, 29), (53, 33), (53, 27)], [(50, 44), (58, 42), (63, 46), (56, 47)], [(48, 51), (56, 49), (61, 53), (54, 54)]):
        p.fill(curve(*pts), dark, .5, face)
    p.fill(curve((64, 47), (72, 44), (79, 51), (79, 58), (72, 63), (63, 61), (61, 54)), "#4A4452", .8, face)
    p.dot(74, 52, "#1A1420", 3, 1)
    mouth(p, (76, 59), (62, 58), "flat", "#1E1826")
    bags(p, (42, 42, 10), clip=face)
    eyes(p, "tired", (40, 32), (59, 35), "#5A7A3A", "#8A8088", "#FFFAF0")
    p.part(curve((26, 28), (19, 14), (20, 1, 1), (28, 5), (34, 18)), fur, depth=5, cast=.2)
    p.fill(curve((26, 24), (22, 14), (23, 6, 1), (28, 9), (31, 19)), "#D8A8A4", .6)
    p.fill(curve((20, 1, 1), (24, 3), (23, 8), (20, 7)), dark, .5)
    # Espejito de médica, que ahora usa para despertarse sola.
    p.part(ribbon([(24, 27), (38, 20), (56, 22)], (1.2, 1.2, 1.2)), "#7E8A9C", depth=2, line=.6, cast=.18)
    p.part(oval(50, 15, 6.4, 6), "#C8D4E0", depth=5, cast=.24)
    p.light(oval(48.4, 13.4, 2.6, 2.2), .24, .5)
    p.fill(oval(50.6, 15.4, 1.3), "#3A4454", .3)
    p.part(ribbon([(18, 76), (28, 86), (44, 86), (56, 74)], (1.4, 1.4, 1.4, 1.4)), "#3E5A78", depth=2, cast=.2)
    return p


def volta() -> Portrait:
    """Colibrí supervisora: antiparras, garganta encendida y ni una pestaña quieta."""
    p = Portrait()
    green, throat, coat, beak, brass = "#2E9A68", "#E8447A", "#E0A038", "#2E2838", "#D8AE4A"
    shoulders(p, coat, 72, 2, 72, 7)
    p.part(curve((14, 72), (28, 66), (46, 70), (54, 76), (44, 82), (24, 82)), "#F4E8CC", depth=4, cast=.2)
    p.part(curve((16, 42), (36, 44), (42, 58), (42, 74), (28, 80), (14, 74), (11, 58)), green, depth=10, lift=-.06)
    for tip in ((-1, 20), (5, 9), (14, 0), (25, -4)):   # Copete eléctrico: cada pluma por su lado.
        p.part(curve((18, 32), (tip[0] + 5, tip[1] + 12), tip + (1,), (tip[0] + 11, tip[1] + 6), (34, 20), (32, 30)), throat, depth=4, line=.7, cast=.16)
    face = p.part(curve((13, 38), (17, 24), (29, 16), (42, 18), (50, 27), (50, 38), (44, 47), (30, 51), (18, 48)), green, depth=14, cast=.24)
    for path in ([(20, 30), (26, 24), (34, 22)], [(18, 38), (24, 32), (30, 31)], [(22, 45), (28, 41), (34, 41)]):
        p.strands([path], 1.2, .26)
    bib = p.part(curve((24, 46), (36, 45), (48, 38), (49, 48), (44, 60), (34, 66), (25, 60)), throat, depth=8, cast=.16)
    for x, y in ((32, 50), (38, 49), (43, 47), (30, 55), (36, 55), (41, 53), (34, 60)):
        p.light(oval(x, y, 2.2, 1.6), .2, .3, bib)
    p.part(curve((48, 28), (58, 30), (74, 33), (90, 37, 1), (74, 36.4), (58, 36), (49, 36)), beak, depth=3, cast=.12)
    p.light(ribbon([(52, 30.6), (66, 32.6), (84, 36)], (.5, .6, .2)), .3, .2)
    # Antiparras con el reflejo de algo que chispea.
    p.part(ribbon([(12, 28), (24, 25), (36, 25)], (2.4, 2.4, 2.2)), "#5A3A2E", depth=2, cast=.2)
    p.part(oval(40, 29, 9.4, 9), brass, depth=4, cast=.26)
    lens = p.part(oval(40.6, 29, 7.2, 6.9), "#C8F0F8", depth=5, line=.5, cast=0)
    p.fill(oval(42, 29.6, 4.2, 4.6), "#2A2438", .5, lens)
    p.fill(oval(42.6, 29.6, 2.4, 2.7), "#E8602A", .5, lens)
    p.fill(oval(43, 29.8, 1, 1.2), "#1A1220", .3, lens)
    p.dot(39, 26, "#FFFFFF", 3, 2)
    line(p, [(35, 33), (38, 34), (37, 36)], "#FFFFFF")
    for path in ([(56, 14), (60, 18), (57, 20), (62, 25)], [(4, 52), (8, 55), (5, 58), (9, 62)], [(64, 50), (68, 53), (65, 56), (70, 60)]):
        line(p, path, "#8AE4FF")
    # Tres tazas de café: se le nota en la mancha.
    p.fill(oval(56, 80, 4, 3), "#9A6A3A", .5)
    return p


def kade() -> Portrait:
    """Pavo real: la cola abierta hasta el marco, monóculo con lamparita y ni una sombra encima."""
    p = Portrait()
    blue, coat, gold, teal, stem = "#2E5AC8", "#5E2A58", "#E0B048", "#2A8A88", "#2A6A5E"
    for k in range(7):   # La cola ocupa el retrato, como ocupa todas las habitaciones.
        a = pi * 1.5 + (k - 3) * .42
        x, y = 40 + cos(a) * 41, 52 + sin(a) * 42
        p.part(ribbon([(40, 56), ((40 + x) / 2, (52 + y) / 2), (x, y)], (2.4, 2.2, 2)), stem, depth=2, line=.6)
        p.part(oval(x, y, 8, 9, (k - 3) * 22), teal, depth=5, cast=.14)
        p.part(oval(x, y, 5, 5.8, (k - 3) * 22), gold, depth=3, line=.5, cast=.06)
        p.part(oval(x, y, 2.8, 3.2, (k - 3) * 22), "#E8FCFF" if k % 2 == 0 else "#3A5AD0", depth=2, line=.4, cast=0)
    shoulders(p, coat, 72, 0, 80, 9)
    p.part(curve((18, 70), (30, 63), (50, 64), (62, 72), (54, 80), (28, 80)), "#F4ECDC", depth=6, cast=.2)
    for x in (24, 32, 40, 48, 56):
        p.fold([(x, 68), (x - 1, 78)], 1.2, .2)
    p.part(curve((26, 38), (46, 40), (48, 52), (52, 68), (40, 74), (26, 70), (24, 54)), blue, depth=11, lift=-.04)
    for y in (52, 58, 64):
        p.strands([[(28, y), (36, y + 3), (46, y)]], 1.2, .2)
    for k, x in enumerate((26, 33, 40, 47)):
        tip = (x - 4 + k * 2, 3 + abs(k - 1.5) * 1.6)
        p.part(ribbon([(35 + k, 20), tip], (.9, .8)), stem, depth=2, line=.5, cast=.1)
        p.part(oval(*tip, 3), gold, depth=2, line=.6, cast=.12)
        p.dot(tip[0] - .6, tip[1] - 1.6, "#FFFFFF", 1, 1)
    face = p.part(curve((22, 34), (26, 22), (38, 16), (50, 19), (57, 28), (57, 38), (50, 46), (36, 48), (26, 44)), blue, depth=14, cast=.28)
    p.fill(curve((36, 26), (46, 22), (54, 27), (55, 34), (47, 38), (36, 40), (31, 37), (38, 33)), "#F4F2EC", .7, face)
    p.fill(curve((34, 34), (42, 32), (50, 34), (44, 37)), "#22222E", .5, face)
    p.part(curve((54, 28), (64, 30), (72, 36), (73, 41, 1), (64, 38.6), (55, 38)), "#C8B088", depth=5, cast=.16)
    p.ink([(56, 35), (64, 35.4), (71, 39)], (.4, .6, .3), "#5A4634")
    p.dot(60, 31, "#5A4634", 3, 1)
    eyes(p, "stern", (41, 26), None, "#C89028", "#2A3A7A")
    # Monóculo con su propia lamparita: por si acaso.
    p.part(oval(45, 30, 7.6, 7.2), gold, depth=2, line=.7, cast=.14)
    lens = p.part(oval(45, 30, 5.8, 5.5), "#F0F4EC", depth=4, line=.4, cast=0)
    p.fill(oval(46, 30.4, 3.4, 3.6), "#C89028", .5, lens)
    p.fill(oval(46.6, 30.6, 1.6, 2), "#1C1220", .4, lens)
    p.fill(curve((39, 26.6), (45, 24.4), (51, 27), (51, 28.4), (45, 27), (39, 28.6)), "#2A3A7A", .4, lens)
    p.dot(43, 28, "#FFFFFF", 2, 2)
    p.part(oval(52.6, 22.6, 2.6), "#FFF6C8", depth=2, line=.6, cast=.06)
    line(p, [(40, 36), (35, 48), (38, 62)], gold)
    p.part(curve((4, 82), (10, 72), (22, 72), (26, 80), (18, 86)), gold, depth=4, cast=.2)
    p.part(curve((58, 80), (62, 71), (72, 72), (78, 82), (68, 86)), gold, depth=4, cast=.2)
    return p


def switcher() -> Portrait:
    """Disyuntor 40: una cara que es un tablero. Treinta y nueve luces apagadas y una que insiste."""
    p = Portrait()
    shell, trim, dark, brass = "#C2CCD0", "#8492A0", "#343A4A", "#D8AE4A"
    shoulders(p, trim, 76, 4, 78, 3)
    p.part(curve((32, 66, 1), (52, 66, 1), (54, 78, 1), (30, 78, 1)), dark, depth=4)
    p.part(curve((7, 16), (12, 10), (68, 8), (76, 14), (77, 62), (70, 69), (14, 70), (7, 64)), shell, depth=9, cast=.2)
    p.part(curve((13, 17, 1), (70, 15, 1), (70, 33, 1), (13, 35, 1)), dark, depth=4, line=.7, cast=.12)
    for k in range(20):
        x, y = 17 + k % 10 * 5.2, 20 + k // 10 * 7
        lit = k == 13
        p.part(oval(x, y, 1.7), "#8AF08A" if lit else "#5A6474", depth=1, line=.3, cast=0)
    p.part(curve((18, 39, 1), (64, 38, 1), (64, 56, 1), (18, 57, 1)), dark, depth=5, line=.8, cast=.14)
    for x in (31, 51):
        p.part(oval(x, 47.6, 6, 6), "#FFD86A", depth=5, line=.6, cast=0)
        p.fill(oval(x, 47.6, 3, 3), "#FFFAE0", .8)
        p.part(curve((x - 7, 40), (x + 7, 40), (x + 6.6, 44.6), (x - 6.6, 44.6)), "#4A5262", depth=2, line=.6, cast=.1)   # Párpado de chapa: cansancio de siglos.
    p.part(curve((28, 61, 1), (54, 60.4, 1), (54, 64, 1), (28, 64.6, 1)), trim, depth=2, line=.6, cast=.06)
    for x in range(31, 53, 4):
        p.dot(x, 61, "#3A4252", 1, 3)
    for x, y in ((10, 13), (72, 12), (10, 65), (72, 65)):
        p.part(oval(x, y, 1.6), brass, depth=1, line=.4, cast=.06)
    p.part(curve((74, 36), (83, 34), (84, 50), (75, 52)), brass, depth=3, cast=.16)
    p.part(ribbon([(80, 44), (84, 30), (83, 20)], (2.2, 2, 2)), trim, depth=2, cast=.18)
    p.part(oval(83, 18, 4), "#C8504A", depth=4, cast=.14)
    p.ink([(14, 62), (20, 55), (18, 51)], (.2, .5, .2), "#7A8896")
    return p
