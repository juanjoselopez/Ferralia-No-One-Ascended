"""Cabezas del yermo, el Crisol y Puerto Salvia."""
from heads import INK, Head
from pixel import cap, ell, poly


def gazelle(h: Head):
    horn, dark = "#5A4A50", "#6E4430"
    h.neck()
    for x, tip in ((5, 3), (1, -4)):
        h.part([cap(x, -6, x + 1, -13, 1.6, 1.3), cap(x + 1, -13, tip, -20, 1.3, .7)], horn, shade=1, light=0)
        h.crease([cap(x - 1, -9, x + 2.4, -9.6, .4), cap(x - .6, -12, x + 2.4, -12.6, .4)], horn, light=.8)
    h.part(poly((6, -4), (13.6, -6), (8, -1)), h.look.fur, shade=1)
    face = h.skull(4.6, 4, 2.2, 7.4, 7.6, 4)
    h.flat(cap(7, 5, 10.4, 4.4, 2.6, 1.8), h.look.belly, face)
    h.flat(poly((3, 1.6), (6, 3), (7, 6), (4, 5)), dark, face)
    h.dot(8, -2, h.look.belly, 1, 4)
    linen = h.look.coat
    h.part([ell(-2.6, -.6, 8.4, 9), poly((-10, 0), (-10, 13), (2, 12), (1, 6))], linen, clip=~h.mask(ell(5.6, 1.6, 7.4, 7.6)))
    h.crease([cap(-6, -4, -7, 9, .5)], linen)
    h.flat([cap(2, -7.6, -1.2, -2, .7), cap(-1.2, -2, 0, 7, .7)], h.look.trim)
    h.part(poly((-3, -3), (-12, -3), (-4, 1)), h.look.fur, shade=1)
    h.flat(poly((-4.4, -2), (-9.6, -2.4), (-5, 0)), "#F0B8A0")
    h.nose(10, 2)
    h.eye(4.6, -1.4)


def camel(h: Head):
    h.neck(r=3)
    face = h.skull(6, 2.6, 3.2, 7.6, 7, 4)
    h.flat(cap(9, 3, 11.4, 3, 3.4, 3), h.look.belly, face)
    h.dot(12.4, 1, "#4A2A20", 1, 2)
    h.mouth(13, 5, 5, "#6A3E28")
    gold, wrap = "#F0CC60", h.look.hat
    h.part(poly((-7, -2), (-9, 5), (-13, 9), (-8, 9), (-5, 3)), wrap, shade=1)
    h.part([ell(-1, -6.4, 8.4, 6.2)], wrap, clip=~h.mask(poly((-3, -3), (14, -4.4), (14, 8), (-3, 8))))
    h.crease([cap(-7, -5, 5, -8.6, .5), cap(-6, -8, 4, -11, .5)], wrap)
    h.part(ell(4, -8, 1.8, 2), gold, shade=0)
    h.dot(3.6, -8.6, "#C83A4A", 1, 2)
    h.part(ell(-5, 0, 1.8, 2), h.look.fur, shade=1)
    h.dot(-6, 3, gold, 2, 2)
    h.dot(-6, 5, "#4AA8A0", 2, 2)
    h.eye(4.4, -1.8, "lash")


def bull(h: Head):
    horn, dark = "#E0D2B0", "#48343A"
    h.part([cap(6, -5, 12, -7, 2, 1.7), cap(12, -7, 14, -13, 1.7, .7)], horn, shade=1)
    face = h.skull(4, 4.4, 4.4, 9, 9, 6)
    h.flat(poly((5, -9), (8, -7), (9, 1), (6, 1)), "#E4D4C4", face)
    h.part(ell(8.6, 5, 4.8, 4), h.look.belly, shade=1)
    h.dot(10.4, 3.4, "#4A2A30", 2, 2)
    h.dot(6.4, 3.8, "#4A2A30", 2, 2)
    h.dot(8, 7, "#F0CC60", 3)
    h.dot(8, 6, "#F0CC60", 1, 2)
    h.dot(10, 6, "#F0CC60", 1, 2)
    h.part([cap(-4, -5, -11, -7, 2.4, 2), cap(-11, -7, -14, -14, 2, .8)], horn, shade=1)
    h.dot(-14, -15, dark, 2, 3)
    h.part(poly((-5, -2), (-14, 0), (-6, 3)), h.look.fur, shade=1)
    h.flat(poly((-6.6, -1), (-11, .2), (-7, 1.6)), "#C08A80")
    h.part(poly((-5, -4), (-4, -10), (3, -11), (7, -7), (5, -3.6), (3, -6), (1, -2.6), (-1, -5.6), (-3, -2.4)), dark, shade=1)
    h.eye(3.4, -.6)


def donkey(h: Head):
    drop = h.pose.ears * 3
    h.ear([(1, -6), (6, -21 + drop), (8, -4)], [(3, -8), (5.8, -16 + drop), (6.4, -5)])
    face = h.skull(5, 4.6, 3, 7.6, 8, 4.4)
    h.flat(cap(8, 5, 10.6, 5, 3.2, 2.6), h.look.belly, face)
    h.flat(ell(5, 0, 2.8, 2.4), h.look.belly, face)
    robe = h.look.coat
    h.part([ell(-2.4, -.8, 9, 9.4), poly((-10, 0), (-10, 12), (2, 11), (1, 6))], robe, clip=~h.mask(ell(6.6, 2, 7.8, 7.6)))
    h.crease([cap(-6, -5, -7.4, 8, .5)], robe)
    h.flat([cap(2, -8, -.8, -2, .6), cap(-.8, -2, .6, 7, .6)], "#C8BCDC")
    h.ear([(-8, -4), (-9, -21 + drop), (-1, -7)], [(-6.6, -7), (-7.4, -16 + drop), (-3, -8)])
    h.part(poly((0, -8), (5, -9.4), (8, -5), (5, -5.4), (4, -3)), "#6A5A66", shade=1)
    h.dot(11.6, 3.6, "#5A4650")
    h.mouth(12, 7, 4, "#6A545C")
    h.eye(4.4, -1.2, "shut")


def bear(h: Head):
    h.round_ear(7, -7, 3, 1.4)
    face = h.skull(4.4, 3.8, 3.8, 9.4, 9, 6)
    h.flat(ell(-6, 0, 5, 9), "#4A2C2C", face)
    h.part(cap(7, 4.4, 9.6, 4.2, 4, 3.6), h.look.belly, shade=1, line=.3)
    h.part(ell(11.4, 1.8, 2.6, 2.2), "#2E1E28", shade=0)
    h.dot(10.4, .4, "#B8A0A4", 2)
    h.mouth(11, 7, 7, "#33191F")
    h.dot(5, 5.4, "#E4D2AA", 1, 2)
    h.dot(0, 0, "#E0A094", 1, 5)
    h.round_ear(-7.4, -6.6, 3.4, 1.7)
    h.eye(4.2, -1.4, "stern")
    h.hard_hat(h.look.hat)
    h.part(poly((1, -11.6), (6, -11.6), (6, -8.6), (3.5, -6.6), (1, -8.6)), "#5A5A6A", shade=0)
    h.dot(3, -11, "#F0E8D8", 1, 3)


def caracal(h: Head):
    black = "#231A28"
    h.part(cap(6, -14, 9, -20, 1.4, .6), black, shade=0)
    h.ear([(1, -5), (6, -16), (8.4, -3)], [(3, -6), (5.8, -12), (6.6, -4)])
    face = h.skull(3, 3.4, 2, 8.2, 8)
    h.flat([cap(4, 5.4, 8.6, 4.4, 2.6, 1.7), ell(5, -3.6, 2.6, 1.2)], h.look.belly, face)
    h.part(cap(-6, -14, -10, -21, 1.6, .7), black, shade=0)
    h.ear([(-8, -3), (-6.4, -17), (1, -6)], [(-6, -5), (-5.6, -13), (-1, -6)])
    h.dot(-7, -16, black, 2, 2)
    h.dot(7, 1, black, 1, 2)
    h.nose(8.6, 1.8, "#7A3A40")
    h.mouth(9, 5, 4)
    h.eye(4.8, -1.4, "sly")
    gold = "#F0CC60"
    for x, y, w, tall in ((4, 2, 4, 1), (3, 1, 1, 1), (2, 2, 1, 2), (1, 4, 1, 4)):
        h.dot(x, y, gold, w, tall)


def raccoon(h: Head):
    mask = "#3A3036"
    h.round_ear(5.6, -8, 3.4, 1.7, mask, h.look.belly)
    face = h.skull(5, 3.6, 1.8, 8.8, 8)
    h.flat([ell(4, -4, 6, 2.6), cap(3, 6, 10, 4.4, 2.8, 1.6)], h.look.belly, face)
    h.flat([ell(4, .6, 5.6, 2.6), poly((0, 0), (-3, 6), (3, 4))], mask, face)
    h.part(poly((-6, 3), (-11, 8), (-5, 8), (-4, 11), (1, 7)), h.look.fur, shade=1, light=0, line=0)
    h.round_ear(-6, -7.4, 4.2, 2.4, mask, h.look.belly)
    h.nose(10.4, 1.4)
    h.mouth(10, 5, 5)
    h.eye(4.6, -.4)
    h.goggles("#3E8E78", y=-1.4)


def tally_mask(h: Head):
    black, bone = h.look.hat, h.look.mask
    h.part(ell(-1, 1, 8.6, 9), "#2A2432")
    face = h.part(poly((-4, -7), (4, -8), (8, -7), (9, -1), (8.6, 4), (6, 9), (4, 11), (0, 8), (-4, 3)), bone)
    h.flat([poly((-2, -3.4), (3, -2), (3.4, 0), (0, 0)), poly((8.8, -3.4), (5.4, -1.6), (5.4, 0), (8, 0))], "#120C14", face)
    h.dot(2, -1, "#D8862E")
    h.dot(6, -1, "#D8862E")
    for x in (-2, 0, 2):
        h.dot(x, 2, "#6E2A2C", 1, 3)
    h.flat(cap(-3, 4.6, 4, 2.4, .4), "#6E2A2C", face)
    h.dot(6, 2, "#6E2A2C", 1, 3)
    h.part(poly((-7, -6), (-6, -14), (5, -14.6), (7, -6)), black)
    h.flat(poly((-7, -8.4), (6.6, -8.4), (7, -6.4), (-7, -6.4)), "#8A2E34")
    h.part(cap(-13, -5.6, 14, -5.6, 1.4), black, shade=1)


def capybara(h: Head):
    dark = "#5E4034"
    h.round_ear(0, -7.6, 2.2, 0, dark)
    face = h.part([ell(-1, .6, 9.4, 8), poly((0, -7), (10, -4.6), (13, -1), (13, 6), (9, 8), (0, 8.4))], h.look.fur)
    h.flat(poly((8.6, -6), (14, -3), (14, 8), (9.6, 8)), dark, face)
    h.crease([cap(-6, 1, -2, 2, .5), cap(-5, 5, 0, 6, .5)], h.look.fur)
    h.round_ear(-5, -7, 2.8, 1.2, dark, "#A06A5A")
    h.dot(12, -1.6, INK, 1, 2)
    h.mouth(12, 5, 5, "#33201E")
    h.crease([cap(-3, 6, 0, 3, .5), cap(0, 7, 2, 4, .5)], h.look.fur)
    h.eye(4.6, -1.8, "low")


def lop_rabbit(h: Head):
    h.part(cap(6, -4, 10, 6, 2.2, 2.4), h.look.fur, shade=1, light=0)
    face = h.skull(1.6, 3.2, 2, 8.6, 8.2)
    h.flat([cap(4, 6, 6.6, 4, 3, 2), poly((5, -8), (8, -5), (8.6, 2), (6, 1))], h.look.belly, face)
    h.kerchief(h.look.hat, False)
    for x, y in ((-3, -8), (1, -9), (5, -8)):
        h.dot(x, y, "#C85A50")
    h.part([cap(-6, -5, -10, 4, 2.8, 3.4), cap(-10, 4, -9, 10, 3.4, 2.4)], h.look.fur, shade=1)
    h.flat(cap(-8.6, 0, -9.4, 8, 1.3, 1.5), "#EBB09C")
    h.nose(7.6, 2, "#C86A74", 1, 1)
    h.eye(4.8, -1.4)


def hedgehog(h: Head):
    from math import cos, pi, sin
    spine, tip = h.look.fur, "#D8BC90"
    for ring, r in enumerate((9, 5.6)):
        for i in range(9 - ring):
            a = pi * (.62 + i / (8 - ring) * 1.08)
            x, y, dx, dy = -1 + cos(a) * r, sin(a) * r, cos(a), sin(a)
            h.part(poly((x - dy * 2.4, y + dx * 2.4), (x + dx * 6, y + dy * 6), (x + dy * 2.4, y - dx * 2.4), (x - dx * 3, y - dy * 3)), spine, shade=1)
            h.dot(x + dx * 5, y + dy * 5, tip)
    face = h.part([ell(2, 2, 6.8, 6.4), cap(5, 3.6, 10, 3.6, 3.6, 1.6)], h.look.belly)
    h.part(poly((-5, 1), (-4, -5), (2, -7), (7, -5), (4, -4), (3, -1.6), (1, -4), (-1, -1), (-2, 3)), spine, shade=1)
    h.nose(10, 2)
    h.mouth(9, 6, 4)
    h.dot(7, 1, "#E4D0A8", 2, 2)
    h.eye(5, -.4)


def red_panda(h: Head):
    dark = "#4E2A2C"
    h.round_ear(6, -8, 3.6, 2, h.look.belly, dark)
    face = h.skull(3.4, 3.6, 1.9, 9, 8.2)
    h.flat([cap(4, 6, 9, 4.6, 2.8, 1.7), ell(-4, 5, 3.4, 2.6), ell(4, -4, 2.8, 1)], h.look.belly, face)
    h.flat(cap(1.4, 2, .6, 7, 1), dark, face)
    h.kerchief(h.look.hat)
    h.round_ear(-5.8, -8, 4.4, 2.6, h.look.belly, dark)
    h.nose(8.8, 1.8)
    h.mouth(9, 5, 4)
    h.eye(4.8, -1.2)


def sea_lion(h: Head):
    h.neck(r=6)
    face = h.skull(4.4, 2.6, 3, 8.6, 8, 5.2)
    h.flat(cap(6, 4, 10, 3.4, 3.6, 2.4), h.look.belly, face)
    h.dot(-4, 3, "#574C54", 2, 2)
    h.nose(10.6, .4, INK, 3, 2)
    h.mouth(11, 5, 6, "#33242E")
    h.kerchief(h.look.hat)
    h.part(poly((-8.4, -2), (-7, -8), (-1, -10.4), (5, -9), (8, -4.6), (0, -5)), h.look.hat, shade=1)
    for x, y in ((-4, -6), (0, -8), (4, -7)):
        h.dot(x, y, "#FFF0D8")
    h.eye(4.6, -1.6, "bead")


def ram(h: Head):
    wool, horn, hat = h.look.belly, "#B89868", h.look.hat
    for x, y, r in ((-7, 5, 4), (-4, 9, 4), (1, 11, 4)):
        h.part(ell(x, y, r), wool, shade=1)
    face = h.skull(5, 4.4, 2.6, 7.8, 8)
    h.flat(cap(8, 5, 10.6, 4.8, 2.4, 1.9), "#B09C8C", face)
    for x, y, r in ((3, 9.4, 2.8), (6.4, 9.6, 2.6), (5, 12, 2.4)):
        h.part(ell(x, y, r), wool, shade=1)
    h.part([cap(-3, -6, -9, -4, 2.4, 2.5), cap(-9, -4, -10, 3, 2.5, 2.2), cap(-10, 3, -4, 5, 2.2, 1.8), cap(-4, 5, -3, 0, 1.8, 1.2)], horn, shade=1)
    h.crease([cap(-9, -6, -7, -2, .5), cap(-12, 0, -8, 0, .5), cap(-8, 7, -7, 3, .5)], horn)
    h.part(poly((-7, -5), (-7.6, -11), (6, -12), (7.6, -6)), hat)
    h.part(cap(1, -5, 11, -4.4, 1.2), "#2A2C38", shade=1)
    h.dot(4, -9, "#E0B850", 2, 2)
    h.nose(11, 3, "#4A3638")
    h.dot(2, -3.4, wool, 5)
    h.eye(4.6, -.8, "low")


HEADS = {"sera": gazelle, "dunia": camel, "bruno": bull, "pilgrim": donkey, "brakk": bear, "ossia": caracal, "nadia": raccoon, "tallyman": tally_mask,
         "fermin": capybara, "amparo": lop_rabbit, "beto": hedgehog, "celia": red_panda, "ramona": sea_lion, "tobias": ram}
