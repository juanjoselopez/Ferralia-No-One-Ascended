"""Dibuja a los enemigos y jefes y arma sus hojas: python3 enemigos.py CARPETA   (normalmente, tools/art/hojas)

Los dibujos nuevos están en n1.py a n10.py. Cada función reemplaza a la del mismo nombre en tools/art (creatures.py, tide.py…),
así que las poses, los cuadros y los tamaños son los de siempre. El lienzo es lindo.py.
Los Ausentes y El Goteo no están: el autor prefirió el dibujo original (2026-12-30).
"""
import importlib
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[2])]

import numpy as np
from PIL import Image

import lindo
import pixel

pixel.Canvas = lindo.Canvas      # antes de cargar los módulos viejos: todos dibujan sobre este lienzo

INK = (26, 18, 40, 255)
STANDS = {"idle", "afk", "sit", "kneel", "rest", "doze", "still", "calm"}
CAST = """
rat bat scout shield blob crawler meter collector scorpion roller vulture mirrorer moth helio sapper sentry broken slag bellows anvil welder lamprey
net eel jelly turtle suit saw feller logworm spore bramble thistle soot pruner tar burner lamper walker torch mole golem prospector echobat dangler
listener vial-green vial-blue vial-white twin twin2 sprayer vine aseptic reagent reagent-s rodman polar-plus polar-minus jumper shifter toll spool
barnacle riveter captain marine plated claw marker taker abacus stamper weevil folder wire diver angler warder signal porter garm rattigan rattigan-mech stagnant weaver caravan master order breaker colada dredge drain carcoma rootmother heap awoken nodder hulk culture thunder hedge index china
footman duster swan sitter cooker gilded varro12 brakk ossia ines gully corwen hackett cardo mabel varga grit basalto fango nine lucanne volta kade
switcher remache harrow agua grano aire auditor ostrich gorilla toucan crab tomas sentinel hound argus meridian choir0 choir1 choir2 choir3 choir4
""".split()
MODULES = {'creatures': 'creature_frames', 'undercity': 'undercity_frames', 'mirrors': 'mirror_frames', 'forge': 'forge_frames', 'tide': 'tide_frames', 'harbor': 'harbor_frames', 'timber': 'timber_frames', 'grove': 'grove_frames', 'refinery': 'critter_frames', 'quarry': 'quarry_critters', 'verdin': 'verdin_critters', 'voltage': 'voltage_critters', 'hull': 'hull_critters', 'hull_bosses': 'hull_bosses', 'ledger': 'ledger_critters', 'ledger_bosses': 'ledger_bosses', 'sunken': 'sunken_foes', 'sunken_bosses': 'sunken_boss_frames', 'aurelia': 'household', 'glass': 'glass_frames'}
SIZES = json.loads((HERE.parents[1] / "medidas.json").read_text())


def patch(name):
    """Cambia en el módulo viejo cada función que tiene versión nueva, también dentro de sus tablas."""
    old = importlib.import_module(name)
    for file in sorted(HERE.glob("n[0-9]*.py")):
        new = importlib.import_module(file.stem)
        if name not in new.MODS:
            continue
        for key, value in vars(new).items():
            if not callable(value) or getattr(value, "__module__", "") != new.__name__:
                continue
            module, _, target = key.rpartition("__")
            before = getattr(old, target, None)
            if module not in ("", name) or getattr(before, "__module__", "") != name:
                continue
            setattr(old, target, value)
            for table in [t for t in vars(old).values() if isinstance(t, dict)]:
                for k, v in list(table.items()):
                    if v is before:
                        table[k] = value
                    elif isinstance(v, tuple) and any(x is before for x in v):
                        table[k] = tuple(value if x is before else x for x in v)
    return old


def drawn(name):
    if name == "people":
        import n10
        import people
        people.draw_person = n10.draw_person
        for f in ("rolled", "gel", "puddle", "gel_frames"):
            setattr(people, f, getattr(n10, f))
        real = people.framed
        blank = lambda k: Image.new("RGBA", (round(people.W * k), round(people.H * k)))
        people.framed = lambda look, pose, k: real(look, pose, k) if look.species in n10.HEAD else blank(k)
        people.armed_frames = dict
        frames = people.people_frames()
    else:
        frames = getattr(patch(name), MODULES[name])()
    return {k: v for k, v in frames.items() if k.split("/")[0] in CAST}


def box(solid):
    ys, xs = np.flatnonzero(solid.any(1)), np.flatnonzero(solid.any(0))
    return ys[0], ys[-1], xs[0], xs[-1]


def fewer(px, most=60):
    """Junta los colores más parecidos hasta que queden pocos."""
    solid = px[..., 3] > 0
    c, inv, n = np.unique(px[solid][:, :3], axis=0, return_inverse=True, return_counts=True)
    if len(c) <= 64:
        return
    c, to, live = c.astype(float), np.arange(len(c)), list(range(len(c)))
    while len(live) > most:
        at = np.array(live)
        far = ((c[at][:, None] - c[at][None]) ** 2 @ np.array([.3, .55, .15])) * np.minimum(n[at][:, None], n[at][None]) ** .5
        np.fill_diagonal(far, 1e9)
        a, b = (at[i] for i in np.unravel_index(far.argmin(), far.shape))
        if n[a] < n[b]:
            a, b = b, a
        n[a] += n[b]
        to[to == b] = a
        live.remove(b)
    flat = px[solid]
    flat[:, :3] = c[to[inv.ravel()]]
    px[solid] = flat


def finish(name, image):
    """La base en la fila de siempre, los bordes cerrados y pocos colores: lo que pide hojas.py."""
    px = np.array(image)
    px[px[..., 3] < 128] = 0
    px[px[..., 3] > 0, 3] = 255
    if not px.any():
        return px
    ink = (14, 58, 70, 255) if name.startswith("nine/") else INK
    top0, base0, left0, right0 = SIZES[name][:4]
    top, base, *_ = box(px[..., 3] > 0)
    free = 0 if name.split("/")[1] in STANDS else 3
    low = base - base0
    if low > free:
        up = min(low - free, max(0, top - 1))
        if up:
            px = np.vstack([px[up:], np.zeros_like(px[:up])])
        if low - free > up:
            px[base0 + free + 1:] = 0
            row = px[base0 + free]
            row[row[:, 3] > 0] = ink
    elif -low > free:
        down = -low - free
        px = np.vstack([np.zeros_like(px[:down]), px[:-down]])
    top, base, left, right = box(px[..., 3] > 0)
    lines = [px[0], px[-1], px[:, 0], px[:, -1]]
    if left < left0 - 12:
        px[:, :left0 - 12] = 0
        lines.append(px[:, left0 - 12])
    if right > right0 + 12:
        px[:, right0 + 13:] = 0
        lines.append(px[:, right0 + 12])
    if top < top0 - 12:
        px[:top0 - 12] = 0
        lines.append(px[top0 - 12])
    for line in lines:
        line[line[:, 3] > 0] = ink
    fewer(px)
    px[px[..., 3] == 0] = 0
    return px


def sheets(frames, out):
    who = {}
    for name, image in frames.items():
        cast, _, rest = name.partition("/")
        action, _, i = rest.rpartition("/")
        who.setdefault(cast, {}).setdefault(action, {})[int(i)] = finish(name, image)
    for cast, rows in who.items():
        lines = [np.hstack([row[i] for i in sorted(row)]) for _, row in sorted(rows.items())]
        wide = max(line.shape[1] for line in lines)
        sheet = np.vstack([np.pad(line, ((0, 0), (0, wide - line.shape[1]), (0, 0))) for line in lines])
        Image.fromarray(sheet).save(Path(out) / f"{cast}.png", optimize=True)
    print(len(who), "hojas,", len(frames), "cuadros")


if __name__ == "__main__":
    frames = {}
    with ProcessPoolExecutor(4) as pool:
        for part in pool.map(drawn, ["people", *MODULES]):
            frames |= part
    sheets(frames, sys.argv[1])
