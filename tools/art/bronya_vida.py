"""Le da vida a Bronya partiendo de los dibujos del autor: respira y parpadea en reposo, tiene gesto de espera
y sus coletas salen aparte del cuerpo para que el juego las mueva (src/entities/pigtails.ts).

    python3 tools/art/bronya_vida.py [hoja_de_revision.png]

Trabaja sobre la lámina ya armada y se puede repetir: los dibujos originales quedan enteros en «entera/…».
Si se vuelve a correr bronya_studies.py, hay que correr este después. Pide Pillow y numpy.
"""
from collections import deque
from pathlib import Path
import json
import re
import sys

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'src/assets'
FULL = (72, 64)
CELL = (96, 88)
COLUMNS = 10
# El arma o el brazo tapan la coleta: en estos cuadros, que duran un instante, queda dibujada en el cuerpo.
COVERED = re.compile(r'^bronya/(hammer/[12]|maul/(swing|back|up|spin)/[12]|spear/spin/[12]|spear/up/2|hurt/0|rise/[01]|roll/\d)$')
# Hasta qué fila baja la coleta, contando desde la cinta, donde debajo hay cuerpo del mismo tono.
SHORT = {'dash/0': 12, 'hammer/3': 9, 'maul/swing/3': 9, 'maul/dive/0': 9, 'glide/0': 17, 'glide/1': 15, 'hold/1': 17,
         'swim/0': 9, 'swim/1': 8, 'swim/2': 8, 'swim/3': 8}
# De frente se ven las dos coletas; de perfil, solo la de atrás.
FRONT = re.compile(r'^bronya/(aim|airshoot|idle|afk|sit|chained/sit|run|runshoot|hug)/|^bronya/shoot/0$')
SKIN, SKIN_SHADE, LASH = (255, 227, 215), (231, 205, 198), (58, 40, 52)


def load():
    boxes = json.loads((OUT / 'bronya.json').read_text())
    sheet = Image.open(OUT / 'bronya.webp').convert('RGBA')
    whole = {}
    for name, (x, y, w, h, tx, ty, fw, fh) in boxes.items():
        if name.startswith(('entera/', 'coleta/')):
            continue
        source = boxes.get(f'entera/{name}')
        if source:
            x, y, w, h, tx, ty, fw, fh = source
        piece = np.array(sheet.crop((x, y, x + w, y + h)))
        piece[piece[:, :, 3] == 0] = 0
        whole[name] = [piece, tx, ty, fw, fh]
    return whole


def spread(near):
    pad = np.pad(near, 1)
    return pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]


def flood(seed, allowed):
    mask = np.zeros_like(allowed)
    queue = deque(zip(*np.where(seed & allowed)))
    for spot in queue:
        mask[spot] = True
    while queue:
        y, x = queue.popleft()
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < mask.shape[0] and 0 <= u < mask.shape[1] and allowed[v, u] and not mask[v, u]:
                mask[v, u] = True
                queue.append((v, u))
    return mask


def tones(a):
    r, g, b, alpha = [a[:, :, i].astype(int) for i in range(4)]
    return r, g, b, alpha > 0, r + g + b, np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)


def ribbon(a):
    """Fila más alta, y primera y última columna de las cintas rojas que atan las coletas."""
    r, g, b, solid, total, _ = tones(a)
    red = solid & (r > g + 45) & (r > b + 25) & (r > 90) & (b > 30)
    light = solid & (total > 400) & (abs(r - g) < 30) & (b >= g - 4)
    spots = [(y, x) for y, x in zip(*np.where(red)) if light[max(0, y - 6):y + 7, max(0, x - 9):x + 1].sum() > 8]
    if not spots:
        return None
    top = min(y for y, _ in spots)
    columns = [x for y, x in spots if y < top + 5]
    return top, min(columns), max(columns)


def pigtail(a, limit, top):
    _, _, _, solid, total, sat = tones(a)
    rows = np.arange(a.shape[0])[:, None]
    soft = solid & (total > 150) & (sat < 46) & limit
    mask = flood(soft & (total > 420) & (rows < top + 9), soft)
    # El contorno oscuro va con la coleta, y también las sombras que quedan encerradas en ella.
    empty = np.pad(~solid, 1, constant_values=True)
    edge = empty[:-2, 1:-1] | empty[2:, 1:-1] | empty[1:-1, :-2] | empty[1:-1, 2:]
    pad = np.pad(mask, 1)
    corners = pad[:-2, :-2] | pad[:-2, 2:] | pad[2:, :-2] | pad[2:, 2:]
    mask |= (spread(mask) | corners) & edge & solid & limit & (sat < 46)
    for _ in range(3):
        pad = np.pad(mask, 1).astype(int)
        mask |= (pad[:-2, 1:-1] + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:] >= 3) & solid & limit
    return mask


def split(name, a):
    """Máscaras de la coleta de atrás y la de adelante, o nada si no se pueden separar."""
    if COVERED.match(name):
        return []
    found = ribbon(a)
    if not found:
        return []
    top, first, last = found
    rows, cols = np.ogrid[:a.shape[0], :a.shape[1]]
    reach = SHORT.get(name.removeprefix('bronya/'), 23)
    masks = [pigtail(a, (rows < top + reach) & (cols < first), top)]
    if FRONT.match(name):
        # En el último paso el brazo pasa justo debajo.
        reach = 12 if name.endswith(('run/7', 'runshoot/7')) else 19
        masks.append(pigtail(a, (rows >= top + 1) & (rows < top + reach) & (cols > last + 2) & (cols < last + 10), top))
    return [mask for mask in masks if mask.sum() > 30]


def lower(a, row):
    """Respira: todo lo que está sobre `row` baja un píxel y las piernas ceden esa fila."""
    out = a.copy()
    out[1:row + 1] = a[:row]
    out[0] = 0
    return out


def shut(a, eye):
    """Cierra el ojo: piel donde estaba y una pestaña abajo."""
    out = a.copy()
    top, left, right = eye
    for x in range(left, right + 1):
        out[top, x, :3] = SKIN_SHADE
        out[top + 1, x, :3] = SKIN
        out[top + 2, x, :3] = LASH
    out[top + 1, left - 1, :3] = LASH
    return out


def canvas(entry):
    """El cuadro completo de 72x64, para pintar con las coordenadas del juego."""
    piece, tx, ty, fw, fh = entry
    out = np.zeros((fh, fw, 4), dtype='uint8')
    out[ty:ty + piece.shape[0], tx:tx + piece.shape[1]] = piece[:fh - ty]
    return out


def stamp(out, art, x, y, colors):
    """Pinta un dibujo hecho con letras: cada letra es un color y el punto no pinta."""
    for j, row in enumerate(art):
        for i, key in enumerate(row):
            if key != '.':
                out[y + j, x + i] = (*colors[key], 255)


def layer(out, a, mask, dx, dy):
    ys, xs = np.where(mask & (a[:, :, 3] > 0))
    out[ys + dy, xs + dx] = a[ys, xs]


def tinge(out, box, color, amount):
    """La luz de la pantalla sobre lo que tiene cerca, sin aclarar los contornos."""
    x0, y0, x1, y1 = box
    zone = out[y0:y1, x0:x1].astype(float)
    lit = (zone[:, :, 3] > 0) & (zone[:, :, :3].sum(axis=2) > 330)
    zone[lit, :3] += (np.array(color) - zone[lit, :3]) * amount
    out[y0:y1, x0:x1] = zone.astype('uint8')


INK, SLEEVE, SLEEVE_LIT, CUFF, CUFF_LIT = (22, 20, 30), (46, 43, 60), (84, 78, 102), (176, 170, 182), (246, 240, 246)
FINGER, SHELL, SHELL_SHADE, BUTTON, PRESSED = (56, 48, 62), (226, 220, 232), (150, 141, 164), (176, 48, 58), (255, 128, 112)
KEYS = {'k': INK, 's': SLEEVE, 'l': SLEEVE_LIT, 'c': CUFF, 'w': CUFF_LIT, 'f': FINGER, 'b': SHELL, 'd': SHELL_SHADE,
        'r': BUTTON, 'R': PRESSED}
CONSOLE = ['.kkkkkkkkk.',
           'kbbbbbbbbbk',
           'kbbbbbbbbrk',
           'kkbbbbbbbbk',
           'kdddddddddk',
           '.kkkkkkkkk.']
EYES = {  # Sobre las filas 41 a 43 y las columnas 34 a 38 del dibujo sentado.
    'down': ['hooh.', 'hkkk.', '.wno.'],
    'wide': ['hkkkh', 'hwnwo', '.wnwo'],
    'shut': ['hooh.', 'hoooo', 'hkkko'],
    'glad': ['hkkho', 'koook', 'ooooo'],
}
FACE = {'k': LASH, 'h': (172, 146, 146), 'o': (244, 214, 202), 'w': (236, 236, 244), 'n': (44, 82, 134), 'm': (176, 92, 92), 'M': (120, 52, 60)}


class Seat:
    """Bronya sentada en el suelo, por partes: cuerpo, cabeza y puntas de las coletas se mueven cada uno a su tiempo."""

    def __init__(self, a):
        rows, cols = np.ogrid[:64, :72]
        side = (cols <= 27) | (cols >= 43)
        self.a = a
        self.head = (rows <= 45) | (side & (rows <= 48)) | ((rows == 46) & (cols >= 35) & (cols <= 39))
        self.tips = side & (rows >= 41) & (rows <= 48)
        self.body = a.copy()
        self.body[self.head] = 0
        # Los brazos se vuelven a dibujar: fuera la mano extendida y el guante apoyado.
        self.body[51:57, 44:] = 0
        self.body[57, 46:] = 0
        self.body[51:57, 43, :3] = INK
        self.body[53:58, 26:31] = 0
        self.body[53:58, 31, :3] = INK
        self.body[53:58, 31, 3] = 255

    def pose(self, body, head=(0, 0), tips=None, eyes=None, mouth=None, lean=0):
        out = np.zeros_like(self.a)
        layer(out, body, np.ones((64, 72), bool), 0, 0)
        if lean:
            # El torso acompaña a la cabeza; las piernas y el asiento no.
            trunk = body.copy()
            out[46:52, 28:36] = 0
            layer(out, trunk, np.pad(np.ones((6, 8), bool), ((46, 12), (28, 36))), lean, 0)
        dx, dy = head
        tx, ty = head if tips is None else tips
        if dy < 0:
            stamp(out, ['kook'] * -dy, 35 + dx, 47 + dy, {'k': INK, 'o': (150, 118, 116)})
        low = np.roll(self.tips, -1, axis=0) | self.tips
        layer(out, self.a, low, tx, ty)
        layer(out, self.a, self.head & ~self.tips, dx, dy)
        if eyes:
            stamp(out, EYES[eyes], 34 + dx, 41 + dy, FACE)
            far = {'down': 'hk', 'wide': 'kk', 'shut': 'hk', 'glad': 'kh'}[eyes]
            stamp(out, list(far), 41 + dx, 42 + dy, FACE)
        if mouth:
            stamp(out, {'smile': ['..m', 'mm.'], 'oh': ['.M.', '.m.'], 'flat': ['.mm']}[mouth], 37 + dx, (44 if mouth != 'flat' else 45) + dy, FACE)
        return out

    def play(self, head=(0, 1), tips=None, hold=(0, 0), screen=None, thumb=0, eyes='down', mouth=None, lean=0):
        """Juega: la consola descansa sobre las rodillas, entre las dos manos."""
        out = self.pose(self.body, head, tips, eyes, mouth, lean)
        x, y = 39 + hold[0], 48 + hold[1]
        # El brazo de atrás asoma por debajo de la consola.
        stamp(out, ['kssccw', '.ksscc', '..kkkk'], x + 4, y + 5, KEYS)
        stamp(out, CONSOLE, x, y, KEYS)
        for j in range(3):
            for i in range(6):
                out[y + 1 + j, x + 2 + i, :3] = screen[j][i] if screen else (44, 50, 72)
        # Brazo de adelante: hombro, codo pegado al cuerpo y antebrazo hasta la consola.
        elbow = 29 + lean
        stamp(out, ['kllsk', 'klssk', 'klsssk', '.ksssk'], elbow - 1, 51, KEYS)
        for step in range(x - 3 - elbow):
            px = elbow + 2 + step
            top = round(54 + (y + 3 - 54) * step / max(1, x - 4 - elbow))
            stamp(out, ['k', 'l', 's', 'k'], px, top - 1, KEYS)
        stamp(out, ['.kk', 'kww', 'kwc', 'kcc', '.kk'], x - 4, y + 1, KEYS)
        # Dedos por debajo y pulgares sobre los botones.
        stamp(out, ['ff', 'kf', 'kf', '.k'], x - 1, y + 2, KEYS)
        stamp(out, ['f'], x + 1, y + (3 if thumb & 1 else 2), KEYS)
        stamp(out, ['fk', 'fk', 'fk', 'k.'], x + 10, y + 2, KEYS)
        stamp(out, ['R' if thumb & 2 else 'r'], x + 9, y + 2, KEYS)
        stamp(out, ['f'], x + 9, y + (2 if thumb & 2 else 3), KEYS)
        if screen:
            glow = np.mean([c for row in screen for c in row], axis=0)
            glow = 245 * (0.45 * glow / glow.max() + 0.55)
            for i in range(5):
                tinge(out, (36 + i + head[0], 43 + head[1], 37 + i + head[0], 47 + head[1]), glow, 0.07 * (i + 1))
            tinge(out, (43, 43, 49, 48), glow, 0.3)
        return out

    def draw_out(self, stage, eyes='down'):
        """Saca la consola del abrigo con la mano de adelante."""
        body = self.pose(self.body, (0, stage), None, eyes)
        out = np.zeros_like(body) if stage == 0 else body
        x, y = ((25, 53), (31, 51))[stage]
        stamp(out, CONSOLE, x, y, KEYS)
        for j in range(3):
            out[y + 1 + j, x + 2:x + 8, :3] = (44, 50, 72)
        if stage == 0:
            # Todavía sale de detrás del abrigo.
            layer(out, body, np.ones((64, 72), bool), 0, 0)
        stamp(out, ['kllsk', 'klssk', 'klssk', '.kssk'], 28, 50, KEYS)
        stamp(out, ['kwwk', 'kwck', 'kffk', '.kk.'], (28, 29)[stage], (54, 53)[stage], KEYS)
        return out


def sway(a, shift):
    """La cadena que cuelga se mece hacia ella. `shift` es cero o negativo."""
    out = a.copy()
    out[33:, 26:] = 0
    chain = a[33:, 26:]
    for i, row in enumerate(chain):
        dx = round(shift * min(1, i / 6))
        out[33 + i, 26:26 + len(row) + dx] = row[-dx:]
    return out


def gel(a):
    out = a.copy()
    light = np.asarray(Image.fromarray(a).convert('L')).astype(float) / 255
    out[:, :, :3] = np.stack([28 + 98 * light, 65 + 157 * light, 72 + 150 * light], axis=-1).astype('uint8')
    out[out[:, :, 3] == 0] = 0
    return out


N, C, G, W, Y, R = (24, 34, 66), (92, 226, 218), (70, 150, 176), (240, 255, 250), (255, 214, 92), (240, 96, 104)


def game(ground, hero, foe=None, shot=None):
    """Un juego de naves de seis por tres: ella abajo, lo que viene desde la derecha."""
    rows = [[N] * 6 for _ in range(3)]
    for i in range(6):
        if (i + ground) % 3 == 0:
            rows[2][i] = G
    rows[hero][0] = rows[hero][1] = C
    if shot is not None:
        rows[hero][shot] = W
    if foe:
        rows[foe[1]][foe[0]] = R
    return rows


def plain(color):
    return [[color] * 6 for _ in range(3)]


BOOT = [plain((70, 84, 120)), [[N, W, W, W, W, N], [N, W, C, C, W, N], [N, W, W, W, W, N]]]
LOST = [plain((226, 70, 80)), plain((120, 34, 52))]
WIN = [[[Y, W, Y, W, Y, W], [W, Y, W, Y, W, Y], [Y, W, Y, W, Y, W]], [[W, Y, W, Y, W, Y], [Y, W, Y, W, Y, W], [W, Y, W, Y, W, Y]]]


def gaming(whole):
    """La espera entera, cuadro por cuadro: se sienta, saca la consola, juega, pierde, lo intenta otra vez, gana y la guarda."""
    stand, crouch, sit = (canvas(whole[f'bronya/{name}/0']) for name in ('idle', 'kneel', 'sit'))
    seat = Seat(sit)
    crouch[:43] = 0
    layer(crouch, sit, seat.head, 2, -4)
    bend = lower(lower(stand, 55), 55)
    rest = lambda **more: seat.play(**more)
    down = [bend, crouch, crouch, sit, sit, seat.draw_out(0), seat.draw_out(0), seat.draw_out(1)]
    start = [rest(), rest(thumb=2), rest(screen=BOOT[0]), rest(screen=BOOT[1]), rest(screen=BOOT[1]), rest(screen=BOOT[1], eyes='shut')]
    first = [
        rest(screen=game(0, 1), thumb=1),
        rest(screen=game(1, 1, (5, 0)), thumb=0),
        rest(screen=game(2, 0, (4, 0)), thumb=1, hold=(0, -1)),
        rest(screen=game(0, 0, (4, 0), 2), thumb=2),
        rest(screen=game(1, 0, None, 3), thumb=0),
        rest(screen=game(2, 0, (5, 2)), thumb=1),
        # Se inclina con la nave, como si eso ayudara.
        rest(screen=game(0, 1, (4, 2)), thumb=1, head=(1, 1), tips=(0, 1), hold=(1, 0), lean=1),
        rest(screen=game(1, 2, (3, 2)), thumb=1, head=(1, 2), tips=(1, 1), hold=(1, 1), lean=1),
        rest(screen=game(2, 2, (2, 2)), thumb=2, head=(1, 2), tips=(1, 2), hold=(1, 1), lean=1),
    ]
    lost = [
        rest(screen=LOST[0], head=(0, 0), tips=(1, 1), hold=(0, -1), eyes='wide', mouth='oh'),
        rest(screen=LOST[1], head=(0, -1), tips=(0, 0), eyes='wide', mouth='oh'),
        rest(screen=LOST[0], head=(0, 0), tips=(0, -1), eyes='wide', mouth='flat'),
        rest(screen=LOST[1], head=(0, 1), tips=(0, 0), eyes='shut', mouth='flat'),
        rest(screen=LOST[1], head=(0, 2), tips=(0, 1), eyes='shut', mouth='flat'),
        rest(screen=BOOT[1], head=(0, 2), thumb=2, mouth='flat'),
    ]
    again = [
        rest(screen=game(0, 1), thumb=1, head=(0, 2), tips=(0, 1)),
        rest(screen=game(1, 1, (5, 1)), thumb=2, head=(0, 2)),
        rest(screen=game(2, 1, (4, 1), 2), thumb=0, head=(0, 2)),
        rest(screen=game(0, 1, (5, 0), 3), thumb=2, head=(0, 2), hold=(0, -1)),
        rest(screen=game(1, 0, (5, 0), 2), thumb=3, head=(-1, 2), tips=(0, 2), hold=(-1, 0)),
        rest(screen=game(2, 0, (4, 0), 3), thumb=1, head=(-1, 2), hold=(-1, 0)),
        rest(screen=game(0, 0, None, 4), thumb=2, head=(0, 2), tips=(-1, 2)),
        rest(screen=game(1, 1, (4, 1), 2), thumb=1, head=(0, 2)),
        rest(screen=game(2, 1, (3, 1), 2), thumb=2, head=(0, 2), hold=(0, -1)),
    ]
    won = [
        rest(screen=WIN[0], head=(0, 1), tips=(0, 2), hold=(0, -1), eyes='wide'),
        rest(screen=WIN[1], head=(0, -1), tips=(0, 1), hold=(0, -2), eyes='glad', mouth='smile'),
        rest(screen=WIN[0], head=(0, 0), tips=(0, -1), hold=(0, -1), eyes='glad', mouth='smile'),
        rest(screen=WIN[1], head=(0, -1), tips=(0, 0), hold=(0, -2), eyes='glad', mouth='smile'),
        rest(screen=WIN[0], head=(0, 0), tips=(0, -1), hold=(0, -1), eyes='glad', mouth='smile'),
        rest(screen=WIN[1], head=(0, 0), eyes='glad', mouth='smile'),
        rest(screen=WIN[0], head=(0, 0), eyes='glad', mouth='smile'),
    ]
    away = [rest(thumb=2), rest(), seat.draw_out(1), seat.draw_out(0), sit, sit, crouch, crouch, bend]
    return [*down, *start, *first, *lost, *again, *won, *away]


STAR = ['...y...', '..kYk..', 'yYYYYYy', '.kYYYk.', '..YYY..', '.kYkYk.', '.k...k.']
SPARK = ['.y.', 'yYy', 'kyk']
GOLD = {'Y': (255, 218, 74), 'y': (238, 180, 52), 'k': (150, 92, 46)}


def dizzy(whole):
    """La cara del choque con Miri, armada con las del autor: un ojo de sorpresa, el otro apretado y boca de queja."""
    face, calm = canvas(whole['portrait/bronya_moved']), canvas(whole['portrait/bronya_calm'])
    face[43:58, 59:69] = calm[43:58, 59:69]
    face[62:66, 54:59] = face[61, 54:59]
    stamp(face, ['.mm.', 'm..m'], 55, 63, {'m': (176, 100, 100)})
    stamp(face, ['.....bb', '...bb..', '.bb....', 'b......'], 43, 41, {'b': (118, 92, 100)})
    for x0, x1, y in ((44, 49, 57), (42, 51, 58), (42, 51, 59), (44, 49, 60)):
        face[y, x0:x1, :3] = (face[y, x0:x1, :3] * 0.74 + np.array((236, 120, 120)) * 0.26).astype('uint8')
    stamp(face, STAR, 41, 0, GOLD)
    stamp(face, SPARK, 1, 1, GOLD)
    stamp(face, SPARK, 80, 3, GOLD)
    return face


def animate(whole):
    whole['portrait/bronya_crash'] = [dizzy(whole), 0, 0, 84, 84]
    base, *place = whole['bronya/idle/0']
    bound, *hung = whole['bronya/chained/idle/0']
    # El ritmo de Rook: baja a mitad de la vuelta y parpadea en el último cuadro.
    down = [False, False, True, True, True, False]

    def rest(a, eye, i):
        a = shut(a, eye) if i == 5 else a
        return lower(a, 40) if down[i] else a
    for i in range(6):
        whole[f'bronya/idle/{i}'] = [rest(base, (13, 16, 18), i), *place]
        whole[f'bronya/chained/idle/{i}'] = [rest(bound, (14, 19, 20), i), *hung]
        whole[f'bronya/nine/idle/{i}'] = [gel(whole[f'bronya/idle/{i}'][0]), *place]
    for i, a in enumerate(gaming(whole)):
        whole[f'bronya/afk/{i}'] = [a, 0, 0, *FULL]
    bored = shut(bound, (14, 19, 20))
    for i, (a, shift) in enumerate(((bound, 0), (bound, -1), (bound, -2), (bored, -1), (bored, 0), (bound, -1), (bound, -2), (bound, -1))):
        whole[f'bronya/chained/afk/{i}'] = [sway(a, shift), *hung]


def main():
    whole = load()
    animate(whole)
    cells, spots, boxes = [], {}, {}

    def store(name, a, tx, ty, fw, fh):
        ys, xs = np.where(a[:, :, 3] > 0)
        top, left = ys.min(), xs.min()
        a = a[top:ys.max() + 1, left:xs.max() + 1]
        key = (a.shape, a.tobytes())
        if key not in spots:
            assert a.shape[1] <= CELL[0] and a.shape[0] <= CELL[1], name
            spots[key] = len(cells)
            cells.append(a)
        x, y = spots[key] % COLUMNS * CELL[0], spots[key] // COLUMNS * CELL[1]
        boxes[name] = [x, y, a.shape[1], a.shape[0], int(tx + left), int(ty + top), fw, fh]

    for name in sorted(whole):
        a, *place = whole[name]
        plain = name.startswith('bronya/') and not name.startswith(('bronya/nine/', 'bronya/scene/'))
        masks = split(name, a) if plain else []
        if masks:
            store(f'entera/{name}', a, *place)
            for side, mask in enumerate(masks):
                store(f'coleta/{side}/{name}', np.where(mask[:, :, None], a, 0).astype('uint8'), *place)
            a = np.where(np.any(masks, axis=0)[:, :, None], 0, a).astype('uint8')
        store(name, a, *place)
    sheet = Image.new('RGBA', (COLUMNS * CELL[0], -(-len(cells) // COLUMNS) * CELL[1]))
    for i, a in enumerate(cells):
        sheet.paste(Image.fromarray(a), (i % COLUMNS * CELL[0], i // COLUMNS * CELL[1]))
    sheet.save(OUT / 'bronya.webp', lossless=True, method=6, exact=True)
    # El juego arma las animaciones en el orden del archivo: 2 va antes que 10.
    boxes = dict(sorted(boxes.items(), key=lambda kv: [(int(p), '') if p.isdigit() else (-1, p) for p in kv[0].split('/')]))
    (OUT / 'bronya.json').write_text(json.dumps(boxes, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(f'{len(boxes)} cuadros, {len(cells)} dibujos, lámina {sheet.size}')


if __name__ == '__main__':
    main()
