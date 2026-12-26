"""Cabezas de la Central: una fenec con ojeras, un koala despierto, un murciélago con lentes, una iguana y una cebra."""
from heads import INK, Head
from pixel import cap, ell, poly


def tired_fennec(h: Head):
    """Nela: las orejas de Pip, pero caídas, un pañuelo de caldera y sueño atrasado."""
    fur, pale = h.look.fur, h.look.belly
    h.ear([(1, -5), (8, -17), (12, -4)], [(4, -6), (8, -13), (10, -5)])
    face = h.skull(4.4, 4, 2, 8, 7.4, 4.2)
    h.flat([cap(4, 6, 9, 5, 2, 1.4), ell(-3, 5, 4, 2.6)], pale, face)
    h.ear([(-8, 0), (-17, -9), (-14, -16), (-1, -6)], [(-8, -2), (-14, -9), (-13, -13), (-3, -6)])
    h.part([poly((-8, -3), (-6, -9), (3, -10), (8, -5), (1, -6))], h.look.hat, shade=1)
    h.part([cap(-8, -2, -13, 2, 1.8, .8)], h.look.hat, shade=0)
    h.flat([cap(2, 1.4, 5, 1.4, .6)], "#A8785A")
    h.nose(9, 3, "#3A2026")
    h.mouth(8, 6, 3)
    h.eye(4, -1.4, "low")


def koala(h: Head):
    """Koala: orejas de pompón, nariz enorme y los ojos muy abiertos."""
    fur, pale = h.look.fur, h.look.belly
    h.round_ear(-8, -6, 6, 3.6)
    h.round_ear(7, -8, 5, 3)
    h.part([cap(-11, -4, -9, -1, 1.4, .6), cap(-6, -11, -9, -12, 1.2, .5)], pale, shade=0)
    face = h.part(ell(0, 0, 9.6, 8.8), fur, shade=3)
    h.flat(ell(4, 6, 5, 2.8), pale, face)
    h.part(ell(7, 1.6, 2.6, 4), "#2C2836", shade=1)
    h.flat([cap(-1, 2.6, 3, 2.6, .7)], "#8A7A92")
    h.eye(1.4, -2.2)
    h.mouth(7, 7, 3)


def fruit_bat(h: Head):
    """Murciélago: orejas de radar y tres pares de lentes, uno sobre otro."""
    fur = h.look.fur
    h.ear([(2, -5), (7, -19), (11, -3)], [(4, -6), (7, -14), (9, -4)])
    face = h.skull(3.6, 3.4, 2.2, 7.6, 7.2, 4)
    h.flat(cap(4, 5, 8, 4.4, 2, 1.4), h.look.belly, face)
    h.ear([(-7, -2), (-10, -19), (0, -7)], [(-6, -5), (-8, -15), (-2, -7)])
    h.part([ell(-1, 8, 8, 3.6)], h.look.hair or "#D8B890", shade=2)
    for dy, tone in ((0, "#1A1622"), (-4, "#3A2A4A"), (-8, "#5A3A2A")):
        h.part([cap(2, -1.6 + dy, 7, -1.6 + dy, 2)], tone, shade=0, line=.4)
        h.dot(6, -2.6 + dy, "#8A94C8", 2, 1)
        h.flat([cap(-6, -2.6 + dy, 1, -2 + dy, .5)], tone)
    h.nose(8, 2, "#4A2A34")
    h.mouth(7, 6, 3)


def iguana(h: Head):
    """Iguana: cresta de peinado, papada y gafas de sol en la frente."""
    skin, pale = h.look.fur, h.look.belly
    h.neck(r=4)
    for k in range(5):
        h.part(poly((-3 - k * 1.6, -7 + k * 3.4), (-10 - k, -11 + k * 4), (-6 - k * 1.2, -3 + k * 3.4)), h.look.hat, shade=0)
    h.part([poly((2, 6), (9, 6), (6, 16), (1, 12))], pale, shade=1)
    face = h.part([ell(-1, -.6, 7.6, 7), cap(3, 1, 10, 3, 5, 3.4)], skin, shade=3)
    h.flat([cap(1, 6.4, 10, 5.6, 1.4)], pale, face)
    h.part(ell(-3, 4, 2.6), pale, shade=0)
    h.flat([cap(4, 5, 12, 4.4, .5)], "#2E5A44")
    h.dot(12, 1, INK)
    h.part([cap(-3, -6.4, 5, -7, 1.7)], "#2A2030", shade=0)
    h.dot(3, -8, "#F0A84A", 3, 1)
    h.eye(3, -1.6)


def zebra(h: Head):
    """Cebra médica: rayas, crin corta y un espejito en la frente."""
    fur, dark = h.look.fur, "#2E2A38"
    h.neck(r=3.8)
    h.flat([cap(-5, 8, 1, 9, .9), cap(-5, 12, 0, 13, .9)], dark)
    h.ear([(2, -5), (5, -14), (8, -5)], [(4, -6), (5, -11), (6, -6)])
    for k in range(5):
        h.part([cap(-3 - k * 1.7, -7 + k * 3.2, -8 - k * 1.3, -10 + k * 3.6, 1.6, 1)], dark if k % 2 else fur, shade=0)
    face = h.skull(6, 5, 3, 6.6, 7, 4.4)
    h.flat([cap(-5, -3, 0, -5, .9), cap(-6, 1, 0, -1, .9), cap(-5, 5, 1, 3, .9), cap(3, -5, 6, -3, .8)], dark, face)
    h.flat(cap(9, 4.6, 13, 6, 3.4, 2.6), "#4A4452", face)
    h.ear([(-5, -5), (-5, -15), (0, -7)], [(-4, -7), (-4, -12), (-1.6, -7)])
    h.flat([cap(-6, -5, 6, -6, .9)], "#8A94A4")
    h.part(ell(4, -8, 2.8), "#E8F0F8", shade=0)
    h.dot(11, 4, INK, 2, 1)
    h.mouth(12, 8, 4)
    h.eye(3, -1.2, "low")


HEADS = {"nela": tired_fennec, "casimiro": koala, "abel": fruit_bat, "dominga": iguana, "salas": zebra}
