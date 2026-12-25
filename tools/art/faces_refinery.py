"""Retratos de la Refinería Pozo Negro: Candil, la oficina de seguridad y la sala de juntas."""
from anatomy import bags, brow, eyes, grime, line, mouth, shoulders, stitch
from brush import Portrait, curve, oval, ribbon


def candida() -> Portrait:
    """Lechuza farolera: cara de luna, ojos enormes y cansados, chal de lana y la mecha siempre a mano."""
    p = Portrait()
    brown, pale, dark, shawl, coat, beak = "#B89A72", "#F6EEDC", "#7A5E48", "#C8843A", "#3E5470", "#C89A4A"
    shoulders(p, coat, 72, -2, 80, 6)
    p.part(curve((14, 36), (12, 22), (8, 6, 1), (22, 14), (32, 20), (30, 34)), brown, depth=6)
    p.part(curve((50, 20), (60, 13), (70, 5, 1), (71, 20), (70, 34), (56, 32)), brown, depth=6)
    p.strands([[(12, 12), (18, 20), (24, 28)], [(66, 11), (62, 20), (60, 26)]], .9, .24)
    face = p.part(curve((10, 42), (14, 26), (28, 17), (44, 16), (60, 19), (71, 30), (74, 44), (69, 58), (56, 68), (38, 71), (22, 66), (12, 56)), brown, depth=20, cast=.24)
    p.fuzz(face, 95, 120, 4, .12)
    # Disco facial en forma de corazón.
    p.part(curve((42, 30), (34, 23), (24, 26), (18, 38), (20, 52), (30, 63), (42, 67), (46, 60)), pale, depth=9, line=.5, cast=.06)
    p.part(curve((45, 30), (52, 23), (62, 26), (69, 37), (68, 50), (60, 61), (46, 67), (43, 60)), pale, depth=9, line=.5, cast=.06)
    for a, b in (((24, 32), (31, 38)), ((21, 42), (29, 44)), ((23, 52), (31, 50)), ((66, 33), (61, 38)), ((68, 43), (62, 44)), ((65, 53), (59, 50))):
        p.light(ribbon([a, b], (.7, .3)), -.2, .2)
    p.part(curve((36, 18), (43, 16), (50, 18), (46, 30), (43.6, 40, 1), (41, 30)), brown, depth=5, line=.6, cast=.12)
    p.strands([[(40, 19), (42, 28), (43, 36)], [(46, 19), (45, 28)]], .7, .2)
    for x, y in ((24, 21), (30, 18), (56, 19), (63, 23), (16, 32), (13, 44), (72, 40)):
        p.part(oval(x, y, 1.8, 1.4), pale, depth=1.4, line=0, cast=0)
    p.part(curve((40.4, 45), (44, 42), (47.6, 45), (47, 52), (44, 58, 1), (41, 52)), beak, depth=4, cast=.14)
    p.dot(43, 45, "#F0D090", 1, 5)
    # Ojos redondos, casi todo pupila: ve bien de noche, y nunca le tocó una.
    for x, y, r in ((32, 41, 7.4), (56, 41, 6.6)):
        p.part(oval(x, y, r, r), "#2A1A22", depth=2, line=.7, cast=.05)
        p.fill(oval(x, y + .6, r - 1.6, r - 1.8), "#E8A838", .6)
        p.fill(oval(x + .4, y, r - 3, r - 2.8), "#1C0E1A", .3)
        p.dot(x - 3, y - 4, "#FFFFFF", 3, 2)
        p.dot(x + 2, y + 2, "#F8D890", 1, 1)
    p.part(ribbon([(23, 38), (31, 33.6), (40, 38)], (1.2, 2.6, 1.2)), brown, depth=2, line=.6, cast=.16)
    p.part(ribbon([(48, 38), (56, 34), (64, 38)], (1.2, 2.4, 1)), brown, depth=2, line=.6, cast=.16)
    bags(p, (26, 50, 11), (51, 49, 10), clip=face)
    # Chal cruzado, con un botón de vidrio que guarda un poco de luz.
    p.part(curve((0, 74), (16, 66), (34, 73), (46, 82), (44, 90, 1), (-2, 90, 1)), shawl, depth=8, cast=.3)
    p.part(curve((84, 72), (68, 66), (54, 72), (44, 82), (46, 90, 1), (86, 90, 1)), shawl, depth=8, cast=.3)
    p.fold([(8, 74), (24, 76), (40, 86)], 1.2, .24)
    p.fold([(74, 73), (62, 77), (52, 86)], 1.2, .24)
    stitch(p, [(4, 80), (20, 80), (36, 88)], "#F0D8A0", 3)
    p.part(oval(45, 81, 3.8, 3.8), "#F0C850", depth=3, line=.8)
    p.dot(43, 79, "#FFF6D0", 2, 2)
    return p


def gaspar() -> Portrait:
    """Tapir del turno de noche: trompa caída, párpados a media asta y el casco puesto hasta para dormir."""
    p = Portrait()
    grey, pale, coat, hat, stripe = "#70687C", "#C8C0CC", "#C86A34", "#D8B04A", "#F0E8C0"
    shoulders(p, coat, 68, -6, 86, 6)
    p.part(curve((-4, 76), (30, 82), (62, 80), (88, 74), (88, 81), (62, 87), (30, 89), (-4, 83)), stripe, depth=2.4, line=.6, cast=.08)
    p.part(curve((18, 44), (46, 48), (54, 62), (54, 78), (22, 80), (14, 62)), grey, depth=10, lift=-.14)
    p.part(curve((12, 36), (6, 24), (12, 14), (22, 16), (26, 28), (20, 38)), grey, depth=5, cast=.2)
    p.fill(curve((13, 30), (10, 23), (14, 18), (20, 21), (21, 30)), pale, .6)
    face = p.part(curve((14, 42), (18, 28), (30, 21), (48, 22), (59, 30), (66, 40), (73, 47), (72, 58), (60, 65), (40, 68), (22, 62), (14, 54)), grey, depth=18, cast=.26)
    p.fuzz(face, 80, 90, 3, .1)
    p.fill(curve((30, 58), (44, 52), (60, 54), (60, 63), (44, 68), (32, 66)), pale, .66, face)
    # La trompa: corta, blanda y con arrugas.
    p.part(curve((62, 44), (70, 43), (78, 47), (83, 55), (82, 65), (76, 68), (72, 64), (72, 58), (64, 55)), grey, depth=7, cast=.18, lift=.05)
    for path in ([(70, 45), (72, 50), (69, 55)], [(76, 48), (77, 53), (73, 57)], [(81, 54), (80, 59), (74, 61)]):
        p.fold(path, .9, .2)
    p.fill(oval(79.6, 66, 1.8, 1.3), "#2A1C28", .4)
    p.fill(oval(75.8, 66.4, 1.2, 1), "#2A1C28", .4)
    p.ink([(70, 60), (62, 62), (52, 62), (45, 63.6)], (.4, .6, .6, .3), "#3A2634")
    eyes(p, "tired", (35, 37), (55, 36), "#8A6A4A", "#5C5468", "#F0E6E6")
    brow(p, [(34, 34), (41, 31.6), (48, 34)], "#2E2632", 1)
    bags(p, (35, 47, 11), (55, 46, 7), amount=-.42, clip=face)
    bags(p, (36, 50, 9), amount=-.26, clip=face)
    grime(p, face, (26, 50, 4, 2.4, 20), (50, 55, 3, 1.6, -10))
    # Barba de tres turnos.
    for x, y in ((38, 64), (43, 65), (48, 64.6), (53, 64), (34, 61), (57, 61)):
        p.dot(x, y, "#4A4052")
    p.part(curve((16, 30), (17, 14), (30, 5), (47, 5), (60, 14), (64, 28), (42, 33)), hat, depth=14, cast=.26)
    p.part(curve((34, 30), (34, 10), (39, 4), (45, 6), (46, 30)), hat, depth=4, line=.6, cast=.12, lift=.05)
    p.part(curve((9, 34), (24, 28), (46, 30), (64, 28), (76, 33), (71, 38), (46, 37), (18, 40)), hat, depth=3.2, cast=.38)
    p.light(ribbon([(23, 14), (27, 20), (23, 26)], (.5, 1.1, .4)), -.34, .2)
    p.part(oval(55, 18, 4, 4.4), "#F0E8C0", depth=3, line=.7)      # Lámpara apagada
    p.dot(54, 16, "#8A8478", 2, 3)
    return p


def tita() -> Portrait:
    """Ajolote de siete años: branquias como plumas y los ojos abiertos hasta el tope."""
    p = Portrait()
    pink, pale, gill, vest, knit = "#E8B4B8", "#FBE6E4", "#C8486A", "#4E8A9A", "#E8C050"
    p.part(curve((18, 90, 1), (22, 80), (34, 75), (54, 75), (66, 80), (70, 90, 1)), vest, depth=8)
    p.part(curve((30, 62), (54, 62), (54, 80), (30, 80)), pink, depth=7, lift=-.16)
    # Branquias: tres por lado, con sus flecos.
    for tip, root in (((4, 20), (24, 38)), ((-2, 38), (20, 46)), ((4, 58), (22, 54)), ((80, 18), (64, 36)), ((86, 36), (68, 44)), ((80, 55), (67, 53))):
        mid = ((tip[0] + root[0]) / 2, (tip[1] + root[1]) / 2 - 2)
        p.part(ribbon([root, mid, tip], (3.4, 2.6, 1.2)), gill, depth=3, cast=.16)
        for t in (.25, .5, .75, .95):
            x, y = root[0] + (tip[0] - root[0]) * t, root[1] + (tip[1] - root[1]) * t - 1
            p.part(ribbon([(x, y - 4.4), (x + .6, y), (x, y + 4.4)], (.5, 1.1, .5)), "#E8809A", depth=1, line=.3, cast=.05)
    face = p.part(curve((14, 46), (18, 32), (32, 24), (50, 24), (66, 31), (73, 44), (72, 56), (62, 65), (44, 68), (26, 65), (16, 57)), pink, depth=18, cast=.24)
    p.fill(curve((30, 58), (46, 53), (66, 53), (68, 60), (56, 66), (38, 67)), pale, .72, face)
    for x, y, r in ((28, 32, 1.6), (36, 28, 2), (45, 29, 1.4), (55, 29, 1.8), (22, 42, 1.4), (24, 38, 1)):
        p.light(oval(x, y, r, r * .8), -.22, .3, face)
    p.fill(oval(29, 55, 4.4, 2.6), "#F0909C", .7, face)
    p.fill(oval(66, 53, 3, 2.2), "#F0909C", .7, face)
    eyes(p, "big", (32, 37), (56, 37), "#5A4A8A", "#D08A94", "#FFF8F4")
    line(p, [(35, 34), (39, 32), (44, 33)], "#B06A7A")
    line(p, [(58, 33), (62, 33), (66, 35)], "#B06A7A")
    p.dot(53, 52, "#9A5266")
    p.dot(57, 52, "#9A5266")
    # Boca apenas abierta: está por preguntar algo.
    p.fill(oval(54, 59, 3, 1.8), "#7A3448", .5)
    p.ink([(49, 58), (54, 57), (59, 58)], (.3, .6, .3), "#8A4056")
    p.part(curve((26, 76), (38, 71), (52, 72), (62, 76), (60, 83), (44, 86), (28, 83)), knit, depth=6, cast=.3)
    for x in range(30, 60, 5):
        p.light(ribbon([(x, 75), (x - 1, 84)], (.6, .6)), -.22, .1)
    return p


def mabel() -> Portrait:
    """Armadillo supervisora: casco blanco impecable, lentes de leer y placas que se cierran si algo la asusta."""
    p = Portrait()
    skin, pale, plate, coat, hat, gold = "#B09478", "#E4D2B8", "#8A7A68", "#D8882E", "#F0E8DC", "#C8A048"
    shoulders(p, coat, 69, -4, 80, 6)
    p.part(curve((-6, 78), (30, 84), (60, 81), (82, 76), (82, 82), (60, 88), (30, 90), (-6, 85)), "#F4EEC8", depth=2.4, line=.6, cast=.08)
    # Placas de la nuca, una sobre otra.
    for i, (x, y, w) in enumerate(((2, 66, 22), (0, 56, 22), (2, 46, 21), (6, 36, 19), (12, 27, 16))):
        p.part(curve((x, y), (x + w * .5, y - 6), (x + w, y - 3), (x + w + 2, y + 6), (x + w * .5, y + 6), (x - 1, y + 9)), plate, depth=4, cast=.26)
        for k in range(3):
            p.light(oval(x + 5 + k * 5, y + 1 - k, 1.4, 1.2), .16, .3)
    p.part(curve((26, 46), (46, 50), (52, 62), (54, 78), (24, 78), (22, 60)), skin, depth=9, lift=-.14)
    p.part(curve((22, 34), (12, 22), (8, 4, 1), (20, 8), (28, 18), (32, 30)), skin, depth=5, cast=.22)
    p.part(curve((22, 27), (16, 19), (13, 10, 1), (20, 14), (26, 24)), "#D8A090", depth=3, line=.4, cast=.05)
    face = p.part(curve((22, 42), (26, 29), (38, 23), (52, 26), (60, 34), (70, 44), (80, 53), (80, 59), (70, 62), (54, 62), (40, 63), (28, 56)), skin, depth=14, cast=.24)
    p.fill(curve((44, 58), (56, 53), (72, 54), (80, 58), (68, 63), (50, 64)), pale, .7, face)
    for path in ([(54, 30), (57, 35), (55, 40)], [(60, 36), (63, 41), (60, 45)], [(66, 42), (69, 46), (66, 50)]):
        p.fold(path, .9, .18)
    p.part(oval(79.6, 54.6, 2.4, 2.4), "#4A343E", depth=2.4, line=.6, cast=0)
    p.dot(78, 53, "#A08890", 2, 1)
    mouth(p, (77, 58), (55, 60.6), "down", "#5E3E38")
    eyes(p, "stern", (39, 35), (60, 38), "#5A8A7A", "#6E5648")
    brow(p, [(37, 36), (44, 34), (51, 38)], "#4E3A32", 1.2)
    bags(p, (40, 45, 10), clip=face)
    # Lentes de leer, bajos sobre el hocico. Los usa para no mirar.
    for x, y, rx, ry in ((47, 47, 7.6, 5.4), (65, 48.6, 5.4, 4.4)):
        ring = curve((x - rx, y), (x - rx * .6, y - ry), (x + rx * .6, y - ry), (x + rx, y), (x + rx * .6, y + ry), (x - rx * .6, y + ry))
        p.light(ring, .13, .3)
        line(p, [(x - rx, y), (x - rx * .7, y - ry * .8), (x, y - ry), (x + rx * .7, y - ry * .8), (x + rx, y), (x + rx * .7, y + ry * .8), (x, y + ry), (x - rx * .7, y + ry * .8), (x - rx, y)], gold)
    line(p, [(54, 46), (57, 45), (60, 47)], gold)
    line(p, [(39, 47), (30, 44), (24, 42)], gold)
    # Casco blanco, sin un rasguño, con su número pintado.
    p.part(curve((22, 31), (22, 15), (34, 5), (50, 5), (62, 15), (65, 29), (44, 32)), hat, depth=14, cast=.26)
    p.part(curve((38, 28), (38, 9), (43, 4), (48, 6), (49, 29)), hat, depth=4, line=.6, cast=.12, lift=.03)
    p.part(curve((16, 34), (30, 28), (48, 30), (66, 28), (77, 33), (73, 38), (50, 36), (26, 39)), hat, depth=3.2, cast=.36)
    for x, rows in ((53, ("111", "..1", ".11", "..1", "111")), (57, ("111", "1.1", "1.1", "1.1", "111"))):
        for dy, row in enumerate(rows):
            for dx, on in enumerate(row):
                if on == "1":
                    p.dot(x + dx, 16 + dy, "#B8483A")
    p.part(curve((24, 72), (34, 64, 1), (44, 74), (42, 88, 1), (24, 88, 1)), "#F0E8DC", depth=4, cast=.24)
    p.part(curve((64, 72), (54, 64, 1), (46, 74), (48, 88, 1), (66, 88, 1)), "#F0E8DC", depth=4, cast=.24)
    return p


def varga() -> Portrait:
    """Zorrillo ejecutivo: copete perfecto, media sonrisa de catálogo y un perfume que no alcanza."""
    p = Portrait()
    black, white, snout, suit, gold, tie = "#2E2A38", "#F2EEE6", "#8A7E90", "#5A2E48", "#D8B04A", "#D8B04A"
    # Cola por detrás: enorme, imposible de disimular.
    p.part(curve((-6, 84), (-10, 56), (-2, 26), (12, 10), (24, 12), (24, 28), (16, 44), (18, 64), (22, 84)), black, depth=12)
    p.part(curve((-2, 78), (-4, 54), (4, 30), (14, 17), (19, 20), (16, 34), (8, 52), (8, 74)), white, depth=8, line=.4, cast=.05)
    p.strands([[(2, 72), (2, 52), (10, 30)], [(8, 70), (8, 52), (15, 32)]], 1.2, .2)
    shoulders(p, suit, 69, 4, 82, 7)
    p.part(curve((32, 50), (50, 52), (55, 64), (55, 78), (34, 80), (30, 64)), black, depth=8, lift=-.1)
    p.part(curve((36, 66), (46, 63), (56, 67), (56, 90, 1), (36, 90, 1)), "#E8E0EC", depth=4, cast=.12)
    p.part(curve((43, 68), (47, 66), (51, 68), (50, 74), (53, 90, 1), (42, 90, 1), (45, 74)), tie, depth=3, cast=.16)
    p.dot(46, 78, "#8A3A4A", 2, 2)
    p.dot(48, 83, "#8A3A4A", 2, 2)
    p.part(curve((14, 78), (24, 64, 1), (36, 72), (42, 90, 1), (14, 90, 1)), suit, depth=6, cast=.28, lift=.05)
    p.part(curve((74, 77), (64, 64, 1), (56, 72), (52, 90, 1), (76, 90, 1)), suit, depth=6, cast=.28, lift=.05)
    p.part(curve((66, 80), (72, 78, 1), (75, 84), (68, 86, 1)), white, depth=2, line=.6)      # Pañuelo
    p.part(oval(27, 34, 7, 7.4), black, depth=4, cast=.2)
    p.fill(oval(27.6, 34.4, 3.8, 4.2), "#A8707A", .5)
    p.part(oval(61, 27, 4.4, 4.8), black, depth=3, cast=.14)
    face = p.part(curve((26, 44), (29, 31), (41, 24), (55, 25), (63, 33), (70, 43), (79, 50), (79, 56), (70, 60), (56, 62), (42, 62), (31, 56)), black, depth=15, cast=.24, lift=.05)
    p.fill(curve((48, 24), (57, 26), (66, 37), (77, 47), (72, 49), (61, 42), (52, 33)), white, .7, face)
    p.fill(curve((50, 57), (60, 52), (72, 53), (79, 56), (68, 61), (54, 63)), snout, .62, face)
    p.part(curve((73, 46), (79, 46), (82, 50), (78, 53), (73, 51)), "#1E1420", depth=2.4, line=.6, cast=.05)
    p.dot(76, 47, "#A89AA8", 2, 1)
    # Sonríe porque es su trabajo: solo la boca.
    p.ink([(76, 55), (68, 57.6), (58, 57.4), (51, 53)], (.5, .8, .7, .3), "#1A0E18")
    eyes(p, "sly", (40, 36), (58, 35), "#C8B040", "#4A4256", "#FFF8E8")
    brow(p, [(38, 33), (45, 29.6), (52, 34)], "#F2EEE6", 1)
    brow(p, [(58, 33.6), (62, 31), (67, 33)], "#F2EEE6", .8)
    # Copete engominado: ni un pelo fuera de lugar.
    p.part(curve((28, 30), (30, 15), (42, 5), (58, 4), (70, 10), (73, 20, 1), (63, 17), (54, 20), (48, 27), (38, 27)), white, depth=11, cast=.26)
    p.strands([[(33, 26), (38, 14), (54, 8), (68, 14)], [(39, 25), (45, 15), (58, 12), (70, 18)], [(45, 24), (52, 17), (62, 16)]], 1.1, .22)
    p.light(ribbon([(38, 13), (48, 7), (60, 7)], (.4, 1.2, .4)), .2, .2)
    p.part(oval(26, 41, 1.7, 1.7), gold, depth=1.6, line=.6, cast=.1)
    return p

