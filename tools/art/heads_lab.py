"""Cabezas de Química Verdín: una alpaca, un ornitorrinco, un perezoso, un sapo y una oveja con bata."""
from heads import INK, Head
from pixel import cap, ell, poly


def alpaca(h: Head):
    """Alpaca: copete de rulos, cuello largo y una cofia de enfermera."""
    wool = h.look.belly
    h.neck(r=3.6)
    h.part([ell(-2, 8, 6, 4.6)], wool, shade=2)
    h.ear([(3, -6), (5, -15), (8, -7)])
    face = h.skull(4.6, 4, 2.2, 6.6, 7.2, 4)
    h.flat(cap(5, 5, 9, 4.6, 2, 1.4), wool, face)
    h.ear([(-6, -5), (-7, -15), (-1, -8)], [(-5, -6), (-6, -12), (-2.6, -7)])
    h.part([ell(-4, -6, 5, 4), ell(1, -8, 5, 4), ell(4, -5, 3, 2.6)], wool, shade=2)
    h.part(poly((-7, -8), (-5, -14), (5, -14.6), (6, -9), (0, -10.4)), h.look.hat, shade=1)
    h.flat([cap(-1, -12.4, 2, -12.6, .7), cap(.5, -14, .5, -11, .7)], "#C8505A")
    h.nose(9, 2.8, "#4A3038", 2, 2)
    h.mouth(8.4, 6, 4)
    h.eye(3.6, -1.4, "lash")


def platypus(h: Head):
    """Ornitorrinco: pico ancho de cuero, sin orejas y ojos de quien sabe algo."""
    bill = "#5A5464"
    h.neck(r=3.4)
    face = h.part(ell(0, 0, 8.4, 7.8), h.look.fur)
    h.flat(ell(2, 5, 5, 3), h.look.belly, face)
    h.part([cap(6, 2.4, 14, 3.4, 3.4, 2.6)], bill, shade=1)
    h.crease([cap(6, 4.4, 15, 5, .5)], bill)
    h.dot(12, 1, "#2A2430", 1, 1)
    h.dot(14, 1, "#2A2430", 1, 1)
    h.flat(ell(-1, -5, 5, 2), h.look.belly, face)
    h.eye(3, -2)


def sloth(h: Head):
    """Perezoso: antifaz oscuro, sonrisa de nacimiento y párpados que pesan."""
    pale, mask = h.look.belly, "#5A4634"
    h.neck(r=4)
    h.part([ell(0, -1, 9.6, 9)], h.look.fur, shade=2)
    face = h.part(ell(2, 1, 7.6, 7), pale)
    h.flat([cap(-3, -1, 3, 1, 2.2, 1.6), cap(6, -.6, 9, 1, 1.8, 1.4)], mask, face)
    h.part([cap(-6, -8, 4, -9.6, 1.6)], h.look.fur, shade=1)
    h.nose(8, 2.4, "#3A2A2A", 3, 2)
    h.flat([cap(3, 6, 6, 7, .5), cap(6, 7, 9, 5.4, .5)], "#6A4438")
    h.eye(2.4, -1, "low")


def toad(h: Head):
    """Sapo: boca de oreja a oreja, ojos saltones y verrugas ordenadas."""
    skin, pale = h.look.fur, h.look.belly
    face = h.part([ell(0, 2, 10.4, 7), cap(-2, 3, 8, 4, 6, 4)], skin, shade=3)
    h.flat([cap(-6, 8, 9, 7, 2.6, 2)], pale, face)
    h.part(ell(-2, -6, 4.2, 4.2), skin, shade=1)
    h.part(ell(6, -6, 4, 4), skin, shade=1)
    for x in (-3, 5):
        h.dot(x, -8, "#F0C848", 4, 4)
        h.dot(x, -6, INK, 4, 1)
        h.dot(x + 1, -7, INK, 2, 2)
        h.dot(x, -8, "#FFFFFF")
    h.flat([cap(-6, 4.6, 5, 6, .6), cap(5, 6, 12, 3, .6)], "#3A4A2A")
    for x, y in ((-7, 0), (-5, 2), (2, 0), (9, 0)):
        h.dot(x, y, pale, 2, 1)
    h.dot(11, 1, "#3A4A2A")


def sheep(h: Head):
    """Oveja: lana corta y mirada de cinco sobre diez."""
    wool = h.look.belly
    h.neck(r=3.6)
    h.part([poly((-7, -2), (-13, -1), (-8, 3))], h.look.fur, shade=1)
    h.skull(4, 4, 2.4, 6.6, 7, 4)
    h.part([ell(-4, -5, 5, 4.4), ell(1, -8, 5, 4), ell(5, -6, 3.4, 3), ell(-7, -1, 3, 4)], wool, shade=2)
    h.nose(8.6, 3, "#4A3440", 2, 1)
    h.mouth(8, 6, 3)
    h.eye(3.6, -1.2, "low")


HEADS = {"remedios": alpaca, "nico": platypus, "sloth": sloth, "fango": toad, "volunteer": sheep}
