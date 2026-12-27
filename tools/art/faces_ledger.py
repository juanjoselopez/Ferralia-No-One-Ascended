"""Retratos de El Saldo: la gente del Entrepuente, quien anota, y los que guardan, con máscara y sin ella."""
from anatomy import bags, brow, eyes, grime, line, mouth, nose, patch, shoulders, worried
from brush import Portrait, curve, oval, ribbon

BONE, MARK, HOOD = "#EAE0CA", "#7A2E30", "#262232"


def bone(p, x, y, k=1.0, marks=3, color=BONE, slits="#080510"):
    """Máscara de Tasador en tres cuartos, centrada en la arista."""
    P = lambda *pts: curve(*((x + a * k, y + b * k, *rest) for a, b, *rest in pts))
    face = p.part(P((-20, -24), (-2, -30), (15, -25, 1), (21, -12), (22, 4), (18, 18), (10, 28), (2, 34, 1), (-8, 26), (-17, 10), (-22, -8)), color, depth=12, cast=.24)
    p.light(P((-20, -24), (3, -28), (7, -2), (3, 32), (-10, 22), (-19, 4)), -.12, .3, face)
    p.light(ribbon([(x + 8 * k, y - 27 * k), (x + 11 * k, y - 6 * k), (x + 9 * k, y + 12 * k), (x + 5 * k, y + 30 * k)], (.4, .8, .8, .4)), .24, .2, face)
    for slit in (P((-16, -9, 1), (-6, -8), (4, -3, 1), (-3, -2.6), (-12, -5)), P((21, -8, 1), (17, -7.6), (12, -3, 1), (16, -3), (20, -5))):
        p.part(slit, slits, depth=1, line=.8, cast=.14)
    for i in range(marks):
        p.fill(ribbon([(x + (-12 + i * 4.4) * k, y + 5 * k), (x + (-11.4 + i * 4.4) * k, y + 15 * k)], (.7, .55)), MARK, .4, face)
    if marks >= 4:
        p.fill(ribbon([(x - 14 * k, y + 14 * k), (x + (marks * 4.4 - 11) * k, y + 6 * k)], (.55, .65)), MARK, .4, face)
    return face


def ofelia() -> Portrait:
    """Elefanta: no sabe escribir. Cuarenta y un nudos en el pañuelo, uno por cada quien."""
    p = Portrait()
    skin, pink, shawl, cloth, ivory = "#8E8898", "#C8A0A4", "#4E7A7E", "#C8683E", "#F2E8D0"
    shoulders(p, shawl, 72, -6, 86, 6)
    p.fold([(10, 82), (24, 76), (36, 88)], 1.2, .2)
    near = p.part(curve((26, 26), (8, 20), (-6, 32), (-8, 54), (0, 72), (14, 76), (26, 62), (30, 44)), skin, depth=12, cast=.24)
    p.fill(curve((20, 32), (6, 30), (0, 46), (6, 64), (18, 64), (24, 46)), pink, .7, near)
    p.part(curve((0, 62), (8, 58), (12, 66), (4, 72)), "#A87A5A", depth=2, line=.6, cast=.1)
    p.part(curve((62, 28), (74, 22), (84, 34), (84, 54), (76, 62), (66, 48)), skin, depth=8, cast=.18)
    face = p.part(curve((22, 40), (26, 22), (42, 14), (58, 18), (67, 32), (66, 50), (56, 60), (40, 62), (27, 56)), skin, depth=18, cast=.28)
    trunk = p.part(curve((46, 42), (60, 42), (66, 56), (66, 72), (62, 90, 1), (46, 90, 1), (49, 72), (46, 58)), skin, depth=10, cast=.26)
    for y in (52, 58, 64, 70, 76, 82):
        p.fold([(48, y), (56, y + 1.6), (65, y)], .9, .2)
    p.part(curve((40, 58), (47, 58), (48, 70), (43, 84, 1), (38, 74)), ivory, depth=4, cast=.22)
    p.part(ribbon([(38, 70), (48, 69)], (1.8, 1.8)), "#B8543A", depth=1, line=.5, cast=.08)
    eyes(p, "tired", (32, 34), (55, 35), "#7A5434", "#6E687A", "#FFF4E4")
    bags(p, (32, 44, 11), (55, 44, 7), clip=face)
    for path in ([(29, 40), (25, 38)], [(29, 43), (25, 44)], [(44, 26), (52, 25), (60, 28)]):
        p.fold(path, .8, .18)
    p.fill(oval(45, 72, 1, 1), "#5A4A5A", .3, trunk)
    # Pañuelo con nudos: no es adorno, es la lista.
    p.part(curve((18, 30), (22, 12), (40, 3), (58, 7), (69, 22), (68, 30), (54, 20), (36, 19), (24, 25)), cloth, depth=7, cast=.24)
    for x, y in ((24, 22), (30, 16), (38, 12), (46, 11), (54, 13), (61, 18), (34, 8), (44, 6), (53, 8)):
        p.part(oval(x, y, 2.4, 2.1), "#E08A54", depth=1, line=.6, cast=.12)
    p.part(curve((18, 27), (8, 16), (2, 20, 1), (10, 30)), cloth, depth=4, cast=.18)
    p.part(curve((17, 29), (6, 32), (4, 40, 1), (14, 36)), cloth, depth=4, cast=.18)
    return p


def nemesio() -> Portrait:
    """Pangolín cerrajero: una lente de relojero, y grilletes que hizo él mismo. Son buenos."""
    p = Portrait()
    scale, skin, coat, brass, iron = "#8A6A4A", "#E0C4A0", "#5A6474", "#C89A48", "#7A8494"
    shoulders(p, coat, 74, 0, 74, 7)
    p.part(ribbon([(28, 74), (30, 90)], (2.4, 2.4)), "#3E4658", depth=2, cast=.1)
    face = p.part(curve((18, 42), (24, 28), (40, 22), (54, 28), (62, 38), (76, 48), (84, 55), (82, 60), (66, 60), (50, 62), (32, 62), (21, 54)), skin, depth=14, cast=.26)
    p.fold([(58, 44), (68, 50), (78, 55)], 1, .14)
    nose(p, 83, 56, 2.4, 2, "#3A2026")
    mouth(p, (80, 60), (64, 58), "flat", "#7A5440")
    # Escamas: de la nuca a la frente, encimadas como tejas.
    rows = (((8, 62), (12, 72), (20, 78)), ((6, 50), (12, 60), (20, 68)), ((7, 38), (13, 48), (20, 57)), ((11, 27), (17, 36), (23, 46)), ((18, 17), (24, 26), (30, 35)), ((28, 10), (34, 19), (40, 27)), ((40, 7), (46, 16), (51, 25)), ((52, 11), (57, 20)))
    for row in rows:
        for x, y in reversed(row):
            p.part(curve((x - 8, y - 4), (x, y - 9), (x + 8, y - 4), (x + 5, y + 5), (x, y + 9, 1), (x - 5, y + 5)), scale, depth=4, line=.7, cast=.2)
            p.light(ribbon([(x - 4, y - 4), (x, y - 6), (x + 3, y - 4)], (.4, .7, .3)), .2, .3)
    eyes(p, "small", (42, 40), None, "#5A4430", "#B89470", "#FFF4E4")
    p.part(oval(61, 41, 9, 8.6), brass, depth=3, cast=.26)
    p.part(oval(61, 41, 6.4, 6), "#BCE4EC", depth=2, line=.6, cast=0)
    p.fill(oval(61.6, 42, 3, 3.6), "#3A2A24", .3)
    p.dot(60, 39, "#FFFFFF", 2, 2)
    line(p, [(53, 38), (40, 34), (30, 36)], "#8A6A34")
    brow(p, [(40, 37), (46, 34.6), (52, 36)], "#7A5A3C", 1.1)
    # Los grilletes.
    for x in (22, 48):
        p.part(oval(x, 84, 8, 7), iron, depth=4, cast=.24)
        p.part(oval(x, 84, 4, 3.4), coat, depth=1, line=.6, cast=0)
    for x in (31, 35, 39):
        p.part(oval(x, 85, 2.6, 1.8, (x * 7) % 40), iron, depth=1, line=.6, cast=.1)
    return p


def baltasar() -> Portrait:
    """Cerdo: nueve años pagando un sombrero. Saluda llevándose la mano a donde estaba."""
    p = Portrait()
    skin, pink, coat, shirt = "#E8B0A4", "#D68A86", "#6A7A5A", "#D8CCA8"
    shoulders(p, coat, 70, -4, 84, 7)
    p.part(curve((28, 72), (42, 82), (56, 72), (54, 90, 1), (32, 90, 1)), shirt, depth=4, cast=.14)
    patch(p, 10, 78, 13, 9, "#A87A4A")
    for shape in (((16, 30), (6, 12), (8, 2, 1), (22, 8), (32, 20)), ((48, 18), (56, 4), (68, -2, 1), (70, 12), (62, 26))):
        p.part(curve(*shape), skin, depth=6, cast=.2)
    p.fill(curve((17, 24), (11, 10), (20, 12), (27, 20)), pink, .6)
    p.fill(curve((54, 17), (59, 7), (66, 4), (66, 13), (60, 21)), pink, .6)
    face = p.part(curve((12, 44), (16, 26), (32, 16), (52, 17), (66, 29), (71, 46), (66, 60), (52, 68), (30, 68), (16, 58)), skin, depth=20, cast=.28)
    p.fuzz(face, 60, 130, 3, .1)
    p.light(curve((16, 52), (28, 50), (32, 62), (22, 64)), -.1, .8, face)
    snout = p.part(curve((46, 46), (58, 42), (72, 45), (76, 54), (68, 62), (54, 62), (45, 55)), pink, depth=8, cast=.26)
    for x in (56, 67):
        p.part(oval(x, 52, 2.8, 4, -8), "#7A3A44", depth=1, line=.6, cast=.1)
    p.light(ribbon([(50, 47), (58, 44.6), (68, 46.6)], (.4, 1, .4)), .2, .3, snout)
    mouth(p, (64, 63), (40, 62), "flat", "#8A4A4A", .8)
    eyes(p, "kind", (31, 34), (55, 35), "#5A6A8A", "#CE928A", "#FFF6EC")
    worried(p, (42, 30), (56, 30), "#8A5A44", 1.3)
    bags(p, (31, 43, 11), clip=face)
    # El pelo conserva la forma del sombrero.
    p.part(curve((16, 28), (24, 17), (42, 12), (58, 16), (67, 27), (56, 22), (42, 19), (28, 22)), "#8A5A3A", depth=4, cast=.18)
    p.strands([[(22, 24), (34, 17), (48, 16)], [(28, 23), (44, 18), (58, 21)]], .8, .24)
    p.ink([(14, 32), (30, 25), (50, 24), (68, 31)], (.3, .7, .7, .3), "#B87A70")
    return p


def girl() -> Portrait:
    """La niña: pingüina, siete años, un gorro hecho con una media y el número cosido por dentro."""
    p = Portrait()
    dark, pale, coat, wool, bill = "#34405A", "#F6F2EA", "#C8783E", "#6E9A8E", "#E8963A"
    shoulders(p, coat, 76, 10, 72, 8)
    p.part(curve((24, 72), (40, 78), (58, 72), (58, 82), (40, 88), (24, 82)), "#E8C050", depth=5, cast=.2)
    p.strands([[(28, 78), (40, 83), (54, 78)]], 1, .2)
    head = p.part(curve((14, 50), (16, 32), (30, 20), (50, 20), (64, 32), (67, 50), (58, 66), (40, 71), (22, 65)), dark, depth=20, cast=.28)
    p.fill(curve((26, 46), (30, 34), (40, 35), (47, 41), (54, 35), (62, 37), (64, 50), (57, 62), (43, 67), (29, 60)), pale, .9, head)
    p.part(curve((48, 48), (56, 46), (68, 50), (72, 54, 1), (62, 57), (50, 56)), bill, depth=4, cast=.22)
    p.ink([(50, 52.6), (60, 53), (71, 54)], (.3, .5, .2), "#8A4A1C")
    eyes(p, "big", (32, 37), (54, 38), "#4A7AA8", "#C8CCD8", "#FFFFFF")
    brow(p, [(33, 33.6), (38, 31), (44, 33)], "#5A6684", .9)
    brow(p, [(54, 33), (59, 31.6), (63, 34)], "#5A6684", .8)
    p.fill(oval(33, 55, 4, 2.4), "#F0B8A0", 1, head)
    # El gorro: una media de alguien con el pie grande.
    cap_ = p.part(curve((12, 36), (14, 16), (30, 4), (50, 6), (64, 18), (68, 34), (54, 26), (34, 25), (20, 30)), wool, depth=9, cast=.26)
    for k in range(6):
        p.light(ribbon([(20 + k * 8, 28 - abs(k - 2.5) * -1.4), (24 + k * 6.4, 10 + abs(k - 2.5) * 2.4)], (.5, .4)), -.2, .3, cap_)
    p.part(curve((10, 38), (22, 29), (40, 25), (58, 28), (70, 37), (68, 42), (56, 34), (40, 31), (24, 35), (13, 43)), "#C8A05A", depth=4, cast=.26)
    for y in (12, 19):
        p.fill(ribbon([(15, y + 9), (30, y), (48, y), (64, y + 8)], (1.6, 2, 2, 1.6)), "#E0C47A", .4, cap_)
    p.part(curve((22, 10), (12, 0), (4, 4), (4, 14), (14, 18)), wool, depth=5, cast=.2)
    p.part(curve((6, 6), (0, 10), (0, 18), (6, 20), (10, 14)), "#C8A05A", depth=3, cast=.16)
    return p


def tinta() -> Portrait:
    """Pulpo: lentes de media luna, un cuello de papel y tinta hasta los codos. Tiene ocho."""
    p = Portrait()
    skin, light, paper, brass = "#8E4A6A", "#D898A8", "#F0E8D4", "#D0A040"
    for pts in ([(-6, 70), (6, 56), (12, 38), (4, 26), (-2, 32)], [(86, 74), (78, 56), (74, 36), (82, 24), (87, 32)]):
        p.part(ribbon(pts, (7, 6, 5, 3.6, 2)), skin, depth=6, cast=.22)
    for x, y in ((3, 52), (6, 45), (6, 38), (79, 50), (77, 43), (77, 36)):
        p.fill(oval(x, y, 1.8, 1.5), light, .4)
    p.part(curve((6, 90, 1), (12, 74), (28, 66), (54, 66), (70, 74), (76, 90, 1)), skin, depth=10)
    p.part(curve((22, 70), (40, 78), (60, 70), (66, 80), (42, 90, 1), (18, 80)), paper, depth=4, cast=.22)
    p.part(oval(42, 82, 3), "#3A3048", depth=2, line=.6, cast=.1)
    head = p.part(curve((14, 48), (10, 26), (18, 6), (36, -5), (54, -4), (70, 10), (74, 32), (68, 52), (58, 66), (42, 70), (26, 66)), skin, depth=24, cast=.28)
    for x, y, r in ((22, 14, 5), (34, 6, 3.6), (52, 8, 4.4), (63, 20, 3.4), (18, 28, 3), (46, 18, 2.6)):
        p.fill(oval(x, y, r, r * .8, x), "#A8607E", .7, head)
    p.fold([(24, 56), (32, 62), (40, 64)], 1.1, .18)
    for x, w in ((32, 12), (57, 11)):
        p.part(oval(x, 40, w, 11), "#F8EED8", depth=6, cast=.18)
        p.fill(curve((x - 8, 40, 1), (x, 38), (x + 8, 40, 1), (x, 45)), "#1C1020", .4)
        p.dot(x + 2, 40, "#FFFFFF", 2, 1)
        p.part(curve((x - w - 1, 40), (x - w * .8, 30), (x, 27), (x + w * .8, 30), (x + w + 1, 40), (x, 36)), skin, depth=3, line=.7, cast=.24)
        p.ink([(x - w, 44), (x - w * .7, 50), (x, 53), (x + w * .7, 50), (x + w, 44)], (.6, 1, 1, 1, .6), brass)
        p.ink([(x - w, 44), (x + w, 44)], (.7, .7), brass)
    p.ink([(44, 45), (46, 45)], (.9, .9), brass)
    mouth(p, (52, 62), (38, 61), "flat", "#4A1E34", .7)
    for x, y, r in ((20, 52, 2), (66, 56, 1.6), (24, 60, 1.2)):
        p.fill(oval(x, y, r), "#241628", .4, head)
    p.part(curve((66, 14), (74, 0), (84, -8, 1), (82, 4), (70, 18)), paper, depth=2, line=.6, cast=.14)   # Pluma detrás de una oreja que no tiene.
    return p


def hooded(p, color=HOOD, ears=False):
    p.part(curve((-4, 90, 1), (0, 72), (14, 60), (62, 60), (78, 72), (86, 90, 1)), color, depth=11)
    p.part(curve((6, 74), (4, 44), (12, 16), (32, -2), (54, -2), (70, 12), (78, 40), (76, 70), (62, 80), (40, 86), (18, 82)), "#1C1826", depth=14, cast=.2, lift=.04)
    p.fill(curve((14, 66), (13, 42), (22, 18), (40, 8), (58, 14), (68, 34), (68, 60), (56, 76), (36, 80)), "#0C0812", 1)
    if ears:   # Le hicieron dos cortes a la capucha, y aun así.
        for shape, inner in ((((6, 34), (3, 12), (7, -2, 1), (17, 8), (24, 20)), ((9, 26), (8, 6, 1), (17, 18))), (((60, 14), (66, 4), (76, -3, 1), (80, 14), (77, 32)), ((67, 16), (75, 4, 1), (76, 24)))):
            p.part(curve(*shape), "#4A3636", depth=6, cast=.24)
            p.fill(curve(*inner), "#7A5A54", .8)


def masked() -> Portrait:
    """La única máscara sin una raya. Detrás, dos ojos amarillos que ya sabían quién era Rook."""
    p = Portrait()
    hooded(p, ears=True)
    p.part(curve((8, 90, 1), (12, 66), (26, 58), (36, 72), (38, 90, 1)), "#A8323C", depth=6, cast=.2, lift=-.1)
    p.part(curve((74, 90, 1), (70, 68), (60, 60), (52, 72), (48, 90, 1)), "#A8323C", depth=6, cast=.2, lift=-.1)
    white = "#F6F0E2"
    p.part(curve((22, 22), (40, 14), (58, 19, 1), (65, 33), (68, 48), (80, 60), (84, 66), (76, 71), (58, 71), (44, 74), (33, 66), (24, 50)), white, depth=13, cast=0)
    p.light(ribbon([(50, 17), (55, 36), (62, 50), (80, 62)], (.4, .9, .9, .4)), .2, .3)
    p.light(curve((24, 24), (40, 18), (46, 42), (48, 70), (34, 62), (26, 48)), -.1, .4)
    for slit, at in ((curve((29, 37, 1), (39, 37), (49, 43, 1), (41, 43), (33, 41)), (41, 40)), (curve((66, 38, 1), (62, 38.4), (56, 43, 1), (60, 42.8), (65, 41)), (61, 40.6))):
        hole = p.part(slit, "#080510", depth=1, line=.8, cast=.12)
        p.fill(oval(*at, 2.6, 1.7), "#E8BC30", .3, hole)
        p.dot(at[0], at[1] - 1, "#1C0E1A", 1, 3)
    p.part(oval(43, 80, 4.4, 4), "#C8A048", depth=3, line=.7, cast=.2)
    return p


def agua() -> Portrait:
    """Agua: el hocico le asoma por debajo de una máscara que le pusieron a los seis años."""
    p = Portrait()
    skin, pale = "#4E7A56", "#C8D09A"
    shoulders(p, HOOD, 72, -6, 78, 6)
    p.part(curve((12, 60), (30, 62), (52, 66), (72, 68), (86, 66), (87, 78, 1), (66, 78), (42, 78), (20, 74)), pale, depth=8, cast=.22)
    p.part(curve((10, 40), (24, 34), (44, 42), (62, 50), (78, 52), (87, 54, 1), (87, 68, 1), (68, 67), (44, 66), (20, 64), (8, 54)), skin, depth=12, cast=.24)
    for k in range(7):
        p.part(curve((34 + k * 7.6, 65 + k * .3, 1), (39 + k * 7.6, 65.4 + k * .3, 1), (36.6 + k * 7.6, 72, 1)), "#FFF6E0", depth=1, line=.5, cast=.08)
    p.part(oval(80, 52, 5, 3.6), skin, depth=3, cast=.16)
    p.fill(oval(81, 51.6, 1.8, 1.2), "#1A2A1E", .3)
    head = p.part(curve((6, 46), (6, 26), (18, 10), (38, 6), (52, 16), (54, 34), (46, 50), (24, 56)), skin, depth=15, cast=.24)
    for x, y in ((12, 18), (20, 9), (31, 4), (42, 6)):
        p.part(curve((x - 6, y + 5, 1), (x - 1, y - 8, 1), (x + 6, y + 3, 1)), "#38603E", depth=2, line=.6, cast=.14)
    p.light(oval(14, 44, 5, 4), -.2, .8, head)
    bone(p, 38, 34, .82, 3)
    p.part(ribbon([(20, 26), (10, 24), (4, 28)], (1.8, 1.8, 1.6)), "#4A342C", depth=1, line=.6, cast=.14)
    return p


def simon() -> Portrait:
    """Agua, sin la máscara: un caimán grande de mirada chica, la marca pálida de la correa y unos ojos que no se acostumbran a la luz."""
    p = Portrait()
    skin, dark, pale = "#5C8A5E", "#3E6846", "#D8D6A4"
    shoulders(p, HOOD, 70, -6, 84, 6)
    for x, y, k in ((8, 40, 1), (12, 25, 1.1), (22, 13, 1.1), (36, 7, 1)):   # Placas de la nuca, bajas y gastadas.
        p.part(curve((x - 6 * k, y + 6), (x - 2 * k, y - 5 * k, 1), (x + 6 * k, y + 4)), dark, depth=3, line=.6, cast=.14)
    p.part(curve((18, 56), (30, 74), (48, 79), (64, 73), (70, 58), (44, 52)), pale, depth=9, cast=.22)   # Papada.
    head = p.part(curve((9, 44), (11, 26), (24, 14), (42, 11), (59, 15), (69, 28), (70, 44), (60, 58), (40, 63), (18, 58)), skin, depth=20, cast=.24)
    for x, y, rx, ry in ((27, 22, 12, 10.5), (57, 22, 10, 9.5)):   # Los ojos van arriba, en dos lomas.
        p.part(oval(x, y, rx, ry), skin, depth=9, cast=.2)
    snout = p.part(curve((23, 42), (34, 35), (50, 34), (64, 39), (72, 52), (71, 63), (60, 70), (42, 70), (28, 64), (22, 53)), skin, depth=15, cast=.26, lift=.06)
    p.light(curve((34, 38), (48, 36), (60, 40), (64, 48), (50, 45), (36, 46)), .1, .9, snout)
    for x in (43, 59):   # Narinas, al final del hocico.
        p.part(oval(x, 50, 5.2, 3.6), skin, depth=4, cast=.16)
        p.fill(oval(x + .4, 50.4, 2, 1.3), "#1E3024", .3)
    p.ink([(23, 66), (29, 61.4), (42, 60), (57, 60), (66, 61.6), (72, 66)], (.5, 1, .9, .9, 1, .5), "#223A2A")   # Boca cerrada, larga, caída en las comisuras.
    for x, y in ((31, 61.6), (39, 60.6), (56, 60.6), (64, 61.8)):
        p.part(curve((x - 1.8, y, 1), (x + 1.8, y, 1), (x, y + 4.4, 1)), "#FFF6E0", depth=1, line=.4, cast=.06)
    for x, y, r in ((15, 47, 1.6), (20, 51, 1.2), (14, 53, 1), (52, 58, 1), (37, 57, 1.1), (65, 57, 1)):
        p.fill(oval(x, y, r), dark, .5, head)
    p.fill(ribbon([(8, 35), (16, 38.6), (24, 40)], (1.5, 1.6, .5)), "#B4CFA2", .4, head)   # Donde iba la correa: la piel quedó más clara.
    p.fill(ribbon([(71, 33), (67, 36), (62, 37)], (1.3, 1.3, .4)), "#B4CFA2", .4, head)
    eyes(p, "big", (21, 16), (52, 16), "#B8862E", dark, "#FBF2CC")
    brow(p, [(19, 16), (26, 13), (34, 11.6)], "#2A4A32", 1.3)
    brow(p, [(51, 12), (57, 13), (63, 16)], "#2A4A32", 1.1)
    return p


def grano() -> Portrait:
    """Grano: los cachetes no entran en el retrato. La máscara, tampoco."""
    p = Portrait()
    fur, pale, apron = "#C88E54", "#F4E2C0", "#6E5A48"
    shoulders(p, fur, 74, -8, 90, 4)
    p.part(curve((14, 90, 1), (18, 76), (42, 82), (66, 76), (70, 90, 1)), apron, depth=5, cast=.2)
    for x, y in ((12, 12), (66, 8)):
        p.part(oval(x, y, 10, 10.4), fur, depth=7, cast=.2)
        p.fill(oval(x + 1, y + 1.4, 5.4, 6), "#E09A8A", .7)
    head = p.part(curve((2, 44), (8, 22), (24, 8), (50, 6), (70, 18), (78, 40), (74, 62), (54, 74), (26, 74), (8, 64)), fur, depth=22, cast=.26)
    p.fuzz(head, 40, 160, 4, .12)
    for x, w in ((10, 20), (70, 17)):
        cheek = p.part(oval(x, 58, w, 17), pale, depth=14, cast=.24)
        p.fuzz(cheek, 60, 80, 3, .1)
    bone(p, 40, 38, 1.02, 4)
    p.part(ribbon([(18, 24), (8, 20), (0, 22)], (2, 2, 1.8)), "#4A342C", depth=1, line=.6, cast=.14)
    return p


def rosalba() -> Portrait:
    """Grano, sin la máscara: la cara de quien se comió el último puñado hace treinta años y todavía lo guarda."""
    p = Portrait()
    fur, pale, apron = "#C88E54", "#F4E2C0", "#6E5A48"
    shoulders(p, fur, 74, -8, 90, 4)
    p.part(curve((14, 90, 1), (18, 76), (42, 82), (66, 76), (70, 90, 1)), apron, depth=5, cast=.2)
    for x, y in ((12, 14), (66, 10)):
        p.part(oval(x, y, 10, 10.4), fur, depth=7, cast=.2)
        p.fill(oval(x + 1, y + 1.4, 5.4, 6), "#E09A8A", .7)
    head = p.part(curve((4, 44), (10, 24), (26, 12), (50, 10), (68, 21), (76, 40), (72, 60), (54, 72), (28, 73), (10, 62)), fur, depth=22, cast=.26)
    p.fuzz(head, 40, 160, 4, .12)
    p.fill(curve((40, 14), (48, 13), (52, 34), (48, 44), (42, 34)), pale, 1, head)
    for x, w in ((18, 15), (66, 12)):
        cheek = p.part(oval(x, 57, w, 12), pale, depth=10, cast=.18)
        p.fuzz(cheek, 60, 70, 3, .1)
    p.part(curve((34, 50), (44, 46), (58, 48), (62, 56), (50, 64), (38, 60)), pale, depth=7, cast=.14)
    nose(p, 52, 49, 3, 2.2, "#C86A6A")
    mouth(p, (51, 55), (42, 57), "down", "#8A5A3A", .7)
    eyes(p, "big", (28, 32), (55, 32), "#5A3A24", "#A87040", "#FFF8EC")
    worried(p, (40, 27), (55, 27), "#7A5030", 1.4)
    line(p, [(31, 46), (29, 52), (31, 58)], "#A8E0EC")
    p.ink([(6, 34), (18, 40), (28, 41)], (.8, 1.2, .5), "#E0B482", head)
    return p


def aire() -> Portrait:
    """Aire: nunca se queda quieto lo suficiente. Hasta el retrato salió de costado."""
    p = Portrait()
    dark, pale = "#3E4A66", "#C8CCD8"
    p.part(curve((-6, 90, 1), (-2, 62), (10, 44), (28, 58), (40, 74), (36, 90, 1)), dark, depth=9)
    p.part(curve((88, 90, 1), (84, 58), (70, 48), (56, 62), (50, 78), (54, 90, 1)), "#4A5878", depth=8)
    for path in ([(4, 60), (14, 74), (20, 90)], [(12, 54), (24, 70), (30, 88)], [(76, 56), (68, 72), (64, 88)]):
        p.fold(path, 1, .2)
    p.part(curve((22, 74), (42, 68), (60, 74), (56, 90, 1), (26, 90, 1)), pale, depth=7, cast=.2)
    p.part(curve((16, 66), (30, 60), (54, 60), (68, 66), (62, 76), (42, 80), (22, 76)), HOOD, depth=6, cast=.24)
    head = p.part(curve((12, 42), (15, 20), (30, 6), (52, 6), (68, 20), (72, 40), (64, 58), (44, 66), (24, 60)), dark, depth=19, cast=.26)
    p.strands([[(20, 20), (32, 10), (46, 9)], [(16, 30), (24, 18), (34, 12)]], 1, .2)
    p.fuzz(head, 120, 60, 4, .1)
    bone(p, 45, 35, .96, 3)
    for k, (x, y) in enumerate(((10, 26), (6, 34), (8, 43))):
        p.part(curve((x + 6, y - 2), (x - 6 - k, y - 5), (x - 12, y - 3, 1), (x - 3, y + 4), (x + 6, y + 4)), dark, depth=2, line=.6, cast=.14)
    return p


def julian() -> Portrait:
    """Aire, sin la máscara: el pico corto, los ojos enormes y el viento todavía adentro."""
    p = Portrait()
    dark, pale = "#3E4A66", "#C8CCD8"
    p.part(curve((-6, 90, 1), (-2, 66), (10, 50), (28, 62), (40, 76), (36, 90, 1)), dark, depth=9)
    p.part(curve((88, 90, 1), (84, 64), (70, 54), (56, 66), (50, 80), (54, 90, 1)), "#4A5878", depth=8)
    p.part(curve((22, 74), (42, 68), (60, 74), (56, 90, 1), (26, 90, 1)), pale, depth=7, cast=.2)
    p.part(curve((16, 68), (30, 62), (54, 62), (68, 68), (62, 78), (42, 82), (22, 78)), HOOD, depth=6, cast=.24)
    head = p.part(curve((12, 42), (15, 22), (30, 9), (50, 9), (65, 20), (69, 38), (64, 56), (46, 65), (25, 60)), dark, depth=19, cast=.26)
    p.fuzz(head, 120, 80, 4, .1)
    p.fill(curve((40, 52), (52, 48), (66, 48), (62, 58), (48, 64), (36, 60)), pale, .9, head)
    p.part(curve((58, 38), (70, 40), (80, 46), (76, 49, 1), (66, 49), (56, 46)), "#4A3A34", depth=4, cast=.2)
    p.ink([(58, 44), (68, 45), (78, 47)], (.3, .5, .2), "#1E1614")
    eyes(p, "big", (32, 27), (56, 28), "#4A6A9A", "#2E3850", "#FFFFFF")
    worried(p, (44, 22), (56, 23), "#222A40", 1.2)
    p.ink([(12, 34), (22, 42), (34, 46)], (.8, 1.3, .5), "#6A7898", head)
    for x, y in ((14, 18), (10, 28), (24, 8)):
        p.part(curve((x + 6, y + 3), (x - 4, y - 8), (x - 6, y - 14, 1), (x + 4, y - 6), (x + 10, y)), dark, depth=2, line=.6, cast=.14)
    return p


if __name__ == "__main__":
    from PIL import Image
    group = (ofelia, nemesio, baltasar, girl, tinta, masked, agua, simon, grano, rosalba, aire, julian)
    ims = [f().image() for f in group]
    s = ims[0].width * 3
    sheet = Image.new("RGB", (6 * s, 2 * s), (44, 33, 70))
    for k, im in enumerate(ims):
        big = im.resize((s, s), 0)
        sheet.paste(big, (k % 6 * s, k // 6 * s), big)
    sheet.save("/tmp/c10/faces.png")
