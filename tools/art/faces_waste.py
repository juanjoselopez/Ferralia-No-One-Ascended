"""Retratos del yermo: Dunas de Hollín y el Crisol de Ossa."""
from anatomy import bags, brow, eyes, grime, line, mouth, nose, patch, shoulders, worried
from brush import Portrait, curve, oval, ribbon


def sera() -> Portrait:
    """Gacela: cuernos anillados, cuello largo y la calma de quien camina mucho."""
    p = Portrait()
    fur, dark, pale, cloth, horn, teal = "#D8A668", "#6E4430", "#FFF2DC", "#E8DEC8", "#5A4A50", "#5AA09A"
    for path, w in (([(50, 24), (52, 12), (48, 0)], (3.4, 2.6, 1.6)), ([(41, 24), (39, 10), (30, 0)], (4.2, 3.2, 1.8))):
        p.part(ribbon(path, w), horn, depth=3)
        for t in (.2, .36, .52, .68):
            x, y = path[0][0] + (path[2][0] - path[0][0]) * t * t + (path[1][0] - path[0][0]) * 2 * t * (1 - t), path[0][1] + (path[2][1] - path[0][1]) * t
            p.fold([(x - 3, y + 1), (x, y - .5), (x + 3, y - 1)], .7, .34, .2)
    p.part(curve((56, 30), (66, 24), (78, 24, 1), (74, 33), (62, 37)), fur, depth=3, lift=-.05)
    shoulders(p, cloth, 74, 4, 74, 6)
    p.part(curve((28, 42), (48, 48), (52, 62), (54, 80), (28, 80), (26, 60)), fur, depth=9, lift=-.12)
    p.fill(curve((42, 50), (50, 50), (54, 78), (44, 80)), pale, .56)
    face = p.part(curve((27, 32), (31, 23), (42, 19), (54, 23), (60, 31), (66, 41), (72, 49), (71, 55), (63, 58), (53, 56), (42, 52), (32, 46)), fur, depth=12, cast=.24)
    p.fill(curve((57, 47), (66, 44), (72, 50), (70, 56), (63, 58), (55, 56)), pale, .72, face)
    p.fill(curve((47, 40), (54, 43), (60, 51), (55, 51), (48, 46)), dark, .5, face)      # Franja de la mejilla
    p.fill(curve((53, 24), (59, 31), (66, 43), (62, 43), (55, 33)), pale, .7, face)
    p.fill(curve((58, 32), (62, 37), (67, 45), (64, 44)), dark, .5, face)
    # Capucha de lino, echada hacia atrás de los cuernos.
    p.part(curve((34, 22), (46, 17), (53, 20, 1), (44, 24), (37, 33), (35, 47), (39, 60, 1), (38, 78), (12, 80), (12, 56), (15, 36), (23, 25)), cloth, depth=13, cast=.28)
    p.fold([(18, 74), (20, 54), (29, 32)], 1.6, .24)
    p.fold([(28, 78), (28, 58), (32, 40)], 1.3, .2)
    p.part(ribbon([(50, 19), (42, 23), (36, 33), (34, 47), (38, 60)], (1.5, 1.5, 1.5, 1.5, 1.4)), teal, depth=1.8, line=.5, cast=.1)
    p.part(curve((30, 34), (20, 30), (8, 33), (1, 41, 1), (13, 43), (27, 42)), fur, depth=4, cast=.26)
    p.part(curve((27, 36), (19, 34), (9, 37), (18, 40), (26, 39)), "#F0B8A0", depth=3, line=.4, cast=.05)
    nose(p, 70.4, 49, 2.8, 2, "#3A2428", 26)
    mouth(p, (71, 53.6), (59, 56), "flat", "#7A5040")
    brow(p, [(40, 28), (46, 25.6), (52, 28)], dark, .9)
    eyes(p, "kind", (41, 29), (56, 29), "#4E9AA8", "#8E5C3A")
    for i, x in enumerate((28, 34, 40, 46, 52)):
        p.part(oval(x, 73 + (0, 2, 3, 2, 0)[i], 2.6, 2.6), (teal, "#D8A03C")[i % 2], depth=2, line=.6)
    return p


def dunia() -> Portrait:
    """Dromedaria: pestañas larguísimas, turbante de feria y una oferta en la punta de la lengua."""
    p = Portrait()
    fur, pale, wrap, dress, gold = "#BE8E58", "#ECD2A4", "#E8B840", "#A8402E", "#F0CC60"
    p.part(curve((-6, 90, 1), (-2, 78), (12, 72), (60, 72), (74, 78), (82, 90, 1)), dress, depth=9)
    p.part(curve((14, 78), (18, 56), (26, 40), (44, 46), (50, 58), (48, 72), (54, 82), (30, 86)), fur, depth=12, lift=-.08)
    p.fuzz(p.mask(curve((14, 78), (18, 56), (26, 44), (36, 60), (34, 80))), 80, 70, 4, .1)
    face = p.part(curve((24, 32), (30, 22), (44, 18), (54, 23), (60, 31), (69, 36), (78, 42), (79, 51), (73, 58), (63, 58), (54, 52), (44, 52), (32, 48)), fur, depth=13, cast=.24)
    p.fill(curve((60, 42), (70, 38), (78, 43), (79, 51), (73, 58), (63, 58), (57, 52)), pale, .66, face)
    p.light(curve((52, 24), (58, 31), (70, 38), (64, 40), (54, 33)), .13, .5, face)
    p.fold([(63, 41), (62, 47), (65, 53)], .9, .14)
    p.ink([(75, 42), (76.6, 44), (75, 45.4)], (.3, .7, .3), "#4A2A20")
    mouth(p, (78, 49), (59, 53.4), "down", "#5E3824", .65)
    p.ink([(76, 45.6), (76.4, 48), (76, 50)], (.4, .5, .3), "#8A5A38")
    p.fold([(66, 56), (71, 56), (75, 54)], .7, .14)
    grime(p, face, (46, 46, 5, 1.8, 6), (36, 42, 3, 1.6, 20), amount=-.18)
    # Turbante y joya.
    p.part(curve((20, 32), (17, 16), (28, 4), (44, 1), (58, 8), (61, 20), (56, 25), (44, 23), (32, 28), (27, 36)), wrap, depth=13, cast=.26)
    p.fold([(20, 26), (34, 14), (58, 14)], 1.4, .28)
    p.fold([(20, 18), (34, 6), (54, 7)], 1.3, .26)
    p.fold([(24, 32), (38, 20), (59, 20)], 1.2, .24)
    p.part(curve((18, 30), (26, 34), (22, 48), (14, 62), (6, 66, 1), (4, 58, 1), (12, 46)), wrap, depth=6, cast=.2)
    p.fold([(20, 34), (17, 48), (8, 62)], 1.2, .26)
    p.part(oval(48, 13, 4.4, 5), gold, depth=3, line=.7)
    p.part(oval(48, 13, 2.4, 3), "#C83A4A", depth=2, line=.4)
    p.dot(48, 11, "#FFC8C8")
    p.part(curve((27, 38), (20, 34), (17, 40), (22, 45), (28, 43)), fur, depth=3, cast=.2)
    p.part(oval(24, 50, 3.6, 3.6), gold, depth=2, line=.7)
    p.fill(oval(24, 50, 1.4, 1.4), dress, .4)
    p.part(oval(24, 57, 2, 2.6), "#4AA8A0", depth=2, line=.6)
    for i, x in enumerate((22, 29, 36, 43, 50)):
        p.part(oval(x, 77 + [0, 2.4, 3.4, 2.4, 0][i], 3, 3), (gold, "#4AA8A0")[i % 2], depth=2.4, line=.6)
    eyes(p, "kind", (41, 28), (57, 28), "#8A5426", "#7E4E9A")
    for pts in ([(41, 30), (38, 28)], [(42, 29), (40, 27)]):
        line(p, pts, "#2A141E")
    return p


def bruno() -> Portrait:
    """Toro enorme con cara de pedir permiso."""
    p = Portrait()
    hide, dark, snout, horn, denim, brass = "#6E5248", "#48343A", "#C09488", "#E0D2B0", "#54708C", "#D0A048"
    p.part(curve((-8, 90, 1), (-6, 60), (12, 48), (70, 48), (88, 60), (92, 90, 1)), hide, depth=18, lift=-.12)
    p.part(curve((-6, 90, 1), (-2, 76), (24, 78), (62, 78), (86, 76), (90, 90, 1)), denim, depth=8)
    for a, b in (((8, 58), (14, 80)), ((76, 58), (70, 80))):
        p.part(ribbon([a, b], (4, 4)), denim, depth=3)
        p.part(oval(b[0], b[1], 2.6), brass, depth=2, line=.6)
    p.part(curve((62, 26), (70, 24), (77, 16), (78, 4, 1), (83, 12), (81, 26), (70, 34)), horn, depth=5)
    face = p.part(curve((18, 32), (24, 18), (38, 12), (54, 13), (64, 21), (68, 34), (72, 46), (75, 56), (70, 66), (56, 71), (42, 70), (32, 62), (24, 50)), hide, depth=17, cast=.26)
    p.fill(curve((40, 22), (50, 20), (56, 34), (58, 46), (48, 46), (42, 34)), "#E4D4C4", .66, face)   # Lucero
    p.fuzz(face, 70, 90, 3, .07)
    p.part(curve((40, 52), (52, 45), (68, 46), (76, 54), (73, 65), (60, 72), (46, 70), (39, 62)), snout, depth=10, cast=.14)
    p.fill(curve((62, 53), (69, 52), (71, 56), (66, 58)), "#4A2A30", .4)
    p.fill(curve((47, 54), (54, 53), (56, 57), (49, 58)), "#4A2A30", .4)
    p.ink([(70, 66.6), (61, 65.4), (50, 67.8)], (.3, .65, .3), "#5A343A")
    ring = p.mask(oval(60, 61, 5, 6)) & ~p.mask(oval(60, 60.4, 3.2, 4.2))
    ring &= ~p.mask(curve((50, 50, 1), (70, 50, 1), (70, 57, 1), (50, 57, 1)))
    p.mat[ring], p.inked[ring], p.tone[ring] = p.material(brass), False, .8
    # Flequillo rizado.
    p.part(curve((28, 22), (32, 10), (44, 4), (56, 8), (62, 18), (58, 26, 1), (54, 20), (50, 29, 1), (45, 21), (40, 30, 1), (37, 22), (31, 29, 1)), dark, depth=8, cast=.2)
    p.strands([[(35, 12), (34, 18), (32, 24)], [(43, 8), (42, 16), (41, 25)], [(51, 10), (51, 18), (50, 25)], [(57, 14), (58, 19), (58, 23)]], 1, .2)
    p.part(curve((24, 24), (12, 26), (2, 18), (-2, 4, 1), (4, 8), (10, 14), (24, 14)), horn, depth=6, cast=.24)
    p.fill(curve((-3, 2, 1), (3, 7), (5, 13), (0, 15)), dark, .5)
    p.fill(curve((78, 2, 1), (82, 9), (81, 14), (77, 10)), dark, .5)
    p.fold([(16, 14), (17, 20), (15, 26)], .9, .2)
    p.part(curve((22, 32), (12, 30), (2, 36), (-2, 44, 1), (10, 45), (22, 42)), hide, depth=5, cast=.24)
    p.part(curve((18, 34), (11, 34), (4, 39), (12, 41), (19, 39)), "#C08A80", depth=3, line=.4, cast=.05, lift=-.05)
    worried(p, (42, 29.6), (56, 29.8), "#33222A", 1.3)
    bags(p, (32, 44, 9), (58, 43, 7), clip=face)
    eyes(p, "kind", (31, 34), (57, 34), "#8E5A2E", "#48343A")
    return p


def pilgrim() -> Portrait:
    """Burro peregrino: capucha lila, orejas por fuera y un cohete de lata al cuello."""
    p = Portrait()
    fur, pale, robe, rope = "#A89A9C", "#F0EAE4", "#8674A6", "#D8B878"
    p.part(curve((50, 24), (54, 10), (62, 0, 1), (67, 10), (64, 24), (56, 30)), fur, depth=5)
    p.part(curve((55, 23), (58, 12), (62, 5, 1), (64, 13), (61, 23)), "#D8A49C", depth=3, line=.4, lift=-.06)
    shoulders(p, robe, 68, 0, 80, 8)
    p.fold([(10, 88), (18, 78), (30, 72)], 1.6)
    p.fold([(70, 88), (64, 78), (54, 72)], 1.4)
    face = p.part(curve((28, 34), (33, 24), (46, 20), (56, 25), (61, 34), (67, 44), (73, 51), (73, 59), (65, 64), (54, 62), (44, 58), (33, 54)), fur, depth=13, cast=.22)
    p.fill(curve((56, 50), (65, 46), (73, 51), (73, 59), (65, 64), (55, 62), (52, 56)), pale, .72, face)
    p.fill(curve((40, 34), (48, 32), (52, 37), (46, 42), (40, 40)), pale, .68, face)
    p.fill(curve((56, 33), (61, 34), (64, 40), (59, 41)), pale, .68, face)
    p.fuzz(face, 60, 60, 3, .08)
    p.ink([(68, 51), (70, 53), (69, 55)], (.3, .7, .3), "#5A4650")
    mouth(p, (73, 58.6), (58, 61.6), "down", "#6A545C")
    # Capucha con ojales para las orejas.
    p.part(curve((38, 24), (50, 16), (60, 24, 1), (50, 25), (41, 33), (37, 46), (40, 60), (48, 70, 1), (34, 78), (14, 74), (12, 54), (15, 34), (24, 20), (38, 13), (50, 15)), robe, depth=13, cast=.28)
    p.fold([(18, 66), (18, 46), (28, 26)], 1.6, .26)
    p.fold([(30, 70), (28, 54), (33, 36)], 1.3, .22)
    p.part(ribbon([(56, 22), (46, 25), (39, 34), (36, 46), (39, 58), (46, 68)], (1.3, 1.4, 1.4, 1.4, 1.4, 1.2)), "#C8BCDC", depth=1.8, line=.4, cast=.08)
    p.part(curve((27, 30), (18, 20), (13, 4), (14, -2, 1), (24, 4), (33, 14), (36, 26)), fur, depth=6, cast=.28)
    p.part(curve((29, 26), (21, 18), (17, 5, 1), (25, 10), (31, 20)), "#E0ACA2", depth=4, line=.5, cast=.08)
    p.strands([[(28, 25), (24, 17), (20, 9)], [(31, 24), (28, 17), (24, 10)]], .8, .24)
    p.part(curve((41, 24), (48, 16), (56, 21), (60, 28), (59, 34, 1), (55, 28), (50, 33, 1), (48, 27)), "#6A5A66", depth=5, cast=.12)   # Crin
    p.strands([[(46, 21), (52, 23), (57, 29)]], .8, .2)
    line(p, [(28, 74), (38, 82), (48, 84)], rope)
    line(p, [(48, 84), (56, 81), (62, 74)], rope)
    p.part(curve((48, 72, 1), (52, 77), (52, 83), (55, 88, 1), (41, 88, 1), (44, 83), (44, 77)), "#C8CCD4", depth=4, line=.8)
    p.dot(47, 79, "#D85A48", 3, 3)
    brow(p, [(39, 31), (45, 28), (51, 30)], "#6E6068", .8)
    eyes(p, "shut", (41, 31), (57, 31), "#6A5A8A", "#6E6068")
    return p


def brakk() -> Portrait:
    """Oso capataz: ocupa el cuadro entero. Boca cerrada, mandíbula apretada y pocas horas de sueño."""
    p = Portrait()
    fur, dark, snout, hat, vest = "#74493A", "#432A2C", "#A87E64", "#C8922F", "#565046"
    p.part(curve((-10, 90, 1), (-10, 60), (8, 48), (76, 48), (94, 60), (94, 90, 1)), fur, depth=20, lift=-.16)
    p.part(curve((-10, 90, 1), (-8, 68), (6, 63), (22, 76), (34, 90, 1)), vest, depth=8)
    p.part(curve((94, 90, 1), (92, 68), (80, 63), (66, 77), (58, 90, 1)), vest, depth=8)
    patch(p, 4, 74, 11, 9, "#7A6A48")
    p.part(curve((58, 24), (62, 13), (71, 12), (76, 21), (70, 32)), fur, depth=4)
    face = p.part(curve((9, 42), (17, 24), (34, 15), (54, 16), (67, 25), (73, 38), (76, 50), (73, 63), (62, 73), (44, 77), (26, 73), (12, 62)), fur, depth=20, cast=.26)
    p.fill(curve((9, 42), (17, 24), (28, 18), (24, 40), (25, 60), (30, 74), (16, 67)), dark, .52, face)
    p.fuzz(face, 70, 150, 4, .11)
    # Hocico ancho y caído; el puente queda debajo de los ojos.
    p.part(curve((39, 55), (48, 47), (62, 45), (74, 48), (79, 55), (77, 64), (67, 70), (50, 71), (40, 65)), snout, depth=11, cast=.14)
    p.light(curve((52, 46), (64, 46), (62, 55), (54, 56)), .08, .8)
    p.part(curve((61, 48), (69, 45), (77, 47), (80, 52), (76, 57), (69, 58), (63, 54)), "#2A1E28", depth=5, line=.7, cast=.08)
    p.dot(67, 48, "#A8949C", 5, 1)
    p.dot(66, 53, "#120A14", 2, 2)
    p.dot(73, 53, "#120A14", 2, 2)
    p.ink([(71, 58), (70, 62)], (.6, .6), "#3A2024")
    p.ink([(77, 63), (70, 62), (58, 63), (48, 67), (44, 71)], (.4, .8, .8, .7, .3), "#33191F")
    p.part(curve((53, 65, 1), (55.4, 58, 1), (58, 64, 1)), "#E4D2AA", depth=2, line=.7, cast=.05)          # Un solo colmillo, gastado
    for x, y in ((49, 58), (53, 60), (48, 62), (57, 58)):
        p.dot(x, y, "#7E5844")
    # Una cicatriz que le parte la ceja y baja hasta el pómulo.
    p.fill(ribbon([(31, 36), (33, 46), (31, 57)], (.3, 1, .3)), "#B98476", .55, face)
    p.light(ribbon([(32.4, 37), (34.4, 46), (32.4, 56)], (.2, .5, .2)), -.3, .1, face)
    grime(p, face, (36, 66, 5, 2, -10), (22, 52, 3, 4, 0), amount=-.2)
    p.part(curve((14, 33), (5, 27), (4, 16), (13, 11), (24, 15), (27, 27)), fur, depth=5, cast=.24)
    p.part(curve((15, 29), (10, 24), (11, 18), (17, 17), (21, 22), (20, 28)), "#8E5A50", depth=3, line=.4, cast=.05, lift=-.08)
    # Casco abollado, con la insignia de Vantorre.
    p.part(curve((20, 27), (22, 11), (36, 1), (54, 1), (66, 11), (69, 26), (46, 31)), hat, depth=15, cast=.24)
    p.part(curve((14, 29), (28, 24), (50, 26), (68, 23), (79, 29), (76, 34), (54, 34), (28, 35)), hat, depth=3.4, cast=.4)
    p.fold([(30, 6), (27, 15), (28, 25)], 1, .26)
    p.light(ribbon([(56, 7), (60, 13), (57, 18)], (.5, 1.2, .4)), -.34, .2)
    grime(p, None, (30, 20, 4, 2, 20), (60, 24, 4, 1.6, 0), amount=-.2)
    p.part(curve((40, 9, 1), (52, 9, 1), (52, 17), (46, 22, 1), (40, 17)), "#4E5060", depth=3, line=.7)
    for x in (43, 46, 49):
        p.dot(x - .5, 12, "#D8D0C0", 1, 5)
    eyes(p, "small", (43, 38), (60, 38), "#C08A3C", "#3A2024", "#F0DEC0")
    brow(p, [(38, 37), (45, 36.4), (51, 40.4)], "#241420", 1.8)
    brow(p, [(58, 40), (62, 36.6), (69, 36.4)], "#241420", 1.6)
    bags(p, (42, 47, 8), (60, 46.4, 6), clip=face)
    return p


def ossia() -> Portrait:
    """Caracal: pinceles negros en las orejas, monóculo y ni un pelo fuera de lugar."""
    p = Portrait()
    fur, pale, black, velvet, gold = "#CC8A50", "#FBE8CC", "#231A28", "#40284E", "#E0B44C"
    p.part(curve((49, 24), (54, 12), (62, 0, 1), (64, 12), (63, 24), (56, 30)), fur, depth=5)
    p.part(curve((58, 8), (61, 0), (68, -4, 1), (66, 3), (64, 10)), black, depth=2, line=.5)
    p.part(curve((54, 24), (58, 14), (61, 8, 1), (61, 16), (60, 23)), "#E0A090", depth=3, line=.4, lift=-.06)
    p.part(curve((20, 90, 1), (24, 72), (32, 64), (50, 64), (58, 72), (64, 90, 1)), velvet, depth=8)
    p.part(curve((30, 50), (48, 54), (52, 66), (50, 80), (32, 80), (27, 64)), fur, depth=8, lift=-.12)
    face = p.part(curve((23, 40), (28, 27), (40, 20), (53, 22), (61, 30), (65, 38), (72, 44), (72, 50), (64, 56), (54, 60), (45, 60), (34, 58), (26, 51)), fur, depth=14, cast=.24)
    p.fill(curve((52, 47), (62, 43), (71, 44), (72, 50), (64, 56), (54, 60), (47, 56)), pale, .72, face)
    p.fill(curve((36, 34), (42, 29.6), (50, 32), (44, 35)), pale, .72, face)
    p.fill(curve((57, 31), (62, 31), (65, 35), (60, 35)), pale, .72, face)
    for path in ([(41, 26), (45, 23), (47, 20)], [(47, 28), (50, 24), (51, 21)], [(53, 29), (54, 26), (54, 22)]):
        p.light(ribbon(path, (.3, .7, .3)), -.3, .1)
    for path in ([(54, 40), (58, 45), (63, 48)], [(37, 43), (36, 48), (38, 53)]):   # Lágrima y mejilla
        p.fill(ribbon(path, (.7, .8, .2)), black, .4, face)
    # Cuello de piel negra.
    p.part(curve((6, 76), (14, 62), (28, 60), (42, 72), (56, 62), (70, 66), (76, 78), (66, 90, 1), (44, 86), (18, 90, 1)), black, depth=9, cast=.26, lift=.1)
    p.strands([[(12, 72), (18, 78), (16, 86)], [(22, 66), (28, 74), (28, 84)], [(34, 70), (38, 77), (38, 85)], [(58, 68), (56, 76), (58, 84)], [(68, 72), (66, 79), (68, 85)]], 1.2, .24)
    p.part(oval(43, 76, 4.4, 5), gold, depth=3, line=.8)
    p.part(oval(43, 76, 2.4, 3), "#B8324A", depth=2, line=.4)
    p.dot(43, 74, "#FFC0C8")
    p.part(curve((22, 36), (18, 20), (20, 4, 1), (30, 12), (36, 24), (31, 34)), fur, depth=6, cast=.26)
    p.part(curve((26, 32), (22, 20), (23, 11, 1), (29, 17), (32, 26), (29, 32)), "#EAB0A0", depth=4, line=.5, cast=.08)
    p.strands([[(27, 31), (26, 23), (25, 16)], [(30, 30), (29, 24), (27, 18)]], .8, .3)
    p.part(curve((17, 16), (17, 7), (12, 0), (8, -6, 1), (18, -3), (23, 3), (25, 9)), black, depth=3, line=.6)
    nose(p, 71, 44.4, 2.8, 2.1, "#7A3A40")
    mouth(p, (71, 47.6), (56, 53), "down", "#6A3030")
    brow(p, [(36, 28), (43, 25), (51, 30)], black, .8)
    eyes(p, "sly", (37, 31), (56, 31), "#E8AC2C", "#6A2A4E")
    line(p, [(36, 33), (32, 30)], black)
    line(p, [(36, 34), (33, 32)], black)
    # Monóculo.
    ring = p.mask(oval(43, 35, 7.6, 7)) & ~p.mask(oval(43, 35, 6.4, 5.8))
    p.mat[ring], p.inked[ring], p.tone[ring] = p.material(gold), False, .8
    p.light(curve((38, 38), (41, 40), (48, 33), (46, 31)), .1, .2)
    line(p, [(36, 38), (31, 48), (32, 58), (38, 70)], gold)
    return p


def nadia() -> Portrait:
    """Mapache fundidora: antifaz de nacimiento y otro de soldar."""
    p = Portrait()
    fur, mask_, pale, coat, scarf = "#9C948E", "#3A3036", "#F2ECE2", "#7E5A38", "#B0442E"
    p.part(curve((52, 28), (52, 16), (60, 10), (68, 16), (68, 28), (60, 34)), mask_, depth=4)
    p.part(curve((55, 27), (56, 19), (60, 15), (65, 20), (64, 28)), pale, depth=3, line=.4, lift=-.08)
    shoulders(p, coat, 70, 2, 78, 6)
    p.part(curve((24, 58), (50, 60), (52, 78), (24, 78)), fur, depth=8, lift=-.18)
    face = p.part(curve((16, 50), (21, 36), (34, 27), (50, 27), (61, 34), (66, 43), (74, 49), (74, 54), (66, 60), (54, 64), (46, 72, 1), (42, 66), (32, 74, 1), (31, 66), (20, 70, 1), (21, 60), (10, 60, 1)), fur, depth=16, cast=.24)
    p.fill(curve((22, 42), (34, 38), (48, 35), (62, 34), (70, 38), (64, 41), (50, 43), (42, 48), (24, 52)), pale, .7, face)
    p.fill(curve((30, 44), (42, 39), (52, 42), (56, 50), (44, 54), (30, 60), (22, 60), (24, 52)), mask_, .55, face)
    p.fill(curve((54, 41), (62, 39), (68, 43), (64, 49), (57, 49)), mask_, .55, face)
    p.fill(curve((48, 53), (60, 48), (73, 50), (74, 54), (66, 60), (54, 64), (46, 68), (40, 62)), pale, .72, face)
    p.fuzz(face, 60, 80, 3.4, .09)
    p.part(curve((12, 76), (24, 68), (42, 74), (58, 68), (66, 72), (58, 82), (38, 86), (16, 84)), scarf, depth=7, cast=.3)
    p.fold([(16, 79), (36, 80), (60, 74)], 1.3, .28)
    p.fold([(26, 73), (42, 77), (56, 72)], .9, .2)
    p.part(curve((18, 40), (9, 32), (10, 18), (20, 13), (31, 19), (34, 31), (28, 40)), mask_, depth=5, cast=.24)
    p.part(curve((20, 36), (15, 30), (16, 21), (22, 18), (28, 23), (29, 31), (25, 36)), pale, depth=4, line=.5, cast=.08, lift=-.04)
    p.strands([[(21, 35), (20, 28), (22, 21)], [(25, 34), (25, 28), (24, 22)]], .8, -.16)
    # Antiparras de soldar sobre la frente.
    p.part(ribbon([(19, 40), (32, 31), (48, 27), (63, 31)], (2.4, 2.6, 2.6, 2.2)), "#4E3A34", depth=2.4, cast=.2)
    for x, y, r in ((40, 27, 7.6), (57, 27, 6)):
        p.part(oval(x, y, r, r * .94), "#C89A48", depth=4, cast=.24)
        p.part(oval(x, y, r - 2.4, r * .94 - 2.4), "#2E5E54", depth=4, line=.6, cast=0)
        p.fill(oval(x - 1, y - 2, r * .28, r * .2), "#BFF4DC", .8)
    nose(p, 74, 48, 2.8, 2.2, "#241A24")
    mouth(p, (73, 52), (54, 58.6), "down", "#5A4248")
    p.dot(62, 58, "#FFFFFF", 1, 2)
    eyes(p, "keen", (36, 41), (55, 41), "#58B088", "#251C24")
    grime(p, face, (33, 58, 5, 3, 20), (56, 58, 4, 1.4, -10))                          # Tizne del horno
    patch(p, 6, 78, 10, 8, "#5A6A70")
    return p


def tallyman() -> Portrait:
    """Contador: una máscara de hueso con la cuenta al día."""
    p = Portrait()
    bone, black, coat = "#E6DAC0", "#2A2432", "#3E3A48"
    p.part(curve((-4, 90, 1), (2, 70), (16, 58), (64, 58), (78, 70), (86, 90, 1)), coat, depth=11)
    p.part(curve((14, 46), (24, 38), (56, 38), (64, 48), (62, 74), (44, 84), (20, 76)), black, depth=9, lift=.05)
    p.part(curve((10, 62, 1), (20, 56), (36, 70), (42, 90, 1), (22, 90, 1), (8, 76)), coat, depth=6, cast=.26, lift=.06)
    p.part(curve((72, 62, 1), (62, 57), (50, 70), (46, 90, 1), (62, 90, 1), (74, 76)), coat, depth=6, cast=.26, lift=.06)
    # Máscara de hueso: dos rendijas, una arista y nada que se mueva cuando habla.
    mask_ = p.part(curve((26, 26), (44, 23), (62, 26, 1), (66, 38), (69, 50), (66, 62), (58, 74), (50, 80, 1), (40, 73), (30, 60), (26, 44)), bone, depth=11, cast=.26)
    p.light(curve((26, 26), (48, 24), (52, 44), (50, 78), (38, 70), (28, 54)), -.12, .3, mask_)
    p.light(ribbon([(52, 26), (55, 44), (54, 58), (51, 76)], (.4, .8, .8, .4)), .26, .2, mask_)
    p.light(ribbon([(50.4, 26), (53, 44), (52, 58), (49.6, 76)], (.4, .8, .8, .4)), -.3, .2, mask_)
    for slit, (x, y) in ((curve((31, 38, 1), (40, 39), (49, 45, 1), (42, 47), (34, 44)), (43, 43)), (curve((66, 39, 1), (62, 39.6), (57, 45, 1), (61, 46.4), (65, 44)), (61, 43))):
        hole = p.part(slit, "#120C14", depth=2, line=.8, cast=.16)
        p.fill(oval(x, y, 1.6, 1.3), "#C8782E", .6, hole)
    # La cuenta: cuatro rayas y una que cierra.
    for x in (33, 37, 41, 45):
        p.fill(ribbon([(x, 54), (x + 1, 65)], (.7, .6)), "#6E2A2C", .46, mask_)
    p.fill(ribbon([(31, 63), (48, 56)], (.6, .7)), "#6E2A2C", .46, mask_)
    for x in (58, 62):
        p.fill(ribbon([(x, 55), (x + .2, 64)], (.6, .5)), "#6E2A2C", .46, mask_)
    p.light(ribbon([(36, 25), (38, 31), (35, 36)], (.5, .6, .3)), -.45, .05)
    p.light(ribbon([(63, 62), (60, 66), (61, 71)], (.4, .6, .3)), -.45, .05)
    grime(p, mask_, (32, 50, 4, 6, 10), (50, 72, 4, 4, 0), amount=-.14)
    # Sombrero de ala ancha.
    p.part(curve((27, 24), (28, 8), (38, 1), (52, 2), (60, 10), (61, 24), (44, 28)), black, depth=11, cast=.2, lift=.06)
    p.part(curve((27, 20), (44, 24), (61, 20), (61, 25), (44, 29), (26, 26)), "#8A2E34", depth=2, line=.6, cast=.1)
    p.part(curve((0, 32), (14, 25), (28, 23), (44, 27), (62, 23), (78, 26), (83, 32), (64, 34), (44, 35), (18, 36)), black, depth=3.6, cast=.4, lift=.08)
    p.dot(57, 20, bone, 1, 5)
    p.dot(55, 20, bone, 1, 5)
    return p
