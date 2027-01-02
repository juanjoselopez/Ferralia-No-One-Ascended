"""Capítulo 11: farolas que apartan el agua, la escuela, la calle, el refugio, las sirenas, la estación, el Reparto, el Silo y el Archivo."""
from math import cos, sin

from hull import show
from pixel import Canvas, cap, ell, poly
from quarry import box
from sunken import sunken_foes
from sunken_bosses import sunken_boss_frames
from sunken_town import sunken_town
from voltage import tint

WHITE, STEEL, DARK, TEAL, GLASS, GOLD = "#D8E4E4", "#7E929E", "#3A4656", "#3E8C92", "#BFF0F4", "#E8C070"
INK, RUST, WOOD, PAPER = "#1A2030", "#9A5C44", "#8A6248", "#EFE8D4"
LIT, HOT = "#FFF2C8", "#FFFFFF"


# --------------------------------------------- la luz que aparta el agua

def globe(on, k=0):
    """Farola de emergencia: un farol redondo dentro de dos aros. `k` cambia de tipo: fija, con reloj o suelta."""
    c = Canvas(34, 40)
    band = (TEAL, "#B8663C", GOLD)[k]
    if k == 2:
        # La boya: flotador y aletas.
        c.part([ell(17, 20, 15, 12)], band, shade=4)
        c.part([poly((3, 14), (0, 8), (8, 11)), poly((31, 14), (34, 8), (26, 11))], tint(band, -.2), shade=1)
    else:
        c.part([cap(17, 3, 17, 8, 2.6)], STEEL, shade=1)
        c.part([poly((9, 32), (25, 32), (28, 38), (6, 38))], STEEL, shade=2)
        c.part([ell(17, 20, 14.6)], band, shade=3)
    c.part([ell(17, 20, 10.6)], DARK, shade=0)
    c.part([ell(17, 20, 9)], LIT if on else "#5C7684", shade=1 if on else 3)
    if on:
        c.flat([ell(17, 20, 5.6)], HOT)
    else:
        c.flat([ell(14, 17, 2.4, 1.8)], "#A8C4CC")
    c.crease([cap(8, 20, 26, 20, .6), cap(17, 11, 17, 29, .6)], band)
    if k == 1:
        # Un reloj de arena chico abajo: esta se cansa.
        c.part([poly((13, 32), (21, 32), (17, 35), (21, 38), (13, 38), (17, 35))], GOLD, shade=0)
    return c.outline().image()


def cask(k):
    """Tambor hueco: sube en el agua y cae en la luz."""
    c = Canvas(34, 34)
    body = ("#6E8E96", "#A8704E")[k]
    c.part([box(3, 2, 31, 32)], body, shade=6)
    c.part([box(2, 5, 32, 9), box(2, 25, 32, 29)], STEEL, shade=1)
    c.flat([poly((17, 11), (23, 21), (11, 21))], GOLD)
    c.flat([cap(17, 14, 17, 18, .7), ell(17, 20, .8)], INK)
    return c.outline().image()


def lamppost(part):
    """Lo que sostiene a cada farola: un poste hasta el piso, o un cable hasta el techo."""
    if part == "foot":
        c = Canvas(26, 12)
        c.part([poly((9, 0), (17, 0), (19, 6), (25, 11), (1, 11), (7, 6))], STEEL, shade=2)
        return c.outline().image()
    c = Canvas(10, 32)
    if part == "post":
        c.part([box(2, -3, 8, 35)], STEEL, shade=1)
        c.part([box(1, 14, 9, 18)], DARK, shade=0)
    else:
        c.part([cap(5, -4, 5, 36, 1)], DARK, shade=0)
        c.flat([cap(5, 6, 5, 9, 1.8), cap(5, 22, 5, 25, 1.8)], STEEL)
    return c.outline().image()


# ------------------------------------------------------------ mecanismos

def iris():
    """Una hoja del mamparo: planchas curvas que se encastran."""
    c = Canvas(20, 64)
    c.part([box(2, -4, 18, 68)], TEAL, shade=3)
    for y in (0, 16, 32, 48):
        c.part([poly((2, y + 2), (18, y + 8), (18, y + 13), (2, y + 7))], tint(TEAL, .2), shade=0)
        c.flat([ell(10, y + 12, 1.4)], GLASS)
    return c.outline().image()


def irislip():
    c = Canvas(28, 10)
    c.part([poly((0, 0), (28, 0), (23, 9), (5, 9))], STEEL, shade=2)
    c.flat([cap(9, 4, 19, 4, .9)], LIT)
    return c.outline().image()


def seanet():
    """Red de acero con lo que el mar le fue enganchando."""
    c = Canvas(18, 18)
    for k in range(-16, 18, 8):
        c.part([cap(k, 0, k + 18, 18, 1)], STEEL, shade=0, line=0)
        c.part([cap(k + 18, 0, k, 18, 1)], STEEL, shade=0, line=0)
    c.part([box(0, 0, 18, 3)], RUST, shade=0)
    c.flat([ell(6, 10, 3, 2), ell(13, 6, 2, 1.6)], "#4E7A62")
    return c.outline().image()


def casklid():
    """Tapa de madera que solo rompe un barril: nada que ver con las escotillas por las que se baja (wayfinding.py)."""
    c = Canvas(16, 16)
    c.part([box(0, 0, 16, 16)], "#8A6A54", shade=2)
    c.flat([poly((0, 4), (4, 0), (9, 0), (0, 9)), poly((16, 7), (16, 12), (12, 16), (7, 16))], GOLD)
    c.crease([cap(0, 15, 16, 15, .6)], "#8A6A54")
    return c.image()


def pad(down):
    c = Canvas(52, 12)
    y = 4 if down else 0
    c.part([box(0, 7, 52, 12)], DARK, shade=1)
    c.part([box(5, y + 1, 47, 8 + y * .5)], GOLD if not down else TEAL, shade=1)
    c.flat([poly((26, y + 7), (22, y + 3), (30, y + 3))], INK)
    return c.outline().image()


def vault():
    """Mamparo de los Hacedores. El sello del medio se parece a una mano abierta."""
    c = Canvas(28, 66)
    c.part([box(2, 0, 26, 66)], WHITE, shade=5)
    for y in (7, 52):
        c.part([box(0, y, 28, y + 7)], TEAL, shade=1)
    c.part([ell(14, 33, 10)], GOLD, shade=3)
    c.part([ell(14, 33, 6.4)], INK, shade=0)
    c.flat([ell(14, 35, 2.6, 2.4), cap(11.4, 33, 10.6, 30, .8), cap(13.4, 32, 13, 28.6, .8), cap(15.4, 32, 15.8, 28.8, .8), cap(17, 33.6, 18.4, 31, .8)], GLASS)
    return c.outline().image()


def speaker(mode):
    """Torre de altavoces, de las que daban órdenes en cada esquina."""
    c = Canvas(48, 82)
    col = ("#7A5A9A", "#C85A54", "#5E5A6A")[mode]
    c.part([poly((20, 34), (28, 34), (32, 78), (16, 78))], STEEL, shade=3)
    c.crease([cap(20, 44 + k * 12, 29, 38 + k * 12, .7) for k in range(4)], STEEL)
    c.part([box(12, 76, 36, 82)], DARK, shade=0)
    droop = 4 if mode == 2 else 0
    for d in (-1, 1):
        c.part([poly((24 + d * 4, 20), (24 + d * 19, 10 + droop), (24 + d * 20, 32 + droop), (24 + d * 4, 28))], col, shade=2)
        c.part([ell(24 + d * 20, 21 + droop, 3, 11)], tint(col, .2), shade=0)
        c.flat([ell(24 + d * 20.6, 21 + droop, 1.6, 7.6)], HOT if mode == 1 else INK)
    c.part([box(18, 12, 30, 36)], col, shade=2)
    c.part([ell(24, 8, 4.6, 4.4)], (GOLD, "#FF7A5A", "#4A4A58")[mode], shade=0)
    return c.outline().image()


def antenna(on):
    c = Canvas(40, 66)
    c.part([poly((10, 64), (18, 26), (22, 26), (30, 64), (26, 64), (20, 38), (14, 64))], STEEL, shade=1)
    c.part([cap(13, 52, 27, 52, 1), cap(15, 43, 25, 43, 1)], STEEL, shade=0)
    c.part([poly((6, 8), (20, 26), (36, 16), (28, 4))], WHITE, shade=3)
    c.part([ell(21, 12, 14, 7)], TEAL, shade=2)
    c.part([cap(21, 12, 27, 3, 1.1), ell(28, 2.6, 3)], GOLD if not on else LIT, shade=0)
    c.part([box(12, 56, 28, 65)], DARK, shade=1)
    c.flat([ell(17, 60, 1.6)], "#7AF0B0" if on else "#8A4A48")
    c.flat([cap(21, 60, 25, 60, .8)], GLASS if on else "#4E5E6A")
    return c.outline().image()


# -------------------------------------------------- poderes y objetos

def suit_icon():
    c = Canvas(30, 30)
    c.part([poly((8, 17), (22, 17), (25, 29), (5, 29))], "#E0803C", shade=2)
    c.part([ell(15, 11, 9.6, 9.4)], WHITE, shade=3)
    c.part([ell(16, 11, 6)], GOLD, shade=0)
    c.part([ell(16, 11, 4.4)], "#1E3448", shade=0)
    c.flat([cap(13.6, 9, 15, 8, .8)], HOT)
    return c.outline().image()


def fins_icon():
    c = Canvas(30, 30)
    for x in (3, 15):
        c.part([poly((x + 3, 2), (x + 9, 2), (x + 13, 25), (x + 7, 28), (x - 1, 25))], TEAL, shade=2)
        c.crease([cap(x + 5, 10, x + 3, 25, .6), cap(x + 7, 10, x + 9, 25, .6)], TEAL)
        c.part([box(x + 2, 1, x + 10, 9)], GOLD, shade=1)
    return c.outline().image()


def spiral_icon():
    c = Canvas(30, 30)
    pts = [(15 + cos(t) * (3 + t * .62), 26 - t * 1.5 + sin(t) * 2.4) for t in [k * .5 for k in range(31)]]
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        c.part([cap(x1, y1, x2, y2, 1.7)], "#8AD8F0", shade=0, line=0)
    c.part([poly((15, 0), (22, 8), (8, 8))], GOLD, shade=0)
    return c.outline().image()


def cannon_icon():
    c = Canvas(30, 30)
    c.part([poly((2, 10), (18, 8), (18, 22), (2, 20))], WHITE, shade=3)
    c.part([box(17, 5, 23, 25)], TEAL, shade=2)
    c.part([ell(23, 15, 4, 9)], GOLD, shade=1)
    c.flat([ell(24, 15, 2.6, 6)], HOT)
    c.part([ell(8, 15, 3)], INK, shade=0)
    c.flat([ell(8, 15, 1.7)], LIT)
    return c.outline().image()


def drylight_icon():
    c = Canvas(30, 30)
    c.part([ell(15, 17, 12.6)], "#2E6A94", shade=3)
    c.flat([poly((5, 6), (26, 17), (17, 28), (9, 26))], LIT)
    c.part([ell(6, 7, 5)], WHITE, shade=1)
    c.flat([ell(7, 8, 2.2)], INK)
    return c.outline().image()


def nametag():
    """Chapa de una clase: un nombre y un agujero para el cordón."""
    c = Canvas(22, 18)
    c.part([cap(3, 0, 8, 6, .8), cap(19, 0, 14, 6, .8)], "#C0504A", shade=0)
    c.part([box(1, 5, 21, 17)], GOLD, shade=2)
    c.flat([cap(5, 10, 16, 10, .8), cap(5, 13.4, 12, 13.4, .7)], INK)
    return c.outline().image()


def rescue_note():
    c = Canvas(22, 24)
    c.part([poly((2, 2), (18, 1), (20, 21), (3, 23))], PAPER, shade=1)
    c.flat([box(4, 4, 17, 8)], "#E0803C")
    c.flat([cap(5, 12, 16, 11.4, .6), cap(5, 15, 15, 14.6, .6), cap(6, 18, 11, 18, .6)], "#6A6470")
    return c.outline().image()


def crystal():
    c = Canvas(22, 28)
    c.part([poly((11, 0), (20, 9), (16, 27), (6, 27), (2, 9))], "#F0D890", shade=3)
    c.flat([poly((11, 3), (15, 9), (11, 22), (8, 9))], HOT)
    return c.outline().image()


def wardrobe_suit():
    """El traje que queda: naranja, con el casco puesto encima de la percha."""
    c = Canvas(34, 62)
    c.part([poly((6, 20), (28, 20), (30, 42), (24, 44), (25, 60), (18, 60), (17, 47), (16, 60), (9, 60), (10, 44), (4, 42))], "#E0803C", shade=4)
    c.part([box(6, 29, 28, 33)], WHITE, shade=0)
    c.part([ell(17, 11, 10, 10)], WHITE, shade=3)
    c.part([ell(18, 12, 6)], GOLD, shade=0)
    c.part([ell(18, 12, 4.4)], "#1E3448", shade=0)
    return c.outline().image()


def visor():
    """Lo que Rook lleva en la cabeza bajo el agua: un casco de vidrio que cabe en una mochila."""
    c = Canvas(34, 32)
    c.part([ell(17, 15, 14.6, 14)], GLASS, shade=0)
    glass = c.px[..., 3] > 0
    c.px[glass] = (190, 236, 246, 58)
    c.flat([cap(8, 9, 12, 5.6, 1.1)], HOT)
    c.flat([cap(6, 14, 6.6, 12, .8)], HOT)
    c.part([box(7, 26, 27, 30)], GOLD, shade=0)
    from pixel import ring
    edge = ring(glass)
    c.px[edge & (c.px[..., 3] == 0)] = (216, 248, 255, 190)
    return c.image()


def sunken_frames() -> dict:
    out = {f"prop/globe/{i}": globe(i) for i in range(2)} | {f"prop/timer/{i}": globe(i, 1) for i in range(2)} | {f"prop/buoy/{i}": globe(i, 2) for i in range(2)}
    out |= {f"prop/cask/{k}": cask(k) for k in range(2)}
    out |= {f"prop/lamppost/{part}": lamppost(part) for part in ("post", "cable", "foot")}
    out |= {"prop/iris": iris(), "prop/irislip": irislip(), "prop/seanet": seanet(), "prop/casklid": casklid(), "prop/vault": vault(), "prop/hungsuit": wardrobe_suit(), "fx/visor/0": visor()}
    out |= {f"prop/pad/{i}": pad(i == 1) for i in range(2)} | {f"prop/speaker/{i}": speaker(i) for i in range(3)} | {f"prop/antenna/{i}": antenna(i == 1) for i in range(2)}
    icons = {"suit": suit_icon, "fins": fins_icon, "spiral": spiral_icon, "cannon": cannon_icon, "drylight": drylight_icon, "classtag": nametag, "rescue": rescue_note, "crystal": crystal}
    out |= {f"item/{name}/0": icon() for name, icon in icons.items()}
    return out | sunken_town() | sunken_foes() | sunken_boss_frames()


if __name__ == "__main__":
    done = sunken_town().keys() | sunken_foes().keys() | sunken_boss_frames().keys()
    show({name: image for name, image in sunken_frames().items() if name not in done}, "/tmp/sunken.png")
