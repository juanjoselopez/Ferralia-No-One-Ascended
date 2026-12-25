"""Retratos de las Bombas Anegadas: el taller, la guardia de la Represa y la Dama."""
from anatomy import bags, brow, eyes, line, mouth, nose, shoulders
from brush import Portrait, curve, oval, ribbon


def mateo() -> Portrait:
    """Hurón mecánico: cuello interminable, grasa en la cara y las antiparras puestas de vincha."""
    p = Portrait()
    fur, mask_, pale, suit, brass = "#C8A070", "#5A3A34", "#F6E8CC", "#3E6078", "#D0A048"
    p.part(curve((49, 26), (50, 17), (57, 13), (62, 18), (62, 27), (56, 31)), fur, depth=4)
    p.fill(curve((53, 25), (54, 19), (58, 17), (60, 21), (59, 27)), "#E0A494", .6)
    shoulders(p, suit, 74, 8, 72, 6)
    for a, b in (((22, 78), (20, 90)), ((58, 77), (62, 90))):
        p.part(ribbon([a, b], (3, 3)), suit, depth=3, lift=.08)
        p.part(oval(a[0], a[1] + 3, 2.4), brass, depth=2, line=.6)
    p.part(curve((22, 46), (34, 48), (52, 50), (52, 64), (56, 78), (40, 84), (22, 78), (24, 62)), fur, depth=13, lift=-.06)
    p.fill(curve((42, 54), (50, 52), (52, 66), (54, 78), (42, 82)), pale, .6)
    p.fuzz(p.mask(curve((22, 50), (36, 52), (36, 80), (22, 78))), 95, 60, 4, .1)
    face = p.part(curve((18, 38), (23, 26), (36, 19), (50, 22), (58, 29), (66, 37), (74, 42), (74, 47), (66, 52), (54, 55), (40, 56), (26, 53)), fur, depth=14, cast=.24)
    p.fill(curve((30, 36), (42, 30), (56, 31), (64, 37), (62, 42), (52, 43), (42, 46), (32, 44)), mask_, .55, face)
    p.fill(curve((48, 48), (58, 41), (73, 42), (74, 47), (66, 52), (54, 55), (46, 55)), pale, .72, face)
    p.fill(curve((34, 30), (42, 26), (50, 28), (42, 31)), pale, .7, face)
    p.fuzz(face, 30, 70, 3, .07)
    p.part(curve((19, 36), (12, 30), (13, 20), (21, 16), (29, 21), (30, 31), (25, 37)), fur, depth=5, cast=.22)
    p.part(curve((20, 33), (16, 28), (18, 22), (23, 21), (26, 26), (25, 32)), "#E8AC9C", depth=3, line=.4, cast=.06, lift=-.04)
    p.part(ribbon([(20, 32), (34, 22), (50, 20), (62, 27)], (2.2, 2.4, 2.4, 2)), "#4A3430", depth=2.4, cast=.2)
    for x, y, r in ((40, 19, 7), (55, 20, 5.6)):
        p.part(oval(x, y, r, r), brass, depth=4, cast=.22)
        p.part(oval(x, y, r - 2.2, r - 2.2), "#C8703A", depth=4, line=.6, cast=0)
        p.fill(oval(x - 1, y - 1.6, r * .3, r * .2), "#FFE8B8", .8)
    p.light(ribbon([(34, 50), (40, 52), (44, 49)], (.6, 1.6, .5)), -.34, .5, face)
    nose(p, 74, 41.4, 2.5, 2, "#C86E70")
    mouth(p, (73, 46), (53, 50.8), "flat", "#6A4438")
    eyes(p, "keen", (37, 32), (55, 32), "#6AA0B8", "#3E2626")
    # Lápiz detrás de la oreja.
    p.part(ribbon([(6, 22), (26, 34)], (1.3, 1.3)), "#E8B840", depth=1.4, line=.6, cast=.1)
    p.dot(5, 21, "#E87A7A", 2, 2)
    return p


def soldier() -> Portrait:
    """Bulldog de la guardia: casco azul, mandíbula de reglamento y sueño atrasado."""
    p = Portrait()
    fur, pale, navy, steel, silver = "#B89878", "#EADCC8", "#38527A", "#4C6484", "#C8D4DE"
    p.part(curve((-8, 90, 1), (-4, 70), (10, 60), (66, 60), (80, 70), (88, 90, 1)), navy, depth=13)
    p.part(curve((14, 64), (30, 60), (52, 60), (62, 64), (60, 76), (38, 80), (16, 76)), navy, depth=6, lift=.08, cast=.2)
    for x in (34, 42, 50):
        p.part(oval(x, 71, 2, 2), silver, depth=2, line=.6)
    face = p.part(curve((14, 44), (18, 28), (32, 20), (52, 20), (66, 28), (71, 40), (72, 52), (68, 64), (54, 70), (34, 70), (20, 64)), fur, depth=17, cast=.24)
    p.fill(curve((44, 24), (54, 24), (57, 38), (54, 46), (46, 42)), pale, .7, face)
    for path in ([(40, 32), (46, 29), (52, 32)], [(44, 27), (50, 25), (56, 28)], [(26, 50), (28, 58), (34, 64)]):
        p.fold(path, 1, .24, .1)
    # Cachetes colgantes y hocico chato.
    p.part(curve((32, 48), (42, 44), (56, 46), (56, 60), (52, 70), (40, 73), (31, 66)), pale, depth=8, cast=.16)
    p.part(curve((54, 47), (64, 44), (73, 48), (76, 58), (72, 68), (62, 69), (56, 60)), pale, depth=7, cast=.16)
    p.part(curve((38, 66), (54, 62), (72, 64), (68, 74), (54, 77), (42, 74)), fur, depth=5, cast=.2)
    for x, y in ((46, 63), (66, 62)):
        p.dot(x, y, "#E8DCC0", 2, 4)
        p.dot(x, y - 1, "#C8B89C", 1, 1)
    p.part(curve((50, 45), (57, 42), (64, 44), (63, 50), (57, 53), (51, 50)), "#2A2028", depth=4, line=.7, cast=.08)
    p.dot(54, 44, "#B8A8AC", 3, 1)
    for x, y in ((38, 56), (42, 59), (38, 61), (66, 56), (69, 59)):
        p.dot(x, y, "#A08468")
    p.part(curve((16, 36), (8, 34), (6, 44), (12, 52, 1), (20, 46)), fur, depth=4, cast=.22, lift=-.06)
    # Casco de la Represa.
    p.part(curve((16, 28), (18, 12), (34, 2), (52, 2), (66, 12), (69, 27), (44, 31)), steel, depth=15, cast=.24)
    p.part(curve((8, 32), (24, 25), (46, 27), (66, 25), (77, 31), (74, 35), (48, 34), (20, 36)), steel, depth=3.4, cast=.4)
    p.part(curve((50, 9), (56, 14), (54, 21), (50, 24, 1), (46, 21), (44, 14)), silver, depth=3, line=.7)
    p.fill(ribbon([(46.6, 16), (50, 14.6), (53.4, 16)], (.6, .6, .6)), navy, .5)
    p.fill(ribbon([(47, 19), (50, 17.6), (53, 19)], (.6, .6, .6)), navy, .5)
    p.light(ribbon([(28, 11), (34, 6)], (1.2, .8)), .3, .2)
    p.part(ribbon([(17, 34), (19, 52), (28, 68)], (1.2, 1.2, 1.2)), "#2A2A38", depth=1.4, line=.4)
    eyes(p, "small", (37, 37), (62, 37), "#7A5638", "#7E6048", "#EFE2CC")
    bags(p, (36, 45, 9), clip=face)
    return p


def ines() -> Portrait:
    """Liebre gris: una oreja doblada, polvo de tiza y una mirada que todavía no volvió."""
    p = Portrait()
    fur, pale, coat, white = "#A6A2B0", "#EFECF2", "#6E7086", "#E4E0D8"
    p.part(curve((46, 24), (48, 10), (54, 3), (62, 6), (72, 16), (78, 27, 1), (68, 24), (60, 18), (58, 28), (52, 31)), fur, depth=5)       # Oreja doblada
    p.part(curve((50, 23), (52, 12), (56, 8), (60, 11), (57, 18), (55, 26)), "#C8A0AC", depth=3, line=.4, lift=-.08)
    shoulders(p, coat, 70, 4, 76, 7)
    p.part(curve((28, 52), (44, 56), (50, 66), (50, 80), (30, 80), (26, 66)), fur, depth=8, lift=-.12)
    p.part(curve((18, 74, 1), (24, 64, 1), (38, 76), (40, 90, 1), (24, 90, 1)), white, depth=5, cast=.24)
    p.part(curve((60, 72, 1), (54, 63, 1), (46, 76), (44, 90, 1), (58, 90, 1)), white, depth=5, cast=.24)
    face = p.part(curve((24, 38), (29, 26), (42, 20), (54, 24), (60, 32), (66, 42), (70, 49), (67, 56), (57, 60), (44, 61), (33, 58), (26, 50)), fur, depth=14, cast=.24)
    p.fill(curve((50, 52), (57, 44), (67, 44), (70, 50), (66, 56), (57, 60), (48, 60)), pale, .74, face)
    p.fill(curve((33, 33), (41, 28), (50, 32), (50, 42), (40, 44), (33, 40)), pale, .6, face)
    p.fill(curve((56, 31), (61, 33), (64, 41), (58, 42)), pale, .6, face)
    p.fuzz(face, 75, 60, 3, .07)
    p.strands([[(28, 46), (30, 53), (35, 58)]], .9, .16)
    p.part(curve((28, 32), (18, 20), (13, 4), (16, -6, 1), (26, 2), (34, 14), (37, 26)), fur, depth=6, cast=.26)
    p.part(curve((29, 28), (21, 18), (17, 5), (18, 0, 1), (26, 8), (32, 20)), "#D0A4B0", depth=4, line=.5, cast=.08)
    p.strands([[(28, 26), (23, 17), (19, 7)], [(31, 25), (28, 17), (23, 8)]], .8, .24)
    # Mechón suelto sobre la frente.
    p.part(curve((37, 25), (40, 14), (50, 13), (59, 20), (62, 31, 1), (55, 25), (52, 34, 1), (47, 26), (42, 31, 1)), pale, depth=5, cast=.18)
    p.strands([[(43, 18), (50, 19), (57, 24)], [(41, 20), (43, 23), (43, 27)]], .8, -.2)
    nose(p, 69, 47, 2, 1.6, "#9A6A7A", 24)
    mouth(p, (69, 49.4), (58, 54.4), "flat", "#6A5A70")
    eyes(p, "keen", (36, 32), (55, 32), "#8EA4E0", "#6E6A80")
    brow(p, [(35, 30), (41, 28), (47, 29.6)], "#5E5A70", .8)
    # Rayas de tiza en la mejilla: está contando.
    for x in (32, 35, 38):
        line(p, [(x, 48), (x + 1, 53)], "#FFFFFF")
    line(p, [(30, 53), (41, 49)], "#FFFFFF")
    return p


def gully() -> Portrait:
    """Nutria contrabandista: sonrisa torcida, bigotes mojados y un aro que no pagó."""
    p = Portrait()
    fur, pale, dark, jacket, trim = "#8E5C3C", "#EED2AC", "#5A3830", "#2E7E84", "#E8C64A"
    shoulders(p, jacket, 70, 2, 80, 6)
    p.part(curve((20, 48), (48, 52), (56, 62), (56, 78), (36, 84), (20, 76), (18, 62)), fur, depth=13, lift=-.08)
    p.fill(curve((40, 56), (54, 56), (56, 76), (42, 82)), pale, .62)
    p.part(curve((6, 78), (14, 62, 1), (28, 74), (38, 90, 1), (8, 90, 1)), jacket, depth=6, cast=.26)
    p.part(curve((70, 72), (60, 60, 1), (52, 76), (48, 90, 1), (72, 90, 1)), jacket, depth=6, cast=.26)
    p.part(ribbon([(14, 63), (28, 75), (37, 90)], (1.5, 1.5, 1.5)), trim, depth=1.6, line=.4, cast=.06)
    p.part(ribbon([(60, 61), (52, 77), (49, 90)], (1.5, 1.5, 1.5)), trim, depth=1.6, line=.4, cast=.06)
    face = p.part(curve((14, 40), (18, 26), (32, 17), (48, 18), (59, 25), (66, 33), (74, 38), (76, 46), (72, 54), (58, 58), (42, 60), (24, 57)), fur, depth=16, cast=.24)
    p.fill(curve((44, 48), (54, 40), (68, 37), (76, 42), (73, 54), (58, 58), (44, 60), (34, 56)), pale, .7, face)
    p.fuzz(face, 25, 90, 3.4, .1)
    p.part(curve((56, 26), (52, 18), (42, 14), (30, 15), (18, 14, 1), (24, 19), (14, 21, 1), (24, 25), (36, 23), (46, 25), (50, 31, 1)), dark, depth=5, cast=.14)   # Pelo mojado, hacia atrás
    p.strands([[(52, 22), (42, 18), (28, 18)], [(46, 23), (36, 20), (24, 22)]], .8, .24)
    p.part(oval(18, 26, 6, 6.4, -20), fur, depth=4, cast=.22)
    p.fill(oval(18.6, 26.4, 3, 3.6, -20), "#A8685A", .5)
    ring = p.mask(oval(14, 34, 3, 3)) & ~p.mask(oval(14, 34, 1.7, 1.7))
    p.mat[ring], p.inked[ring], p.tone[ring] = p.material(trim), False, .8
    p.part(curve((66, 33), (73, 32), (79, 36), (77, 41), (71, 42), (66, 39)), "#2E1E26", depth=4, line=.6, cast=.06)
    p.dot(70, 34, "#B8A0A0", 4, 1)
    p.ink([(75, 45), (70, 50), (61, 51.4), (52, 48.6), (48, 44)], (.4, .6, .6, .5, .2), "#4A2824")
    p.fill(curve((62, 51, 1), (66, 50.4, 1), (64.4, 54, 1)), "#FFFFFF", .8)
    for y, up in ((44, -.4), (46.4, 0), (49, .4)):
        line(p, [(70, y), (77, y + up * 5), (83, y + up * 11)], "#D8C4A8")
    p.fill(ribbon([(28, 34), (32, 42), (30, 48)], (.3, .8, .3)), "#D8A088", .7, face)
    brow(p, [(36, 27), (43, 23), (50, 26)], dark, 1.2)
    brow(p, [(56, 29), (60, 28), (65, 30.6)], dark, 1)
    eyes(p, "sly", (38, 29), (56, 29), "#58A070", "#4A2C2A")
    return p


def corwen() -> Portrait:
    """La Dama: garza de cuello largo, pico firme y cuarenta años contando agua."""
    p = Portrait()
    white, slate, beak, cloak, pearl, gold = "#E6E8EE", "#2E3C58", "#E6AC40", "#46688C", "#E8DEC4", "#D8B45A"
    p.part(curve((34, 16), (20, 10), (8, 10), (-2, 6, 1), (4, 16), (16, 22), (30, 26)), slate, depth=4)
    p.part(curve((32, 22), (18, 20), (6, 24), (0, 30, 1), (12, 29), (26, 30)), slate, depth=3)
    p.strands([[(4, 11), (16, 15), (30, 20)], [(6, 26), (18, 24), (30, 26)]], .8, .2)
    p.part(curve((-6, 90, 1), (0, 74), (16, 65), (54, 65), (70, 73), (80, 90, 1)), cloak, depth=11)
    for path in ([(6, 88), (12, 76), (22, 70)], [(18, 90), (22, 80), (30, 74)], [(66, 88), (62, 78), (54, 72)]):
        p.fold(path, 1.4, .26)
    p.part(curve((28, 28), (44, 34), (42, 44), (40, 52), (46, 62), (48, 76), (26, 78), (22, 62), (26, 48), (24, 36)), white, depth=9, lift=-.02)
    p.strands([[(30, 42), (28, 54), (28, 68)], [(36, 44), (34, 56), (36, 70)], [(41, 56), (42, 64), (42, 72)]], 1, -.16)
    for x, y in ((39, 46), (37, 52), (40, 58), (42, 64), (41, 70)):
        p.fill(oval(x, y, 1, 2.6), slate, .5)
    face = p.part(curve((22, 28), (24, 16), (34, 10), (46, 12), (54, 19), (56, 27), (52, 35), (42, 39), (30, 38)), white, depth=13, cast=.2)
    p.part(curve((52, 21), (62, 24), (74, 28), (84, 33, 1), (72, 34), (60, 35), (50, 34)), beak, depth=5, cast=.06)
    p.ink([(54, 29.6), (66, 30.6), (80, 32.4)], (.5, .5, .3), "#7A4A24")
    p.dot(61, 26, "#7A4A24", 3, 1)
    p.fill(curve((44, 20), (52, 20), (54, 26), (48, 29), (42, 26)), "#C8B070", .6, face)
    p.part(curve((20, 22), (26, 11), (38, 7), (50, 11), (55, 19, 1), (44, 17), (34, 20), (26, 29)), slate, depth=6, cast=.2)
    p.strands([[(26, 20), (34, 13), (48, 14)], [(24, 25), (31, 17), (42, 13)]], .9, .22)
    p.fill(ribbon([(37, 31), (32, 32), (26, 34)], (.8, 1, .3)), slate, .5, face)
    eyes(p, "bird", (41, 19), None, "#E8B83A", "#B8B8C4")
    line(p, [(40, 19), (44, 17), (49, 20)], "#1C1428")
    # Collar de la Represa.
    p.part(curve((18, 66), (34, 71), (52, 66), (56, 72), (36, 79), (16, 73)), pearl, depth=4, cast=.26)
    p.part(oval(38, 74.6, 5, 5), gold, depth=3, line=.7)
    p.part(curve((38, 70, 1), (41, 75), (38, 78), (35, 75)), "#3E9CC0", depth=3, line=.5)
    p.dot(39, 74, "#D0F4FF")
    return p
