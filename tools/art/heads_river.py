"""Cabezas de la Represa y del Aserradero."""
from heads import INK, Head
from pixel import cap, ell, poly


def ferret(h: Head):
    mask = "#5A3A34"
    h.neck(r=3.6)
    h.flat(cap(1, 7, .6, 12, 1.6), h.look.belly)
    h.round_ear(4, -6.6, 2.4, 1.2)
    face = h.skull(5, 2.8, 1.8, 8.2, 7)
    h.flat(ell(4, -.4, 5.4, 3), mask, face)
    h.flat(cap(5, 4, 10.4, 3.4, 2.6, 1.5), h.look.belly, face)
    h.round_ear(-5, -5.6, 3, 1.5)
    h.dot(-9, -5, "#E8B840", 6)
    h.nose(10.4, 1, "#C86E70")
    h.mouth(10, 4.6, 5)
    h.eye(4.6, -1.4)
    h.goggles("#D8803E", y=0)


def bulldog(h: Head):
    helmet = h.look.hat
    face = h.skull(2.6, 4, 4.6, 9, 8.4, 5.6)
    h.part([ell(6, 5, 4.4, 4.2)], h.look.belly, shade=1)
    h.part(ell(9, 5, 3, 3.8), h.look.belly, shade=1)
    h.part(cap(3, 9, 9.4, 8.8, 1.8), h.look.fur, shade=1)
    h.dot(4, 7, "#FFFFFF", 1, 2)
    h.dot(10, 7, "#FFFFFF", 1, 2)
    h.part(ell(8, 1.6, 2.2, 1.8), INK, shade=0)
    h.dot(7, .6, "#8A747C", 2)
    h.part(poly((-7, -3), (-11, 0), (-8, 4), (-5, 1)), h.look.fur, shade=1)
    h.part(ell(0, -6.6, 9, 7), helmet, clip=~h.mask(poly((-14, -4), (14, -4), (14, 8), (-14, 8))))
    h.part(cap(-10.6, -4, 11.6, -4, 1.4), helmet, shade=1)
    h.part(ell(4.4, -8.4, 2, 2.4), "#C8D4DE", shade=0)
    h.dot(3.6, -8.6, "#38527A", 2)
    h.dot(-6, -2, "#2A2A38", 1, 8)
    h.eye(4, -1, "low")


def hare(h: Head):
    # Una oreja erguida y la otra doblada.
    h.part([cap(4, -6, 5, -13, 2, 2), cap(5, -13, 12, -9, 2, 1)], h.look.fur, shade=1, light=0)
    h.neck()
    face = h.skull(2.6, 3.6, 1.9, 8, 8)
    h.flat([cap(4, 5.6, 8, 4.4, 2.8, 1.8), ell(4, -1, 4, 3.4)], h.look.belly, face)
    drop = h.pose.ears * 3
    h.part([cap(-4, -6, -7, -20 + drop, 2.6, 1.4)], h.look.fur, shade=1)
    h.flat(cap(-4.4, -8, -6.6, -17 + drop, 1.2, .7), "#D0A4B0")
    h.part(poly((-2, -7), (4, -10), (8.6, -5), (6, -5.6), (4, -2.6), (2, -5.6), (0, -3.4)), h.look.belly, shade=1)
    h.nose(8, 2, "#9A6A7A", 1, 1)
    for x in (-3, -1, 1):
        h.dot(x, 3, "#FFFFFF", 1, 3)
    h.eye(4.8, -1.2)


def otter(h: Head):
    h.neck(r=4.4)
    h.flat(cap(1, 7, 1, 11, 2), h.look.belly)
    face = h.skull(3.6, 3.2, 3, 8.8, 7.8, 5)
    h.flat(cap(4, 5, 9.6, 3.6, 3.4, 2.2), h.look.belly, face)
    h.part(poly((-7, -7), (-10, -5), (-4, -4), (2, -5.6), (7, -4), (4, -9), (-2, -9.6)), "#5A3830", shade=1)
    h.round_ear(-6, -4.4, 2.4, 1.2, inner_color="#A8685A")
    h.dot(-8, -1, "#F0CC60", 2, 2)
    h.nose(9.4, .4, INK, 3, 3)
    h.mouth(10, 5, 5, "#4A2824")
    h.dot(8, 6, "#FFFFFF")
    h.eye(4.6, -1.4, "sly")


def sheepdog(h: Head):
    white = h.look.belly
    face = h.skull(4, 3.8, 3, 9, 8.6, 5.4)
    h.part(poly((-7, 2), (-11, 11), (-6, 10), (-4, 14), (0, 10), (3, 13), (5, 7)), h.look.fur, shade=1, light=0, line=0)
    h.flat(ell(7, 3, 5, 5), white, face)
    h.part(cap(-7, -3, -10, 4, 3, 2.6), "#6A6672", shade=1)
    h.eye(5, -.6, "bead")
    h.part(poly((-5, -4), (3, -7), (10, -3), (9, .6), (7, -1.4), (5.4, 1.4), (3.4, -1.6), (1, 2), (-.6, -1), (-3, 3)), white, shade=1)
    h.nose(10.4, 1.6, INK, 3, 2)
    h.part([cap(9, 4.6, 4, 9, 1.8, .7), cap(10, 4.6, 8, 10, 1.6, .6), cap(10.4, 4.4, 12, 9, 1.4, .6)], white, shade=1)
    h.hard_hat(h.look.hat, .6)
    h.part(poly((5, -10), (7, -15), (11, -15), (9, -11)), "#7AB04A", shade=1)


def hen(h: Head):
    comb = "#D83E3A"
    h.part([ell(-3.6, -8, 2.4, 2.8), ell(0, -9.6, 2.4, 3.2), ell(3.6, -8.4, 2.2, 2.8)], comb, shade=1)
    h.neck(r=5)
    h.crease([cap(-4, 8, -5, 12, .5), cap(0, 8, 0, 12, .5)], h.look.fur)
    face = h.part(ell(0, 0, 7.4, 7.4), h.look.fur)
    h.flat(ell(4.4, 0, 3.4, 3.4), comb, face)
    h.part(poly((6, -2.4), (13, 1), (6, 3)), "#EAB048", shade=1)
    h.crease(cap(7, 1.2, 11, 1.4, .4), "#EAB048")
    h.part([ell(6, 5.6, 1.6, 2.6)], comb, shade=1)
    h.eye(4, -.8, "bird")


def squirrel(h: Head):
    dark = "#7A3A28"
    h.ear([(2, -5), (6, -13), (8, -4)])
    h.part(poly((4.4, -11), (6.6, -18), (7.4, -11)), dark, shade=0)
    face = h.skull(2.6, 3.8, 2, 8.8, 8.2)
    h.flat([ell(3.4, 5, 5, 3.4), ell(5, -1, 3.4, 3)], h.look.belly, face)
    h.ear([(-7, -4), (-5, -13), (1, -6)], [(-5, -6), (-4.6, -10), (-1.6, -6)])
    h.part(poly((-6.6, -11), (-7, -18), (-4.6, -15), (-3, -18.6), (-2.6, -11)), dark, shade=0)
    h.nose(8, 2, "#8A4440")
    h.dot(6, 6, "#FFFFFF", 2, 3)
    h.eye(5, -.8)


def woodpecker(h: Head):
    red = h.look.hat
    h.neck(r=3.4)
    h.flat(cap(1, 7, 1, 12, 1.4), h.look.belly)
    for tip in ((-14, -2), (-13, -9), (-7, -15)):
        h.part(poly((-5, 1), tip, (1, -6)), red, shade=1)
    face = h.part(ell(0, 0, 7.4, 7.2), h.look.fur)
    h.flat([cap(-5, 4, 6, 2.4, 2, 1.8), ell(4, -3.6, 3, 1.2)], h.look.belly, face)
    h.part(poly((-4, -2), (-3, -7), (3, -8), (7, -4), (1, -4.6), (-2, 0)), red, shade=1)
    h.flat(cap(3, 5, 6, 3, 1), red, face)
    h.part(poly((6, -2.4), (17, 1), (6, 2.6)), "#B8A284", shade=1)
    h.crease(cap(7, .6, 14, 1, .4), "#B8A284")
    h.eye(4, -1.2, "bird")
    h.dot(-12, 3, "#E8A83A", 8)
    h.dot(-13, 3, INK)


def beaver(h: Head):
    hat = h.look.hat
    face = h.skull(3.4, 4, 4, 9.4, 9, 6)
    h.flat(ell(-6, 1, 5, 9), "#4E2C28", face)
    h.part([ell(5.6, 4.6, 3.8, 3.6)], h.look.belly, shade=1, line=.3)
    h.part(ell(9.6, 4.4, 3.2, 3.6), h.look.belly, shade=1, line=.3)
    h.flat(cap(5, 8.4, 10, 8, 1), "#4A1E26")
    h.dot(7, 7.4, "#F0B450", 2, 4)
    h.dot(9.4, 7.4, "#F0B450", 2, 4)
    h.dot(9, 7.4, "#7A4A24", 1, 4)
    h.part(ell(8.4, 1.4, 2.6, 2), INK, shade=0)
    h.dot(7.4, .2, "#8A747C", 2)
    h.dot(0, 1, "#E0A08C", 1, 4)
    h.eye(4, -1.4, "stern")
    h.part([ell(-.4, -7, 8.6, 6.6)], hat, clip=~h.mask(poly((-14, -5.6), (14, -5.6), (14, 8), (-14, 8))))
    h.part(cap(-8, -5, 8.4, -5.6, 2.2), hat, shade=1)
    h.crease([cap(x, -6.4, x, -3.8, .4) for x in (-7, -4, -1, 2, 5, 8)], hat)
    h.part(ell(-1, -14, 2.4, 2), "#EADCC4", shade=1)


def stag(h: Head):
    horn = "#D8C49C"
    h.neck(r=3.6)
    h.part([cap(5, -6, 8, -13, 1.4, 1), cap(8, -13, 6, -19, 1, .6), cap(7, -11, 13, -14, 1, .6)], "#B09A78", shade=0)
    h.part(poly((6, -4), (13, -6), (8, -1)), h.look.fur, shade=1)
    face = h.skull(4.8, 4.2, 2.2, 7.6, 7.8, 4.2)
    h.flat([cap(8, 5, 10.8, 4.6, 2.5, 1.8), ell(4, -1.4, 2.8, 2.4)], h.look.belly, face)
    h.part([cap(-1, -6, -5, -13, 1.9, 1.5), cap(-5, -13, -3, -21, 1.5, .8), cap(-4, -11, -11, -14, 1.4, .7), cap(-5, -14, -10, -19, 1.2, .7), cap(-4, -10, 1, -15, 1.2, .7)], horn, shade=1)
    h.dot(-3, -21, "#E0B850")
    h.dot(-11, -15, "#E0B850")
    h.part(poly((-4, -3), (-13, -2), (-5, 1)), h.look.fur, shade=1)
    h.flat(poly((-5.4, -2), (-10, -1.6), (-6, 0)), "#E0AC98")
    h.part(poly((-3, -4), (-1, -9.6), (5, -10), (8, -6), (4, -6.6), (1, -4.6)), "#6A4030", shade=1)
    h.nose(10.6, 2.4)
    h.mouth(11, 6, 4)
    h.eye(4.6, -1.2, "sly")


def badger(h: Head):
    """Talador de la compañía: un tejón, con la cara a rayas y casco."""
    dark = "#3A3038"
    face = h.skull(4.6, 3.6, 2.4, 8.8, 8.2)
    h.flat([poly((-2, -8), (7, -6), (12, 3), (9, 4), (2, 1), (-4, 2))], dark, face)
    h.flat([poly((4, -8), (8, -6), (13, 2), (11, 2.6), (6, -3))], h.look.belly, face)
    h.flat(cap(3, 6, 10, 4.8, 2.4, 1.5), h.look.belly, face)
    h.nose(10, 1.6, INK, 2, 2)
    h.mouth(10, 5.4, 4)
    h.eye(4.4, -.8, "stern")
    h.hard_hat(h.look.hat)


HEADS = {"mateo": ferret, "soldier": bulldog, "ines": hare, "gully": otter, "tilo": sheepdog, "rufina": hen, "yema": squirrel, "pico": woodpecker,
         "hackett": beaver, "cardo": stag, "feller": badger}
