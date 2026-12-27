"""Lo que comparten los retratos: ojos dibujados a mano, narices, bocas, bigotes y hombros. Lo demás es de cada personaje."""
import numpy as np

from brush import Portrait, curve, hexa, oval, ramp, ribbon

DARK = "#24121E"

#: K pestaña, k párpado, W blanco, S blanco en sombra, D iris oscuro, I iris, L iris claro, P pupila, G brillo.
EYES = {
    "sly": (["...KKKKKK..", ".KKKKKKKKK.", "KKDDDIIDKKK", "KWDGPPIIWK.", ".SLIPPIIW..", "..LLIIL....", "...kkkk...."],
            ["..KKKK.", "KKKKKKK", "KGDIDK.", "WIPPIW.", ".LPPL..", ".LIL...", ".kkk..."]),
    "big": (["....KKKKKK...", "..KKKKKKKKKK.", ".KKKSSSSSSKKK", "KKSSDDDDDDSKK", "K.WDGGDDDDWK.", "..WDGGPPPDWK.", "..WDDPPPPDW..", "..WIIPPPPIW..", "..WIIIPPIIW..", "..SLLIIILLS..", "...WLLLLLW...", "....kkkkk...."],
            ["...KKKKK.", ".KKKKKKKK", "KKSSSSSKK", "KSDDDDDSK", ".WGGDDDW.", ".WGGPPDW.", ".WDPPPDW.", ".WIPPPIW.", ".WIIPIIW.", ".SLLILLS.", "..WLLLW..", "...kkk..."]),
    "keen": (["....KKKKKK..", "..KKKKKKKKK.", ".KKSDDDDDKKK", "KKWWDGPPDWK.", "K.WWIGPPIW..", "..SWIPPPIW..", "...SLIILS...", "....kkkk...."],
             ["..KKKKK", "KKKKKKK", "KSDDDK.", ".WGPDW.", ".WIPIW.", ".SLPLS.", "..LLL..", "..kk..."]),
    "stern": (["KKK........", "KKKKKKK....", ".KKKKKKKKK.", "..SDDDDDKKK", "..WIGPPIWK.", "...LIPPIS..", "....LLLk...", "....kk....."],
              ["......K", "...KKKK", ".KKKKK.", "KSDDDK.", ".WGPIW.", ".SLPLS.", "..LLk..", "......."]),
    "kind": (["...kkkkk...", ".KKKKKKKK..", "KKkkkkkkKK.", "K.SDDDDSkK.", "..WDGPPDW..", "..WIPPPIW..", "...LIIIL...", "...kkkkk...", "..........."],
             [".kkkk..", "KKKKKK.", "KkkkkKK", ".SDDDS.", ".WGPDW.", ".WIPIW.", "..LIL..", "..kkk.."]),
    "tired": (["..kkkkkk...", ".KKKKKKKK..", "KKkkkkkkKK.", ".KkkkkkkkK.", "..SDPPPDW..", "..SIPPPIW..", "...LLLL....", "..k....k...", "...kkkk...."],
              [".kkkk..", "KKKKKK.", "KkkkkKK", ".kkkkk.", ".SPPDS.", ".SPPIS.", "..LLL..", ".k...k.", "..kkk.."]),
    "small": ([".KKKKK.", "KKKKKKK", "KWDGPDK", ".WIPPIW", "..LIIL.", "..kkk.."],
              [".KKKK", "KKKKK", "KDGPK", ".IPPW", ".LIL.", "..k.."]),
    "goat": (["...KKKKKK..", ".KKKKKKKKK.", "KKkkkkkkkKK", "K.SDDDDDDS.", "..WIIIIIIW.", "..WPPPPPPW.", "...LIIIIL..", "...kkkkkk.."],
             ["..KKKK.", "KKKKKKK", "KkkkkkK", ".SDDDS.", ".WIIIW.", ".WPPPW.", "..LIL..", "..kkk.."]),
    "bead": ([".KKKK.", "KPPPPK", "KPGPPK", "KPPPIK", ".KIIK.", "......"], [".KKK.", "KPPPK", "KGPPK", "KPPIK", ".KKK.", "....."]),
    "bird": (["..KKKK..", ".KIIIIK.", "KIDDDDIK", "KIDGPPIK", "KIDPPPIK", ".KIIIIK.", "..KKKK.."], ["..KKK.", ".KIIIK", "KIDDDK", "KIGPPK", "KIPPPK", ".KIIK.", "..KK.."]),
    "shut": (["...........", "...........", "K.........K", "KK.......KK", ".KKK...KKK.", "...KKKKK...", ".....K....."],
             [".......", ".......", "K.....K", "KK...KK", ".KKKKK.", "...K...", "......."]),
    "glad": (["...........", "...KKKKK...", ".KKKKKKKKK.", "KKK.....KKK", "KK.......KK", "K..........", "..........."],
             [".......", "..KKK..", ".KKKKK.", "KK...KK", "K.....K", ".......", "......."]),
}


def lashes(p: Portrait, near, far, up=True, color="#24121E"):
    """Ojos cerrados: dos arcos. Hacia arriba, de alegría; hacia abajo, de alivio o de sueño."""
    for (x, y), w in zip((near, far), (11, 9)):
        bend = -3.4 if up else 2.6
        p.ink([(x, y + 4), (x + w * .5, y + 4 + bend), (x + w, y + 4)], (.5, 1.1, .4), color)
        p.ink([(x, y + 4), (x - 1.4, y + (5 if up else 2.6))], (.5, .3), color)


def tear(p: Portrait, x, y, long=9):
    """Una lágrima que ya bajó por la mejilla."""
    for i in range(long):
        p.dot(x, y + i, "#BFE6F4" if i % 3 else "#E8F8FF")
    p.dot(x - 1, y + long, "#8CC8E4", 3, 2)
    p.dot(x, y + long, "#FFFFFF")


def blush(p: Portrait, face, *spots, color="#EBAE98"):
    for x, y, rx in spots:
        p.fill(oval(x, y, rx, rx * .5), color, .45, face)


def eyes(p: Portrait, style: str, near, far, iris: str, lid, white="#FFF4E4"):
    """Los dos ojos. `near` y `far` son la esquina de arriba a la izquierda; `far` puede faltar si no se ve."""
    tones, skin = ramp(iris), ramp(lid)
    colors = {"K": DARK, "k": skin[0], "W": white, "S": "#D6BDC0", "D": tones[0], "I": tones[3], "L": tones[5], "P": "#1C0E1A", "G": "#FFFFFF"}
    for rows, at in zip(EYES[style], (near, far)):
        if at:
            p.map(*at, rows, colors)


def line(p: Portrait, points, color):
    """Línea de un pixel que puede salirse de la silueta: bigotes, cejas finas, hilos."""
    path = curve(*points, closed=False, step=.4)
    for x, y in dict.fromkeys((int(round(x)), int(round(y))) for x, y in path):
        p.dot(x, y, color)


def whiskers(p: Portrait, x, y, long, color="#FFF6E6", n=3, up=-.18, spread=.24, side=1):
    for i in range(n):
        a = up + i * spread
        line(p, [(x, y + i * 2), (x + side * long * .6, y + i * 2 + a * long * .45), (x + side * long, y + i * 2 + a * long * 1.1 + 1)], color)


def nose(p: Portrait, x, y, rx=3.4, ry=2.6, color="#3A2026", tilt=8):
    p.part(oval(x, y, rx, ry, tilt), color, depth=3, line=.6, cast=0)
    shine = ramp(color)[5]
    p.dot(x - rx * .3, y - ry * .7, shine, max(1, int(rx * .7)), 1)


def brow(p: Portrait, points, color, width=.9):
    p.fill(ribbon(points, (.35, width, width * .8, .3)), color, .3)


def mouth(p: Portrait, tip, corner, mood="flat", color="#4A3034", width=.55):
    """
    Boca cerrada, de la nariz (`tip`) a la comisura. Casi todos la llevan recta o caída: en Ferralia falta de todo.
    Sonríe quien tiene un motivo, y esa boca se dibuja a mano en su retrato.
    """
    (x0, y0), (x1, y1) = tip, corner
    drop = {"flat": .5, "down": 2.2}[mood]
    p.ink([(x0, y0), (x0 - (x0 - x1) * .2, y1 - 1), (x0 - (x0 - x1) * .62, y1 - .6 - drop * .2), (x1, y1 - 1 + drop)], (width * .8, width, width, .25), color)


def worried(p: Portrait, near, far, color, width=.9):
    """Cejas de preocupación: suben hacia el centro de la cara. `near` y `far` son el punto más alto de cada una."""
    (nx, ny), (fx, fy) = near, far
    brow(p, [(nx - 11, ny + 4.6), (nx - 6, ny + 2.4), (nx, ny)], color, width)
    brow(p, [(fx, fy), (fx + 4, fy + 1.4), (fx + 8, fy + 4)], color, width * .85)


def bags(p: Portrait, *eyes_at, amount=-.3, clip=None):
    """Ojeras: una sombra corta bajo cada ojo. Cada punto es (x, y, ancho)."""
    for x, y, wide in eyes_at:
        p.light(ribbon([(x, y), (x + wide * .5, y + 1.6), (x + wide, y + .2)], (.3, .8, .3)), amount, .3, clip)


def grime(p: Portrait, clip, *spots, amount=-.26):
    """Hollín o barro seco: manchas de (x, y, ancho, alto, giro)."""
    for x, y, rx, ry, tilt in spots:
        p.light(oval(x, y, rx, ry, tilt), amount, .8, clip)
        p.light(oval(x + rx * .7, y - ry * .8, rx * .4, ry * .5, tilt), amount * .7, .3, clip)


def patch(p: Portrait, x, y, w, h, color, thread="#E8D8B0"):
    """Parche cosido sobre la ropa."""
    p.part(curve((x, y, 1), (x + w, y + 1, 1), (x + w - 1, y + h, 1), (x + 1, y + h - 1, 1)), color, depth=2, line=.6, cast=.1)
    for i in range(1, int(w), 3):
        p.dot(x + i, y - 1, thread, 1, 2)
        p.dot(x + i, y + h - 1, thread, 1, 2)


def shoulders(p: Portrait, color, top=66, left=0, right=80, slope=8, **kw):
    """Espalda y pecho en tres cuartos, hasta el borde de abajo."""
    return p.part(curve((left - 6, 90, 1), (left, top + slope + 4), (left + 12, top + 3), (28, top - 2), (52, top - 2), (right - 14, top + 3), (right - 2, top + slope + 4), (right + 6, 90, 1)), color, depth=12, **kw)


def collar(p: Portrait, color, trim=None, y=66, x=44, wide=17):
    """Cuello de abrigo con solapas, y su broche si lleva."""
    p.part(curve((x - wide, y - 3), (x - wide + 5, y - 8), (x - 4, y + 5), (x - 2, y + 16, 1), (x - 12, y + 10), (x - wide - 1, y + 4)), color, depth=5)
    p.part(curve((x + wide - 3, y - 6), (x + wide, y - 1), (x + wide - 2, y + 8), (x + 5, y + 14, 1), (x + 1, y + 6), (x + 8, y)), color, depth=5)
    if trim:
        p.part(oval(x + 1, y + 7, 3, 3), trim, depth=3, line=.7)


def stitch(p: Portrait, points, color, gap=3):
    """Costura a la vista."""
    path = curve(*points, closed=False, step=1)
    for i in range(0, len(path) - 1, gap):
        p.dot(path[i][0], path[i][1], ramp(color)[4] if isinstance(color, str) else color)


def shade(color, k) -> str:
    """El mismo color, más claro (k > 1) o más oscuro."""
    return "#%02X%02X%02X" % tuple(int(v) for v in np.clip(hexa(color) * k, 0, 255))
