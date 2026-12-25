"""Cabezas de la Cantera Veta Hueca: un tejón, una rinoceronte, una zorra voladora, un lémur y un wombat."""
from heads import INK, Head
from pixel import cap, ell, poly


def badger(h: Head):
    """Tejón viejo: dos franjas negras, ojos casi ciegos, cejas de cepillo y gorra de lana."""
    white, black = h.look.belly, "#2E2832"
    h.neck(r=3.8)
    h.round_ear(4, -7, 2, 1)
    face = h.skull(6.4, 4, 2.2, 8.8, 8.2, 4.8, color=white)
    h.flat([cap(-5, -6, 4, -2.4, 2.2, 2.4), cap(4, -2.4, 10, 2, 2.4, 1.2)], black, face)
    h.flat([cap(-8, 1, -4, 8, 3, 2.6)], h.look.fur, face)
    h.round_ear(-4.6, -5.6, 2.8, 1.3, color=black, inner_color=white)
    h.part([cap(-7, -6.4, 5, -8.6, 2.4, 2.2)], h.look.hat, shade=1)
    h.part([ell(-1, -9, 7, 3.8)], h.look.hat, shade=1)
    h.crease([cap(-4, -11, -4.6, -7, .5), cap(0, -12, 0, -8, .5), cap(4, -11, 4.4, -8, .5)], h.look.hat)
    h.nose(11.6, 3, "#3A2A30", 2, 2)
    h.mouth(10.6, 6.2, 5)
    h.dot(4, -2, "#C8D4DC", 4, 2)
    h.dot(5, -2, "#8E9CAC", 2, 2)
    h.dot(3, -4, "#E8E4DC", 6, 1)


def rhino(h: Head):
    """Rinoceronte: dos cuernos, piel en pliegues y orejeras de obra que nunca se saca."""
    skin, horn = h.look.fur, "#D8CCB4"
    h.neck(r=5)
    h.part(poly((3, -7), (5, -14), (8, -8)), skin, shade=1)
    face = h.skull(7.6, 4.8, 4.2, 9.2, 8.6, 6)
    h.flat(cap(6, 8, 13, 7, 2, 1.8), h.look.belly, face)
    h.part(poly((9.4, -1), (13, -10), (15.4, 2)), horn, shade=1)
    h.part(poly((5.6, -4), (7.4, -9), (9.6, -2.4)), horn, shade=1)
    h.crease([cap(-3, 4, 1, 8, .5), cap(-6, 1, -5, 7, .5), cap(10, 3, 12, 5, .5)], skin)
    h.part(poly((-6, -5), (-8, -14), (-2, -8)), skin, shade=1)
    # Orejeras.
    h.part(cap(-4, -9, 2, -10, 1.4), h.look.hat, shade=0)
    h.part(ell(-4.4, -1, 4.2, 5), h.look.hat, shade=2)
    h.flat(ell(-4.4, -1, 2, 2.8), "#4A3A34")
    h.dot(14, 4, INK)
    h.mouth(13, 8, 6)
    h.eye(5, -1.6, "stern")


def flyingfox(h: Head):
    """Zorra voladora: cara de zorro chico, orejas de cuero, ojos grandes y una melena naranja."""
    ruff, leather = "#C8743A", "#4A3844"
    h.part([ell(-2, 6, 9.6, 6)], ruff, shade=2)
    h.part(poly((2, -5), (5, -16), (8, -5)), leather, shade=1)
    face = h.skull(5.6, 4, 1.9, 7.8, 7.6, 4)
    h.flat(cap(4, 5.6, 9.6, 5, 2, 1.2), h.look.belly, face)
    h.flat(ell(-6, 3, 4, 5), ruff, face)
    h.part(poly((-7, -4), (-6, -16), (-.6, -6)), leather, shade=1)
    h.flat(poly((-5, -5), (-5, -12), (-2, -6)), "#8A6470")
    h.nose(10.6, 2.6, "#2E2028", 1, 2)
    h.mouth(9.6, 6, 4)
    h.eye(4.2, -1.4)


def lemur(h: Head):
    """Lémur: cara blanca, antifaz y hocico negros, ojos anaranjados abiertos de par en par."""
    white, black = h.look.belly, "#2A2630"
    h.round_ear(6, -7, 3, 1.4, color=white, inner_color="#B8B0B4")
    face = h.part(ell(0, 0, 9, 8.6), h.look.fur)
    h.flat([ell(2.6, 1, 7, 7.4)], white, face)
    h.part(cap(5, 3.6, 8.4, 4, 2.8, 2), black, shade=1)
    h.flat([ell(.6, -1, 3.4, 3.8), ell(7, -1.4, 2.6, 3.4)], black, face)
    h.round_ear(-6, -6.4, 3.4, 1.6, color=white, inner_color="#B8B0B4")
    for x in (-1, 6):
        h.dot(x, -3, "#F0A030", 3, 4)
        h.dot(x + 1, -2, INK, 2, 2)
        h.dot(x, -3, "#FFFFFF")
    h.dot(10, 3, "#8A7E88")
    h.dot(6, 7, "#8A5A60", 3, 1)


def wombat(h: Head):
    """Wombat: cabeza ancha, nariz enorme y un casco forrado en tela para no hacer ruido."""
    h.neck(r=4.6)
    h.round_ear(6, -6, 2.4, 1.1)
    face = h.skull(2.8, 3.4, 4.2, 9.6, 8.4, 6)
    h.flat([cap(2, 7, 9, 6, 2.6, 2)], h.look.belly, face)
    h.round_ear(-6, -6, 2.8, 1.3)
    h.part(ell(9.4, 1.6, 2.8, 2.4), "#3A2A2E", shade=1)
    h.dot(8, 0, "#8A7478", 2, 1)
    h.mouth(9, 6.4, 5)
    h.eye(4, -1.6, "low")
    h.hard_hat(h.look.hat)
    h.flat([cap(-6, -9, 7, -9.6, .8)], "#7A6E94")


HEADS = {"grit": badger, "basalto": rhino, "vera": flyingfox, "timo": lemur, "rocco": wombat}
