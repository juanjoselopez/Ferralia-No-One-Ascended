"""Retratos de las máquinas: lo que habla sin tener cara."""
from anatomy import stitch
from brush import Portrait, curve, oval, ribbon


STEEL, DARK_STEEL, EDGE_STEEL = "#6A7090", "#3C4258", "#A8AEC6"


def drone() -> Portrait:
    """Dron vigía de la compañía: un ojo rojo que apunta antes de hablar."""
    p = Portrait()
    for x, w in ((13, 22), (71, 18)):
        p.part(ribbon([(x, 13), (x + (12 if x < 40 else -10), 26)], (2, 2.6)), DARK_STEEL, depth=2)
        p.part(oval(x, 10, w, 2.4), "#C8D2E2", depth=2, line=.6)
        p.part(oval(x, 11, 3.4, 3.4), EDGE_STEEL, depth=3, line=.7)
    p.part(ribbon([(41, 20), (41, 8), (42, 3)], (1.6, 1.2, 1)), DARK_STEEL, depth=1.6)
    p.part(oval(42, 3, 2.8, 2.8), "#F0483C", depth=3, line=.6, lift=.12)
    p.part(curve((12, 44), (14, 30), (24, 20), (42, 17), (60, 20), (70, 30), (72, 44), (68, 58), (56, 68), (42, 71), (28, 68), (16, 58)), STEEL, depth=16)
    p.part(curve((14, 52, 1), (30, 58), (54, 58), (70, 52, 1), (66, 61), (56, 68), (42, 71), (28, 68), (18, 61)), DARK_STEEL, depth=7, line=.7, cast=.12)
    for path in ([(22, 23), (27, 34), (24, 50)], [(62, 23), (66, 34), (67, 48)]):
        p.fold(path, .8, .34, .16)
    # Visor: la chapa se abre alrededor del ojo.
    p.part(curve((22, 34), (32, 25), (52, 24), (66, 31), (67, 46), (56, 56), (36, 57), (24, 50)), EDGE_STEEL, depth=4, cast=.2, lift=-.06)
    p.part(curve((26, 36), (34, 29), (52, 28), (62, 34), (63, 45), (54, 52), (36, 53), (28, 47)), "#1A1628", depth=4, line=.8, cast=.3)
    p.part(oval(46, 41, 11, 11), "#C02A38", depth=10, line=.6, cast=0)
    p.part(oval(47.4, 41, 6.4, 6.6), "#F4584A", depth=6, line=0, cast=0, lift=.06)
    p.part(oval(48.4, 41, 2.6, 2.8), "#FFE2B0", depth=2, line=0, cast=0, lift=.1)
    p.fill(oval(41, 35, 2.8, 2.2), "#FFFFFF", .9)
    for x in (32, 58):
        p.light(ribbon([(x, 38), (x, 44)], (.4, .4)), .4, .1)                          # Marcas de la mira
    for x, y in ((18, 40), (20, 58), (64, 59), (42, 21), (30, 64), (54, 65)):
        p.dot(x, y, "#D8DEEE", 2, 1)
        p.dot(x, y + 1, "#2A2C40", 2, 1)
    p.part(curve((36, 68), (48, 68), (47, 77), (42, 81, 1), (37, 77)), EDGE_STEEL, depth=4, cast=.2)     # Aguja de descarga
    p.fill(oval(42, 75, 1.6, 2.6), "#5CE0C8", .8)
    p.dot(28, 62, "#E8B040", 3, 2)
    p.dot(33, 63, "#E8B040", 3, 2)
    return p


def garm() -> Portrait:
    """GARM-7: el perro grande. Mandíbula de prensa y una rendija roja por ojo."""
    p = Portrait()
    iron, dark = "#5E6484", "#343A50"
    p.part(curve((38, 24), (42, 10), (48, -2, 1), (54, 10), (55, 24), (47, 28)), dark, depth=5)
    # Cuello de placas y lomo con púas.
    p.part(curve((-8, 90, 1), (-6, 60), (8, 48), (28, 46), (44, 56), (52, 72), (54, 90, 1)), dark, depth=16)
    for path in ([(4, 52), (18, 62), (36, 66)], [(-2, 64), (16, 74), (44, 78)]):
        p.fold(path, 1.4, .3, .18)
    for x, y in ((-2, 58), (8, 48)):
        p.part(curve((x - 6, y + 6, 1), (x - 1, y - 9, 1), (x + 7, y + 3, 1)), EDGE_STEEL, depth=3, line=.8)
    p.part(oval(27, 76, 10, 10), "#1A1628", depth=4, line=.8)
    p.part(oval(27, 76, 7.4, 7.4), "#3EC0AE", depth=7, line=.5, cast=0)                # Núcleo azul del pecho
    p.fill(oval(24, 72, 2.4, 1.8), "#E8FFF8", .9)
    # Mandíbula de abajo, abierta.
    p.fill(curve((34, 48), (58, 52), (80, 50), (78, 62), (56, 66), (38, 60)), "#2A1020", .5)
    p.fill(curve((40, 54), (58, 57), (72, 55), (64, 62), (46, 61)), "#A8322E", .55)
    p.part(curve((22, 50), (34, 56), (50, 62), (66, 63), (78, 58, 1), (79, 65), (68, 72), (48, 73), (32, 67), (22, 60)), dark, depth=7, cast=.26, lift=.05)
    for x, y in ((46, 63), (54, 64.6), (62, 64.6), (70, 62.6)):
        p.part(curve((x, y + 1, 1), (x + 2.6, y - 6, 1), (x + 5.4, y + .6, 1)), "#D8D2C4", depth=2, line=.7, cast=.08)
    # Cráneo de planchas en cuña.
    skull = p.part(curve((12, 42), (14, 26, 1), (28, 16), (44, 15, 1), (58, 24), (72, 34), (82, 42, 1), (82, 51, 1), (66, 53), (48, 53), (32, 55), (18, 53)), iron, depth=12, cast=.26)
    p.part(curve((30, 17), (44, 15, 1), (58, 24), (71, 34), (66, 37), (52, 29), (38, 25)), EDGE_STEEL, depth=3, line=.6, cast=.16, lift=-.06)
    p.light(ribbon([(32, 27), (33, 40), (30, 54)], (.6, .8, .6)), -.42, .05, skull)
    p.light(ribbon([(56, 46), (66, 45), (80, 46)], (.5, .6, .4)), -.36, .05, skull)
    for x, y in ((46, 52), (54, 52.4), (62, 52.4), (70, 52), (77, 51)):
        p.part(curve((x - 2.8, y - 1, 1), (x + 2.8, y - 1, 1), (x + .4, y + 8, 1)), "#EEE8DA", depth=2, line=.7, cast=.1)
    p.part(curve((40, 32, 1), (52, 34), (62, 41, 1), (58, 45), (48, 45), (42, 40)), "#1A1020", depth=3, line=.9, cast=.2)
    p.fill(curve((44, 36), (52, 36.6), (59, 41), (54, 43), (47, 42)), "#C8262C", .6)
    p.fill(curve((47, 37.6), (52, 38), (56, 41), (50, 41.4)), "#FF6A48", .7)
    p.dot(50, 38, "#FFE8B8", 3, 2)
    for y in (30, 35, 40, 45):
        p.light(ribbon([(16, y), (26, y)], (.8, .8)), -.5, .05, skull)                  # Rejillas del oído
        p.light(ribbon([(16, y + 1.6), (26, y + 1.6)], (.4, .4)), .2, .05, skull)
    p.dot(77, 41, "#1A1020", 3, 2)
    for x, y in ((36, 30), (36, 48), (64, 40), (74, 48), (52, 49), (20, 50)):
        p.dot(x, y, "#D0D6E8", 2, 1)
        p.dot(x, y + 1, "#2A2C40", 2, 1)
    stitch(p, [(37, 44), (41, 48), (47, 49)], "#E09A50", 2)                            # Soldadura vieja
    p.part(curve((14, 28), (15, 12), (21, -3, 1), (29, 10), (32, 22), (24, 28)), iron, depth=5, cast=.26)
    p.part(curve((19, 25), (20, 14), (22, 5, 1), (26, 14), (27, 22)), dark, depth=3, line=.6, cast=.06)
    return p


def eco() -> Portrait:
    """Eco: porcelana de los Hacedores, alas de antena y un ojo que está aprendiendo a mirar."""
    p = Portrait()
    shell, trim, glow = "#DCE6E2", "#8AA6A8", "#3EC8B8"
    p.part(curve((20, 40), (8, 34), (0, 22), (1, 12, 1), (12, 20), (24, 32)), trim, depth=5)
    p.part(curve((66, 32), (76, 22), (82, 10, 1), (84, 24), (78, 36), (68, 42)), trim, depth=5)
    p.fold([(5, 18), (12, 27), (20, 35)], .9, .24)
    p.part(ribbon([(44, 20), (45, 12), (46, 7)], (2, 1.6, 1.4)), trim, depth=2)
    p.part(oval(46, 6, 4.4, 4.4), glow, depth=5, lift=.12)
    p.dot(47, 3, "#FFFFFF", 2, 2)
    p.part(oval(44, 48, 31, 30), shell, depth=24)
    p.light(ribbon([(16, 40), (22, 26), (36, 20)], (.4, .6, .3)), -.2, .1)
    p.part(curve((16, 60), (30, 72), (56, 73), (72, 60), (66, 72), (46, 79), (24, 73)), trim, depth=6, line=.6, cast=.08)
    p.part(oval(48, 46, 20, 19.4), "#5E7C82", depth=5, cast=.24)
    p.part(oval(48.6, 46, 17, 16.6), "#12303A", depth=5, line=.6, cast=.2)
    p.part(oval(50, 46, 11.6, 12), glow, depth=11, line=.5, cast=0, lift=.04)
    p.part(oval(51.6, 46, 6, 7), "#8CF4E0", depth=6, line=0, cast=0, lift=.1)
    p.part(oval(52.4, 46.4, 2.8, 4.2), "#0E2832", depth=2, line=0, cast=0)
    p.fill(oval(46, 40, 3, 2.6), "#FFFFFF", .9)
    p.dot(57, 52, "#DFFFF8", 2, 2)
    p.part(curve((31, 40), (38, 29), (52, 26), (63, 33), (54, 33), (42, 35)), shell, depth=3, line=.7, cast=.26)   # Párpado atento
    for path in ([(24, 56), (29, 60), (28, 66)], [(66, 30), (69, 35), (68, 40)], [(30, 26), (33, 30), (31, 33)]):   # Grietas viejas
        p.light(ribbon(path, (.4, .7, .3)), -.4, .05)
    for x in (38, 42, 46, 50):
        p.dot(x, 71, "#3EC8B8", 2, 1)
    return p


def voice() -> Portrait:
    """La voz de los Hacedores: una onda en una pantalla que lleva siglos prendida."""
    p = Portrait()
    case, screen, glow = "#C4D2CE", "#123038", "#5CE0C8"
    p.part(curve((6, 14), (12, 8), (72, 8), (78, 14), (78, 72), (72, 78), (12, 78), (6, 72)), case, depth=7)
    p.part(curve((13, 18), (17, 14), (67, 14), (71, 18), (71, 58), (67, 62), (17, 62), (13, 58)), "#4E6A70", depth=3, line=.7, cast=.1, lift=-.1)
    glass = p.part(curve((16, 20), (20, 17), (64, 17), (68, 20), (68, 56), (64, 59), (20, 59), (16, 56)), screen, depth=10, line=.5, cast=.2)
    p.fill(oval(42, 38, 25, 17), "#17464C", .5, glass)
    heights = (1, 2, 4, 3, 7, 5, 11, 8, 15, 10, 13, 6, 9, 4, 6, 3, 2, 1)
    for i, h in enumerate(heights):
        x = 18 + i * 2.7
        p.fill(ribbon([(x, 38 - h - 1), (x, 38 + h + 1)], (1.1, 1.1)), "#1E7470", .55, glass)
        p.fill(ribbon([(x, 38 - h), (x, 38 + h)], (.55, .55)), glow, .8, glass)
    for y in range(18, 59, 3):
        p.light(ribbon([(16, y), (68, y)], (.45, .45)), -.14, .05, glass)
    p.light(curve((20, 20, 1), (38, 20, 1), (24, 40, 1), (20, 42, 1)), .16, .3, glass)
    p.light(ribbon([(57, 17), (54, 26), (60, 31), (58, 38)], (.4, .5, .4, .2)), .5, .05, glass)   # Vidrio rajado
    for x in (18, 24, 30, 36, 42):
        p.part(ribbon([(x, 67), (x, 73)], (1.1, 1.1)), "#2E444A", depth=1, line=0, cast=0)
    p.part(oval(56, 70, 3.4, 3.4), "#B08E50", depth=3, line=.7)
    p.part(oval(67, 70, 2.8, 2.8), glow, depth=3, line=.7, lift=.1)
    p.part(curve((-2, 60), (8, 62), (10, 74), (20, 80), (18, 86), (4, 86), (-2, 78)), "#6E8E58", depth=5)   # Musgo
    p.part(curve((70, 2), (82, 6), (84, 20), (76, 18), (74, 11), (66, 9)), "#6E8E58", depth=5)
    return p


def rootmother() -> Portrait:
    """La Raíz Madre: un cuidador de invernadero al que nadie le avisó que ya no hacía falta."""
    p = Portrait()
    metal, bark, leaf, light = "#8AA2A6", "#6E4A36", "#5E9E48", "#8CC45A"
    for a in (((14, 40), (6, 26), (8, 8)), ((26, 20), (22, 10), (26, -2)), ((58, 20), (62, 10), (58, -2)), ((70, 40), (78, 26), (76, 8)), ((42, 18), (42, 8), (44, -2))):
        p.part(ribbon(a, (5, 4, 2.6)), bark, depth=4)
        p.strands([[(a[0][0] - 1, a[0][1]), (a[1][0] - 1, a[1][1]), a[2]]], .9, -.2)
    p.part(curve((8, 90, 1), (10, 40), (20, 22), (36, 16), (50, 16), (66, 22), (74, 40), (78, 90, 1)), metal, depth=14)
    p.fold([(12, 66), (42, 70), (74, 66)], 1, .3)
    for x, y in ((15, 44), (69, 44), (24, 26), (60, 26), (16, 60), (69, 60)):
        p.dot(x, y, "#4E646A", 2, 2)
        p.dot(x, y, "#D8E4E4")
    p.part(oval(42, 44, 24, 23), "#50666C", depth=5, cast=.24)
    p.part(oval(42, 44, 20.6, 19.6), "#14303A", depth=5, line=.7, cast=.24)
    p.part(oval(43, 44, 14.4, 14.4), "#4EBE8E", depth=13, line=.5, cast=0)
    p.part(oval(44.4, 44, 8, 9), "#A4F0B4", depth=7, line=0, cast=0, lift=.06)
    p.part(oval(45, 44.4, 3.6, 5.6), "#12303A", depth=3, line=0, cast=0)
    p.fill(oval(37, 37, 3.6, 3), "#FFFFFF", .9)
    p.dot(52, 51, "#E8FFE8", 2, 2)
    p.part(curve((20, 38), (28, 24), (44, 20), (60, 28), (65, 38), (52, 31), (34, 31)), metal, depth=4, line=.8, cast=.3)   # Párpado triste
    p.part(ribbon([(4, 90), (10, 78), (24, 72), (38, 78)], (4, 4, 3, 1.4)), bark, depth=4)
    p.part(ribbon([(80, 90), (74, 78), (62, 73), (50, 80)], (4, 4, 3, 1.4)), bark, depth=4)
    for x, y, r, c in ((6, 8, 9, leaf), (26, 0, 9, light), (44, -1, 9, leaf), (60, 1, 9, light), (78, 9, 9, leaf), (14, 16, 6, light), (71, 18, 6, leaf), (24, 72, 6, light), (62, 74, 6, leaf)):
        p.part(oval(x, y, r, r * .74), c, depth=6, cast=.2)
        p.light(ribbon([(x - r * .5, y + 1), (x, y - 1), (x + r * .5, y - 2)], (.3, .6, .2)), .2, .2)
    p.part(oval(31, 69, 2.6, 2.6), "#F0B0C8", depth=2, line=.6)                      # Una flor: nadie la plantó
    p.dot(31, 69, "#F8E070")
    return p
