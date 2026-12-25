"""
Pincel de los retratos. Se pinta en grande, con curvas y luz, y al final cada pixel toma el color que más pesa en su lugar:
así los bordes quedan nítidos y solo aparecen colores de la paleta.

Cada pieza guarda qué material es y cuánta luz recibe. Pliegues, mechones y sombras no pintan colores: suben o bajan esa luz.
"""
import cv2
import numpy as np
from PIL import Image

SIZE = 84
#: Puntos por pixel mientras se pinta.
S = 8
FULL = SIZE * S
#: De frente y algo arriba: quien habla mira a la derecha y la cara queda iluminada.
LIGHT = np.array((.46, -.62, .64))
#: Cortes entre los seis tonos.
CUTS = np.array((.13, .33, .53, .79, .94))
LINE = 6
INK = (22, 14, 34)


def hexa(value) -> np.ndarray:
    if not isinstance(value, str):
        return np.array(value, float)
    value = value.lstrip("#")
    return np.array([int(value[i:i + 2], 16) for i in (0, 2, 4)], float)


# ------------------------------------------------------------------ color

_M1 = np.array(((.4122214708, .5363325363, .0514459929), (.2119034982, .6806995451, .1073969566), (.0883024619, .2817188376, .6299787005)))
_M2 = np.array(((.2104542553, .7936177850, -.0040720468), (1.9779984951, -2.4285922050, .4505937099), (.0259040371, .7827717662, -.8086757660)))


def to_lab(color) -> np.ndarray:
    c = hexa(color) / 255
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return _M2 @ np.cbrt(_M1 @ c)


def from_lab(lab) -> tuple:
    c = np.linalg.inv(_M1) @ (np.linalg.inv(_M2) @ lab) ** 3
    c = np.clip(c, 0, 1)
    c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    return tuple(int(round(v)) for v in np.clip(c * 255, 0, 255))


def _turn(a: float, b: float, goal: float, amount: float) -> tuple:
    """Gira el matiz hacia `goal`, en grados, sin pasarse."""
    hue, chroma = np.degrees(np.arctan2(b, a)), np.hypot(a, b)
    step = (goal - hue + 180) % 360 - 180
    hue = np.radians(hue + np.clip(step, -amount, amount))
    return chroma * np.cos(hue), chroma * np.sin(hue)


def ramp(color) -> list:
    """Seis tonos y la línea. Al oscurecer, el matiz se va al violeta; al aclarar, al amarillo."""
    L, a, b = to_lab(color)
    dark = 1 - .35 * max(0, (.45 - L) / .45)
    out = []
    for dl, chroma, goal, turn in ((-.235, .72, -40, 22), (-.155, .92, -40, 14), (-.075, 1.04, -40, 6), (0, 1, 0, 0), (.065, .96, 95, 7), (.135, .74, 95, 12)):
        dl *= dark if dl < 0 else 1 + .5 * max(0, .5 - L)
        aa, bb = _turn(a * chroma, b * chroma, goal, turn)
        # Hasta un gris tiene sombra fría.
        cool = max(0, -dl) * .10
        out.append(from_lab((min(.985, max(.10, L + dl)), aa + cool * .35, bb - cool)))
    aa, bb = _turn(a * .62, b * .62, -50, 34)
    out.append(from_lab((min(.34, .13 + L * .17), aa + .006, bb - .016)))
    return out


# ----------------------------------------------------------------- formas

def curve(*points, closed=True, step=.5) -> np.ndarray:
    """Curva suave por los puntos. Un tercer valor distinto de cero deja una esquina."""
    p = np.array([(q[0], q[1]) for q in points], float)
    sharp = [len(q) > 2 and bool(q[2]) for q in points]
    n = len(p)
    tangent = np.zeros_like(p)
    for i in range(n):
        if sharp[i] or (not closed and i in (0, n - 1)):
            continue
        before, after = p[i] - p[i - 1], p[(i + 1) % n] - p[i]
        da, db = max(np.linalg.norm(before), 1e-6), max(np.linalg.norm(after), 1e-6)
        way = before / da * db + after / db * da
        tangent[i] = way / (da + db)
    out = []
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        d = np.linalg.norm(p[j] - p[i])
        c1, c2 = p[i] + tangent[i] * d / 3, p[j] - tangent[j] * d / 3
        t = np.linspace(0, 1, max(2, int(d / step)), endpoint=False)[:, None]
        out.append((1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t ** 2 * c2 + t ** 3 * p[j])
    if not closed:
        out.append(p[-1:])
    return np.concatenate(out)


def oval(x, y, rx, ry=None, tilt=0) -> np.ndarray:
    t = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    ry = ry or rx
    u, v, a = np.cos(t) * rx, np.sin(t) * ry, np.radians(tilt)
    return np.stack((x + u * np.cos(a) - v * np.sin(a), y + u * np.sin(a) + v * np.cos(a)), 1)


def ribbon(points, widths) -> np.ndarray:
    """Trazo que cambia de grosor: `widths` son radios repartidos a lo largo."""
    path = curve(*points, closed=False)
    along = np.linspace(0, 1, len(path))
    r = np.interp(along, np.linspace(0, 1, len(widths)), widths)[:, None]
    d = np.gradient(path, axis=0)
    normal = np.stack((-d[:, 1], d[:, 0]), 1) / np.maximum(np.linalg.norm(d, axis=1)[:, None], 1e-6)
    return np.concatenate((path + normal * r, (path - normal * r)[::-1]))


def spikes(points, long, n, seed=1, jitter=.35) -> np.ndarray:
    """Borde de pelo: mechones en punta a lo largo de una curva, hacia su izquierda."""
    rng = np.random.default_rng(seed)
    path = curve(*points, closed=False)
    at = np.linspace(0, len(path) - 1, n * 2 + 1).astype(int)
    d = np.gradient(path, axis=0)
    out = []
    for i, k in enumerate(at):
        normal = np.array((d[k, 1], -d[k, 0])) / max(np.linalg.norm(d[k]), 1e-6)
        reach = long * (1 - jitter * rng.random()) if i % 2 else 0
        out.append(path[k] + normal * reach + (d[k] / max(np.linalg.norm(d[k]), 1e-6)) * reach * .55)
    return np.array(out)


# ------------------------------------------------------------------ lienzo

class Portrait:
    def __init__(self, seed=7):
        self.mat = np.full((FULL, FULL), -1, np.int16)
        self.tone = np.zeros((FULL, FULL), np.float32)
        self.inked = np.zeros((FULL, FULL), bool)
        self.ramps: list = []
        self.dots: list = []
        self.rng = np.random.default_rng(seed)
        y, x = np.mgrid[0:FULL, 0:FULL].astype(np.float32) / FULL
        # Atrás y abajo llega menos luz.
        self.falloff = .08 * (x - .5) - .14 * (y - .42)

    def material(self, color) -> int:
        tones = ramp(color) if not isinstance(color, list) else color
        if tones not in self.ramps:
            self.ramps.append(tones)
        return self.ramps.index(tones)

    def mask(self, *shapes) -> np.ndarray:
        image = np.zeros((FULL, FULL), np.uint8)
        for shape in shapes:
            cv2.fillPoly(image, [np.round(np.asarray(shape) * S * 16).astype(np.int32)], 1, shift=4)
        return image > 0

    def _lit(self, mask, depth, flat) -> np.ndarray:
        """Luz de 0 a 1 como si la pieza tuviera volumen."""
        ys, xs = np.flatnonzero(mask.any(1)), np.flatnonzero(mask.any(0))
        out = np.zeros(mask.shape, np.float32)
        if not len(ys):
            return out
        box = np.s_[max(ys[0] - 4, 0):ys[-1] + 5, max(xs[0] - 4, 0):xs[-1] + 5]
        inside = cv2.distanceTransform(np.pad(mask[box], 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1] / S
        r = max(.8, min(depth, float(inside.max()) * 1.02))
        height = r * np.sqrt(np.clip(1 - (1 - np.clip(inside / r, 0, 1)) ** 2, 0, 1))
        height = cv2.GaussianBlur(height, (0, 0), S * min(1.6, .35 + r * .09))
        gy, gx = np.gradient(height, 1 / S)
        size = np.sqrt(gx ** 2 + gy ** 2 + 1)
        lambert = (gx * -LIGHT[0] + gy * -LIGHT[1] + LIGHT[2]) / size
        # Una cara plana cae en el tono base.
        out[box] = .66 + (lambert - LIGHT[2]) * flat
        return out

    def part(self, shapes, color, depth=9, flat=.72, line=.8, cast=.2, lift=0, clip=None, under=None) -> np.ndarray:
        """
        Una pieza con volumen. `depth`: qué tan redondo es su borde. `cast`: sombra que deja debajo.
        `lift` aclara u oscurece toda la pieza. `under` limita dónde se ve la línea.
        """
        shapes = shapes if isinstance(shapes, (list, tuple)) else [shapes]
        mask = self.mask(*shapes)
        if clip is not None:
            mask &= clip
        if cast:
            move = np.float32(((1, 0, -1.3 * S), (0, 1, 2.6 * S)))
            shade = cv2.GaussianBlur(cv2.warpAffine(mask.astype(np.float32), move, (FULL, FULL)), (0, 0), .7 * S)
            self.tone -= shade * cast
        material = self.material(color)
        if line:
            wide = int(round(line * S))
            brush = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (wide * 2 + 1, wide * 2 + 1))
            edge = cv2.dilate(mask.astype(np.uint8), brush) > 0
            edge &= ~mask
            if under is not None:
                edge &= under
            self.mat[edge], self.inked[edge] = material, True
        self.mat[mask], self.inked[mask] = material, False
        self.tone[mask] = (self._lit(mask, depth, flat) + self.falloff + lift)[mask]
        return mask

    def fill(self, shape, color, tone=.66, clip=None) -> np.ndarray:
        """Color plano, sin volumen ni línea."""
        mask = self.mask(*(shape if isinstance(shape, (list, tuple)) else [shape]))
        if clip is not None:
            mask &= clip
        self.mat[mask], self.inked[mask], self.tone[mask] = self.material(color), False, tone
        return mask

    def light(self, shape, amount, soft=.4, clip=None):
        """Suma o resta luz. Con `soft` 0 el borde es un corte."""
        mask = self.mask(*(shape if isinstance(shape, (list, tuple)) else [shape])).astype(np.float32)
        if soft:
            mask = cv2.GaussianBlur(mask, (0, 0), soft * S)
        if clip is not None:
            mask = mask * clip
        self.tone += mask * amount

    def ink(self, points, widths, color=None, clip=None):
        """Línea de tinta. Sin color, usa la del material que pisa."""
        mask = self.mask(ribbon(points, widths))
        mask &= (self.mat >= 0) if clip is None else clip
        if color is not None:
            self.mat[mask] = self.material(color)
        self.inked[mask] = True

    def fold(self, points, width=1.1, amount=.24, glow=.13):
        """Pliegue de tela: un surco oscuro que se afina y su canto con luz."""
        here = self.mat >= 0
        path = np.array([(q[0], q[1]) for q in points], float)
        self.light(ribbon(points, (.15, width, .15)), -amount, .3, here)
        if glow:
            self.light(ribbon([tuple(q) for q in path + (-.5, width * 1.5 + .5)], (.1, width * .8, .1)), glow, .3, here)

    def strands(self, paths, width=.7, amount=.2):
        """Mechones: trazos que nacen gruesos y terminan en punta. Un valor negativo los oscurece."""
        for path in paths:
            self.light(ribbon(path, (width, width * .9, .05)), amount, .12)

    def fuzz(self, mask, angle, n=60, long=3.2, amount=.13):
        """Textura de pelo: trazos cortos y sueltos en una dirección."""
        ys, xs = np.nonzero(mask)
        if not len(ys):
            return
        for k in self.rng.integers(0, len(ys), n):
            x, y = xs[k] / S, ys[k] / S
            a = np.radians(angle(x, y) if callable(angle) else angle) + self.rng.normal(0, .22)
            r = long * self.rng.uniform(.6, 1.3)
            stroke = ribbon([(x, y), (x + np.cos(a) * r * .5, y + np.sin(a) * r * .5 + .15), (x + np.cos(a) * r, y + np.sin(a) * r)], (.45, .4, .05))
            self.light(stroke, amount * (1 if self.rng.random() < .45 else -1), .1, mask)

    def dot(self, x, y, color, w=1, h=1):
        """Pixeles exactos, encima de todo: brillos, pecas y ojos."""
        self.dots.append((int(round(x)), int(round(y)), w, h, tuple(int(v) for v in hexa(color))))

    def map(self, x, y, rows, colors):
        """Dibujo a mano, pixel por pixel: cada letra es un color."""
        for j, row in enumerate(rows):
            for i, letter in enumerate(row):
                if letter in colors:
                    self.dot(x + i, y + j, colors[letter])

    # --------------------------------------------------------- a pixeles

    def image(self) -> Image.Image:
        level = np.digitize(self.tone, CUTS)
        level[self.inked] = LINE
        code = np.where(self.mat >= 0, self.mat * 7 + level, -1)
        found = np.unique(code)
        weight = np.stack([(code == c).reshape(SIZE, S, SIZE, S).mean((1, 3)) * (1.0 if c < 0 else 1.45 if c % 7 == LINE else 1) for c in found])
        pick = found[weight.argmax(0)]
        pick = self._clean(pick)
        table = np.array([tone for tones in self.ramps for tone in tones] + [(0, 0, 0)], np.uint8)
        out = np.zeros((SIZE, SIZE, 4), np.uint8)
        out[..., :3] = table[pick]
        out[..., 3] = np.where(pick >= 0, 255, 0)
        out[pick < 0] = 0
        for x, y, w, h, color in self.dots:
            out[max(y, 0):y + h, max(x, 0):x + w] = (*color, 255)
        return Image.fromarray(out, "RGBA")

    @staticmethod
    def _clean(pick: np.ndarray) -> np.ndarray:
        """Quita los pixeles sueltos: un punto sin compañía es ruido, no detalle."""
        out = pick.copy()
        near = np.stack([np.roll(pick, move, (0, 1)) for move in ((1, 0), (-1, 0), (0, 1), (0, -1))])
        lonely = (near != pick).all(0) & (pick >= 0) & (pick % 7 != LINE)
        for y, x in zip(*np.nonzero(lonely)):
            around = [c for c in near[:, y, x] if c >= 0 and c // 7 == pick[y, x] // 7]
            if around:
                out[y, x] = max(set(around), key=around.count)
        return out
