"""Cabezas del Astillero: una jirafa que ve por encima de todo, un hipopótamo que no flota, una suricata que cuenta días y una máscara sin sombrero."""
from heads import INK, Head
from pixel import cap, ell, poly


def giraffe(h: Head):
    """Marga: el cuello entra dos veces en el de cualquiera. Alfileres en el moño y un hilo entre los dientes."""
    fur, spot, pale = h.look.fur, "#A8683A", h.look.belly
    h.neck(r=3.6)
    for x, y, r in ((-2, 9, 1.8), (1, 13, 1.6), (-3, 17, 1.8), (0, 21, 1.6)):
        h.flat(ell(x, y, r, r * 1.2), spot)
    for x in (-3, 3):   # Osiconos.
        h.part(cap(x, -6, x - .6, -13, 1.2, 1), fur, shade=0)
        h.part(ell(x - .6, -13.6, 1.9), "#5A3A2E", shade=0)
    h.ear([(-6, -4), (-15, -7), (-7, 0)], [(-7, -3.4), (-12, -5.6), (-7.4, -1.4)])
    face = h.part([ell(-1, -.4, 7, 6.6), cap(3, 1, 11, 4.4, 4.6, 3.6)], fur)
    h.flat(cap(9, 4, 13, 5.4, 3.4, 2.4), pale, face)
    for x, y, r in ((-4, -3, 2), (-1, 3, 1.8), (2, -4, 1.4)):
        h.flat(ell(x, y, r, r), spot, face)
    h.part(ell(-6, -7, 4, 3.4), "#6A3E4E", shade=1)
    h.dot(-9, -9, "#F0C858", 1, 3)
    h.dot(-5, -11, "#C8E0F0", 1, 3)
    h.dot(12, 3, INK, 1, 2)
    h.mouth(12, 7, 5)
    h.flat(cap(11, 7, 15, 11, .4), "#C8443A")
    h.eye(3, -1.8, "lash")


def hippo(h: Head):
    """Nilo: hocico del tamaño del resto de la cabeza, orejitas y antiparras que nunca se mojaron."""
    skin, pink = h.look.fur, h.look.belly
    for x in (-6, 2):
        h.round_ear(x, -8, 2.4, 1.2)
    face = h.part([ell(-1, -1.6, 8.4, 7), ell(6, 4, 8.4, 6.4)], skin, shade=3)
    h.flat(ell(7, 6.4, 7, 3.6), pink, face)
    h.part([ell(9, -1, 2, 1.6), ell(12.4, .4, 1.8, 1.5)], skin, shade=0)
    h.dot(9, -1, INK, 2, 1)
    h.dot(12, 0, INK, 1, 1)
    h.flat(cap(1, 7.4, 13, 6.6, .5), "#5A3444")
    h.dot(4, 8, "#FFF6E6", 2, 2)
    h.goggles("#8AD0E0", "#E8963A")
    h.eye(1.4, -3)


def meerkat(h: Head):
    """Yara: antifaz de suricata, moño de papel y la vista siempre en el horizonte."""
    fur, pale, dark = h.look.fur, h.look.belly, "#5A3E34"
    h.round_ear(-6, -4, 2.4, 1.2, dark, "#8A5A4A")
    h.round_ear(5, -6, 2.2, 1.1, dark, "#8A5A4A")
    face = h.skull(5, 3.2, 1.6, 7.4, 7, 3.6)
    h.flat([cap(2, 4, 8, 4, 2, 1.2), ell(-2, 4.6, 4, 2.6)], pale, face)
    h.flat([ell(4, -1, 3.6, 3), ell(-3, -.6, 2, 2)], dark, face)
    h.part([poly((-4, -7), (-13, -13), (-11, -5)), poly((-4, -7), (-3, -16), (3, -10))], h.look.hat, shade=1)
    h.part(ell(-4, -7.6, 2), "#F0D060", shade=0)
    h.nose(9, 2, "#2A1820")
    h.mouth(8, 5, 3)
    h.eye(3, -1.4)


def auditor(h: Head):
    """El Auditor: la misma máscara de hueso, sin sombrero y sin lugar para una raya más."""
    bone = h.look.mask
    h.part(ell(-2, 0, 9, 10), "#1C1826", shade=3)
    h.part(poly((-10, -2), (-6, -13), (3, -13), (8, -7), (-2, -6), (-7, 8)), "#1C1826", shade=2)
    face = h.part(poly((-3, -8), (4, -9), (9, -7), (10, 0), (9, 6), (6, 12), (3, 13), (-1, 8), (-4, 2)), bone, shade=2)
    h.flat([poly((-1, -3.6), (4, -2.6), (4, -1), (0, -1.6)), poly((9.4, -3.6), (6.4, -2.4), (6.4, -1), (9, -1.6))], "#0C0810", face)
    for y in (-7, 1, 4, 7):
        for x in range(-2, 9, 2):
            h.dot(x, y, "#6E2A2C", 1, 2)
    h.flat([cap(-2, 5, 9, 1.4, .4), cap(0, 9, 8, 6, .4)], "#6E2A2C", face)


HEADS = {"marga": giraffe, "nilo": hippo, "yara": meerkat, "auditor": auditor}
