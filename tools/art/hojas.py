"""Hojas de sprites hechas fuera del código: cada PNG de tools/art/hojas reemplaza los dibujos del personaje con ese nombre.

Una hoja tiene una fila por acción, en orden alfabético, y un cuadro al lado del otro. Todas las medidas salen del dibujo original.
`lia.png` es la hoja completa. `lia__afk.png` es una sola fila, y sirve también para una acción nueva: hoy, el gesto de espera, y las bombas y el nado de Miri.
Una fila vacía conserva el dibujo anterior, así que se puede entregar por partes.
En las hojas de Rook, un pixel #FF00FF marca dónde se atan las cintas de la bufanda: el juego las cuelga de ahí.
Para revisar sin rehacer la lámina: python3 tools/art/hojas.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
FOLDER = HERE / "hojas"
ASSETS = HERE.parent.parent / "src" / "assets"
NOT_CAST = {"prop", "item", "fx", "ui", "emote", "ail", "portrait"}
ROOK = {"rook", "chained", "maul", "spear"}
SCARF = (0x47, 0x9C, 0x94)
KNOT = (0xFF, 0x00, 0xFF)
NEW = {"afk": "idle", "bomb": "flyidle", "swim": "fall"}   # Las acciones que se pueden agregar, y de cuál toman las medidas
MOST_COLORS = 64      # Por cuadro. Más que esto ya es un degradado o una foto
GROW = 12             # Cuánto puede crecer hacia cada lado, en píxeles
STANDS = {"idle", "afk", "sit", "kneel", "rest", "doze", "still", "calm"}   # Quieto: la base no se mueve ni un pixel
STEP = 3              # En movimiento, cuánto puede variar la base


def rows(frames: dict, who: str) -> dict:
    """Las acciones de un personaje, en el orden de su hoja: nombre -> lista de cuadros."""
    out = {}
    for name in frames:
        cast, _, rest = name.partition("/")
        if cast == who:
            action, _, n = rest.rpartition("/")
            out.setdefault(action, []).append(int(n))
    return {action: [f"{who}/{action}/{n}" for n in sorted(out[action])] for action in sorted(out)}


def cells(frames: dict, who: str) -> tuple:
    """Dónde va cada cuadro en la hoja completa, y cuánto mide la hoja."""
    out, y, wide = {}, 0, 0
    for names in rows(frames, who).values():
        w, h = frames[names[0]].size
        for i, name in enumerate(names):
            out[name] = (i * w, y, i * w + w, y + h)
        y += h
        wide = max(wide, len(names) * w)
    return out, (wide, y)


def shrink(px: np.ndarray, k: int) -> np.ndarray:
    """De una hoja ampliada a su tamaño real. Cada cuadrado de k x k tiene que ser de un solo color."""
    small = px[::k, ::k]
    return small if (small.repeat(k, 0).repeat(k, 1) == px).all() else None


def edges(px: np.ndarray) -> tuple:
    solid = px[..., 3] > 0
    ys, xs = np.flatnonzero(solid.any(1)), np.flatnonzero(solid.any(0))
    return ys[0], ys[-1], xs[0], xs[-1]


def check(name: str, px: np.ndarray, was: list) -> list:
    """Lo que se rompería en el juego. Lista vacía: el cuadro está bien."""
    alpha, bad = px[..., 3], []
    if ((alpha > 0) & (alpha < 255)).any():
        bad.append("tiene píxeles a medio transparentar")
    colors = len(np.unique(px[alpha > 0][:, :3], axis=0))
    if colors > MOST_COLORS:
        bad.append(f"usa {colors} colores y el máximo es {MOST_COLORS}")
    (top, base, left, right), (top0, base0, left0, right0) = edges(px), was[:4]
    action = name.split("/")[1]
    if abs(int(base) - int(base0)) > (0 if action in STANDS else STEP):
        bad.append(f"la base está en la fila {base} y tiene que estar en la {base0}")
    for side, more in (("arriba", top0 - top), ("la izquierda", left0 - left), ("la derecha", right - right0)):
        if more > GROW:
            bad.append(f"crece {more} px hacia {side} y el máximo es {GROW}")
    return [f"{name}: {why}" for why in bad]


def read(path: Path, size: tuple, errors: list):
    with Image.open(path) as source:
        px = np.array(source.convert("RGBA"))
    k = px.shape[1] // size[0]
    if not 1 <= k <= 16 or px.shape[:2] != (size[1] * k, size[0] * k):
        return errors.append(f"{path.name}: mide {px.shape[1]}x{px.shape[0]} y tiene que medir {size[0]}x{size[1]}, o un múltiplo exacto")
    px = shrink(px, k) if k > 1 else px
    return px if px is not None else errors.append(f"{path.name}: está ampliada {k} veces, pero sus píxeles no son cuadrados parejos")


def painted_cast(frames: dict, style: str, say=False) -> dict:
    """Los cuadros que hay en la carpeta, listos para el atlas. Se niega a seguir si alguno está mal y dice cuáles."""
    out, necks, errors, missing = {}, {}, [], []
    sizes = json.loads((FOLDER / "medidas.json").read_text())   # De cada dibujo original: primera y última fila, primera y última columna, ancho y alto
    known = {name.partition("/")[0] for name in frames} - NOT_CAST
    for path in sorted(FOLDER.glob("*.png")):
        who, _, action = path.stem.partition("__")
        if who not in known:
            errors.append(f"{path.name}: ningún personaje del juego se llama así")
            continue
        if not action:
            where, size = cells(frames, who)
            before = {name: name for name in where}
        else:
            row = rows(frames, who).get(action.replace("__", "/")) or rows(frames, who).get(NEW.get(action, ""))
            if not row:
                errors.append(f"{path.name}: {who} no tiene esa acción" + (f" ni «{NEW[action]}», y sin ella no se puede agregar" if action in NEW else ""))
                continue
            w, h = frames[row[0]].size
            with Image.open(path) as source:
                count = max(1, round(source.width / source.height * h / w)) if action in NEW else len(row)
            size = (w * count, h)
            where = {f"{who}/{action.replace('__', '/')}/{i}": (i * w, 0, i * w + w, h) for i in range(count)}
            before = {name: row[i % len(row)] for i, name in enumerate(where)}
        px = read(path, size, errors)
        if px is None:
            continue
        for name, (x1, y1, x2, y2) in where.items():
            cell = px[y1:y2, x1:x2].copy()
            if not (cell[..., 3] > 0).any():
                missing.append(name)
                continue
            knot = np.argwhere((cell[..., :3] == KNOT).all(-1) & (cell[..., 3] > 0))
            if len(knot) > 1 or (len(knot) and who not in ROOK):
                errors.append(f"{name}: hay {len(knot)} píxeles #FF00FF; solo Rook lleva uno por cuadro")
            elif len(knot):
                y, x = knot[0]
                necks[name] = [int(x), int(y)]
                cell[y, x, :3] = SCARF
            errors += check(name, cell, sizes[before[name]])
            cell[cell[..., 3] == 0] = 0
            if style == "fine":
                out[name] = Image.fromarray(cell, "RGBA")
            elif name not in frames:      # El acabado clásico no cambia: en la espera, sigue quieto
                out[name] = frames[before[name]]
    if errors:
        raise SystemExit("\n".join(errors[:40]) + (f"\n… y {len(errors) - 40} más" if len(errors) > 40 else ""))
    if style == "fine" and not say:
        (ASSETS / "necks.json").write_text(json.dumps(necks, separators=(",", ":")))
    if say:
        print(len(out), "cuadros bien;", len(missing), "vacíos, que conservan el dibujo anterior")
        half = sorted({name.rsplit("/", 1)[0] for name in missing} & {name.rsplit("/", 1)[0] for name in out})
        if half:
            print("Filas a medio llenar:", ", ".join(half))
        loose = sorted(name for name in out if name.split("/")[0] in ROOK and name not in necks and "/roll/" not in name)
        if loose:
            print("Rook sin el pixel #FF00FF de la bufanda:", ", ".join(loose[:12]), "…" if len(loose) > 12 else "")
    return out


def blanks() -> dict:
    """Cuadros vacíos con las medidas de cada dibujo: alcanza para revisar, incluso sin el resto del juego."""
    return {name: Image.new("RGBA", tuple(size[4:])) for name, size in json.loads((FOLDER / "medidas.json").read_text()).items()}


if __name__ == "__main__":
    painted_cast(blanks(), "fine", say=True)
