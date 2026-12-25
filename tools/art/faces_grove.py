"""Retratos del Aserradero Caída Verde: Tocón, los talleres y la Casa de Vidrio."""
from anatomy import brow, eyes, line, mouth, nose, shoulders, stitch, whiskers
from brush import Portrait, curve, oval, ribbon


def tilo() -> Portrait:
    """Perro ovejero jubilado: flequillo hasta la nariz, bigotazo y casco de los de antes."""
    p = Portrait()
    grey, white, hat, scarf, coat = "#8E8A94", "#EFE8DC", "#D09A3A", "#A23C32", "#6E5C40"
    shoulders(p, coat, 70, -2, 82, 6)
    face = p.part(curve((8, 44), (14, 28), (30, 20), (52, 20), (66, 28), (72, 40), (76, 48), (72, 58), (66, 62), (68, 70, 1), (58, 68), (54, 77, 1), (46, 70), (36, 79, 1), (32, 70), (20, 77, 1), (20, 67), (6, 70, 1), (10, 58)), grey, depth=18, cast=.24)
    p.fill(curve((36, 40), (46, 28), (62, 28), (70, 38), (76, 48), (72, 60), (58, 68), (46, 72), (36, 66)), white, .7, face)
    p.fuzz(face, 95, 170, 5, .13)
    p.strands([[(18, 36), (14, 50), (12, 64)], [(26, 34), (24, 50), (24, 68)], [(32, 40), (32, 56), (36, 72)]], 1.3, .2)
    p.part(curve((12, 34), (4, 40), (2, 54), (8, 62, 1), (16, 54), (20, 42)), "#6A6672", depth=5, cast=.24)
    p.strands([[(12, 40), (8, 48), (8, 56)]], .9, .2)
    p.part(curve((6, 76), (20, 70), (40, 76), (58, 69), (68, 72), (64, 82), (40, 87), (12, 85)), scarf, depth=7, cast=.3)
    p.fold([(10, 80), (36, 82), (64, 75)], 1.3, .28)
    nose(p, 74, 47, 4, 3.2, "#2A2028", 10)
    # Bigote enorme, de mechones que caen a los dos lados.
    for path, w in (([(70, 51), (66, 60), (69, 70)], (3.4, 3, .5)), ([(68, 51), (60, 62), (60, 74)], (4, 3.4, .5)), ([(66, 51), (54, 61), (50, 74)], (4.4, 3.6, .5)),
                    ([(64, 50), (50, 57), (41, 70)], (4, 3.4, .5)), ([(62, 50), (48, 52), (35, 62)], (3.4, 3, .5))):
        p.part(ribbon(path, w), white, depth=4, line=.5, cast=.14)
    p.strands([[(65, 53), (54, 58), (44, 68)], [(68, 54), (60, 62), (56, 71)], [(71, 54), (69, 60), (69, 66)]], .8, -.2)
    # Flequillo que tapa los ojos: se adivinan debajo.
    eyes(p, "small", (42, 41), (58, 40), "#6A8A5A", "#8A8490")
    p.part(curve((28, 28), (44, 22), (62, 24), (71, 34), (70, 44, 1), (66, 39), (63, 48, 1), (58, 39), (54, 45, 1), (49, 40), (43, 50, 1), (39, 42), (31, 52, 1), (30, 40), (22, 46, 1)), white, depth=7, cast=.2)
    p.strands([[(34, 30), (32, 38), (31, 48)], [(42, 28), (42, 36), (43, 46)], [(52, 28), (54, 34), (54, 42)], [(60, 28), (64, 34), (64, 44)], [(47, 28), (47, 34), (46, 40)]], 1, -.22)
    # Casco abollado con una hojita.
    p.part(curve((18, 28), (20, 13), (34, 4), (50, 4), (63, 13), (66, 27), (44, 31)), hat, depth=14, cast=.24)
    p.part(curve((38, 28), (38, 9), (43, 3), (49, 5), (50, 28)), hat, depth=4, line=.6, cast=.12, lift=.05)
    p.part(curve((12, 31), (26, 26), (46, 28), (64, 26), (76, 32), (72, 36), (48, 35), (22, 36)), hat, depth=3.2, cast=.36)
    p.light(ribbon([(28, 13), (32, 18), (28, 23)], (.5, 1, .4)), -.3, .2)
    p.part(curve((57, 13), (62, 3), (72, 1, 1), (69, 10), (61, 15)), "#7AB04A", depth=3, line=.7)
    line(p, [(59, 13), (65, 7), (70, 3)], "#4A7A34")
    return p


def rufina() -> Portrait:
    """Gallina dueña de la posada: pecho inflado, cresta roja y ojo para las cuentas ajenas."""
    p = Portrait()
    feather, dark, comb, beak, dress, apron = "#C4783E", "#7A4030", "#D83E3A", "#EAB048", "#C89434", "#F4ECDA"
    p.part(curve((-10, 90, 1), (-8, 72), (6, 58), (22, 50), (50, 52), (68, 62), (76, 76), (78, 90, 1)), feather, depth=20)
    for row, (y, xs) in enumerate(((62, range(4, 66, 9)), (70, range(-1, 74, 9)), (78, range(3, 76, 9)))):
        for x in xs:
            p.light(ribbon([(x - 4, y - 2), (x, y + 2), (x + 4, y - 2)], (.4, 1, .4)), -.24, .2)
            p.light(ribbon([(x - 2, y - 3), (x + 1, y - 1)], (.4, .7)), .12, .3)
    p.part(curve((16, 80), (34, 76), (56, 76), (72, 82), (74, 90, 1), (12, 90, 1)), apron, depth=5)
    p.part(ribbon([(16, 80), (18, 66), (26, 56)], (2.4, 2.4, 2)), apron, depth=2.4)
    p.part(curve((22, 34), (44, 38), (54, 50), (56, 64), (38, 70), (18, 64), (16, 48)), feather, depth=12, lift=-.04, cast=.16)
    p.strands([[(26, 42), (22, 54), (20, 64)], [(34, 44), (31, 56), (30, 68)], [(42, 46), (42, 57), (42, 67)], [(49, 48), (51, 56), (52, 64)]], 1.4, .2)
    p.strands([[(30, 42), (26, 55), (25, 66)], [(38, 44), (37, 56), (36, 68)], [(46, 47), (47, 57), (47, 66)]], 1.2, -.2)
    # Cresta por detrás de la cabeza.
    p.part(curve((24, 22), (20, 12), (25, 5), (31, 10, 1), (33, 1), (41, 1), (43, 9, 1), (48, 2), (55, 6), (54, 18), (46, 24), (32, 26)), comb, depth=6)
    face = p.part(curve((22, 32), (24, 20), (36, 14), (49, 16), (58, 24), (59, 34), (53, 43), (40, 47), (28, 43)), feather, depth=14, cast=.2)
    p.fill(curve((42, 22), (52, 21), (58, 28), (56, 38), (47, 40), (40, 33)), comb, .62, face)
    p.part(curve((55, 25), (64, 27), (73, 33), (74, 37, 1), (65, 37), (55, 37)), beak, depth=5, cast=.06)
    p.part(curve((55, 36), (64, 36), (69, 38), (62, 41), (54, 40)), beak, depth=3, line=.7, cast=.04, lift=-.1)
    p.dot(62, 30, "#7A4A20", 2, 1)
    for x, w in ((53, 4), (60, 3.4)):
        p.part(curve((x - w, 41), (x + w * .6, 41), (x + w, 50), (x, 56), (x - w, 50)), comb, depth=4, cast=.2)
    eyes(p, "bird", (43, 25), None, "#E8A838", "#A83434")
    p.light(ribbon([(41, 33), (46, 35), (52, 33)], (.3, .9, .3)), -.3, .2, face)
    line(p, [(41, 25), (46, 22), (51, 24)], dark)
    p.part(curve((16, 68), (34, 74), (54, 68), (58, 74), (36, 81), (14, 76)), dress, depth=4, cast=.24)
    p.part(oval(38, 77, 3.4, 3), comb, depth=3, line=.7)
    return p


def yema() -> Portrait:
    """Ardilla de ocho años: dos incisivos, una cola que no entra en el cuadro y semillas que nadie quiere plantar."""
    p = Portrait()
    fur, pale, tail, vest, scarf = "#D07A38", "#FFF0D4", "#B8602E", "#5E9450", "#EEC64C"
    p.part(curve((16, 84), (2, 72), (-4, 50), (2, 28), (14, 20), (26, 26), (24, 38), (16, 42), (20, 58), (28, 74)), tail, depth=14)
    p.strands([[(14, 78), (2, 58), (6, 34)], [(20, 78), (9, 60), (11, 40)], [(10, 28), (18, 26), (22, 32)]], 1.6, .2)
    p.strands([[(18, 80), (6, 60), (8, 34)]], 1.4, -.2)
    p.part(curve((18, 90, 1), (22, 82), (34, 77), (54, 77), (64, 82), (67, 90, 1)), vest, depth=7)
    p.part(curve((28, 60), (50, 64), (52, 80), (28, 82)), fur, depth=7, lift=-.16)
    p.part(curve((54, 40), (56, 26), (61, 16, 1), (67, 28), (66, 42), (60, 46)), fur, depth=4)
    p.part(curve((58, 25), (59, 16), (63, 9, 1), (65, 18), (65, 27)), "#7A3A28", depth=2, line=.4)
    face = p.part(curve((22, 52), (26, 40), (38, 33), (52, 34), (62, 42), (67, 51), (70, 57), (68, 64), (58, 70), (44, 72), (31, 69), (23, 62)), fur, depth=16, cast=.22)
    p.part(curve((38, 58), (46, 54), (55, 58), (54, 68), (44, 72), (36, 67)), pale, depth=6, line=0, cast=0)       # Cachete
    p.fill(curve((50, 60), (57, 54), (68, 54), (69, 62), (58, 70), (48, 70)), pale, .74, face)
    p.fill(curve((34, 43), (41, 39), (49, 42), (49, 50), (40, 52), (34, 48)), pale, .68, face)
    p.fill(curve((56, 42), (61, 42), (65, 48), (60, 51), (55, 48)), pale, .68, face)
    for path in ([(42, 36), (42, 40)], [(48, 35), (49, 39)], [(54, 36), (56, 40)]):
        p.light(ribbon(path, (.9, .5)), -.3, .1)
    p.part(curve((24, 78), (34, 73), (48, 76), (60, 73), (63, 78), (52, 84), (34, 84)), scarf, depth=6, cast=.3)
    p.fold([(27, 80), (42, 81), (60, 77)], 1.1, .26)
    p.part(curve((27, 45), (22, 32), (25, 18, 1), (35, 26), (40, 38), (34, 46)), fur, depth=5, cast=.24)
    p.part(curve((29, 41), (26, 32), (28, 25, 1), (33, 30), (36, 39)), "#EEB098", depth=3, line=.4, cast=.06)
    p.part(curve((24, 27), (22, 16), (18, 8, 1), (26, 12), (28, 5, 1), (32, 15), (32, 24)), "#7A3A28", depth=3, line=.5)
    p.strands([[(26, 24), (25, 18), (22, 12)], [(29, 23), (29, 17), (28, 10)]], .7, .22)
    nose(p, 69, 55, 2.2, 1.8, "#8A4440")
    mouth(p, (69, 57.6), (53, 63), "flat", "#7A4430")
    p.part(curve((59, 62, 1), (63, 61.6, 1), (62.6, 68.6, 1), (59.4, 68, 1)), "#FFFFFF", depth=2, line=.6, cast=.05)
    p.part(curve((63.4, 61.6, 1), (67, 60.6, 1), (66.6, 67.4, 1), (63.4, 68.6, 1)), "#FFFFFF", depth=2, line=.6, cast=.05)
    eyes(p, "big", (35, 42), (55, 42), "#6EA044", "#B06A34")
    return p


def pico() -> Portrait:
    """Pájaro carpintero: cresta en punta, pico de herramienta y tres ideas por minuto."""
    p = Portrait()
    black, white, red, beak, coat = "#33384C", "#F0EBE0", "#DC3A34", "#B8A284", "#8E4438"
    shoulders(p, coat, 70, 4, 70, 6)
    p.part(ribbon([(10, 74), (30, 82), (48, 90)], (2.4, 2.4, 2.4)), "#6A4A32", depth=2)
    p.part(curve((18, 40), (40, 42), (46, 54), (50, 70), (36, 80), (16, 74), (14, 56)), black, depth=11, lift=.04)
    p.fill(curve((34, 46), (42, 48), (47, 60), (48, 74), (38, 78), (36, 62)), white, .64)
    # Cresta: plumas hacia atrás.
    for tip in ((-2, 24), (0, 12), (6, 2), (17, -5), (30, -6)):
        p.part(curve((22, 34), (tip[0] + 8, tip[1] + 14), tip + (1,), (tip[0] + 16, tip[1] + 6), (40, 18), (38, 30)), red, depth=5, line=.7, cast=.16)
        p.strands([[(tip[0] + 3, tip[1] + 3), (tip[0] + 14, tip[1] + 12), (32, 24)]], .8, .2)
    face = p.part(curve((16, 34), (20, 22), (32, 15), (45, 17), (52, 25), (52, 35), (46, 44), (32, 48), (20, 44)), black, depth=13, cast=.22)
    p.fill(curve((22, 38), (34, 35), (50, 32), (51, 38), (42, 43), (28, 47), (20, 44)), white, .72, face)
    p.fill(curve((30, 22), (40, 18), (48, 22), (44, 25), (34, 26)), white, .7, face)
    p.part(curve((24, 24), (32, 13), (45, 14), (51, 22, 1), (40, 19), (32, 24), (27, 32)), red, depth=6, cast=.16)
    p.strands([[(29, 23), (35, 17), (46, 18)]], .9, .22)
    p.fill(curve((42, 41), (50, 36), (51, 39), (44, 45), (34, 47)), red, .6, face)         # Bigotera
    p.part(curve((50, 23), (60, 25), (74, 29), (85, 32.4, 1), (74, 33.6), (60, 34), (50, 35)), beak, depth=5, cast=.06)
    p.ink([(51, 30), (66, 31), (82, 32.4)], (.5, .5, .3), "#4A3A34")
    p.light(ribbon([(54, 26), (68, 29), (80, 31.6)], (.7, .8, .2)), .24, .2)
    p.dot(57, 27, "#4A3A34", 3, 1)
    eyes(p, "bird", (38, 23), None, "#F0C848", "#5A5E74")
    line(p, [(37, 21), (43, 20), (47, 23)], "#12101C")
    # Lápiz de carpintero y viruta.
    p.part(ribbon([(6, 44), (28, 38)], (1.5, 1.5)), "#E8A83A", depth=1.6, line=.6, cast=.12)
    p.dot(4, 44, "#2A2030", 2, 2)
    p.part(curve((16, 72), (28, 67), (44, 72), (54, 68), (54, 76), (40, 81), (18, 80)), "#5E8E5A", depth=5, cast=.26)
    p.fold([(18, 76), (36, 77), (53, 72)], 1, .24)
    return p


def hackett() -> Portrait:
    """Castor capataz: dos dientes como puertas, gorro de lana y brazos de hachero."""
    p = Portrait()
    fur, dark, snout, hat, shirt = "#844C30", "#4E2C28", "#C08E66", "#A03A30", "#4E7044"
    p.part(curve((-10, 90, 1), (-8, 66), (6, 54), (74, 54), (92, 66), (94, 90, 1)), shirt, depth=18)
    for x in (2, 16, 66, 80):
        p.light(ribbon([(x, 60), (x + 1, 90)], (1.6, 1.6)), -.26, .1)
    for y in (68, 80):
        p.light(ribbon([(-8, y), (40, y + 3), (92, y)], (1.4, 1.4, 1.4)), -.22, .1)
    face = p.part(curve((8, 44), (14, 28), (30, 20), (54, 20), (68, 28), (74, 42), (76, 54), (70, 66), (56, 73), (34, 74), (16, 68), (8, 58)), fur, depth=19, cast=.26)
    p.fuzz(face, 75, 170, 4, .12)
    p.fill(curve((8, 44), (14, 28), (24, 24), (22, 44), (26, 62), (32, 73), (16, 68)), dark, .55, face)
    p.part(curve((34, 50), (44, 44), (55, 46), (56, 58), (50, 66), (38, 65)), snout, depth=8, cast=.12)
    p.part(curve((54, 46), (64, 43), (74, 47), (77, 56), (72, 64), (61, 65), (56, 58)), snout, depth=7, cast=.12)
    p.part(curve((48, 47), (56, 43.6), (65, 45), (65, 51), (59, 55), (51, 53)), "#2C1C24", depth=5, line=.7, cast=.08)
    p.dot(53, 46, "#C0A8A8", 5, 1)
    p.fill(curve((46, 62), (56, 63), (68, 62), (66, 70), (56, 73), (48, 71)), "#4A1E26", .5)
    p.part(curve((50, 61, 1), (57.4, 61.6, 1), (57, 74, 1), (50.6, 73.4, 1)), "#F0B450", depth=3, line=.7, cast=.1)
    p.part(curve((57.6, 61.6, 1), (64.6, 61, 1), (64, 73, 1), (58, 74, 1)), "#F0B450", depth=3, line=.7, cast=.1)
    for x, y in ((40, 55), (44, 58), (41, 60), (67, 54), (70, 58)):
        p.dot(x, y, "#6A4030")
    whiskers(p, 72, 55, 9, "#B89878", 2, -.3, .5)
    whiskers(p, 38, 57, 9, "#B89878", 2, -.1, .4, -1)
    p.part(oval(12, 32, 6.4, 6), fur, depth=4, cast=.22)
    p.fill(oval(12.6, 32.4, 3.2, 3.2), "#A8685A", .5)
    # Gorro de lana con dobladillo.
    p.part(curve((16, 28), (18, 10), (32, 0), (50, -2), (64, 8), (68, 26), (42, 30)), hat, depth=14, cast=.2)
    for x in (24, 32, 40, 48, 56, 62):
        p.fold([(42 + (x - 42) * .7, 1), (x, 12), (x - 1, 24)], .8, .22)
    p.part(curve((11, 28), (28, 21), (52, 21), (71, 26), (72, 34), (52, 31), (28, 32), (13, 37)), hat, depth=4, cast=.32, lift=.08)
    for x in range(16, 70, 5):
        p.light(ribbon([(x, 25), (x, 33)], (.5, .5)), -.24, .05)
    p.part(oval(40, -1, 6, 4), "#EADCC4", depth=4)
    p.fill(ribbon([(26, 40), (31, 48), (30, 56)], (.4, 1, .3)), "#E0A08C", .7, face)
    brow(p, [(33, 35), (41, 35), (48, 40)], "#23121A", 1.8)
    brow(p, [(57, 39), (62, 35), (69, 34.6)], "#23121A", 1.5)
    eyes(p, "stern", (35, 35), (59, 34), "#D8943A", "#3E2424", "#F8E4C4")
    return p


def cardo() -> Portrait:
    """Ciervo de salón: astas de coleccionista, terciopelo y una cortesía que da frío."""
    p = Portrait()
    fur, pale, antler, velvet, gold, violet = "#A87448", "#F2E2C4", "#D8C49C", "#4C2A58", "#E0B850", "#9A6AD0"
    far = "#B09A78"
    p.part(ribbon([(50, 22), (58, 14), (64, 4), (64, -4)], (2, 2, 1.6, 1)), far, depth=2)
    p.part(ribbon([(60, 11), (70, 10), (76, 3)], (1.6, 1.5, .7)), far, depth=2)
    p.part(ribbon([(63, 5), (70, 2), (73, -4)], (1.4, 1.2, .6)), far, depth=2)
    shoulders(p, velvet, 70, 0, 76, 7)
    p.part(curve((26, 48), (46, 52), (52, 64), (54, 80), (26, 80), (24, 62)), fur, depth=9, lift=-.12)
    # Pañuelo al cuello, con alhaja.
    p.part(curve((30, 66), (42, 62), (54, 66), (56, 74), (50, 80), (54, 90, 1), (32, 90, 1), (36, 80), (30, 74)), "#F0E8E0", depth=6)
    for path in ([(34, 68), (42, 72), (52, 68)], [(38, 78), (39, 84), (38, 90)], [(47, 78), (47, 84), (48, 90)]):
        p.fold(path, 1, .2)
    p.part(curve((8, 76), (18, 60, 1), (30, 70), (36, 90, 1), (10, 90, 1)), velvet, depth=7, cast=.28, lift=.04)
    p.part(curve((70, 74), (60, 60, 1), (54, 70), (50, 90, 1), (72, 90, 1)), velvet, depth=7, cast=.28, lift=.04)
    p.part(ribbon([(18, 61), (30, 71), (35, 88)], (1, 1, 1)), gold, depth=1.2, line=.4, cast=.05)
    p.part(ribbon([(60, 61), (54, 71), (51, 88)], (1, 1, 1)), gold, depth=1.2, line=.4, cast=.05)
    p.part(oval(43, 75, 3.6, 4), gold, depth=3, line=.7)
    p.part(oval(43, 75, 2, 2.6), violet, depth=2, line=.4)
    p.part(curve((56, 32), (66, 27), (76, 29, 1), (71, 36), (60, 38)), fur, depth=3, lift=-.06)
    face = p.part(curve((28, 34), (32, 24), (43, 19), (54, 23), (60, 32), (66, 42), (73, 49), (73, 56), (65, 59), (54, 57), (43, 53), (33, 47)), fur, depth=12, cast=.24)
    p.fill(curve((58, 48), (66, 44), (73, 50), (72, 57), (65, 59), (56, 57)), pale, .72, face)
    p.fill(curve((53, 24), (58, 30), (66, 43), (62, 44), (54, 33)), pale, .62, face)
    p.fill(curve((40, 33), (46, 30), (51, 34), (46, 38), (40, 37)), pale, .62, face)
    p.fold([(38, 44), (44, 48), (50, 52)], 1, .14)
    p.part(curve((30, 32), (20, 27), (8, 28), (1, 34, 1), (12, 39), (27, 40)), fur, depth=4, cast=.24)
    p.part(curve((27, 34), (19, 31), (10, 32), (17, 36), (26, 37)), "#E0AC98", depth=3, line=.4, cast=.05)
    # Asta cercana, y el copete peinado.
    p.part(ribbon([(36, 24), (28, 16), (20, 8), (18, -5)], (2.8, 2.6, 2.2, 1.2)), antler, depth=3)
    p.part(ribbon([(28, 16), (17, 15), (8, 8)], (2.2, 1.9, .8)), antler, depth=2.4)
    p.part(ribbon([(21, 9), (10, 5), (4, -4)], (1.9, 1.6, .7)), antler, depth=2.4)
    p.part(ribbon([(30, 17), (33, 8), (31, 0)], (2, 1.6, .7)), antler, depth=2.4)
    for x, y in ((8, 8), (31, 1), (33, 24)):
        p.dot(x, y, gold, 2, 2)
    p.part(curve((34, 26), (38, 15), (50, 14), (58, 22), (59, 30, 1), (52, 24), (45, 25), (39, 32, 1)), "#6A4030", depth=5, cast=.2)
    p.strands([[(38, 24), (44, 18), (54, 20)]], .9, .24)
    nose(p, 72.4, 48.6, 2.8, 2.1, "#2C1C26", 28)
    p.ink([(72, 54), (67, 56), (60, 55.4), (56, 53.2)], (.4, .5, .4, .2), "#5E3A2E")
    brow(p, [(41, 29), (47, 25.6), (53, 29)], "#3E2422", 1)
    eyes(p, "sly", (41, 30), (56, 30), violet, "#4E2A3A")
    # Cicatriz fina: el injerto que no prendió.
    stitch(p, [(36, 40), (40, 46), (46, 49)], "#A8D080", 2)
    return p
