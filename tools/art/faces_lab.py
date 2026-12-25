"""Retratos de Química Verdín: los que contestan «cinco», los que preguntan y quien nunca tuvo nombre."""
import numpy as np

from anatomy import bags, brow, eyes, line, mouth, nose, shoulders
from brush import Portrait, curve, from_lab, oval, ribbon, to_lab

GOWN, GOWN_TRIM = "#B8C4AC", "#8E9E88"


def gown(p, number, top=68, slope=6, right=84):
    """La bata de Promedio, con el número bordado."""
    shoulders(p, GOWN, top, -4, right, slope)
    p.part(curve((22, top - 2), (32, top + 6), (46, top + 7), (58, top + 1), (60, top + 5), (46, top + 12), (30, top + 11), (20, top + 4)), GOWN_TRIM, depth=3, line=.6, cast=.12)
    p.part(curve((52, 75, 1), (72, 74, 1), (72, 82, 1), (52, 83, 1)), "#F0ECDC", depth=2, line=.5, cast=.08)
    for k in range(number):
        p.dot(55 + k * 5, 77, "#5A6A5A", 3, 4)


def remedios() -> Portrait:
    """Alpaca enfermera: copete de rulos, cofia y ojeras de quien se aprende los nombres."""
    p = Portrait()
    fur, wool, dress, cap, red = "#C89C78", "#F2E4CC", "#5E8A8E", "#F6F4EC", "#C4505A"
    shoulders(p, dress, 72, 2, 82, 7)
    p.part(curve((20, 40), (50, 44), (54, 58), (57, 76), (46, 84), (22, 84), (14, 72), (17, 56)), wool, depth=12, lift=-.08)
    for x, y in ((22, 60), (30, 66), (40, 68), (49, 64), (26, 74), (37, 77), (48, 75)):
        p.light(ribbon([(x - 3, y), (x, y + 2.6), (x + 3, y)], (.4, .8, .3)), -.2, .25)
    p.part(curve((8, 82), (24, 78), (42, 82), (62, 77), (78, 82), (80, 90, 1), (6, 90, 1)), "#E8E4D8", depth=5, cast=.24)
    # Orejas de banana, hacia adentro.
    p.part(curve((57, 26), (60, 12), (58, 3, 1), (52, 8), (48, 22)), fur, depth=4, cast=.16)
    face = p.part(curve((21, 32), (30, 22), (46, 20), (58, 26), (65, 36), (74, 42), (78, 49), (74, 57), (62, 61), (44, 62), (28, 56)), fur, depth=16, cast=.26)
    p.fill(curve((58, 44), (68, 42), (77, 47), (76, 56), (64, 60), (55, 56)), wool, .66, face)
    p.light(curve((30, 44), (42, 50), (54, 50), (44, 56), (32, 52)), -.08, .8, face)
    nose(p, 73.6, 45, 3.2, 2.2, "#5A3A40", 14)
    mouth(p, (74, 50), (58, 56), "down", "#5A3A3C")
    eyes(p, "kind", (39, 33), (60, 34), "#6E5A3E", fur, "#FFF6E8")
    brow(p, [(37, 32), (42, 30), (48, 28.4)], "#9A6E52", 1)
    brow(p, [(58, 29), (62, 30.4), (65, 33)], "#9A6E52", .8)
    bags(p, (40, 42.6, 10), clip=face)
    for x in (39, 40, 41):   # Pestañas largas.
        line(p, [(x, 35), (x - 3, 33 - (x - 39))], "#3A2228")
    p.part(curve((26, 28), (18, 14), (16, 3, 1), (25, 6), (34, 20)), fur, depth=5, cast=.2)
    p.fill(curve((27, 24), (21, 14), (19, 7, 1), (25, 10), (31, 20)), "#E0A890", .6)
    # Copete: rulos que la cofia no alcanza a ordenar.
    for x, y, r in ((27, 28, 7), (36, 23, 7.6), (46, 21, 7), (54, 23, 5.4), (23, 36, 5.6), (32, 31, 5.4), (41, 28, 5)):
        p.part(oval(x, y, r, r * .9), wool, depth=5, line=.6, cast=.12)
        p.light(ribbon([(x - r * .4, y + 1), (x, y - r * .4), (x + r * .4, y)], (.3, .6, .2)), -.16, .2)
    p.part(curve((24, 20), (22, 10), (34, 3), (50, 4), (58, 12), (56, 18), (40, 14)), cap, depth=6, cast=.3)
    p.fold([(27, 16), (40, 9), (55, 13)], .9, .16)
    p.fill(curve((38, 6, 1), (41, 6, 1), (41, 12, 1), (38, 12, 1)), red, .7)
    p.fill(curve((36, 7.6, 1), (43, 7.6, 1), (43, 10.4, 1), (36, 10.4, 1)), red, .7)
    # La pluma con la que escribe debajo de las mangas.
    p.part(ribbon([(66, 90), (70, 78), (73, 68)], (1.3, 1.3, .8)), "#3A3A5A", depth=2, cast=.2)
    return p


def nico() -> Portrait:
    """Ornitorrinco: tres números en la bata, dos tachados, y un pico que lleva muy en alto."""
    p = Portrait()
    fur, belly, bill = "#8A5E42", "#DCB68A", "#5E5A70"
    gown(p, 3, 70, 9, 78)
    line(p, [(53, 81), (62, 76)], "#C4505A")
    p.part(curve((24, 48), (48, 50), (54, 62), (52, 74), (28, 76), (18, 64)), fur, depth=10, lift=-.14)
    head = p.part(curve((16, 42), (18, 28), (30, 17), (46, 16), (58, 24), (64, 36), (62, 50), (50, 59), (32, 59), (20, 53)), fur, depth=20, cast=.26)
    p.fill(curve((36, 50), (48, 46), (58, 50), (50, 58), (38, 58)), belly, .62, head)
    p.fuzz(head, 100, 80, 3, .1)
    # Mechón que nadie logró peinar.
    p.part(curve((32, 20), (28, 8), (36, 12), (39, 4, 1), (43, 12), (51, 9, 1), (46, 21)), fur, depth=4, cast=.2)
    p.part(curve((54, 43), (67, 40), (79, 43), (83, 47), (79, 52), (67, 54), (54, 55), (50, 49)), bill, depth=8, cast=.28)
    p.part(curve((52, 55), (65, 56), (77, 53), (73, 59), (61, 61), (52, 59)), "#4A465C", depth=4, line=.6, cast=.14, lift=-.05)
    p.light(ribbon([(57, 46), (67, 43.6), (77, 46)], (.4, 1.2, .4)), .2, .4)
    p.fill(oval(75, 46, 1.3, .9, 14), "#24202E", .4)
    p.fill(oval(70, 44.4, 1.2, .8, 10), "#24202E", .4)
    p.part(curve((51, 42), (57, 40), (58, 58), (52, 59), (48, 51)), bill, depth=3, line=.6, cast=.1, lift=-.06)
    eyes(p, "big", (31, 27), (50, 26), "#7A4A2A", "#6A4430", "#FFF8EC")
    brow(p, [(31, 25), (37, 22.8), (44, 25)], "#4A2E22", 1.1)
    brow(p, [(50, 24), (54, 22.6), (58, 25)], "#4A2E22", .9)
    p.fill(oval(24, 40, 2.6, 2), "#5A3A2C", .4)
    return p


def sloth() -> Portrait:
    """Voluntario 88, perezoso: veinte años de muestras y la respuesta de ayer lista en la boca."""
    p = Portrait()
    fur, pale, mask, moss = "#9C8466", "#E6D4B0", "#6A4E3C", "#8AA45E"
    gown(p, 2, 70, 5, 86)
    p.part(curve((14, 44), (50, 46), (60, 60), (58, 78), (16, 80), (8, 64)), fur, depth=12, lift=-.12)
    head = p.part(curve((12, 42), (14, 26), (26, 14), (44, 11), (60, 18), (69, 32), (69, 48), (58, 60), (38, 64), (20, 57)), fur, depth=18, cast=.26)
    p.fuzz(head, 80, 160, 4.4, .16)
    face = p.part(curve((28, 40), (32, 27), (44, 22), (58, 25), (67, 34), (70, 45), (63, 55), (48, 59), (34, 54)), pale, depth=14, line=.6, cast=.12)
    # Antifaz que cae hacia las mejillas.
    p.fill(curve((26, 46), (34, 38), (44, 33), (50, 37), (48, 42), (38, 45), (30, 52)), mask, .62, face)
    p.fill(curve((58, 36), (64, 33), (69, 38), (71, 46), (67, 45), (61, 41)), mask, .62, face)
    p.part(curve((55, 40), (62, 38), (69, 41), (69, 46), (62, 49), (56, 46)), "#4E3A38", depth=4, line=.6, cast=.14)
    p.dot(60, 41, "#9A7E76", 3, 1)
    eyes(p, "tired", (38, 34), (60, 34), "#7A5A3A", mask, "#F0E6D0")
    # Boca de nacimiento: así son los perezosos, no es que esté contento.
    p.ink([(68, 50), (62, 54), (52, 54.6), (42, 51)], (.4, .7, .7, .3), "#5A3E34")
    for path in ([(26, 16), (22, 26), (24, 36)], [(34, 12), (30, 20), (30, 30)], [(48, 12), (52, 17), (60, 22)]):
        p.strands([path], 1.1, -.2)
    # Musgo: tanto tiempo quieto deja marcas.
    for x, y, r in ((20, 22, 4.4), (26, 15, 3.6), (16, 33, 3.2)):
        p.part(oval(x, y, r, r * .7), moss, depth=3, line=.5, cast=.1)
    p.part(curve((66, 90, 1), (68, 74), (72, 66), (76, 74), (78, 90, 1)), fur, depth=5, cast=.24)
    for x in (69, 73, 77):
        p.part(ribbon([(x, 70), (x + 1, 62), (x - 1, 56)], (1.4, 1.2, .3)), "#E8DCC0", depth=2, line=.6)
    return p


def volunteer() -> Portrait:
    """Oveja de Promedio. Le duele la espalda, pero todavía no se enteró."""
    p = Portrait()
    skin, wool = "#8E7680", "#DCD8CC"
    gown(p, 3, 70, 8)
    p.part(curve((18, 46), (50, 48), (56, 62), (54, 78), (20, 80), (12, 64)), wool, depth=12, lift=-.12)
    p.part(curve((60, 34), (72, 32), (80, 37), (74, 42), (62, 42)), skin, depth=4, cast=.16)
    face = p.part(curve((24, 38), (32, 27), (46, 24), (58, 29), (65, 38), (71, 46), (71, 55), (62, 61), (46, 62), (31, 55)), skin, depth=15, cast=.26)
    p.light(curve((58, 44), (68, 46), (70, 56), (60, 60)), .1, .6, face)
    nose(p, 68, 48, 3, 2.2, "#4A343E", 16)
    mouth(p, (69, 53), (50, 56), "flat", "#4A343E")
    eyes(p, "goat", (38, 36), (58, 37), "#B8A870", skin, "#ECE8E0")
    p.part(curve((28, 42), (14, 38), (5, 43, 1), (14, 50), (28, 50)), skin, depth=4, cast=.2)
    p.fill(curve((26, 44), (15, 41), (9, 43.6), (16, 47), (26, 47)), "#C89AA0", .6)
    for x, y, r in ((22, 33, 8), (28, 22, 9), (40, 16, 9), (52, 18, 8), (60, 26, 6), (34, 27, 6.4), (46, 24, 6)):
        p.part(oval(x, y, r, r * .9), wool, depth=6, line=.6, cast=.14)
        p.light(ribbon([(x - r * .5, y + 1.6), (x - r * .1, y - r * .4), (x + r * .5, y)], (.3, .8, .2)), -.18, .25)
    # La chapita con el número. Se la pusieron el primer día y ya no la siente.
    p.part(curve((8, 46, 1), (17, 46, 1), (17, 57, 1), (8, 57, 1)), "#F0ECDC", depth=2, line=.6, cast=.16)
    for x in (10, 13):
        p.dot(x, 50, "#5A6A5A", 2, 4)
    return p


def fango() -> Portrait:
    """Sapo supervisor: delantal impecable, cuchara de probar y una paz que no es suya."""
    p = Portrait()
    skin, belly, apron, shirt, gold = "#7C9450", "#DCD8A0", "#F0F0E4", "#5A6E7E", "#E8B83A"
    shoulders(p, shirt, 66, -8, 92, 5)
    p.part(curve((14, 74), (34, 70), (60, 71), (74, 76), (78, 90, 1), (10, 90, 1)), apron, depth=6, cast=.2)
    p.part(ribbon([(18, 78), (14, 68), (22, 58)], (1.6, 1.6, 1.4)), apron, depth=2, cast=.16)
    p.part(curve((16, 52), (40, 50), (66, 52), (74, 62), (62, 72), (36, 75), (14, 69), (8, 60)), belly, depth=10, cast=.2)
    p.fold([(16, 64), (38, 69), (66, 65)], 1, .16)
    head = p.part(curve((6, 48), (10, 34), (24, 26), (44, 24), (62, 28), (76, 37), (81, 47), (76, 57), (58, 62), (34, 63), (14, 59)), skin, depth=20, cast=.26)
    p.fill(curve((12, 54), (34, 58), (58, 57), (78, 49), (76, 57), (58, 63), (34, 64), (14, 60)), belly, .66, head)
    # Ojos sobre la cabeza.
    for x, y, r in ((62, 25, 8.4), (34, 23, 10.6)):
        p.part(oval(x, y, r, r * .98), skin, depth=8, cast=.22)
        p.part(oval(x + 1.4, y - .4, r * .72, r * .7), gold, depth=6, line=.7, cast=0)
        p.fill(oval(x + 2, y, r * .58, r * .24), "#201020", .3)
        p.part(curve((x - r, y - 1), (x - r * .6, y - r * .9), (x + r * .3, y - r * 1.04), (x + r, y - r * .2), (x + r * .5, y - r * .3), (x - r * .2, y - r * .3)), skin, depth=3, line=.6, cast=.12, lift=.03)
        p.dot(x - 1, y - 2, "#FFF8D8", 2, 2)
    p.ink([(80, 45), (72, 50), (56, 54), (36, 54), (18, 49), (13, 45)], (.4, .8, .9, .9, .8, .3), "#4A5230")
    p.fill(oval(73, 39, 1.2, .9, 20), "#3A4226", .4)
    p.fill(oval(68, 37.6, 1.2, .9, 10), "#3A4226", .4)
    for x, y, r in ((16, 40, 2.4), (22, 35, 1.8), (20, 46, 1.6), (48, 33, 2), (53, 37, 1.5), (46, 41, 1.7)):
        p.part(oval(x, y, r, r * .8), "#94A862", depth=2, line=.4, cast=.12)
    # La cuchara con la que prueba todo antes de mandarlo.
    p.part(ribbon([(80, 90), (77, 76), (73, 66)], (1.5, 1.3, 1.1)), "#A8B4BC", depth=2, cast=.24)
    p.part(oval(71, 62, 5, 3.6, 30), "#C4CED4", depth=3, line=.7, cast=.16)
    p.fill(oval(71, 61.6, 3.4, 2, 30), "#E8A8C4", .7)
    return p


def lucanne() -> Portrait:
    """Serpiente, química jefa: anteojos dorados, bata cerrada hasta arriba y un informe que nadie contestó."""
    p = Portrait()
    scale, dark, belly, coat, plum, gold = "#4E8E7C", "#2E5E5E", "#EADFAE", "#EEF0EA", "#7A3E62", "#D8AE46"
    shoulders(p, coat, 70, 0, 78, 9)
    p.part(curve((22, 36), (46, 40), (50, 54), (55, 70), (48, 84), (26, 84), (20, 70), (20, 52)), scale, depth=11, lift=-.06)
    p.part(curve((42, 46), (50, 52), (55, 68), (50, 82), (43, 82), (43, 64)), belly, depth=4, line=.5, cast=.06)
    for y in range(54, 80, 5):
        p.ink([(43, y), (48, y + 1.4), (54, y - .4)], (.2, .4, .2), "#A89458")
    # Capucha apenas abierta: educada, no tranquila.
    p.part(curve((28, 18), (16, 26), (9, 42), (14, 58), (25, 66), (30, 50), (32, 34)), dark, depth=7, cast=.2)
    for path in ([(24, 26), (17, 40), (20, 56)], [(28, 28), (23, 42), (26, 58)]):
        p.fold(path, 1, .22)
    face = p.part(curve((21, 32), (27, 20), (40, 13), (54, 15), (65, 23), (75, 31), (82, 38), (81, 45), (70, 50), (50, 53), (33, 50), (23, 42)), scale, depth=16, cast=.28)
    p.fill(curve((34, 46), (52, 47), (70, 44), (82, 41), (80, 46), (68, 51), (48, 54), (34, 51)), belly, .68, face)
    # Escamas grandes en la coronilla.
    for path in ([(30, 22), (38, 18), (46, 20)], [(40, 14), (47, 18), (54, 17)], [(26, 30), (33, 26), (38, 27)], [(56, 21), (62, 25), (68, 27)], [(28, 38), (33, 34), (37, 35)]):
        p.ink(path, (.2, .5, .2), "#2E5E5E")
    p.ink([(82, 41), (70, 44), (52, 46), (38, 44)], (.4, .8, .8, .3), "#1E3E40")
    p.fill(oval(78, 36, 1.3, .8, 24), "#1E3A3C", .4)
    p.ink([(83, 42), (83, 42)], (.2, .2), "#C83A5A")
    # Pupila de rendija detrás del vidrio.
    for x, y, r in ((62, 30, 6), (44, 30, 8)):
        p.part(oval(x, y, r, r * .96), gold, depth=2, line=.7, cast=.2)
        lens = p.part(oval(x, y, r * .78, r * .75), "#E8EEDC", depth=5, line=0, cast=0, lift=.04)
        p.fill(oval(x + 1, y + .4, r * .5, r * .56), "#D8A02C", .72, lens)
        p.fill(oval(x + 1.4, y + .4, r * .13, r * .54), "#1C1018", .3, lens)
        p.light(curve((x - r * .6, y + r * .2), (x - r * .1, y - r * .7), (x + r * .16, y - r * .7), (x - r * .36, y + r * .5)), .3, .1, lens)
    p.part(ribbon([(52, 30), (56, 29.6)], (.9, .9)), gold, depth=2, line=.5, cast=0)
    p.part(ribbon([(36, 30), (28, 30), (22, 34)], (.9, .8, .6)), gold, depth=2, line=.5, cast=.1)
    brow(p, [(37, 21), (45, 20.6), (53, 25)], dark, 1.3)
    brow(p, [(58, 25), (63, 22.6), (68, 25)], dark, 1)
    # Cuello alto y corbata.
    p.part(curve((14, 74), (26, 66), (40, 78), (34, 90, 1), (8, 90, 1)), coat, depth=5, cast=.26)
    p.part(curve((62, 68), (52, 74), (46, 82), (50, 90, 1), (76, 90, 1), (72, 74)), coat, depth=5, cast=.26)
    p.part(curve((41, 77), (48, 77), (50, 90, 1), (40, 90, 1)), plum, depth=3, line=.7, cast=.16)
    p.part(curve((62, 79, 1), (73, 78, 1), (73, 88, 1), (62, 89, 1)), "#D8DCD4", depth=2, line=.5, cast=.08)
    p.part(ribbon([(66, 82), (66, 74)], (.9, .9)), "#C4505A", depth=2, line=.5)
    return p


def nine() -> Portrait:
    """Muestra Nueve: la cara de Rook hecha de gel. Lo que hay detrás se adivina."""
    from faces_lead import rook
    p = rook()
    # Mismo dibujo, otra materia: cada color conserva su luz y pierde su nombre.
    p.ramps = [[_gel(tone) for tone in tones] for tones in p.ramps]
    p.dots = [(x, y, w, h, _gel(color)) for x, y, w, h, color in p.dots]
    for x, y, r in ((24, 36, 4), (30, 50, 2.6), (16, 50, 2), (40, 70, 3.4), (22, 74, 2.4), (62, 56, 2.2), (54, 12, 1.8), (12, 62, 1.6)):
        p.light(oval(x, y, r, r), .24, .1)
        p.dot(x - r * .4, y - r * .5, "#F4FFFC", 2, 1)
    # Se le cae un poco de forma.
    for x, y, h in ((8, 80, 8), (70, 58, 9), (34, 64, 7)):
        p.part(curve((x - 2, y - 3), (x + 2, y - 3), (x + 2.6, y + h * .6), (x, y + h), (x - 2.6, y + h * .6)), "#8AD8CC", depth=3, line=.6, cast=0, lift=.1)
    return p


def _gel(color) -> tuple:
    """El mismo brillo, pasado a verde agua."""
    light = to_lab(np.array(color, float))[0]
    deep = 1 - light
    return from_lab((min(.97, .30 + light * .72), -.075 + .03 * deep, .004 - .035 * deep))
