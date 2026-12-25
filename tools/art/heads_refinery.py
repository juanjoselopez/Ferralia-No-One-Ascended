"""Cabezas de la Refinería Pozo Negro: una lechuza, un tapir, un ajolote, un armadillo y un zorrillo."""
from heads import INK, Head
from pixel import cap, ell, poly


def owl(h: Head):
    """Lechuza: cara de corazón, sin hocico, con pañuelo de farolera."""
    pale = h.look.belly
    face = h.part(ell(0, 0, 9.4, 9), h.look.fur)
    h.part(poly((-8, -4), (-10, -13), (-3, -8)), h.look.fur, shade=1)
    h.part(poly((2, -8), (7, -13), (8, -4)), h.look.fur, shade=1)
    h.flat([ell(1, .6, 5, 6.2), ell(7, .4, 3.6, 6)], pale, face)
    h.flat(poly((3.4, -7), (6, -7), (4.8, -1)), h.look.fur, face)
    h.part(poly((4, 1), (7.4, 1), (5.8, 5.4)), "#C89A4A", shade=1)
    for x in (-6, -4):
        h.dot(x, -5, pale)
    h.dot(0, -2, INK, 3, 4)
    h.dot(7, -2, INK, 2, 4)
    h.dot(0, -2, "#E8B040", 1, 2)
    h.dot(8, -2, "#E8B040", 1, 2)


def tapir(h: Head):
    """Tapir: trompa corta que cuelga, orejas con borde claro y casco torcido."""
    pale = h.look.belly
    h.neck(r=4.2)
    face = h.skull(3.4, 4, 3, 8.6, 8, 5.4)
    h.part([cap(8, 2, 12, 4, 3, 2.4), cap(12, 4, 13, 8, 2.4, 1.7)], h.look.fur, shade=1)
    h.flat(cap(1, 7, 8, 6, 2.6, 1.6), pale, face)
    h.round_ear(-5.6, -6, 3, 1.5, inner_color=pale)
    h.crease([cap(10, 1, 11, 6, .5), cap(8.6, 1, 9.4, 6, .5)], h.look.fur)
    h.dot(13, 8, INK)
    h.dot(4, 2, "#5A4A5E", 4, 1)
    h.eye(4.4, -1.4, "low")
    h.hard_hat(h.look.hat)


def axolotl(h: Head):
    """Ajolote: cabeza ancha, branquias de pluma a los lados y ojos separados."""
    gill = "#C8486A"
    for x1, y1, x2, y2 in ((-7, -4, -14, -10), (-8, 0, -16, -2), (-7, 4, -14, 6)):
        h.part(cap(x1, y1, x2, y2, 1.8, 1), gill, shade=0)
        for t in (.4, .75):
            px, py = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
            h.flat(cap(px, py - 2, px, py + 2, .7), "#E8809A")
    face = h.part([ell(0, 0, 9.6, 7.8), cap(2, 2, 7, 2.6, 5, 4)], h.look.fur)
    h.part(cap(6, -6, 12, -11, 1.6, .9), gill, shade=0)
    h.flat(cap(1, 6, 8, 5.4, 2, 1.6), h.look.belly, face)
    h.dot(3, 1, "#F0A8B4", 2, 1)
    for x, y in ((-3, -5), (0, -6), (-5, -2)):
        h.dot(x, y, "#D8A0A8")
    h.dot(9, 1, "#A8607A")
    h.mouth(10, 4, 4)
    h.eye(4.6, -1.4)


def armadillo(h: Head):
    """Armadillo: placas en la nuca, orejas largas, hocico fino y casco de supervisora."""
    plate = "#8A7A68"
    h.neck(r=3.8)
    face = h.skull(6.2, 4.6, 1.5, 7.8, 7.4, 4.2)
    h.part([cap(-7, -4, -8, 6, 3.4, 3.8)], plate, shade=1)
    for y in (-3, 1, 5):
        h.crease(cap(-11, y, -5, y + .6, .5), plate)
    h.flat(cap(4, 5.6, 11, 5.2, 2, 1), h.look.belly, face)
    h.part(poly((-5, -5), (-8, -15), (-2, -12), (-1, -6)), h.look.fur, shade=1)
    h.nose(11.4, 3.2, "#5A3E46", 1, 2)
    h.mouth(10, 6.2, 4)
    h.eye(4.4, -1, "stern")
    h.hard_hat(h.look.hat)
    h.dot(0, 1, "#C8A048", 5, 1)


def skunk(h: Head):
    """Zorrillo: franja blanca, copete engominado y pajarita."""
    white = "#F2EEE6"
    h.neck(r=3)
    h.round_ear(4, -7, 2.4, 1.2)
    face = h.skull(5, 3.4, 1.9, 8, 7.6)
    h.flat([poly((-3, -9), (4, -9), (9, -1), (7, 0), (2, -5), (-3, -4))], white, face)
    h.flat(cap(5, 6, 10, 4.6, 2, 1.2), "#8A7E90", face)
    h.round_ear(-5, -6, 2.8, 1.3)
    h.part([cap(-4, -8, 3, -11, 2.6, 3), cap(3, -11, 8, -7, 2.8, 1.4)], white, shade=1)
    h.crease(cap(-3, -9, 5, -10.6, .5), white)
    h.nose(10.4, 2)
    h.mouth(10, 5.2, 5)
    h.eye(4.6, -1, "sly")


HEADS = {"candida": owl, "gaspar": tapir, "tita": axolotl, "mabel": armadillo, "varga": skunk}
