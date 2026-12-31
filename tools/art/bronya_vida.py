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


def console(a, dy, screen=None, press=False):
    """Una consola de bolsillo en la mano que tiene adelante. `screen` son los colores de la pantalla."""
    out = np.zeros((a.shape[0], 36, 4), dtype=a.dtype)
    out[:, :a.shape[1]] = a
    out[23:28, 28:33] = 0
    left, top = 25, 19 + dy
    ink, body, shade, off = (26, 23, 38), (232, 226, 236), (168, 158, 178), (52, 62, 84)
    for y in range(7):
        for x in range(10):
            if (x in (0, 9)) and (y in (0, 6)):
                continue
            out[top + y, left + x] = (*(ink if x in (0, 9) or y in (0, 6) else shade if y == 5 else body), 255)
    for y in range(3):
        for x in range(5):
            out[top + 1 + y, left + 2 + x] = (*(screen[y][x] if screen else off), 255)
    out[top + 2, left + 8] = (*((255, 120, 110) if press else (190, 52, 62)), 255)
    out[top + 4, left + 1 + press] = (*ink, 255)
    if screen:
        # La pantalla le alumbra la cara.
        r, g, b, solid, total, _ = tones(out)
        face = solid & (total > 600) & (r > b + 12)
        face[:14] = face[19:] = False
        out[face, 0] = (out[face, 0] * 0.86).astype('uint8')
        out[face, 2] = np.minimum(255, out[face, 2] * 1.06).astype('uint8')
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


N, C, W, Y, R = (24, 34, 66), (92, 226, 218), (240, 255, 250), (255, 214, 92), (240, 96, 104)
GAME = [
    [[N, N, N, N, R], [N, C, N, N, N], [C, C, C, C, C]],
    [[N, N, N, R, N], [N, C, N, N, N], [C, C, C, C, C]],
    [[N, C, N, N, N], [N, N, N, R, N], [C, C, C, C, C]],
    [[N, N, N, N, Y], [N, N, C, N, N], [C, C, C, C, C]],
]
WIN = [[Y, W, Y, W, Y], [W, Y, W, Y, W], [Y, W, Y, W, Y]]


def animate(whole):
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
    closed = shut(base, (13, 16, 18))
    steps = [console(base, 5), console(base, 2), console(base, 0)]
    steps += [console(base, 0, GAME[g], press) for g, press in ((0, False), (1, True), (2, False), (0, True), (1, False), (3, True), (2, False), (0, True))]
    steps += [console(base, -1, WIN), console(closed, -1, WIN, True), console(closed, 0, WIN), console(base, 2), console(base, 5)]
    for i, a in enumerate(steps):
        whole[f'bronya/afk/{i}'] = [lower(a, 40) if i in (5, 6, 7) else a, *place]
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
