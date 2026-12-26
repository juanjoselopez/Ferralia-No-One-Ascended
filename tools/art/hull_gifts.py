"""Capítulo 9: en qué se convierten los cuatro cañones, y la bandera que eligen los niños de la Grada."""
from math import cos, pi, sin

from hull import BRASS, FOAM, HOT, INK, NAVY, RUST
from pixel import Canvas, cap, ell, poly
from quarry import box

GUN, WOOD, STRIPE, CREAM = "#5C6A80", "#A87048", "#E8B43A", "#F0E8D4"


def line(c, a, b, color, width):
    c.flat([cap(*a, *b, width / 2)], color)


def muzzle_ring(c, x0, y0, x1, y1):
    """El reborde de la boca del cañón: así se reconoce de dónde viene cada cosa."""
    c.part([box(x0, y0, x1, y1)], BRASS, shade=2)


def bell():
    """Un badajo de cuatrocientos kilos, colgado."""
    c = Canvas(34, 72)
    line(c, (17, 0), (17, 16), INK, 3)
    line(c, (17, 0), (17, 16), "#A8B0BC", 1.2)
    c.part([box(12, 14, 22, 50)], GUN, shade=3)
    muzzle_ring(c, 9, 46, 25, 51)
    c.part([ell(17, 59, 11, 10)], GUN, shade=4)
    return c.outline().image()


def pot():
    """La boca de un cañón, puesta para arriba y al fuego."""
    c = Canvas(66, 58)
    for k in range(4):
        x = 16 + k * 11
        c.flat([poly((x - 5, 56), (x, 44 + (k % 2) * 3), (x + 5, 56))], HOT)
        c.flat([poly((x - 2.4, 56), (x, 50), (x + 2.4, 56))], "#FFE08A")
    c.part([poly((9, 18), (57, 18), (53, 47), (13, 47))], GUN, shade=5)
    muzzle_ring(c, 5, 12, 61, 19)
    c.flat([ell(33, 13, 24, 3.4)], "#E8A85A")
    for x, y in ((24, 12.6), (38, 13.4), (46, 12.4)):
        c.flat([ell(x, y, 3, 1.4)], "#C8683A")
    line(c, (47, 12), (58, 2), INK, 4)
    line(c, (47, 12), (58, 2), WOOD, 2)
    return c.outline().image()


def rod():
    """Largo, derecho y apuntando para arriba por gusto."""
    c = Canvas(40, 150)
    c.part([poly((6, 150), (12, 134), (28, 134), (34, 150))], RUST, shade=3)
    c.part([box(15, 40, 25, 136)], GUN, shade=3)
    muzzle_ring(c, 12, 96, 28, 101)
    muzzle_ring(c, 13, 38, 27, 43)
    line(c, (20, 40), (20, 6), INK, 4)
    line(c, (20, 40), (20, 6), BRASS, 2)
    c.part([ell(20, 16, 4, 4)], BRASS, shade=2)
    return c.outline().image()


def stove():
    """Una estufa de sala, con su puertita."""
    c = Canvas(48, 92)
    c.part([box(20, 0, 28, 44)], GUN, shade=2)
    c.part([poly((6, 42), (42, 42), (45, 84), (3, 84))], GUN, shade=5)
    muzzle_ring(c, 3, 38, 45, 44)
    c.part([box(13, 54, 35, 74)], INK, shade=0)
    c.flat([box(15, 56, 33, 72)], HOT)
    c.flat([ell(24, 68, 7, 4)], "#FFE08A")
    for x in (19, 24, 29):
        line(c, (x, 56), (x, 72), INK, 1.4)
    for x in (9, 39):
        line(c, (x, 84), (x, 91), INK, 4)
    return c.outline().image()


def pump():
    """Una bomba de mano: tres tirones y sale."""
    c = Canvas(56, 70)
    c.part([box(20, 20, 34, 66)], GUN, shade=3)
    muzzle_ring(c, 16, 60, 38, 68)
    muzzle_ring(c, 17, 16, 37, 21)
    line(c, (27, 16), (27, 8), INK, 4)
    line(c, (27, 8), (50, 22), INK, 5)
    line(c, (27, 8), (50, 22), WOOD, 2.6)
    c.part([poly((20, 30), (6, 33), (4, 42), (10, 42), (12, 38), (20, 38))], BRASS, shade=2)
    c.flat([box(5, 42, 9, 60)], FOAM)
    c.flat([ell(7, 64, 7, 3)], FOAM)
    return c.outline().image()


def flue():
    """Un caño de chimenea, de los que no hacen ruido."""
    c = Canvas(54, 130)
    c.part([poly((4, 130), (8, 96), (46, 96), (50, 130))], "#B0584A", shade=4)
    c.part([box(16, 106, 38, 130)], INK, shade=0)
    c.flat([poly((19, 130), (27, 111), (35, 130))], HOT)
    c.flat([poly((23, 130), (27, 119), (31, 130))], "#FFE08A")
    muzzle_ring(c, 4, 92, 50, 98)
    c.part([box(21, 12, 33, 94)], GUN, shade=3)
    muzzle_ring(c, 18, 50, 36, 55)
    c.part([poly((15, 12), (27, 2), (39, 12))], GUN, shade=2)
    return c.outline().image()


def swing():
    """Dos columpios colgados de un cañón que ahora es una viga."""
    c = Canvas(112, 78)
    for x, lean in ((10, -7), (102, 7)):
        line(c, (x, 8), (x + lean, 77), INK, 6)
        line(c, (x, 8), (x + lean, 77), WOOD, 3.4)
        line(c, (x, 8), (x - lean, 77), INK, 6)
        line(c, (x, 8), (x - lean, 77), WOOD, 3.4)
    c.part([box(4, 3, 108, 13)], GUN, shade=3)
    muzzle_ring(c, 100, 1, 106, 15)
    for x in (36, 74):
        for side in (-8, 8):
            line(c, (x + side, 12), (x + side, 54), "#C8CEDA", 1.4)
        c.part([box(x - 11, 53, x + 11, 58)], STRIPE, shade=1)
    return c.outline().image()


def rail():
    """Una baranda. Nadie la agradece."""
    c = Canvas(160, 34)
    for x in (6, 43, 80, 117, 154):
        c.part([box(x - 3, 8, x + 3, 33)], RUST, shade=2)
    c.part([box(0, 4, 160, 11)], GUN, shade=2)
    for x in (24, 98):
        muzzle_ring(c, x, 2, x + 5, 13)
    line(c, (2, 22), (158, 22), INK, 3)
    line(c, (2, 22), (158, 22), "#A8B0BC", 1.4)
    return c.outline().image()


# -------------------------------------------------------------- la bandera

def cloth(c, color):
    """Paño con una onda, colgado de un mástil alto."""
    line(c, (8, 0), (8, 148), INK, 6)
    line(c, (8, 0), (8, 148), WOOD, 3.4)
    c.part([ell(8, 3, 4, 4)], BRASS, shade=1)
    top = [(11 + k * 7.6, 9 + sin(k * .8) * 3) for k in range(11)]
    low = [(x, y + 50) for x, y in reversed(top)]
    c.part([poly(*top, *low)], color, shade=5)


def kidflag(i):
    c = Canvas(98, 150)
    cloth(c, ("#3E8A9E", "#E8C060", "#F0E8D4")[i])
    if i == 0:
        # Un pez con las piernas cortas.
        c.flat([ell(46, 32, 17, 10), poly((61, 32), (74, 22), (74, 42))], "#F0A05A")
        c.flat([ell(37, 29, 3, 3)], CREAM)
        c.flat([ell(36.4, 29, 1.3, 1.3)], INK)
        for x in (42, 52):
            line(c, (x, 40), (x, 48), INK, 2.4)
            line(c, (x, 48), (x - 4, 48), INK, 2.4)
    elif i == 1:
        # Un barco que es una canilla.
        c.flat([poly((24, 40), (72, 40), (64, 52), (32, 52))], NAVY)
        c.flat([box(42, 22, 50, 40), box(50, 24, 66, 31), box(61, 31, 66, 36)], "#8A94A8")
        c.flat([box(38, 17, 54, 21)], "#C4523A")
        c.flat([ell(63.6, 40, 2.6, 3.6)], "#5AA8D8")
    else:
        # Una mano por persona, y no alcanzó la hoja.
        spots = ((24, 22, "#C4523A"), (40, 34, "#3E8A9E"), (56, 20, "#E8A03A"), (72, 34, "#6A8A4A"), (28, 46, "#8A5A9A"), (56, 47, "#C4523A"), (80, 18, "#3E8A9E"))
        for x, y, color in spots:
            c.flat([ell(x, y, 4.6, 4.2)], color)
            for k in range(5):
                a = pi * (1.12 + k * .19)
                line(c, (x + cos(a) * 3, y + sin(a) * 3), (x + cos(a) * 8, y + sin(a) * 8), color, 2)
    return c.outline().image()


def mask():
    """La máscara de hueso que alguien no se pone: los ojos huecos y tres rayas de cuenta."""
    c = Canvas(18, 16)
    c.part([poly((2, 3), (15, 2), (16, 9), (11, 14), (5, 14), (1, 9))], "#E8DCC4", shade=2)
    c.flat([ell(5.6, 7, 2.2, 2.4), ell(11.6, 7, 2.2, 2.4)], INK)
    for x in (7, 8.6, 10.2):
        line(c, (x, 11), (x, 13), RUST, 1)
    return c.outline().image()


def medal():
    """De una guerra que nunca pasó."""
    c = Canvas(20, 26)
    c.part([poly((4, 1), (16, 1), (13, 12), (7, 12))], "#C4523A", shade=1)
    c.flat([box(9, 1, 11, 12)], CREAM)
    c.part([ell(10, 18, 6.6, 6.6)], BRASS, shade=2)
    c.flat([ell(10, 18, 2.6, 2.6)], RUST)
    return c.outline().image()


def hull_gifts() -> dict:
    out = {f"prop/gift/{name}": draw() for name, draw in (("bell", bell), ("pot", pot), ("rod", rod), ("stove", stove), ("pump", pump), ("flue", flue), ("swing", swing), ("rail", rail))}
    out["prop/bonemask"] = mask()
    out["item/medal/0"] = medal()
    return out | {f"prop/kidflag/{i}": kidflag(i) for i in range(3)}


if __name__ == "__main__":
    from hull import show
    show(hull_gifts(), "/tmp/gifts.png", (900, 420), "#8A9AA8")
