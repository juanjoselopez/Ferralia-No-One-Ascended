"""Retratos del Astillero: quien suelda, quien cose, quien paga, quien manda y quien pregunta."""
from math import cos, pi, sin

from anatomy import bags, brow, eyes, grime, line, mouth, nose, patch, shoulders, worried
from brush import Portrait, curve, oval, ribbon


def remache() -> Portrait:
    """Pelícano: once años con el pico lleno de remaches y una sola pregunta, tarde."""
    p = Portrait()
    white, bill, pouch, apron, dark = "#E8E0D4", "#E08C36", "#EDB45C", "#7A4A34", "#343A4A"
    shoulders(p, white, 74, -4, 58, 8)
    p.part(curve((6, 78), (22, 72), (42, 76), (46, 90, 1), (2, 90, 1)), apron, depth=6, cast=.2)
    p.part(ribbon([(10, 90), (12, 78), (20, 70)], (2.4, 2.4, 2)), "#4A2E26", depth=2, cast=.16)
    p.part(curve((10, 40), (30, 42), (34, 56), (36, 74), (22, 80), (6, 74), (4, 56)), white, depth=11, lift=-.05)
    # La bolsa, llena: se adivinan los remaches desde afuera.
    bag = p.part(curve((38, 46), (56, 50), (78, 54), (74, 66), (60, 76), (44, 74), (36, 62)), pouch, depth=10, cast=.26)
    for x, y in ((48, 62), (55, 66), (62, 63), (54, 58), (66, 58), (47, 69)):
        p.light(oval(x, y, 2.6, 2.2), .2, .3, bag)
        p.light(oval(x + .8, y + 1.4, 2, 1), -.2, .3, bag)
    for path in ([(42, 52), (48, 62), (52, 72)], [(52, 54), (58, 62), (62, 72)]):
        p.fold(path, 1, .14)
    p.part(curve((34, 36), (50, 38), (70, 43), (84, 49), (85, 55, 1), (80, 53), (62, 51), (44, 48), (35, 46)), bill, depth=6, cast=.24)
    p.ink([(38, 47), (56, 50), (80, 53.6)], (.3, .6, .4), "#7A3E1E")
    p.fill(curve((80, 48), (85, 49), (86, 57, 1), (82, 54)), "#B8542E", .3)
    face = p.part(curve((8, 34), (12, 22), (24, 15), (36, 18), (43, 28), (43, 40), (36, 48), (22, 50), (11, 45)), white, depth=14, cast=.24)
    p.fuzz(face, 200, 340, 4, .1)
    p.fill(curve((24, 28), (34, 24), (42, 31), (41, 39), (32, 41), (25, 36)), "#E8B878", .7, face)
    for k in range(4):   # Copete en el cogote, chamuscado.
        p.part(curve((12, 26 + k * 4), (3 - k, 18 + k * 7), (-3 - k, 20 + k * 8, 1), (5, 28 + k * 5), (12, 32 + k * 3)), "#E0BC5A", depth=3, line=.6, cast=.14)
    grime(p, face, (18, 42, 4, 2.4, 10), (33, 22, 4, 1.8, -10))
    bags(p, (29, 37, 9), clip=face)
    eyes(p, "tired", (27, 27), None, "#6A8A5A", "#D8A060", "#FFF6E6")
    brow(p, [(26, 26), (32, 23.6), (39, 27)], "#8A6A4A", 1.1)
    # Máscara de soldar levantada, con once años de chispas.
    mask = p.part(curve((10, 22), (12, 4), (24, -4), (40, -2), (48, 10), (47, 20), (30, 15)), dark, depth=9, cast=.26)
    p.part(curve((22, 4, 1), (42, 3, 1), (43, 11, 1), (23, 12, 1)), "#4E947E", depth=3, line=.7, cast=.12)
    p.light(ribbon([(26, 9), (32, 5)], (.8, .5)), .4, .2)
    for x, y in ((16, 14), (20, 8), (44, 14), (17, 19)):
        p.light(oval(x, y, 1.3, 1), -.4, .2, mask)
    p.part(oval(13, 23, 3, 3), "#C8963E", depth=2, line=.6, cast=.1)
    return p


def harrow() -> Portrait:
    """Morsa: gorra, bigote y colmillos. Los ojos no tienen nada de almirante."""
    p = Portrait()
    skin, pad, coat, gold, ivory = "#94695A", "#C89A86", "#26365E", "#E0B048", "#F0E8D4"
    shoulders(p, coat, 70, -6, 88, 6)
    for k, x in enumerate((8, 17, 26)):   # Medallas brillantes, de guerras que no pasaron.
        p.part(curve((x - 3, 74, 1), (x + 3, 74, 1), (x + 3, 80, 1), (x - 3, 80, 1)), ("#B83E38", "#4682BE", "#548E5E")[k], depth=2, line=.5, cast=.06)
        p.part(oval(x, 84, 3.6), gold, depth=2, line=.5, cast=.1)
    p.part(curve((34, 74), (46, 82), (62, 74), (60, 90, 1), (38, 90, 1)), "#EDE6D6", depth=4, cast=.14)
    p.part(curve((60, 72), (76, 70), (86, 76), (84, 82), (64, 82)), gold, depth=4, cast=.18)
    head = p.part(curve((14, 44), (18, 30), (30, 22), (52, 21), (66, 28), (73, 42), (74, 58), (64, 70), (44, 76), (24, 70), (14, 58)), skin, depth=22, cast=.3)
    p.fuzz(head, 60, 140, 3, .1)
    for path in ([(18, 58), (24, 64), (32, 68)], [(17, 50), (21, 56), (26, 59)]):
        p.fold(path, 1.2, .2)
    for x, long in ((48, 25), (62, 23)):
        p.part(curve((x - 3.6, 58), (x + 3.6, 58), (x + 3, 72), (x + 1.4, 58 + long, 1), (x - 2, 72)), ivory, depth=4, cast=.22)
        p.ink([(x - .6, 64), (x + .4, 72)], (.2, .5), "#C8B890")
    near = p.part(curve((32, 54), (38, 47), (50, 47), (56, 55), (52, 64), (40, 67), (32, 62)), pad, depth=9, cast=.22)
    far = p.part(curve((56, 54), (60, 47), (69, 47), (75, 54), (72, 63), (62, 65), (56, 61)), pad, depth=8, cast=.2)
    for i, (x, y) in enumerate(((38, 54), (43, 57), (48, 54), (40, 60), (46, 62), (61, 53), (66, 56), (62, 59), (70, 53))):
        p.dot(x, y, "#6A4438", 1, 1)
        p.ink([(x, y), (x + (-4 if x < 55 else 4), y + 7), (x + (-7 if x < 55 else 6), y + 12 + i % 3)], (.3, .5, .2), "#E8DCC4")
    nose(p, 57, 46, 5, 3.4, "#3A2028")
    eyes(p, "kind", (34, 33), (58, 34), "#5A6A7A", "#7E5648", "#F8ECE0")
    bags(p, (34, 43, 11), (58, 43, 7), clip=head)
    worried(p, (44, 30), (58, 31), "#5A382E", 1.6)
    p.part(curve((10, 27), (30, 21), (54, 20), (74, 27), (72, 31), (54, 26), (30, 27), (13, 33)), "#141C34", depth=3, cast=.36)
    cap_ = p.part(curve((14, 24), (12, 10), (26, 2), (44, -3), (62, 3), (73, 12), (71, 24), (54, 18), (30, 19)), "#EDE8DC", depth=9, cast=.2)
    p.fold([(24, 6), (30, 12), (28, 18)], 1, .14)
    p.light(curve((58, 2), (73, 12), (71, 24), (60, 20)), -.12, .5, cap_)
    p.part(curve((14, 22), (30, 17), (54, 16), (72, 22), (71, 26), (54, 20.6), (30, 21.6), (15, 27)), gold, depth=2, line=.6, cast=.1)
    p.part(oval(46, 10, 5.4), gold, depth=3, line=.7, cast=.2)
    p.part(curve((46, 6, 1), (49, 12, 1), (43, 12, 1)), "#FFF0B8", depth=1, line=.4, cast=0)
    return p


def marga() -> Portrait:
    """Jirafa: la cara entra por arriba del retrato y todavía le sobra cuello. Alfileres y un hilo."""
    p = Portrait()
    fur, spot, pale, shawl = "#E0B064", "#A8683A", "#F6E6C4", "#C8584A"
    shoulders(p, "#5A7A8E", 80, 4, 64, 6)
    neck = p.part(curve((18, 34), (38, 36), (44, 52), (46, 74), (38, 88), (16, 88), (12, 66)), fur, depth=11, lift=-.05)
    for shape in ((22, 48, 5, 5), (34, 54, 4.6, 6), (22, 63, 5.4, 5), (36, 69, 5, 5), (24, 77, 5, 4.4)):
        p.fill(oval(*shape[:2], shape[2], shape[3], shape[0] % 40), spot, .6, neck)
    p.part(curve((4, 88), (14, 74), (30, 82), (48, 74), (60, 86), (58, 90, 1), (2, 90, 1)), shawl, depth=6, cast=.26)
    p.fold([(16, 80), (26, 87), (30, 90)], 1.2, .2)
    p.part(curve((50, 22), (61, 13), (73, 13, 1), (69, 22), (57, 28)), fur, depth=5, cast=.16)
    for x, tilt in ((44, 2), (30, -3)):   # Osiconos.
        p.part(ribbon([(x, 18), (x + tilt * .5, 8), (x + tilt, 1)], (3, 2.4, 2.4)), fur, depth=3, cast=.14)
        p.part(oval(x + tilt, -1, 4, 3.8), "#4E342A", depth=3, cast=.16)
    face = p.part(curve((16, 32), (20, 18), (32, 12), (46, 14), (55, 22), (64, 34), (76, 44), (79, 52), (73, 59), (60, 59), (46, 53), (30, 49), (19, 43)), fur, depth=15, cast=.28)
    p.fill(curve((62, 42), (72, 43), (80, 50), (76, 59), (64, 60), (58, 54)), pale, .8, face)
    for x, y, rx, ry in ((26, 26, 5, 4.4), (24, 38, 4.4, 4), (38, 18, 5, 3.6), (38, 44, 4.6, 3.6), (52, 44, 3.6, 3)):
        p.fill(oval(x, y, rx, ry, x), spot, .6, face)
    p.fill(oval(74, 48, 1.6, 1, 20), "#4A2E26", .4)
    mouth(p, (76, 55), (62, 55), "flat", "#5A3426")
    line(p, [(72, 56), (76, 64), (71, 72), (77, 82), (74, 90)], "#D8443A")   # El hilo, entre los dientes.
    eyes(p, "big", (37, 24), (57, 27), "#6A4A2A", "#C0884A", "#FFF8EA")
    for path in ([(37, 27), (33, 24)], [(38, 25), (35, 21)], [(41, 24), (39, 20)]):
        line(p, path, "#3A2420")
    p.part(curve((18, 28), (4, 20), (-4, 24, 1), (4, 33), (16, 36)), fur, depth=6, cast=.2)
    p.fill(curve((15, 30), (5, 24), (0, 25, 1), (6, 31), (14, 34)), "#D8988A", .6)
    p.part(oval(20, 15, 10, 9), "#6A3E4E", depth=8, cast=.22)   # Rodete que hace de alfiletero.
    p.strands([[(12, 14), (18, 9), (26, 10)], [(12, 19), (20, 15), (28, 16)]], 1.2, .26)
    for (x, y), (tx, ty), tone in (((14, 10), (7, 3), "#F0C858"), ((19, 7), (17, 1), "#8AC8E0"), ((25, 9), (28, 2), "#F0F0E8")):
        line(p, [(x, y), (tx, ty)], "#C8D0DC")
        p.part(oval(tx, ty, 1.7), tone, depth=1, line=.5, cast=0)
    return p


def nilo() -> Portrait:
    """Hipopótamo: chaleco salvavidas puesto en tierra firme. Si le preguntan, dice que es por la moda."""
    p = Portrait()
    skin, pink, vest, strap, brass = "#8A7E96", "#D8A8AC", "#D8703A", "#F0E8C0", "#D8963E"
    shoulders(p, "#4A6A7A", 74, -6, 88, 6)
    p.part(curve((2, 90, 1), (6, 74), (22, 66), (34, 72), (36, 90, 1)), vest, depth=9, cast=.2)
    p.part(curve((50, 90, 1), (52, 74), (64, 68), (78, 76), (80, 90, 1)), vest, depth=9, cast=.2)
    for a, b in (((4, 82), (35, 80)), ((51, 81), (79, 82))):
        p.part(ribbon([a, b], (2, 2)), strap, depth=1, line=.5, cast=.06)
    for x, y in ((18, 22), (54, 18)):
        p.part(oval(x, y, 6.4, 6.6), skin, depth=6, cast=.2)
        p.part(oval(x + .6, y + .6, 3.4, 3.6), "#B88A98", depth=3, line=.4, cast=.06)
    head = p.part(curve((14, 40), (18, 26), (32, 18), (50, 19), (60, 28), (62, 42), (54, 54), (30, 58), (17, 52)), skin, depth=16, cast=.24)
    snout = p.part(curve((28, 52), (38, 42), (56, 40), (72, 43), (81, 52), (80, 64), (68, 72), (46, 74), (31, 68), (26, 60)), skin, depth=16, cast=.28)
    p.fill(curve((30, 62), (48, 66), (68, 63), (80, 58), (79, 66), (66, 73), (46, 75), (32, 69)), pink, .8, snout)
    for x, y in ((58, 46), (71, 48)):
        p.part(oval(x, y, 4.4, 3.6), skin, depth=3, line=.5, cast=.12)
        p.fill(oval(x + .6, y + .4, 2, 1.4, 20), "#3A2838", .4)
    p.ink([(79, 62), (66, 64), (48, 65), (34, 68)], (.4, .8, .8, .3), "#5A3444")
    for x in (45, 62):
        p.part(curve((x - 2.4, 65, 1), (x + 2.4, 65, 1), (x + 1.8, 70), (x - 1.8, 70)), "#FFF6E0", depth=1, line=.5, cast=.06)
    for x, y in ((40, 56), (46, 53), (52, 57), (66, 55), (60, 58)):
        p.dot(x, y, "#5E526A", 1, 1)
    p.light(oval(24, 46, 5, 3), .1, .8, head)
    eyes(p, "big", (28, 30), (48, 31), "#6A5034", "#6E627C", "#FFF4E8")
    worried(p, (38, 27), (49, 27), "#5A4E68", 1.2)
    # Antiparras de buceo sin una sola gota.
    p.part(ribbon([(14, 34), (22, 22), (36, 16), (56, 18)], (2.2, 2.2, 2.2, 2)), "#4E3A34", depth=2, cast=.2)
    for x, y, r in ((50, 13, 7.4), (32, 13, 8.4)):
        p.part(oval(x, y, r, r * .92), brass, depth=4, cast=.22)
        p.part(oval(x + .4, y, r - 2.4, r * .92 - 2.2), "#8ACCD8", depth=3, line=.5, cast=0)
        p.light(ribbon([(x - r * .4, y + 1), (x + r * .1, y - r * .4)], (.9, .5)), .4, .2)
    line(p, [(23, 40), (21, 45), (22, 48)], "#A8E0EC")   # Una gota, y es de nervios.
    return p


def yara() -> Portrait:
    """Suricata: diez años, un moño de papel de guirnalda y tiza en los dedos de tanto cambiar el número."""
    p = Portrait()
    fur, pale, dark, coat, paper = "#CFA878", "#F6E8D0", "#5A3E34", "#4A6A9A", "#F0ECE0"
    shoulders(p, coat, 76, 12, 70, 7)
    for x in (28, 54):
        p.part(ribbon([(x, 74), (x + (2 if x < 40 else -3), 90)], (2, 2)), "#C8443A", depth=1, line=.5, cast=.08)
    p.part(curve((26, 60), (46, 60), (50, 74), (40, 82), (26, 76)), fur, depth=7, lift=-.06)
    for x, y in ((16, 38), (62, 32)):
        p.part(oval(x, y, 6, 6.6), dark, depth=5, cast=.16)
        p.fill(oval(x + .6, y + 1, 3, 3.6), "#8E6050", .6)
    face = p.part(curve((18, 40), (22, 27), (36, 20), (50, 22), (60, 31), (68, 45), (74, 52), (71, 58), (60, 61), (46, 65), (30, 62), (20, 53)), fur, depth=15, cast=.26)
    p.fuzz(face, 100, 200, 4, .12)
    p.fill(curve((34, 58), (50, 54), (68, 50), (73, 54), (69, 60), (54, 63), (42, 66), (30, 62)), pale, .8, face)
    p.fill(curve((30, 38), (38, 32), (47, 36), (47, 47), (38, 52), (30, 47)), dark, .9, face)
    p.fill(curve((53, 35), (59, 33), (64, 39), (63, 46), (56, 47), (52, 42)), dark, .8, face)
    nose(p, 72, 52, 2.8, 2.2, "#2A1820")
    mouth(p, (71, 56), (60, 60), "flat", "#6A4234")
    eyes(p, "big", (32, 36), (53, 36), "#8A6430", "#5A3E34", "#FFF8EC")
    brow(p, [(31, 32), (37, 29), (44, 31)], "#7A5638", 1)
    brow(p, [(53, 31), (58, 29), (62, 32)], "#7A5638", .9)
    # Moño hecho con lo que sobró de las guirnaldas.
    p.part(curve((34, 22), (20, 6), (6, 6, 1), (10, 20), (24, 28)), paper, depth=5, cast=.22)
    p.part(curve((34, 22), (32, 4), (44, -4, 1), (54, 6), (46, 20)), paper, depth=5, cast=.22)
    for a, b in (((14, 10), (26, 20)), ((38, 4), (38, 16))):
        p.part(ribbon([a, b], (1.8, 1.4)), "#D85A4A", depth=1, line=0, cast=0)
    p.part(oval(34, 22, 4.6, 4.2), "#E8C458", depth=3, cast=.2)
    for x, y in ((24, 56), (27, 59), (22, 52)):
        p.fill(oval(x, y, 1.6, 1.1), "#F8F6EE", .7, face)   # Tiza.
    return p


def auditor() -> Portrait:
    """El Auditor: más rayas que hueso. Nunca hizo falta que levantara la voz."""
    p = Portrait()
    bone, black, coat, mark = "#EAE0CA", "#1C1826", "#262232", "#6E2A2C"
    p.part(curve((-4, 90, 1), (0, 72), (14, 60), (62, 60), (78, 72), (86, 90, 1)), coat, depth=11)
    p.part(curve((8, 90, 1), (12, 66), (26, 58), (36, 72), (38, 90, 1)), "#6E2A2C", depth=6, cast=.2, lift=-.1)
    p.part(curve((74, 90, 1), (70, 68), (60, 60), (52, 72), (48, 90, 1)), "#6E2A2C", depth=6, cast=.2, lift=-.1)
    # La capucha: un agujero con una cara adelante.
    p.part(curve((6, 74), (4, 44), (12, 16), (32, -2), (54, -2), (70, 12), (78, 40), (76, 70), (62, 80), (40, 86), (18, 82)), black, depth=14, cast=.2, lift=.04)
    p.fill(curve((14, 66), (13, 42), (22, 18), (40, 8), (58, 14), (68, 34), (68, 60), (56, 76), (36, 80)), "#0C0812", 1)
    face = p.part(curve((22, 22), (40, 15), (58, 20, 1), (65, 34), (67, 50), (63, 64), (54, 76), (47, 82, 1), (37, 75), (27, 60), (21, 42)), bone, depth=12, cast=0)
    p.light(curve((22, 22), (44, 17), (49, 44), (47, 80), (34, 70), (24, 54)), -.1, .3, face)
    p.light(ribbon([(50, 18), (53, 40), (52, 58), (48, 78)], (.4, .8, .8, .4)), .24, .2, face)
    for slit in (curve((27, 36, 1), (37, 37), (47, 42, 1), (39, 41.6), (31, 40)), curve((64, 37, 1), (60, 37.4), (55, 42, 1), (59, 41.4), (63, 40))):
        p.part(slit, "#080510", depth=1, line=.8, cast=.12)
    # Las rayas: grupos de cinco, de arriba abajo, sin lugar libre.
    for row, (y, x0, n) in enumerate(((21, 28, 6), (28, 25, 8), (47, 25, 7), (55, 28, 7), (63, 31, 6), (71, 36, 4))):
        for k in range(n):
            x = x0 + k * 4.6
            p.fill(ribbon([(x, y), (x + .6, y + 6)], (.55, .5)), mark, .4, face)
        for g in range(n // 4):
            p.fill(ribbon([(x0 - 1.6 + g * 18, y + 5), (x0 + 15 + g * 18, y + .6)], (.5, .6)), mark, .4, face)
    p.ink([(60, 48), (62, 54), (58, 60)], (.2, .4, .2), "#8A7A62")
    p.dot(38, 39, "#9A948A", 1, 1)
    p.dot(59, 39, "#9A948A", 1, 1)
    return p


# ------------------------------------------------------- los delegados

def ostrich() -> Portrait:
    """Espiga: cuello largo, sombrero de paja fina, y la costumbre de mirar por si vienen."""
    p = Portrait()
    skin, straw, ruff, coat = "#D8A088", "#E4CC86", "#F2EADC", "#C89A38"
    shoulders(p, coat, 78, 2, 66, 7)
    ring = p.part(curve((10, 74), (24, 66), (44, 66), (54, 74), (44, 83), (20, 83)), ruff, depth=6, cast=.24)
    p.fuzz(ring, 200, 340, 6, .2)
    p.part(curve((24, 34), (40, 36), (42, 52), (44, 70), (34, 76), (22, 70), (22, 52)), skin, depth=8, lift=-.04)
    for y in (50, 57, 64):
        p.fold([(24, y), (32, y + 2), (42, y)], .9, .16)
    face = p.part(curve((18, 32), (22, 21), (34, 16), (46, 18), (53, 26), (53, 36), (44, 43), (28, 44), (19, 40)), skin, depth=13, cast=.24)
    p.part(curve((49, 26), (62, 28), (76, 33), (80, 37, 1), (68, 38), (51, 37)), "#E08C36", depth=5, cast=.16)
    p.ink([(51, 33.6), (64, 34), (78, 36.6)], (.3, .5, .2), "#8A4A20")
    eyes(p, "big", (33, 22), (49, 23), "#5A7A4A", "#C08A72", "#FFF8EE")
    for path in ([(33, 25), (29, 22)], [(34, 23), (31, 19)], [(37, 22), (35, 18)]):
        line(p, path, "#3A2420")
    brow(p, [(33, 20), (39, 18), (45, 21)], "#7A5444", 1)
    p.part(curve((-2, 24), (14, 15), (38, 12), (60, 14), (76, 20), (60, 22), (38, 18), (14, 22)), straw, depth=3, cast=.3)
    crown = p.part(curve((18, 16), (18, 4), (30, -2), (46, 0), (54, 8), (54, 15), (38, 12)), straw, depth=8, cast=.16)
    for path in ([(22, 6), (32, 3), (46, 5)], [(20, 11), (34, 7), (52, 10)]):
        p.strands([path], 1, .2)
    p.part(curve((18, 12), (36, 7.6), (54, 11), (54, 16), (36, 12.6), (18, 17)), "#8E3C30", depth=2, line=.5, cast=.1)
    p.part(ribbon([(20, 12), (12, 2), (8, -4)], (.8, 1.8, .6)), "#D8B04A", depth=2, line=.5, cast=.08)   # Una espiga.
    return p


def gorilla() -> Portrait:
    """Veleta: capucha de cuero blanco y el cuello hundido, de vivir siempre con viento."""
    p = Portrait()
    fur, skin, coat, hood = "#55525F", "#8C8896", "#38807E", "#E4DCCC"
    shoulders(p, coat, 66, -8, 92, 4)
    p.part(curve((20, 82), (40, 74), (62, 80), (66, 90, 1), (16, 90, 1)), hood, depth=7, cast=.2)
    cowl = p.part(curve((6, 52), (10, 24), (26, 6), (50, 4), (68, 16), (76, 42), (72, 66), (56, 78), (28, 80), (10, 70)), hood, depth=14, cast=.24)
    p.fuzz(cowl, 120, 260, 6, .16)
    face = p.part(curve((18, 48), (22, 28), (36, 17), (54, 18), (66, 31), (70, 50), (62, 66), (44, 71), (26, 66)), fur, depth=15, cast=.3)
    p.fuzz(face, 80, 160, 3, .14)
    p.part(curve((28, 38), (40, 32), (56, 33), (66, 40), (67, 46), (54, 44), (40, 44), (29, 46)), fur, depth=7, cast=.36, lift=.05)
    p.part(curve((32, 52), (42, 46), (58, 46), (68, 52), (68, 61), (58, 68), (42, 69), (32, 62)), skin, depth=10, cast=.18)
    for x in (47, 58):
        p.part(oval(x, 52, 4.4, 3.4), "#6E6A78", depth=3, line=.5, cast=.08)
        p.fill(oval(x + .3, 52.6, 2, 1.6), "#1E1A26", .5)
    p.ink([(67, 63), (54, 61.6), (38, 65)], (.4, .8, .4), "#33303C")
    eyes(p, "small", (37, 41), (58, 42), "#C89A3A", "#4A4854", "#F4ECE0")
    p.part(curve((34, 40), (42, 37), (52, 40), (51, 42), (42, 40.6), (35, 43)), fur, depth=2, cast=.2)
    for path in ([(6, 52), (2, 60), (6, 70)], [(74, 48), (80, 56), (77, 66)]):   # Cintas para que no se vuele.
        p.part(ribbon(path, (2, 1.8, 1)), "#C8743C", depth=2, line=.5, cast=.12)
    p.part(ribbon([(40, 6), (41, -2)], (1.2, 1)), "#B8903C", depth=1, line=.5)
    p.part(curve((41, -6), (56, -4), (62, 1, 1), (52, 3), (41, 1)), "#C8443A", depth=3, line=.7, cast=.14)
    return p


def toucan() -> Portrait:
    """Alto Vitral: el pico ocupa medio retrato y la lente, el resto. Tose cada cuatro palabras."""
    p = Portrait()
    black, coat, cream, beak, brass = "#2A2638", "#863A66", "#FFF2D8", "#EE9E3A", "#D8A844"
    shoulders(p, coat, 74, -6, 60, 7)
    p.part(curve((8, 80), (22, 70), (40, 74), (46, 86), (30, 90, 1), (10, 90, 1)), "#F0C858", depth=4, cast=.16)
    p.part(curve((6, 40), (28, 40), (34, 56), (36, 74), (20, 82), (4, 74), (0, 56)), black, depth=11, lift=-.04)
    p.fill(curve((16, 50), (30, 46), (37, 56), (36, 72), (22, 78), (14, 66)), cream, .8)
    face = p.part(curve((4, 36), (8, 20), (20, 11), (34, 14), (42, 25), (41, 38), (32, 47), (16, 48), (6, 44)), black, depth=14, cast=.24)
    p.fill(curve((19, 27), (27, 21), (36, 26), (37, 36), (28, 41), (19, 36)), "#52B4CE", .7, face)
    p.part(curve((38, 20), (52, 15), (68, 20), (80, 32), (85, 46, 1), (76, 44), (58, 43), (40, 42)), beak, depth=11, cast=.22)
    p.fill(curve((71, 22), (80, 32), (85, 46, 1), (78, 44), (73, 34)), "#C43A34", .8)
    p.fill(curve((42, 24), (54, 19), (64, 22), (62, 27), (50, 27), (42, 30)), "#88BE52", .8)
    p.ink([(40, 36), (58, 37), (74, 40), (82, 44)], (.4, .7, .6, .3), "#8A4A1C")
    for x in (48, 54, 60, 66):
        p.ink([(x, 35), (x + 1.4, 39)], (.4, .3), "#8A4A1C")
    eyes(p, "sly", (23, 26), None, "#3A5A8A", "#2E8EA8", "#FFF6E0")
    line(p, [(6, 60), (12, 63), (18, 61)], "#4A4460")
    # Lente de vidriera sobre el pico.
    p.part(ribbon([(30, 16), (44, 10), (56, 11)], (1.2, 1.2, 1.2)), brass, depth=1, line=.6, cast=.12)
    p.part(oval(60, 9, 9, 8.6), brass, depth=3, cast=.26)
    p.part(oval(60, 9, 6.8, 6.4), "#8ADAEC", depth=3, line=.5, cast=0)
    p.fill(curve((56, 5, 1), (61, 4), (59, 10, 1)), "#F0A8C8", .4)
    p.fill(curve((62, 9, 1), (66, 8), (62, 14, 1)), "#F0D868", .4)
    p.dot(57, 6, "#FFFFFF", 2, 2)
    # Pañuelo para el humo.
    p.part(curve((0, 54), (14, 50), (32, 48), (38, 54), (22, 60), (2, 64)), "#C8D8E4", depth=4, cast=.22)
    p.fold([(6, 57), (18, 54), (32, 52)], 1, .16)
    return p


def crab() -> Portrait:
    """Puerto Salvia: los ojos en la punta de dos ramas, y no saben a dónde mirar."""
    p = Portrait()
    red, light, coat, straw = "#CE5A38", "#E8885A", "#38808E", "#E4D092"
    for x, side in ((9, -1), (77, 1)):   # Pinzas a los costados del cuadro.
        p.part(curve((x + 4 * side, 58), (x + 13 * side, 40), (x + 6 * side, 20), (x - 5 * side, 13, 1), (x - 1 * side, 30), (x - 4 * side, 44), (x - 4 * side, 56)), light, depth=8, cast=.2)
        p.part(curve((x - 4 * side, 58), (x - 12 * side, 44), (x - 11 * side, 28, 1), (x - 6 * side, 38), (x - 1 * side, 46)), light, depth=5, cast=.2)
        p.part(oval(x, 60, 11, 12), red, depth=9, cast=.24)
        p.part(curve((x - 8 * side, 70), (x + 8 * side, 70), (x + 6 * side, 90, 1), (x - 6 * side, 90, 1)), red, depth=6, cast=.2)
    shell = p.part(curve((8, 66), (12, 52), (26, 44), (44, 42), (62, 46), (74, 56), (77, 68), (66, 78), (42, 82), (18, 78)), red, depth=16, cast=.28)
    for x, y, r in ((24, 54, 3), (34, 49, 2.4), (58, 51, 2.6), (66, 60, 2.2), (18, 64, 2.2)):
        p.light(oval(x, y, r, r * .8), .2, .4, shell)
    p.part(curve((10, 74), (24, 78), (44, 80), (64, 78), (76, 72), (80, 90, 1), (6, 90, 1)), coat, depth=6, cast=.24)
    p.part(curve((42, 80, 1), (47, 80, 1), (48, 90, 1), (42, 90, 1)), "#E0BC50", depth=1, line=.5, cast=.06)
    for x, tip in ((32, 24), (54, 58)):
        p.part(ribbon([(x, 48), ((x + tip) / 2, 34), (tip, 24)], (3.4, 3, 3)), red, depth=3, cast=.16)
        p.part(oval(tip, 17, 9, 9.4), "#FFF6E6", depth=7, cast=.22)
        p.fill(oval(tip + (3 if tip < 40 else -3), 18, 4, 5), "#2A3A4A", .4)
        p.fill(oval(tip + (3 if tip < 40 else -3), 18, 2, 3), "#0E0A14", .3)
        p.dot(tip + (1 if tip < 40 else -5), 14, "#FFFFFF", 2, 2)
        p.part(curve((tip - 9, 14), (tip - 5, 7), (tip + 5, 7), (tip + 9, 14), (tip, 11)), red, depth=3, line=.7, cast=.2)
    p.ink([(34, 66), (42, 63.6), (52, 66)], (.4, .9, .4), "#5A1E1A")
    p.ink([(31, 60), (27, 64)], (.3, .5), "#8A3222")
    p.ink([(56, 60), (60, 64)], (.3, .5), "#8A3222")
    hat = p.part(curve((14, 46), (28, 40), (44, 38), (60, 41), (72, 48), (58, 47), (44, 44), (28, 46)), straw, depth=3, cast=.28)
    p.part(curve((32, 40), (34, 32), (44, 29), (52, 33), (54, 41), (44, 38.6)), straw, depth=5, cast=.16)
    p.part(curve((32, 38), (44, 35), (54, 38), (54, 41.6), (44, 39), (32, 42)), "#3E8A9A", depth=1, line=.5, cast=.08)
    return p


if __name__ == "__main__":
    from PIL import Image
    group = (remache, harrow, marga, nilo, yara, auditor, ostrich, gorilla, toucan, crab)
    ims = [f().image() for f in group]
    s = ims[0].width * 3
    sheet = Image.new("RGB", (5 * s, 2 * s), (44, 33, 70))
    for k, im in enumerate(ims):
        big = im.resize((s, s), 0)
        sheet.paste(big, (k % 5 * s, k // 5 * s), big)
    sheet.save("/tmp/hull.png")
