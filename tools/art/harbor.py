"""Capítulo 3: objetos del Cauce, Puerto Salvia, el Pueblo hundido y la represa."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly

WOOD, DARKWOOD, STEEL, DARK, BRASS, CLOTH = "#8A5A3C", "#5A3A2C", "#6A7690", "#343A50", "#B8863B", "#C8B890"
ICE, ICE_LIGHT, TEAL, PALE = "#8FD4EA", "#E8FBFF", "#4E8C88", "#C4D8D4"


def art(w, h, *parts):
    """Objeto hecho de piezas: (formas, color, sombra)."""
    c = Canvas(w, h)
    for shapes, color, shade in parts:
        c.part(shapes, color, shade=shade, light=1 if shade else 0)
    return c.outline().image()


def boat(kind):
    """Barco acostado en el barro. La cubierta queda plana: es un refugio."""
    hull, trim = (("#7A4A3A", "#D8C8A0"), ("#4A6A72", "#C87A48"), ("#6A5A4A", "#8FB0A8"))[kind]
    w = (164, 132, 196)[kind]
    c = Canvas(w, 76)
    c.part([poly((4, 22), (w - 6, 18), (w - 26, 62), (w - 44, 75), (34, 75), (18, 58))], hull, shade=6)
    for k in range(3):
        c.crease([cap(12 + k * 5, 34 + k * 12, w - 14 - k * 7, 31 + k * 12, .8)], hull)
    c.part([poly((2, 22), (w - 3, 18), (w - 5, 24), (5, 28))], trim, shade=2)
    for k in range(w // 34):
        c.part([ell(30 + k * 32, 42, 5)], DARK, shade=1)
        c.flat([ell(31 + k * 32, 42, 3)], "#22384A")
    c.part([poly((36, 75), (44, 62), (60, 66), (66, 75))], "#8A6040", shade=1)
    c.part([poly((w - 70, 75), (w - 60, 60), (w - 44, 64), (w - 34, 75))], "#8A6040", shade=1)
    return c.outline().image()


def cabin():
    c = Canvas(72, 60)
    c.part([poly((6, 58), (8, 16), (62, 14), (66, 58))], "#B8A888", shade=4)
    c.part([poly((2, 16), (6, 8), (64, 6), (70, 14))], "#8A3A34", shade=2)
    for x in (16, 34, 50):
        c.part([poly((x, 36), (x, 24), (x + 10, 23), (x + 10, 36))], "#22303E", shade=1)
        c.flat([cap(x + 2, 34, x + 8, 26, .6)], "#5A7A8A")
    return c.outline().image()


def cross(kind):
    c = Canvas(28, 40)
    lean = (-2, 0, 2)[kind]
    c.part([cap(14, 39, 14 + lean, 5, 2.4)], WOOD, shade=1)
    c.part([cap(5 + lean, 14, 23 + lean, 13, 2.2)], WOOD, shade=1)
    if kind:
        c.part([ell(14 + lean, 14, 6, 2.6)], ("#C84A5A", "#E8B048")[kind - 1], shade=1)
    c.part([poly((4, 40), (9, 35), (20, 35), (25, 40))], "#8A6040", shade=1)
    return c.outline().image()


def lamp(lit):
    c = Canvas(30, 84)
    c.part([cap(15, 83, 15, 26, 2)], DARK, shade=1)
    c.part([poly((8, 84), (11, 76), (19, 76), (22, 84))], DARK, shade=1)
    c.part([poly((7, 12), (23, 12), (21, 27), (9, 27))], "#FFD27A" if lit else "#3E4A5A", shade=1)
    c.part([poly((4, 12), (15, 3), (26, 12))], DARK, shade=1)
    if lit:
        c.flat([ell(15, 20, 4, 5)], "#FFF6D0")
    return c.outline().image()


def house(kind, lit=False):
    """Casa de Puerto Salvia: angosta, alta y con balcón."""
    wall, roof = (("#8A6A5C", "#4A5A6A"), ("#6A7A84", "#7A4A44"), ("#9A8A6A", "#4A6A5E"))[kind]
    c = Canvas(98, 128)
    c.part([poly((8, 127), (8, 34), (90, 34), (90, 127))], wall, shade=5)
    c.part([poly((2, 36), (20, 8), (78, 8), (96, 36))], roof, shade=3)
    for k in range(5):
        c.crease([cap(18 + k * 16, 12, 12 + k * 18, 34, .6)], roof)
    glow = "#FFC86A" if lit else "#22283C"
    for x, y in ((18, 46), (62, 46), (62, 86)):
        c.part([poly((x, y + 22), (x, y), (x + 18, y), (x + 18, y + 22))], DARKWOOD, shade=1)
        c.flat([poly((x + 2, y + 20), (x + 2, y + 2), (x + 16, y + 2), (x + 16, y + 20))], glow)
        c.flat([cap(x + 9, y + 2, x + 9, y + 20, .7), cap(x + 2, y + 11, x + 16, y + 11, .7)], DARKWOOD)
    if not lit:   # Una vela en la ventana de abajo
        c.flat([ell(71, 104, 2, 3)], "#FFB84A")
        c.dot(70, 101, "#FFF0B0", 2, 2)
    c.part([poly((20, 127), (20, 92), (42, 92), (42, 127))], DARKWOOD, shade=2)
    c.dot(37, 110, BRASS, 2, 2)
    c.part([poly((56, 74), (86, 74), (86, 78), (56, 78))], DARK, shade=1)
    c.flat([cap(58 + k * 6, 70, 58 + k * 6, 76, .6) for k in range(5)] + [cap(56, 69, 86, 69, .8)], DARK)
    if kind == 1:
        for x in (60, 70, 80):
            c.part([ell(x, 68, 3.4)], ("#C84A5A", "#E8B048", "#5A9A5A")[(x // 10) % 3], shade=1)
    return c.outline().image()


def glasswall():
    """Vidrio de la represa: detrás no hay nada más que agua."""
    c = Canvas(96, 144)
    c.part([poly((0, 0), (96, 0), (96, 144), (0, 144))], "#2A6A8A", shade=0)
    for y in range(0, 144, 4):
        k = y / 144
        c.flat([poly((0, y), (96, y), (96, y + 4), (0, y + 4))], (int(62 - 28 * k), int(150 - 62 * k), int(178 - 50 * k)))
    c.flat([poly((10, 0), (30, 0), (70, 144), (44, 144)), poly((52, 0), (60, 0), (92, 110), (92, 144), (86, 144))], (112, 196, 210))
    c.part([poly((0, 0), (96, 0), (96, 5), (0, 5)), poly((0, 139), (96, 139), (96, 144), (0, 144)), poly((0, 0), (5, 0), (5, 144), (0, 144)), poly((91, 0), (96, 0), (96, 144), (91, 144))], STEEL, shade=1)
    c.rivets([(1, 12 + k * 30) for k in range(5)] + [(92, 12 + k * 30) for k in range(5)], STEEL)
    return c.image()


def wheel(r, color, spokes=4):
    size = r * 2 + 8
    c = Canvas(size, size)
    m = size / 2
    for k in range(spokes):
        a = k * pi / spokes
        c.part([cap(m - cos(a) * r * .84, m - sin(a) * r * .84, m + cos(a) * r * .84, m + sin(a) * r * .84, max(1.4, r * .09))], color, shade=1)
    for k in range(16):
        a, b = k * pi / 8, (k + 1.1) * pi / 8
        c.part([cap(m + cos(a) * r * .86, m + sin(a) * r * .86, m + cos(b) * r * .86, m + sin(b) * r * .86, max(1.8, r * .12))], color, shade=1, line=0)
    c.part([ell(m, m, r * .24)], BRASS, shade=1)
    return c.outline().image()


def pump(on):
    c = Canvas(112, 96)
    c.part([poly((6, 95), (10, 60), (102, 60), (106, 95))], "#4A5A5A", shade=4)
    c.part([ell(34, 42, 24)], "#5A7A6A" if on else "#5A5A5A", shade=4)
    c.part([ell(34, 42, 7)], BRASS, shade=1)
    for k in range(3):
        a = k * pi / 3 + (.4 if on else 0)
        c.flat([cap(34 - cos(a) * 19, 42 - sin(a) * 19, 34 + cos(a) * 19, 42 + sin(a) * 19, 1.4)], DARK)
    c.part([poly((62, 60), (64, 24), (94, 24), (96, 60))], "#7A4A3A", shade=3)
    c.part([cap(78, 24, 78, 6, 5)], STEEL, shade=2)
    c.part([ell(79, 42, 8)], "#E8E0C8", shade=1)
    c.flat([cap(79, 42, 84 if on else 75, 38, .8)], "#C43A3A")
    for x in (18, 52, 88):
        c.dot(x, 76, "#7FF0A0" if on else "#5A3A3A", 5, 5)
    return c.outline().image()


def lid():
    c = Canvas(48, 16)
    c.part([poly((0, 0), (48, 0), (48, 16), (0, 16))], "#7A7468", shade=2)
    c.flat([cap(8, 1, 16, 8, .8), cap(16, 8, 12, 15, .8), cap(16, 8, 27, 10, .8), cap(27, 10, 33, 2, .8), cap(27, 10, 36, 15, .8), cap(33, 7, 45, 9, .7)], "#2A2430")
    return c.image()


def hatchplate():
    c = Canvas(48, 16)
    c.part([poly((0, 0), (48, 0), (48, 16), (0, 16))], STEEL, shade=2)
    c.flat([poly((x, 0), (x + 5, 0), (x - 3, 16), (x - 8, 16)) for x in (10, 24, 38, 52)], "#E8B048")
    return c.image()


def crack():
    c = Canvas(16, 64)
    c.part([poly((0, 0), (16, 0), (16, 64), (0, 64))], "#7A7468", shade=2)
    c.flat([cap(8, 0, 4, 14, .8), cap(4, 14, 11, 26, .9), cap(11, 26, 5, 40, .9), cap(5, 40, 10, 52, .9), cap(10, 52, 7, 64, .8), cap(11, 26, 16, 22, .7), cap(5, 40, 0, 44, .7)], "#2A2430")
    return c.image()


def ice(w=48, h=11):
    c = Canvas(w, h)
    c.part([poly((1, 0), (w - 1, 0), (w - 3, h - 3), (w - 14, h), (w // 2, h - 3), (12, h), (3, h - 3))], ICE, shade=1)
    c.flat([poly((1, 0), (w - 1, 0), (w - 2, 3), (2, 3))], ICE_LIGHT)
    for x in range(8, w - 6, 13):
        c.flat([cap(x, 4, x + 4, h - 4, .5)], ICE_LIGHT)
    return c.image()


def block():
    c = Canvas(40, 40)
    c.part([poly((3, 5), (10, 1), (34, 2), (39, 8), (38, 35), (31, 39), (6, 38), (1, 31))], ICE, shade=3)
    c.flat([cap(8, 8, 14, 26, 1), cap(24, 6, 33, 22, .8), cap(12, 32, 26, 34, .8)], ICE_LIGHT)
    return c.image()


def bed(kind):
    """Mesa puesta y pupitre del Pueblo hundido."""
    if kind == "table":
        c = Canvas(76, 40)
        c.part([cap(12, 18, 10, 38, 2), cap(64, 18, 66, 38, 2)], DARKWOOD, shade=1)
        c.part([poly((2, 14), (74, 14), (72, 20), (4, 20))], WOOD, shade=1)
        for x in (12, 29, 46, 63):
            c.part([ell(x, 11.4, 6, 2.8)], PALE, shade=1)
            c.flat([ell(x, 10.6, 3.6, 1.2)], "#8AA870")
        return c.outline().image()
    return art(44, 36, ([cap(10, 20, 8, 34, 1.6), cap(34, 20, 36, 34, 1.6)], DARK, 1), ([poly((2, 14), (42, 12), (42, 19), (4, 21))], WOOD, 1), ([poly((14, 12), (28, 11), (29, 14), (15, 15))], "#E8E0C8", 1))


def marks():
    """Las seis mediciones de Elia, bajando año tras año."""
    c = Canvas(96, 144)
    for k, y in enumerate((14, 30, 52, 78, 106, 134)):
        c.flat([cap(6, y, 60, y, 1.4)], ("#E8E0C8", "#E8D8B0", "#E8C890", "#E8B070", "#E89058", "#E8604A")[k])
        for j in range(2):
            c.flat([cap(68 + j * 9, y - 4, 68 + j * 9, y + 4, .9), cap(68 + j * 9, y - 4, 73 + j * 9, y - 4, .7)], "#E8E0C8")
        c.dot(86, y - 3, "#E8E0C8", 2, 2)
    return c.image()


def icon(*parts):
    return art(16, 16, *parts)


def items() -> dict:
    hot, cold, page = "#F0702A", "#9FE8FF", "#E8E0C8"
    return {
        "item/rise/0": icon(([cap(4, 14, 9, 6, 1.4)], BRASS, 1), ([poly((8, 0), (14, 7), (10, 6), (9, 10), (7, 6), (3, 7))], hot, 0)),
        "item/frost/0": icon(([poly((2, 5), (8, 1), (14, 5), (14, 12), (8, 15), (2, 12))], DARK, 1), ([cap(8, 4, 8, 12, .8), cap(4.5, 6, 11.5, 10, .8), cap(11.5, 6, 4.5, 10, .8)], cold, 0)),
        "item/sound/0": icon(([ell(6, 8, 4.6)], "#4FC7B4", 1), ([cap(11, 4, 12.6, 8, .8), cap(12.6, 8, 11, 12, .8), cap(13.4, 2, 15.4, 8, .7), cap(15.4, 8, 13.4, 14, .7)], "#B8F0E0", 0)),
        "item/roll/0": icon(([ell(8, 9, 6)], "#D8703C", 1), ([cap(4, 8, 12, 11, 1.2)], TEAL, 0), ([cap(0, 5, 4, 3, .7), cap(0, 9, 2, 8, .7)], "#F0E8D8", 0)),
        "item/mines/0": icon(([cap(8, 1, 8, 15, .9), cap(1, 8, 15, 8, .9), cap(3, 3, 13, 13, .9), cap(13, 3, 3, 13, .9)], STEEL, 0), ([ell(8, 8, 4.8)], DARK, 1), ([ell(8, 8, 1.8)], cold, 0)),
        "item/mark/0": icon(([poly((2, 2), (13, 1), (14, 14), (3, 15))], page, 1), ([cap(4, 6, 11, 5.6, .6), cap(4, 9, 9, 8.8, .6)], "#3A6A8A", 0)),
        "item/part/0": icon(([ell(8, 8, 6.4)], STEEL, 1), ([ell(8, 8, 3)], "#241A2C", 0), ([cap(11, 11, 15, 15, 1.2)], BRASS, 0)),
        "item/name/0": icon(([poly((2, 9), (4, 4), (12, 4), (14, 9)), cap(1, 11, 15, 11, 1.2)], "#4A6A8A", 1), ([ell(8, 7, 1.5)], BRASS, 0)),
        "item/ledger/0": icon(([poly((2, 2), (14, 2), (14, 14), (2, 14))], "#7A7A88", 1), ([cap(5, 5, 5, 11, .6), cap(7, 5, 7, 11, .6), cap(9, 5, 9, 11, .6), cap(11, 5, 11, 11, .6), cap(3.4, 10, 12.6, 6, .6)], page, 0)),
        "item/photo/0": icon(([poly((2, 3), (14, 2), (14, 13), (2, 14))], page, 1), ([poly((4, 5), (12, 4.4), (12, 10), (4, 11))], "#6AA0A8", 0), ([ell(6.4, 8.6, 1.6)], "#8FA36A", 0), ([ell(9.8, 8.2, 1.6)], "#C87A48", 0)),
    }


def harbor_frames() -> dict:
    out = {f"prop/boat/{k}": boat(k) for k in range(3)} | {f"prop/cross/{k}": cross(k) for k in range(3)}
    out |= {f"prop/salvia/{k}": house(k) for k in range(3)} | {f"prop/salvialit/{k}": house(k, True) for k in range(3)}
    out |= {"prop/cabin": cabin(), "prop/lamp/off": lamp(False), "prop/lamp/on": lamp(True), "prop/glasswall": glasswall()}
    out |= {"prop/sluicewheel": wheel(14, "#C4443A"), "prop/bigwheel": wheel(46, "#5A6A7A", 6), "prop/guildpump/0": pump(False), "prop/guildpump/1": pump(True)}
    out |= {"prop/lid": lid(), "prop/crack": crack(), "prop/hatchplate": hatchplate(), "prop/ice": ice(), "fx/iceblock/0": block(), "prop/setTable": bed("table"), "prop/schooldesk": bed("desk"), "prop/marks": marks()}
    out["prop/post"] = art(30, 90, ([cap(15, 88, 15, 6, 4)], WOOD, 2), ([poly((2, 6), (28, 6), (28, 11), (2, 11))], DARKWOOD, 1), ([cap(10, 40, 20, 44, 1.4), cap(10, 45, 20, 49, 1.4)], CLOTH, 0))
    out["prop/netrack"] = art(96, 60, ([cap(6, 58, 10, 6, 2.4), cap(90, 58, 86, 6, 2.4)], WOOD, 1), ([cap(8, 8, 88, 8, 1.6)], WOOD, 1), ([cap(14 + k * 10, 8, 18 + k * 9, 46, .6) for k in range(8)] + [cap(12, 16 + k * 9, 86, 16 + k * 9, .6) for k in range(4)], CLOTH, 0))
    out["prop/sled"] = art(56, 22, ([cap(4, 18, 48, 18, 1.8), cap(48, 18, 54, 10, 1.8, 1.4)], WOOD, 1), ([poly((8, 10), (46, 10), (46, 14), (8, 14))], DARKWOOD, 1))
    out["prop/bucket"] = art(18, 20, ([cap(3, 7, 9, 1, .7), cap(9, 1, 15, 7, .7)], STEEL, 0), ([poly((2, 7), (16, 7), (14, 19), (4, 19))], WOOD, 2), ([ell(9, 7.4, 6.4, 1.8)], ICE, 0))
    out["prop/tap"] = art(40, 58, ([poly((10, 57), (12, 14), (28, 14), (30, 57))], "#5A6A7A", 3), ([cap(20, 14, 20, 6, 3)], STEEL, 1), ([cap(12, 5, 28, 5, 1.8)], "#C4443A", 1), ([cap(26, 28, 36, 28, 2.4), cap(36, 28, 36, 34, 2.2)], BRASS, 1))
    out["prop/leak/0"] = art(28, 34, ([poly((2, 4), (26, 4), (26, 33), (2, 33))], DARK, 2), ([cap(6 + k * 5, 8, 6 + k * 5, 30, .8) for k in range(4)], STEEL, 0), ([ell(14, 20, 5)], "#C4443A", 1))
    out["prop/leak/1"] = art(28, 34, ([poly((2, 4), (26, 4), (26, 33), (2, 33))], DARK, 2), ([cap(14, 18, 14, 33, 4)], ICE, 1), ([ell(14, 14, 5)], "#5AC48A", 1))
    out["prop/plug"] = art(48, 26, ([poly((2, 25), (8, 8), (40, 8), (46, 25))], STEEL, 2), ([ell(24, 9, 11, 5)], "#C4443A", 1), ([cap(14, 18, 34, 18, 1)], DARK, 0))
    out["prop/smallchair"] = art(20, 30, ([cap(4, 3, 4, 28, 1.4), cap(4, 17, 16, 17, 1.8), cap(16, 17, 16, 28, 1.4)], WOOD, 1), ([cap(4, 5, 4, 12, 2.2)], DARKWOOD, 1))
    out["prop/bigledger"] = art(76, 52, ([cap(14, 30, 12, 50, 2.4), cap(62, 30, 64, 50, 2.4)], DARKWOOD, 1), ([poly((4, 24), (72, 24), (72, 31), (4, 31))], WOOD, 1), ([poly((14, 22), (38, 18), (62, 22), (62, 25), (38, 22), (14, 25))], "#E8E0C8", 1), ([poly((38, 14), (62, 18), (62, 22), (38, 18))], "#F4EEDC", 0))
    out["prop/chalkboard"] = art(84, 54, ([poly((2, 2), (82, 2), (82, 48), (2, 48))], WOOD, 1), ([poly((6, 6), (78, 6), (78, 44), (6, 44))], "#2A4A42", 0), ([cap(14, 16, 50, 16, .8), cap(14, 24, 62, 24, .8), cap(14, 32, 40, 32, .8)], "#D8E4D8", 0))
    out["prop/makerlamp"] = art(26, 78, ([cap(13, 77, 13, 22, 1.8)], PALE, 1), ([ell(13, 13, 9)], "#6FB8B0", 2), ([ell(13, 14, 5)], "#CFF6EE", 0))
    out["prop/float"] = art(30, 36, ([poly((4, 6), (26, 6), (28, 18), (26, 32), (4, 32), (2, 18))], "#C87A3C", 3), ([cap(3, 11, 27, 11, 1.4), cap(3, 26, 27, 26, 1.4)], DARK, 1))
    # Chimenea de azotea: una superficie donde escribir cuando detrás solo hay cielo.
    bricks = [cap(7 + (k % 2) * 5 + j * 10, 15 + k * 6, 12 + (k % 2) * 5 + j * 10, 15 + k * 6, .7) for k in range(9) for j in range(3 - k % 2)]
    out["prop/stack"] = art(46, 72, ([poly((4, 8), (42, 8), (41, 71), (5, 71))], "#8A6470", 5), (bricks, "#6E4E5E", 0), ([poly((1, 4), (45, 4), (45, 11), (1, 11))], "#A8848C", 2), ([poly((12, 0), (18, 0), (18, 5), (12, 5)), poly((28, 0), (34, 0), (34, 5), (28, 5))], DARK, 1))
    out["prop/chalkmark"] = art(30, 26, ([cap(4 + k * 5, 3, 4 + k * 5, 22, .9) for k in range(4)] + [cap(1, 19, 24, 5, .9)], "#E8604A", 0))
    out["prop/wallhouse"] = art(64, 48, ([poly((2, 46), (2, 16), (62, 16), (62, 46))], PALE, 3), ([poly((0, 17), (32, 2), (64, 17))], "#7AA8A4", 2), ([poly((26, 46), (26, 28), (38, 28), (38, 46))], "#3E6A6A", 1), ([ell(14, 28, 5), ell(50, 28, 5)], "#3E6A6A", 1))
    for i in range(2):
        out[f"fx/mine/{i}"] = art(18, 18, ([cap(9, 1, 9, 17, 1), cap(1, 9, 17, 9, 1), cap(3, 3, 15, 15, 1), cap(15, 3, 3, 15, 1)], STEEL, 0), ([ell(9, 9, 5.6)], DARK, 1), ([ell(9, 9, 2.4)], ("#4FC7E8", "#FF5A3A")[i], 0))
    c = Canvas(26, 24)
    c.flat([cap(8 + 8 * cos(a), 12 + 10 * sin(a), 8 + 8 * cos(a + .3), 12 + 10 * sin(a + .3), 1.3) for a in (-1.1, -.8, -.5, -.2, .1, .4, .7)], "#B8F0E0")
    c.flat([cap(4 + 5 * cos(a), 12 + 6 * sin(a), 4 + 5 * cos(a + .4), 12 + 6 * sin(a + .4), 1) for a in (-1, -.6, -.2, .2, .6)], "#6FC8B8")
    out["fx/ping/0"] = c.image()
    for n in range(5):   # Marcas de la Tasadora: del uno al cinco.
        c = Canvas(34, 30)
        c.flat([cap(6 + k * 6, 5, 6 + k * 6, 25, 1.5) for k in range(min(n + 1, 4))], "#F4EEE0")
        if n == 4:
            c.flat([cap(2, 22, 29, 7, 1.6)], "#FF6A5A")
        out[f"fx/count/{n}"] = c.outline().image()
    return out | items()
