"""Piezas de interfaz: la brújula de misiones y el marco de los retratos."""
from math import cos, pi, sin

import numpy as np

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


FRAME = 92
DUSK = ("#231A38", "#2C2146", "#382A54", "#463462", "#573F6C")


def portrait_frame():
    """Marco de los retratos: latón de esquinas redondas y un fondo de atardecer con la luz a la derecha."""
    c = Canvas(FRAME, FRAME)
    last = FRAME - 1
    ys, xs = np.mgrid[0:FRAME, 0:FRAME]
    glow = 1 - np.hypot(xs - FRAME * .72, ys - FRAME * .3) / (FRAME * .95)
    # Bandas con trama en el borde: un degradado hecho a mano, no un difuminado.
    steps = np.clip(glow * 5 + ((xs + ys) % 2) * .22, 0, 4).astype(int)
    c.px[...] = np.array([(*rgb(color), 255) for color in DUSK], np.uint8)[steps]
    for inset, color in enumerate(("#1A1228", "#E0953C", "#A85E2C", "#1A1228")):
        a, b = inset, last - inset
        for edge in (np.s_[a, a:b + 1], np.s_[b, a:b + 1], np.s_[a:b + 1, a], np.s_[a:b + 1, b]):
            c.px[edge] = (*rgb(color), 255)
    c.px[1, 2:last - 1] = (*rgb("#FFD08A"), 255)
    c.px[2:last - 1, last - 1] = (*rgb("#FFC070"), 255)
    for x in (0, last):
        for y in (0, last):
            sx, sy = (1 if x == 0 else -1), (1 if y == 0 else -1)
            c.px[y, x] = c.px[y + sy, x] = c.px[y, x + sx] = 0
            c.px[y + sy, x + sx] = (*rgb("#1A1228"), 255)
            c.px[y + 4 * sy, x + 4 * sx] = (*rgb("#1A1228"), 255)
    return c.image()


def interface_frames() -> dict:
    return {"ui/portrait": portrait_frame(), **{f"ui/needle/{turn}": needle(turn) for turn in range(TURNS)}, "ui/pin/0": pin(), "item/compass/0": icon()}
