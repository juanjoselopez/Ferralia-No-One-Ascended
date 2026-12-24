"""Piezas de la brújula: la aguja en todas sus direcciones, la marca del destino y su icono."""
from math import cos, pi, sin

from pixel import Canvas, cap, ell, poly, rgb

# Una dirección cada 15 grados: arriba, abajo y los lados quedan exactos.
TURNS = 24
EDGE = rgb("#1A1024")
SIZE = 24
# Punta, ala y muesca de la aguja, medidas desde su centro.
TIP, BACK, WING, NOTCH = 9.5, -6.5, 6.8, -2.8


def needle(turn: int):
    angle = turn * 2 * pi / TURNS

    def at(x, y):
        return SIZE / 2 + x * cos(angle) - y * sin(angle), SIZE / 2 + x * sin(angle) + y * cos(angle)

    c = Canvas(SIZE, SIZE)
    # Dos facetas: la que mira hacia arriba recibe la luz.
    bright, shade = ("#FFE08A", "#E0A030") if cos(angle) >= 0 else ("#E0A030", "#FFE08A")
    c.flat([poly(at(TIP, 0), at(BACK, -WING), at(NOTCH, 0))], bright)
    c.flat([poly(at(TIP, 0), at(BACK, WING), at(NOTCH, 0))], shade)
    return c.outline(EDGE).image()


def pin():
    c = Canvas(20, 16)
    c.flat([poly((3, 3), (17, 3), (10, 13))], "#E0A030")
    c.flat([poly((3, 3), (17, 3), (10, 7))], "#FFE08A")
    return c.outline(EDGE).image()


def icon():
    c = Canvas(16, 16)
    c.part([ell(8, 8, 6.2)], "#C48A3A", shade=1)
    c.flat([ell(8, 8, 4.4)], "#F4ECD8")
    c.flat([poly((8, 4), (10, 8), (6, 8))], "#C43A3A")
    c.flat([poly((8, 12), (10, 8), (6, 8))], "#4A4660")
    c.flat([cap(8, 1.4, 8, 1.8, .8)], "#C48A3A")
    return c.outline().image()


def interface_frames() -> dict:
    return {**{f"ui/needle/{turn}": needle(turn) for turn in range(TURNS)}, "ui/pin/0": pin(), "item/compass/0": icon()}
