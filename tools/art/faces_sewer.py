"""Retratos de abajo: el Clan Cloaca y los que viven bajo la ciudad."""
from anatomy import brow, eyes, line, mouth, nose, shoulders, stitch, whiskers, worried
from brush import Portrait, curve, oval, ribbon


def tula() -> Portrait:
    """Zarigüeya mayor: cara blanca, orejas de papel y un rodete que ha visto tres mudanzas."""
    p = Portrait()
    fur, face_, ear, shawl, dress = "#8E8890", "#F2ECE6", "#4A3E4C", "#B8803E", "#7A5A6A"
    line(p, [(24, 16), (36, 11), (54, 2)], "#D8B068")
    p.part(oval(39, 12, 9, 8.4), fur, depth=8)                       # Rodete
    p.strands([[(32, 13), (38, 7), (45, 8)], [(32, 17), (39, 12), (47, 13)]], 1, -.2)
    p.part(oval(54, 2.4, 2.2), "#D85A4A", depth=2, line=.6)
    p.part(oval(55, 17, 7, 8, 16), ear, depth=5)
    p.part(oval(56, 17, 4, 5, 16), "#C88A94", depth=3, line=.3, lift=-.05)
    shoulders(p, dress, 70, 4, 76, 7)
    p.part(curve((22, 52), (46, 56), (50, 78), (22, 78)), fur, depth=8, lift=-.16)
    face = p.part(curve((17, 38), (22, 25), (36, 18), (50, 22), (58, 31), (68, 40), (79, 47), (80, 51), (72, 55), (58, 59), (44, 62), (34, 68, 1), (32, 61), (22, 63, 1), (22, 54)), fur, depth=14, cast=.24)
    p.fill(curve((34, 34), (44, 29), (55, 30), (68, 40), (79, 47), (79, 52), (60, 59), (44, 62), (32, 60), (27, 48)), face_, .74, face)
    p.fuzz(face, 40, 60, 3.4, .08)
    p.fill(curve((40, 33), (48, 32), (52, 38), (46, 43), (38, 40)), "#A89CA4", .6, face)   # Ojeras oscuras
    p.fill(curve((56, 32), (62, 35), (62, 40), (57, 39)), "#A89CA4", .6, face)
    for path in ([(36, 46), (40, 49), (40, 54)], [(32, 44), (35, 48), (34, 53)], [(58, 47), (62, 49), (63, 52)]):
        p.fold(path, .7, .16, .06)
    p.part(curve((10, 34), (4, 22), (12, 14), (22, 12), (31, 18), (33, 28), (26, 36)), ear, depth=5, cast=.26)
    p.part(curve((13, 30), (10, 22), (16, 17), (24, 18), (28, 25), (23, 32)), "#D8949C", depth=4, line=.4, cast=.1, lift=-.04)
    nose(p, 79, 47.6, 2.8, 2.4, "#D87A84", 14)
    mouth(p, (78, 51), (51, 56), "down", "#7A5A60")
    worried(p, (49, 27.6), (57, 28.4), "#6E6470", .9)
    eyes(p, "kind", (39, 32), (57, 32), "#6A5A88", "#8E8088")
    p.part(curve((2, 78), (12, 66), (28, 67), (44, 73), (58, 67), (70, 70), (76, 80), (74, 90, 1), (2, 90, 1)), shawl, depth=9, cast=.3)
    p.fold([(6, 82), (24, 78), (44, 80)], 1.4, .28)
    p.fold([(46, 80), (60, 78), (72, 80)], 1.3, .26)
    p.fold([(16, 70), (32, 74), (45, 78)], 1, .2)
    p.part(oval(46, 78, 3.6, 3), "#6E8E78", depth=3, line=.7)
    stitch(p, [(4, 87), (24, 84), (46, 87), (74, 85)], "#F0D090", 3)
    return p


def moss() -> Portrait:
    """Topo chico: casco prestado con lámpara, hocico rosado y ojos que casi no usa."""
    p = Portrait()
    fur, pink, hat, coat = "#54424E", "#E88C92", "#D8963A", "#6A8E4E"
    p.part(curve((12, 90, 1), (16, 80), (30, 74), (56, 74), (68, 80), (72, 90, 1)), coat, depth=8)
    p.part(ribbon([(24, 76), (26, 84), (26, 90)], (2.4, 2.4, 2.4)), "#C8B48A", depth=2)
    p.part(ribbon([(56, 76), (56, 84), (55, 90)], (2.4, 2.4, 2.4)), "#C8B48A", depth=2)
    face = p.part(curve((16, 58), (18, 42), (30, 32), (48, 32), (60, 40), (66, 50), (70, 57), (67, 64), (56, 70), (40, 76), (24, 72)), fur, depth=17, cast=.24)
    p.fuzz(face, 80, 90, 3, .1)
    p.light(curve((50, 38), (58, 44), (66, 56), (58, 58), (50, 48)), .1, .6, face)
    p.fill(curve((56, 54), (64, 50), (70, 54), (69, 62), (60, 65), (55, 61)), "#C8949A", .6, face)
    # Hocico en punta, de los que cavan.
    p.part(curve((60, 50), (68, 51), (76, 55), (78, 59), (72, 63), (62, 64), (57, 58)), "#B8868C", depth=6, line=.4, cast=.05)
    nose(p, 76.6, 57, 3, 2.6, pink, 12)
    p.dot(66, 60, "#7E5660")
    p.dot(63, 58, "#7E5660")
    mouth(p, (73, 62.6), (52, 67.4), "down", "#2A1A24")
    eyes(p, "bead", (38, 48), (55, 47), "#7A6A90", fur)
    brow(p, [(37, 45), (41, 43), (45, 44)], "#2C2030", .9)
    brow(p, [(54, 44), (58, 42.6), (61, 44)], "#2C2030", .8)
    # Casco enorme y lámpara encendida.
    p.part(curve((14, 40), (15, 22), (27, 11), (44, 10), (57, 17), (62, 34), (40, 42)), hat, depth=15, cast=.24)
    p.part(curve((9, 42), (20, 36), (42, 38), (62, 33), (70, 37), (66, 42), (44, 45), (18, 47)), hat, depth=3, cast=.36)
    p.fold([(24, 18), (21, 26), (22, 36)], .9, .24)
    for x, y in ((18, 34), (27, 15), (31, 35)):
        p.dot(x, y, "#8A5220", 2, 2)
    p.light(ribbon([(28, 27), (33, 31), (30, 34)], (.5, .5, .3)), -.3, .1)   # Abolladura
    p.part(curve((40, 36), (41, 18), (56, 18), (58, 34)), "#5A4A44", depth=4, cast=.1)
    p.part(oval(50, 25, 8, 8), "#8E8A90", depth=4)
    p.part(oval(51.4, 25, 5.6, 5.8), "#FFE9A0", depth=6, line=.4, lift=.2)
    p.dot(52, 21, "#FFFFFF", 3, 2)
    return p


def rattigan() -> Portrait:
    """Rey de lo que se cae de arriba: corona torcida, oreja mordida y una sonrisa con precio."""
    p = Portrait()
    fur, dark, pale, velvet, gold, ermine = "#8E7468", "#5E4A48", "#D0B8A4", "#7A2C48", "#DCB040", "#E8E0D4"
    p.part(curve((52, 26), (51, 14), (59, 7), (68, 11), (70, 22), (62, 30)), fur, depth=5)
    p.part(curve((56, 25), (56, 16), (61, 11), (66, 15), (66, 22), (61, 27)), "#D08A8C", depth=4, line=.4, lift=-.04)
    p.part(curve((-6, 90, 1), (-2, 72), (14, 62), (62, 62), (80, 70), (90, 90, 1)), velvet, depth=11)
    face = p.part(curve((16, 40), (22, 27), (36, 20), (50, 22), (59, 30), (68, 38), (79, 44), (81, 49), (75, 55), (62, 60), (48, 65), (36, 70, 1), (32, 63), (22, 66, 1), (22, 56), (12, 54, 1)), fur, depth=15, cast=.24)
    p.fill(curve((16, 40), (22, 27), (36, 20), (48, 21), (40, 30), (32, 42), (22, 52)), dark, .55, face)
    p.fill(curve((46, 54), (56, 49), (70, 48), (80, 49), (74, 55), (62, 60), (48, 65), (40, 63)), pale, .64, face)
    p.light(curve((54, 30), (62, 37), (76, 45), (72, 47), (58, 41)), .13, .5, face)
    p.fuzz(face, 35, 90, 3.4, .1)
    p.strands([[(28, 50), (28, 58), (25, 62)], [(38, 56), (38, 62), (35, 67)]], 1, .16)
    # Capa de armiño con motas.
    p.part(curve((2, 72), (12, 60), (28, 66), (46, 72), (60, 64), (72, 64), (80, 74), (74, 84), (52, 82), (40, 84), (18, 84), (4, 82)), ermine, depth=8, cast=.3)
    p.strands([[(12, 66), (12, 74), (10, 80)], [(24, 69), (26, 76), (24, 82)], [(38, 73), (39, 79), (38, 83)], [(64, 68), (66, 75), (66, 81)]], 1.1, .16)
    for x, y in ((14, 75), (27, 74), (36, 80), (62, 73), (72, 75), (20, 81), (55, 78)):
        p.dot(x, y, "#3A2E38", 2, 3)
    p.part(oval(48, 77, 4.4, 4.4), gold, depth=3, line=.7)
    p.part(oval(48, 77, 2.4, 2.4), "#3EA08A", depth=2, line=.5)
    # Oreja cercana, con un mordisco.
    p.part(curve((16, 36), (6, 27), (6, 13), (16, 6), (24, 8), (24, 13, 1), (29, 12, 1), (34, 20), (32, 32), (25, 38)), fur, depth=6, cast=.26)
    p.part(curve((17, 32), (11, 25), (11, 16), (18, 11), (22, 16), (28, 17), (29, 27), (24, 34)), "#D8929A", depth=5, line=.5, cast=.1)
    p.strands([[(18, 31), (15, 24), (17, 16)], [(23, 31), (23, 25), (21, 19)]], .8, .22)
    # Corona de latón, ladeada.
    p.part(curve((31, 24, 1), (29, 6, 1), (36, 13, 1), (40, 1, 1), (45, 11, 1), (52, 1, 1), (53, 12, 1), (61, 6, 1), (58, 23, 1), (45, 27)), gold, depth=6, cast=.2)
    p.part(curve((30, 20), (44, 23), (59, 18), (58, 24), (45, 28), (31, 25)), gold, depth=3, line=.6, cast=.14, lift=-.08)
    p.part(oval(45, 24.6, 2.6, 2), "#D84A4A", depth=2, line=.5)
    for x, y in ((36, 23), (54, 22)):
        p.dot(x, y, "#4AB0A0", 2, 2)
    nose(p, 80, 45, 3, 2.6, "#D8747E", 14)
    # Sonrisa larga, incisivos y un diente de oro.
    p.fill(curve((52, 52.4), (62, 53.6), (78, 50.4), (73, 55), (62, 57), (55, 56)), "#3A1A22", .45)
    for x, wide, color in ((57, 3.4, "#D8C8A0"), (61, 3.4, "#E8B83A"), (65, 3.4, "#D8C8A0"), (69.4, 4.4, "#EADCB8")):
        p.part(curve((x, 53.4 - (x - 57) * .1, 1), (x + wide, 53.2 - (x - 57) * .1, 1), (x + wide - .4, 56 - (x - 57) * .06, 1), (x + .4, 56.2 - (x - 57) * .06, 1)), color, depth=1.6, line=.5, cast=.05)
    p.ink([(78, 50), (66, 52.8), (55, 52), (49, 49.6)], (.4, .6, .6, .3), "#3A1C24")
    whiskers(p, 70, 46, 12, "#B8A698", 2, -.4, .3)
    brow(p, [(37, 30.6), (44, 29.4), (51, 34)], "#33242C", 1.3)
    brow(p, [(56, 34), (61, 31), (66, 33)], "#33242C", 1.1)
    eyes(p, "sly", (38, 33), (56, 33), "#E8C030", "#4A3A40")
    return p
