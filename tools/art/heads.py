"""
Cabezas del acabado nuevo: cada personaje tiene la especie, el sombrero y los colores de su retrato.

Las coordenadas son relativas al centro de la cabeza (radio ~8.5) y todas miran a la derecha.
El reparto está en los módulos heads_*; aquí vive lo que comparten.
"""
from pixel import cap, ell, poly, ramp, rgb

INK = "#22141E"


class Head:
    """Un lienzo corrido al centro de la cabeza, con la postura a mano."""

    def __init__(self, canvas, look, x, y, pose):
        self.c, self.look, self.x, self.y, self.pose = canvas, look, x, y, pose

    def _move(self, shape):
        kind, x, y = shape[0], self.x, self.y
        if kind == "poly":
            return poly(*((px + x, py + y) for px, py in shape[1]))
        if kind == "ell":
            return ell(shape[1] + x, shape[2] + y, *shape[3:])
        return cap(shape[1] + x, shape[2] + y, shape[3] + x, shape[4] + y, *shape[5:])

    def _all(self, shapes):
        return [self._move(shape) for shape in (shapes if isinstance(shapes, list) else [shapes])]

    def mask(self, shapes):
        return self.c.mask(self._all(shapes))

    def part(self, shapes, color, **kw):
        return self.c.part(self._all(shapes), color, **kw)

    def flat(self, shapes, color, clip=None):
        return self.c.flat(self._all(shapes), color, clip)

    def crease(self, shapes, color, **kw):
        return self.c.crease(self._all(shapes), color, **kw)

    def dot(self, x, y, color, w=1, h=1):
        self.c.dot(self.x + x, self.y + y, color, w, h)

    # ---------------------------------------------------------------- piezas comunes

    def neck(self, r=3.4):
        """Cuello visible: baja desde la cabeza hasta los hombros."""
        self.part(cap(-1, 5, -2.4, 9 + self.look.neck, r, r + .6), self.look.fur, light=0)

    def skull(self, muzzle=4.0, drop=3.4, tip=2.3, rx=8.6, ry=8.4, root=4.6, color=None):
        """Cráneo y hocico de una sola pieza. Devuelve su máscara, para pintar manchas sin salirse."""
        return self.part([ell(0, 0, rx, ry), cap(4, 2.6, 5 + muzzle, drop, root, tip)], color or self.look.fur)

    def ear(self, points, inner=None, color=None, inner_color=None):
        self.part(poly(*points), color or self.look.fur, shade=1)
        if inner:
            self.flat(poly(*inner), inner_color or self.look.ear_inner)

    def round_ear(self, x, y, r, inner=None, color=None, inner_color=None):
        self.part(ell(x, y, r, r * 1.05), color or self.look.fur, shade=1)
        if inner:
            self.flat(ell(x + .4, y + .4, inner, inner * 1.05), inner_color or self.look.ear_inner)

    def nose(self, x, y, color=INK, w=2, h=2):
        self.dot(x, y, color, w, h)
        if w > 1:
            self.dot(x, y, ramp(color)[3] if color != INK else "#6A5662")

    def mouth(self, x, y, long=4, color="#5A3034"):
        self.dot(x - long + 1, y, color, long)

    def eye(self, x=5, y=-1.6, kind="open"):
        """Ojo a la medida del sprite. Los párpados distinguen a cada uno tanto como la especie."""
        px, k = self.c.px, self.c.k
        ox, oy = int((self.x + x) * k) - 1, int((self.y + y) * k) - 1
        iris, lid = ramp(self.look.eye), ramp(self.look.lid or self.look.fur)[0]

        def dot(dx, dy, color, w=1, h=1):
            px[oy + dy:oy + dy + h, ox + dx:ox + dx + w] = (*(rgb(color) if isinstance(color, str) else color), 255)

        if self.pose.blink or kind == "shut":
            dot(0, 2, INK, 4)
            return
        if kind == "bead":
            dot(1, 0, INK, 2, 3)
            dot(1, 0, "#FFFFFF")
            return
        if kind == "bird":
            dot(0, 0, INK, 4, 4)
            dot(0, 0, iris[3], 4)
            dot(0, 1, iris[2], 1, 2)
            dot(3, 1, iris[2], 1, 2)
            dot(0, 3, iris[1], 4)
            dot(1, 1, "#FFFFFF")
            return
        dot(0, 0, "#FFF6E6", 4, 4)
        dot(1, 0, iris[0], 3)
        dot(1, 1, iris[2], 3, 2)
        dot(1, 3, iris[3], 3)
        dot(2, 1, INK, 1, 2)
        dot(1, 1, "#FFFFFF")
        dot(0, 3, "#D8C8C0")
        dot(0, -1, INK, 4)
        if kind in ("low", "sly", "stern"):
            # Párpado a media asta: el iris se ve cortado.
            dot(0, -1, lid, 4)
            dot(0, 0, INK, 4)
            dot(1, 1, "#FFFFFF")
        if kind == "sly":
            dot(-1, 0, INK)
        if kind == "stern":
            dot(-1, -2, INK, 2)
            dot(1, -1, INK, 3)
        if kind == "lash":
            dot(-1, -1, INK)
            dot(-1, 0, INK)
            dot(-2, -2, INK)

    # ---------------------------------------------------------------- sombreros

    def hard_hat(self, color, y=0.0):
        """Casco de obra: cúpula con nervio y visera."""
        self.part(ell(0, -7 + y, 8.4, 6.8), color, clip=~self.mask(poly((-14, -5 + y), (14, -5 + y), (14, 8), (-14, 8))))
        self.crease([cap(-1.6, -13 + y, -1.8, -6 + y, .5), cap(2.6, -13 + y, 2.8, -6 + y, .5)], color)
        self.part(cap(-8.6, -5 + y, 10.6, -5 + y, 1.4), color, shade=1)

    def goggles(self, lens, frame="#C89A48", y=0.0):
        self.part(cap(-8, -4.6 + y, 6, -7.4 + y, 1.1), "#4E3A34", shade=1, light=0)
        for x, dy in ((6.6, -7), (1.6, -7)):
            self.part(ell(x, dy + y, 3), frame, shade=1)
            self.flat(ell(x, dy + y, 1.7), lens)
            self.dot(x - .6, dy - 1 + y, "#FFFFFF")

    def kerchief(self, color, knot=True):
        """Pañuelo en la cabeza, anudado atrás."""
        if knot:
            self.part([poly((-8, -3), (-14, -5), (-12, 0)), poly((-8, -3), (-12, 3), (-8, 3))], color, shade=1)
        self.part(poly((-8.8, -1), (-8, -7), (-3, -10), (4, -9.6), (8.4, -5.4), (3, -6.4), (-3, -4.4), (-7, 1)), color, shade=1)
        self.crease(cap(-6, -4, 3, -7.8, .5), color)
