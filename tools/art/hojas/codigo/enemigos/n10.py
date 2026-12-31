"""Los dieciséis que caminan como Rook: mismo esqueleto y mismas poses, dibujo nuevo de perfil."""
from dataclasses import replace
from lindo import *
import people
from people import W, H, CX, FLOOR, leg_points
MODS = ['people']
WOOD, STEEL, GOLD, BONE = "#8A5A3A", "#8A94AC", "#E0A83C", "#EADCC0"
R = lambda c: rgb(c) if isinstance(c, str) else c


def plano(q):
    out = []
    for a in q if isinstance(q, (list, tuple)) and not (len(q) and isinstance(q[0], str)) else [q]: out += plano(a) if isinstance(a, list) else [a]
    return out
class Lienzo(Canvas):
    def mask(s, shapes): return super().mask(plano(shapes))


class G:
    """Lienzo corrido al centro de la cabeza, con ojos y puntos en pixeles de verdad."""
    def __init__(s, c, x, y, pose): s.c, s.x, s.y, s.pose = c, x, y, pose
    def mv(s, q):
        out = []
        for a in q:
            if isinstance(a, list): out += s.mv(a)
            elif a[0] == "poly": out.append(poly(*((u + s.x, v + s.y) for u, v in a[1])))
            elif a[0] == "ell": out.append(ell(a[1] + s.x, a[2] + s.y, *a[3:]))
            else: out.append(cap(a[1] + s.x, a[2] + s.y, a[3] + s.x, a[4] + s.y, *a[5:]))
        return out
    def part(s, color, *q, **k): return s.c.part(s.mv(q), color, **k)
    def flat(s, color, clip, *q): return s.c.flat(s.mv(q), color, clip)
    def on(s, color, i, clip, *q): return s.c.on(color, i, clip, *s.mv(q))
    def at(s, x, y): return int(round((s.x + x) * s.c.k)), int(round((s.y + y) * s.c.k))
    def px(s, x, y, color, dx=0, dy=0, w=1, h=1):
        X, Y = s.at(x, y); X += dx; Y += dy; s.c.px[max(Y, 0):max(Y + h, 0), max(X, 0):X + w] = (*R(color), 255)
    def eye(s, x, y, iris, fur, w=4, h=4, brow=0, lash=False, white="#FFF6E4", heavy=False, shut=None, pupil=INK):
        """Ojo de perfil: párpado oscuro, blanco atrás, iris en dos tonos y brillo. `brow`: 1 severa, -1 alta, 0 nada."""
        t, d = ramp(iris), lambda dx, dy, col, a=1, b=1: s.px(x, y, col, dx, dy, a, b)
        if s.pose.blink if shut is None else shut:
            d(-1, h - 2, INK); d(0, h - 1, INK, w); d(w, h - 2, INK)
            if lash: d(-2, h - 3, INK)
            return
        d(-1, -1, INK, w + 2); d(-1, 0, INK, 1, h - 1); d(w, 0, INK, 1, h - 1)
        d(0, 0, white, w, h); d(w - 3, 0, t[2], 3, h); d(w - 3, h - 1, t[4], 3); d(w - 2, 0, pupil, 1 + (w > 4), h - 1); d(w - 3, 0, "#FFFFFF")
        if heavy: d(0, 0, ramp(fur)[2], w); d(0, 1, INK, w)
        if lash: d(-2, -2, INK); d(-2, -1, INK)
        b = ramp(fur)[0]
        if brow == 1: d(-1, -3, b, 2); d(1, -2, b, w)
        elif brow == 2: d(-2, -4, b, 3, 2); d(1, -3, b, 3, 2); d(w - 1, -2, b, 3, 2)
        elif brow == -1: d(0, -3, b, w)
    def ear(s, x, y, r, fur, inner="#E89A90", tilt=0):
        m = s.part(fur, ell(x, y, r, r * 1.06)); s.flat(ramp(inner)[3], m, ell(x + .5 + tilt, y + .5, r * .62, r * .7)); s.flat(ramp(inner)[2], m, ell(x + .2 + tilt, y + r * .5, r * .5, r * .3)); return m
    def nose(s, x, y, color="#2A1A26", rx=1.8, ry=1.4):
        s.part(color, ell(x, y, rx, ry), shade=0, line=1); s.px(x - .5, y - ry * .5, "#FFFFFF" if ramp(color)[3][0] > 150 else "#8A7C94")


# ------------------------------------------------------------------ cabezas
def rat(g, L, crown=False):
    f, b, e = L.fur, L.belly, g.pose.ears
    g.ear((7 if crown else 3.6) - e, -8.8 + abs(e), 3.5, f)
    m = g.part(f, loop((-7.8, 2.4), (-7.4, -3.6), (-3, -7.6), (2.4, -7.4), (6, -4.4), (9.6, -1.2), (14.2, 1.2), (14.8, 2.8), (12.4, 4.6), (7, 6.2), (1, 7.8), (-5, 7), n=5), shade=3)
    g.on(b, 3, m, loop((4.6, 3), (8, .8), (14, 1.4), (16, 4), (8, 8), (1, 9), (0, 6))); g.on(b, 2, m, loop((2, 6.4), (8, 5), (12.6, 3.8), (13, 6), (4, 9), (0, 9)))
    g.on(f, 4, m, cur([(1, -5.8, .7), (5, -3.6, .7), (9, -.4, .5)]))
    g.flat(INK, m, cur([(6, 5, .45), (9, 5, .5), (12.6, 3.2, .45)])); g.px(10, 5, "#FFC83C" if crown else "#F6EAD8", 0, 0, 1 + (g.c.k > 1), 2)
    g.nose(14.7, 1.4, "#E88A92", 1.5, 1.4)
    g.eye(5.4, -3, L.eye, f, 3, 3, brow=1)
    if crown:   # corona torcida
        c = g.part(GOLD, poly((-3.4, -8.4), (-5, -15.4), (-1.6, -12.2), (.6, -17.4), (3.2, -12.2), (7, -14.6), (6, -7), (2, -6.4)), shade=2)
        g.on(GOLD, 5, c, cap(-3, -9.8, 5.6, -8.4, .4)); g.on(GOLD, 2, c, cap(-3, -7.4, 6, -6.2, .7)); g.px(1, -10.4, "#D83E4A", 0, 0, 2, 2); g.px(-2.4, -10.8, "#3EC0A0"); g.px(4.8, -9.6, "#3EC0A0")
    else:
        h = L.hat; c = g.part(h, loop((-7, -5.4), (-8.6, -9), (-4, -11.6), (3, -11), (7, -7.6), (6.6, -5.2), (0, -5.4), n=5), shade=2); g.on(h, 2, c, cap(-8, -5.8, 7, -5.4, .9)); g.on(h, 4, c, cap(-4, -10, 1, -10, .5))
        g.part(h, cur([(4, -5.6, 1), (7.6, -5, 1), (11, -4, .6)]), light=1, shade=0); g.px(1.4, -9.6, GOLD, 0, 0, 2, 2)
    g.ear(-6.4 - e, -7 + abs(e), 4.6, f)
    if crown: X, Y = g.at(-10.8, -8.8); g.c.px[Y - 1:Y + 1, X - 1:X + 2] = 0; g.c.px[Y + 1, X:X + 2] = (*INK, 255); g.c.px[Y - 1:Y + 1, X + 2] = (*INK, 255)

def collector(g, L): rat(g, L)
def rattigan(g, L): rat(g, L, True)

def helmet(g, color, brim=(-10, 11.6), top=-14.6, back=-8.6, y=-5.4, ribs=True):
    m = g.part(color, loop((back, y), (back + .6, y - 5), (back + 4.6, top + .8), (1, top), (6, top + 2), (8.6, y - 3.6), (9, y), n=6), shade=3)
    if ribs: g.on(color, 2, m, cur([(-3, y, .5), (-3.4, y - 5, .5), (-1.6, top + 1, .4)]), cur([(4, y, .5), (4.4, y - 4, .5), (3, top + 1, .4)])); g.on(color, 5, m, cap(-1.4, top + 2, 1.6, top + 2, .6))
    b = g.part(color, cur([(brim[0], y + .6, 1.1), (0, y - .2, 1.3), (brim[1], y + .5, .9)]), shade=1); g.on(color, 4, b, cap(brim[0] + 1, y, brim[1] - 1, y - .3, .4)); return m

def feller(g, L):   # perro mapache: antifaz y hocico claro
    f, b = L.fur, "#F0E6DA"
    m = g.part(f, loop((-8, 1.6), (-8, -5), (-2, -8.4), (4, -7.4), (7.6, -3.4), (11.6, -.2), (13, 1.8), (11.4, 4.6), (6, 7), (0, 8.2), (-5.6, 6.6), n=5), shade=3)
    g.on(b, 3, m, loop((3.6, 3.2), (8, .2), (13, 0), (14, 4), (8, 8.4), (0, 9.6), (-1, 6.8))); g.on(b, 2, m, loop((1, 7.4), (7, 5.4), (12, 4), (12, 7), (4, 10), (-1, 9)))
    g.on("#352A36", 3, m, loop((1, -2.6), (5, -5), (8.4, -3), (9, 0), (5, 2), (.6, 4.8), (-1.4, 3))); g.on(b, 4, m, cur([(1.4, -5, .7), (5, -5.8, .7), (7, -5, .5)]))
    g.flat(INK, m, cur([(6.4, 5.2, .4), (9, 4.6, .45), (11.6, 3.4, .4)])); g.nose(12.4, .6, rx=1.7, ry=1.4)
    g.eye(4.4, -2.8, L.eye, "#352A36", 4, 3)
    g.part(f, poly((-7, 1), (-9.4, 6.4), (-5.6, 5.6), (-5, 9.4), (-1, 6), (-2, 2)), shade=1, line=0)
    helmet(g, L.hat); g.ear(-8, -3.4 + abs(g.pose.ears), 2.8, f)

def brakk(g, L):
    f, b = L.fur, L.belly
    m = g.part(f, loop((-9, 1), (-9, -5), (-3, -8.6), (4, -7.8), (7.4, -4), (11.2, -2.6), (13, -.4), (13, 3.4), (10.6, 6.6), (4, 8.6), (-3, 9.2), (-8, 6.4), n=5), shade=4)
    z = g.on(b, 3, m, loop((5, 2), (6.6, -1.6), (11, -3.4), (14.4, -1), (14, 5), (10, 8), (5, 7))); g.on(b, 2, m, loop((5, 5.4), (10, 5), (13.4, 3.4), (13, 7), (8, 9), (4, 8))); g.on(b, 4, m, cap(8, -1.6, 9.6, -2, .7))
    g.part("#2A1A26", ell(12.4, -1.2, 2.1, 1.7), shade=1, light=1); g.flat(INK, m, cur([(6.4, 6, .45), (8.6, 4.4, .5), (12.6, 4.2, .5)])); g.px(8, 3, "#F6EAD0", 0, 0, 2, 2)
    g.on(f, 2, m, loop((-9, 2), (-5, 5), (2, 7.6), (3, 10), (-8, 9))); g.on("#D88A78", 3, m, cur([(1, -4.6, .5), (.2, -1, .5), (1.2, 3.6, .4)]))
    g.eye(3.4, -2.2, L.eye, f, 4, 3, brow=1)
    h = helmet(g, L.hat, (-11, 12), -15.4, -9.4)
    s = g.part("#4A5068", poly((-.6, -14), (4.8, -14.2), (5, -9.8), (2.2, -7.4), (-.4, -9.6)), shade=1); g.px(1.2, -12.4, BONE, 0, 0, 1, 4); g.px(3.2, -12.4, BONE, 0, 0, 1, 4)
    g.ear(-8.4, -2.8 + abs(g.pose.ears), 3.2, f, "#A87060")

def ossia(g, L):
    f, b, e = L.fur, "#FBE8CC", g.pose.ears
    def ear(x, y, back):
        m = g.part(f, loop((x - 3, y + 3), (x - 3.2 - e, y - 4), (x - 1.6 - e * 2, y - 10), (x + 2 - e, y - 4), (x + 3, y + 3), n=4), shade=2)
        if not back: g.flat(ramp("#F0B0A0")[3], m, loop((x - 1, y + 2), (x - 1 - e, y - 3), (x - 1 - e * 1.6, y - 6), (x + 1, y - 2), (x + 1.4, y + 2)))
        g.part("#241A2A", cur([(x - 1.6 - e * 1.6, y - 7.6, 1.1), (x - 2 - e * 2, y - 11, .9), (x - 4 - e * 3, y - 14.6, .3)]), shade=0, light=0)
    ear(4.6, -8, True)
    m = g.part(f, loop((-7.8, 1.6), (-7.4, -4.8), (-2, -8.6), (3.6, -7.8), (7.2, -3.8), (10.4, .2), (11, 2.6), (8, 5.4), (3, 7.4), (-3, 7.6), n=5), shade=3)
    g.on(b, 3, m, loop((3.6, 4), (6.4, 1), (10.6, 1), (10, 6), (4, 8.6), (0, 8.4))); g.on(b, 4, m, cur([(5.4, -5, .6), (7, -3.6, .5)])); g.on(f, 2, m, loop((-8, 2), (-4, 5), (0, 6.6), (-1, 9), (-8, 8)))
    g.on("#3A2230", 2, m, cur([(5, 1.6, .4), (4.4, 4, .4)])); g.nose(10.7, 1, "#8A3A44", 1.1, .9); g.flat(ramp("#8A2A3A")[2], m, cur([(6.8, 4.4, .4), (8.8, 3.8, .4)]))
    g.eye(3.4, -2.6, L.eye, f, 4, 4, lash=True)
    X, Y = g.at(3.4, -2.6)   # monóculo
    for dx, dy in ((0, 5), (1, 5), (2, 5), (3, 5), (-1, 4), (4, 4)): g.c.px[Y + dy, X + dx] = (*R("#F6CC5C"), 255)
    for i in range(3): g.px(3.4, -2.6, "#F6CC5C", -2 - i // 2, 5 + i * 2)
    ear(-4.2, -7, False)
    g.part(f, poly((-6.6, 1), (-9.6, 5), (-6.4, 5), (-7, 8.6), (-2.4, 6.4), (-3, 2)), shade=1, line=0)

def ines(g, L):
    f, b, e = L.fur, "#F2EEF4", g.pose.ears
    m = g.part(f, loop((2.4, -5), (3.6, -11), (8, -13.4), (12, -11), (14, -7 + e * 2), (11, -7.4), (7.6, -9), (6.4, -4), n=4), shade=2); g.on("#E8A8B4", 3, m, cur([(8, -11.4, .7), (11, -10, .7), (12.4, -8.4, .4)]))
    m = g.part(f, loop((-7.4, 2), (-7, -4), (-2, -7.8), (4, -7), (7.2, -3), (9.6, .6), (9.4, 3), (6.8, 5.8), (2, 7.6), (-3.6, 7), n=5), shade=3)
    g.on(b, 3, m, loop((4, 3), (7, 0), (10, .4), (10, 5), (4, 8.6), (0, 8.6), (0, 6))); g.nose(9.4, 1, "#D8808E", 1.1, .9); g.flat(ramp("#7A5A72")[1], m, cur([(6.8, 4.4, .4), (8.6, 4, .4)]))
    g.eye(4, -2.8, L.eye, "#5A5668", 4, 4, brow=1, lash=True)
    X, Y = g.at(-2.6, 1)
    for i in range(4): g.c.px[Y:Y + 4, X + i * 2 - 1] = (255, 255, 255, 255)
    for i in range(8): g.c.px[Y + 3 - i // 3, X - 2 + i] = (255, 255, 255, 255)
    m = g.part(f, loop((-5.6, -4), (-7.6 - e, -11), (-6.6 - e * 2, -18), (-4.4 - e * 2, -20.6), (-2 - e, -17), (-1, -10), (-1, -5), n=5), shade=2); g.flat(ramp("#E8A8B4")[3], m, loop((-4, -6), (-5.6 - e, -11), (-5 - e * 1.6, -16.4), (-3 - e, -14), (-2.4, -8)))
    h = g.part("#FFFFFF", loop((-5, -5), (-3, -9.6), (2.4, -10), (7.4, -7.4), (8.6, -3.4), (5.4, -5.2), (3, -4.4), (.4, -5.6), (-2, -3), n=5), shade=2); g.on("#E4DCEC", 2, h, cur([(0, -8.4, .4), (1, -6, .4)]), cur([(4, -8, .4), (5.4, -6, .4)]))

def gully(g, L):
    f, b, hair = L.fur, L.belly, "#5A3628"
    m = g.part(f, loop((-8.4, 2), (-8.4, -3.6), (-4, -7), (3, -7), (7.4, -4.4), (11, -2), (12.6, .8), (11, 4), (6, 6.6), (0, 7.8), (-6, 6.6), n=5), shade=3)
    g.on(b, 3, m, loop((3, 3), (6.6, -.6), (12, -1), (13.6, 2), (9, 7), (2, 9), (-1, 7))); g.on(b, 2, m, loop((1, 7), (7, 5.2), (11, 3.4), (10, 7), (3, 9.6), (-1, 9)))
    g.nose(11.8, -.6, rx=1.8, ry=1.4); g.flat(INK, m, cur([(5.4, 3.4, .45), (8, 4.6, .55), (11.2, 3, .45)])); g.px(9, 4, "#FFFFFF"); g.px(8.4, 2, "#8A5A44"); g.px(9.8, 1.8, "#8A5A44")
    g.eye(4.2, -2.8, L.eye, f, 4, 4, brow=1)
    h = g.part(hair, poly((4.4, -5.6), (3.6, -8), (.4, -9.8), (-4, -9.8), (-8, -7.6), (-11.6, -6.4), (-9.6, -4.2), (-12, -1.6), (-8.8, -1.2), (-10, 2.4), (-6.6, .4), (-4.6, -3.6), (0, -5)), shade=2); g.on(hair, 4, h, cur([(2, -7.4, .5), (-3, -8.4, .6), (-7, -6, .4)]))
    g.ear(-5, -1.6 + abs(g.pose.ears), 2.3, f, "#C87A6A"); g.px(-5.4, 1.4, GOLD, 0, 0, 2, 2); g.px(-5.4, 1.4, "#FFE9A0")

def hackett(g, L):
    f, b = L.fur, "#C8946A"
    m = g.part(f, loop((-9, 1), (-9, -5), (-3, -8), (4, -7), (7.6, -3.6), (11, -2), (12.4, 1), (11.6, 4), (8, 7.4), (4, 10.4), (-2, 9.6), (-8, 7), n=5), shade=4)
    g.on(b, 3, m, loop((4, 2.6), (6.6, -1), (12, -2), (13.6, 2), (10, 6), (5, 6))); g.on(f, 2, m, loop((-9, 3), (-4, 6), (3, 8), (6, 12), (-8, 10)))
    g.part("#2A1A26", ell(12, -1, 1.9, 1.5), shade=1); g.flat(INK, m, cur([(5.4, 3.4, .45), (8, 4.2, .5), (12, 3.4, .5)])); X, Y = g.at(8.8, 4.6); p = g.c.px; o = (*INK, 255)
    p[Y:Y + 5, X - 1:X + 6] = o; p[Y:Y + 4, X:X + 2] = (*R("#F2A03C"), 255); p[Y:Y + 4, X + 3:X + 5] = (*R("#F2A03C"), 255); p[Y, X:X + 2] = p[Y, X + 3:X + 5] = (*R("#FFCF7A"), 255); p[Y:Y + 4, X + 2] = (*R("#A85420"), 255); p[Y + 4, [X - 1, X + 5]] = 0 if p[Y + 5, X - 1, 3] == 0 else p[Y + 5, X - 1]
    g.on("#E09A84", 3, m, cur([(-.4, -2, .5), (1, .4, .5), (.4, 3.4, .4)])); g.eye(3.6, -2.4, L.eye, f, 4, 3, brow=1)
    g.ear(-7.6, -2.2 + abs(g.pose.ears), 2.7, f, "#A86A54")
    h = g.part(L.hat, loop((-9.4, -5), (-8.6, -10.6), (-3, -14.8), (3.4, -14), (7.6, -9), (8.6, -5), n=5), shade=3)
    for x in (-5, -1, 3): g.on(L.hat, 2, h, cur([(x - 1, -6, .4), (x - .6, -10, .4), (x + 1, -13, .3)]))
    r = g.part(L.hat, cur([(-9, -4.8, 2), (0, -5.4, 2.1), (8.6, -5, 1.8)]), shade=2)
    for x in range(-9, 10, 2): g.on(L.hat, 2, r, cap(x, -7, x, -3, .3))
    g.part("#F4EADC", ell(-1.4, -15.6, 3.1, 2.8), shade=2)

def cardo(g, L):
    f, b, e, an = L.fur, L.belly, g.pose.ears, "#E0CDA0"
    def horn(x, y, s, far):
        t = "#B89E78" if far else an
        g.part(t, cur([(x, y, 1.6), (x - 3 * s, y - 5, 1.5), (x - 3.4 * s, y - 10, 1.3), (x + 1 * s, y - 16.4, .6)]), cur([(x - 2 * s, y - 4, 1.2), (x + 3 * s, y - 7, 1), (x + 4.4 * s, y - 10.6, .5)]), cur([(x - 3 * s, y - 8, 1.2), (x - 7 * s, y - 11, 1), (x - 7.4 * s, y - 15, .5)]), shade=1)
    horn(4, -7, -1, True)
    g.part(f, cur([(3.4, -4, 1.4), (7, -7.4, 1.9), (10.6, -8.6 + e, .5)]), shade=1)
    g.part(f, cap(-1.4, 4, -2.6, 11, 4, 4.6), shade=2)
    m = g.part(f, loop((-7.4, 1.4), (-6.6, -4.6), (-1.6, -7.6), (3.4, -6.8), (7, -3), (11, 1), (13.4, 3.6), (12.6, 6), (9, 6.6), (4, 6.4), (-3, 7), n=5), shade=3)
    g.on(b, 3, m, loop((9, 2), (12, 1.6), (15, 4), (12, 8), (7, 8), (6, 5.6))); g.on(b, 3, m, cur([(4.6, -5.8, .8), (7.6, -2.4, .7), (10, .6, .6)])); g.on(f, 2, m, loop((-8, 3), (-3, 5), (4, 5.4), (5, 8), (-7, 9)))
    for x, y in ((-3.6, .6), (-1.4, 2.4), (-4.6, 3.4)): g.px(x, y, ramp(b)[4])
    g.nose(13.2, 3, rx=1.5, ry=1.2); g.flat(INK, m, cur([(8.4, 5.4, .4), (11.6, 5, .4)])); g.eye(3.4, -2.6, L.eye, f, 4, 4, brow=-1, lash=True, heavy=False)
    h = g.part("#6A3A2A", loop((-7.6, -2), (-7, -6.6), (-2, -10), (4, -9.6), (6.6, -6), (3, -6), (0, -4.6), (-4, -3.6), n=5), shade=2); g.on("#6A3A2A", 4, h, cur([(-4, -7, .5), (0, -8.6, .5), (3, -8, .4)]))
    m = g.part(f, cur([(-4.6, -2.6, 1.6), (-9, -5, 2.3), (-13.4, -5.6 + e * 2, .5)]), shade=1); g.flat(ramp("#E89A90")[2], m, cap(-7, -3.8, -10.6, -5, .9, .5))
    horn(-3, -8, 1, False); g.px(-5.8, -14.6, "#FFF4D0", 0, 0, 2, 3); g.px(-5.8, -15.6, "#B03A3A", 0, 0, 1, 1)

def bands(g, pts, color, clip):   # filos de las placas del caparazón
    for q in pts: g.on(color, 1, clip, cur([(x, y, .45) for x, y in q])); g.on(color, 4, clip, cur([(x + .9, y + .9, .35) for x, y in q]))

def mabel(g, L):
    f, b, e, sh = L.fur, L.belly, g.pose.ears, "#8E7A68"
    m = g.part(sh, loop((-2, -7), (-8, -6), (-11.6, -.6), (-12, 6), (-10.4, 12), (-5, 12.6), (-3, 6), (-1, 0), n=5), shade=3); bands(g, [[(-12.6, -1), (-8, -2.4), (-3, -1.6)], [(-13, 3.4), (-8, 2), (-2, 3)], [(-13, 8), (-8, 6.4), (-3, 7.6)]], sh, m)
    m = g.part(f, loop((-6.4, 2), (-6, -4), (-1, -7), (4, -6), (7, -2.8), (11, .8), (14.6, 3), (14.4, 4.8), (10, 6), (4, 7), (-2, 7.6), n=5), shade=3)
    g.on(b, 3, m, loop((3, 4.4), (8, 2.4), (14, 3), (15, 6), (6, 9), (-1, 9), (-1, 6.4))); g.nose(14.4, 3, "#4A2E30", 1.3, 1.1); g.flat(INK, m, cur([(7, 5, .4), (9.6, 5.2, .4), (12.4, 4.8, .4)]))
    g.eye(4, -3, L.eye, f, 4, 3, brow=1)
    X, Y = g.at(6.6, .8)   # anteojos de lectura, sobre el hocico
    for dx in range(6): g.c.px[[Y - 1, Y + 3], X + dx] = (*R("#E0A83C"), 255)
    g.c.px[Y:Y + 3, [X - 1, X + 6]] = (*R("#E0A83C"), 255); g.c.px[Y:Y + 3, X:X + 6] = (*R("#C8BCA4"), 255); g.c.px[Y, X + 1:X + 3] = (255, 255, 255, 255); g.c.px[Y - 1, X - 5:X - 1] = (*R("#A87430"), 255)
    q = g.part(f, loop((-6.4, -6), (-8.6 - e, -11), (-6.6 - e * 2, -17), (-3, -12), (-2, -6), n=4), shade=1); g.flat(ramp("#E89A90")[2], q, loop((-5.4, -8), (-6.6 - e, -11), (-6 - e, -14), (-4, -10)))
    helmet(g, "#F2EADC", (-10, 12.4), -14.6, -7.6)
    X, Y = g.at(3.4, -11.6)
    for r, row in enumerate(("110111", "010101", "110101", "010101", "110111")):
        for i, v in enumerate(row):
            if v == "1": g.c.px[Y + r, X + i] = (*R("#C8362E"), 255)

def varga(g, L):
    f, w, e = L.fur, "#F4EEE8", g.pose.ears
    m = g.part(f, loop((-7.6, 2), (-7.2, -4), (-2, -7.6), (3.4, -6.6), (6.8, -3), (10.4, -.4), (13.2, 1.8), (12.6, 4), (8, 6), (2, 7.6), (-4, 7), n=5), shade=2)
    g.on("#8E8096", 3, m, loop((6, 5), (10, 2.8), (13.6, 3), (12, 6), (6, 8), (2, 8.6))); g.on(w, 3, m, cur([(3, -6.6, 1), (7.4, -2.8, .9), (10.6, .2, .6)])); g.on(f, 4, m, cur([(-5, 3, .5), (-3, 5, .5)]))
    g.nose(13, 1.4, "#1E1420", 1.6, 1.3); g.flat(ramp("#C87A84")[2], m, cur([(7, 4.8, .4), (9.4, 4.8, .5), (12, 3.6, .4)])); g.eye(3.8, -2.6, L.eye, "#120C18", 4, 3, brow=-1, heavy=False)
    g.px(3.8, -2.6, w, 0, -3, 4)
    g.ear(-4.6, -4 + abs(e), 2.5, f, "#B0808E"); g.px(-5.4, -1, GOLD, 0, 0, 2, 2)
    h = g.part(w, loop((-4, -5.6), (-5.6, -10.4), (-1, -14.6), (6, -15), (11, -11.6), (11.4, -7.4), (8.6, -9), (5.4, -8), (3.6, -5.4), (0, -5.6), n=6), shade=3); g.on("#C8BCD0", 3, h, cur([(-2, -7, .5), (0, -10.6, .5), (5, -11.6, .5), (9, -10, .4)]), cur([(1, -7, .4), (3.4, -9, .4), (6, -9.6, .3)]))

def grit(g, L):
    f, w = L.fur, "#F2ECE2"
    m = g.part(w, loop((-8.4, 2), (-8, -4), (-2, -7.6), (3.6, -6.6), (7.4, -3), (11.4, -.4), (14, 1.8), (13.4, 4), (8, 6.4), (2, 8.4), (-4, 7.8), n=5), shade=3)
    g.on(f, 3, m, loop((-9, 3), (-9, -6), (-3, -8), (-2, 0), (-4, 6), (-8, 9))); g.on("#2E2632", 3, m, cur([(-5, -2.6, 2.2), (3, -1.4, 2.3), (8.6, 0, 1.4), (12.4, 1, .8)]))
    g.on(w, 2, m, loop((0, 7), (7, 5), (13, 3.4), (12, 7), (3, 10), (-3, 9))); g.nose(13.7, 1.4, rx=1.7, ry=1.4); g.flat(INK, m, cur([(7, 5.4, .4), (9.4, 4.8, .45), (12.4, 3.8, .4)]))
    for x in (1, 4, 7): g.part(w, poly((x - 1.6, 6.4 - x * .16), (x - .6, 10.4 - x * .3), (x + 1.6, 5.8 - x * .16)), shade=0, light=0, line=0)
    g.eye(4, -1.8, "#A8D0E4", "#2E2632", 4, 3, white="#D8E8F0", pupil=R("#C8E4F0")); g.on(w, 5, m, cur([(1, -4.6, .5), (5, -4, .5), (8, -2, .4)]))
    g.ear(-6.6 + g.pose.ears, -2 - g.pose.ears * 2, 2.8, f, "#C89A94")
    h = g.part(L.hat, loop((-9.4, -5.4), (-9.6, -10.4), (-4, -14.4), (2.6, -13.8), (7, -9.6), (7.6, -5.8), n=5), shade=3)
    for x in (-5, -1, 3): g.on(L.hat, 2, h, cur([(x - 1, -6, .4), (x - .6, -10, .4), (x + .6, -12.6, .3)]))
    r = g.part(L.hat, cur([(-9, -5.4, 1.9), (0, -6.4, 2), (7.6, -6.6, 1.6)]), shade=2)
    for x in range(-9, 9, 2): g.on(L.hat, 2, r, cap(x, -8, x, -4, .3))

def basalto(g, L):
    f, b, bone = L.fur, L.belly, "#EFE2C6"
    g.part(f, loop((1, -6), (1.4, -11), (3.4, -13.6), (5.6, -10), (5, -6), n=4), shade=1)
    g.part(bone, loop((5.4, -4), (6.6, -7.4), (8.6, -10.6), (9, -6), (9, -3), n=4), shade=1)
    m = g.part(f, loop((-9, 1), (-8.6, -5), (-2.6, -8.6), (4, -7), (7, -3.4), (11, -2), (14.4, .4), (15, 4.4), (12, 7.6), (6, 7.8), (0, 9.4), (-7, 7.6), n=5), shade=4)
    g.on(b, 3, m, loop((6, 6), (10, 3), (15.6, 2), (15, 8), (6, 10))); g.on(f, 1, m, cur([(1, 3, .4), (3, 5.6, .4), (2.4, 8.6, .4)]), cur([(-3, 4.4, .4), (-1, 6.6, .4), (-2, 9, .4)])); g.on(f, 4, m, cap(8, -.8, 10.6, 0, .6))
    g.flat(INK, m, cur([(8.4, 6.4, .45), (11, 5.2, .5), (14.6, 5, .5)])); g.px(13.2, 2, INK, 0, 0, 2, 1)
    h = g.part(bone, loop((9.6, -.6), (11.6, -5), (15, -11.4), (16, -10.6), (15.6, -4), (14.6, 1), n=5), shade=2); g.on(bone, 2, h, cur([(10.4, -2.4, .4), (13, -1.8, .4), (15.4, -2, .4)]))
    g.eye(4.2, -2.4, L.eye, f, 4, 3, brow=1)
    e = g.part(f, loop((-6.6, -6), (-8, -10.6), (-6.4, -14.4), (-2.6, -11), (-2, -6.6), n=4), shade=1); g.flat(ramp("#C89AA0")[2], e, loop((-5.4, -8), (-6.2, -11), (-4.4, -11), (-3.4, -8)))
    g.part("#5A3E3A", cur([(-4, -5, 1), (-1, -9.4, 1.1), (2, -8.6, 1)]), shade=0)
    q = g.part(GOLD, ell(-4.6, -.4, 4.8, 5.2), shade=3); g.flat(ramp(GOLD)[1], q, ell(-4.4, -.4, 2.6, 3)); g.flat("#4A3230", q, ell(-4.2, -.4, 1.8, 2.2)); g.on(GOLD, 5, q, cur([(-7.4, -3, .4), (-5.6, -4.6, .4)]))

def fango(g, L):
    f, b = L.fur, L.belly
    def ball(x, y, r, far):
        m = g.part(f, ell(x, y, r, r), shade=2); X, Y = g.at(x, y)
        if g.pose.blink: g.c.px[Y + 1, X - 2:X + 3] = (*INK, 255); return
        w = 3 if far else 5; X += 0 if far else -2
        g.c.px[Y - 1:Y + 3, X:X + w] = (*R("#F0B432"), 255); g.c.px[Y + 2, X:X + w] = (*R("#C07C24"), 255); g.c.px[Y - 2, X - 1:X + w + 1] = (*INK, 255); g.c.px[Y:Y + 2, X + (0 if far else 2):X + w] = (*INK, 255); g.c.px[Y - 1, X + (0 if far else 1)] = (255, 255, 255, 255); g.c.px[Y - 1:Y + 3, X + w] = (*INK, 255)
    ball(6.6, -8, 3, True)
    m = g.part(f, loop((-9.6, 1.6), (-9, -4), (-4, -7), (4, -7), (9.6, -3.6), (12.8, .8), (11.4, 5), (5, 8.4), (-3, 8.8), (-8.4, 6.6), n=6), shade=4)
    z = g.on(b, 3, m, loop((-8, 4), (-2, 3.4), (5, 3.4), (12.6, 1.6), (13, 6), (5, 10), (-4, 10.4), (-9, 7))); g.on(b, 2, m, loop((-8, 7), (0, 7.4), (8, 5.4), (12, 5), (8, 9), (-6, 11)))
    g.flat(INK, m, cur([(-5, 2.4, .5), (0, 3.4, .5), (6, 3, .5), (12.4, .8, .5)])); g.px(-5.4, 1.4, INK)
    for x, y in ((-6.4, -2), (-3.4, -.4), (-5.6, 1), (3.4, -3.6)): g.px(x, y, ramp(f)[1], 0, 1, 2, 1); g.px(x, y, ramp(f)[4], 0, 0, 2, 1)
    g.px(10.4, -1.6, ramp(f)[0]); ball(.4, -8, 4.2, False)

def auditor(g, L):
    k = L.coat; f = g.pose.flare
    m = g.part("#262136", loop((-9.6, 11), (-10.8, 0), (-8.4, -8.4), (-2, -13.4), (4.4, -12.4), (7.4, -8), (4, -5), (3, 4), (5, 10), (-2, 13), n=6), shade=4); g.on("#262136", 4, m, cur([(-7, -7, .7), (-2.4, -11.4, .7), (2.4, -11, .5)])); g.on("#262136", 1, m, cur([(-4, -6, .5), (-5, 1, .6), (-3, 9, .5)]))
    q = g.part(L.mask, loop((-1.4, -6.4), (2, -9.6), (6.6, -9), (9.6, -5), (10, 0), (8, 5.4), (5, 10.4), (1.4, 7), (-1.4, 1), n=6), shade=3)
    g.flat(INK, q, poly((.8, -3.4), (4.8, -1.8), (4.8, -.6), (2, -.8)), poly((10.4, -3.4), (7.4, -1.8), (7.4, -.6), (10, -1)))
    X, Y = g.at(1.4, -7); red = (*R("#A82A34"), 255); px = g.c.px
    def tally(x, y, n=4):
        for i in range(n): px[y:y + 3, x + i * 2] = red
        if n == 4: px[y + 1, x - 1:x + 8] = red
    def put(lx, ly, n):
        a, b = g.at(lx, ly); snap = px.copy(); tally(a, b, n); bad = ~q; px[bad] = snap[bad]
    put(1.6, -7.6, 4); put(.8, .8, 4); put(2, 4.2, 3); put(4, 7.2, 1)

HEAD = {n: globals()[n] for n in "collector rattigan feller brakk ossia ines gully hackett cardo mabel varga grit basalto fango auditor".split()}


# ------------------------------------------------------------------ cuerpo
def tail(c, name, L, x, y, s):
    col = L.tail_color or L.fur
    if name in ("rattigan", "collector"):
        m = c.part(cur([(x, y + 1, 1.8), (x - 6, y + 5 + s, 1.6), (x - 12, y + 3 + s * 2, 1.4), (x - 15, y - 3 + s * 4, 1.2), (x - 12.6, y - 8 + s * 5, 1), (x - 15.6, y - 12 + s * 6, .5)]), "#E08C98", shade=1)
        for i in range(4): c.on("#E08C98", 2, m, cap(x - 4 - i * 3, y + 1, x - 4 - i * 3, y + 9, .3))
    elif name == "ossia":
        c.part(cur([(x, y, 1.8), (x - 7, y + 3 + s, 1.9), (x - 12, y - 1 + s * 3, 1.8), (x - 12.4, y - 8 + s * 4, 1.5), (x - 9.6, y - 11 + s * 5, 1.2)]), L.fur, shade=1); c.part(cur([(x - 12.4, y - 8 + s * 4, 1.6), (x - 9.4, y - 11.4 + s * 5, 1.3)]), "#241A2A", shade=0, line=0)
    elif name in ("ines", "grit"): c.part([ell(x - 3.4, y + 1, 3.4 if name == "ines" else 2.8)], "#FFFFFF" if name == "ines" else "#EFE8DC", shade=2)
    elif name == "gully":
        m = c.part(cur([(x + 1, y + 1, 3.8), (x - 6, y + 4 + s, 3.6), (x - 13, y + 4 + s * 3, 2.6), (x - 20, y + s * 5, .7)]), L.fur, shade=3); c.on(L.fur, 4, m, cur([(x - 4, y + 1.6 + s, .5), (x - 11, y + 2.4 + s * 3, .5)]))
    elif name == "hackett":
        a = s * 2; m = c.part([loop((x + 1, y + 1), (x - 5, y + 1 + a * .4), (x - 11, y + a), (x - 17, y + 2 + a * 1.6), (x - 18.6, y + 6 + a * 1.8), (x - 15, y + 9.6 + a * 1.6), (x - 8, y + 9.6 + a), (x - 1, y + 6), n=5)], "#6E463C", shade=3)
        c.on("#6E463C", 1, m, *[cap(x - 20 + i * 4, y + 12 + a, x - 12 + i * 4, y - 2 + a, .35) for i in range(5)], *[cap(x - 20 + i * 4, y - 2 + a, x - 12 + i * 4, y + 12 + a, .35) for i in range(5)])
    elif name == "mabel":
        m = c.part(cur([(x + 1, y + 1, 4), (x - 6, y + 4.4 + s, 3.4), (x - 12, y + 5.4 + s * 2, 2.4), (x - 19, y + 3.4 + s * 4, .7)]), "#8E7A68", shade=3)
        for i in range(4): q = x - 3 - i * 3.6; c.on("#8E7A68", 1, m, cur([(q + 1, y - 2, .4), (q - .4, y + 4 + s, .45), (q + .6, y + 12, .4)])); c.on("#8E7A68", 4, m, cap(q - 1, y + 1 + s, q - 1.4, y + 4 + s, .3))
    elif name == "varga":   # enorme, en alto, con la franja blanca
        t = s * 4
        m = c.part(cur([(x + 1, y + 2, 2.4), (x - 7, y + 3 + s, 4), (x - 13, y - 5 + t * .5, 5.8), (x - 13.4, y - 15 + t * .8, 6.4), (x - 8.4, y - 22 + t, 4), (x - 4.4, y - 22.6 + t, 1.2)]), L.fur, shade=3)
        w = c.on("#F4EEE8", 3, m, *cur([(x - 5, y + 1 + s, .7), (x - 12, y - 5 + t * .5, 2), (x - 12.4, y - 15 + t * .8, 2.6), (x - 8, y - 20.6 + t, 1.6)])); c.on("#C8BCD0", 3, w, *cur([(x - 9, y + s, .6), (x - 14, y - 6 + t * .5, .9), (x - 14.6, y - 15 + t * .8, .9)]))

def leg(c, L, hx, hy, ang, back):
    kx, ky, fx, fy = leg_points(hx, hy, *ang); fy = min(fy, FLOOR - 2); big = L.bulk > 2.6; r = .5 if big else 0
    c.part([cap(hx, hy, kx, ky, 3.4 + r, 2.9 + r), cap(kx, ky, fx, fy - 2, 2.8 + r, 2.2 + r)], L.pants, light=0, shade=1)
    mx, my = kx + (fx - kx) * .5, ky + (fy - ky) * .5
    if L.species == "auditor": return
    b = L.boots if not back else mix(rgb(L.boots), INK, .3)
    m = c.part([cap(mx, my, fx, fy - .4, 2.4 + r, 2.3 + r), cap(fx, fy + .1, fx + 3 + r, fy + .5, 2.1 + r * .6, 1.6)], b, light=0 if back else 1, shade=1)
    c.on(b, 1, m, poly((fx - 4, FLOOR - .5 if fy > FLOOR - 3 else fy + 1.4), (fx + 7, FLOOR - .5 if fy > FLOOR - 3 else fy + 1.6), (fx + 7, fy + 5), (fx - 4, fy + 5)))
    if not back: c.on(b, 5, m, cap(mx - 2.4 - r, my, mx + 2.4 + r, my + .4, .5))

HOLD = {"brakk", "basalto", "hackett", "grit"}
def tool(c, name, L, hx, hy, t, rest=False):
    s, k = sin(t), cos(t); P = lambda a, n: (hx + s * a + k * n, hy + k * a - s * n); Q = lambda *p: poly(*[P(*q) for q in p]); C = lambda a, n, b, m, *r: cap(*P(a, n), *P(b, m), *r)
    if L.hammer:
        far = 18.5 if rest else 13
        c.part([C(-4, 0, far, 0, 1.4)], WOOD, shade=1)
        m = c.part([Q((far - 4.6, -8.6), (far + 4.6, -8.6), (far + 4.6, 8.6), (far - 4.6, 8.6))], "#8490AE", shade=2)
        for n in (-1, 1): c.on("#5C6584", 3, m, Q((far - 6, n * 6.2), (far + 6, n * 6.2), (far + 6, n * 9), (far - 6, n * 9))); c.on("#5C6584", 1, m, C(far - 6, n * 6, far + 6, n * 6, .4))
        c.on(GOLD, 3, m, C(far - 6, 0, far + 6, 0, 1.2))
    elif L.axe:
        far = 19 if rest else 13
        c.part([C(-4, 0, far + 1.6, 0, 1.3, 1.2)], WOOD, shade=1)
        m = c.part([Q((far - 1.6, .4), (far - 3.4, 4), (far - 5.6, 8), (far - 1, 9.4), (far + 3.6, 8.4), (far + 2.4, 4), (far + 1.4, .4))], "#C4CEDE", shade=1); c.on("#C4CEDE", 5, m, C(far - 5, 7.8, far - 1, 8.8, .6), C(far - 1, 8.8, far + 3, 8, .6)); c.on("#8A3A34", 3, m, C(far - 3, 1.2, far + 3, 1.2, .8))
        c.part([Q((far - 1.6, -2.4), (far + 1.6, -2.4), (far + 1.6, .8), (far - 1.6, .8))], "#8A94AC", shade=1)
    elif L.cane:
        end = 17
        while end > 8 and P(end, 0)[1] > FLOOR + .2: end -= .5
        c.part([C(-3, 0, end, 0, 1, .8)], "#EACB7A" if name == "varga" else "#3A2A34", shade=0)
        if name == "cardo": c.part([C(-2, 0, -.4, 0, 1.3)], GOLD, shade=0); c.part([C(end - 1.4, 0, end, 0, 1)], GOLD, shade=0, line=0); c.part([ell(*P(-4, 0), 2.4)], "#A062D0", shade=1); c.flat([ell(*P(-4.6, -.6), .6)], "#F0D8FF")
        else: c.part([ell(*P(-3.6, 0), 1.9)], GOLD, shade=1)
    else:   # llave de boca
        c.part([C(-2.4, 0, 11, 0, 1.3)], STEEL, shade=1)
        c.part([Q((9.4, -2.2), (12, -3.8), (16, -3.4), (15.4, -1.4), (13, -1.2), (13, 1.2), (15.4, 1.4), (16, 3.4), (12, 3.8), (9.4, 2.2))], "#B4BED0", shade=1)

GLOVE = {"auditor": "#E8DCC8", "ossia": "#241A2A", "varga": "#F0EAE4", "cardo": "#F0E8E0"}
def arm(c, name, L, sx, sy, a, elbow, front, pose, rest=False):
    ex, ey = sx + sin(a) * 5.4, sy + cos(a) * 5.4; low = a + elbow; hx, hy = ex + sin(low) * 5.6, ey + cos(low) * 5.6
    if front and pose.tool is not None and not rest: tool(c, name, L, hx, hy, pose.tool)
    sl = L.sleeve or L.coat; r = min(.7, L.bulk * .22); u = lambda p, q: (ex + (hx - ex) * p + cos(low) * q, ey + (hy - ey) * p - sin(low) * q)
    if name == "fango" and front: sl = "#6A8094"
    m = c.part([cap(sx, sy, ex, ey, 3 + r, 2.6 + r), cap(ex, ey, *u(.72, 0), 2.6 + r, 2.3 + r)], sl if front else ramp(sl)[2], light=1 if front else 0, shade=1.4)
    if name == "hackett": c.on(sl, 2, m, cap(sx - 5, sy + 3.4, sx + 6, sy + 3.4, .5), cap(ex - 6, ey + 1, ex + 6, ey + 1, .5), cap(ex, ey - 9, ex, ey + 9, .5))
    if front and name == "basalto": e = c.part(cur([(sx - 4, sy - 1, 1.4), (sx, sy - 2.6, 1.7), (sx + 4, sy - 1, 1.4)]), GOLD, shade=1)
    cuff = {"gully": "#E8C84A", "cardo": GOLD, "rattigan": BONE, "ossia": "#6A4478", "auditor": "#8E2A34", "ines": "#EDE8E4", "mabel": "#F4EEC8"}.get(name)
    if name == "mabel" and front: c.on("#F4EEC8", 3, m, cap(ex - 4, ey - 1, ex + 4, ey + .4, .8))
    if front and sl != L.fur: c.part([cap(*u(.66, -2 - r), *u(.66, 2 + r), .9)], cuff or ramp(sl)[4], shade=0, light=0, line=0 if not cuff else 1)
    h = GLOVE.get(name, L.fur); b = c.part([ell(hx, hy, 2.3 + r)], h if front else ramp(h)[2], shade=1, light=1 if front else 0)
    if front: c.on(h, 2, b, cap(*u(1.2, -1), *u(1.5, -1.4), .4))
    if front and pose.glow is None: pass
    return hx, hy

def coat(c, name, L, n, h, pose):
    (nx, ny), (hx, hy), b, f, ln, k = n, h, L.bulk, pose.flare, L.coat_len, L.coat
    F = lambda y: min(y, FLOOR + .4); hem = F(hy + ln); fit = 1.6 if name in ("ossia", "ines", "cardo", "auditor", "varga") else 0
    chest = loop((nx - 3.6 - b * .7, ny), (nx + 2.4 + b * .6, ny), (nx + 5 + b, ny + 4), (hx + 5.2 + b - fit * .6, hy - 2), (hx + 5 + b * .8, hy + 1), (hx - 5 - b, hy + 1), (hx - 5.4 - b + fit, hy - 3), (nx - 6 - b, ny + 4.6), n=5)
    skirt = poly((hx + 5.2 + b - fit * .6, hy - 2.4), (hx + 6.2 + b * .8, hy + (hem - hy) * .5), (hx + 6.4 + b * .7 + fit * .5, hem - 2), (hx + 5 + b * .6, hem - .8), (hx - 1, hem), (hx - 6.6 - b - f * 1.6, F(hem + .3 - f * 1.2)), (hx - 8.6 - b - f * 2, F(hem - .6 - f * 1.4)), (hx - 7.4 - b - f, hy + (hem - hy) * .4 - f * .5), (hx - 5.4 - b + fit, hy - 2.4))
    m = c.part([chest, skirt], k, shade=2.2)
    c.on(k, 2, m, loop((nx - 7 - b, ny + 3), (nx - 3.6 - b * .6, ny + 4), (hx - 3.6 - b * .5, hy - 1), (hx - 4 - b * .4 - f, hem), (hx - 11 - b - f * 2, hem + 2), (hx - 8 - b, hy)))
    c.on(k, 1, m, *cur([(hx - 2.4 - b * .3, hy + 1, .4), (hx - 3.6 - b * .4 - f * .6, hy + (hem - hy) * .6, .6), (hx - 4 - b * .4 - f, hem, .7)]))
    if ln > 7: c.on(k, 1, m, *cur([(hx + 2.4, hy + 1.6, .3), (hx + 2 - f * .3, hem, .6)]))
    c.on(k, 4, m, *cur([(nx + 3 + b * .8, ny + 3, .8), (hx + 3.6 + b * .8, hy - 5, .7)]))
    c.on(k, 4, m, *cur([(hx + 5 + b * .6, hy + 1.6, .5), (hx + 5 + b * .6, hem - 3, .4)]))
    belt = name not in ("auditor", "ines", "ossia", "cardo", "varga", "fango")
    if belt:
        q = c.part([cap(hx - 5 - b, hy - 1.6, hx + 5 + b, hy - 1.8, 1.2)], "#5A3628", shade=0, light=0, line=0); c.on("#5A3628", 1, m, cap(hx - 6 - b, hy - .2, hx + 6 + b, hy - .4, .4)); c.part([ell(hx + 3 + b * .8, hy - 1.7, 1.5, 1.4)], GOLD, shade=0); c.dot(hx + 3 + b * .8, hy - 2, "#FFE9A0")
    return m, hem

def wear(c, name, L, n, h, pose, m, hem):
    """Prendas y detalles que van encima del abrigo y debajo de la cabeza."""
    (nx, ny), (hx, hy), b, f = n, h, L.bulk, pose.flare
    edge = lambda col, w=.8: c.on(col, 3, m, *cur([(nx + 3 + b * .5, ny + 1, w), (hx + 4 + b * .7, hy - 2, w), (hx + 4.6 + b * .6, hem - 1, w)]), *cur([(hx + 5 + b * .6, hem - 1.6, w), (hx - 1, hem - .8, w), (hx - 9 - b - f * 2, hem - 1 - f * 1.4, w)]))
    if name == "collector":
        c.on("#7A6248", 3, m, loop((nx - 1, ny + 1), (nx + 5 + b, ny + 1), (hx + 6 + b, hy - 3), (hx + 1, hy - 3))); q = c.part([loop((hx - 5, hy), (hx - 1, hy - .6), (hx, hy + 3.6), (hx - 3, hy + 5), (hx - 6, hy + 3), n=4)], "#A87E4A", shade=1); c.dot(hx - 3, hy + 1, GOLD, 1, 1); c.part([cap(nx - 4, ny + 1.4, nx + 4, ny + 2, 1.8)], "#A83A3A", shade=1)
    elif name == "feller":
        for d in (-2.6, 2.8): c.on("#3E2E34", 3, m, *cur([(nx + d, ny + 1, .8), (hx + d + .6, hy - 2, .8)]))
        c.part([cap(nx - 4.4, ny + 1.2, nx + 4.6, ny + 1.8, 2)], "#A8A4B0", shade=1); c.part([poly((nx + 1, ny + 2), (nx + 5, ny + 2), (nx + 3, ny + 6.6))], "#A8A4B0", shade=1)
    elif name == "rattigan":
        c.on(BONE, 3, m, *cur([(hx + 5, hem - 1.6, 1), (hx - 1, hem - .6, 1.1), (hx - 11 - f * 2, hem - 1 - f * 1.4, 1.1)]))
        q = c.part(cur([(nx - 7 - b, ny + 4.4, 2.6), (nx - 1, ny + 2, 3.2), (nx + 6 + b, ny + 3.6, 2.8)]), "#F4ECDC", shade=2)
        for dx, dy in ((-8, 4), (-5, 2), (-3, 5), (0, 1), (7, 4)): c.dot(nx + dx, ny + dy, "#3A2A3A", 1, 2)
        c.part([ell(nx + 3.4, ny + 4.4, 1.8)], GOLD, shade=0); c.dot(nx + 3, ny + 4, "#3EC0A0", 2, 2)
    elif name == "brakk":
        c.on("#8A7A5E", 3, m, poly((hx - 7, hy + .6), (hx - 3, hy + .2), (hx - 2.6, hy + 3.6), (hx - 7, hy + 4))); c.part([cap(nx - 6, ny + 1.4, nx + 6, ny + 2, 2.2)], ramp(L.coat)[4], shade=1)
        for d in (-3.4, 4.6): c.on("#2E2A34", 3, m, *cur([(nx + d, ny + 1, .9), (hx + d + .6, hy - 2, .9)]))
    elif name == "ossia":
        c.on("#7A4A86", 3, m, *cur([(hx + 5, hem - 1.4, .5), (hx - 1, hem - .4, .5), (hx - 9 - f * 2, hem - .8 - f * 1.4, .5)])); c.on("#C04A5A", 3, m, cap(hx - 6, hy - 2, hx + 6, hy - 2, .7))
        q = c.part([ell(nx + u, ny + v, r) for u, v, r in ((-7, 4, 3), (-4, 1.6, 3.2), (0, 2.6, 3.2), (4, 2.4, 3), (6.6, 4.4, 2.6))], "#2E2236", shade=2); c.on("#2E2236", 4, q, *[cap(nx + u, ny + v, nx + u - 1, ny + v + 2, .4) for u, v in ((-7, 2), (-4, 0), (-1, 1), (3, 1), (6, 3))])
        c.part([ell(nx + 2.4, ny + 5, 1.7)], GOLD, shade=0); c.dot(nx + 2, ny + 4.6, "#D8344A", 2, 2)
    elif name == "ines":
        c.part([poly((nx - 1, ny + .4), (nx + 4.6, ny + .6), (nx + 5, ny + 3), (nx + 3, ny + 8), (nx + .6, ny + 4))], "#F0EAE4", shade=1); c.on(L.coat, 1, m, *cur([(nx + 3, ny + 8, .4), (hx + 3, hem, .4)]))
        for y in (hy - 3, hy + .6): c.dot(hx + 4, y, "#E8E4EC")
        c.on("#EDE8E4", 3, m, cap(nx - 1.6, ny + 7, nx - .2, ny + 7, .5))
    elif name == "gully":
        edge("#E8C84A", .7); c.on(L.belly, 3, m, loop((nx, ny), (nx + 4.6, ny + 1), (nx + 3.6, ny + 7), (nx + 1, ny + 4))); c.part([poly((nx - 5, ny + 2), (nx - 4.4, ny - 2), (nx, ny + 1), (nx + 1.6, ny + 5), (nx - 1, ny + 5))], L.coat, shade=1); c.flat([cap(nx - 4, ny - 1, nx + 1.4, ny + 5, .6)], "#E8C84A")
    elif name == "hackett":
        c.on(L.coat, 2, m, *[cap(nx - 14 - 3 * f, y, nx + 14, y, .7) for y in (ny + 5, ny + 9.6, hy + 2.4)], *[cur([(nx + d, ny, .6), (hx + d * 1.2 - 1, hem + 1, .6)])[i] for d in (-4.6, 1.4, 6) for i in range(8)]); c.on(L.coat, 4, m, *[cap(nx - 14 - 3 * f, y, nx + 14, y, .4) for y in (ny + 7.2, hy + 4.6)])
        c.part([poly((nx - 5, ny + 1), (nx + 1, ny + 1), (nx + 1.6, ny + 5), (nx - 4, ny + 4))], L.coat, shade=1); c.part([poly((nx + 2, ny + 1), (nx + 6, ny + 1), (nx + 7, ny + 4), (nx + 3, ny + 5))], L.coat, shade=1)
    elif name == "cardo":
        edge(GOLD, .7); c.part([loop((nx - 1, ny + 1), (nx + 4.4, ny + 1), (nx + 6, ny + 5), (nx + 4.4, ny + 9.6), (nx + 1.6, ny + 7), n=4)], "#F6EEE6", shade=2); c.part([poly((nx - 5.6, ny + 3), (nx - 6, ny - 3), (nx - 1, ny + 1), (nx + 1.4, ny + 6), (nx - 2, ny + 6))], L.coat, shade=1); c.flat([cap(nx - 5.6, ny - 2.4, nx + .8, ny + 5.4, .6)], GOLD); c.part([ell(nx + 3.4, ny + 3, 1.4)], "#A062D0", shade=0); c.dot(nx + 3, ny + 2.4, "#F0D8FF")
    elif name == "mabel":
        c.on("#F4EEC8", 3, m, cap(nx - 14, hy - 4.6, nx + 14, hy - 4.6, 1)); c.on("#F4EEC8", 3, m, cap(hx - 16, hem - 2.6 - f, hx + 12, hem - 2.6, .8))
        c.part([poly((nx - 1, ny + .4), (nx + 5, ny + .6), (nx + 5.6, ny + 4), (nx + 2, ny + 6.4))], "#F6F0E6", shade=1)
    elif name == "varga":
        c.part([poly((nx - 1.6, ny + .6), (nx + 4.4, ny + .8), (nx + 5, ny + 4), (nx + 3, ny + 9.6), (nx + .6, ny + 5))], "#F0EAEE", shade=1); c.part([poly((nx + 2, ny + 1.4), (nx + 4, ny + 1.4), (nx + 4.4, ny + 6.4), (nx + 3, ny + 9), (nx + 1.8, ny + 6))], "#E0AC3C", shade=1); c.on(L.coat, 4, m, cur([(nx - 2, ny + 2, .5), (nx + 2, ny + 9, .5)])[0]); c.on("#F0EAEE", 3, m, cap(nx - 3, ny + 6.4, nx - 1.4, ny + 6, .6)); c.dot(hx + 3.4, hy - 1, GOLD)
    elif name == "grit":
        c.on(L.coat, 1, m, cap(hx - 6, hy + 2.6, hx - 2, hy + 2.4, .4)); q = c.part(cur([(nx - 6 - b * .5, ny + 3.4, 2.4), (nx - 1, ny + 1.6, 2.8), (nx + 5 + b * .4, ny + 2.8, 2.5)]), "#C0A46A", shade=2); c.on("#C0A46A", 1, q, *cur([(nx - 6, ny + 3.6, .4), (nx, ny + 2.4, .4), (nx + 5, ny + 3.4, .4)])); c.part([poly((nx - 7, ny + 4), (nx - 3.6, ny + 4.6), (nx - 4 - f, ny + 11), (nx - 8 - f, ny + 10.4))], "#C0A46A", shade=1)
        c.part([poly((nx + 1, ny + 6.6), (nx + 5, ny + 6), (nx + 8, ny + 4.4), (nx + 9, ny + 9.4), (nx + 5.4, ny + 8.4), (nx + 1, ny + 8.2))], "#E0A83C", shade=1); c.part([ell(nx + 8.6, ny + 7, 1, 2.4)], "#7A4A24", shade=0)
    elif name == "basalto":
        c.on("#4A2032", 3, m, *cur([(nx + 3, ny + 3, .4), (hx + 3, hem, .5)]))
        for y in (ny + 5, ny + 9, hy + 2): c.dot(hx + 6, y, "#F0C050", 2, 2)
        c.part([poly((nx - 7, ny + 4), (nx - 8, ny - 2.6), (nx - 2, ny), (nx + 6, ny + .6), (nx + 7, ny + 4), (nx, ny + 5.4))], L.coat, shade=2)
    elif name == "fango":
        q = c.part([poly((nx - 1.4, ny + 3), (nx + 4.6 + b, ny + 3), (hx + 6.4 + b, hy - 2), (hx + 6.6 + b * .7, hem - 2.6), (hx - 4, hem - 1.6), (hx - 4, hy - 2))], "#F6F4EA", shade=1.6); c.on("#F6F4EA", 1, q, cap(hx - 9, hy - 2, hx + 11, hy - 2, .4)); c.on("#F6F4EA", 2, q, poly((hx + 1, hy + 1), (hx + 5, hy + 1), (hx + 5, hy + 4), (hx + 1, hy + 4)))
        c.part([cap(hx + 3, hy + 2, hx + 4, hy - 4, .7)], STEEL, shade=0); c.part([ell(hx + 4.2, hy - 5, 1.5)], "#D4DCE8", shade=0); c.part([cap(nx - 3, ny + 2, nx + 1, ny + 5, 1)], "#F6F4EA", shade=0)
    elif name == "auditor":
        c.on(L.coat, 4, m, *cur([(nx + 1, ny + 8, .4), (hx + .6, hem, .6)])); c.on("#8E2A34", 3, m, *cur([(hx + 4.6, hy - 6, .5), (hx + 5.4, hem, .6)]))

def after(c, name, L, n, pose):
    """Lo que va por delante de la cabeza."""
    nx, ny = n
    if name == "auditor":
        c.part([poly((nx - 7, ny + 5), (nx - 9.6, ny - 6), (nx - 4.6, ny - 1), (nx + .6, ny + 4.6), (nx - 1, ny + 7))], "#262136", shade=2); c.flat(cur([(nx - 9, ny - 5, .6), (nx - 4.6, ny - .6, .7), (nx, ny + 4.6, .7)]), "#A8303C")

def person(name, L, pose, k=1):
    c = Lienzo(round(W * k), round(H * k), k); drop = pose.bob + pose.crouch
    if name == "auditor": L = replace(L, coat="#262136")
    h = (CX, FLOOR - 13 + drop); n = (CX + 1.5 + pose.lean * 5, h[1] - 11 + abs(pose.lean)); hd = (n[0] + 2 + pose.lean * (3 + L.neck * .3), n[1] - 8 - L.neck)
    legs = pose.legs
    if pose.crouch: u = pose.crouch / 9; legs = ((1.1 * u + .1, 2 * u), (.5 * u - .1, 2.1 * u))
    rest = pose.tool is not None and 2.5 < pose.tool < 3 and (L.hammer or L.axe) and abs(pose.lean) < .1
    if name == "auditor": h = (h[0], h[1])
    tail(c, name, L, h[0] - 4, h[1] - 1, pose.tail)
    arm(c, name, L, n[0] - 1, n[1] + 4, pose.back_arm, .35, False, pose)
    if name == 'collector' and pose.tool == 2.9: pose = replace(pose, arm=.75, elbow=.95, tool=1.95)
    if rest: pose = replace(pose, arm=.75, elbow=1.95); tool(c, name, L, n[0] + 5, n[1] + 5, -2.0, True)
    leg(c, L, h[0] - 1.8, h[1], legs[1], True); leg(c, L, h[0] + 2, h[1], legs[0], False)
    m, hem = coat(c, name, L, n, h, pose)
    wear(c, name, L, n, h, pose, m, hem)
    g = G(c, *hd, pose)
    if L.neck and name != "cardo" and name != "auditor": g.part(L.fur, cap(-1, 5, -2, 9 + L.neck, 3.4, 3.8), light=0)
    HEAD[name](g, L); after(c, name, L, n, pose)
    hx, hy = arm(c, name, L, n[0] - .5, n[1] + 4.5, pose.arm, pose.elbow, True, pose, rest)
    if rest: s, q = sin(-2.0), cos(-2.0); c.part([cap(hx - s * 5, hy - q * 5, hx - s * 3, hy - q * 3, 1.1)], WOOD, shade=1)
    return c.outline()

viejo = people.draw_person
def draw_person(look, pose, k=1): return person(look.species, look, pose, k) if look.species in HEAD else viejo(look, pose, k)


def rolled(fur, scarf, light, i):
    """Hecho una bola que gira un cuarto por cuadro; la luz no gira."""
    from math import hypot
    c = Lienzo(W, H); X, Y, a = W / 2, 53, i * pi / 2; arma = fur == "#8A7A68"
    def T(shapes):
        out = []
        for q in plano(shapes):
            f = lambda x, y: (X + x * cos(a) - y * sin(a), Y + x * sin(a) + y * cos(a))
            out.append(poly(*[f(*p) for p in q[1]]) if q[0] == "poly" else ell(*f(q[1], q[2]), *q[3:]) if q[0] == "ell" else cap(*f(q[1], q[2]), *f(q[3], q[4]), *q[5:]))
        return out
    m = c.part([ell(X, Y, 9.4, 8.8)], "#8E7A68" if arma else fur, shade=5); col = "#8E7A68" if arma else fur
    if arma:   # placas en abanico, cerradas sobre el chaleco
        for x in (-6, -2.4, 1.4, 5): c.on(col, 1, m, *T(cur([(x - 1, -9.6, .45), (x + 1.4, 0, .5), (x - 1, 9.6, .45)]))); c.on(col, 4, m, *T(cur([(x + .2, -8, .35), (x + 2.5, 0, .4), (x + .2, 8, .35)])))
        c.on(scarf, 3, m, *T([poly((6.6, -4), (10, -4), (10, 4), (6.6, 4), (7.8, 0))])); c.on(light, 3, m, *T([ell(8.6, 5, 1.6)]))
    else:      # la cola lo abraza y asoma la chaqueta
        c.on(col, 1, m, *T(cur([(-8, 2, .5), (-2, 4, .5), (4, 2, .5), (7, -3, .5)]))); c.on(col, 4, m, *T(cur([(-7, 4.6, .8), (-1, 6.4, 1), (5, 4.6, .8)])))
        q = c.part(T(cur([(-8, -2.6, 1.6), (-3, -2.4, 2), (2.6, -3.4, 1.7)])), scarf, shade=1); c.on("#E8C84A", 3, m, *T(cur([(-7.6, -.2, .5), (-3, 0, .5), (3, -1.2, .5)]))); c.on(light, 3, m, *T([ell(6, -5, 2.6, 2.2)])); c.part(T([ell(1.4, -7.4, 1.6)]), col, shade=0, line=1)
    return c.outline().image()


# ------------------------------------------------------------------ Muestra Nueve: Rook hecho de gel
GEL = ["#0E3A46", "#1F6A72", "#3FA7A6", "#74D6CB", "#B4F4E6", "#F2FFFB"]
def gel(image):
    """Mismos planos que Rook, en cinco tonos de gel; las líneas de tinta quedan como sombra dentro del cuerpo."""
    px = np.array(image); a = px[..., 3] > 0; edge = a & ~cv2.erode(np.pad(a, 1).astype(np.uint8), np.ones((3, 3)))[1:-1, 1:-1].astype(bool)
    lum = px[..., :3].astype(float) @ (.3, .59, .11); ink = (lum < 50) & a
    lev = np.digitize(lum, (72, 112, 168, 216)) + 1; lev[ink] = 1
    from lindo import clean; lev = clean(lev, a)
    n, lab, st, _ = cv2.connectedComponentsWithStats((ink & ~edge).astype(np.uint8), connectivity=8)
    for i in range(1, n):
        if st[i, 4] < 5: m = lab == i; lev[m] = 2
    out = np.zeros_like(px)
    for i in range(1, 6): out[a & (lev == i)] = (*rgb(GEL[i]), 255)
    out[edge] = (*rgb(GEL[0]), 255)
    return Image.fromarray(out)
def lindo_relief(a):
    from lindo import relief
    return relief(a, 4, False)
def drip(im, i):
    """Una gota que cuelga del borde y cae."""
    px = np.array(im); a = px[..., 3] > 0; H_, W_ = a.shape; xs = np.flatnonzero(a[:H_ - 14].any(0))
    if len(xs) < 12: return im
    for n, fx in enumerate((.14, .46)):
        x = int(xs[0] + (xs[-1] - xs[0]) * fx); col = np.flatnonzero(a[:, x])
        if not len(col): continue
        y = col[-1]; 
        if y > H_ - 8: continue
        d = 1 + (i + n * 2) % 4
        for yy in range(y, min(y + d + 2, H_ - 3)):
            px[yy, x - 1:x + 2] = (*rgb(GEL[0]), 255)
        for yy in range(y - 1, min(y + d + 1, H_ - 4)): px[yy, x] = (*rgb(GEL[3 if yy < y + d else 5]), 255)
    return Image.fromarray(px)

def puddle(i=0):
    c = Lienzo(W, H); s = (0, 2, 4, 2)[i % 4]; x = W / 2; col = GEL[3]
    m = c.part([loop((x - 22 + s, 59), (x - 19 + s, 54), (x - 11, 50 - s * .6), (x - 7, 44 - s), (x + 1, 41 - s * 1.2), (x + 8, 44 - s), (x + 12, 51 - s * .4), (x + 20 - s, 55), (x + 22 - s, 59.4), (x + 10, 61), (x - 10, 61), n=6)], col, shade=6)
    for d, far in ((6, 1), (-4, 0)):
        t = c.part([loop((x + d - 3.6, 44 - s), (x + d - 2.6, 36 - s * 1.6), (x + d - .6, 30 - s * 2.2), (x + d + 2.2, 37 - s * 1.6), (x + d + 3.6, 44 - s), n=5)], ramp(col)[2] if far else col, shade=2)
    c.on(col, 3, m, ell(x + 1, 47 - s, 9, 5)); c.on(col, 5, m, cur([(x - 8, 47 - s, .7), (x - 5, 44 - s, .8), (x - 1, 43 - s, .5)])); c.on(col, 5, m, cur([(x - 16 + s, 55, .5), (x - 12, 53 - s * .5, .5)]))
    c.on(col, 0, m, cur([(x + 1, 49 - s, 1), (x + 2, 51 - s, .8)]), cur([(x + 8, 49.6 - s, 1), (x + 8.6, 51.4 - s, .8)])); c.dot(x + 1, 48 - s, GEL[5]); c.dot(x + 8, 48.6 - s, GEL[5]); c.on(col, 2, m, cur([(x - 14, 58, .6), (x, 59.4, .7), (x + 14, 58.4, .6)]))
    for bx, by, r in ((x - 9, 55, 1.6), (x + 13, 56 - s * .3, 1.2), (x - 2, 56, 1)): c.on(col, 4, m, ell(bx, by, r)); c.dot(bx, by - 1, GEL[5])
    return c.outline(rgb(GEL[0])).image()

def gel_frames(frames):
    import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    import rook
    fr = rook.frames(False); out = {f"nine/melt/{i}": puddle(i) for i in range(4)}
    for name, r in fr.items():
        im = r[0] if isinstance(r, tuple) else r; src, _, i = name.rpartition('/')
        if src in people.COPIES: out[f"nine/{people.COPIES[src]}/{i}"] = drip(gel(im), int(i))
    return out
