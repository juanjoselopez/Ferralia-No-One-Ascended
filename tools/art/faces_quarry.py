"""Retratos de la Cantera Veta Hueca: quien escucha, quien no oye y la gente de Susurro."""
from anatomy import bags, brow, eyes, grime, line, mouth, shoulders, stitch, worried
from brush import Portrait, curve, oval, ribbon


def grit() -> Portrait:
    """Tejón supervisor: casi ciego, gorra de lana tejida por él mismo y la trompetilla colgada al cuello."""
    p = Portrait()
    grey, white, black, coat, wool, brass, scarf = "#7E7880", "#F0ECE4", "#3A333E", "#5C6248", "#8A4A3E", "#D8B04A", "#A89468"
    shoulders(p, coat, 68, -6, 86, 6)
    p.part(curve((20, 46), (46, 50), (54, 62), (54, 80), (22, 82), (12, 62)), grey, depth=10, lift=-.12)
    p.part(oval(22, 30, 7.4, 8), black, depth=4, cast=.2)
    p.fill(oval(22.6, 30.6, 4.4, 5), white, .6)
    face = p.part(curve((16, 44), (20, 30), (32, 22), (48, 22), (60, 30), (69, 41), (78, 50), (79, 57), (68, 63), (50, 66), (30, 63), (18, 56)), white, depth=17, cast=.26)
    # Mejilla gris y las dos franjas, que pasan por los ojos.
    p.fill(curve((14, 42), (20, 40), (27, 48), (32, 58), (30, 66), (18, 60)), grey, .8, face)
    p.fill(curve((24, 24), (34, 26), (46, 34), (58, 42), (70, 48), (66, 54), (54, 51), (42, 47), (30, 40), (20, 33)), black, .7, face)
    p.fill(curve((50, 21), (57, 25), (66, 36), (72, 43), (69, 46), (62, 40), (54, 31)), black, .7, face)
    p.fuzz(face, 73, 90, 3, .1)
    p.part(oval(78, 52, 4.2, 3.2), "#33262E", depth=3, line=.6, cast=.05)
    p.dot(76, 49, "#9A8A94", 3, 1)
    mouth(p, (76, 57), (54, 60.6), "flat", "#5A4248", .6)
    p.fold([(60, 58), (66, 57), (72, 54)], .8, .16)
    # Ojos velados: el iris casi no se separa del blanco.
    eyes(p, "kind", (38, 35), (59, 36), "#A8B8C4", "#4A424E", "#EEF0EE")
    for x, y in ((43, 39), (62, 40)):
        p.light(oval(x, y, 3, 2.2), .34, .7)
    # Cejas de cepillo.
    p.part(ribbon([(35, 37), (42, 33.6), (51, 36)], (1, 2, .9)), "#E2DCD0", depth=2, line=.6, cast=.14)
    p.strands([[(37, 36), (42, 34), (48, 35)]], .6, .2)
    # Bigote y barba cortos.
    p.strands([[(44, 64), (50, 67), (56, 66)], [(36, 63), (42, 68), (50, 70)]], .8, .16)
    # Gorra tejida, con doblez.
    p.part(curve((16, 31), (17, 15), (30, 5), (46, 6), (57, 15), (60, 27), (38, 30)), wool, depth=13, cast=.26)
    for x in range(20, 58, 5):
        p.light(ribbon([(x, 28), (x + (38 - x) * .12, 17), (x + (38 - x) * .42, 8)], (.6, .7, .3)), -.24, .2)
    p.part(curve((12, 33), (22, 26), (40, 27), (60, 25), (66, 30), (62, 35), (40, 35), (18, 39)), wool, depth=4, cast=.34, lift=.06)
    for x in range(17, 63, 4):
        p.light(ribbon([(x, 28 + abs(40 - x) * .06), (x, 36)], (.5, .5)), -.2, .15)
    p.part(curve((2, 72), (20, 66), (44, 70), (64, 66), (80, 72), (76, 81), (52, 80), (26, 83), (4, 80)), scarf, depth=7, cast=.32)
    p.fold([(10, 74), (34, 76), (62, 73)], 1.1, .24)
    # Trompetilla de latón.
    p.part(ribbon([(38, 90), (44, 80), (54, 74), (62, 72)], (1.6, 2, 2.8, 4)), brass, depth=3, cast=.3)
    p.part(oval(65, 71, 5, 7, -14), brass, depth=4, line=.7, cast=.2)
    p.fill(oval(66, 71, 3, 5, -14), "#4A3424", .4)
    return p


def basalto() -> Portrait:
    """Rinoceronte, supervisora general: orejeras que ya no le hacen falta y la mirada fija en la boca de quien le habla."""
    p = Portrait()
    skin, pale, coat, muff, horn, stripe = "#8C8C98", "#B8B4BC", "#6E3242", "#E8B43A", "#D8CCB4", "#F0E0A8"
    shoulders(p, coat, 68, -8, 90, 5)
    p.part(curve((-8, 78), (30, 84), (62, 82), (92, 76), (92, 83), (62, 89), (30, 90), (-8, 86)), stripe, depth=2.4, line=.6, cast=.08)
    p.part(curve((12, 44), (46, 48), (58, 62), (58, 82), (14, 84), (6, 62)), skin, depth=12, lift=-.14)
    for path in ([(12, 66), (30, 70), (52, 68)], [(12, 73), (30, 77), (54, 75)]):
        p.fold(path, 1.2, .24)
    p.part(curve((52, 22), (54, 8), (61, 3, 1), (66, 13), (64, 26)), skin, depth=4, cast=.16)
    face = p.part(curve((14, 40), (20, 24), (34, 16), (50, 18), (62, 27), (71, 38), (81, 46), (84, 57), (77, 67), (60, 70), (40, 68), (22, 60)), skin, depth=20, cast=.26)
    p.fill(curve((56, 60), (68, 54), (82, 57), (80, 65), (68, 70), (54, 69)), pale, .6, face)
    # Pliegues de la piel, gruesos y sin dramatismo.
    for path in ([(30, 58), (38, 62), (46, 60)], [(34, 52), (30, 58), (32, 64)], [(60, 34), (64, 40), (62, 46)], [(54, 58), (60, 62), (62, 68)]):
        p.fold(path, 1.1, .2)
    p.fill(oval(77.6, 53, 2, 1.5, 18), "#3A3038", .4)
    p.ink([(82, 62), (74, 65), (64, 65), (56, 63.6)], (.4, .7, .7, .3), "#4A3440")
    # Cuernos: el de atrás corto; el de adelante, limado.
    p.part(curve((57, 32), (60, 21), (64, 17), (68, 26), (69, 37), (62, 37)), horn, depth=5, cast=.2)
    p.part(curve((66, 44), (70, 26), (76, 14), (81, 13), (83, 28), (82, 47), (74, 50)), horn, depth=7, cast=.24)
    for path in ([(68, 42), (75, 44), (82, 42)], [(70, 35), (76, 37), (82, 35)]):
        p.fold(path, .8, .18)
    eyes(p, "keen", (39, 33), (60, 36), "#6A8494", "#6A6874", "#F2EEEA")
    brow(p, [(37, 33), (45, 29.6), (53, 34)], "#4A4652", 1.3)
    bags(p, (40, 43, 10), clip=face)
    p.part(curve((18, 26), (12, 14), (16, 3, 1), (26, 8), (32, 20)), skin, depth=5, cast=.18)
    p.fill(curve((19, 22), (16, 14), (18, 7, 1), (24, 12), (26, 20)), "#6E6A78", .6)
    # Orejeras de obra: amarillas, gastadas y bien puestas.
    p.part(ribbon([(20, 34), (26, 16), (42, 10), (54, 16)], (2.6, 3, 3, 2)), "#4A4048", depth=3, cast=.24)
    p.part(oval(23, 43, 10, 12.4), muff, depth=8, cast=.34)
    p.part(oval(22.4, 43, 6, 8), "#C8922E", depth=3, line=.6, cast=.12)
    p.light(ribbon([(17, 36), (20, 33), (24, 33)], (.5, 1.2, .4)), .24, .2)
    p.light(ribbon([(27, 48), (29, 44), (28, 38)], (.4, .8, .3)), -.24, .2)
    p.part(curve((2, 76), (14, 66, 1), (34, 76), (46, 90, 1), (2, 90, 1)), coat, depth=6, cast=.28, lift=.05)
    p.part(curve((88, 74), (74, 68, 1), (60, 77), (50, 90, 1), (88, 90, 1)), coat, depth=6, cast=.28, lift=.05)
    p.part(oval(20, 80, 3, 3), "#D8B04A", depth=2, line=.7)
    return p


def vera() -> Portrait:
    """Zorra voladora: melena naranja, orejas de cuero que no oyen y las manos siempre a punto de decir algo."""
    p = Portrait()
    brown, snout, ruff, leather, shawl, wing = "#5E4640", "#A88468", "#C8743A", "#4A3844", "#D0A448", "#54405A"
    shoulders(p, wing, 70, 0, 82, 8)
    p.part(curve((10, 74), (14, 58), (26, 50), (52, 52), (66, 60), (70, 72), (58, 82), (30, 84), (14, 82)), ruff, depth=11, cast=.2)
    p.strands([[(16, 74), (22, 62), (32, 56)], [(28, 80), (32, 70), (40, 62)], [(44, 80), (46, 70), (50, 62)], [(58, 78), (58, 68), (56, 60)]], 1.1, .2)
    p.part(curve((50, 26), (52, 10), (60, 0, 1), (69, 10), (68, 26), (60, 34)), leather, depth=5, cast=.16)
    p.fill(curve((55, 25), (56, 12), (60, 5, 1), (65, 13), (64, 25)), "#8A6470", .6)
    face = p.part(curve((20, 42), (24, 28), (36, 20), (52, 21), (62, 30), (69, 42), (76, 50), (75, 57), (64, 60), (48, 62), (32, 60), (22, 53)), brown, depth=16, cast=.24)
    p.fill(curve((48, 57), (58, 50), (70, 51), (76, 56), (66, 61), (50, 62)), snout, .7, face)
    p.fill(curve((50, 22), (56, 26), (66, 42), (62, 46), (54, 38)), snout, .6, face)
    p.fuzz(face, 81, 110, 3, .12)
    p.part(curve((71, 47), (76, 47), (79, 50), (75, 53), (71, 51)), "#33222A", depth=2.4, line=.6, cast=.05)
    p.dot(73, 48, "#9A8088", 2, 1)
    # Una sonrisa mínima, de quien ya entendió la pregunta.
    p.ink([(73, 55), (66, 57.6), (58, 57.4), (53, 55)], (.4, .6, .6, .3), "#3A2228")
    eyes(p, "big", (34, 33), (55, 33), "#C8783A", "#3E2C2C", "#FFF4E8")
    line(p, [(35, 30), (40, 28), (46, 30)], "#2E2024")
    line(p, [(57, 30), (61, 29), (65, 31)], "#2E2024")
    p.part(curve((24, 36), (14, 20), (16, 0, 1), (30, 8), (38, 24), (34, 34)), leather, depth=6, cast=.26)
    p.fill(curve((24, 30), (19, 18), (20, 7, 1), (28, 13), (32, 25)), "#8A6470", .6)
    for path in ([(21, 12), (25, 18), (29, 25)], [(20, 18), (24, 23), (28, 29)]):
        p.fold(path, .7, .16)
    p.part(curve((18, 38), (25, 38), (30, 47), (34, 58), (30, 66), (16, 66), (10, 60), (14, 50)), ruff, depth=8, line=.35, cast=.1)
    p.strands([[(20, 41), (22, 50), (16, 61)], [(24, 42), (27, 52), (24, 63)], [(17, 48), (16, 55), (12, 60)]], .9, .2)
    # Chal de fieltro, cosido a mano.
    p.part(curve((-2, 78), (16, 70), (34, 77), (46, 86), (44, 90, 1), (-4, 90, 1)), shawl, depth=7, cast=.3)
    p.part(curve((84, 76), (68, 70), (54, 77), (44, 86), (46, 90, 1), (86, 90, 1)), shawl, depth=7, cast=.3)
    stitch(p, [(4, 82), (20, 82), (38, 89)], "#7A5A2E", 4)
    stitch(p, [(78, 81), (64, 81), (50, 88)], "#7A5A2E", 4)
    return p


def timo() -> Portrait:
    """Lémur de ocho años: antifaz, ojos como lámparas y un grito guardado desde siempre."""
    p = Portrait()
    grey, white, black, vest, knit = "#9A949C", "#F4F0EC", "#3A343E", "#4A7E7A", "#D88A4A"
    p.part(curve((16, 90, 1), (20, 80), (32, 74), (54, 74), (66, 80), (72, 90, 1)), vest, depth=8)
    p.part(curve((30, 60), (54, 60), (54, 78), (30, 78)), grey, depth=7, lift=-.16)
    for cx, cy, r in ((63, 21, 8), (19, 23, 9.4)):
        p.part(oval(cx, cy, r, r), white, depth=5, cast=.16)
        p.fill(oval(cx + 1, cy + 1, r * .55, r * .6), "#C8BCC0", .6)
        p.strands([[(cx - r, cy - 2), (cx - r - 2, cy - 5)], [(cx - r * .5, cy - r), (cx - r * .7, cy - r - 3)], [(cx + r * .3, cy - r), (cx + r * .4, cy - r - 3)]], .8, -.1)
    face = p.part(curve((14, 42), (20, 28), (32, 20), (50, 20), (64, 28), (72, 42), (70, 54), (60, 63), (44, 67), (26, 63), (16, 54)), grey, depth=18, cast=.24)
    p.fill(curve((22, 44), (28, 32), (42, 27), (48, 33), (54, 28), (64, 32), (70, 44), (66, 56), (52, 64), (36, 63), (25, 56)), white, .8, face)
    p.fuzz(face, 87, 90, 3, .1)
    # Antifaz: una mancha redonda por ojo.
    p.fill(curve((28, 44), (31, 35), (40, 33), (47, 38), (47, 47), (40, 52), (31, 51)), black, .9, face)
    p.fill(curve((53, 38), (58, 33), (65, 34), (69, 41), (67, 49), (60, 51), (54, 47)), black, .9, face)
    eyes(p, "big", (32, 36), (55, 36), "#F0A030", "#3A343E", "#FFF8F0")
    # Hocico oscuro, corto.
    p.part(curve((46, 54), (52, 48), (60, 49), (64, 54), (60, 60), (50, 60)), black, depth=5, line=.5, cast=.1)
    p.dot(57, 51, "#8A7E88", 3, 1)
    p.ink([(60, 58), (55, 60.6), (49, 60)], (.4, .6, .3), "#1E1620")
    worried(p, (43, 28), (57, 28), "#5A525E", .9)
    p.strands([[(36, 22), (40, 14), (46, 11)], [(42, 21), (45, 14), (51, 12)], [(48, 21), (50, 15), (55, 14)]], 1.4, -.12)
    p.part(curve((24, 76), (38, 70), (52, 71), (64, 76), (62, 84), (44, 87), (26, 84)), knit, depth=6, cast=.3)
    for x in range(28, 62, 5):
        p.light(ribbon([(x, 74), (x - 1, 85)], (.6, .6)), -.2, .1)
    # Manos en alto: está contando algo con ellas.
    p.part(curve((66, 78), (70, 70), (76, 68), (80, 72), (79, 82), (72, 86)), black, depth=4, cast=.3)
    for a, b in (((70, 71), (69, 64)), ((74, 69), (75, 62)), ((78, 71), (81, 65))):
        p.part(ribbon([a, b], (1.8, 1.4)), black, depth=1.6, line=.5, cast=.1)
    return p


def rocco() -> Portrait:
    """Wombat minero: nariz de almohadón, casco forrado en tela y cara de haber tropezado recién."""
    p = Portrait()
    brown, pale, coat, cloth, scarf, strap = "#8A6E58", "#C8AC90", "#7A7E54", "#6E6488", "#8E5A58", "#5A4636"
    shoulders(p, coat, 68, -8, 88, 5)
    for x in (12, 66):
        p.part(curve((x, 70), (x + 8, 68), (x + 9, 90, 1), (x - 1, 90, 1)), strap, depth=3, line=.6, cast=.16)
    p.part(curve((12, 46), (46, 50), (60, 60), (60, 80), (14, 82), (8, 62)), brown, depth=10, lift=-.14)
    p.part(oval(64, 26, 6, 7), brown, depth=4, cast=.16)
    face = p.part(curve((10, 46), (14, 30), (28, 21), (48, 20), (64, 27), (74, 40), (77, 52), (70, 63), (54, 69), (32, 68), (15, 60)), brown, depth=20, cast=.26)
    p.fill(curve((42, 62), (52, 52), (68, 50), (76, 54), (68, 64), (54, 69)), pale, .7, face)
    p.fuzz(face, 91, 130, 3, .14)
    # Nariz ancha, de cuero.
    p.part(curve((57, 44), (64, 41), (72, 42), (76, 47), (73, 53), (65, 55), (58, 51)), "#40303A", depth=5, line=.6, cast=.1)
    p.dot(62, 43, "#A08E98", 5, 1)
    p.fill(oval(63, 50, 1.6, 1.3), "#1E141A", .3)
    p.fill(oval(71, 49.4, 1.4, 1.2), "#1E141A", .3)
    p.ink([(66, 55), (66, 59), (58, 61.6), (50, 60)], (.5, .6, .6, .3), "#4A3230")
    p.ink([(66, 59), (71, 60), (74, 58)], (.5, .5, .3), "#4A3230")
    eyes(p, "kind", (34, 38), (53, 36), "#7A5434", "#6A5040", "#FFF4E8")
    worried(p, (45, 38), (54, 36.6), "#4A382C", 1.1)
    bags(p, (35, 48, 9), clip=face)
    grime(p, face, (24, 52, 4, 2.4, 20), (34, 58, 3, 1.6, -10))
    p.part(oval(16, 30, 7.4, 8), brown, depth=4, cast=.2)
    p.fill(oval(16.6, 31, 4, 4.6), "#6A4E44", .6)
    # Casco envuelto en tela acolchada, con su nudo.
    p.part(curve((14, 30), (15, 14), (28, 5), (48, 4), (61, 13), (66, 27), (42, 31)), cloth, depth=14, cast=.26)
    for path in ([(22, 28), (26, 16), (36, 7)], [(38, 29), (39, 16), (43, 6)], [(54, 28), (52, 16), (48, 7)]):
        stitch(p, path, "#B8AED0", 4)
    p.part(curve((7, 31), (22, 25), (46, 26), (66, 23), (77, 28), (72, 33), (46, 33), (17, 37)), cloth, depth=4, cast=.36, lift=.06)
    p.part(curve((20, 12), (12, 6), (8, 10), (14, 15), (7, 19), (15, 21), (22, 17)), cloth, depth=3, cast=.2, lift=.08)
    p.part(curve((4, 72), (22, 66), (46, 71), (66, 67), (80, 72), (74, 80), (50, 79), (26, 82), (6, 80)), scarf, depth=6, cast=.32)
    p.fold([(12, 74), (36, 76), (62, 73)], 1.1, .22)
    return p
