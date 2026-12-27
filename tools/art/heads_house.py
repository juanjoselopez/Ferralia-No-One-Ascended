"""Cabezas de la casa Vantorre: quien sube las flores, quien sirve la sopa y quien tiene las llaves."""
from heads import INK, Head
from pixel import cap, ell, poly


def kiwi(h: Head):
    """Hipólito: un pico larguísimo y una gorra de conductor."""
    fur = h.look.fur
    h.part([ell(-1, 0, 8.6, 8.4)], fur, shade=3)
    h.flat([cap(-6, -1, -4, 4, .6), cap(-2, 2, 0, 6, .6), cap(2, -2, 4, 2, .6)], "#6A4A34")
    h.part(cap(6, 2, 20, 8, 2, .8), "#E8D0A8", shade=0)
    h.dot(18, 7, INK, 2, 1)
    h.part([poly((-9, -4), (-8, -11), (5, -12), (7, -5))], h.look.hat, shade=2)
    h.part([cap(-9, -4.4, 11, -4.8, 1.5)], INK, shade=0)
    h.dot(-1, -9, "#E0B04E", 3, 3)
    h.eye(4, 0, "kind")


def chameleon(h: Head):
    """Eusebio: una cresta, un ojo que mira para otro lado y el color de lo que tenga detrás."""
    skin, pale = h.look.fur, h.look.belly
    h.part([poly((-10, 4), (-9, -12), (-1, -10), (6, -5), (2, 6))], skin, shade=2)
    face = h.part([ell(1, 1, 8.4, 7.4), cap(5, 3, 13, 5, 4.4, 2.6)], skin, shade=3)
    h.flat([cap(4, 7, 13, 7, 1.2)], pale, face)
    h.flat([ell(-4, -4, 1.4), ell(-1, -7, 1.1), ell(-5, 2, 1.2)], pale, face)
    h.part(ell(6, -2, 4.4), pale, shade=2)
    h.part(ell(7, -2, 2), INK, shade=0)
    h.dot(7, -3, "#FFFFFF", 1, 1)
    h.mouth(14, 6, 6)


def goose(h: Head):
    """Perpetua: el moño más firme de la casa."""
    fur = h.look.fur
    h.part([ell(0, 0, 7.8, 7.6)], fur, shade=3)
    h.part([poly((5, -1), (17, 2), (16, 6), (5, 6))], "#E8943A", shade=1)
    h.dot(7, 4, "#A85A28", 8, 1)
    h.part([ell(-4, -8, 5, 4)], "#9AA0AC", shade=2)
    h.part([cap(-9, -5, 4, -7, 1.4)], "#5A6478", shade=0)
    h.eye(4, -1, "tired")
    h.part(ell(5, 0, 3), "#C8A048", shade=0)
    h.flat(ell(5, 0, 2), "#D8ECF0")
    h.dot(5, 0, INK, 2, 2)


HEADS = {"hipolito": kiwi, "eusebio": chameleon, "perpetua": goose}
