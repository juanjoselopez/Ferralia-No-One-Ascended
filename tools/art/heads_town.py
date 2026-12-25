"""Cabezas de Cogsend, la alcantarilla y los Vantorre."""
from heads import Head
from pixel import cap, ell, poly


def tortoise(h: Head):
    h.neck(r=3)
    face = h.skull(5, 2.6, 3, ry=7, root=4.4)
    h.flat(cap(3, 5, 11, 4, 2.6, 1.8), h.look.belly, face)
    h.crease([cap(-5, 2, -2, 5, .5), cap(-6, 4, -4, 7, .5)], h.look.fur)
    h.mouth(11, 4, 7, "#4A3A2C")
    h.eye(4.6, -1, "low")
    for x in (5, 9):                                   # Lentes caídos
        h.dot(x, 3, "#F0D890", 3)
    h.dot(-3, 2, "#C8A860", 8)
    h.part(poly((-6, -5), (-5, -12), (4, -12.4), (6, -5)), h.look.hat)
    h.flat(poly((-6, -7.4), (6, -7.4), (6.4, -5), (-6.4, -5)), "#4E3A2C")
    h.part(cap(-11, -4.6, 11.4, -4.6, 1.4), h.look.hat, shade=1)
    h.dot(-3, -11, "#D8E0C0", 1, 4)


def fennec(h: Head):
    drop = h.pose.ears * 3
    h.ear([(2, -4), (13, -18 + drop), (11, -2)], [(5, -5), (11.6, -14 + drop), (9.4, -4)])
    face = h.skull(3, 3.6, 1.8, 8, 7.6, 4)
    h.flat(cap(3, 5.6, 8, 4.6, 3, 1.8), h.look.belly, face)
    h.ear([(-8, 1), (-15, -17 + drop), (1, -6)], [(-6.6, -2), (-12.6, -13 + drop), (-1.6, -6)])
    h.part(ell(0, -5, 7.4, 5), h.look.hat, clip=~h.mask(poly((-14, -4), (14, -4), (14, 8), (-14, 8))))
    h.part(cap(1, -4, 10, -3.6, 1.2), "#6A3428", shade=1)
    h.dot(-7, -5, "#E8C868", 8, 2)
    h.nose(8.6, 1.8)
    h.mouth(8, 5.4, 4, "#8A3A40")
    h.eye(5, -.6, "open")


def goat(h: Head):
    horn = "#B49C74"
    h.part(cap(1, -7, -4, -13, 1.9, 1), horn, shade=1, light=0)
    h.part(poly((6, -4), (13, -5), (7, -1)), h.look.fur, shade=1)
    face = h.skull(5.4, 4.4, 2.6, 7.8, 8)
    h.flat(cap(6, 5, 11, 4.6, 2.8, 2), h.look.belly, face)
    h.part(poly((2, 6), (10, 7), (8, 12), (6.6, 10), (4.6, 17), (3, 11), (1, 13)), h.look.belly, shade=1)
    h.crease([cap(4, 9, 4.4, 13, .5), cap(7, 8, 7, 10, .5)], h.look.belly)
    h.part([cap(-2, -6, -8, -11, 2.6, 2.2), cap(-8, -11, -15, -8, 2.2, .8)], horn, shade=1)
    h.crease([cap(-5, -11, -4, -7, .5), cap(-8, -13, -8, -9, .5), cap(-11, -12, -11.6, -8, .5)], horn)
    h.part(poly((-3, -3), (-12, -1), (-4, 1.6)), h.look.fur, shade=1)
    h.flat(poly((-4.6, -2), (-9.6, -.8), (-5, .4)), "#D8A08C")
    h.part(poly((-2, -8), (4, -9), (7, -5), (3, -5), (1, -2.6), (-1, -5)), h.look.belly, shade=1)
    h.nose(10.6, 2.4, "#8A5A58")
    h.mouth(11, 6, 4)
    h.eye(4.6, -1.4, "low")


def kit_fox(h: Head):
    h.ear([(2, -5), (7, -16), (9, -3)], [(4, -6), (6.8, -12), (7.6, -4)])
    face = h.skull(3.6, 3.8, 1.8, 9, 8.4)
    h.flat([cap(2, 6.6, 9, 4.8, 3, 1.8), ell(-6, 7, 3, 2)], h.look.belly, face)
    h.ear([(-8, -3), (-6, -16), (1, -6)], [(-6, -5), (-5.2, -12), (-1, -6)])
    h.flat(poly((-7, -12), (-6, -16), (-3.6, -12)), "#6A3426", h.mask(poly((-8, -3), (-6, -16), (1, -6))))
    h.part([poly((-1, -7), (-1, -12), (3, -9)), poly((1, -7), (4, -12), (6, -6))], "#E89448", shade=1)
    h.nose(8.8, 2)
    h.eye(5, -1, "open")


def chinchilla(h: Head):
    h.round_ear(6, -9, 4, 2.2)
    face = h.skull(2, 3, 2, 9, 8.6)
    h.part(poly((-7, 3), (-11, 10), (-5, 8.6), (-3, 12), (2, 8), (3, 4)), h.look.fur, shade=1, light=0, line=0)
    h.flat(cap(2, 6, 7, 4.4, 3.4, 1.8), h.look.belly, face)
    h.round_ear(-5.6, -9, 6, 3.6)
    h.nose(7.4, 1.6, "#B86878", 1, 2)
    h.eye(5, -1.4, "open")


def boar(h: Head):
    h.part(poly((-7, -4), (-9, 9), (-4, 12), (-1, 6)), "#4A3630", shade=1)
    face = h.skull(4.6, 3.8, 3.8, 8.8, 8.4, 5.4)
    h.part(ell(9.6, 3.6, 2.8, 4), h.look.belly, shade=1)
    h.dot(10, 2, "#4A2A2C", 1, 2)
    h.dot(8, 3, "#4A2A2C", 1, 2)
    h.part(poly((-3, 6), (4, 8), (3, 12), (1, 10.4), (-1, 14), (-2, 10)), "#4A3630", shade=1)
    h.part(poly((4, 8), (4.4, 3.4), (6.6, 8)), "#F6EED6", shade=0)
    h.part(poly((-8, -2), (-13, -7), (-4, -5)), h.look.fur, shade=1)
    h.flat(ell(3, -4.4, 3, .8), "#4A3630", face)
    h.eye(4.6, -1.2, "low")
    h.hard_hat(h.look.hat, 1)


def grey_wolf(h: Head):
    h.ear([(1, -5), (5, -17), (8, -3)], [(3, -6), (5, -12), (6.4, -4)], "#5A5A72")
    face = h.skull(6.6, 3, 1.9)
    h.flat([ell(-4, -4, 7, 5.4)], "#5A5A72", face)
    h.flat(cap(3, 5.6, 12, 3.8, 3, 1.5), h.look.belly, face)
    h.part(poly((-6, 3), (-11, 9), (-5, 8), (-5, 12), (1, 7)), h.look.fur, shade=1, light=0, line=0)
    h.ear([(-8, -2), (-6, -17), (1, -5)], [(-6, -4), (-5, -12), (-1, -5)], "#5A5A72")
    h.nose(12, .6)
    h.mouth(12, 4.6, 6, "#3A3040")
    h.dot(8, .6, "#E8C0B8", 1, 3)
    h.eye(4.4, -1.6, "sly")


def opossum(h: Head):
    dark = "#4A3E4C"
    h.part(ell(-2, -11, 4, 3.6), h.look.fur, shade=1)   # Rodete
    h.dot(-7, -12, "#D8B068", 11)
    h.dot(5, -13, "#D85A4A", 2, 2)
    h.round_ear(5.4, -7, 3.2, 1.6, dark)
    face = h.skull(7, 3.8, 1.6, 8.4, 8)
    h.flat([ell(4, 1.6, 5.4, 6), cap(4, 3, 13, 4, 5, 1.6)], h.look.belly, face)
    h.round_ear(-5.4, -6.6, 4.2, 2.4, dark)
    h.flat(ell(5, -.6, 3, 2.8), "#A89CA4", face)
    h.nose(12.2, 2, "#D87A84")
    h.mouth(12, 5.4, 6)
    h.eye(5, -1, "low")


def mole(h: Head):
    face = h.skull(6, 3.8, 1.9, 9, 8.8)
    h.flat(cap(6, 4.4, 12, 4, 2.6, 1.8), h.look.belly, face)
    h.nose(12, 2.6, "#E88C92")
    h.mouth(11, 6, 4, "#2A1A24")
    h.eye(4.4, 0, "bead")
    h.hard_hat(h.look.hat, 2)
    h.part(ell(6, -5.4, 3.2), "#8E8A90", shade=1)
    h.flat(ell(6.2, -5.4, 2), "#FFE9A0")
    h.dot(6, -7, "#FFFFFF")


def rat_king(h: Head):
    rat(h)
    gold = "#DCB040"
    h.part(poly((-6, -5.4), (-8, -14), (-3.6, -10), (-1, -16), (2, -10.4), (6.6, -14.6), (7, -6)), gold, shade=1)
    h.crease(cap(-5.6, -7, 6.6, -7.4, .5), gold)
    h.dot(0, -8, "#D84A4A", 2, 2)
    h.dot(-4, -8, "#4AB0A0")
    h.dot(5, -8, "#4AB0A0")


def rat(h: Head):
    h.round_ear(7, -8, 4, 2.4, inner_color="#D8929A")
    face = h.skull(7, 3.4, 1.8)
    h.flat(ell(-5, -2, 6, 6), "#5E4A48", face)
    h.flat(cap(3, 6, 12, 4.4, 2.6, 1.4), h.look.belly, face)
    h.part(poly((-6, 3), (-10, 8.6), (-5, 8), (-4, 12), (1, 7)), h.look.fur, shade=1, light=0, line=0)
    h.round_ear(-6, -7.6, 5, 3.2, inner_color="#D8929A")
    h.nose(12, 1.6, "#D8747E")
    h.mouth(12, 5, 6, "#3A1C24")
    h.dot(8, 5, "#F4C84A")
    h.eye(4.6, -1.8, "sly")


def thug(h: Head):
    """Cobrador de peaje: una rata con gorra de lona."""
    rat(h)
    h.part(ell(0, -5.4, 8, 5), h.look.hat, clip=~h.mask(poly((-14, -4.4), (14, -4.4), (14, 8), (-14, 8))))
    h.part(cap(1, -4.4, 11, -4, 1.1), h.look.hat, shade=1)


def old_lynx(h: Head):
    mane = "#E9E2D2"
    h.part([ell(-3.4, 1, 8.4, 9.6), poly((-10, 2), (-11, 12), (-6, 10), (-3, 13), (0, 8))], mane)
    h.ear([(2, -5), (6.6, -16), (8.6, -3)], [(4, -6), (6.4, -12), (7, -4)])
    face = h.skull(2.4, 3.4, 2.2, 8.2, 8.2)
    h.flat(cap(4, 5, 8, 4.4, 3, 1.8), h.look.belly, face)
    h.part(poly((3, 7), (9, 6), (6, 12), (3, 10)), mane, shade=1)
    h.part(poly((-9, 5), (-9, -4), (-4, -9.6), (4, -9.6), (8.4, -5), (3, -6.6), (-2, -4), (-4, 1), (-5, 8)), mane, shade=1)
    h.crease([cap(-6, -2, 1, -8, .5), cap(-7, 4, -5, -2, .5)], mane)
    h.ear([(-8, -4), (-6.6, -16), (0, -7)], [(-6, -6), (-5.6, -12), (-2, -7)])
    h.nose(8, 1.8, "#8A4A50")
    h.eye(5, -1.4, "low")


def jackal(h: Head):
    dark = "#3E2E30"
    h.ear([(0, -5), (4, -21), (7.4, -4)], [(2, -7), (4, -16), (5.6, -5)], dark)
    face = h.skull(8, 3, 1.7, 8, 7.8)
    h.flat(ell(-4, -4, 7.4, 6), dark, face)
    h.flat(cap(4, 5.4, 13, 4, 2.4, 1.3), h.look.belly, face)
    h.ear([(-8, -2), (-6.6, -21), (0, -5)], [(-6, -5), (-5.8, -15), (-2, -6)], dark)
    h.nose(13, .8)
    h.mouth(13, 4.6, 7, "#3A2028")
    h.dot(9, 5, "#F4ECD8")
    h.eye(4.4, -1.8, "stern")


HEADS = {"barnaby": tortoise, "pip": fennec, "olmo": goat, "lia": kit_fox, "neighbor": chinchilla, "worker": boar, "traveler": grey_wolf,
         "tula": opossum, "moss": mole, "rattigan": rat_king, "collector": thug, "aldric": old_lynx, "varro": jackal}
