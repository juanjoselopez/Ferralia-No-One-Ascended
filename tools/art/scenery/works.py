"""Lo que se construyó: fábricas, chimeneas, humo, casas, caños, grúas, torres y barcos."""
from math import cos, pi, sin

import numpy as np

from .matter import bricks, grain, lying, panels, planks, round_, shingles, streaks
from .noise import H, W, fbm
from .plane import XS, YS, line, oval, poly, rect


def box(p, x, base, w, h, color, tex=None, light=0, fall=.3, side=.18, rim=.2):
    """Un volumen: frente y, del lado de la luz, una cara angosta más clara."""
    s = max(2, w * .1) if side else 0
    p.part(rect(x, base - h, w, h), color, lambda u, v: light - fall * v, tex, rim=rim)
    if side:
        left = x + w - s if p.side > 0 else x
        p.part(rect(left, base - h, s, h), color, lambda u, v: light + side - fall * v, tex)


def window(p, x, y, w, h, glass, lit=0, frame=None, bars=True, light=0):
    """Ventana con marco, hoja y vidrio. Encendida derrama luz."""
    if frame is not None:
        p.part(rect(x - 1, y - 1, w + 2, h + 2), frame, light + .1)
    p.part(rect(x, y, w, h), glass, (lambda u, v: .25 - .3 * v) if lit else (lambda u, v: light - .1 + .3 * ((u + v) < .7)))
    if bars and w >= 5:
        p.part(line([(x + w / 2, y), (x + w / 2, y + h - 1)], .5), frame if frame is not None else glass, light - .35)
    if bars and h >= 7:
        p.part(line([(x, y + h * .45), (x + w - 1, y + h * .45)], .5), frame if frame is not None else glass, light - .35)
    if frame is not None:
        p.part(rect(x - 2, y + h + 1, w + 4, 1), frame, light + .3)
    if lit:
        p.glow(x + w / 2, y + h / 2, max(w, h) * 2.4, glass, .3 * lit)


def stack(p, x, base, top, w, color, light=0, bands=None, lamp=None):
    """Chimenea redonda: brillo a un lado, anillos, boca oscura y luz de aviso."""
    p.part(poly((x - w * .5, base), (x - w * .36, top), (x + w * .36, top), (x + w * .5, base)), color, lambda u, v: light + (round_(u if p.side < 0 else 1 - u, v)) - .12 * v, bricks(6, 4, .06))
    p.part(rect(x - w * .44, top - 2, w * .88, 4), color, lambda u, v: light + .14 + round_(u if p.side < 0 else 1 - u, v))
    p.part(oval(x, top - 2, w * .4, 1.4), color, light - .7)
    if bands:
        for k in (.08, .2):
            y = top + (base - top) * k
            p.part(rect(x - w * .4, y, w * .8, max(3, w * .4)), bands, lambda u, v: light + round_(u if p.side < 0 else 1 - u, v))
    if lamp:
        p.part(rect(x - 1, top - 5, 2, 2), lamp, .4)
        p.glow(x, top - 4, 12, lamp, .5, solid=True)


def smoke(p, x, y, color, tall=150, drift=60, r=5, grow=17, seed=1, light=0, alpha=.9, n=34):
    """Columna de humo que se ensancha y se dobla con el viento, con luz de un lado."""
    rng = np.random.default_rng(seed)
    curl = fbm(seed + 90, 40, 1, 4)
    for k in range(n):
        t = k / n
        px, py = x + drift * t ** 1.5 + rng.normal() * (1 + t * 7), y - tall * t
        rr = r + grow * t ** .8 * rng.uniform(.75, 1.15)
        fade = alpha * (1 - t ** 2.2 * .75)
        for dx in (-W, 0, W):
            x0, x1 = int(max(0, px + dx - rr * 1.6)), int(min(W, px + dx + rr * 1.6))
            y0, y1 = int(max(0, py - rr * 1.6)), int(min(H, py + rr * 1.6))
            if x0 >= x1 or y0 >= y1:
                continue
            area = (slice(y0, y1), slice(x0, x1))
            ax, ay = (XS[area] - px - dx) / rr, (YS[area] - py) / rr
            d = np.hypot(ax, ay * 1.08) + (curl[area] - .5) * .9
            lit = light + .3 - .75 * np.hypot(ax - .4 * p.side, ay + .45) * .7
            _blend(p, area, d < 1, color, lit, np.where(d < .78, fade, fade * .5))


def _blend(p, area, m, color, t, alpha):
    tone = p.tone(color, t)
    a = np.where(m, alpha, 0)
    bare = (p.a[area] == 0)[..., None]
    p.rgb[area] = np.where(bare & m[..., None], tone, p.rgb[area] + (tone - p.rgb[area]) * a[..., None])
    p.a[area] = np.maximum(p.a[area], a)


def hall(p, x, base, w, h, color, rng, glass="#FFB45A", light=0, roof="saw", lit=.4, tex=None):
    """Nave de fábrica: techo serrucho, ventanales, portones y tubos por fuera."""
    tex = tex if tex is not None else panels(20, 16, .06, 4, False, .12)
    box(p, x, base, w, h, color, tex, light)
    n = max(2, round(w / 22))
    s = w / n
    for k in range(n):
        a = x + k * s
        if roof == "saw":
            pts = ((a, base - h), (a, base - h - s * .6), (a + s, base - h)) if p.side < 0 else ((a, base - h), (a + s, base - h - s * .6), (a + s, base - h))
            p.part(poly(*pts), color, light + .02, tex, rim=.3)
        elif roof == "flat" and rng.random() < .5:
            box(p, a + s * .2, base - h, s * .5, rng.uniform(4, 9), color, None, light - .05)
    rows = max(1, int((h - 8) // 15))
    for r in range(rows):
        for k in range(int((w - 8) // 9)):
            on = rng.random() < lit
            window(p, x + 6 + k * 9, base - h + 7 + r * 15, 5, 8, glass if on else mixed(color, p.dark, .55), .7 if on else 0, None, False, light)
    for k in range(int(w // 60) + 1):
        a = x + rng.uniform(.1, .85) * w
        p.part(rect(a, base - h * .92, 3, h * .92), color, lambda u, v: light - .1 + .4 * (u < .5))


def mixed(a, b, t):
    from .plane import mix
    return mix(a, b, t)


def silo(p, x, base, w, h, color, light=0, rings=5, dome=True):
    """Tanque redondo con aros y escalera."""
    p.part(rect(x, base - h, w, h), color, lambda u, v: light + round_(u if p.side < 0 else 1 - u, v) - .1 * v, streaks(8, .08))
    if dome:
        p.part(oval(x + w / 2, base - h, w / 2 - .5, w * .16), color, lambda u, v: light + .3 - .3 * v)
    for k in range(1, rings):
        y = base - h + h * k / rings
        p.part(rect(x, y, w, 1), color, lambda u, v: light - .3 + round_(u if p.side < 0 else 1 - u, v))
        p.part(rect(x, y + 1, w, 1), color, lambda u, v: light + .16 + round_(u if p.side < 0 else 1 - u, v))
    lx = x + w * .78
    p.part(line([(lx, base - h), (lx, base)], .5), color, light - .5)
    p.part(line([(lx + 4, base - h), (lx + 4, base)], .5), color, light - .5)
    for y in range(int(base - h), int(base), 4):
        p.part(line([(lx, y), (lx + 4, y)], .5), color, light - .4)


def pipe(p, pts, r, color, light=0, flanges=True):
    """Cañería con codos: brillo arriba en los tramos acostados y a un lado en los parados."""
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        if abs(y1 - y2) < abs(x1 - x2):
            a, b = min(x1, x2), max(x1, x2)
            p.part(rect(a - r * .6, y1 - r, b - a + r * 1.2, r * 2), color, lambda u, v: light + lying(u, v), streaks(4, .05))
        else:
            a, b = min(y1, y2), max(y1, y2)
            p.part(rect(x1 - r, a - r * .6, r * 2, b - a + r * 1.2), color, lambda u, v: light + round_(u if p.side < 0 else 1 - u, v), streaks(4, .05))
        if flanges:
            n = max(1, int(np.hypot(x2 - x1, y2 - y1) // 60))
            for k in range(n + 1):
                fx, fy = x1 + (x2 - x1) * (k + .5) / (n + 1), y1 + (y2 - y1) * (k + .5) / (n + 1)
                if abs(y1 - y2) < abs(x1 - x2):
                    p.part(rect(fx - 2, fy - r - 1.5, 4, r * 2 + 3), color, lambda u, v: light + .08 + lying(u, v), rim=.1)
                else:
                    p.part(rect(fx - r - 1.5, fy - 2, r * 2 + 3, 4), color, lambda u, v: light + .08 + round_(u if p.side < 0 else 1 - u, v), rim=.1)
    for x, y in pts[1:-1]:
        p.part(oval(x, y, r * 1.2), color, lambda u, v: light + .4 - 1.1 * np.hypot(u - .36, v - .3))


def truss(p, x1, y1, x2, y2, h, color, light=0, step=None):
    """Viga reticulada."""
    n = max(2, round(np.hypot(x2 - x1, y2 - y1) / (step or h)))
    nx, ny = -(y2 - y1), x2 - x1
    d = np.hypot(nx, ny)
    nx, ny = nx / d * h, ny / d * h
    p.part(line([(x1, y1), (x2, y2)], .9), color, light + .12)
    p.part(line([(x1 + nx, y1 + ny), (x2 + nx, y2 + ny)], .9), color, light - .1)
    for k in range(n):
        a, b = k / n, (k + 1) / n
        ax, ay, bx, by = x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b
        p.part(line([(ax, ay), (bx + nx, by + ny)] if k % 2 else [(ax + nx, ay + ny), (bx, by)], .5), color, light)


def crane(p, x, base, tall, reach, color, light=0, flip=1, load=40):
    """Grúa torre: mástil, pluma, contrapeso, cabina y gancho."""
    truss(p, x - 4, base, x - 4, base - tall, 8, color, light, 9)
    y = base - tall
    truss(p, x - flip * reach * .32, y, x + flip * reach, y, -6, color, light + .04, 8)
    p.part(poly((x - 2, y - 6), (x, y - 24), (x + 2, y - 6)), color, light)
    for end in (x + flip * reach * .86, x - flip * reach * .3):
        p.part(line([(x, y - 24), (end, y - 6)], .5), color, light + .1)
    p.part(rect(x - flip * reach * .34 - 6, y - 1, 12, 10), color, light - .2, rim=.2)
    p.part(rect(x - 5, y, 10, 9), color, light + .05, rim=.3)
    hx = x + flip * reach * .7
    p.part(line([(hx, y), (hx, y + load)], .5), color, light - .1)
    p.part(rect(hx - 3, y + load, 6, 5), color, light, rim=.2)
    p.part(line([(hx, y + load + 5), (hx, y + load + 9), (hx + 3, y + load + 10), (hx + 4, y + load + 7)], .7), color, light)


def house(p, x, base, w, h, wall, roof, rng, glass="#FFC86A", lit=.3, light=0, pitch=.42, tex=None, chimney=True, trim=None, style="gable"):
    """Casa con alero, tejas, ventanas con marco y chimenea."""
    trim = trim if trim is not None else mixed(wall, p.light, .3)
    top = base - h
    box(p, x, base, w, h, wall, tex if tex is not None else grain(int(x) % 9 + 2, 30, .1), light, .28, .16, 0)
    peak = w * pitch
    if chimney:
        cx = x + w * (.24 if rng.random() < .5 else .72)
        box(p, cx, top - peak * .3, w * .1 + 3, peak * .5 + 8, wall, bricks(6, 4, .08), light - .08, .2, .2)
        p.part(rect(cx - 1, top - peak * .8 - 9, w * .1 + 5, 2), wall, light + .15)
    if style == "gable":
        p.part(poly((x - 3, top + 1), (x + w * .5, top - peak), (x + w + 2, top + 1)), roof, lambda u, v: light + (.12 if p.side > 0 else -.1) * np.sign(u - .5) - .12 * v, shingles(8, 5, .1, int(x) % 5 + 1), rim=.22)
    else:
        p.part(poly((x - 3, top + 1), (x + 5, top - peak * .7), (x + w - 6, top - peak * .7), (x + w + 2, top + 1)), roof, lambda u, v: light + .08 - .2 * v, shingles(8, 5, .1, int(x) % 5 + 1), rim=.24)
    p.part(rect(x, top + 1, w, 3), wall, light - .42)
    cols, rows = max(1, int((w - 8) // 14)), max(1, int((h - 10) // 20))
    gap = w / cols
    for r in range(rows):
        for k in range(cols):
            wx, wy = x + gap * (k + .5) - 3.5, top + 9 + r * 20
            if r == rows - 1 and k == cols // 2 and h > 30:
                p.part(rect(wx - 1, base - 15, 9, 15), trim, light - .1)
                p.part(rect(wx, base - 14, 7, 14), roof, light - .3, planks(3, .1, 5, True))
                continue
            on = rng.random() < lit
            window(p, wx, wy, 7, 9, glass if on else mixed(wall, p.dark, .62), 1 if on else 0, trim, True, light)


def pylon(p, x, base, tall, color, light=0, w=26):
    """Torre de alta tensión."""
    top = base - tall
    for s in (-1, 1):
        p.part(line([(x + s * w * .5, base), (x + s * w * .12, top + tall * .3), (x + s * 1.5, top)], .8), color, light + s * p.side * .12)
    levels = 7
    for k in range(levels):
        a, b = k / levels, (k + 1) / levels
        wa, wb = w * (.5 - .4 * a), w * (.5 - .4 * b)
        ya, yb = base - tall * .8 * a, base - tall * .8 * b
        p.part(line([(x - wa, ya), (x + wb, yb)], .5), color, light - .05)
        p.part(line([(x + wa, ya), (x - wb, yb)], .5), color, light + .05)
    for y, r in ((top + tall * .08, w * .7), (top + tall * .22, w * .95)):
        truss(p, x - r, y, x + r, y, -3, color, light, 6)
        for s in (-1, 1):
            p.part(line([(x + s * r, y), (x + s * r, y + 6)], .7), color, light + .3)
    return [(x + s * w * .95, top + tall * .22 + 6) for s in (-1, 1)]


def wire(p, a, b, sag, color, light=0, r=.5):
    pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)) for t in np.linspace(0, 1, 14)]
    p.part(line(pts, r), color, light)
    return pts


def bunting(p, a, b, sag, colors, cord="#2A2438", light=0, size=8):
    pts = wire(p, a, b, sag, cord)
    for k, ((x1, y1), (x2, y2)) in enumerate(zip(pts, pts[1:])):
        x, y = (x1 + x2) / 2, (y1 + y2) / 2
        p.part(poly((x - size * .45, y), (x + size * .45, y), (x, y + size)), colors[k % len(colors)], lambda u, v: light + .1 - .3 * v)


def gear(p, x, y, r, color, light=0, teeth=14, turn=0, spokes=5):
    pts = []
    for k in range(teeth):
        for f, rr in ((0, r), (.32, r), (.42, r * .86), (.9, r * .86)):
            a = turn + (k + f) * 2 * pi / teeth
            pts.append((x + cos(a) * rr, y + sin(a) * rr))
    p.part(poly(*pts), color, lambda u, v: light + .16 - .3 * v + .14 * p.side * (u - .5) * 2, grain(3, 40, .08), rim=.2)
    p.part(oval(x, y, r * .66), color, lambda u, v: light - .34 + .3 * v)
    for k in range(spokes):
        a = turn + k * 2 * pi / spokes
        p.part(line([(x, y), (x + cos(a) * r * .7, y + sin(a) * r * .7)], r * .07 + .6), color, light + .06, rim=.12)
    p.part(oval(x, y, r * .2), color, lambda u, v: light + .3 - .6 * np.hypot(u - .4, v - .35), rim=.12)


def ship(p, x, y, length, color, light=0, guns=True, glass="#FFE0A0", lit=.8, flip=1):
    """Barco de guerra de costado: casco, línea de flotación, puente y cañones."""
    L, f = length, flip
    at = lambda u, v: (x + f * L * u, y - L * v)
    p.part(poly(at(-.5, .13), at(.56, .17), at(.44, 0), at(-.42, 0)), color, lambda u, v: light + .12 - .4 * v, panels(20, 10, .05, 5, False, .1), rim=.26)
    p.part(poly(at(-.44, .03), at(.465, .03), at(.44, 0), at(-.42, 0)), color, light - .4)
    for k in range(int(L // 14)):
        px, py = at(-.38 + k * 14 / L, .085)
        p.part(oval(px, py, 1.6), glass if k % 3 else color, .1 if k % 3 else -.4)
    for u, v, w, h in ((-.14, .15, .3, .11), (-.1, .26, .2, .08), (-.05, .34, .1, .05)):
        cx, cy = at(u + w / 2, v)
        box(p, cx - L * w / 2, cy, L * w, L * h, color, panels(20, 10, .05, 6, False, .1), light + .04)
        if lit:
            p.part(rect(cx - L * w * .42, cy - L * h * .72, L * w * .84, max(2, L * h * .26)), glass, lambda u, v: .1 - .2 * v)
            p.glow(cx, cy - L * h * .6, L * w * .6, glass, .22 * lit)
    mx, my = at(0, .39)
    p.part(line([(mx, my), (mx, my - L * .16)], .9), color, light)
    p.part(line([(mx - 7, my - L * .09), (mx + 7, my - L * .09)], .6), color, light)
    if guns:
        for u in (.24, .36):
            gx, gy = at(u, .165 if u < .3 else .175)
            p.part(line([(gx, gy - L * .03), (gx + f * L * .15, gy - L * .055)], max(1, L * .008)), color, light + .1)
            p.part(poly((gx - L * .05, gy), (gx - L * .035, gy - L * .05), (gx + L * .035, gy - L * .05), (gx + L * .05, gy)), color, light + .06, rim=.26)
