"""Personajes: un esqueleto común con rasgos por especie y vestuario."""
from dataclasses import dataclass, field, replace
from math import cos, pi, sin

import numpy as np
from PIL import Image

from heads import Head
from pixel import Canvas, cap, ell, mix, poly, ramp, rgb
from wardrobe import HEADS, NEW, draw_tail as draw_new_tail, dress

W, H = 72, 64
CX, FLOOR = 34, 61


@dataclass
class Look:
    fur: str
    belly: str
    coat: str
    pants: str = "#4A4A3C"
    boots: str = "#5A3A2C"
    slippers: bool = False   # pantuflas abiertas, del color de boots: se ven el tobillo y el talón
    eye: str = "#2A1A20"
    ears: str = "pointy"        # pointy, long, round, horns, none
    ear_inner: str = "#E8A48C"
    muzzle: float = 5
    tail: str = "none"          # fluffy, cat, none
    hair: str = ""
    hood: bool = False
    goggles: bool = False
    scarf: str = ""
    gauntlet: bool = False
    satchel: bool = False
    shell: bool = False
    hat: str = ""
    mask: str = ""
    trim: str = ""
    coat_len: float = 9
    hammer: bool = False
    axe: bool = False
    cane: bool = False
    spear: bool = False                        # la Lanza de fuego, encendida
    maul: bool = False                         # el Martillo sísmico
    chain: bool = False                        # la cadena de las muñecas
    bulk: float = 0
    # Solo en el acabado nuevo: cabeza de su especie, prendas y proporciones propias.
    species: str = ""
    wear: tuple = ()
    sleeve: str = ""
    lid: str = ""
    tail_color: str = ""
    neck: float = 0                            # pixeles de cuello a la vista
    bronya: bool = False
    grow: float = 1.0                          # tamaño del cuerpo dentro del mismo cuadro


@dataclass
class Pose:
    bob: float = 0
    lean: float = 0
    legs: tuple = ((0.1, 0.0), (-0.1, 0.0))   # (cadera, rodilla): delantera y trasera
    arm: float = 0.25                          # ángulo del brazo delantero; 0 = colgando
    elbow: float = 0.3
    back_arm: float = -0.25
    tail: float = 0
    flare: float = 0
    tool: float | None = None                  # ángulo de la llave de chatarra
    glow: bool = False
    crouch: float = 0
    blink: bool = False
    ears: float = 0
    jet: int = 0                               # largo de la llama de la mochila; 0 = guardada


def leg_points(hx, hy, hip, knee, thigh=6.0, shin=6.5):
    kx, ky = hx + sin(hip) * thigh, hy + cos(hip) * thigh
    low = hip - knee
    return kx, ky, kx + sin(low) * shin, ky + cos(low) * shin


def draw_leg(c, look, hx, hy, angles, back):
    kx, ky, fx, fy = leg_points(hx, hy, *angles)
    fy = min(fy, FLOOR - 2)
    c.part([cap(hx, hy, kx, ky, 3.2, 2.6), cap(kx, ky, fx, fy - 1, 2.6, 2.1)], look.pants, light=0)
    if look.slippers:
        c.part([cap(fx - .2, fy, fx + 1, fy + .4, 1.7, 1.5)], look.pants, light=0 if back else 1)
        c.part([cap(fx + 1.8, fy + .5, fx + 3, fy + .7, 1.6, 1.3)], look.boots, light=0 if back else 1)
        return
    c.part([cap(kx + (fx - kx) * .55, ky + (fy - ky) * .55, fx, fy, 2.2), cap(fx, fy, fx + 3, fy + .4, 2.0, 1.6)],
           look.boots, light=0 if back else 1)
    if c.fine and not back:
        # Vuelta de la bota y suela.
        mx, my = kx + (fx - kx) * .55, ky + (fy - ky) * .55
        c.crease([cap(mx - 1.6, my, mx + 1.8, my + .3, .7)], look.boots, light=True)


def draw_tail(c, look, x, y, swing):
    if look.tail == "fluffy":
        mid = (x - 9, y + 1 + swing * 2)
        tip = (x - 16, y - 9 + swing * 5)
        c.part([cap(x, y, *mid, 2.5, 4.6), cap(*mid, *tip, 4.8, 1.2)], look.fur)
        c.part([cap(mid[0] - 4, mid[1] - 3, *tip, 4.0, 1.0)], look.belly, line=0)
        if c.fine:
            # Mechones: la punta deja de ser un borde liso.
            bx, by = mid[0] - 4, mid[1] - 3
            for k in (-1, 0, 1):
                c.flat([poly((bx + 3.4 + k * 2.2, by - 3 + k * 2.6), (bx + 5.6 + k * 1.4, by + 1 + k * 1.6), (bx + 1.4 + k * 1.6, by + 1 + k * 2.4))], ramp(look.belly)[2])
            c.crease([cap(x - 2, y + 1.4, mid[0] + 1, mid[1] + 1.8, .5)], look.fur)
    elif look.tail == "cat":
        mid = (x - 8, y + 3 + swing * 2)
        tip = (x - 14, y - 6 + swing * 5)
        c.part([cap(x, y, *mid, 1.6, 1.7), cap(*mid, *tip, 1.7, 1.5)], look.tail_color or look.fur, light=0)
    else:
        draw_new_tail(c, look, x, y, swing)


def draw_ear(c, look, x, y, side, droop):
    if look.ears in ("pointy", "long"):
        tall = 15 if look.ears == "long" else 9.5
        wide = 4 if look.ears == "long" else 3.4
        lean = -2.2 * side - droop * 3
        color = look.fur
        c.part([poly((x - wide, y + 3), (x + lean, y - tall), (x + wide, y + 3))], color, shade=1)
        c.flat([poly((x - wide * .35, y + 2), (x + lean * .9, y - tall * .68), (x + wide * .55, y + 2))], look.ear_inner)
        if c.fine:
            c.flat([cap(x + wide * .42, y + 2, x + lean * .3, y - tall * .3, .5)], ramp(look.ear_inner)[1])
            c.flat([cap(x - wide * .3, y + 2, x - wide * .1 + lean * .2, y - tall * .16, .6)], ramp(look.belly)[2])
    elif look.ears == "round":
        c.part([ell(x, y - 3, 3.4)], look.fur)
        c.flat([ell(x + .3, y - 2.6, 1.6)], look.ear_inner)
    elif look.ears == "horns":
        c.part([cap(x, y, x - 5, y - 6, 2.2, 1.6), cap(x - 5, y - 6, x - 8, y - 3, 1.6, .8)], "#C9B892")
    elif look.ears == "antlers":
        c.part([cap(x - 1, y + 1, x - 7, y - 1, 2.2, 1)], look.fur, shade=1)
        c.part([cap(x, y, x - 3, y - 8, 1.7, 1.4), cap(x - 3, y - 8, x + 1, y - 17, 1.4, .8), cap(x - 2, y - 6, x + 5, y - 10, 1.2, .7), cap(x - 3, y - 9, x - 9, y - 14, 1.2, .7), cap(x - 1, y - 12, x + 6, y - 16, 1, .6)], "#D8C8A0", shade=1)


def fur_details(c, look, x, y):
    """Mechones de la mejilla, mancha clara y rubor. Quien lleva capucha o caparazón no los necesita."""
    if look.shell:
        c.crease([cap(x - 4, y + 4, x - 1, y + 5.4, .5), cap(x - 6, y - 1, x - 5, y + 1, .5)], look.fur)
        return
    if not look.hood and not look.hair:
        c.part([poly((x - 5, y + 3), (x - 8.6, y + 8.4), (x - 3.4, y + 7.4), (x - 3.6, y + 11), (x + 2, y + 7.4), (x + 1, y + 3))], look.fur, shade=1, light=0, line=0)
        c.crease([cap(x - 2.6, y + 5.2, x - 2.4, y + 8, .5)], look.fur)
    c.flat([ell(x + 5.4, y - 5, 2, .8)], ramp(look.fur)[3])
    if look.muzzle < 3:
        c.flat([ell(x + 1.6, y + 3.4, 1.5, .8)], mix(ramp(look.fur)[2], rgb("#F08A78"), .45))


def fine_eye(c, look, ex, ey, blink):
    """Ojo de cuatro por cinco: pestaña, iris en dos tonos, pupila y brillo. Mira siempre al frente."""
    x, y = int(ex * c.k) - 1, int(ey * c.k) - 1
    dark, iris = "#22141E", ramp(look.eye)

    def dot(dx, dy, color, w=1, h=1):
        value = rgb(color) if isinstance(color, str) else color
        c.px[y + dy:y + dy + h, x + dx:x + dx + w] = (*value, 255)

    if blink:
        dot(0, 2, dark, 4)
        dot(0, 1, ramp(look.fur)[1], 4)
        return
    dot(0, 0, "#FFF6E6", 4, 4)
    dot(1, 0, iris[0], 3)
    dot(1, 1, iris[2], 3, 2)
    dot(1, 3, iris[3], 3)
    dot(2, 1, dark, 1, 2)
    dot(1, 1, "#FFFFFF")
    dot(0, 3, "#D8C8C0")
    dot(0, -1, dark, 4)
    if look.hair:   # Pestaña de Miri
        dot(-1, -1, dark)
        dot(-1, 0, dark)


def bronya_head(c, look, x, y, pose):
    silver, light, dark = "#B9BBD1", "#E6E5F3", "#606078"
    for side in (-1, 1):
        bx, by = x - 6 + side * 2, y - 5 + side * 2
        c.part([ell(bx, by, 3.4, 3)], "#343857")
        for i in range(4):
            xx = bx - 3 - i * 1.5 + (i % 2) * 1.4 - pose.flare * i * .12
            yy = by + 3 + i * 3.1
            c.part([ell(xx, yy, 3.3 - i * .55, 2.8 - i * .38)], silver, shade=1)
            c.flat([cap(xx - 1.6, yy - 1, xx + 1, yy - 1.5, .55)], light)
    c.part([ell(x, y, 8.2, 8.6)], "#F1C9B3")
    c.part([poly((x-9,y+3),(x-9,y-4),(x-5,y-9),(x+3,y-10),(x+8,y-6),(x+9,y-3),(x+4,y-5),(x+1,y-1),(x-1,y-5),(x-4,y+3),(x-5,y-2))], silver)
    c.flat([cap(x-6,y-5,x,y-8,.8), cap(x-4,y-4,x-6,y,.6)], light)
    if pose.blink:
        c.dot(x+3,y, dark, 4, 1)
    else:
        c.dot(x+3,y-1,"#333049",4,2)
        c.dot(x+4,y,"#778FAF",2,2)
        c.dot(x+4,y-1,"#FFFFFF",1,1)
    c.dot(x+5,y+5,"#8B5E65",2,1)


def draw_head(c, look, x, y, pose):
    if look.bronya:
        return bronya_head(c, look, x, y, pose)
    """Cabeza en tres cuartos mirando a la derecha; (x, y) es su centro."""
    draw_ear(c, look, x + 4.5, y - 7, 1, pose.ears)
    if look.hair:
        c.part([ell(x - 3, y, 9, 9.5), cap(x - 8, y + 4, x - 10 - pose.flare, y + 11, 3.6, 2.2),
                cap(x - 4, y + 5, x - 5 - pose.flare * .6, y + 13, 3.4, 2)], look.hair)
    head = [ell(x, y, 8.6, 8.4), cap(x + 4, y + 2.6, x + 5 + look.muzzle, y + 3.4, 4.6, 2.3)]
    c.part(head, look.fur)
    c.part([cap(x + 5, y + 4.6, x + 5 + look.muzzle, y + 4.4, 2.8, 1.7)], look.belly, light=0, line=0, shade=1)
    if c.fine:
        fur_details(c, look, x, y)
    if look.hood:
        c.part([ell(x - 2.2, y - 1, 9.4, 9.6), poly((x - 10, y), (x - 9, y + 11), (x + 1, y + 9), (x + 1, y - 9))],
               look.coat, clip=~c.mask([ell(x + 6.6, y + 2, 8, 7)]))
    if look.hair:
        c.part([poly((x - 9, y - 3), (x - 5, y - 10), (x + 4, y - 9.4), (x + 8.5, y - 4), (x + 3, y - 5.4), (x - 2, y - 2),
                     (x - 4, y + 5), (x - 9, y + 6))], look.hair, shade=1)
        if c.fine:
            for a in ((x - 7, y - 3, x - 1, y - 8), (x - 7.4, y + 2, x - 4.4, y - 3), (x + 1, y - 7.6, x + 5, y - 5.6)):
                c.crease([cap(*a, .55)], look.hair, light=True)
            c.crease([cap(x - 8, y + 8, x - 8.6 - pose.flare, y + 12, .6), cap(x - 5.6, y + 1, x - 6, y + 5, .5)], look.hair)
    draw_ear(c, look, x - 3.2, y - 7, 1, pose.ears)
    if look.hat == "crown":
        c.part([poly((x - 7, y - 6), (x - 8, y - 14), (x - 4, y - 10), (x, y - 15), (x + 4, y - 10), (x + 8, y - 14), (x + 7, y - 6))], "#D8B048", shade=1)
    elif look.hat:
        c.part([poly((x - 8, y - 6), (x - 6, y - 13), (x + 6, y - 13), (x + 7.5, y - 6))], look.hat)
        if c.fine:
            c.flat([poly((x - 7.6, y - 8.6), (x + 7, y - 8.6), (x + 7.4, y - 6), (x - 8, y - 6))], ramp(look.hat)[0])
            c.crease([cap(x - 3, y - 12, x + 2, y - 12, .6)], look.hat)
        c.part([cap(x - 11, y - 5.6, x + 12, y - 5.6, 1.3)], look.hat, shade=1)
    if look.mask:
        c.part([poly((x - 1, y - 5), (x + 8, y - 4), (x + 7 + look.muzzle, y + 3), (x + 4, y + 8), (x - 1, y + 5))], look.mask)
    if look.scarf:
        c.part([poly((x + 1, y + 1.6), (x + 9, y + .6), (x + 7 + look.muzzle, y + 2.4), (x + 6 + look.muzzle, y + 6),
                     (x + 5, y + 10), (x - 5, y + 9.5), (x - 4, y + 5))], look.scarf)
        c.part([cap(x - 7, y + 9, x + 5, y + 10, 2.7)], look.scarf)
        c.part([cap(x - 7, y + 9.5, x - 13 - pose.flare, y + 11 - pose.flare * .8, 1.9, 1.2)], look.scarf, shade=1)
        if c.fine:
            # Pliegues del tejido y flecos.
            c.crease([cap(x + 1, y + 6, x + 4 + look.muzzle, y + 4.6, .5), cap(x - 4, y + 9.8, x + 3, y + 10.6, .5)], look.scarf)
            tx, ty = x - 13 - pose.flare, y + 11 - pose.flare * .8
            c.flat([cap(tx, ty - .8, tx - 2, ty - 1, .5), cap(tx, ty + 1, tx - 2, ty + 1.4, .5)], ramp(look.scarf)[3])
    else:
        nx = x + 6.6 + look.muzzle
        c.dot(nx - 1, y + 1.6, "#2A1A20", 2, 2)
        c.dot(nx - 3, y + 5.6, "#6A3A3A", 2, 1)
    # Ojo: dos pixeles de alto con brillo, legible a tamaño real.
    ex, ey = x + 5, y - 1.6
    if c.fine and not look.mask:
        fine_eye(c, look, ex, ey, pose.blink)
    elif pose.blink:
        c.dot(ex - 1, ey + 1, "#2A1A20", 3, 1)
    elif not look.mask:
        c.dot(ex - 1, ey - 1, "#FFF4E0", 3, 4)
        c.dot(ex, ey - 1, look.eye, 2, 4)
        c.dot(ex, ey - 2, "#2A1A20", 3, 1)
        c.dot(ex, ey, "#1A1228", 1, 2)
        c.dot(ex + 1, ey - 1, "#FFFFFF", 1, 1)
    else:
        c.dot(ex - 1, ey, "#FFE9A8", 4, 1)
    if look.goggles:
        c.part([cap(x - 9, y - 4.4, x + 6, y - 7.6, 1.1)], "#5A3A2C", shade=1, light=0)
        for gx, gy in ((x + 6.4, y - 7.4), (x + 1.6, y - 6.8)):
            c.part([ell(gx, gy, 3)], "#B8863B", shade=1)
            c.flat([ell(gx, gy, 1.7)], "#F2B84B")
            c.dot(gx, gy - 1, "#FFF0C0")
            if c.fine:
                c.dot(gx + 1, gy + 1, "#C8743A")


def draw_tool(c, look, hx, hy, t):
    """Lo que se lleva en la mano: `t` es el ángulo, con 0 hacia abajo y 1.57 hacia adelante."""
    bx, by = hx + sin(t) * 13, hy + cos(t) * 13
    c.part([cap(hx - sin(t) * 2, hy - cos(t) * 2, bx, by, 1.3)], "#8C94A4", shade=1)
    if look.spear:
        tx, ty = hx + sin(t) * 16, hy + cos(t) * 16
        c.part([cap(hx - sin(t) * 9, hy - cos(t) * 9, tx, ty, 1.2)], "#C8963C", shade=1)
        c.part([cap(hx + sin(t) * 7, hy + cos(t) * 7, hx + sin(t) * 9, hy + cos(t) * 9, 2.1)], "#8A5A34", shade=0)
        nx, ny = cos(t) * 2.9, -sin(t) * 2.9
        c.part([poly((tx + nx, ty + ny), (tx + sin(t) * 7.4, ty + cos(t) * 7.4), (tx - nx, ty - ny), (tx - sin(t) * 2.6, ty - cos(t) * 2.6))], "#F0702A", shade=1)
        c.flat([cap(tx, ty, tx + sin(t) * 4, ty + cos(t) * 4, .8)], "#FFE8A0")
    elif look.maul:
        nx, ny, ax, ay = cos(t), -sin(t), sin(t), cos(t)
        block = lambda a, b, h: poly(*[(bx + nx * u + ax * v, by + ny * u + ay * v) for u, v in ((a, -h), (b, -h), (b, h), (a, h))])
        c.part([cap(hx - ax * 5, hy - ay * 5, bx, by, 1.5)], "#8A5A34", shade=1)
        c.part([block(-9, 9, 4.4)], "#7A86A0", shade=2)
        c.part([block(-9.6, -6.6, 5.2), block(6.6, 9.6, 5.2)], "#5A6480", shade=1)
        c.part([block(-1.4, 1.4, 4.6)], "#FFD24A", shade=0)
    elif look.hammer:
        nx, ny = cos(t) * 6, -sin(t) * 6
        c.part([cap(bx - nx, by - ny, bx + nx, by + ny, 4.6)], "#6A7090", shade=2)
    elif look.axe:
        nx, ny = cos(t), -sin(t)
        c.part([poly((bx + nx * 1.4, by + ny * 1.4), (bx + nx * 8 + sin(t) * 3.4, by + ny * 8 + cos(t) * 3.4), (bx + nx * 8 - sin(t) * 5, by + ny * 8 - cos(t) * 5), (bx + nx * 1.4 - sin(t) * 4, by + ny * 1.4 - cos(t) * 4))], "#C8D0DC", shade=1)
    elif look.cane:
        c.part([cap(hx - sin(t) * 3, hy - cos(t) * 3, bx + sin(t) * 4, by + cos(t) * 4, 1.1, .7)], "#E0C878", shade=0)
        c.part([ell(hx, hy, 2.6)], "#A85AC8", shade=1)
    else:
        c.part([ell(bx, by, 3.2)], "#A8B0BC", shade=1, clip=~c.mask([ell(bx + sin(t) * 2.4, by + cos(t) * 2.4, 1.7)]))


def draw_arm(c, look, sx, sy, angle, elbow, front, pose):
    ex, ey = sx + sin(angle) * 5.4, sy + cos(angle) * 5.4
    low = angle + elbow
    hx, hy = ex + sin(low) * 5.6, ey + cos(low) * 5.6
    if front and look.chain:
        # Del grillete de la muñeca cuelga la cadena; al golpear, se estira.
        t = pose.tool if pose.tool is not None else .1
        long = 17 if pose.tool is not None else 7
        for k in range(1, long // 2):
            u, sag = k / (long / 2), sin(k / (long / 2) * pi) * (2.4 if pose.tool is None else 1.4)
            c.part([ell(hx + sin(t) * long * u - cos(t) * sag, hy + cos(t) * long * u + sin(t) * sag, 1.9 if k % 2 else 1.4, 1.4 if k % 2 else 1.9)], "#9AA4B4", shade=0)
        if pose.tool is not None:
            c.part([ell(hx + sin(t) * (long + 1.6), hy + cos(t) * (long + 1.6), 3)], "#6A7484", shade=1)
    elif front and pose.tool is not None:
        draw_tool(c, look, hx, hy, pose.tool)
    sleeve = look.sleeve or look.coat
    c.part([cap(sx, sy, ex, ey, 2.9, 2.6)], sleeve, light=1 if front else 0)
    if front and look.gauntlet:
        c.part([cap(ex, ey, hx, hy, 3.2, 3.4)], "#6A4636")
        c.part([ell(hx, hy, 3.1)], "#B8863B", shade=1)
        if c.fine:
            # Remaches y borde de metal.
            c.crease([cap(ex + sin(low + 1.57) * 2.4, ey + cos(low + 1.57) * 2.4, ex - sin(low + 1.57) * 2.4, ey - cos(low + 1.57) * 2.4, .6)], "#B8863B", light=True)
            c.dot((ex + hx) / 2, (ey + hy) / 2 - 1, "#E8C878")
        c.part([cap(hx + sin(low) * 2.4, hy + cos(low) * 2.4, hx + sin(low) * 3.6, hy + cos(low) * 3.6, 1.9)],
               "#BFFFF0" if pose.glow else "#4FC7B4", shade=0 if pose.glow else 1)
    else:
        c.part([cap(ex, ey, hx, hy, 2.6, 2.3)], sleeve, light=0)
        if c.fine and front and sleeve != look.fur:
            wx, wy = ex + (hx - ex) * .62, ey + (hy - ey) * .62
            c.crease([cap(wx - cos(low) * 2, wy + sin(low) * 2, wx + cos(low) * 2, wy - sin(low) * 2, .65)], look.trim or sleeve, light=True)
        c.part([ell(hx, hy, 2.1)], look.fur, shade=1, light=0)


def coat_details(c, look, neck, hip, b, f, tail_len):
    """Costura, dobladillo y dos pliegues que siguen el vuelo del abrigo."""
    hem = hip[1] + tail_len
    c.crease([cap(hip[0] + 5.4 + b * .7, hem - 4, hip[0] + 1, hem - 3, .6), cap(hip[0] + 1, hem - 3, hip[0] - 7 - b - f * 2, hem - 1.4 - f * 1.4, .6)], look.coat, light=.55)
    c.crease([cap(hip[0] - 3 - b * .5, hip[1], hip[0] - 5.4 - b * .6 - f * 1.4, hem - 4 - f, .55)], look.coat)
    if tail_len > 7:
        c.crease([cap(hip[0] + 1.4, hip[1] + 1, hip[0] + .6 - f * .5, hem - 5, .55)], look.coat)
    c.crease([cap(neck[0] - 3 - b, neck[1] + 3, hip[0] - 4.6 - b, hip[1] - 4, .5)], look.coat)


def draw_person(look: Look, pose: Pose, k: float = 1) -> Canvas:
    c = Canvas(round(W * k), round(H * k), k)
    drop = pose.bob + pose.crouch
    hip = (CX, FLOOR - 13 + drop)
    neck = (CX + 1.5 + pose.lean * 5, hip[1] - 11 + abs(pose.lean))
    head = (neck[0] + 2 + pose.lean * (3 + look.neck * .3), neck[1] - 8 - look.neck)
    legs = pose.legs
    if pose.crouch:
        bend = pose.crouch / 9
        legs = ((1.1 * bend + .1, 2.0 * bend), (.5 * bend - .1, 2.1 * bend))
    if pose.jet:
        bx, by = neck[0] - 12, neck[1] + 4
        for color, size in (("#F0702A", 1.0), ("#FFC94A", .62), ("#FFF6D0", .3)):
            c.flat([poly((bx - 3.4 * size, by + 12), (bx + 3.4 * size, by + 12), (bx - 1.5, by + 12 + (6 + pose.jet) * size))], color)
        c.part([poly((bx - 4, by), (bx + 3, by - 1), (bx + 4, by + 11), (bx - 4, by + 12))], "#A8B0C4", shade=2)
        c.part([cap(bx - 3, by + 4, bx + 3, by + 4, 1)], "#C9A04A", shade=0)
    draw_tail(c, look, hip[0] - 4, hip[1] - 1, pose.tail)
    draw_arm(c, look, neck[0] - 1, neck[1] + 4, pose.back_arm, .35, False, pose)
    draw_leg(c, look, hip[0] - 1.5, hip[1], legs[1], True)
    draw_leg(c, look, hip[0] + 1.8, hip[1], legs[0], False)
    if look.shell:
        c.part([ell(hip[0] - 5, neck[1] + 7, 8.5, 10)], "#6B7A4A")
        c.part([ell(hip[0] - 7, neck[1] + 6, 4, 5)], "#8A9A5C", shade=1, line=.3)
        if c.fine:
            sx, sy = hip[0] - 5, neck[1] + 7
            c.crease([cap(sx - 1, sy - 8, sx - 3, sy + 8, .5), cap(sx - 8, sy + 1, sx - 1, sy - 1, .5), cap(sx - 7, sy + 5, sx - 1, sy + 4, .5)], "#6B7A4A")
    b, f, tail_len = look.bulk, pose.flare, look.coat_len
    c.part([poly((neck[0] - 4.5 - b, neck[1] + 1), (neck[0] + 4 + b, neck[1] + 1), (hip[0] + 5.5 + b, hip[1] - 2),
                 (hip[0] + 6 + b * .7, hip[1] + tail_len - 3), (hip[0] + 1, hip[1] + tail_len - 2),
                 (hip[0] - 8 - b - f * 2, hip[1] + tail_len - f * 1.4), (hip[0] - 6 - b, hip[1] - 2))], look.coat)
    if c.fine:
        coat_details(c, look, neck, hip, b, f, tail_len)
    if look.trim:
        c.flat([cap(neck[0] + 3, neck[1] + 3, hip[0] + 4 + b, hip[1] + tail_len - 4, .8)], look.trim)
    if look.scarf and look.hood:   # Parches del abrigo de Rook
        c.part([poly((hip[0] - 5, hip[1] + 1), (hip[0] - 1, hip[1]), (hip[0], hip[1] + 4), (hip[0] - 4, hip[1] + 5))],
               "#8A6250", shade=1, light=0, line=.4)
    c.part([cap(hip[0] - 5 - b, hip[1] - 2, hip[0] + 5 + b, hip[1] - 2, 1.1)], "#5A3A2C", shade=1, light=0, line=0)
    if c.fine:
        c.dot(hip[0] + 2 + b, hip[1] - 3, "#D8B060", 2, 2)
        c.dot(hip[0] + 3 + b, hip[1] - 2, "#8A5A2C")
    if look.satchel:
        c.flat([cap(neck[0] + 3, neck[1] + 2, hip[0] - 5, hip[1], .7)], "#5A3420")
        c.part([poly((hip[0] - 9, hip[1] - 2), (hip[0] - 2, hip[1] - 2), (hip[0] - 2, hip[1] + 5), (hip[0] - 9, hip[1] + 5))],
               "#8A5A34")
        if c.fine:
            c.part([poly((hip[0] - 9, hip[1] - 2), (hip[0] - 2, hip[1] - 2), (hip[0] - 2, hip[1] + 1), (hip[0] - 9, hip[1] + .4))], "#A06A3C", shade=1, line=.5)
            c.dot(hip[0] - 6, hip[1] + 1, "#E8C878")
        c.dot(hip[0] + 3, hip[1], "#3FE0A0", 2, 2)
    if look.species:
        HEADS[look.species](Head(c, look, *head, pose))
        dress(c, look, neck, hip, pose)
    else:
        draw_head(c, look, *head, pose)
    if look.trim and not look.scarf:
        c.part([cap(neck[0] - 3, neck[1] + 1.6, neck[0] + 4.5, neck[1] + 1.6, 1.5)], look.coat, shade=1)
        c.dot(neck[0] + 3, neck[1] + 1, look.trim, 3, 2)
    draw_arm(c, look, neck[0] - .5, neck[1] + 4.5, pose.arm, pose.elbow, True, pose)
    return c.outline()


# ------------------------------------------------------------------ poses

def cycle(n):
    return [i / n * 2 * pi for i in range(n)]


def idle(extra=None):
    frames = []
    for i, p in enumerate(cycle(6)):
        frames.append(Pose(bob=.5 - .5 * cos(p), tail=.35 * sin(p), arm=.2 + .05 * sin(p), flare=.4 + .4 * sin(p),
                           blink=i == 5, **(extra or {})))
    return frames


def run(arm=None, elbow=.9):
    frames = []
    for p in cycle(8):
        front, back = sin(p), sin(p + pi)
        bend = lambda q: .35 + .95 * max(0, cos(q))
        frames.append(Pose(
            bob=-1.2 * abs(sin(p)) + .6, lean=.55,
            legs=((front * .95, bend(p)), (back * .95, bend(p + pi))),
            arm=-front * .95 if arm is None else arm, elbow=elbow if arm is None else 0,
            back_arm=front * .9, tail=.3 + .35 * sin(2 * p), flare=2 + .8 * sin(2 * p), ears=.5))
    return frames


def walk():
    """Paso tranquilo, erguido: para quien no corre nunca."""
    frames = []
    for p in cycle(8):
        front, back = sin(p), sin(p + pi)
        bend = lambda q: .12 + .5 * max(0, cos(q))
        frames.append(Pose(
            bob=-.7 * abs(sin(p)) + .5, lean=.1,
            legs=((front * .5, bend(p)), (back * .5, bend(p + pi))),
            arm=.1 - front * .4, elbow=.35, back_arm=front * .4,
            tail=.2 * sin(p), flare=.8 + .4 * sin(2 * p)))
    return frames


JUMP = [Pose(bob=-1, lean=.2, legs=((.9, 1.3), (-.35, .5)), arm=-.6, elbow=.8, tail=1.2, flare=.4, ears=.3)]
FALL = [Pose(bob=-1, legs=((.45, .7), (-.6, .4)), arm=1.9, elbow=.4, back_arm=-1.6, tail=-1, flare=2.6, ears=-.6)]
DASH = [Pose(bob=2, lean=1.5, legs=((-.9, .3), (-1.3, .4)), arm=1.5, elbow=.1, back_arm=-1.4, tail=.8, flare=4, glow=True, ears=1.2)]
HURT = [Pose(bob=0, lean=-1.1, legs=((.7, .3), (.1, .3)), arm=2.0, elbow=.3, back_arm=1.4, tail=1.2, flare=-.5, blink=True, ears=1)]
SLASH = [
    Pose(lean=-.4, legs=((.4, .3), (-.4, .2)), arm=3.6, elbow=.5, tool=3.9, flare=.6),
    Pose(lean=.7, legs=((.7, .5), (-.6, .2)), arm=1.9, elbow=.1, tool=1.9, flare=2),
    Pose(lean=.8, legs=((.75, .5), (-.65, .2)), arm=1.1, elbow=.1, tool=.9, flare=2.2),
    Pose(lean=.5, legs=((.6, .4), (-.5, .2)), arm=.5, elbow=.2, tool=.2, flare=1.2),
]
SLASH2 = [   # Vuelta: la llave regresa de abajo hacia arriba.
    Pose(lean=.5, legs=((.6, .4), (-.5, .2)), arm=.3, elbow=.3, tool=.1, flare=1),
    Pose(lean=.9, legs=((.9, .6), (-.6, .2)), arm=1.3, elbow=.1, tool=1.5, flare=2.2),
    Pose(lean=.5, legs=((.9, .6), (-.7, .2)), arm=2.5, elbow=.1, tool=2.8, flare=2.4),
    Pose(lean=.2, legs=((.7, .4), (-.5, .2)), arm=3.0, elbow=.3, tool=3.4, flare=1),
]
SLASH3 = [   # Remate: carga sobre la cabeza y cae con todo el peso.
    Pose(bob=-3, lean=-.6, legs=((.5, .9), (-.3, .6)), arm=3.7, elbow=.6, tool=4.3, back_arm=3.2, flare=-.4, ears=-.4),
    Pose(bob=-2, lean=.4, legs=((1.0, .8), (-.6, .3)), arm=2.4, elbow=.1, tool=2.4, back_arm=2.2, flare=2),
    Pose(bob=2, lean=1.2, legs=((1.1, .9), (-.9, .3)), arm=1.0, elbow=0, tool=.9, back_arm=1.0, flare=3.4),
    Pose(bob=3, lean=1.1, legs=((1.1, 1.0), (-.9, .4)), arm=.7, elbow=.1, tool=.6, back_arm=.8, flare=2.6),
]
SPIN = [Pose(bob=-3, lean=l, legs=((1.1, 1.8), (.7, 1.6)), arm=a, elbow=.1, tool=a, back_arm=a + 3, tail=t, flare=2.5) for l, a, t in ((.9, 1.5, .8), (-.2, 3.1, -.6), (-.9, 4.6, -1), (.2, 0, .9))]
THRUST = [Pose(bob=2, lean=1.6, legs=((1.1, .6), (-1.2, .3)), arm=1.55, elbow=0, tool=1.57, back_arm=-1.4, tail=.8, flare=4, glow=True, ears=1.2)]
CLIMB = [Pose(bob=-1, lean=-.4, legs=((.9, 1.5), (.5, 1.1)), arm=2.5, elbow=.2, back_arm=1.7, tail=-.8, flare=1.4)]
UPSLASH = [
    Pose(bob=1.5, legs=((.3, .5), (-.3, .4)), arm=.8, elbow=.4, tool=1.2),
    Pose(bob=-.5, legs=((.2, .1), (-.3, .1)), arm=2.6, elbow=.2, tool=2.8, flare=1),
    Pose(bob=-.5, legs=((.2, .1), (-.3, .1)), arm=3.3, elbow=.2, tool=3.6, flare=1),
]
SHOOT = [Pose(legs=((.35, .2), (-.35, .1)), arm=1.57, elbow=0, glow=g, flare=f, lean=l) for g, f, l in ((True, 1.4, -.25), (False, .6, 0))]
AIRSHOOT = [Pose(bob=-1, legs=((.7, 1.0), (-.4, .5)), arm=1.57, elbow=0, glow=True, tail=.6, flare=1.4)]
SHOOTUP = [Pose(legs=((.3, .2), (-.3, .1)), arm=3.05, elbow=0, glow=g, flare=1) for g in (True, False)]
WALL = [Pose(bob=-1, lean=-.3, legs=((.9, 1.5), (.5, 1.1)), arm=2.3, elbow=.3, back_arm=1.6, tail=-.8, flare=1.2, ears=.4)]
DIVE = [Pose(bob=-3, lean=.2, legs=((1.0, 1.7), (.6, 1.5)), arm=.25, elbow=-.2, tool=.05, tail=1.3, flare=-.6, ears=1)]
GLIDE = [Pose(bob=-1, legs=((.3 + d, .6), (-.4 + d, .5)), arm=2.8, elbow=-.1, back_arm=-2.8, tail=.4 + d, flare=2.4, ears=-.3) for d in (0, .15)]
SWING = [Pose(bob=-1, lean=l, legs=((.5 + d, .8), (.1 + d, .7)), arm=3.1, elbow=0, back_arm=.6, tail=d * 2, flare=1.6 + d * 3, ears=-.2) for l, d in ((.1, 0), (.2, .25))]
# Algo arrastra a Rook: pies clavados, rodillas dobladas y brazos abiertos para no caerse.
BRACE = [Pose(crouch=4, bob=b, legs=((.75, .5), (-.75, .3)), arm=1.9 + d, elbow=.2, back_arm=-1.9 + d, tail=.7 - d, flare=1.8, ears=.5) for b, d in ((0, 0), (.6, .16))]
KNEEL = [Pose(crouch=5, arm=.7, elbow=.6, bob=b, tail=-.6) for b in (0, .5)]
SCARED = [Pose(crouch=5, arm=2.4, elbow=1.1, back_arm=2.3, tail=t, ears=1.4, blink=True) for t in (-.4, -.1)]
FLY = [Pose(bob=-6 + b, lean=.75, legs=((-.35, .9), (-.7, .8)), arm=.9, elbow=.5, back_arm=-.7, tail=-.5 + b * .3, flare=3, ears=.8, jet=j) for b, j in ((0, 7), (.6, 11), (0, 5), (-.6, 9))]
HACK = [Pose(arm=1.2 + d, elbow=.5, back_arm=1.1 - d, lean=.25) for d in (0, .18)]
THROW = [Pose(lean=-.5, arm=3.4, elbow=.4, legs=((.4, .2), (-.4, .2))), Pose(lean=.7, arm=1.3, elbow=0, legs=((.7, .4), (-.5, .1)), flare=1.5)]
LEVER = [Pose(legs=((.5, .3), (-.5, .2)), arm=1.9, elbow=.7, tool=2.7 + d, ears=.8) for d in (0, .12)]

# ------------------------------------------------------------- vestuario

LOOKS = {
    "rook": Look("#D9773A", "#F2D7B0", "#C4622D", pants="#5A5A3C", eye="#E8932E", tail="fluffy", hood=True, goggles=True,
                 scarf="#4E8C88", gauntlet=True, muzzle=4.4, ear_inner="#F2C79A"),
    "miri": Look("#F3E2C4", "#FFF6E4", "#7A2335", pants="#33283C", eye="#3FB57A", ear_inner="#EFA48E", tail="cat",
                 hair="#A9552B", satchel=True, trim="#C9A04A", muzzle=2.2, coat_len=8.5),
    "barnaby": Look("#8FA36A", "#C8CF9A", "#6A5A48", ears="none", shell=True, muzzle=3.4, bulk=1.2, eye="#5A4020", hat="#8A7048", coat_len=6),
    "olmo": Look("#D8D0C0", "#F0EAD8", "#5C5A78", ears="horns", muzzle=5, trim="#D8B860", coat_len=12, eye="#8A6A20"),
    "lia": Look("#E08A3C", "#FFE8C8", "#5C8AA0", ears="pointy", tail="fluffy", muzzle=2.6, eye="#3A6A8A", coat_len=6),
    "neighbor": Look("#A88A78", "#D8C0A8", "#7A6A9A", ears="long", muzzle=2.4, coat_len=11, eye="#4A3050"),
    "worker": Look("#7A6458", "#B8A088", "#4A6A7A", ears="round", muzzle=4, bulk=1.6, hat="#D8A03C", coat_len=5),
    "traveler": Look("#8A8AA0", "#D0D0DC", "#8A6A3C", ears="pointy", muzzle=5.4, scarf="#A04A3C", coat_len=11, eye="#D0A030"),
    "tula": Look("#B8B0B4", "#E8E0DC", "#7A5A6A", ears="long", muzzle=2.6, coat_len=11, eye="#5A4A6A", scarf="#C48A4A"),
    "moss": Look("#5A4A48", "#C89A8A", "#6A8A4A", ears="round", muzzle=4.4, eye="#2A1A20", hat="#C48A3A", coat_len=6),
    "pip": Look("#E8C088", "#FFF0D8", "#5A8A6A", ears="long", tail="fluffy", muzzle=2.4, eye="#4A6AA8", satchel=True, coat_len=6, scarf="#D8703C"),
    "collector": Look("#6A6070", "#A098A0", "#5A4A38", ears="round", muzzle=5.6, tail="cat", bulk=1, coat_len=6, eye="#E8A030", hat="#4A5A4A"),
    "rattigan": Look("#8A7468", "#C8B09C", "#6A2E4A", ears="round", muzzle=6.4, bulk=1.6, trim="#D8B048", eye="#E8C030", tail="cat", hat="crown"),
    "aldric": Look("#D8C4A0", "#F6ECD4", "#2E3A5C", ears="pointy", tail="cat", muzzle=2.6, trim="#D8B860", bulk=.8, coat_len=10, eye="#3FA57A", pants="#22283C"),
    "varro": Look("#6A5648", "#A08C74", "#2A2432", ears="long", muzzle=6.4, trim="#A83A3A", coat_len=12, eye="#E0B030", pants="#1E1A26"),
    "sera": Look("#D8B890", "#FFF0D8", "#E0D4BC", ears="horns", muzzle=4, eye="#4A7A8A", coat_len=13, trim="#5A8A8A", hood=True),
    "dunia": Look("#B88A5C", "#F0D8B0", "#A8482E", ears="round", muzzle=3.6, eye="#6A4020", tail="cat", scarf="#E8C070", coat_len=9),
    "bruno": Look("#6A5A58", "#A89488", "#5A6A7A", ears="horns", muzzle=5.4, bulk=2, eye="#3A2A20", coat_len=5),
    "pilgrim": Look("#C8C0B8", "#F0ECE4", "#8A7A9A", ears="long", muzzle=2.6, eye="#4A3A5A", coat_len=13, hood=True),
    "brakk": Look("#6A4A40", "#A8806A", "#5A5048", pants="#3A3A44", ears="round", muzzle=6.4, bulk=3, eye="#C84A2A", coat_len=5, hat="#D8A03C", hammer=True),
    "ossia": Look("#D0A070", "#F6E6D0", "#3A2A44", pants="#2A2230", boots="#5A2A3A", eye="#E0A030", ears="long", muzzle=2.8, trim="#D8B070", coat_len=11, tail="cat"),
    "nadia": Look("#B0A8A0", "#E8E0D8", "#7A5A3C", ears="round", muzzle=3, eye="#4A6A5A", scarf="#A84A3A", coat_len=5, bulk=.6),
    "tallyman": Look("#5A5048", "#8A7C6C", "#3A3A44", ears="round", muzzle=5, mask="#E4DCC8", hat="#26242E", coat_len=11, trim="#E4DCC8", pants="#26242E"),
    "fermin": Look("#9A8068", "#D8C4A8", "#6A7A4A", ears="round", muzzle=4.4, eye="#4A3020", scarf="#C46A3A", coat_len=7, tail="cat"),
    "amparo": Look("#C89A6A", "#F0DCB8", "#A85A6A", ears="long", muzzle=2.6, eye="#4A7A4A", coat_len=11, trim="#E8D8A8"),
    "beto": Look("#7A5E4A", "#D8C0A0", "#C8904A", ears="round", muzzle=3.6, eye="#2A3A2A", scarf="#4A8A8A", coat_len=6),
    "celia": Look("#D8A878", "#F6E4C8", "#4A7A8A", ears="pointy", muzzle=3, eye="#8A4A2A", scarf="#E8C878", coat_len=10, tail="fluffy"),
    "ramona": Look("#6A5A5A", "#E8E0D8", "#C8604A", ears="round", muzzle=5, eye="#2A1A20", coat_len=9, bulk=2, trim="#F4ECD8"),
    "tobias": Look("#A8A098", "#E8E4DC", "#5A6A5A", ears="horns", muzzle=5.4, eye="#4A6A7A", hat="#4A5A6A", coat_len=10),
    "mateo": Look("#8A6A4A", "#D8BC94", "#3E5A6A", ears="round", muzzle=4, eye="#2A3A2A", coat_len=6, goggles=True, bulk=.8, satchel=True),
    "soldier": Look("#7A7068", "#B8A898", "#3E5A7A", ears="round", muzzle=5, eye="#2A1A20", hat="#2E4460", trim="#C8D8E0", coat_len=8, pants="#2E3A4A", bulk=1),
    "ines": Look("#B8B4BC", "#ECE8EC", "#7A7A88", ears="long", muzzle=3, eye="#6A7AB8", coat_len=12.5, trim="#E4DCC8", pants="#3A3A46", boots="#4A4450", tail="cat"),
    "feller": Look("#8A6248", "#D0A888", "#A83A34", ears="round", muzzle=4.6, eye="#2A1A20", hat="#D8A03C", coat_len=5, bulk=1.2, pants="#3A4A5A", axe=True),
    "hackett": Look("#7A4E34", "#C89A70", "#4A6A3E", ears="round", muzzle=4.8, eye="#3A2A1A", hat="#8A3A2E", coat_len=6, bulk=2.4, pants="#4A3A34", axe=True, tail="cat"),
    "tilo": Look("#A89888", "#E4DCD0", "#6A5A3C", ears="round", muzzle=5.2, eye="#4A5A3A", hat="#D8A03C", coat_len=8, scarf="#8A3A2E"),
    "rufina": Look("#8A5A3C", "#D8B08A", "#C89A3A", ears="round", muzzle=4.6, eye="#3A2A1A", coat_len=11, bulk=2.2, trim="#F4ECD8"),
    "yema": Look("#C87A3C", "#FFE8C8", "#5A8A4A", ears="pointy", tail="fluffy", muzzle=2.4, eye="#4A6A2A", coat_len=6, scarf="#E8C050"),
    "pico": Look("#4A5A6A", "#E8E0D0", "#8A3A2E", ears="none", muzzle=6.6, eye="#2A1A20", hat="#C43A34", coat_len=8, satchel=True),
    "cardo": Look("#9A6E4A", "#E8D8BC", "#4A2A4A", pants="#2A2030", boots="#2A1A24", ears="antlers", muzzle=5, eye="#7A4AA8", coat_len=12, trim="#D8B860", bulk=1, cane=True),
    "gully": Look("#8A5A3A", "#EACBA2", "#2E7A80", ears="round", muzzle=3.4, eye="#2A3A2A", trim="#E8C84A", coat_len=5, tail="cat", pants="#3A4A5A", boots="#4A3A2C"),
    "candida": Look("#C8B090", "#F6EEDC", "#3E5470", ears="pointy", muzzle=1.6, eye="#6A4A20", coat_len=12, scarf="#C8843A"),
    "gaspar": Look("#6A6272", "#C8C0CC", "#C86A34", ears="round", muzzle=6.8, eye="#3A2A3A", hat="#D8B04A", coat_len=6, bulk=2.2),
    "tita": Look("#E8B4B8", "#FBE6E4", "#4E8A9A", ears="none", muzzle=2.6, eye="#5A4A8A", coat_len=6, scarf="#E8C050"),
    "mabel": Look("#B09478", "#E4D2B8", "#D8882E", ears="long", muzzle=6, eye="#3A4A3A", hat="#F0E8DC", coat_len=9, bulk=1.4, trim="#F4EEC8"),
    "varga": Look("#3A3444", "#E8E4DC", "#5A2E48", pants="#2A2030", boots="#1E1822", ears="round", muzzle=4.6, eye="#8A7A20", trim="#D8B04A", coat_len=10, tail="fluffy", cane=True),
    "grit": Look("#7E7880", "#F0ECE4", "#5C6248", ears="round", muzzle=6, eye="#8E9CAC", hat="#8A4A3E", coat_len=8, bulk=1.8, trim="#D8B04A", axe=True),
    "basalto": Look("#8C8C98", "#B8B4BC", "#6E3242", pants="#3A3440", ears="round", muzzle=7, eye="#5A6A7A", hat="#E8B43A", coat_len=8, bulk=3, trim="#F0E0A8", hammer=True),
    "vera": Look("#5E4640", "#A88468", "#54405A", ears="pointy", muzzle=4, eye="#C8783A", coat_len=12, scarf="#D0A448"),
    "timo": Look("#9A949C", "#F4F0EC", "#4A7E7A", ears="round", muzzle=2.6, eye="#F0A030", coat_len=6, scarf="#D88A4A"),
    "rocco": Look("#8A6E58", "#C8AC90", "#7A7E54", ears="round", muzzle=3.6, eye="#5A4030", hat="#6E6488", coat_len=6, bulk=2.4),
    "remedios": Look("#C89C78", "#F2E4CC", "#5E8A8E", ears="long", muzzle=4, eye="#6E5A3E", hat="#F6F4EC", coat_len=12, trim="#C4505A"),
    "nico": Look("#8A5E42", "#DCB68A", "#B8C4AC", ears="none", muzzle=6, eye="#7A4A2A", coat_len=9),
    "sloth": Look("#9C8466", "#E6D4B0", "#B8C4AC", ears="none", muzzle=2.6, eye="#7A5A3A", coat_len=11, bulk=1),
    "volunteer": Look("#8E7680", "#DCD8CC", "#B8C4AC", ears="round", muzzle=4, eye="#B8A870", coat_len=11, hair="#DCD8CC"),
    "fango": Look("#7C9450", "#DCD8A0", "#5A6E7E", ears="none", muzzle=5, eye="#E8B83A", coat_len=8, bulk=2.4, trim="#F0F0E4"),
}
LOOKS |= {
    "nela": Look("#DDB27C", "#F8E8CC", "#4A6478", ears="long", tail="fluffy", muzzle=2.6, eye="#4A78C0", coat_len=9, hat="#B8504A"),
    "casimiro": Look("#98949E", "#E8E4E0", "#6A8A9A", ears="round", muzzle=2, eye="#8A6A3A", coat_len=10, hat="#4A5E8A"),
    "abel": Look("#6E4A5A", "#C8A0A0", "#3E4A5E", ears="long", muzzle=3, eye="#1C1826", coat_len=9, hair="#D8A070"),
    "dominga": Look("#6AA85A", "#D8E09A", "#E0A040", ears="none", muzzle=5.4, eye="#E0902A", coat_len=12, hat="#D87A4A"),
    "salas": Look("#EDE8E2", "#EDE8E2", "#F4F4EE", ears="long", muzzle=6, eye="#5A7A3A", coat_len=13, trim="#4E8A8E"),
}
LOOKS |= {
    "marga": Look("#E0B064", "#F6E6C4", "#5A7A8E", ears="horns", muzzle=6, eye="#6A4A2A", coat_len=12, scarf="#C8584A"),
    "nilo": Look("#8A7E96", "#D8A8AC", "#D8783A", ears="round", muzzle=7, eye="#5A4A3A", coat_len=6, bulk=2.4),
    "yara": Look("#CFA878", "#F6E8D0", "#4A6A9A", ears="round", muzzle=4, eye="#6A5030", coat_len=6, hat="#F0F0E8"),
    "auditor": Look("#4A4250", "#8A7C6C", "#1E1A2A", ears="none", muzzle=4, mask="#EFE6D0", coat_len=13, pants="#14101E", boots="#14101E"),
}
LOOKS |= {
    "ofelia": Look("#8E8898", "#C8C0CC", "#7A5A48", ears="round", muzzle=7, eye="#6A4A3A", coat_len=12, bulk=3),
    "nemesio": Look("#8A6A4A", "#E0C4A0", "#5A6474", ears="none", muzzle=6, eye="#4A3A2A", coat_len=9),
    "baltasar": Look("#E8B0A4", "#F8D8CC", "#6A7A5A", ears="pointy", muzzle=4, eye="#5A6A8A", coat_len=8, bulk=2),
    "hipolito": Look("#8A6448", "#C8A884", "#4E6E8E", ears="none", muzzle=6, eye="#3A2A20", coat_len=9, hat="#3E5A7A"),
    "eusebio": Look("#6EA8A0", "#C8E4D0", "#2E3040", ears="none", muzzle=5, eye="#1C1420", coat_len=9),
    "perpetua": Look("#EDE8E0", "#FFFFFF", "#4A5268", ears="none", muzzle=5, eye="#5A6A84", coat_len=13),
    "girl": Look("#34405A", "#F6F2EA", "#C8783E", ears="none", muzzle=3, eye="#4A7AA8", coat_len=7, hat="#B8483E"),
    "masked": Look("#7A5E48", "#BFA684", "#2C2638", ears="long", muzzle=5, mask="#F6F0E2", coat_len=13, pants="#1A1626", boots="#1A1626"),
}
# Miri con la bata de Promedio: la misma, sin nada de lo suyo.
LOOKS["stranger"] = Look("#2A3240", "#36404E", "#3A4A5C", pants="#20242E", boots="#1C2028", eye="#9AF0FF", ears="none", muzzle=2.4, hood=True, coat_len=14, trim="#6A8A9A")
LOOKS["gowned"] = replace(LOOKS["miri"], coat="#B8C4AC", trim="", satchel=False, coat_len=11, boots="#7C938A", slippers=True, pants=LOOKS["miri"].fur)


# Quienes son más grandes que el resto.
SIZES = {"ofelia": 1.36, "baltasar": 1.08, "masked": 1.08, "marga": 1.12, "nilo": 1.3, "auditor": 1.14, "brakk": 1.34, "hackett": 1.24, "cardo": 1.3, "mabel": 1.16, "varga": 1.14, "grit": 1.12, "basalto": 1.42, "fango": 1.12}


def rolled(fur: str, scarf: str, light: str, i: int):
    """Hecho una bola: el pelaje, una franja de tela y la punta de la cola que gira."""
    c = Canvas(W, H)
    x, y, a = W / 2, 53, i * pi / 2
    c.part([ell(x, y, 9.4, 8.8)], fur, shade=4)
    c.part([cap(x + cos(a) * 7, y + sin(a) * 6.4, x - cos(a) * 2, y - sin(a) * 2, 2.6, 1.6)], scarf, shade=1)
    c.part([cap(x + cos(a + 2.4) * 7, y + sin(a + 2.4) * 6.4, x + cos(a + 3.1) * 7.4, y + sin(a + 3.1) * 6.8, 2.6, 1.4)], light, shade=1)
    return c.outline().image()


def look_of(name: str) -> Look:
    """El aspecto de alguien en el acabado que se está dibujando."""
    if Canvas.style == "fine" and name in NEW:
        return replace(LOOKS[name], species=name, **NEW[name])
    return LOOKS[name]


def framed(look: Look, pose: Pose, k: float):
    """Dibuja a alguien más grande o más chico sin cambiar el cuadro: los pies quedan en el mismo lugar."""
    if look.grow == 1:
        return draw_person(look, pose, k).image()
    out = Image.new("RGBA", (round(W * k), round(H * k)))
    out.paste(draw_person(look, pose, k * look.grow).image(), (round(CX * k * (1 - look.grow)), round(FLOOR * k * (1 - look.grow))))
    return out


def noon_sets() -> dict:
    """Capítulo 8: gente que se cae de sueño, y una técnica que alimenta una caldera a mano."""
    seat = dict(crouch=7, legs=((1.5, 1.5), (1.35, 1.4)), back_arm=.7)
    doze = [Pose(**seat, lean=.5, arm=.6, elbow=.5, bob=b, blink=True) for b in (0, .7)]
    shovel = [Pose(lean=.9, legs=((.5, .4), (-.4, .2)), arm=.7, elbow=.3, back_arm=.5), Pose(lean=.2, legs=((.3, .2), (-.3, .1)), arm=1.5, elbow=.2, back_arm=1.3),
              Pose(lean=-.3, legs=((.3, .2), (-.4, .2)), arm=2.1, elbow=.3, back_arm=1.7), Pose(lean=.3, arm=1.1, elbow=.4, back_arm=.8)]
    return {
        "nela": {"idle": idle(), "run": run(), "shovel": shovel, "doze": doze, "read": [Pose(**seat, arm=1.3, elbow=1.2, bob=b) for b in (0, .4)]},
        "casimiro": {"idle": [Pose(crouch=2, lean=.4, arm=.3, bob=b, blink=b > .5) for b in (0, .4, .8, .4)], "doze": doze},
        "abel": {"idle": idle(), "run": run(), "doze": doze}, "dominga": {"idle": idle(), "doze": doze},
        "salas": {"idle": idle(), "run": run(), "write": [Pose(arm=1.2, elbow=1.5, back_arm=.8, bob=b) for b in (0, .6)], "doze": doze},
    }


def hull_sets() -> dict:
    """Capítulo 9: una costurera, un probador de barcos, una nena que cuenta días y quien hace las preguntas."""
    seat = dict(crouch=7, legs=((1.5, 1.5), (1.35, 1.4)), back_arm=.7)
    sew = [Pose(arm=1.2, elbow=1.3, back_arm=1), Pose(arm=1.9, elbow=.7, back_arm=1, bob=.3), Pose(arm=1.5, elbow=1.1, back_arm=1), Pose(arm=1.2, elbow=1.5, back_arm=1, bob=.3)]
    wave = [Pose(arm=2.7, elbow=e, back_arm=-.4, bob=b) for e, b in ((.2, 0), (.8, -.8))]
    sit = [Pose(**seat, arm=.8, elbow=.5, bob=b) for b in (0, .4)]
    return {
        "marga": {"idle": idle(), "sew": sew}, "nilo": {"idle": idle(), "run": run(), "sit": sit},
        "yara": {"idle": idle(), "run": run(), "wave": wave},
        "auditor": {"idle": [Pose(arm=.15, bob=b) for b in (0, .2, .4, .2)], "run": run(), "sit": [Pose(**{**seat, "back_arm": 1.1}, arm=1.2, elbow=.9, bob=b) for b in (0, .2)], "gloves": [Pose(arm=1.3 + d, elbow=1.2, back_arm=1.2 - d) for d in (0, .25)]},
    }


def ledger_sets() -> dict:
    """Capítulo 10: la gente del Entrepuente, la máscara sin rayas y lo que hace el Auditor cuando deja de preguntar."""
    seat = dict(crouch=7, legs=((1.5, 1.5), (1.35, 1.4)), back_arm=.7)
    sit = [Pose(**seat, arm=.8, elbow=.5, bob=b) for b in (0, .4)]
    lunge = dict(bob=2, lean=1.5, legs=((1.1, .6), (-1.2, .3)), back_arm=-1.4, flare=4)
    return {
        "eusebio": {"idle": idle(), "run": run()}, "hipolito": {"idle": idle()}, "perpetua": {"idle": idle()},
        "lia": {"run": run()}, "barnaby": {"sit": sit}, "worker": {"run": run(), "sit": sit}, "neighbor": {"run": run(), "sit": sit}, "traveler": {"run": run(), "sit": sit}, "ofelia": {"idle": idle(), "run": run(), "sit": sit, "call": [Pose(arm=2.5, elbow=.4, back_arm=.6, bob=b) for b in (0, -.5)]},
        "nemesio": {"idle": idle(), "run": run(), "work": [Pose(crouch=3, lean=.7, arm=1.2 + d, elbow=.8, back_arm=1.1 - d) for d in (0, .3)], "cuffed": [Pose(arm=.7, elbow=1.1, back_arm=.7, bob=b) for b in (0, .3)]},
        "baltasar": {"idle": idle(), "run": run(), "sit": sit}, "girl": {"idle": idle(), "run": run(), "sit": sit, "point": [Pose(arm=2.3, elbow=.1, back_arm=-.3, bob=b) for b in (0, -.6)]},
        "masked": {"idle": [Pose(arm=.15, bob=b) for b in (0, .2, .4, .2)], "run": run(), "chalk": [Pose(arm=1.4 + d, elbow=.6, back_arm=.3) for d in (0, .2)], "lever": [Pose(arm=1.9, elbow=.2, back_arm=.2, bob=b) for b in (0, .2)]},
        "auditor": {"point": [Pose(lean=.5, legs=((.5, .3), (-.5, .2)), arm=1.57, elbow=0, back_arm=.2)], "trace": [Pose(crouch=4, lean=1.1, arm=.6, elbow=.1, back_arm=-.6), Pose(crouch=5, lean=1.2, arm=1, elbow=0, back_arm=-.7)],
                    "shoot": [Pose(lean=-.3, legs=((.4, .3), (-.4, .2)), arm=1.57, elbow=0, glow=True)], "dash": [Pose(**lunge, arm=1.55, elbow=0)], "raise": [Pose(lean=-.5, legs=((.5, .3), (-.5, .2)), arm=3, elbow=.2, back_arm=2.8, flare=1)],
                    "slam": [Pose(bob=4, lean=1.3, legs=((1.2, 1.1), (-1, .4)), arm=.8, elbow=0, back_arm=.8, flare=3)], "kneel": [Pose(crouch=7, lean=.9, legs=((1.4, 1.5), (-.2, 1.5)), arm=.5, elbow=.3, bob=b) for b in (0, .6)]},
    }


def patient_sets() -> dict:
    """Capítulo 7: gente sentada, gente que espera y un supervisor que tira frascos."""
    seat = dict(crouch=7, legs=((1.5, 1.5), (1.35, 1.4)), back_arm=.7)
    sit = [Pose(**seat, arm=.8, elbow=.5, bob=b) for b in (0, .4)]
    # La seña de Rook, hecha sin mirar: dos partes, y las manos vuelven a las rodillas.
    sign = [Pose(**{**seat, "back_arm": b}, arm=a, elbow=e) for a, e, b in ((2.2, .5, 1.6), (1.2, 1.6, 1.9), (2.6, .9, 2.4), (.8, .5, .7))]
    weary = [Pose(crouch=4, lean=.5, arm=.3, blink=b) for b in (False, True)]
    return {
        "gowned": {"idle": idle(), "run": run(), "sit": sit, "sitsign": sign},
        "volunteer": {"idle": idle(), "sit": sit}, "nico": {"idle": idle(), "run": run()}, "sloth": {"idle": idle(), "sit": sit},
        "remedios": {"idle": idle(), "write": [Pose(arm=1.2, elbow=1.5, back_arm=.8, bob=b) for b in (0, .6)]},
        "fango": {"idle": idle(), "run": run(), "jump": JUMP, "fall": FALL, "wind": [Pose(lean=-.6, legs=((.5, .3), (-.5, .2)), arm=2.9, elbow=.4, back_arm=-1, flare=1)], "throw": THROW, "sip": [Pose(arm=1.7, elbow=1.5, bob=b, blink=b > 0) for b in (0, .6)],
                  "lever": LEVER, "tired": weary, "fallen": [Pose(**seat, arm=1.6, elbow=1.3, bob=b, blink=b > 0) for b in (0, .8)], "write": [Pose(arm=1.2, elbow=1.5, back_arm=.8, bob=b) for b in (0, .6)]},
    }


def armed_frames() -> dict:
    """Rook con la Lanza y con el Martillo: los mismos cuerpos, otras herramientas y otro peso."""
    look = look_of("rook")
    stab = [Pose(lean=-.7, legs=((.4, .3), (-.6, .3)), arm=1.2, elbow=.9, tool=1.57, back_arm=.6, flare=.6),
            Pose(bob=1, lean=1.3, legs=((1.1, .7), (-1.0, .2)), arm=1.55, elbow=0, tool=1.57, back_arm=-1, flare=3),
            Pose(bob=1, lean=1.1, legs=((1.0, .6), (-.9, .2)), arm=1.5, elbow=.1, tool=1.55, back_arm=-.8, flare=2)]
    slow = [SLASH3[0], SLASH3[0], SLASH3[1], SLASH3[2], SLASH3[3]]
    sets = {
        "spear": (replace(look, spear=True), {"stab": stab, "sweep": SLASH2, "up": UPSLASH, "spin": SPIN, "dash": THRUST, "dive": DIVE,
                                               "wind": [replace(stab[0], bob=b) for b in (0, .6)]}),
        # Con la cadena de las muñecas: los golpes de la Llave, sin la Llave.
        "chained": (replace(look, chain=True, gauntlet=True), {"slash": SLASH, "slash2": SLASH2, "slash3": SLASH3, "up": UPSLASH, "upslash": UPSLASH, "spin": SPIN, "dive": DIVE, "thrust": THRUST, "rise": UPSLASH,
                                                "idle": idle(), "sit": patient_sets()["gowned"]["sit"], "kneel": KNEEL}),
        "maul": (replace(look, maul=True), {"swing": slow, "back": [SLASH2[0], *SLASH2], "up": UPSLASH, "spin": SPIN, "dive": DIVE}),
    }
    out = {f"{name}/{anim}/{i}": framed(person, pose, 1) for name, (person, moves) in sets.items() for anim, poses in moves.items() for i, pose in enumerate(poses)}
    return out


def people_frames(bronya_only=False) -> dict:
    """Todos los fotogramas, con nombres del tipo «rook/run/3»."""
    sets = {
        "rook": {"idle": idle(), "run": run(), "runshoot": run(arm=1.57), "jump": JUMP, "fall": FALL, "dash": DASH,
                 "hurt": HURT, "slash": SLASH, "slash2": SLASH2, "slash3": SLASH3, "spin": SPIN, "thrust": THRUST, "upslash": UPSLASH, "shoot": SHOOT, "airshoot": AIRSHOOT, "kneel": KNEEL, "brace": BRACE, "swing": SWING, "shootup": SHOOTUP, "glide": GLIDE, "wall": WALL, "dive": DIVE,
                 "swim": [Pose(bob=1 + b, lean=.25, legs=((.7 - k, .5), (-.5 + k, .7)), arm=1.3 + k, elbow=.3, back_arm=-1.2 - k, flare=2) for b, k in ((0, 0), (.6, .5), (0, .9), (.6, .5))],
                 "hammer": [Pose(bob=-1, lean=-.7, legs=((.6, .5), (-.6, .2)), arm=3.5, elbow=.5, tool=3.9, back_arm=3, flare=-.4), Pose(bob=-3, lean=-.8, legs=((.7, .9), (-.4, .5)), arm=3.8, elbow=.5, tool=4.4, back_arm=3.4, flare=-.8, ears=-.4),
                            Pose(bob=1, lean=.9, legs=((1.1, .8), (-.8, .3)), arm=1.7, elbow=0, tool=1.7, back_arm=1.5, flare=4), Pose(bob=4, lean=1.3, legs=((1.2, 1.1), (-1, .4)), arm=.8, elbow=0, tool=.75, back_arm=.8, flare=3)],
                 "hug": [Pose(lean=.35, arm=1.6, elbow=.45, back_arm=1.35, blink=True, bob=b, ears=.4) for b in (0, .5, 1, .5)],
                 "hold": [Pose(crouch=3, lean=.1, arm=3, elbow=.1, back_arm=-3, bob=b, ears=.6) for b in (0, .6)],
                 "rise": [Pose(bob=-1, lean=.2, legs=((.9, 1.2), (-.3, .5)), arm=2.9, elbow=.1, back_arm=-.8, tool=3.1, flare=3), Pose(bob=-2, lean=.1, legs=((.5, .9), (-.7, .3)), arm=3.1, elbow=0, back_arm=-1, tool=3.3, flare=5)]},
        "miri": {"sit": patient_sets()["gowned"]["sit"], "sitsign": patient_sets()["gowned"]["sitsign"],
                 "hug": [Pose(lean=.55, arm=1.75, elbow=.5, back_arm=1.45, blink=True, bob=b, ears=.5) for b in (0, .3, .6, .3)],
                 "rest": [Pose(crouch=7, legs=((1.5, 1.5), (1.35, 1.4)), lean=.75, back_arm=.9, arm=1, elbow=.4, blink=True, bob=b, ears=.6) for b in (0, .4)],
                 "sign": [Pose(arm=1.6, elbow=1.2, back_arm=1.5), Pose(arm=2.4, elbow=.4, back_arm=1.2, bob=.3), Pose(arm=1.1, elbow=1.7, back_arm=2.1), Pose(arm=1.9, elbow=.1, back_arm=1.6, bob=.3)], "idle": idle(), "run": run(), "jump": JUMP, "fall": FALL, "scared": SCARED, "hack": HACK, "lever": LEVER, "flyidle": FLY},
        "collector": {"idle": idle({"tool": 2.9}), "run": run(), "wind": [SLASH[0]], "lunge": [SLASH[1], SLASH[2]], "hurt": HURT},
        "rattigan": {"idle": idle(), "run": run(), "jump": JUMP, "fall": FALL, "wind": [SLASH[0]], "lunge": [DASH[0]], "throw": THROW, "hurt": HURT, "tired": [Pose(crouch=4, lean=.5, arm=.3, blink=b) for b in (False, True)], "wall": CLIMB},
        "brakk": {"idle": idle({"tool": 2.7}), "run": run(), "wind": [SLASH3[0]], "slam": [SLASH3[2], SLASH3[3]], "jump": JUMP, "charge": [Pose(bob=2, lean=1.7, legs=((a, .6), (-a, .4)), arm=1.2, elbow=.4, tool=1.9, flare=3) for a in (1.0, -.8)], "tired": [Pose(crouch=4, lean=.6, arm=.4, tool=.3, blink=b) for b in (False, True)]},
        "ossia": {"idle": idle(), "run": run(), "wind": [Pose(lean=-.7, legs=((.5, .3), (-.5, .2)), arm=2.6, elbow=.6, back_arm=-1.2, flare=1)], "stab": [Pose(bob=2, lean=1.5, legs=((1.1, .6), (-1.2, .3)), arm=1.55, elbow=0, back_arm=-1.4, flare=4)], "cast": [Pose(arm=2.9, elbow=0, back_arm=-2.6, flare=2, bob=b) for b in (0, -.5)], "jump": JUMP, "tired": [Pose(crouch=4, lean=.4, arm=.3, blink=b) for b in (False, True)]},
        "soldier": {"idle": idle(), "run": run(), "wind": [Pose(lean=-.5, legs=((.4, .3), (-.5, .2)), arm=1.9, elbow=.7, back_arm=-1)], "stab": [Pose(bob=1, lean=1.1, legs=((.9, .5), (-1.0, .2)), arm=1.55, elbow=0, back_arm=-1.2, flare=3)], "hurt": HURT},
        "ines": {"idle": idle(), "run": run(), "jump": JUMP, "fall": FALL, "wind": [Pose(lean=-.6, legs=((.5, .3), (-.5, .2)), arm=2.7, elbow=.5, back_arm=-1.2, flare=1)], "stab": [Pose(bob=2, lean=1.4, legs=((1.1, .6), (-1.2, .3)), arm=1.55, elbow=0, back_arm=-1.4, flare=4)], "throw": THROW, "write": [Pose(arm=1.2, elbow=1.5, back_arm=.8, bob=b) for b in (0, .6)], "tired": [Pose(crouch=4, lean=.4, arm=.3, blink=b) for b in (False, True)]},
        "gully": {"idle": idle(), "run": run(), "jump": JUMP, "fall": FALL, "wind": [Pose(crouch=4, lean=-.4, arm=2.2, elbow=.5, back_arm=-1)], "stab": [DASH[0]], "tired": [Pose(crouch=4, lean=.4, arm=.3, blink=b) for b in (False, True)]},
        "tallyman": {"idle": idle(), "run": run(), "throw": THROW, "hurt": HURT},
        "feller": {"idle": idle({"tool": 2.8}), "run": run(), "wind": [replace(SLASH[0], tool=3.9)], "empty": [Pose(arm=1.5, elbow=.2, bob=b) for b in (0, .5)], "raise": [SLASH3[0]], "stuck": [replace(SLASH3[3], tool=.5), replace(SLASH3[3], tool=.5, bob=3.6)], "hurt": HURT},
        "hackett": {"idle": idle({"tool": 2.8}), "run": run(), "wind": [SLASH[0]], "empty": [Pose(arm=1.5, elbow=.2, bob=b) for b in (0, .5)], "raise": [SLASH3[0]], "stuck": [SLASH3[3], replace(SLASH3[3], bob=3.6)], "swing": SWING, "jump": JUMP, "fall": FALL, "tired": [Pose(crouch=4, lean=.6, arm=.4, tool=.3, blink=b) for b in (False, True)]},
        "cardo": {"idle": idle({"tool": .15}), "run": run(), "wind": [Pose(bob=2, lean=-.7, legs=((.6, .5), (-.5, .3)), arm=.8, elbow=.4, tool=.6, flare=1)], "charge": [Pose(bob=2, lean=1.7, legs=((a, .6), (-a, .4)), arm=-1, elbow=.3, back_arm=-1.2, flare=4) for a in (1.0, -.8)], "plant": [Pose(lean=.6, legs=((.6, .4), (-.4, .2)), arm=1, elbow=0, tool=.3, bob=b) for b in (0, .6)],
                  "throw": THROW, "guard": [Pose(arm=1.9, elbow=.5, back_arm=1.7, tool=2.2, legs=((.4, .3), (-.4, .2)), bob=b) for b in (0, .5)], "jump": JUMP, "fall": FALL, "tired": [Pose(crouch=4, lean=.5, arm=.4, blink=b) for b in (False, True)], "stun": [Pose(crouch=3, lean=-.6, arm=1.2, back_arm=.9, blink=True, bob=b) for b in (0, .8)]},
        "mabel": {"idle": idle(), "run": run(), "call": [Pose(arm=2.7, elbow=.3, back_arm=.6, bob=b) for b in (0, -.6)], "aim": [Pose(lean=-.3, legs=((.4, .3), (-.4, .2)), arm=1.5, elbow=.2)], "shoot": [Pose(lean=-.4, legs=((.5, .3), (-.5, .2)), arm=1.57, elbow=0, bob=b) for b in (0, .6)],
                  "shut": [Pose(crouch=6, lean=.9, arm=.6, elbow=1.2, bob=b) for b in (0, .8)], "leap": JUMP, "open": [Pose(crouch=3, lean=-.5, arm=1.4, back_arm=1.1, blink=True, bob=b) for b in (0, .8)]},
        "grit": {"idle": idle({"tool": 2.9}), "listen": [Pose(crouch=4, lean=.9, arm=.5, elbow=1.9, back_arm=-.3, bob=b) for b in (0, .5)], "run": run(), "raise": [SLASH3[0]], "swing": [SLASH3[2], SLASH3[3]], "plant": [Pose(crouch=5, lean=1, arm=.5, elbow=0, bob=b) for b in (0, .8)], "plant2": [Pose(crouch=2, lean=-.4, arm=1.9, elbow=.5, back_arm=1.2, bob=b) for b in (0, .5)],
                 "ears": [Pose(crouch=5, lean=.5, arm=2.4, elbow=1.1, back_arm=2.3, blink=True, bob=b) for b in (0, .9)], "tired": [Pose(crouch=4, lean=.5, arm=.3, blink=b) for b in (False, True)]},
        "basalto": {"idle": idle({"tool": 2.8}), "run": run(), "brace": [Pose(crouch=4, lean=1.2, arm=-.8, elbow=.2, back_arm=-1, bob=b) for b in (0, .8)], "rush": [Pose(bob=3, lean=1.9, legs=((a, .6), (-a, .4)), arm=-1.1, elbow=.2, back_arm=-1.3, flare=4) for a in (1.0, 0, -.9, 0)], "raise": [SLASH3[0]], "slam": [SLASH3[2], SLASH3[3]],
                    "feel": [Pose(crouch=6, lean=1.1, arm=.3, elbow=0, back_arm=-.6, bob=b) for b in (0, .7)], "lost": [Pose(lean=l, arm=1.2, elbow=.8, back_arm=.9) for l in (-.5, .5)], "dizzy": [Pose(crouch=4, lean=-.5, arm=1.1, back_arm=.9, blink=True, bob=b) for b in (0, .9)], "fallen": [Pose(crouch=8, lean=.8, arm=.2, elbow=.2, bob=b, blink=b > 0) for b in (0, .6)]},
        "vera": {"idle": idle(), "run": run(), "sign": [Pose(arm=1.6, elbow=1.2, back_arm=1.5, bob=0), Pose(arm=2.4, elbow=.4, back_arm=1.2, bob=.3), Pose(arm=1.1, elbow=1.7, back_arm=2.1, bob=0), Pose(arm=1.9, elbow=.1, back_arm=1.6, bob=.3)]},
        "timo": {"idle": idle(), "run": run(), "sign": [Pose(arm=1.6, elbow=1.2, back_arm=1.5, bob=0), Pose(arm=2.4, elbow=.4, back_arm=1.2, bob=.3), Pose(arm=1.1, elbow=1.7, back_arm=2.1, bob=0), Pose(arm=1.9, elbow=.1, back_arm=1.6, bob=.3)], "shout": [Pose(bob=-1, lean=-.5, arm=2.8, elbow=.2, back_arm=-2.7, legs=((.4, .2), (-.4, .2))), Pose(bob=0, lean=-.6, arm=3, elbow=.1, back_arm=-2.9, legs=((.4, .2), (-.4, .2)))]},
        "varga": {"idle": idle({"tool": .15}), "run": run(), "raise": [Pose(lean=-.5, legs=((.4, .3), (-.5, .2)), arm=2.8, elbow=.3, back_arm=-1, tool=3.2)], "swing": [Pose(bob=1, lean=1, legs=((.8, .5), (-.9, .2)), arm=1.5, elbow=0, back_arm=-1.2, tool=1.7, flare=3)],
                  "flick": [Pose(arm=1.7, elbow=.9, back_arm=-.6, tool=.4, bob=b) for b in (0, .5)], "shoot": [Pose(lean=-.3, legs=((.4, .3), (-.4, .2)), arm=1.57, elbow=0, tool=1.6, bob=b) for b in (0, .6)], "tired": [Pose(crouch=4, lean=.5, arm=.4, tool=.3, blink=b) for b in (False, True)], "fallen": [Pose(crouch=8, lean=.7, arm=1.1, elbow=.6, back_arm=1.4, blink=b, bob=1) for b in (False, False, True)]},
    }
    if bronya_only:
        look = Look("#F1C9B3", "#F1C9B3", "#344678", pants="#34334F",
                    boots="#30334E", eye="#778FAF", ears="none", muzzle=0,
                    tail="none", trim="#D5DCEF", coat_len=5, bronya=True)
        sets["rook"]["sit"] = patient_sets()["gowned"]["sit"]
        out = {}
        for anim, poses in sets["rook"].items():
            for i, pose in enumerate(poses):
                outfit = replace(look, maul=True) if anim == "hammer" else look
                out[f"bronya/{anim}/{i}"] = framed(outfit, pose, 1)
        for i in range(4):
            out[f"bronya/roll/{i}"] = rolled("#B9BBD1", "#344678", "#D5DCEF", i)
        return out
    patients = patient_sets()
    sets |= patients
    sets |= noon_sets()
    sets |= hull_sets()
    for name, moves in ledger_sets().items():
        sets[name] = {"idle": idle(), **sets.get(name, {}), **moves}
    sets["stranger"] = {"idle": idle(), "run": run()}
    sets["moss"] = {**sets.get("moss", {"idle": idle()}), "run": run()}
    sets["aldric"] = {"idle": idle(), "walk": walk()}
    sets["ines"]["sit"] = patients["gowned"]["sit"]
    sets["tallyman"]["sit"] = patients["gowned"]["sit"]
    sets["pip"] = {**sets.get("pip", {"idle": idle()}), "run": run(), "read": noon_sets()["nela"]["read"]}
    # Con bata hace todo lo que hace siempre.
    sets["gowned"] = {**sets["miri"], **patients["gowned"]}
    sets["rook"]["sit"] = patients["gowned"]["sit"]
    for name in LOOKS:
        # El Senescal usa siempre la lámina de su pelea (src/data/bodies.ts). Su ficha queda por el retrato antiguo.
        if name != "varro":
            sets.setdefault(name, {"idle": idle()})
    out = armed_frames()
    for name, animations in sets.items():
        for anim, poses in animations.items():
            for i, pose in enumerate(poses):
                look = replace(look_of(name), maul=True) if name == "rook" and anim == "hammer" else look_of(name)
                image = framed(look, pose, SIZES.get(name, 1))
                if name in ("lia", "moss", "beto", "yema", "tita") and Canvas.style == "classic":   # Son niños: misma figura, más pequeña.
                    small = image.resize((W * 3 // 4, H * 3 // 4), 0)
                    image = image.copy()
                    image.paste((0, 0, 0, 0), (0, 0, W, H))
                    image.paste(small, (W // 8, H - H * 3 // 4 - 1))
                out[f"{name}/{anim}/{i}"] = image
    for i in range(4):
        out[f"rook/roll/{i}"] = rolled(LOOKS["rook"].fur, LOOKS["rook"].scarf, LOOKS["rook"].belly, i)
        gully = look_of("gully")
        out[f"gully/roll/{i}"] = rolled(gully.fur, gully.coat, gully.belly, i)
        mabel = look_of("mabel")
        out[f"mabel/ball/{i}"] = rolled("#8A7A68", mabel.coat, mabel.fur, i)
    return out | gel_frames(out)


#: Los cuerpos de Rook que copia Muestra Nueve, y con qué nombre.
COPIES = {"rook/idle": "idle", "rook/run": "run", "rook/jump": "jump", "rook/fall": "fall", "rook/dash": "dash", "rook/slash": "slash", "rook/slash2": "slash2", "rook/slash3": "slash3",
          "rook/shoot": "shoot", "spear/stab": "pierce", "maul/swing": "pound"}


def gel(image: Image.Image) -> Image.Image:
    """El mismo dibujo, hecho de gel: conserva la luz y pierde los colores."""
    px = np.array(image).astype(float)
    light = (px[..., :3] @ (.3, .59, .11) / 255)[..., None]
    px[..., :3] = np.clip((22, 74, 84) + (np.array((206, 252, 240)) - (22, 74, 84)) * np.clip(light * 1.25, 0, 1), 0, 255)
    return Image.fromarray(px.astype(np.uint8), "RGBA")


def puddle(i: int) -> Image.Image:
    """Sin forma: un charco que se acuerda de dos orejas."""
    c = Canvas(W, H)
    s = (0, 2, 4, 2)[i % 4]
    c.part([ell(W / 2, 54, 20 - s, 8 + s * .8), ell(W / 2 + 2, 48 - s, 11, 8 + s)], "#7AD8CC", shade=4)
    for x in (-5, 6):
        c.part([poly((W / 2 + x - 4, 42 - s), (W / 2 + x, 30 - s * 2), (W / 2 + x + 4, 42 - s))], "#7AD8CC", shade=1)
    c.flat([ell(W / 2 - 7, 48, 3, 2), ell(W / 2 + 10, 54, 2, 1.4)], "#E8FFFA")
    return c.outline().image()


def gel_frames(frames: dict) -> dict:
    out = {f"nine/melt/{i}": puddle(i) for i in range(4)}
    for name, image in frames.items():
        source, _, i = name.rpartition("/")
        if source in COPIES:
            out[f"nine/{COPIES[source]}/{i}"] = gel(image)
    return out


if __name__ == "__main__":
    frames = people_frames()
    pick = [k for k in frames if k.startswith("rook/")] + [k for k in frames if k.startswith("miri/")] + \
           [k for k in frames if k.endswith("idle/0")] + [k for k in frames if k.startswith("tallyman/throw")]
    cols = 14
    sheet = Image.new("RGBA", (cols * W, (len(pick) // cols + 1) * H), (92, 80, 110, 255))
    for i, key in enumerate(pick):
        sheet.alpha_composite(frames[key], (i % cols * W, i // cols * H))
    sheet.resize((sheet.width * 2, sheet.height * 2), 0).save("/tmp/people.png")
